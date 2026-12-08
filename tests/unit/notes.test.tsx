import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NoteDialog, today } from '@/components/notes/NoteDialog';
import { useUiStore } from '@/stores/useUiStore';

const invoke = vi.hoisted(() => vi.fn());
vi.mock('@tauri-apps/api/core', () => ({ isTauri: () => true, invoke }));

afterEach(() => {
  cleanup();
  invoke.mockReset();
  useUiStore.setState({ noteDialog: null, notesModel: 'haiku' });
});

it('uses the local day for today', () => {
  expect(today(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
});

it('adds what Claude writes as bullets to today’s note from a single prompt', async () => {
  let notes: unknown[] = [{ id: 'n1', noteDate: today(), body: '- Ownership', createdAt: 1, updatedAt: 1 }];
  invoke.mockImplementation(async (command) => {
    if (command === 'notes_list') return notes;
    if (command === 'note_append') {
      notes = [{ id: 'n1', noteDate: today(), body: '- Ownership\n- Borrowing lends a value', createdAt: 1, updatedAt: 2 }];
      return notes[0];
    }
  });
  useUiStore.setState({ notesModel: 'sonnet', noteDialog: {} });
  render(<QueryClientProvider client={new QueryClient()}><NoteDialog /></QueryClientProvider>);

  const prompt = await screen.findByRole('textbox', { name: 'Instruction for Claude' });
  expect(screen.getAllByRole('textbox')).toHaveLength(1);
  await screen.findByText('Ownership');
  fireEvent.change(prompt, { target: { value: 'note borrowing' } });
  fireEvent.keyDown(prompt, { key: 'Enter' });

  await screen.findByText('Borrowing lends a value');
  expect(invoke).toHaveBeenCalledWith('note_append', { noteDate: today(), instruction: 'note borrowing', model: 'sonnet' });
  expect((prompt as HTMLTextAreaElement).value).toBe('');
});

it('opens a new note with the New Note shortcut (⌘⇧N / Ctrl+Shift+N)', async () => {
  const { CommandDialog } = await import('@/components/command/CommandDialog');
  invoke.mockResolvedValue([]);
  render(<QueryClientProvider client={new QueryClient()}><CommandDialog /></QueryClientProvider>);
  const mac = /Mac/.test(navigator.platform);
  fireEvent.keyDown(window, { code: 'KeyN', key: 'N', shiftKey: true, metaKey: mac, ctrlKey: !mac });
  expect(useUiStore.getState().noteDialog).toEqual({});
});
