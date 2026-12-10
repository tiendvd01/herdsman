import type { VirtualItem } from '@tanstack/react-virtual';

type ScrollPosition = { key: VirtualItem['key']; offset: number; measurements: VirtualItem[] };

const maxSavedPositions = 32;
export const sessionScroll = new Map<string, { position?: ScrollPosition }>();

export function saveSessionScroll(sessionId: string, position: ScrollPosition) {
  sessionScroll.delete(sessionId);
  sessionScroll.set(sessionId, { position });

  const savedIds = [...sessionScroll].filter(([, entry]) => entry.position).map(([id]) => id);
  if (savedIds.length > maxSavedPositions) sessionScroll.delete(savedIds[0]);
}
