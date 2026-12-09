// Thin horizontal scrollbar drawn over the bottom edge of a scroller whose native bar is hidden.
// It takes no layout space, shows only while the scroller is hovered and overflowing, and can be dragged.
import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';

export function OverlayScrollbarX({ target }: { target: RefObject<HTMLElement | null> }) {
  const [thumb, setThumb] = useState<{ left: number; width: number } | null>(null);
  const drag = useRef<{ x: number; scrollLeft: number } | null>(null);

  useEffect(() => {
    const el = target.current;
    if (!el) return;
    const update = () => {
      const { scrollWidth, clientWidth, scrollLeft } = el;
      if (scrollWidth <= clientWidth + 1) return setThumb(null);
      const width = Math.max(24, (clientWidth / scrollWidth) * clientWidth);
      setThumb({ width, left: (scrollLeft / (scrollWidth - clientWidth)) * (clientWidth - width) });
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const resize = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    resize?.observe(el);
    const mutations = new MutationObserver(update);
    mutations.observe(el, { childList: true, subtree: true });
    return () => {
      el.removeEventListener('scroll', update);
      resize?.disconnect();
      mutations.disconnect();
    };
  }, [target]);

  if (!thumb) return null;

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    const el = target.current;
    if (!el) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, scrollLeft: el.scrollLeft };
  }
  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const el = target.current;
    if (!el || !drag.current || !thumb) return;
    const ratio = (el.scrollWidth - el.clientWidth) / (el.clientWidth - thumb.width);
    el.scrollLeft = drag.current.scrollLeft + (event.clientX - drag.current.x) * ratio;
  }

  return (
    <div aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-1.5 opacity-0 transition-opacity group-hover/scroller:opacity-100 has-[:active]:opacity-100 motion-reduce:transition-none">
      <div
        className="pointer-events-auto absolute inset-y-px rounded-full bg-[var(--scrollbar-thumb)] hover:bg-[var(--scrollbar-thumb-hover)] active:bg-[var(--scrollbar-thumb-hover)]"
        style={{ left: thumb.left, width: thumb.width }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
      />
    </div>
  );
}
