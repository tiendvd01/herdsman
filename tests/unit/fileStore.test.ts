import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/lib/api';
import type { Project } from '@/lib/types';
import { isDirty, useFileStore } from '@/stores/useFileStore';

vi.mock('@/lib/api', () => ({
  api: { projectFileRead: vi.fn(), projectFileSave: vi.fn() },
  errMsg: (error: Error) => error.message,
}));

const projectAt = (id: string, path: string): Project => ({
  id, path, name: id, sort: 0, created_at: 0, missing: false,
});

beforeEach(() => {
  useFileStore.setState({ tabs: [], active: {} });
  vi.clearAllMocks();
});

describe('project file tabs', () => {
  it('reuses a tab while loading and keeps its draft when reopened', async () => {
    const ws = projectAt('one', '/project');
    vi.mocked(api.projectFileRead).mockResolvedValue({ text: 'before', writable: true });
    const store = useFileStore.getState();
    await Promise.all([store.open(ws, 'test.txt', 'test.txt'), store.open(ws, 'test.txt', 'test.txt')]);
    expect(api.projectFileRead).toHaveBeenCalledTimes(1);
    const file = useFileStore.getState().tabs[0];
    store.edit(file.id, 'draft');
    store.activate(ws.id);
    await store.open(ws, 'test.txt', 'test.txt');
    expect(useFileStore.getState().active[ws.id]).toBe(file.id);
    expect(useFileStore.getState().tabs).toMatchObject([{ draft: 'draft' }]);
  });

  it('refreshes a clean tab on selection and preserves edits made during a refresh', async () => {
    const project = projectAt('one', '/project');
    const read = vi.mocked(api.projectFileRead);
    read.mockResolvedValue({ text: 'before', writable: true });
    const store = useFileStore.getState();
    await store.open(project, 'test.txt', 'test.txt', 'worktree');
    const [tab] = useFileStore.getState().tabs;

    read.mockResolvedValueOnce({ text: 'external', writable: true });
    await store.activate('worktree', tab.id);
    expect(read).toHaveBeenLastCalledWith(project.id, tab.path, 'worktree');
    expect(useFileStore.getState().tabs).toMatchObject([{ id: tab.id, draft: 'external' }]);
    expect(isDirty(useFileStore.getState().tabs[0])).toBe(false);

    let finishRead!: (document: { text: string; writable: boolean }) => void;
    read.mockReturnValueOnce(new Promise((resolve) => { finishRead = resolve; }));
    const refresh = store.open(project, tab.path, tab.name, 'worktree');
    store.edit(tab.id, 'my draft');
    finishRead({ text: 'new external change', writable: true });
    await refresh;
    expect(useFileStore.getState().tabs).toMatchObject([{ draft: 'my draft', document: { text: 'external' } }]);
  });

  it('keeps separate drafts and selections for the same project file in different workspaces', async () => {
    const project = projectAt('one', '/project');
    vi.mocked(api.projectFileRead).mockResolvedValue({ text: 'saved', writable: true });
    const store = useFileStore.getState();

    await store.open(project, 'test.txt', 'test.txt', undefined, undefined, 'w1');
    const [first] = useFileStore.getState().tabs;
    store.edit(first.id, 'draft in w1');
    await store.open(project, 'test.txt', 'test.txt', undefined, undefined, 'w2');
    const [, second] = useFileStore.getState().tabs;

    expect(second.id).not.toBe(first.id);
    expect(second.draft).toBe('saved');
    expect(useFileStore.getState().active).toEqual({ w1: first.id, w2: second.id });
    store.close(second.id);
    expect(useFileStore.getState().active).toEqual({ w1: first.id, w2: undefined });
    expect(useFileStore.getState().tabs[0].draft).toBe('draft in w1');
  });

  it('isolates projects and retains the draft when saving fails', async () => {
    const project = projectAt('one', '/project');
    const otherProject = projectAt('two', '/otherProject');
    vi.mocked(api.projectFileRead)
      .mockResolvedValueOnce({ text: 'project', writable: true })
      .mockResolvedValueOnce({ text: 'otherProject', writable: true });
    const store = useFileStore.getState();
    await store.open(project, 'test.txt', 'test.txt');
    await store.open(otherProject, 'test.txt', 'test.txt');
    const [, file] = useFileStore.getState().tabs;
    store.edit(file.id, 'changes');
    vi.mocked(api.projectFileSave).mockRejectedValueOnce(new Error('Conflict')).mockResolvedValueOnce(undefined);
    await expect(store.save(file.id)).rejects.toThrow('Conflict');
    expect(isDirty(useFileStore.getState().tabs[1])).toBe(true);
    await store.save(file.id);
    expect(api.projectFileSave).toHaveBeenLastCalledWith('two', 'test.txt', 'otherProject', 'changes');
    expect(useFileStore.getState().tabs.map((tab) => tab.document?.text)).toEqual(['project', 'changes']);
    expect(isDirty(useFileStore.getState().tabs[1])).toBe(false);
  });
});
