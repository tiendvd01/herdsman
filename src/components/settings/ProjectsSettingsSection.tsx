import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ChevronRight, Plus } from 'lucide-react';
import { AddProjectDialog } from '@/components/project/AddProjectDialog';
import { DeleteProjectDialog } from '@/components/project/DeleteProjectDialog';
import { ProjectCodegraphDialog } from '@/components/project/ProjectCodegraphDialog';
import { RenameDialog } from '@/components/project/RenameDialog';
import { WorktreePostscriptDialog } from '@/components/project/WorktreePostscriptDialog';
import { Button } from '@/components/ui/button';
import { TruncatedText } from '@/components/ui/truncated-text';
import { api } from '@/lib/api';
import { qk, useSavedProjects } from '@/lib/queries';

export function ProjectsSettingsSection() {
  const projects = useSavedProjects();
  const qc = useQueryClient();
  const [adding, setAdding] = useState(false);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [action, setAction] = useState<'rename' | 'codegraph' | 'postscript' | 'remove' | null>(null);
  const project = projects.data?.find((item) => item.id === projectId);

  if (project) {
    return (
      <div className="flex flex-col gap-4">
        <nav aria-label="Breadcrumb">
          <ol className="flex min-w-0 items-center gap-2 text-sm">
            <li>
              <button type="button" className="rounded-sm text-muted-foreground hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring" onClick={() => setProjectId(null)}>
                Projects
              </button>
            </li>
            <li className="flex min-w-0 items-center gap-2">
              <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              <TruncatedText aria-current="page" className="truncate">{project.name}</TruncatedText>
            </li>
          </ol>
        </nav>
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="break-words text-base font-semibold">{project.name}</h2>
          <TruncatedText className="truncate font-mono text-xs text-muted-foreground">{project.path}</TruncatedText>
          {project.missing && <span className="text-xs text-muted-foreground">Folder missing</span>}
          {project.closed && <span className="text-xs text-muted-foreground">Closed</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => setAction('rename')}>Rename</Button>
          <Button size="sm" variant="outline" disabled={project.missing} onClick={() => setAction('codegraph')}>CodeGraph Index</Button>
          <Button size="sm" variant="outline" disabled={project.missing} onClick={() => setAction('postscript')}>Worktree Postscript</Button>
          {!project.closed && <Button size="sm" variant="outline" onClick={() => setAction('remove')}>Close project</Button>}
        </div>
        {action === 'rename' && (
          <RenameDialog open initial={project.name} title="Rename project" onOpenChange={() => setAction(null)}
            onSave={async (name) => {
              await api.projectRename(project.id, name);
              void qc.invalidateQueries({ queryKey: qk.projects });
            }}
          />
        )}
        {action === 'codegraph' && <ProjectCodegraphDialog project={project} onClose={() => setAction(null)} />}
        {action === 'postscript' && <WorktreePostscriptDialog projectId={project.id} onClose={() => setAction(null)} />}
        {action === 'remove' && <DeleteProjectDialog open project={project} onOpenChange={() => setAction(null)} />}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold">Projects</h2>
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
            <li key={project.id}>
              <button type="button" className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left hover:bg-accent focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring" onClick={() => {
                setAction(null);
                setProjectId(project.id);
              }}>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <TruncatedText className="truncate text-sm font-medium">{project.name}</TruncatedText>
                  <TruncatedText className="truncate font-mono text-xs text-muted-foreground">{project.path}</TruncatedText>
                  {project.missing && <span className="text-xs text-muted-foreground">Folder missing</span>}
                </span>
                <ChevronRight aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {adding && <AddProjectDialog open onOpenChange={setAdding} />}
    </div>
  );
}
