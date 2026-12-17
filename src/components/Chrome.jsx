import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Icon from './Icon.jsx';
import { CHAPTERS, NAV_LINKS } from '../story.js';
import { REGISTER_URL } from '../data.js';
import { storyStore, scrollToTarget, lockScroll, reducedMotion } from '../engine.js';

export const useStory = () => useSyncExternalStore(storyStore.subscribe, storyStore.get, storyStore.get);

function useAudioEnabled(audio) {
  return useSyncExternalStore(
    (fn) => audio.subscribe(fn),
    () => audio.enabled,
    () => false,
  );
}

/* ───────────────────────── Intro (boot sequence) ───────────────────────── */
const BOOT = [
  'sentinel/core  ▸ waking up',
  'orbital scan   ▸ planetary fracture detected',
  'forecast       ▸ 24:00:00 until total failure',
  'directive      ▸ summon builders to Jaipur',
];

export function Intro({ audio, onEnter }) {
  const [lines, setLines] = useState(reducedMotion ? BOOT.length : 0);
  const [leaving, setLeaving] = useState(false);
  const ready = lines >= BOOT.length;
  const firstBtn = useRef(null);

  useEffect(() => {
    lockScroll(true);
    if (reducedMotion) return undefined;
    const ids = BOOT.map((_, i) => setTimeout(() => setLines(i + 1), 280 + i * 360));
    return () => ids.forEach(clearTimeout);
  }, []);

  useEffect(() => { if (ready) firstBtn.current?.focus({ preventScroll: true }); }, [ready]);

  const enter = async (withSound) => {
    if (withSound) await audio.enable();
    else audio.disable();
    setLeaving(true);
    lockScroll(false);
    setTimeout(onEnter, reducedMotion ? 0 : 900);
  };

  return (
    <div className={`intro${leaving ? ' is-leaving' : ''}`} role="dialog" aria-modal="true" aria-labelledby="intro-title">
      <div className="intro__inner">
        <p className="intro__brand" id="intro-title">DevSummit 2026</p>
        <ol className="intro__log" aria-live="polite">
          {BOOT.slice(0, lines).map((l) => <li key={l}>{l}</li>)}
        </ol>
        <div className={`intro__actions${ready ? ' is-ready' : ''}`}>
          <button ref={firstBtn} type="button" className="btn btn--primary" onClick={() => enter(true)} disabled={!ready}>
            <Icon name="soundOn" size={18} /> Enter with sound
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => enter(false)} disabled={!ready}>
            Enter without sound
          </button>
        </div>
        <p className="intro__hint">Scroll drives the story. Headphones recommended, never required.</p>
      </div>
    </div>
  );
}

/* ───────────────────────── Navigation ───────────────────────── */
export function Nav({ audio }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const soundOn = useAudioEnabled(audio);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    lockScroll(true);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', esc);
    return () => { lockScroll(false); window.removeEventListener('keydown', esc); };
  }, [open]);

  const go = (e, href) => {
    e.preventDefault();
    setOpen(false);
    audio.blip(true);
    setTimeout(() => scrollToTarget(href), open ? 50 : 0);
  };

  return (
    <>
      <header className={`nav${scrolled ? ' is-scrolled' : ''}`}>
        <a href="#top" className="nav__logos" onClick={(e) => go(e, '#top')} aria-label="DevSummit 2026, back to top">
          <img src="/top-logo.webp" alt="Jagannath University" width="389" height="129" />
          <img src="/naac.webp" alt="NAAC" width="40" height="40" loading="lazy" />
          <img src="/iic.webp" alt="IIC" width="97" height="40" loading="lazy" />
        </a>
        <nav className="nav__links" aria-label="Main navigation">
          <ul>
            {NAV_LINKS.map((l) => (
              <li key={l.href}><a href={l.href} onClick={(e) => go(e, l.href)}>{l.label}</a></li>
            ))}
          </ul>
        </nav>
        <div className="nav__actions">
          <button type="button" className="icon-btn" onClick={() => audio.toggle()} aria-pressed={soundOn} aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'} title={soundOn ? 'Sound on' : 'Sound off'}>
            <Icon name={soundOn ? 'soundOn' : 'soundOff'} />
            <span className={`eq${soundOn ? ' is-on' : ''}`} aria-hidden="true"><i /><i /><i /></span>
          </button>
          <a className="btn btn--primary btn--sm nav__register" href={REGISTER_URL} target="_blank" rel="noopener noreferrer">Register now</a>
          <button type="button" className="icon-btn nav__toggle" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="drawer" aria-label={open ? 'Close menu' : 'Open menu'}>
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </header>
      <div className={`drawer-backdrop${open ? ' is-open' : ''}`} onClick={() => setOpen(false)} aria-hidden="true" />
      <aside id="drawer" className={`drawer${open ? ' is-open' : ''}`} aria-label="Menu" aria-hidden={!open} inert={!open ? '' : undefined}>
        <ul>
          {NAV_LINKS.map((l, i) => (
            <li key={l.href} style={{ '--i': i }}>
              <a href={l.href} onClick={(e) => go(e, l.href)}>{l.label}</a>
            </li>
          ))}
          <li style={{ '--i': NAV_LINKS.length }}><a href="#contact" onClick={(e) => go(e, '#contact')}>Contact</a></li>
        </ul>
        <a className="btn btn--primary drawer__register" href={REGISTER_URL} target="_blank" rel="noopener noreferrer">Register now</a>
        <p className="drawer__foot">DevSummit 2026 · 1–2 May · Jaipur</p>
      </aside>
    </>
  );
}

/* ───────────────────────── Story rail (chapter progress) ───────────────────────── */
function timecode(global) {
  const mins = Math.round(24 * 60 * (1 - global));
  const h = String(Math.floor(mins / 60)).padStart(2, '0');
  const m = String(mins % 60).padStart(2, '0');
  return `T−${h}:${m}`;
}

export function StoryRail({ audio }) {
  const { index, global } = useStory();
  return (
    <nav className="rail" aria-label="Story chapters">
      <p className="rail__time" aria-label="Story clock">{timecode(global)}</p>
      <ol>
        {CHAPTERS.map((c, i) => (
          <li key={c.id} className={i === index ? 'is-active' : i < index ? 'is-past' : ''}>
            <a
              href={`#${c.id}`}
              aria-current={i === index ? 'step' : undefined}
              onClick={(e) => { e.preventDefault(); audio.blip(); scrollToTarget(`#${c.id}`); }}
            >
              <span className="rail__dot" />
              <span className="rail__label">{c.title}</span>
            </a>
          </li>
        ))}
      </ol>
      <div className="rail__bar" style={{ '--g': global }} aria-hidden="true" />
    </nav>
  );
}

/* ───────────────────────── Narrator subtitles ───────────────────────── */
export function Subtitles() {
  const { index } = useStory();
  const [shown, setShown] = useState(true);
  const [typed, setTyped] = useState('');
  const line = CHAPTERS[index].line;

  useEffect(() => {
    if (reducedMotion) { setTyped(line); return undefined; }
    let i = 0;
    setTyped('');
    const id = setInterval(() => {
      i += 2;
      setTyped(line.slice(0, i));
      if (i >= line.length) clearInterval(id);
    }, 28);
    return () => clearInterval(id);
  }, [line]);

  return (
    <div className={`subs${shown ? '' : ' is-hidden'}`}>
      {shown && (
        <p className="subs__line">
          <span className="subs__who">Sentinel</span>
          <span className="sr-only">{line}</span>
          <span aria-hidden="true">{typed}<span className="subs__caret" /></span>
        </p>
      )}
      <button type="button" className="subs__toggle" onClick={() => setShown((s) => !s)} aria-pressed={shown} aria-label={shown ? 'Hide narrator subtitles' : 'Show narrator subtitles'}>
        <Icon name="cc" size={16} />
      </button>
    </div>
  );
}
