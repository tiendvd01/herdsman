// Bridges events from the Rust backend into stores/query cache, plus OS notifications (FR-020).
import { useEffect } from 'react';
import { listen } from '@tauri-apps/api/event';
import { useQueryClient } from '@tanstack/react-query';
import { isPermissionGranted, requestPermission, sendNotification } from '@tauri-apps/plugin-notification';
import contract from '../../sidecar/src/runtime-contract.json';
import { runtimeContract } from '../../sidecar/src/runtime-contract.mjs';
import { useSessionStore } from '@/stores/useSessionStore';
import { useUiStore } from '@/stores/useUiStore';
import { api } from './api';
import { IS_MAC } from './platform';
import { qk } from './queries';
import type { AgentEvent, SessionStatus } from './types';

const { eventDisposition } = runtimeContract(contract);

const NOTIFY: Partial<Record<SessionStatus, string>> = {
  blocked: 'Agent needs your approval',
  error: 'Agent hit an error',
};

const notifiedTurns = new Map<string, number>();

interface Completion {
  seq: number;
  ts: number;
  title: string | null;
}

let notifyReady: Promise<boolean> | null = null;
async function notify(title: string, body: string, sound?: string) {
  notifyReady ??= (async () => (await isPermissionGranted()) || (await requestPermission()) === 'granted')()
    .finally(() => { notifyReady = null; });
  if (await notifyReady) sendNotification({ title, body, ...(sound ? { sound } : {}) });
}

export function useBackendEvents() {
  const qc = useQueryClient();
  useEffect(() => {
    const offs = [
      listen<{
        session_id: string;
        events: AgentEvent[];
        delivery_id?: string;
        closed?: boolean;
        error?: { message: string };
        sync_error?: string;
        synced?: boolean;
        clear_streaming?: boolean;
      }>('session:events', (e) => {
        const { session_id, events, delivery_id, closed, error, sync_error, synced, clear_streaming } = e.payload;
        const store = useSessionStore.getState();
        if (typeof session_id !== 'string' || !session_id
            || (delivery_id !== undefined && (typeof delivery_id !== 'string' || !store.sessions[session_id]))) return;
        const verified: AgentEvent[] = [];
        const invalidMessage = 'The agent sent an invalid message. Reconnect or restart the agent.';
        let contractError = Array.isArray(events) ? undefined : invalidMessage;
        for (const event of Array.isArray(events) ? events : []) {
          const disposition = eventDisposition(event);
          if (disposition === 'invalid' || disposition === 'unsupported') {
            contractError = disposition === 'unsupported'
              ? 'This session contains an unsupported required update. Update Herdsman to continue.'
              : invalidMessage;
            break;
          }
          verified.push(disposition === 'optional'
            ? { type: 'history_checkpoint', seq: event.seq, ts: event.ts }
            : event);
        }
        const appliedSeq = store.applyEvents(session_id, verified, {
          closed, error: error?.message, sequenced: delivery_id !== undefined,
          syncError: contractError ?? sync_error, synced: synced && !contractError, clearStreaming: clear_streaming,
        });
        if (delivery_id) void api.sessionAckEvents(session_id, delivery_id, appliedSeq).catch(console.error);
      }),
      listen<{ session_id: string; workspace_id: string; state: SessionStatus; kind?: string | null; completion?: Completion; completion_seq?: number; completion_ts?: number }>('status:changed', (e) => {
        const { session_id, workspace_id, state, kind, completion, completion_seq, completion_ts } = e.payload;
        const prev = useUiStore.getState().statuses[session_id]?.state;
        useUiStore.getState().setStatus(session_id, { state, kind, workspace_id, completionSeq: completion?.seq ?? completion_seq, completionTs: completion?.ts ?? completion_ts });
        qc.invalidateQueries({ queryKey: qk.sessions(workspace_id) });
        qc.invalidateQueries({ queryKey: qk.historySessions });
        if (
          completion && completion.ts >= performance.timeOrigin
          && completion.seq > (notifiedTurns.get(session_id) ?? 0)
        ) {
          notifiedTurns.set(session_id, completion.seq);
          const { completionNotifications, completionSound } = useUiStore.getState();
          if (completionNotifications) {
            const sound = completionSound ? (IS_MAC ? 'Tink' : 'message-new-instant') : undefined;
            void notify('Agent finished', completion.title ?? 'Session', sound).catch(() => {});
          }
        }
        const title = NOTIFY[state];
        if (title && prev && prev !== state && !document.hasFocus()) {
          qc.fetchQuery({ queryKey: ['session', session_id], queryFn: () => import('./api').then((m) => m.api.sessionGet(session_id)) })
            .then((s) => notify(title, s.title ?? 'Session'))
            .catch(() => notify(title, 'Session'));
        }
      }),
      listen('workspace:changed', () => {
        qc.invalidateQueries({ queryKey: qk.allWorkspaces });
        qc.invalidateQueries({ queryKey: qk.allSessions });
      }),
      listen('hc:connection', () => {
        qc.invalidateQueries({ queryKey: qk.appInfo });
        qc.invalidateQueries({ queryKey: qk.allWorkspaceTerminals });
      }),
      listen<{ workspace_id: string }>('terminals:changed', ({ payload }) =>
        qc.invalidateQueries({ queryKey: qk.workspaceTerminals(payload.workspace_id) })),

      listen('agents:changed', () => qc.invalidateQueries({ queryKey: ['agentTree'] })),
    ];
    return () => {
      offs.forEach((p) => p.then((off) => off()));
    };
  }, [qc]);
}
