import { usePathLabel } from '@/lib/homePath';
import { useEffect, useMemo, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { History } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia } from '@/components/ui/empty';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { TruncatedText } from '@/components/ui/truncated-text';
import { openHistorySession } from '@/lib/actions';
import { api, errMsg } from '@/lib/api';
import { qk } from '@/lib/queries';
import type { ClaudeHit, CodexHistoryEntry, Session, StoredHistoryEntry, Workspace } from '@/lib/types';
import { timeAgo } from '@/lib/utils';
import { useFileStore } from '@/stores/useFileStore';
import { useUiStore } from '@/stores/useUiStore';

function codexHistoryTitle(entry: CodexHistoryEntry) {
  return entry.name.trim() || entry.preview.trim() || `Codex session ${entry.id.slice(0, 8)}`;
}

type HistoryRow = { stored?: StoredHistoryEntry; claude?: ClaudeHit; codex?: CodexHistoryEntry; updatedAt: number };
const noStored: StoredHistoryEntry[] = [];
const noClaude: ClaudeHit[] = [];
const noCodex: CodexHistoryEntry[] = [];
const ENGINE_NAME = { claude: 'Claude Code', codex: 'Codex', echo: 'Echo' };

function preferStored(previous: StoredHistoryEntry | undefined, entry: StoredHistoryEntry) {
  if (!previous) return entry;
  if (!!previous.workspace.deleted_at !== !!entry.workspace.deleted_at) return previous.workspace.deleted_at ? entry : previous;
  return previous.session.updated_at >= entry.session.updated_at ? previous : entry;
}

function historyRows(stored: StoredHistoryEntry[], claude: ClaudeHit[], codex: CodexHistoryEntry[], matches: StoredHistoryEntry[], query: string) {
  const byId = new Map(stored.map((entry) => [entry.session.id, entry]));
  const byCodexId = new Map<string, StoredHistoryEntry>();
  const rows = new Map<string, HistoryRow>();
  const storedKey = ({ session }: StoredHistoryEntry) =>
    session.engine !== 'echo' && session.engine_session_id ? `${session.engine}:${session.engine_session_id}` : session.id;
  for (const entry of stored) {
    const { engine, engine_session_id: id } = entry.session;
    if (engine === 'codex' && id) byCodexId.set(id, preferStored(byCodexId.get(id), entry));
  }
  for (const entry of matches) {
    const key = storedKey(entry);
    const preferred = preferStored(rows.get(key)?.stored, entry);
    rows.set(key, { stored: preferred, updatedAt: preferred.session.updated_at });
  }
  for (const hit of claude) {
    const key = `claude:${hit.claude_session_id}`;
    const previous = rows.get(key);
    if (previous?.claude) continue;
    const entry = (hit.session_id ? byId.get(hit.session_id) : undefined) ?? previous?.stored;
    const stored = entry && { ...entry, snippet: previous?.stored?.snippet ?? entry.snippet };
    rows.set(key, { stored, claude: hit, updatedAt: Math.max(hit.updated_at, entry?.session.updated_at ?? 0) });
  }
  const search = query.toLowerCase();
  for (const hit of codex) {
    const key = `codex:${hit.id}`;
    const previous = rows.get(key);
    if (previous?.codex) continue;
    if (!previous && !hit.name.toLowerCase().includes(search) && !hit.preview.toLowerCase().includes(search)) continue;
    const linked = byCodexId.get(hit.id) ?? previous?.stored;
    const stored = linked && { ...linked, snippet: previous?.stored?.snippet ?? linked.snippet };
    rows.set(key, { stored, codex: hit, updatedAt: Math.max(hit.updated_at, linked?.session.updated_at ?? 0) });
  }
  return [...rows.entries()].sort(([idA, a], [idB, b]) => b.updatedAt - a.updatedAt || idA.localeCompare(idB));
}

export function HistoryPanel({ workspaceId, selectedSessionId, active }: {
  workspaceId: string | null;
  selectedSessionId?: string;
  active: boolean;
}) {
  const pathLabel = usePathLabel();
  const qc = useQueryClient();
  const statuses = useUiStore((state) => state.statuses);
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'workspace' | 'all'>(() => workspaceId ? 'workspace' : 'all');
  const [opening, setOpening] = useState(false);
  const [openError, setOpenError] = useState('');
  const scopedId = scope === 'workspace' ? workspaceId ?? undefined : undefined;
  const ready = input.trim() === query;
  useEffect(() => {
    const timer = window.setTimeout(() => setQuery(input.trim()), input.trim() ? 150 : 0);
    return () => window.clearTimeout(timer);
  }, [input]);

  const stored = useQuery({
    queryKey: [...qk.historySessions, scopedId, 'browse'],
    queryFn: () => api.historyStored('', scopedId),
    enabled: active,
  });
  const search = useQuery({
    queryKey: [...qk.historySessions, scopedId, 'search', query],
    queryFn: () => api.historyStored(query, scopedId),
    enabled: active && ready && !!query,
  });
  const claude = useQuery({
    queryKey: ['history-claude', scopedId, query],
    queryFn: () => api.historyClaude(query, scopedId),
    enabled: active && ready,
    retry: false,
  });
  const codex = useQuery({
    queryKey: ['history-codex', scopedId],
    queryFn: () => api.historyCodex(scopedId),
    enabled: active,
    retry: false,
  });
  const claudeRunning = useQuery({
    queryKey: ['history-claude-running'],
    queryFn: api.historyClaudeRunning,
    enabled: active,
    refetchInterval: active ? 5_000 : false,
    retry: false,
  });
  const runningClaudeIds = useMemo(() => new Set(claudeRunning.data), [claudeRunning.data]);
  useEffect(() => {
    if (active && runningClaudeIds.size) {
      void qc.invalidateQueries({ queryKey: ['history-claude'] });
    }
  }, [active, qc, runningClaudeIds]);
  const managed = query ? search : stored;
  const scopedStoredPending = stored.isPending;
  const rows = useMemo(() => historyRows(stored.data ?? noStored, claude.data?.hits ?? noClaude,
    codex.data ?? noCodex, managed.data ?? noStored, query), [stored.data, claude.data, codex.data, managed.data, query]);
  const loading = !ready || managed.isPending || claude.isPending || codex.isPending;
  const managedFailed = managed.isError || stored.isError;
  const failed = managedFailed || claude.isError || claude.data?.partial || codex.isError;

  async function open(row: HistoryRow) {
    if (opening || (row.codex && !row.stored && stored.isPending)) return;
    if (!workspaceId) setScope('all');
    setOpenError('');
    setOpening(true);
    const targetWorkspaceId = scope === 'all' ? workspaceId : null;
    async function show(entry: { workspace: Workspace; session: Session }) {
      if (targetWorkspaceId && targetWorkspaceId !== entry.workspace.id) {
        const ui = useUiStore.getState();
        ui.openHistoryTab(targetWorkspaceId, entry);
        if (ui.workspaceId === targetWorkspaceId && ui.projectId) useFileStore.getState().activate(targetWorkspaceId);
      } else {
        await openHistorySession(qc, entry);
      }
    }
    try {
      if (row.stored) {
        const { workspace, session } = row.stored;
        if (workspace.deleted_at != null) {
          // A deleted workspace opens read-only; rehome so the session can resume.
          await show(await api.sessionRehome(session.id));
        } else {
          const status = useUiStore.getState().statuses[session.id]?.state ?? session.status;
          await show({ workspace, session: { ...session, status } });
        }
      } else if (row.claude) {
        await show(await api.claudeOpen(row.claude.claude_session_id, row.claude.workspace_id ?? undefined));
        void qc.invalidateQueries({ queryKey: ['history-claude'] });
      } else if (row.codex) {
        await show(await api.codexHistoryOpen(row.codex.id, row.codex.cwd, codexHistoryTitle(row.codex), scopedId));
        void qc.invalidateQueries({ queryKey: qk.historySessions });
      }
    } catch (error) {
      setOpenError(errMsg(error));
    } finally {
      setOpening(false);
    }
  }

  return (
    <section aria-label="Session history" className="flex min-h-0 flex-1 flex-col">
      <div className="flex flex-col gap-2 border-b border-border p-3">
        <h2 className="text-sm font-medium">History</h2>
        <Input type="search" aria-label="Search sessions" placeholder="Search sessions…" value={input}
          onChange={(event) => setInput(event.target.value)} />
        <Select value={scopedId ? 'workspace' : 'all'} onValueChange={(value) => setScope(value === 'workspace' ? 'workspace' : 'all')}>
          <SelectTrigger aria-label="History scope" className="w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="workspace" disabled={!workspaceId}>This workspace</SelectItem>
            <SelectItem value="all">All projects</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {loading && <div role="status" className="flex items-center gap-2 p-2 text-xs text-muted-foreground"><Spinner /> Loading sessions…</div>}
        {failed && ready && (
          <Alert variant="destructive" className="mb-2">
            <AlertDescription>
              {managedFailed ? 'Could not load Herdsman history. ' : ''}
              {claude.isError || claude.data?.partial ? 'Some Claude Code CLI history could not be loaded. ' : ''}
              {codex.isError ? `Could not load Codex CLI history. ${errMsg(codex.error)}` : ''}
            </AlertDescription>
          </Alert>
        )}
        {openError && <Alert variant="destructive" className="mb-2"><AlertDescription>{openError}</AlertDescription></Alert>}
        {ready && rows.length > 0 && (
          <ul className="flex flex-col gap-0.5">
            {rows.map(([id, row]) => {
              const { stored, claude, codex, updatedAt } = row;
              const title = stored?.session.title ?? (codex ? codexHistoryTitle(codex) : claude?.title) ?? (claude && !stored
                ? `Claude session ${claude.claude_session_id.slice(0, 8)}` : 'Untitled session');
              const cliSource = codex ? 'Codex CLI' : 'Claude Code CLI';
              const source = stored && (claude || codex) ? `Herdsman · ${cliSource}`
                : stored ? `${ENGINE_NAME[stored.session.engine]} · Herdsman` : cliSource;
              const context = !scopedId && (stored
                ? [stored.project_name, stored.workspace.name ?? 'Untitled workspace'].join(' › ')
                : [claude?.project_name, claude?.workspace_name ?? pathLabel(claude?.cwd ?? codex?.cwd ?? '')].filter(Boolean).join(' › ') || 'Unknown folder');
              const snippet = stored?.snippet?.replace(/\[\[(.*?)\]\]/g, '$1') || claude?.snippet || (codex?.preview !== title ? codex?.preview : '');
              const current = !!stored && stored.session.id === selectedSessionId;
              const session = stored?.session;
              const claudeId = claude?.claude_session_id ?? (session?.engine === 'claude' ? session.engine_session_id : null);
              const running = (session && statuses[session.id]?.state === 'working') ||
                (claudeId && runningClaudeIds.has(claudeId));
              return (
                <li key={id} className="min-w-0">
                  <Button type="button" variant={current ? 'secondary' : 'ghost'} aria-current={current || undefined}
                    aria-disabled={opening || (!!codex && !stored && scopedStoredPending)} onClick={() => void open(row)}
                    className="h-auto w-full min-w-0 flex-col items-start gap-0.5 whitespace-normal px-2 py-2 text-left">
                    <span className="flex w-full items-center gap-2">
                      <TruncatedText className="min-w-0 truncate text-sm font-medium">{title}</TruncatedText>
                      {running && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                          <span aria-hidden="true" className="size-1.5 rounded-full bg-green-500" />
                          Running
                        </span>
                      )}
                    </span>
                    <span className="w-full text-xs text-muted-foreground">{source}{updatedAt > 0 ? ` · ${timeAgo(updatedAt)}` : ''}</span>
                    {context && <TruncatedText className="block w-full truncate text-xs text-muted-foreground">{context}</TruncatedText>}
                    {snippet && <TruncatedText className="line-clamp-2 w-full text-xs text-muted-foreground">{snippet}</TruncatedText>}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
        {!loading && !failed && !rows.length && (
          <Empty>
            <EmptyHeader>
              <EmptyMedia><History /></EmptyMedia>
              <EmptyDescription role="status">{query ? 'No matching sessions' : 'No sessions yet'}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </div>
    </section>
  );
}
