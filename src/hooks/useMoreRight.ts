// True while a sideways-scrolling code area has more to its right (owner, 2026-12-02: long lines must
// be reachable and look reachable): its wrapper then shows a fade at the right edge. Code lines are
// never wrapped (that would make indentation misleading).
import { useEffect, useState, type RefObject } from 'react';

export function useMoreRight(ref: RefObject<HTMLElement | null>, deps: unknown[] = []): boolean {
  const [more, setMore] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
    check();
    el.addEventListener('scroll', check, { passive: true });
    const ro = new ResizeObserver(check);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => {
      el.removeEventListener('scroll', check);
      ro.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, ...deps]);
  return more;
}
