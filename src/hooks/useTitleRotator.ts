import { useEffect, useRef } from 'react';

const WORDS = ['Art', 'Characters', 'Text Art', 'Block Art'];
const HOLD_MS = 1900;
const DEL_MS = 55;
const TYPE_MS = 75;
const SWAP_MS = 220;

export function useTitleRotator() {
  const wordRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wordEl = wordRef.current;
    if (!wordEl) return;
    let idx = 0;
    let cancelled = false;
    const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

    async function loop() {
      while (!cancelled) {
        await sleep(HOLD_MS);
        if (cancelled) break;
        const current = WORDS[idx];
        for (let i = current.length - 1; i >= 0; i--) {
          if (cancelled) return;
          wordEl!.textContent = current.slice(0, i);
          await sleep(DEL_MS);
        }
        await sleep(SWAP_MS);
        idx = (idx + 1) % WORDS.length;
        const next = WORDS[idx];
        for (let i = 1; i <= next.length; i++) {
          if (cancelled) return;
          wordEl!.textContent = next.slice(0, i);
          await sleep(TYPE_MS);
        }
      }
    }
    loop();
    return () => {
      cancelled = true;
    };
  }, []);

  return wordRef;
}
