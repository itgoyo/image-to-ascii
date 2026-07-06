import { useEffect, useRef, useState } from 'react';
import AsciiTool from './components/AsciiTool';
import BootOverlay from './components/BootOverlay';
import { useAsciiRain } from './hooks/useAsciiRain';
import { useCaseSpotlight } from './hooks/useCaseSpotlight';
import { useCompareSlider } from './hooks/useCompareSlider';
import { useTitleRotator } from './hooks/useTitleRotator';

const A = 'https://imagetoascii.app';

const CASES = [
  { file: 'social.ascii', a: 'websites-a.webp', b: 'websites-b.webp', title: 'Social & avatars', desc: 'Turn a photo into an ASCII portrait for your X, Discord or Reddit profile, or a post that actually stops the scroll. Copy it as plain text or save a crisp PNG.' },
  { file: 'wallpapers.ascii', a: 'wallpapers-a.webp', b: 'wallpapers-b.webp', title: 'Wallpapers & lock screens', desc: 'Make a one-of-a-kind desktop or phone wallpaper from any picture. Pick a style, push the detail, and download a high-resolution PNG, no sign-up and no watermark.' },
  { file: 'posters.ascii', a: 'posters-a.webp', b: 'posters-b.webp', title: 'Posters & prints', desc: 'Blow an ASCII render up into a poster, sticker or zine page. The high-contrast character grid stays razor-sharp all the way to large-format print.' },
  { file: 'merch.ascii', a: 'stickers-a.webp', b: 'stickers-b.webp', title: 'Merch & apparel', desc: 'Print an ASCII render on a tee, tote or mug. The character grid holds up crisp at any size, from a badge to a full back print.' },
  { file: 'readme.ascii', a: 'readmes-a.webp', b: 'readmes-b.webp', title: 'READMEs & terminals', desc: 'Drop an ASCII banner into a GitHub README, a CLI splash screen or your dotfiles. Copy the raw text and paste it straight in, no image hosting needed.' },
  { file: 'cover.ascii', a: 'covers-a.webp', b: 'covers-b.webp', title: 'Album & cover art', desc: 'Turn a photo into cover art for a playlist, mixtape or zine. Bold, textural and unmistakably yours, exported at full resolution.' },
];

const FAQ_LEFT = [
  { q: 'What is Image to ASCII?', a: 'Image to ASCII is a free online tool that turns any image into text-based ASCII art. Upload a photo or generate one with AI, pick a character style, and the conversion happens instantly in your browser. Export it as a PNG or copy the raw text.' },
  { q: 'How do I convert an image to ASCII art?', a: 'Open the tool at the top of this page, drop or select an image, and it is converted to ASCII automatically. Adjust the detail, character set, invert and color, then download the PNG or copy the text. Works with JPG, PNG and WebP.' },
  { q: 'Can I generate an image with AI instead of uploading one?', a: 'Yes. Switch to "Generate with AI", describe the image you want, and the tool creates it for you and converts it straight to ASCII art — handy when you don\'t have a source photo.' },
];

const FAQ_RIGHT = [
  { q: 'Is it free? Do I need to sign up?', a: 'It is completely free — no signup, no watermark and no export limit. Just open the page and start converting.' },
  { q: 'Do my images get uploaded to a server?', a: 'When you upload your own image the ASCII conversion runs entirely in your browser, so the file never leaves your device. Only the optional AI image generation talks to a server (it sends your text prompt to create the image).' },
  { q: 'What can I export, and can I use it commercially?', a: 'Export the result as a PNG image, or copy it as plain text to paste anywhere — chat, code, a README or social. The ASCII art you make is yours to use, personally or commercially.' },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="ia-qa">
      <summary className="ia-qa-summary">
        <span className="ia-qa-q"><span className="ia-qa-mark">$</span> {q}</span>
        <span className="ia-qa-toggle" aria-hidden="true" />
      </summary>
      <div className="ia-qa-a">{a}</div>
    </details>
  );
}

export default function App() {
  const rainRef = useRef<HTMLCanvasElement>(null);
  useAsciiRain(rainRef);
  const { rootRef, gripRef, startDrag, onRootClick, onKeyDown } = useCompareSlider();
  const wordRef = useTitleRotator();
  const { tickerRef, trackRef } = useCaseSpotlight();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let prev = 0;
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      if ((y > 8) !== (prev > 8)) document.body.classList.toggle('is-scrolled', y > 8);
      prev = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('is-menu', menuOpen);
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.classList.remove('is-menu');
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <>
      <BootOverlay />
      <canvas id="ia-rain" ref={rainRef} aria-hidden="true" />
      <div className="ia-crt" aria-hidden="true" />
      <div className="ia-rails" aria-hidden="true" />

      <header className="ia-topbar">
        <div className="ia-topbar-inner">
          <a className="ia-brand" href="#top" aria-label="Image to ASCII, home">
            <img className="ia-brand-mark" src={`${A}/assets/brand/logo.png`} alt="" width={28} height={28} />
            <span className="ia-brand-word">Image&nbsp;to&nbsp;ASCII</span>
          </a>
          <nav className="ia-navlinks" aria-label="Primary">
            <a className="ia-navlink" href="#usecases">usecases</a>
            <a className="ia-navlink" href="#faq">faq</a>
          </nav>
          <div className="ia-open">
            <span className="ia-open-rule" aria-hidden="true" />
            <a className="ia-open-btn" href="#tool">&#9656; open tool</a>
          </div>
          <button
            className="ia-burger"
            type="button"
            id="ia-burger"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="ia-drawer"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className="ia-burger-bar" />
            <span className="ia-burger-bar" />
            <span className="ia-burger-bar" />
          </button>
        </div>
      </header>

      <div className={`ia-drawer${menuOpen ? ' is-open' : ''}`} id="ia-drawer" aria-hidden={!menuOpen}>
        <button className="ia-drawer-close" type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
        <nav className="ia-drawer-nav" aria-label="Mobile navigation">
          <a href="#usecases" onClick={() => setMenuOpen(false)}>usecases</a>
          <a href="#faq" onClick={() => setMenuOpen(false)}>faq</a>
        </nav>
        <div className="ia-drawer-cta">
          <span className="ia-open-rule" aria-hidden="true" />
          <a className="ia-open-btn" href="#tool" onClick={() => setMenuOpen(false)}>&#9656; open tool</a>
        </div>
      </div>

      <section className="ia-hero" id="top">
        <div className="ia-hero-stage">
          <div className="ia-compare" id="ia-compare" ref={rootRef} style={{ '--split': '50%' } as React.CSSProperties} onClick={onRootClick}>
            <div className="ia-compare-side ia-compare-side--before">
              <img className="ia-compare-media" src={`${A}/assets/hero/before.jpg`} alt="Original photo before converting to ASCII art" draggable={false} decoding="async" fetchPriority="high" />
              <div className="ia-compare-veil" />
              <span className="ia-compare-tag ia-compare-tag--before">Before</span>
            </div>
            <div className="ia-compare-side ia-compare-side--after">
              <img className="ia-compare-media" src={`${A}/assets/hero/after-green.png`} alt="Photo converted to ASCII art with the image to ASCII tool" draggable={false} />
              <div className="ia-compare-veil" />
              <span className="ia-compare-tag ia-compare-tag--after">After</span>
            </div>
            <div className="ia-compare-line" />
            <div
              className="ia-compare-grip"
              id="ia-compare-grip"
              ref={gripRef}
              role="slider"
              tabIndex={0}
              aria-label="Drag to compare before and after"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={50}
              onMouseDown={startDrag}
              onTouchStart={startDrag}
              onKeyDown={onKeyDown}
            >
              <div className="ia-compare-arrows" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
              </div>
            </div>
          </div>
        </div>
        <div className="ia-hero-copy">
          <div className="ia-hero-row">
            <h1 className="ia-title" aria-label="Turn any image to ASCII art, text art and block characters">
              Turn any<br />
              image to ASCII{' '}
              <span className="ia-rotator" aria-hidden="true">
                <span className="ia-brace">{'{'}</span>
                <span className="ia-word" id="ia-rotator-word" ref={wordRef} />
                <span className="ia-brace">{'}'}</span>
              </span>
            </h1>
            <div className="ia-hero-actions">
              <a className="ia-btn-primary" href="#tool" aria-label="Open the tool, start the image stylizer">
                <span className="ia-btn-primary-label">Open the tool</span>
              </a>
            </div>
          </div>
          <p className="ia-hero-sub">
            Turn any photo into ASCII art on your own device, or describe one and let AI create it — no signup, nothing uploaded.
          </p>
        </div>
      </section>

      <AsciiTool />

      <section className="ia-section ia-ask" id="ask-ai" aria-labelledby="ask-h">
        <div className="ia-ask-inner">
          <div className="ia-ask-art" aria-hidden="true">
            <img src={`${A}/assets/hero/after-green.png`} alt="ASCII art portrait generated from an AI image" loading="lazy" />
          </div>
          <div className="ia-ask-copy">
            <p className="ia-eyebrow">ask-ai</p>
            <h2 className="ia-h2" id="ask-h">Feeling fatigue? Ask AI</h2>
            <p className="ia-lead">
              No source photo on hand? Switch the tool at the top to Generate with AI, describe the image you want, and it creates one and converts it straight to ASCII art.
            </p>
          </div>
        </div>
      </section>

      <section className="ia-section ia-cases" id="usecases" aria-labelledby="cases-h">
        <div className="ia-shell">
          <div className="ia-cases-head">
            <div>
              <p className="ia-eyebrow">usecases</p>
              <h2 className="ia-h2" id="cases-h">Where the output actually goes</h2>
            </div>
          </div>
          <div className="ia-cases-ticker" ref={tickerRef}>
            <div className="ia-cases-track" ref={trackRef}>
              {CASES.map((c) => (
                <div className="ia-case" key={c.file}>
                  <div className="ia-case-bar" aria-hidden="true"><span className="ia-case-file">{c.file}</span></div>
                  <div className="ia-case-media">
                    <img className="ia-case-shot" src={`${A}/assets/usecases/${c.a}`} alt="" loading="lazy" />
                    <img className="ia-case-shot ia-case-shot--hover" src={`${A}/assets/usecases/${c.b}`} alt="" loading="lazy" />
                  </div>
                  <h3 className="ia-case-title">{c.title}</h3>
                  <p className="ia-case-desc">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="ia-section" id="learn" aria-labelledby="learn-h">
        <div className="ia-shell">
          <div className="ia-prose">
            <p className="ia-eyebrow">how-it-works</p>
            <h2 className="ia-h2" id="learn-h">How the image to ASCII converter works</h2>
            <p>
              ASCII art is a picture made entirely out of text characters. The image to ASCII converter on this page looks at your photo one small cell at a time, measures how bright each cell is, and swaps it for a character from a ramp that runs from dense to sparse — a solid <code>@</code> stands in for the darkest areas and a light <code>.</code> or a blank space for the brightest. Line those characters up in a grid and the original picture reappears, drawn in nothing but type. Because every step runs in your browser on an HTML5 canvas, the image to ASCII conversion is instant and your photo never leaves your device.
            </p>
            <h3>Upload a photo or generate one with AI</h3>
            <p>There are two ways to feed the image to ASCII tool. The first is to upload your own picture — drag a JPG, PNG or WebP onto the drop zone, or click to browse, and it is converted the moment it loads. The second is to describe an image in words and let AI create it for you: the prompt is sent to an image model, the picture comes back, and it is turned into ASCII art automatically.</p>
            <h3>Character styles and controls</h3>
            <p>Not every image to ASCII conversion should look the same, so the tool ships four character styles. <strong>Characters</strong> is the classic look, mapping brightness to a configurable ramp such as <code>@#S08Xx+=-;:,.</code> <strong>Detailed</strong> uses a much larger set of glyphs for fine gradients and smooth shading. <strong>Block Chars</strong> swaps in half and full block glyphs for a bold, dense, pixel-block feel, and <strong>Minimal</strong> keeps only a handful of characters for a clean, high-contrast result.</p>
            <h3>Getting the best image to ASCII results</h3>
            <p>High-contrast images with one clear subject convert best — a face, an animal, a logo or a bold silhouette will always read more clearly than a busy, low-contrast scene. Simple backgrounds help too, since empty space becomes blank characters and lets the subject stand out.</p>
            <h3>Free, private and no signup</h3>
            <p>The image to ASCII converter is completely free. There is no signup, no watermark and no export limit, and the ASCII conversion itself runs entirely on your own device, so your uploaded photo is never sent to a server.</p>
          </div>
        </div>
      </section>

      <section className="ia-section ia-faq" id="faq" aria-labelledby="faq-h">
        <div className="ia-shell">
          <div className="ia-faq-head">
            <p className="ia-eyebrow">faqs</p>
            <h2 className="ia-h2" id="faq-h">The questions we get asked</h2>
            <p className="ia-lead">Quick answers about Image to ASCII — what it does, how it works, privacy and pricing.</p>
          </div>
          <div className="ia-faq-grid">
            <div className="ia-faq-col">
              {FAQ_LEFT.map((f) => <FaqItem key={f.q} {...f} />)}
            </div>
            <div className="ia-faq-col">
              {FAQ_RIGHT.map((f) => <FaqItem key={f.q} {...f} />)}
            </div>
          </div>
        </div>
      </section>

      <section className="ia-section ia-final" id="cta" aria-labelledby="final-h">
        <div className="ia-final-inner">
          <div className="ia-final-panel">
            <img className="ia-final-bg" src={`${A}/assets/hero/after-green.png`} loading="lazy" decoding="async" alt="ASCII art example" />
            <div className="ia-final-mask" />
            <div className="ia-final-content">
              <p className="ia-eyebrow" style={{ margin: '0 0 12px' }}>create-art</p>
              <h2 className="ia-final-h2" id="final-h">Drop an image, get ASCII art.</h2>
              <p className="ia-final-desc">Every slider, every style, every effect updates the preview instantly, export at up to 4× resolution. Free forever.</p>
              <a className="ia-final-btn" href="#tool">
                <span className="ia-final-btn-rule" aria-hidden="true" />
                <span className="ia-final-btn-label">Try it out now</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="ia-foot">
        <div className="ia-foot-inner">
          <div className="ia-foot-cols">
            <div className="ia-foot-col">
              <a className="ia-foot-brand ia-brand" href="#top" aria-label="Image to ASCII, home">
                <img className="ia-brand-mark" src={`${A}/assets/brand/logo.png`} alt="" width={32} height={32} />
                <span className="ia-brand-word">Image&nbsp;to&nbsp;ASCII</span>
              </a>
              <p className="ia-foot-tagline">An in-browser image-to-ASCII converter. Drop in a photo or generate one with AI — it all runs on your device.</p>
            </div>
            <div className="ia-foot-col">
              <div>
                <h4 className="ia-foot-title">pages/</h4>
                <ul className="ia-foot-list">
                  <li><a href="#top">home</a></li>
                  <li><a href="#usecases">usecases</a></li>
                  <li><a href="#faq">faqs</a></li>
                </ul>
              </div>
            </div>
            <div className="ia-foot-col">
              <div>
                <h4 className="ia-foot-title">start/</h4>
                <ul className="ia-foot-list">
                  <li><a href="#tool">&#9656; open tool</a></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="ia-foot-bottom">
            <span>© 2026 Image to ASCII. All rights reserved.</span>
            <span className="ia-foot-term">
              guest@imagetoascii:~$ <span className="ia-foot-comment"># you scrolled the whole page — nice</span>
              <span className="ia-foot-caret">_</span>
            </span>
          </div>
        </div>
      </footer>

      <div id="ia-status" aria-hidden="true">
        <span className="ia-status-seg ia-status-seg--mode">image2ascii</span>
        <span className="ia-status-seg">~/main</span>
        <span className="ia-status-seg ia-status-ok">&#9679; ready</span>
        <span className="ia-status-spacer" />
        <span className="ia-status-seg">utf-8</span>
        <span className="ia-status-seg">ascii-art</span>
        <span className="ia-status-seg">100%</span>
        <span className="ia-status-seg ia-status-caret">_</span>
      </div>
    </>
  );
}
