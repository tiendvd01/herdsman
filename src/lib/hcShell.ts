import type { Item } from '@/stores/useSessionStore';

export type HcShellItem = Extract<Item, { kind: 'tool' }> & {
  input: { command: string };
};

export function isHcShell(item: Item): item is HcShellItem {
  // The terminal lookup supports Claude sessions. Codex already supplies inline output.
  return item.kind === 'tool' && item.tool === 'Bash' && !item.previewOutput && typeof item.input.command === 'string' &&
    /^\s*["']?(?:[^\s"']*\/)?hc["']?\s+(?:run|read|wait|attach|exec)(?=\s|$)/.test(item.input.command);
}
