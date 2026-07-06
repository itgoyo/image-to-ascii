import { useEffect, useRef, useState } from 'react';

const LINES = [
  'image2ascii // boot sequence',
  '',
  'init canvas engine ............ [ ok ]',
  'load character ramps .......... [ ok ]',
  'mount ai bridge (apimart) ..... [ ok ]',
  'calibrate phosphor display .... [ ok ]',
  '',
  'ready. ❯ _',
];

export default function BootOverlay() {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);
  const logRef = useRef<HTMLPreElement>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem('i2a_booted')) return;
    } catch {
      /* ignore */
    }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    setVisible(true);
    try {
      sessionStorage.setItem('i2a_booted', '1');
    } catch {
      /* ignore */
    }

    const log = logRef.current;
    if (!log) return;

    let i = 0;
    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      setFading(true);
      setTimeout(() => setVisible(false), 520);
    };

    const type = () => {
      if (i >= LINES.length) {
        setTimeout(finish, 320);
        return;
      }
      log.textContent += (i ? '\n' : '') + LINES[i];
      i++;
      setTimeout(type, 95);
    };
    type();

    window.addEventListener('keydown', finish, { once: true });
    const t = setTimeout(finish, 3000);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', finish);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      id="ia-boot"
      className={fading ? 'is-on is-out' : 'is-on'}
      aria-hidden="true"
      onClick={() => {
        if (!doneRef.current) {
          doneRef.current = true;
          setFading(true);
          setTimeout(() => setVisible(false), 520);
        }
      }}
    >
      <pre id="ia-boot-log" ref={logRef} />
    </div>
  );
}
