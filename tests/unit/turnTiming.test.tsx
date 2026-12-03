import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { MessageList } from '@/components/conversation/MessageList';
import { useSessionStore } from '@/stores/useSessionStore';

vi.mock('@tanstack/react-virtual', () => ({
  useVirtualizer: ({ count }: { count: number }) => ({
    getTotalSize: () => count * 120,
    getVirtualItems: () => Array.from({ length: count }, (_, index) => ({ key: index, index, start: index * 120 })),
    scrollToIndex: () => {},
  }),
}));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  useSessionStore.getState().release('session');
  useSessionStore.getState().release('other');
});

it.each(['Claude', 'Codex'])('shows and restores live elapsed time for %s', (agentName) => {
  vi.useFakeTimers();
  const ts = Date.now();
  const store = useSessionStore.getState();
  const start = { type: 'status', state: 'working', kind: null, seq: 1, ts } as const;
  const pause = { ...start, state: 'blocked', kind: 'permission', seq: 2, ts: ts + 2000 } as const;
  const resume = { ...start, seq: 3, ts: ts + 3000 };
  store.applyEvents('session', [start]);
  const open = (id = 'session') => <MessageList sessionId={id} working agentName={agentName} />;
  const view = render(open());
  expect(screen.getByText('Working (0s)')).toBeTruthy();

  act(() => vi.advanceTimersByTime(2000));
  expect(screen.getByText('Working (2s)')).toBeTruthy();
  act(() => store.applyEvents('session', [
    { type: 'delta', message_id: 'message', text: 'Still here', seq: null, ts: Date.now() },
    { type: 'turn_usage', output_tokens: 120, seq: null, ts: Date.now() },
    pause,
  ]));
  expect(screen.getByText('Still here')).toBeTruthy();
  expect(screen.getByText('Waiting for input (2s · ↓ 120 tokens)')).toBeTruthy();
  act(() => vi.advanceTimersByTime(1000));
  expect(screen.getByText('Waiting for input (2s · ↓ 120 tokens)')).toBeTruthy();
  act(() => store.applyEvents('session', [resume]));
  expect(screen.getByText('Working (2s · ↓ 120 tokens)')).toBeTruthy();

  store.applyEvents('other', [{ ...start, ts: Date.now() }]);
  view.rerender(open('other'));
  expect(screen.getByText('Working (0s)')).toBeTruthy();
  view.unmount();
  store.release('session');
  vi.advanceTimersByTime(60_000);
  store.applyEvents('session', [start, pause, resume]);
  render(open());
  expect(screen.getByText('Working (1m 2s)')).toBeTruthy();
  act(() => store.applyEvents('session', [{ type: 'turn_usage', output_tokens: 150, seq: null, ts: Date.now() }]));
  expect(screen.getByText('Working (1m 2s · ↓ 150 tokens)')).toBeTruthy();

  act(() => store.applyEvents('session', [
    { ...pause, seq: 4, ts: Date.now() },
  ]));
  act(() => vi.advanceTimersByTime(10_000));
  expect(screen.getByText('Waiting for input (1m 2s · ↓ 150 tokens)')).toBeTruthy();
  act(() => store.applyEvents('session', [
    { type: 'turn_end', seq: 5, interrupted: true, ts: Date.now(), duration_ms: 73000 },
    { ...start, state: 'idle', seq: 6, ts: Date.now() },
  ]));
  expect(screen.queryByText(/^Working \(/)).toBeNull();
  expect(screen.getByText(/Worked for 1m 2s · stopped/)).toBeTruthy();
  act(() => store.applyEvents('session', [{ ...start, seq: 7, ts: Date.now() }]));
  expect(screen.getByText('Working (0s)')).toBeTruthy();
});

it.each([
  { engine: 'Claude', duration_ms: 72000, label: 'done', elapsed: '1m 12s' },
  { engine: 'Codex', duration_ms: 133000, label: 'stopped', elapsed: '2m 13s', interrupted: true },
  { engine: 'Codex', label: 'failed', elapsed: '1m 5s', is_error: true },
])('shows only elapsed and end time for $engine ($label)', ({ engine, duration_ms, label, elapsed, interrupted, is_error }) => {
  const finished = new Date(2026, 10, 29, 13, 24);
  useSessionStore.getState().applyEvents('session', [
    { type: 'user_message', seq: 1, ts: finished.getTime() - 65000, text: 'Work', source: 'app' },
    {
      type: 'turn_end', seq: 2, ts: finished.getTime() + 60000, completed_at: finished.getTime(),
      interrupted: !!interrupted, is_error, duration_ms, cost_usd: 0.1087,
      usage: { input_tokens: 25283, cache_creation_input_tokens: 25273, output_tokens: 86 },
    },
  ]);
  render(<MessageList sessionId="session" working={false} agentName={engine} />);
  const timestamp = screen.getByText('1:24 PM', { selector: 'time' });
  expect(timestamp.getAttribute('datetime')).toBe(finished.toISOString());
  expect(timestamp.parentElement?.textContent).toBe(`Worked for ${elapsed} · ${label} 1:24 PM`);
});
