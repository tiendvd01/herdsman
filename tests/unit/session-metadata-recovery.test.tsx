import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import { SessionView } from '@/components/conversation/SessionView';
import { SessionLog } from '@/components/conversation/SessionLog';
import { api } from '@/lib/api';
import type { Session, Workspace } from '@/lib/types';
import { useSessionStore } from '@/stores/useSessionStore';

vi.mock('@/lib/api', () => ({
  api: {
    sessionOpen: vi.fn(async () => {}),
    sessionCloseView: vi.fn(async () => {}),
    sessionResume: vi.fn(async () => {}),
    sessionExportDiagnostics: vi.fn(async () => false),
  },
  errMsg: String,
}));
vi.mock('@/components/layout/WorkspaceView', () => ({ useLiveStatus: () => 'error' }));
vi.mock('@/components/conversation/MessageList', () => ({ MessageList: () => null, COLUMN: '' }));
vi.mock('@/components/composer/Composer', () => ({ Composer: () => null }));

describe('session metadata recovery', () => {
  it('displays the storage error and retries the same Herdsman session', async () => {
    const session = { id: 'existing', engine: 'claude', permission_mode: 'ask' } as Session;
    const ws = { id: 'workspace' } as Workspace;
    const message = 'Could not read session metadata. Check storage access and try Resume again.';
    vi.mocked(api.sessionOpen).mockImplementationOnce(async () => {
      useSessionStore.getState().applyEvents(session.id, [], { closed: true, error: message });
    });
    const { rerender } = render(
      <QueryClientProvider client={new QueryClient()}>
        <SessionView session={session} ws={ws} />
      </QueryClientProvider>,
    );
    expect(await screen.findByText(message)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Export diagnostics' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Resume' }));
    await waitFor(() => expect(api.sessionResume).toHaveBeenCalledWith(session.id));
    rerender(
      <QueryClientProvider client={new QueryClient()}>
        <SessionLog sessionId={session.id} terminal={null} />
      </QueryClientProvider>,
    );
    expect(api.sessionExportDiagnostics).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Export diagnostics' }));
    await waitFor(() => expect(api.sessionExportDiagnostics).toHaveBeenCalledWith(session.id));
  });
});
