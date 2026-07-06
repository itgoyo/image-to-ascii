import { useEffect, useRef } from 'react';

export function useCaseSpotlight() {
  const tickerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ticker = tickerRef.current;
    const track = trackRef.current;
    if (!ticker || !track) return;

    const originals = Array.from(track.children) as HTMLElement[];
    originals.forEach((card) => {
      const clone = card.cloneNode(true) as HTMLElement;
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
    const cards = Array.from(track.children) as HTMLElement[];

    let onScreen = true;
    let raf = 0;

    function frame() {
      raf = 0;
      const tr = ticker!.getBoundingClientRect();
      const centre = tr.left + tr.width / 2;
      for (const card of cards) {
        const r = card.getBoundingClientRect();
        if (r.right < tr.left - 60 || r.left > tr.right + 60) {
          card.style.setProperty('--spot', '0');
          continue;
        }
        const half = r.width * 0.3;
        const dist = Math.abs(r.left + r.width / 2 - centre);
        const spot = dist <= half ? 1 : Math.max(0, 1 - (dist - half) / (r.width * 0.95));
        card.style.setProperty('--spot', spot.toFixed(3));
      }
      if (onScreen) raf = requestAnimationFrame(frame);
    }

    const start = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    let io: IntersectionObserver | undefined;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          onScreen = entries[0].isIntersecting;
          if (onScreen) start();
        },
        { threshold: 0.02 },
      );
      io.observe(ticker);
    }
    start();

    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, []);

  return { tickerRef, trackRef };
}
