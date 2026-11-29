import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider as TooltipProvider } from '@radix-ui/react-tooltip';
import { beforeAll, beforeEach, expect, it, vi } from 'vitest';
import type { Session } from '@/lib/types';

vi.mock('@/lib/api', () => ({
  api: {
    sessionListModels: vi.fn(),
    sessionListCommands: vi.fn(async () => ({ commands: [] })),
    sessionSetReasoningEffort: vi.fn(async () => undefined),
    sessionPrompt: vi.fn(async () => true),
  },
  errCode: (error: { code?: string }) => error.code,
  errMsg: (error: Error) => error.message,
}));
vi.mock('@/components/conversation/MessageList', () => ({ COLUMN: '' }));
vi.mock('@/components/composer/ModeSwitcher', () => ({ ModeSwitcher: () => null }));
vi.mock('@/components/composer/UsageIndicators', () => ({ UsageIndicators: () => null }));

import { api } from '@/lib/api';
import { Composer } from '@/components/composer/Composer';
import { useSessionStore } from '@/stores/useSessionStore';

const session: Session = {
  id: 'reasoning-session', workspace_id: 'w1', engine: 'codex', hc_terminal: 't1', title: null,
  status: 'idle', permission_mode: 'ask', model: 'test-model', reasoning_effort: null,
  engine_session_id: null, last_seen_seq: 0, pinned_tab: true, created_at: 0, updated_at: 0, ended_at: null,
};
const models = [{
  value: 'test-model', display_name: 'Test Model', description: '',
  reasoning_efforts: [{ value: 'high', description: 'More reasoning' }],
}, {
  value: 'limited-model', display_name: 'Limited Model', description: '', reasoning_efforts: [],
}];

beforeAll(() => {
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.scrollIntoView ??= () => {};
});

beforeEach(() => {
  vi.clearAllMocks();
  useSessionStore.getState().reset(session.id);
  vi.mocked(api.sessionListModels).mockReset().mockResolvedValue({ models, current: 'test-model' });
});

function renderComposer(initial: Partial<Session> = {}) {
  const qc = new QueryClient();
  const wrapper = (s: Session) => (
    <QueryClientProvider client={qc}>
      <TooltipProvider><Composer session={s} status={s.status} mode="ask" /></TooltipProvider>
    </QueryClientProvider>
  );
  const view = render(wrapper({ ...session, ...initial }));
  return (next: Partial<Session>) => view.rerender(wrapper({ ...session, ...next }));
}

const openMenu = (level: string) =>
  fireEvent.keyDown(screen.getByRole('button', { name: `Reasoning Level: ${level}` }), { key: 'Enter' });

it('offers Default and the effective model’s levels through a keyboard-accessible menu', async () => {
  const update = renderComposer({ model: null });
  openMenu('Default');
  const high = await screen.findByRole('menuitemradio', { name: /High/ });
  expect(screen.getByRole('menuitemradio', { name: 'Default' }).getAttribute('aria-checked')).toBe('true');
  fireEvent.click(high);
  await waitFor(() => expect(api.sessionSetReasoningEffort).toHaveBeenCalledWith(session.id, 'high', 'test-model', null));
  update({ reasoning_effort: 'high', status: 'blocked' });
  expect((screen.getByRole('button', { name: 'Reasoning Level: High' }) as HTMLButtonElement).disabled).toBe(true);
});

it('offers Claude effort for the default model before the first message', async () => {
  vi.mocked(api.sessionListModels).mockResolvedValue({
    models, current: null, default_model: 'test-model',
  });
  renderComposer({ engine: 'claude', model: null });
  await screen.findByRole('button', { name: 'Reasoning Level: Default' });
  openMenu('Default');
  fireEvent.click(await screen.findByRole('menuitemradio', { name: /High/ }));
  await waitFor(() => expect(api.sessionSetReasoningEffort).toHaveBeenCalledWith(session.id, 'high', null, null));
});

it('preserves an effort during a catalog failure and clears it after confirmed incompatibility', async () => {
  vi.mocked(api.sessionListModels).mockRejectedValue({ code: 'unsupported', message: 'Catalog unavailable' });
  const update = renderComposer({ reasoning_effort: 'high' });
  openMenu('High');
  expect(await screen.findByText('Could not load reasoning levels.')).toBeTruthy();
  expect(api.sessionSetReasoningEffort).not.toHaveBeenCalled();
  vi.mocked(api.sessionListModels).mockResolvedValue({ models, current: 'limited-model' });
  update({ model: 'limited-model', reasoning_effort: 'high' });
  fireEvent.click(screen.getByRole('menuitem', { name: 'Retry' }));
  await waitFor(() => expect(api.sessionSetReasoningEffort).toHaveBeenCalledWith(session.id, null, 'limited-model', 'high'));
});

it('keeps a draft and attachment after pre-start rejection and clears them after acceptance', async () => {
  renderComposer({ id: 'draft-session', reasoning_effort: 'high' });
  const editor = screen.getByLabelText('Message the agent') as HTMLTextAreaElement;
  const send = screen.getByRole('button', { name: 'Send' }) as HTMLButtonElement;
  const file = new File(['image'], 'draft.png', { type: 'image/png' });
  Object.defineProperty(file, 'arrayBuffer', { value: async () => new Uint8Array([1, 2]).buffer });
  const createUrl = URL.createObjectURL;
  URL.createObjectURL = vi.fn(() => 'blob:reasoning-test');
  try {
    fireEvent.change(editor, { target: { value: 'Please review this' } });
    fireEvent.paste(editor, { clipboardData: { files: [file] } });
    expect(await screen.findByRole('button', { name: 'Remove draft.png' })).toBeTruthy();
    fireEvent.click(send);
    await waitFor(() => expect(api.sessionPrompt).toHaveBeenCalledTimes(1));
    const [id, text, images, submissionId] = vi.mocked(api.sessionPrompt).mock.calls[0];
    expect(images).toEqual([{ media_type: 'image/png', data_b64: 'AQI=' }]);
    expect(send.disabled).toBe(true);
    act(() => useSessionStore.getState().applyEvents(id, [{
      type: 'prompt_submission', seq: 1, ts: 1, submission_id: submissionId!,
      status: 'rejected', message: 'Codex rejected the turn.',
    }]));
    expect(editor.value).toBe(text);
    expect(screen.getByRole('button', { name: 'Remove draft.png' })).toBeTruthy();
    await waitFor(() => expect(send.disabled).toBe(false));

    fireEvent.click(send);
    await waitFor(() => expect(api.sessionPrompt).toHaveBeenCalledTimes(2));
    const retry = vi.mocked(api.sessionPrompt).mock.calls[1][3]!;
    expect(retry).not.toBe(submissionId);
    act(() => useSessionStore.getState().applyEvents(id, [{
      type: 'user_message', seq: 2, ts: 2, submission_id: retry, source: 'app', text,
    }]));
    expect(editor.value).toBe('');
    expect(screen.queryByRole('button', { name: 'Remove draft.png' })).toBeNull();
  } finally {
    URL.createObjectURL = createUrl;
  }
});
