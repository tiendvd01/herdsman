import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Composer } from '@/components/composer/Composer';
import type { Session } from '@/lib/types';
import { IssueMentionsView } from '@/components/layout/IssueMentions';
import { useUiStore } from '@/stores/useUiStore';

const invoke = vi.hoisted(() => vi.fn());
vi.mock('@tauri-apps/api/core', () => ({ isTauri: () => true, invoke }));

afterEach(() => {
  cleanup();
  invoke.mockReset();
  useUiStore.getState().setGitHubAccount(null);
  useUiStore.getState().selectWorkspace('project', null);
  useUiStore.getState().setScreen('projects');
});

it('loads mentions for the selected account and opens the issue matching both filters', async () => {
  useUiStore.getState().setGitHubAccount('alice');
  invoke.mockImplementation(async (command) => {
    if (command === 'issue_mentions') return [
      { repository: 'org/app', number: 42, title: 'New issue', unread: true, updatedAt: '2026-12-01T02:15:00Z' },
      { repository: 'org/app', number: 43, title: 'Read issue', unread: false, updatedAt: '2026-12-01T02:10:00Z' },
      { repository: 'org/tools', number: 2, title: 'Tools issue', unread: true, updatedAt: '2026-12-01T02:00:00Z' },
    ];
  });

  render(<QueryClientProvider client={new QueryClient()}><IssueMentionsView /></QueryClientProvider>);
  await screen.findByRole('heading', { name: 'New issue' });
  expect(invoke).toHaveBeenCalledWith('issue_mentions', { githubAccount: 'alice' });

  fireEvent.change(screen.getByRole('combobox', { name: 'Read status' }), { target: { value: 'unread' } });
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'org/app' } });
  expect(screen.getAllByRole('listitem')).toHaveLength(1);
  fireEvent.click(screen.getByRole('button', { name: 'Open org/app #42 on GitHub' }));
  expect(invoke).toHaveBeenCalledWith('issue_mention_open', { repository: 'org/app', number: 42 });

  fireEvent.click(screen.getByRole('button', { name: 'Refresh' }));
  await waitFor(() => expect(invoke.mock.calls.filter(([command]) => command === 'issue_mentions')).toHaveLength(2));
});

it('opens the chosen workspace session with an editable draft and sends no prompt', async () => {
  const ui = useUiStore.getState();
  ui.setGitHubAccount('alice');
  ui.selectWorkspace('project', null);
  ui.setScreen('issue-mentions');
  const session: Session = {
    id: 'issue-check-session', workspace_id: 'w1', engine: 'codex', hc_terminal: null,
    title: 'Check org/app #42', status: 'idle', permission_mode: 'ask', model: null,
    engine_session_id: null, last_seen_seq: 0, pinned_tab: true, created_at: 0, updated_at: 0, ended_at: null,
  };
  let fail = true;
  invoke.mockImplementation(async (command) => {
    if (command === 'issue_mentions') return [
      { repository: 'org/app', number: 42, title: 'Fix the issue', unread: true },
    ];
    if (command === 'project_list') return [{ id: 'project', name: 'App' }];
    if (command === 'workspace_list') return [
      { id: 'w1', project_id: 'project', name: 'Feature' },
      { id: 'w2', project_id: 'project', name: 'Main' },
    ];
    if (command === 'issue_mention_context') {
      if (fail) throw { message: 'GitHub is unavailable' };
      return {
        viewer: 'alice', title: 'Fix the issue', body: 'The save button is broken.',
        comments: [{ author: { login: 'bob' }, body: '@alice can you take a look?' }],
      };
    }
    if (command === 'session_create') return session;
    if (command === 'session_list_models') return { models: [] };
    if (command === 'session_list_commands') return { commands: [] };
  });

  const client = new QueryClient();
  function View() {
    const screen = useUiStore((state) => state.screen);
    return screen === 'projects' ? <Composer session={session} status="idle" mode="ask" /> : <IssueMentionsView />;
  }
  render(<QueryClientProvider client={client}><TooltipProvider><View /></TooltipProvider></QueryClientProvider>);
  fireEvent.click(await screen.findByRole('button', { name: 'Check with AI for org/app #42' }));
  await screen.findByRole('option', { name: 'App · Feature' });
  const open = screen.getByRole<HTMLButtonElement>('button', { name: 'Open session' });
  expect(open.disabled).toBe(true);
  fireEvent.change(screen.getByLabelText('Workspace'), { target: { value: 'w1' } });
  fireEvent.change(screen.getByLabelText('Engine'), { target: { value: 'codex' } });
  fireEvent.click(open);
  expect((await screen.findByRole('alert')).textContent).toContain('GitHub is unavailable');
  expect(invoke.mock.calls.some(([command]) => command === 'session_create')).toBe(false);

  fail = false;
  fireEvent.click(open);
  const draft = await screen.findByLabelText<HTMLTextAreaElement>('Message the agent');
  expect(draft.value).toContain('https://github.com/org/app/issues/42');
  expect(draft.value).toContain('The save button is broken.');
  expect(draft.value).toContain('@alice can you take a look?');
  expect(invoke).toHaveBeenCalledWith('issue_mention_context', { githubAccount: 'alice', repository: 'org/app', number: 42 });
  expect(invoke).toHaveBeenCalledWith('session_create', {
    workspaceId: 'w1', engine: 'codex', permissionMode: undefined, title: 'Check org/app #42',
  });
  expect(useUiStore.getState().sessionByWorkspace.w1).toBe(session.id);
  expect(invoke.mock.calls.some(([command]) => command === 'session_prompt')).toBe(false);
  fireEvent.change(draft, { target: { value: 'Edited before sending' } });
  expect(draft.value).toBe('Edited before sending');
});
