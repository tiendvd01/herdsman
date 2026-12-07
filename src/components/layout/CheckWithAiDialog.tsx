import { useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { setComposerDraft } from '@/components/composer/Composer';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader } from '@/components/ui/dialog';
import { Label, NativeSelect } from '@/components/ui/input';
import { createWorkspaceSession } from '@/lib/actions';
import { api, errMsg } from '@/lib/api';
import { qk, useProjects } from '@/lib/queries';
import { useFileStore } from '@/stores/useFileStore';
import { useUiStore } from '@/stores/useUiStore';

export function promptExcerpt(text: string, limit: number) {
  return text.length > limit ? `${text.slice(0, limit)}\n[Truncated. See GitHub for the full text.]` : text;
}

export function CheckWithAiDialog({
  repository, number, title, projectId, preferredBranch, action = 'Check', getPrompt, onClose, onReturnFocus,
}: {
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
  const [engine, setEngine] = useState<'claude' | 'codex'>('claude');
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<string>();
  const inFlight = useRef(false);

  async function openSession() {
    if (!workspace || inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setFailure(undefined);
    try {
      const prompt = await getPrompt();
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
          <Label htmlFor="ai-check-workspace">Workspace</Label>
          <NativeSelect id="ai-check-workspace" value={workspace?.id ?? ''} disabled={pending || !available.length} onChange={(event) => setChosenWorkspace(event.target.value)}>
            <option value="" disabled>{loading ? 'Loading workspaces…' : 'Choose a workspace'}</option>
            {available.map(({ id, project_id, name, branch, work_dir }) => (
              <option key={id} value={id}>{projectNames.get(project_id)} · {name || branch || work_dir}</option>
            ))}
          </NativeSelect>
          <Label htmlFor="ai-check-engine">Engine</Label>
          <NativeSelect id="ai-check-engine" value={engine} disabled={pending} onChange={(event) => setEngine(event.target.value === 'codex' ? 'codex' : 'claude')}>
            <option value="claude">Claude</option>
            <option value="codex">Codex</option>
          </NativeSelect>
        </div>
        {loadError && <Alert variant="destructive"><AlertDescription>Could not load workspaces.</AlertDescription></Alert>}
        {!loading && !loadError && !available.length && <p className="text-sm text-muted-foreground">Add an active workspace in Projects to continue.</p>}
        {failure && <Alert variant="destructive"><AlertDescription>{failure}</AlertDescription></Alert>}
        <DialogFooter>
          <Button variant="outline" disabled={pending} onClick={onClose}>Cancel</Button>
          <Button disabled={!workspace || pending} onClick={() => void openSession()}>
            {pending ? 'Preparing session…' : 'Open session'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
