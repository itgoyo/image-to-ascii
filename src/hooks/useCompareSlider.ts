import { useCallback, useEffect, useRef, useState } from 'react';

export function useCompareSlider() {
  const rootRef = useRef<HTMLDivElement>(null);
  const gripRef = useRef<HTMLDivElement>(null);
  const [split, setSplitState] = useState(50);
  const dragging = useRef(false);

  const setSplit = useCallback((pct: number) => {
    const v = Math.max(0, Math.min(100, pct));
    setSplitState(v);
    rootRef.current?.style.setProperty('--split', `${v}%`);
    gripRef.current?.setAttribute('aria-valuenow', String(Math.round(v)));
  }, []);

  const pctFromEvent = useCallback((e: MouseEvent | TouchEvent | React.MouseEvent | React.TouchEvent) => {
    const root = rootRef.current;
    if (!root) return 50;
    const rect = root.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    return ((clientX - rect.left) / rect.width) * 100;
  }, []);

  useEffect(() => {
    setSplit(50);
  }, [setSplit]);

  useEffect(() => {
    const move = (e: MouseEvent | TouchEvent) => {
      if (dragging.current) setSplit(pctFromEvent(e));
    };
    const end = () => {
      dragging.current = false;
      document.body.style.userSelect = '';
    };
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', end);
    window.addEventListener('touchmove', move, { passive: true });
    window.addEventListener('touchend', end);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', end);
      window.removeEventListener('touchmove', move);
      window.removeEventListener('touchend', end);
    };
  }, [setSplit, pctFromEvent]);

  const startDrag = (e: React.MouseEvent | React.TouchEvent) => {
    dragging.current = true;
    document.body.style.userSelect = 'none';
    setSplit(pctFromEvent(e));
    e.preventDefault();
  };

  const onRootClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.ia-compare-grip')) return;
    setSplit(pctFromEvent(e));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') setSplit(split - 4);
    if (e.key === 'ArrowRight') setSplit(split + 4);
  };

  return { rootRef, gripRef, split, startDrag, onRootClick, onKeyDown };
}
