// Camera shots, one per chapter. Each takes the chapter's local scroll
// progress p (0 → 1) and writes a camera position and look-at target.
// World layout (units): planet at origin, data city from z -20 to -240,
// monolith ring at z -80, light tunnel z -125 → -230, prize core z -255,
// dawn horizon beyond z -400.
import { MONOLITH_CENTER, MONOLITH_RADIUS, CORE_POS } from './layout.js';

const ease = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

export const SHOTS = {
  // Hero: the doomed planet hangs in space, slow drift.
  orbit(p, pos, look) {
    pos.set(-6.5 + p * 2.5, 0.8 + p * 1.5, 19 - p * 4);
    look.set(-5.5 + p * 4, 0.2, 0);
  },
  // Dive toward the glowing limb of the planet.
  descent(p, pos, look) {
    const t = ease(p);
    pos.set(lerp(-3, 3.5, t), lerp(2.5, 7.2, t), lerp(14, 6, t));
    look.set(lerp(0, 0, t), lerp(0, 2, t), lerp(-1, -8, t));
  },
  // Skim over the north pole; the city and SENTINEL rise on the horizon.
  pole(p, pos, look) {
    const t = ease(p);
    pos.set(lerp(2, 0, t), lerp(8.6, 6, t), lerp(0, -22, t));
    look.set(0, lerp(4, 8, t), lerp(-40, -70, t));
  },
  // Stand inside the monolith ring and turn to face each theme in turn.
  monoliths(p, pos, look, out) {
    const f = Math.min(p * 6, 5.999);
    const i = Math.floor(f);
    const turn = Math.min(5, i + ease(Math.min(1, Math.max(0, (f - i - 0.45) / 0.55))));
    const a = (turn * Math.PI) / 3;
    out.activeTheme = Math.round(turn);
    const dx = Math.sin(a);
    const dz = -Math.cos(a);
    pos.set(MONOLITH_CENTER.x - dx * 3.5, 1.2, MONOLITH_CENTER.z - dz * 3.5);
    look.set(MONOLITH_CENTER.x + dx * MONOLITH_RADIUS, 3.6, MONOLITH_CENTER.z + dz * MONOLITH_RADIUS);
  },
  // Rise above the rooftops.
  skyline(p, pos, look) {
    const t = ease(p);
    pos.set(lerp(-14, -8, t), lerp(7, 10, t), lerp(-92, -108, t));
    look.set(lerp(2, 0, t), 1, lerp(-112, -126, t));
  },
  // Fly through the light tunnel — one ring per scheduled hour.
  tunnel(p, pos, look) {
    const z = lerp(-116, -224, p);
    pos.set(Math.sin(p * 9) * 0.5, 2 + Math.cos(p * 7) * 0.3, z);
    look.set(0, 2, z - 14);
  },
  // Exit the tunnel and approach the prize core.
  core(p, pos, look) {
    const t = ease(p);
    pos.set(0, lerp(2, 3, t), lerp(-228, -239, t));
    look.set(CORE_POS.x, CORE_POS.y, CORE_POS.z);
  },
  // Orbit the core.
  coreOrbit(p, pos, look) {
    const a = ease(p) * Math.PI * 0.55;
    const r = lerp(16, 14, p);
    pos.set(Math.sin(a) * r, 3 + p * 3, CORE_POS.z + Math.cos(a) * r);
    look.set(CORE_POS.x, CORE_POS.y + p, CORE_POS.z);
  },
  // Lift into the constellation of the people who run the summit.
  constellation(p, pos, look) {
    const t = ease(p);
    pos.set(lerp(12, -4, t), lerp(9, 18, t), lerp(-262, -286, t));
    look.set(lerp(0, 0, t), lerp(14, 19, t), lerp(-290, -318, t));
  },
  // Toward the dark horizon.
  horizon(p, pos, look) {
    const t = ease(p);
    pos.set(0, lerp(10, 5, t), lerp(-300, -330, t));
    look.set(0, lerp(10, 4, t), -460);
  },
  // Dawn: the new sun rises over the rebooted world.
  dawn(p, pos, look) {
    const t = ease(p);
    pos.set(0, lerp(4.5, 3, t), lerp(-332, -350, t));
    look.set(0, lerp(4, 9, t), -460);
  },
};
