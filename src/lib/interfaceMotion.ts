import { useSyncExternalStore } from 'react';
import type { Transition } from 'motion/react';

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';
const motionPreference = () => typeof window === 'undefined' ? undefined : window.matchMedia?.(reducedMotionQuery);

function subscribe(onChange: () => void) {
  const preference = motionPreference();
  preference?.addEventListener?.('change', onChange);
  return () => preference?.removeEventListener?.('change', onChange);
}

export function useReduceInterfaceMotion() {
  return useSyncExternalStore(subscribe, () => motionPreference()?.matches ?? false, () => false);
}

export function interfaceTransition(reduced: boolean, closing = false): Transition {
  return { duration: reduced ? 0 : closing ? 0.16 : 0.22, ease: [0.2, 0.75, 0.25, 1] };
}
