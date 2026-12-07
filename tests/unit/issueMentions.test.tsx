import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { IssueMentionsView } from '@/components/layout/IssueMentions';
import { useUiStore } from '@/stores/useUiStore';

const invoke = vi.hoisted(() => vi.fn());
vi.mock('@tauri-apps/api/core', () => ({ isTauri: () => true, invoke }));

afterEach(() => {
  cleanup();
  invoke.mockReset();
  useUiStore.getState().setGitHubAccount(null);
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
