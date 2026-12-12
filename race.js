// Drag race physics, shared by the game and the balance tests. No DOM, no three.js.
export const DIST = 1050; // just over a kilometre: 13 gears (12 shifts) and ramps to jump on the way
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
  return {
    hp, tires, gear, nitro, nitroLeft: nitro ? Math.min(3, 1 + Math.floor(nitro / 2)) + (bm === 'twinshot' ? 1 : 0) : 0, nitroT: 0, top, v: 0, x: 0, g: 1, rpm: 1000, // nitrous level 1: 1 shot, 2-3: 2, 4-5: 3
    shifting: 0, boost: 0, launched: false, finished: false, t: 0, react: 0, shifts: [], ai, et: 0, trap: 0, limiter: 0,
    bm, harder: 1, zone: null,
  };
}
export const GEARS = [0.155, 0.225, 0.292, 0.356, 0.42, 0.484, 0.546, 0.612, 0.679, 0.747, 0.814, 0.88, 0.95]; // close-ratio 13-speed: 12 shifts a race
export const GEAR_MULT = [2.107, 1.661, 1.404, 1.236, 1.112, 1.017, 0.94, 0.875, 0.818, 0.77, 0.728, 0.693, 0.66];
export const NG = GEARS.length;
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
export function stepRacer(r, dt) {
  if (!r.launched || r.finished) return;
  r.t += dt;
  const vmax = r.top * GEARS[r.g - 1];
  let a = 0;
  if (r.shifting > 0) { r.shifting -= dt; a = -0.4; }
  else {
    a = 3.8 * Math.pow(r.hp / 150, 0.6) * torque(r.rpm) * GEAR_MULT[r.g - 1];
    const grip = r.tires + (r.bm === 'stickies' ? 2 : 0);
    if (r.t < 1.3) a *= Math.min(1, 0.7 + 0.08 * grip + (r.t / 1.3) * (0.3 - 0.08 * grip));
    if (r.bm === 'ecu' && r.g >= 6) a *= 1.08;
    if (r.boost > 0) { r.boost -= dt; a *= r.boostMul || 1.08; }
    if (r.nitroT > 0) { r.nitroT -= dt; a *= 1.55; }
    if (r.bog > 0) { r.bog -= dt; a *= r.bogMul || 0.5; }
    if (r.evB > 0) { r.evB -= dt; a *= 1.18; }
    if (r.draft) a *= 1.05;
    if (r.rpm >= 6990) { a = Math.min(a, 0); r.limiter += dt; }
  }
  a -= 0.00045 * r.v * r.v;
  r.v = Math.max(0, r.v + a * dt);
  r.v = Math.min(r.v, vmax * 1.0005);
  r.x += r.v * dt;
  if (r.shifting <= 0) r.rpm = clamp(1000 + 6000 * (r.v / vmax), 1000, 7000);
  if (r.x >= DIST && !r.finished) { r.finished = true; r.et = r.t + r.react; r.trap = r.v; }
}
export function gradeOf(z, rpm) { return rpm >= z.elo && rpm <= z.ehi ? 'Elite' : rpm >= z.lo && rpm <= z.hi ? 'Good' : rpm < z.lo ? 'Early' : 'Late'; }
export function doShift(r, rng = Math.random) {
  if (r.g >= NG || r.shifting > 0) return null;
  const z = r.zone || newZone(r, rng);
  const grade = gradeOf(z, r.rpm);
  r.shifts.push(grade);
  let t = SHIFT.shiftTime - r.gear * SHIFT.shiftPerGear - (r.bm === 'ghost' ? 0.03 : 0);
  if (grade === 'Elite') { t -= SHIFT.eliteSave; r.boost = SHIFT.eliteBoost[0]; r.boostMul = SHIFT.eliteBoost[1]; }
  else if (grade === 'Early') { t += SHIFT.earlyPenalty; r.bog = SHIFT.earlyBog[0]; r.bogMul = SHIFT.earlyBog[1]; }
  else if (grade === 'Late') { t += SHIFT.latePenalty; r.v *= SHIFT.lateLoss; }
  r.g++; r.shifting = Math.max(0.05, t);
  const vmax = r.top * GEARS[r.g - 1]; r.rpm = clamp(1000 + 6000 * (r.v / vmax), 1000, 7000);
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
  if (!r.launched || r.finished || r.shifting > 0 || r.g >= NG) return;
  if (r.aiTarget == null) r.aiTarget = Math.max(aiTarget(r, rng), Math.min(6900, r.rpm + 350)); // a fresh roll every gear, never a double shift
  if (r.rpm >= r.aiTarget) { doShift(r, rng); r.aiTarget = null; }
}
// AI nitrous: fire in 4th, again in 8th, and in 12th with a third shot
export function aiNos(r) { if (r.nitroLeft > 0 && r.nitroT <= 0 && r.shifting <= 0 && (r.g === 4 || r.g === 8 || r.g === 12)) { r.nitroLeft--; r.nitroT = 2.2; } }
