// Drag race physics, shared by the game and the balance tests. No DOM, no three.js.
export const DIST = 1050; // just over a kilometre: 12 to 20 gears (one shift about every 1.5 s) and ramps to jump on the way
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b, r = Math.random) => a + r() * (b - a);

// Tuning knobs (from the design doc: Elite band is 10% of green stock, 40% fully upgraded; each Elite saves about 0.05 s)
export const SHIFT = {
  greenBase: 600, greenPerGear: 100, // green zone width in rpm, + per gearbox level
  greenTop: 6950, // green zone ends here; limiter at 7000
  eliteBase: 0.02, elitePerGear: 0.05, // Elite band as a share of the green zone
  shiftTime: 0.28, shiftPerGear: 0.05, // clutch time
  eliteSave: 0.08, eliteBoost: [0.9, 1.32], // Elite: quicker clutch and a big surge
  earlyPenalty: 0.32, latePenalty: 0.22, // a bad shift costs a lot: longer clutch, then the engine bogs (early) or you lose speed (late)
  earlyBog: [1.1, 0.5], lateLoss: 0.9,
};

export function makeRacer(hp, tires, gear, nitro, ai, bm = null) {
  const top = 40 + hp * 0.045; // m/s
  const plan = gearPlan(hp);
  return {
    ng: plan.ng, gv: plan.gv, gm: plan.gm,
    hp, tires, gear, nitro, nitroLeft: nitro ? Math.min(3, 1 + Math.floor(nitro / 2)) + (bm === 'twinshot' ? 1 : 0) : 0, nitroT: 0, top, v: 0, x: 0, g: 1, rpm: 1000, // nitrous level 1: 1 shot, 2-3: 2, 4-5: 3
    shifting: 0, boost: 0, launched: false, finished: false, t: 0, react: 0, shifts: [], ai, et: 0, trap: 0, limiter: 0,
    bm, harder: 1, zone: null,
  };
}
export const GEARS = [0.155, 0.225, 0.292, 0.356, 0.42, 0.484, 0.546, 0.612, 0.679, 0.747, 0.814, 0.88, 0.95]; // close-ratio 13-speed: 12 shifts a race
export const GEAR_MULT = [2.107, 1.661, 1.404, 1.236, 1.112, 1.017, 0.94, 0.875, 0.818, 0.77, 0.728, 0.693, 0.66];
export const NG = GEARS.length; // the old fixed box; races now plan their own (see gearPlan)
// Dec 12: Jordan wants to shift the whole race, climbing slowly to the top gear right at the finish.
// Each racer gets its own gearbox: enough gears for about one shift every 1.5 s, spaced so the ideal shifts are spread
// evenly down the track and the top gear only comes in near the line.
// less air drag and a softer pull than before, so cars keep gaining speed all the way to the line instead of topping out halfway
export const PHYS = { pow: +(globalThis.LL_POW || 2.6), drag: +(globalThis.LL_DRAG || 0.00012) };
export const PLAN = { first: 0.05, topAt: 0.985, secPerShift: 1.5, min: 12, max: 20 };
const gmult = (i, ng) => { const f = (i / Math.max(1, ng - 1)) * (GEAR_MULT.length - 1), k = Math.floor(f), u = f - k; return GEAR_MULT[k] + (GEAR_MULT[Math.min(GEAR_MULT.length - 1, k + 1)] - GEAR_MULT[k]) * u; };
const planCache = new Map();
export function gearPlan(hp) {
  const key = Math.round(hp); if (planCache.has(key)) return planCache.get(key);
  const K = PHYS.pow * Math.pow(hp / 150, 0.6);
  // ride the track with a clean driver who shifts at 94% of each gear's top speed. The gear speeds are spaced evenly
  // (each one the same step up from the last) between the end of first gear and the speed you cross the line at,
  // so the top gear only comes in right before the finish. Refined a few times, since the gearing changes the pull.
  const ride = (ng, gv) => {
    let v = 0, x = 0, t = 0, g = 1, sh = 0, v1 = null; const h = 1 / 120;
    while (x < DIST && t < 120) {
      if (gv && g < ng && sh <= 0 && v >= gv[g - 1] * 0.94) { g++; sh = Math.max(0.05, SHIFT.shiftTime - 0.05); }
      let a;
      if (sh > 0) { sh -= h; a = -0.4; }
      else { const rpm = gv ? clamp(1000 + 6000 * v / gv[g - 1], 1000, 7000) : 5800; a = K * torque(rpm) * (gv ? gmult(g - 1, ng) : gmult(Math.min(ng - 1, Math.floor((x / DIST) * ng)), ng)) * (t < 1.3 ? 0.8 : 1); }
      a -= PHYS.drag * v * v; v = Math.max(0, v + a * h); x += v * h; t += h;
      if (v1 == null && x >= DIST * PLAN.first) v1 = v;
    }
    return { t, v1, vf: v, g };
  };
  const toGv = (p, ng) => { const lo = p.v1 / 0.94, hi = p.vf * PLAN.topAt / 0.94, r = Math.pow(hi / lo, 1 / Math.max(1, ng - 2)); const gv = []; for (let i = 0; i < ng - 1; i++) gv.push(lo * Math.pow(r, i)); gv.push(gv[ng - 2] * r * 1.06); return gv; };
  let p = ride(13, null); const ng = clamp(Math.round(p.t / PLAN.secPerShift) + 1, PLAN.min, PLAN.max);
  let gv = toGv(p, ng);
  for (let k = 0; k < 4; k++) { const q = ride(ng, gv); p = { t: q.t, v1: p.v1, vf: q.vf }; gv = toGv(p, ng); }
  const gm = gv.map((_, i) => gmult(i, ng));
  const out = { ng, gv, gm }; if (planCache.size > 400) planCache.clear(); planCache.set(key, out); return out;
}
export function torque(rpm) { const k = clamp((rpm - 1000) / 5200, 0, 1); return 0.45 + 0.55 * Math.pow(k, 0.8) - (rpm > 6600 ? (rpm - 6600) / 2000 : 0); }

// New green + Elite zone for the current gear. The Elite band lands somewhere new every shift.
export function newZone(r, rng = Math.random) {
  let w = (SHIFT.greenBase + SHIFT.greenPerGear * r.gear + (r.bm === 'shortshift' ? 150 : 0)) * r.harder;
  const hi = SHIFT.greenTop, lo = Math.min(hi - 260, Math.max(hi - w, (r.rpm || 1000) + 320)); w = hi - lo; // close gears: the green always starts a bit above where the needle lands
  let ef = (SHIFT.eliteBase + SHIFT.elitePerGear * r.gear) * (r.bm === 'staticbox' ? 1.5 : 1);
  const ew = Math.max(8, w * Math.min(ef, 0.7));
  const elo = lo + rng() * (w - ew);
  r.zone = { lo, hi, elo, ehi: elo + ew };
  return r.zone;
}
// GUN IT: on the final stretch, tap fast for a small extra push. Each tap adds a bit, it fades back quickly, and it's capped so it stays small.
export const GUN = { from: 0.74, warn: 0.68, perTap: 0.02, cap: 0.14, fade: 1.0 };
export const nearStretch = (r) => r.launched && !r.finished && r.x >= DIST * GUN.warn && r.x < DIST * GUN.from;
export const inStretch = (r) => r.launched && !r.finished && r.x >= DIST * GUN.from;
export function gunTap(r) { if (!inStretch(r)) return false; r.gun = Math.min(GUN.cap, (r.gun || 0) + GUN.perTap); return true; }
// rivals tap too: the better the driver, the harder they gun it (a steady 3 to 7 taps a second)
export function aiGun(r, dt) { if (!inStretch(r)) return; const sk = clamp(((r.ai && r.ai[2]) || 0.5) + ((r.ai && r.ai[3]) || 0.04), 0.3, 1); const want = clamp(0.05 + 0.08 * (sk - 0.4) / 0.5, 0.05, 0.12); r.gun = (r.gun || 0) + (want - (r.gun || 0)) * Math.min(1, dt * 3); }
export function stepRacer(r, dt) {
  if (!r.launched || r.finished) return;
  r.t += dt;
  const vmax = r.gv[r.g - 1];
  let a = 0;
  if (r.shifting > 0) { r.shifting -= dt; a = -0.4; }
  else {
    a = PHYS.pow * Math.pow(r.hp / 150, 0.6) * torque(r.rpm) * r.gm[r.g - 1];
    const grip = r.tires + (r.bm === 'stickies' ? 2 : 0);
    if (r.t < 1.3) a *= Math.min(1, 0.7 + 0.08 * grip + (r.t / 1.3) * (0.3 - 0.08 * grip));
    if (r.bm === 'ecu' && r.g >= 6) a *= 1.08;
    if (r.boost > 0) { r.boost -= dt; a *= r.boostMul || 1.08; }
    if (r.nitroT > 0) { r.nitroT -= dt; a *= 1.55; }
    if (r.bog > 0) { r.bog -= dt; a *= r.bogMul || 0.5; }
    if (r.evB > 0) { r.evB -= dt; a *= 1.18; }
    if (r.draft) a *= 1.05;
    if (r.gun > 0) { a *= 1 + r.gun; r.gun = Math.max(0, r.gun - (r.gun * GUN.fade + 0.01) * dt); }
    if (r.rpm >= 6990) { a = r.gun > 0.01 && r.g >= r.ng ? a * r.gun * 6 : Math.min(a, 0); r.limiter += dt; } // gunning it in top gear pushes past the limiter a little
  }
  a -= PHYS.drag * r.v * r.v;
  r.v = Math.max(0, r.v + a * dt);
  r.v = Math.min(r.v, vmax * (1.0005 + (r.gun || 0) * 0.6));
  r.x += r.v * dt;
  if (r.shifting <= 0) r.rpm = clamp(1000 + 6000 * (r.v / vmax), 1000, 7000);
  if (r.x >= DIST && !r.finished) { r.finished = true; r.et = r.t + r.react; r.trap = r.v; }
}
export function gradeOf(z, rpm) { return rpm >= z.elo && rpm <= z.ehi ? 'Elite' : rpm >= z.lo && rpm <= z.hi ? 'Good' : rpm < z.lo ? 'Early' : 'Late'; }
export function doShift(r, rng = Math.random) {
  if (r.g >= r.ng || r.shifting > 0) return null;
  const z = r.zone || newZone(r, rng);
  const grade = gradeOf(z, r.rpm);
  r.shifts.push(grade);
  let t = SHIFT.shiftTime - r.gear * SHIFT.shiftPerGear - (r.bm === 'ghost' ? 0.03 : 0);
  if (grade === 'Elite') { t -= SHIFT.eliteSave; r.boost = SHIFT.eliteBoost[0]; r.boostMul = SHIFT.eliteBoost[1]; }
  else if (grade === 'Early') { t += SHIFT.earlyPenalty; r.bog = SHIFT.earlyBog[0]; r.bogMul = SHIFT.earlyBog[1]; }
  else if (grade === 'Late') { t += SHIFT.latePenalty; r.v *= SHIFT.lateLoss; }
  r.g++; r.shifting = Math.max(0.05, t);
  const vmax = r.gv[r.g - 1]; r.rpm = clamp(1000 + 6000 * (r.v / vmax), 1000, 7000);
  newZone(r, rng);
  return grade;
}
// AI shift target for this gear. ai = [reactMin, reactMax, pGood, pElite]
export function aiTarget(r, rng = Math.random) {
  const z = r.zone || newZone(r, rng); const p = rng(); const pe = r.ai[3] || 0.04;
  if (p < pe) return (z.elo + z.ehi) / 2;
  if (p < pe + r.ai[2] + (1 - pe - r.ai[2]) * 0.4) return rnd(z.lo + 10, z.hi - 10, rng); // with 8 gears rivals miss a bit less often, so one bad shift isn't a free win
  return rng() < 0.6 ? rnd(z.lo - 900, z.lo - 40, rng) : rnd(z.hi + 10, 6995, rng);
}
export function aiStep(r, rng = Math.random) {
  if (!r.launched || r.finished || r.shifting > 0 || r.g >= r.ng) return;
  if (r.aiTarget == null) r.aiTarget = Math.max(aiTarget(r, rng), Math.min(6900, r.rpm + 350)); // a fresh roll every gear, never a double shift
  if (r.rpm >= r.aiTarget) { doShift(r, rng); r.aiTarget = null; }
}
// AI nitrous: fire in 4th, again in 8th, and in 12th with a third shot
export function aiNos(r) { if (r.nitroLeft > 0 && r.nitroT <= 0 && r.shifting <= 0 && (r.g === Math.round(r.ng * 0.3) || r.g === Math.round(r.ng * 0.6) || r.g === r.ng - 1)) { r.nitroLeft--; r.nitroT = 2.2; } }
