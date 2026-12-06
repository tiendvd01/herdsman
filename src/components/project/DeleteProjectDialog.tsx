import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ConfirmDialog } from '@/components/ui/alert-dialog';
import { api, errMsg } from '@/lib/api';
import type { Project } from '@/lib/types';
import { useUiStore } from '@/stores/useUiStore';
import { toast } from '@/components/ui/toast';

export function DeleteProjectDialog({ project, open, onOpenChange, permanent = false }: { project: Project; open: boolean; onOpenChange: (o: boolean) => void; permanent?: boolean }) {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => { if (!busy) onOpenChange(next); }}
      busy={busy}
      title={permanent ? `Permanently delete “${project.name}”?` : `Remove project “${project.name}” from Herdsman?`}
      description={permanent
        ? 'Running processes will be stopped. The project, its workspaces, and session history will be deleted from Herdsman. Project files and worktree folders stay on disk.'
        : 'This hides the project from the sidebar. You can bring it back from + Projects with its workspaces and session history.'}
      confirmLabel={permanent ? 'Delete permanently' : 'Remove'}
      destructive={permanent}
      onConfirm={async () => {
        setBusy(true);
        try {
          await api.projectDelete(project.id, permanent);
          const ui = useUiStore.getState();
          if (ui.projectId === project.id) ui.selectWorkspace('', null);
          qc.invalidateQueries();
          onOpenChange(false);
          toast(`${permanent ? 'Deleted' : 'Removed'} project ${project.name}`);
        } catch (e) {
          toast(errMsg(e), 'error');
        } finally {
          setBusy(false);
        }
      }}
    />
  );
}
