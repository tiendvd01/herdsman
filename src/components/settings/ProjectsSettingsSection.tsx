import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { MoreHorizontal, Plus } from 'lucide-react';
import { AddProjectDialog } from '@/components/project/AddProjectDialog';
import { DeleteProjectDialog } from '@/components/project/DeleteProjectDialog';
import { ProjectCodegraphDialog } from '@/components/project/ProjectCodegraphDialog';
import { RenameDialog } from '@/components/project/RenameDialog';
import { WorktreePostscriptDialog } from '@/components/project/WorktreePostscriptDialog';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { TruncatedText } from '@/components/ui/truncated-text';
import { api } from '@/lib/api';
import { qk, useSavedProjects } from '@/lib/queries';
import type { Project } from '@/lib/types';

export function ProjectsSettingsSection() {
  const projects = useSavedProjects();
  const qc = useQueryClient();
  const [adding, setAdding] = useState(false);
  const [action, setAction] = useState<{ kind: 'rename' | 'codegraph' | 'postscript' | 'remove'; project: Project } | null>(null);

  return (
    <div className="flex flex-col gap-3 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">Manage project folders and their settings.</p>
        <Button size="sm" onClick={() => setAdding(true)}><Plus data-icon="inline-start" /> Add or restore project</Button>
      </div>
      {projects.isPending && <p role="status" className="text-sm text-muted-foreground">Loading projects…</p>}
      {projects.isError && (
        <div className="flex items-center gap-2">
          <p role="alert" className="text-sm">Could not load projects.</p>
          <Button size="sm" variant="outline" onClick={() => projects.refetch()}>Retry</Button>
        </div>
      )}
      {projects.isSuccess && projects.data.length === 0 && <p className="text-sm text-muted-foreground">No projects yet.</p>}
      {!!projects.data?.length && (
        <ul aria-label="Registered projects" className="divide-y divide-border rounded-lg border border-border">
          {projects.data.map((project) => (
            <li key={project.id} className="flex items-center gap-3 px-3 py-2">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <TruncatedText className="truncate text-sm font-medium">{project.name}</TruncatedText>
                <TruncatedText className="truncate font-mono text-xs text-muted-foreground">{project.path}</TruncatedText>
                {project.missing && <span className="text-xs text-muted-foreground">Folder missing</span>}
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button size="icon-sm" variant="ghost" aria-label={`Options for ${project.name}`}><MoreHorizontal /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => setAction({ kind: 'rename', project })}>Rename</DropdownMenuItem>
                  <DropdownMenuItem disabled={project.missing} onSelect={() => setAction({ kind: 'codegraph', project })}>CodeGraph Index</DropdownMenuItem>
                  <DropdownMenuItem disabled={project.missing} onSelect={() => setAction({ kind: 'postscript', project })}>Worktree Postscript</DropdownMenuItem>
                  {!project.closed && <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => setAction({ kind: 'remove', project })}>Close project</DropdownMenuItem>
                  </>}
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          ))}
        </ul>
      )}
      {adding && <AddProjectDialog open onOpenChange={setAdding} />}
      {action?.kind === 'rename' && (
        <RenameDialog open initial={action.project.name} title="Rename project" onOpenChange={() => setAction(null)}
          onSave={async (name) => {
            await api.projectRename(action.project.id, name);
            void qc.invalidateQueries({ queryKey: qk.projects });
          }}
        />
      )}
      {action?.kind === 'codegraph' && <ProjectCodegraphDialog project={action.project} onClose={() => setAction(null)} />}
      {action?.kind === 'postscript' && <WorktreePostscriptDialog projectId={action.project.id} onClose={() => setAction(null)} />}
      {action?.kind === 'remove' && <DeleteProjectDialog open project={action.project} onOpenChange={() => setAction(null)} />}
    </div>
  );
}
