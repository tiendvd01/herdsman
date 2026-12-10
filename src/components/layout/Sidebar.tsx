import { AnimatePresence, motion, useIsPresent } from 'motion/react';
import { interfaceTransition, useReduceInterfaceMotion } from '@/lib/interfaceMotion';
import { PanelReveal } from './PanelReveal';
import { usePathLabel } from '@/lib/homePath';
import { SidebarLayout } from './SidebarLayout';
import { TruncatedText } from '@/components/ui/truncated-text';
// Left sidebar: app header, ⌘K search, projects → workspaces, hc status.
import { useEffect, useState, type ReactNode } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Check, ChevronsUpDown, ChevronRight, MoreHorizontal, Plus, Search, X } from 'lucide-react';
import { api, errMsg } from '@/lib/api';
import { qk, usePaletteWorkspaces, useProjects, useWorkspaces } from '@/lib/queries';
import type { Project, Workspace } from '@/lib/types';
import { cn } from '@/lib/utils';
import { effectiveShortcut, shortcutLabel, useShortcutBindings } from '@/lib/keyboardShortcuts';
import { useUiStore } from '@/stores/useUiStore';
import { Button, Kbd } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip } from '@/components/ui/tooltip';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { CreateWorkspaceDialog } from '@/components/workspace/CreateWorkspaceDialog';
import { ProjectCodegraphDialog } from '@/components/project/ProjectCodegraphDialog';
import { WorktreePostscriptDialog } from '@/components/project/WorktreePostscriptDialog';
import { RenameDialog } from '@/components/project/RenameDialog';
import { AddProjectDialog } from '@/components/project/AddProjectDialog';
import { WorkspaceTreeItem } from '@/components/workspace/WorkspaceTreeItem';
import { ResizeHandle } from '@/components/layout/ResizeHandle';
import { LEFT } from '@/lib/layout';
import { useLayoutWidths } from '@/lib/useLayoutWidths';
import { readProjectOrder, useNavigationOrder } from '@/lib/useNavigationOrder';
import type { WorktreePull } from './PullRequests';

type ProjectPulls = { repository?: string; error?: string; stale?: boolean; worktreePulls?: WorktreePull[] };

const focusDemo = import.meta.env.DEV
  && new URLSearchParams(location.search).has('mock') && new URLSearchParams(location.search).has('project-focus');

export function Sidebar({ pullRequestsByProject }: { pullRequestsByProject?: Record<string, ProjectPulls> } = {}) {
  const paletteKey = effectiveShortcut('palette', useShortcutBindings());
  const { data: projects = [], isSuccess: projectsLoaded } = useProjects();
  const projectOrder = useNavigationOrder('projects', projects.map((p) => p.id), 'vertical', projectsLoaded);
  const projectsById = new Map(projects.map((p) => [p.id, p]));
  const selectedId = useUiStore((s) => s.projectId);
  const focusedProject = projectsById.get(selectedId ?? '') ?? projects[0];
  const open = useUiStore((s) => s.sidebarOpen);
  const newWsFor = useUiStore((s) => s.newWorkspaceFor);
  const addOpen = useUiStore((s) => s.addProjectOpen);
  const creatingFor = projects.find((p) => p.id === newWsFor) ?? null;
  const { left: width, leftMax } = useLayoutWidths();
  const ui = useUiStore.getState;
  const qc = useQueryClient();
  const removeProject = useMutation({
    mutationFn: (id: string) => api.projectDelete(id, false),
    onSuccess: async (_, id) => {
      await qc.cancelQueries({ queryKey: qk.projects, exact: true });
      const order = readProjectOrder((qc.getQueryData<Project[]>(qk.projects) ?? []).map((project) => project.id));
      const index = order.indexOf(id);
      const nextId = order[index - 1] ?? order[index + 1];
      qc.setQueryData<Project[]>(qk.projects, (current) => current?.filter((project) => project.id !== id));
      if (ui().projectId === id) {
        if (nextId) {
          selectProject(nextId, qc.getQueryData<Workspace[]>(qk.workspaces(nextId, true)));
          ui().setCollapsed(nextId, false);
        } else {
          ui().selectWorkspace('', null);
        }
      }
      await qc.invalidateQueries();
    },
    onError: (error) => console.error('Could not remove project', error),
  });

  return (
    <>
      <PanelReveal width={open ? width : 0} side="left" splitter={
        <ResizeHandle
          side="left"
          label="Resize sidebar"
          value={width}
          min={LEFT.min}
          max={leftMax}
          onChange={(px) => ui().setSidebarWidth(px)}
          onReset={() => ui().setSidebarWidth(LEFT.def)}
        />
      }>
        <SidebarLayout aria-label="Sidebar" style={{ width }} className="gap-2 pb-2">
          <button
            type="button"
            onClick={() => ui().setCmdOpen(true)}
            aria-keyshortcuts={shortcutLabel(paletteKey, true)}
            className="mx-2 flex h-9 items-center gap-2 rounded-lg border border-input bg-surface px-2 text-left text-muted-foreground hover:bg-accent"
          >
            <Search className="size-4 shrink-0" />
            <TruncatedText className="flex-1 truncate text-xs">Search conversations, commands…</TruncatedText>
            <Kbd>{shortcutLabel(paletteKey)}</Kbd>
          </button>

          {focusDemo && focusedProject ? (
            <nav className="mx-2 flex min-h-0 flex-1 flex-col overflow-y-auto py-1" aria-label="Project workspaces">
              <ProjectNode key={focusedProject.id} project={focusedProject} reorder={projectOrder} pulls={pullRequestsByProject?.[focusedProject.id]} removeProject={removeProject}
                switcher={<FocusProjectSwitcher project={focusedProject} projects={projects} />} />
            </nav>
          ) : <div className="mx-2 flex min-h-0 flex-1 flex-col py-1">
            <div className="flex h-8 shrink-0 items-center justify-between pl-2">
              <span className="text-sm font-medium text-muted-foreground">Projects</span>
              <RecentProjects projects={projects} />
            </div>
            <nav data-reorder-scroll className="-mx-1 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-1" aria-label="Projects">
              {projects.length === 0 ? (
                <p className="px-2 py-6 text-center text-xs text-muted-foreground">No projects yet. Click + to add or restore a project.</p>
              ) : (
                projectOrder.order.map((id) => <ProjectNode key={id} project={projectsById.get(id)!} reorder={projectOrder} pulls={pullRequestsByProject?.[id]} removeProject={removeProject} />)
              )}
            </nav>
          </div>}
        </SidebarLayout>
      </PanelReveal>
      {creatingFor ? <CreateWorkspaceDialog project={creatingFor} open onOpenChange={(o) => !o && ui().setNewWorkspaceFor(null)} /> : null}
      <AddProjectDialog open={addOpen} onOpenChange={(o) => ui().setAddProjectOpen(o)} />
    </>
  );
}

type ProjectRemoval = { mutate: (id: string) => void; isPending: boolean };

function selectProject(id: string, workspaces: Workspace[] = []) {
  const ui = useUiStore.getState();
  const available = workspaces.filter((ws) => ws.project_id === id && ws.deleted_at == null
    && (ws.archived_at == null || ui.reopenedWorkspaceIds.includes(ws.id)));
  const recent = ui.recentWorkspaceIds.find((workspaceId) => available.some((ws) => ws.id === workspaceId));
  ui.selectWorkspace(id, recent ?? available[0]?.id ?? null);
}

function RecentProjects({ projects }: { projects: Project[] }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const qc = useQueryClient();
  const closed = useQuery({ queryKey: qk.removedProjects, queryFn: api.removedProjects, enabled: open });
  const reopen = useMutation({
    mutationFn: (id: string) => api.projectRestore(id),
    onSuccess: async (project) => {
      const ui = useUiStore.getState();
      ui.selectWorkspace(project.id, null);
      ui.setCollapsed(project.id, false);
      await Promise.all([
        qc.invalidateQueries({ queryKey: qk.projects }),
        qc.invalidateQueries({ queryKey: qk.allWorkspaces }),
        qc.invalidateQueries({ queryKey: qk.historySessions }),
      ]);
      setOpen(false);
    },
  });
  const openIds = new Set(projects.map(({ id }) => id));
  const query = search.trim().toLowerCase();
  const matches = (closed.data ?? []).filter(({ id, name, path }) =>
    !openIds.has(id) && (name.toLowerCase().includes(query) || path.toLowerCase().includes(query)));

  return (
    <Popover open={open} onOpenChange={(next) => { setOpen(next); if (next) setSearch(''); }}>
      <PopoverTrigger asChild>
        <Button variant="muted" size="icon-sm" aria-label="Recent projects" title="Recent projects">
          <Plus />
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Recent projects" className="flex max-h-[min(26rem,var(--popup-height))] w-72 flex-col overflow-hidden p-0"
        onCloseAutoFocus={(event) => { if (useUiStore.getState().addProjectOpen) event.preventDefault(); }}>
        <div className="shrink-0 border-b border-border p-2">
          <Input aria-label="Search projects" placeholder="Search projects…" value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        <div className="min-h-0 overflow-y-auto overscroll-contain p-1.5">
          <h3 className="px-2 py-1 text-xs font-medium text-muted-foreground">Recent Projects</h3>
          {closed.isPending && <p role="status" className="px-2 py-2 text-xs text-muted-foreground">Loading projects…</p>}
          {closed.isError && <p role="alert" className="px-2 py-2 text-xs text-destructive">Could not load closed projects.</p>}
          {reopen.isError && <p role="alert" className="px-2 py-2 text-xs text-destructive">{errMsg(reopen.error)}</p>}
          {closed.isSuccess && matches.length === 0 && <p className="px-2 py-2 text-xs text-muted-foreground">{query ? 'No matching projects' : 'No closed projects'}</p>}
          <ul>
            {matches.map((project) => (
              <li key={project.id}>
                <Button variant="ghost" size="sm"
                  className="w-full justify-start px-2" title={project.path}
                  disabled={reopen.isPending} onClick={() => reopen.mutate(project.id)}>
                  <TruncatedText className="truncate">{project.name}</TruncatedText>
                </Button>
              </li>
            ))}
          </ul>
        </div>
        <div className="shrink-0 border-t border-border p-1.5">
          <Button variant="ghost" size="sm" className="w-full justify-start px-2" disabled={reopen.isPending} onClick={() => {
            setOpen(false);
            useUiStore.getState().setAddProjectOpen(true);
          }}>
            <Plus data-icon="inline-start" /> Add project
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function RemoveProjectButton({ project, removal, className }: { project: Project; removal: ProjectRemoval; className?: string }) {
  return (
    <Button variant="muted" size="icon-sm" className={cn('shrink-0', className)}
      aria-label={`Close ${project.name}`} title={`Close ${project.name}`}
      disabled={removal.isPending} onClick={() => removal.mutate(project.id)}>
      <X />
    </Button>
  );
}

function FocusProjectSwitcher({ project, projects }: { project: Project; projects: Project[] }) {
  const { data: workspaces } = usePaletteWorkspaces();

  useEffect(() => {
    if (!workspaces || projects.some(({ id }) => id === useUiStore.getState().projectId)) return;
    selectProject(project.id, workspaces);
  }, [project.id, projects, workspaces]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" aria-label={`Switch project: ${project.name}`} className="min-w-0 flex-1 justify-between">
          <TruncatedText className="truncate">{project.name}</TruncatedText>
          <ChevronsUpDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {projects.map(({ id, name }) => (
          <DropdownMenuItem key={id} onSelect={() => { if (id !== project.id) selectProject(id, workspaces); }}>
            <span className="flex-1">{name}</span>
            {id === project.id && <Check aria-label="Current project" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => useUiStore.getState().setAddProjectOpen(true)}><Plus /> Add or manage projects</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ProjectNode({ project, reorder, switcher, pulls, removeProject }: {
  project: Project;
  reorder: ReturnType<typeof useNavigationOrder>;
  switcher?: ReactNode;
  pulls?: ProjectPulls;
  removeProject: ProjectRemoval;
}) {
  const pathLabel = usePathLabel();
  const collapsed = useUiStore((s) => !!s.collapsed[project.id]);
  const toggle = useUiStore((s) => s.toggleCollapsed);
  const selectedProject = useUiStore((s) => s.projectId === project.id);
  const selectedWs = useUiStore((s) => s.workspaceId);
  const statuses = useUiStore((s) => s.statuses);
  const reopenedWorkspaceIds = useUiStore((s) => s.reopenedWorkspaceIds);
  const { data: projectWorkspaces = [], isSuccess: workspacesLoaded } = useWorkspaces(project.id, true);
  const workspaces = projectWorkspaces.filter((w) => w.deleted_at == null && (w.archived_at == null || reopenedWorkspaceIds.includes(w.id)));
  const workspaceOrder = useNavigationOrder(`workspaces:${project.id}`, workspaces.map((w) => w.id), 'vertical', workspacesLoaded);
  const workspacesById = new Map(workspaces.map((w) => [w.id, w]));
  const [renaming, setRenaming] = useState(false);
  const [editingPostscript, setEditingPostscript] = useState(false);
  const [showCodegraph, setShowCodegraph] = useState(false);
  const qc = useQueryClient();
  const repository = !project.missing && (!pulls?.error || pulls.stale) ? pulls?.repository : undefined;
  const pullsByBranch = new Map<string, WorktreePull[]>();
  if (repository) {
    for (const pull of pulls?.worktreePulls ?? []) {
      const branchPulls = pullsByBranch.get(pull.headRefName) ?? [];
      branchPulls.push(pull);
      pullsByBranch.set(pull.headRefName, branchPulls);
    }
    for (const branchPulls of pullsByBranch.values()) {
      branchPulls.sort((a, b) => Number(b.state === 'OPEN') - Number(a.state === 'OPEN') || b.number - a.number);
    }
  }

  return (
    <div className="flex flex-col">
      <div {...(switcher ? {} : reorder.row(project.id))} className={cn('group flex items-center rounded-lg transition-colors motion-reduce:transition-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        selectedProject && (selectedWs ? 'bg-muted/55' : 'bg-sidebar-accent font-medium text-sidebar-accent-foreground ring-1 ring-inset ring-sidebar-primary/25'), reorder.indicator)}>
        {!switcher && (
          <Button type="button" variant="ghost" size="icon-sm" className="shrink-0"
            aria-label={`${collapsed ? 'Expand' : 'Collapse'} ${project.name}`} aria-expanded={!collapsed}
            onClick={() => toggle(project.id)}>
            <ChevronRight className={cn('text-muted-foreground transition-transform duration-150 motion-reduce:transition-none', !collapsed && 'rotate-90')} />
          </Button>
        )}
        {switcher ?? <button
          {...reorder.item(project.id)}
          type="button"
          className="flex h-8 min-w-0 flex-1 touch-none select-none items-center gap-1.5 rounded-lg px-1.5 text-left focus-visible:outline-2 focus-visible:outline-sidebar-ring focus-visible:-outline-offset-2"
          aria-current={selectedProject ? 'true' : undefined}
          onClick={() => {
            if (!selectedProject) {
              useUiStore.getState().selectWorkspace(project.id, workspaceOrder.order[0] ?? null);
              if (collapsed) toggle(project.id);
            }
          }}
        >
          <TruncatedText className={cn('min-w-0 flex-1 truncate text-sm font-medium', selectedProject && 'font-semibold')}>{project.name}</TruncatedText>
          {project.missing ? (
            <Tooltip content="The project folder no longer exists">
              <AlertTriangle className="size-3.5 shrink-0 text-st-blocked" />
            </Tooltip>
          ) : null}
        </button>}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="muted" size="icon-sm" className="shrink-0 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 data-[state=open]:opacity-100" aria-label="Project options">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem disabled className="font-mono text-xs">
              {pathLabel(project.path)}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setRenaming(true)}>Rename</DropdownMenuItem>
            <DropdownMenuItem disabled={project.missing} onSelect={() => setShowCodegraph(true)}>CodeGraph Index</DropdownMenuItem>
            <DropdownMenuItem disabled={project.missing} onSelect={() => setEditingPostscript(true)}>Worktree Postscript</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <RemoveProjectButton project={project} removal={removeProject} className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100" />
        <Tooltip content={`New workspace in ${project.name}`}>
          <Button
            variant="muted"
            size="icon-sm"
            className="shrink-0"
            onClick={() => useUiStore.getState().setNewWorkspaceFor(project.id)}
            aria-label={`New workspace in ${project.name}`}
            disabled={project.missing}
          >
            <Plus />
          </Button>
        </Tooltip>
      </div>
      <AnimatePresence initial={false}>
        {(switcher || !collapsed) && <ProjectList>
          {workspaces.length === 0 ? <li className="px-2 py-1.5 text-xs text-muted-foreground">No workspaces yet</li> : null}
          {workspaceOrder.order.map((id) => {
            const w = workspacesById.get(id)!;
            const mine = w.archived_at == null ? Object.values(statuses).filter((s) => s.workspace_id === w.id) : [];
            const needs = mine.some((s) => s.state === 'blocked' || s.state === 'error');
            const running = mine.some((s) => s.state === 'working');
            const on = selectedWs === w.id;
            const isWt = w.dir_kind === 'worktree';
            const linkedPulls = isWt && !w.worktree_removed && w.branch ? pullsByBranch.get(w.branch) : undefined;
            return (
              <WorkspaceTreeItem
                key={w.id}
                workspace={w}
                reorder={workspaceOrder}
                selected={on}
                running={running}
                needsAttention={needs}
                repository={repository}
                linkedPulls={linkedPulls}
                onSelect={() => useUiStore.getState().selectWorkspace(project.id, w.id)}
              />
            );
          })}
        </ProjectList>}
      </AnimatePresence>
      <RenameDialog
        open={renaming}
        onOpenChange={setRenaming}
        title="Rename project"
        initial={project.name}
        onSave={async (name) => {
          await api.projectRename(project.id, name);
          qc.invalidateQueries({ queryKey: qk.projects });
        }}
      />
      {showCodegraph && <ProjectCodegraphDialog project={project} onClose={() => setShowCodegraph(false)} />}
      {editingPostscript && <WorktreePostscriptDialog projectId={project.id} onClose={() => setEditingPostscript(false)} />}
    </div>
  );
}

function ProjectList({ children }: { children: React.ReactNode }) {
  const reduced = useReduceInterfaceMotion();
  const present = useIsPresent();
  return (
    <motion.ul
      className="ml-4 flex flex-col gap-0.5 overflow-clip before:pointer-events-none before:h-0.5 before:shrink-0 before:content-['']"
      {...(!present && { inert: '' })}
      aria-hidden={!present || undefined}
      initial={{ height: reduced ? 'auto' : 0 }}
      animate={{ height: 'auto' }}
      exit={{ height: 0, transition: interfaceTransition(reduced, true) }}
      transition={interfaceTransition(reduced)}
    >
      {children}
    </motion.ul>
  );
}
