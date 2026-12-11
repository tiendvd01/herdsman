import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { RightPanel } from '@/components/panels/RightPanel';
import { TooltipProvider } from '@/components/ui/tooltip';
import { api } from '@/lib/api';
import type { ClaudeHit, CodexHistoryEntry, StoredHistoryEntry, Workspace } from '@/lib/types';
import { useUiStore } from '@/stores/useUiStore';

vi.mock('@/lib/api', () => ({
  api: {
    projectList: vi.fn(async () => []), historyStored: vi.fn(), historyClaude: vi.fn(), claudeOpen: vi.fn(), codexHistoryOpen: vi.fn(), sessionRehome: vi.fn(),
    historyCodex: vi.fn(), historyClaudeRunning: vi.fn(),
  },
  errMsg: String,
}));

const workspace: Workspace = {
  id: 'w1', project_id: 'p1', name: 'Primary', dir_kind: 'project', work_dir: '/primary',
  branch: null, base_branch: null, archived_at: null, worktree_removed: false, created_at: 10,
};
const saved: StoredHistoryEntry = {
  workspace, project_name: 'Project', snippet: 'A [[query]] from Herdsman',
  session: {
    id: 's1', workspace_id: 'w1', engine: 'claude', hc_terminal: null, title: 'Saved session',
    status: 'done', permission_mode: 'ask', model: null, engine_session_id: 'c1',
    last_seen_seq: 0, pinned_tab: false, created_at: 10, updated_at: 20, ended_at: 20,
  },
};
const duplicate: ClaudeHit = {
  claude_session_id: 'c1', session_id: 's1', cwd: workspace.work_dir, title: 'Original CLI title',
  snippet: 'A CLI query', updated_at: 25, workspace_id: workspace.id, workspace_name: workspace.name,
  project_id: workspace.project_id, project_name: 'Project',
};
const standalone: ClaudeHit = {
  ...duplicate, claude_session_id: 'c2', session_id: null, title: 'Standalone CLI session',
  cwd: '/outside', workspace_id: null, workspace_name: null, project_id: null, project_name: null, updated_at: 30,
};
const codexOutside: CodexHistoryEntry = {
  id: 'codex-outside', cwd: '/outside-codex', name: 'CLI Codex conversation', preview: 'Old review prompt', updated_at: 40,
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(api.projectList).mockResolvedValue([]);
  vi.mocked(api.historyCodex).mockResolvedValue([]);
  vi.mocked(api.historyClaudeRunning).mockResolvedValue([]);
  useUiStore.setState({ rightOpen: true, rightTab: 'history', projectId: 'p1', workspaceId: 'w1', statuses: {}, tempTabs: {}, historyTabs: {}, sessionByWorkspace: {} });
});

function renderPanel() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><TooltipProvider><RightPanel /></TooltipProvider></QueryClientProvider>);
  return screen.getByRole('tabpanel', { name: 'History' });
}

it('marks busy local Claude sessions and live Herdsman sessions as running', async () => {
  vi.mocked(api.historyStored).mockResolvedValue([saved]);
  vi.mocked(api.historyClaude).mockResolvedValue({ hits: [duplicate, standalone], partial: false });
  vi.mocked(api.historyClaudeRunning).mockResolvedValue(['c2']);
  useUiStore.setState({ workspaceId: null });
  const panel = renderPanel();
  const external = await within(panel).findByRole('button', { name: /Standalone CLI session/ });
  const managed = within(panel).getByRole('button', { name: /Saved session/ });
  await within(external).findByText('Running');
  expect(within(managed).queryByText('Running')).toBeNull();

  act(() => useUiStore.setState({ statuses: { s1: { state: 'working' } } }));
  await within(managed).findByText('Running');
});

it('combines duplicates, keeps readable sessions on a partial CLI error and preserves search when opening', async () => {
  vi.mocked(api.historyStored).mockResolvedValue([saved]);
  vi.mocked(api.historyClaude).mockResolvedValue({ hits: [duplicate], partial: true });
  const panel = renderPanel();
  const search = within(panel).getByRole('searchbox');
  fireEvent.change(search, { target: { value: 'query' } });
  await waitFor(() => expect(api.historyClaude).toHaveBeenCalledWith('query', 'w1'));
  const row = await within(panel).findByRole('button', { name: /Saved session/ });
  expect(within(panel).queryByText('Original CLI title')).toBeNull();
  expect(within(panel).getByText('A query from Herdsman')).toBeTruthy();
  expect(within(panel).getByText(/Some Claude Code CLI history/)).toBeTruthy();
  fireEvent.click(row);
  await waitFor(() => expect(useUiStore.getState().tempTabs.w1).toContain('s1'));
  expect(useUiStore.getState().rightTab).toBe('history');
  expect((search as HTMLInputElement).value).toBe('query');
  expect(api.claudeOpen).not.toHaveBeenCalled();
});

it('allows app-wide browsing and opens a standalone CLI session without a selected workspace', async () => {
  useUiStore.setState({ projectId: null, workspaceId: null });
  vi.mocked(api.historyStored).mockResolvedValue([]);
  vi.mocked(api.historyClaude).mockResolvedValue({ hits: [{ ...standalone, title: null }], partial: false });
  vi.mocked(api.claudeOpen).mockResolvedValue({ workspace, session: saved.session });
  const panel = renderPanel();
  expect(within(panel).getByRole('combobox', { name: 'History scope' }).textContent).toBe('All projects');
  const row = await within(panel).findByRole('button', { name: /Claude session c2/ });
  expect(within(row).getByText('/outside')).toBeTruthy();
  expect(api.claudeOpen).not.toHaveBeenCalled();
  fireEvent.click(row);
  await waitFor(() => expect(useUiStore.getState().sessionByWorkspace.w1).toBe('s1'));
  expect(api.claudeOpen).toHaveBeenCalledWith('c2', undefined);
  expect(within(panel).getByRole('combobox', { name: 'History scope' }).textContent).toBe('All projects');
  expect(useUiStore.getState().rightTab).toBe('history');
});

it('finds a linked Codex session by CLI preview and opens the stored session once', async () => {
  const linked: StoredHistoryEntry = {
    ...saved, session: { ...saved.session, engine: 'codex', engine_session_id: 'linked', title: 'Managed Codex' },
  };
  vi.mocked(api.historyStored).mockImplementation(async (query) => query ? [] : [linked, saved]);
  vi.mocked(api.historyClaude).mockResolvedValue({ hits: [], partial: false });
  vi.mocked(api.historyCodex).mockResolvedValue([
    { ...codexOutside, id: 'linked', cwd: workspace.work_dir, name: 'CLI title' },
    { ...codexOutside, id: 'independent', cwd: workspace.work_dir, name: 'Independent Codex', preview: '' },
  ]);
  const panel = renderPanel();
  await within(panel).findByRole('button', { name: /Independent Codex/ });
  expect(api.historyCodex).toHaveBeenCalledWith('w1');
  fireEvent.change(within(panel).getByRole('searchbox'), { target: { value: 'REVIEW prompt' } });
  await waitFor(() => expect(within(panel).getAllByRole('button')).toHaveLength(1));
  const linkedRow = within(panel).getByRole('button', { name: /Managed Codex/ });
  expect(within(linkedRow).getByText(/Herdsman · Codex CLI/)).toBeTruthy();
  expect(api.historyCodex).toHaveBeenCalledTimes(1);
  fireEvent.click(linkedRow);
  await waitFor(() => expect(useUiStore.getState().tempTabs.w1).toContain('s1'));
});

it('opens an All projects result in the selected workspace using its original working folder', async () => {
  useUiStore.setState({ projectId: 'p2', workspaceId: null });
  vi.mocked(api.historyStored).mockResolvedValue([saved]);
  vi.mocked(api.historyClaude).mockResolvedValue({ hits: [], partial: false });
  const panel = renderPanel();
  act(() => useUiStore.getState().selectWorkspace('p2', 'w2'));

  const row = await within(panel).findByRole('button', { name: /Saved session/ });
  await act(async () => { fireEvent.click(row); });
  expect(useUiStore.getState()).toMatchObject({
    projectId: 'p2', workspaceId: 'w2', sessionByWorkspace: { w2: 's1' },
    historyTabs: { w2: { s1: { workspace, session: saved.session } } },
  });
  expect(api.sessionRehome).not.toHaveBeenCalled();
});

it('resumes a Codex CLI conversation in a Herdsman workspace', async () => {
  useUiStore.setState({ projectId: null, workspaceId: null });
  vi.mocked(api.historyStored).mockResolvedValue([]);
  vi.mocked(api.historyClaude).mockResolvedValue({ hits: [], partial: false });
  vi.mocked(api.historyCodex).mockResolvedValue([codexOutside]);
  const opened = {
    workspace: { ...workspace, id: 'w-codex', project_id: 'p-codex', work_dir: codexOutside.cwd },
    session: { ...saved.session, id: 's-codex', workspace_id: 'w-codex', engine: 'codex' as const, engine_session_id: codexOutside.id, status: 'idle' as const },
  };
  vi.mocked(api.codexHistoryOpen).mockResolvedValue(opened);
  const panel = renderPanel();
  fireEvent.click(await within(panel).findByRole('button', { name: /CLI Codex conversation/ }));
  await waitFor(() => expect(useUiStore.getState().sessionByWorkspace['w-codex']).toBe('s-codex'));
  expect(api.codexHistoryOpen).toHaveBeenCalledWith(codexOutside.id, codexOutside.cwd, codexOutside.name, undefined);
  expect(screen.queryByRole('dialog')).toBeNull();
});

it('rehomes a session from a deleted workspace before opening it', async () => {
  const deleted = { ...saved, workspace: { ...workspace, deleted_at: 5, archived_at: 5 } };
  vi.mocked(api.historyStored).mockResolvedValue([deleted]);
  vi.mocked(api.historyClaude).mockResolvedValue({ hits: [], partial: false });
  vi.mocked(api.sessionRehome).mockResolvedValue({ workspace: { ...workspace, id: 'w2' }, session: { ...saved.session, workspace_id: 'w2' } });
  const panel = renderPanel();
  fireEvent.click(await within(panel).findByRole('button', { name: /Saved session/ }));
  await waitFor(() => expect(useUiStore.getState().sessionByWorkspace.w2).toBe('s1'));
  expect(api.sessionRehome).toHaveBeenCalledWith('s1');
});

it('keeps Herdsman history visible when Codex history cannot be loaded', async () => {
  vi.mocked(api.historyStored).mockResolvedValue([saved]);
  vi.mocked(api.historyClaude).mockResolvedValue({ hits: [], partial: false });
  vi.mocked(api.historyCodex).mockRejectedValue(new Error('Codex is unavailable'));
  const panel = renderPanel();
  expect(await within(panel).findByText(/Could not load Codex CLI history/)).toBeTruthy();
  expect(within(panel).getByRole('button', { name: /Saved session/ })).toBeTruthy();
});

it('shows why a Codex CLI conversation could not be opened', async () => {
  vi.mocked(api.historyStored).mockResolvedValue([]);
  vi.mocked(api.historyClaude).mockResolvedValue({ hits: [], partial: false });
  vi.mocked(api.historyCodex).mockResolvedValue([codexOutside]);
  vi.mocked(api.codexHistoryOpen).mockRejectedValue(new Error("The Codex conversation's working folder no longer exists"));
  const panel = renderPanel();
  fireEvent.click(await within(panel).findByRole('button', { name: /CLI Codex conversation/ }));
  expect(await within(panel).findByText(/working folder no longer exists/)).toBeTruthy();
});
