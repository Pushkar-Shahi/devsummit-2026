import Lenis from 'lenis';
import { CHAPTERS } from './story.js';

/**
 * One requestAnimationFrame loop for the whole site.
 * Reads scroll position → derives story state → drives the 3D world,
 * CSS custom properties, HUD store and sound.
 */

const listeners = new Set();
let snapshot = { index: 0, activeTheme: 0, global: 0 };

export const storyStore = {
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  get() { return snapshot; },
};

function publish(next) {
  if (next.index === snapshot.index && next.activeTheme === snapshot.activeTheme && Math.abs(next.global - snapshot.global) < 0.002) return;
  snapshot = next;
  listeners.forEach((fn) => fn());
}

let lenis = null;

export const reducedMotion = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function scrollToTarget(target) {
  const el = typeof target === 'string' ? document.querySelector(target) : target;
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6 });
  else el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
}

export function scrollToY(y) {
  if (lenis) lenis.scrollTo(y, { duration: 1.2 });
  else window.scrollTo({ top: y, behavior: reducedMotion ? 'auto' : 'smooth' });
}

export function lockScroll(locked) {
  if (lenis) (locked ? lenis.stop() : lenis.start());
  document.documentElement.classList.toggle('is-locked', locked);
}

export function startEngine({ world, audio }) {
  if (!reducedMotion) {
    lenis = new Lenis({ autoRaf: false, smoothWheel: true, lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.2 });
    window.__lenis = lenis;
    if (document.documentElement.classList.contains('is-locked')) lenis.stop();
  }
  const sections = CHAPTERS.map((c) => document.getElementById(c.id));
  const root = document.documentElement;
  let lastY = window.scrollY;
  let velocity = 0;
  let last = performance.now();
  let raf = 0;
  let running = true;
  const story = { chapters: CHAPTERS, index: 0, progress: 0, global: 0, velocity: 0 };

  function measure() {
    const vh = window.innerHeight;
    const center = vh * 0.5;
    let idx = 0, p = 0;
    for (let i = 0; i < sections.length; i++) {
      const el = sections[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      // per-section entrance progress for headline width morph
      if (r.bottom > -vh && r.top < vh * 2) {
        const enter = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)));
        el.style.setProperty('--enter', enter.toFixed(3));
        el.style.setProperty('--p', Math.min(1, Math.max(0, (center - r.top) / Math.max(1, r.height))).toFixed(4));
      }
      if (r.top <= center) { idx = i; p = Math.min(1, Math.max(0, (center - r.top) / Math.max(1, r.height))); }
    }
    const max = Math.max(1, document.documentElement.scrollHeight - vh);
    story.index = idx;
    story.progress = p;
    story.global = Math.min(1, window.scrollY / max);
    root.style.setProperty('--story', story.global.toFixed(4));
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (lenis) lenis.raf(now);
    const y = window.scrollY;
    const inst = (y - lastY) / Math.max(dt, 0.001);
    lastY = y;
    velocity += (inst - velocity) * Math.min(1, dt * 6);
    story.velocity = velocity;
    measure();
    if (world) world.update(story, dt);
    if (audio) audio.update(story);
    publish({ index: story.index, activeTheme: world ? world.activeTheme : themeFromProgress(story), global: story.global });
  }

  function themeFromProgress(s) {
    if (CHAPTERS[s.index].shot !== 'monoliths') return snapshot.activeTheme;
    return Math.min(5, Math.round(Math.max(0, s.progress * 6 - 0.5)));
  }

  const onVis = () => {
    if (document.hidden && running) { cancelAnimationFrame(raf); running = false; }
    else if (!document.hidden && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  };
  document.addEventListener('visibilitychange', onVis);
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    document.removeEventListener('visibilitychange', onVis);
    lenis && lenis.destroy();
    lenis = null;
  };
}
