import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { CommandDialog } from '@/components/command/CommandDialog';
import { IS_MAC } from '@/lib/platform';
import { WorkspaceView } from '@/components/layout/WorkspaceView';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Toaster } from '@/components/ui/toast';
import { api } from '@/lib/api';
import { qk } from '@/lib/queries';
import { useFileStore } from '@/stores/useFileStore';
import { useUiStore } from '@/stores/useUiStore';

vi.mock('@/lib/api', () => ({
  api: {
    projectList: vi.fn(),
    workspaceList: vi.fn(),
    sessionHistory: vi.fn(async () => []),
    sessionCreate: vi.fn(async (_workspaceId, engine) => ({
      id: 's2', title: 'New session', status: 'idle', engine, pinned_tab: true,
    })),
    terminalRead: vi.fn(async () => 'Agent terminal output'),
    workspaceTerminalList: vi.fn(async () => []),
    workspaceTerminalCreate: vi.fn(async () => ({ address: 't1', state: 'live' })),
    workspaceTerminalStop: vi.fn(async () => {}),
  },
  errMsg: String,
}));
vi.mock('@/components/conversation/SessionView', () => ({
  SessionView: ({ session }: { session: { id: string } }) => <div data-testid={`session-view-${session.id}`} />,
}));
vi.mock('@/components/terminal/WorkspaceTerminal', () => ({
  default: ({ address }: { address: string }) => <div>Connected to {address}</div>,
}));

function mountWorkspace(empty = false) {
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  client.setQueryData(qk.projects, [{ id: 'p1', name: 'Project' }]);
  client.setQueryData(qk.workspaces('p1', true), [{ id: 'w1', project_id: 'p1', name: 'Workspace' }]);
  const existing = { id: 's1', hc_terminal: 'agent-t1', title: 'Existing agent', status: 'idle', pinned_tab: true, engine: 'claude' } as Awaited<ReturnType<typeof api.sessionCreate>>;
  const sessions = empty ? [] : [existing];
  client.setQueryData(qk.sessions('w1'), sessions);
  vi.mocked(api.sessionHistory).mockImplementation(async () => [...sessions, ...await Promise.all(vi.mocked(api.sessionCreate).mock.results.map((result) => result.value))]);
  render(
    <QueryClientProvider client={client}>
      <TooltipProvider><WorkspaceView /><CommandDialog /><Toaster /></TooltipProvider>
    </QueryClientProvider>,
  );
}

function renderWorkspace() {
  mountWorkspace();
  return screen.getByRole('button', { name: 'New session in workspace' });
}

describe('workspace launcher', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useUiStore.setState({
      projectId: 'p1', workspaceId: 'w1', sessionLauncherOpen: false, sessionByWorkspace: { w1: 's1' }, tempTabs: {}, statuses: {},
    });
  });

  it('launches a session from the empty workspace and moves the launcher back to the tab bar', async () => {
    mountWorkspace(true);
    const trigger = await screen.findByRole('button', { name: 'Create new session' });
    expect(trigger.closest('header')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Create new workspace' })).toBeNull();

    const shortcut = IS_MAC ? { metaKey: true } : { ctrlKey: true };
    fireEvent.keyDown(trigger, { ...shortcut, code: 'KeyT', key: 't' });
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    await waitFor(() => expect(document.activeElement).toBe(trigger));

    fireEvent.click(trigger, { detail: 0 });
    fireEvent.click(screen.getByRole('menuitem', { name: /^Codex(?: Codex)?$/ }));
    expect((await screen.findByRole('tab', { name: /New session/ })).getAttribute('aria-selected')).toBe('true');
    expect(api.sessionCreate).toHaveBeenCalledWith('w1', 'codex', undefined, undefined);
    expect(screen.queryByRole('button', { name: 'Create new session' })).toBeNull();
    expect(screen.getByRole('button', { name: 'New session in workspace' }).closest('header')).toBeTruthy();
  });

  it.each([
    ['t', 'Terminal t1'],
    ['1', /New session/],
    ['2', /New session/],
  ] as const)('opens the launcher via the new-session shortcut and selects %s', async (key, tabName) => {
    const trigger = renderWorkspace();
    const shortcut = IS_MAC ? { metaKey: true } : { ctrlKey: true };
    fireEvent.keyDown(trigger, { ...shortcut, code: 'KeyT', key: 't' });
    const menu = screen.getByRole('menu');
    expect(api.sessionCreate).not.toHaveBeenCalled();
    expect(api.workspaceTerminalCreate).not.toHaveBeenCalled();

    expect(menu.contains(document.activeElement)).toBe(true);
    fireEvent.keyDown(document.activeElement!, { key });
    expect(screen.queryByRole('menu')).toBeNull();
    expect((await screen.findByRole('tab', { name: tabName })).getAttribute('aria-selected')).toBe('true');
    if (key === 't') {
      expect(api.workspaceTerminalCreate).toHaveBeenCalledWith('w1');
    } else {
      expect(api.sessionCreate).toHaveBeenCalledWith('w1', key === '1' ? 'claude' : 'codex', undefined, undefined);
    }
  });

  it('opens and dismisses the menu by keyboard and uses the chosen agent', async () => {
    const trigger = renderWorkspace();
    act(() => trigger.focus());
    fireEvent.keyDown(trigger, { key: 'Enter' });
    expect(screen.getByRole('menuitem', { name: /^Codex(?: Codex)?$/ }).getAttribute('aria-disabled')).toBeNull();
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    await waitFor(() => expect(document.activeElement).toBe(trigger));
    expect(api.sessionCreate).not.toHaveBeenCalled();
    expect(api.workspaceTerminalCreate).not.toHaveBeenCalled();

    fireEvent.click(trigger, { detail: 0 });
    fireEvent.click(screen.getByRole('menuitem', { name: /Claude Code/ }));
    await waitFor(() => expect(api.sessionCreate).toHaveBeenCalledWith('w1', 'claude', undefined, undefined));
    expect(await screen.findByRole('tab', { name: /New session/ })).toBeTruthy();
  });

  it('creates and selects a Codex tab from the launcher', async () => {
    const trigger = renderWorkspace();
    fireEvent.click(trigger, { detail: 0 });
    expect(screen.queryByRole('menuitem', { name: /Open Codex conversation/ })).toBeNull();
    fireEvent.click(screen.getByRole('menuitem', { name: /^Codex(?: Codex)?$/ }));
    await waitFor(() => expect(api.sessionCreate).toHaveBeenCalledWith('w1', 'codex', undefined, undefined));
    expect((await screen.findByRole('tab', { name: /New session/ })).getAttribute('aria-selected')).toBe('true');
  });

  it('keeps opened session views laid out when switching agent tabs', async () => {
    const trigger = renderWorkspace();
    const original = screen.getByTestId('session-view-s1');
    fireEvent.click(trigger, { detail: 0 });
    fireEvent.click(screen.getByRole('menuitem', { name: /^Codex(?: Codex)?$/ }));
    const secondTab = await screen.findByRole('tab', { name: /New session/ });
    const second = screen.getByTestId('session-view-s2');

    expect(original.closest('[role="tabpanel"][hidden]')).toBeNull();
    expect(original.closest('[role="tabpanel"][aria-hidden="true"][inert].invisible')).toBeTruthy();
    fireEvent.click(screen.getByRole('tab', { name: /Existing agent/ }));
    expect(screen.getByTestId('session-view-s1')).toBe(original);
    expect(second.closest('[role="tabpanel"][hidden]')).toBeNull();
    expect(second.closest('[role="tabpanel"][aria-hidden="true"][inert].invisible')).toBeTruthy();
    fireEvent.click(secondTab);
    expect(screen.getByTestId('session-view-s2')).toBe(second);
  });

  it('switches between chat and the selected session log while keeping chat mounted', async () => {
    renderWorkspace();
    const chat = screen.getByRole('tab', { name: 'Chat', selected: true });
    const sessionView = screen.getByTestId('session-view-s1');
    expect(api.terminalRead).not.toHaveBeenCalled();

    fireEvent.mouseDown(screen.getByRole('tab', { name: 'Log' }), { button: 0 });
    expect(await screen.findByText('Agent terminal output')).toBeTruthy();
    expect(api.terminalRead).toHaveBeenCalledWith('agent-t1', 1500);
    expect(screen.queryByRole('tabpanel', { name: 'Chat' })).toBeNull();
    expect(sessionView.closest('[role="tabpanel"][hidden]')).toBeNull();
    expect(sessionView.closest('[role="tabpanel"][aria-hidden="true"][inert].invisible')).toBeTruthy();

    fireEvent.mouseDown(chat, { button: 0 });
    expect(screen.getByRole('tabpanel', { name: 'Chat' }).contains(sessionView)).toBe(true);
    expect(screen.queryByText('Agent terminal output')).toBeNull();
  });

  it('switches between terminal and agent tabs and closes the live terminal directly', async () => {
    const trigger = renderWorkspace();
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    fireEvent.click(screen.getByRole('menuitem', { name: 'Terminal' }));
    const terminal = await screen.findByRole('tab', { name: 'Terminal t1' });
    expect(api.workspaceTerminalCreate).toHaveBeenCalledWith('w1');
    const connection = await screen.findByText('Connected to t1');

    const shortcut = IS_MAC ? { metaKey: true } : { ctrlKey: true };
    fireEvent.keyDown(terminal, { ...shortcut, code: 'Digit1' });
    expect(connection.closest('[role="tabpanel"][hidden]')).toBeTruthy();
    fireEvent.keyDown(window, { ...shortcut, code: 'Digit2' });
    expect(screen.getByText('Connected to t1')).toBe(connection);
    expect(connection.closest('[role="tabpanel"][hidden]')).toBeNull();
    fireEvent.keyDown(window, { ...shortcut, code: 'KeyW' });
    expect(screen.queryByRole('alertdialog')).toBeNull();
    await waitFor(() => expect(screen.queryByRole('tab', { name: 'Terminal t1' })).toBeNull());
    expect(screen.queryByText('Connected to t1')).toBeNull();
    expect(api.workspaceTerminalStop).toHaveBeenCalledWith('w1', 't1');
    expect(api.workspaceTerminalStop).toHaveBeenCalledTimes(1);
    const agent = screen.getByRole('tab', { name: /Existing agent/ });
    expect(agent.getAttribute('aria-selected')).toBe('true');
    await waitFor(() => expect(document.activeElement).toBe(agent));
  });

  it('reorders mixed tabs without changing the selected terminal or stopping it', async () => {
    const trigger = renderWorkspace();
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    fireEvent.click(screen.getByRole('menuitem', { name: 'Terminal' }));
    const terminal = await screen.findByRole('tab', { name: 'Terminal t1' });
    expect(await screen.findByText('Connected to t1')).toBeTruthy();

    act(() => {
      useFileStore.setState({
        tabs: [{ id: 'file', projectId: 'p1', path: 'README.md', name: 'README.md' }],
        diffs: [{ id: 'diff', projectId: 'p1', workspaceId: 'w1', path: 'main.ts', name: 'main.ts' }],
      });
    });
    const diff = screen.getByRole('tab', { name: 'Changes: main.ts' });
    act(() => diff.focus());
    for (let i = 0; i < 3; i++) fireEvent.keyDown(diff, { altKey: true, key: 'ArrowLeft' });
    expect(screen.getAllByRole('tab').map((tab) => tab.getAttribute('aria-label') ?? tab.textContent))
      .toEqual(['Changes: main.ts', 'Existing agent', 'Terminal t1', 'README.md']);
    expect(document.activeElement).toBe(diff);
    expect(terminal.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByText('Connected to t1')).toBeTruthy();
    expect(api.workspaceTerminalStop).not.toHaveBeenCalled();

    act(() => useFileStore.setState({ tabs: [], diffs: [] }));
    localStorage.removeItem('herdsman.navigation-order:tabs:w1');
  });

  it('keeps the terminal available when stopping fails and closes it on retry', async () => {
    vi.mocked(api.workspaceTerminalStop).mockRejectedValueOnce(new Error('Stop failed'));
    const trigger = renderWorkspace();
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    fireEvent.click(screen.getByRole('menuitem', { name: 'Terminal' }));
    const close = await screen.findByRole('button', { name: 'Close terminal t1' });
    fireEvent.click(close);
    expect(await screen.findByText('Error: Stop failed')).toBeTruthy();
    await waitFor(() => expect((close as HTMLButtonElement).disabled).toBe(false));
    expect(screen.getByRole('tab', { name: 'Terminal t1' })).toBeTruthy();

    fireEvent.click(close);
    await waitFor(() => expect(screen.queryByRole('tab', { name: 'Terminal t1' })).toBeNull());
    expect(api.workspaceTerminalStop).toHaveBeenCalledTimes(2);
  });
});
