// Cop Chase (Dec 12, Jordan): a cruiser starts right behind you. Clean shifts and timed jumps pull you away;
// reach the hideout to escape. Pure logic here so it can be tested on its own; game.js draws it.
export const CH = { len: 520, startGap: 13, caughtGap: 1.6, gears: 6, win: 10, perfect: 4 };
export const COP_TOP = [45, 47, 49, 51, 53, 55]; // cruiser top speed (m/s) by heat 0..5
export const HEAT_MAX = 5;
export const topOf = (g, pm = 1) => (14 + g * 8) * pm;

// obstacles: ramps from the start, spike strips from heat 2. Placed along the road with gaps.
export function layout(heat, rnd = Math.random) {
  const obs = []; let x = 70;
  while (x < CH.len - 50) {
    const spike = heat >= 2 && rnd() < 0.25 + heat * 0.06;
    obs.push({ x: Math.round(x), kind: spike ? 'spike' : 'ramp', done: 0 });
    x += Math.max(38, 78 - heat * 7) + rnd() * 30;
  }
  return obs;
}

export function makeChase(heat, pm = 1, rnd) {
  return { t: -3, heat, pm, me: { x: 0, v: 0, g: 1, air: 0, lim: 0 }, cop: { x: -CH.startGap, v: 0 }, obs: layout(heat, rnd), msg: null, over: null, shifts: [], jumps: [] };
}

export const rpmOf = (c) => c.me.v / topOf(c.me.g, c.pm);

export function shift(c) {
  const m = c.me; if (c.over || c.t < 0 || m.g >= CH.gears) return null;
  const r = rpmOf(c); let q;
  if (r >= 0.88) { q = 'Elite'; m.v *= 1.04; } else if (r >= 0.74) q = 'Good'; else { q = 'Early'; m.v *= 0.93; }
  m.g++; m.lim = 0; c.shifts.push(q); return q;
}

export function nextObs(c) { return c.obs.find((o) => !o.done && o.x >= c.me.x - 0.5); }

export function jump(c) {
  const m = c.me; if (c.over || c.t < 0 || m.air > 0) return null;
  const o = nextObs(c); if (!o) return null;
  const d = o.x - m.x; if (d > CH.win) return 'Too early';
  o.done = 1; m.air = 0.75;
  const perfect = d <= CH.perfect; m.v *= perfect ? 1.14 : 1.07;
  const q = perfect ? 'Perfect jump' : 'Clean jump'; c.jumps.push(q); return q;
}

export function step(c, dt) {
  if (c.over) return;
  c.t += dt; if (c.t < 0) return;
  const m = c.me, cop = c.cop, top = topOf(m.g, c.pm);
  if (m.air > 0) m.air = Math.max(0, m.air - dt);
  if (m.v < top) { const a = (22 - m.g * 2.4) * c.pm; m.v = Math.min(top, m.v + a * dt); m.lim = 0; }
  else { m.v = Math.max(top, m.v - 6 * dt); m.lim += dt; }
  m.x += m.v * dt;
  // an obstacle you reach without jumping slows you right down
  for (const o of c.obs) if (!o.done && m.x >= o.x) { o.done = 1; if (m.air > 0) continue; m.v *= o.kind === 'spike' ? 0.55 : 0.72; c.jumps.push(o.kind === 'spike' ? 'Spikes' : 'Rough landing'); c.msg = o.kind === 'spike' ? 'FLAT TIRE!' : 'ROUGH LANDING'; }
  // the cruiser: flat out to its top speed, a little faster when you're far ahead so it never gives up
  const gap = m.x - cop.x, want = COP_TOP[Math.min(HEAT_MAX, c.heat)] * (gap > 45 ? 1.08 : 1);
  cop.v = Math.min(want, cop.v + 15 * dt); cop.x += cop.v * dt;
  if (m.x - cop.x <= CH.caughtGap) c.over = 'caught';
  else if (m.x >= CH.len) c.over = 'escaped';
}

export const heatCool = 2 * 3600e3; // one heat level fades every two hours
export function heatNow(h, at, t) { return Math.max(0, Math.min(HEAT_MAX, Math.floor(h || 0) - Math.floor(Math.max(0, t - (at || t)) / heatCool))); }
export const payFor = (heat, lvl) => Math.round((900 + lvl * 120) * (1 + heat * 0.45));
export const fineFor = (coins, lvl) => Math.min(Math.max(0, coins), Math.round(250 + lvl * 40));
