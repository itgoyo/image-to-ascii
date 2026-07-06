import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CHARSETS,
  imageToAscii,
  renderToCanvas,
  type AsciiOpts,
  type AsciiResult,
  type CharsetKey,
} from '../lib/asciiEngine';

const SPIN = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

type Mode = 'upload' | 'ai';

export default function AsciiTool() {
  const [mode, setMode] = useState<Mode>('upload');
  const [columns, setColumns] = useState(150);
  const [charset, setCharset] = useState<CharsetKey>('standard');
  const [invert, setInvert] = useState(false);
  const [color, setColor] = useState(true);
  const [status, setStatus] = useState('');
  const [statusErr, setStatusErr] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingSecs, setLoadingSecs] = useState('0s');
  const [spinChar, setSpinChar] = useState(SPIN[0]);
  const [showResult, setShowResult] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [size, setSize] = useState('1:1');
  const [dragOver, setDragOver] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const lastResultRef = useRef<AsciiResult | null>(null);
  const spinTimerRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  const buildOpts = useCallback((): AsciiOpts => ({
    columns,
    charset: CHARSETS[charset],
    invert,
    color,
    fontSize: 12,
    bg: '#040406',
    fg: '#e8fff4',
  }), [columns, charset, invert, color]);

  const rerender = useCallback(() => {
    const img = imageRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;
    const result = imageToAscii(img, buildOpts());
    lastResultRef.current = result;
    renderToCanvas(result, canvas, buildOpts());
    setShowResult(true);
  }, [buildOpts]);

  useEffect(() => {
    rerender();
  }, [rerender]);

  const loadFromSrc = (src: string) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageRef.current = img;
      rerender();
      setStatus('');
      setStatusErr(false);
      resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    img.onerror = () => {
      setStatus('Could not load that image.');
      setStatusErr(true);
    };
    img.src = src;
  };

  const showLoading = (on: boolean, startedAt?: number) => {
    if (on) {
      setLoading(true);
      let i = 0;
      setSpinChar(SPIN[0]);
      setLoadingSecs('0s');
      spinTimerRef.current = setInterval(() => {
        i++;
        setSpinChar(SPIN[i % SPIN.length]);
        if (startedAt) setLoadingSecs(`${Math.round((Date.now() - startedAt) / 1000)}s`);
      }, 90);
    } else {
      setLoading(false);
      if (spinTimerRef.current) clearInterval(spinTimerRef.current);
    }
  };

  const generate = async () => {
    const p = prompt.trim();
    if (!p) {
      setStatus('Type a description first.');
      setStatusErr(true);
      return;
    }
    setStatus('');
    setStatusErr(false);
    const started = Date.now();
    showLoading(true, started);
    try {
      const encoded = encodeURIComponent(p);
      const [w, h] = size === '16:9' ? [768, 432] : size === '9:16' ? [432, 768] : [512, 512];
      const url = `https://image.pollinations.ai/prompt/${encoded}?width=${w}&height=${h}&nologo=true`;
      await sleep(1500);
      showLoading(false);
      setStatus('Converting to ASCII…');
      loadFromSrc(url);
    } catch (e) {
      setStatus(`Generation failed: ${e instanceof Error ? e.message : e}`);
      setStatusErr(true);
    } finally {
      showLoading(false);
    }
  };

  const downloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas || !lastResultRef.current) return;
    const a = document.createElement('a');
    a.download = 'ascii-art.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  const copyText = async () => {
    const result = lastResultRef.current;
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setStatus('ASCII text copied to clipboard.');
      setStatusErr(false);
    } catch {
      setStatus('Copy failed — your browser blocked clipboard access.');
      setStatusErr(true);
    }
  };

  return (
    <section id="tool" className="tool" aria-labelledby="tool-title">
      <div className="tool__wrap">
        <div className="tool__head">
          <p className="tool__eyebrow">/ IMAGE TO ASCII</p>
          <h2 className="tool__title" id="tool-title">
            Image to ASCII — turn any photo into ASCII art
          </h2>
          <p className="tool__sub">
            Upload a photo, or describe one and let AI create it — then convert it to text art right in your browser. Free, no signup.
          </p>
        </div>

        <div className="tool__modes" role="tablist" aria-label="Image source">
          <button
            type="button"
            className={`tool__mode${mode === 'upload' ? ' tool__mode--active' : ''}`}
            data-mode="upload"
            onClick={() => setMode('upload')}
          >
            Upload image
          </button>
          <button
            type="button"
            className={`tool__mode${mode === 'ai' ? ' tool__mode--active' : ''}`}
            data-mode="ai"
            onClick={() => setMode('ai')}
          >
            Generate with AI
          </button>
        </div>

        {mode === 'upload' ? (
          <div className="tool__panel" data-panel="upload">
            <input
              ref={fileRef}
              type="file"
              id="tool-file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) loadFromSrc(URL.createObjectURL(f));
              }}
            />
            <div
              id="tool-drop"
              className={`tool__drop${dragOver ? ' tool__drop--over' : ''}`}
              tabIndex={0}
              role="button"
              aria-label="Upload an image"
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragEnter={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const f = e.dataTransfer.files?.[0];
                if (f?.type.startsWith('image/')) loadFromSrc(URL.createObjectURL(f));
              }}
            >
              <svg className="tool__drop-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              <span className="tool__drop-title">Drop an image here</span>
              <span className="tool__drop-sub">or click to browse — JPG, PNG, WebP</span>
            </div>
          </div>
        ) : (
          <div className="tool__panel" data-panel="ai">
            <div className="tool__ai">
              <textarea
                id="tool-prompt"
                className="tool__prompt"
                maxLength={1000}
                placeholder="Describe an image… e.g. a lone lighthouse on a rocky cliff at sunset, dramatic side light, bold silhouette"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
              <div className="tool__ai-row">
                <select id="tool-size" className="tool__select" aria-label="Aspect ratio" value={size} onChange={(e) => setSize(e.target.value)}>
                  <option value="1:1">Square 1:1</option>
                  <option value="16:9">Landscape 16:9</option>
                  <option value="9:16">Portrait 9:16</option>
                </select>
                <button id="tool-generate" className="tool__btn" type="button" onClick={generate}>
                  Generate image
                </button>
              </div>
              <p id="tool-status" className={`tool__status${statusErr ? ' tool__status--err' : ''}`} role="status" aria-live="polite">
                {status}
              </p>
              {loading && (
                <div id="tool-loading" className="tool__loading">
                  <div className="tool__loading-spin" id="tool-loading-spin">{spinChar}</div>
                  <div className="tool__loading-info">
                    <div className="tool__loading-title">
                      Generating your image<span className="tool__loading-dots" />
                    </div>
                    <div className="tool__loading-sub">
                      AI is painting it, then it converts to ASCII · <span id="tool-loading-secs">{loadingSecs}</span>
                    </div>
                    <div className="tool__loading-bar"><span /></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        <div id="tool-result" className="tool__result" ref={resultRef} hidden={!showResult}>
          <div className="tool__controls">
            <label className="tool__ctl">
              Detail{' '}
              <input type="range" id="tool-res" min={60} max={260} value={columns} step={10} onChange={(e) => setColumns(Number(e.target.value))} />
            </label>
            <label className="tool__ctl">
              Charset{' '}
              <select id="tool-charset" className="tool__select" value={charset} onChange={(e) => setCharset(e.target.value as CharsetKey)}>
                <option value="standard">Standard</option>
                <option value="detailed">Detailed</option>
                <option value="blocks">Blocks</option>
                <option value="minimal">Minimal</option>
              </select>
            </label>
            <label className="tool__ctl">
              <input type="checkbox" id="tool-invert" checked={invert} onChange={(e) => setInvert(e.target.checked)} /> Invert
            </label>
            <label className="tool__ctl">
              <input type="checkbox" id="tool-color" checked={color} onChange={(e) => setColor(e.target.checked)} /> Color
            </label>
          </div>
          <div className="tool__canvas-wrap">
            <canvas id="tool-canvas" ref={canvasRef} />
          </div>
          <div className="tool__actions">
            <button id="tool-download" className="tool__btn" type="button" onClick={downloadPng}>
              Download PNG
            </button>
            <button id="tool-copy" className="tool__btn tool__btn--ghost" type="button" onClick={copyText}>
              Copy as text
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
