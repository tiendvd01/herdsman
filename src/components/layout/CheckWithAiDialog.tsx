import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { setComposerDraft } from '@/components/composer/Composer';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader } from '@/components/ui/dialog';
import { Label, NativeSelect } from '@/components/ui/input';
import { createWorkspaceSession, openStoredSession } from '@/lib/actions';
import { api, errMsg } from '@/lib/api';
import { qk, useProjects } from '@/lib/queries';
import { useFileStore } from '@/stores/useFileStore';
import { useUiStore } from '@/stores/useUiStore';

export function promptExcerpt(text: string, limit: number) {
  return text.length > limit ? `${text.slice(0, limit)}\n[Truncated. See GitHub for the full text.]` : text;
}

export function CheckWithAiDialog({
  repository, number, title, projectId, preferredBranch, action = 'Check', newWorkspace = false, getPrompt, onClose, onReturnFocus,
}: {
  /** Start with "New workspace" selected; the user can still switch to an existing one. */
  newWorkspace?: boolean;
  repository: string;
  number: number;
  title: string;
  projectId?: string;
  preferredBranch?: string | null;
  action?: 'Check' | 'Rebase';
  getPrompt: () => string | Promise<string>;
  onClose: () => void;
  onReturnFocus: () => void;
}) {
  const currentWorkspace = useUiStore((state) => state.workspaceId);
  const currentProject = useUiStore((state) => state.projectId);
  const qc = useQueryClient();
  const projects = useProjects();
  const workspaces = useQuery({
    queryKey: projectId ? qk.workspaces(projectId) : [...qk.allWorkspaces, 'active'],
    queryFn: () => api.workspaceList(projectId),
  });
  const projectNames = new Map(projects.data?.filter((project) => !project.missing).map(({ id, name }) => [id, name]));
  const available = workspaces.data?.filter((workspace) =>
    (!projectId || workspace.project_id === projectId) && projectNames.has(workspace.project_id)
    && !workspace.worktree_removed && workspace.archived_at == null && workspace.deleted_at == null,
  ) ?? [];
  const [chosenWorkspace, setChosenWorkspace] = useState<string>();
  const preferredWorkspace = (preferredBranch ? available.find(({ branch }) => branch === preferredBranch) : undefined)
    ?? available.find(({ id }) => id === currentWorkspace)
    ?? (available.length === 1 ? available[0] : undefined);
  const workspace = chosenWorkspace === undefined
    ? preferredWorkspace : available.find(({ id }) => id === chosenWorkspace);
  const projectOptions = projects.data?.filter((project) => !project.missing) ?? [];
  const [chosenProject, setChosenProject] = useState<string>();
  const project = projectOptions.find(({ id }) => id === (chosenProject ?? projectId ?? currentProject))
    ?? (chosenProject === undefined && projectOptions.length === 1 ? projectOptions[0] : undefined);
  const [engine, setEngine] = useState<'claude' | 'codex'>('claude');
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<string>();
  const inFlight = useRef(false);

  const [mode, setMode] = useState<'existing' | 'new'>(newWorkspace ? 'new' : 'existing');
  const createNew = mode === 'new';

  async function openSession() {
    if ((createNew ? !project : !workspace) || inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setFailure(undefined);
    try {
      const prompt = await getPrompt();
      if (createNew) {
        const created = await api.workspaceCreate({
          projectId: project!.id, name: `${action} ${repository} #${number}`, dir: { kind: 'project' }, engine,
        });
        setComposerDraft(created.session.id, prompt);
        void useFileStore.getState().activate(created.workspace.project_id);
        await openStoredSession(qc, created);
        useUiStore.getState().setScreen('projects');
        return;
      }
      if (!workspace) return;
      const session = await createWorkspaceSession(qc, workspace.id, engine, `${action} ${repository} #${number}`);
      setComposerDraft(session.id, prompt);
      void useFileStore.getState().activate(workspace.project_id);
      const ui = useUiStore.getState();
      ui.reopenWorkspace(workspace.project_id, workspace.id);
      ui.selectSession(workspace.id, session.id);
      ui.setScreen('projects');
    } catch (error) {
      setFailure(errMsg(error));
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  const loading = workspaces.isPending || projects.isPending;
  const loadError = workspaces.isError || projects.isError;
  return (
    <Dialog open onOpenChange={(open) => { if (!open && !inFlight.current) onClose(); }}>
      <DialogContent hideClose={pending} onCloseAutoFocus={(event) => {
        event.preventDefault();
        onReturnFocus();
      }}>
        <DialogHeader title={action === 'Rebase' ? 'Rebase' : 'Check with AI'} description={`${repository} #${number} · ${title}`} />
        <div className="flex flex-col gap-2">
          <Label htmlFor="ai-check-target">Open in</Label>
          <NativeSelect id="ai-check-target" value={mode} disabled={pending} onChange={(event) => setMode(event.target.value === 'new' ? 'new' : 'existing')}>
            <option value="existing">Existing workspace</option>
            <option value="new">New workspace</option>
          </NativeSelect>
          {createNew ? (<>
          <Label htmlFor="ai-check-project">Project</Label>
          <NativeSelect id="ai-check-project" value={project?.id ?? ''} disabled={pending || !projectOptions.length} onChange={(event) => setChosenProject(event.target.value)}>
            <option value="" disabled>{projects.isPending ? 'Loading projects…' : 'Choose a project'}</option>
            {projectOptions.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </NativeSelect>
          <p className="text-xs text-muted-foreground">A new workspace is created in the project folder.</p>
          </>) : (<>
          <Label htmlFor="ai-check-workspace">Workspace</Label>
          <NativeSelect id="ai-check-workspace" value={workspace?.id ?? ''} disabled={pending || !available.length} onChange={(event) => setChosenWorkspace(event.target.value)}>
            <option value="" disabled>{loading ? 'Loading workspaces…' : 'Choose a workspace'}</option>
            {available.map(({ id, project_id, name, branch, work_dir }) => (
              <option key={id} value={id}>{projectNames.get(project_id)} · {name || branch || work_dir}</option>
            ))}
          </NativeSelect>
          </>)}
          <Label htmlFor="ai-check-engine">Engine</Label>
          <NativeSelect id="ai-check-engine" value={engine} disabled={pending} onChange={(event) => setEngine(event.target.value === 'codex' ? 'codex' : 'claude')}>
            <option value="claude">Claude</option>
            <option value="codex">Codex</option>
          </NativeSelect>
        </div>
        {loadError && <Alert variant="destructive"><AlertDescription>Could not load workspaces.</AlertDescription></Alert>}
        {!createNew && !loading && !loadError && !available.length && <p className="text-sm text-muted-foreground">Add an active workspace in Projects to continue.</p>}
        {failure && <Alert variant="destructive"><AlertDescription>{failure}</AlertDescription></Alert>}
        <DialogFooter>
          <Button variant="outline" disabled={pending} onClick={onClose}>Cancel</Button>
          <Button disabled={(createNew ? !project : !workspace) || pending} onClick={() => void openSession()}>
            {pending ? 'Preparing session…' : 'Open session'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
