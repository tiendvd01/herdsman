import { AnimatePresence, motion, useIsPresent } from 'motion/react';
import { interfaceTransition, useReduceInterfaceMotion } from '@/lib/interfaceMotion';
import { PanelReveal } from './PanelReveal';
import { usePathLabel } from '@/lib/homePath';
import { SidebarLayout } from './SidebarLayout';
import { TruncatedText } from '@/components/ui/truncated-text';
// Left sidebar: app header, ⌘K search, projects → workspaces, hc status.
import { useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Check, ChevronsUpDown, ChevronRight, GitBranch, GitMerge, GitPullRequest, GitPullRequestClosed, GitPullRequestDraft, MoreHorizontal, Plus, Search, Square } from 'lucide-react';
import { api } from '@/lib/api';
import { qk, usePaletteWorkspaces, useProjects, useWorkspaces } from '@/lib/queries';
import type { Project } from '@/lib/types';
import { cn } from '@/lib/utils';
import { effectiveShortcut, shortcutLabel, useShortcutBindings } from '@/lib/keyboardShortcuts';
import { useUiStore } from '@/stores/useUiStore';
import { Badge } from '@/components/ui/badge';
import { Button, Kbd } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Tooltip } from '@/components/ui/tooltip';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { CreateWorkspaceDialog } from '@/components/workspace/CreateWorkspaceDialog';
import { ProjectCodegraphDialog } from '@/components/project/ProjectCodegraphDialog';
import { WorktreePostscriptDialog } from '@/components/project/WorktreePostscriptDialog';
import { RenameDialog } from '@/components/project/RenameDialog';
import { DeleteProjectDialog } from '@/components/project/DeleteProjectDialog';
import { AddProjectDialog } from '@/components/project/AddProjectDialog';
import { WorkspaceMenu } from '@/components/workspace/WorkspaceMenu';
import { ResizeHandle } from '@/components/layout/ResizeHandle';
import { LEFT } from '@/lib/layout';
import { useLayoutWidths } from '@/lib/useLayoutWidths';
import { useNavigationOrder } from '@/lib/useNavigationOrder';
import { openOriginal, type WorktreePull } from './PullRequests';

type ProjectPulls = { repository?: string; error?: string; stale?: boolean; worktreePulls?: WorktreePull[] };

const pullStatuses = {
  OPEN: { label: 'Open', icon: GitPullRequest, variant: 'success' },
  DRAFT: { label: 'Draft', icon: GitPullRequestDraft, variant: 'outline' },
  MERGED: { label: 'Merged', icon: GitMerge, variant: 'outline' },
  CLOSED: { label: 'Closed', icon: GitPullRequestClosed, variant: 'danger' },
} as const;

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
              <ProjectNode key={focusedProject.id} project={focusedProject} reorder={projectOrder} pulls={pullRequestsByProject?.[focusedProject.id]}
                switcher={<FocusProjectSwitcher project={focusedProject} projects={projects} />} />
            </nav>
          ) : <div className="mx-2 flex min-h-0 flex-1 flex-col py-1">
            <div className="flex h-8 shrink-0 items-center justify-between pl-2">
              <span className="text-sm font-medium text-muted-foreground">Projects</span>
              <Tooltip content="Add or manage projects">
                <Button variant="muted" size="icon-sm" aria-label="Add or manage projects" onClick={() => ui().setAddProjectOpen(true)}>
                  <Plus />
                </Button>
              </Tooltip>
            </div>
            <nav data-reorder-scroll className="-mx-1 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-1" aria-label="Projects">
              {projects.length === 0 ? (
                <p className="px-2 py-6 text-center text-xs text-muted-foreground">No projects yet. Click + to add or restore a project.</p>
              ) : (
                projectOrder.order.map((id) => <ProjectNode key={id} project={projectsById.get(id)!} reorder={projectOrder} pulls={pullRequestsByProject?.[id]} />)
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

function FocusProjectSwitcher({ project, projects }: { project: Project; projects: Project[] }) {
  const { data: workspaces } = usePaletteWorkspaces();

  function selectProject(id: string) {
    const ui = useUiStore.getState();
    const available = workspaces?.filter((ws) => ws.project_id === id && ws.deleted_at == null
      && (ws.archived_at == null || ui.reopenedWorkspaceIds.includes(ws.id))) ?? [];
    const recent = ui.recentWorkspaceIds.find((workspaceId) => available.some((ws) => ws.id === workspaceId));
    ui.selectWorkspace(id, recent ?? available[0]?.id ?? null);
  }

  useEffect(() => {
    if (!workspaces || projects.some(({ id }) => id === useUiStore.getState().projectId)) return;
    selectProject(project.id);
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
          <DropdownMenuItem key={id} onSelect={() => { if (id !== project.id) selectProject(id); }}>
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

function ProjectNode({ project, reorder, switcher, pulls }: {
  project: Project;
  reorder: ReturnType<typeof useNavigationOrder>;
  switcher?: ReactNode;
  pulls?: ProjectPulls;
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
  const [deleting, setDeleting] = useState(false);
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
      <div {...(switcher ? {} : reorder.row(project.id))} className={cn('group flex items-center rounded-lg hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
        selectedProject && (selectedWs ? 'bg-muted' : 'bg-sidebar-accent font-medium text-sidebar-accent-foreground ring-1 ring-inset ring-sidebar-primary/25'), reorder.indicator)}>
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
            <Button variant="muted" size="icon-sm" className="shrink-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100" aria-label="Project options">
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
            <DropdownMenuItem destructive onSelect={() => setDeleting(true)}>
              Remove from Herdsman
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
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
              <li key={w.id} {...workspaceOrder.row(w.id)} className={cn(workspaceOrder.indicator,
                'group rounded-md hover:bg-sidebar-accent hover:text-sidebar-accent-foreground has-[[data-state=open]]:bg-sidebar-accent has-[[data-state=open]]:text-sidebar-accent-foreground',
                on && 'bg-sidebar-accent text-sidebar-accent-foreground ring-1 ring-inset ring-sidebar-primary/25')}>
                <div className="flex min-h-8 items-center">
                  <button
                    {...workspaceOrder.item(w.id)}
                    type="button"
                    aria-current={on ? 'page' : undefined}
                    title={isWt ? `Worktree · ${w.branch ?? w.work_dir}` : 'Project folder'}
                    className="flex min-w-0 flex-1 items-center gap-1.5 self-stretch touch-none select-none rounded-md pl-1.5 text-left focus-visible:outline-2 focus-visible:outline-sidebar-ring focus-visible:-outline-offset-2"
                    onClick={() => useUiStore.getState().selectWorkspace(project.id, w.id)}
                  >
                    {running ? (
                      <Spinner className="size-3.5" label="Agent running" />
                    ) : isWt ? (
                      <GitBranch className="size-3.5 shrink-0 text-muted-foreground" aria-label="Worktree" />
                    ) : (
                      <Square className="size-3.5 shrink-0 text-muted-foreground" aria-label="Project folder" />
                    )}
                    <TruncatedText className={cn('min-w-0 flex-1 truncate text-xs', on && 'font-medium underline underline-offset-2')}>{w.name ?? 'New workspace'}</TruncatedText>
                    {needs ? <span className="size-1.5 shrink-0 rounded-full bg-st-blocked" role="img" aria-label="Session awaiting approval" /> : null}
                  </button>
                  <WorkspaceMenu ws={w} variant="sidebar" />
                </div>
                {repository && linkedPulls?.length ? (
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 pb-1 pl-6 pr-1.5">
                    {linkedPulls.map((pull) => {
                      const status = pullStatuses[pull.state === 'OPEN' && pull.isDraft ? 'DRAFT' : pull.state];
                      return (
                        <button
                          key={pull.number}
                          type="button"
                          aria-label={`Open pull request #${pull.number} on GitHub · ${status.label}`}
                          title={`${status.label} pull request #${pull.number}`}
                          className={cn('inline-flex min-h-6 cursor-pointer items-center rounded-full hover:underline focus-visible:outline-2 focus-visible:outline-sidebar-ring focus-visible:-outline-offset-2',
                            pull.state === 'MERGED' && 'text-[color:color-mix(in_srgb,var(--git-graph-purple),var(--foreground)_25%)]')}
                          onClick={() => void openOriginal(repository, pull.number)}
                        >
                          <Badge variant={status.variant} className={cn('gap-1 rounded-full px-1.5 tabular-nums', pull.state === 'MERGED' && 'text-inherit')}>
                            <status.icon aria-hidden="true" />
                            #{pull.number}
                          </Badge>
                        </button>
                      );
                    })}
                  </div>
                ) : null}
              </li>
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
      <DeleteProjectDialog project={project} open={deleting} onOpenChange={setDeleting} />
    </div>
  );
}

function ProjectList({ children }: { children: React.ReactNode }) {
  const reduced = useReduceInterfaceMotion();
  const present = useIsPresent();
  return (
    <motion.ul
      className="ml-3 flex flex-col gap-0.5 overflow-clip border-l border-border pl-1 before:pointer-events-none before:h-0.5 before:shrink-0 before:content-['']"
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
