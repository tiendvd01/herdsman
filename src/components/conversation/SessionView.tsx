// Keep streaming after the tab is first shown, until its panel is removed.
import { useEffect, useState } from 'react';
import { Bot, Download, RotateCcw } from 'lucide-react';
import { api, errMsg } from '@/lib/api';
import type { Session, Workspace } from '@/lib/types';
import { useUiStore } from '@/stores/useUiStore';
import { useSessionStore } from '@/stores/useSessionStore';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { qk } from '@/lib/queries';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { useLiveStatus } from '@/components/layout/WorkspaceView';
import { ENGINE_LABEL } from '@/components/ui/engine-icon';
import { COLUMN, MessageList } from './MessageList';
import { EmptySession } from './EmptySession';
import { BranchPicker, BranchLabel } from '@/components/composer/BranchPicker';
import { Composer } from '@/components/composer/Composer';
import { QuestionCard, type UserQuestion } from '@/components/permission/QuestionCard';
import { PermissionCard } from '@/components/permission/PermissionCard';

export function SessionView({ session, ws, visible = true }: { session: Session; ws: Workspace; visible?: boolean }) {
  const qc = useQueryClient();
  const view = useSessionStore((s) => s.sessions[session.id]);
  const status = useLiveStatus(session);
  const [opening, setOpening] = useState(true);
  const [resuming, setResuming] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [nonce, setNonce] = useState(0);
  const agentName = ENGINE_LABEL[session.engine] ?? 'Agent';
  const historyOnly = ws.deleted_at != null;

  const watchCheckout = visible && !historyOnly && ws.dir_kind === 'project';
  const { data: checkout, refetch: refetchCheckout } = useQuery({
    queryKey: qk.projectCheckout(ws.project_id),
    queryFn: () => api.projectCheckout(ws.project_id),
    enabled: watchCheckout,
    refetchInterval: 5000,
  });
  useEffect(() => {
    if (!watchCheckout) return;
    const refresh = () => { void refetchCheckout(); };
    refresh();
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, [watchCheckout, refetchCheckout]);

  const branch = ws.dir_kind === 'project'
    ? checkout?.kind === 'branch' ? checkout.name : checkout ? 'Detached HEAD' : null
    : ws.worktree_removed ? null : ws.branch;

  useEffect(() => {
    let active = true;
    setOpening(true);
    useSessionStore.getState().reset(session.id);
    api.sessionOpen(session.id)
      .catch((e) => {
        if (active) toast(errMsg(e), 'error');
      })
      .finally(() => {
        if (active) setOpening(false);
      });
    return () => {
      active = false;
      api.sessionCloseView(session.id).catch(() => {});
      useSessionStore.getState().release(session.id); // free memory; reopening replays from the event log
    };
  }, [session.id, historyOnly, nonce]);

  const needsResume = !opening && !!view?.closed && (status === 'error' || status === 'done');

  async function resume() {
    setResuming(true);
    try {
      await api.sessionResume(session.id);
      qc.invalidateQueries({ queryKey: qk.sessions(ws.id) });
      setNonce((n) => n + 1);
    } catch (e) {
      toast(errMsg(e), 'error');
    } finally {
      setResuming(false);
    }
  }

  async function exportDiagnostics() {
    setExporting(true);
    try {
      if (await api.sessionExportDiagnostics(session.id)) toast('Session diagnostics exported');
    } catch (e) {
      toast(errMsg(e), 'error');
    } finally {
      setExporting(false);
    }
  }

  const isEmpty = view?.loaded && view.items.length === 0 && !view.streaming;
  const working = !historyOnly && !view?.closed && !view?.error && (status === 'working' || status === 'blocked');

  return (
    <div data-slot="chat" className="flex min-h-0 flex-1 flex-col">
      {!view?.loaded && !view?.error ? (
        <div className="flex flex-1 items-center justify-center text-xs text-muted-foreground">{historyOnly ? 'Loading conversation…' : 'Connecting to agent…'}</div>
      ) : isEmpty && !working ? (
        <EmptySession />
      ) : (
        <MessageList key={session.id} sessionId={session.id} working={working} agentName={agentName} />
      )}
      {view?.syncError && !view.error ? (
        <div role="status" className={`${COLUMN} pb-2 text-sm text-muted-foreground`}>
          Conversation synchronization is incomplete. {view.syncError}
        </div>
      ) : null}
      {historyOnly && view?.error ? (
        <div role="status" className={`${COLUMN} pb-2 text-sm text-muted-foreground`}>
          Conversation synchronization is incomplete. {view.error}
        </div>
      ) : null}
      {!historyOnly && (view?.error || needsResume) ? (
        <div className={`${COLUMN} pb-2`}>
          <div role="status" className="flex items-start gap-3 rounded-lg border border-border bg-background py-3 pl-4 pr-2">
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-sm font-medium">{view?.error ? 'Could not connect to the agent' : status === 'error' ? 'The agent stopped unexpectedly' : 'The agent is stopped'}</span>
              <span className="text-xs text-muted-foreground">{view?.error ?? 'Resume to continue the conversation.'}</span>
            </div>
            <Button size="sm" variant="outline" onClick={resume} disabled={resuming}>
              <RotateCcw /> {resuming ? 'Resuming…' : 'Resume'}
            </Button>
          </div>
        </div>
      ) : null}
      {!view?.closed && !view?.error && view?.pending.map((p) => p.tool === 'UserQuestion'
        ? <QuestionCard key={`${session.id}:${p.id}`} sessionId={session.id} requestId={p.id} questions={p.input.questions as UserQuestion[]} agentName={agentName} />
        : <PermissionCard key={`${session.id}:${p.id}`} sessionId={session.id} req={p} agentName={agentName} />)}
      {(view?.loaded || view?.error) && (
        <div className={`${COLUMN} flex shrink-0 flex-wrap justify-end gap-1 pb-1`}>
          <Button size="xs" variant="ghost" onClick={exportDiagnostics} disabled={exporting}>
            <Download /> Export diagnostics
          </Button>
          {view.loaded && (
            <Button size="xs" variant="ghost" onClick={() => useUiStore.getState().setRightTab('agents')}>
              <Bot /> Agents
            </Button>
          )}
        </div>
      )}
      {!historyOnly && <Composer
        session={session}
        status={status}
        mode={view?.mode ?? session.permission_mode}
        disabled={opening || !!view?.error || (!!view?.closed && !needsResume)}
        onNeedResume={needsResume ? resume : undefined}
        agentName={agentName}
        firstPrompt={!!isEmpty}
        branch={branch && (ws.dir_kind === 'project'
          ? <BranchPicker projectId={ws.project_id} label={branch} current={checkout?.kind === 'branch' ? checkout.name : undefined} />
          : <BranchLabel label={branch} />)}
      />}
    </div>
  );
}
