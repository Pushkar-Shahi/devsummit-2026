// Generative soundtrack, synthesized live with the Web Audio API.
// Nothing plays until the visitor opts in. No audio files are loaded.

const KEY = 'devsummit-sound';
// A minor-key drone that resolves to its relative major as the world heals.
const CHAPTER_NOTES = [220, 246.94, 261.63, 293.66, 329.63, 349.23, 392, 440, 493.88, 523.25, 587.33];

export function createAudio() {
  let ctx = null;
  let master, droneFilter, windGain, windFilter, padGain;
  let enabled = false;
  let lastIndex = -1;
  const subs = new Set();

  function build() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(ctx.destination);

    // drone: detuned saws through a low-pass
    droneFilter = ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 320;
    droneFilter.Q.value = 6;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.07;
    droneFilter.connect(droneGain).connect(master);
    [55, 55.35, 82.4].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = i === 2 ? 'triangle' : 'sawtooth';
      o.frequency.value = f;
      o.connect(droneFilter);
      o.start();
    });
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.frequency.value = 27.5;
    subGain.gain.value = 0.12;
    sub.connect(subGain).connect(master);
    sub.start();
    // slow filter breathing
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.07;
    lfoGain.gain.value = 120;
    lfo.connect(lfoGain).connect(droneFilter.frequency);
    lfo.start();

    // shimmering pad
    padGain = ctx.createGain();
    padGain.gain.value = 0.0;
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'bandpass';
    padFilter.frequency.value = 1200;
    padFilter.Q.value = 0.7;
    padGain.connect(padFilter).connect(master);
    [440, 659.25, 880.5].forEach((f) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      o.connect(padGain);
      o.start();
    });

    // wind: filtered noise that rises with scroll speed
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 500;
    windFilter.Q.value = 1.2;
    windGain = ctx.createGain();
    windGain.gain.value = 0;
    noise.connect(windFilter).connect(windGain).connect(master);
    noise.start();
    return true;
  }

  function chime(freq) {
    if (!ctx || !enabled) return;
    const t = ctx.currentTime;
    [1, 1.5, 2].forEach((m, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = freq * m;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.06 / (i + 1), t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + 2.5);
    });
    // whoosh
    const n = ctx.createBufferSource();
    const b = ctx.createBuffer(1, ctx.sampleRate * 0.8, ctx.sampleRate);
    const c = b.getChannelData(0);
    for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (1 - i / c.length);
    n.buffer = b;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 2;
    f.frequency.setValueAtTime(300, t);
    f.frequency.exponentialRampToValueAtTime(3000, t + 0.7);
    const g = ctx.createGain();
    g.gain.value = 0.05;
    n.connect(f).connect(g).connect(master);
    n.start(t);
  }

  function notify() { subs.forEach((fn) => fn(enabled)); }

  return {
    get enabled() { return enabled; },
    get preferred() { try { return localStorage.getItem(KEY) === 'on'; } catch { return false; } },
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    async enable() {
      if (!ctx && !build()) return;
      await ctx.resume();
      enabled = true;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.8);
      try { localStorage.setItem(KEY, 'on'); } catch { /* storage unavailable */ }
      notify();
    },
    disable() {
      enabled = false;
      if (ctx) master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
      try { localStorage.setItem(KEY, 'off'); } catch { /* storage unavailable */ }
      notify();
    },
    toggle() { return enabled ? this.disable() : this.enable(); },
    blip(high = false) {
      if (!ctx || !enabled) return;
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'square';
      o.frequency.setValueAtTime(high ? 1760 : 1320, t);
      o.frequency.exponentialRampToValueAtTime(high ? 2640 : 880, t + 0.05);
      g.gain.setValueAtTime(0.025, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + 0.1);
    },
    update(story) {
      if (!ctx || !enabled) { lastIndex = story.index; return; }
      const t = ctx.currentTime;
      const speed = Math.min(Math.abs(story.velocity), 3000) / 3000;
      windGain.gain.setTargetAtTime(0.015 + speed * 0.14, t, 0.15);
      windFilter.frequency.setTargetAtTime(400 + speed * 2200, t, 0.2);
      droneFilter.frequency.setTargetAtTime(260 + story.global * 900 + speed * 400, t, 0.4);
      padGain.gain.setTargetAtTime(0.004 + story.global * 0.02, t, 1.2);
      if (story.index !== lastIndex) {
        if (lastIndex !== -1) chime(CHAPTER_NOTES[story.index % CHAPTER_NOTES.length]);
        lastIndex = story.index;
      }
    },
  };
}
