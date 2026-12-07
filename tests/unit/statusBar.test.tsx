import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { StatusBar } from '@/components/layout/StatusBar';
import { Toaster } from '@/components/ui/toast';
import { TooltipProvider } from '@/components/ui/tooltip';
import { api } from '@/lib/api';
import { qk } from '@/lib/queries';
import { version } from '../../src-tauri/tauri.conf.json';

vi.mock('@tauri-apps/api/core', () => ({
  isTauri: () => true,
  invoke: vi.fn(),
}));

it('opens a themed terminal window in context and reports launch errors', async () => {
  const appInfo = vi.spyOn(api, 'appInfo').mockImplementation(() => new Promise(() => {}));
  const client = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } });
  const info = { hc_connected: true, hc_path: '/bin/hc', node_path: '/bin/node' };
  const open = vi.spyOn(api, 'openTerminalWindow')
    .mockResolvedValueOnce(undefined)
    .mockRejectedValueOnce({ message: 'Could not open Terminal.' });
  render(
    <QueryClientProvider client={client}>
      <TooltipProvider>
        <StatusBar workspaceId="workspace" projectId="project" />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>,
  );

  expect(screen.getByText('Checking hc…')).toBeTruthy();
  expect(screen.getByText(`v${version}`)).toBeTruthy();
  act(() => { client.setQueryData(qk.appInfo, { ...info, hc_connected: false, hc_path: null }); });
  expect(await screen.findByText('hc not installed')).toBeTruthy();
  act(() => { client.setQueryData(qk.appInfo, { ...info, hc_connected: false }); });
  expect(await screen.findByText('hc not connected')).toBeTruthy();
  act(() => { client.setQueryData(qk.appInfo, info); });
  expect(await screen.findByText('hc connected')).toBeTruthy();
  expect(screen.queryByText(/^(Development|Production)$/)).toBeNull();
  const button = screen.getByRole('button', { name: 'Terminal' });
  fireEvent.click(button);
  expect(open).toHaveBeenCalledExactlyOnceWith('workspace', 'project');
  fireEvent.click(button);
  expect(await screen.findByText('Could not open Terminal.')).toBeTruthy();
  open.mockRestore();
  appInfo.mockRestore();
});
