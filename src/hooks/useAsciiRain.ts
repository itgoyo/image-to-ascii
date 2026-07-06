import { useEffect } from 'react';

const RAMP = '@#S08Xx+=-;:,.';
const FS = 16;

export function useAsciiRain(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d', { alpha: true });
    if (!ctx) return;

    let cols: number;
    let drops: number[];
    let running = true;
    let last = 0;
    let raf = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv!.width = Math.floor(window.innerWidth * dpr);
      cv!.height = Math.floor(window.innerHeight * dpr);
      cv!.style.width = `${window.innerWidth}px`;
      cv!.style.height = `${window.innerHeight}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(window.innerWidth / FS);
      drops = Array.from({ length: cols }, () => Math.floor(Math.random() * -60));
    }

    function frame(t: number) {
      if (!running) return;
      if (t - last < 55) {
        raf = requestAnimationFrame(frame);
        return;
      }
      last = t;
      ctx!.fillStyle = 'rgba(4,4,6,0.10)';
      ctx!.fillRect(0, 0, window.innerWidth, window.innerHeight);
      ctx!.font = `${FS}px ui-monospace, Menlo, monospace`;
      for (let i = 0; i < cols; i++) {
        const y = drops[i] * FS;
        if (y > 0) {
          ctx!.fillStyle = 'rgba(120,255,150,0.85)';
          ctx!.fillText(RAMP[(Math.random() * RAMP.length) | 0], i * FS, y);
        }
        if (y > window.innerHeight && Math.random() > 0.975) drops[i] = Math.floor(Math.random() * -20);
        drops[i]++;
      }
      raf = requestAnimationFrame(frame);
    }

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener('resize', resize, { passive: true });
    const onVis = () => {
      running = !document.hidden;
      if (running) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener('visibilitychange', onVis);

    let buf = '';
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t?.tagName === 'INPUT' || t?.tagName === 'TEXTAREA' || t?.isContentEditable) return;
      if (!e.key || e.key.length !== 1) return;
      buf = (buf + e.key.toLowerCase()).slice(-6);
      if (buf === 'matrix') {
        cv.classList.add('ia-rain--boost');
        setTimeout(() => cv.classList.remove('ia-rain--boost'), 4200);
        buf = '';
      }
    };
    window.addEventListener('keydown', onKey);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('keydown', onKey);
    };
  }, [canvasRef]);
}
