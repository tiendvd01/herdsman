import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

vi.mock('@/components/conversation/MessageList', () => ({ COLUMN: '' }));
vi.mock('@/lib/api', () => ({ api: { sessionPermission: vi.fn() }, errMsg: String }));
vi.mock('@/components/ui/toast', () => ({ toast: vi.fn() }));

import { QuestionCard } from '@/components/permission/QuestionCard';
import { api } from '@/lib/api';

it('collects one choice, multiple choices and free text before sending, and preserves answers on failure', async () => {
  const send = vi.mocked(api.sessionPermission);
  send.mockReset().mockRejectedValueOnce(new Error('Disconnected')).mockResolvedValue(undefined);
  render(<QuestionCard sessionId="session" requestId="question" agentName="Agent" questions={[
    { id: 'scope', question: 'Choose scope', options: [{ label: 'Small', description: 'One file' }], multiSelect: false, isSecret: false },
    { id: 'files', question: 'Choose files', options: [{ label: 'Docs', description: '' }, { label: 'Tests', description: '' }], multiSelect: true, isSecret: false },
    { id: 'note', question: 'Enter a note', options: [], multiSelect: false, isSecret: true },
  ]} />);

  const submit = screen.getByRole<HTMLButtonElement>('button', { name: 'Send answers' });
  expect(submit.disabled).toBe(true);
  fireEvent.click(screen.getByRole('radio', { name: 'Small One file' }));
  fireEvent.click(screen.getByRole('checkbox', { name: 'Docs' }));
  fireEvent.click(screen.getByRole('checkbox', { name: 'Tests' }));
  const note = screen.getByLabelText<HTMLInputElement>('Your answer');
  expect(note.type).toBe('password');
  fireEvent.change(note, { target: { value: 'a note' } });
  expect(submit.disabled).toBe(false);
  fireEvent.click(submit);
  await waitFor(() => expect(submit.disabled).toBe(false));
  fireEvent.click(submit);
  expect(send).toHaveBeenCalledTimes(2);
  expect(send).toHaveBeenLastCalledWith('session', 'question', 'allow', {
    answers: { scope: ['Small'], files: ['Docs', 'Tests'], note: ['a note'] },
  });
});
