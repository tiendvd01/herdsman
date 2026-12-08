import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SlackThreadsView } from '@/components/layout/SlackThreads';

const invoke = vi.hoisted(() => vi.fn());
vi.mock('@tauri-apps/api/core', () => ({ isTauri: () => true, invoke }));

afterEach(() => {
  cleanup();
  invoke.mockReset();
  localStorage.clear();
});

const thread = { id: 't1', channel: 'C1', ts: '1700000000.000100', url: 'https://acme.slack.com/archives/C1/p1700000000000100', title: 'Bug report', createdAt: 1 };

it('adds a thread by link, shows its messages and translates them', async () => {
  let threads: unknown[] = [];
  invoke.mockImplementation(async (command, args) => {
    if (command === 'slack_threads') return threads;
    if (command === 'slack_thread_add') {
      expect(args).toEqual({ link: thread.url });
      threads = [thread];
      return thread;
    }
    if (command === 'slack_thread_messages') return [
      { ts: '1700000000.000100', user: 'U1', author: 'Yuki', text: 'バグがあります' },
      { ts: '1700000100.000100', user: 'U2', author: 'An', text: 'Checking' },
    ];
    if (command === 'slack_translate') return ['Có một lỗi', 'Checking'];
  });

  render(<QueryClientProvider client={new QueryClient()}><SlackThreadsView /></QueryClientProvider>);
  await screen.findByText(/Paste a Slack message link/);
  fireEvent.change(screen.getByRole('textbox', { name: 'Slack thread link' }), { target: { value: thread.url } });
  fireEvent.click(screen.getByRole('button', { name: 'Add thread' }));

  await screen.findByText('バグがあります');
  expect(screen.getByRole('heading', { name: 'Bug report' })).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Translate to Vietnamese' }));
  await screen.findByText('Có một lỗi');
  expect(invoke).toHaveBeenCalledWith('slack_translate', { texts: ['バグがあります', 'Checking'], language: 'Vietnamese' });
  await waitFor(() => expect(screen.getAllByText('Original')).toHaveLength(1));
});
