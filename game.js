import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import {
  JOBS, CARS, CUSTOMER_MODELS, PAINTS, GLOWS, RIDES, RIMS, COSMETIC_COST, UPGRADES, DECOR, BAY_PRICES, DECOR_SLOTS,
  CREW, PERK_TXT, TRIPS, TTYPES, WSZ_FX, TINTS, TRIMS, HEADLIGHTS, TAILS, CAMBERS, ROOF_TONES, SHOP_TREE, RARITY, FINISHES, BARN, PARTS, PART_COLORS, SMOKES, RACE_TIERS, RIVALS, MAX_LEVEL, xpNeed, VET_FROM, isMilestone, CLASSES, RACE_TYPES, FIT, fitFor, CONVOYS, STAFF_TYPES, STAT_NAMES, GRADES, JOB_SKILL, FIRST_NAMES, LAST_NAMES, NICKS, FACTS, LEGEND_FACTS,
  BL_NAME, BL_TALK, RL_GLOWS, PAINT_NAMES, BL_TIER1, BL_TIER2, BL_TIER3, BL_TIER4, BL_TIER5, BL_UNLOCK, BL_UNLOCK2, BL_UNLOCK3, BL_UNLOCK4, BL_UNLOCK5, BLACK_MARKET, CARD_RULES, TIERS, SHOPS, PERKS, ORDERS, OLD_DECOR_PRICE, WHEEL_SIZES, BUILD, WRARITY, STAT_HELP, CAR_CAT, BINDER_CATS, BINDER_PAY, BINDER_SECTION,
} from './data.js?v=20261218k';
import * as RP from './race.js?v=20261218k';

/* ------------------------------------------------------------------ utils */
const $ = (s) => document.querySelector(s);
let TW = 0; // a time offset only the test bots use (always 0 in play)
const now = () => Date.now() + TW;
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const PSTEPS = [0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5, 7, 10, 12];
const lerp = (a, b, t) => a + (b - a) * t;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => Math.round(n).toLocaleString('en-US');
function fmtT(sec) {
  sec = Math.max(0, Math.ceil(sec));
  if (sec < 60) return sec + 's';
  if (sec < 3600) { const m = Math.floor(sec / 60), s = sec % 60; return s ? `${m}m ${String(s).padStart(2, '0')}s` : `${m}m`; }
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
  return m ? `${h}h ${String(m).padStart(2, '0')}m` : `${h}h`;
}
const buzz = (ms) => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* */ } };
const jobById = (id) => JOBS.find((j) => j.id === id);
// holiday race, Dec 1 to Jan 6 only
if (winterSeason() && !RACE_TIERS.some((t) => t.id === 'frost')) RACE_TIERS.splice(RACE_TIERS.findIndex((t) => t.l > 2), 0, { id: 'frost', type: 'street', name: 'Frosty Night Run', l: 2, pi: [150, 420], purse: 350, xp: 30, fee: 0, gems: 0, ai: [0.2, 0.42, 0.42], season: true });
const carDef = (id) => CARS.find((c) => c.id === id);
const crewDef = (id) => { if (S && S.staff && S.staff[id]) return S.staff[id]; const c = CREW.find((x) => x.id === id); if (c && S && S.staff && S.crew && S.crew.includes(id)) { S.staff[id] = legacyStaff(c); return S.staff[id]; } return c; };
const decorDef = (id) => DECOR.find((d) => d.id === id);
const tripDef = (id) => TRIPS.find((t) => t.id === id);
const ICON = {
  coin: '<svg viewBox="0 0 24 24"><rect x="2.5" y="7.5" width="19" height="11" rx="1.6" fill="#2f9e57" stroke="#1d5e35" stroke-width="1.6" transform="rotate(-8 12 13)"/><rect x="2.5" y="5.5" width="19" height="11" rx="1.6" fill="#4cc276" stroke="#1d5e35" stroke-width="1.6"/><circle cx="12" cy="11" r="3.2" fill="#a8e6bd" stroke="#1d5e35" stroke-width="1.2"/><path d="M12 9.2v3.6" stroke="#1d5e35" stroke-width="1.3" stroke-linecap="round"/></svg>',
  wrench: '<svg viewBox="0 0 24 24"><path d="M14.7 3.3a5 5 0 0 0-5.9 6.6L3 15.7 5.3 18l5.8-5.8a5 5 0 0 0 6.6-5.9l-3 3-2.3-.7-.7-2.3z" fill="#1f2633"/></svg>',
  car: '<svg viewBox="0 0 24 24"><path d="M3 15l2-5c.4-1 1.2-2 2.6-2h8.8c1.4 0 2.2 1 2.6 2l2 5v4h-3v-2H6v2H3z" fill="#1f2633"/><circle cx="7.5" cy="14.5" r="1.4" fill="#fff"/><circle cx="16.5" cy="14.5" r="1.4" fill="#fff"/></svg>',
  flag: '<svg viewBox="0 0 24 24"><path d="M5 21V4h14l-3 4 3 4H5" fill="#1f2633"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 22s7-6.3 7-12a7 7 0 1 0-14 0c0 5.7 7 12 7 12z" fill="#1f2633"/><circle cx="12" cy="10" r="2.6" fill="#fff"/></svg>',
  person: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" fill="#1f2633"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" fill="#1f2633"/></svg>',
  bay: '<svg viewBox="0 0 24 24"><path d="M3 10l9-6 9 6v10H3z" fill="#1f2633"/><path d="M7 20v-6h10v6" fill="#fff"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z" fill="#1f2633"/></svg>',
  bolt: '<svg viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="#1f2633"/></svg>',
};

/* ------------------------------------------------------------------ save */
// SAVE RULES (keep these so updates never wipe progress):
// 1. Never rename SAVE_KEY. Every build reads and writes this same slot.
// 2. When the save's shape changes, bump SAVE_VER and add a MIGRATE step for the old number.
// 3. New fields need no migration: freshState() fills them in, and sanitize() repairs the rest.
// 4. Never delete or rename a car, part, job or crew id that a save might hold; add new ids instead.
const SAVE_KEY = 'lugnut-lane-v2';
const SAVE_VER = 2;
// Jordan's full reset for everyone (Dec 11 2026): saves, cloud copies, friend cards, gifts and chat from before this
// moment are set aside, so every player starts fresh on their next load. The old save is kept in RESET_OLD_KEY.
const RESET_EPOCH = 1796988143996; // 2026-12-11T11:22Z
const RESET_OLD_KEY = 'lugnut-lane-before-reset';
const MIGRATE = {
  // v1 -> v2: same shape; v2 adds the format rules above and the cloud copy
  1: (d) => d,
};
// turns any older (or newer) save into one this build can run, or null if it isn't a save at all
function upgradeSave(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.cars)) return null;
  let v = Number.isFinite(d.v) ? Math.floor(d.v) : 1;
  while (v < SAVE_VER) { if (MIGRATE[v]) d = MIGRATE[v](d) || d; v++; }
  const out = sanitize(Object.assign(freshState(), d));
  out.v = Math.max(SAVE_VER, Number.isFinite(d.v) ? d.v : 0);
  return out;
}
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
let bootFresh = false;
/* ---- workers: every crew member has a type, stats and a daily wage */
const STAT_KEYS = ['wrench', 'style', 'drive', 'speed', 'scout'];
const CREW_COLORS = ['#ff5a36', '#2d6cdf', '#22b89a', '#e0a400', '#ff5fa2', '#7a4b2a', '#8b5cf6', '#1fa3d1', '#d8312a', '#4f8f3a', '#ff8a2b', '#3fae49'];
// a worker's tier comes from their main skill (and the legendary flag), so old saves get a fair tier too
function wTier(w) { if (!w || !w.st) return WRARITY[0]; if (w.leg) return WRARITY[4]; const v = w.st[(STAFF_TYPES[w.type] || STAFF_TYPES.mech).stat] || 0; return v >= 65 ? WRARITY[3] : v >= 50 ? WRARITY[2] : v >= 35 ? WRARITY[1] : WRARITY[0]; }
const tierTag = (w) => { const t = wTier(w); return `<span class="rar" style="--rc:${t.col}">${t.name}</span>`; };
function gradeIdx(v) { let k = 0; GRADES.forEach(([, min], i) => { if (v >= min) k = i; }); return k; }
const gradeOf = (v) => GRADES[gradeIdx(v)][0];
function wageFor(w) {
  const spec = w.st[STAFF_TYPES[w.type].stat] || 0, rest = (STAT_KEYS.reduce((a, k) => a + (w.st[k] || 0), 0) - spec) / 4;
  if (w.free) return 0; // Dex started the shop with you and works for a share
  const shopPay = (SHOPS[(S && S.shop) || 0] || SHOPS[0]).pay;
  return Math.round(((12 + spec * 0.6 + rest * 0.15) * (w.leg ? 1.6 : 1) * (w.wageK || shopPay)) / 5) * 5;
}
function perkFor(w) { // a small bonus that matches the worker's type
  if (w.type === 'custom') return ['coin', Math.round(w.st.style * 0.0015 * 100) / 100];
  if (w.type === 'racer') return ['trip', Math.round(w.st.drive * 0.003 * 100) / 100];
  if (w.type === 'mech') return ['xp', Math.round(w.st.wrench * 0.001 * 100) / 100];
  return ['none', 0];
}
function finishStaff(w) { const [pk, v] = w.loaf ? ['none', 0] : perkFor(w); w.perk = pk; w.v = v; if (!w.wageK) w.wageK = (SHOPS[(S && S.shop) || 0] || SHOPS[0]).pay; w.wage = w.loaf || w.buffed ? 3 : wageFor(w); w.bio = w.fact; w.model = w.model || 'character-male-a'; if (!w.since) w.since = now(); if (!Number.isFinite(w.ht) || !Number.isFinite(w.wt)) Object.assign(w, rollBody(w.id)); return w; }
function cleanStaff(x) {
  if (!x || typeof x !== 'object' || typeof x.id !== 'string' || !STAFF_TYPES[x.type]) return null;
  const st = {}; for (const k of STAT_KEYS) st[k] = clamp(Math.round(Number(x.st && x.st[k]) || 0), 0, 100);
  const w = { id: x.id.slice(0, 24), name: String(x.name || 'Worker').slice(0, 40), type: x.type, st, fact: String(x.fact || '').slice(0, 140), leg: !!x.leg, free: !!x.free, wageK: clamp(Number(x.wageK) || 1, 1, 3), color: /^#[0-9a-f]{6}$/i.test(x.color) ? x.color : '#2d6cdf', model: x.model, hatC: /^#[0-9a-f]{6}$/i.test(x.hatC) ? x.hatC : undefined, raceCd: Number(x.raceCd) || 0, loaf: !!x.loaf, hersho: !!(x.hersho || x.loaf), buffed: !!x.buffed, r: Number.isFinite(x.r) ? x.r : 0.5, since: Number(x.since) || 0, car: cleanCareer(x.car) };
  if (Number.isFinite(x.ht) && Number.isFinite(x.wt)) { w.ht = clamp(Math.round(x.ht), BODY_H[0], BODY_H[1]); w.wt = clamp(Math.round(x.wt), BODY_W[0], BODY_W[1]); }
  if (Number.isFinite(x.leaves)) { w.leaves = x.leaves; w.arrived = Number(x.arrived) || 0; }
  return finishStaff(w);
}
// crew from older saves keep their names and get stats that match their old perk
function legacyStaff(c) {
  let h = 0; for (const ch of c.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const r = (n) => { h = (h * 1103515245 + 12345) >>> 0; return (h >>> 8) % n; };
  const type = c.perk === 'coin' ? 'custom' : c.perk === 'trip' ? 'racer' : 'mech';
  const st = { wrench: 15 + r(25), style: 15 + r(25), drive: 15 + r(25), speed: clamp(42 + c.l * 3, 40, 85), scout: r(25) };
  st[STAFF_TYPES[type].stat] = clamp(Math.round(48 + c.l * 2.6), 48, 84);
  return finishStaff({ id: c.id, name: c.name, type, st, fact: c.bio, leg: false, free: c.cost === 0, wageK: 1, color: c.color, model: c.model, raceCd: 0, r: 0.5 });
}
function freshState() {
  return {
    v: SAVE_VER, ep: RESET_EPOCH, created: now(), coins: 300, gems: 5, xp: 0, level: 1,
    bays: [{ job: null }],
    crew: ['dex'], staff: {}, apps: [], appNext: now() + 90000, pay: { last: now() }, driver: 'you',
    cv: { list: [], done: [], seen: '' }, bl: { beaten: {}, wins: {}, slip: {} }, bm: { owned: [], fit: {} }, shop: 0, perks: [], order: null, orderNext: now() + 45000, cs: { crew: null, job: null }, moves: 0,
    cars: [{ uid: 1, id: 'plodder', paint: '#5b8def', glow: null, ride: 'stock', rims: 'stock', eng: 0, tires: 0, gear: 0, nitro: 0 }], build: { unl: { ...BUILD.start }, n: 0, job: null },
    nextUid: 2, activeCar: 1,
    decor: [], decorV: 2, trips: [], curb: [], nextCurb: now() + 25000,
    stats: { races: 0, wins: 0, jobs: 0, earned: 0, trips: 0, best: null, half: null, long: null },
    daily: { last: todayStr(), streak: 1 },
    muted: false, tut: 0, lastSeen: now(), fuel: { n: 5, last: now() }, mg: {}, upg: {},
  };
}
let S;
const ACTS_LATE = []; // action handlers defined above the ACTS table, attached once it exists
function load() {
  // try the main slot, then the rolling backup; a save that can't be read is kept aside, never thrown away
  // 'lugnut-lane-v1' is the slot the first Lugnut Lane build used: read it (never write it) so that save carries over too
  for (const key of [SAVE_KEY, SAVE_KEY + '-backup', 'lugnut-lane-v1']) {
    const raw = lsGet(key);
    if (!raw) continue;
    try {
      const d = JSON.parse(raw);
      // from before the full reset: keep one copy aside, then start fresh
      if (d && typeof d === 'object' && d.ep !== RESET_EPOCH) { if (!lsGet(RESET_OLD_KEY)) lsSet(RESET_OLD_KEY, raw); continue; }
      const oldV = d && Number.isFinite(d.v) ? d.v : 1;
      const up = upgradeSave(d);
      if (up) {
        if (oldV < SAVE_VER) lsSet(SAVE_KEY + '-before-v' + SAVE_VER, raw); // copy from before the upgrade, just in case
        S = up; return;
      }
    } catch (e) { /* fall through */ }
    if (key !== 'lugnut-lane-v1') lsSet(key + '-bad', raw);
  }
  S = sanitize(freshState()); bootFresh = true;
}
// repair saves from older versions or hand edits so nothing downstream can crash
// the shop's own name and two sign colors (shown on the sign and to friends)
const BRAND_COLS = ['#ff5a36', '#ffc533', '#22b89a', '#2d6cdf', '#7c3aed', '#e84a8a', '#1f2633', '#ffffff', '#3f8a55', '#c0392b'];
function cleanBrand(b) {
  b = b && typeof b === 'object' ? b : {};
  const name = String(b.name || 'LUGNUT LANE').toUpperCase().replace(/[^A-Z0-9 &'!.-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16) || 'LUGNUT LANE';
  const col = (v, d) => (BRAND_COLS.includes(v) ? v : d);
  let c1 = col(b.c1, '#ff5a36'), c2 = col(b.c2, '#ffffff'); if (c1 === c2) c2 = c1 === '#ffffff' ? '#1f2633' : '#ffffff';
  return { name, c1, c2 };
}
/* A phone whose clock was ahead when the game saved leaves every timer stuck in the future once the clock is set right
   (Dec 12: an Android player saw "the next customer pulls up in about 186h 26m"). When the save says it was last played
   in the future, every timer made on that clock moves back by the same amount; the shop's own schedules are capped too. */
function fixClock(s) {
  const t = now(), ahead = (Number(s.lastSeen) || 0) - t;
  if (ahead > 120e3 && ahead < 3e11) {
    const walk = (o, d) => { if (!o || typeof o !== 'object' || d > 6) return;
      for (const k of Object.keys(o)) { const v = o[k];
        if (typeof v === 'number' && v > t && v < 4e12 && v > 1.5e12) o[k] = v - ahead; else if (v && typeof v === 'object') walk(v, d + 1); } };
    walk(s, 0); s.lastSeen = t;
  }
  capTimers(s);
}
function capTimers(s) {
  const t = now(), cap = (v, max, fb) => (Number.isFinite(v) && v <= t + max ? v : t + fb);
  s.nextCurb = cap(s.nextCurb, 6 * 60e3, 20e3);
  s.orderNext = cap(s.orderNext, 10 * 60e3, 60e3);
  s.appNext = cap(s.appNext, 3 * 3600e3, 30 * 60e3);
  if (s.vipNext) s.vipNext = cap(s.vipNext, 30 * 60e3, 10 * 60e3);
}
function sanitize(s) {
  const f = freshState(), num = (v, d) => (Number.isFinite(v) ? v : d);
  s.brand = cleanBrand(s.brand);
  s.cm = (Array.isArray(s.cm) ? s.cm : []).filter((m) => m && typeof m.id === 'string' && typeof m.to === 'string' && typeof m.text === 'string' && Number(m.t) >= RESET_EPOCH).slice(-30).map((m) => ({ id: m.id.slice(0, 16), to: m.to.slice(0, 80), text: m.text.slice(0, 200), t: Number(m.t) }));
  s.chatNew = s.chatNew && typeof s.chatNew === 'object' && !Array.isArray(s.chatNew) ? Object.fromEntries(Object.entries(s.chatNew).filter(([k, v]) => typeof k === 'string' && v === 1).slice(-20)) : {};
  s.wz = clamp(Math.floor(Number(s.wz) || 0), 0, 3);
  s.minis = Math.max(0, Math.floor(Number(s.minis) || 0));
  s.showBlk = Number.isFinite(s.showBlk) ? s.showBlk : 0;
  { const pr = {}; if (s.prices && typeof s.prices === 'object') for (const j of JOBS) { const v = Number(s.prices[j.id]); if (PSTEPS.includes(v) && v !== 1) pr[j.id] = v; } s.prices = pr; }
  { const fb = {}; if (s.pfb && typeof s.pfb === 'object') for (const j of JOBS) { const f = s.pfb[j.id]; if (f && PSTEPS.includes(Number(f.m))) fb[j.id] = { m: Number(f.m), n: Math.max(0, Math.floor(Number(f.n) || 0)), c: Math.max(0, Math.floor(Number(f.c) || 0)) }; } s.pfb = fb; }
  s.reviews = Array.isArray(s.reviews) ? s.reviews.filter((r) => r && typeof r.x === 'string').slice(-30).map((r) => ({ t: Number(r.t) || 0, s: clamp(Math.round(Number(r.s) || 3), 1, 5), n: String(r.n || 'A customer').slice(0, 40), x: r.x.slice(0, 220), j: String(r.j || '').slice(0, 20) })) : [];
  s.revN = Math.max(0, Math.floor(Number(s.revN) || 0));
  s.ads = s.ads && typeof s.ads === 'object' && !Array.isArray(s.ads) ? Object.fromEntries(['flyers', 'radio', 'billboard'].filter((k) => Number.isFinite(s.ads[k])).map((k) => [k, s.ads[k]])) : {};
  s.twirl = typeof s.twirl === 'string' && (s.crew || []).includes(s.twirl) ? s.twirl : null;
  { const c = s.cs && typeof s.cs === 'object' ? s.cs : {}, j = c.job;
    const okJob = j && typeof j === 'object' && Number.isInteger(j.k) && j.k >= 0 && j.k < ORDERS.length && Number.isFinite(j.end) && j.d && typeof j.d === 'object';
    s.cs = { crew: typeof c.crew === 'string' && (s.crew || []).includes(c.crew) && c.crew !== s.twirl ? c.crew : null,
      job: okJob ? { k: j.k, who: String(j.who || ORDERS[j.k].who).slice(0, 30), model: ORDERS[j.k].model, cv: typeof j.cv === 'string' ? j.cv.slice(0, 20) : '', d: { paint: String(j.d.paint || '#9aa3ad').slice(0, 9), finish: String(j.d.finish || 'gloss').slice(0, 12), rims: String(j.d.rims || 'stock').slice(0, 12), spoiler: String(j.d.spoiler || 'none').slice(0, 12), ride: String(j.d.ride || 'stock').slice(0, 12) }, sc: clamp(Math.round(Number(j.sc) || 0), 0, 100), by: typeof j.by === 'string' ? j.by.slice(0, 30) : 'you', st: Number(j.st) || 0, end: j.end, told: !!j.told, h: !!j.h } : null };
    // paint booths (Dec 12): up to PB_MAX more spots in the custom shop, each with its own worker, doing Paint Touch-up jobs
    const pbIn = Array.isArray(c.pb) ? c.pb.slice(0, 2) : [], usedPb = new Set([s.cs.crew]);
    s.cs.pb = pbIn.map((b) => { b = b && typeof b === 'object' ? b : {}; const cr = typeof b.crew === 'string' && (s.crew || []).includes(b.crew) && b.crew !== s.twirl && !usedPb.has(b.crew) ? b.crew : null; if (cr) usedPb.add(cr);
      const q = b.job, ok = q && typeof q === 'object' && typeof q.model === 'string' && CUSTOMER_MODELS.includes(q.model) && Number.isFinite(q.end) && Number.isFinite(q.st);
      return { crew: cr, next: Number.isFinite(b.next) ? b.next : 0, job: ok ? { model: q.model, from: String(q.from || '#9aa3ad').slice(0, 9), to: String(q.to || '#e84a3c').slice(0, 9), st: q.st, end: q.end, pay: clamp(Math.round(Number(q.pay) || 0), 0, 1e7), xp: clamp(Math.round(Number(q.xp) || 0), 0, 1e5), by: typeof q.by === 'string' ? q.by.slice(0, 30) : 'you', told: !!q.told } : null };
    }); }
  s.dms = (Array.isArray(s.dms) ? s.dms : []).filter((x) => typeof x === 'string' && x.length < 80).slice(-20);
  s.cvInv = (Array.isArray(s.cvInv) ? s.cvInv : []).filter((x) => x && /^[A-Z0-9]{6}$/.test(x.code) && typeof x.from === 'string' && now() - (x.t || 0) < 3 * 864e5).slice(-6);
  s.pokes = (Array.isArray(s.pokes) ? s.pokes : []).filter((x) => x && typeof x.to === 'string' && typeof x.id === 'string' && now() - (x.t || 0) < 864e5).slice(-10);
  s.pokeSeen = (Array.isArray(s.pokeSeen) ? s.pokeSeen : []).filter((x) => typeof x === 'string').slice(-150);
  s.helped = s.helped && typeof s.helped === 'object' ? s.helped : {};
  s.pranks = (Array.isArray(s.pranks) ? s.pranks : []).filter((x) => x && PRANKS[x.k] && x.until > now()).slice(-6);
  s.coins = Math.max(-1e9, num(s.coins, f.coins)); s.gems = Math.max(0, num(s.gems, f.gems));
  s.xp = Math.max(0, num(s.xp, 0)); s.level = clamp(Math.floor(num(s.level, 1)), 1, MAX_LEVEL);
  s.lounge = s.lounge && typeof s.lounge === 'object' ? { seat: clamp(Math.floor(num(s.lounge.seat, 0)), 0, 3), add: Object.assign({}, s.lounge.add || {}) } : { seat: 0, add: {} };
  s.stats = Object.assign(f.stats, s.stats || {}); s.fuel = Object.assign(f.fuel, s.fuel || {}); s.daily = Object.assign(f.daily, s.daily || {});
  s.stats.half = Number(s.stats.half) > 5 && Number(s.stats.half) < 90 ? Number(s.stats.half) : null;
  s.stats.long = Number(s.stats.long) > 5 && Number(s.stats.long) < 90 ? Number(s.stats.long) : null; // best time on the 1 km, 13-gear track
  if (typeof s.vipNext !== 'number' || !isFinite(s.vipNext)) s.vipNext = 0;
  const OLDCAS = s.casino && typeof s.casino === 'object' ? s.casino : null; s.casino = { day: s.casino && typeof s.casino.day === 'string' ? s.casino.day.slice(0, 12) : '', plays: Math.max(0, Math.floor(num(s.casino && s.casino.plays, 0))), net: num(s.casino && s.casino.net, 0), best: Math.max(0, num(s.casino && s.casino.best, 0)), games: {} };
  { const og = (OLDCAS && OLDCAS.games) || {}; for (const k of ['slots', 'bj']) { const g = og[k] || {}; s.casino.games[k] = { w: Math.max(0, Math.floor(num(g.w, 0))), l: Math.max(0, Math.floor(num(g.l, 0))), p: Math.max(0, Math.floor(num(g.p, 0))), net: num(g.net, 0) }; } }
  if (!Array.isArray(s.bays) || !s.bays.length) s.bays = f.bays;
  s.bays = s.bays.slice(0, shopBays(s.shop)).map((b) => {
    const o = { job: b && b.job && jobById(b.job.id) && Number.isFinite(b.job.end) ? b.job : null, crew: b && typeof b.crew === 'string' ? b.crew : null, repeat: b && typeof b.repeat === 'string' && jobById(b.repeat) ? b.repeat : null, cash: null };
    if (b && b.cash && Number.isFinite(b.cash.c) && b.cash.c > 0) o.cash = { c: Math.round(b.cash.c), x: Math.max(0, Math.round(num(b.cash.x, 0))), n: Math.max(1, Math.round(num(b.cash.n, 1))) };
    return o;
  });
  s.staff = s.staff && typeof s.staff === 'object' ? s.staff : {};
  for (const k of Object.keys(s.staff)) { const w = cleanStaff(s.staff[k]); if (w && w.id === k) s.staff[k] = w; else delete s.staff[k]; }
  s.crew = Array.isArray(s.crew) ? [...new Set(s.crew.filter((id) => s.staff[id] || CREW.some((c) => c.id === id)))] : f.crew;
  if (!s.crew.length) s.crew = ['dex'];
  // two workers sharing one character model look like the same person: give the later one a model nobody uses (Dex keeps his)
  { const used = new Set(); const hash = (t) => { let h = 7; for (const ch of t) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
    const order = [...s.crew].sort((a, b) => (a === 'dex' ? -1 : b === 'dex' ? 1 : 0));
    order.forEach((id) => { const w = s.staff[id]; if (!w) { const c = CREW.find((x) => x.id === id); if (c) used.add(c.model || 'character-male-a'); return; }
      if (!CHAR_MODELS.includes(w.model)) w.model = 'character-male-a';
      if (used.has(w.model) && id !== 'dex') { const free = CHAR_MODELS.filter((m) => !used.has(m)); if (free.length) w.model = free[hash(id) % free.length]; }
      if (!w.hatC && id !== 'dex') w.hatC = ['#e84a3c', '#2d6cdf', '#3fae49', '#ffc21a', '#8b5cf6', '#ff5fa2', '#1fd1b2', '#ff8a2b'][hash(id) % 8];
      used.add(w.model); }); }
  { const used = new Set(); s.bays.forEach((b) => { if (b.crew && (!s.crew.includes(b.crew) || used.has(b.crew))) b.crew = null; if (b.crew) used.add(b.crew); }); }
  s.autoSort = s.autoSort !== false;
  s.driveThru = s.driveThru !== false;
  s.garage = clamp(Math.floor(num(s.garage, 0)), 0, 2); s.fav = Number.isFinite(s.fav) ? s.fav : null;
  s.recep = { model: s.recep && CHAR_MODELS.includes(s.recep.model) ? s.recep.model : undefined, lv: clamp(Math.floor(num(s.recep && s.recep.lv, 0)), 0, 3) };
  // there's no front desk any more: what the receptionist cost comes back as cash, and hiring specialists leave with their hiring fee back
  if (s.recep.lv > 0) { s.coins = num(s.coins, 0) + [0, 1200, 5200, 17200][s.recep.lv]; s.recep.lv = 0; }
  for (const id of [...s.crew]) { const w = s.staff[id]; if (!w || w.type !== 'desk') continue;
    s.coins = num(s.coins, 0) + (w.wage || 0) * 6; s.crew = s.crew.filter((x) => x !== id); delete s.staff[id];
    if (s.twirl === id) s.twirl = null; if (s.driver === id) s.driver = 'you'; if (s.cs && s.cs.crew === id) s.cs.crew = null; }
  for (const id of s.crew) if (!s.staff[id]) s.staff[id] = legacyStaff(CREW.find((c) => c.id === id));
  for (const k of Object.keys(s.staff)) if (!s.crew.includes(k)) delete s.staff[k];
  s.apps = Array.isArray(s.apps) ? s.apps.map(cleanStaff).filter((a) => a && Number.isFinite(a.leaves)).slice(0, 6) : [];
  s.appNext = num(s.appNext, now() + 90000); if (!s.appSlow) { s.appSlow = 1; s.appNext = Math.max(s.appNext, now() + 30 * 60e3); } s.pay = { last: num(s.pay && s.pay.last, now()) };
  if (s.driver !== 'you' && !s.crew.includes(s.driver)) s.driver = 'you';
  s.cars = Array.isArray(s.cars) ? s.cars.filter((c) => c && carDef(c.id)) : [];
  if (!s.cars.length) s.cars = f.cars;
  s.got = [...new Set([...(Array.isArray(s.got) ? s.got.filter((id) => typeof id === 'string' && carDef(id)) : []), ...s.cars.map((c) => c.id)])]; // every car you've ever had, for the collection
  { const b = s.bnd && typeof s.bnd === 'object' ? s.bnd : {}, ok = (o) => { const r = {}; if (o && typeof o === 'object') for (const k of Object.keys(o)) if (/^[a-z]+(-[a-z]+)?$/.test(k) && o[k]) r[k] = 1; return r; }; s.bnd = { p: ok(b.p), s: ok(b.s) }; }
  for (const c of s.cars) for (const k of ['eng', 'tires', 'gear', 'nitro']) c[k] = clamp(Math.floor(num(c[k], 0)), 0, 5);
  for (const c of s.cars) { for (const [k, L] of [['tint', TINTS], ['trim', TRIMS], ['hl', HEADLIGHTS], ['tl', TAILS], ['camber', CAMBERS]]) if (c[k] !== undefined && !L.some((x) => x.id === c[k])) delete c[k]; if (c.roofTone !== undefined && !ROOF_TONES.includes(c.roofTone)) delete c.roofTone; }
  for (const c of s.cars) { if (c.num !== undefined) { const nn = Math.floor(Number(c.num)); if (nn >= 0 && nn <= 99) c.num = nn; else delete c.num; } for (const k of ['hoodCol', 'decalCol']) if (c[k] !== undefined && !/^#[0-9a-f]{6}$/i.test(c[k])) delete c[k];
    if (!WHEEL_SIZES.some((w) => w.id === c.wsz) || c.wsz === 'stock') delete c.wsz; if (c.built) c.built = 1; else delete c.built; if (c.ttype !== undefined && !TTYPES[c.ttype]) delete c.ttype; }
  s.build = bldClean(s.build); { const bc = s.build.crew; s.build.crew = typeof bc === 'string' && (s.crew || []).includes(bc) && bc !== s.twirl && !(s.cs && (s.cs.crew === bc || (s.cs.pb || []).some((q) => q.crew === bc))) ? bc : null; }
  s.nextUid = Math.max(num(s.nextUid, 2), ...s.cars.map((c) => (c.uid || 0) + 1));
  if (!s.cars.some((c) => c.uid === s.activeCar)) s.activeCar = s.cars[0].uid;
  if (s.decorV !== 2) {
    // the lounge used to be free placement with repeats; it's now one piece at a time in a set order.
    // Older saves get as far along the new order as their old decor was worth, and any change back as cash.
    const old = Array.isArray(s.decor) ? s.decor : [];
    let val = old.reduce((t, d) => t + ((d && OLD_DECOR_PRICE[d.id]) || 0), 0); const out = [];
    for (const d of DECOR) { if (val < d.price) break; val -= d.price; out.push({ slot: out.length, id: d.id, last: now() }); }
    if (old.length && val > 0) s.coins = num(s.coins, 0) + val;
    s.decor = out; s.decorV = 2;
  } else {
    const have = Array.isArray(s.decor) ? s.decor : []; const out = [];
    for (let i = 0; i < DECOR.length; i++) { const d = have.find((x) => x && x.id === DECOR[i].id); if (!d) break; out.push({ slot: i, id: d.id, last: num(d.last, now()) }); }
    s.decor = out;
  }
  s.trips = Array.isArray(s.trips) ? s.trips.filter((t) => t && tripDef(t.id || t) && s.cars.some((c) => c.uid === t.car)) : [];
  s.curb = Array.isArray(s.curb) ? s.curb : [];
  s.mg = s.mg && typeof s.mg === 'object' ? s.mg : {};
  for (const c of s.cars) {
    if (c.finish && !FINISHES.some((f) => f.id === c.finish)) c.finish = 'gloss';
    for (const k of Object.keys(PARTS)) if (c[k] && !PARTS[k].some((p) => p.id === c[k])) delete c[k];
    if (c.plate) c.plate = String(c.plate).toUpperCase().replace(/[^A-Z0-9 -]/g, '').slice(0, 7) || undefined;
    if (c.rims && !RIMS.some((r) => r.id === c.rims)) c.rims = 'stock';
  }
  s.bl = s.bl && typeof s.bl === 'object' ? { beaten: s.bl.beaten || {}, wins: s.bl.wins || {}, slip: s.bl.slip || {} } : f.bl;
  { const c = s.chase && typeof s.chase === 'object' ? s.chase : {}; const n = (v, hi) => clamp(Math.floor(Number(v) || 0), 0, hi); s.chase = { heat: n(c.heat, 5), at: Number(c.at) > 0 ? Number(c.at) : 0, esc: n(c.esc, 1e6), caught: n(c.caught, 1e6), best: n(c.best, 5) }; }
  s.rlx = Array.isArray(s.rlx) ? [...new Set(s.rlx.filter((x) => typeof x === 'string' && x.length < 30))] : [];
  s.wUp = Number.isFinite(s.wUp) ? clamp(Math.floor(s.wUp), 0, 99) : 0;
  s.music = Number.isFinite(s.music) ? clamp(s.music, 0, 1) : 0.5;
  s.sfx = Number.isFinite(s.sfx) ? clamp(s.sfx, 0, 1) : 1; s.voice = s.voice !== false;
  { const m = s.mgr && typeof s.mgr === 'object' ? s.mgr : {}; s.mgr = { staff: Number.isFinite(m.staff) ? m.staff : 0, hire: Number.isFinite(m.hire) ? m.hire : 0, staffOff: !!m.staffOff, staffTold: !!m.staffTold, hireTold: !!m.hireTold }; }
  s.bm = s.bm && Array.isArray(s.bm.owned) ? { owned: [...new Set(s.bm.owned.filter((id) => BLACK_MARKET[id]))], fit: s.bm.fit && typeof s.bm.fit === 'object' ? s.bm.fit : {} } : f.bm;
  const cv = s.cv && typeof s.cv === 'object' ? s.cv : {};
  s.cv = { list: Array.isArray(cv.list) ? cv.list.filter((x) => x && typeof x.code === 'string' && /^[A-Z0-9]{6}$/.test(x.code) && CONVOYS.some((t) => t.id === x.id) && Number.isFinite(x.end)).map((x) => ({ ...x, mine: clamp(Math.floor(num(x.mine, 0)), 0, 99999) })).slice(0, 12) : [], done: Array.isArray(cv.done) ? cv.done.filter((c) => typeof c === 'string').slice(-60) : [], seen: typeof cv.seen === 'string' ? cv.seen : '' };
  s.shop = clamp(Math.floor(num(s.shop, 0)), 0, SHOPS.length - 1);
  s.moves = clamp(Math.floor(num(s.moves, 0)), 0, 99);
  s.prH = (Array.isArray(s.prH) ? s.prH : []).filter((h) => h && typeof h === 'object').slice(0, s.moves).map((h, i) => ({ n: i + 1, at: num(h.at, 0), lv: clamp(Math.floor(num(h.lv, 0)), 0, 100), shop: clamp(Math.floor(num(h.shop, i + 1)), 0, 99), perk: typeof h.perk === 'string' ? h.perk : '' }));
  while (s.prH.length < s.moves) { const i = s.prH.length; s.prH.push({ n: i + 1, at: 0, lv: 0, shop: i + 1, perk: (Array.isArray(s.perks) && s.perks[i]) || '' }); } s.perks = Array.isArray(s.perks) ? s.perks.filter((p) => PERKS.some((x) => x.id === p)) : [];
  const u = s.upg && typeof s.upg === 'object' ? s.upg : {}; s.upg = {}; for (const br of SHOP_TREE) s.upg[br.id] = clamp(Math.floor(num(u[br.id], 0)), 0, br.tiers.length);
  // a clock set backwards must not freeze timers for days
  const t = now();
  for (const b of s.bays) if (b.job && b.job.start > t) { const len = b.job.end - b.job.start; b.job.start = t; b.job.end = t + len; }
  for (const b of s.bays) if (b.job) { b.job.helpers = Array.isArray(b.job.helpers) ? b.job.helpers.filter((h) => s.crew.includes(h)) : []; b.job.auto = Array.isArray(b.job.auto) ? b.job.auto.filter((h) => b.job.helpers.includes(h)) : []; if (!Array.isArray(b.job.noAuto)) delete b.job.noAuto; if (b.job.crew && !s.crew.includes(b.job.crew)) { b.job.crew = null; b.job.diy = 0.5; b.job.end = b.job.start + 1e11; } }
  { // repair stuck bays: a worker can't lead one job and help on another, or help twice
    const leads = new Set(s.bays.map((b) => b.job && b.job.crew).filter(Boolean)), seen = new Set();
    for (const b of s.bays) if (b.job) { b.job.helpers = b.job.helpers.filter((h) => !leads.has(h) && !seen.has(h) && seen.add(h)); b.job.auto = b.job.auto.filter((h) => b.job.helpers.includes(h)); }
  }
  if (s.pay.last > t) s.pay.last = t;
  if (s.fuel.last > t) s.fuel.last = t;
  fixClock(s);
  return s;
}
let saveTimer = 0;
let noSave = false;
let saveCount = 0;
const ADMIN = { on: false, taps: [] };
// a style preview is never saved: write the car as it was before the preview
function saveJSON() {
  if (!PV) return JSON.stringify(S);
  const c = S.cars.find((x) => x.uid === PV.uid); if (!c) return JSON.stringify(S);
  const now_ = {}; for (const k in PV.orig) now_[k] = c[k];
  for (const k in PV.orig) { if (PV.orig[k] === undefined) delete c[k]; else c[k] = PV.orig[k]; }
  const json = JSON.stringify(S);
  for (const k in now_) { if (now_[k] === undefined) delete c[k]; else c[k] = now_[k]; }
  return json;
}
let PV = null; // { uid, orig, cost, label, xp }
function pvStart(c, patch, cost, label, xp = 0) {
  if (PV) pvCancel(true);
  if (NEON.pv) neonCancel(true);
  // you can always try a look on, even before you can pay for it; only Yes needs the cash
  const orig = {}; for (const k in patch) orig[k] = c[k];
  for (const k in patch) { if (patch[k] === undefined) delete c[k]; else c[k] = patch[k]; }
  PV = { uid: c.uid, orig, cost, label, xp, t0: WORK.t || 0 };
  AU.click(); syncLot(); renderSheet(); pvBar();
}
function pvBar() {
  let b = $('#pvBar');
  document.body.classList.toggle('previewing', !!PV); // the sheet steps aside so the whole car shows
  if (!PV) { if (NEON.pv) return neonBar(); if (b) b.hidden = true; return; }
  if (!b) { b = document.createElement('div'); b.id = 'pvBar'; $('#app').appendChild(b); }
  b.innerHTML = `<div class="pvTxt"><span><b>${esc(PV.label)}</b>${PV.cost ? ` · $${fmt(PV.cost)}` : ''}</span><small>Are you sure?</small></div><button class="btn ghost sm" data-act="pvCancel">No</button>${PV.cost && S.coins < PV.cost ? `<button class="btn sm short" data-act="pvBuy">Need $${fmt(PV.cost - S.coins)}</button>` : `<button class="btn sm" data-act="pvBuy">Yes</button>`}`;
  b.hidden = false; bindActions(b);
}
function pvCancel(quiet) {
  if (!PV) return; const c = S.cars.find((x) => x.uid === PV.uid);
  if (c) for (const k in PV.orig) { if (PV.orig[k] === undefined) delete c[k]; else c[k] = PV.orig[k]; }
  PV = null; pvBar(); syncLot(); if (!quiet) { AU.click(); if (UI.view) renderSheet(); }
}
function pvBuy() {
  if (!PV) return; const p = PV, c = S.cars.find((x) => x.uid === p.uid);
  if (!c) { PV = null; pvBar(); return; }
  if (p.cost && S.coins < p.cost) { spend(p.cost); pvBar(); return; } // keep the preview up; they can tap No
  PV = null; pvBar(); if (p.cost) spend(p.cost);
  restyled(c, p.label + '!'); if (p.xp) addXp(p.xp);
}
function save() {
  if (noSave || ADMIN.on || !S) return;
  S.lastSeen = now();
  const json = saveJSON();
  lsSet(SAVE_KEY, json);
  if (++saveCount % 10 === 1) lsSet(SAVE_KEY + '-backup', json);
  cloudSoon();
  if (typeof publishSoon === 'function') publishSoon();
}

/* ------------------------------------------------------------------ cloud copy of the save
   A copy kept online for this device's player (when online play is set up), so progress survives
   through page updates, cleared browsers and other devices. Fails quietly when unavailable. */
const CLOUD = { ref: null, ready: false, timer: 0, last: '', busy: false };
const RESET_KEY = 'lugnut-reset-at';
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
function cloudSoon(delay = 15000) {
  if (!CLOUD.ready || CLOUD.timer) return;
  CLOUD.timer = setTimeout(() => { CLOUD.timer = 0; cloudPush(); }, delay);
}
async function cloudPush() {
  if (!CLOUD.ready || !S || noSave || ADMIN.on || CLOUD.busy) return;
  const json = saveJSON();
  if (json === CLOUD.last) return;
  CLOUD.busy = true;
  try { await withTimeout(CLOUD.ref.set({ json, v: SAVE_VER, at: now(), level: S.level }), 10000); CLOUD.last = json; }
  catch (e) { /* try again on the next save */ }
  CLOUD.busy = false;
}
function saveSummary(d) { return `level ${d.level}, $${fmt(d.coins)}, ${(d.cars || []).length} car${(d.cars || []).length === 1 ? '' : 's'}`; }
async function cloudInit() {
  try {
    const c = window.claude;
    if (!c || typeof c.use !== 'function') return;
    const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
    if (!db || !user) return;
    const id = await withTimeout(user.id(), 10000);
    if (!id) return;
    CLOUD.ref = db.collection('data/users/' + id).doc('save');
    const snap = await withTimeout(CLOUD.ref.get(), 10000);
    if (snap.metadata && snap.metadata.fromCache) return; // can't tell what's stored: leave the cloud copy alone
    let remote = null;
    if (snap.exists) { try { const cd = snap.data(), rd = JSON.parse(cd.json); remote = rd && rd.ep === RESET_EPOCH ? upgradeSave(rd) : null; if (remote) remote._at = cd.at || 0; } catch (e) { remote = null; } }
    const resetAt = +(lsGet(RESET_KEY) || 0);
    if (remote && remote._at < resetAt) remote = null; // they chose Start over after this copy was made
    if (remote && bootFresh) {
      // nothing saved in this browser yet: bring the cloud copy in
      delete remote._at; noSave = true; lsSet(SAVE_KEY, JSON.stringify(remote)); location.reload(); return;
    }
    if (remote && remote.lastSeen > S.lastSeen + 60000) {
      CLOUD.pendingRemote = remote;
      queueModal(() => modal(`<h3>Newer save found</h3><p>Your account has a save from ${esc(new Date(remote.lastSeen).toLocaleString())} (${esc(saveSummary(remote))}). This device has ${esc(saveSummary(S))}.</p><div class="acts" style="flex-direction:column"><button class="btn gold wide" data-act="cloudUse">Load the newer save</button><button class="btn ghost wide" data-act="cloudKeep">Keep this device's save</button></div>`));
      return; // the choice decides what gets written
    }
    CLOUD.ready = true; cloudPush();
  } catch (e) { /* no cloud copy this time; the browser save still works */ }
}
function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(save, 400); }

/* ------------------------------------------------------------------ audio (synthesized, no files) */
const AU = {
  ctx: null, master: null, engine: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      this.ctx = new C(); this.master = this.ctx.createGain(); this.master.gain.value = S.muted ? 0 : 0.55; this.master.connect(this.ctx.destination); this.sfx = this.ctx.createGain(); this.sfx.connect(this.master); MUSIC.start();
    } catch (e) { this.ctx = null; }
  },
  ambOk(i) { const t = performance.now(); if (this.ambI === i || t - (this.ambT || 0) > 4000) { this.ambI = i; this.ambT = t; return true; } return false; },
  quietTick() { if (!this.sfx) return; const q = camState.scene === 'shop' && !RACE.active && !(MG && MG.active); const v = S && Number.isFinite(S.sfx) ? S.sfx : 1; this.sfx.gain.setTargetAtTime((q ? 0.5 : 1) * v, this.ctx.currentTime, 0.15); },
  setMuted(m) { if (this.master) this.master.gain.value = m ? 0 : 0.55; },
  tone(freq, dur = 0.12, type = 'sine', vol = 0.25, when = 0, slide = 0) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + when;
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur = 0.2, vol = 0.2, freq = 1200, when = 0) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + when;
    const len = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, len, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
    const g = c.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(this.sfx); s.start(t);
  },
  click() { this.tone(660, 0.05, 'triangle', 0.12); },
  open() { this.tone(520, 0.07, 'triangle', 0.12); this.tone(780, 0.08, 'triangle', 0.1, 0.05); },
  coin() { this.tone(988, 0.08, 'square', 0.08); this.tone(1319, 0.22, 'square', 0.08, 0.07); },
  bigCoin() { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.16, 'square', 0.07, i * 0.06)); },
  error() { this.tone(220, 0.15, 'sawtooth', 0.1); this.tone(180, 0.2, 'sawtooth', 0.1, 0.1); },
  buy() { this.tone(523, 0.1, 'triangle', 0.15); this.tone(659, 0.1, 'triangle', 0.15, 0.08); this.tone(784, 0.18, 'triangle', 0.15, 0.16); },
  levelUp() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.16, i * 0.11)); },
  wrench() { this.noise(0.05, 0.05, 3200); },
  whoosh() { this.noise(0.18, 0.12, 900); this.noise(0.22, 0.1, 2400, 0.12); this.tone(300, 0.3, 'sine', 0.06, 0, 2.5); },
  beep(hi) { this.tone(hi ? 1320 : 660, hi ? 0.4 : 0.18, 'square', 0.12); },
  shift() { this.noise(0.08, 0.25, 600); this.tone(140, 0.08, 'square', 0.1); },
  elite() { this.tone(1568, 0.12, 'sine', 0.12); this.tone(2093, 0.2, 'sine', 0.1, 0.06); },
  ratchet(n = 4, when = 0) { for (let i = 0; i < n; i++) { this.noise(0.035, 0.09, 2800, when + i * 0.13); this.tone(1700, 0.03, 'square', 0.025, when + i * 0.13); } },
  clank(when = 0) { this.tone(820, 0.18, 'triangle', 0.06, when, 0.7); this.noise(0.05, 0.1, 1500, when); },
  impact(pitch = 1, dur = 0.45) {
    const c = this.ctx; if (!c) return; const t = c.currentTime;
    const o = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), g = c.createGain(), f = c.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.value = 70 * pitch; lfo.type = 'square'; lfo.frequency.value = 26 * pitch; lg.gain.value = 0.05;
    f.type = 'bandpass'; f.frequency.value = 950 * pitch; f.Q.value = 1.1;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.02); g.gain.setValueAtTime(0.07, t + dur - 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    lfo.connect(lg); lg.connect(g.gain); o.connect(f); f.connect(g); g.connect(this.sfx);
    o.start(t); lfo.start(t); o.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
    this.noise(dur, 0.035, 3200 * pitch);
  },
  // tool sound by tool level: 0 tire iron, 1 impact gun, 2 pro impact gun
  tool(lv, phase = 'loosen') { if (lv === 0) { this.ratchet(phase === 'loosen' ? 5 : 4); if (phase === 'tighten') this.clank(0.6); } else if (lv === 1) { this.impact(1, 0.5); } else { this.impact(1.45, 0.32); this.tone(2400, 0.08, 'sine', 0.03, 0.3); } },
  boing(when = 0) { this.tone(520, 0.35, 'sine', 0.12, when, 0.35); this.tone(260, 0.22, 'triangle', 0.06, when + 0.05, 2.2); },
  thud(when = 0) { this.noise(0.12, 0.22, 260, when); this.tone(90, 0.18, 'sine', 0.2, when, 0.5); },
  oof(when = 0) { this.tone(330, 0.09, 'square', 0.05, when, 0.6); this.tone(220, 0.14, 'square', 0.04, when + 0.08, 0.6); },
  slip(when = 0) { this.tone(900, 0.32, 'sine', 0.07, when, 0.25); },
  spray(dur = 0.8, when = 0) { this.noise(dur, 0.035, 5200, when); },
  water(dur = 0.9, when = 0) { this.noise(dur, 0.04, 1600, when); this.noise(dur * 0.8, 0.02, 3400, when + 0.1); },
  glug(when = 0) { for (let i = 0; i < 4; i++) this.tone(180 + Math.random() * 60, 0.08, 'sine', 0.08, when + i * 0.16, 1.6); },
  rev(when = 0) { this.tone(70, 0.9, 'sawtooth', 0.05, when, 3.2); this.noise(0.6, 0.03, 500, when); },
  honk(when = 0) { this.tone(392, 0.22, 'square', 0.035, when); this.tone(494, 0.22, 'square', 0.03, when); this.tone(392, 0.16, 'square', 0.035, when + 0.28); this.tone(494, 0.16, 'square', 0.03, when + 0.28); },
  pump(when = 0) { this.noise(0.09, 0.07, 700, when); this.tone(240, 0.06, 'square', 0.03, when); },
  air() { this.noise(0.5, 0.06, 4000); this.tone(160, 0.6, 'sawtooth', 0.03, 0, 1.6); },
  cardFlip() { this.noise(0.08, 0.12, 1800); this.tone(880, 0.1, 'triangle', 0.1, 0.05); },
  truck() { this.tone(55, 2.4, 'sawtooth', 0.07, 0, 1.5); this.noise(2.2, 0.05, 260); this.tone(330, 0.5, 'square', 0.04, 2.0); },
  brake(vol = 1, when = 0) { // a short brake squeal: two close high notes that beat against each other and sag as the car stops, over a hiss of tire
    if (!this.ctx || vol <= 0.02) return; const n = this.ctx.currentTime;
    if (n - (this._brakeT || 0) < 0.7) return; this._brakeT = n;
    const d = 0.42 + Math.random() * 0.18, f = 2050 + Math.random() * 450;
    this.tone(f, d, 'sine', 0.05 * vol, when, 0.78); this.tone(f * 1.012, d * 0.95, 'sine', 0.04 * vol, when, 0.8);
    this.tone(f * 2, d * 0.7, 'triangle', 0.012 * vol, when, 0.78); this.noise(d * 0.9, 0.05 * vol, 3200, when);
  },
  sirenStart() { // a two-tone wail that rises and falls
    if (!this.ctx) return; this.sirenStop(); const c = this.ctx, o = c.createOscillator(), o2 = c.createOscillator(), lfo = c.createOscillator(), lg = c.createGain(), g = c.createGain();
    o.type = 'square'; o2.type = 'sine'; o.frequency.value = 720; o2.frequency.value = 1440; lfo.type = 'triangle'; lfo.frequency.value = 0.55; lg.gain.value = 260;
    lfo.connect(lg); lg.connect(o.frequency); const lg2 = c.createGain(); lg2.gain.value = 520; lfo.connect(lg2); lg2.connect(o2.frequency);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2400; g.gain.value = 0.0001; o.connect(f); o2.connect(f); f.connect(g); g.connect(this.sfx);
    o.start(); o2.start(); lfo.start(); this.siren = { o, o2, lfo, g };
  },
  sirenNear(k) { if (this.siren && this.ctx) this.siren.g.gain.setTargetAtTime(0.012 + 0.03 * k, this.ctx.currentTime, 0.1); },
  sirenStop() { const s = this.siren; if (!s) return; this.siren = null; try { s.g.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.05); [s.o, s.o2, s.lfo].forEach((x) => x.stop(this.ctx.currentTime + 0.3)); } catch (e) { /* already stopped */ } },
  gavel() { this.noise(0.06, 0.3, 500); this.tone(180, 0.1, 'square', 0.1); },
  // crossing the finish line: a whoosh past the flag, then the crowd (a roar and an air horn when you're first, a groan when you're not)
  crowd(dur = 1.8, when = 0, hz = 1100) { this.noise(dur, 0.09, hz, when); this.noise(dur * 0.8, 0.05, hz * 2.2, when + 0.1); },
  airHorn(when = 0) { [0, 0.42].forEach((d) => { this.tone(466, 0.34, 'sawtooth', 0.05, when + d); this.tone(587, 0.34, 'sawtooth', 0.04, when + d); this.tone(698, 0.34, 'sawtooth', 0.035, when + d); }); },
  finishLine(first) {
    this.noise(0.35, 0.16, 1800); this.tone(1760, 0.12, 'square', 0.06, 0.02); this.tone(2093, 0.16, 'square', 0.05, 0.12);
    if (first) { this.crowd(2.2, 0.12, 1300); this.airHorn(0.2); [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.07, 0.3 + i * 0.09)); }
    else { this.crowd(1.2, 0.12, 600); this.tone(330, 0.5, 'triangle', 0.06, 0.2, 0.7); this.tone(247, 0.6, 'triangle', 0.05, 0.55, 0.7); }
  },
  startEngine() {
    const c = this.ctx; if (!c || this.engine) return;
    const o1 = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o1.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = 4; g.gain.value = 0.0001;
    o1.connect(f); o2.connect(f); f.connect(g); g.connect(this.sfx); o1.start(); o2.start();
    g.gain.exponentialRampToValueAtTime(0.13, c.currentTime + 0.3);
    this.engine = { o1, o2, f, g };
  },
  setRpm(rpm, load = 1, spd = 0) { // spd 0..1: the note climbs with road speed too, so each higher gear sounds a step up
    const e = this.engine; if (!e) return; const t = this.ctx.currentTime; const hz = 28 + rpm / 60 * 1.1 + spd * 34;
    e.o1.frequency.setTargetAtTime(hz, t, 0.03); e.o2.frequency.setTargetAtTime(hz * 0.5, t, 0.03);
    e.f.frequency.setTargetAtTime(500 + rpm * 0.25 * (0.6 + 0.4 * load), t, 0.05);
  },
  stopEngine() {
    const e = this.engine; if (!e) return; const t = this.ctx.currentTime;
    e.g.gain.setTargetAtTime(0.0001, t, 0.15); setTimeout(() => { try { e.o1.stop(); e.o2.stop(); } catch (x) { /* */ } }, 600); this.engine = null;
  },
};
// soft 8-bit music for the shop: a calm loop made on the fly (no files), only while you're in the shop and not racing
const MUSIC = {
  gain: null, timer: 0, next: 0, step: 0, on: false,
  // C, Am, F, G, then C, Em, F, G; 8 eighth notes a bar at 84 beats a minute
  chords: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62], [60, 64, 67], [52, 55, 59], [53, 57, 60], [55, 59, 62]],
  arp: [0, 1, 2, 1, 0, 2, 1, 2],
  mel: [[76, -1, 74, 72, -1, 72, 74, -1], [72, -1, -1, 69, -1, 71, 72, -1], [69, -1, 72, -1, 77, -1, 76, 74], [74, -1, -1, -1, 71, -1, 74, -1], [76, -1, 79, 76, -1, 74, 72, -1], [71, -1, -1, 72, 74, -1, 71, -1], [72, -1, 69, 72, -1, 77, 76, -1], [74, -1, -1, 71, -1, -1, -1, -1]],
  hz: (m) => 440 * Math.pow(2, (m - 69) / 12),
  level: () => (S && Number.isFinite(S.music) ? S.music : 0.5),
  want() { return !!(AU.ctx && S && this.level() > 0 && camState.scene === 'shop' && !RACE.active && !(MG && MG.active) && !document.hidden); },
  note(freq, t, dur, type, vol) {
    const c = AU.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.gain); o.start(t); o.stop(t + dur + 0.05);
  },
  // heavy 808: a sine that drops into the note and rings out, pushed through soft clipping so it still reads on phone speakers
  b808(freq, t, dur, vol, slideTo) {
    const c = AU.ctx, o = c.createOscillator(), g = c.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(freq * 2.2, t); o.frequency.exponentialRampToValueAtTime(freq, t + 0.06);
    if (slideTo) { o.frequency.setValueAtTime(freq, t + dur * 0.45); o.frequency.exponentialRampToValueAtTime(slideTo, t + dur * 0.8); }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.setValueAtTime(vol, t + 0.09); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.sub); o.start(t); o.stop(t + dur + 0.05);
  },
  kick(t, vol) {
    const c = AU.ctx, o = c.createOscillator(), g = c.createGain(); o.type = 'sine';
    o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.09);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    o.connect(g); g.connect(this.sub); o.start(t); o.stop(t + 0.32);
  },
  noise(t, dur, vol, type, freq, q) {
    const c = AU.ctx;
    if (!this.nbuf) { const n = Math.floor(c.sampleRate * 0.5); this.nbuf = c.createBuffer(1, n, c.sampleRate); const d = this.nbuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); src.buffer = this.nbuf;
    f.type = type; f.frequency.value = freq; f.Q.value = q || 0.7;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(this.out); src.start(t, Math.random() * 0.3); src.stop(t + dur + 0.02);
  },
  hat(t, vol, open) { this.noise(t, open ? 0.22 : 0.035, vol, 'highpass', 7500); },
  clap(t, vol) { [0, 0.012, 0.024].forEach((d, i) => this.noise(t + d, i === 2 ? 0.16 : 0.02, vol, 'bandpass', 1400, 1.2)); this.noise(t, 0.09, vol * 0.6, 'bandpass', 220, 1); },
  // trap drums for one eighth note: 16th hats, with 32nd and triplet rolls now and then
  drums(bar, k, t, e) {
    const roll = (k === 7 && bar % 2 === 1) || (k === 3 && bar === 5), trip = k === 7 && bar === 7;
    const hv = 0.05;
    if (trip) for (let i = 0; i < 3; i++) this.hat(t + i * e / 3, hv * (0.7 + i * 0.15));
    else if (roll) for (let i = 0; i < 4; i++) this.hat(t + i * e / 4, hv * (0.55 + i * 0.12));
    else { this.hat(t, hv, k === 2 && bar % 4 === 3); this.hat(t + e / 2, hv * 0.6); }
    if (k === 4) this.clap(t, 0.16);
    if (k === 0 || (k === 5 && bar % 2 === 0)) this.kick(t, 0.5);
  },
  // 808 notes per bar: [step, length in eighths, slide up by semitones]
  b8: [[0, 2.6, 0], [3, 1.8, 0], [6, 1.9, 0]],
  b8b: [[0, 2.6, 0], [3, 1.4, 0], [5, 0.9, 12], [6, 1.9, 0]],
  tick() {
    const c = AU.ctx; if (!c) return;
    if (!this.gain) {
      this.out = c.createGain(); this.out.gain.value = 0; this.out.connect(AU.master);
      this.gain = c.createGain(); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; this.gain.connect(f); f.connect(this.out);
      // 808 bus: soft clip for grit, then a low shelf for weight
      this.sub = c.createGain(); this.sub.gain.value = 0.9; const ws = c.createWaveShaper(), curve = new Float32Array(1024);
      for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; curve[i] = Math.tanh(2.4 * x) / Math.tanh(2.4); }
      ws.curve = curve; const sh = c.createBiquadFilter(); sh.type = 'lowshelf'; sh.frequency.value = 90; sh.gain.value = 5;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
      this.sub.connect(ws); ws.connect(sh); sh.connect(lp); lp.connect(this.out);
    }
    const want = this.want(), vol = want ? this.level() * 0.32 : 0;
    this.out.gain.setTargetAtTime(vol, c.currentTime, want ? 0.8 : 0.3);
    if (!want) { this.on = false; return; }
    if (!this.on) { this.on = true; this.next = c.currentTime + 0.1; }
    const eighth = 60 / 84 / 2;
    while (this.next < c.currentTime + 0.4) {
      const bar = Math.floor(this.step / 8) % 8, k = this.step % 8, ch = this.chords[bar], t = this.next;
      this.note(this.hz(ch[this.arp[k]]), t, eighth * 0.9, 'square', 0.035);
      const root = this.hz(ch[0] - 24), pat = bar % 4 === 3 ? this.b8b : this.b8;
      pat.forEach(([at, len, up]) => { if (at === k) this.b808(root, t, eighth * len, 0.42, up ? root * Math.pow(2, up / 12) : 0); });
      if (this.step >= 16) this.drums(bar, k, t, eighth);
      const m = this.mel[bar][k]; if (m > 0 && Math.floor(this.step / 64) % 2 === 1) this.note(this.hz(m), t, eighth * 1.7, 'triangle', 0.06);
      this.step = (this.step + 1) % 128; this.next += eighth;
    }
  },
  start() { if (this.timer) return; this.timer = setInterval(() => { try { this.tick(); } catch (e) { /* audio can fail on some phones */ } }, 120); },
};
document.addEventListener('input', (e) => { const el = e.target; if (!el || !el.matches || !el.matches('[data-sfx]')) return; S.sfx = clamp(Number(el.value) / 100 || 0, 0, 1); const sm = el.parentNode.querySelector('small'); if (sm) sm.textContent = S.sfx ? Math.round(S.sfx * 100) + '%' : 'Off'; AU.init(); AU.quietTick(); clearTimeout(AU.sfxT); AU.sfxT = setTimeout(() => AU.click(), 120); saveSoon(); });
document.addEventListener('input', (e) => { const el = e.target; if (!el || !el.matches || !el.matches('[data-music]')) return; S.music = clamp(Number(el.value) / 100 || 0, 0, 1); const sm = el.parentNode.querySelector('small'); if (sm) sm.textContent = S.music ? Math.round(S.music * 100) + '%' : 'Off'; AU.init(); MUSIC.start(); saveSoon(); });

/* ------------------------------------------------------------------ renderer + scene */
const canvas = $('#c');
const isMobile = matchMedia('(pointer:coarse)').matches || innerWidth < 700;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile || devicePixelRatio < 2, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.75 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;

// graphics quality: 'high' = glossy paint + bloom glow, 'low' = plain materials, no post effects
const GFX = { pref: 'auto', level: 'high', composer: null, rp: null, bloom: null, night: 0, fpsT: 0, fpsN: 0, fpsChecked: false };
try { GFX.pref = localStorage.getItem('lugnut-gfx') || 'auto'; } catch (e) { /* */ }
GFX.level = GFX.pref === 'low' ? 'low' : 'high';
function setupComposer() {
  if (GFX.composer) { GFX.composer.dispose(); GFX.composer = null; }
  // the post-effect pass (bloom) made the lighting look muddy next to light mode, so every setting now renders straight,
  // like light mode. Fancy only adds glossy clear-coat paint.
  return;
  const caps = renderer.capabilities;
  const rt = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: caps.isWebGL2 ? 4 : 0 });
  const comp = new EffectComposer(renderer, rt);
  GFX.rp = new RenderPass(scene, cam); comp.addPass(GFX.rp);
  GFX.bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.35, 0.5, 1.0); comp.addPass(GFX.bloom);
  comp.addPass(new OutputPass());
  GFX.composer = comp; sizeComposer();
}
function sizeComposer() { if (GFX.composer) { GFX.composer.setPixelRatio(renderer.getPixelRatio()); GFX.composer.setSize(innerWidth, innerHeight); } }
/* ---- cel-shaded cartoon look: everything but the cars gets flat light bands, and ink outlines go round the shapes.
   Cars keep their own paint and shine, with only a thin outline. */
const TOON_W = 'vec3(0.299, 0.587, 0.114)';
const TOON_CHUNK = `#include <lights_fragment_end>
{
  vec3 tAlb = max(material.diffuseColor, vec3(0.002));
  float tRef = 0.0;
  #if NUM_DIR_LIGHTS > 0
  for (int i = 0; i < NUM_DIR_LIGHTS; i++) tRef = max(tRef, dot(directionalLights[i].color, ${TOON_W}));
  #endif
  tRef = max(tRef * RECIPROCAL_PI, 0.02);
  float tl = dot(reflectedLight.directDiffuse / tAlb, ${TOON_W}) / tRef;
  float tq = tl > 1.2 ? tl : mix(mix(0.0, 0.55, smoothstep(0.14, 0.18, tl)), 1.0, smoothstep(0.46, 0.5, tl));
  reflectedLight.directDiffuse *= tq / max(tl, 0.0001);
  vec3 tI = reflectedLight.indirectDiffuse / tAlb;
  reflectedLight.indirectDiffuse = tAlb * vec3(dot(tI, vec3(0.3333)));
  reflectedLight.directSpecular *= 0.15;
  reflectedLight.indirectSpecular *= 0.15;
}`;
function toonInject(sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', TOON_CHUNK); }
const TOON = { outline: null, cars: new Set() };
const INK = [0.1, 0.11, 0.15];
function toonCarMats() { // every material that came with a car model stays as it is
  for (const k in ASSETS) { if (k.startsWith('car:') && !TOON.cars.has(k) && ASSETS[k] && ASSETS[k].scene) { TOON.cars.add(k); ASSETS[k].scene.traverse((o) => { if (o.material) [].concat(o.material).forEach((m) => (m.userData.isCar = 1)); }); } }
}
const toonSee = (m) => !(m.transparent && m.opacity < 0.95) && m.side !== THREE.BackSide && m.visible !== false && m.depthWrite !== false;
function toonMat(m, car) {
  if (!m) return;
  if (m.userData.toonP) { const op = m.userData.outlineParameters; if (op && m.userData.toonLit) op.visible = toonSee(m); return; } // faded walls and doors lose their ink line
  m.userData.toonP = 1;
  const lit = m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial;
  const see = toonSee(m); if (lit) m.userData.toonLit = 1;
  if (car || m.userData.isCar) { m.userData.outlineParameters = { visible: lit && see, thickness: 0.003, color: INK }; return; }
  if (!lit) { m.userData.outlineParameters = { visible: false }; return; }
  const prev = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r); toonInject(sh); };
  const prevKey = m.customProgramCacheKey; m.customProgramCacheKey = () => 'toon' + (prevKey ? prevKey.call(m) : '');
  if (m.metalness > 0.25) m.metalness = 0.25;
  m.needsUpdate = true;
  m.userData.outlineParameters = { visible: see, thickness: 0.005, color: INK };
}
function toonWalk(o, car) {
  if (o.userData.car) car = true;
  if (o.material) { if (o.isInstancedMesh) [].concat(o.material).forEach((m) => { toonMat(m, car); m.userData.toonLit = 0; m.userData.outlineParameters = { visible: false }; }); else if (Array.isArray(o.material)) o.material.forEach((m) => toonMat(m, car)); else toonMat(o.material, car); }
  const ch = o.children; for (let i = 0; i < ch.length; i++) toonWalk(ch[i], car);
}
function draw(sc, ca) {
  toonCarMats(); toonWalk(sc, false);
  if (GFX.composer) { GFX.rp.scene = sc; GFX.rp.camera = ca; GFX.composer.render(); } else renderer.render(sc, ca);
  {
    if (!TOON.outline) TOON.outline = new OutlineEffect(renderer, { defaultThickness: 0.005, defaultColor: INK, defaultAlpha: 1, defaultKeepAlive: true });
    TOON.outline.renderOutline(sc, ca);
  }
}
function setBloomForNight(n) { GFX.night = n; if (GFX.bloom) { GFX.bloom.enabled = n > 0.08; GFX.bloom.strength = lerp(0.15, 0.6, n); GFX.bloom.threshold = lerp(1.6, 0.86, n); GFX.bloom.radius = lerp(0.35, 0.55, n); } }
function setGfx(level, why) {
  if (GFX.level === level) return; GFX.level = level;
  setupComposer(); setBloomForNight(GFX.night);
  bodyMatCache.clear(); restyleAllCars();
  if (why) toast(why);
}

const scene = new THREE.Scene();
scene.background = new THREE.Color('#8fd0f5');
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;

const cam = new THREE.OrthographicCamera(-10, 10, 10, -10, 5, 140);
const CAM_DIR = new THREE.Vector3(1, 1.05, 1).normalize();
const HOME = () => {
  if (innerWidth / innerHeight >= 0.8) return new THREE.Vector3(-1.5 - XOFF / 2, 0, -2.5);
  const n = S ? S.bays.length : 2; // phones: keep the owned bays in the middle of the screen
  return new THREE.Vector3(clamp((bayX(0) + bayX(n - 1)) / 2 - 0.4, LX(-7.5), -2.5), 0, -2.4);
};
const camState = { target: new THREE.Vector3(-1.5, 0, -3), want: new THREE.Vector3(-1.5, 0, -3), zoom: 1, wantZoom: 1, base: 22, focus: null, yaw: 0, wantYaw: 0, scene: 'shop' };
// turning the camera: the view swings around the shop in quarter turns
function setYaw(y) { camState.yaw = y; const a = Math.PI / 4 + y, r = Math.SQRT2; CAM_DIR.set(Math.sin(a) * r, 1.05, Math.cos(a) * r).normalize(); }
const ELEV = Math.asin(CAM_DIR.y);

const hemi = new THREE.HemisphereLight('#dff1ff', '#8a7a63', 1.1);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff3dc', 2.4);
sun.position.set(14, 26, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(isMobile ? 1024 : 2048, isMobile ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 22, bottom: -22, near: 1, far: 80 });
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
sun.target.position.set(-2, 0, 1);
scene.add(sun, sun.target);

function resize() {
  const w = innerWidth, h = innerHeight;
  sizeComposer();
  renderer.setSize(w, h, false);
  const a = w / h;
  // fit more garage on narrow screens
  camState.base = a < 0.6 ? 36 : a < 0.8 ? 32 : a < 1.2 ? 26 : 20;
  updateCamProj();
  if (RACE.cam) { RACE.cam.aspect = a; RACE.cam.updateProjectionMatrix(); }
}
const SIDE = matchMedia('(max-height:520px) and (min-aspect-ratio:4/3)');
SIDE.addEventListener?.('change', () => { if (UI.view) { UI.sheetH = sheet.offsetHeight; UI.sheetW = sheet.offsetWidth; } updateCamProj(); });
function updateCamProj() {
  const w = innerWidth, h = innerHeight, a = w / h;
  const half = camState.base / 2 / camState.zoom;
  cam.left = -half * a; cam.right = half * a; cam.top = half; cam.bottom = -half;
  const sh = UI.sheetH || 0;
  if (sh > 0 && SIDE.matches) { cam.setViewOffset(w, h, -Math.round((UI.sheetW + 10) / 2), 0, w, h); }
  else if (sh > 0) { const top = 64, bottom = h - sh - 84; const dy = h / 2 - (top + Math.max(top + 40, bottom)) / 2; cam.setViewOffset(w, h, 0, dy, w, h); } else cam.clearViewOffset();
  cam.updateProjectionMatrix();
}

/* ------------------------------------------------------------------ procedural textures */
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  return t;
}
function speckle(g, w, h, n, cols, size = 2) {
  return; // the cartoon look keeps surfaces clean and flat
  for (let i = 0; i < n; i++) { g.fillStyle = pick(cols); g.globalAlpha = Math.random() * 0.25; g.fillRect(Math.random() * w, Math.random() * h, size, size); }
  g.globalAlpha = 1;
}
const TEX = {};
function makeTextures() {
  TEX.concrete = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#d9d5cc'; g.fillRect(0, 0, w, h); speckle(g, w, h, 2200, ['#b8b0a2', '#e2dccf', '#a59c8c']);
    g.strokeStyle = 'rgba(90,80,65,.35)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
  }, [13, 6]);
  TEX.apron = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#bdb8ae'; g.fillRect(0, 0, w, h); speckle(g, w, h, 2400, ['#a39d92', '#d2cdc3']); g.strokeStyle = 'rgba(80,70,60,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.moveTo(0, 0); g.lineTo(0, h); g.stroke(); }, [20, 2]);
  TEX.asphalt = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#4a4e57'; g.fillRect(0, 0, w, h); speckle(g, w, h, 5000, ['#3b3f47', '#5d626c', '#6b707a'], 2);
    g.fillStyle = '#f2d14a'; for (let x = 0; x < w; x += 128) g.fillRect(x + 20, h / 2 - 4, 70, 8);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(0, 8, w, 6); g.fillRect(0, h - 14, w, 6);
  }, [10, 1]);
  TEX.lot = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#545862'; g.fillRect(0, 0, w, h); speckle(g, w, h, 2600, ['#454952', '#666b75'], 2); }, [4, 4]);
  TEX.grass = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#7cc46a'; g.fillRect(0, 0, w, h); speckle(g, w, h, 3000, ['#6ab558', '#8fd27c', '#5aa04a'], 3); }, [30, 30]);
  TEX.brick = canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#f3b29f'; g.fillRect(0, 0, w, h);
    const bw = 64, bh = 24;
    for (let y = 0; y < h; y += bh) for (let x = -bw; x < w; x += bw) {
      const off = (y / bh) % 2 ? bw / 2 : 0;
      g.fillStyle = '#ec6a52'; g.fillRect(x + off + 2, y + 2, bw - 4, bh - 4);
    }
    speckle(g, w, h, 1200, ['#7a2d1d', '#f0b8a0'], 2);
  }, [8, 1.5]);
  TEX.peg = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#dfe4ea'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(40,50,60,.35)'; for (let y = 8; y < h; y += 16) for (let x = 8; x < w; x += 16) { g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); } }, [3, 1.5]);
  TEX.glow = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  TEX.shadow = canvasTex(128, 128, (g, w, h) => { const gr = g.createRadialGradient(64, 64, 10, 64, 64, 62); gr.addColorStop(0, 'rgba(0,0,0,.5)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
}
function signTex(text, bg, fg, w = 1024, h = 256, font = 'Bungee') {
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 36); g.fill();
    g.lineWidth = 12; g.strokeStyle = '#1f2633'; g.stroke();
    let fs = Math.floor(h * 0.5); g.font = `400 ${fs}px ${font}, Impact, sans-serif`; const tw = g.measureText(text).width; if (tw > w * 0.88) { fs = Math.floor(fs * (w * 0.88) / tw); g.font = `400 ${fs}px ${font}, Impact, sans-serif`; } // long names shrink to fit
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 10; g.strokeStyle = '#1f2633'; g.strokeText(text, w / 2, h / 2 + 6); g.fillText(text, w / 2, h / 2 + 6);
  });
}

/* ------------------------------------------------------------------ asset loading */
const loader = new GLTFLoader();
const ASSETS = {};
// Models ship as glTF JSON with an embedded base64 buffer. We rebuild a binary GLB
// in memory so nothing has to fetch a data: URI.
async function loadGLB(path) {
  const url = path.replace(/\.glb$/, '.json');
  const r = await fetch(url); if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + url);
  const j = await r.json();
  const b64 = j.buffers[0].uri.split(',')[1]; delete j.buffers[0].uri;
  const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  let js = new TextEncoder().encode(JSON.stringify(j));
  const jl = Math.ceil(js.length / 4) * 4, bl = Math.ceil(bin.length / 4) * 4;
  const out = new Uint8Array(12 + 8 + jl + 8 + bl); const dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, out.length, true);
  dv.setUint32(12, jl, true); dv.setUint32(16, 0x4E4F534A, true); out.fill(0x20, 20, 20 + jl); out.set(js, 20);
  const o = 20 + jl; dv.setUint32(o, bl, true); dv.setUint32(o + 4, 0x004E4942, true); out.set(bin, o + 8);
  const base = url.slice(0, url.lastIndexOf('/') + 1);
  return new Promise((res, rej) => loader.parse(out.buffer, base, res, rej));
}
function assetPath(key) {
  const [kind, id] = key.split(':');
  if (kind === 'car') return `cars/${id}.glb`;
  if (kind === 'chr') return `chars/${id}.glb`;
  if (kind === 'dec') return decorDef(id).file + '.glb';
  return `furn/${id}.glb`;
}
const loading = new Map();
// longer vehicles built from an existing model: the body is stretched and the wheels moved out to the ends
const DERIVED = {
  'car:schoolbus': { base: 'car:van', sz: 1.75, sy: 1.12, sx: 1.06, wf: 1.62, wb: 1.5, mid: false },
  'car:partybus': { base: 'car:van', sz: 1.6, sy: 1.06, sx: 1.04, wf: 1.5, wb: 1.4, mid: false },
  'car:limo': { base: 'car:suv-luxury', sz: 1.55, sy: 0.92, sx: 1, wf: 1.25, wb: 1.5, mid: false },
};
function deriveCar(key) {
  const D = DERIVED[key], src = ASSETS[D.base];
  const sc = src.scene.clone(true);
  const body = sc.getObjectByName('body'); const bz = body.position.z;
  body.scale.set(D.sx, D.sy, D.sz);
  sc.children.forEach((ch) => { if (/wheel/.test(ch.name)) { const front = ch.position.z > bz; ch.position.z = bz + (ch.position.z - bz) * (front ? D.wf : D.wb); ch.position.x *= D.sx; } else if (ch !== body) { ch.position.z = bz + (ch.position.z - bz) * D.sz; ch.scale.multiply(new THREE.Vector3(D.sx, D.sy, D.sz)); } });
  return { scene: sc, animations: [] };
}
function need(keys) {
  return Promise.all(keys.map((key) => {
    if (ASSETS[key]) return ASSETS[key];
    if (!loading.has(key) && DERIVED[key]) loading.set(key, need([DERIVED[key].base]).then(() => (ASSETS[key] = deriveCar(key))).catch((e) => { console.warn('asset failed', key, e); loading.delete(key); }));
    if (!loading.has(key)) loading.set(key, loadGLB(assetPath(key)).then((g) => (ASSETS[key] = g)).catch((e) => { console.warn('asset failed', key, e); loading.delete(key); }));
    return loading.get(key);
  }));
}
function allKeys() {
  return [...new Set([...CHAR_MODELS.map((m) => 'chr:' + m), ...CARS.map((c) => 'car:' + c.model), ...DECOR.map((d) => 'dec:' + d.id)])];
}
async function loadAll(onProgress) {
  // only what the current save shows; everything else streams in after the shop opens
  const keys = new Set([
    ...CUSTOMER_MODELS.map((m) => 'car:' + m),
    ...S.cars.map((c) => 'car:' + carDef(c.id).model),
    ...S.decor.map((d) => 'dec:' + d.id),
    ...[...new Set(['character-male-a', ...S.crew.map((id) => { try { return crewDef(id).model; } catch (e) { return ''; } }).filter((m) => CHAR_MODELS.includes(m))])].map((m) => 'chr:' + m),
    ...['televisionModern', 'desk', 'computerScreen', 'chairDesk', 'bookcaseClosedWide', 'plantSmall1', 'rugRectangle', 'loungeSofa', 'pottedPlant', 'kitchenCoffeeMachine', 'radio'].map((n) => 'furn:' + n),
  ]);
  let done = 0; const list = [...keys];
  await Promise.all(list.map(async (k) => { await need([k]); done++; onProgress(done / list.length); }));
}
async function prefetchRest() {
  for (const k of allKeys()) { if (!ASSETS[k]) { await need([k]); await new Promise((r) => setTimeout(r, 120)); } }
}

/* ------------------------------------------------------------------ paint system */
const paintInfoCache = {};
function paintInfo(model) {
  if (paintInfoCache[model]) return paintInfoCache[model];
  const g = ASSETS['car:' + model];
  const body = g.scene.getObjectByName('body');
  const mesh = body.isMesh ? body : body.getObjectByProperty('isMesh', true);
  const geo = mesh.geometry, pos = geo.attributes.position, uv = geo.attributes.uv, idx = geo.index;
  const img = mesh.material.map.image;
  const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(img, 0, 0);
  const cw = cv.width / 16, ch = cv.height / 4;
  const avgAt = (cc, rr) => { const d = ctx.getImageData(cc * cw, rr * ch, cw, ch).data; let r = 0, gg = 0, bb = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; bb += d[i + 2]; } const k = d.length / 4; return [r / k, gg / k, bb / k]; };
  const acc = new Map();
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), nrm = new THREE.Vector3();
  const n = idx ? idx.count : pos.count;
  for (let i = 0; i < n; i += 3) {
    const i0 = idx ? idx.getX(i) : i, i1 = idx ? idx.getX(i + 1) : i + 1, i2 = idx ? idx.getX(i + 2) : i + 2;
    a.fromBufferAttribute(pos, i0); b.fromBufferAttribute(pos, i1); c.fromBufferAttribute(pos, i2);
    nrm.copy(b).sub(a).cross(c.clone().sub(a)); const area = nrm.length(); if (!area) continue;
    if (nrm.y / area < -0.5) continue; // skip the underside
    const u = (uv.getX(i0) + uv.getX(i1) + uv.getX(i2)) / 3, v = (uv.getY(i0) + uv.getY(i1) + uv.getY(i2)) / 3;
    const key = Math.floor(clamp(u, 0, 0.999) * 16) + ',' + Math.floor(clamp(v, 0, 0.999) * 4);
    acc.set(key, (acc.get(key) || 0) + area);
  }
  // prefer bright, saturated cells: that's the paint, not glass, tires or chassis
  let best = null, bw = -1;
  acc.forEach((w, k) => {
    const [cc, rr] = k.split(',').map(Number); if (cc === 11 && rr === 3) return;
    const [r, g2, b2] = avgAt(cc, rr); const mx = Math.max(r, g2, b2) / 255, mn = Math.min(r, g2, b2) / 255;
    if (mx < 0.3) return; const sat = mx ? (mx - mn) / mx : 0;
    const sc = w * (0.35 + sat) * (0.3 + mx); if (sc > bw) { bw = sc; best = k; }
  });
  if (!best) best = [...acc.keys()][0];
  const [col, row] = best.split(',').map(Number);
  const avg = (cc) => avgAt(cc, row);
  const base = avg(col); const cols = [col];
  for (const dc of [-1, 1]) { const cc = col + dc; if (cc < 0 || cc > 15) continue; const v = avg(cc); const dist = Math.hypot(v[0] - base[0], v[1] - base[1], v[2] - base[2]); if (dist < 70) cols.push(cc); }
  const info = { row, cols, base, ctx, cv, cw, ch, img, src: mesh.material.map };
  paintInfoCache[model] = info;
  return info;
}
const paintTexCache = new Map();
// the Kenney cars share one color sheet: glass, chrome trim, headlights and tail lights each sit in their own cell
const LOOK_CELLS = { tint: [[1, 3], TINTS], trim: [[11, 3], TRIMS], hl: [[3, 3], HEADLIGHTS], tl: [[5, 3], TAILS] };
const lookKey = (o) => ['tint', 'trim', 'hl', 'tl'].map((k) => (o[k] && o[k] !== 'stock' ? k + ':' + o[k] : '')).filter(Boolean).join(',');
function lookCells(ctx, info, paint, ex) {
  for (const part of ex.split(',')) {
    const [k, id] = part.split(':'), L = LOOK_CELLS[k]; if (!L) continue;
    const def = L[1].find((x) => x.id === id); if (!def || !def.c) continue;
    const col = new THREE.Color(def.c === 'body' ? paint : def.c), [cc, rr] = L[0];
    const im = ctx.getImageData(cc * info.cw, rr * info.ch, info.cw, info.ch), dd = im.data;
    let avg = 0; for (let i = 0; i < dd.length; i += 4) avg += dd[i] * 0.3 + dd[i + 1] * 0.59 + dd[i + 2] * 0.11; avg = avg / (dd.length / 4) || 1;
    for (let i = 0; i < dd.length; i += 4) { const l = clamp((dd[i] * 0.3 + dd[i + 1] * 0.59 + dd[i + 2] * 0.11) / avg, 0.6, 1.4); dd[i] = clamp(col.r * 255 * l, 0, 255); dd[i + 1] = clamp(col.g * 255 * l, 0, 255); dd[i + 2] = clamp(col.b * 255 * l, 0, 255); }
    ctx.putImageData(im, cc * info.cw, rr * info.ch);
  }
}
function paintTexture(model, hex, ex = '') {
  const key = model + hex + ex;
  if (paintTexCache.has(key)) return paintTexCache.get(key);
  const info = paintInfo(model);
  const cv = document.createElement('canvas'); cv.width = info.cv.width; cv.height = info.cv.height;
  const ctx = cv.getContext('2d', { willReadFrequently: true }); ctx.drawImage(info.img, 0, 0);
  const pc = new THREE.Color(hex); const pr = pc.r * 255, pg = pc.g * 255, pb = pc.b * 255;
  const bl = (info.base[0] * 0.3 + info.base[1] * 0.59 + info.base[2] * 0.11) || 1;
  for (const cc of info.cols) {
    const im = ctx.getImageData(cc * info.cw, info.row * info.ch, info.cw, info.ch); const d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / bl;
      d[i] = clamp(pr * l, 0, 255); d[i + 1] = clamp(pg * l, 0, 255); d[i + 2] = clamp(pb * l, 0, 255);
    }
    ctx.putImageData(im, cc * info.cw, info.row * info.ch);
  }
  if (ex) lookCells(ctx, info, hex, ex);
  const t = new THREE.CanvasTexture(cv); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4;
  paintTexCache.set(key, t);
  return t;
}
const bodyMatCache = new Map();
const nextLockOnly = (list) => { const lk = list.filter((x) => x.l > S.level).sort((x, y) => x.l - y.l)[0]; return list.filter((x) => x.l <= S.level || x === lk); };
const finishDef = (id) => FINISHES.find((f) => f.id === id) || FINISHES[0];
// per-model texture: G = roughness, B = metalness, R = paint mask (for clearcoat + pearl shimmer)
const finishTexCache = new Map();
function finishTex(model, f) {
  const key = model + f.id;
  if (finishTexCache.has(key)) return finishTexCache.get(key);
  const info = paintInfo(model);
  const cv = document.createElement('canvas'); cv.width = info.cv.width; cv.height = info.cv.height;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = 'rgb(0,150,20)'; ctx.fillRect(0, 0, cv.width, cv.height); // non-paint parts: fairly rough, not metal
  ctx.fillStyle = `rgb(255,${Math.round(f.r * 255)},${Math.round(f.m * 255)})`;
  for (const cc of info.cols) ctx.fillRect(cc * info.cw, info.row * info.ch, info.cw, info.ch);
  const t = new THREE.CanvasTexture(cv); t.flipY = false; t.magFilter = THREE.NearestFilter;
  finishTexCache.set(key, t); return t;
}
function bodyMaterial(model, hex, finish = 'gloss', ex = '') {
  const hi = GFX.level !== 'low', key = model + hex + finish + hi + ex;
  if (!bodyMatCache.has(key)) {
    const f = finishDef(finish), ft = finishTex(model, f);
    const base = { map: paintTexture(model, hex, ex), roughness: 1, metalness: 1, roughnessMap: ft, metalnessMap: ft, side: THREE.DoubleSide };
    let m;
    if (hi) {
      m = new THREE.MeshPhysicalMaterial({ ...base, clearcoat: f.cc, clearcoatRoughness: 0.08, clearcoatMap: ft });
      if (f.ir) { m.iridescence = 1; m.iridescenceMap = ft; m.iridescenceIOR = 1.6; m.iridescenceThicknessRange = f.wide ? [200, 1100] : [250, 520]; }
    } else m = new THREE.MeshStandardMaterial(base);
    m.envMapIntensity = f.m > 0.5 ? 1.7 : 1.15;
    bodyMatCache.set(key, m);
  }
  return bodyMatCache.get(key);
}
const rimMatCache = new Map();
function rimMaterial(model, tint) {
  const key = model + tint;
  if (!rimMatCache.has(key)) {
    const src = paintInfo(model).src;
    rimMatCache.set(key, new THREE.MeshStandardMaterial({ map: src, color: new THREE.Color(tint), roughness: tint === '#ffffff' ? 0.8 : 0.3, metalness: tint === '#ffffff' ? 0 : 0.5 }));
  }
  return rimMatCache.get(key);
}

/* ------------------------------------------------------------------ car factory */
// Builds a car: root (yaw) > lift (y) > [body parts at ride offset, wheels]
function makeCar(model, opts = {}) {
  const g = ASSETS['car:' + model];
  const root = new THREE.Group();
  const holder = new THREE.Group(); root.add(holder);
  const src = g.scene.clone(true);
  const wheels = [], bodyParts = [];
  [...src.children].forEach((ch) => {
    const isWheel = /wheel/.test(ch.name);
    ch.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = !isWheel; } });
    (isWheel ? wheels : bodyParts).push(ch);
    holder.add(ch);
  });
  bodyParts.forEach((p) => { p.userData.y0 = p.position.y; });
  wheels.forEach((w) => { w.userData.y0 = w.position.y; w.userData.s0 = w.scale.clone(); });
  // contact shadow
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 3.2), new THREE.MeshBasicMaterial({ map: TEX.shadow, transparent: true, depthWrite: false, opacity: 0.55 }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.015; sh.renderOrder = 1; root.add(sh);
  const car = { model, root, holder, wheels, bodyParts, glow: null, shadow: sh, spin: 0 };
  root.userData.car = car;
  styleCar(car, opts);
  return car;
}
const _offMats = new WeakMap();
function offsetMat(m) { let o = _offMats.get(m); if (!o) { o = m.clone(); o.polygonOffset = true; o.polygonOffsetFactor = -1; o.polygonOffsetUnits = -2; _offMats.set(m, o); } return o; }
function styleCar(car, o) {
  const paint = o.paint || '#5b8def';
  const bm = bodyMaterial(car.model, paint, o.finish || 'gloss', lookKey(o));
  // parts that sit flush against the body (the garbage truck's bin and arm) get a depth nudge so they don't flicker
  const bmo = /trash|arm/.test(car.bodyParts.map((p) => p.name).join(' ')) ? offsetMat(bm) : bm;
  car.bodyParts.forEach((p) => { const mm = /^(trash|arm)$/.test(p.name) ? bmo : bm; p.traverse((m) => { if (m.isMesh) m.material = mm; }); });
  const rim = RIMS.find((r) => r.id === (o.rims || 'stock')) || RIMS[0];
  const rm = rimMaterial(car.model, rim.tint);
  car.wheels.forEach((w) => w.traverse((m) => { if (m.isMesh) m.material = rm; }));
  const ride = RIDES.find((r) => r.id === (o.ride || 'stock')) || RIDES[1];
  const ws = (ride.id === 'lifted' ? 1.22 : 1) * ((WHEEL_SIZES.find((x) => x.id === o.wsz) || {}).s || 1); // wheel size and ride height both scale the wheels
  car.wheels.forEach((w) => { w.scale.copy(w.userData.s0).multiplyScalar(ws); w.position.y = w.userData.y0 * ws; });
  { const ca = (CAMBERS.find((x) => x.id === o.camber) || CAMBERS[0]).a; // tops of the wheels lean in
    car.wheels.forEach((w) => { w.rotation.order = 'ZYX'; w.userData.cz = (w.position.x > 0 ? 1 : -1) * ca; w.rotation.z = w.userData.cz; }); }
  const lift = ride.y + (car.wheels[0] ? car.wheels[0].userData.y0 * (ws - 1) : 0);
  car.bodyParts.forEach((p) => { p.position.y = p.userData.y0 + lift; });
  const pk = [o.paint, o.livery, o.stripeCol, o.spoiler, o.spoilerCol, o.roof, o.roofCol, o.exhaust, o.bumper, o.bumperCol, o.plate, o.hood, o.hoodCol, o.decal, o.decalCol, o.num, o.lights, o.roofTone].join('|');
  if (car.partsKey !== pk) { car.partsKey = pk; try { buildParts(car, o); } catch (e) { console.warn('parts', e); } }
  if (car.parts) car.parts.position.y = lift;
  if (o.glow) {
    if (!car.glow) {
      car.glow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.6), new THREE.MeshBasicMaterial({ map: TEX.glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      car.glow.rotation.x = -Math.PI / 2; car.glow.position.y = 0.03; car.glow.renderOrder = 2; car.root.add(car.glow);
    }
    car.glow.material.color.set(o.glow); car.glow.visible = true;
  } else if (car.glow) car.glow.visible = false;
}
/* ------------------------------------------------------------------ body parts (spoilers, stripes, roof gear...) */
// Measure each car model once: ray-cast down onto the body to get its height profile, so parts hug the shape.
const shapeCache = {};
const _ray = new THREE.Raycaster();
function carShape(model) {
  if (shapeCache[model]) return shapeCache[model];
  const src = ASSETS['car:' + model].scene; src.updateMatrixWorld(true);
  const meshes = []; src.children.forEach((ch) => { if (!/wheel/.test(ch.name)) ch.traverse((o) => { if (o.isMesh) meshes.push(o); }); });
  const box = new THREE.Box3(); meshes.forEach((m) => box.expandByObject(m));
  const down = new THREE.Vector3(0, -1, 0), o = new THREE.Vector3();
  const topAt = (x, z) => { o.set(x, box.max.y + 2, z); _ray.set(o, down); const h = _ray.intersectObjects(meshes, false)[0]; return h ? h.point.y : null; };
  const back = new THREE.Vector3(0, 0, 1), side = new THREE.Vector3(1, 0, 0);
  const rearAt = (y) => { o.set(0, y, box.min.z - 2); _ray.set(o, back); const h = _ray.intersectObjects(meshes, false)[0]; return h ? h.point.z : box.min.z; };
  const fwd = new THREE.Vector3(0, 0, -1), frontAt = (x, y) => { o.set(x, y, box.max.z + 2); _ray.set(o, fwd); const h = _ray.intersectObjects(meshes, false)[0]; return h ? h.point.z : box.max.z; };
  const sideAt = (y, z) => { o.set(box.min.x - 2, y, z); _ray.set(o, side); const h = _ray.intersectObjects(meshes, false)[0]; return h ? h.point.x : box.min.x; };
  const N = 30, zs = [], tops = [];
  for (let i = 0; i <= N; i++) { const z = box.min.z + 0.03 + (box.max.z - box.min.z - 0.06) * (i / N); zs.push(z); tops.push(topAt(0, z)); }
  let peak = 0; tops.forEach((y, i) => { if (y !== null && y > (tops[peak] ?? -9)) peak = i; });
  // roof: the run of samples near the peak height
  let r0 = peak, r1 = peak; while (r0 > 0 && tops[r0 - 1] !== null && tops[r0 - 1] > tops[peak] - 0.06) r0--; while (r1 < N && tops[r1 + 1] !== null && tops[r1 + 1] > tops[peak] - 0.06) r1++;
  const s = { box, topAt, rearAt, frontAt, sideAt, zs, tops, roofY: tops[peak], roofZ0: zs[r0], roofZ1: zs[r1], W: box.max.x - box.min.x, L: box.max.z - box.min.z, H: box.max.y - box.min.y };
  s.trunkY = topAt(0, box.min.z + 0.18) ?? box.min.y + s.H * 0.5;
  s.rearZ = rearAt(box.min.y + s.H * 0.3);
  s.frontY = topAt(0, box.max.z - 0.15) ?? box.min.y + s.H * 0.4;
  shapeCache[model] = s; return s;
}
const partMatCache = new Map();
function partMat(hex, kind = 'plain') {
  const key = hex + kind;
  if (!partMatCache.has(key)) {
    const chrome = hex === '#d8f0ff', carbon = hex === '#1b1d22';
    partMatCache.set(key, kind === 'light' ? new THREE.MeshStandardMaterial({ color: '#fff7d6', emissive: '#fff1b0', emissiveIntensity: 2.2 })
      : kind === 'lamp' ? new THREE.MeshStandardMaterial({ color: hex, emissive: hex, emissiveIntensity: 2.4, side: THREE.DoubleSide })
      : new THREE.MeshStandardMaterial({ color: hex, roughness: chrome ? 0.12 : carbon ? 0.45 : 0.38, metalness: chrome ? 1 : carbon ? 0.3 : 0.1, envMapIntensity: chrome ? 1.8 : 1 }));
  }
  return partMatCache.get(key);
}
// ribbon that follows the car's top surface along its length, at a fixed x
function stripeGeo(s, x, w, z0 = -Infinity, z1 = Infinity) {
  const pos = [], idx = []; let n = 0;
  s.zs.forEach((z) => {
    if (z < z0 || z > z1) return;
    const y = s.topAt(x, z); if (y === null) return;
    pos.push(x - w / 2, y + 0.012, z, x + w / 2, y + 0.012, z);
    if (n > 0) { const a = (n - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    n++;
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function roofGeo(s) {
  const z0 = s.roofZ0 - 0.04, z1 = s.roofZ1 + 0.04, NX = 8, NZ = 10, pos = [], idx = [];
  for (let j = 0; j <= NZ; j++) {
    const z = z0 + (z1 - z0) * j / NZ, yc = s.topAt(0, z) ?? s.roofY; let xr = 0.05; // how far out the roof itself goes at this point, so the skin never drapes over the windows
    for (let x = 0.05; x < s.W * 0.5; x += 0.02) { const y = s.topAt(x, z); if (y === null || y < yc - 0.06) break; xr = x; }
    for (let i = 0; i <= NX; i++) { const x = -xr + 2 * xr * i / NX; const y = s.topAt(x, z); pos.push(x, (y === null ? yc : y) + 0.01, z); }
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function sideStripeGeo(s, sideSign, y, h) {
  const pos = [], idx = []; let n = 0;
  s.zs.forEach((z, i) => {
    if (i < 2 || i > s.zs.length - 3) return;
    const x = sideSign < 0 ? s.sideAt(y, z) - 0.012 : -s.sideAt(y, z) + 0.012; // models are symmetric
    pos.push(x, y - h / 2, z, x, y + h / 2, z);
    if (n > 0) { const a = (n - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    n++;
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const plateTexCache = new Map();
function plateTex(text) {
  if (plateTexCache.has(text)) return plateTexCache.get(text);
  const t = canvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#fbfaf3'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2d3a8c'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#2d3a8c'; g.font = '700 18px Nunito, sans-serif'; g.textAlign = 'center'; g.fillText('LUGNUT LANE', w / 2, 30);
    g.fillStyle = '#1f2633'; g.font = '400 54px Bungee, Impact, sans-serif'; g.fillText(text, w / 2, 98, w - 30);
  });
  plateTexCache.set(text, t); return t;
}
// side decals: painted textures on a ribbon that follows the car's side
const decalTexCache = new Map(), decalMatCache = new Map();
function decalTex(kind, col, txt = '') {
  const key = kind + col + txt; if (decalTexCache.has(key)) return decalTexCache.get(key);
  const sq = kind === 'num', t = canvasTex(sq ? 256 : 1024, sq ? 256 : 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    if (kind === 'num') { g.fillStyle = col; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, Math.PI * 2); g.fill(); g.lineWidth = 12; g.strokeStyle = '#1b1d22'; g.stroke(); g.fillStyle = '#1b1d22'; g.font = '400 132px Bungee, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 8, w * 0.8); }
    if (kind === 'checker') { const n = 24, c2 = Math.round(h / 2); for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#1b1d22' : col; g.fillRect(i * w / n, j * c2, w / n + 1, c2 + 1); } }
    if (kind === 'flames') { // tongues of flame that start at the front (right edge) and lick back
      const grd = g.createLinearGradient(w, 0, 0, 0); grd.addColorStop(0, '#ffe066'); grd.addColorStop(0.35, col); grd.addColorStop(1, col); g.fillStyle = grd;
      for (let k = 0; k < 5; k++) { const y = h * (0.2 + k * 0.15), len = w * (0.55 + 0.4 * Math.sin(k * 2.1 + 1) ** 2), th = h * 0.2; g.beginPath(); g.moveTo(w, y - th); g.bezierCurveTo(w - len * 0.4, y - th * 1.3, w - len * 0.7, y + th * 0.2, w - len, y - th * 0.4); g.bezierCurveTo(w - len * 0.6, y + th * 0.9, w - len * 0.3, y + th * 0.6, w, y + th); g.closePath(); g.fill(); }
      g.lineWidth = 6; g.strokeStyle = 'rgba(27,29,34,.6)'; g.stroke();
    }
    if (kind === 'bolt') { g.fillStyle = col; g.strokeStyle = '#1b1d22'; g.lineWidth = 10; g.beginPath(); g.moveTo(w * 0.02, h * 0.62); g.lineTo(w * 0.5, h * 0.3); g.lineTo(w * 0.48, h * 0.52); g.lineTo(w * 0.98, h * 0.18); g.lineTo(w * 0.55, h * 0.75); g.lineTo(w * 0.57, h * 0.5); g.closePath(); g.fill(); g.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; decalTexCache.set(key, t); return t;
}
function decalMat(tex) { let m = decalMatCache.get(tex); if (!m) { m = new THREE.MeshStandardMaterial({ map: tex, transparent: true, alphaTest: 0.05, roughness: 0.45, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, depthWrite: false }); decalMatCache.set(tex, m); } return m; }
function decalGeo(s, sideSign, y, h, z0, z1) {
  const pos = [], uv = [], idx = []; let n = 0; const N = 24;
  for (let i = 0; i <= N; i++) {
    const z = z0 + (z1 - z0) * (i / N), u = i / N;
    for (const [dy, v] of [[-h / 2, 0], [h / 2, 1]]) { const xs = s.sideAt(y + dy, z); pos.push(sideSign < 0 ? xs - 0.014 : -xs + 0.014, y + dy, z); uv.push(u, v); }
    if (n > 0) { const a = (n - 1) * 2; if (sideSign < 0) idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    n++;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function buildParts(car, o) {
  if (car.parts) { car.holder.remove(car.parts); car.parts.traverse((m) => { if (m.isMesh && m.geometry) { m.geometry.dispose(); if (m.userData.own) m.material.dispose(); } }); car.parts = null; }
  const want = ['livery', 'spoiler', 'roof', 'exhaust', 'bumper', 'hood', 'decal', 'lights'].some((k) => o[k] && o[k] !== 'none') || o.plate || o.roofTone;
  if (!want) return;
  const s = carShape(car.model), grp = new THREE.Group(); car.parts = grp; car.holder.add(grp);
  const paint = o.paint || '#5b8def', pc = (k) => (o[k] && o[k] !== 'body' ? o[k] : paint);
  const add = (geo, mat, x, y, z, own = false) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.userData.own = own; grp.add(m); return m; };
  const B = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const W = s.W, L = s.L, bx = s.box;
  // two-tone roof: a painted skin that follows the roof's curve side to side and front to back
  if (o.roofTone) { const g = roofGeo(s); if (g) add(g, new THREE.MeshStandardMaterial({ color: o.roofTone, roughness: 0.35, metalness: 0.1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }), 0, 0, 0, true); }
  // liveries
  const sm = new THREE.MeshStandardMaterial({ color: o.stripeCol || '#f5f5f5', roughness: 0.4, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
  if (o.livery === 'twin') { for (const x of [-W * 0.11, W * 0.11]) add(stripeGeo(s, x, W * 0.12), sm, 0, 0, 0, true); }
  if (o.livery === 'center') add(stripeGeo(s, 0, W * 0.22), sm, 0, 0, 0, true);
  if (o.livery === 'offset') { add(stripeGeo(s, W * 0.18, W * 0.16), sm, 0, 0, 0, true); add(stripeGeo(s, W * 0.31, W * 0.05), sm, 0, 0, 0, true); }
  if (o.livery === 'side') { const y = bx.min.y + s.H * 0.38; add(sideStripeGeo(s, -1, y, s.H * 0.09), sm, 0, 0, 0, true); add(sideStripeGeo(s, 1, y, s.H * 0.09), sm, 0, 0, 0, true); }
  // spoilers
  const spm = partMat(pc('spoilerCol')), zr = bx.min.z + 0.12;
  if (o.spoiler === 'lip') { const m = add(B(W * 0.8, 0.06, 0.22), spm, 0, s.trunkY + 0.04, zr + 0.04); m.rotation.x = -0.35; }
  if (o.spoiler === 'gt' || o.spoiler === 'big') {
    const big = o.spoiler === 'big', ph = big ? 0.42 : 0.22, wy = s.trunkY + ph;
    for (const x of [-W * 0.28, W * 0.28]) add(B(0.05, ph, 0.12), spm, x, s.trunkY + ph / 2, zr + 0.05);
    const wing = add(B(W * (big ? 1.02 : 0.88), 0.05, big ? 0.38 : 0.28), spm, 0, wy, zr); wing.rotation.x = -0.12;
    if (big) for (const x of [-W * 0.51, W * 0.51]) add(B(0.03, 0.2, 0.42), spm, x, wy + 0.02, zr);
  }
  // roof
  const rz = (s.roofZ0 + s.roofZ1) / 2, rl = Math.max(0.35, s.roofZ1 - s.roofZ0), ry = s.roofY, rm = partMat(pc('roofCol'));
  if (o.roof === 'rack') {
    const bar = partMat('#2b2f38');
    for (const x of [-W * 0.32, W * 0.32]) add(B(0.05, 0.05, rl * 0.95), bar, x, ry + 0.08, rz);
    for (const z of [-rl * 0.35, 0, rl * 0.35]) add(B(W * 0.68, 0.04, 0.05), bar, 0, ry + 0.1, rz + z);
    for (const x of [-W * 0.32, W * 0.32]) for (const z of [-rl * 0.42, rl * 0.42]) add(B(0.05, 0.08, 0.05), bar, x, ry + 0.04, rz + z);
  }
  if (o.roof === 'box') { const m = add(new THREE.CapsuleGeometry(0.16, rl * 0.7, 4, 10), rm, 0, ry + 0.17, rz); m.rotation.x = Math.PI / 2; m.scale.set(W * 0.4 / 0.16 / 2.2, 1, 0.75); }
  if (o.roof === 'lights') {
    add(B(W * 0.78, 0.09, 0.12), partMat('#1b1d22'), 0, ry + 0.07, s.roofZ1 - 0.06);
    for (let k = 0; k < 4; k++) add(B(W * 0.15, 0.06, 0.02), partMat('', 'light'), -W * 0.29 + k * W * 0.193, ry + 0.07, s.roofZ1 + 0.005);
  }
  if (o.roof === 'scoop') { const m = add(B(W * 0.32, 0.12, rl * 0.5), rm, 0, ry + 0.06, s.roofZ1 - rl * 0.3); add(B(W * 0.24, 0.07, 0.02), partMat('#1b1d22'), 0, ry + 0.07, s.roofZ1 - rl * 0.05); m.userData.k = 1; }
  // exhaust
  const ex = partMat('#d8f0ff'), ey = bx.min.y + Math.min(0.16, s.H * 0.15) + 0.05, ez = s.rearZ - 0.04;
  const tip = (x, r) => { const m = add(new THREE.CylinderGeometry(r, r, 0.22, 14), ex, x, ey, ez); m.rotation.x = Math.PI / 2; add(new THREE.CircleGeometry(r * 0.75, 14), partMat('#111'), x, ey, ez - 0.111).rotation.y = Math.PI; };
  if (o.exhaust === 'dual') { tip(-W * 0.3, 0.05); tip(W * 0.3, 0.05); }
  if (o.exhaust === 'quad') for (const x of [-W * 0.34, -W * 0.22, W * 0.22, W * 0.34]) tip(x, 0.045);
  if (o.exhaust === 'cannon') tip(0, 0.1);
  // bumpers
  const bm = partMat(pc('bumperCol')), fz = bx.max.z;
  if (o.bumper === 'splitter') add(B(W * 0.98, 0.03, 0.16), partMat('#1b1d22'), 0, bx.min.y + 0.1, fz - 0.02);
  if (o.bumper === 'bull') { const bb = partMat('#2b2f38'); for (const x of [-W * 0.25, W * 0.25]) add(B(0.05, s.H * 0.35, 0.05), bb, x, bx.min.y + s.H * 0.3, fz + 0.06); add(B(W * 0.62, 0.05, 0.05), bb, 0, bx.min.y + s.H * 0.45, fz + 0.06); add(B(W * 0.62, 0.05, 0.05), bb, 0, bx.min.y + s.H * 0.22, fz + 0.06); }
  if (o.bumper === 'skirts') for (const sg of [-1, 1]) add(B(0.05, 0.08, L * 0.5), bm, sg * (W / 2 + 0.005), bx.min.y + 0.12, (bx.min.z + bx.max.z) / 2);
  // hood: a group laid along the hood's slope, between the windshield and the nose
  if (o.hood && o.hood !== 'none') {
    const zF1 = bx.max.z - 0.14, zF0 = s.roofZ1 + (zF1 - s.roofZ1) * 0.42, y0 = s.topAt(0, zF0), y1 = s.topAt(0, zF1);
    if (y0 !== null && y1 !== null) {
      const hl = zF1 - zF0, hg = new THREE.Group(); hg.position.set(0, (y0 + y1) / 2, (zF0 + zF1) / 2); hg.rotation.x = Math.atan2(y0 - y1, hl); grp.add(hg);
      const hm = partMat(pc('hoodCol')), dk = partMat('#1b1d22'), ch = partMat('#d8f0ff');
      const h = (geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; hg.add(q); return q; };
      if (o.hood === 'vents') for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) h(B(W * 0.16, 0.025, 0.05), dk, sx * W * 0.2, 0.012, -hl * 0.12 + k * 0.09);
      if (o.hood === 'scoop') { h(B(W * 0.3, 0.1, hl * 0.42), hm, 0, 0.05, -hl * 0.05); h(B(W * 0.24, 0.065, 0.02), dk, 0, 0.055, hl * 0.165); }
      if (o.hood === 'bulge') { h(B(W * 0.42, 0.06, hl * 0.82), hm, 0, 0.03, 0); h(B(W * 0.3, 0.035, hl * 0.6), hm, 0, 0.07, -hl * 0.05); }
      if (o.hood === 'blower') {
        h(B(W * 0.3, 0.16, hl * 0.36), ch, 0, 0.08, -hl * 0.1);
        for (let k = 0; k < 5; k++) h(B(W * 0.31, 0.015, 0.012), dk, 0, 0.165, -hl * 0.24 + k * hl * 0.07);
        h(B(W * 0.22, 0.12, 0.16), dk, 0, 0.22, -hl * 0.14); h(B(W * 0.2, 0.06, 0.02), partMat('#ff5a36'), 0, 0.25, -hl * 0.06);
      }
    }
  }
  // decals on the sides: a ribbon that hugs each side, with a painted texture
  if (o.decal && o.decal !== 'none') {
    const dc = o.decalCol || (o.decal === 'flames' ? '#ff8a2b' : '#f5f5f5'), sideY = bx.min.y + s.H * 0.4;
    if (o.decal === 'num') {
      const tex = decalTex('num', dc, String(o.num || 7)), sz = Math.min(s.H * 0.36, 0.42), z = (s.roofZ0 + s.roofZ1) / 2;
      for (const sg of [-1, 1]) { const x = sg < 0 ? s.sideAt(sideY, z) - 0.014 : -s.sideAt(sideY, z) + 0.014; const m = add(new THREE.PlaneGeometry(sz, sz), decalMat(tex), x, sideY, z); m.rotation.y = sg < 0 ? -Math.PI / 2 : Math.PI / 2; }
    } else {
      const tex = decalTex(o.decal, dc), z0 = o.decal === 'checker' ? bx.min.z + L * 0.12 : o.decal === 'flames' ? bx.min.z + L * 0.3 : bx.min.z + L * 0.38, z1 = bx.max.z - L * 0.08, h0 = o.decal === 'checker' ? s.H * 0.11 : o.decal === 'flames' ? s.H * 0.3 : s.H * 0.24;
      for (const sg of [-1, 1]) add(decalGeo(s, sg, sideY, h0, z0, z1), decalMat(tex), 0, 0, 0);
    }
  }
  // light kits on the nose, set on the actual front surface at their height
  if (o.lights && o.lights !== 'none') {
    const fz = (x, y) => s.frontAt(x, y) + 0.012;
    if (o.lights === 'fog') for (const sx of [-1, 1]) { const y = bx.min.y + Math.min(0.2, s.H * 0.2); add(new THREE.CircleGeometry(0.055, 14), partMat('#ffd84a', 'lamp'), sx * W * 0.3, y, fz(sx * W * 0.3, y)); }
    if (o.lights === 'halo') for (const sx of [-1, 1]) { const y = bx.min.y + s.H * 0.42; add(new THREE.TorusGeometry(0.07, 0.014, 8, 20), partMat('#e8f6ff', 'lamp'), sx * W * 0.31, y, fz(sx * W * 0.31, y)); }
    if (o.lights === 'led') { const y = bx.min.y + s.H * 0.3, z = Math.max(fz(-W * 0.28, y), fz(0, y), fz(W * 0.28, y)); add(B(W * 0.6, 0.03, 0.025), partMat('#3fa8ff', 'lamp'), 0, y, z); }
  }
  // plate
  if (o.plate) { const pl = add(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshStandardMaterial({ map: plateTex(o.plate), roughness: 0.5 }), 0, bx.min.y + s.H * 0.3, s.rearZ - 0.012, true); pl.rotation.y = Math.PI; pl.castShadow = false; }
}

// take a car out of the world and free what it alone owns (its shadow, glow and add-on parts). The body and wheels
// share their geometry with the loaded model, so those stay.
function disposeCar(car) {
  if (!car) return; if (car.root.parent) car.root.parent.remove(car.root);
  if (car.freed) return; car.freed = true;
  if (car.shadow) { car.shadow.geometry.dispose(); car.shadow.material.dispose(); }
  if (car.glow) { car.glow.geometry.dispose(); car.glow.material.dispose(); }
  if (car.parts) car.parts.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); if (m.userData.own) m.material.dispose(); } });
}

/* ------------------------------------------------------------------ characters: toy mechanics, built from shapes */
const mixers = new Set();
const mechs = new Set();
const toolLevel = () => (upg('speed') >= 3 ? 2 : upg('speed') >= 1 ? 1 : 0); // tire iron -> impact gun -> pro impact gun
const hasLift = () => upg('speed') >= 2;
const TOOL_NAMES = ['tire iron', 'impact gun', 'pro impact gun'];
function makeTool(lv) {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: '#b9c0c9', metalness: 0.8, roughness: 0.3 });
  if (lv === 0) { // X-shaped tire iron
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.46, 6), steel); a.rotation.z = Math.PI / 4;
    const b = a.clone(); b.rotation.z = -Math.PI / 4; g.add(a, b);
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([x, y]) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 6), steel); s.position.set(x * 0.16, y * 0.16, 0); s.rotation.x = Math.PI / 2; g.add(s); });
    g.rotation.y = Math.PI / 2; g.position.set(0, -0.04, 0.06);
  } else {
    const body = new THREE.MeshStandardMaterial({ color: lv === 2 ? '#e8322a' : '#ffc21a', roughness: 0.45 });
    const blk = new THREE.MeshStandardMaterial({ color: '#22252b', roughness: 0.6 });
    const k = lv === 2 ? 1.15 : 1;
    const main = new THREE.Mesh(new THREE.BoxGeometry(0.1 * k, 0.12 * k, 0.24 * k), body); main.position.set(0, 0.06, 0.08);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.07 * k, 0.17 * k, 0.08 * k), blk); grip.position.set(0, -0.04, 0.0);
    const anvil = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.1, 8), steel); anvil.rotation.x = Math.PI / 2; anvil.position.set(0, 0.06, 0.24 * k);
    g.add(main, grip, anvil);
    if (lv === 2) { const strip = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.02, 0.16), new THREE.MeshStandardMaterial({ color: '#3cc8ff', emissive: '#3cc8ff', emissiveIntensity: 1.5 })); strip.position.set(0, 0.125, 0.08); g.add(strip); }
  }
  return g;
}
const CHAR_MODELS = ['male-a', 'male-b', 'male-c', 'male-d', 'male-e', 'male-f', 'female-a', 'female-b', 'female-c', 'female-d', 'female-e', 'female-f'].map((s) => 'character-' + s);
// Kenney "Mini Characters" (CC0, kenney.nl): real skinned models with walk, idle, work and cheer animations
const K_SCALE = 2.55;
function kBuild(ch, model, scale) { // put a Kenney Mini Character (CC0) model inside ch.obj, replacing any earlier one
  const gl = ASSETS['chr:' + model]; if (!gl) return false;
  if (ch.root) { freeKParts(ch); ch.obj.remove(ch.root); }
  const root = SkeletonUtils.clone(gl.scene); const rs = K_SCALE * scale / 2.25; root.scale.setScalar(rs);
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
  ch.obj.add(root); ch.root = root; ch.model = model;
  ch.bones = {}; ch.posed = false; ch.clipName = ''; ['torso', 'arm-left', 'arm-right', 'head'].forEach((n) => { const b = root.getObjectByName(n); if (b) ch.bones[n] = { o: b, q: b.quaternion.clone() }; });
  ch.mixer = new THREE.AnimationMixer(root); ch.clips = {}; (gl.animations || []).forEach((a) => (ch.clips[a.name] = a));
  const armR = root.getObjectByName('arm-right') || root;
  ch.hand = new THREE.Group(); ch.hand.position.set(-0.02, -0.15, 0.03); ch.hand.scale.setScalar(1 / K_SCALE); armR.add(ch.hand);
  const lv = ch.toolLv; ch.tool = null; ch.toolLv = -1; ch.setTool(lv >= 0 ? lv : toolLevel());
  if (ch.look) addHat(ch, ch.look);
  const cur = ch.cur || 'idle'; ch.cur = ''; ch.act = null; ch.play(cur === 'interact-right' || cur === 'walk' || cur === 'emote-yes' ? cur : 'idle'); ch.mixer.update(Math.random() * 1.3);
  return true;
}
// a hat in the worker's own color, so two workers never look the same: a cap, a beanie or a headband
const HAT_KINDS = ['cap', 'beanie', 'band', 'cap', 'none'];
function lookFor(w) { if (!w) return null; const b = bodyLook(w); if (w.id === 'dex') return { hat: 'none', ...b }; return { hat: HAT_KINDS[Math.floor((w.r || 0) * HAT_KINDS.length) % HAT_KINDS.length], c: w.hatC || w.color || '#2d6cdf', ...b }; }
/* every worker has their own build (Dec 12, Jordan: "a three-foot-tall guy, and really, really fat, like 400 pounds ... a really, really tall guy,
   like 8'10", and super skinny"). Height in inches and weight in pounds, rolled once from the worker's id and kept in the save. */
const BODY_H = [36, 106], BODY_W = [40, 400], BASE_IN = 66.6; // the model stands about 5'6" at normal size (0.3 units a foot)
function rollBody(id) {
  let h = 2166136261; for (const c of String(id) + '#body') h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const r = () => { h = (Math.imul(h, 1103515245) + 12345) >>> 0; return (h >>> 8) / 16777216; };
  const tri = (a, b) => a + (b - a) * (r() + r()) / 2;
  const a = r(); let ht;
  if (a < 0.08) ht = tri(36, 50); else if (a < 0.25) ht = tri(50, 62); else if (a < 0.68) ht = tri(62, 76); else if (a < 0.88) ht = tri(76, 88); else ht = tri(86, 106);
  ht = Math.round(ht);
  const b = r(); let wt;
  if (b < 0.05) wt = tri(330, 400); // the big guys
  else { const bmi = ht > 86 && b < 0.75 ? tri(12, 17) : b < 0.12 ? tri(13, 17.5) : b < 0.6 ? tri(19, 26) : b < 0.88 ? tri(26, 36) : tri(36, 52); wt = bmi * ht * ht / 703; }
  return { ht, wt: clamp(Math.round(wt), BODY_W[0], BODY_W[1]) };
}
function bodyOf(w) { const ok = w && Number.isFinite(w.ht) && Number.isFinite(w.wt); return ok ? { ht: w.ht, wt: w.wt } : rollBody(w ? w.id : 'x'); }
function bodyLook(w) { const { ht, wt } = bodyOf(w), bmi = 703 * wt / (ht * ht); return { hs: ht / BASE_IN, f: clamp(Math.sqrt(bmi / 22), 0.66, 2.3) }; }
const ftIn = (n) => `${Math.floor(n / 12)}'${n % 12}"`;
function addHat(ch, look) {
  if (!look || look.hat === 'none' || !ch.root) return;
  const hm = ch.root.getObjectByName('head-mesh'); if (!hm || !hm.geometry) return;
  hm.geometry.computeBoundingBox(); const bb = hm.geometry.boundingBox, w = bb.max.x - bb.min.x, top = bb.max.y, cz = (bb.max.z + bb.min.z) / 2, cx = (bb.max.x + bb.min.x) / 2;
  const m = new THREE.MeshStandardMaterial({ color: look.c, roughness: 0.7 }), dark = new THREE.MeshStandardMaterial({ color: new THREE.Color(look.c).multiplyScalar(0.7), roughness: 0.7 });
  const g = new THREE.Group(); g.name = 'hat'; g.position.set(cx, top - w * 0.2, cz); g.scale.setScalar(0.86);
  const add = (geo, mat, x, y, z) => { const me = new THREE.Mesh(geo, mat); me.position.set(x, y, z); me.castShadow = true; g.add(me); return me; };
  if (look.hat === 'cap') { const d = add(new THREE.SphereGeometry(w * 0.56, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0, 0); d.scale.set(1, 0.62, 1.05); const b = add(new THREE.CylinderGeometry(w * 0.42, w * 0.42, w * 0.05, 16, 1, false, -Math.PI / 2, Math.PI), dark, 0, w * 0.01, w * 0.38); b.scale.set(1, 1, 0.95); }
  else if (look.hat === 'beanie') { const d = add(new THREE.SphereGeometry(w * 0.58, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), m, 0, 0, 0); d.scale.set(1, 0.95, 1); add(new THREE.TorusGeometry(w * 0.55, w * 0.07, 6, 18), dark, 0, w * 0.03, 0).rotation.x = Math.PI / 2; add(new THREE.SphereGeometry(w * 0.13, 8, 6), dark, 0, w * 0.56, 0); }
  else if (look.hat === 'band') { add(new THREE.TorusGeometry(w * 0.55, w * 0.075, 6, 20), m, 0, -w * 0.12, 0).rotation.x = Math.PI / 2; }
  hm.add(g);
}
// free what one worker owns (the tool in their hand, their hat, their animation cache). The body is shared with the loaded model.
function freeOwned(o) { if (!o) return; o.traverse((m) => { if (m.isMesh) { m.geometry.dispose(); (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose()); } }); }
function freeKParts(ch) { freeOwned(ch.tool); ch.tool = null; if (ch.root) { freeOwned(ch.root.getObjectByName('hat')); if (ch.mixer) { ch.mixer.stopAllAction(); ch.mixer.uncacheRoot(ch.root); } } }
function freeChar(ch) {
  if (!ch) return; if (ch.obj.parent) ch.obj.parent.remove(ch.obj); mechs.delete(ch);
  if (ch.freed) return; ch.freed = true;
  if (ch.kenney) freeKParts(ch); else freeOwned(ch.obj);
}
// simple, readable work moves, one per kind of job: nobody hits the car
const JOB_POSE = { tires: 'wheel', brakes: 'wheel', oil: 'under', exhaust: 'under', wash: 'wipe', fresh: 'wipe', detail: 'wipe', paint: 'spray', turbo: 'hood', rebuild: 'hood', jet: 'hood', hybrid: 'hood', restore: 'hood', biturbo: 'hood', rocket: 'hood' };
const _pq = new THREE.Quaternion(), _pe = new THREE.Euler(), _pv = new THREE.Vector3();
function poseKind(ch) { const k = ch.jobKind || 'wheel'; return ch.workUp && (k === 'wheel' || k === 'under') ? 'up' : k; }
function workBase(ch) { const k = poseKind(ch); return k === 'wheel' || k === 'under' ? 'crouch' : 'idle'; }
// the mixer only writes a bone when its value changes, so a held pose would keep tilting further each frame: undo last frame's tilt first
function untilt(ch) { for (const n in ch.bones) { const b = ch.bones[n]; if (b.tilted) { b.o.quaternion.copy(b.pre); b.tilted = false; } } }
function unpose(ch) { ch.posed = false; for (const n in ch.bones) { ch.bones[n].o.quaternion.copy(ch.bones[n].q); ch.bones[n].tilted = false; } }
function workPose(ch, dt) {
  const B = ch.bones; if (!B || !B.torso || !B['arm-right']) return;
  if (ch.clipName !== workBase(ch)) ch.base(workBase(ch));
  ch.posed = true; ch.wt = (ch.wt || 0) + dt; const t = ch.wt, k = poseKind(ch), sw = ch.work.swing || 0, pump = ch.work.pump || 0;
  const arm = (n, x, y, z) => { const b = B[n]; if (b) b.o.quaternion.copy(b.q).multiply(_pq.setFromEuler(_pe.set(x, y, z))); };
  const tilt = (n, x, y = 0) => { const b = B[n]; if (!b) return; (b.pre || (b.pre = new THREE.Quaternion())).copy(b.o.quaternion); b.tilted = true; b.o.quaternion.multiply(_pq.setFromEuler(_pe.set(x, y, 0))); };
  const gun = ch.toolLv >= 1, c = Math.sin(t * 7), s2 = Math.cos(t * 7);
  if (k === 'wheel' || k === 'under') {
    const low = k === 'under';
    tilt('torso', low ? 0.5 : 0.22); tilt('head', low ? 0.3 : 0.18);
    if (pump) arm('arm-right', -0.55 - (0.5 + 0.5 * Math.sin(t * 5)) * 0.45, 0, 0.05);
    else if (sw && gun) arm('arm-right', (low ? -1.45 : -1.2) + Math.sin(t * 55) * 0.02, 0, 0.04);
    else if (sw) arm('arm-right', (low ? -1.45 : -1.15) + c * 0.16, 0, s2 * 0.16);
    else arm('arm-right', low ? -1.4 : -1.3, 0, 0.12);
    arm('arm-left', low ? -1.3 : -1.0, 0, sw ? -0.15 : -0.12);
  } else if (k === 'up') { // under a car up on the lift: both hands overhead
    tilt('head', -0.35);
    if (sw && gun) arm('arm-right', -2.75 + Math.sin(t * 55) * 0.02, 0, 0.05); else arm('arm-right', -2.7 + (sw ? c * 0.12 : 0), 0, sw ? s2 * 0.12 : 0.05);
    arm('arm-left', -2.6, 0, -0.1);
  } else if (k === 'hood') { // leaning in over the engine
    tilt('torso', 0.55); tilt('head', 0.2);
    arm('arm-right', -1.45 + (sw && !gun ? c * 0.12 : 0), 0, sw && !gun ? s2 * 0.12 : 0.05); arm('arm-left', -1.35, 0, -0.08);
  } else if (k === 'wipe') { // slow circles with a cloth
    tilt('torso', 0.12);
    arm('arm-right', -1.15 + Math.sin(t * 3.6) * 0.25, 0, Math.cos(t * 3.6) * 0.3); arm('arm-left', -0.25, 0, -0.1);
  } else { // spray: arm held out, sweeping side to side
    tilt('torso', 0.08, Math.sin(t * 1.6) * 0.35);
    arm('arm-right', -1.35, 0, 0.05); arm('arm-left', -0.3, 0, -0.1);
  }
  // an impact gun throws a few small sparks while it runs
  if (gun && sw && (k === 'wheel' || k === 'under' || k === 'up') && ch.tool && Math.random() < dt * 2.5 && ch.obj.parent && !ch.noFx) { ch.tool.getWorldPosition(_pv); emit(_pv.clone(), 'spark'); }
}
function makeKChar(model, scale, look) {
  const want = model, have = ASSETS['chr:' + want] ? want : ASSETS['chr:character-male-a'] ? 'character-male-a' : null; if (!have) return null;
  const obj = new THREE.Group();
  const ch = { obj, kenney: true, mixer: null, clips: {}, hand: null, tool: null, toolLv: -1, cur: '', work: { swing: 0, pump: 0 }, yesT: 0, act: null, look };
  const MAP = { idle: 'idle', walk: 'walk', 'interact-right': 'interact-right', 'emote-yes': 'emote-yes', sit: 'sit' };
  // 'interact-right' is the work state: a calm base pose (standing or crouched) that workPose() moves by hand each frame
  ch.base = (clipName) => {
    const clip = ch.clips[clipName] || ch.clips.idle; if (!clip || ch.clipName === clip.name) return;
    const a = ch.mixer.clipAction(clip); a.reset(); a.timeScale = 1; a.setLoop(THREE.LoopRepeat, Infinity); a.enabled = true;
    if (ch.act) a.crossFadeFrom(ch.act, 0.25, false); a.play(); ch.act = a; ch.clipName = clip.name;
  };
  ch.play = (name) => {
    const work = name === 'interact-right';
    const clip = work ? (ch.clips[workBase(ch)] || ch.clips.idle) : (ch.clips[MAP[name] || 'idle'] || ch.clips.idle); if (!clip) return;
    const logical = work ? 'interact-right' : clip.name; if (ch.cur === logical) return;
    ch.base(clip.name); ch.cur = logical;
    if (clip.name === 'emote-yes') ch.yesT = 1.4;
  };
  ch.setTool = (lv) => { if (ch.toolLv === lv || !ch.hand) return; if (ch.tool) { ch.hand.remove(ch.tool); freeOwned(ch.tool); } ch.tool = makeTool(lv); ch.hand.add(ch.tool); ch.toolLv = lv; };
  kBuild(ch, have, scale);
  if (have !== want) need(['chr:' + want]).then(() => { if (ASSETS['chr:' + want]) kBuild(ch, want, scale); }); // the real look loads in a moment
  mechs.add(ch);
  return ch;
}
/* ---- cartoon workers: a hand-built figure with real joints (hips, knees, elbows, neck), drawn in the same
   cel-shaded style as the cars, and moved by smooth hand-made animation instead of the old blocky mini figures */
const TOON_LOOKS = {
  'character-male-a': { skin: '#f1c7a1', hair: 'short', hc: '#3b2a1e' },
  'character-male-b': { skin: '#c98d63', hair: 'spiky', hc: '#1f1a17' },
  'character-male-c': { skin: '#8d5b3e', hair: 'buzz', hc: '#18120f' },
  'character-male-d': { skin: '#f3d3b5', hair: 'curly', hc: '#a8582b' },
  'character-male-e': { skin: '#e0ac84', hair: 'short', hc: '#d9b45a', beard: true },
  'character-male-f': { skin: '#6b4430', hair: 'curly', hc: '#121010' },
  'character-female-a': { skin: '#f3cfb0', hair: 'ponytail', hc: '#6b3d22', fem: true },
  'character-female-b': { skin: '#a96f4b', hair: 'bun', hc: '#1d1614', fem: true },
  'character-female-c': { skin: '#e8b58e', hair: 'bob', hc: '#c43d2f', fem: true },
  'character-female-d': { skin: '#7a4b33', hair: 'curlyLong', hc: '#1a1210', fem: true },
  'character-female-e': { skin: '#f5d9c0', hair: 'long', hc: '#e3c26a', fem: true },
  'character-female-f': { skin: '#d79a72', hair: 'ponytail', hc: '#2c1f3a', fem: true },
};
function makeToonChar(model, scale = 2, color = '#2d6cdf', look = null) {
  const L = TOON_LOOKS[model] || TOON_LOOKS['character-male-a'], fem = !!L.fem;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
  const suit = M(color), suitD = M(new THREE.Color(color).multiplyScalar(0.62).getStyle()), skin = M(L.skin), skinD = M(new THREE.Color(L.skin).multiplyScalar(0.85).getStyle());
  const hairM = M(L.hc, { roughness: 0.8 }), glove = M('#3a3f4a'), boot = M('#2a2420'), white = M('#ffffff', { roughness: 0.5 }), ink = M('#1f2633', { roughness: 0.4 });
  const add = (geo, m, x, y, z, par, sx = 1, sy = 1, sz = 1) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.scale.set(sx, sy, sz); me.castShadow = true; par.add(me); return me; };
  const G = (name, x, y, z, par) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); par.add(g); return g; };
  const cap = (r, len) => new THREE.CapsuleGeometry(r, len, 5, 12);
  const obj = new THREE.Group(), root = G('root', 0, 0, 0, obj);
  const sw = fem ? 0.9 : 1; // shoulder width
  const f = look && look.f ? look.f : 1, hs = look && look.hs ? look.hs : 1, fa = Math.sqrt(f), fo = 1 + (f - 1) * 0.8; // build: f is how wide, hs how tall
  const u = Math.pow(hs, 0.6), kH = Math.pow(hs, 0.3) / u, kL = clamp((hs * 1.61 / u - 0.44 - 0.33 * kH) / 0.84, 0.45, 1.7), kA = Math.pow(kL, 0.6); // whole-body scale, head, legs, arms
  // hips and legs
  const hips = G('hips', 0, 0.14 + 0.7 * kL, 0, root);
  add(cap(0.14, 0.05), suit, 0, 0, 0, hips, 1.18 * sw * f, 1, 0.86 * f);
  add(new THREE.CylinderGeometry(0.168 * sw, 0.168 * sw, 0.05, 18), suitD, 0, 0.08, 0, hips, f, 1, 0.82 * f);
  add(new THREE.BoxGeometry(0.06, 0.045, 0.02), M('#ffd23f', { metalness: 0.4, roughness: 0.35 }), 0, 0.08, 0.14 * f, hips);
  const leg = (sd) => {
    const th = G(sd < 0 ? 'thigh-left' : 'thigh-right', sd * 0.088 * (1 + (f - 1) * 0.7), -0.03, 0, hips);
    add(cap(0.074, 0.22), suit, 0, -0.17 * kL, 0, th, f ** 0.75, kL, f ** 0.75);
    const kn = G('knee', 0, -0.37 * kL, 0, th);
    add(cap(0.066, 0.22), suit, 0, -0.16 * kL, 0, kn, fa, kL, fa);
    add(cap(0.07, 0.1), boot, 0, -0.33 * kL, 0.045, kn, 1.05, 0.62, 1.35);
    return { th, kn };
  };
  const lg = leg(-1), rg = leg(1);
  // body
  const torso = G('torso', 0, 0.1, 0, hips);
  add(cap(0.165, 0.17), suit, 0, 0.19, 0, torso, 1.2 * sw * f, 1, 0.82 * f * (f > 1.3 ? 1.08 : 1));
  if (f > 1.2) add(new THREE.SphereGeometry(0.17, 20, 14), suit, 0, 0.1, 0.03 + 0.05 * f, torso, 1.05 * f, 0.9 + 0.12 * f, 0.85 * f); // a big round belly
  add(new THREE.BoxGeometry(0.2 * sw, 0.15, 0.03), suitD, 0, 0.2, f > 1.2 ? 0.2 + 0.08 * f : 0.13 * f, torso); // bib pocket
  add(new THREE.BoxGeometry(0.08, 0.035, 0.012), white, 0.07 * f, 0.3, 0.135 * f, torso); // name patch
  add(new THREE.CylinderGeometry(0.075, 0.095, 0.05, 14), white, 0, 0.36, 0, torso, fa, 1, fa); // t-shirt collar
  add(new THREE.CylinderGeometry(0.05, 0.055, 0.09, 12), skin, 0, 0.41, 0, torso, f ** 0.6, 1, f ** 0.6); // neck
  const arm = (sd) => {
    const sh = G(sd < 0 ? 'arm-left' : 'arm-right', sd * 0.215 * sw * fo, 0.33, 0, torso);
    add(new THREE.SphereGeometry(0.072, 14, 10), suit, 0, 0, 0, sh, fa, fa, fa);
    add(cap(0.06, 0.16), suit, 0, -0.13 * kA, 0, sh, fa, kA, fa);
    const el = G('elbow', 0, -0.26 * kA, 0, sh);
    add(cap(0.052, 0.14), skin, 0, -0.1 * kA, 0, el, 1, kA, 1); // rolled-up sleeves
    add(new THREE.CylinderGeometry(0.064, 0.064, 0.05, 12), suit, 0, -0.005, 0, el); // the cuff
    add(new THREE.SphereGeometry(0.06, 12, 10), glove, 0, -0.235 * kA, 0.005, el, 1, 1.1, 0.9);
    const hand = G('hand', 0, -0.25 * kA, 0.02, el);
    return { sh, el, hand };
  };
  const la = arm(-1), ra = arm(1);
  // head
  const head = G('head', 0, 0.44, 0, torso);
  add(new THREE.SphereGeometry(0.15, 24, 18), skin, 0, 0.12, 0, head, 1, 1.07, 0.98);
  for (const x of [-0.148, 0.148]) add(new THREE.SphereGeometry(0.035, 10, 8), skinD, x, 0.11, -0.005, head, 0.6, 1, 1);
  for (const x of [-0.052, 0.052]) { add(new THREE.SphereGeometry(0.024, 12, 10), ink, x, 0.135, 0.135, head, 0.85, 1.35, 0.6); add(new THREE.SphereGeometry(0.008, 8, 6), white, x + 0.008, 0.147, 0.147, head); }
  for (const x of [-0.055, 0.055]) { const b = add(new THREE.BoxGeometry(0.05, 0.012, 0.012), hairM, x, 0.185, 0.137, head); b.rotation.z = x < 0 ? 0.12 : -0.12; }
  add(new THREE.SphereGeometry(0.022, 10, 8), skinD, 0, 0.1, 0.152, head);
  const mouth = add(new THREE.TorusGeometry(0.03, 0.0075, 6, 14, Math.PI), M('#7a2f2a'), 0, 0.065, 0.135, head); mouth.rotation.z = Math.PI;
  if (fem) { for (const x of [-0.08, 0.08]) add(new THREE.SphereGeometry(0.022, 10, 8), M('#ff9aa2', { transparent: true, opacity: 0.55 }), x, 0.09, 0.13, head, 1, 0.6, 0.4); }
  // hair
  const H = (geo, x, y, z, sx = 1, sy = 1, sz = 1) => add(geo, hairM, x, y, z, head, sx, sy, sz);
  const top = (t = 0.46, r = 0.158) => H(new THREE.SphereGeometry(r, 22, 12, 0, Math.PI * 2, 0, Math.PI * t), 0, 0.13, -0.005, 1, 1.07, 1);
  const back = (len) => H(new THREE.SphereGeometry(0.162, 20, 14, Math.PI * 0.5 + 0.95, Math.PI * 2 - 1.9, 0, Math.PI * len), 0, 0.13, -0.006, 1, 1.07, 1);
  if (L.hair === 'short') { top(0.4); back(0.55); }
  else if (L.hair === 'buzz') top(0.36, 0.153);
  else if (L.hair === 'spiky') { top(0.38); back(0.5); for (let k = 0; k < 6; k++) { const c = H(new THREE.ConeGeometry(0.04, 0.09, 6), Math.sin(k * 1.05) * 0.08, 0.28, Math.cos(k * 1.05) * 0.07); c.rotation.set(Math.cos(k * 1.05) * 0.5, 0, -Math.sin(k * 1.05) * 0.5); } }
  else if (L.hair === 'curly') { top(0.4); for (let k = 0; k < 11; k++) { const a = k * 0.57; H(new THREE.SphereGeometry(0.055, 10, 8), Math.cos(a) * 0.12, 0.24 + Math.sin(k) * 0.02, Math.sin(a) * 0.1 - 0.02); } }
  else if (L.hair === 'bob') { top(0.42, 0.162); back(0.66); }
  else if (L.hair === 'long') { top(0.42, 0.162); back(0.7); H(cap(0.13, 0.14), 0, -0.02, -0.07, 1.15, 1, 0.6); }
  else if (L.hair === 'curlyLong') { top(0.42, 0.162); back(0.64); for (let k = 0; k < 9; k++) H(new THREE.SphereGeometry(0.06, 10, 8), Math.cos(k * 0.7 + 3.6) * 0.15, 0.02 + (k % 3) * 0.06, Math.sin(k * 0.7 + 3.6) * 0.12 - 0.02); }
  else if (L.hair === 'ponytail') { top(0.42, 0.16); back(0.56); const pt = H(cap(0.045, 0.16), 0, 0.12, -0.2, 1, 1, 1); pt.rotation.x = 0.5; add(new THREE.TorusGeometry(0.045, 0.012, 6, 12), suit, 0, 0.21, -0.165, head).rotation.x = 1.1; }
  else if (L.hair === 'bun') { top(0.42, 0.16); back(0.55); H(new THREE.SphereGeometry(0.07, 12, 10), 0, 0.27, -0.09); }
  if (L.beard) H(new THREE.SphereGeometry(0.152, 18, 10, Math.PI * 0.15, Math.PI * 0.7, Math.PI * 0.55, Math.PI * 0.3), 0, 0.12, 0.004, 1, 1.07, 1);
  // a hat in the worker's own color
  if (look && look.hat && look.hat !== 'none') {
    const hm = M(look.c || color), hd = M(new THREE.Color(look.c || color).multiplyScalar(0.7).getStyle());
    if (look.hat === 'cap') { add(new THREE.SphereGeometry(0.168, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42), hm, 0, 0.135, -0.005, head, 1, 0.95, 1.02); const br = add(new THREE.CylinderGeometry(0.12, 0.12, 0.014, 18, 1, false, -Math.PI / 2, Math.PI), hd, 0, 0.205, 0.12, head, 1, 1, 0.9); br.rotation.x = 0.12; }
    else if (look.hat === 'beanie') { add(new THREE.SphereGeometry(0.17, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), hm, 0, 0.13, -0.005, head, 1, 1.05, 1); add(new THREE.TorusGeometry(0.166, 0.025, 6, 22), hd, 0, 0.14, -0.005, head).rotation.x = Math.PI / 2; add(new THREE.SphereGeometry(0.035, 8, 6), hd, 0, 0.31, -0.01, head); }
    else if (look.hat === 'band') { add(new THREE.TorusGeometry(0.158, 0.02, 6, 24), hm, 0, 0.19, -0.005, head, 1, 1, 0.98).rotation.x = Math.PI / 2 - 0.12; }
  }
  head.scale.setScalar(kH);
  obj.scale.setScalar(scale / 2.25 * u);
  const ch = { s0: scale / 2.25 * hs, sc: scale / 2.25 * u, kL, obj, root, toon: true, hips, torso, head, la, ra, lg, rg, hand: ra.hand, mouth, tool: null, toolLv: -1, cur: 'idle', t: Math.random() * 10, ph: Math.random() * 6, work: { swing: 0, pump: 0 }, yesT: 0, look, model, P: null, lookYaw: 0, lookT: 0 };
  ch.play = (name) => { const n = name === 'work' ? 'interact-right' : name; if (n === 'emote-yes') ch.yesT = 1.4; ch.cur = ['idle', 'walk', 'interact-right', 'emote-yes', 'sit'].includes(n) ? n : 'idle'; };
  ch.setTool = (lv) => { if (ch.toolLv === lv) return; if (ch.tool) { ch.hand.remove(ch.tool); freeOwned(ch.tool); } ch.tool = makeTool(lv); ch.hand.add(ch.tool); ch.toolLv = lv; };
  ch.setTool(toolLevel());
  toonAnim(ch, 0, true);
  mechs.add(ch);
  return ch;
}
// leg angles that keep the foot on the floor under the hip, for a hip lowered by d
const LEG = 0.37;
function squat(d) { const c = clamp((2 * LEG - d) / (2 * LEG), 0.2, 1), a = Math.acos(c); return [-a, 2 * a]; }
function toonPose(ch, t) {
  const P = { hy: 0, hx: 0, hz: 0, hyaw: 0, tx: 0.03, tyaw: 0, tz: 0, nx: 0, ny: 0, lsx: 0.06, lsz: 0.09, le: -0.18, rsx: 0.06, rsz: -0.09, re: -0.18, ltx: 0, ltz: 0.02, lk: 0.04, rtx: 0, rtz: -0.02, rk: 0.04, sm: 0 };
  const cur = ch.cur, k = cur === 'interact-right' ? poseKind(ch) : null, sw = ch.work.swing || 0, pump = ch.work.pump || 0;
  if (cur === 'walk') {
    const p = ch.ph, s = Math.sin(p), c = Math.cos(p);
    P.ltx = -0.48 * s; P.rtx = 0.48 * s; P.lk = 0.1 + 0.85 * Math.max(0, c) ** 2; P.rk = 0.1 + 0.85 * Math.max(0, -c) ** 2;
    P.hy = 0.018 * Math.cos(2 * p) - 0.012; P.hyaw = -0.09 * s; P.tyaw = 0.14 * s; P.tx = 0.07; P.hz = 0.03 * s;
    P.lsx = 0.42 * s; P.rsx = -0.42 * s; P.le = -0.28 - 0.18 * Math.max(0, -s); P.re = -0.28 - 0.18 * Math.max(0, s); P.lsz = 0.08; P.rsz = -0.08; P.nx = -0.03;
  } else if (cur === 'sit') {
    P.hy = -0.38; P.ltx = P.rtx = -1.5; P.lk = P.rk = 1.5; P.tx = -0.06; P.lsx = P.rsx = -0.55; P.le = P.re = -0.75; P.ltz = 0.08; P.rtz = -0.08;
  } else if (cur === 'emote-yes') {
    const e = 1.4 - Math.max(0, ch.yesT);
    P.rsx = -2.75 + Math.sin(e * 14) * 0.22; P.rsz = -0.2; P.re = -0.35; P.lsx = 0.1; P.lsz = 0.25; P.le = -0.4;
    P.hy = Math.max(0, Math.sin(e * 9)) * 0.045; P.nx = -0.18; P.sm = 1;
  } else if (k === 'wheel' || k === 'under') { // down on one knee at the wheel
    const low = k === 'under';
    P.hy = -0.39; P.ltx = -1.42; P.lk = 1.42; P.rtx = 0.12; P.rk = 1.72; P.ltz = 0.05; P.rtz = -0.06; P.hyaw = 0.1;
    P.tx = low ? 0.5 : 0.26; P.nx = low ? 0.05 : 0.15;
    if (pump) { const q = 0.5 + 0.5 * Math.sin(t * 5); P.rsx = -0.75 - q * 0.5; P.re = -0.9 + q * 0.5; }
    else if (sw) { P.rsx = (low ? -1.4 : -1.2) + Math.sin(t * 7) * 0.13; P.rsz = Math.cos(t * 7) * 0.12; P.re = -0.35; }
    else { P.rsx = low ? -1.35 : -1.2; P.rsz = 0.14; P.re = -0.42; } // both hands on the tire
    P.lsx = low ? -1.25 : (sw || pump ? -1.0 : -1.2); P.lsz = sw || pump ? 0.12 : -0.1; P.le = -0.45;
  } else if (k === 'up') { // under a raised car: both hands overhead
    P.nx = -0.45; P.tx = -0.06; P.rsx = -2.7 + (sw ? Math.sin(t * 7) * 0.1 : 0); P.rsz = sw ? Math.cos(t * 7) * 0.08 : 0; P.re = -0.25; P.lsx = -2.6; P.le = -0.3; P.lsz = 0.1;
    const [a, b] = squat(0.04); P.hy = -0.04; P.ltx = P.rtx = a; P.lk = P.rk = b; P.ltz = 0.12; P.rtz = -0.12;
  } else if (k === 'hood') { // leaning in over the engine
    P.hx = 0.28; P.tx = 0.38; P.nx = 0.2; const [a, b] = squat(0.05); P.hy = -0.05; P.ltx = P.rtx = a - 0.28; P.lk = P.rk = b;
    P.rsx = -1.15 + (sw ? Math.sin(t * 6.5) * 0.12 : 0); P.rsz = sw ? Math.cos(t * 6.5) * 0.12 : 0; P.re = -0.35; P.lsx = -1.0; P.le = -0.45; P.lsz = 0.1;
  } else if (k === 'wipe') { // slow circles with a cloth
    P.tx = 0.16; P.rsx = -1.05 + Math.sin(t * 3.6) * 0.25; P.rsz = -0.05 + Math.cos(t * 3.6) * 0.28; P.re = -0.45; P.lsx = -0.2; P.lsz = 0.15; P.le = -0.5; P.tyaw = Math.sin(t * 1.8) * 0.12;
  } else if (k === 'spray') { // spray gun held out, sweeping side to side
    P.tyaw = Math.sin(t * 1.6) * 0.38; P.rsx = -1.4; P.re = -0.12; P.lsx = -0.55; P.le = -0.9; P.lsz = 0.25; P.nx = 0.05;
  } else { // idle: breathing, a little weight shift, looking around now and then
    P.tx = 0.03 + Math.sin(t * 1.8) * 0.015; P.hz = Math.sin(t * 0.6) * 0.025; P.ltz = 0.02 + P.hz; P.rtz = -0.02 + P.hz; P.lk = 0.04 + Math.max(0, Math.sin(t * 0.6)) * 0.08; P.rk = 0.04 + Math.max(0, -Math.sin(t * 0.6)) * 0.08;
    P.ny = ch.lookYaw; P.lsx = 0.05 + Math.sin(t * 1.8 + 1) * 0.03; P.rsx = 0.05 + Math.sin(t * 1.8 + 2) * 0.03;
  }
  return P;
}
function toonAnim(ch, dt, snap) {
  ch.t += dt; const t = ch.t;
  if (ch.cur === 'walk') ch.ph += dt * Math.PI * 2 * 1.75;
  if (ch.yesT > 0) { ch.yesT -= dt; if (ch.yesT <= 0 && ch.cur === 'emote-yes') ch.cur = 'idle'; }
  if ((ch.lookT -= dt) <= 0) { ch.lookT = rand(2, 5); ch.lookYaw = Math.random() < 0.4 ? 0 : rand(-0.55, 0.55); }
  const T = toonPose(ch, t), P = ch.P || (ch.P = { ...T }), kk = snap ? 1 : 1 - Math.exp(-dt * (ch.cur === 'walk' ? 16 : 9));
  for (const n in T) P[n] += (T[n] - P[n]) * kk;
  const { hips, torso, head, la, ra, lg, rg } = ch;
  hips.position.y = 0.14 + 0.7 * (ch.kL || 1) + P.hy * (ch.kL || 1); hips.rotation.set(P.hx, P.hyaw, P.hz);
  torso.rotation.set(P.tx, P.tyaw, P.tz); head.rotation.set(P.nx, P.ny, 0);
  la.sh.rotation.set(P.lsx, 0, P.lsz); la.el.rotation.x = P.le; ra.sh.rotation.set(P.rsx, 0, P.rsz); ra.el.rotation.x = P.re;
  lg.th.rotation.set(P.ltx - P.hx, 0, P.ltz - P.hz); lg.kn.rotation.x = P.lk; rg.th.rotation.set(P.rtx - P.hx, 0, P.rtz - P.hz); rg.kn.rotation.x = P.rk;
  ch.mouth.scale.set(1 + P.sm * 0.4, 1 + P.sm * 0.8, 1);
  const k = ch.cur === 'interact-right' ? poseKind(ch) : '';
  if (ch.tool && !ch.gag) ch.tool.visible = !!k && k !== 'wipe' && k !== 'spray';
  if ((k === 'spray' || k === 'wipe') && !ch.props) { // a spray gun and a rag, made the first time they're needed
    const g = new THREE.Group(), y = new THREE.MeshStandardMaterial({ color: '#2d6cdf', roughness: 0.45 }), st = new THREE.MeshStandardMaterial({ color: '#c3cad3', metalness: 0.6, roughness: 0.3 });
    const gun = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.16), y); b.position.z = 0.05; gun.add(b);
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.08, 8), st); n.rotation.x = Math.PI / 2; n.position.z = 0.16; gun.add(n);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.08, 10), st); cup.position.set(0, 0.07, 0.03); gun.add(cup); gun.rotation.x = -Math.PI / 2; g.add(gun);
    const rag = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.13), new THREE.MeshStandardMaterial({ color: '#ffcf3a', roughness: 0.9 })); rag.position.set(0, -0.02, 0.02); g.add(rag);
    ch.hand.add(g); ch.props = { gun, rag };
  }
  if (ch.props) { ch.props.gun.visible = k === 'spray'; ch.props.rag.visible = k === 'wipe'; }
}
function makeChar(model, scale = 2, color = '#2d6cdf', look = null) {
  return makeToonChar(CHAR_MODELS.includes(model) ? model : 'character-male-a', scale, color, look);
  return makeHomeChar(model, scale, color);
}
function makeHomeChar(model, scale = 2, color = '#2d6cdf') { // fallback if the character files haven't loaded
  const obj = new THREE.Group();
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
  const suit = M(color), suitDark = M(new THREE.Color(color).multiplyScalar(0.6).getStyle()), skin = M(pick(['#f3c9a4', '#e0aa80', '#b97c55', '#8a5a3b', '#6b4430'])), boot = M('#2b2f38'), white = M('#ffffff'), eye = M('#1f2633');
  const add = (geo, m, x, y, z, parent) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = true; parent.add(me); return me; };
  const body = new THREE.Group(); obj.add(body); body.position.y = 0.78;
  add(new THREE.CapsuleGeometry(0.2, 0.3, 4, 12), suit, 0, 0.3, 0, body);
  add(new THREE.BoxGeometry(0.34, 0.07, 0.3), suitDark, 0, 0.08, 0, body); // belt
  add(new THREE.BoxGeometry(0.11, 0.07, 0.02), white, 0.08, 0.42, 0.19, body); // name patch
  const head = new THREE.Group(); head.position.y = 0.74; body.add(head);
  add(new THREE.SphereGeometry(0.19, 16, 12), skin, 0, 0, 0, head);
  const cap = add(new THREE.SphereGeometry(0.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), suitDark, 0, 0.03, 0, head);
  add(new THREE.BoxGeometry(0.26, 0.025, 0.16), suitDark, 0, 0.05, 0.18, head); // brim
  add(new THREE.SphereGeometry(0.026, 8, 6), eye, -0.07, 0.0, 0.17, head); add(new THREE.SphereGeometry(0.026, 8, 6), eye, 0.07, 0.0, 0.17, head);
  add(new THREE.SphereGeometry(0.03, 8, 6), skin, 0, -0.05, 0.19, head);
  const arm = (side) => {
    const p = new THREE.Group(); p.position.set(side * 0.27, 0.5, 0); body.add(p);
    add(new THREE.CapsuleGeometry(0.065, 0.3, 4, 8), suit, 0, -0.2, 0, p);
    add(new THREE.SphereGeometry(0.07, 10, 8), M('#3a3f4a'), 0, -0.42, 0, p); // glove
    return p;
  };
  const armL = arm(-1), armR = arm(1);
  const hand = new THREE.Group(); hand.position.set(0, -0.44, 0.02); armR.add(hand);
  const leg = (side) => {
    const p = new THREE.Group(); p.position.set(side * 0.11, 0.78, 0); obj.add(p);
    add(new THREE.CapsuleGeometry(0.08, 0.42, 4, 8), suitDark, 0, -0.36, 0, p);
    add(new THREE.BoxGeometry(0.14, 0.09, 0.22), boot, 0, -0.73, 0.04, p);
    return p;
  };
  const legL = leg(-1), legR = leg(1);
  obj.scale.setScalar(scale / 2.25);
  const ch = { obj, body, head, armL, armR, legL, legR, hand, tool: null, toolLv: -1, cur: 'idle', t: Math.random() * 10, move: null, pose: 0, work: { swing: 0, pump: 0 } };
  ch.actions = { idle: 'idle', walk: 'walk', 'interact-right': 'work', 'emote-yes': 'yes' };
  ch.play = (name) => { ch.cur = ch.actions[name] || 'idle'; if (ch.cur === 'yes') ch.yesT = 1.4; };
  ch.setTool = (lv) => { if (ch.toolLv === lv) return; if (ch.tool) hand.remove(ch.tool); ch.tool = makeTool(lv); hand.add(ch.tool); ch.toolLv = lv; };
  ch.setTool(toolLevel());
  mechs.add(ch);
  return ch;
}
function updateMech(ch, dt) {
  if (ch.toon) { toonAnim(ch, dt * (ch.cur === 'walk' ? 1 : 1)); if (ch.gag) gagTick(ch, dt); return; }
  if (ch.kenney) { if (ch.posed && ch.cur !== 'interact-right') unpose(ch); else if (ch.posed) untilt(ch); ch.mixer.update(dt * (ch.cur === 'walk' ? 1.25 : 1)); if (ch.cur === 'interact-right' && !ch.gag) workPose(ch, dt); if (ch.yesT > 0) { ch.yesT -= dt; if (ch.yesT <= 0) ch.play('idle'); } if (ch.gag) gagTick(ch, dt); return; }
  ch.t += dt; const t = ch.t, L = (a, b, k) => a + (b - a) * Math.min(1, k);
  let bodyY = 0.78, legA = 0, armLA = 0.05, armRA = -0.05, armRX = 0, headY = 0, crouch = 0;
  if (ch.cur === 'walk') { const s = Math.sin(t * 11); legA = s * 0.6; armLA = 0; armRA = 0; armRX = -s * 0.5; bodyY += Math.abs(Math.cos(t * 11)) * 0.04; ch.armL.rotation.x = s * 0.5; }
  else if (ch.cur === 'work') {
    const up = ch.workUp; // under a raised car on the lift
    if (up) { armRX = -2.6 + Math.sin(t * 9) * 0.12 * ch.work.swing; ch.armL.rotation.x = L(ch.armL.rotation.x, -2.4, dt * 8); headY = 0.25; }
    else { crouch = 1; armRX = -1.25 + Math.sin(t * 10) * 0.18 * ch.work.swing - ch.work.pump * (0.5 + 0.5 * Math.sin(t * 7)); ch.armL.rotation.x = L(ch.armL.rotation.x, -0.9, dt * 8); }
  } else if (ch.cur === 'yes') { ch.yesT -= dt; armRX = -2.8 + Math.sin(t * 14) * 0.3; if (ch.yesT <= 0) ch.cur = 'idle'; }
  else { bodyY += Math.sin(t * 2) * 0.008; ch.armL.rotation.x = L(ch.armL.rotation.x, Math.sin(t * 1.3) * 0.05, dt * 5); armRX = Math.sin(t * 1.3 + 1) * 0.05; }
  if (ch.cur !== 'walk' && ch.cur !== 'work') ch.armL.rotation.x = L(ch.armL.rotation.x, 0, dt * 5);
  ch.pose = L(ch.pose, crouch, dt * 6);
  const k = ch.pose;
  ch.body.position.y = bodyY - k * 0.38;
  ch.legL.position.y = ch.legR.position.y = 0.78 - k * 0.38;
  ch.legL.rotation.x = L(ch.legL.rotation.x, ch.cur === 'walk' ? legA : -k * 1.35, dt * 14);
  ch.legR.rotation.x = L(ch.legR.rotation.x, ch.cur === 'walk' ? -legA : -k * 0.9, dt * 14);
  ch.body.rotation.x = k * 0.25;
  ch.armR.rotation.x = L(ch.armR.rotation.x, armRX, dt * 12);
  ch.armL.rotation.z = -armLA; ch.armR.rotation.z = -armRA;
  ch.head.rotation.x = L(ch.head.rotation.x, -headY, dt * 6);
}

/* ------------------------------------------------------------------ world layout */
const BAY_Z = -3.1;
/* bigger shops (Dec 12, Jordan: "when you prestige, you're supposed to get a bigger shop with more bays and allow for more staff").
   Each shop past the first has room for 2 more bays (6, 8, 10, 12) and 4 more crew (12, 16, 20, 24). The building grows to the
   left: the bays and the left wall move left by XOFF, and so does everything outside that wall (the Customs shop, its lot, the
   hedge, paths and trees there). Set once in boot from S.shop; a move reloads the page. */
let XOFF = 0, BAY_SLOTS = 6;
const shopBays = (sh) => 6 + 2 * clamp(Math.floor(sh || 0), 0, 3);
const shopCrew = (sh) => 12 + 4 * clamp(Math.floor(sh || 0), 0, 3);
const LX = (x) => x - XOFF;
const bayP = (i) => (i < BAY_SLOTS ? BAY_PRICES[i] : null);
const bayX = (i) => -8.6 - XOFF + i * 3.05;
const CARS_X = 300, RECEPT_X = -300; // My Cars garage and the reception office sit far from the shop, each its own scene
const LOT = []; // parking spots inside the My Cars garage
const SLOTS = [];
DECOR.forEach((d) => SLOTS.push(new THREE.Vector3(d.x, 0, d.z))); // each lounge piece has its own spot
const CURB = [new THREE.Vector3(18.1, 0, 1.4), new THREE.Vector3(20.7, 0, 1.4), new THREE.Vector3(23.3, 0, 1.4)]; // customer parking, right of the shop
// the waiting zone grows upward: each tier adds a floor of 3 spots, reached by a car lift at the front
const WZ = [
  { name: 'Curb spots', c: 0, l: 1, floors: 1, wait: 20 },
  { name: 'Car lift deck', c: 2500, l: 3, floors: 2, wait: 35 },
  { name: 'Parking deck', c: 9000, l: 6, floors: 3, wait: 50 },
  { name: 'Drive-in garage', c: 25000, l: 10, floors: 4, wait: 75 },
];
const WZ_H = 2.4;
const wzTier = () => WZ[clamp(Math.floor((S && S.wz) || 0), 0, WZ.length - 1)];
const wzSpots = () => wzTier().floors * 3;
const spotPos = (s) => { const c = CURB[s % 3]; return new THREE.Vector3(c.x, Math.floor(s / 3) * WZ_H, c.z); };
const spotFrom = (s) => { const c = CURB[(s | 0) % 3] || CURB[0]; return s < 3 ? c.clone() : new THREE.Vector3(c.x, 0, 6.2); };
const curbLine = () => [...S.curb].sort((a, b) => (a.q ?? a.arrived) - (b.q ?? b.arrived));
// ads and the sign twirler bring customers by more often
const ADS = [
  { id: 'flyers', name: 'Flyers', c: 150, l: 1, mins: 30, boost: 0.25, blurb: 'Flyers on doors around the block' },
  { id: 'radio', name: 'Radio spot', c: 1200, l: 4, mins: 120, boost: 0.5, blurb: 'A 30-second spot on the local station' },
  { id: 'billboard', name: 'Billboard', c: 5000, l: 8, mins: 480, boost: 1, blurb: 'Your shop on a big sign by the road' },
];
const adCost = (a) => Math.round((a.c * (1 + 0.08 * Math.max(0, (S.level || 1) - a.l))) / 10) * 10;
const adLeft = (id) => Math.max(0, ((S.ads || {})[id] || 0) - now());
const twirlOn = () => !!(S && S.twirl && S.crew.includes(S.twirl) && !S.trips.some((t) => t.crew.includes(S.twirl)));
const twirlBoost = () => (twirlOn() ? 0.3 + 0.4 * Math.min(100, statOf(S.twirl, 'style')) / 100 : 0);
const adBoost = () => 1 + ADS.reduce((a, d) => a + (adLeft(d.id) > 0 ? d.boost : 0), 0) + twirlBoost();
const TWIRL_SPOT = new THREE.Vector3(11.8, 0, 6.8); // out front of the lounge, clear of the cars going in and out
const IDLE_SPOTS = [[7.4, -5.0], [6.6, -3.4], [8.3, -2.6], [6.9, -1.4], [8.4, -0.4], [6.4, 0.2], [8.6, 1.4], [7.6, 3.4], [6.2, 3.8], [8.8, 3.9]].map(([x, z]) => new THREE.Vector3(x, 0, z));

const world = new THREE.Group(); scene.add(world);
const pickables = [];
function hitbox(w, h, d, pos, data) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false }));
  m.position.copy(pos); m.position.y += h / 2; m.userData.pick = data; world.add(m); pickables.push(m); return m;
}
const mat = (c, o = {}) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o));
function box(w, h, d, m, x, y, z, parent = world, cast = true) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y + h / 2, z); b.castShadow = cast; b.receiveShadow = true; parent.add(b); return b;
}
function cyl(rt, rb, h, m, x, y, z, seg = 16, parent = world) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); c.position.set(x, y + h / 2, z); c.castShadow = true; c.receiveShadow = true; parent.add(c); return c;
}
function place(key, x, z, s = 1.7, ry = 0, y = 0) {
  const g = ASSETS[key]; if (!g) return null;
  const o = g.scene.clone(true); o.scale.multiplyScalar(s); o.position.set(x, y, z); o.rotation.y = ry;
  o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  world.add(o); return o;
}

const STYLE3D = {};
const SHOP_LOOKS = [
  { grass: '#a9c98f', apron: '#d6cbb8', street: '#6f747e', trim: '#22b89a', wall: '#ffffff', floor: '#ffffff', sky: null },          // Corner Garage
  { grass: '#93b8d8', apron: '#cfd6e0', street: '#5d636e', trim: '#2d6cdf', wall: '#b9c9ff', floor: '#dfe8f6', sky: '#bfd8f2' },    // Main Street Motors: city blues, snowy-blue lawns
  { grass: '#d3bd86', apron: '#e6d3a8', street: '#77706a', trim: '#ff7a1a', wall: '#ffcf96', floor: '#fbe9c8', sky: '#f3d6a6' },    // Highway Auto Works: dry desert road
  { grass: '#5f9a63', apron: '#b9c0cc', street: '#3c4048', trim: '#d8312a', wall: '#9aa0ae', floor: '#cfd3dc', sky: '#c9c3e8' },    // Speedway Row: race-day reds on dark asphalt
];
const shopLook = () => SHOP_LOOKS[Math.min(SHOP_LOOKS.length - 1, (S && S.shop) || 0)];
const lamps = []; // emissive materials that glow at night
const shopLights = [];
const lightPools = []; // soft pools of light on the ground in front of every building, brighter at night
function storeLight(x, z, w, dz = 1, parent = world, h = 3.0) {
  // a lamp bar over the front door and a warm glow on the pavement in front of it
  const hm = new THREE.MeshStandardMaterial({ color: '#fff7d6', emissive: '#ffd77a', emissiveIntensity: 0.1 });
  lamps.push({ m: hm, on: 2.4, off: 0.05, street: true });
  const bar = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w * 0.6, 4), 0.1, 0.22), hm); bar.position.set(x, h, z + dz * 0.12); parent.add(bar);
  const pm = new THREE.MeshBasicMaterial({ map: TEX.glow, color: '#ffcf8a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.05, 4.2), pm); pool.rotation.x = -Math.PI / 2; pool.position.set(x, 0.035, z + dz * 1.9); pool.renderOrder = 2; parent.add(pool);
  lightPools.push(pm);
}
const BAYS3D = [];
function buildWorld() {
  // ground
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: TEX.grass, roughness: 1 }));
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.03; grass.receiveShadow = true; world.add(grass);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(26.2 + XOFF, 11), new THREE.MeshStandardMaterial({ map: TEX.concrete, roughness: 0.75 })); STYLE3D.floor = floor.material;
  floor.rotation.x = -Math.PI / 2; floor.position.set(2.5 - XOFF / 2, 0.0, -0.95); floor.receiveShadow = true; world.add(floor);
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(38.3 + XOFF, 3.0), new THREE.MeshStandardMaterial({ map: TEX.apron, roughness: 0.9 }));
  apron.rotation.x = -Math.PI / 2; apron.position.set(5.85 - XOFF / 2, -0.006, 6.0); apron.receiveShadow = true; world.add(apron);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(200, 5.2), new THREE.MeshStandardMaterial({ map: TEX.asphalt, roughness: 0.95 }));
  TEX.asphalt.repeat.set(40, 1);
  street.rotation.x = -Math.PI / 2; street.position.set(0, 0.0, 10.1); street.receiveShadow = true; world.add(street);

  // zones get their own colors so the shop, car storage, customer parking and road read as separate places
  { const lk = shopLook(); grass.material.color.set(lk.grass); apron.material.color.set(lk.apron); street.material.color.set(lk.street); floor.material.color.set(lk.floor); }
  const zoneCurb = mat('#cfc8bb'), fenceM = mat('#3a4150', { roughness: 0.6, metalness: 0.3 });
  // car storage: curb on three sides and a low fence along the back

  // customer parking: darker asphalt, white bays, curbs and a sign
  const cp = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 7.2), new THREE.MeshStandardMaterial({ map: TEX.lot, color: '#7f8692', roughness: 0.95 }));
  cp.rotation.x = -Math.PI / 2; cp.position.set(20.7, 0.016, 1.1); cp.receiveShadow = true; world.add(cp);
  const drive = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 3.2), new THREE.MeshStandardMaterial({ map: TEX.lot, color: '#80868f', roughness: 0.95 })); // plain asphalt: the street texture's center line squeezed into a shimmering stripe here
  drive.rotation.x = -Math.PI / 2; drive.position.set(20.7, 0.012, 6.0); drive.receiveShadow = true; world.add(drive);
  const lineM = new THREE.MeshBasicMaterial({ color: '#f4f1e8' });
  for (let k = 0; k <= 3; k++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 4.4), lineM); s.rotation.x = -Math.PI / 2; s.position.set(16.8 + k * 2.6, 0.026, 1.4); world.add(s); }
  box(8.4, 0.16, 0.25, zoneCurb, 20.7, 0, -2.5, world, false); box(0.25, 0.16, 7.2, zoneCurb, 24.9, 0, 1.1, world, false); box(0.25, 0.16, 7.2, zoneCurb, 16.5, 0, 1.1, world, false);
  cyl(0.06, 0.06, 2.2, fenceM, 16.5, 0, -2.4, 8);
  const psign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.8), new THREE.MeshStandardMaterial({ map: signTex('WAITING ZONE', '#ff7a1a', '#ffffff', 1024, 320), roughness: 0.6 }));
  psign.position.set(16.5, 2.4, -2.36); world.add(psign);
  // painted lane arrows: waiting cars roll from here into the next free bay
  const arrowT = canvasTex(256, 128, (g2, w, h) => { g2.fillStyle = 'rgba(244,241,232,.92)'; g2.beginPath(); g2.moveTo(8, h / 2); g2.lineTo(70, 10); g2.lineTo(70, 40); g2.lineTo(248, 40); g2.lineTo(248, 88); g2.lineTo(70, 88); g2.lineTo(70, 118); g2.closePath(); g2.fill(); });
  const arrowM = new THREE.MeshBasicMaterial({ map: arrowT, transparent: true, depthWrite: false });
  [17.6, 21.8].forEach((x) => { const a = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), arrowM); a.rotation.x = -Math.PI / 2; a.position.set(x, 0.03, 5.9); world.add(a); });
  const bayWord = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: signTex('TO BAYS', 'rgba(0,0,0,0)', '#f4f1e8', 1024, 256), transparent: true, depthWrite: false })); bayWord.rotation.x = -Math.PI / 2; bayWord.position.set(23.6, 0.03, 5.9); world.add(bayWord);
  // shop edge: a yellow and black safety strip along the front of the bays
  const hz = new THREE.Mesh(new THREE.PlaneGeometry(26.2 + XOFF, 0.35), new THREE.MeshStandardMaterial({ map: canvasTex(256, 32, (c, w, h) => { c.fillStyle = '#1f2633'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffc533'; for (let x = -h; x < w + h; x += 32) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 16, 0); c.lineTo(x + 32, 0); c.lineTo(x + 16, h); c.fill(); } }, [26, 1]), roughness: 0.8 }));
  hz.rotation.x = -Math.PI / 2; hz.position.set(2.5 - XOFF / 2, 0.024, 4.38); world.add(hz);
  // curbs + sidewalk
  const curbM = mat('#e9e4da');
  box(200, 0.14, 0.35, curbM, 0, 0, 7.55, world, false);
  box(200, 0.12, 2.0, mat('#d8d2c6'), 0, 0, 13.7, world, false);
  // bay floor markings
  const yel = new THREE.MeshBasicMaterial({ color: '#f5c518' });
  for (let i = 0; i < BAY_SLOTS; i++) {
    const x = bayX(i);
    [[-1.42, 0], [1.42, 0]].forEach(([dx]) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 6.6), yel); s.rotation.x = -Math.PI / 2; s.position.set(x + dx, 0.014, BAY_Z + 1.2); world.add(s); });
  }
  buildShopWalls();
  // sign
  const B0 = cleanBrand(S && S.brand), sign = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.25), new THREE.MeshStandardMaterial({ map: signTex(B0.name, B0.c1, B0.c2), roughness: 0.6, emissive: '#ffffff', emissiveIntensity: 0 }));
  SHOP_SIGN = sign;
  sign.material.emissiveMap = sign.material.map; lamps.push({ m: sign.material, on: 0.55 });
  sign.position.set(-1.0, 5.6, -6.4); WALLS3D.back.add(sign);
  box(9.4, 0.25, 0.3, mat('#1f2633'), -1.0, 4.35, -6.4, WALLS3D.back, false);
  if (winterSeason()) holidayLights(WALLS3D.back, -1.0, -6.25, 9.2, [6.85, 4.55]);
  // the old LOUNGE sign is gone: customer comfort now lives in Store › Upgrades
  const sign3 = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), new THREE.MeshStandardMaterial({ map: signTex('MY CARS', '#ffc533', '#1f2633', 1024, 256), roughness: 0.6 }));
  void sign3; // the My Cars sign now hangs in the My Cars room
  // pegboard + toolboxes along back wall between bays
  const pegM = new THREE.MeshStandardMaterial({ map: TEX.peg, roughness: 0.9 });
  for (let i = 0; i < BAY_SLOTS; i++) {
    const x = bayX(i);
    const pb = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.2), pegM); pb.position.set(x, 2.2, -6.43); WALLS3D.back.add(pb);
    if (winterSeason()) wreath(x, 3.45, -6.38, 0.42, WALLS3D.back);
    // tools silhouettes
    for (let k = 0; k < 5; k++) {
      const tm = mat(pick(['#d8312a', '#2d6cdf', '#ffc533', '#30343d', '#22b89a']), { roughness: 0.5, metalness: 0.3 });
      const hgt = rand(0.35, 0.7); box(0.07, hgt, 0.05, tm, x - 0.75 + k * 0.38, 2.75 - hgt, -6.4, WALLS3D.back, false);
      box(0.18, 0.08, 0.05, mat('#9aa3ad', { metalness: 0.6, roughness: 0.3 }), x - 0.75 + k * 0.38, 2.72, -6.4, WALLS3D.back, false);
    }
  }
  const redM = mat('#d8312a', { roughness: 0.4, metalness: 0.2 });
  [LX(-10.1), 4.6].forEach((x) => { box(1.1, 1.0, 0.6, redM, x + 0.6, 0, -6.1); box(1.12, 0.06, 0.62, mat('#1f2633'), x + 0.6, 1.0, -6.1, world, false); for (let k = 0; k < 3; k++) box(1.0, 0.03, 0.02, mat('#eee'), x + 0.6, 0.25 + k * 0.28, -5.79, world, false); });
  // tire stacks
  const tireM = mat('#25272c', { roughness: 0.95 });
  [[-10.0, 3.5], [-9.4, 3.9], [5.8, 3.6]].forEach(([x, z]) => { for (let k = 0; k < randi(2, 4); k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.16, 8, 16), tireM); t.rotation.x = Math.PI / 2; t.position.set(x, 0.16 + k * 0.3, z); t.castShadow = true; world.add(t); } });
  // no hanging ceiling lamps: the shop has no roof. Small wall lamps sit on the back wall instead (see syncBaySign)
  // warm shop lights that switch on at night
  [[-5.5, -1.5], [3.5, -1.5], [11.5, -1.0]].forEach(([x, z]) => { const pl = new THREE.PointLight('#ffd9a0', 0, 16, 1.6); pl.position.set(x, 3.8, z); world.add(pl); shopLights.push(pl); });
  // lounge
  // the lounge starts empty: its pieces come one at a time from the Store's Decor tab
  box(1.0, 0.9, 0.55, mat('#3a3f4a'), 8.6, 0, -5.95); place('furn:kitchenCoffeeMachine', 8.6, -5.95, 1.6, 0, 0.9); // the crew's coffee corner
  // street props: lamps, trees, far buildings
  const poleM = mat('#2b2f38', { metalness: 0.4, roughness: 0.5 });
  for (let x = -40; x <= 40; x += 13) {
    cyl(0.07, 0.09, 4.2, poleM, x, 0, 13.0, 8);
    const hm = new THREE.MeshStandardMaterial({ color: '#fff7d6', emissive: '#ffd77a', emissiveIntensity: 0.1 });
    lamps.push({ m: hm, on: 2.2, off: 0.05, street: true });
    box(0.9, 0.12, 0.35, hm, x, 4.2, 12.7, world, false);
  }
  const trunkM = mat('#7a4b2a'), leafA = mat('#4fae5a'), leafB = mat('#3f9a4c');
  const treeAt = (x, z, s = 1) => { cyl(0.12 * s, 0.16 * s, 1.2 * s, trunkM, x, 0, z, 6); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.0 * s, 0), pick([leafA, leafB])); c.position.set(x, 1.9 * s, z); c.castShadow = true; world.add(c); };
  [[-24, 15.6], [-30, 16], [22, 15.5], [28, 16.2], [19.5, -4.2], [LX(-26), -9.5], [24, -8.5], [39.5, -3], [LX(-28), -3], [LX(-33), 1.5], [44, 2]].forEach(([x, z]) => treeAt(x, z, rand(0.9, 1.3)));
  const bcols = ['#f2b880', '#9ad1d4', '#f4e3b1', '#c6a4e0', '#f08a7e', '#b7d99a'];
  for (let i = 0; i < 9; i++) {
    const x = -40 + i * 10 + rand(-1, 1), h = rand(3, 7), w = rand(6, 8.5);
    const bm = mat(pick(bcols));
    box(w, h + 1, 5, bm, x, 0, -15, world, false);
    box(w + 0.3, 0.3, 5.3, mat('#5a5f6b'), x, h + 1, -15, world, false);
    const winM = new THREE.MeshStandardMaterial({ color: '#cfe8ff', emissive: '#ffd27a', emissiveIntensity: 0, roughness: 0.3 });
    lamps.push({ m: winM, on: 0.9, off: 0, street: true });
    for (let k = 0; k < Math.floor(w / 2); k++) for (let r = 0; r < Math.floor(h / 2.6); r++) { const wq = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), winM); wq.position.set(x - w / 2 + 1.2 + k * 2, 4.8 + r * 2.2, -12.49); world.add(wq); }
  }
  // lifts + bay hitboxes
  const liftM = mat('#ff5a36', { roughness: 0.45, metalness: 0.3 }), padM = mat('#3a3f4a', { roughness: 0.6, metalness: 0.5 });
  for (let i = 0; i < BAY_SLOTS; i++) {
    const x = bayX(i), g = new THREE.Group(); world.add(g);
    box(0.28, 3.0, 0.28, liftM, x - 1.25, 0, BAY_Z - 0.2, g); box(0.28, 3.0, 0.28, liftM, x + 1.25, 0, BAY_Z - 0.2, g);
    box(2.8, 0.18, 0.2, liftM, x, 3.0, BAY_Z - 0.2, g, false);
    const arms = new THREE.Group(); g.add(arms);
    box(0.12, 0.08, 2.6, padM, x - 0.95, 0, BAY_Z, arms); box(0.12, 0.08, 2.6, padM, x + 0.95, 0, BAY_Z, arms);
    const locked = new THREE.Group(); world.add(locked);
    [[-0.8, 1.6], [0.8, 1.6], [0, 0.8]].forEach(([dx, dz]) => { cyl(0.04, 0.22, 0.6, mat('#ff8a2b'), x + dx, 0, BAY_Z + dz, 10, locked); });
    box(2.4, 0.08, 0.08, mat('#ffc533'), x, 0.55, BAY_Z + 1.6, locked, false);
    const hb = hitbox(2.8, 2.2, 6.0, new THREE.Vector3(x, 0, BAY_Z + 0.9), { type: 'bay', i });
    const jack = makeJack(); jack.position.set(x + 1.15, 0, BAY_Z + 0.55); world.add(jack);
    const door = makeDoor(); door.position.set(x, 0, 4.15); world.add(door);
    BAYS3D.push({ x, group: g, arms, locked, lift: 0, liftWant: 0, car: null, carKey: '', hb, jack, cyc: 0, door, doorOpen: 0, doorWant: 0 });
  }
  // decor slot hitboxes
  SLOTS.forEach((p, i) => hitbox(1.4, 1.8, 1.4, p, { type: 'slot', i }));
  for (let k = 0; k < 12; k++) { const hb = hitbox(2.3, 1.6, 4.2, spotPos(k), { type: 'curb', i: k }); hb.userData.off = true; CURB_HB[k] = hb; }
  buildWaitZone();
  buildTown(); rebuildCarsRoom(); buildReception();
  syncWallCut(true);
}


/* ---- shop walls. Every side has a low wall; the part above it hides on the sides that face the camera,
   so the bays always stay in view (a cutaway, like a dollhouse). Turning the camera swaps which sides are cut. */
const WALLS3D = { back: null, front: null, left: null, right: null, sides: [] };
let SHOP_X0 = -10.75; const SHOP_X1 = 15.6, SHOP_Z0 = -6.65, SHOP_Z1 = 4.4, WALL_LOW = 1.05, WALL_H = 4.6;
const DOOR_X = 13.8; // the people door on the front wall, next to the lounge
function buildShopWalls() {
  const wallM = new THREE.MeshStandardMaterial({ map: TEX.brick, roughness: 0.95, color: shopLook().wall }); STYLE3D.wall = wallM;
  TEX.brick.repeat.set(9, 1.4);
  const trimM = mat(shopLook().trim), capM = mat('#1f2633'), cutM = mat('#2b3240', { roughness: 0.7 });
  const mk = (name, normal) => { const g = new THREE.Group(); world.add(g); const side = { name, normal, upper: g, cut: false }; WALLS3D[name] = g; WALLS3D.sides.push(side); return side; };
  // a straight wall run from (x0,z0) to (x1,z1), with optional gaps [from,to] along it
  const run = (side, x0, z0, x1, z1, gaps = [], upperFrom = WALL_LOW) => {
    const along = x0 === x1 ? 'z' : 'x', a0 = along === 'x' ? x0 : z0, a1 = along === 'x' ? x1 : z1;
    const pieces = []; let cur = a0; [...gaps].sort((p, q) => p[0] - q[0]).forEach(([g0, g1]) => { if (g0 > cur) pieces.push([cur, g0]); cur = Math.max(cur, g1); }); if (cur < a1) pieces.push([cur, a1]);
    pieces.forEach(([p0, p1]) => {
      const len = p1 - p0, mid = (p0 + p1) / 2, X = along === 'x' ? mid : x0, Z = along === 'x' ? z0 : mid;
      const w = along === 'x' ? len : 0.4, d = along === 'x' ? 0.4 : len;
      box(w, WALL_LOW, d, wallM, X, 0, Z, world, false);
      box(along === 'x' ? len : 0.46, 0.5, along === 'x' ? 0.46 : len, trimM, X, 0, Z, world, false);
      box(along === 'x' ? len + 0.02 : 0.44, 0.06, along === 'x' ? 0.44 : len + 0.02, cutM, X, WALL_LOW, Z, world, false); // dark top edge shows where the wall is cut
      if (upperFrom < WALL_H) box(w, WALL_H - upperFrom, d, wallM, X, upperFrom, Z, side.upper, false);
    });
    // a gap in the low wall is a doorway: frame it
    gaps.forEach(([g0, g1]) => { [g0, g1].forEach((g) => { const X = along === 'x' ? g : x0, Z = along === 'x' ? z0 : g; box(0.18, 2.6, 0.5, capM, X, 0, Z, world, true); }); if (upperFrom < WALL_H) { const mid = (g0 + g1) / 2, X = along === 'x' ? mid : x0, Z = along === 'x' ? z0 : mid; box(along === 'x' ? g1 - g0 : 0.4, WALL_H - 2.6, along === 'x' ? 0.4 : g1 - g0, wallM, X, 2.6, Z, side.upper, false); } });
  };
  const back = mk('back', new THREE.Vector3(0, 0, -1)), left = mk('left', new THREE.Vector3(-1, 0, 0)), right = mk('right', new THREE.Vector3(1, 0, 0)), front = mk('front', new THREE.Vector3(0, 0, 1));
  run(back, SHOP_X0, SHOP_Z0, SHOP_X1, SHOP_Z0);
  box(26.8 + XOFF, 0.35, 0.7, capM, 2.5 - XOFF / 2, WALL_H, -6.6, back.upper, false);
  run(left, SHOP_X0, SHOP_Z0, SHOP_X0, SHOP_Z1, [[1.0, 2.4]]);
  run(right, SHOP_X1, SHOP_Z0, SHOP_X1, SHOP_Z1);
  // front: roll-up doors over the bays, then a wall with the people door by the lounge
  const doorsEnd = bayX(BAY_SLOTS - 1) + 1.55;
  run(front, doorsEnd, SHOP_Z1, SHOP_X1, SHOP_Z1, [[DOOR_X - 0.85, DOOR_X + 0.85]]);
  run(front, SHOP_X0, SHOP_Z1, bayX(0) - 1.5, SHOP_Z1);
  box(doorsEnd - SHOP_X0, WALL_H - 3.45, 0.4, wallM, (SHOP_X0 + doorsEnd) / 2, 3.45, SHOP_Z1 - 0.15, front.upper, false); // header over the doors
  box(doorsEnd - SHOP_X0 + 0.2, 0.3, 0.5, trimM, (SHOP_X0 + doorsEnd) / 2, 3.35, SHOP_Z1 - 0.15, front.upper, false);
  // big front windows into the lounge
  const glassM = new THREE.MeshStandardMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0.2, depthWrite: false });
  [[9.4, 12.6]].forEach(([w0, w1]) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w1 - w0, 2.3, 0.08), glassM); g.position.set((w0 + w1) / 2, WALL_LOW + 1.25, SHOP_Z1); front.upper.add(g); });
  // corner posts stand full height on every side so the shop keeps its outline when cut
  [[SHOP_X0, SHOP_Z0], [SHOP_X1, SHOP_Z0], [SHOP_X0, SHOP_Z1], [SHOP_X1, SHOP_Z1]].forEach(([x, z]) => box(0.6, WALL_LOW + 0.25, 0.6, capM, x, 0, z, world, false));
  [[SHOP_X0, SHOP_Z0], [SHOP_X1, SHOP_Z0]].forEach(([x, z]) => box(0.6, WALL_H - WALL_LOW, 0.6, capM, x, WALL_LOW, z, back.upper, false));
  [[SHOP_X0, SHOP_Z1], [SHOP_X1, SHOP_Z1]].forEach(([x, z]) => box(0.6, WALL_H - WALL_LOW, 0.6, capM, x, WALL_LOW, z, front.upper, false));
  syncWallCut(true);
}
// cut the sides that face the camera
const _camFlat = new THREE.Vector3();
function syncWallCut(force) {
  if (!WALLS3D.sides.length) return;
  _camFlat.set(CAM_DIR.x, 0, CAM_DIR.z).normalize();
  for (const sd of WALLS3D.sides) {
    const cut = sd.normal.dot(_camFlat) > 0.2;
    if (cut === sd.cut && !force) continue;
    sd.cut = cut; sd.upper.visible = !cut;
  }
  BAYS3D.forEach((B) => { if (B.door) B.door.userData.cut = WALLS3D.front && !WALLS3D.front.visible; });
}

/* ---- rooms for the other scenes: four walls with the same cutaway as the shop */
function buildRoom(cx, cz, w, d, { wallMat, floorMat, h = 4.2, trim = '#22b89a', doorFront = null } = {}) {
  const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w, d), floorMat); fl.rotation.x = -Math.PI / 2; fl.position.set(cx, 0.02, cz); fl.receiveShadow = true; world.add(fl);
  // a dark base around the room so it doesn't float in the sky
  const base = new THREE.Mesh(new THREE.PlaneGeometry(w + 30, d + 30), mat('#2a3140', { roughness: 1 })); base.rotation.x = -Math.PI / 2; base.position.set(cx, -0.02, cz); world.add(base);
  const trimM = mat(trim), cutM = mat('#2b3240');
  const sides = [['back', new THREE.Vector3(0, 0, -1), x0, z0, x1, z0], ['front', new THREE.Vector3(0, 0, 1), x0, z1, x1, z1], ['left', new THREE.Vector3(-1, 0, 0), x0, z0, x0, z1], ['right', new THREE.Vector3(1, 0, 0), x1, z0, x1, z1]];
  const out = {};
  sides.forEach(([name, n, ax, az, bx, bz]) => {
    const g = new THREE.Group(); world.add(g); WALLS3D.sides.push({ name, normal: n, upper: g, cut: false }); out[name] = g;
    const alongX = az === bz, len = alongX ? bx - ax : bz - az, mx = (ax + bx) / 2, mz = (az + bz) / 2;
    const gaps = name === 'front' && doorFront ? [[doorFront - 1.6, doorFront + 1.6]] : [];
    const a0 = alongX ? ax : az, a1 = alongX ? bx : bz; let cur = a0; const pieces = [];
    gaps.forEach(([g0, g1]) => { pieces.push([cur, g0]); cur = g1; }); pieces.push([cur, a1]);
    pieces.forEach(([p0, p1]) => {
      const L = p1 - p0, m = (p0 + p1) / 2, X = alongX ? m : mx, Z = alongX ? mz : m, W = alongX ? L : 0.35, D = alongX ? 0.35 : L;
      box(W, WALL_LOW, D, wallMat, X, 0, Z, world, false);
      box(alongX ? L : 0.4, 0.45, alongX ? 0.4 : L, trimM, X, 0, Z, world, false);
      box(alongX ? L : 0.38, 0.06, alongX ? 0.38 : L, cutM, X, WALL_LOW, Z, world, false);
      box(W, h - WALL_LOW, D, wallMat, X, WALL_LOW, Z, g, false);
    });
    void len;
  });
  [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].forEach(([x, z]) => box(0.5, WALL_LOW + 0.2, 0.5, mat('#1f2633'), x, 0, z, world, false));
  return out;
}
/* ---- My Cars garage: starts as a cramped old shed, upgrades into a clean garage and then a showroom with a podium */
const GARAGE = [
  { name: 'Old Shed', cap: 12, cols: 6, d: 11.6, c: 0, l: 1, desc: '12 spots, one bare bulb' },
  { name: 'Clean Garage', cap: 16, cols: 8, d: 11.6, c: 18000, l: 5, desc: '16 spots, bright lights, tool chests' },
  { name: 'Showroom', cap: 20, cols: 10, d: 17.6, c: 75000, l: 10, desc: '20 spots, polished floor, neon and a podium for your favorite car' },
];
const garageLv = () => clamp(Math.floor(Number(S && S.garage) || 0), 0, GARAGE.length - 1);
const maxCars = () => GARAGE[garageLv()].cap;
const garageW = () => GARAGE[garageLv()].cols * 2.8 + 2.4;
const garageD = () => GARAGE[garageLv()].d;
function layoutLot() {
  const G = GARAGE[garageLv()]; LOT.length = 0;
  for (let r = 0; r < 2; r++) for (let c = 0; c < G.cols; c++) LOT.push(new THREE.Vector3(CARS_X - (G.cols - 1) * 1.4 + c * 2.8, 0, -2.7 + r * 5.0 - (G.d > 12 ? 3 : 0)));
}
let carsRoomG = null, carsRoomLv = -1;
const PODIUM = { car: null, uid: null, key: '', disc: null, spot: null };
function rebuildCarsRoom() {
  if (carsRoomG) {
    const dead = new Set(); carsRoomG.traverse((o) => dead.add(o));
    WALLS3D.sides = WALLS3D.sides.filter((s) => !dead.has(s.upper));
    for (let k = pickables.length - 1; k >= 0; k--) if (dead.has(pickables[k])) pickables.splice(k, 1);
    world.remove(carsRoomG); carsRoomG.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    if (PODIUM.car) { disposeCar(PODIUM.car); PODIUM.car = null; PODIUM.key = ''; }
  }
  layoutLot(); carsRoomLv = garageLv();
  const n0 = world.children.length;
  buildCarsRoomLv(garageLv());
  carsRoomG = new THREE.Group(); carsRoomG.name = 'carsRoom';
  world.children.slice(n0).forEach((o) => carsRoomG.add(o));
  world.add(carsRoomG);
  neonBuild();
  if (winterSeason()) xmasGarage();
  if (typeof syncLot === 'function' && S && S.cars) { for (const [, e] of lotCars) if (!e.car.driving) e.car.root.position.set(0, -50, 0); syncLot(); }
}
function buildCarsRoomLv(lv) {
  const cx = CARS_X, cz = garageD() > 12 ? 0 : 0, W = garageW(), D = garageD(), G = GARAGE[lv];
  let floor, wallM, trim;
  if (lv === 0) { // old shed: plain cartoon concrete in big slabs, plywood walls
    floor = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#8f887b'; g.fillRect(0, 0, w, h); g.fillStyle = '#857e72'; g.fillRect(0, 0, w / 2, h / 2); g.fillRect(w / 2, h / 2, w / 2, h / 2); g.fillStyle = '#6f695e'; g.fillRect(0, h / 2 - 1, w, 3); g.fillRect(w / 2 - 1, 0, 3, h); g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h); }, [5, 4]), roughness: 0.95 });
    wallM = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => { for (let x = 0; x < w; x += 64) { g.fillStyle = pick(['#a07a50', '#946f47', '#a9845a']); g.fillRect(x, 0, 63, h); speckle(g, 64, h, 80, ['#86613b', '#b58f62'], 2); g.fillStyle = '#5e4128'; g.fillRect(x + 62, 0, 2, h); } }, [6, 1]), roughness: 0.95 });
    trim = '#6b4a2a';
  } else if (lv === 1) {
    floor = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#3b4250'; g.fillRect(0, 0, w, h); speckle(g, w, h, 2600, ['#4a5262', '#2f3541', '#6a7385'], 2); }, [6, 5]), roughness: 0.35, metalness: 0.15 });
    wallM = mat('#e9e2d4', { roughness: 0.9 }); trim = '#ffc533';
  } else {
    floor = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#20252e'; g.fillRect(0, 0, w, h); speckle(g, w, h, 1200, ['#2a303b', '#181c23'], 2); g.strokeStyle = 'rgba(255,255,255,.06)'; g.lineWidth = 2; for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(w, x); g.stroke(); } }, [8, 6]), roughness: 0.12, metalness: 0.35 });
    wallM = mat('#f4f4f2', { roughness: 0.7 }); trim = '#1fd1b2';
  }
  const R = buildRoom(cx, cz, W, D, { wallMat: wallM, floorMat: floor, trim, doorFront: cx });
  CARS3D.floor = floor; CARS3D.wall = wallM; CARS3D.key = '';
  CARS3D.fd = { map: floor.map, r: floor.roughness, m: floor.metalness, c: floor.color.clone() }; CARS3D.wd = { map: wallM.map, c: wallM.color.clone() };
  // parking spots
  const lineM = new THREE.MeshBasicMaterial({ color: lv === 0 ? '#d9cfb8' : '#f4f1e8', transparent: lv === 0, opacity: lv === 0 ? 0.55 : 1 });
  const half = LOT.length / 2;
  LOT.forEach((p, i) => {
    [-1.4, 1.4].forEach((dx) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 4.4), lineM); l.rotation.x = -Math.PI / 2; l.position.set(p.x + dx, 0.03, p.z); world.add(l); });
    const n = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: signTex(String(i + 1), lv === 2 ? '#1fd1b2' : lv === 0 ? '#d9cfb8' : '#ffc533', '#1f2633', 256, 128), transparent: true })); n.rotation.x = -Math.PI / 2; n.position.set(p.x, 0.035, p.z + (i < half ? -2.0 : 2.0)); world.add(n);
  });
  LOT.forEach((p, i) => hitbox(2.1, 1.6, 3.2, p, { type: 'lot', i }));
  const backZ = cz - D / 2;
  const signTxt = lv === 2 ? 'SHOWROOM' : 'MY CARS';
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(lv === 0 ? 4.2 : 6, lv === 0 ? 1.1 : 1.5), new THREE.MeshStandardMaterial({ map: signTex(signTxt, lv === 0 ? '#c9b48a' : lv === 2 ? '#1f2633' : '#ffc533', lv === 0 ? '#5a3a1e' : lv === 2 ? '#1fd1b2' : '#1f2633'), roughness: 0.6, emissive: '#ffffff', emissiveIntensity: lv === 2 ? 0.6 : 0.15 }));
  sign.material.emissiveMap = sign.material.map; sign.position.set(cx, 3.2, backZ + 0.2); if (lv === 0) sign.rotation.z = 0.04; R.back.add(sign);
  if (lv === 0) {
    // one bare bulb, cardboard boxes, a pile of old tires, a cobwebbed shelf
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshStandardMaterial({ color: '#fff0c0', emissive: '#ffcf70', emissiveIntensity: 2.5 })); bulb.position.set(cx, 3.5, 0); world.add(bulb);
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.7), mat('#222')); cord.position.set(cx, 3.95, 0); world.add(cord);
    const pl = new THREE.PointLight('#ffd08a', 9, 15, 1.6); pl.position.set(cx, 3.4, 0); world.add(pl);
    const boxM = mat('#b78a55', { roughness: 0.95 });
    [[-W / 2 + 0.7, backZ + 0.6, 0.9], [-W / 2 + 1.5, backZ + 0.55, 0.7], [-W / 2 + 0.8, backZ + 0.6, 0.55, 0.9]].forEach(([x, z, s, y = 0]) => box(s, s * 0.8, s, boxM, cx + x, y, z));
    const tireM = mat('#25272c', { roughness: 0.95 });
    for (let k = 0; k < 5; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.15, 8, 14), tireM); t.rotation.x = Math.PI / 2; t.rotation.z = rand(-0.3, 0.3); t.position.set(cx + W / 2 - 0.8 + rand(-0.1, 0.1), 0.15 + k * 0.28, backZ + 0.8); world.add(t); }
    box(0.4, 1.6, 2.2, mat('#7a5a38'), cx - W / 2 + 0.3, 0, -0.6, world, false);
    return;
  }
  const redM = mat('#d8312a', { roughness: 0.4, metalness: 0.2 });
  [cx - W / 2 + 1.4, cx + W / 2 - 2.4].forEach((x) => { box(1.1, 1.0, 0.6, redM, x + 0.5, 0, backZ + 0.55); box(1.12, 0.06, 0.62, mat('#1f2633'), x + 0.5, 1.0, backZ + 0.55, world, false); });
  const tireM = mat('#25272c', { roughness: 0.95 });
  for (let k = 0; k < 4; k++) for (let j = 0; j < 2; j++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.15, 8, 16), tireM); t.position.set(cx - W / 2 + 0.45, 0.5 + j * 0.8, -2.6 + k * 0.42); t.rotation.y = Math.PI / 2; world.add(t); }
  const pl = new THREE.PointLight('#fff4e0', lv === 2 ? 22 : 16, W + 6, 1.3); pl.position.set(cx, 3.8, 0); world.add(pl);
  place('furn:pottedPlant', cx + W / 2 - 0.7, backZ + 0.7, 1.8);
  if (lv === 2) {
    // neon strip along the back wall and a turning podium up front for your favorite car
    const neon = new THREE.Mesh(new THREE.BoxGeometry(W - 1, 0.08, 0.08), new THREE.MeshStandardMaterial({ color: '#1fd1b2', emissive: '#1fd1b2', emissiveIntensity: 3 })); neon.position.set(cx, 2.3, backZ + 0.25); neon.name = 'stockNeon'; world.add(neon);
    place('furn:pottedPlant', cx - W / 2 + 0.7, cz + D / 2 - 0.7, 1.8);
    const px = cx + 2.8, pz = cz + D / 2 - 4.3;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.15, 0.3, 40), mat('#1f2633', { roughness: 0.3, metalness: 0.6 })); base.position.set(px, 0.15, pz); base.castShadow = true; base.receiveShadow = true; world.add(base);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.02, 0.05, 8, 48), new THREE.MeshStandardMaterial({ color: '#1fd1b2', emissive: '#1fd1b2', emissiveIntensity: 2.5 })); ring.rotation.x = Math.PI / 2; ring.position.set(px, 0.3, pz); world.add(ring);
    const disc = new THREE.Group(); disc.position.set(px, 0.31, pz); world.add(disc); hitbox(4, 1.8, 4, new THREE.Vector3(px, 0, pz), { type: 'podium' }); PODIUM.disc = disc; PODIUM.spot = new THREE.Vector3(px, 0, pz);
    const spot = new THREE.SpotLight('#ffffff', 40, 9, 0.5, 0.5, 1.2); spot.position.set(px, 4.0, pz + 0.4); spot.target.position.set(px, 0, pz); world.add(spot, spot.target);
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshStandardMaterial({ map: signTex('FAVORITE', '#1fd1b2', '#1f2633', 512, 128), roughness: 0.5 })); plaque.position.set(px, 0.15, pz + 2.17); world.add(plaque);
  } else PODIUM.disc = null;
}
// the podium shows your favorite car (your race car unless you pick another)
function syncPodium() {
  if (!PODIUM.disc || NET.visit) { if (PODIUM.car) { disposeCar(PODIUM.car); PODIUM.car = null; PODIUM.key = ''; } return; }
  const c = S.cars.find((x) => x.uid === S.fav) || S.cars.find((x) => x.uid === S.activeCar) || S.cars[0]; if (!c) return;
  const d = carDef(c.id), key = c.uid + '|' + lotKey(c);
  if (PODIUM.key === key) return;
  if (!ASSETS['car:' + d.model]) { need(['car:' + d.model]).then(() => { PODIUM.key = ''; syncPodium(); }); return; }
  if (PODIUM.car) disposeCar(PODIUM.car);
  PODIUM.car = makeCar(d.model, c); PODIUM.disc.add(PODIUM.car.root); PODIUM.key = key; PODIUM.uid = c.uid;
}
function podiumTick(dt) { if (PODIUM.disc && camState.scene === 'cars') PODIUM.disc.rotation.y += dt * 0.4; }


/* ------------------------------------------------------------------ Christmas decorations (Dec 12): a town tree in the park,
   snowmen, wreaths in the shop and a little tree in My Cars. Only in December and the first days of January. */
const XMAS = { lights: [], t: 0 };
function xmasLightMats() {
  if (XMAS.mats) return XMAS.mats;
  XMAS.mats = ['#ff4040', '#ffc533', '#3ddc6a', '#4aa3ff', '#ff7ad9'].map((c, i) => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.2, roughness: 0.3 }); XMAS.lights.push({ m, ph: i * 1.3 }); return m; });
  return XMAS.mats;
}
function xmasTree(x, z, sc, parent = world, gifts = true) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); parent.add(g);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.5, 8), mat('#6b4423', { roughness: 0.9 })); trunk.position.y = 0.25; g.add(trunk);
  const pine = mat('#1f7a43', { roughness: 0.8 }), pine2 = mat('#2a9455', { roughness: 0.8 });
  [[0.95, 1.0, 0.45], [0.75, 0.9, 1.05], [0.52, 0.8, 1.6]].forEach(([r, h, y], k) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 10), k % 2 ? pine2 : pine); c.position.y = y + h / 2; c.castShadow = true; g.add(c); });
  // bulbs spiral round the tree
  const M = xmasLightMats(), geo = new THREE.SphereGeometry(0.06, 8, 6);
  for (let i = 0; i < 34; i++) {
    const u = i / 34, y = 0.55 + u * 1.75, r = 0.9 * (1 - u * 0.78) + 0.03, a = u * Math.PI * 7.5;
    const b = new THREE.Mesh(geo, M[i % M.length]); b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); g.add(b);
  }
  // a gold star on top
  const shape = new THREE.Shape(); for (let i = 0; i < 10; i++) { const rr = i % 2 ? 0.08 : 0.2, a = Math.PI / 2 + (i * Math.PI) / 5; const px = Math.cos(a) * rr, py = Math.sin(a) * rr; i ? shape.lineTo(px, py) : shape.moveTo(px, py); }
  const starM = new THREE.MeshStandardMaterial({ color: '#ffd23a', emissive: '#ffc21f', emissiveIntensity: 1.4, roughness: 0.3, metalness: 0.3 });
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false }), starM); star.position.set(0, 2.55, -0.025); g.add(star); XMAS.lights.push({ m: starM, ph: 0, star: true });
  if (gifts) [['#d8312a', '#ffd23a', 0.55, 0.2, 0.34], ['#2d6cdf', '#f4f1e8', -0.5, 0.35, 0.28], ['#3fae49', '#d8312a', 0.15, 0.62, 0.24], ['#a45bff', '#ffd23a', -0.2, -0.6, 0.3]].forEach(([c, rb, dx, dz, w]) => {
    const bx = new THREE.Mesh(new THREE.BoxGeometry(w, w * 0.8, w), mat(c, { roughness: 0.6 })); bx.position.set(dx, w * 0.4, dz); bx.rotation.y = dx * 2; bx.castShadow = true; g.add(bx);
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.01, w * 0.8 + 0.01, 0.05), mat(rb)); r1.position.copy(bx.position); r1.rotation.y = bx.rotation.y; g.add(r1);
    const r2 = r1.clone(); r2.rotation.y += Math.PI / 2; g.add(r2);
  });
  return g;
}
function snowman(x, z, ry = 0, sc = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(sc); world.add(g);
  const snow = mat('#f7f9fc', { roughness: 0.9 });
  [[0.42, 0.38], [0.3, 0.98], [0.22, 1.42]].forEach(([r, y]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), snow); b.position.y = y; b.castShadow = true; g.add(b); });
  const ink = mat('#1f2633');
  [-0.08, 0.08].forEach((dx) => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), ink); e.position.set(dx, 1.48, 0.2); g.add(e); });
  [1.08, 0.95, 0.82].forEach((y) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), ink); b.position.set(0, y, 0.29); g.add(b); });
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.2, 8), mat('#ff8a1f')); nose.rotation.x = Math.PI / 2; nose.position.set(0, 1.42, 0.3); g.add(nose);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.05, 6, 16), mat('#d8312a')); scarf.rotation.x = Math.PI / 2; scarf.position.y = 1.22; g.add(scarf);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.28, 0.03), mat('#d8312a')); tail.position.set(0.13, 1.08, 0.2); tail.rotation.z = 0.25; g.add(tail);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 14), ink); brim.position.y = 1.6; g.add(brim);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.24, 14), ink); top.position.y = 1.73; g.add(top);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.05, 14), mat('#d8312a')); band.position.y = 1.64; g.add(band);
  [-1, 1].forEach((sd) => { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.55, 5), mat('#6b4423')); arm.position.set(sd * 0.45, 1.08, 0); arm.rotation.z = sd * -1.0; g.add(arm); });
  return g;
}
function wreath(x, y, z, r, parent = world) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.32, 8, 22), mat('#1f7a43', { roughness: 0.8 })); g.add(ring);
  const M = xmasLightMats(), geo = new THREE.SphereGeometry(r * 0.1, 6, 5);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; const b = new THREE.Mesh(geo, M[i % M.length]); b.position.set(Math.cos(a) * r, Math.sin(a) * r, r * 0.3); g.add(b); }
  const bow = mat('#d8312a', { roughness: 0.5 });
  [-1, 1].forEach((sd) => { const l = new THREE.Mesh(new THREE.ConeGeometry(r * 0.28, r * 0.5, 4), bow); l.rotation.z = sd * Math.PI / 2; l.position.set(sd * r * 0.25, -r, r * 0.3); g.add(l); });
  const knot = new THREE.Mesh(new THREE.SphereGeometry(r * 0.12, 8, 6), bow); knot.position.set(0, -r, r * 0.33); g.add(knot);
  return g;
}
function xmasGarage() {
  if (!carsRoomG) return;
  const n0 = world.children.length, W = garageW(), D = garageD(), lv = garageLv();
  xmasTree(CARS_X + W / 2 - (lv === 1 ? 0.75 : 1.1), D / 2 - 0.95, lv === 2 ? 0.95 : 0.75, world, true);
  wreath(CARS_X, 1.6, -D / 2 + 0.24, 0.36);
  world.children.slice(n0).forEach((o) => carsRoomG.add(o));
}
function xmasTick(dt) {
  if (!XMAS.lights.length) return;
  XMAS.t += dt;
  for (const L of XMAS.lights) L.m.emissiveIntensity = L.star ? 1.2 + Math.sin(XMAS.t * 2.2) * 0.35 : 0.35 + Math.max(0, Math.sin(XMAS.t * 1.7 + L.ph)) * 1.4;
}
/* ------------------------------------------------------------------ garage neon (Dec 12, Jordan): light strips and neon signs for
   My Cars, tried on the wall first, then bought. Bought ones swap in and out for free. */
const NEON_STRIPS = [
  { id: 'teal', name: 'Teal', col: '#1fd1b2', c: 2500, l: 1 },
  { id: 'pink', name: 'Pink', col: '#ff3d9a', c: 2500, l: 1 },
  { id: 'purple', name: 'Purple', col: '#a45bff', c: 2500, l: 1 },
  { id: 'red', name: 'Red', col: '#ff3b3b', c: 2500, l: 1 },
  { id: 'blue', name: 'Blue', col: '#2f8bff', c: 2500, l: 1 },
  { id: 'green', name: 'Green', col: '#3dff7a', c: 2500, l: 1 },
  { id: 'gold', name: 'Gold', col: '#ffc21f', c: 4000, l: 4 },
  { id: 'rainbow', name: 'Rainbow', col: 'rainbow', c: 12000, l: 10 },
];
const NEON_SIGNS = [
  { id: 'turbo', name: 'TURBO', txt: 'TURBO', col: '#ff3d9a', c: 4000, l: 1 },
  { id: 'nitro', name: 'NITRO', txt: 'NITRO', col: '#2fd4ff', c: 4000, l: 1 },
  { id: 'open', name: 'OPEN 24/7', txt: 'OPEN 24/7', col: '#ff4040', c: 3000, l: 1 },
  { id: 'bolt', name: 'Lightning bolt', shape: 'bolt', col: '#ffe14a', c: 5000, l: 3 },
  { id: 'wrench', name: 'Wrench', shape: 'wrench', col: '#3dff7a', c: 5000, l: 3 },
  { id: 'drift', name: 'DRIFT KING', txt: 'DRIFT KING', col: '#b46bff', c: 6000, l: 5 },
  { id: 'flame', name: 'Flame', shape: 'flame', col: '#ff7a1a', c: 7000, l: 6 },
  { id: 'throttle', name: 'FULL THROTTLE', txt: 'FULL THROTTLE', col: '#ffb020', c: 8000, l: 8 },
  { id: 'lugnut', name: 'LUGNUT LANE', txt: 'LUGNUT LANE', col: '#1fd1b2', c: 10000, l: 10 },
];
var GS_L = null;
function gsBuild() { return { floor: [{ id: 'stock', name: 'Stock floor', c: 0, l: 1, sw: '#8f887b' }, ...[['concrete', '#d9d5cc'], ['checker', 'repeating-conic-gradient(#2a2e36 0 25%,#f1efe9 0 50%) 0 0/12px 12px'], ['epoxyBlue', '#2f6fd6'], ['epoxyRed', '#d23b2a'], ['diamond', 'linear-gradient(135deg,#a9b0b8,#e3e7ec,#a9b0b8)']].map(([id, sw]) => { const f = FLOORS_ALL().find((x) => x.id === id); return { id, name: f.name, c: f.price, l: f.l, sw }; })], wall: [{ id: 'stock', name: 'Stock walls', c: 0, l: 1, sw: '#c9b48a' }, ...[['brick', '#ec6a52'], ['mint', '#9fe3cf'], ['tile', 'repeating-linear-gradient(#f7f8fa 0 6px,#c9ced6 6px 7px)'], ['charcoal', 'linear-gradient(#353a45 58%,#ff5a36 58% 74%,#ffc533 74%)']].map(([id, sw]) => { const w = WALLS_ALL().find((x) => x.id === id); return { id, name: w.name, c: w.price, l: w.l, sw }; })] }; }
var CARS3D = {};
var NEON = { g: null, strip: [], halo: [], light: null, signs: [null, null], signKey: ['', ''], pv: null, slot: 0, hue: 0, tex: {} };
function neonState() {
  let n = S.neon;
  if (!n || typeof n !== 'object') n = S.neon = {};
  if (!Array.isArray(n.own)) n.own = [];
  n.own = n.own.filter((id) => typeof id === 'string' && (NEON_STRIPS.some((x) => 'strip:' + x.id === id) || NEON_SIGNS.some((x) => 'sign:' + x.id === id) || gsList('floor').some((x) => 'floor:' + x.id === id) || gsList('wall').some((x) => 'wall:' + x.id === id)));
  for (const k of ['floor', 'wall']) if (n[k] && !(gsList(k).some((x) => x.id === n[k]) && neonOwns(k, n[k]))) n[k] = null;
  if (n.strip && !n.own.includes('strip:' + n.strip)) n.strip = null;
  if (!Array.isArray(n.signs)) n.signs = [null, null];
  n.signs = [0, 1].map((k) => (n.signs[k] && n.own.includes('sign:' + n.signs[k]) ? n.signs[k] : null));
  return n;
}
// what the wall shows right now: what you own and put up, with a try-on on top
function neonEff() {
  const n = neonState(), e = { strip: n.strip || null, signs: n.signs.slice(), floor: n.floor || null, wall: n.wall || null };
  if (NEON.pv) { if (NEON.pv.kind === 'strip') e.strip = NEON.pv.id; else if (NEON.pv.kind === 'floor' || NEON.pv.kind === 'wall') e[NEON.pv.kind] = NEON.pv.id; else { const o = e.signs.indexOf(NEON.pv.id); if (o >= 0) e.signs[o] = null; e.signs[NEON.pv.slot] = NEON.pv.id; } }
  return e;
}
function neonGlowTex() {
  if (NEON.tex.halo) return NEON.tex.halo;
  return (NEON.tex.halo = canvasTex(64, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
}
function neonPaths(g, shape, w, h) {
  const cx = w / 2, cy = h / 2;
  g.beginPath();
  if (shape === 'bolt') { const P = [[40, -150], [-70, 15], [5, 15], [-40, 150], [80, -25], [5, -25], [40, -150]]; P.forEach(([x, y], i) => (i ? g.lineTo(cx + x, cy + y) : g.moveTo(cx + x, cy + y))); g.closePath(); }
  else if (shape === 'wrench') {
    const hx = cx - 170, hy = cy, r = 80, ax = r * Math.cos(2.55), ay = r * Math.sin(2.55);
    g.moveTo(hx + ax, hy - ay); g.lineTo(hx - 22, hy - 24); g.lineTo(hx - 22, hy + 24); g.lineTo(hx + ax, hy + ay); // the jaw
    g.arc(hx, hy, r, 2.55, 0.33, true); g.lineTo(cx + 210, hy + 26); g.arc(cx + 210, hy, 26, Math.PI / 2, -Math.PI / 2, true); g.lineTo(hx + r * Math.cos(0.33), hy - r * Math.sin(0.33)); g.arc(hx, hy, r, -0.33, -2.55, true);
    g.moveTo(cx + 230, hy); g.arc(cx + 210, hy, 9, 0, Math.PI * 2);
  } else if (shape === 'flame') {
    g.moveTo(cx, cy + 150); g.bezierCurveTo(cx - 130, cy + 150, cx - 150, cy + 30, cx - 80, cy - 50); g.bezierCurveTo(cx - 60, cy - 10, cx - 40, cy, cx - 30, cy + 10);
    g.bezierCurveTo(cx - 40, cy - 70, cx - 10, cy - 120, cx + 20, cy - 160); g.bezierCurveTo(cx + 30, cy - 90, cx + 140, cy - 40, cx + 120, cy + 50); g.bezierCurveTo(cx + 110, cy + 120, cx + 60, cy + 150, cx, cy + 150); g.closePath();
    g.moveTo(cx, cy + 115); g.bezierCurveTo(cx - 50, cy + 115, cx - 60, cy + 60, cx - 20, cy + 20); g.bezierCurveTo(cx, cy + 50, cx + 30, cy + 40, cx + 30, cy + 10); g.bezierCurveTo(cx + 60, cy + 50, cx + 55, cy + 115, cx, cy + 115);
  }
}
function neonSignTex(it) {
  if (NEON.tex[it.id]) return NEON.tex[it.id];
  const t = canvasTex(1024, 384, (g, w, h) => {
    g.lineJoin = g.lineCap = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = 200; g.font = `400 ${fs}px Bungee, Impact, sans-serif`;
    if (it.txt) { const tw = g.measureText(it.txt).width; if (tw > w * 0.9) { fs = Math.floor(fs * (w * 0.9) / tw); g.font = `400 ${fs}px Bungee, Impact, sans-serif`; } }
    const draw = (blur, lw, col, alpha) => {
      g.save(); g.globalAlpha = alpha; g.shadowColor = it.col; g.shadowBlur = blur;
      if (it.txt) { g.lineWidth = lw; g.strokeStyle = col; g.fillStyle = col; if (lw) g.strokeText(it.txt, w / 2, h / 2 + 6); else g.fillText(it.txt, w / 2, h / 2 + 6); }
      else { neonPaths(g, it.shape, w, h); g.lineWidth = lw || 6; g.strokeStyle = col; g.stroke(); }
      g.restore();
    };
    g.translate(w / 2, h / 2); g.scale(it.txt ? 1 : 1.12, it.txt ? 1 : 1.12); g.translate(-w / 2, -h / 2);
    draw(60, it.txt ? 22 : 40, it.col, 0.7); draw(30, it.txt ? 12 : 26, it.col, 1); draw(14, it.txt ? 0 : 16, it.col, 1); draw(4, it.txt ? 0 : 7, '#ffffff', 0.9);
    if (it.txt) { g.save(); g.globalAlpha = 0.9; g.fillStyle = '#fff'; g.shadowColor = it.col; g.shadowBlur = 8; g.font = g.font; g.fillText(it.txt, w / 2, h / 2 + 6); g.restore(); g.save(); g.globalAlpha = 0.45; g.fillStyle = it.col; g.fillText(it.txt, w / 2, h / 2 + 6); g.restore(); }
  });
  return (NEON.tex[it.id] = t);
}
function neonSlotX(k) { return CARS_X + (k ? 1 : -1) * (garageW() / 4 + 0.6); }
function neonBuild() {
  if (!carsRoomG) return;
  const W = garageW(), D = garageD(), backZ = -D / 2, cx = CARS_X;
  const g = new THREE.Group(); g.name = 'neon'; carsRoomG.add(g);
  NEON.g = g; NEON.strip = []; NEON.halo = []; NEON.signs = [null, null]; NEON.signKey = ['', ''];
  const tubeM = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  const haloM = new THREE.MeshBasicMaterial({ color: '#ffffff', map: neonGlowTex(), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const tube = (len, x, y, z, ry) => {
    const t = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, 0.07), tubeM); t.position.set(x, y, z); t.rotation.y = ry; g.add(t); NEON.strip.push(t);
    const hl = new THREE.Mesh(new THREE.PlaneGeometry(len + 0.3, 0.9), haloM); hl.position.set(x, y, z); hl.rotation.y = ry; g.add(hl); NEON.halo.push(hl);
  };
  tube(W - 1, cx, 2.35, backZ + 0.26, 0); // along the top of the back wall
  tube(W - 1, cx, 0.08, backZ + 0.26, 0); // and along the floor under it
  tube(D - 2, cx - W / 2 + 0.26, 2.35, 0, Math.PI / 2); // both side walls
  tube(D - 2, cx + W / 2 - 0.26, 2.35, 0, -Math.PI / 2);
  NEON.tubeM = tubeM; NEON.haloM = haloM;
  NEON.light = new THREE.PointLight('#ffffff', 0, W + 6, 1.4); NEON.light.position.set(cx, 2.4, backZ + 2.2); g.add(NEON.light);
  neonSync();
}
function neonSync() {
  if (!NEON.g || !S) return;
  const e = neonEff(), st = NEON_STRIPS.find((x) => x.id === e.strip);
  gsApply(e);
  NEON.strip.concat(NEON.halo).forEach((m) => { m.visible = !!st; });
  if (st && st.col !== 'rainbow') { NEON.tubeM.color.set(st.col); NEON.haloM.color.set(st.col); }
  NEON.light.intensity = st ? 7 : 0; if (st && st.col !== 'rainbow') NEON.light.color.set(st.col);
  const stock = carsRoomG && carsRoomG.getObjectByName('stockNeon'); if (stock) stock.visible = !st;
  const backZ = -garageD() / 2;
  for (let k = 0; k < 2; k++) {
    const id = e.signs[k] || '', key = id + '|' + garageLv();
    if (NEON.signKey[k] === key) continue;
    if (NEON.signs[k]) { NEON.g.remove(NEON.signs[k]); NEON.signs[k].traverse((o) => { if (o.geometry) o.geometry.dispose(); }); NEON.signs[k] = null; }
    NEON.signKey[k] = key; const it = NEON_SIGNS.find((x) => x.id === id); if (!it) continue;
    const sg = new THREE.Group(); sg.position.set(neonSlotX(k), 3.05, backZ + 0.24);
    const w = Math.min(3.4, garageW() / 4 - 0.6), h = w * 0.375;
    const board = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, h + 0.06, 0.04), new THREE.MeshStandardMaterial({ color: '#14181f', roughness: 0.3, metalness: 0.1, transparent: true, opacity: 0.88 })); sg.add(board);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: neonSignTex(it), transparent: true, depthWrite: false, toneMapped: false })); face.position.z = 0.03; sg.add(face);
    NEON.g.add(sg); NEON.signs[k] = sg;
  }
}
function neonTick(dt) {
  if (!NEON.g) return;
  NEON.g.visible = !NET.visit;
  if (!NEON.g.visible || camState.scene !== 'cars' || !S) return;
  const e = neonEff();
  if (e.strip === 'rainbow') { NEON.hue = (NEON.hue + dt * 0.09) % 1; NEON.tubeM.color.setHSL(NEON.hue, 1, 0.55); NEON.haloM.color.setHSL(NEON.hue, 1, 0.55); NEON.light.color.setHSL(NEON.hue, 1, 0.55); }
  // a soft buzz in the glow, like real neon
  const f = 0.5 + Math.sin(performance.now() / 160) * 0.04 + Math.sin(performance.now() / 47) * 0.02; NEON.haloM.opacity = f;
}
// the camera looks at the back wall while the Neon tab is open
function neonCam(on) {
  if (on && !UI.neonCam && camState.scene === 'cars' && !NET.visit) {
    if (typeof workLeave === 'function') workLeave();
    UI.neonCam = { yaw: camState.wantYaw };
    camState.wantYaw = Math.round(camState.yaw / (Math.PI * 2)) * Math.PI * 2;
    camFocus(new THREE.Vector3(CARS_X, 2.2, -garageD() / 2 + 2.4), clamp(Math.min(1, 16.4 / garageW()) * (innerWidth / innerHeight < 0.8 ? 1.7 : 1.5), 0.9, 1.8));
  } else if (!on && UI.neonCam) { neonCancel(true); const y = UI.neonCam.yaw; UI.neonCam = null; camState.wantYaw = y; camBack(); }
}
function gsList(kind) { if (!GS_L) GS_L = gsBuild(); return GS_L[kind === 'floor' ? 'floor' : 'wall']; }
function neonItem(kind, id) { return (kind === 'strip' ? NEON_STRIPS : kind === 'sign' ? NEON_SIGNS : gsList(kind)).find((x) => x.id === id); }
// free styles, ones bought here, and floors or walls you already bought for the shop are all yours
function neonOwns(kind, id) {
  const it = neonItem(kind, id); if (!it) return false;
  if (!it.c) return true;
  const n = S.neon; if (n && Array.isArray(n.own) && n.own.includes(kind + ':' + id)) return true;
  return (kind === 'floor' || kind === 'wall') && !!(S.style && Array.isArray(S.style.own) && S.style.own.includes(id));
}
function gsApply(e) {
  if (!CARS3D.floor) return; const key = (e.floor || '') + '|' + (e.wall || ''); if (CARS3D.key === key) return; CARS3D.key = key;
  const F = CARS3D.floor, f = e.floor && e.floor !== 'stock' ? e.floor : null;
  if (f) { F.map = floorTex(f); F.color.set('#ffffff'); F.roughness = f.startsWith('epoxy') ? 0.35 : 0.75; F.metalness = f === 'diamond' ? 0.5 : 0; }
  else { F.map = CARS3D.fd.map; F.color.copy(CARS3D.fd.c); F.roughness = CARS3D.fd.r; F.metalness = CARS3D.fd.m; }
  F.needsUpdate = true;
  const Wm = CARS3D.wall, w = e.wall && e.wall !== 'stock' ? e.wall : null;
  if (w) { Wm.map = wallTex(w); Wm.color.set('#ffffff'); } else { Wm.map = CARS3D.wd.map; Wm.color.copy(CARS3D.wd.c); }
  Wm.needsUpdate = true;
}
function neonBar() {
  let b = $('#pvBar');
  document.body.classList.toggle('previewing', !!NEON.pv || !!PV);
  if (!NEON.pv) { if (!PV && b) b.hidden = true; return; }
  if (!b) { b = document.createElement('div'); b.id = 'pvBar'; $('#app').appendChild(b); }
  const it = neonItem(NEON.pv.kind, NEON.pv.id), cost = it.c;
  b.innerHTML = `<div class="pvTxt"><span><b>${esc(NEON.pv.label)}</b> · $${fmt(cost)}</span><small>Buy it?</small></div><button class="btn ghost sm" data-act="neonNo">No</button>${S.coins < cost ? `<button class="btn sm short" data-act="neonBuy">Need $${fmt(cost - S.coins)}</button>` : `<button class="btn sm" data-act="neonBuy">Buy</button>`}`;
  b.hidden = false; bindActions(b);
}
function neonCancel(quiet) { if (!NEON.pv) return; NEON.pv = null; neonBar(); neonSync(); if (!quiet) { AU.click(); if (UI.view) renderSheet(); } }
function neonLabel(kind, it, slot) { return kind === 'floor' ? (it.id === 'stock' ? it.name : `${it.name} floor`) : kind === 'wall' ? (it.id === 'stock' ? it.name : `${it.name} walls`) : kind === 'strip' ? `${it.name} light strips` : `${it.name} sign${slot != null ? (slot ? ' (right)' : ' (left)') : ''}`; }
function neonView() {
  const n = neonState(), e = neonEff();
  const gsRow = (kind, it) => {
    const own = neonOwns(kind, it.id), lock = it.l > S.level, on = (n[kind] || 'stock') === it.id;
    const shopOwn = it.c && !(n.own || []).includes(kind + ':' + it.id) && own;
    const right = lock ? `<span class="tag">Level ${it.l}</span>` : on ? '<span class="tag x">In use</span>' : own ? '<span class="tag">Use</span>' : `<span class="tag c">$${fmt(it.c)}</span>`;
    return `<button class="row neonRow ${on ? 'sel' : ''} ${lock ? 'lock' : ''}" data-act="neonTry" data-a="${kind}" data-b="${it.id}"><span class="ic"><span class="neonSw sq" style="background:${it.sw}"></span></span><span class="mid"><b>${esc(it.name)}</b><small>${it.id === 'stock' ? 'The look your garage came with' : shopOwn ? 'Free, you bought it for the shop' : own ? 'Yours, free to use' : lock ? 'Locked' : 'Tap to try it in your garage'}</small></span>${right}</button>`;
  };
  const row = (kind, it) => {
    const own = n.own.includes(kind + ':' + it.id), lock = it.l > S.level;
    const on = kind === 'strip' ? n.strip === it.id : n.signs[NEON.slot] === it.id;
    const elsewhere = kind === 'sign' && !on && n.signs.includes(it.id);
    const sw = it.col === 'rainbow' ? 'background:linear-gradient(90deg,#ff3b3b,#ffc21f,#3dff7a,#2f8bff,#a45bff)' : `background:${it.col};box-shadow:0 0 8px ${it.col}`;
    const right = lock ? `<span class="tag">Level ${it.l}</span>` : on ? '<span class="tag x">Up</span>' : own ? `<span class="tag">${elsewhere ? 'Move here' : 'Put up'}</span>` : `<span class="tag c">$${fmt(it.c)}</span>`;
    return `<button class="row neonRow ${on ? 'sel' : ''} ${lock ? 'lock' : ''}" data-act="neonTry" data-a="${kind}" data-b="${it.id}"><span class="ic"><span class="neonSw" style="${sw}"></span></span><span class="mid"><b>${esc(kind === 'strip' ? it.name : it.name)}</b><small>${own ? (on ? 'Tap to take it down' : 'Yours, free to put up') : lock ? 'Locked' : 'Tap to try it on the wall'}</small></span>${right}</button>`;
  };
  return `<p class="note">Tap one to see it in your garage first. Buy it only if you like it.</p>
    <div class="sec">Floor</div><div class="list">${gsList('floor').map((x) => gsRow('floor', x)).join('')}</div>
    <div class="sec">Walls</div><div class="list">${gsList('wall').map((x) => gsRow('wall', x)).join('')}</div>
    <div class="sec">Light strips</div><div class="list">${NEON_STRIPS.map((x) => row('strip', x)).join('')}</div>
    <div class="sec">Neon signs</div>
    <div class="opts neonSlots">${[0, 1].map((k) => `<button class="opt ${NEON.slot === k ? 'on' : ''}" data-act="neonSlot" data-a="${k}">${k ? 'Right' : 'Left'} spot${e.signs[k] ? ': ' + esc(neonItem('sign', e.signs[k]).name) : ''}</button>`).join('')}${n.signs[NEON.slot] ? `<button class="opt" data-act="neonOff" data-a="${NEON.slot}">Take down</button>` : ''}</div>
    <div class="list">${NEON_SIGNS.map((x) => row('sign', x)).join('')}</div>`;
}
function garageTree() {
  const lv = garageLv();
  return `<div class="tree"><div class="treeHead"><span class="ic">${ICON.car}</span><span class="mid"><b>My Cars garage</b><small>${esc(GARAGE[lv].name)} · ${S.cars.length}/${maxCars()} cars</small></span><span class="tag x">${lv + 1}/${GARAGE.length}</span></div>${GARAGE.map((g, k) => {
    if (k <= lv || k > lv + 2) return '';
    const own = k <= lv, next = k === lv + 1, lock = g.l > S.level;
    const end = own ? '<span class="tag x">Owned</span>' : next ? (lock ? `<span class="tag t">Lv ${g.l}</span>` : `<button class="btn sm" data-act="buyGarage"><span class="tag c">${fmt(g.c)}</span></button>`) : `<span class="tag t">${lock ? `Lv ${g.l}` : fmt(g.c)}</span>`;
    return `<div class="node ${own ? 'own' : next ? 'next' : 'later'}"><i class="pip"></i><span class="mid"><b>${esc(g.name)}</b><small>${esc(g.desc)}</small></span><span class="end">${end}</span></div>`;
  }).join('')}</div>`;
}

/* ---- shop dressing: every Store upgrade adds something you can see on or around the shop */
let NIGHT = 0;
const DRESS = { g: null, keys: '', anim: [], pop: [], beams: [], flags: [], bulbs: [], robots: [] };
function dressList() {
  const m = upg('money'), h = upg('hustle'), s = upg('speed'), T = m + h + s, L = [];
  if (T >= 3) L.push('bunting'); if (T >= 7) L.push('planters');
  if (m >= 1) L.push('loyalty'); if (m >= 2) L.push('reviews'); if (m >= 3) L.push('parts'); if (m >= 4) L.push('fleet'); if (m >= 5) L.push('celeb');
  if (h >= 1) L.push('coffee'); if (h >= 2) L.push('awning'); if (h >= 3) L.push('gems'); if (h >= 4) L.push('lights'); if (h >= 5) L.push('express');
  if (s >= 4) L.push('pit'); if (s >= 5) L.push('robots');
  return L;
}
function glowMat(c, on = 2.2, off = 0.6) { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: off, roughness: 0.4 }); lamps.push({ m, on, off }); return m; }
function dressPiece(key) {
  const g = new THREE.Group(), backG = new THREE.Group(), ink = mat('#1f2633'), gold = mat('#e8b93a', { roughness: 0.3, metalness: 0.7 });
  const B = (w, h, d, m, x, y, z, p = g, c = false) => box(w, h, d, m, x, y, z, p, c);
  const C = (rt, rb, h, m, x, y, z, seg = 12, p = g) => cyl(rt, rb, h, m, x, y, z, seg, p);
  const plate = (tex, w, h, x, y, z, p = g, glow = 0) => { const mm = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, transparent: true }); if (glow) { mm.emissive = new THREE.Color('#ffffff'); mm.emissiveMap = tex; mm.emissiveIntensity = 0.2; lamps.push({ m: mm, on: glow, off: 0.2 }); } const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mm); pl.position.set(x, y, z); p.add(pl); return pl; };
  let anchor = new THREE.Vector3(2.5, 0, 0);
  if (key === 'bunting') {
    // little triangle flags strung across the front of the shop on two tall poles
    const x0 = SHOP_X0 - 0.25, x1 = SHOP_X1 + 0.25, z = SHOP_Z1 + 0.55, top = 4.1;
    [x0, x1].forEach((x) => { C(0.07, 0.08, top + 0.1, ink, x, 0, z, 8); C(0.13, 0.13, 0.14, gold, x, top + 0.1, z, 10); });
    const cols = ['#ff5a36', '#ffc533', '#22b89a', '#2d6cdf', '#e84a8a'], n = 26;
    const triG = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.26, 0, 0), new THREE.Vector3(0.26, 0, 0), new THREE.Vector3(0, -0.5, 0)]); triG.computeVertexNormals();
    const pts = [];
    for (let k = 0; k <= n; k++) { const t = k / n, x = lerp(x0, x1, t), y = top - Math.sin(t * Math.PI) * 0.9; pts.push(new THREE.Vector3(x, y, z)); if (k < n && k > 0) { const f = new THREE.Mesh(triG, new THREE.MeshStandardMaterial({ color: cols[k % cols.length], side: THREE.DoubleSide, roughness: 0.7 })); f.position.set(x, y, z); g.add(f); DRESS.flags.push({ o: f, ph: k * 0.7, amp: 0.25 }); } }
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#1f2633' })); g.add(line);
    anchor.set(2.5, 3, z);
  } else if (key === 'planters') {
    const potM = mat('#f4f1e8', { roughness: 0.6 }), leaf = mat('#3f9a4c'), leaf2 = mat('#57b866'), bloom = mat('#ff7aa8');
    [[SHOP_X0 + 0.6, SHOP_Z1 + 1.0], [8.95, SHOP_Z1 + 0.9]].forEach(([x, z]) => {
      B(1.1, 0.7, 0.7, potM, x, 0, z); B(1.16, 0.08, 0.76, mat('#22b89a'), x, 0.62, z);
      for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(rand(0.26, 0.36), 0), k % 2 ? leaf : leaf2); b.position.set(x - 0.36 + k * 0.24, 0.95 + rand(0, 0.12), z + rand(-0.1, 0.1)); g.add(b); }
      for (let k = 0; k < 3; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 4), bloom); f.position.set(x - 0.3 + k * 0.3, 1.25, z + 0.15); g.add(f); }
    });
    anchor.set(9, 0.8, SHOP_Z1 + 1);
  } else if (key === 'loyalty') {
    // an A-frame sidewalk board by the people door
    const x = 11.95, z = SHOP_Z1 + 2.05, tex = canvasTex(256, 320, (c, w, h) => { c.fillStyle = '#1f2633'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffc533'; c.lineWidth = 10; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#ffc533'; c.textAlign = 'center'; c.font = '700 40px Bungee, sans-serif'; c.fillText('LOYALTY', w / 2, 80); c.fillText('CARDS', w / 2, 126); c.fillStyle = '#fff'; c.font = '800 30px Nunito, sans-serif'; c.fillText('10th wash', w / 2, 196); c.fillText('is FREE', w / 2, 236); c.fillStyle = '#ff5a36'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(56 + k * 36, 280, 11, 0, 7); c.fill(); } });
    const a = new THREE.Group(); a.position.set(x, 0, z); g.add(a);
    [-1, 1].forEach((sd) => { const p = new THREE.Group(); p.position.z = sd * 0.0; p.rotation.x = sd * 0.2; a.add(p); const brd = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.95), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7, side: THREE.DoubleSide })); brd.position.set(0, 0.5, sd * 0.1); brd.rotation.y = sd > 0 ? 0 : Math.PI; p.add(brd); });
    anchor.set(x, 0.6, z);
  } else if (key === 'reviews') {
    // a big five-star board on the roof edge
    const tex = canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#1f2633'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 26); c.fill(); c.fillStyle = '#ffc533'; c.font = '700 64px Nunito, sans-serif'; c.textAlign = 'center'; c.fillText('★★★★★', w / 2 - 50, 92); c.fillStyle = '#fff'; c.font = '700 54px Bungee, sans-serif'; c.fillText('4.9', w - 92, 96); c.font = '800 24px Nunito, sans-serif'; c.fillStyle = '#9fb0c8'; c.fillText('1,284 happy drivers', w / 2, 140); });
    B(0.12, 0.6, 0.12, ink, 5.6, WALL_H + 0.3, -6.6, backG); B(0.12, 0.6, 0.12, ink, 8.0, WALL_H + 0.3, -6.6, backG);
    plate(tex, 3.4, 1.06, 6.8, WALL_H + 1.35, -6.45, backG, 1.4);
    anchor.set(6.8, WALL_H + 1.3, -6.4);
  } else if (key === 'parts') {
    // a lit glass display of shiny premium parts, mounted on the back wall above the coffee corner
    const x = 9.7, y = 2.05, z = -6.1, P = backG, glass = new THREE.MeshStandardMaterial({ color: '#cfefff', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, depthWrite: false });
    B(1.9, 0.1, 0.55, ink, x, y, z, P); B(1.9, 0.1, 0.55, ink, x, y + 0.9, z, P);
    const gl = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.8, 0.5), glass); gl.position.set(x, y + 0.5, z); P.add(gl);
    const lit = glowMat('#ffffff', 1.6, 0.8); B(1.8, 0.03, 0.45, lit, x, y + 0.86, z, P);
    const chrome = mat('#dfe5ec', { metalness: 0.95, roughness: 0.12 });
    const t = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 20), chrome); t.position.set(x - 0.55, y + 0.38, z); P.add(t);
    const t2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.36, 12), mat('#ff5a36', { metalness: 0.6, roughness: 0.3 })); t2.position.set(x, y + 0.29, z); P.add(t2);
    const t3 = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.07, 6, 16), mat('#e8b93a', { metalness: 0.9, roughness: 0.2 })); t3.position.set(x + 0.55, y + 0.35, z); P.add(t3);
    DRESS.anim.push((dt, T) => { t.rotation.y = T * 0.9; t3.rotation.y = 0.6 + T * 0.7; });
    plate(signTex('PREMIUM PARTS', '#e8b93a', '#1f2633', 1024, 200), 2.0, 0.39, x, 3.35, -6.42, backG);
    anchor.set(x, 2.4, z);
  } else if (key === 'fleet') {
    // flag poles on the roof: you have fleet clients now
    const cols = ['#2d6cdf', '#ff5a36', '#ffc533'];
    [LX(-9.8), LX(-8.6), LX(-7.4)].forEach((x, k) => {
      C(0.05, 0.06, 2.6, mat('#dfe5ec', { metalness: 0.8, roughness: 0.25 }), x, WALL_H + 0.3, -6.6, 8, backG);
      const fg = new THREE.Group(); fg.position.set(x, WALL_H + 2.6, -6.6); backG.add(fg);
      const fm = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55, 6, 1), new THREE.MeshStandardMaterial({ color: cols[k], side: THREE.DoubleSide, roughness: 0.7 })); fm.position.x = 0.47; fg.add(fm);
      const base = fm.geometry.attributes.position.array.slice();
      DRESS.anim.push((dt, T) => { const p = fm.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x0 = base[i * 3]; p.array[i * 3 + 2] = Math.sin(T * 4 + x0 * 5 + k) * 0.09 * (x0 + 0.45); } p.needsUpdate = true; fg.rotation.y = Math.sin(T * 0.6 + k) * 0.25; });
    });
    plate(signTex('FLEET SERVICE', '#2d6cdf', '#ffffff', 1024, 200), 2.6, 0.5, -8.6, 3.5, -6.42, backG);
    anchor.set(-8.6, WALL_H + 2, -6.6);
  } else if (key === 'celeb') {
    // red carpet, velvet ropes and two search beams for the stars
    const x = DOOR_X, z0 = SHOP_Z1 + 0.1, z1 = 7.35;
    const carpet = new THREE.Mesh(new THREE.PlaneGeometry(1.25, z1 - z0), mat('#c4122f', { roughness: 0.9 })); carpet.rotation.x = -Math.PI / 2; carpet.position.set(x, 0.04, (z0 + z1) / 2); carpet.receiveShadow = true; g.add(carpet);
    const ropeM = mat('#8b0f22', { roughness: 0.6 });
    [-1, 1].forEach((sd) => {
      const px = x + sd * 0.95; let prev = null;
      for (let z = z0 + 0.5; z <= z1 - 0.2; z += 1.0) { C(0.04, 0.06, 0.9, gold, px, 0, z, 10); const ball = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), gold); ball.position.set(px, 0.95, z); g.add(ball); if (prev !== null) { const r = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(px, 0.85, prev), new THREE.Vector3(px, 0.6, (prev + z) / 2), new THREE.Vector3(px, 0.85, z)), 8, 0.03, 6), ropeM); g.add(r); } prev = z; }
    });
    const beamM = new THREE.MeshBasicMaterial({ color: '#fff6d8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    [[9.9, 0], [15.2, 1.7]].forEach(([bx, ph]) => {
      const piv = new THREE.Group(); piv.position.set(bx, WALL_H + 0.4, -6.2); backG.add(piv);
      C(0.32, 0.4, 0.4, ink, 0, -0.4, 0, 12, piv);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.1, 14, 16, 1, true), beamM); cone.position.y = 7; cone.rotation.x = Math.PI; piv.add(cone);
      DRESS.beams.push({ piv, ph, m: beamM });
    });
    anchor.set(x, 0.5, 6);
  } else if (key === 'coffee') {
    // neon coffee cup over the lounge
    const tex = canvasTex(256, 256, (c, w, h) => { c.strokeStyle = '#ffd27a'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(64, 112); c.lineTo(80, 200); c.lineTo(160, 200); c.lineTo(176, 112); c.closePath(); c.stroke(); c.beginPath(); c.arc(184, 148, 22, -1.4, 1.4); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 8; [96, 124, 152].forEach((x) => { c.beginPath(); c.moveTo(x, 92); c.quadraticCurveTo(x - 14, 70, x, 50); c.quadraticCurveTo(x + 14, 30, x, 14); c.stroke(); }); });
    plate(tex, 1.15, 1.15, 12.6, 3.75, -6.42, backG, 2.2);
    plate(signTex('FRESH COFFEE', 'rgba(0,0,0,0)', '#ffd27a', 1024, 200), 1.9, 0.37, 12.6, 3.0, -6.42, backG, 2.2);
    anchor.set(12.6, 3.5, -6.4);
  } else if (key === 'awning') {
    // a striped awning and benches out front: the waiting area spills outside
    const x = DOOR_X, z = SHOP_Z1 + 0.05, w = 2.8, dep = 1.4;
    const tex = canvasTex(256, 64, (c, W, H) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f4f1e8' : '#ff5a36'; c.fillRect(i * W / 8, 0, W / 8, H); } });
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(w, dep), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.8 })); aw.position.set(x, 2.95, z + dep / 2); aw.rotation.x = -Math.PI / 2 + 0.45; g.add(aw);
    const val = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.28), new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.8 })); val.position.set(x, 2.55, z + dep * 0.92); g.add(val);
    [-1, 1].forEach((sd) => C(0.04, 0.04, 2.6, ink, x + sd * (w / 2 - 0.05), 0, z + dep * 0.9, 8));
    const wood = mat('#b5793f', { roughness: 0.8 });
    const bench = (bx, bz) => { B(1.5, 0.08, 0.45, wood, bx, 0.45, bz); B(1.5, 0.35, 0.06, wood, bx, 0.55, bz - 0.22); [-0.65, 0.65].forEach((dx) => B(0.08, 0.45, 0.4, ink, bx + dx, 0, bz)); };
    bench(10.9, SHOP_Z1 + 0.75);
    anchor.set(x, 2.5, z + 0.8);
  } else if (key === 'gems') {
    const tex = canvasTex(256, 256, (c, w, h) => { c.strokeStyle = '#4ff3ff'; c.lineWidth = 12; c.lineJoin = 'round'; c.beginPath(); c.moveTo(40, 96); c.lineTo(84, 40); c.lineTo(172, 40); c.lineTo(216, 96); c.lineTo(128, 220); c.closePath(); c.stroke(); c.beginPath(); c.moveTo(40, 96); c.lineTo(216, 96); c.moveTo(84, 40); c.lineTo(108, 96); c.lineTo(128, 220); c.lineTo(148, 96); c.lineTo(172, 40); c.stroke(); });
    const gp = plate(tex, 1.3, 1.3, 10.8, WALL_H + 1.2, -6.45, backG, 2.6);
    B(1.4, 0.3, 0.12, ink, 10.8, WALL_H + 0.3, -6.6, backG);
    DRESS.anim.push((dt, T) => { gp.position.y = WALL_H + 1.2 + Math.sin(T * 1.6) * 0.06; });
    anchor.set(10.8, WALL_H + 1.2, -6.4);
  } else if (key === 'lights') {
    // string lights zig-zag over the lounge
    const bulbG = new THREE.SphereGeometry(0.08, 8, 6), cols = ['#ffd27a', '#ff9ad5', '#9ae8ff', '#c6ff8a'];
    const runs = [[9.45, -4.6, 15.4, -1.0], [15.4, -1.0, 9.45, 2.4], [9.45, 2.4, 15.4, 3.9]];
    runs.forEach(([ax, az, bx, bz], r) => {
      const pts = []; const n = 10;
      for (let k = 0; k <= n; k++) { const t = k / n, p = new THREE.Vector3(lerp(ax, bx, t), 3.9 - Math.sin(t * Math.PI) * 0.45, lerp(az, bz, t)); pts.push(p); if (k > 0 && k < n) { const m = new THREE.MeshStandardMaterial({ color: cols[(k + r) % 4], emissive: cols[(k + r) % 4], emissiveIntensity: 1, roughness: 0.3 }); const b = new THREE.Mesh(bulbG, m); b.position.copy(p).y -= 0.1; g.add(b); DRESS.bulbs.push({ m, ph: k * 1.3 + r }); } }
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#2b3240' })));
    });
    [[9.45, -4.6], [15.4, -1.0], [9.45, 2.4], [15.4, 3.9]].forEach(([x, z]) => C(0.035, 0.035, 3.95, ink, x, 0, z, 6));
    anchor.set(12.4, 3.6, -1);
  } else if (key === 'express') {
    // a rooftop billboard for express road trips
    const tex = canvasTex(512, 220, (c, w, h) => { c.fillStyle = '#22b89a'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f2633'; c.fillRect(0, h - 24, w, 24); c.fillStyle = '#ffc533'; for (let x = 0; x < w; x += 48) c.fillRect(x, h - 14, 26, 6); c.fillStyle = '#fff'; c.font = '700 64px Bungee, sans-serif'; c.textAlign = 'left'; c.fillText('EXPRESS', 26, 92); c.font = '800 34px Nunito, sans-serif'; c.fillText('road trips 25% faster', 28, 150); c.fillStyle = '#ffc533'; c.beginPath(); c.moveTo(420, 40); c.lineTo(490, 90); c.lineTo(420, 140); c.lineTo(420, 110); c.lineTo(372, 110); c.lineTo(372, 70); c.lineTo(420, 70); c.fill(); });
    [12.4, 14.8].forEach((x) => B(0.14, 0.9, 0.14, ink, x, WALL_H + 0.3, -6.6, backG));
    plate(tex, 3.4, 1.46, 13.6, WALL_H + 1.85, -6.45, backG, 1.2);
    anchor.set(13.6, WALL_H + 1.8, -6.4);
  } else if (key === 'pit') {
    // checkered pit-crew banner high on the back wall, plus a wall of race tires
    const tex = canvasTex(512, 64, (c, w, h) => { for (let x = 0; x < w; x += 32) for (let y = 0; y < h; y += 32) { c.fillStyle = ((x + y) / 32) % 2 ? '#1f2633' : '#ffffff'; c.fillRect(x, y, 32, 32); } c.fillStyle = '#ff5a36'; c.fillRect(176, 0, 160, 64); c.fillStyle = '#fff'; c.font = '700 34px Bungee, sans-serif'; c.textAlign = 'center'; c.fillText('PIT CREW', 256, 45); });
    plate(tex, 7.6, 0.95, -5.4, 3.75, -6.42, backG);
    const tireM = mat('#25272c', { roughness: 0.9 }), rimM = mat('#ffc533', { roughness: 0.4 });
    for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.14, 8, 18), tireM); t.position.set(-10.3, 0.48 + k * 0.0, -4.6 + k * 0.62); t.rotation.y = Math.PI / 2; g.add(t); const r = new THREE.Mesh(new THREE.CircleGeometry(0.2, 12), rimM); r.position.set(-10.15, 0.48, -4.6 + k * 0.62); r.rotation.y = Math.PI / 2; g.add(r); }
    anchor.set(-5.4, 3.7, -6.4);
  } else if (key === 'robots') {
    // a little robot arm behind every bay you own
    const armM = mat('#ff8a2b', { roughness: 0.4, metalness: 0.3 }), jointM = mat('#30343d', { roughness: 0.5, metalness: 0.5 });
    for (let i = 0; i < S.bays.length; i++) {
      const bx = bayX(i) + (i === 0 ? 1.05 : -1.05), bz = -5.75, root = new THREE.Group(); root.position.set(bx, 0, bz); g.add(root);
      C(0.26, 0.32, 0.22, jointM, 0, 0, 0, 14, root);
      const yaw = new THREE.Group(); yaw.position.y = 0.22; root.add(yaw);
      const sh = new THREE.Group(); sh.position.y = 0.2; yaw.add(sh); B(0.16, 0.9, 0.16, armM, 0, 0, 0, sh);
      const el = new THREE.Group(); el.position.y = 0.9; sh.add(el); const ball = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), jointM); el.add(ball); B(0.12, 0.7, 0.12, armM, 0, 0, 0, el);
      const tip = glowMat('#4ff3ff', 2.4, 1.2); const tm = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), tip); tm.position.y = 0.72; el.add(tm);
      DRESS.robots.push({ yaw, sh, el, i, ph: i * 1.1 });
    }
    anchor.set(bayX(0) + 1.05, 1, -5.75);
  }
  g.userData.key = key; backG.userData.key = key;
  return { g, backG, anchor };
}
function rebuildShopDress(popNew) {
  if (!WALLS3D.back) return;
  const list = dressList(), keys = list.join(',') + '|' + (list.includes('robots') ? S.bays.length : '');
  if (keys === DRESS.keys) return;
  const had = new Set(DRESS.keys.split('|')[0].split(',').filter(Boolean));
  if (DRESS.g) {
    const mats = new Set();
    [DRESS.g, DRESS.back].forEach((G) => { G.parent && G.parent.remove(G); G.traverse((o) => { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach((m) => mats.add(m)); }); });
    // free the old materials and their sign textures, and stop the night-glow list from growing
    mats.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
    for (let k = lamps.length - 1; k >= 0; k--) if (mats.has(lamps[k].m)) lamps.splice(k, 1);
  }
  DRESS.anim = []; DRESS.beams = []; DRESS.flags = []; DRESS.bulbs = []; DRESS.robots = [];
  DRESS.g = new THREE.Group(); DRESS.back = new THREE.Group(); world.add(DRESS.g); WALLS3D.back.add(DRESS.back); DRESS.keys = keys;
  let fresh = null;
  list.forEach((k) => {
    const p = dressPiece(k); DRESS.g.add(p.g); DRESS.back.add(p.backG);
    if (popNew && !had.has(k)) { fresh = p; [p.g, p.backG].forEach((o) => { o.scale.setScalar(0.01); DRESS.pop.push({ o, t: 0, at: p.anchor }); }); }
  });
  return fresh;
}
let dressChk = 0;
function dressTick(dt) {
  if ((dressChk -= dt) <= 0) { dressChk = 1.5; rebuildShopDress(false); }
  if (!DRESS.g) return;
  const T = performance.now() / 1000;
  for (let k = DRESS.pop.length - 1; k >= 0; k--) {
    const P = DRESS.pop[k]; P.t += dt;
    const t = Math.min(1, P.t / 0.7), s = t < 1 ? 1 + Math.sin(t * Math.PI) * 0.25 * (1 - t) - (1 - t) * (1 - t) * 0.99 : 1;
    // grow from the piece's own spot
    const sc = Math.max(0.01, s); P.o.scale.setScalar(sc); P.o.position.set(P.at.x * (1 - sc), P.at.y * (1 - sc), P.at.z * (1 - sc));
    if (t >= 1) { P.o.scale.setScalar(1); P.o.position.set(0, 0, 0); DRESS.pop.splice(k, 1); }
  }
  DRESS.anim.forEach((f) => f(dt, T));
  DRESS.flags.forEach((F) => { F.o.rotation.x = Math.sin(T * 3 + F.ph) * F.amp; F.o.rotation.y = Math.sin(T * 2.2 + F.ph) * 0.2; });
  DRESS.bulbs.forEach((B) => { B.m.emissiveIntensity = (0.6 + NIGHT * 1.8) * (0.75 + 0.25 * Math.sin(T * 3 + B.ph)); });
  DRESS.beams.forEach((B) => { B.piv.rotation.z = Math.sin(T * 0.5 + B.ph) * 0.55; B.piv.rotation.x = -0.25 + Math.cos(T * 0.37 + B.ph) * 0.2; B.m.opacity = NIGHT * 0.16; });
  DRESS.robots.forEach((R) => { const busy = S.bays[R.i] && S.bays[R.i].job; const sp = busy ? 1.8 : 0.5, a = busy ? 1 : 0.35; R.yaw.rotation.y = Math.sin(T * sp * 0.7 + R.ph) * 1.1 * a + 0.6; R.sh.rotation.z = -0.35 + Math.sin(T * sp + R.ph) * 0.3 * a; R.el.rotation.z = 0.9 + Math.sin(T * sp * 1.3 + R.ph) * 0.4 * a; });
}

function buildReception() {
  const cx = RECEPT_X, cz = 0, W = 12, D = 10.4;
  const floor = new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#c9a77c'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { g.fillStyle = 'rgba(80,50,20,.18)'; g.fillRect(0, y, w, 2); for (let x = (y / 32 % 2) * 64; x < w; x += 128) g.fillRect(x, y, 2, 32); } speckle(g, w, h, 900, ['#b58f62', '#d8b98f']); }, [5, 4]), roughness: 0.7 });
  const wallM = mat('#f2e6cf', { roughness: 0.9 });
  const R = buildRoom(cx, cz, W, D, { wallMat: wallM, floorMat: floor, trim: '#ff5a36', doorFront: cx + 3.6 });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.25), new THREE.MeshStandardMaterial({ map: signTex('RECEPTION', '#ff5a36', '#ffffff'), roughness: 0.6 }));
  sign.position.set(cx - 0.6, 3.1, -D / 2 + 0.2); R.back.add(sign);
  // a board of job postings and a clock on the back wall
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4), new THREE.MeshStandardMaterial({ map: canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#b98a55'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6b4a2a'; g.lineWidth = 10; g.strokeRect(0, 0, w, h); ['#fff7d6', '#ffe0e0', '#dff4ff', '#fff'].forEach((c, k) => { g.fillStyle = c; g.save(); g.translate(30 + k * 52, 40 + (k % 2) * 30); g.rotate((k - 1.5) * 0.08); g.fillRect(0, 0, 44, 56); g.fillStyle = '#9aa3ad'; for (let l = 0; l < 4; l++) g.fillRect(6, 10 + l * 10, 32, 3); g.restore(); }); g.fillStyle = '#1f2633'; g.font = 'bold 22px sans-serif'; g.fillText('NOW HIRING', 56, 150); }), roughness: 0.8 }));
  board.position.set(cx + 3.6, 2.4, -D / 2 + 0.2); R.back.add(board);
  // waiting area: sofa, plant, coffee machine, rug
  place('furn:rugRectangle', cx - 1.0, 1.6, 3.0, 0, 0.03);
  place('furn:loungeSofa', cx - W / 2 + 1.0, 1.2, 1.9, Math.PI / 2);
  place('furn:pottedPlant', cx - W / 2 + 0.7, -D / 2 + 0.7, 1.9);
  place('furn:pottedPlant', cx + W / 2 - 0.7, -D / 2 + 0.7, 1.9);
  box(1.0, 0.9, 0.6, mat('#3a3f4a'), cx + W / 2 - 0.8, 0, -1.0); place('furn:kitchenCoffeeMachine', cx + W / 2 - 0.8, -1.0, 1.6, -Math.PI / 2, 0.9);
  const pl = new THREE.PointLight('#ffe6c0', 12, 16, 1.4); pl.position.set(cx, 3.4, 0); world.add(pl);
}
/* ---- the town around the shop, kept apart from the work area by sidewalks, curbs and fences */
const FUTURE = []; // run-down buildings that become your Custom shop and Build shop
let CS3D = null; // the opened Customs building: its roll-up door, the car inside and the tag over the door
const CS_IN = new THREE.Vector3(-20, 0, -2.8), CS_DOOR = new THREE.Vector3(-19.1, 0, -1.6); // where a car sits inside, and where its worker goes in
// paint booths beside the main lift (Dec 12, Jordan: more bays and workers in the custom shop, paint jobs go there)
const PB_DX = 2.9, PB_Z = -3.4, PB_MAX = 2;
const PB_PRICES = [{ c: 8000, l: 6 }, { c: 30000, l: 12 }];
const pbIn = (i) => new THREE.Vector3(CS_IN.x + (i ? PB_DX : -PB_DX), 0, PB_Z);
const pbSpot = (i) => new THREE.Vector3(CS_IN.x + (i ? 1.45 : -1.45), 0, i ? -3.6 : -1.3);
// the build shop's assembly line (Dec 12, Jordan: a long building with an assembly line, and builds need a worker), in the building's own space
const BL_ST_X = [-6, -3, 0, 3, 6], BL_Z = -1.3, BL_DONE = new THREE.Vector3(0, 0, 1.7);
const FUTURE_FX = []; // paint mist and welding sparks inside the opened shops
function futureTick(dt) {
  if (CS3D) csDoorTick(dt);
  bldTick();
  for (const F of FUTURE_FX) {
    if (!F.fresh.visible) continue;
    if (F.on && !F.on()) { if (!F.off) { F.fx.forEach((p) => { p.sp.material.opacity = 0; }); F.off = true; } continue; }
    F.off = false;
    for (const p of F.fx) {
      p.t = (p.t + dt * (p.kind === 'mist' ? 0.45 : 1.6)) % 1;
      if (p.kind === 'mist') { p.sp.position.set(p.x0 + p.t * 1.6, p.y0 + Math.sin(p.t * 6 + p.x0) * 0.15, p.z0 + Math.sin(p.t * 9) * 0.5); p.sp.scale.setScalar(0.3 + p.t * 0.9); p.sp.material.opacity = Math.sin(p.t * Math.PI) * 0.5; }
      else { const on = Math.random() < 0.6; p.sp.position.set(p.x0 + (Math.random() - 0.5) * 0.3, p.y0 + p.t * 0.6, p.z0 + (Math.random() - 0.5) * 0.3); p.sp.scale.setScalar(on ? 0.12 + Math.random() * 0.25 : 0.01); p.sp.material.opacity = on ? 1 - p.t : 0; }
    }
  }
}
let CASINO_BULBS = null, CASINO_POS = null, CAS_FLASH = 0, CASINO_TAG = null; const casBulbCol = new THREE.Color();
function buildTown() {
  const sideM = mat('#d8d2c6'), curbM = mat('#e9e4da'), fenceM = mat('#3a4150', { roughness: 0.6, metalness: 0.3 });
  // sidewalks that wrap the shop's block, so the town sits outside them
  const hedgeM = mat('#4f9a52', { roughness: 0.9 });
  [LX(-13.9), 25.6].forEach((hx) => { box(0.8, 0.75, 12.6, hedgeM, hx, 0, -1.9, world, false); box(0.2, 0.16, 13.4, curbM, hx + (hx < 0 ? 0.55 : -0.55), 0, -1.6, world, false); });
  box(40.6 + XOFF, 0.12, 2.2, sideM, 6.5 - XOFF / 2, 0, -8.0, world, false);
  // back alley fence between the shop and the houses behind it
  for (let x = LX(-12.6); x <= 25.6; x += 2.4) box(0.1, 1.6, 0.1, fenceM, x, 0, -9.3, world, false);
  box(38.4 + XOFF, 0.08, 0.06, fenceM, 6.5 - XOFF / 2, 1.45, -9.3, world, false); box(38.4 + XOFF, 0.08, 0.06, fenceM, 6.5 - XOFF / 2, 0.8, -9.3, world, false);
  box(1.6, 1.3, 1.1, mat('#2f7d4a', { roughness: 0.6 }), 17.5, 0, -7.0); box(1.7, 0.1, 1.2, mat('#25603a'), 17.5, 1.3, -7.0, world, false); // dumpster
  // houses behind the alley (they hide when the camera turns to look from behind, so they never block the shop)
  const housesG = new THREE.Group(); world.add(housesG); WALLS3D.sides.push({ name: 'houses', normal: new THREE.Vector3(0, 0, -1), upper: housesG, cut: false });
  const roofC = ['#8a3b2a', '#4a5568', '#6b4f3a', '#3d5a80'], wallC = ['#f2d8b0', '#cfe3ea', '#f0e1c8', '#e7c9c1', '#d9e7c4', '#efe6d6'];
  for (let i = 0; i < 9; i++) {
    const x = -22 + i * 5.6 + rand(-0.4, 0.4), z = rand(-13, -12), w = rand(3.8, 4.6), h = rand(2.4, 3.2);
    const hm = mat(pick(wallC)), rm = mat(pick(roofC), { roughness: 0.8 });
    box(w, h, 3.6, hm, x, 0, z, housesG, false);
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 2.7, 1.8, 4, 1), rm); roof.rotation.y = Math.PI / 4; roof.scale.set(w / 3.6, 1, 1); roof.position.set(x, h + 0.9, z); housesG.add(roof);
    const wm = mat('#cfe8ff', { roughness: 0.2 }); [-1, 1].forEach((k) => box(0.7, 0.7, 0.05, wm, x + k * w * 0.27, h * 0.45, z + 1.82, housesG, false));
    box(0.8, 1.4, 0.05, mat('#7a4b2a'), x, 0, z + 1.82, housesG, false);
    box(w + 1.2, 0.5, 0.15, mat('#f4f1e8'), x, 0, z + 2.6, housesG, false); // picket fence
  }
  // skyline far behind the houses
  const skyC = ['#9fb3c8', '#8ea4bb', '#b3c2d3', '#a7b6c9'];
  // a skyline on every side, far out; the side nearest the camera hides so the towers never block the shop
  [[new THREE.Vector3(0, 0, -1), (k) => [-70 + k * 9.5, rand(-52, -42)]], [new THREE.Vector3(0, 0, 1), (k) => [-70 + k * 9.5, rand(44, 54)]],
   [new THREE.Vector3(-1, 0, 0), (k) => [rand(-66, -56), -60 + k * 8]], [new THREE.Vector3(1, 0, 0), (k) => [rand(62, 72), -60 + k * 8]]].forEach(([n, at]) => {
    const g = n.z < 0 ? housesG : new THREE.Group(); if (g !== housesG) { world.add(g); WALLS3D.sides.push({ name: 'sky', normal: n, upper: g, cut: false }); }
    for (let k = 0; k < 16; k++) { const [x, z] = at(k), h = rand(10, 26), w = rand(5, 8); box(w, h, 6, mat(pick(skyC), { roughness: 1 }), x + rand(-2, 2), 0, z, g, false); }
  });
  // across the street: a row of shops, an original burger place and a little park, behind the far sidewalk
  const shops = [
    { x: -30, w: 7, c: '#f08a7e', name: 'BOLT HARDWARE', sc: '#2d6cdf' },
    { x: -21.5, w: 6, c: '#9ad1d4', name: 'SUDS LAUNDRY', sc: '#22b89a' },
    { x: 15.5, w: 6.5, c: '#f4e3b1', name: 'PEARL DINER', sc: '#d8312a' },
    { x: 24, w: 6, c: '#2a2140', name: 'LUCKY LUG CASINO', sc: '#d4a017', casino: 1 },
  ];
  shops.forEach((o) => {
    const z = 18.5, h = 3.2;
    box(o.w, h, 4, mat(o.c), o.x, 0, z, world, false);
    box(o.w + 0.2, 0.25, 4.2, mat('#5a5f6b'), o.x, h, z, world, false);
    const aw = new THREE.Mesh(new THREE.BoxGeometry(o.w - 0.6, 0.12, 1.1), mat(o.sc)); aw.position.set(o.x, 2.2, z - 2.5); aw.rotation.x = -0.35; world.add(aw);
    box(o.w - 1.6, 1.3, 0.05, mat('#cfe8ff', { roughness: 0.1 }), o.x, 0.5, z - 2.02, world, false);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(o.w - 1, 0.7), new THREE.MeshStandardMaterial({ map: signTex(o.name, '#f4f1e8', o.sc, 1024, 180), roughness: 0.6, emissive: '#ffffff', emissiveIntensity: 0 })); sg.material.emissiveMap = sg.material.map; lamps.push({ m: sg.material, on: 0.6, off: 0, street: true }); sg.position.set(o.x, 2.75, z - 2.03); sg.rotation.y = Math.PI; world.add(sg);
    storeLight(o.x, z - 2.05, o.w, -1, world, 3.05);
    if (o.casino) {
      hitbox(o.w, h + 2, 4, new THREE.Vector3(o.x, 0, z), { type: 'casino' });
      // a rooftop marquee that faces the shop's camera, with bulbs that chase around it
      const mq = new THREE.Group(); mq.position.set(o.x, h + 0.25, z + 0.6); world.add(mq);
      const bm = new THREE.Mesh(new THREE.PlaneGeometry(o.w - 0.8, 1.5), new THREE.MeshStandardMaterial({ map: signTex('LUCKY LUG', '#2a2140', '#ffcf3d', 1024, 260), roughness: 0.5, emissive: '#ffcf3d', emissiveIntensity: 0.25, side: THREE.DoubleSide }));
      bm.position.y = 1.15; mq.add(bm); bm.material.emissive.set('#ffffff'); bm.material.emissiveMap = bm.material.map; lamps.push({ m: bm.material, on: 0.55, off: 0.12, street: true }); // glows brighter after dark
      [-1, 1].forEach((k) => box(0.12, 1.2, 0.12, mat('#5a5f6b'), k * (o.w / 2 - 0.9), 0, 0, mq, false));
      // one instanced mesh for all 14 bulbs (one draw call); each bulb's color is set per frame
      const bw = o.w - 0.7, bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 14), bm4 = new THREE.Matrix4(), bc = new THREE.Color('#fff3b0');
      for (let i = 0; i < 14; i++) { const t = i / 14, top = i < 7, bx = -bw / 2 + (top ? t * 2 : (t - 0.5) * 2) * bw, by = top ? 1.95 : 0.36;
        bulbs.setMatrixAt(i, bm4.makeTranslation(bx, by, 0.04)); bulbs.setColorAt(i, bc); }
      bulbs.userData.ph = -1; mq.add(bulbs);
      CASINO_BULBS = bulbs; CASINO_POS = new THREE.Vector3(o.x, 0, z);
    }
  });
  // Bun Voyage: the burger place up the road, with its own tall sign
  { const x = -6, z = 19;
    box(9, 3.4, 5, mat('#ffcf4a'), x, 0, z, world, false); box(9.4, 0.6, 5.4, mat('#d8312a'), x, 3.4, z, world, false);
    box(7, 1.4, 0.05, mat('#cfe8ff', { roughness: 0.1 }), x, 0.6, z - 2.52, world, false);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.0), new THREE.MeshStandardMaterial({ map: signTex('BUN VOYAGE', '#d8312a', '#ffcf4a', 1024, 180), roughness: 0.6, emissive: '#fff', emissiveIntensity: 0 })); sg.material.emissiveMap = sg.material.map; lamps.push({ m: sg.material, on: 0.7, off: 0.05, street: true }); sg.position.set(x, 3.0, z - 2.75); sg.rotation.y = Math.PI; world.add(sg);
    cyl(0.18, 0.18, 6.5, mat('#5a5f6b'), x + 6.2, 0, z - 1.5, 10);
    const bun = new THREE.Group(); bun.position.set(x + 6.2, 7.1, z - 1.5); world.add(bun);
    [[0, '#d9902f', 1.0, 0.5], [-0.42, '#6b3a1e', 1.05, 0.25], [-0.62, '#f4c430', 1.1, 0.08], [-0.8, '#d9902f', 1.0, 0.3]].forEach(([y, c, r, hh]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.95, r, hh, 20), mat(c)); m.position.y = y; bun.add(m); });
    const top = new THREE.Mesh(new THREE.SphereGeometry(1.0, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat('#d9902f')); top.position.y = 0.25; bun.add(top);
    // drive-thru lane and parked cars stay on its side of the street
    box(10.5, 0.03, 2.4, mat('#6f747e'), x, 0, z - 3.9, world, false);
  }
  // the park: grass, a path, benches, a fountain and trees
  { const x = 4.5, z = 19.5;
    const pk = new THREE.Mesh(new THREE.PlaneGeometry(9, 6.5), mat('#7fbf6a', { roughness: 1 })); pk.rotation.x = -Math.PI / 2; pk.position.set(x, 0.01, z); world.add(pk);
    const path = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 6.5), mat('#e6dcc6')); path.rotation.x = -Math.PI / 2; path.position.set(x, 0.02, z); world.add(path);
    box(9.2, 0.6, 0.12, fenceM, x, 0, z - 3.3, world, false);
    if (winterSeason()) { xmasTree(x, z + 0.4, 1.55, world, true); snowman(x + 3.6, z - 2.3, 0.4); snowman(x - 3.7, z + 2.6, -0.5, 0.8); } else {
    cyl(1.0, 1.1, 0.5, mat('#c9ced6'), x, 0, z + 0.4, 18); cyl(0.12, 0.16, 1.0, mat('#c9ced6'), x, 0.5, z + 0.4, 10);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.9, 18), mat('#5ab4ff', { roughness: 0.1 })); water.rotation.x = -Math.PI / 2; water.position.set(x, 0.52, z + 0.4); world.add(water);
    }
    [[-2.2, -1.2], [2.2, -1.2], [-2.2, 1.8], [2.2, 1.8]].forEach(([dx, dz]) => { box(1.4, 0.12, 0.45, mat('#8a5a33'), x + dx, 0.42, z + dz, world, false); box(1.4, 0.4, 0.08, mat('#8a5a33'), x + dx, 0.5, z + dz + 0.22, world, false); box(0.1, 0.42, 0.4, fenceM, x + dx - 0.6, 0, z + dz, world, false); box(0.1, 0.42, 0.4, fenceM, x + dx + 0.6, 0, z + dz, world, false); });
  }
  // future shops on each side of the block
  FUTURE.push(makeFutureShop('custom', LX(-20), -4.2, 9, 8, 0)); // set back from the street so it has its own customer lot
  FUTURE.push(makeFutureShop('build', 36, -1.6, 16, 8, 0)); // long, for the assembly line (Dec 12)
  storeLight(-6, 16.4, 9, -1, world, 3.3); // Bun Voyage
  storeLight(LX(-20), -0.15, 9, 1, world, 3.4); storeLight(36, 2.45, 16, 1, world, 3.4); // Custom and Build shops
  livenStreet(sideM, fenceM);
  syncFutureShops();
}
const FUTURE_INFO = { custom: { name: 'LUGNUT CUSTOMS', level: 5, color: '#7c3aed', what: 'custom work' }, build: { name: 'LUGNUT BUILDS', level: 8, color: '#2d6cdf', what: 'build work' } };
function livenStreet(sideM, fenceM) {
  // near sidewalk the whole length of the street, with a painted walking strip across the shop's driveway
  const walkM = mat('#ddd6c8', { roughness: 1 });
  // two pieces with a gap at the customer parking driveway, and below the driveway's height so the two never flicker
  [[-100, 16.5], [24.9, 100]].forEach(([x0, x1]) => { const sw = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 1.9), walkM); sw.rotation.x = -Math.PI / 2; sw.position.set((x0 + x1) / 2, 0.006, 6.45); sw.receiveShadow = true; world.add(sw); });
  // crosswalk to the park side
  const zebra = mat('#f4f1e8', { roughness: 0.8 });
  for (let k = 0; k < 7; k++) box(0.45, 0.02, 4.6, zebra, -11.6 + k * 0.8 - 2.4, 0.01, 10.15, world, false);
  // street lamps on the near side, between the far side's
  const poleM = mat('#2b313c', { roughness: 0.5, metalness: 0.4 });
  for (const x of [LX(-40), LX(-27), 38.5, 51]) {
    cyl(0.07, 0.09, 4.2, poleM, x, 0, 7.05, 8);
    const hm = new THREE.MeshStandardMaterial({ color: '#fff7d6', emissive: '#ffd77a', emissiveIntensity: 0.1 });
    lamps.push({ m: hm, on: 2.2, off: 0.05, street: true });
    box(0.9, 0.12, 0.35, hm, x, 4.2, 7.4, world, false);
  }
  // planters with small trees along the near sidewalk
  const potM = mat('#b8743f'), leafM = [mat('#5bb35e'), mat('#46a352')], trunkM = mat('#7a4b2a');
  [LX(-36), LX(-29), 29, 36, 43].forEach((x) => { box(1.1, 0.5, 1.1, potM, x, 0, 6.0, world, false); cyl(0.08, 0.1, 1.0, trunkM, x, 0.5, 6.0, 6); const c = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 0), leafM[(x / 7 | 0) & 1]); c.position.set(x, 1.9, 6.0); c.castShadow = true; world.add(c); });
  // flower boxes along the sidewalk, clear of where cars back out
  const fl = ['#ff6b8a', '#ffc533', '#ffffff', '#b07cff'];
  [LX(-34.4), 40].forEach((x) => { box(1.6, 0.45, 0.7, mat('#5a5f6b'), x, 0, 6.6, world, false); for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 0), mat(fl[k % 4])); f.position.set(x - 0.6 + k * 0.3, 0.55, 6.6 + (k % 2 ? 0.12 : -0.12)); world.add(f); } });
  // benches on the near sidewalk facing the street
  const benchM = mat('#8a5a33');
  [[LX(-32.5), 6.0], [32.5, 6.0], [-10, 14.0]].forEach(([x, z], i) => { const back = i < 2 ? -0.22 : 0.22; box(1.5, 0.1, 0.45, benchM, x, 0.42, z, world, false); box(1.5, 0.4, 0.08, benchM, x, 0.5, z + back, world, false); [-0.65, 0.65].forEach((q) => box(0.08, 0.42, 0.4, fenceM, x + q, 0, z, world, false)); });
  // bus stop on the far sidewalk
  { const x = -13.5, z = 14.2, glass = mat('#cfe8ff', { roughness: 0.1, transparent: true, opacity: 0.55 });
    [-1.4, 1.4].forEach((q) => box(0.08, 2.3, 0.08, poleM, x + q, 0, z - 0.5, world, false));
    box(3.0, 0.1, 1.3, mat('#2d6cdf'), x, 2.3, z, world, false); box(2.8, 1.7, 0.05, glass, x, 0.5, z + 0.55, world, false);
    const bs = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.45), new THREE.MeshStandardMaterial({ map: signTex('BUS', '#2d6cdf', '#ffffff', 512, 190), roughness: 0.6 })); bs.position.set(x + 1.9, 2.1, z - 0.5); bs.rotation.y = Math.PI; world.add(bs);
    cyl(0.05, 0.05, 2.3, poleM, x + 1.9, 0, z - 0.45, 6);
  }
  // fire hydrants, mailbox and bins
  [[LX(-26.6), 6.0], [30.8, 13.9]].forEach(([x, z]) => { cyl(0.16, 0.18, 0.6, mat('#e84a3c'), x, 0, z, 10); const cap = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 6), mat('#e84a3c')); cap.position.set(x, 0.62, z); world.add(cap); });
  box(0.5, 0.9, 0.45, mat('#2d6cdf'), 30.2, 0, 6.0, world, false);
  [[LX(-38), 6.0], [-18.5, 14.0], [12.8, 14.0]].forEach(([x, z]) => cyl(0.25, 0.22, 0.75, mat('#3f8a55'), x, 0, z, 10));
  // a hedge line and a couple of trees behind the new shops so they sit in their own plots
  const hedgeM = mat('#4f9a52', { roughness: 0.9 });
  box(10, 0.75, 0.8, hedgeM, LX(-20), 0, -9.0, world, false); box(17, 0.75, 0.8, hedgeM, 36, 0, -7.0, world, false);
}
function makeFutureShop(kind, x, z, w, d, face) {
  const info = FUTURE_INFO[kind];
  const old = new THREE.Group(), fresh = new THREE.Group(); old.position.set(x, 0, z); fresh.position.set(x, 0, z); old.rotation.y = face; fresh.rotation.y = face; world.add(old, fresh);
  // not open yet: a plain building being fixed up, with plywood over the openings, scaffolding and a clear sign
  const lotG = new THREE.Group(); lotG.position.set(x, 0, z); lotG.rotation.y = face; world.add(lotG);
  const front = 5.45 - z; // local z where the street sidewalk starts
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(w + 2.4, front + d / 2 + 0.8), mat('#c9c3b6', { roughness: 1 })); pad.rotation.x = -Math.PI / 2; pad.position.set(0, 0.012, (front - d / 2 - 0.8) / 2); pad.receiveShadow = true; lotG.add(pad);
  if (kind === 'custom') {
    // its own customer lot: three marked spots in front of the roll-up door, only custom work parks here
    const lo = new THREE.Group(); lotG.add(lo); lotG.userData.open = lo;
    const lm = new THREE.MeshBasicMaterial({ color: '#f4f1e8' }), lz = d / 2 + 2.6;
    [-4.8, -1.6, 1.6, 4.8].forEach((dx) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 4.0), lm); l.rotation.x = -Math.PI / 2; l.position.set(dx, 0.03, lz); lo.add(l); });
    const stop = new THREE.Mesh(new THREE.PlaneGeometry(9.7, 0.1), lm); stop.rotation.x = -Math.PI / 2; stop.position.set(0, 0.03, lz - 2.0); lo.add(stop);
    [-3.2, 0, 3.2].forEach((dx) => box(1.2, 0.12, 0.22, mat('#e9e4da'), dx, 0, d / 2 + 0.85, lo, false)); // wheel stops
    cyl(0.06, 0.06, 2.3, mat('#3a4150', { roughness: 0.6, metalness: 0.3 }), -w / 2 - 0.9, 0, lz, 8, lo);
    const ps = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.7), new THREE.MeshStandardMaterial({ map: signTex('CUSTOMS', info.color, '#ffffff', 1024, 400), roughness: 0.6 })); ps.position.set(-w / 2 - 0.9, 2.3, lz + 0.05); lo.add(ps);
    lotG.userData.lot = true;
  } else { const walk = new THREE.Mesh(new THREE.PlaneGeometry(3.6, front - d / 2), mat('#e6dcc6', { roughness: 1 })); walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0.024, (front + d / 2) / 2); lotG.add(walk); }
  [-w / 2 - 0.6, w / 2 + 0.6].forEach((dx) => { box(0.9, 0.45, 0.9, mat('#8f877a'), dx, 0, front - 0.7, lotG, false); const fl = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), mat(info.color)); fl.position.set(dx, 0.68, front - 0.7); lotG.add(fl); });
  const wallOld = mat('#cdc6b8', { roughness: 0.95 }), trimOld = mat('#8f877a'), ply = mat('#c89a5e', { roughness: 0.9 }), plyDark = mat('#a87c45');
  box(w, 4.2, d, wallOld, 0, 0, 0, old, false); box(w + 0.3, 0.3, d + 0.3, trimOld, 0, 4.2, 0, old, false); box(w + 0.04, 0.6, d + 0.04, trimOld, 0, 0, 0, old, false);
  box(3.4, 2.9, 0.08, ply, 0, 0, d / 2 + 0.05, old, false); box(3.4, 0.12, 0.1, plyDark, 0, 1.45, d / 2 + 0.1, old, false); // the big door, boarded
  [-3.0, 3.0].forEach((dx) => { box(1.7, 1.4, 0.08, ply, dx, 1.3, d / 2 + 0.05, old, false); const x1 = box(1.9, 0.12, 0.1, plyDark, dx, 1.95, d / 2 + 0.11, old, false); x1.rotation.z = 0.6; const x2 = box(1.9, 0.12, 0.1, plyDark, dx, 1.95, d / 2 + 0.11, old, false); x2.rotation.z = -0.6; });
  const pole = mat('#9aa3ad', { metalness: 0.4, roughness: 0.5 }), plank2 = mat('#8a6a45');
  const sx = -w / 2 + 1.1; // scaffolding on the left end only
  [sx - 0.9, sx + 0.9].forEach((dx) => box(0.1, 4.6, 0.1, pole, dx, 0, d / 2 + 0.9, old, false));
  [1.6, 3.2].forEach((y) => { box(2.0, 0.08, 0.08, pole, sx, y + 0.9, d / 2 + 0.9, old, false); box(2.0, 0.1, 0.7, plank2, sx, y, d / 2 + 0.6, old, false); });
  const stripes = new THREE.MeshStandardMaterial({ map: canvasTex(256, 32, (g, w2, h2) => { g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, w2, h2); g.fillStyle = '#e84a3c'; for (let x = -h2; x < w2 + h2; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 20, 0); g.lineTo(x + 20 - h2, h2); g.lineTo(x - h2, h2); g.fill(); } }), roughness: 0.7 });
  [0].forEach((dx) => { box(2.6, 0.32, 0.08, stripes, dx, 0.75, d / 2 + 1.6, old, false); [-1.1, 1.1].forEach((q) => box(0.08, 0.8, 0.5, mat('#3a4150'), dx + q, 0, d / 2 + 1.6, old, false)); });
  [[-1.9, d / 2 + 1.6], [1.9, d / 2 + 1.6]].forEach(([cx, cz]) => { const cn = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.7, 10), mat('#ff7a1a')); cn.position.set(cx, 0.35, cz); cn.castShadow = true; old.add(cn); });
  const sale = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 1.5), new THREE.MeshStandardMaterial({ map: signTex(`OPENS AT LV ${info.level}`, info.color, '#ffffff', 1024, 250), roughness: 0.6 }));
  sale.position.set(0.9, 3.45, d / 2 + 0.06); sale.scale.set(0.95, 0.95, 1); old.add(sale);
  const sub = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.6), new THREE.MeshStandardMaterial({ map: signTex(info.name, '#1f2633', '#ffc533', 1024, 140), roughness: 0.6 }));
  sub.position.set(0.9, 2.62, d / 2 + 0.07); old.add(sub);
  if (kind === 'custom') { // opened: a real building with a roof and a roll-up door, nothing else around it
    const fx = buildCustoms(fresh, w, d, info, x, z);
    FUTURE_FX.push({ fresh, fx, on: () => !!(S && S.cs && S.cs.job && now() < S.cs.job.end) });
    const pl = new THREE.PointLight('#ffe6c0', 0, 12, 1.6); pl.position.set(0, 3.2, 0); fresh.add(pl); shopLights.push(pl);
    const hb = hitbox(w, 4.6, d, new THREE.Vector3(x, 0, z), { type: 'future', kind });
    return { kind, old, fresh, hb, x, z, lotOpen: lotG.userData.open || null };
  }
  // opened: a working shop whose walls cut away like the main shop's, so you can look inside
  const paint = mat('#f4f1e8', { roughness: 0.8 }), brand = mat(info.color, { roughness: 0.5 }), capM = mat('#1f2633'), cutM = mat('#2b3240', { roughness: 0.7 });
  const floorM = new THREE.MeshStandardMaterial({ map: TEX.concrete, color: kind === 'custom' ? '#e2dcf0' : '#d8e1ee', roughness: 0.6 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.3, d - 0.3), floorM); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.025; fl.receiveShadow = true; fresh.add(fl);
  const HH = 4.2, LOW = 1.05;
  const sideG = (name, n) => { const g = new THREE.Group(); fresh.add(g); WALLS3D.sides.push({ name: kind + name, normal: n, upper: g, cut: false }); return g; };
  const gB = sideG('back', new THREE.Vector3(0, 0, -1)), gL = sideG('left', new THREE.Vector3(-1, 0, 0)), gR = sideG('right', new THREE.Vector3(1, 0, 0)), gF = sideG('front', new THREE.Vector3(0, 0, 1));
  const wallRun = (alongX, a0, a1, fixed, g) => { // low wall that always shows, upper wall that hides when it faces the camera
    const len = a1 - a0, mid = (a0 + a1) / 2, X = alongX ? mid : fixed, Z = alongX ? fixed : mid, bw = alongX ? len : 0.35, bd = alongX ? 0.35 : len;
    box(bw, LOW, bd, paint, X, 0, Z, fresh, false);
    box(alongX ? len : 0.4, 0.45, alongX ? 0.4 : len, brand, X, 0, Z, fresh, false);
    box(alongX ? len + 0.02 : 0.38, 0.06, alongX ? 0.38 : len + 0.02, cutM, X, LOW, Z, fresh, false);
    box(bw, HH - LOW, bd, paint, X, LOW, Z, g, false);
    box(alongX ? len + 0.1 : 0.45, 0.3, alongX ? 0.45 : len + 0.1, brand, X, HH - 0.3, Z, g, false);
  };
  wallRun(true, -w / 2, w / 2, -d / 2, gB); wallRun(false, -d / 2, d / 2, -w / 2, gL); wallRun(false, -d / 2, d / 2, w / 2, gR);
  wallRun(true, -w / 2, -1.8, d / 2, gF); wallRun(true, 1.8, w / 2, d / 2, gF);
  box(3.6, HH - 3.3, 0.35, paint, 0, 3.3, d / 2, gF, false); [-1.8, 1.8].forEach((dx) => box(0.2, 3.3, 0.45, capM, dx, 0, d / 2, fresh, true)); // the big open doorway
  [[-w / 2, -d / 2, gB], [w / 2, -d / 2, gB], [-w / 2, d / 2, gF], [w / 2, d / 2, gF]].forEach(([cx, cz, g]) => { box(0.5, LOW + 0.2, 0.5, capM, cx, 0, cz, fresh, false); box(0.5, HH - LOW, 0.5, capM, cx, LOW, cz, g, false); });
  // its name on the back wall inside, and a tall sign out front that never hides
  const sgIn = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.0), new THREE.MeshStandardMaterial({ map: signTex(info.name, info.color, '#ffffff'), roughness: 0.6, emissive: '#fff', emissiveIntensity: 0 })); sgIn.material.emissiveMap = sgIn.material.map; lamps.push({ m: sgIn.material, on: 0.7 });
  sgIn.position.set(0, 3.2, -d / 2 + 0.2); gB.add(sgIn);
  const px = -w / 2 - 0.9;
  if (kind !== 'custom') cyl(0.1, 0.1, 4.2, capM, px, 0, d / 2 + 0.7, 8, fresh);
  const sgOut = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.0, 0.16), [capM, capM, capM, capM, new THREE.MeshStandardMaterial({ map: signTex(kind === 'custom' ? 'CUSTOMS' : 'BUILDS', '#ffffff', info.color, 1024, 400), roughness: 0.6, emissive: '#fff', emissiveIntensity: 0 }), capM]);
  sgOut.material[4].emissiveMap = sgOut.material[4].map; lamps.push({ m: sgOut.material[4], on: 0.7 }); sgOut.position.set(px, 4.5, d / 2 + 0.7); if (kind !== 'custom') fresh.add(sgOut);
  // inside: the work
  const fx = [], liftM = mat('#ff5a36', { roughness: 0.45, metalness: 0.3 }), carKey = Object.keys(ASSETS).find((k) => k.startsWith('car:'));
  const putCar = (opts, x2, y2, z2, ry) => { if (!carKey) return null; const c = makeCar(carKey.slice(4), opts); c.root.position.set(x2, y2, z2); c.root.rotation.y = ry; c.shadow.visible = y2 < 0.1; fresh.add(c.root); return c; };
  const chest = mat('#d8312a', { roughness: 0.4, metalness: 0.2 });
  box(1.3, 1.0, 0.55, chest, w / 2 - 1.0, 0, -d / 2 + 0.6, fresh); box(1.32, 0.06, 0.57, capM, w / 2 - 1.0, 1.0, -d / 2 + 0.6, fresh, false);
  if (kind === 'custom') {
    // a car up on a lift getting new parts, and a paint booth with a car being sprayed in the shop's color
    [-1.25, 1.25].forEach((dx) => box(0.24, 2.6, 0.24, liftM, -2.0 + dx, 0, -1.2, fresh));
    box(2.7, 0.14, 0.18, liftM, -2.0, 2.6, -1.2, fresh, false);
    putCar({ paint: '#9aa0a8', finish: 'matte', rims: 'chrome' }, -2.0, 0.75, -0.6, 0.15);
    [-0.95, 0.95].forEach((dx) => box(0.12, 0.08, 2.6, mat('#3a3f4a'), -2.0 + dx, 0.68, -0.6, fresh, false));
    const bx = 2.1, bz = -0.6, booth = mat('#2b3240', { metalness: 0.4, roughness: 0.5 });
    [[-1.4, -1.9], [1.4, -1.9], [-1.4, 1.9], [1.4, 1.9]].forEach(([dx, dz]) => box(0.14, 2.9, 0.14, booth, bx + dx, 0, bz + dz, fresh));
    [-1.4, 1.4].forEach((dx) => box(0.14, 0.14, 3.95, booth, bx + dx, 2.9, bz, fresh, false)); [-1.9, 1.9].forEach((dz) => box(2.95, 0.14, 0.14, booth, bx, 2.9, bz + dz, fresh, false));
    const strip = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.9 }); lamps.push({ m: strip, on: 1.4, off: 0.9 });
    [-0.9, 0.9].forEach((dx) => box(0.16, 0.06, 3.6, strip, bx + dx, 2.84, bz, fresh, false));
    const curtain = new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });
    const cu = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 2.7), curtain); cu.rotation.y = Math.PI / 2; cu.position.set(bx + 1.42, 1.4, bz); fresh.add(cu);
    putCar({ paint: info.color, finish: 'gloss' }, bx, 0.03, bz, Math.PI);
    for (let k = 0; k < 10; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: info.color, transparent: true, opacity: 0, depthWrite: false })); fresh.add(sp); fx.push({ sp, kind: 'mist', x0: bx - 0.9, y0: 1.2, z0: bz + 0.2, t: k / 10 }); }
    // a rack of paint and a wall of rims
    box(2.2, 0.08, 0.45, capM, -2.4, 1.2, -d / 2 + 0.45, fresh, false); box(2.2, 0.08, 0.45, capM, -2.4, 0.6, -d / 2 + 0.45, fresh, false);
    const cols = ['#e84a3c', '#ffc21a', '#1fd1b2', '#5b8def', '#ff5fa2', '#7c3aed', '#f5f5f5', '#1b1d22'];
    cols.forEach((c, k) => cyl(0.13, 0.13, 0.3, mat(c, { roughness: 0.35, metalness: 0.3 }), -3.25 + (k % 4) * 0.55, k < 4 ? 1.28 : 0.68, -d / 2 + 0.45, 10, fresh));
    const rimM = mat('#d6dbe2', { metalness: 0.9, roughness: 0.25 });
    [-0.2, 0.6, 1.4].forEach((dx) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 8, 20), rimM); r.position.set(dx, 1.6, -d / 2 + 0.28); gB.add(r); });
  } else {
    // the assembly line: a belt the length of the building with five stations, and the car moves along it as it's built (Dec 12)
    const steel = mat('#5a6170', { metalness: 0.6, roughness: 0.4 }), beltM = mat('#2a2f38', { roughness: 0.8 }), yel = mat('#ffc533', { roughness: 0.5 });
    const L0 = BL_ST_X[0] - 1.6, L1 = BL_ST_X[4] + 1.6, LW = L1 - L0, LX0 = (L0 + L1) / 2;
    box(LW, 0.26, 2.3, beltM, LX0, 0, BL_Z, fresh); [-1.17, 1.17].forEach((dz) => box(LW, 0.03, 0.09, yel, LX0, 0.26, BL_Z + dz, fresh, false));
    for (let x = L0 + 0.4; x < L1; x += 0.8) box(0.06, 0.02, 2.2, steel, x, 0.26, BL_Z, fresh, false); // the belt's slats
    BL_ST_X.forEach((sx, i) => {
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.5), new THREE.MeshStandardMaterial({ map: signTex(`${i + 1} ${BUILD.stages[i].toUpperCase()}`, '#1f2633', '#ffffff', 512, 120), roughness: 0.6 }));
      pl.position.set(sx, 0.55, -d / 2 + 0.2); fresh.add(pl);
      [-1.5, 1.5].forEach((dx) => box(0.08, 0.02, 2.5, yel, sx + dx, 0.03, BL_Z, fresh, false)); // floor lines between stations
    });
    { const sx = BL_ST_X[0]; [-1, 1].forEach((k) => { box(0.18, 1.0, 0.18, liftM, sx + k * 0.9, 0, BL_Z - 1.55, fresh); box(0.6, 0.1, 0.1, liftM, sx + k * 0.9, 1.0, BL_Z - 1.3, fresh, false); }); } // frame jig
    { const sx = BL_ST_X[1]; box(0.2, 3.1, 0.2, steel, sx, 0, BL_Z - 1.7, fresh); box(0.16, 0.16, 1.9, steel, sx, 3.0, BL_Z - 0.8, fresh, false); // engine hoist
      cyl(0.03, 0.03, 0.9, steel, sx, 2.1, BL_Z, 6, fresh); box(0.8, 0.55, 0.6, mat('#3a3f4a', { metalness: 0.5, roughness: 0.4 }), sx, 1.55, BL_Z, fresh); }
    { const sx = BL_ST_X[2], arm = mat('#ff7a1a', { roughness: 0.5, metalness: 0.2 }); // welding robot
      cyl(0.3, 0.38, 0.5, arm, sx - 0.4, 0, BL_Z - 1.85, 12, fresh); const a1 = box(0.2, 1.4, 0.2, arm, sx - 0.4, 0.5, BL_Z - 1.85, fresh); a1.rotation.x = 0.35;
      const a2 = box(0.16, 1.1, 0.16, arm, sx - 0.4, 1.65, BL_Z - 1.4, fresh, false); a2.rotation.x = 1.2; }
    { const sx = BL_ST_X[3], tire = mat('#1b1d22', { roughness: 0.9 }); // a stack of tires
      for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.14, 8, 16), tire); t.rotation.x = Math.PI / 2; t.position.set(sx + 0.9, 0.14 + k * 0.28, BL_Z - 1.85); t.castShadow = true; fresh.add(t); } }
    { const sx = BL_ST_X[4], booth = mat('#2b3240', { metalness: 0.4, roughness: 0.5 }); // paint booth over the end of the belt
      [[-1.4, -1.35], [1.4, -1.35], [-1.4, 1.35], [1.4, 1.35]].forEach(([dx, dz]) => box(0.14, 2.9, 0.14, booth, sx + dx, 0, BL_Z + dz, fresh));
      [-1.35, 1.35].forEach((dz) => box(2.95, 0.14, 0.14, booth, sx, 2.9, BL_Z + dz, fresh, false));
      const strip = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.9 }); lamps.push({ m: strip, on: 1.4, off: 0.9 });
      box(2.7, 0.06, 0.16, strip, sx, 2.84, BL_Z, fresh, false); }
    // where the finished car waits by the door
    const doneM = new THREE.MeshBasicMaterial({ color: info.color, transparent: true, opacity: 0.35 }); const dp = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.2), doneM); dp.rotation.x = -Math.PI / 2; dp.position.set(BL_DONE.x, 0.03, BL_DONE.z); fresh.add(dp);
    for (let k = 0; k < 8; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#ffd27a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); fresh.add(sp); fx.push({ sp, kind: 'spark', x0: BL_ST_X[0], y0: 0.95, z0: BL_Z - 0.9, t: k / 8 }); }
    FUTURE_FX.push({ fresh, fx, on: () => !!(S && S.build && S.build.job && now() < S.build.job.end), bld: true });
    const pl2 = new THREE.PointLight('#ffe6c0', 0, 14, 1.6); pl2.position.set(0, 3.6, 0); fresh.add(pl2); shopLights.push(pl2);
    const hb2 = hitbox(w, 4.2, d, new THREE.Vector3(x, 0, z), { type: 'future', kind });
    return { kind, old, fresh, hb: hb2, x, z, lotOpen: lotG.userData.open || null };
  }
  FUTURE_FX.push({ fresh, fx });
  const pl = new THREE.PointLight('#ffe6c0', 0, 12, 1.6); pl.position.set(0, 3.6, 0); fresh.add(pl); shopLights.push(pl);
  const hb = hitbox(w, 4.2, d, new THREE.Vector3(x, 0, z), { type: 'future', kind });
  return { kind, old, fresh, hb, x, z, lotOpen: lotG.userData.open || null };
}
function buildCustoms(fresh, w, d, info, wx, wz) {
  const H = 4.2, paintC = mat('#f4f1e8', { roughness: 0.8 }), brandC = mat(info.color, { roughness: 0.5 }), dark = mat('#2b3240', { roughness: 0.7 }), base = mat('#5a6170', { roughness: 0.8 });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.3, d - 0.3), new THREE.MeshStandardMaterial({ map: TEX.concrete, color: '#e2dcf0', roughness: 0.6 })); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.025; fl.receiveShadow = true; fresh.add(fl);
  // walls with no roof, cut away like the main shop: a low wall always shows, the upper wall hides when it faces the camera, so you can watch the work from the street
  const LOWH = 1.05;
  const sideG = (n) => { const g = new THREE.Group(); fresh.add(g); WALLS3D.sides.push({ name: 'customs' + n.x + n.z, normal: n, upper: g, cut: false }); return g; };
  const gB = sideG(new THREE.Vector3(0, 0, -1)), gL = sideG(new THREE.Vector3(-1, 0, 0)), gR = sideG(new THREE.Vector3(1, 0, 0)), gF = sideG(new THREE.Vector3(0, 0, 1));
  const segW = w / 2 - 1.9, segX = (w / 2 + 1.9) / 2;
  const wall = (bw, bd, X, Z, g) => {
    box(bw, LOWH, bd, paintC, X, 0, Z, fresh); box(bw + 0.04, 0.06, bd + 0.04, dark, X, LOWH, Z, fresh, false);
    box(bw, H - LOWH, bd, paintC, X, LOWH, Z, g); box(bw + 0.1, 0.32, bd + 0.1, brandC, X, H - 0.32, Z, g, false);
  };
  wall(w, 0.3, 0, -d / 2 + 0.15, gB);
  [-1, 1].forEach((sd) => wall(0.3, d, sd * (w / 2 - 0.15), 0, sd < 0 ? gL : gR));
  [-1, 1].forEach((sd) => wall(segW, 0.3, sd * segX, d / 2 - 0.15, gF));
  box(3.8, H - 3.35, 0.3, paintC, 0, 3.35, d / 2 - 0.15, gF, false); box(3.9, 0.32, 0.4, brandC, 0, H - 0.32, d / 2 - 0.15, gF, false);
  [[-w / 2, -d / 2, gB], [w / 2, -d / 2, gB], [-w / 2, d / 2, gF], [w / 2, d / 2, gF]].forEach(([cx, cz, g]) => { box(0.45, LOWH + 0.2, 0.45, dark, cx, 0, cz, fresh, false); box(0.45, H - LOWH, 0.45, dark, cx, LOWH, cz, g, false); });
  // a dark base and a stripe in the shop's color along the low walls
  box(w + 0.06, 0.45, 0.06, base, 0, 0, -d / 2 - 0.02, fresh, false); [-1, 1].forEach((sd) => { box(0.06, 0.45, d + 0.06, base, sd * (w / 2 + 0.02), 0, 0, fresh, false); box(segW, 0.45, 0.06, base, sd * segX, 0, d / 2 + 0.02, fresh, false); });
  box(w + 0.06, 0.22, 0.06, brandC, 0, 0.7, -d / 2 - 0.02, fresh, false); [-1, 1].forEach((sd) => { box(0.06, 0.22, d + 0.06, brandC, sd * (w / 2 + 0.02), 0.7, 0, fresh, false); box(segW, 0.22, 0.06, brandC, sd * segX, 0.7, d / 2 + 0.02, fresh, false); });
  // front windows that glow at night, and the shop's name over the door (both on the front's upper wall)
  const winM = new THREE.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.15, emissive: '#ffe2a8', emissiveIntensity: 0.15 }); lamps.push({ m: winM, on: 0.75, off: 0.12 });
  [-1, 1].forEach((sd) => { box(1.95, 1.45, 0.04, dark, sd * segX, 1.55, d / 2 + 0.01, gF, false); box(1.75, 1.25, 0.05, winM, sd * segX, 1.65, d / 2 + 0.02, gF, false); box(1.75, 0.06, 0.06, dark, sd * segX, 2.25, d / 2 + 0.04, gF, false); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.72), new THREE.MeshStandardMaterial({ map: signTex(info.name, info.color, '#ffffff'), roughness: 0.6, emissive: '#fff', emissiveIntensity: 0 })); sg.material.emissiveMap = sg.material.map; lamps.push({ m: sg.material, on: 0.7 });
  sg.position.set(0, 3.78, d / 2 + 0.02); gF.add(sg);
  // the roll-up door: up while a car is inside
  const door = makeDoor(); door.scale.x = 3.8 / 2.8; door.position.set(0, 0, d / 2 - 0.05); fresh.add(door);
  // inside, seen through the open door: a paint rack and a tool chest on the back wall
  box(3.0, 0.08, 0.45, dark, 0, 1.25, -d / 2 + 0.55, fresh, false); box(3.0, 0.08, 0.45, dark, 0, 0.6, -d / 2 + 0.55, fresh, false);
  ['#e84a3c', '#ffc21a', '#1fd1b2', '#5b8def', '#ff5fa2', '#7c3aed', '#f5f5f5', '#1b1d22'].forEach((c, k) => cyl(0.13, 0.13, 0.3, mat(c, { roughness: 0.35, metalness: 0.3 }), -1.2 + (k % 4) * 0.8, k < 4 ? 1.33 : 0.68, -d / 2 + 0.55, 10, fresh));
  box(1.3, 1.0, 0.55, mat('#d8312a', { roughness: 0.4, metalness: 0.2 }), w / 2 - 1.1, 0, -d / 2 + 0.65, fresh);
  // paint mist that drifts out of the door while a car is being built
  const fx = [];
  for (let k = 0; k < 10; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: info.color, transparent: true, opacity: 0, depthWrite: false })); fresh.add(sp); fx.push({ sp, kind: 'mist', x0: -0.8, y0: 1.2, z0: d / 2 - 1.4, t: k / 10 }); }
  const L = makeLabel('cashtag', () => tapCustomsTag()); L.pos.set(wx, 3.6, wz + d / 2 + 0.4); L.show = false;
  // paint booths, one each side of the main lift: a tinted floor and a frame with a spray hose, shown once bought
  const pbProps = [-1, 1].map((sd) => {
    const g = new THREE.Group(); g.position.set(sd * PB_DX, 0, PB_Z - wz); fresh.add(g); g.visible = false;
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 4.9), new THREE.MeshStandardMaterial({ color: '#cbb8f5', roughness: 0.7 })); pad.rotation.x = -Math.PI / 2; pad.position.y = 0.03; pad.receiveShadow = true; g.add(pad);
    const edgeM = mat(info.color, { roughness: 0.5 }); [-1.25, 1.25].forEach((ex) => box(0.08, 0.02, 4.9, edgeM, ex, 0.03, 0, g, false));
    [-2.3, 2.3].forEach((ez) => { box(0.1, 3.2, 0.1, dark, sd * 1.2, 0, ez, g); }); box(0.1, 0.1, 4.7, dark, sd * 1.2, 3.15, 0, g, false);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 3.6), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#f1e6ff', emissiveIntensity: 1.2 })); lamp.position.set(sd * 1.15, 3.05, 0); g.add(lamp);
    cyl(0.18, 0.18, 0.7, mat('#9aa3ad', { metalness: 0.5, roughness: 0.4 }), sd * 1.05, 0, -2.6, 12, g);
    return g;
  });
  CS3D = { door, open: 0, want: 0, car: null, carKey: '', moving: 0, L, fresh, gF, pbProps };
  return fx;
}
function syncFutureShops() {
  syncFutureShops.lv = S.level;
  FUTURE.forEach((f) => {
    const open = S.level >= FUTURE_INFO[f.kind].level, opening = open && f.old.visible && f.wasSet && GFX.booted;
    f.old.visible = !open; f.fresh.visible = open; if (f.lotOpen) f.lotOpen.visible = open; f.wasSet = true;
    if (opening) grandOpen(f);
  });
  if (CS3D) syncCsCar();
}
function grandOpen(f) {
  const g = f.fresh; let t0 = 0, tries = 0;
  g.scale.set(1, 0.01, 1);
  const step = (now) => { t0 ||= now; const k = Math.min(1, (now - t0) / 700), e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); g.scale.set(1, Math.max(0.01, e), 1); if (k < 1) requestAnimationFrame(step); else { g.scale.setScalar(1); try { carSparkle(g, true); } catch (_) {} } };
  // wait for the level-up card to close so the opening is actually seen
  const go = () => {
    if ((!$('#modal').hidden || R) && ++tries < 200) { setTimeout(go, 300); return; }
    if (!R) { camFocus(new THREE.Vector3(f.x, 0, f.z + 0.6), innerWidth / innerHeight < 0.8 ? 2.0 : 1.8); AU.levelUp(); }
    setTimeout(() => requestAnimationFrame(step), 450);
    setTimeout(() => toast(f.kind === 'custom' ? 'Lugnut Customs is open! Tap the new shop to start.' : 'Lugnut Builds is open!', 'good'), 1100);
  };
  setTimeout(go, 700);
}
function tapFuture(kind) {
  const info = FUTURE_INFO[kind]; AU.click();
  if (S.level < info.level) { modal(`<h3>${kind === 'custom' ? 'Your future Custom shop' : 'Your future Build shop'}</h3><p>This old building becomes ${esc(info.name.replace('LUGNUT', 'Lugnut').replace('CUSTOMS', 'Customs').replace('BUILDS', 'Builds'))} at level ${info.level}. That's when ${info.what} starts coming in.</p><p class="note">You're level ${S.level}.</p><div class="acts"><button class="btn" data-act="closeModal">Got it</button></div>`); return; }
  const f = FUTURE.find((x) => x.kind === kind); if (f) camFocus(new THREE.Vector3(f.x, 0, f.z + 0.6), innerWidth / innerHeight < 0.8 ? 2.0 : 1.8);
  if (kind === 'custom') { if (S.level >= ORDER_LEVEL) csinEnter(); else customsModal(); return; }
  if (kind === 'build') { buildModal(); return; }
  toast('Lugnut Customs: custom orders park out front. Tap the car to build what they want.');
}

/* ---- roll-up bay doors */
let doorTex = null;
function makeDoor() {
  doorTex ||= canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#c9ced6'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { c.fillStyle = '#aeb4be'; c.fillRect(0, y + 12, w, 3); c.fillStyle = '#e1e5ea'; c.fillRect(0, y, w, 2); } c.fillStyle = '#8e95a1'; c.fillRect(w / 2 - 14, h - 10, 28, 4); });
  const g = new THREE.Group();
  const frame = new THREE.MeshStandardMaterial({ color: '#2b3240', roughness: 0.6, metalness: 0.3 });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.1, 0.08), new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.55, metalness: 0.35, transparent: true, opacity: 1 }));
  panel.geometry.translate(0, -1.55, 0); panel.position.y = 3.25; panel.castShadow = true; g.add(panel);
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 2.9, 12), frame); roll.rotation.z = Math.PI / 2; roll.position.set(0, 3.35, -0.05); g.add(roll); g.userData.roll = roll; g.userData.posts = [];
  [-1.48, 1.48].forEach((dx) => { const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.4, 0.14), frame); post.position.set(dx, 1.7, 0); post.castShadow = true; g.add(post); g.userData.posts.push(post); });
  g.userData.panel = panel;
  return g;
}
function updateDoors(dt) {
  BAYS3D.forEach((B, i) => {
    const owned = i < S.bays.length, busy = owned && (S.bays[i].job || B.leaving || B.incoming);
    B.doorWant = busy ? 1 : 0;
    if (Math.abs(B.doorOpen - B.doorWant) > 0.001) {
      B.doorOpen += Math.sign(B.doorWant - B.doorOpen) * Math.min(Math.abs(B.doorWant - B.doorOpen), dt * 0.9);
      if (B.doorOpen > 0.99 && B.doorWant === 1 && !B.doorSnd) { B.doorSnd = 1; } if (B.doorWant === 0) B.doorSnd = 0;
    }
    const ud = B.door.userData, pnl = ud.panel; const k = 1 - B.doorOpen; pnl.scale.y = Math.max(0.03, k); pnl.visible = k > 0.03;
    // on a cut-away front the door shows as a faint outline so the bay stays in view
    const cut = !!ud.cut; if (ud.wasCut !== cut) { ud.wasCut = cut; pnl.material.opacity = cut ? 0.18 : 1; pnl.material.depthWrite = !cut; pnl.castShadow = !cut; ud.roll.visible = !cut; ud.posts.forEach((q) => { q.scale.y = cut ? WALL_LOW / 3.4 : 1; q.position.y = cut ? WALL_LOW / 2 : 1.7; }); }
  });
}

/* ------------------------------------------------------------------ bay work: jack or lift, tire swap loop with tool sounds */
function makeJack() {
  const g = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: '#d8322a', roughness: 0.45, metalness: 0.3 }), dk = new THREE.MeshStandardMaterial({ color: '#2b2f38', roughness: 0.6 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.8), red); base.position.y = 0.09; base.castShadow = true; g.add(base);
  [-0.14, 0.14].forEach((x) => [-0.3, 0.3].forEach((z) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10), dk); w.rotation.z = Math.PI / 2; w.position.set(x * 1.2, 0.05, z); g.add(w); }));
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.5), red); arm.position.set(0, 0.2, -0.2); arm.rotation.x = 0.25; g.add(arm);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), dk); handle.position.set(0, 0.45, 0.6); handle.rotation.x = -0.9; g.add(handle);
  g.userData.handle = handle; g.rotation.y = -Math.PI / 2;
  return g;
}
const CYCLE = 9; // seconds per tire swap
/* ---- slapstick: now and then a job goes comically wrong. Nobody gets hurt. */
let gagNext = 0;
function startGag(B, i, ch, car, lift) {
  const kinds = ['slip', 'roll']; if (!lift) kinds.push('squash', 'squash');
  B.gag = { kind: pick(kinds), t: 0, home: ch.obj.position.clone(), fired: {} };
  gagNext = now() + rand(35, 70) * 1000;
}
function endGag(B, ch, car) {
  ch.obj.scale.setScalar(ch.sc || ch.s0 || 1); ch.obj.rotation.z = 0; if (B.gag.home) ch.obj.position.copy(B.gag.home);
  const w = car && car.swapWheel; if (w) { w.position.x = w.userData.x1; w.rotation.z = w.userData.cz || 0; w.position.y = w.userData.y1 != null ? w.userData.y1 : w.position.y; }
  B.gag = null; ch.play('interact-right');
}
function runGag(B, ch, car, dt) {
  const G = B.gag; G.t += dt; const t = G.t, once = (k, at) => { if (t >= at && !G.fired[k]) { G.fired[k] = 1; return true; } return false; };
  const head = () => ch.obj.position.clone().add(new THREE.Vector3(0, 1.7 * (ch.s0 || 1), 0));
  if (G.kind === 'squash') { // the car slips off the jack and flattens the worker like a pancake
    if (t < 0.5) car.holder.position.y = 0.14;
    else car.holder.position.y = Math.max(-0.04, 0.14 - (t - 0.5) * 1.6);
    if (once('drop', 0.55)) { AU.thud(); AU.oof(0.05); buzz(25); }
    const sq = t < 0.6 ? 1 : t < 2.4 ? 0.28 : t < 2.7 ? 0.28 + (t - 2.4) * 4 : Math.max(1, 1.5 - (t - 2.7) * 3);
    { const k0 = ch.sc || ch.s0 || 1; ch.obj.scale.set(k0 * (1 + (1 - Math.min(1, sq)) * 0.7), k0 * sq, k0 * (1 + (1 - Math.min(1, sq)) * 0.7)); }
    if (once('pop', 2.4)) { AU.boing(); for (let k = 0; k < 6; k++) emit(head(), 'spark'); floatText(head(), 'Oof!', '#ffcf3a'); }
    if (t > 2.4 && t < 3.6 && Math.random() < dt * 8) emit(head(), 'spark');
    if (t > 3.6) endGag(B, ch, car);
  } else if (G.kind === 'slip') { // slips on spilled oil and lands flat on their back
    if (once('s', 0)) AU.slip();
    const fall = t < 0.35 ? t / 0.35 : t < 2.0 ? 1 : Math.max(0, 1 - (t - 2.0) / 0.5);
    ch.obj.rotation.z = fall * 1.45; ch.obj.position.y = G.home.y + Math.sin(Math.min(1, t / 0.35) * Math.PI) * 0.35 * (t < 0.35 ? 1 : 0);
    if (once('land', 0.35)) { AU.thud(); buzz(15); floatText(head(), 'Whoa!', '#bfe9ff'); }
    if (t > 0.5 && t < 1.8 && Math.random() < dt * 5) emit(ch.obj.position.clone().add(new THREE.Vector3(0, 0.6, 0)), 'spark');
    if (t > 2.6) endGag(B, ch, car);
  } else { // the tire gets away and the worker chases it
    const w = car.swapWheel; if (!w) { endGag(B, ch, car); return; }
    if (once('go', 0)) { AU.clank(); w.userData.y1 = w.position.y; G.dir = ch.obj.position.clone().sub(car.root.position).setY(0).normalize(); }
    const out = t < 1.6 ? t * 2.2 : t < 3.4 ? 3.5 : Math.max(0, 3.5 - (t - 3.4) * 2.2);
    w.position.x = w.userData.x1 - 0.55 - out; w.rotation.z = (w.rotation.z || 0) + (t < 1.6 || t > 3.4 ? dt * 9 : 0);
    const chase = t < 0.4 ? 0 : t < 2.0 ? (t - 0.4) * 1.9 : t < 3.4 ? 3.0 : Math.max(0, 3.0 - (t - 3.4) * 2.0);
    const wp = new THREE.Vector3(); w.getWorldPosition(wp);
    const dir = wp.clone().sub(G.home).setY(0); if (dir.lengthSq() > 0.01) dir.normalize();
    ch.obj.position.copy(G.home).addScaledVector(dir, chase);
    if (t > 0.4 && t < 2.0) { ch.play('walk'); ch.obj.rotation.y = lerpAngle(ch.obj.rotation.y, Math.atan2(dir.x, dir.z), 1 - Math.exp(-12 * dt)); }
    if (once('grab', 2.0)) { ch.play('emote-yes'); AU.oof(); floatText(head(), 'Come back here!', '#fff'); }
    if (t > 2.0 && t < 3.4) ch.obj.rotation.y = lerpAngle(ch.obj.rotation.y, Math.atan2(-dir.x, -dir.z), 1 - Math.exp(-5 * dt)); // turns round with the tire
    if (t > 3.4 && t < 5) { ch.play('walk'); ch.obj.rotation.y = lerpAngle(ch.obj.rotation.y, Math.atan2(-dir.x, -dir.z), 1 - Math.exp(-12 * dt)); }
    if (t > 5) { turnTo(ch, -Math.PI / 2); endGag(B, ch, car); }
  }
}
function bayWork(dt) {
  const lv = toolLevel(), lift = hasLift();
  BAYS3D.forEach((B, i) => {
    const job = S.bays[i] && S.bays[i].job;
    const ch = job && crewChars[job.crew];
    const car = B.car;
    const moving = car && [...movers].some((m) => m.obj === car.root);
    const working = job && now() < job.end && car && !moving && ch && ch.atBay === i && (ch.cur === 'work' || ch.cur === 'interact-right' || !!B.gag || ch.cur === 'yes');
    if (ch) { ch.workUp = lift; ch.jobKind = JOB_POSE[job.id] || 'wheel'; if (ch.toolLv !== lv) ch.setTool(lv); }
    if (!car) return;
    if (!car.swapWheel) { let best = null; car.wheels.forEach((w) => { if (!best || w.position.x < best.position.x) best = w; }); car.swapWheel = best; if (best) best.userData.x1 = best.position.x; }
    const w = car.swapWheel;
    if (!working && B.gag && ch) endGag(B, ch, car); else if (!working && B.gag) B.gag = null;
    if (!working) { B.cyc = 0; car.holder.rotation.z = lerp(car.holder.rotation.z, 0, 0.2); if (!lift) car.holder.position.y = lerp(car.holder.position.y, 0, 0.2); if (w) { w.position.x = w.userData.x1; w.visible = true; } if (B.jack) B.jack.position.x = B.x + 1.15; return; }
    if (B.gag) { runGag(B, ch, car, dt); return; }
    const prev = B.cyc; B.cyc = (B.cyc + dt) % CYCLE; const c = B.cyc, hit = (tt) => prev < tt + (tt >= CYCLE - 0.3 && c < prev ? -CYCLE : 0) && c >= tt;
    const near = camState.zoom > 0.9 && !document.hidden && Math.abs(camState.target.x - B.x) < 9;
    // phases: 0-1.4 raise, 1.4-3.2 loosen, 3.2-4.6 wheel off/on, 4.6-6.4 tighten, 6.4-7.6 lower, 7.6-9 rest
    let raise = 0, off = 0; ch.work.swing = 0; ch.work.pump = 0;
    if (c < 1.4) { raise = c / 1.4; ch.work.pump = lift ? 0 : 1; }
    else if (c < 6.4) raise = 1; else if (c < 7.6) raise = 1 - (c - 6.4) / 1.2;
    if ((c > 1.4 && c < 3.2) || (c > 4.6 && c < 6.4)) ch.work.swing = 1;
    if (c >= 3.2 && c < 4.6) off = Math.sin(((c - 3.2) / 1.4) * Math.PI);
    if (!lift) {
      car.holder.position.y = raise * 0.14; car.holder.rotation.z = -raise * 0.06;
      if (B.jack && B.jack.userData.handle) B.jack.userData.handle.rotation.x = -0.9 + (ch.work.pump ? Math.sin(B.cyc * 7) * 0.3 : 0);
    } else car.holder.rotation.z = 0;
    if (w) w.position.x = w.userData.x1 - off * 0.55;
    if (near && !B.gag && AU.ambOk(i)) {
      const kind = job.id;
      if (!lift && hit(0.1)) { AU.pump(); AU.pump(0.45); AU.pump(0.9); }
      if (lift && hit(0.1)) AU.air();
      if (kind === 'wash' || kind === 'fresh' || kind === 'detail') { if (hit(1.5)) AU.water(); if (hit(4.7)) AU.water(0.6); }
      else if (kind === 'paint') { if (hit(1.5)) AU.spray(1.2); if (hit(4.7)) AU.spray(0.9); }
      else if (kind === 'oil') { if (hit(1.5)) AU.tool(lv, 'loosen'); if (hit(3.4)) AU.glug(); if (hit(4.7)) AU.tool(lv, 'tighten'); }
      else { if (hit(1.5)) AU.tool(lv, 'loosen'); if (hit(3.3)) AU.clank(); if (hit(4.7)) AU.tool(lv, 'tighten'); if ((kind === 'exhaust' || kind === 'turbo' || kind === 'rebuild' || kind === 'jet' || kind === 'hybrid' || kind === 'biturbo' || kind === 'rocket') && hit(7.7)) AU.rev(); }
    }
    (job.helpers || []).forEach((h) => { const hc = crewChars[h]; if (hc && hc !== ch) { hc.jobKind = ch.jobKind; hc.workUp = lift; hc.work.swing = ch.work.swing; hc.work.pump = 0; } });
    if (!ch.kenney && !ch.toon && near && hit(CYCLE - 0.2) && !B.gag && now() > gagNext && Math.random() < 0.16) startGag(B, i, ch, car, lift);

  });
}
function refreshBayKit(announce) {
  BAYS3D.forEach((B, i) => { const owned = i < S.bays.length; B.group.visible = owned && hasLift(); B.jack.visible = owned && !hasLift(); });
  mechs.forEach((ch) => ch.setTool(toolLevel()));
  if (announce) {
    const lv = toolLevel();
    if (announce === 'lift') { toast('Two-post lifts installed. Cars go up in the air now.', 'good'); AU.air(); }
    else { toast(`Your crew now works with the ${TOOL_NAMES[lv]}.`, 'good'); setTimeout(() => AU.tool(lv, 'loosen'), 300); }
  }
}
/* ------------------------------------------------------------------ movers */
const movers = new Set();
// Move an object along a smooth path. reverse = travels backwards (tail first).
const _tan = new THREE.Vector3();
function driveAlong(obj, pts, { speed = 6, reverse = false, car = null, onDone = null, ease = true, face = false } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); // centripetal never loops or overshoots on tight corners
  const len = curve.getLength();
  if (face) { curve.getTangentAt(0, _tan); obj.rotation.y = Math.atan2(_tan.x, _tan.z) + (reverse ? Math.PI : 0); } // a car that just appeared already points the way it drives
  const m = { obj, curve, len, d: 0, speed, reverse, car, onDone, ease };
  for (const o of movers) if (o.obj === obj) movers.delete(o);
  movers.add(m);
  return m;
}
function walkTo(ch, to, onDone) {
  const from0 = ch.obj.position;
  if (ch.gag) endGag2(ch);
  if (sceneOf(from0) === 'shop' && sceneOf(to) === 'shop' && (from0.x > 20) !== (to.x > 20) && Math.min(from0.z, to.z) < 4.6 && Math.max(from0.x, to.x) > 20) { // in or out of the build shop: along the sidewalk, not through the main shop's side wall
    const goal = to.clone(), mine = () => ch.route === goal; ch.route = goal;
    const fin = () => { if (mine()) { ch.route = null; onDone && onDone(); } };
    if (from0.x > 20) walkStraight(ch, new THREE.Vector3(from0.x, 0, 5.4), () => { if (mine()) walkStraight(ch, new THREE.Vector3(14.5, 0, 5.4), () => { if (mine()) { ch.route = null; walkTo(ch, goal, onDone); } }, { through: true, carry: true }); }, { through: true });
    else { const side = () => { if (mine()) walkStraight(ch, new THREE.Vector3(goal.x, 0, 5.4), () => { if (mine()) walkStraight(ch, goal, fin, { carry: true }); }, { through: true, carry: true }); };
      if (from0.z > 4.6 || from0.x > 16.4) side(); else { walkTo(ch, new THREE.Vector3(14.5, 0, 5.4), () => { ch.route = goal; side(); }); ch.route = goal; } }
    return;
  }
  if (sceneOf(from0) === 'shop' && sceneOf(to) === 'shop' && Math.abs(to.x - from0.x) > 1.2 && Math.min(from0.x, to.x) < 7.9 && Math.max(from0.x, to.x) > -10.4) {
    const AISLE = 2.6, inRow = (p) => p.z < 1.2 && p.z > -6.5, back = (p) => p.z <= -6.5;
    if ((inRow(from0) && (inRow(to) || back(to))) || (back(from0) && inRow(to))) {
      const pts = [];
      if (back(from0) || back(to)) { const sideX = Math.abs(from0.x - 11.5) + Math.abs(to.x - 11.5) < Math.abs(from0.x + 11.2) + Math.abs(to.x + 11.2) ? 11.5 : -11.2; if (back(from0)) pts.push(new THREE.Vector3(sideX, 0, from0.z), new THREE.Vector3(sideX, 0, AISLE)); else pts.push(new THREE.Vector3(from0.x, 0, AISLE)); if (back(to)) pts.push(new THREE.Vector3(sideX, 0, AISLE), new THREE.Vector3(sideX, 0, to.z)); else pts.push(new THREE.Vector3(to.x, 0, AISLE)); }
      else pts.push(new THREE.Vector3(from0.x, 0, AISLE), new THREE.Vector3(to.x, 0, AISLE));
      const goal = to.clone(); let k = 0; ch.route = goal;
      const leg = () => { if (ch.route !== goal) return; const first = k === 0; if (k < pts.length) walkStraight(ch, pts[k++], leg, { through: true, carry: !first }); else walkStraight(ch, goal, () => { if (ch.route === goal) ch.route = null; onDone && onDone(); }, { carry: true }); };
      leg(); return;
    }
  }
  ch.route = null; walkStraight(ch, to, onDone);
}
function walkStraight(ch, to, onDone, { through = false, carry = false } = {}) {
  const from = ch.obj.position.clone(); const dist = from.distanceTo(to);
  if (sceneOf(from) !== sceneOf(to)) { for (const o of movers) if (o.obj === ch.obj) movers.delete(o); ch.obj.position.copy(to); ch.play('idle'); onDone && onDone(); return; }
  if (dist < 0.05) { ch.obj.position.copy(to); onDone && onDone(); return; }
  ch.play('walk');
  for (const o of movers) if (o.obj === ch.obj) movers.delete(o);
  movers.add({ obj: ch.obj, walk: true, from, to: to.clone(), d: 0, len: dist, speed: 2.4, ch, onDone, through, age: carry ? 1 : 0 });
}
// a character who reaches a spot turns to face their work instead of snapping round
function turnTo(ch, yaw) { for (const o of movers) if (o.obj === ch.obj && o.turn) movers.delete(o); movers.add({ obj: ch.obj, turn: true, yaw }); }
function updateMovers(dt) {
  for (const m of movers) {
    if (m.rise) { m.age += dt; const k = Math.min(1, m.age / m.rise.dur); m.obj.position.y = lerp(m.rise.y0, m.rise.y1, k * k * (3 - 2 * k)); if (k >= 1) { movers.delete(m); m.onDone && m.onDone(); } continue; }
    if (m.turn) { m.obj.rotation.y = lerpAngle(m.obj.rotation.y, m.yaw, 1 - Math.exp(-10 * dt)); if (Math.abs(lerpAngle(m.obj.rotation.y, m.yaw, 1) - m.obj.rotation.y) < 0.02) { m.obj.rotation.y = m.yaw; movers.delete(m); } continue; }
    if (m.walk) {
      // turn toward where they're going first, ease into the stride and slow down for the last step
      const yaw = Math.atan2(m.to.x - m.from.x, m.to.z - m.from.z);
      m.obj.rotation.y = lerpAngle(m.obj.rotation.y, yaw, 1 - Math.exp(-14 * dt));
      const off = Math.abs(((yaw - m.obj.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      m.age = (m.age || 0) + dt;
      const sp = off > 1.6 && m.d < 0.01 && m.age < 0.5 ? 0 : m.speed * Math.min(1, 0.35 + m.age * 2.6) * (m.through ? 1 : clamp((m.len - m.d) / 0.45 + 0.3, 0.3, 1));
      m.d = Math.min(m.len, m.d + sp * dt); const t = m.d / m.len;
      m.obj.position.lerpVectors(m.from, m.to, t);
      if (m.ch.act && m.ch.cur === 'walk') m.ch.act.timeScale = clamp(sp / m.speed, 0.45, 1.1);
      if (t >= 1) { movers.delete(m); if (!m.through) m.ch.play('idle'); m.onDone && m.onDone(); }
      continue;
    }
    let sp = m.speed;
    if (m.ease) { const rem = m.len - m.d; sp = m.speed * clamp(Math.min(rem, m.d + 0.6) / 2.2, 0.18, 1);
      // a car pulling up to a stop squeals its brakes, louder the closer you're looking
      if (m.car && !m.reverse && !m.squeal && m.len > 5 && rem < 1.9 && m.d > 2) { m.squeal = 1; const p = m.obj.position; if (!RACE.active && !MG.active && sceneOf(p) === sceneOf(camState.target)) { const dd = Math.hypot(p.x - camState.target.x, p.z - camState.target.z); AU.brake(clamp(1.25 - dd / 34, 0, 1) * clamp(1.4 - camState.zoom * 0.4, 0.5, 1)); } } }
    // slow down for corners: look a little ahead and compare headings
    const t0 = m.d / m.len, ahead = Math.min(1, t0 + 1.6 / m.len);
    m.curve.getTangentAt(t0, _tan); const h0 = Math.atan2(_tan.x, _tan.z); m.curve.getTangentAt(ahead, _tan); const h1 = Math.atan2(_tan.x, _tan.z);
    const bend = Math.abs(lerpAngle(h0, h1, 1) - h0);
    sp *= clamp(1 - bend * 0.55, 0.38, 1);
    m.d = Math.min(m.len, m.d + sp * dt);
    const t = m.d / m.len;
    m.curve.getPointAt(t, m.obj.position);
    m.curve.getTangentAt(t, _tan);
    let yaw = Math.atan2(_tan.x, _tan.z); if (m.reverse) yaw += Math.PI;
    // steer smoothly instead of snapping, so a car never pivots in place between two moves
    const dy = lerpAngle(m.obj.rotation.y, yaw, 1) - m.obj.rotation.y;
    m.obj.rotation.y = lerpAngle(m.obj.rotation.y, yaw, 1 - Math.exp(-11 * dt));
    if (m.car && m.car.holder) { const lean = clamp(dy * sp * 0.05, -0.07, 0.07); m.car.holder.rotation.z = lerp(m.car.holder.rotation.z, m.reverse ? lean : -lean, 1 - Math.exp(-6 * dt)); }
    if (m.car) m.car.spin += (m.reverse ? -1 : 1) * sp * dt / 0.3;
    if (t >= 1) { movers.delete(m); if (m.car && m.car.holder) m.car.holder.rotation.z = 0; m.onDone && m.onDone(); }
  }
}
function lerpAngle(a, b, t) { let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI; if (d < -Math.PI) d += Math.PI * 2; return a + d * t; }

/* ------------------------------------------------------------------ economy helpers */
function crewBonus(perk, ids) { return ids.reduce((s, id) => { const c = crewDef(id); return s + (c && c.perk === perk ? c.v : 0); }, 0); }
const upg = (id) => (S.upg && S.upg[id]) || 0;
const hasPerk = (id) => !!(S && S.perks && S.perks.includes(id));
const speedMult = () => (1 - 0.1 * upg('speed')) * (hasPerk('hands') ? 0.85 : 1);
const vetBonus = () => Math.max(0, ((S && S.level) || 1) - VET_FROM) * 0.01; // veteran pay: +1% per level past 30
const moneyMult = () => (1 + 0.08 * upg('money')) * ((SHOPS[(S && S.shop) || 0] || SHOPS[0]).pay) * (hasPerk('cash') ? 1.15 : 1) * (1 + vetBonus());
const perk = (n) => upg('hustle') >= n; // hustle tiers 1..5
const jobSkill = (job) => JOB_SKILL[job.id] || { stat: 'wrench', need: 0, help: 1 };
function statOf(id, k) { const d = crewDef(id); return d && d.st ? d.st[k] || 0 : 40; }
const canLead = (id, job) => statOf(id, jobSkill(job).stat) >= jobSkill(job).need;
// how much of the time left one helper leaves: 0.75 for a weak helper down to 0.55 for a great one (Dec 12: helping should clearly speed a job up)
function helpK(id, stat) { return 1 - (0.25 + 0.15 * Math.min(100, statOf(id, stat)) / 100 + 0.05 * Math.min(100, statOf(id, 'speed')) / 100); }
// a helper just joined: the bay's timer drops, and a green "-time" floats up over it
function showHelpCut(i, secs) {
  if (!(secs > 0.5) || !GFX.booted || !BAYS3D[i]) return;
  try { floatText(new THREE.Vector3(BAYS3D[i].x, 2.6, BAY_Z), '-' + fmtT(secs), '#3fe07a'); } catch (e) {}
}
function jobDuration(job, crewId, helpers = []) {
  const sk = jobSkill(job), s = Math.min(100, statOf(crewId, sk.stat)), h = Math.min(100, statOf(crewId, 'speed'));
  let k = (1.3 - 0.6 * s / 100) * (1.1 - 0.2 * h / 100);
  for (const a of helpers) k *= helpK(a, sk.stat);
  return Math.max(5, Math.round(job.t * k * speedMult()));
}
function jobPay(job, crewId, bonus = 0, pm) { return Math.round(job.c * (1 + crewBonus('coin', [crewId]) + bonus) * moneyMult() * (typeof pm === "number" && pm > 0 ? pm : priceMult(job.id))); }
function jobXp(job, crewId) { return Math.round(job.x * (1 + crewBonus('xp', [crewId]))); }
function onTimeWindow(t) { return clamp(t * 0.1, 20, 360) * (perk(1) ? 2 : 1); }
function crewBusy(id) {
  if (isLoaf(id)) return 'loaf';
  if (S.bays.some((b) => b.job && (b.job.crew === id || (b.job.helpers || []).includes(id)))) return 'bay';
  if (S.trips.some((t) => t.crew.includes(id))) return 'trip';
  if (S.twirl === id) return 'twirl';
  if (S.cs && S.cs.crew === id) return 'custom';
  if (pbOf(id) >= 0) return 'custom';
  if (bsOf(id)) return 'custom';
  return null;
}
const bsOf = (id) => !!(id && S && S.build && S.build.crew === id);
const pbOf = (id) => (id && S && S.cs && Array.isArray(S.cs.pb) ? S.cs.pb.findIndex((b) => b.crew === id) : -1);
// idle workers jump in on running jobs by themselves; they drop off the moment they're needed somewhere else
const isAuto = (id) => S.bays.some((b) => b.job && (b.job.auto || []).includes(id));
const busyFor = (id) => (isAuto(id) ? null : crewBusy(id));
function freeCrew() { return S.crew.filter((id) => !busyFor(id)); }
function takeCrew(id) {
  for (let i = 0; i < S.bays.length; i++) {
    const j = S.bays[i].job; if (!j || !(j.helpers || []).includes(id) || j.crew === id) continue; // auto or hand-picked helper: either way they're needed elsewhere now
    const job = jobById(j.id), on = j.helpers || [], rem = Math.max(0, j.end - now()), before = jobDuration(job, j.crew, on);
    j.helpers = on.filter((h) => h !== id); j.auto = (j.auto || []).filter((h) => h !== id);
    if (rem > 0 && j.crew) j.end = now() + rem * jobDuration(job, j.crew, j.helpers) / before;
    if (GFX.booted && crewChars[id]) sendCrewHome(id);
  }
}
let autoHelpT = 0;
function autoHelpTick() {
  if (!S || !S.bays) return;
  // workers with no bay of their own, and workers whose own bay has no car, lend a hand; a car pulling into their bay calls them straight back (Dec 12)
  const pool = S.crew.filter((id) => { const bi = bayOf(id); return bi < 0 || !S.bays[bi].job; }).filter((id) => !crewBusy(id) && !isDeskCrew(id) && (crewDef(id) || {}).type !== 'desk' && !((crewDef(id) || {}).raceCd > now()) && !(RACE.active && S.driver === id));
  if (!pool.length) return;
  // spread the spare hands: bays with the fewest helpers and the most time left go first
  const order = S.bays.map((b, i) => i).filter((i) => S.bays[i].job).sort((a, z) => ((S.bays[a].job.helpers || []).length - (S.bays[z].job.helpers || []).length) || (S.bays[z].job.end - S.bays[a].job.end));
  order.forEach((i) => {
    const b = S.bays[i], j = b.job; if (!j || !j.crew || j.diy !== undefined) return;
    const job = jobById(j.id); if (!job) return;
    const sk = jobSkill(job), on = j.helpers || (j.helpers = []), rem = j.end - now();
    if (rem < 8000 || on.length >= sk.help) return;
    const c = pool.filter((id) => !(j.noAuto || []).includes(id)).sort((a, z) => statOf(z, sk.stat) - statOf(a, sk.stat))[0]; if (!c) return;
    const before = jobDuration(job, j.crew, on);
    on.push(c); (j.auto || (j.auto = [])).push(c); pool.splice(pool.indexOf(c), 1);
    j.end = now() + rem * jobDuration(job, j.crew, on) / before;
    showHelpCut(i, (now() + rem - j.end) / 1000);
    if (GFX.booted && crewChars[c]) sendHelperToBay(c, i, on.length - 1);
    saveSoon();
  });
}
// what each worker is up to, with a color per activity (gray when they're doing nothing)
function crewActivity(id) {
  if (isLoaf(id)) return ['Playing video games in the corner', '#8b5cf6'];
  const d = crewDef(id); if (!d) return ['Nothing', '#9aa3b2'];
  if (RACE.active && R && S.driver === id) return [R.cash ? 'On a cash run' : 'Racing', '#e5372b'];
  const bi = S.bays.findIndex((b) => b.job && b.job.crew === id), hi = S.bays.findIndex((b) => b.job && (b.job.helpers || []).includes(id));
  if (bi >= 0) { const j = jobById(S.bays[bi].job.id); return [`Bay ${bi + 1}: ${j ? j.name : 'a job'}`, '#f08a1c']; }
  if (hi >= 0) return [`Helping in bay ${hi + 1}`, '#c9a10a'];
  const tr = S.trips.find((t) => t.crew.includes(id)); if (tr) { const td = tripDef(tr.id); return [td ? `Road trip: ${td.name}` : 'On a road trip', '#2d6cdf']; }
  if (S.twirl === id) return ['Twirling the sign', '#e0479e'];
  if (S.cs && S.cs.crew === id) return [S.cs.job && now() < S.cs.job.end ? 'Custom shop: building' : 'Custom shop', '#7c3aed'];
  if (pbOf(id) >= 0) { const b = S.cs.pb[pbOf(id)]; return [b.job && now() < b.job.end ? `Paint booth ${pbOf(id) + 1}: painting` : `Paint booth ${pbOf(id) + 1}`, '#7c3aed']; }
  if (bsOf(id)) return [S.build.job && now() < S.build.job.end ? 'Build shop: building' : 'Build shop', '#2d6cdf'];
  if (d.raceCd > now()) return ['Resting after a race', '#8b5cf6'];
  if (d.type === 'desk') return ['At the front desk', '#16a383'];
  return ['Nothing', '#9aa3b2'];
}
const actTag = (id) => { const [t, c] = crewActivity(id); return `<span class="actTag" style="--ac:${c}">${esc(t)}</span>`; };
function pickLead(job) { // the free worker best at this repair who is allowed to lead it
  const sk = jobSkill(job); const f = freeCrew().filter((id) => canLead(id, job) && crewDef(id).type !== 'desk');
  const g = f.length ? f : freeCrew().filter((id) => canLead(id, job));
  return g.sort((a, b) => statOf(b, sk.stat) - statOf(a, sk.stat))[0] || null;
}
function bestFreeCrew(perkPref) {
  const f = freeCrew(); if (!f.length) return null;
  if (perkPref) { const p = f.find((id) => crewDef(id).perk === perkPref); if (p) return p; }
  return f[0];
}
const BM_POWER = { feather: 1.05, ram: 1.06, block: 1.08, turbo: 1.1, stage3: 1.12, blower: 1.14, hyper: 1.16, quad: 1.18, ion: 1.2 };
function bmOf(c) { return (c && c.uid && S && S.bm && S.bm.fit[c.uid]) || null; }
const tierOf = (id) => TIERS.find((t) => carDef(id).hp < t.max);
function carStats(c) {
  const d = carDef(c.id); const hp = d.hp * (1 + 0.12 * c.eng) * (BM_POWER[bmOf(c)] || 1);
  const pi = Math.round(hp * 0.9 + 80 + c.tires * 20 + c.gear * 15 + c.nitro * 30);
  return { hp, pi, cls: CLASSES.find((k) => pi < k.max), seats: d.seats, tier: tierOf(c.id) };
}
// race types: street, off-road, drift. A car's body fits each one well, OK or poorly (data.js MODEL_FIT)
const typeOfTier = (t) => (t && t.type && RACE_TYPES[t.type] ? t.type : 'street');
function fitMult(c, type) { // a built car's tire type and wheel size push its fit up or down (Dec 12)
  const base = FIT[fitFor(carDef(c.id).model, type)].mult; if (!c || !TTYPES[c.ttype]) return base;
  return Math.round((base + (TTYPES[c.ttype].d[type] || 0) + ((WSZ_FX[c.wsz || 'stock'] || WSZ_FX.stock).d[type] || 0)) * 100) / 100;
}
const carFit = (c, type) => { const g = fitFor(carDef(c.id).model, type); if (!c || !TTYPES[c.ttype]) return FIT[g]; const m = fitMult(c, type); return { ...FIT[m >= 1.04 ? 'great' : m >= 0.96 ? 'ok' : 'poor'], mult: m }; };
const typeTag = (type) => `<span class="tag rt" style="--rt:${RACE_TYPES[type].color}">${RACE_TYPES[type].name}</span>`;
// short form for small tiles: 'Poor fit −12%'
function fitShort(c, type) {
  const f = carFit(c, type), pct = Math.round((f.mult - 1) * 100);
  return `<span class="fit" style="--fc:${f.color}">${f.name}${pct ? ` ${pct > 0 ? '+' : '−'}${Math.abs(pct)}%` : ''}</span>`;
}
function fitTag(c, type) {
  const f = carFit(c, type), pct = Math.round((f.mult - 1) * 100);
  return `<span class="fit" style="--fc:${f.color}">${f.name}${pct ? ` (${pct > 0 ? '+' : ''}${pct}% power)` : ''}</span>`;
}
const fitChips = (c) => Object.keys(RACE_TYPES).map((k) => `<span class="fitchip" style="--fc:${carFit(c, k).color}" title="${carFit(c, k).name}">${RACE_TYPES[k].name}</span>`).join('');
function upgradeCost(c, u) {
  const d = carDef(c.id), lvl = c[u.id], base = Math.max(1200, d.price);
  const f = { eng: 0.14, tires: 0.12, gear: 0.12, nitro: 0.35 }[u.id];
  return Math.round((base * f * (1 + lvl * 0.8)) / 10) * 10;
}
function carBusy(uid) { return S.trips.some((t) => t.car === uid); }
function addCoins(n, at) {
  S.coins += n; S.stats.earned += Math.max(0, n);
  if (PV && PV.cost && document.querySelector('#pvBar .short')) pvBar(); // just got enough? the bar now says Yes
  if (n > 0 && at) flyCoins(at, n);
  else bumpHud();
}
function spend(n) {
  if (S.coins < n) { toast(`Need $${fmt(n - S.coins)} more`, 'bad'); AU.error(); return false; }
  S.coins -= n; bumpHud(); return true;
}
function spendGems(n) {
  if (S.gems < n) { toast(`Need ${n - S.gems} more gems`, 'bad'); AU.error(); return false; }
  S.gems -= n; bumpHud(); return true;
}
function addXp(n, at) {
  if (S.level >= MAX_LEVEL) return;
  S.xp += n;
  if (at) floatText(at, `+${n} XP`, '#7ef0cf');
  const from = S.level;
  while (S.level < MAX_LEVEL && S.xp >= xpNeed(S.level)) { S.xp -= xpNeed(S.level); S.level++; }
  if (S.level > from) { const to = S.level; syncFutureShops(); setTimeout(() => queueModal(() => levelUpModal(to, from + 1)), 650); }
  bumpHud();
}

const FUEL_MAX = 5, FUEL_EVERY = 8 * 60e3;
function fuelNow() {
  if (!S.fuel) S.fuel = { n: FUEL_MAX, last: now() };
  const f = S.fuel; if (f.n >= FUEL_MAX) { f.last = now(); return f; }
  const k = Math.floor((now() - f.last) / FUEL_EVERY);
  if (k > 0) { f.n = Math.min(FUEL_MAX, f.n + k); f.last = f.n >= FUEL_MAX ? now() : f.last + k * FUEL_EVERY; }
  return f;
}
function fuelNext() { return (FUEL_EVERY - (now() - S.fuel.last)) / 1000; }

/* ------------------------------------------------------------------ labels (3D anchored DOM) */
const labelsEl = $('#labels');
const labels = new Set();
function makeLabel(cls, onTap) {
  const el = document.createElement('div'); el.className = 'lab ' + cls; labelsEl.appendChild(el);
  const L = { el, pos: new THREE.Vector3(), html: '', show: true, offY: 0 };
  if (onTap) el.addEventListener('pointerup', (e) => { e.stopPropagation(); AU.init(); onTap(e); });
  el.addEventListener('pointerdown', (e) => e.stopPropagation());
  L.set = (html) => { if (html !== L.html) { el.innerHTML = html; L.html = html; } };
  L.remove = () => { el.remove(); labels.delete(L); };
  labels.add(L); return L;
}
const _v = new THREE.Vector3(); let hudEl = null;
function sheetTopPx() { // the sheet's top edge, read at most ~8 times a second (reading it every frame makes the phone redo the page layout)
  const t = performance.now(); if (t - (sheetTopPx.t || 0) > 120) { sheetTopPx.t = t; sheetTopPx.v = sheet.getBoundingClientRect().top; } return sheetTopPx.v;
}
function updateLabels() {
  const w = innerWidth, h = innerHeight, hideAll = RACE.active;
  const carsOpen = UI.view && UI.view.title === 'My Cars';
  // reading the HUD's size every frame forces the page to lay itself out again each frame; twice a second is plenty
  const tn = performance.now(); if (tn - (updateLabels.ht || 0) > 500 || !updateLabels.hb) { updateLabels.ht = tn; updateLabels.hb = (hudEl ||= $('#hud')).getBoundingClientRect().bottom + 30; }
  const hudB = updateLabels.hb;
  const sheetTop = UI.sheetH ? (SIDE.matches ? 1 : h - UI.sheetH - 84) : 0;
  for (const L of labels) {
    if (!L.show || hideAll || (carsOpen && L.lot)) { if (!L.el.classList.contains('hide')) L.el.classList.add('hide'); continue; }
    _v.copy(L.pos).project(cam);
    const x = (_v.x * 0.5 + 0.5) * w, y = (-_v.y * 0.5 + 0.5) * h + L.offY;
    const off = x < 30 || x > w - 30 || y < hudB || y > h + 80 || (sheetTop && y > sheetTop + 20 && (!SIDE.matches || x < UI.sheetW + 20));
    L.el.classList.toggle('hide', off);
    if (!off) { const tf = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`; if (L.tf !== tf) { L.tf = tf; L.el.style.transform = tf; } }
  }
}
function screenOf(pos) { _v.copy(pos).project(cam); return { x: (_v.x * 0.5 + 0.5) * innerWidth, y: (-_v.y * 0.5 + 0.5) * innerHeight }; }
function floatText(pos, text, color = '#fff') {
  const p = pos.isVector3 ? screenOf(pos) : pos;
  const el = document.createElement('div'); el.className = 'fly'; el.textContent = text; el.style.color = color; $('#app').appendChild(el);
  const t0 = performance.now();
  const step = (t) => { const k = (t - t0) / 1100; if (k >= 1) { el.remove(); return; } el.style.transform = `translate(${p.x}px,${p.y - 40 - k * 50}px) translate(-50%,0) scale(${1 + 0.2 * Math.sin(Math.min(1, k * 4) * Math.PI)})`; el.style.opacity = String(1 - Math.max(0, k - 0.6) / 0.4); requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function flyCoins(pos, n) {
  const p = pos.isVector3 ? screenOf(pos) : pos;
  floatText(p, `+${fmt(n)}`, '#ffd34d');
  const tgt = $('#coinPill').getBoundingClientRect(); const tx = tgt.left + 18, ty = tgt.top + 18;
  const count = clamp(Math.round(Math.log2(n + 1)), 3, 9);
  for (let i = 0; i < count; i++) {
    const el = document.createElement('div'); el.className = 'coinfly'; $('#app').appendChild(el);
    const sx = p.x + rand(-26, 26), sy = p.y + rand(-26, 10), t0 = performance.now() + i * 45, dur = 620 + rand(0, 160);
    const cx = (sx + tx) / 2 + rand(-80, 80), cy = Math.min(sy, ty) - rand(40, 120);
    const step = (t) => {
      const k = clamp((t - t0) / dur, 0, 1); const e = k * k * (3 - 2 * k);
      const x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * cx + e * e * tx, y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * cy + e * e * ty;
      el.style.transform = `translate(${x - 11}px,${y - 11}px) scale(${1 - k * 0.3})`;
      if (k < 1) requestAnimationFrame(step); else { el.remove(); if (i === count - 1) bumpHud(true); else if (i === 0) AU.tone(1400, 0.04, 'square', 0.04); }
    };
    requestAnimationFrame(step);
  }
}

/* ------------------------------------------------------------------ HUD */
let shownCoins = null;
// on phones big balances read 47.3K so the level bar keeps its room
// short money for the top bar, so it always fits: 9,999 · 82.5K · 825K · 1.25M · 34.5M · 3.4B · 1.2T
function shortNum(n) {
  const a = Math.abs(n), sg = n < 0 ? '-' : '';
  for (const [v, u] of [[1e15, 'Q'], [1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']]) if (a >= v) { const x = a / v, d = x < 10 ? 2 : x < 100 ? 1 : 0; return sg + String(Math.floor(x * 10 ** d) / 10 ** d) + u; }
  return sg + fmt(a);
}
const hudCash = (n) => { const a = Math.abs(n); if (a < 10000 || (innerWidth >= 480 && a < 1e6)) return fmt(n); return shortNum(n); };
// a prestige badge: its own color and shape for each prestige
const PR_COLS = [['#c98a4b', '#7a4a1e'], ['#d7dde6', '#7d8796'], ['#ffd34d', '#b8860b'], ['#36d39a', '#11734f'], ['#4aa8ff', '#1a4f9c'], ['#ff5470', '#9c1a33'], ['#b07cff', '#5b2aa8'], ['#3b3f4a', '#0d0f14'], ['#9ff3ff', '#3a9fb3'], ['#ff8a2b', '#a8420a']];
function prBadge(n, size = 34) {
  n = Math.max(1, Math.floor(n)); const [c1, c2] = PR_COLS[(n - 1) % PR_COLS.length], lap = Math.floor((n - 1) / PR_COLS.length), id = 'pg' + n + '_' + size;
  const wings = n >= 3 ? `<path d="M6 17 L1 13 L3 21 L8 23 Z M34 17 L39 13 L37 21 L32 23 Z" fill="${c2}" stroke="#14161c" stroke-width="1.5"/>` : '';
  const stars = Array.from({ length: Math.min(3, lap + (n >= 5 ? 1 : 0)) }, (_, k, a) => { const x = 20 + (k - (a.length - 1) / 2) * 7; return `<path d="M${x} 1.2 l1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5z" fill="#fff4b8" stroke="#14161c" stroke-width=".8"/>`; }).join('');
  return `<svg class="prB" viewBox="0 0 40 44" width="${size}" height="${Math.round(size * 1.1)}" aria-label="Prestige ${n}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>${wings}<path d="M20 6 L33 10 V22 C33 31 27 37 20 41 C13 37 7 31 7 22 V10 Z" fill="url(#${id})" stroke="#14161c" stroke-width="2.4"/><path d="M20 9.5 L30 12.6 V22 C30 29 25.5 33.8 20 37 C14.5 33.8 10 29 10 22 V12.6 Z" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.2"/>${stars}<text x="20" y="28" text-anchor="middle" font-family="Bungee,sans-serif" font-size="${n >= 10 ? 11 : 14}" fill="#fff" stroke="#14161c" stroke-width="2.2" paint-order="stroke">${n}</text></svg>`;
}
function syncPrHud() {
  const n = S.moves || 0, lv = $('#lvl'); if (!lv) return;
  let b = $('#prHud'); lv.classList.toggle('hasPr', !!n); if (!n) { if (b) b.hidden = true; const t = $('#prTxt'); if (t) t.hidden = true; return; }
  const pc = PR_COLS[(n - 1) % PR_COLS.length]; lv.style.setProperty('--prc', pc[0]); lv.style.setProperty('--prd', pc[1]);
  if (!b) { b = document.createElement('span'); b.id = 'prHud'; lv.appendChild(b); b.onclick = (e) => { e.stopPropagation(); AU.init(); AU.click(); openPrestige(); }; }
  if (b.dataset.n !== String(n)) { b.dataset.n = String(n); b.innerHTML = prBadge(n, 26); }
  b.hidden = false;
  let t = $('#prTxt'); if (!t) { t = document.createElement('span'); t.id = 'prTxt'; t.className = 'prtxt'; lv.querySelector('.xpwrap').appendChild(t); }
  t.textContent = `Prestige ${n}`; t.hidden = false;
}
function openPrestige() {
  const n = S.moves || 0, H = S.prH || [], nx = SHOPS[S.shop + 1];
  const rows = H.slice().reverse().map((h) => { const pk = PERKS.find((x) => x.id === h.perk), sh = SHOPS[h.shop];
    return `<div class="row prRow"><span class="ic">${prBadge(h.n, 34)}</span><span class="mid"><b>Prestige ${h.n}${sh ? ` · ${esc(sh.name)}` : ''}</b><small>${[pk ? `${esc(pk.name)}: ${esc(pk.desc)}` : '', h.lv ? `Moved at level ${h.lv}` : '', h.at ? new Date(h.at).toLocaleDateString() : ''].filter(Boolean).join(' · ') || 'Moved up a shop'}</small></span></div>`; }).join('');
  modal(`<div class="prTop">${n ? prBadge(n, 64) : '<div class="burst">0</div>'}</div><h3>${n ? `Prestige ${n}` : 'No prestige yet'}</h3><p>${n ? `You're at level ${S.level} in ${esc(SHOPS[S.shop].name)}. Friends rank by prestige first, then level.` : 'Move up to a new shop to prestige. You start over at level 1 and earn a badge.'}</p>
  ${rows ? `<div class="list">${rows}</div>` : ''}
  ${nx ? `<div class="row prNext"><span class="ic">${prBadge(n + 1, 34)}</span><span class="mid"><b>Next: Prestige ${n + 1}</b><small>Move up to ${esc(nx.name)} from Store, Move up.</small></span></div>` : ''}
  <div class="acts"><button class="btn" data-act="closeModal">Close</button></div>`);
}
ACTS_LATE.push(() => { ACTS.openPrestige = () => { AU.click(); closeModal(); setTimeout(openPrestige, 200); }; });
function bumpHud(pulse) {
  const target = S.coins;
  if (shownCoins === null) shownCoins = target;
  const from = shownCoins, t0 = performance.now();
  const step = (t) => { const k = clamp((t - t0) / 450, 0, 1); shownCoins = Math.round(from + (target - from) * k); { const tx = hudCash(shownCoins); $('#coins').textContent = tx; $('#coinPill').classList.toggle('long', tx.length >= 6); } if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
  if (pulse) { const p = $('#coinPill'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }
  { const tx = hudCash(S.gems); $('#gems').textContent = tx; $('#gemPill').classList.toggle('long', tx.length >= 6); }
  $('#lvlNum').textContent = S.level; syncPrHud();
  const need = xpNeed(S.level);
  $('#xpBar').style.width = (S.level >= MAX_LEVEL ? 100 : (S.xp / need) * 100) + '%';
  $('#xpTxt').textContent = S.level >= MAX_LEVEL ? 'Max level' : `${fmt(S.xp)} / ${fmt(need)} XP`;
  saveSoon();
}
function toast(msg, kind = '') {
  if (kind === 'good') inboxAdd(msg);
  const el = document.createElement('div'); el.className = 'toast ' + kind; el.textContent = msg; $('#toasts').appendChild(el);
  document.body.classList.add('toasting'); // the tip bubble steps aside while a message shows, so the two never overlap
  setTimeout(() => { el.style.transition = 'opacity .3s'; el.style.opacity = '0'; setTimeout(() => { el.remove(); if (!$('#toasts').children.length) document.body.classList.remove('toasting'); }, 320); }, 2200);
  while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove();
}

/* ------------------------------------------------------------------ bays: job lifecycle */
const bayLabels = [];
const crewChars = {}; // id -> char
function bayCustomer(i) { return S.bays[i] && S.bays[i].job; }
let nextBayFrom = null; // where the next car pulling into a bay starts (a customer parking spot)
function syncBay(i, animate) {
  const B = BAYS3D[i], owned = i < S.bays.length, job = owned && S.bays[i].job;
  B.locked.visible = !owned;
  B.group.visible = owned && hasLift(); B.jack.visible = owned && !hasLift();
  const key = job ? job.start + job.model + job.paint : '';
  if (B.carKey !== key) {
    if (B.car) { const old = B.car; B.car = null; if (B.incoming === old) B.incoming = null; if (animate && B.leaving !== old) { leaveBay(i, old); } else disposeCar(old); }
    B.carKey = key;
    if (job) {
      const car = makeCar(job.model, { paint: job.paint, rims: job.rims });
      world.add(car.root); B.car = car;
      const end = new THREE.Vector3(B.x, 0, BAY_Z);
      if (animate && nextBayFrom) {
        const from = nextBayFrom; nextBayFrom = null; B.incoming = car;
        car.root.position.copy(from); car.root.rotation.y = Math.PI;
        const sx = from.x + 2; // back out, swinging the nose round to face the shop
        const leg1 = [from.clone(), new THREE.Vector3(from.x, 0, 3.8), new THREE.Vector3(from.x + 0.3, 0, 5.4), new THREE.Vector3(from.x + 1, 0, 6.2), new THREE.Vector3(sx, 0, 6.45)];
        const leg2 = [new THREE.Vector3(sx, 0, 6.45), new THREE.Vector3(from.x - 1, 0, 6.55), new THREE.Vector3(B.x + 2.4, 0, 6.6), new THREE.Vector3(B.x, 0, 4.6), new THREE.Vector3(B.x, 0, 2), end];
        const plen = (pts) => pts.reduce((a, p, k) => a + (k ? p.distanceTo(pts[k - 1]) : 0), 0);
        // the job clock waits for the car: it starts once the car is parked in the bay
        if (now() - job.start < 1500) job.end += Math.round((plen(leg1) / 4 + plen(leg2) / 10) * 1000);
        driveAlong(car.root, leg1, { speed: 4, reverse: true, car, onDone: () => {
          driveAlong(car.root, leg2, { speed: 10, car, onDone: () => { if (B.incoming === car) B.incoming = null; } });
        } });
      } else if (animate) {
        B.incoming = car;
        car.root.position.set(-42, 0, 8.75); car.root.rotation.y = Math.PI / 2;
        driveAlong(car.root, [new THREE.Vector3(-42, 0, 8.75), new THREE.Vector3(B.x - 5, 0, 8.75), new THREE.Vector3(B.x - 1.2, 0, 7.6), new THREE.Vector3(B.x, 0, 5.6), new THREE.Vector3(B.x, 0, 2), end], { speed: 9, car, onDone: () => { if (B.incoming === car) B.incoming = null; } });
      } else { car.root.position.copy(end); car.root.rotation.y = Math.PI; }
    }
  }
}
function leaveBay(i, car) {
  const B = BAYS3D[i]; B.leaving = car;
  const x = B.x;
  car.holder.position.y = 0;
  driveAlong(car.root, [new THREE.Vector3(x, 0, BAY_Z), new THREE.Vector3(x, 0, 3.2), new THREE.Vector3(x - 0.5, 0, 5.6), new THREE.Vector3(x - 2.4, 0, 6.7), new THREE.Vector3(x - 3.6, 0, 6.8)], {
    speed: 4.2, reverse: true, car, onDone: () => {
      driveAlong(car.root, [new THREE.Vector3(x - 3.6, 0, 6.8), new THREE.Vector3(x - 1, 0, 7.6), new THREE.Vector3(x + 3, 0, 8.75), new THREE.Vector3(48, 0, 8.75)], { speed: 10, car, onDone: () => { disposeCar(car); if (B.leaving === car) B.leaving = null; } });
    },
  });
}
function startJob(i, job, opts = {}) {
  const bay = S.bays[i]; if (!bay || bay.job) return false;
  const diy = !!opts.diy;
  const crew = diy ? null : opts.crew || pickLead(job);
  if (crew) takeCrew(crew);
  if (!diy && !crew) { const sk = jobSkill(job); toast(freeCrew().length ? `Nobody free can lead this yet. It needs ${gradeOf(sk.need)} ${STAT_NAMES[sk.stat]}.` : 'Everyone is busy. Hire more crew in the Shop.', 'bad'); AU.error(); return false; }
  const helpers = diy ? [] : (opts.helpers || []).filter((h) => h !== crew && !busyFor(h)).slice(0, jobSkill(job).help); helpers.forEach(takeCrew);
  const dur = diy ? 1e8 : jobDuration(job, crew, helpers);
  bay.job = {
    id: job.id, start: now(), end: now() + dur * 1000, crew, helpers, diy: diy ? 0 : undefined, bonus: opts.bonus || 0, pm: PSTEPS.includes(opts.pm) ? opts.pm : priceMult(job.id), w: Number(opts.w) || 0, ...(opts.vip ? { vip: 1 } : {}),
    model: opts.model || pick(CUSTOMER_MODELS), paint: opts.paint || pick(PAINTS), rims: pick(['stock', 'stock', 'black', 'chrome']),
  };
  AU.open();
  syncBay(i, true);
  if (crew) sendCrewToBay(crew, i);
  helpers.forEach((h, k) => sendHelperToBay(h, i, k));
  if (S.tut === 0) S.tut = 1;
  saveSoon(); refreshNavDots();
  return true;
}
function collectJob(i) {
  const bay = S.bays[i], j = bay && bay.job; if (!j || now() < j.end) return;
  const job = jobById(j.id);
  const late = (now() - j.end) / 1000;
  const onTime = late <= onTimeWindow(job.t);
  let pay = jobPay(job, j.crew, j.bonus, j.pm); if (onTime) pay = Math.round(pay * 1.1);
  const xp = Math.round(jobXp(job, j.crew) * (onTime ? 1.25 : 1)); // picking up on time also pays extra XP, so shop play levels as fast as racing
  const at = new THREE.Vector3(BAYS3D[i].x, 2.2, BAY_Z);
  addCoins(pay, at);
  setTimeout(() => addXp(xp, new THREE.Vector3(BAYS3D[i].x, 3.2, BAY_Z)), 160);
  if (onTime) setTimeout(() => toast('On-time bonus! +10% cash, +25% XP', 'good'), 100);
  AU.coin(); buzz(10);
  S.stats.jobs++; cvOnJob(); wCarAdd(j.crew, 'j'); wCarAdd(j.crew, 'm', pay); jobHelpers(j).forEach((h) => wCarAdd(h, 'h'));
  const crew = j.crew, helpers = j.helpers || [];
  bay.job = null;
  syncBay(i, true);
  if (crew) sendCrewHome(crew);
  helpers.forEach(sendCrewHome);
  if (S.tut === 1) S.tut = 2;
  saveSoon(); refreshNavDots();
}

/* ---- every bay has its own worker. Bay 1 is the best bay and takes the first customer; later cars go to bays 2, 3... */
const workerScore = (id) => { const d = crewDef(id); if (!d || !d.st) return 0; return d.st.wrench + d.st.style * 0.7 + d.st.speed * 0.6 + (d.leg ? 25 : 0); };
const isLoaf = (id) => { const d = S && S.staff && S.staff[id]; return !!(d && d.loaf); };
const bayCrewPool = () => S.crew.filter((id) => { const d = crewDef(id); return d && d.type !== 'desk' && !d.loaf && id !== S.twirl && !(S.cs && S.cs.crew === id) && pbOf(id) < 0 && !bsOf(id); });
const bayOf = (id) => (S && S.bays ? S.bays.findIndex((b) => b.crew === id) : -1);
function autoAssign(force) {
  if (!S.autoSort && !force) return false;
  // a worker leading a car stays with that bay; the other bays are filled best first (Dec 12: workers used to swap bays mid-job)
  const pool = bayCrewPool(), keep = new Set();
  S.bays.forEach((b) => { if (b.job && b.job.crew && pool.includes(b.job.crew) && !keep.has(b.job.crew)) keep.add(b.job.crew); });
  const ws = pool.filter((id) => !keep.has(id)).sort((a, b) => workerScore(b) - workerScore(a));
  let changed = false, k = 0;
  S.bays.forEach((b) => { const lead = b.job && b.job.crew && keep.has(b.job.crew) ? b.job.crew : null; const w = lead || ws[k++] || null; if (b.crew !== w) { b.crew = w; changed = true; } });
  if (changed && GFX.booted) { bayCrewPool().forEach((id) => { if (!crewBusy(id)) sendCrewHome(id); }); }
  if (changed) saveSoon();
  return changed;
}
function assignBay(i, id) { // put a worker in a bay by hand, swapping with whoever had it
  const b = S.bays[i]; if (!b) return;
  const other = id ? S.bays.find((x) => x.crew === id) : null;
  if (other && other !== b) other.crew = b.crew;
  b.crew = id || null; S.autoSort = false;
  bayCrewPool().forEach((w) => { if (!crewBusy(w)) sendCrewHome(w); });
  saveSoon();
}
// the best free bay for a job: the lowest numbered bay whose worker is free and able to lead it
// a bay's own worker who is only lending a hand in another bay comes straight back when a car is waiting for their bay
// (Dec 12: hurrying a job with extra hands used to leave their own bays open and stuck)
const helpOnly = (id) => !S.bays.some((b) => b.job && b.job.crew === id) && S.bays.some((b) => b.job && (b.job.helpers || []).includes(id)) && !S.trips.some((t) => t.crew.includes(id)) && S.twirl !== id && !(S.cs && S.cs.crew === id) && pbOf(id) < 0 && !bsOf(id);
const bayReady = (b) => !b.job && b.crew && (!busyFor(b.crew) || helpOnly(b.crew));
function bestBayFor(job) {
  for (let i = 0; i < S.bays.length; i++) { const b = S.bays[i]; if (bayReady(b) && canLead(b.crew, job)) return i; }
  return -1;
}
function whyNoBay(job) {
  if (!S.bays.some((b) => !b.job)) return 'Every bay is busy right now.';
  const free = S.bays.map((b, i) => (b.job ? -1 : i)).filter((i) => i >= 0);
  if (free.every((i) => !S.bays[i].crew)) return 'No worker is set to a free bay. Tap the bay to pick one.';
  if (free.every((i) => !S.bays[i].crew || busyFor(S.bays[i].crew))) return 'The free bays\' workers are busy.';
  return `The free bay's worker can't lead this yet. It needs ${gradeOf(jobSkill(job).need)} ${STAT_NAMES[jobSkill(job).stat]}.`;
}
function startCurbInBay(key, i, how) { // a waiting customer pulls into bay i and its worker takes the job
  const c = S.curb.find((x) => x.key === key); if (!c || !S.bays[i] || S.bays[i].job) return false;
  const job = jobById(c.job), crew = S.bays[i].crew; if (!crew) return false;
  nextBayFrom = spotFrom(c.spot);
  const ok = startJob(i, job, { crew, bonus: c.bonus, model: c.model, paint: c.paint, pm: c.pm, w: now() - c.arrived, vip: c.vip }); nextBayFrom = null;
  if (ok) { const from = spotFrom(c.spot); setTimeout(() => guestArrives(i, from), 2600); takeCurb(key); if (how) toast(how.replace('{bay}', `Bay ${i + 1}`).replace('{who}', crewDef(crew).name.replace(/ ".*?"/, '').split(' ')[0]).replace('{job}', job.name), 'good'); else floatText(new THREE.Vector3(BAYS3D[i].x, 3.2, BAY_Z), `Bay ${i + 1}: ${job.name}`, '#ffe08a'); }
  return ok;
}
// finished jobs: the car drives itself out and the pay waits at the bay as a stack of cash to tap
function finishJobs(quiet) {
  const t = now(); let any = false;
  S.bays.forEach((b, i) => {
    const j = b.job; if (!j || t < j.end) return;
    if (!j.crew && j.diy !== 1 && j.diy !== undefined) return; // still being done by hand
    if (j.diy === 1 && !quiet && t - j.end < 1800) return; // let the finished car sit a moment
    const job = jobById(j.id); if (!job) { b.job = null; return; }
    const base = Math.round(jobPay(job, j.crew, j.bonus, j.pm) * 1.1), tip = j.crew ? Math.round(base * loungeTip()) : 0, pay = base + tip, xp = jobXp(job, j.crew);
    if (!quiet) guestLeaves(i, tip);
    b.cash = b.cash ? { c: b.cash.c + pay, x: b.cash.x + xp, n: b.cash.n + 1 } : { c: pay, x: xp, n: 1 };
    S.stats.jobs++; cvOnJob(); wCarAdd(j.crew, 'j'); wCarAdd(j.crew, 'm', pay); jobHelpers(j).forEach((h) => wCarAdd(h, 'h'));
    const crew = j.crew, helpers = j.helpers || [];
    if ((j.vip || Math.random() < (quiet ? 0.25 : 0.6)) && (!quiet || (finishJobs.qn = (finishJobs.qn || 0) + 1) <= 5)) addReview('done', { job, crew, helpers: helpers.slice(), w: j.w || 0, pm: j.pm === undefined ? 1 : j.pm });
    const doneCar = !quiet && BAYS3D[i] && BAYS3D[i].car;
    b.job = null; any = true;
    if (doneCar) carSparkle(doneCar.root, j.vip);
    if (BAYS3D[i] && !quiet) syncBay(i, true);
    if (!quiet) { if (crew) sendCrewHome(crew); helpers.forEach(sendCrewHome); AU.tone(1175, 0.12, 'triangle', 0.08); AU.tone(1568, 0.16, 'triangle', 0.06, 0.1); }
    if (S.tut === 1) S.tut = 2;
  });
  if (any) { saveSoon(); if (!quiet) { refreshNavDots(); syncCashPiles(); } }
  return any;
}
// a finished car twinkles for a moment before it drives out (gold for a VIP)
let _sparkTex = null; const _sb = new THREE.Box3();
function carSparkle(root, gold) {
  if (!root || !root.parent || GFX.level === 'low') return;
  _sparkTex ||= new THREE.TextureLoader().load('fx/sparkle.png');
  _sb.setFromObject(root); if (_sb.isEmpty()) return;
  const sp = [], n = gold ? 14 : 9;
  for (let k = 0; k < n; k++) {
    const m = new THREE.SpriteMaterial({ map: _sparkTex, color: gold ? '#ffd34d' : '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const s = new THREE.Sprite(m); s.position.set(rand(_sb.min.x, _sb.max.x), rand(_sb.min.y + (_sb.max.y - _sb.min.y) * 0.35, _sb.max.y + 0.15), rand(_sb.min.z, _sb.max.z));
    s.userData = { d: rand(0, 0.9), life: rand(0.5, 0.8), sz: rand(0.35, 0.7) }; s.scale.setScalar(0.001); world.add(s); sp.push(s);
  }
  const t0 = performance.now();
  const step = (t) => {
    const el = (t - t0) / 1000; let alive = false;
    for (const s of sp) { const u = (el - s.userData.d) / s.userData.life; if (u < 1) alive = true; const k = u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI); s.scale.setScalar(Math.max(0.001, k * s.userData.sz)); s.material.rotation = el * 2; }
    if (alive && el < 3) requestAnimationFrame(step); else sp.forEach((s) => { world.remove(s); s.material.dispose(); });
  };
  requestAnimationFrame(step); AU.tone && AU.tone(2093, 0.1, 'sine', 0.03, 0.05);
}
function collectCash(i) {
  const b = S.bays[i]; if (!b || !b.cash) return;
  const { c, x } = b.cash; b.cash = null;
  const at = new THREE.Vector3(BAYS3D[i].x - 1.5, 1.1, BAY_Z + 2.6);
  addCoins(c, at); setTimeout(() => addXp(x, new THREE.Vector3(BAYS3D[i].x - 1.5, 2.1, BAY_Z + 2.6)), 160);
  AU.coin(); buzz(10); syncCashPiles(); syncAllBtn(); saveSoon(); refreshNavDots();
}
// a stack of green bills on the floor beside each bay, and a small tag with the amount
const cashPiles = [];
let billMat = null;
function syncCashPiles() {
  if (!billMat) billMat = new THREE.MeshStandardMaterial({ map: canvasTex(128, 64, (g, w, h) => { g.fillStyle = '#4cc276'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1d5e35'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); g.fillStyle = '#a8e6bd'; g.beginPath(); g.arc(w / 2, h / 2, 16, 0, 7); g.fill(); g.fillStyle = '#1d5e35'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('$', w / 2, h / 2 + 1); g.fillStyle = '#e9b949'; g.fillRect(w / 2 - 5, 0, 10, h); }), roughness: 0.8 });
  for (let i = 0; i < BAY_SLOTS; i++) {
    const B = BAYS3D[i]; if (!B) continue; const b = S.bays[i];
    let P = cashPiles[i];
    if (!P) { const g = new THREE.Group(); g.position.set(B.x - 1.5, 0, BAY_Z + 2.6); world.add(g); const L = makeLabel('cashtag', () => collectCash(i)); L.pos.set(B.x - 1.5, 1.05, BAY_Z + 2.6); P = cashPiles[i] = { g, L, n: -1, c: -1 }; }
    const n = b && b.cash ? Math.min(6, b.cash.n) : 0;
    if (P.n !== n) {
      while (P.g.children.length) P.g.remove(P.g.children[0]);
      for (let k = 0; k < n; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.3), billMat); m.position.set(rand(-0.04, 0.04) + (k % 2) * 0.05, 0.05 + k * 0.095, rand(-0.03, 0.03)); m.rotation.y = rand(-0.25, 0.25); m.castShadow = true; P.g.add(m); }
      P.n = n;
    }
    const c = b && b.cash ? b.cash.c : 0;
    if (P.c !== c) { P.c = c; P.L.set(c ? `<div class="bubble cash">${ICON.coin}<b>$${fmt(c)}</b></div>` : ''); }
    P.L.show = !!c && camState.scene === 'shop';
  }
}
// one tap picks up every cash stack by the bays and every full decor piece; a dropped money bag is yours to spot and tap
let allBtn = null;
function cashAll() {
  let c = 0;
  S.bays.forEach((b) => { if (b && b.cash) c += b.cash.c; });
  S.decor.forEach((d) => { const st = decorStored(d); if (st.n > 0) c += st.coins; });
  return c;
}
function collectAll() {
  const total = cashAll(); if (!total) return;
  let k = 0;
  S.bays.forEach((b, i) => { if (b && b.cash) { const n = i; setTimeout(() => collectCash(n), 90 * k++); } });
  S.decor.forEach((d) => { if (decorStored(d).n > 0) { const slot = d.slot; setTimeout(() => collectDecor(slot), 90 * k++); } });
  toast(`Collected $${fmt(total)}`, 'good'); buzz(20);
  setTimeout(syncAllBtn, 90 * k + 50);
}
function syncAllBtn() {
  if (!allBtn) { allBtn = document.createElement('button'); allBtn.id = 'allBtn'; allBtn.className = 'btn sm gold'; allBtn.onclick = (e) => { e.stopPropagation(); AU.click(); collectAll(); }; $('#app').appendChild(allBtn); }
  const c = cashAll(), txt = `Collect all $${fmt(c)}`;
  if (allBtn.textContent !== txt) allBtn.textContent = txt;
  allBtn.hidden = !c || RACE.active || (typeof MG !== 'undefined' && MG.active) || !!UI.view;
}
// what runs every half second: finish jobs, keep the bays sorted, repeat jobs, and the front desk
const RECEP = [null, { c: 1200, l: 3, wait: 150, wage: 40 }, { c: 4000, l: 6, wait: 90, wage: 80 }, { c: 12000, l: 10, wait: 45, wage: 140 }];
const DRIVE_WAIT = 9000;
function autoTick() {
  if (FUTURE.length && syncFutureShops.lv !== S.level) syncFutureShops(); // the new shop building appears the moment you reach its level, however you got there
  finishJobs();
  autoAssign();
  S.bays.forEach((b, i) => {
    if (!b.repeat || !bayReady(b)) return;
    const c = S.curb.filter((x) => x.job === b.repeat).sort((p, q) => p.arrived - q.arrived)[0];
    if (c && canLead(b.crew, jobById(c.job))) startCurbInBay(c.key, i);
  });
  // free bays always take the first car in line (the player can move any car to the front)
  {
    const t = now();
    for (const c of curbLine()) {
      if (t - c.arrived < (c.spot >= 3 ? 9000 : 4500)) continue; // still parking
      const i = bestBayFor(jobById(c.job)); if (i >= 0) { startCurbInBay(c.key, i); break; }
    }
  }
  S.bays.forEach((b) => { const j = b.job; if (j && j.helpers && j.helpers.length) { const hd = j.hd || (j.hd = []); j.helpers.forEach((h) => { if (!hd.includes(h)) hd.push(h); }); } });
  for (const c of S.cars) if (!S.got.includes(c.id)) { S.got.push(c.id); bndNotice(c.id); }
  syncLoafCorner();
  autoHelpTick();
  csTick();
  mgrTick();
}
function openBayInfo(i) {
  camFocus(new THREE.Vector3(BAYS3D[i].x, 0, BAY_Z + 0.6), 1.5);
  openSheet(`Bay ${i + 1}`, () => {
    const b = S.bays[i]; if (!b) return '';
    const chips = bayCrewPool().map((id) => { const d = crewDef(id), at = bayOf(id); return `<button class="chip ${b.crew === id ? 'on' : ''}" data-act="bayCrew" data-a="${id}" data-b="${i}"><span class="av" style="background:${d.color}">${esc(d.name[0])}</span>${esc(d.name.replace(/ ".*?"/, '').split(' ')[0])} <small>${at >= 0 && at !== i ? `in Bay ${at + 1}` : `${gradeOf(statOf(id, 'wrench'))} wrench`}</small></button>`; }).join('');
    const jobs = JOBS.filter((j) => j.l <= S.level);
    return `<div class="sec">Worker for this bay</div><div class="seat">${chips}<button class="chip ${!b.crew ? 'on' : ''}" data-act="bayCrew" data-a="" data-b="${i}">Nobody</button></div>
    <div class="row"><span class="mid"><b>Auto-assign</b><small>Best worker in Bay 1, next best in Bay 2.</small></span><span class="end"><button class="btn sm ${S.autoSort ? 'gold' : 'ghost'}" data-act="autoSort">${S.autoSort ? 'On' : 'Off'}</button></span></div>
    <div class="row"><span class="mid"><b>Waiting zone</b><small>${esc(wzTier().name)} · ${wzSpots()} spots. Free bays take the first car in line.</small></span><span class="end"><button class="btn sm ghost" data-act="openWz">Open</button></span></div>
    <div class="sec">Keep doing</div><div class="seat"><button class="chip ${!b.repeat ? 'on' : ''}" data-act="bayRepeat" data-a="" data-b="${i}">Any job</button>${jobs.map((j) => `<button class="chip ${b.repeat === j.id ? 'on' : ''}" data-act="bayRepeat" data-a="${j.id}" data-b="${i}">${esc(j.name)}</button>`).join('')}</div>
    ${b.repeat ? '<p class="note">This bay only takes customers who want this job.</p>' : ''}
    ${b.job ? '' : S.curb.length ? `<button class="btn wide" data-act="goCurb">See waiting customers (${S.curb.length})</button>` : `<p class="note">Nobody is waiting. The next customer pulls up in about ${fmtT(Math.max(20, (S.nextCurb - now()) / 1000))}.</p>`}`;
  });
}
ACTS_LATE.push(() => {
  ACTS.bayCrew = (id, i) => { assignBay(+i, id || null); AU.click(); renderSheet(); if (id) toast(`${crewDef(id).name.replace(/ ".*?"/, '').split(' ')[0]} works Bay ${+i + 1} now. Auto-assign is off.`); };
  ACTS.bayRepeat = (id, i) => { const b = S.bays[+i]; if (!b) return; b.repeat = id && b.repeat !== id ? id : null; AU.click(); renderSheet(); saveSoon(); if (b.repeat) toast(`Bay ${+i + 1} keeps doing ${jobById(b.repeat).name}.`, 'good'); };
  ACTS.openWz = () => openWaitZone();
  ACTS.autoSort = () => { S.autoSort = !S.autoSort; if (S.autoSort) autoAssign(true); AU.click(); renderSheet(); saveSoon(); };
  ACTS.goCurb = () => { closeSheet(); zoomArea('curb'); };
  ACTS.recepUp = () => {
    const nx = RECEP[S.recep.lv + 1]; if (!nx) return;
    if (S.level < nx.l) { toast(`Needs level ${nx.l}`, 'bad'); return; }
    if (!spend(nx.c)) return;
    if (!S.recep.model) S.recep.model = freeModel();
    S.recep.lv++; AU.levelUp(); toast(S.recep.lv === 1 ? 'Rosa is handling customers now!' : `Front desk upgraded. Customers wait about ${fmtT(RECEP[S.recep.lv].wait)} now.`, 'good'); renderSheet(); saveSoon();
  };
});
// the receptionist sits at the front desk in Reception
let recepChar = null;
function syncRecepChar() { // Rosa always sits at the front desk, where applicants come in; hiring her for customers is the upgrade
  if (recepChar) return;
  recepChar = makeChar(S.recep.model || freeModel(), 2.25, '#ff5a36', { hat: 'band', c: '#ff5a36' }); world.add(recepChar.obj);
  recepChar.obj.position.copy(DESK_SPOT).add(new THREE.Vector3(0, RECEP_SEAT_Y, 0.08)); recepChar.obj.rotation.y = 0; recepChar.play('sit');
  recepChar.seated = true;
}
const RECEP_SEAT_Y = 0.3;
function deskView() {
  const lv = S.recep.lv, cur = RECEP[lv], nx = RECEP[lv + 1];
  return `<div class="row ${lv ? 'sel' : ''}"><span class="ic">${ICON.person}</span><span class="mid"><b>${lv ? `Rosa, front desk · level ${lv}` : 'Rosa, front desk'}</b><small>${lv ? `Sends anyone who waits about ${fmtT(cur.wait)} to a free bay. Wage $${fmt(cur.wage)} a day.` : 'Put her on customers and anyone who waits a couple of minutes goes to a free bay.'}</small></span></div>
  ${nx ? `<button class="btn wide gold" data-act="recepUp" ${S.level < nx.l ? 'disabled' : ''}>${lv ? `Train Rosa: wait ${fmtT(nx.wait)}` : 'Put Rosa on customers'} <span class="tag c">${fmt(nx.c)}</span>${S.level < nx.l ? ` <span class="tag t">Lv ${nx.l}</span>` : ''}</button>${lv ? '' : `<p class="note">Wage $${fmt(nx.wage)} a day.</p>`}` : ''}`;
}

const rushGems = (rem) => Math.max(1, Math.ceil(rem / (perk(3) ? 1500 : 900)));
function rushJob(i) {
  const j = S.bays[i].job; if (!j) return;
  const rem = (j.end - now()) / 1000; if (rem <= 0) return;
  if (!spendGems(rushGems(rem))) return;
  j.end = now(); AU.buy(); toast('Rushed!', 'good'); closeSheet(); saveSoon();
}

/* ------------------------------------------------------------------ crew placement */
const DESK_SPOT = new THREE.Vector3(RECEPT_X - 0.6, 0, -2.4); // Rosa's chair behind the reception desk
const DESK_HELP = new THREE.Vector3(RECEPT_X + 1.1, 0, -2.4); // where a hiring specialist stands, beside her
// the freeloader's corner: a beanbag, a TV and a game console in the back-left corner of the shop
const LOAF_SPOT = new THREE.Vector3(-9.35, 0, -5.35), LOAF_FACE = -2.35;
let LOAF3D = null;
function syncLoafCorner() {
  const want = S.crew.some(isLoaf) && !NET.visit;
  if (!want) { if (LOAF3D) LOAF3D.g.visible = false; return; }
  if (!LOAF3D) {
    const g = new THREE.Group(); world.add(g);
    const bag = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), mat('#7c3aed', { roughness: 0.9 })); bag.scale.set(1, 0.45, 1); bag.position.set(LOAF_SPOT.x, 0.2, LOAF_SPOT.z); bag.castShadow = true; g.add(bag);
    box(0.9, 0.45, 0.4, mat('#2b313c', { roughness: 0.6 }), LX(-10.15), 0, -6.15, g); // TV stand
    const scr = new THREE.MeshStandardMaterial({ color: '#111', emissive: '#4aa8ff', emissiveIntensity: 1.2, roughness: 0.3 });
    const tv = new THREE.Group(); tv.position.set(-10.15, 0.45, -6.15); tv.rotation.y = Math.PI / 4; g.add(tv);
    box(1.1, 0.68, 0.08, mat('#14161c', { roughness: 0.4 }), 0, 0, 0, tv); box(1.0, 0.58, 0.02, scr, 0, 0.05, 0.05, tv, false);
    box(0.32, 0.07, 0.24, mat('#f4f1e8', { roughness: 0.5 }), LX(-9.7), 0.45, -6.05, g, false); // the console
    [['#e84a3c', LX(-9.8), -5.6], ['#ffc21a', LX(-9.6), -5.95]].forEach(([c, x, z]) => box(0.22, 0.03, 0.14, mat(c, { roughness: 0.6 }), x, 0, z, g, false)); // snack bags on the floor
    LOAF3D = { g, scr };
  }
  LOAF3D.g.visible = true;
  LOAF3D.scr.emissive.setHSL((performance.now() / 4000) % 1, 0.8, 0.5);
  for (const id of S.crew) if (isLoaf(id)) { const ch = crewChars[id]; if (ch && ch.loafSit && ch.obj.position.distanceTo(LOAF_SPOT) < 0.5) ch.obj.position.y = 0.32; }
}
const STATIONS = [
  [8.6, -4.6, Math.PI, 'coffee'], [8.75, -1.5, -Math.PI / 2, 'pushups'], [8.6, 1.6, -Math.PI / 2, 'toss'],
  [-10.15, -2.6, Math.PI / 2, 'stretch'], [-10.15, 1.0, Math.PI / 2, 'phone'],
  [-7.0, -7.7, 0, 'toss'], [-4.4, -7.7, 0, 'pushups'], [-1.8, -7.7, 0, 'coffee'], [0.8, -7.7, 0, 'stretch'], [3.4, -7.7, 0, 'phone'],
].map(([x, z, face, kind]) => ({ p: new THREE.Vector3(x, 0, z), face, kind }));
function isDeskCrew(id) { const d = crewDef(id); return !!(d && d.type === 'desk' && S.crew.find((x) => crewDef(x).type === 'desk') === id); }
function freeStation(id) {
  const used = new Set(); for (const k in crewChars) { if (k !== id && crewChars[k].station != null) used.add(crewChars[k].station); }
  const idle = S.crew.filter((x) => bayOf(x) < 0 && !isDeskCrew(x)), k0 = Math.max(0, idle.indexOf(id));
  for (let j = 0; j < STATIONS.length; j++) { const s = (k0 + j) % STATIONS.length; if (!used.has(s)) return s; }
  return k0 % STATIONS.length;
}
function crewHomeSpot(id) {
  if (isLoaf(id)) return LOAF_SPOT;
  if (S.twirl === id) return TWIRL_SPOT;
  if (S.cs && S.cs.crew === id && S.level >= ORDER_LEVEL) return CS_DOOR;
  if (pbOf(id) >= 0 && S.level >= ORDER_LEVEL) return pbSpot(pbOf(id));
  if (bsOf(id) && S.level >= BUILD.level && bsSpot()) return bsSpot();
  const bi = bayOf(id); if (bi >= 0 && BAYS3D[bi]) return new THREE.Vector3(BAYS3D[bi].x + 1.6, 0, BAY_Z + 2.3);
  if (isDeskCrew(id)) return DESK_HELP;
  const ch = crewChars[id]; const st = ch && ch.station != null ? ch.station : freeStation(id); if (ch) ch.station = st;
  return STATIONS[st].p;
}
// at a station: face its way and start its gag; anywhere else just idle
function arriveHome(ch, id, emote, instant) {
  if (isLoaf(id) && ch.atBay === -1 && ch.obj.position.distanceTo(LOAF_SPOT) < 0.5) { ch.obj.rotation.y = LOAF_FACE; ch.play('sit'); ch.loafSit = true; return; }
  if (S.cs && S.cs.crew === id && ch.atBay === -1 && ch.obj.position.distanceTo(CS_DOOR) < 0.5) { ch.obj.visible = true; ch.station = null; return; }
  if (pbOf(id) >= 0 && ch.atBay === -1 && ch.obj.position.distanceTo(pbSpot(pbOf(id))) < 0.5) { ch.obj.visible = true; ch.station = null; return; }
  if (bsOf(id) && ch.atBay === -1 && bsSpot() && ch.obj.position.distanceTo(bsSpot()) < 0.5) { ch.obj.visible = true; ch.station = null; return; } // on the assembly line (bsWorkTick picks the pose) // inside the custom shop, in view now the roof is off (csWorkTick picks the pose)
  if (S.twirl === id && ch.atBay === -1 && ch.obj.position.distanceTo(TWIRL_SPOT) < 0.5) { if (instant) ch.obj.rotation.y = 0.5; else turnTo(ch, 0.5); startIdleGag(ch, 'twirl'); return; }
  const st = ch.station != null ? STATIONS[ch.station] : null;
  const face = (y) => { if (instant) ch.obj.rotation.y = y; else turnTo(ch, y); };
  if (st && ch.atBay === -1 && ch.obj.position.distanceTo(st.p) < 0.4) { face(st.face); startIdleGag(ch, st.kind); }
  else { face(crewHomeSpot(id) === DESK_HELP ? 0 : rand(-2.4, -0.8)); if (emote) ch.play('emote-yes'); }
}
const GAG_M = {};
function gagMat(k, c) { return GAG_M[k] || (GAG_M[k] = new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, metalness: k === 'steel' ? 0.6 : 0 })); }
function startIdleGag(ch, kind) {
  endGag2(ch); if (!(ch.kenney || ch.toon) || !ch.root) return;
  const g = { kind, t: rand(0, 2), props: [], since: now() }; ch.gag = g;
  const inHand = (mesh) => { if (ch.tool) ch.tool.visible = false; ch.hand.add(mesh); g.props.push(mesh); return mesh; };
  if (kind === 'twirl') {
    const sign = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 6), gagMat('steel', '#c3cad3')); sign.add(pole);
    const b = cleanBrand(S.brand);
    if (!GAG_M.twirlSign || GAG_M.twirlSign.userData.who !== b.name + b.c1) { GAG_M.twirlSign = new THREE.MeshStandardMaterial({ map: signTex('OIL CHANGE', b.c1, b.c2, 1024, 300), roughness: 0.6, side: THREE.DoubleSide }); GAG_M.twirlSign.userData.who = b.name + b.c1; }
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.32), GAG_M.twirlSign); board.position.y = 0.5; sign.add(board);
    if (ch.tool) ch.tool.visible = false; ch.obj.updateMatrixWorld(true); const ws = new THREE.Vector3(); ch.obj.getWorldScale(ws); sign.scale.setScalar(1 / (ws.x || 1)); sign.position.set(0.42 / (ws.x || 1), 1.25 / (ws.x || 1), 0.25 / (ws.x || 1)); ch.obj.add(sign); g.props.push(sign); g.sign = sign;
  }
  if (kind === 'coffee') { const mug = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.15, 10), gagMat('mug', '#f4f1e8')); mug.add(c); const h = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 5, 10), gagMat('mug', '#f4f1e8')); h.position.x = 0.08; mug.add(h); const tea = new THREE.Mesh(new THREE.CircleGeometry(0.06, 10), gagMat('tea', '#6b3a1e')); tea.rotation.x = -Math.PI / 2; tea.position.y = 0.07; mug.add(tea); mug.position.set(0, -0.05, 0.05); inHand(mug); }
  if (kind === 'phone') { const ph = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.16, 0.015), gagMat('phone', '#1f2633')); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.13), new THREE.MeshBasicMaterial({ color: '#7fd3ff' })); scr.position.z = 0.009; ph.add(scr); ph.position.set(0, -0.04, 0.06); ph.rotation.x = -0.6; inHand(ph); }
  if (kind === 'toss') { const w = new THREE.Group(); const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.03), gagMat('steel', '#c3cad3')); w.add(bar); const hd = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.022, 5, 10, Math.PI * 1.5), gagMat('steel', '#c3cad3')); hd.position.y = 0.24; w.add(hd); w.scale.setScalar(ch.obj.scale.x * 1.2); world.add(w); g.props.push(w); g.wrench = w; }
}
function endGag2(ch) {
  const g = ch.gag; if (!g) return; ch.gag = null;
  const shared = new Set(Object.values(GAG_M));
  g.props.forEach((m) => { if (m.parent) m.parent.remove(m); m.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); if (!shared.has(o.material)) o.material.dispose(); } }); });
  if (ch.tool) ch.tool.visible = true;
  if (ch.root) { ch.root.rotation.set(0, 0, 0); ch.root.position.set(0, 0, 0); }
}
const _gv = new THREE.Vector3();
function gagTick(ch, dt) {
  const g = ch.gag; g.t += dt; const t = g.t;
  if (!ch.root || !ch.root.parent || ch.cur === 'walk' || ch.atBay !== -1) { endGag2(ch); return; }
  const armR = ch.root.getObjectByName('arm-right'), armL = ch.root.getObjectByName('arm-left');
  if (g.kind === 'twirl') {
    const cyc = t % 4; // spin, spin, toss it over, catch, a little dance
    if (armR) armR.rotation.x = -1.6 - Math.sin(t * 2.2) * 0.25;
    if (g.sign) { g.sign.rotation.y = cyc < 2.6 ? t * 9 : 0; g.sign.rotation.z = cyc >= 2.6 && cyc < 3.4 ? ((cyc - 2.6) / 0.8) * Math.PI * 2 : 0; }
    ch.root.position.y = Math.abs(Math.sin(t * 4.4)) * 0.06; ch.root.rotation.y = Math.sin(t * 2.2) * 0.35;
  }
  if (g.kind === 'coffee') { const sip = (t % 5) < 1.4 ? Math.sin(((t % 5) / 1.4) * Math.PI) : 0; if (armR) armR.rotation.x = -0.9 - sip * 1.2; }
  else if (g.kind === 'phone') { if (armR) armR.rotation.x = -1.1; const head = ch.root.getObjectByName('head'); if (head) head.rotation.x = 0.35; if ((t % 9) > 8.2 && ch.cur !== 'emote-yes') { ch.play('emote-yes'); ch.yesT = 1.2; } }
  else if (g.kind === 'pushups') {
    const cyc = t % 9; // 6 push-ups, then a rest standing up
    if (cyc < 6) { const b = 0.5 + 0.5 * Math.sin(cyc * Math.PI * 2 * 0.9); ch.root.rotation.x = Math.PI / 2 - 0.2 - b * 0.12; ch.root.position.y = 0.12 + b * 0.18; ch.root.position.z = -0.45; if (armR) armR.rotation.x = -Math.PI + 0.3; if (armL) armL.rotation.x = -Math.PI + 0.3; }
    else { ch.root.rotation.x = 0; ch.root.position.set(0, 0, 0); if (cyc < 6.1 && ch.cur !== 'emote-yes') { ch.play('emote-yes'); ch.yesT = 1.4; } }
  }
  else if (g.kind === 'toss') {
    const w = g.wrench; if (!w) return; const cyc = t % 3.2, T = 1.1; ch.hand.getWorldPosition(_gv);
    if (cyc < T) { const k = cyc / T; w.position.set(_gv.x, _gv.y + Math.sin(k * Math.PI) * 1.4, _gv.z); w.rotation.set(0, ch.obj.rotation.y, k * Math.PI * 4); if (armR) armR.rotation.x = -1.4 - Math.max(0, 0.3 - Math.abs(k - 0.95)) * 2; }
    else { w.position.copy(_gv); w.rotation.set(0, ch.obj.rotation.y, 0); if (armR) armR.rotation.x = -1.2; if (cyc < T + 0.05 && Math.random() < 0.35 && ch.cur !== 'emote-yes') { ch.play('emote-yes'); ch.yesT = 1.0; } }
  }
  else if (g.kind === 'lean') { ch.root.rotation.z = 0.1; if ((t % 11) > 10.2 && ch.cur !== 'emote-yes') { ch.play('emote-yes'); ch.yesT = 1.0; } }
  else if (g.kind === 'stretch') { const k = (t % 6) < 2 ? Math.sin(((t % 6) / 2) * Math.PI) : 0; if (armR) armR.rotation.x = -k * 2.8; if (armL) armL.rotation.x = -k * 2.8; ch.root.rotation.x = -k * 0.08; }
}
const helperSpot = (i, k) => (k === 0 ? new THREE.Vector3(BAYS3D[i].x - 1.75, 0, BAY_Z + 0.6) : new THREE.Vector3(BAYS3D[i].x + (k === 1 ? -0.8 : 0.8), 0, BAY_Z + 2.4));
function sendHelperToBay(id, i, k) {
  const ch = crewChars[id]; if (!ch) return; ch.atBay = i; ch.obj.visible = true; ch.helper = true; ch.station = null; endGag2(ch);
  walkTo(ch, helperSpot(i, k), () => { turnTo(ch, k === 0 ? Math.PI / 2 : Math.PI); whenParked(i, ch, () => { ch.play('interact-right'); ch.work.swing = 1; }); });
}
function spawnCrewChars() {
  S.crew.forEach((id) => {
    if (crewChars[id]) return;
    const d = crewDef(id);
    const ch = makeChar(d.model, 2.25, d.color, lookFor(d)); world.add(ch.obj); crewChars[id] = ch; ch.id = id;
    const nm = makeLabel('name'); nm.set(esc(d.name)); ch.label = nm;
    placeCrewNow(id);
  });
}
function placeCrewNow(id) {
  const ch = crewChars[id]; if (!ch) return;
  const busy = crewBusy(id);
  ch.obj.visible = busy !== 'trip';
  if (busy === 'bay') {
    const i = S.bays.findIndex((b) => b.job && (b.job.crew === id || (b.job.helpers || []).includes(id)));
    const hk = (S.bays[i].job.helpers || []).indexOf(id);
    if (hk >= 0) { ch.obj.position.copy(helperSpot(i, hk)); ch.obj.rotation.y = hk === 0 ? Math.PI / 2 : Math.PI; ch.helper = true; ch.work.swing = 1; }
    else { ch.obj.position.set(BAYS3D[i].x + 1.75, 0, BAY_Z + 0.6); ch.obj.rotation.y = -Math.PI / 2; }
    ch.play('interact-right', 0); ch.atBay = i; ch.station = null; endGag2(ch);
  } else {
    const p = crewHomeSpot(id); ch.obj.position.copy(p); ch.play('idle', 0); ch.atBay = -1; arriveHome(ch, id, false, true);
  }
}
function whenParked(i, ch, go) { // stand and wait while the customer's car is still pulling in
  const B = BAYS3D[i];
  const busy = () => B && (B.incoming || (B.car && [...movers].some((m) => m.obj === B.car.root)));
  if (!busy()) return go();
  ch.play('idle');
  const t = setInterval(() => { if (ch.atBay !== i) { clearInterval(t); return; } if (!busy()) { clearInterval(t); go(); } }, 250);
}
function sendCrewToBay(id, i) {
  const ch = crewChars[id]; if (!ch) return; ch.atBay = i; ch.obj.visible = true; ch.station = null; endGag2(ch);
  walkTo(ch, new THREE.Vector3(BAYS3D[i].x + 1.75, 0, BAY_Z + 0.6), () => { turnTo(ch, -Math.PI / 2); whenParked(i, ch, () => ch.play('interact-right')); });
}
function sendCrewHome(id) {
  const ch = crewChars[id]; if (!ch) return; ch.atBay = -1; ch.helper = false;
  const home = crewHomeSpot(id), p = ch.obj.position, out = (q) => q.z > 4.6 || q.x > 16.4;
  const atCs = (q) => q.x < LX(-14.5) && q.z < 5.0;
  const atBs = (q) => q.x > 20 && q.z < 4.6;
  if (atCs(home) !== atCs(p) && sceneOf(p) === 'shop') { // to or from the custom shop: out the front, along the sidewalk and in its door
    ch.obj.visible = true; ch.station = null; endGag2(ch);
    const tok = (ch.homeTok = {}), ok = () => ch.atBay === -1 && ch.homeTok === tok;
    const A = new THREE.Vector3(LX(-18.4), 0, 5.6), B = new THREE.Vector3(LX(-18.4), 0, 0.7), done = () => { ch.play('idle'); arriveHome(ch, id, false); };
    if (atCs(home)) { const gate = new THREE.Vector3(clamp(p.x, LX(-12), 14.5), 0, 5.6); const leg2 = () => { if (ok()) walkStraight(ch, A, () => { if (ok()) walkStraight(ch, B, () => { if (ok()) walkStraight(ch, home, done); }); }); }; if (out(p) || p.x < -12) leg2(); else walkTo(ch, gate, leg2); }
    else walkStraight(ch, B, () => { if (ok()) walkStraight(ch, A, () => { if (ok()) walkStraight(ch, new THREE.Vector3(LX(-12), 0, 5.6), () => { if (!ok()) return; if (atBs(home)) walkStraight(ch, new THREE.Vector3(home.x, 0, 5.6), () => { if (ok()) walkStraight(ch, home, done); }); else walkTo(ch, home, done); }); }); });
    return;
  }
  if (atBs(home) !== atBs(p) && sceneOf(p) === 'shop') { // to or from the build shop: along the sidewalk, never through the shop's side wall
    ch.obj.visible = true; ch.station = null; endGag2(ch);
    const tok = (ch.homeTok = {}), ok = () => ch.atBay === -1 && ch.homeTok === tok;
    if (atBs(p)) { walkStraight(ch, new THREE.Vector3(p.x, 0, 5.4), () => { if (ok()) sendCrewHome(id); }); return; }
    const leg = () => { if (ok()) walkStraight(ch, new THREE.Vector3(home.x, 0, 5.4), () => { if (ok()) walkStraight(ch, home, () => { ch.play('idle'); arriveHome(ch, id, false); }); }); };
    if (out(p)) leg(); else walkTo(ch, new THREE.Vector3(14.5, 0, 5.4), leg);
    return;
  }
  if (!ch.obj.visible && crewBusy(id) !== 'trip') ch.obj.visible = true;
  const go = () => walkTo(ch, home, () => { ch.play('idle'); arriveHome(ch, id, Math.random() < 0.4); });
  if (out(p) !== out(home) && sceneOf(p) === 'shop') { // in or out through the open front of the shop, not through a wall
    const inside = out(p) ? home : p, gate = new THREE.Vector3(clamp(inside.x, LX(-12), 14.5), 0, 5.4);
    const tok = (ch.homeTok = {}); walkTo(ch, gate, () => { if (ch.atBay === -1 && ch.homeTok === tok) go(); });
  } else go();
}

/* ------------------------------------------------------------------ lot (owned cars) */
const lotCars = new Map(); // uid -> {car, key}
const lotLabels = new Map();
function lotKey(c) { return [c.id, c.paint, c.glow, c.ride, c.rims, c.wsz, c.hood, c.hoodCol, c.decal, c.decalCol, c.num, c.lights, c.finish, c.livery, c.stripeCol, c.spoiler, c.spoilerCol, c.roof, c.roofCol, c.exhaust, c.bumper, c.bumperCol, c.plate, c.finish, c.tint, c.trim, c.hl, c.tl, c.camber, c.roofTone].join('|'); }
function restyleAllCars() { for (const [uid, e] of lotCars) { const c = S.cars.find((x) => x.uid === uid); if (c) styleCar(e.car, c); } }
function syncLot() {
  if (NET.visit) return;
  if (carsRoomLv !== garageLv()) { rebuildCarsRoom(); return; }
  const seen = new Set();
  S.cars.slice(0, LOT.length).forEach((c, idx) => {
    seen.add(c.uid);
    const d = carDef(c.id), spot = LOT[idx];
    let e = lotCars.get(c.uid);
    if (!e) { const car = makeCar(d.model, c); world.add(car.root); e = { car, key: lotKey(c) }; lotCars.set(c.uid, e); car.root.position.copy(spot); car.root.rotation.y = 0; }
    else if (e.key !== lotKey(c)) { styleCar(e.car, c); e.key = lotKey(c); }
    e.idx = idx;
    if (!e.car.driving) { e.car.root.position.copy(spot); }
    e.car.root.visible = !carBusy(c.uid) || !!e.car.driving;
    let L = lotLabels.get(c.uid);
    if (!L) { L = makeLabel('', () => openCars(c.uid)); L.lot = true; lotLabels.set(c.uid, L); }
    L.pos.set(spot.x, 1.9, spot.z);
    const st = carStats(c);
    L.set(carBusy(c.uid) ? `<div class="sign">On a road trip</div>` : ''); // Dec 12, Jordan: no Race car sign over the car in the garage
    L.show = !!L.html;
  });
  for (const [uid, e] of lotCars) if (!seen.has(uid)) { disposeCar(e.car); lotCars.delete(uid); const L = lotLabels.get(uid); if (L) { L.remove(); lotLabels.delete(uid); } }
  syncPodium(); neonSync();
}

/* ------------------------------------------------------------------ decor */
const decorObjs = new Map(); // slot -> {obj, id}
const slotLabels = [];
const capOf = (def) => def.cap || Math.round((perk(4) ? 43200 : 28800) / def.every); // holds about 8 hours (12 with Bigger Lounge)
function decorStored(d) {
  const def = decorDef(d.id); const n = Math.min(capOf(def), Math.floor((now() - d.last) / (def.every * 1000)));
  return { n, coins: n * def.rate, full: n >= capOf(def), next: def.every - ((now() - d.last) / 1000) % def.every };
}
function syncDecor() {
  for (let i = 0; i < DECOR_SLOTS; i++) {
    const d = S.decor.find((x) => x.slot === i);
    const cur = decorObjs.get(i);
    if (cur && (!d || cur.id !== d.id)) { world.remove(cur.obj); decorObjs.delete(i); }
    if (d && !decorObjs.get(i)) {
      const def = decorDef(d.id); const p = SLOTS[i]; const g = new THREE.Group(); g.position.copy(p); world.add(g);
      const src = ASSETS['dec:' + d.id];
      if (src) {
        const o = src.scene.clone(true); o.scale.multiplyScalar(def.s);
        o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
        // center the model on the slot
        const bb = new THREE.Box3().setFromObject(o); const c = bb.getCenter(new THREE.Vector3());
        o.position.x -= c.x; o.position.z -= c.z;
        if (def.base) { box(0.9, 0.9, 0.7, mat('#7a4b2a'), 0, 0, 0, g); o.position.y = 0.9; }
        if (def.stand) { box(1.3, 0.55, 0.45, mat('#1f2633'), 0, 0, 0, g); o.position.y = 0.55; }
        if (def.floor) { o.position.y = 0.03; o.traverse((m) => { if (m.isMesh) m.castShadow = false; }); }
        g.add(o); g.rotation.y = def.ry || 0;
      }
      // pop-in animation
      g.scale.setScalar(0.01); g.userData.pop = 0;
      decorObjs.set(i, { obj: g, id: d.id });
    }
    let L = slotLabels[i];
    if (!L) { L = makeLabel('', () => tapSlot(i)); L.pos.set(SLOTS[i].x, 1.9, SLOTS[i].z); slotLabels[i] = L; }
  }
}
function updateSlotLabels() {
  for (let i = 0; i < DECOR_SLOTS; i++) {
    const L = slotLabels[i]; if (!L) continue;
    const d = S.decor.find((x) => x.slot === i);
    if (!d) { L.set(''); L.show = false; continue; } // no buy bubbles in the shop: lounge pieces are bought in Store › Decor
    const st = decorStored(d);
    L.pos.y = 2.3;
    if (st.n > 0) { L.set(`<div class="bubble sm">${ICON.coin}</div>`); L.show = true; }
    else { L.show = false; }
  }
}
function collectDecor(slot) {
  const d = S.decor.find((x) => x.slot === slot); if (!d) return;
  const def = decorDef(d.id); const st = decorStored(d);
  if (st.n <= 0) { toast(`${def.name}: more cash in ${fmtT(st.next)}`); return; }
  d.last = st.full ? now() : d.last + st.n * def.every * 1000;
  addCoins(st.coins, new THREE.Vector3(SLOTS[slot].x, 1.8, SLOTS[slot].z)); AU.coin(); saveSoon();
}
function tapSlot(i) {
  const d = S.decor.find((x) => x.slot === i);
  if (d) { const st = decorStored(d); if (st.n > 0) return collectDecor(i); return openDecorInfo(i); }
  openShop('decor', i);
}

/* ------------------------------------------------------------------ waiting zone structure */
let WZG = null, BILL = null;
function buildWaitZone() {
  if (WZG) { WZG.traverse((o) => { if (o.isMesh) o.geometry.dispose(); }); world.remove(WZG); }
  WZG = new THREE.Group(); world.add(WZG);
  const tier = wzTier(), fl = tier.floors, k = S.wz || 0;
  const conc = mat('#b9b4aa'), steel = mat('#5d6675', { roughness: 0.5, metalness: 0.4 }), yel = mat('#ffc533'), wall = mat('#c96f4f'), x0 = 16.55, x1 = 24.85, z0 = -2.45, z1 = 4.0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  if (fl > 1) {
    const top = (k === 3 ? fl : fl - 1) * WZ_H;
    for (const x of [x0, 19.4, 22.0, x1]) for (const z of [z0, z1]) cyl(0.16, 0.16, top, steel, x, 0, z, 10, WZG);
    for (let f = 1; f < fl; f++) {
      const y = f * WZ_H;
      box(x1 - x0 + 0.3, 0.24, z1 - z0 + 0.3, conc, cx, y - 0.24, cz, WZG);
      box(x1 - x0 + 0.3, 0.06, 0.18, yel, cx, y, z1 + 0.1, WZG, false); // yellow edge where cars roll on
      box(x1 - x0 + 0.3, 0.5, 0.08, steel, cx, y, z0 - 0.05, WZG, false); box(0.08, 0.5, z1 - z0, steel, x1 + 0.1, y, cz, WZG, false);
      for (let c = 0; c < 3; c++) { const lx = 16.8 + c * 2.6; const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 4.4), new THREE.MeshBasicMaterial({ color: '#f4f1e8' })); ln.rotation.x = -Math.PI / 2; ln.position.set(lx, y + 0.01, 1.4); WZG.add(ln); }
    }
  }
  if (k === 3) { // the drive-in garage: brick back and side, a roof, and a big sign
    box(0.3, fl * WZ_H, z1 - z0 + 0.3, wall, x0 - 0.15, 0, cz, WZG);
    box(x1 - x0 + 0.6, fl * WZ_H, 0.3, wall, cx, 0, z0 - 0.2, WZG);
    box(x1 - x0 + 0.6, 0.35, z1 - z0 + 0.6, mat('#3b4250'), cx, fl * WZ_H, cz, WZG);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.2), new THREE.MeshStandardMaterial({ map: signTex('DRIVE-IN GARAGE', '#1f2633', '#ffc533', 1024, 160), roughness: 0.5, emissive: '#ffc533', emissiveIntensity: 0.15 }));
    sg.position.set(cx, fl * WZ_H + 0.95, z1 + 0.32); WZG.add(sg); box(7.8, 1.4, 0.1, steel, cx, fl * WZ_H + 0.25, z1 + 0.24, WZG, false);
  } else if (fl > 1) {
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.7), new THREE.MeshStandardMaterial({ map: signTex(k === 1 ? 'CAR LIFT' : 'PARKING DECK', '#ff7a1a', '#ffffff', 1024, 200), roughness: 0.6 }));
    sg.position.set(cx, (fl - 1) * WZ_H + 0.95, z1 + 0.2); WZG.add(sg);
  }
  // lift posts on each side of the lift area
  if (fl > 1) for (const x of [16.75, 24.65]) { cyl(0.12, 0.12, (fl - 1) * WZ_H + 0.6, yel, x, 0, 6.2, 8, WZG); }
  for (const [kk, hb] of CURB_HB.entries()) hb.position.y = spotPos(kk).y + 0.8;
  syncBillboard();
  if (renderer.shadowMap) renderer.shadowMap.needsUpdate = true;
}
// a billboard across the road while that ad runs
function syncBillboard() {
  const on = adLeft('billboard') > 0;
  const bk = JSON.stringify(cleanBrand(S.brand));
  if (BILL && on && BILL.userData.bk !== bk) { world.remove(BILL); BILL.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material.map) o.material.map.dispose(); }); BILL = null; } // the shop was renamed
  if (on && !BILL) {
    BILL = new THREE.Group(); world.add(BILL);
    const steel = mat('#5d6675', { roughness: 0.5, metalness: 0.4 });
    cyl(0.18, 0.18, 4.2, steel, -1.4, 0, 0, 8, BILL); cyl(0.18, 0.18, 4.2, steel, 1.4, 0, 0, 8, BILL);
    const b = cleanBrand(S.brand);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.2), new THREE.MeshStandardMaterial({ map: signTex(b.name, b.c1, b.c2, 1024, 430), roughness: 0.6 }));
    face.position.set(0, 5.2, 0.12); BILL.add(face); box(5.5, 2.5, 0.2, mat('#f4f1e8'), 0, 3.95, 0, BILL);
    BILL.position.set(21, 0, 15.2); BILL.userData.bk = bk;
  }
  if (BILL) BILL.visible = on;
}

/* ------------------------------------------------------------------ curbside customers */
const curbCars = new Map(); // key -> {car, label}
const CURB_HB = [];
function updateCurb() {
  const t = now();
  if (!S.order && t >= (S.orderNext || 0) && S.level >= ORDER_LEVEL && !RACE.active) newOrder();
  const gone = S.curb.filter((c) => c.expires <= t);
  if (gone.length) { gone.slice(0, 3).forEach((c) => { if (Math.random() < 0.5) addReview('gaveUp', { job: jobById(c.job) }); }); S.curb = S.curb.filter((c) => c.expires > t); if (GFX.booted && !RACE.active && t - (updateCurb.toldGone || 0) > 30e3) { updateCurb.toldGone = t; toast(`A customer who wanted ${gone.length > 1 ? 'work done' : 'a ' + jobById(gone[0].job).name.toLowerCase()} got tired of waiting and drove off`); } }
  if (t - S.nextCurb > 3600e3) S.nextCurb = t - 600e3;
  if (!(S.nextCurb <= t + 6 * 60e3)) S.nextCurb = t + 20e3; // never more than a few minutes away, whatever the phone's clock did
  let guard = 0;
  while (t >= S.nextCurb && guard++ < 20) {
    if (S.curb.length < wzSpots()) {
      const all = Array.from({ length: wzSpots() }, (_, k) => k).filter(curbOpen), low = all.length ? Math.min(...all.map((k) => Math.floor(k / 3))) : 0, free = all.filter((k) => Math.floor(k / 3) === low);
      if (!free.length) break; // a car is still pulling out: this customer arrives a moment later
      const avail = JOBS.filter((j) => j.l <= S.level && !(j.id === 'paint' && pbRoutes()));
      const weights = avail.map((j, k) => (avail.length < 2 ? 1 : 0.5 + k / (avail.length - 1))); // newer jobs show up more, so new unlocks get used
      let r = Math.random() * weights.reduce((a, b) => a + b, 0), job = avail[0];
      for (let k = 0; k < avail.length; k++) { r -= weights[k]; if (r <= 0) { job = avail[k]; break; } }
      const arr = t - S.nextCurb < 30000 ? t : S.nextCurb;
      const pmNow = priceMult(job.id), keeps = Math.random() < Math.min(1, priceDemand(pmNow));
      pfbSee(job.id, keeps);
      if (!keeps) { if (Math.random() < 0.4) addReview('walk', { job, pm: pmNow }); if (GFX.booted && !RACE.active && t - (updateCurb.toldPrice || 0) > 45e3) { updateCurb.toldPrice = t; toast(`A car slowed down, saw $${fmt(Math.round(fairPrice(job) * pmNow))} for ${job.name} and kept driving`); } }
      else if (free.length) {
        // now and then a VIP pulls up: a big tip and first in line, but they only wait a few minutes
        if (!S.vipNext) S.vipNext = t + rand(6, 10) * 60e3;
        const vip = S.level >= 3 && t >= S.vipNext && t - arr < 30000 && GFX.booted && !RACE.active && !S.curb.some((x) => x.vip);
        if (vip) S.vipNext = t + rand(14, 24) * 60e3;
        S.curb.push({ pm: pmNow, key: S.nextCurb + '' + Math.random().toString(36).slice(2, 6), spot: pick(free), job: job.id, bonus: vip ? 1.5 : 0.3, expires: vip ? arr + 200e3 : Math.max(arr + wzTier().wait * 60e3, t + 120e3), model: pick(CUSTOMER_MODELS), paint: vip ? pick(['#d4a017', '#111318', '#f4f4f6', '#7a1f2b']) : pick(PAINTS), arrived: arr, q: vip ? arr - 3600e3 : arr, ...(vip ? { vip: 1 } : {}) });
        if (vip) { AU.honk(); toast(`A VIP just pulled up for a ${job.name.toLowerCase()}. Big tip, but they won't wait long.`, 'good'); }
      }
    }
    S.nextCurb += (rand(55, 120) * (perk(2) ? 500 : 1000)) / adBoost() / starBoost() / cheapBoost();
  }
  syncWaitBtn(); syncRevBtn();
  // sync visuals
  const keys = new Set(S.curb.map((c) => c.key));
  for (const [k, e] of curbCars) if (!keys.has(k)) { if (!e.taken) driveOff(e.car, e.spot); e.label.remove(); curbCars.delete(k); }
  CURB_HB.forEach((hb, k) => { hb.userData.off = !S.curb.some((c) => c.spot === k); });
  S.curb.forEach((c) => {
    if (curbCars.has(c.key)) return; // the car just waits at the curb; tap it to start its job
    const car = makeCar(c.model, { paint: c.paint }); world.add(car.root);
    const p = spotPos(c.spot), up = p.y > 0;
    const fresh = t - c.arrived < 4000;
    if (fresh) {
      car.root.position.set(44, 0, 11.2);
      const road = [new THREE.Vector3(44, 0, 11.2), new THREE.Vector3(p.x + 5, 0, 11.2), new THREE.Vector3(p.x + 1.2, 0, 9.4), new THREE.Vector3(p.x, 0, 6.2)];
      if (!up) driveAlong(car.root, [...road.slice(0, 3), new THREE.Vector3(p.x, 0, 6.4), new THREE.Vector3(p.x, 0, 3.6), p.clone()], { speed: 8, car, face: true });
      else driveAlong(car.root, road, { speed: 8, car, face: true, onDone: () => liftCar(car, p.y, () => driveAlong(car.root, [new THREE.Vector3(p.x, p.y, 6.2), new THREE.Vector3(p.x, p.y, 4.2), p.clone()], { speed: 4, car })) });
    } else { car.root.position.copy(p); car.root.rotation.y = Math.PI; }
    const label = makeLabel(c.vip ? 'vipTag' : '', () => tapCurb(c.key)); label.pos.set(p.x, p.y + 2.1, p.z);
    curbCars.set(c.key, { car, label, spot: c.spot });
    if (c.vip) { label.set('&#9733; VIP'); const follow = () => { if (!label.el.isConnected) return; label.pos.copy(car.root.position).setY(car.root.position.y + 2.1); requestAnimationFrame(follow); }; follow(); } // the tag rides along with the car
    else label.show = false; // no floating job bubble over ordinary waiting cars
  });
}
let waitBtn = null;
function syncWaitBtn() {
  if (!waitBtn) { waitBtn = document.createElement('button'); waitBtn.id = 'waitBtn'; waitBtn.className = 'btn sm gold'; waitBtn.onclick = (e) => { e.stopPropagation(); AU.click(); openWaitZone(); }; $('#app').appendChild(waitBtn); }
  const n = S.curb.length, txt = `${n} customer${n === 1 ? '' : 's'} waiting`;
  if (waitBtn.textContent !== txt) waitBtn.textContent = txt;
  waitBtn.hidden = !n || RACE.active || !!UI.view;
  document.body.classList.toggle('haswait', !waitBtn.hidden);
}
// a car lift: the car rises (or drops) straight up on a yellow platform
function liftCar(car, y1, onDone) {
  const pad = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 4.4), gagMat('lift', '#ffc533')); pad.position.y = -0.06; car.root.add(pad);
  const m = { obj: car.root, rise: { y0: car.root.position.y, y1, dur: 1.2 + Math.abs(y1 - car.root.position.y) * 0.35 }, age: 0, onDone: () => { car.root.remove(pad); pad.geometry.dispose(); onDone && onDone(); } };
  for (const o of movers) if (o.obj === car.root) movers.delete(o);
  movers.add(m); AU.tone && AU.tone(140, 0.25, 'sawtooth', 0.02);
}
function driveOff(car, spot) {
  if (car.root.position.y > 0.3) { // up on the deck: back out to the lift, ride down, then leave like everyone else
    const p = car.root.position.clone();
    driveAlong(car.root, [p, new THREE.Vector3(p.x, p.y, 4.2), new THREE.Vector3(p.x, p.y, 6.2)], { speed: 3.2, reverse: true, car, onDone: () => liftCar(car, 0, () => driveAlong(car.root, [new THREE.Vector3(p.x, 0, 6.2), new THREE.Vector3(p.x + 3, 0, 7.4), new THREE.Vector3(p.x + 7, 0, 8.75), new THREE.Vector3(50, 0, 8.75)], { speed: 9, car, onDone: () => disposeCar(car) })) });
    return;
  }
  const p = car.root.position.clone();
  driveAlong(car.root, [p, new THREE.Vector3(p.x, 0, 3.8), new THREE.Vector3(p.x - 0.3, 0, 5.4), new THREE.Vector3(p.x - 1.3, 0, 6.3), new THREE.Vector3(p.x - 2.6, 0, 6.5)], { speed: 3.2, reverse: true, car, onDone: () => {
    driveAlong(car.root, [new THREE.Vector3(p.x - 2.6, 0, 6.5), new THREE.Vector3(p.x + 0.4, 0, 6.6), new THREE.Vector3(p.x + 3.6, 0, 7.8), new THREE.Vector3(p.x + 7, 0, 8.75), new THREE.Vector3(50, 0, 8.75)], { speed: 9, car, onDone: () => disposeCar(car) });
  } });
}
function openWaitZone() {
  zoomArea('curb');
  openSheet('Waiting zone', () => {
    const line = curbLine(), t = now(), nx = WZ[(S.wz || 0) + 1];
    const rows = line.map((c, k) => { const job = jobById(c.job), lead = pickLead(job) || (S.bays.find((b) => b.crew) || {}).crew, takes = lead ? jobDuration(job, lead) : Math.round(job.t * speedMult()), pay = lead ? jobPay(job, lead, c.bonus) : job.c;
      return `<div class="row"><span class="ic"><b class="rank">${k + 1}</b></span><span class="mid"><b>${c.vip ? '<span class="tag vip">VIP</span> ' : ''}${esc(job.name)}</b><small>Takes ${fmtT(takes)} · pays about $${fmt(pay)} · leaves in ${fmtT(Math.max(0, (c.expires - t) / 1000))}</small></span><span class="end fbtns">${k ? `<button class="btn sm ghost" data-act="curbFirst" data-a="${esc(c.key)}">First</button>` : '<span class="tag x">Next</span>'}<button class="btn sm" data-act="curbOpen" data-a="${esc(c.key)}">Open</button></span></div>`; }).join('');
    return `<p class="note">${line.length ? 'Free bays take the first car in line. Move a quick job up to get it done sooner.' : `Nobody is waiting. The next customer pulls up in about ${fmtT(Math.max(15, (S.nextCurb - t) / 1000))}.`} Cars that never get started drive off after ${wzTier().wait} minutes; once a job starts, they wait as long as it takes.</p>
    ${rows ? `<div class="list">${rows}</div>` : ''}
    <div class="sec">${esc(wzTier().name)} · ${line.length}/${wzSpots()} spots</div>
    ${nx ? `<div class="row ${S.level >= nx.l ? '' : 'lock'}"><span class="mid"><b>${esc(nx.name)}</b><small>${nx.floors * 3} spots, customers wait ${nx.wait} min</small></span><span class="end">${S.level >= nx.l ? `<button class="btn sm" data-act="wzUp"><span class="tag c">${fmt(nx.c)}</span></button>` : `<span class="tag t">Lv ${nx.l}</span>`}</span></div>` : '<p class="note">Your waiting zone is as big as it gets.</p>'}
    <button class="btn wide ghost" data-act="openAds">Get more customers</button>`;
  });
}
function wzTree() {
  const n = S.wz || 0;
  return `<div class="tree"><div class="treeHead"><span class="ic">${ICON.bay}</span><span class="mid"><b>Waiting zone</b><small>${esc(wzTier().name)} · ${wzSpots()} spots · customers wait ${wzTier().wait} min</small></span><span class="tag x">${n}/${WZ.length - 1}</span></div>${WZ.map((t, k) => {
    if (k === 0 || k <= n || k > n + 2) return '';
    const next = k === n + 1, lock = t.l > S.level;
    const end = next ? (lock ? `<span class="tag t">Lv ${t.l}</span>` : `<button class="btn sm" data-act="wzUp"><span class="tag c">${fmt(t.c)}</span></button>`) : `<span class="tag t">${lock ? `Lv ${t.l}` : fmt(t.c)}</span>`;
    return `<div class="node ${next ? 'next' : 'later'}"><i class="pip"></i><span class="mid"><b>${esc(t.name)}</b><small>${t.floors * 3} waiting spots. Customers wait ${t.wait} minutes before they give up.</small></span><span class="end">${end}</span></div>`;
  }).join('')}</div>`;
}
function adsView() {
  const every = Math.round((87.5 * (perk(2) ? 0.5 : 1)) / adBoost());
  const ads = ADS.map((a) => { const left = adLeft(a.id), lock = a.l > S.level;
    return `<div class="row ${lock ? 'lock' : ''}"><span class="mid"><b>${esc(a.name)}</b><small>${esc(a.blurb)}. Customers come ${Math.round(a.boost * 100)}% more often for ${fmtT(a.mins * 60)}.${left ? ` Running: ${fmtT(left / 1000)} left.` : ''}</small></span><span class="end">${lock ? `<span class="tag t">Lv ${a.l}</span>` : `<button class="btn sm ${left ? 'ghost' : ''}" data-act="adBuy" data-a="${a.id}"><span class="tag c">${fmt(adCost(a))}</span></button>`}</span></div>`; }).join('');
  const pool = S.crew.filter((id) => crewDef(id) && crewDef(id).type !== 'desk');
  const chips = pool.map((id) => { const d = crewDef(id), busy = busyFor(id); return `<button class="chip ${S.twirl === id ? 'on' : ''}" data-act="twirl" data-a="${id}" ${busy && busy !== 'twirl' ? 'disabled' : ''}><span class="av" style="background:${d.color}">${esc(d.name[0])}</span>${esc(d.name.replace(/ ".*?"/, '').split(' ')[0])}</button>`; }).join('');
  return `<p class="note">A customer pulls up about every ${fmtT(every)} right now${adBoost() > 1.01 ? ` (${Math.round((adBoost() - 1) * 100)}% more often than usual)` : ''}.</p>
  <div class="sec">Advertising</div><div class="list">${ads}</div>
  <div class="sec">Sign twirler</div><p class="note">Put a worker out by the road spinning a sign. Customers come ${Math.round(30)}% to 70% more often (more with better Style), but that worker can't do repairs while they're out there.</p>
  <div class="seat">${chips}<button class="chip ${!S.twirl ? 'on' : ''}" data-act="twirl" data-a="">Nobody</button></div>`;
}
function tapCurb(key) {
  const c = S.curb.find((x) => x.key === key); if (!c) return;
  const job = jobById(c.job), bi = bestBayFor(job), lead = bi >= 0 ? S.bays[bi].crew : pickLead(job), left = Math.max(0, (c.expires - now()) / 1000);
  const line = curbLine(), pos = line.findIndex((x) => x.key === key) + 1, takes = lead ? jobDuration(job, lead) : Math.round(job.t * speedMult());
  const who = bi >= 0 ? crewDef(lead).name.replace(/ ".*?"/, '').split(' ')[0] : '';
  AU.click();
  modal(`<h3>${esc(job.name)}</h3><p>${c.vip ? `A VIP wants a ${esc(job.name.toLowerCase())}. They tip big and go first in line, but they only wait a few minutes.` : c.crash ? `This driver just got rear-ended out front and wants a ${esc(job.name.toLowerCase())}.` : `This customer wants a ${esc(job.name.toLowerCase())}. ${esc(job.blurb || '')}`}</p>
  <div class="res"><span>Pay</span><span>$${lead ? fmt(Math.round(jobPay(job, lead) * (1 + c.bonus))) : `${fmt(Math.round(job.c * (1 + c.bonus)))}+`}</span><span>Takes</span><span>${fmtT(takes)}</span><span>Tip</span><span>+${Math.round(c.bonus * 100)}%</span><span>In line</span><span>#${pos} of ${line.length}</span><span>Leaves in</span><span>${fmtT(left)}</span></div>
  <div class="acts">${pos > 1 ? `<button class="btn ghost" data-act="curbFirst" data-a="${esc(key)}">Put first in line</button>` : ''}<button class="btn ghost" data-act="curbDiy" data-a="${esc(key)}">Do it yourself</button><button class="btn gold" data-act="curbCrew" data-a="${esc(key)}" ${bi < 0 ? 'disabled' : ''}>${bi >= 0 ? `Send to Bay ${bi + 1} · ${esc(who)}` : 'No bay ready'}</button></div>
  <p class="note">${bi >= 0 ? 'Tap outside to leave them waiting.' : esc(whyNoBay(job))}</p>`);
}
function curbFreeBay() { const free = S.bays.findIndex((b) => !b.job); if (free < 0) { toast('No free bay. Collect or buy another bay.', 'bad'); AU.error(); } return free; }
const CURB_HOLD = {}; // a spot stays empty for a few seconds while its car pulls out, so the next customer doesn't park on top of it
const curbOpen = (s) => !S.curb.some((c) => c.spot === s) && !((CURB_HOLD[s] || 0) > now());
function takeCurb(key) { // the customer pulls into a bay: remove them from the curb and hand back their details
  const c = S.curb.find((x) => x.key === key); if (!c) return null;
  CURB_HOLD[c.spot] = now() + 7000;
  const e = curbCars.get(key); if (e) { e.taken = true; disposeCar(e.car); }
  S.curb = S.curb.filter((x) => x.key !== key); updateCurb();
  if (S.tut === 0) S.tut = 1;
  return { bonus: c.bonus, model: c.model, paint: c.paint, vip: c.vip };
}
/* ------------------------------------------------------------------ road trips */
// a faster car gets back sooner: a stock starter car takes the full time, a top car about half (Dec 12, Jordan: faster cars should finish trips faster)
const tripSpeedK = (car) => { if (!car || !carDef(car.id)) return 1; return clamp(1 - (carStats(car).pi - 180) / 1340, 0.5, 1); };
const tripTime = (d, car) => Math.round(d.t * (perk(5) ? 0.75 : 1) * tripSpeedK(car));
function tripReward(trip, car, crewIds) {
  const d = tripDef(trip.id || trip), cd = carDef(car.id);
  const pas = crewIds.length, seats = cd.seats - 1;
  // buses and party rides: a flat trip bonus, and the full-car bonus counts once your whole crew is aboard
  const full = seats > 0 && (pas >= seats || (cd.trip && pas >= Math.min(seats, S.crew.length) && pas >= 2));
  let mult = (1 + 0.4 * pas) * (full ? 1.5 : 1) * (1 + crewBonus('trip', crewIds)) * (1 + (cd.trip || 0));
  if (cd.perk === 'pizza' && d.id === 'pizza') mult *= 2;
  return { c: Math.round(d.c * mult * moneyMult()), x: Math.round(d.x * (1 + 0.25 * pas)), full };
}
function startTrip(tripId, carUid, crewIds) {
  const d = tripDef(tripId), car = S.cars.find((c) => c.uid === carUid);
  if (!car || carBusy(carUid)) return;
  crewIds.forEach(takeCrew);
  S.trips.push({ id: tripId, car: carUid, crew: crewIds.slice(), start: now(), end: now() + tripTime(d, car) * 1000 });
  crewIds.forEach((id) => { const ch = crewChars[id]; if (ch) { walkTo(ch, new THREE.Vector3(DOOR_X, 0, SHOP_Z1 + 1.2), () => { ch.obj.visible = false; }); } });
  const e = lotCars.get(carUid);
  if (e) {
    e.car.driving = true;
    const p = e.car.root.position.clone();
    setTimeout(() => {
      driveAlong(e.car.root, [p, new THREE.Vector3(p.x, 0, p.z < 0 ? -0.2 : 0.4), new THREE.Vector3(CARS_X, 0, 0.6), new THREE.Vector3(CARS_X, 0, 6.6), new THREE.Vector3(CARS_X, 0, 14)], { speed: 6, car: e.car, onDone: () => { e.car.driving = false; syncLot(); } });
    }, 1200);
  }
  if (S.activeCar === carUid) { /* still race car, but unavailable while away */ }
  AU.buy(); toast(`${d.name} started! Back in ${fmtT(tripTime(d, car))}`, 'good');
  S.stats.trips++; saveSoon(); refreshNavDots();
}
function collectTrip(k) {
  const t = S.trips[k]; if (!t || now() < t.end) return;
  const car = S.cars.find((c) => c.uid === t.car); const r = tripReward(t, car || { id: 'plodder' }, t.crew);
  S.trips.splice(k, 1);
  addCoins(r.c, { x: innerWidth / 2, y: innerHeight * 0.45 }); addXp(r.x);
  t.crew.forEach((id) => { wCarAdd(id, 't'); wCarAdd(id, 'm', Math.round(r.c / Math.max(1, t.crew.length))); });
  AU.bigCoin(); toast(`${tripDef(t.id).name} complete!${r.full ? ' Full-car bonus!' : ''}`, 'good');
  t.crew.forEach((id) => { const ch = crewChars[id]; if (ch) { ch.obj.visible = true; ch.obj.position.set(DOOR_X, 0, SHOP_Z1 + 1.2); sendCrewHome(id); } });
  const e = lotCars.get(t.car);
  if (e) {
    const idx = S.cars.findIndex((c) => c.uid === t.car); const spot = LOT[idx];
    if (spot) { e.car.root.visible = true; e.car.driving = true; e.car.root.position.set(CARS_X, 0, 14); driveAlong(e.car.root, [new THREE.Vector3(CARS_X, 0, 14), new THREE.Vector3(CARS_X, 0, 6.6), new THREE.Vector3(CARS_X, 0, 0.6), new THREE.Vector3(spot.x, 0, spot.z < 0 ? -0.2 : 0.4), spot.clone()], { speed: 6, reverse: false, face: true, car: e.car, onDone: () => { e.car.driving = false; e.car.root.rotation.y = 0; syncLot(); } }); }
  }
  saveSoon(); refreshNavDots(); syncLot();
}

/* ------------------------------------------------------------------ bay labels */
function updateBayLabels() {
  const t = now();
  for (let i = 0; i < BAY_SLOTS; i++) {
    let L = bayLabels[i];
    if (!L) { L = makeLabel('', () => tapBay(i)); L.pos.set(bayX(i), 3.1, BAY_Z + 0.2); bayLabels[i] = L; }
    const B = BAYS3D[i];
    if (i >= S.bays.length) {
      L.show = false; syncBaySign(i);
      B.liftWant = 0;
      continue;
    }
    const j = S.bays[i].job; L.pos.set(B.x, 3.1, BAY_Z + 0.2);
    syncBaySign(i);
    if (!j) { L.show = false; B.liftWant = 0; continue; }
    const job = jobById(j.id);
    if (!j.crew && t < j.end) { L.set(`<div class="timer diy"><span class="ring" style="--p:${((j.diy || 0) * 100).toFixed(1)}"></span>You ${Math.floor((j.diy || 0) * 100)}%</div>`); L.show = true; B.liftWant = 0; continue; }
    const vm = j.vip ? '<b class="vipMini">VIP</b>' : '';
    if (t >= j.end) {
      L.set(`<div class="timer">${vm}Done!</div>`); L.show = true; B.liftWant = 0; // the car drives out by itself in a moment
    } else {
      const p = ((t - j.start) / (j.end - j.start)) * 100;
      const hn = (j.helpers || []).length, hm = hn ? `<b class="hlpMini">+${hn}</b>` : '';
      L.set(`<div class="timer">${vm}<span class="ring" style="--p:${p.toFixed(1)}"></span>${fmtT((j.end - t) / 1000)}${hm}</div>`); L.show = true;
      B.liftWant = hasLift() && !(B.car && movers.size && [...movers].some((m) => m.obj === B.car.root)) ? 1.25 : 0;
    }
  }
}
/* small bay number signs on the back wall, one behind each bay */
const baySigns = [];
function syncBaySign(i) {
  const B = BAYS3D[i]; if (!B || !WALLS3D.back) return;
  const owned = i < S.bays.length, next = i === S.bays.length, p = bayP(i);
  const key = owned ? 'o' : next ? (p && S.level >= p.l ? 'b' + p.c : 'l' + (p ? p.l : 0)) : 'x';
  let sg = baySigns[i];
  if (!sg) {
    sg = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.55), new THREE.MeshStandardMaterial({ roughness: 0.6, transparent: true }));
    sg.position.set(B.x, 2.55, SHOP_Z0 + 0.2); WALLS3D.back.add(sg); baySigns[i] = sg;
  }
  if (sg.userData.key === key) return; sg.userData.key = key;
  const txt = owned ? `BAY ${i + 1}` : next ? (p && S.level >= p.l ? `BAY ${i + 1} · FOR SALE` : `BAY ${i + 1} · LV ${p ? p.l : '?'}`) : `BAY ${i + 1}`;
  if (sg.material.map) sg.material.map.dispose();
  sg.material.map = signTex(txt, owned ? '#ffc533' : next ? '#f4f1e8' : '#9aa3ad', '#1f2633', 640, 200); sg.material.opacity = owned || next ? 1 : 0.6; sg.material.needsUpdate = true;
}
function tapBay(i) {
  AU.click();
  if (i >= S.bays.length) { if (i === S.bays.length) return buyBayPrompt(i); toast('Buy the bays in order.'); return; }
  if (S.bays[i].cash) return collectCash(i);
  const j = S.bays[i].job;
  if (j && now() >= j.end && (j.crew || j.diy === 1)) { finishJobs(); return; }
  if (j && !j.crew) return diyOpen(i);
  if (!j) return openBayInfo(i); // the bay's worker, auto-assign and repeat job; jobs still only come from customers
  openBay(i);
}

/* ------------------------------------------------------------------ UI: sheet framework */
const UI = { sheetW: 0, sheetH: 0, view: null, onRefresh: null, tabs: null };
const sheet = $('#sheet');
function openSheet(title, render, { tabs = null, tab = null, tall = false } = {}) {
  if (NET.visit && title !== 'Friends' && !title.startsWith('Chat · ')) { toast('You\'re visiting. Tap Go home to work on your shop.'); return; }
  AU.init();
  const same = sheet.classList.contains('open') && UI.view && UI.view.title === title && UI.view.tab === tab; // a refresh of the same sheet keeps its scroll
  UI.view = { title, render, tabs, tab };
  $('#sheetTitle').textContent = title;
  sheet.classList.toggle('tall', tall);
  renderSheet();
  if (!same) $('#sheetBody').scrollTop = 0;
  if (!sheet.classList.contains('open')) { AU.open(); }
  sheet.classList.add('open'); sheet.setAttribute('aria-hidden', 'false');
  requestAnimationFrame(() => { UI.sheetH = sheet.offsetHeight; UI.sheetW = sheet.offsetWidth; updateCamProj(); });
  if (typeof syncOverviewBtn === 'function') syncOverviewBtn();
}
// a soft fade on the tab strip's right edge while more tabs are hidden off screen
function tabsFade() {
  const el = $('#tabs'); if (!el) return;
  const upd = () => el.classList.toggle('more', el.scrollWidth - el.clientWidth - el.scrollLeft > 6);
  if (!el.dataset.fade) { el.dataset.fade = '1'; el.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); }
  requestAnimationFrame(() => { upd(); const on = el.querySelector('button.on'); if (on && on.offsetLeft + on.offsetWidth > el.clientWidth + el.scrollLeft) el.scrollLeft = on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2; upd(); });
}
function renderSheet() {
  const v = UI.view; if (!v) return;
  if (v.title === 'My Cars') { const t = v.tab === 'binder'; if (sheet.classList.contains('tall') !== t) { sheet.classList.toggle('tall', t); requestAnimationFrame(() => { UI.sheetH = sheet.offsetHeight; UI.sheetW = sheet.offsetWidth; updateCamProj(); }); } } // the binder gets the whole screen
  const tabsEl = $('#tabs');
  if (v.tabs) {
    tabsEl.innerHTML = v.tabs.map((t) => `<button data-t="${t[0]}" class="${t[0] === v.tab ? 'on' : ''}">${esc(t[1])}</button>`).join('');
    tabsEl.querySelectorAll('button').forEach((b) => b.onclick = () => { if (v.tab === b.dataset.t) return; AU.click(); v.tab = b.dataset.t; renderSheet(); const bd = $('#sheetBody'); bd.scrollTop = 0; bd.classList.remove('tabin'); void bd.offsetWidth; bd.classList.add('tabin'); });
  } else tabsEl.innerHTML = '';
  tabsFade();
  const body = $('#sheetBody'); const st = body.scrollTop;
  body.innerHTML = v.render(v.tab);
  body.scrollTop = st;
  bindActions(body);
  signCam(v.title === 'Store' && v.tab === 'style');
  neonCam(v.title === 'My Cars' && v.tab === 'neon');
}
// while you change the shop name or sign colors, the camera frames the sign, then goes back when you leave that tab
function signCam(on) {
  if (on && !UI.signCam && SHOP_SIGN && camState.scene === 'shop' && !NET.visit) {
    const p = SHOP_SIGN.getWorldPosition(new THREE.Vector3()), a = innerWidth / innerHeight;
    UI.signCam = { yaw: camState.wantYaw };
    camState.wantYaw = Math.round(camState.yaw / (Math.PI * 2)) * Math.PI * 2; // face the front of the shop
    camFocus(p, clamp(3 * a, 1.35, 2.2));
  } else if (!on && UI.signCam) { const y = UI.signCam.yaw; UI.signCam = null; camState.wantYaw = y; camBack(); }
}
function camBack() { // the area you were looking at, or the overview of this scene
  const scn = SCENES[camState.scene];
  if (camState.scene !== 'shop') { camState.want.copy(scn.home()); camState.wantZoom = typeof scn.zoom === 'function' ? scn.zoom() : scn.zoom; }
  else if (areaNow && AREAS[areaNow]) { const a = AREAS[areaNow](); camState.want.copy(a.p); camState.wantZoom = a.z; } else { camState.wantZoom = 1; camState.want.copy(HOME()); }
  if (typeof syncOverviewBtn === 'function') syncOverviewBtn();
}
function closeSheet() {
  if (PV) pvCancel(true);
  if (NEON.pv) neonCancel(true);
  UI.neonCam = null;
  if (typeof workLeave === 'function') workLeave();
  if (CHAT.room) chatStop();
  sheet.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true'); UI.view = null; UI.sheetH = 0; updateCamProj();
  camState.focus = null; setNav(sceneTab());
  if (UI.signCam) { camState.wantYaw = UI.signCam.yaw; UI.signCam = null; }
  camBack();
}
sheet.addEventListener('pointerdown', () => { UI.pressing = true; });
window.addEventListener('pointerup', () => setTimeout(() => { UI.pressing = false; }, 120));
$('#sheetClose').onclick = () => { AU.click(); closeSheet(); };
// tiny action dispatcher: data-act="name" data-a="arg"
const ACTS = {};
/* ---- BUILD SHOP: build your own car from parts you unlock. Pick a blueprint and parts, pay, and the shop builds it
   piece by piece (frame, engine, body, wheels, paint) where you can watch it. Each finished build unlocks better parts. */
const BLD_CATS = ['engine', 'gearbox', 'tires', 'nitro', 'wheels', 'rims', 'spoiler', 'bumper'];
const BLD_PERF = { engine: 'eng', gearbox: 'gear', tires: 'tires', nitro: 'nitro' };
const bldList = (cat) => (BUILD.parts[cat] === 'PARTS' ? PARTS[cat].map((p) => p.id) : BUILD.parts[cat]);
const bldMax = (cat) => bldList(cat).length - 1;
const bldUnl = (cat) => cat === 'wheels' ? bldMax('wheels') : clamp(Math.floor(Number(S.build && S.build.unl && S.build.unl[cat]) || BUILD.start[cat] || 0), 0, bldMax(cat));
function bldName(cat, i) {
  const id = bldList(cat)[i];
  if (cat === 'wheels') return (WHEEL_SIZES.find((w) => w.id === id) || {}).name || id;
  if (cat === 'rims') return (RIMS.find((r) => r.id === id) || {}).name || id;
  if (BUILD.parts[cat] === 'PARTS') return (PARTS[cat].find((p) => p.id === id) || {}).name || id;
  return BUILD.parts[cat][i].name;
}
const bldBlueprints = () => CARS.filter((d) => !d.special && d.rarity !== 'legendary' && d.l <= Math.max(S.level, 1));
function bldClean(b) {
  const out = { unl: { ...BUILD.start }, n: 0, job: null, crew: null };
  if (!b || typeof b !== 'object') return out;
  out.crew = typeof b.crew === 'string' ? b.crew.slice(0, 40) : null;
  for (const k of BLD_CATS) out.unl[k] = clamp(Math.floor(Number(b.unl && b.unl[k]) || BUILD.start[k] || 0), BUILD.start[k] || 0, bldList(k).length - 1);
  out.n = Math.max(0, Math.floor(Number(b.n) || 0));
  const j = b.job;
  if (j && typeof j === 'object' && j.b && carDef(j.b.id) && Number.isFinite(j.st) && Number.isFinite(j.end)) {
    const d = { id: j.b.id, paint: /^#[0-9a-f]{6}$/i.test(j.b.paint) ? j.b.paint.toLowerCase() : carDef(j.b.id).paint, finish: FINISHES.some((f) => f.id === j.b.finish) ? j.b.finish : 'gloss' };
    if (TTYPES[j.b.ttype]) d.ttype = j.b.ttype;
    for (const k of BLD_CATS) d[k] = clamp(Math.floor(Number(j.b[k]) || 0), 0, bldList(k).length - 1);
    out.job = { b: d, st: j.st, end: j.end, cost: Math.max(0, Number(j.cost) || 0), told: !!j.told, by: typeof j.by === 'string' ? j.by.slice(0, 40) : null };
  }
  return out;
}
// the garage car this draft turns into
function bldCar(b) {
  const L = (k) => bldList(k)[b[k]];
  const c = { id: b.id, paint: b.paint, finish: b.finish || 'gloss', glow: null, ride: 'stock', rims: L('rims'), eng: BUILD.parts.engine[b.engine].v, gear: BUILD.parts.gearbox[b.gearbox].v, tires: BUILD.parts.tires[b.tires].v, nitro: BUILD.parts.nitro[b.nitro].v };
  if (L('wheels') !== 'stock') c.wsz = L('wheels');
  if (TTYPES[b.ttype]) { c.ttype = b.ttype; c.ride = TTYPES[b.ttype].ride; }
  if (L('spoiler') !== 'none') c.spoiler = L('spoiler');
  if (L('bumper') !== 'none') c.bumper = L('bumper');
  return c;
}
function bldPrice(b) {
  const d = carDef(b.id); let cost = Math.max(500, d.price * BUILD.frame), mins = BUILD.baseMin * ({ common: 1, rare: 1.5, epic: 2 }[d.rarity] || 1);
  for (const [cat, key] of Object.entries(BLD_PERF)) {
    const u = UPGRADES.find((x) => x.id === key), lv = Math.min(BUILD.parts[cat][b[cat]].v, u.max);
    for (let l = 0; l < lv; l++) cost += upgradeCost({ id: b.id, [key]: l }, u) * BUILD.partOff;
    mins += lv * BUILD.perPart;
  }
  const fin = FINISHES.find((f) => f.id === b.finish); if (fin && fin.price) { cost += fin.price * 0.5; mins += BUILD.perLook; }
  if (b.rims) { cost += COSMETIC_COST.rims * 0.5; mins += BUILD.perLook; }
  { const w = WSZ_FX[bldList('wheels')[b.wheels]] || WSZ_FX.stock; if (w.cost) { cost += w.cost; mins += BUILD.perLook; } }
  if (TTYPES[b.ttype] && TTYPES[b.ttype].cost) { cost += TTYPES[b.ttype].cost; mins += BUILD.perLook; }
  for (const k of ['spoiler', 'bumper']) if (b[k]) { cost += (PARTS[k][b[k]].price || 0) * 0.5; mins += BUILD.perLook; }
  return { cost: Math.round(cost / 10) * 10, secs: Math.round(mins * 60) };
}
let BLD = null; // the build you're putting together in the menu
function bldDraft() {
  const bps = bldBlueprints();
  if (!BLD || !bps.some((d) => d.id === BLD.id)) { const d = bps[0]; BLD = { id: d.id, paint: d.paint, finish: 'gloss', ttype: 'street', step: 0 }; for (const k of BLD_CATS) BLD[k] = 0; BLD.wheels = bldList('wheels').indexOf('stock'); }
  if (!TTYPES[BLD.ttype]) BLD.ttype = 'street'; if (!(BLD.step >= 0)) BLD.step = 0;
  for (const k of BLD_CATS) BLD[k] = clamp(BLD[k], 0, bldUnl(k));
  if (FINISHES.find((f) => f.id === BLD.finish)?.l > S.level) BLD.finish = 'gloss';
  return BLD;
}
// a still of the car the draft makes, from its own small renderer
let bldR = null; const BLD_SHOT = new Map();
function bldShot(c) {
  const key = JSON.stringify(c); if (BLD_SHOT.has(key)) return BLD_SHOT.get(key);
  const d = carDef(c.id); if (!ASSETS['car:' + d.model]) return '';
  let url = '';
  try {
    const W = 480, H = 300;
    if (!bldR) { bldR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); bldR.setPixelRatio(1); bldR.setSize(W, H, false); bldR.outputColorSpace = THREE.SRGBColorSpace; bldR.toneMapping = THREE.ACESFilmicToneMapping; }
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#ffffff', '#4a5368', 2.1));
    const key2 = new THREE.DirectionalLight('#fff4e0', 2.6); key2.position.set(4, 7, 6); sc.add(key2);
    const car = makeCar(d.model, c); sc.add(car.root); car.root.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(car.root), size = bb.getSize(new THREE.Vector3()), ctr = bb.getCenter(new THREE.Vector3());
    const cam = new THREE.PerspectiveCamera(28, W / H, 0.1, 200), dist = size.length() * 0.36 / Math.sin(15 * Math.PI / 180);
    cam.position.copy(ctr).addScaledVector(new THREE.Vector3(0.8, 0.32, 0.6).normalize(), dist); cam.lookAt(ctr);
    bldR.render(sc, cam); url = bldR.domElement.toDataURL('image/png'); disposeCar(car);
  } catch (e) { console.warn('build shot', e); }
  if (BLD_SHOT.size > 40) BLD_SHOT.delete(BLD_SHOT.keys().next().value);
  BLD_SHOT.set(key, url); return url;
}
function bldStage(j, t = now()) { const k = clamp((t - j.st) / Math.max(1, j.end - j.st), 0, 1); return { k, i: Math.min(BUILD.stages.length - 1, Math.floor(k * BUILD.stages.length)), done: t >= j.end }; }
function buildModal() {
  if (S.level < BUILD.level) { toast(`The build shop opens at level ${BUILD.level}`); return; }
  const j = S.build.job;
  if (j) {
    const c = bldCar(j.b), d = carDef(c.id), st = bldStage(j), shot = bldShot(c);
    if (!shot) need(['car:' + d.model]).then(() => { if (!$('#modal').hidden && S.build.job === j) buildModal(); }).catch(() => {});
    const steps = BUILD.stages.map((nm, i) => `<li class="${st.done || i < st.i ? 'ok' : i === st.i ? 'now' : ''}">${st.done || i < st.i ? '✓' : i === st.i ? '●' : '○'} ${nm}</li>`).join('');
    modal(`<div class="bldwin"><h3>${st.done ? 'Your build is ready!' : 'Building your car'}</h3>
      <div class="bldPrev">${shot ? `<img src="${shot}" alt="Your ${esc(d.name)}">` : '<div class="ph">Loading…</div>'}</div>
      <p class="bldSub"><b>${esc(d.name)}</b> · PI ${carStats(c).pi} · ${Math.round(carStats(c).hp)} hp</p>
      <ul class="bldSteps">${steps}</ul>
      ${st.done ? '' : `<div class="bldBar"><i style="width:${Math.round(st.k * 100)}%"></i></div><p class="note">${BUILD.stages[st.i]} · ${fmtT((j.end - now()) / 1000)} left${j.by && crewDef(j.by) ? ` · ${esc(csFirst(j.by))} is building it` : ''}</p>`}
      <div class="acts">${st.done ? `<button class="btn gold" data-act="bldCollect">Drive it home</button>` : '<button class="btn" data-act="closeModal">Done</button>'}</div></div>`);
    return;
  }
  bldWizard();
}
// Dec 12 (Jordan): build a car one part at a time. Tires first (street, drift or off-road), then the body, tire size,
// the performance parts and the looks. Every option shows what it costs and what it helps (green) or hurts (red).
const BSTEPS = [
  { id: 'ttype', name: 'Tires', note: 'Start with the tires. They decide what this car is built for.' },
  { id: 'bp', name: 'Body', note: 'Pick the body. Some bodies suit your tires better than others.' },
  { id: 'wheels', name: 'Tire size', note: 'Big tires help in the dirt. Little tires help on pavement.' },
  { id: 'tires', name: 'Grip', note: 'Stickier rubber is faster everywhere, but costs more.' },
  { id: 'engine', name: 'Engine', note: 'More power is faster, costs more and takes longer to build.' },
  { id: 'gearbox', name: 'Gearbox', note: 'Better gears are quicker off the line.' },
  { id: 'nitro', name: 'Nitrous', note: 'A big burst of speed in races.' },
  { id: 'rims', name: 'Rims', note: 'Rims are looks only.' },
  { id: 'spoiler', name: 'Spoiler', note: 'Spoilers are looks only.' },
  { id: 'bumper', name: 'Bumpers', note: 'Bumpers are looks only.' },
  { id: 'paint', name: 'Paint', note: 'Paint and finish. You can change these later in the garage too.' },
  { id: 'go', name: 'Build', note: '' },
];
const RT_KEYS = ['street', 'drift', 'offroad'];
const fxChip = (txt, good) => `<i class="fx ${good === true ? 'g' : good === false ? 'b' : ''}">${txt}</i>`;
const pctTxt = (v) => `${v > 0 ? '+' : '−'}${Math.abs(Math.round(v * 100))}%`;
function bldFits(c) { return RT_KEYS.map((k) => { const f = carFit(c, k); return `<span class="fitchip" style="--fc:${f.color}">${RACE_TYPES[k].name} ${pctTxt(f.mult - 1).replace('−0%', '0%').replace('+0%', '0%')}</span>`; }).join(''); }
// what one option does compared with a base draft: race fit, power, PI and build time
function bldDiff(b0, b1) {
  const c0 = bldCar(b0), c1 = bldCar(b1), s0 = carStats(c0), s1 = carStats(c1), p0 = bldPrice(b0), p1 = bldPrice(b1), out = [];
  for (const k of RT_KEYS) { const dv = carFit(c1, k).mult - carFit(c0, k).mult; if (Math.abs(dv) >= 0.005) out.push(fxChip(`${RACE_TYPES[k].name} ${pctTxt(dv)}`, dv > 0)); }
  const dh = Math.round(s1.hp - s0.hp); if (dh) out.push(fxChip(`${dh > 0 ? '+' : '−'}${Math.abs(dh)} hp`, dh > 0));
  const dp = s1.pi - s0.pi; if (dp) out.push(fxChip(`PI ${dp > 0 ? '+' : '−'}${Math.abs(dp)}`, dp > 0));
  const dt = Math.round((p1.secs - p0.secs) / 60); if (dt > 0) out.push(fxChip(`+${dt} min to build`, false));
  return { chips: out.join(''), cost: p1.cost - p0.cost };
}
function bldOptRow(on, name, sub, chips, cost, act, a, b2, lock) {
  return `<button class="bopt ${on ? 'on' : ''} ${lock ? 'lockd' : ''}" ${lock ? 'disabled' : `data-act="${act}" data-a="${esc(String(a))}"${b2 !== undefined ? ` data-b="${b2}"` : ''}`}><span class="bnm"><b>${lock ? '🔒 ' : ''}${esc(name)}</b>${sub ? `<small>${sub}</small>` : ''}</span><span class="bpr">${lock ? 'Locked' : cost > 0 ? `+$${fmt(cost)}` : 'Free'}</span>${chips ? `<span class="bfx">${chips}</span>` : ''}</button>`;
}
function bldStepBody(b, step) {
  const id = step.id;
  if (id === 'ttype') return Object.entries(TTYPES).map(([k, t]) => { const dd = bldDiff({ ...b, ttype: null }, { ...b, ttype: k }); return bldOptRow(b.ttype === k, t.name, esc(t.blurb), dd.chips, t.cost, 'bldTt', k); }).join('');
  if (id === 'bp') return bldBlueprints().map((x) => { const nb = { ...b, id: x.id, paint: x.paint }, c = bldCar(nb), f = carFit(c, b.ttype), base = Math.round(bldPrice({ ...nb, ttype: null, wheels: bldList('wheels').indexOf('stock'), engine: 0, gearbox: 0, tires: 0, nitro: 0, rims: 0, spoiler: 0, bumper: 0, finish: 'gloss' }).cost);
    const chips = fxChip(`${x.hp} hp`) + `<i class="fx" style="--fc:${f.color}">${f.name} with ${esc(TTYPES[b.ttype].name.toLowerCase())}</i>`;
    return bldOptRow(b.id === x.id, x.name, `${esc(RARITY[x.rarity] ? RARITY[x.rarity].name : x.rarity)} · body $${fmt(base)}`, chips, 0, 'bldBp', x.id).replace('<span class="bpr">Free</span>', `<span class="bpr">$${fmt(base)}</span>`); }).join('');
  if (BLD_CATS.includes(id)) {
    const L = bldList(id), un = bldUnl(id), base = { ...b, [id]: id === 'wheels' ? L.indexOf('stock') : 0 };
    return L.map((pid, i) => { if (i > un + 1) return ''; const lock = i > un, dd = bldDiff(base, { ...b, [id]: i });
      const looks = ['rims', 'spoiler', 'bumper'].includes(id) && i > 0 ? fxChip('Looks only') : '';
      return bldOptRow(b[id] === i, bldName(id, i), '', dd.chips + looks, dd.cost, 'bldPick', id, i, lock); }).join('') + (L.length - 1 > un + 1 ? `<p class="note">More unlock as you finish builds. You've finished ${S.build.n}.</p>` : '');
  }
  if (id === 'paint') { const fins = FINISHES.filter((f) => !f.rare && f.l <= S.level);
    return `<div class="swatches">${PAINTS.map((p) => `<button class="sw ${b.paint === p ? 'on' : ''}" style="background:${p}" data-act="bldPaint" data-a="${p}" aria-label="Paint ${p}"></button>`).join('')}</div>
      <div class="sec">Finish</div><div class="opts">${fins.map((f) => { const dd = bldDiff({ ...b, finish: 'gloss' }, { ...b, finish: f.id }); return `<button class="opt ${b.finish === f.id ? 'on' : ''}" data-act="bldFinish" data-a="${f.id}">${f.name}${dd.cost > 0 ? ` <small>+$${fmt(dd.cost)}</small>` : ''}</button>`; }).join('')}</div>`; }
  // the last step: what you picked and who builds it
  const pk = [['Tires', TTYPES[b.ttype].name], ['Body', carDef(b.id).name], ['Tire size', bldName('wheels', b.wheels)], ['Grip', bldName('tires', b.tires)], ['Engine', bldName('engine', b.engine)], ['Gearbox', bldName('gearbox', b.gearbox)], ['Nitrous', bldName('nitro', b.nitro)], ['Rims', bldName('rims', b.rims)], ['Spoiler', bldName('spoiler', b.spoiler)], ['Bumpers', bldName('bumper', b.bumper)]];
  return `<div class="bsum">${pk.map(([k, v], i) => `<button class="bsumr" data-act="bldStep" data-a="${i}"><span>${k}</span><b>${esc(v)}</b></button>`).join('')}</div>${bsRow(bldPrice(b).secs)}`;
}
function bldWizard() {
  const b = bldDraft(), c = bldCar(b), d = carDef(b.id), st = carStats(c), pr = bldPrice(b), shot = bldShot(c);
  b.step = clamp(b.step | 0, 0, BSTEPS.length - 1); const step = BSTEPS[b.step], last = b.step === BSTEPS.length - 1;
  if (!shot) need(['car:' + d.model]).then(() => { if (!$('#modal').hidden && BLD === b && !S.build.job) buildModal(); }).catch(() => {});
  const dots = BSTEPS.map((x, i) => `<button class="bdot ${i === b.step ? 'on' : i < b.step ? 'ok' : ''}" data-act="bldStep" data-a="${i}" aria-label="${x.name}"></button>`).join('');
  modal(`<div class="bldwin wiz"><h3>Build a car</h3>
    <div class="bldPrev">${shot ? `<img src="${shot}" alt="Preview of your build">` : '<div class="ph">Loading…</div>'}</div>
    <p class="bldSub"><span class="classb" style="background:${st.cls.col}">${st.cls.c}</span> ${esc(d.name)} · PI ${st.pi} · ${Math.round(st.hp)} hp</p>
    <p class="bldSub fits">${bldFits(c)}</p>
    <div class="bdots">${dots}</div>
    <div class="bstepHd"><b>Step ${b.step + 1} of ${BSTEPS.length}: ${step.name}</b><span>Total <b>$${fmt(pr.cost)}</b></span></div>
    ${step.note ? `<p class="note bnote">${step.note}${b.step < 10 && b.step !== 1 && b.step !== 7 && b.step !== 8 && b.step !== 9 ? ' Green helps, red hurts.' : ''}</p>` : ''}
    <div class="bldScroll">${bldStepBody(b, step)}</div>
    <div class="acts">${b.step ? '<button class="btn ghost" data-act="bldStep" data-a="-1">Back</button>' : '<button class="btn ghost" data-act="closeModal">Cancel</button>'}${last ? `<button class="btn gold" data-act="bldGo" ${bsCrew() ? '' : 'disabled'}>Build it · $${fmt(pr.cost)}</button>` : '<button class="btn" data-act="bldStep" data-a="+1">Next</button>'}</div></div>`,
  { onBind: (el) => { el.classList.add('wizcard'); const sc = el.querySelector('.bldScroll'); if (sc && bldDraft.scroll && bldDraft.scrollStep === b.step) sc.scrollTop = bldDraft.scroll; if (sc) sc.addEventListener('scroll', () => { bldDraft.scroll = sc.scrollTop; bldDraft.scrollStep = b.step; }); } });
}
ACTS.bldStep = (a) => { if (!BLD) return; const n = a === '+1' ? BLD.step + 1 : a === '-1' ? BLD.step - 1 : Math.floor(Number(a)); if (!(n >= 0 && n < BSTEPS.length)) return; BLD.step = n; bldDraft.scroll = 0; AU.click(); buildModal(); };
ACTS.bldTt = (k) => { if (!BLD || !TTYPES[k]) return; BLD.ttype = k; AU.click(); buildModal(); };
ACTS.bldBp = (id) => { const d = bldBlueprints().find((x) => x.id === id); if (!d || !BLD) return; BLD.id = id; BLD.paint = d.paint; AU.click(); buildModal(); };
ACTS.bldPick = (cat, i) => { if (!BLD || !BLD_CATS.includes(cat)) return; const n = Math.floor(Number(i)); if (!(n >= 0 && n <= bldUnl(cat))) return; BLD[cat] = n; AU.click(); buildModal(); };
ACTS.neonSlot = (k) => { NEON.slot = Number(k) ? 1 : 0; AU.click(); renderSheet(); };
ACTS.neonTry = (kind, id) => {
  if (NET.visit) return; const it = neonItem(kind, id); if (!it) return;
  if (it.l > S.level) { toast(`Unlocks at level ${it.l}`); return; }
  const n = neonState();
  if (neonOwns(kind, id)) { // owned: put it up or take it down, free
    if (kind === 'floor' || kind === 'wall') n[kind] = id === 'stock' ? null : id;
    else if (kind === 'strip') n.strip = n.strip === id ? null : id;
    else { const k = NEON.slot; if (n.signs[k] === id) n.signs[k] = null; else { const o = n.signs.indexOf(id); if (o >= 0) n.signs[o] = null; n.signs[k] = id; } }
    neonCancel(true); AU.click(); neonSync(); renderSheet(); saveSoon(); return;
  }
  if (PV) pvCancel(true);
  NEON.pv = { kind, id, slot: NEON.slot, label: neonLabel(kind, it, kind === 'sign' ? NEON.slot : null) };
  AU.click(); neonSync(); neonBar();
};
ACTS.neonNo = () => neonCancel();
ACTS.neonBuy = () => {
  const p = NEON.pv; if (!p) return; const it = neonItem(p.kind, p.id); if (!it) return neonCancel(true);
  if (!spend(it.c)) { neonBar(); return; }
  const n = neonState(); n.own.push(p.kind + ':' + p.id);
  if (p.kind === 'floor' || p.kind === 'wall') n[p.kind] = p.id; else if (p.kind === 'strip') n.strip = p.id; else { const o = n.signs.indexOf(p.id); if (o >= 0) n.signs[o] = null; n.signs[p.slot] = p.id; }
  NEON.pv = null; neonBar(); neonSync(); AU.buy(); addXp(Math.round(it.c / 100));
  toast(p.kind === 'strip' ? `${neonLabel(p.kind, it)} are up!` : p.kind === 'sign' ? `${neonLabel(p.kind, it)} is up!` : `New ${neonLabel(p.kind, it)}!`, 'good');
  confetti(); renderSheet(); saveSoon();
};
ACTS.neonOff = (k) => { const n = neonState(); n.signs[Number(k) ? 1 : 0] = null; neonCancel(true); AU.click(); neonSync(); renderSheet(); saveSoon(); };
ACTS.bldPaint = (p) => { if (!BLD || !PAINTS.includes(p)) return; BLD.paint = p; AU.click(); buildModal(); };
ACTS.bldFinish = (f) => { const x = FINISHES.find((q) => q.id === f); if (!BLD || !x || x.rare || x.l > S.level) return; BLD.finish = f; AU.click(); buildModal(); };
ACTS.bldGo = () => {
  if (S.build.job) return; const b = bldDraft(), pr = bldPrice(b), w = bsCrew();
  if (!w) { toast('Pick a builder first. Builds need a worker on the line.', 'bad'); AU.error(); return; }
  if (!spend(pr.cost)) return;
  const secs = bsSecs(pr.secs, w);
  S.build.job = { b: { ...b }, st: now(), end: now() + secs * 1000, cost: pr.cost, told: false, by: w };
  if (crewChars[w]) sendCrewHome(w);
  bldDraft.scroll = 0; BLD.step = 0; AU.buy(); closeModal(); saveSoon();
  const f = FUTURE.find((x) => x.kind === 'build'); if (f) camFocus(new THREE.Vector3(f.x, 0, f.z + 0.6), innerWidth / innerHeight < 0.8 ? 2.0 : 1.8);
  toast(`The build shop started on your ${carDef(b.id).name}`, 'good');
};
ACTS.bldCollect = async () => {
  const j = S.build.job; if (!j || now() < j.end || ACTS.bldCollect.busy) return;
  if (S.cars.length >= maxCars()) { toast(`Your lot is full (${maxCars()} cars). Sell a car to make room.`, 'bad'); AU.error(); return; }
  ACTS.bldCollect.busy = true;
  try { await need(['car:' + carDef(j.b.id).model]); } catch (e) { /* the car still joins; it draws once the model loads */ }
  ACTS.bldCollect.busy = false;
  if (S.build.job !== j) return;
  const c = { uid: S.nextUid++, ...bldCar(j.b), built: 1 };
  S.cars.push(c); carSel = c.uid; S.build.job = null; S.build.n++;
  // new parts: the next one in a couple of lists that still have more to give
  const open = BLD_CATS.filter((k) => bldUnl(k) < bldMax(k)), got = [];
  for (let n = 0; n < BUILD.unlockPerBuild && open.length; n++) { const k = open.splice(Math.floor(Math.random() * open.length), 1)[0]; S.build.unl[k] = bldUnl(k) + 1; got.push(bldName(k, S.build.unl[k])); }
  syncLot(); syncBuild3D(); AU.levelUp(); confetti(50); saveSoon();
  modal(`<div class="burst" style="background:#2d6cdf">★</div><h3>Your build is done!</h3><p><b>${esc(carDef(c.id).name)}</b> is parked in your garage.</p>${got.length ? `<p class="note">New parts unlocked: ${got.map(esc).join(', ')}</p>` : ''}<div class="acts"><button class="btn" data-act="closeModal">Nice!</button></div>`);
};
// the car on the build floor, piece by piece
let BLD3D = null;
function bldFresh() { const f = FUTURE.find((x) => x.kind === 'build'); return f && f.fresh.visible ? f : null; }
function syncBuild3D() {
  const f = bldFresh(), j = S.build && S.build.job;
  if (!BLD3D && f) { BLD3D = { car: null, key: '', loading: '', L: makeLabel('cashtag', () => { AU.click(); buildModal(); }) }; BLD3D.L.pos.set(f.x, 4.4, f.z + 3.6); BLD3D.L.show = false; }
  if (!BLD3D) return;
  if (!j || !f) { if (BLD3D.car) { disposeCar(BLD3D.car); BLD3D.car = null; BLD3D.key = ''; } BLD3D.L.show = false; return; }
  const st = bldStage(j), c = bldCar(j.b), d = carDef(c.id), key = j.st + ':' + (st.done ? 'done' : st.i);
  if (BLD3D.key === key) return;
  if (!ASSETS['car:' + d.model]) { if (BLD3D.loading !== d.model) { BLD3D.loading = d.model; need(['car:' + d.model]).then(() => { BLD3D.loading = ''; BLD3D.key = ''; syncBuild3D(); }).catch(() => { BLD3D.loading = ''; }); } return; }
  if (BLD3D.car) disposeCar(BLD3D.car);
  // frame: just the frame and the engine on its stand; engine: a bare steel shell; body: primer with the kit on; wheels: on; paint: the real color
  const i = st.done ? 5 : st.i, look = { ...c };
  if (i <= 2) { look.paint = i <= 1 ? '#8a919c' : '#b9bcc2'; look.finish = 'matte'; }
  if (i <= 1) { delete look.spoiler; delete look.bumper; }
  const car = makeCar(d.model, look); car.wheels.forEach((w) => { w.visible = i >= 3; }); car.root.visible = i >= 1;
  if (i >= 5) { car.root.position.copy(BL_DONE).setY(0.03); car.root.rotation.y = 0; } else { car.root.position.set(BLD3D.px != null && BLD3D.px < BL_ST_X[i] ? BLD3D.px : BL_ST_X[i], 0.3, BL_Z); car.root.rotation.y = Math.PI / 2; } // on the belt, nose toward the next station // finished: rolled off the frame, ready to drive home if (car.shadow) car.shadow.visible = i >= 5;
  f.fresh.add(car.root); BLD3D.car = car; BLD3D.key = key; BLD3D.stI = i;
  if (car.shadow) car.shadow.visible = i >= 5;
  const bw = S.build.crew; if (bw && crewChars[bw]) sendCrewHome(bw); // the builder walks to the car's new station
  if (i === 3 || i === 4) AU.ratchet(3);
}
function bldTick() {
  if (!S || !S.build) return;
  const j = S.build.job;
  if (!BLD3D && !j) return;
  syncBuild3D(); if (!BLD3D) return;
  const f = bldFresh(); if (!j || !f) return;
  const st = bldStage(j);
  if (st.done && !j.told) { j.told = true; saveSoon(); if (GFX.booted && !RACE.active) toast(`Your ${carDef(j.b.id).name} is built! Tap the build shop to drive it home.`, 'good'); }
  BLD3D.L.set(st.done ? `<div class="bubble cash">★ <b>Your car is ready</b></div>` : `<div class="sign sm">Building · ${BUILD.stages[st.i]} · ${fmtT((j.end - now()) / 1000)}</div>`);
  BLD3D.L.show = camState.scene === 'shop' && !NET.visit;
  // slide the car along the belt to its station, and keep the sparks on it
  const c3 = BLD3D.car;
  if (c3 && BLD3D.stI < 5) { const tx = BL_ST_X[BLD3D.stI]; c3.root.position.x += (tx - c3.root.position.x) * 0.04; if (Math.abs(tx - c3.root.position.x) > 0.02) c3.spin += 0.05; BLD3D.px = c3.root.position.x;
    const F = FUTURE_FX.find((q) => q.bld); if (F) F.fx.forEach((p) => { p.x0 = c3.root.position.x + (BLD3D.stI === 4 ? 0 : -0.6); }); }
  else if (!c3 || BLD3D.stI >= 5) BLD3D.px = null;
  bsWorkTick();
}
/* ---- the builder on the line */
const bsCrew = () => (S.build && S.build.crew && S.crew.includes(S.build.crew) ? S.build.crew : null);
function bsSpot() {
  const f = FUTURE.find((x) => x.kind === 'build'); if (!f) return null;
  const j = S.build && S.build.job, i = j ? Math.min(4, bldStage(j).i) : 0;
  return new THREE.Vector3(f.x + BL_ST_X[i] - 0.4, 0, f.z + BL_Z + 1.85);
}
function bsMult(id) { return id && crewDef(id) ? (1.3 - 0.6 * Math.min(100, statOf(id, 'wrench')) / 100) * (1.1 - 0.2 * Math.min(100, statOf(id, 'speed')) / 100) : 1; }
const bsSecs = (secs, id) => Math.max(60, Math.round(secs * bsMult(id)));
function bsWorkTick() {
  const id = bsCrew(), ch = id && crewChars[id]; if (!ch || ch.atBay !== -1 || !ch.obj.visible) return;
  const sp = bsSpot(); if (!sp || ch.obj.position.distanceTo(sp) > 0.5 || [...movers].some((m) => m.ch === ch || m.obj === ch.obj)) return;
  const j = S.build.job, busy = !!(j && now() < j.end && BLD3D && BLD3D.car), want = busy ? 'interact-right' : 'idle';
  if (ch.cur !== want) { endGag2(ch); ch.play(want); }
  const face = Math.atan2(0, -1); ch.obj.rotation.y = lerpAngle(ch.obj.rotation.y, face, 0.15); // toward the belt
}
function bsRow(secs) {
  const w = bsCrew(), pool = S.crew.filter((id) => { const d = crewDef(id); return d && d.type !== 'desk' && !d.loaf; });
  const chips = pool.map((id) => { const d = crewDef(id), bz = busyFor(id), bad = (bz && bz !== 'custom' && bz !== 'twirl') || S.cs.crew === id || pbOf(id) >= 0; return `<button class="chip ${w === id ? 'on' : ''}" data-act="bsSet" data-a="${esc(id)}" ${bad ? 'disabled' : ''}><span class="av" style="background:${d.color}">${esc(d.name[0])}</span>${esc(csFirst(id))} <small>${gradeOf(statOf(id, 'wrench'))}</small></button>`; }).join('');
  return `<div class="sec">Builder</div><p class="note">${w ? `${esc(csFirst(w))} builds it in about <b>${fmtT(bsSecs(secs, w))}</b>. Better Wrench and Speed build faster. The builder skips bay jobs.` : 'Builds need a worker on the line. Pick one to start.'}</p><div class="seat">${chips}${w ? '<button class="chip" data-act="bsSet" data-a="">Nobody</button>' : ''}</div>`;
}
ACTS.bsSet = (id) => {
  const old = bsCrew();
  if (!id || id === old) S.build.crew = null;
  else {
    const d = crewDef(id); if (!S.crew.includes(id) || !d || d.type === 'desk' || d.loaf) return;
    takeCrew(id); const bz = crewBusy(id);
    if (bz === 'bay') { toast(`${csFirst(id)} is in the middle of a job. Try again when it's done.`, 'bad'); AU.error(); return; }
    if (bz === 'trip') { toast(`${csFirst(id)} is on a road trip`, 'bad'); AU.error(); return; }
    if (S.twirl === id) { S.twirl = null; if (crewChars[id]) endGag2(crewChars[id]); }
    if (S.cs.crew === id) S.cs.crew = null;
    const oi = pbOf(id); if (oi >= 0) S.cs.pb[oi].crew = null;
    const bi = bayOf(id); if (bi >= 0) S.bays[bi].crew = null;
    S.build.crew = id; if (S.build.job && now() < S.build.job.end) S.build.job.by = id;
    if (S.autoSort) autoAssign(true);
  }
  if (old && old !== S.build.crew && crewChars[old]) sendCrewHome(old);
  if (S.build.crew && S.build.crew !== old && crewChars[S.build.crew]) sendCrewHome(S.build.crew);
  AU.click(); saveSoon(); buildModal();
};

ACTS_LATE.forEach((f) => f());
// waiting customer card: its two buttons (defined here because ACTS must exist first)
ACTS.curbFirst = (key) => { const c = S.curb.find((x) => x.key === key); if (!c) return; const line = curbLine(); c.q = Math.min(...line.map((x) => x.q ?? x.arrived)) - 1; AU.click(); toast(`${jobById(c.job).name} is next in line`, 'good'); closeModal(); if (UI.view && UI.view.title === 'Waiting zone') renderSheet(); saveSoon(); };
ACTS.curbOpen = (key) => tapCurb(key);
ACTS.openAds = () => openSheet('Get customers', adsView);
ACTS.wzUp = () => {
  const nx = WZ[(S.wz || 0) + 1]; if (!nx) return;
  if (S.level < nx.l) { toast(`Unlocks at level ${nx.l}`, 'bad'); AU.error(); return; }
  if (!spend(nx.c)) return;
  S.wz = (S.wz || 0) + 1; buildWaitZone(); AU.levelUp(); confetti(26); addXp(Math.max(5, Math.round(nx.c / 80)));
  toast(`${nx.name} built! ${nx.floors * 3} spots, and customers wait ${nx.wait} minutes now.`, 'good'); renderSheet(); saveSoon();
};
ACTS.adBuy = (id) => {
  const a = ADS.find((x) => x.id === id); if (!a) return;
  if (a.l > S.level) { toast(`Unlocks at level ${a.l}`, 'bad'); return; }
  const left = adLeft(id); if (left > a.mins * 60e3 * 2) { toast(`Your ${a.name.toLowerCase()} is already running for a while`); return; }
  if (!spend(adCost(a))) return;
  S.ads = { ...(S.ads || {}), [id]: now() + left + a.mins * 60e3 };
  S.nextCurb = Math.min(S.nextCurb, now() + 8000); syncBillboard();
  AU.coin(); toast(left ? `${a.name} extended` : `${a.name} is out! Customers will come by more often.`, 'good'); renderSheet(); saveSoon();
};
ACTS.twirl = (id) => {
  const old = S.twirl, first = (x) => crewDef(x).name.replace(/ ".*?"/, '').split(' ')[0];
  if (!id || id === S.twirl) S.twirl = null;
  else {
    if (!S.crew.includes(id)) return;
    takeCrew(id); const b = crewBusy(id); if (b === 'bay') { toast(`${first(id)} is in the middle of a job. Try again when it's done.`, 'bad'); return; } if (b === 'trip') { toast(`${first(id)} is on a road trip`, 'bad'); return; }
    S.twirl = id; const bi = bayOf(id); if (bi >= 0) S.bays[bi].crew = null;
    if (S.autoSort) autoAssign(true);
  }
  if (old && old !== S.twirl && crewChars[old]) { endGag2(crewChars[old]); sendCrewHome(old); }
  if (S.twirl && S.twirl !== old && crewChars[S.twirl]) sendCrewHome(S.twirl);
  AU.click(); toast(S.twirl ? `${first(S.twirl)} is out by the road spinning the sign` : old ? `${first(old)} is back in the shop` : 'Nobody is twirling the sign', 'good'); renderSheet(); saveSoon();
};
ACTS.curbDiy = (key) => {
  const c = S.curb.find((x) => x.key === key); if (!c) { closeModal(); return; }
  if (curbFreeBay() < 0) return;
  const frees = S.bays.map((b, k) => (b.job ? -1 : k)).filter((k) => k >= 0);
  const free = frees.find((k) => !S.bays[k].crew) ?? frees.find((k) => busyFor(S.bays[k].crew)) ?? frees[frees.length - 1];
  const job = jobById(c.job);
  nextBayFrom = spotFrom(c.spot);
  if (startJob(free, job, { diy: true, bonus: c.bonus, model: c.model, paint: c.paint, pm: c.pm, w: now() - c.arrived, vip: c.vip })) { takeCurb(key); closeModal(); closeSheet(); diyOpen(free); }
  nextBayFrom = null;
};
ACTS.curbCrew = (key) => {
  const c = S.curb.find((x) => x.key === key); if (!c) { closeModal(); return; }
  const i = bestBayFor(jobById(c.job));
  if (i < 0) { toast(whyNoBay(jobById(c.job)), 'bad'); AU.error(); return; }
  if (startCurbInBay(key, i)) { closeModal(); closeSheet(); }
};

// Newer save found: the choices on that card (defined here because ACTS must exist first)
ACTS.cloudUse = () => { const r = CLOUD.pendingRemote; if (!r) return; delete r._at; noSave = true; lsSet(SAVE_KEY, JSON.stringify(r)); location.reload(); };
ACTS.cloudKeep = () => { CLOUD.pendingRemote = null; CLOUD.ready = true; closeModal(); cloudPush(); };
function bindActions(root) {
  root.querySelectorAll('[data-act]').forEach((el) => {
    el.addEventListener('click', (e) => { e.stopPropagation(); if (el.disabled) return; AU.init(); const f = ACTS[el.dataset.act]; if (f) f(el.dataset.a, el.dataset.b, el); });
  });
}
function modal(html, { onBind } = {}) {
  const m = $('#modal'); $('#modalCard').classList.toggle('stcard', false); $('#modalCard').classList.toggle('wizcard', false); $('#modalCard').innerHTML = html; m.hidden = false;
  bindActions($('#modalCard'));
  onBind && onBind($('#modalCard'));
  const card = $('#modalCard'); requestAnimationFrame(() => card.classList.toggle('scrolls', card.scrollHeight > card.clientHeight + 2)); card.onscroll = () => card.classList.add('scrolls');
}
const modalQueue = [];
function queueModal(fn) { if ($('#modal').hidden) fn(); else modalQueue.push(fn); }
function closeModal() { $('#modal').hidden = true; delete $('#modal').dataset.lock; const next = modalQueue.shift(); if (next) setTimeout(next, 250); }
ACTS.closeModal = () => { AU.click(); closeModal(); };
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal' && !$('#modal').dataset.lock) closeModal(); });
let navSeq = 0; // bumps on every nav tap, so a slow scene change can tell a newer tap came in
function setNav(tab) { document.querySelectorAll('#nav button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab)); }
const sceneTab = () => (camState.scene === 'shop' ? 'garage' : camState.scene);
document.querySelectorAll('#nav button').forEach((b) => b.addEventListener('click', async () => {
  AU.init(); AU.click(); const my = ++navSeq;
  const t = b.dataset.tab;
  if (t === 'garage') { const wasOpen = !!UI.view; if (camState.scene === 'shop') goScene('shop', { keepCam: true }); /* cancels a half-done move to the car garage */ if (camState.scene !== 'shop') { closeSheet(); setNav('garage'); await goScene('shop'); return; }
    closeSheet(); setNav('garage');
    if (!wasOpen && areaNow === 'garage' && camState.wantZoom > 1.15) overview(); else zoomArea('garage');
    return; }
  setNav(t);
  if (t === 'cars') openCars();
  if (t === 'reception') openReception();
  if (t === 'race') openRace();
  if (t === 'trips') openTrips();
  if (t === 'shop') { if (camState.scene !== 'shop') await goScene('shop', { keepCam: true }); if (my !== navSeq) return; openShop(upgAffordable() ? 'upg' : 'decor'); }
}));
let storeSeenN = 0;
function refreshNavDots() {
  const t = now();
  const ready = S.trips.filter((x) => t >= x.end).length;
  const dot = (tab, n) => { const b = document.querySelector(`#nav button[data-tab="${tab}"]`); let d = b.querySelector('.dot'); if (n > 0) { if (!d) { d = document.createElement('span'); d.className = 'dot'; b.appendChild(d); } d.textContent = n; } else if (d) d.remove(); };
  dot('trips', ready + cvReady() + (S.cv.seen !== todayStr() && S.level >= 2 ? 1 : 0));
  const ua = upgAffordable(); storeSeenN = Math.min(storeSeenN, ua); dot('shop', ua - storeSeenN); // only upgrades you haven't looked at yet
  dot('reception', S.apps.filter((a) => !(S.appsSeen || []).includes(a.id)).length); // only new faces you haven't seen yet
}

/* ------------------------------------------------------------------ UI: bay sheet */
function jobRow(job, crew, bonus = 0) {
  const lock = job.l > S.level;
  return `<button class="row ${lock ? 'lock' : ''}" data-act="${lock ? '' : 'pickJob'}" data-a="${job.id}">
    <span class="ic">${ICON.wrench}</span>
    <span class="mid"><b>${esc(job.name)}</b> <span class="tag sk ${jobSkill(job).stat}">${jobSkill(job).stat === 'style' ? 'Custom' : 'Service'}${jobSkill(job).need ? ` · ${gradeOf(jobSkill(job).need)}+` : ''}</span><small>${lock ? `Unlocks at level ${job.l}` : esc(job.blurb)}</small></span>
    <span class="end"><span class="tag t">${fmtT(crew ? jobDuration(job, crew) : Math.round(job.t * speedMult()))}</span><span class="tag c">${fmt(crew ? jobPay(job, crew, bonus) : job.c)}</span><span class="tag x">+${crew ? jobXp(job, crew) : job.x} XP</span></span>
  </button>`;
}
// extra mechanics on a job that's already running: each one cuts the time left
function helperRow(i) {
  const j = S.bays[i].job, job = jobById(j.id), sk = jobSkill(job), on = j.helpers || [];
  const pool = freeCrew().filter((id) => id !== j.crew && !on.includes(id) && !isDeskCrew(id) && (crewDef(id) || {}).type !== 'desk');
  if (!on.length && !pool.length) return '';
  const rem = Math.max(0, (j.end - now()) / 1000), base = jobDuration(job, j.crew, on);
  const chip = (id, inJob) => { const d = crewDef(id), next = inJob ? on.filter((h) => h !== id) : [...on, id], r = rem * jobDuration(job, j.crew, next) / base;
    return `<button class="chip ${inJob ? 'on' : ''}" data-act="bayHelp" data-a="${id}" data-b="${i}"><span class="av" style="background:${d.color}">${esc(d.name[0])}</span>${esc(d.name.replace(/ ".*?"/, '').split(' ')[0])} <small>${inJob ? 'helping · tap to send back' : `${fmtT(r)} left with them`}</small></button>`; };
  const full = on.length >= sk.help;
  return `<div class="sec">Extra hands <span class="tag t">${on.length}/${sk.help}</span></div><div class="seat">${on.map((id) => chip(id, true)).join('')}${full ? '' : pool.map((id) => chip(id, false)).join('')}</div><p class="note">${full ? 'No more room around this car.' : `Free workers can jump in. Each one makes it faster.`}</p>`;
}
ACTS.bayHelp = (id, i) => {
  i = +i; const b = S.bays[i], j = b && b.job; if (!j || !j.crew) return;
  const job = jobById(j.id), on = j.helpers || (j.helpers = []), k = on.indexOf(id), rem = Math.max(0, j.end - now());
  if (rem <= 0) return;
  const before = jobDuration(job, j.crew, on);
  if (k >= 0) { on.splice(k, 1); if (j.auto) j.auto = j.auto.filter((h) => h !== id); (j.noAuto || (j.noAuto = [])).push(id); sendCrewHome(id); }
  else { if (on.length >= jobSkill(job).help || busyFor(id) || !S.crew.includes(id)) return; takeCrew(id); on.push(id); sendHelperToBay(id, i, on.length - 1); }
  const after = jobDuration(job, j.crew, on);
  j.end = now() + rem * after / before;
  if (k < 0) showHelpCut(i, (rem - rem * after / before) / 1000);
  AU.click(); if (k < 0) { AU.tone(880, 0.08, 'triangle', 0.06); toast(`${crewDef(id).name.replace(/ ".*?"/, '').split(' ')[0]} is helping in Bay ${i + 1}. ${fmtT((rem - rem * after / before) / 1000)} faster.`, 'good'); }
  renderSheet(); saveSoon();
};
let bayCtx = { i: 0, crew: null };
function openBay(i) {
  const j = S.bays[i].job;
  if (j) {
    camFocus(new THREE.Vector3(BAYS3D[i].x, 0, BAY_Z), 1.5);
    openSheet(`Bay ${i + 1}`, () => {
      const jj = S.bays[i].job; if (!jj) return '<div class="empty">Done!</div>';
      if (!jj.crew && now() < jj.end) return diyBayView(i);
      const job = jobById(jj.id), c = crewDef(jj.crew), rem = (jj.end - now()) / 1000, j = jj;
      const cost = Math.max(1, Math.ceil(rem / (perk(3) ? 1500 : 900)));
      return `<div class="row"><span class="ic">${ICON.wrench}</span><span class="mid"><b>${esc(job.name)}</b><small>${c ? `${esc(c.name)} is on it` : 'You did this one by hand'}${(j.helpers || []).length ? ` with ${j.helpers.map((h) => esc(crewDef(h).name)).join(' and ')}` : ''}${j.bonus ? ' · +30% tip' : ''}</small><div class="progress"><b style="width:${clamp(((now() - j.start) / (j.end - j.start)) * 100, 0, 100)}%"></b></div></span><span class="end"><span class="tag t">${rem > 0 ? fmtT(rem) + ' left' : 'Done!'}</span><span class="tag c">${fmt(jobPay(job, j.crew, j.bonus))}</span></span></div>
      <div class="row"><span class="mid"><b>Keep doing ${esc(job.name)}</b><small>When this car leaves, the bay pulls in the next customer who wants the same job.</small></span><span class="end"><button class="btn sm ${S.bays[i].repeat === job.id ? 'gold' : 'ghost'}" data-act="bayRepeat" data-a="${job.id}" data-b="${i}">${S.bays[i].repeat === job.id ? 'On' : 'Off'}</button></span></div>
      ${c && rem > 15 ? helperRow(i) : ''}
      ${rem > 0 ? `<button class="btn gold wide" data-act="rush" data-a="${i}">Rush now for <span class="tag g">${cost}</span></button>` : ''}`;
    });
    UI.live = true;
    return;
  }
  bayCtx = { i, crew: null };
  camFocus(new THREE.Vector3(BAYS3D[i].x, 0, BAY_Z), 1.4);
  openSheet(`Bay ${i + 1}: pick a job`, () => {
    const free = freeCrew().length;
    return `${orderRow()}
      ${free ? '' : '<p class="note">All your crew are busy, but you can do a job yourself.</p>'}<div class="sec">Jobs</div><div class="list">${nextLockOnly(JOBS).map((j) => jobRow(j, pickLead(j))).join('')}</div>`;
  });
}
ACTS.pickCrew = (id) => { bayCtx.crew = id; AU.click(); renderSheet(); };
// tap a job: choose who leads, who helps, or do it yourself
let jobCtx = null;
ACTS.pickJob = (id) => { const job = jobById(id); if (!job || job.l > S.level) return; jobCtx = { i: bayCtx.i, id, lead: pickLead(job), helpers: [] }; AU.click(); crewModal(); };
function crewChip(id, on, act, ok, note) { const d = crewDef(id); return `<button class="chip ${on ? 'on' : ''} ${ok ? '' : 'off'}" data-act="${ok ? act : ''}" data-a="${id}"><span class="av" style="background:${d.color}">${esc(d.name[0])}</span>${esc(d.name.replace(/ ".*?"/, ''))} <small>${note}</small></button>`; }
function crewModal() {
  const c = jobCtx, job = jobById(c.id), sk = jobSkill(job), free = freeCrew();
  const leads = free.map((id) => crewChip(id, id === c.lead, 'jobLead', canLead(id, job), `${gradeOf(statOf(id, sk.stat))} ${STAT_NAMES[sk.stat]}`)).join('');
  const helpers = free.filter((id) => id !== c.lead).map((id) => crewChip(id, c.helpers.includes(id), 'jobHelp', true, gradeOf(statOf(id, sk.stat)))).join('');
  const dur = c.lead ? jobDuration(job, c.lead, c.helpers) : 0;
  modal(`<h3>${esc(job.name)}</h3><p>${sk.stat === 'style' ? 'A custom job' : 'A service job'} that uses ${STAT_NAMES[sk.stat]}.${sk.need ? ` The lead needs ${gradeOf(sk.need)} or better.` : ''}</p>
  <div class="sec">Lead</div>${free.length ? `<div class="seat">${leads}</div>` : '<p class="note">Everyone is busy right now.</p>'}
  ${c.lead && free.length > 1 ? `<div class="sec">Helpers (up to ${sk.help})</div><div class="seat">${helpers}</div>` : ''}
  ${c.lead ? `<div class="res"><span>Time</span><span>${fmtT(dur)}</span><span>Pay</span><span>$${fmt(jobPay(job, c.lead))}</span><span>XP</span><span>+${jobXp(job, c.lead)}</span></div>` : ''}
  <div class="acts"><button class="btn ghost" data-act="diyStart">Do it yourself</button><button class="btn gold" data-act="jobGo" ${c.lead ? '' : 'disabled'}>Assign</button></div>`);
}
ACTS.jobLead = (id) => { if (!jobCtx) return; jobCtx.lead = id; jobCtx.helpers = jobCtx.helpers.filter((h) => h !== id); AU.click(); crewModal(); };
ACTS.jobHelp = (id) => { if (!jobCtx) return; const k = jobCtx.helpers.indexOf(id); if (k >= 0) jobCtx.helpers.splice(k, 1); else { if (jobCtx.helpers.length >= jobSkill(jobById(jobCtx.id)).help) { toast(`Only ${jobSkill(jobById(jobCtx.id)).help} helper${jobSkill(jobById(jobCtx.id)).help === 1 ? '' : 's'} fit on this job`); return; } jobCtx.helpers.push(id); } AU.click(); crewModal(); };
/* ---- do it yourself: short tap games that move the job along */
const DIY_KIND = { tires: 'nuts', oil: 'pour', fresh: 'scrub', wash: 'scrub', detail: 'scrub', paint: 'spray', brakes: 'bolts', exhaust: 'bolts', turbo: 'torque', rebuild: 'torque', jet: 'torque', hybrid: 'torque', restore: 'spray', biturbo: 'torque', rocket: 'torque' };
const diyRounds = (job) => (job.id === 'tires' ? 4 : ['scrub', 'spray', 'pour'].includes(DIY_KIND[job.id]) ? 1 : clamp(Math.round(Math.sqrt(job.t) / 2.5), 1, DIY_KIND[job.id] === 'bolts' ? 4 : DIY_KIND[job.id] === 'torque' ? 3 : 6));
const diyStep = (job) => 1 / diyRounds(job);
const DIY = { el: null, i: -1, round: null };
ACTS.diyStart = () => { const c = jobCtx; if (!c) return; if (c.curb) { const k = c.curb; jobCtx = null; ACTS.curbDiy(k); return; } if (startJob(c.i, jobById(c.id), { diy: true })) { closeModal(); closeSheet(); jobCtx = null; diyOpen(c.i); } };
ACTS.diyPlay = (i) => { closeSheet(); diyOpen(+i); };
function handTo(i, id) {
  const j = S.bays[i] && S.bays[i].job; if (!j || j.crew) return false; const job = jobById(j.id);
  if (!canLead(id, job) || busyFor(id)) { toast(`${crewDef(id).name.split(' ')[0]} can't lead this one.`, 'bad'); return false; }
  takeCrew(id);
  const left = 1 - j.diy, dur = jobDuration(job, id);
  j.crew = id; j.start = now() - dur * 1000 * j.diy; j.end = now() + dur * 1000 * left; delete j.diy;
  sendCrewToBay(id, i); AU.click(); toast(`${crewDef(id).name.split(' ')[0]} took over. ${fmtT(dur * left)} to go.`, 'good'); saveSoon(); return true;
}
ACTS.diyHand = (id, i) => { const bi = i != null ? +i : DIY.i; if (handTo(bi, id)) { diyClose(); closeSheet(); } };
function handChips(i) {
  const j = S.bays[i].job, job = jobById(j.id), free = freeCrew();
  if (!free.length) return '<p class="note">Nobody is free to take over right now.</p>';
  return `<div class="seat">${free.map((id) => { const ok = canLead(id, job); return crewChip(id, false, 'diyHand', ok, ok ? `${fmtT(jobDuration(job, id) * (1 - j.diy))} to finish` : `needs ${gradeOf(jobSkill(job).need)}`).replace('data-a=', `data-b="${i}" data-a=`); }).join('')}</div>`;
}
function diyBayView(i) {
  const j = S.bays[i].job, job = jobById(j.id), pct = Math.floor(j.diy * 100);
  return `<div class="row sel"><span class="ic">${ICON.wrench}</span><span class="mid"><b>${esc(job.name)}: you're doing this one</b><small>${pct}% done · pays $${fmt(jobPay(job, null, j.bonus))}</small><div class="progress"><b style="width:${pct}%"></b></div></span></div>
  <div class="acts"><button class="btn gold" data-act="diyPlay" data-a="${i}">Keep going</button></div>
  <div class="sec">Hand it to a worker</div>${handChips(i)}`;
}
function diyOpen(i) {
  const j = S.bays[i] && S.bays[i].job; if (!j || j.crew) return;
  DIY.i = i;
  if (!DIY.el) { DIY.el = document.createElement('div'); DIY.el.id = 'diy'; document.body.appendChild(DIY.el); }
  DIY.el.hidden = false;
  camFocus(new THREE.Vector3(BAYS3D[i].x, 0, BAY_Z), 1.6);
  diyRound();
}
function diyClose() { if (DIY.el) { DIY.el.hidden = true; DIY.el.innerHTML = ''; } if (DIY.round && DIY.round.stop) DIY.round.stop(); DIY.round = null; DIY.i = -1; saveSoon(); }
ACTS.diyClose = () => { AU.click(); diyClose(); };
function diyFrame(job, j, hint) {
  const pct = Math.floor(j.diy * 100), n = diyRounds(job), done = Math.round(j.diy * n);
  DIY.el.innerHTML = `<div class="dtop"><b>${esc(job.name)}</b><span class="dpct">${pct}%</span><button class="iconbtn" data-act="diyClose" aria-label="Pause">✕</button></div>
  <div class="dbar"><b style="width:${pct}%"></b></div><div class="dsub">${job.id === 'tires' ? `Wheel ${Math.min(4, done + 1)} of 4` : `Step ${Math.min(n, done + 1)} of ${n}`}</div>
  <div class="dstage"></div><div class="dhint">${hint}</div>
  <div class="dfoot">${freeCrew().some((id) => canLead(id, job)) ? `<div class="sec">Hand off</div>${handChips(DIY.i)}` : ''}</div>`;
  bindActions(DIY.el);
  return DIY.el.querySelector('.dstage');
}
function diyRound() {
  const i = DIY.i, j = S.bays[i] && S.bays[i].job; if (!j || j.crew) { diyClose(); return; }
  const job = jobById(j.id), kind = DIY_KIND[job.id] || 'bolts';
  const done = () => {
    const n = diyRounds(job); j.diy = Math.min(1, (Math.floor(j.diy * n + 1e-6) + 1) / n); AU.coin(); buzz(15);
    if (j.diy >= 0.999) { j.diy = 1; j.end = now(); diyClose(); toast(`${job.name} done! Your cash waits by the bay.`, 'good'); AU.levelUp(); saveSoon(); return; }
    saveSoon(); setTimeout(() => DIY.i === i && diyRound(), 450);
  };
  if (DIY.round && DIY.round.stop) DIY.round.stop();
  DIY.round = DIY_GAMES[kind](job, j, done);
}
const svgEl = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
/* ---- shared pieces for the hands-on jobs. Particle sprites are from Kenney's Particle Pack (CC0), tinted in fx/ */
const FXI = {};
const fxImg = (n) => FXI[n] || (FXI[n] = Object.assign(new Image(), { src: 'fx/' + n + '.png' }));
['dirt1', 'dirt2', 'dirt3', 'foam1', 'foam2', 'bubble', 'sparkle', 'glint', 'drop'].forEach(fxImg);
const fxReady = (n) => { const im = fxImg(n); return im.complete && im.naturalWidth > 0 ? im : null; };
function diyPhase(j, frac, label, hint) { // move the bar part of the way through a job that has stages
  j.diy = Math.max(j.diy, Math.min(0.97, frac));
  const el = DIY.el; if (!el) return;
  const pct = Math.floor(j.diy * 100);
  const b = el.querySelector('.dbar b'); if (b) b.style.width = pct + '%';
  const p = el.querySelector('.dpct'); if (p) p.textContent = pct + '%';
  if (label != null) { const s = el.querySelector('.dsub'); if (s) s.textContent = label; }
  if (hint != null) { const h = el.querySelector('.dhint'); if (h) h.textContent = hint; }
}
// a side view of a car, drawn into a 600x300 canvas. Returns the body outline for clipping
const CAR_BODY = new Path2D('M40 212 L48 172 Q56 148 98 142 L198 94 Q222 82 262 82 L380 82 Q412 82 436 104 L490 146 Q548 152 560 182 L564 212 Q564 226 550 226 L54 226 Q40 226 40 212 Z');
const CAR_WIN1 = new Path2D('M214 104 L264 94 L308 94 L308 140 L192 142 Z');
const CAR_WIN2 = new Path2D('M322 94 L376 94 Q398 94 414 110 L446 140 L322 140 Z');
function shade(hex, k) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; const f = (v) => clamp(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255); return `rgb(${f(r)},${f(g)},${f(b)})`; }
function drawCarBody(g, color) {
  g.save();
  const gr = g.createLinearGradient(0, 82, 0, 226); gr.addColorStop(0, shade(color, 0.28)); gr.addColorStop(0.45, color); gr.addColorStop(1, shade(color, -0.35));
  g.fillStyle = gr; g.fill(CAR_BODY);
  g.clip(CAR_BODY);
  g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(40, 150, 530, 7); // a shine line down the side
  g.strokeStyle = shade(color, -0.45); g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(316, 96); g.lineTo(316, 218); g.moveTo(186, 146); g.lineTo(186, 218); g.stroke(); // door gaps
  g.fillStyle = shade(color, -0.4); g.fillRect(272, 160, 26, 6); g.fillRect(386, 160, 26, 6); // handles
  g.restore();
  g.fillStyle = '#ffe9a8'; g.beginPath(); g.ellipse(548, 176, 12, 8, 0, 0, 7); g.fill(); // headlight
  g.fillStyle = '#e8463a'; g.fillRect(42, 168, 12, 16); // taillight
  g.fillStyle = '#2a2f38'; g.fillRect(40, 208, 524, 10); // rocker strip
}
function drawCarGlass(g) {
  for (const w of [CAR_WIN1, CAR_WIN2]) {
    const gr = g.createLinearGradient(0, 94, 0, 142); gr.addColorStop(0, '#9fd2f5'); gr.addColorStop(1, '#3b6d93');
    g.fillStyle = gr; g.fill(w); g.strokeStyle = '#1f2633'; g.lineWidth = 3; g.stroke(w);
  }
  g.save(); g.clip(CAR_WIN1); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(230, 94); g.lineTo(250, 94); g.lineTo(220, 142); g.lineTo(200, 142); g.fill(); g.restore();
}
function drawWheel(g, x, y, r, spin = 0, rim = '#c9d0d8') {
  g.save(); g.translate(x, y);
  g.fillStyle = '#1b1e24'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  g.strokeStyle = '#2c3139'; g.lineWidth = 3; for (let k = 0; k < 18; k++) { const a = k * 0.349 + spin; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86); g.lineTo(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98); g.stroke(); }
  g.fillStyle = rim; g.beginPath(); g.arc(0, 0, r * 0.6, 0, 7); g.fill();
  g.fillStyle = '#8f98a3'; for (let k = 0; k < 5; k++) { g.save(); g.rotate(spin + k * 1.2566); g.fillRect(-r * 0.07, -r * 0.55, r * 0.14, r * 0.34); g.restore(); }
  g.fillStyle = '#6b7380'; g.beginPath(); g.arc(0, 0, r * 0.14, 0, 7); g.fill();
  g.restore();
}
function drawWholeCar(g, color) {
  g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(302, 266, 270, 16, 0, 0, 7); g.fill();
  drawCarBody(g, color); drawCarGlass(g);
  g.fillStyle = '#16191e'; for (const x of [150, 460]) { g.beginPath(); g.arc(x, 226, 52, Math.PI, 0); g.fill(); }
  drawWheel(g, 150, 226, 44); drawWheel(g, 460, 226, 44);
}
// a canvas sized for the stage that maps pointer positions into the 600x300 drawing
function stageCanvas(st, w = 600, h = 300) {
  const wrap = document.createElement('div'); wrap.className = 'dcan'; st.appendChild(wrap);
  const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; wrap.appendChild(c); return c; };
  const toLocal = (e) => { const r = wrap.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * w, ((e.clientY - r.top) / r.height) * h]; };
  return { wrap, mk, toLocal };
}
// which cells of a grid fall on the car body, so a stage can tell when the whole car is covered
function bodyCells(g, step = 25) {
  const cells = [];
  for (let y = step / 2; y < 300; y += step) for (let x = step / 2; x < 600; x += step) if (g.isPointInPath(CAR_BODY, x, y)) cells.push([x, y]);
  return cells;
}
function sparkleBurst(parts, x0, x1, y0, y1, n) { for (let k = 0; k < n; k++) parts.push({ k: 'spark', x: rand(x0, x1), y: rand(y0, y1), vx: 0, vy: 0, life: 0, max: rand(0.5, 1.1), s: rand(22, 48), d: rand(0, 0.6) }); }
function drawParts(g, parts, dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    if (p.d > 0) { p.d -= dt; continue; }
    p.life += dt; if (p.life > p.max) { parts.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt;
    const t = p.life / p.max;
    if (p.k === 'drop') { const im = fxReady('drop'); g.globalAlpha = 1 - t; if (im) g.drawImage(im, p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); else { g.fillStyle = '#bfe4ff'; g.beginPath(); g.arc(p.x, p.y, p.s / 6, 0, 7); g.fill(); } }
    else if (p.k === 'bubble') { const im = fxReady('bubble'); const s = p.s * (0.6 + t * 0.6); g.globalAlpha = t > 0.85 ? (1 - t) * 6 : 0.9; if (im) g.drawImage(im, p.x - s / 2, p.y - s / 2, s, s); }
    else if (p.k === 'spark') { const im = fxReady('sparkle'); const s = p.s * Math.sin(t * Math.PI); g.globalAlpha = 1; if (im) g.drawImage(im, p.x - s / 2, p.y - s / 2, s, s); else { g.fillStyle = '#fff'; g.fillRect(p.x - s / 8, p.y - 1, s / 4, 2); } }
    else if (p.k === 'crumb') { g.globalAlpha = 1; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.s, 0, 7); g.fill(); }
    else if (p.k === 'mist') { g.globalAlpha = (1 - t) * 0.5; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.s * (0.5 + t), 0, 7); g.fill(); }
  }
  g.globalAlpha = 1;
}
// the tool that follows your finger
function drawTool(g, kind, x, y, on, t) {
  g.save(); g.translate(x, y);
  if (kind === 'hose') { g.rotate(-0.5); g.fillStyle = '#ff5a36'; g.fillRect(-8, 6, 16, 34); g.fillStyle = '#3a4250'; g.fillRect(-10, -18, 20, 26); g.fillStyle = '#9aa3ad'; g.fillRect(-4, -34, 8, 18); if (on) { g.fillStyle = 'rgba(190,228,255,.6)'; g.beginPath(); g.moveTo(-3, -34); g.lineTo(-22, -80); g.lineTo(22, -80); g.lineTo(3, -34); g.fill(); } }
  else if (kind === 'foam') { g.rotate(-0.4); g.fillStyle = '#2d6cdf'; g.beginPath(); g.ellipse(0, 0, 18, 26, 0, 0, 7); g.fill(); g.fillStyle = '#e3e7ec'; g.fillRect(-5, -40, 10, 18); g.fillStyle = '#1f2633'; g.fillRect(-6, 22, 12, 22); }
  else if (kind === 'sponge') { g.rotate(Math.sin(t * 18) * (on ? 0.25 : 0)); g.fillStyle = '#ffd23f'; g.strokeStyle = '#c99a00'; g.lineWidth = 3; g.beginPath(); g.roundRect(-30, -18, 60, 36, 10); g.fill(); g.stroke(); g.fillStyle = 'rgba(201,154,0,.5)'; for (let k = 0; k < 7; k++) { g.beginPath(); g.arc(-20 + k * 7, (k % 2 ? -6 : 6), 2.5, 0, 7); g.fill(); } }
  else if (kind === 'cloth') { g.rotate(t * (on ? 6 : 0)); g.fillStyle = '#ff7ab8'; g.beginPath(); g.ellipse(0, 0, 30, 24, 0.3, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 14, 0, 4); g.stroke(); }
  else if (kind === 'can') { g.rotate(-0.3); g.fillStyle = '#e3e7ec'; g.beginPath(); g.roundRect(-14, -10, 28, 52, 6); g.fill(); g.fillStyle = '#ff5a36'; g.fillRect(-14, 4, 28, 14); g.fillStyle = '#1f2633'; g.fillRect(-5, -20, 10, 10); }
  else if (kind === 'vac') { g.fillStyle = '#3a4250'; g.beginPath(); g.roundRect(-10, -6, 20, 70, 8); g.fill(); g.fillStyle = '#1f2633'; g.beginPath(); g.roundRect(-22, -14, 44, 14, 5); g.fill(); if (on) { g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(0, -10, 18 + ((t * 60 + k * 10) % 30), Math.PI * 1.15, Math.PI * 1.85); g.stroke(); } } }
  g.restore();
}

/* ---- car wash and detail: spray off the mud, soap it, scrub, rinse, (wax), shine */
function washGame(job, j, done, detail) {
  const stages = [
    { tool: 'hose', label: 'Spray off the mud', hint: 'Swipe the hose over the car', need: 0.8 },
    { tool: 'foam', label: 'Soap it up', hint: 'Swipe to cover it in foam', need: 0.85 },
    { tool: 'sponge', label: 'Scrub', hint: 'Scrub the foam all over', need: 0.85 },
    { tool: 'hose', label: 'Rinse', hint: 'Rinse the soap off', need: 0.9 },
    ...(detail ? [{ tool: 'cloth', label: 'Wax and buff', hint: 'Rub in circles to make it shine', need: 0.8 }] : []),
  ];
  const st = diyFrame(job, j, stages[0].hint);
  const C = stageCanvas(st);
  const base = C.mk(), dirt = C.mk(), foam = C.mk(), fx = C.mk();
  const gb = base.getContext('2d'), gd = dirt.getContext('2d'), gf = foam.getContext('2d'), gx = fx.getContext('2d');
  const color = j.paint || '#5b8def';
  drawWholeCar(gb, color);
  const cells = bodyCells(gb), cov = new Uint8Array(cells.length);
  // mud: Kenney dirt sprites splattered over the body (plain blobs until the sprites load)
  const splat = () => {
    gd.save(); gd.clip(CAR_BODY);
    for (let k = 0; k < 46; k++) {
      const im = fxReady(pick(['dirt1', 'dirt2', 'dirt3'])), x = rand(50, 560), y = rand(110 + (x < 200 || x > 440 ? 40 : 0), 225), s = rand(70, 150) * (y > 180 ? 1.2 : 0.8);
      if (im) { gd.globalAlpha = rand(0.55, 0.95); gd.drawImage(im, x - s / 2, y - s / 2, s, s); }
      else { gd.globalAlpha = 0.6; gd.fillStyle = '#6e5a45'; gd.beginPath(); gd.arc(x, y, s / 4, 0, 7); gd.fill(); }
    }
    gd.globalAlpha = 0.35; gd.fillStyle = '#7a6248'; gd.fillRect(40, 180, 530, 50); // road grime along the bottom
    gd.restore(); gd.globalAlpha = 1;
  };
  if (job.id === 'fresh') splat(); else setTimeout(splat, fxReady('dirt3') ? 0 : 250);
  let si = 0, ptr = null, down = false, raf = 0, last = performance.now(), T = 0, finished = false;
  const parts = [];
  const mark = (x, y, r) => { let n = 0; for (let k = 0; k < cells.length; k++) { if (cov[k]) { n++; continue; } const dx = cells[k][0] - x, dy = cells[k][1] - y; if (dx * dx + dy * dy < r * r) { cov[k] = 1; n++; } } return n / cells.length; };
  const brush = (x, y, px, py) => {
    const s = stages[si]; if (!s || finished) return;
    const steps = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / 10));
    let c = 0;
    for (let q = 1; q <= steps; q++) {
      const bx = px + ((x - px) * q) / steps, by = py + ((y - py) * q) / steps;
      if (s.tool === 'hose') {
        const tx = bx, ty = by - 70; // the spray lands a little above your finger, so you can see it
        gd.save(); gd.globalCompositeOperation = 'destination-out'; gd.globalAlpha = si === 0 ? 0.18 : 0.6; gd.beginPath(); gd.arc(tx, ty, 34, 0, 7); gd.fill();
        if (Math.random() < 0.25) { gd.globalAlpha = 0.5; gd.fillRect(tx + rand(-20, 20), ty, 5, rand(30, 70)); } gd.restore(); // drips running down
        if (si > 0) { gf.save(); gf.globalCompositeOperation = 'destination-out'; gf.globalAlpha = 0.55; gf.beginPath(); gf.arc(tx, ty, 38, 0, 7); gf.fill(); gf.restore(); }
        c = mark(tx, ty, 38);
        if (Math.random() < 0.7) for (let k = 0; k < 2; k++) parts.push({ k: 'drop', x: tx + rand(-20, 20), y: ty + rand(-10, 10), vx: rand(-90, 90), vy: rand(-140, 20), g: 600, life: 0, max: rand(0.4, 0.8), s: rand(10, 20), d: 0 });
      } else if (s.tool === 'foam') {
        const im = fxReady(pick(['foam1', 'foam2']));
        gf.save(); gf.clip(CAR_BODY); if (im) { const sz = rand(70, 110); gf.globalAlpha = 0.85; gf.drawImage(im, bx - sz / 2, by - sz / 2, sz, sz); } else { gf.fillStyle = 'rgba(255,255,255,.85)'; gf.beginPath(); gf.arc(bx, by, 30, 0, 7); gf.fill(); } gf.restore();
        c = mark(bx, by, 36);
        if (Math.random() < 0.3) parts.push({ k: 'bubble', x: bx + rand(-30, 30), y: by + rand(-20, 20), vx: rand(-20, 20), vy: rand(-50, -15), life: 0, max: rand(0.6, 1.2), s: rand(14, 28), d: 0 });
      } else if (s.tool === 'sponge') {
        gd.save(); gd.globalCompositeOperation = 'destination-out'; gd.beginPath(); gd.arc(bx, by, 36, 0, 7); gd.fill(); gd.restore();
        const im = fxReady('foam1'); if (im && Math.random() < 0.4) { gf.save(); gf.clip(CAR_BODY); gf.globalAlpha = 0.5; gf.translate(bx, by); gf.rotate(rand(0, 6)); gf.drawImage(im, -40, -40, 80, 80); gf.restore(); }
        c = mark(bx, by, 36);
        if (Math.random() < 0.35) parts.push({ k: 'bubble', x: bx + rand(-25, 25), y: by + rand(-15, 15), vx: rand(-30, 30), vy: rand(-60, -20), life: 0, max: rand(0.5, 1), s: rand(12, 24), d: 0 });
      } else if (s.tool === 'cloth') {
        c = mark(bx, by, 34);
        if (Math.random() < 0.18) { const im = fxReady('glint'); if (im) { gb.save(); gb.clip(CAR_BODY); gb.globalAlpha = 0.25; gb.globalCompositeOperation = 'lighter'; gb.drawImage(im, bx - 30, by - 30, 60, 60); gb.restore(); } }
      }
    }
    if (Math.random() < 0.3) AU.noise(0.07, 0.04, s.tool === 'hose' ? 3600 : s.tool === 'sponge' ? 1400 : 2400);
    if (c >= s.need) nextStage();
  };
  const nextStage = () => {
    const s = stages[si]; si++; cov.fill(0); AU.tone(1200 + si * 120, 0.08, 'sine', 0.07); buzz(12);
    if (s.tool === 'hose' && si === 1) { gd.save(); gd.globalAlpha = 0.5; gd.globalCompositeOperation = 'destination-out'; gd.fillRect(0, 0, 600, 300); gd.restore(); } // the mud is half gone after the first spray
    if (si >= stages.length) return finish();
    if (stages[si].label === 'Rinse') { gd.clearRect(0, 0, 600, 300); }
    diyPhase(j, si / (stages.length + 0.5), `Step ${si + 1} of ${stages.length}: ${stages[si].label}`, stages[si].hint);
  };
  const finish = () => {
    finished = true; gd.clearRect(0, 0, 600, 300);
    let a = 1; const fade = () => { a -= 0.08; gf.globalCompositeOperation = 'destination-out'; gf.globalAlpha = 0.2; gf.fillRect(0, 0, 600, 300); gf.globalAlpha = 1; gf.globalCompositeOperation = 'source-over'; if (a > 0) setTimeout(fade, 40); else gf.clearRect(0, 0, 600, 300); };
    fade();
    // a shine sweeps across the car and it sparkles
    let sx = 0; const sweep = () => { sx += 24; gb.clearRect(0, 0, 600, 300); drawWholeCar(gb, color); gb.save(); gb.clip(CAR_BODY); const gr = gb.createLinearGradient(sx - 80, 0, sx + 20, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gb.fillStyle = gr; gb.fillRect(0, 0, 600, 300); gb.restore(); if (sx < 720) requestAnimationFrame(sweep); else { gb.clearRect(0, 0, 600, 300); drawWholeCar(gb, color); } };
    sweep();
    sparkleBurst(parts, 60, 560, 90, 220, 26);
    diyPhase(j, 0.97, 'Squeaky clean!', 'Squeaky clean!');
    AU.tone(1568, 0.1, 'sine', 0.08); AU.tone(2093, 0.18, 'sine', 0.07, 0.1); AU.tone(2637, 0.25, 'sine', 0.06, 0.2);
    setTimeout(done, 1500);
  };
  const loop = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000); last = t; T += dt;
    gx.clearRect(0, 0, 600, 300);
    drawParts(gx, parts, dt);
    if (ptr && !finished) {
      const s = stages[si];
      if (s && s.tool === 'hose' && down) for (let k = 0; k < 2; k++) parts.push({ k: 'mist', x: ptr[0] + rand(-12, 12), y: ptr[1] - 70 + rand(-12, 12), vx: rand(-40, 40), vy: rand(-30, 30), life: 0, max: 0.4, s: rand(8, 16), c: '#d9f0ff', d: 0 });
      if (s) drawTool(gx, s.tool, ptr[0], ptr[1] + (s.tool === 'hose' ? 10 : 0), down, T);
    }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  let px = 0, py = 0;
  C.wrap.addEventListener('pointerdown', (e) => { e.preventDefault(); try { C.wrap.setPointerCapture(e.pointerId); } catch (_) {} down = true; [px, py] = C.toLocal(e); ptr = [px, py]; brush(px, py, px, py); });
  C.wrap.addEventListener('pointermove', (e) => { const [x, y] = C.toLocal(e); ptr = [x, y]; if (down) { brush(x, y, px, py); px = x; py = y; } });
  const up = () => { down = false; }; C.wrap.addEventListener('pointerup', up); C.wrap.addEventListener('pointercancel', up);
  diyPhase(j, 0.02, `Step 1 of ${stages.length}: ${stages[0].label}`);
  return { stop: () => cancelAnimationFrame(raf) };
}

/* ---- paint job: the car comes in grey primer, you spray the new color on, then a clear coat shines it */
function paintGame(job, j, done) {
  const st = diyFrame(job, j, 'Swipe to spray the new color');
  const C = stageCanvas(st);
  const base = C.mk(), coat = C.mk(), top = C.mk(), fx = C.mk();
  const gb = base.getContext('2d'), gc = coat.getContext('2d'), gt = top.getContext('2d'), gx = fx.getContext('2d');
  const color = j.paint && j.paint !== '#9aa3ad' ? j.paint : pick(['#e84a3c', '#5b8def', '#3fae49', '#8b5cf6', '#ff5fa2']);
  drawWholeCar(gb, '#a7adb5');
  // masking tape over the glass so the paint only lands on the body
  drawCarGlass(gt); gt.save(); gt.globalAlpha = 0.9; gt.strokeStyle = '#e9d9a6'; gt.lineWidth = 7; gt.stroke(CAR_WIN1); gt.stroke(CAR_WIN2); gt.restore();
  const cells = bodyCells(gb), cov = new Uint8Array(cells.length);
  let ptr = null, down = false, raf = 0, last = performance.now(), T = 0, finished = false, px = 0, py = 0, stage = 0;
  const parts = [];
  const spray = (x, y) => {
    if (finished) return;
    const tx = x, ty = y - 60;
    gc.save(); gc.clip(CAR_BODY);
    const gr = gc.createRadialGradient(tx, ty, 0, tx, ty, 44); gr.addColorStop(0, color); gr.addColorStop(0.7, color); gr.addColorStop(1, 'rgba(0,0,0,0)');
    gc.globalAlpha = 0.5; gc.fillStyle = gr; gc.beginPath(); gc.arc(tx, ty, 44, 0, 7); gc.fill(); gc.restore();
    for (let k = 0; k < 3; k++) parts.push({ k: 'mist', x: tx + rand(-30, 30), y: ty + rand(-30, 30), vx: rand(-30, 30), vy: rand(-30, 30), life: 0, max: 0.35, s: rand(4, 9), c: color, d: 0 });
    let n = 0; for (let k = 0; k < cells.length; k++) { if (!cov[k]) { const dx = cells[k][0] - tx, dy = cells[k][1] - ty; if (dx * dx + dy * dy < 40 * 40) cov[k] = 1; } n += cov[k]; }
    if (Math.random() < 0.4) AU.noise(0.08, 0.05, 5200);
    diyPhase(j, 0.05 + (n / cells.length) * 0.75);
    if (n / cells.length >= 0.9 && stage === 0) {
      stage = 1; finished = true;
      // fill any gaps, peel the tape, and a clear coat shine sweeps over
      gc.save(); gc.clip(CAR_BODY); gc.globalAlpha = 1; drawCarBody(gc, color); gc.restore();
      gt.clearRect(0, 0, 600, 300); drawCarGlass(gt);
      let sx = 0; const sweep = () => { sx += 22; gx.save(); gx.clip(CAR_BODY); const g2 = gx.createLinearGradient(sx - 90, 0, sx + 10, 0); g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(0.5, 'rgba(255,255,255,.6)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); gx.fillStyle = g2; gx.fillRect(0, 0, 600, 300); gx.restore(); if (sx < 720) requestAnimationFrame(sweep); };
      setTimeout(sweep, 200); sparkleBurst(parts, 60, 560, 90, 220, 22);
      diyPhase(j, 0.97, 'Clear coat on. Looking sharp!', 'Looking sharp!');
      AU.tone(1568, 0.1, 'sine', 0.08); AU.tone(2093, 0.18, 'sine', 0.07, 0.1);
      setTimeout(done, 1500);
    }
  };
  const loop = (t) => { const dt = Math.min(0.05, (t - last) / 1000); last = t; T += dt; gx.clearRect(0, 0, 600, 300); drawParts(gx, parts, dt); if (ptr && !finished) drawTool(gx, 'can', ptr[0], ptr[1], down, T); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  C.wrap.addEventListener('pointerdown', (e) => { e.preventDefault(); try { C.wrap.setPointerCapture(e.pointerId); } catch (_) {} down = true; [px, py] = C.toLocal(e); ptr = [px, py]; spray(px, py); });
  C.wrap.addEventListener('pointermove', (e) => { const [x, y] = C.toLocal(e); ptr = [x, y]; if (down) { const n = Math.max(1, Math.ceil(Math.hypot(x - px, y - py) / 12)); for (let q = 1; q <= n; q++) spray(px + ((x - px) * q) / n, py + ((y - py) * q) / n); px = x; py = y; } });
  const up = () => { down = false; }; C.wrap.addEventListener('pointerup', up); C.wrap.addEventListener('pointercancel', up);
  diyPhase(j, 0.03, 'Spray the whole body');
  return { stop: () => cancelAnimationFrame(raf) };
}

/* ---- air freshener: vacuum the crumbs out, then hang a fresh tree on the mirror */
function freshGame(job, j, done) {
  const st = diyFrame(job, j, 'Move the vacuum over the crumbs');
  const C = stageCanvas(st, 600, 360);
  const base = C.mk(), fx = C.mk();
  C.wrap.style.aspectRatio = '600/360';
  const gb = base.getContext('2d'), gx = fx.getContext('2d');
  // the inside of the car seen from above: two front seats, a back bench and floor mats
  const seat = (x, y, w, h) => { gb.fillStyle = '#4a3f5c'; gb.beginPath(); gb.roundRect(x, y, w, h, 18); gb.fill(); gb.fillStyle = '#5c4f72'; gb.beginPath(); gb.roundRect(x + 10, y + 10, w - 20, h * 0.55, 12); gb.fill(); };
  gb.fillStyle = '#2b2f38'; gb.beginPath(); gb.roundRect(20, 10, 560, 340, 40); gb.fill();
  gb.fillStyle = '#3a3f4b'; gb.beginPath(); gb.roundRect(36, 26, 528, 308, 30); gb.fill();
  seat(70, 40, 150, 120); seat(380, 40, 150, 120); seat(70, 210, 460, 110);
  gb.fillStyle = '#23262e'; gb.fillRect(250, 40, 100, 120); // the console between the seats
  gb.fillStyle = '#1b1d22'; gb.beginPath(); gb.roundRect(262, 54, 76, 30, 8); gb.fill();
  gb.fillStyle = '#6b7380'; gb.fillRect(276, 12, 48, 10); // the mirror at the top
  const crumbs = [];
  const cols = ['#d9a441', '#b07a33', '#e8d27a', '#7a4b2a', '#f2efe6'];
  for (let k = 0; k < 70; k++) crumbs.push({ x: rand(60, 540), y: rand(40, 320), s: rand(2.5, 5.5), c: pick(cols), gone: false });
  for (let k = 0; k < 4; k++) crumbs.push({ x: rand(90, 500), y: rand(60, 300), s: 10, c: pick(['#ff5a36', '#2d6cdf', '#ffd23f']), gone: false, wrap: true, r: rand(0, 3) });
  let ptr = null, down = false, raf = 0, last = performance.now(), T = 0, stage = 0, treeY = -80, swing = 0;
  const parts = [];
  const loop = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000); last = t; T += dt;
    gx.clearRect(0, 0, 600, 360);
    let left = 0;
    for (const c of crumbs) {
      if (c.gone) continue;
      if (stage === 0 && ptr && down) { const dx = ptr[0] - c.x, dy = ptr[1] - 10 - c.y, d = Math.hypot(dx, dy); if (d < 70) { const f = (1 - d / 70) * 900 * dt; c.x += (dx / (d || 1)) * f; c.y += (dy / (d || 1)) * f; if (d < 14) { c.gone = true; if (Math.random() < 0.5) AU.tone(rand(900, 1500), 0.03, 'square', 0.03); continue; } } }
      left++;
      if (c.wrap) { gx.save(); gx.translate(c.x, c.y); gx.rotate(c.r); gx.fillStyle = c.c; gx.fillRect(-12, -7, 24, 14); gx.fillStyle = 'rgba(255,255,255,.6)'; gx.fillRect(-12, -2, 24, 3); gx.restore(); }
      else { gx.fillStyle = c.c; gx.beginPath(); gx.arc(c.x, c.y, c.s, 0, 7); gx.fill(); }
    }
    if (stage === 0) {
      diyPhase(j, 0.05 + (1 - left / crumbs.length) * 0.6);
      if (left === 0) { stage = 1; AU.tone(1300, 0.08, 'sine', 0.07); buzz(12); diyPhase(j, 0.7, 'Hang the new air freshener', 'Tap the mirror to hang the tree'); }
      if (ptr) drawTool(gx, 'vac', ptr[0], ptr[1], down, T);
      if (down && Math.random() < 0.5) AU.noise(0.06, 0.03, 700);
    } else {
      // the little tree drops onto the mirror and swings
      if (stage === 2) { treeY = Math.min(0, treeY + 260 * dt); swing += dt; }
      if (stage === 1) { gx.globalAlpha = 0.5 + Math.sin(T * 6) * 0.3; gx.strokeStyle = '#ffd23f'; gx.lineWidth = 4; gx.beginPath(); gx.arc(300, 18, 34, 0, 7); gx.stroke(); gx.globalAlpha = 1; }
      if (stage === 2) {
        gx.save(); gx.translate(300, 22 + treeY); gx.rotate(Math.sin(swing * 5) * 0.4 * Math.exp(-swing * 0.8));
        gx.strokeStyle = '#f2efe6'; gx.lineWidth = 2; gx.beginPath(); gx.moveTo(0, 0); gx.lineTo(0, 30); gx.stroke();
        gx.fillStyle = '#2f9e57'; gx.beginPath(); gx.moveTo(0, 26); gx.lineTo(22, 60); gx.lineTo(10, 60); gx.lineTo(26, 92); gx.lineTo(-26, 92); gx.lineTo(-10, 60); gx.lineTo(-22, 60); gx.closePath(); gx.fill();
        gx.fillStyle = '#7a4b2a'; gx.fillRect(-4, 92, 8, 10); gx.restore();
      }
    }
    drawParts(gx, parts, dt);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  C.wrap.addEventListener('pointerdown', (e) => {
    e.preventDefault(); try { C.wrap.setPointerCapture(e.pointerId); } catch (_) {} down = true; ptr = C.toLocal(e);
    if (stage === 1) { stage = 2; AU.boing(); buzz(10); sparkleBurst(parts, 250, 350, 20, 130, 10); diyPhase(j, 0.97, 'Smells like pine!', 'Smells like pine!'); setTimeout(done, 1500); }
  });
  C.wrap.addEventListener('pointermove', (e) => { ptr = C.toLocal(e); });
  const up = () => { down = false; }; C.wrap.addEventListener('pointerup', up); C.wrap.addEventListener('pointercancel', up);
  diyPhase(j, 0.03, 'Vacuum the inside');
  return { stop: () => cancelAnimationFrame(raf) };
}

/* ---- lug nuts and bolts: 5 nuts on each wheel. Tap a nut (or twist around it) to spin it off. The wheel only comes off once every nut is off */
function nutGame(job, j, done, part) {
  const wheel = part === 'wheel', n = diyRounds(job), at = Math.round(j.diy * n);
  const what = wheel ? 'lug nut' : 'bolt';
  const st = diyFrame(job, j, `Tap each ${what} to spin it off`);
  const svg = svgEl('svg', { viewBox: '-120 -120 240 240', class: 'nutsvg' }); st.appendChild(svg);
  if (wheel) { // which wheel you're on
    const corner = DIY.el.querySelector('.dsub'); if (corner) corner.textContent = `${['Front left', 'Front right', 'Back right', 'Back left'][at % 4]} wheel · ${at + 1} of 4`;
  }
  const hub = svgEl('g', {}); svg.appendChild(hub);
  const g = svgEl('g', { class: 'part' }); svg.appendChild(g);
  const tray = svgEl('g', {}); svg.appendChild(tray);
  const nuts = wheel ? [0, 1, 2, 3, 4].map((k) => [Math.sin(k * 1.2566) * 34, -Math.cos(k * 1.2566) * 34])
    : part === 'brake' ? [[-26, -50], [26, -50]] : part === 'pipe' ? [[-70, 0], [-70, 0.01], [70, 0], [70, 0.01]].map(([x, y], k) => [x, k % 2 ? 22 : -22]) : [[-48, -30], [48, -30], [-48, 30], [48, 30]];
  // what sits behind the part: the brake rotor and studs on a wheel hub
  if (wheel) {
    hub.appendChild(svgEl('circle', { r: 70, fill: '#5d646e' })); hub.appendChild(svgEl('circle', { r: 62, fill: '#7e8792' }));
    for (let k = 0; k < 18; k++) hub.appendChild(svgEl('circle', { r: 2.5, fill: '#5d646e', cx: Math.sin(k * 0.349) * 48, cy: -Math.cos(k * 0.349) * 48 }));
    hub.appendChild(svgEl('circle', { r: 22, fill: '#a7afb9' }));
    nuts.forEach(([x, y]) => hub.appendChild(svgEl('circle', { cx: x, cy: y, r: 4.5, fill: '#cfd5dc', stroke: '#5d646e', 'stroke-width': 1.5 })));
  }
  const drawPart = (fresh) => {
    g.innerHTML = '';
    if (wheel) {
      g.appendChild(svgEl('circle', { r: 92, fill: fresh ? '#1b1e24' : '#3a332c' }));
      for (let k = 0; k < 24; k++) g.appendChild(svgEl('rect', { x: -4, y: -97, width: 8, height: 15, rx: 2, fill: fresh ? '#2c3139' : '#4a4036', transform: `rotate(${k * 15})` }));
      g.appendChild(svgEl('circle', { r: 62, fill: fresh ? '#c9d0d8' : '#a39b90' })); g.appendChild(svgEl('circle', { r: 54, fill: fresh ? '#e1e6eb' : '#b8afa2' }));
      for (let k = 0; k < 5; k++) g.appendChild(svgEl('rect', { x: -7, y: -52, width: 14, height: 24, rx: 5, fill: fresh ? '#9aa3ad' : '#857d72', transform: `rotate(${k * 72 + 36})` }));
      g.appendChild(svgEl('circle', { r: 13, fill: fresh ? '#6b7380' : '#5d564d' }));
      if (!fresh) { g.appendChild(svgEl('path', { d: 'M-70 40 Q-40 70 10 64', stroke: '#6e5a45', 'stroke-width': 7, fill: 'none', 'stroke-linecap': 'round' })); g.appendChild(svgEl('path', { d: 'M30 -80 Q60 -60 70 -30', stroke: '#6e5a45', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' })); }
      else { g.appendChild(svgEl('path', { d: 'M-40 -70 Q-10 -84 24 -78', stroke: 'rgba(255,255,255,.25)', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' })); }
    } else if (part === 'brake') { // a caliper over a rotor
      g.appendChild(svgEl('circle', { r: 86, fill: fresh ? '#9aa3ad' : '#7a6a5a' })); g.appendChild(svgEl('circle', { r: 34, fill: fresh ? '#c9d0d8' : '#8d7f71' }));
      for (let k = 0; k < 12; k++) g.appendChild(svgEl('rect', { x: -2, y: -80, width: 4, height: 30, fill: fresh ? '#828a95' : '#5e5145', transform: `rotate(${k * 30})` }));
      g.appendChild(svgEl('rect', { x: -48, y: -76, width: 96, height: 44, rx: 14, fill: fresh ? '#e84a3c' : '#8a3a30' }));
    } else if (part === 'pipe') { // a muffler with two clamps
      g.appendChild(svgEl('rect', { x: -110, y: -12, width: 220, height: 24, fill: fresh ? '#b9c0c9' : '#6e5a48' }));
      g.appendChild(svgEl('rect', { x: -56, y: -44, width: 112, height: 88, rx: 40, fill: fresh ? '#d6dbe1' : '#7a6450' }));
      if (!fresh) g.appendChild(svgEl('path', { d: 'M-20 -30 q10 20 30 6', stroke: '#4e3f33', 'stroke-width': 5, fill: 'none' }));
      for (const x of [-70, 70]) g.appendChild(svgEl('rect', { x: x - 8, y: -26, width: 16, height: 52, rx: 4, fill: '#5a6370' }));
    } else {
      g.appendChild(svgEl('rect', { x: -78, y: -54, width: 156, height: 108, rx: 16, fill: fresh ? '#9aa3ad' : '#6d5a48' }));
      g.appendChild(svgEl('rect', { x: -60, y: -18, width: 120, height: 36, rx: 10, fill: fresh ? '#c9d0d8' : '#4e3f33' }));
    }
  };
  let phase = 'loose', left = 0;
  const trayNut = (k) => { const t = svgEl('polygon', { points: '0,-7 6,-3.5 6,3.5 0,7 -6,3.5 -6,-3.5', fill: '#e3e7ec', stroke: '#5a6370', 'stroke-width': 1.5, transform: `translate(${-50 + k * 25} 112)` }); tray.appendChild(t); };
  const putNuts = () => {
    left = nuts.length; tray.innerHTML = '';
    if (phase === 'tight') nuts.forEach((_, k) => trayNut(k));
    nuts.forEach(([x, y], k) => {
      const n = svgEl('g', { class: 'nut ' + (phase === 'loose' ? 'todo' : 'ready'), transform: `translate(${x} ${y})` });
      n.appendChild(svgEl('circle', { r: 19, fill: 'transparent' }));
      const poly = svgEl('polygon', { points: '0,-12 10.4,-6 10.4,6 0,12 -10.4,6 -10.4,-6', fill: phase === 'loose' ? '#e3e7ec' : '#ffcf3a', stroke: '#3a4250', 'stroke-width': 2.2 });
      if (phase === 'tight') poly.style.opacity = '0.35';
      n.appendChild(poly); n.appendChild(svgEl('circle', { r: 4, fill: phase === 'loose' ? '#9aa3ad' : '#c99a00' }));
      let spun = 0, lastA = null;
      const finishNut = () => {
        if (n.dataset.done) return; n.dataset.done = 1; AU.tool(toolLevel(), phase === 'loose' ? 'loosen' : 'tighten'); buzz(8);
        if (phase === 'loose') { n.classList.add('spinoff'); setTimeout(() => trayNut(nuts.length - left), 380); }
        else { poly.style.opacity = '1'; n.classList.add('spinon'); const tn = tray.lastChild; if (tn) tn.remove(); }
        if (--left === 0) setTimeout(next, 450);
      };
      n.addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); finishNut(); });
      // twisting a finger around the nut also spins it
      n.addEventListener('pointermove', (e) => { if (!e.buttons && e.pointerType !== 'touch') return; const r = n.getBoundingClientRect(), a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)); if (lastA != null) { let d = a - lastA; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; spun += Math.abs(d); poly.setAttribute('transform', `rotate(${(spun * 180) / Math.PI})`); if (spun > Math.PI) finishNut(); } lastA = a; });
      svg.appendChild(n);
    });
  };
  const next = () => {
    svg.querySelectorAll('.nut').forEach((x) => x.remove());
    if (phase === 'loose') {
      DIY.el.querySelector('.dhint').textContent = wheel ? 'All nuts off. Off comes the old tire!' : 'Bolts out. Swapping the part…';
      diyPhase(j, (at + 0.45) / n);
      g.classList.add(wheel ? 'rollout' : 'slideout'); AU.whoosh();
      setTimeout(() => { drawPart(true); g.classList.remove('rollout', 'slideout'); g.classList.add(wheel ? 'rollin' : 'slidein'); AU.clank(); setTimeout(() => { g.classList.remove('rollin', 'slidein'); phase = 'tight'; DIY.el.querySelector('.dhint').textContent = `Tap each ${what} to tighten it`; putNuts(); }, 620); }, 620);
    } else done();
  };
  drawPart(false); putNuts();
  return {};
}

/* ---- oil change: pull the drain plug, the old oil drains, hold to pour new oil up to the line, cap it */
function oilGame(job, j, done) {
  const st = diyFrame(job, j, 'Tap the drain plug to pull it');
  st.innerHTML = `<div class="oil"><div class="engine"><div class="cap"></div><div class="dip"><b></b><i></i></div><div class="bottle"><span></span></div><div class="stream"></div></div>
  <div class="pan"><div class="plug"></div><div class="drain"></div><div class="panfill"></div></div><button class="btn gold big holdbtn" hidden>Hold to pour</button></div>`;
  const q = (s) => st.querySelector(s);
  const plug = q('.plug'), drain = q('.drain'), panfill = q('.panfill'), dip = q('.dip b'), btn = q('.holdbtn'), bottle = q('.bottle'), stream = q('.stream'), cap = q('.cap');
  let stage = 0, lv = 0.12, holding = false, raf = 0, last = performance.now();
  dip.style.height = lv * 100 + '%';
  plug.addEventListener('pointerdown', (e) => {
    e.preventDefault(); if (stage !== 0) return; stage = 1; AU.ratchet(4); plug.classList.add('out'); buzz(8);
    setTimeout(() => { drain.classList.add('on'); AU.noise(1.6, 0.05, 500); }, 350);
    let k = 0; const t = setInterval(() => { k++; panfill.style.height = Math.min(70, k * 5) + '%'; lv = Math.max(0, 0.12 - k * 0.01); dip.style.height = lv * 100 + '%'; if (k >= 14) { clearInterval(t); drain.classList.remove('on'); plug.classList.remove('out'); AU.clank(); stage = 2; btn.hidden = false; cap.classList.add('open'); diyPhase(j, 0.35, 'Pour in the new oil', 'Hold to pour. It stops at the line'); } }, 120);
    diyPhase(j, 0.15, 'Draining the old oil', 'Draining the old oil…');
  });
  const loop = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (stage === 2 && holding) { lv = Math.min(0.8, lv + dt * 0.3); dip.style.height = lv * 100 + '%'; if (Math.random() < 0.3) AU.noise(0.05, 0.03, 900); diyPhase(j, 0.35 + (lv / 0.8) * 0.5); if (lv >= 0.8) { holding = false; stage = 3; btn.hidden = true; bottle.classList.remove('pour'); stream.classList.remove('on'); AU.tone(1300, 0.08, 'sine', 0.07); diyPhase(j, 0.88, 'Put the cap back on', 'Tap the cap to close it'); } }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  const down = (e) => { e.preventDefault(); if (stage !== 2) return; holding = true; btn.classList.add('on'); bottle.classList.add('pour'); stream.classList.add('on'); };
  const up = () => { holding = false; btn.classList.remove('on'); bottle.classList.remove('pour'); stream.classList.remove('on'); };
  btn.addEventListener('pointerdown', down); btn.addEventListener('pointerup', up); btn.addEventListener('pointerleave', up); btn.addEventListener('pointercancel', up);
  cap.addEventListener('pointerdown', (e) => { e.preventDefault(); if (stage !== 3) return; stage = 4; cap.classList.remove('open'); AU.ratchet(3); buzz(10); diyPhase(j, 0.97, 'Fresh oil. Engine is happy!', 'Fresh oil!'); setTimeout(done, 900); });
  diyPhase(j, 0.03, 'Drain the old oil');
  return { stop: () => cancelAnimationFrame(raf) };
}

/* ---- engine work: turn the ratchet around each bolt until it's snug. Twist around it or hold the button */
function crankGame(job, j, done) {
  const n = diyRounds(job), at = Math.round(j.diy * n);
  const st = diyFrame(job, j, 'Twist around the bolt, or hold the button');
  st.innerHTML = `<div class="crank"><svg viewBox="-120 -120 240 240"><circle r="104" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.2)" stroke-width="3" stroke-dasharray="8 10"/><g class="bolts"></g><g class="handle"><rect x="-9" y="-104" width="18" height="96" rx="8" fill="#9aa3ad" stroke="#1f2633" stroke-width="3"/><circle r="26" fill="#c9d0d8" stroke="#1f2633" stroke-width="3"/><circle r="9" fill="#5a6370"/><rect x="-14" y="-118" width="28" height="22" rx="8" fill="#ff5a36" stroke="#1f2633" stroke-width="3"/></g></svg><div class="ticks"><i></i><i></i><i></i></div><button class="btn gold big">Hold to crank</button></div>`;
  const handle = st.querySelector('.handle'), ticks = st.querySelectorAll('.ticks i'), btn = st.querySelector('.btn'), svg = st.querySelector('svg');
  const bolt = svgEl('polygon', { points: '0,-20 17.3,-10 17.3,10 0,20 -17.3,10 -17.3,-10', fill: '#e3e7ec', stroke: '#3a4250', 'stroke-width': 3 });
  st.querySelector('.bolts').appendChild(bolt);
  let ang = 0, turned = 0, hits = 0, holding = false, lastA = null, raf = 0, last = performance.now(), clickAt = 0;
  const NEED = Math.PI * 2;
  const add = (d) => {
    if (hits >= 3) return;
    ang += d; turned += Math.abs(d);
    handle.setAttribute('transform', `rotate(${(ang * 180) / Math.PI})`); bolt.setAttribute('transform', `rotate(${(ang * 180) / Math.PI})`);
    if (turned - clickAt > 0.5) { clickAt = turned; AU.ratchet(1); }
    diyPhase(j, (at + (hits + Math.min(1, turned / NEED)) / 3) / n);
    if (turned >= NEED) { ticks[hits].classList.add('on'); hits++; turned = 0; clickAt = 0; AU.clank(); buzz(10); bolt.setAttribute('fill', '#ffcf3a'); setTimeout(() => bolt.setAttribute('fill', '#e3e7ec'), 300); if (hits >= 3) { cancelAnimationFrame(raf); setTimeout(done, 350); } }
  };
  const loop = (t) => { const dt = Math.min(0.05, (t - last) / 1000); last = t; if (holding) add(dt * 5.2); raf = requestAnimationFrame(loop); };
  raf = requestAnimationFrame(loop);
  svg.addEventListener('pointerdown', (e) => { e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (_) {} lastA = null; });
  svg.addEventListener('pointermove', (e) => { if (!e.buttons && e.pointerType !== 'touch') return; const r = svg.getBoundingClientRect(), a = Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)); if (lastA != null) { let d = a - lastA; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; if (d > 0) add(d); } lastA = a; });
  svg.addEventListener('pointerup', () => { lastA = null; });
  btn.addEventListener('pointerdown', (e) => { e.preventDefault(); holding = true; btn.classList.add('on'); });
  const up = () => { holding = false; btn.classList.remove('on'); }; btn.addEventListener('pointerup', up); btn.addEventListener('pointerleave', up); btn.addEventListener('pointercancel', up);
  return { stop: () => cancelAnimationFrame(raf) };
}
const DIY_GAMES = {
  nuts: (job, j, done) => nutGame(job, j, done, 'wheel'),
  bolts: (job, j, done) => nutGame(job, j, done, job.id === 'brakes' ? 'brake' : job.id === 'exhaust' ? 'pipe' : 'plate'),
  pour: oilGame, scrub: (job, j, done) => (job.id === 'fresh' ? freshGame(job, j, done) : washGame(job, j, done, job.id === 'detail')), spray: paintGame, torque: crankGame,
};
ACTS.jobGo = () => { const c = jobCtx; if (!c || !c.lead) return;
  const cc = c.curb && S.curb.find((x) => x.key === c.curb);
  if (c.curb && (!cc || S.bays[c.i].job)) { toast('That customer has gone.'); closeModal(); jobCtx = null; return; }
  if (cc) nextBayFrom = spotFrom(cc.spot);
  const okStart = startJob(c.i, jobById(c.id), { crew: c.lead, helpers: c.helpers, ...(cc ? { bonus: cc.bonus, model: cc.model, paint: cc.paint, vip: cc.vip } : {}) }); nextBayFrom = null;
  if (okStart) { if (cc) { takeCurb(c.curb); toast(`${jobById(c.id).name} started in Bay ${c.i + 1} (+${Math.round(cc.bonus * 100)}% tip)`, 'good'); } closeModal(); closeSheet(); jobCtx = null; } };
ACTS.rush = (i) => rushJob(+i);
// road trips can be hurried with gems too (Dec 12, Jordan): same price as hurrying a bay job, then the car is back to collect
ACTS.rushTripAsk = (k) => {
  const t = S.trips[+k]; if (!t) return; const rem = (t.end - now()) / 1000; if (rem <= 0) { renderSheet(); return; }
  const d = tripDef(t.id), g = rushGems(rem);
  modal(`<h3>Hurry the ${esc(d ? d.name : 'trip')}?</h3><p>The car comes back now instead of in ${fmtT(rem)}, with the same pay. Costs ${g} gem${g === 1 ? '' : 's'} (you have ${fmt(S.gems)}).</p><div class="acts"><button class="btn ghost" data-act="closeModal">Not now</button><button class="btn gold" data-act="rushTrip" data-a="${+k}" data-b="${t.start}">Hurry · ${g} gems</button></div>`);
};
ACTS.rushTrip = (k, start) => {
  const t = S.trips[+k]; if (!t || (start && +start !== t.start)) { closeModal(); return; }
  const rem = (t.end - now()) / 1000; if (rem <= 0) { closeModal(); renderSheet(); return; }
  if (!spendGems(rushGems(rem))) { closeModal(); return; }
  t.end = now(); AU.buy(); closeModal(); toast('Back from the road. Tap Collect.', 'good'); renderSheet(); saveSoon();
};
ACTS.collect = (i) => { collectJob(+i); closeSheet(); };
function buyBayPrompt(i) {
  const p = bayP(i); if (!p) return;
  if (S.level < p.l) { toast(`Bay ${i + 1} unlocks at level ${p.l}`); return; }
  modal(`<h3>Bay ${i + 1}</h3><p>Another lift means another job running at once.</p><div class="big">$${fmt(p.c)}</div><div class="acts"><button class="btn ghost" data-act="closeModal">Not now</button><button class="btn" data-act="buyBay" data-a="${i}">Buy bay</button></div>`);
}
ACTS.buyBay = (i) => {
  i = +i; const p = bayP(i); if (!p || S.bays.length !== i) return;
  if (!spend(p.c)) return;
  S.bays.push({ job: null }); AU.buy(); closeModal(); syncBay(i); toast(`Bay ${i + 1} is open for business!`, 'good'); saveSoon();
  if (UI.view) renderSheet();
};

/* ------------------------------------------------------------------ camera focus */
function camFocus(p, zoom = 1.6) { panVel.x = panVel.y = 0; camState.want.copy(p); camState.wantZoom = zoom; if (typeof syncOverviewBtn === 'function') syncOverviewBtn(); }

/* ------------------------------------------------------------------ UI: cars */
let carSel = null;
async function openCars(uid) {
  if (uid) carSel = uid; if (!S.cars.find((c) => c.uid === carSel)) carSel = S.activeCar;
  setNav('cars'); const my = ++navSeq;
  if (camState.scene !== 'cars') await goScene('cars');
  if (my !== navSeq) return; // another tab was tapped during the fade
  openSheet('My Cars', (tab) => carsView(tab), { tabs: [['garage', 'My cars'], ['style', 'Paint'], ['parts', 'Parts'], ['perf', 'Tune'], ['dealer', 'Dealer'], ['neon', 'Decor'], ['binder', 'Binder']], tab: UI.view && UI.view.title === 'My Cars' ? UI.view.tab : 'garage', tall: false });
  focusCar(); if (uid) workEnter();
}
function focusCar() {
  const e = lotCars.get(carSel);
  if (e && e.car.root.visible && sceneOf(e.car.root.position) === 'cars') camFocus(e.car.root.position.clone(), innerWidth / innerHeight < 0.8 ? 2.5 : 2.1); else camFocus(SCENES.cars.home(), SCENES.cars.zoom());
}
function carCard(c) {
  const d = carDef(c.id), st = carStats(c);
  return `<div class="carhead"><span class="classb" style="background:${st.cls.col}">${st.cls.c}</span><div class="mid"><b>${esc(d.name)} ${rarTag(d)}${c.built ? ' <span class="tag built">Built by you</span>' : ''}</b><small>${st.tier.t}-tier · PI ${st.pi} · ${Math.round(st.hp)} hp${bmOf(c) ? ' · ' + BLACK_MARKET[bmOf(c)].name : ''}${carBusy(c.uid) ? ' · on a trip' : ''}</small><small class="fits">${fitChips(c)}</small></div>
  <div class="carnav"><button class="btn ghost sm" data-act="carPrev">‹</button><button class="btn ghost sm" data-act="carNext">›</button></div></div>`;
}
const rarTag = (d) => (d.rarity && d.rarity !== 'common' ? `<span class="rar" style="--rc:${RARITY[d.rarity].col}">${RARITY[d.rarity].name}</span>` : '');
function carsView(tab) {
  const c = S.cars.find((x) => x.uid === carSel) || S.cars[0]; carSel = c.uid;
  const d = carDef(c.id);
  if (tab === 'garage') {
    return `<div class="list">${S.cars.map((x) => { const xd = carDef(x.id), st = carStats(x); return `<button class="row ${x.uid === carSel ? 'sel' : ''}" data-act="selCar" data-a="${x.uid}"><span class="ic"><span class="classb" style="background:${st.cls.col}">${st.cls.c}</span></span><span class="mid"><b>${esc(xd.name)} ${rarTag(xd)}</b><small>PI ${st.pi} · ${xd.seats} seat${xd.seats === 1 ? '' : 's'}${carBusy(x.uid) ? ' · on a trip' : ''}${x.finish && x.finish !== 'gloss' ? ` · ${finishDef(x.finish).name}` : ''}</small></span><span class="end">${x.uid === S.activeCar ? '<span class="tag x">Race car</span>' : ''}<span class="sw" style="width:22px;height:22px;border-radius:7px;background:${x.paint}"></span></span></button>`; }).join('')}</div>
      <div class="acts" style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">${c.uid !== S.activeCar ? `<button class="btn" data-act="setActive">Use for racing</button>` : ''}${garageLv() >= 2 && (S.fav || S.activeCar) !== c.uid ? `<button class="btn ghost" data-act="favCar" data-a="${c.uid}">Put on podium</button>` : ''}<button class="btn ghost" data-act="carPhoto">Photo</button>${S.cars.length > 1 && !carBusy(c.uid) ? `<button class="btn ghost" data-act="sellCar">Sell for $${fmt(Math.round(d.price * 0.5))}</button>` : ''}</div>
      ${S.cars.length > LOT.length ? `<p class="note">Your lot shows ${LOT.length} cars. The rest wait in storage.</p>` : ''}`;
  }
  if (tab === 'style') {
    const cs = COSMETIC_COST;
    return carCard(c) + `
      <div class="sec">Paint <span class="tag c">${cs.paint}</span></div><div class="swatches">${PAINTS.map((p) => `<button class="sw ${c.paint === p ? 'on' : ''}" style="background:${p}" data-act="cos" data-a="paint" data-b="${p}" aria-label="Paint ${p}"></button>`).join('')}</div>
      <div class="custom"><label class="cpick" style="background:${c.paint}"><input type="color" id="cpick" value="${c.paint}" aria-label="Pick any color"></label><span class="mid"><b>Any color you like</b><small>Pick a custom shade</small></span><button class="btn sm" data-act="customPaint"><span class="tag c">${cs.custom}</span></button></div>
      <div class="sec">Finish</div><div class="opts">${nextLockOnly(FINISHES.filter((f) => !f.rare || f.id === d.finish || c.finish === f.id || rlHas('fin:' + f.id))).map((f) => { const lock = f.l > S.level; return `<button class="opt ${(c.finish || 'gloss') === f.id ? 'on' : ''} ${lock ? 'lockd' : ''}" data-act="finish" data-a="${f.id}">${f.name}${lock ? ` · Lv ${f.l}` : f.price && (c.finish || 'gloss') !== f.id ? ` · $${fmt(f.price)}` : ''}</button>`; }).join('')}</div>
      <div class="sec">Underglow <span class="tag c">${cs.glow}</span></div><div class="swatches"><button class="sw none ${!c.glow ? 'on' : ''}" data-act="cos" data-a="glow" data-b="" aria-label="No underglow"></button>${[...GLOWS, ...RL_GLOWS.filter((p) => rlHas('glow:' + p))].map((p) => `<button class="sw ${c.glow === p ? 'on' : ''} ${RL_GLOWS.includes(p) ? 'rlx' : ''}" style="background:${p}" data-act="cos" data-a="glow" data-b="${p}" aria-label="Underglow ${p}"></button>`).join('')}</div>
      <div class="sec">Ride height <span class="tag c">${cs.ride}</span></div><div class="opts">${RIDES.map((r) => `<button class="opt ${c.ride === r.id ? 'on' : ''}" data-act="cos" data-a="ride" data-b="${r.id}">${r.name}</button>`).join('')}</div>
      <div class="sec">Rims <span class="tag c">${cs.rims}</span></div><div class="opts">${RIMS.filter((r) => !r.rl || c.rims === r.id || rlHas('rim:' + r.id)).map((r) => `<button class="opt ${c.rims === r.id ? 'on' : ''} ${r.rl ? 'rlx' : ''}" data-act="cos" data-a="rims" data-b="${r.id}">${r.name}</button>`).join('')}</div>
      <div class="sec">Wheel size <span class="tag c">${cs.wsz}</span></div><div class="opts">${WHEEL_SIZES.map((r) => `<button class="opt ${(c.wsz || 'stock') === r.id ? 'on' : ''}" data-act="cos" data-a="wsz" data-b="${r.id}">${r.name}</button>`).join('')}</div>
      <div class="sec">Two-tone roof <span class="tag c">${cs.roofTone}</span></div><div class="swatches"><button class="sw none ${!c.roofTone ? 'on' : ''}" data-act="look" data-a="roofTone" data-b="" aria-label="Roof in body color"></button>${ROOF_TONES.map((p) => `<button class="sw ${c.roofTone === p ? 'on' : ''}" style="background:${p}" data-act="look" data-a="roofTone" data-b="${p}" aria-label="Roof ${p}"></button>`).join('')}</div>
      ${[['tint', 'Window tint', TINTS], ['trim', 'Bumpers and trim', TRIMS], ['hl', 'Headlights', HEADLIGHTS], ['tl', 'Tail lights', TAILS], ['camber', 'Camber', CAMBERS]].map(([k, t, L]) => `<div class="sec">${t} <span class="tag c">${cs[k]}</span></div><div class="opts">${L.map((x) => `<button class="opt ${(c[k] || 'stock') === x.id ? 'on' : ''}" data-act="look" data-a="${k}" data-b="${x.id}">${x.c && x.c !== 'body' ? `<i class="dot" style="background:${x.c}"></i>` : ''}${x.name}</button>`).join('')}</div>`).join('')}
      <div class="sec">Tire smoke <span class="tag c">${cs.smoke}</span></div><div class="swatches">${SMOKES.map((p) => `<button class="sw smk ${(c.smoke || SMOKES[0]) === p ? 'on' : ''}" style="background:${p}" data-act="smoke" data-a="${p}" aria-label="Smoke ${p}"></button>`).join('')}</div>
      `;
  }
  if (tab === 'parts') {
    const cs = COSMETIC_COST;
    const opts = (kind) => `<div class="opts">${nextLockOnly(PARTS[kind]).map((p) => { const lock = p.l > S.level, on = (c[kind] || 'none') === p.id; return `<button class="opt ${on ? 'on' : ''} ${lock ? 'lockd' : ''}" data-act="part" data-a="${kind}" data-b="${p.id}">${p.name}${lock ? ` · Lv ${p.l}` : p.price && !on ? ` · $${fmt(p.price)}` : ''}</button>`; }).join('')}</div>`;
    const cols = (key, kind) => (c[kind] && c[kind] !== 'none' ? `<div class="pcols">${PART_COLORS.map((pc) => { const on = (c[key] || 'body') === pc.id; return `<button class="sw ${on ? 'on' : ''}" title="${pc.name}" style="background:${pc.id === 'body' ? c.paint : pc.id}" data-act="partCol" data-a="${key}" data-b="${pc.id}" aria-label="${pc.name}">${pc.id === 'body' ? '<i>B</i>' : ''}</button>`; }).join('')}<small>Color · ${cs.partCol}</small></div>` : '');
    return carCard(c) + `
      <div class="sec">Livery</div>${opts('livery')}${c.livery && c.livery !== 'none' ? `<div class="pcols">${['#f5f5f5', '#1b1d22', '#ffc21a', '#e84a3c', '#1fd1b2', '#5b8def', '#ff5fa2'].map((h) => `<button class="sw ${(c.stripeCol || '#f5f5f5') === h ? 'on' : ''}" style="background:${h}" data-act="stripeCol" data-a="${h}" aria-label="Stripe ${h}"></button>`).join('')}<small>Stripe color · ${cs.stripe}</small></div>` : ''}
      <div class="sec">Spoiler</div>${opts('spoiler')}${cols('spoilerCol', 'spoiler')}
      <div class="sec">Roof</div>${opts('roof')}${cols('roofCol', 'roof')}
      <div class="sec">Bumpers</div>${opts('bumper')}${cols('bumperCol', 'bumper')}
      <div class="sec">Exhaust</div>${opts('exhaust')}
      <div class="sec">Hood</div>${opts('hood')}${c.hood && c.hood !== 'none' && c.hood !== 'vents' && c.hood !== 'blower' ? cols('hoodCol', 'hood') : ''}
      <div class="sec">Decals</div>${opts('decal')}${c.decal && c.decal !== 'none' ? `<div class="pcols">${['#f5f5f5', '#1b1d22', '#ffc21a', '#ff8a2b', '#e84a3c', '#1fd1b2', '#5b8def', '#ff5fa2'].map((h) => `<button class="sw ${(c.decalCol || (c.decal === 'flames' ? '#ff8a2b' : '#f5f5f5')) === h ? 'on' : ''}" style="background:${h}" data-act="decalCol" data-a="${h}" aria-label="Decal color ${h}"></button>`).join('')}</div>` : ''}${c.decal === 'num' ? `<div class="custom"><input id="numIn" class="plate" maxlength="2" inputmode="numeric" value="${c.num ?? 7}" aria-label="Race number"><button class="btn sm" data-act="carNum">Set number</button></div>` : ''}
      <div class="sec">Light kit</div>${opts('lights')}
      <div class="sec">License plate <span class="tag c">${cs.plate}</span></div>
      <div class="custom"><input id="plateIn" class="plate" maxlength="7" value="${esc(c.plate || '')}" placeholder="YOUR TXT" autocomplete="off" spellcheck="false"><button class="btn sm" data-act="plate">Set</button>${c.plate ? '<button class="btn sm ghost" data-act="plateOff">Remove</button>' : ''}</div>
      `;
  }
  if (tab === 'perf') {
    const st = carStats(c);
    const bar = (lbl, v, max, txt) => `<div class="stat"><span>${lbl}</span><i><b style="width:${clamp(v / max * 100, 3, 100)}%"></b></i><span>${txt}</span></div>`;
    return carCard(c) + bar('Power', st.hp, 1400, Math.round(st.hp)) + bar('Launch', 1 + c.tires, 4, ['Stock', 'Grippy', 'Sticky', 'Glue'][c.tires]) + bar('Shifting', 1 + c.gear, 4, ['Stock', 'Quick', 'Sharp', 'Pro'][c.gear]) + bar('PI', st.pi, 1300, st.pi) +
      `<div class="sec">Upgrades</div>` + UPGRADES.map((u) => {
        const lv = c[u.id], maxed = lv >= u.max, cost = upgradeCost(c, u);
        return `<div class="upg"><div class="mid"><b>${u.name}</b><br><small class="note">${u.desc}</small><div class="pips">${Array.from({ length: u.max }, (_, k) => `<i class="${k < lv ? 'on' : ''}"></i>`).join('')}</div></div>${maxed ? '<span class="tag x">Maxed</span>' : `<button class="btn sm" data-act="upg" data-a="${u.id}"><span class="tag c">${fmt(cost)}</span></button>`}</div>`;
      }).join('') + bmView(c);
  }
  if (tab === 'binder') return binderView();
  if (tab === 'neon') return neonView();
  if (tab === 'dealer') {
    const forSale = CARS.filter((x) => x.price > 0 && !x.special), firstLock = forSale.findIndex((x) => x.l > S.level);
    return `<div class="sec">Dealer</div><div class="list">${forSale.filter((x, k) => x.l <= S.level || k === firstLock).map((x) => {
      const lock = x.l > S.level, own = S.cars.filter((o) => o.id === x.id).length; const st = carStats({ id: x.id, eng: 0, tires: 0, gear: 0, nitro: 0 });
      const deal = x.id === dailyDeal();
      return `<div class="row ${lock ? 'lock' : ''} ${deal ? 'sel' : ''}"><span class="ic"><span class="classb" style="background:${st.cls.col}">${st.cls.c}</span></span><span class="mid"><b>${esc(x.name)} ${rarTag(x)}${deal ? ' <span class="tag" style="color:var(--red2)">Deal of the day −25%</span>' : ''}</b><small>${lock ? `Level ${x.l}` : esc(x.blurb)}</small><small>${st.tier.t}-tier · PI ${st.pi} · ${x.seats} seat${x.seats === 1 ? '' : 's'}${own ? ` · you own ${own}` : ''}</small></span><span class="end">${lock ? `<span class="tag t">Lv ${x.l}</span>` : `<button class="btn sm" data-act="buyCar" data-a="${x.id}"><span class="tag c">${fmt(carPrice(x))}</span></button>`}</span></div>`;
    }).join('')}</div>${rareCarsView()}<p class="note">All cars are fictional. Any resemblance to a real car is purely because cars have four wheels.</p>`;
  }
  return '';
}
let rareShowAll = false;
ACTS.rareAll = () => { rareShowAll = !rareShowAll; AU.click(); renderSheet(); };
/* ------------------------------------------------------------------ the work bay: tap a car in My Cars and it rolls onto a turntable
   in its own little garage. Only that car is in view, and the camera moves to whatever part you're looking at or previewing. */
const WORK = { on: false, scene: null, cam: null, car: null, uid: null, key: '', focus: 'full', spin: 0.6, auto: true, pos: null, look: null, dealer: null, ring: null, puffs: [], puffT: 0, drag: null, t: 0 };
const workOn = () => WORK.on && UI.view && UI.view.title === 'My Cars' && !RACE.active && !MG.active;
function workBuild() {
  if (WORK.scene) return;
  const sc = new THREE.Scene(); sc.background = new THREE.Color('#1c2029'); sc.fog = new THREE.Fog('#1c2029', 18, 40);
  sc.add(new THREE.HemisphereLight('#dfe8ff', '#2a2f3a', 1.1));
  const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(-6, 10, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; sc.add(key);
  const rimA = new THREE.PointLight('#3fd6c0', 18, 14); rimA.position.set(5, 3, -4); sc.add(rimA);
  const rimB = new THREE.PointLight('#ff7a45', 14, 14); rimB.position.set(-5, 2.5, -5); sc.add(rimB);
  // floor, a round turntable with a glowing edge, and a curved wall behind
  const floor = new THREE.Mesh(new THREE.CircleGeometry(26, 48), new THREE.MeshStandardMaterial({ color: '#2b303b', roughness: 0.85 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.7, 0.16, 64), new THREE.MeshStandardMaterial({ color: '#3a414f', roughness: 0.45, metalness: 0.4 })); plate.position.y = 0.08; plate.receiveShadow = true; sc.add(plate);
  const edge = new THREE.Mesh(new THREE.TorusGeometry(3.66, 0.05, 8, 96), new THREE.MeshBasicMaterial({ color: '#3fe0c8' })); edge.rotation.x = Math.PI / 2; edge.position.y = 0.16; sc.add(edge);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(13, 13, 9, 48, 1, true, Math.PI * 0.55, Math.PI * 0.9), new THREE.MeshStandardMaterial({ color: '#242934', roughness: 0.9, side: THREE.BackSide })); wall.position.y = 4.5; sc.add(wall);
  for (let k = 0; k < 2; k++) { const strip = new THREE.Mesh(new THREE.CylinderGeometry(12.9, 12.9, 0.12, 48, 1, true, Math.PI * 0.55, Math.PI * 0.9), new THREE.MeshBasicMaterial({ color: k ? '#ff7a45' : '#3fe0c8', side: THREE.BackSide })); strip.position.y = 1.4 + k * 2.2; sc.add(strip); }
  // a tool chest and a tire stack so it reads as a garage
  const chest = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 0.7), new THREE.MeshStandardMaterial({ color: '#d8312a', roughness: 0.5 })); chest.position.set(-5.6, 0.6, -6.4); chest.castShadow = true; sc.add(chest);
  for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.2, 10, 20), new THREE.MeshStandardMaterial({ color: '#16181d', roughness: 0.9 })); t.rotation.x = Math.PI / 2; t.position.set(5.8, 0.2 + k * 0.38, -6.0); sc.add(t); }
  // a soft pulsing ring that marks the part being previewed
  WORK.ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.38, 40), new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0, depthTest: false, side: THREE.DoubleSide })); WORK.ring.renderOrder = 5; sc.add(WORK.ring);
  for (let k = 0; k < 24; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); sp.visible = false; sc.add(sp); WORK.puffs.push({ sp, life: 0, v: new THREE.Vector3() }); }
  WORK.scene = sc;
  WORK.cam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 80);
}
function workCarLook() { // the car on the turntable: one of yours, or a dealer car you're looking at
  if (WORK.dealer) { const d = carDef(WORK.dealer); return { id: d.id, paint: d.paint, finish: d.finish || 'gloss', glow: null, ride: 'stock', rims: 'stock', eng: 0, tires: 0, gear: 0, nitro: 0, ...stockLook(d) }; }
  return S.cars.find((x) => x.uid === carSel) || S.cars[0];
}
async function workEnter(dealerId) {
  if (WORK.entering) return; WORK.entering = true;
  try { await workEnter_(dealerId); } finally { WORK.entering = false; }
}
async function workEnter_(dealerId) {
  workBuild(); WORK.dealer = dealerId || null;
  const c = workCarLook(); if (!c) return;
  await need(['car:' + carDef(c.id).model]);
  if (!UI.view || UI.view.title !== 'My Cars') return;
  WORK.on = true; document.body.classList.add('working');
  if (!WORK.pos) { WORK.pos = new THREE.Vector3(-7, 3.4, 7); WORK.look = new THREE.Vector3(0, 0.6, 0); }
  workSyncCar(true); workFocusTab(); dealerBar();
}
function workLeave() {
  if (!WORK.on) return;
  WORK.on = false; WORK.dealer = null; document.body.classList.remove('working'); dealerBar();
  if (WORK.car) { WORK.scene.remove(WORK.car.root); disposeCar(WORK.car); WORK.car = null; WORK.key = ''; }
}
function workSyncCar(force) {
  const c = workCarLook(); if (!c) return;
  const d = carDef(c.id), key = (WORK.dealer ? 'D' : c.uid) + '|' + lotKey(c);
  if (!force && key === WORK.key) return;
  const sameModel = WORK.car && WORK.car.model === d.model && WORK.uid === (WORK.dealer || c.uid);
  if (sameModel) styleCar(WORK.car, c);
  else {
    if (WORK.car) { WORK.scene.remove(WORK.car.root); disposeCar(WORK.car); }
    if (!ASSETS['car:' + d.model]) { need(['car:' + d.model]).then(() => workSyncCar(true)); return; }
    WORK.car = makeCar(d.model, c); WORK.car.root.position.y = 0.16; WORK.scene.add(WORK.car.root); WORK.uid = WORK.dealer || c.uid;
    WORK.car.root.traverse((m) => { if (m.isMesh) m.castShadow = true; });
    if (!force) { WORK.car.root.scale.setScalar(0.85); WORK.pop = 0; }
  }
  WORK.key = key;
}
// where the camera sits for each part, in the car's own frame (front is +z, the near side is -x)
function workShot(f, car = WORK.car) {
  if (!car) return null;
  const bb = new THREE.Box3().setFromObject(car.holder), sz = bb.getSize(new THREE.Vector3());
  const k = Math.max(0.9, sz.z / 3.2), L = sz.z / 2, H = sz.y, tall = innerWidth / innerHeight < 0.8, far = tall ? 1.6 : 1.15;
  const wheel = (front) => { const ws = car.wheels.map((w) => w.getWorldPosition(new THREE.Vector3())).map((p) => car.root.worldToLocal(p)); const pick = ws.filter((p) => (front ? p.z > 0 : p.z < 0)).sort((a, b) => a.x - b.x)[0]; return pick || new THREE.Vector3(-sz.x / 2, 0.4, front ? L * 0.6 : -L * 0.6); };
  const S_ = {
    full: [new THREE.Vector3(0, H * 0.45, 0), new THREE.Vector3(-5.2 * k * far, 2.3 * k, 4.6 * k * far)],
    side: [new THREE.Vector3(0, H * 0.45, 0), new THREE.Vector3(-6.4 * k * far, 1.5 * k, 0.4 * k)],
    low: [new THREE.Vector3(0, 0.2, 0), new THREE.Vector3(-5.4 * k * far, 0.55 * k, 2.6 * k)],
    wheel: (() => { const w = wheel(true); return [w.clone(), w.clone().add(new THREE.Vector3(-2.3 * k * far, 0.5 * k, 1.5 * k))]; })(),
    wheelRear: (() => { const w = wheel(false); return [w.clone().add(new THREE.Vector3(0, 0.2, -0.6)), w.clone().add(new THREE.Vector3(-2.6 * k * far, 0.7 * k, -2.4 * k))]; })(),
    engine: [new THREE.Vector3(0, H * 0.7, L * 0.5), new THREE.Vector3(-2.4 * k * far, H + 2.6 * k, L + 3.2 * k * far)],
    front: [new THREE.Vector3(0, H * 0.4, L * 0.6), new THREE.Vector3(-1.8 * k * far, 0.9 * k, L + 3.4 * k * far)],
    rear: [new THREE.Vector3(0, H * 0.4, -L * 0.6), new THREE.Vector3(-1.6 * k * far, 0.9 * k, -L - 3.4 * k * far)],
    spoiler: [new THREE.Vector3(0, H * 0.85, -L * 0.8), new THREE.Vector3(-2.4 * k * far, H + 1.6 * k, -L - 2.8 * k * far)],
    roof: [new THREE.Vector3(0, H, 0), new THREE.Vector3(-2.6 * k * far, H + 3.4 * k, 1.6 * k)],
    under: [new THREE.Vector3(0, 0.35, 0), new THREE.Vector3(-4.6 * k * far, 0.45 * k, -0.6 * k)],
  };
  return S_[f] || S_.full;
}
const WORK_TAB = { garage: 'full', style: 'full', parts: 'side', perf: 'engine', dealer: 'full' };
function workFocusTab() { const t = UI.view && UI.view.tab; WORK.focus = WORK_TAB[t] || 'full'; WORK.auto = WORK.focus === 'full'; WORK.tab = t; }
function workFocus(f) { WORK.focus = f; WORK.auto = f === 'full'; if (!WORK.auto) WORK.spin = 0; }
const _wv = new THREE.Vector3(), _wl = new THREE.Vector3();
function workTick(dt) {
  if (UI.view && UI.view.tab !== WORK.tab) workFocusTab();
  workSyncCar(false);
  const car = WORK.car; WORK.t += dt;
  if (car) {
    if (WORK.pop !== undefined && WORK.pop < 1) { WORK.pop = Math.min(1, WORK.pop + dt * 4); car.root.scale.setScalar(0.85 + 0.15 * Math.sin(WORK.pop * Math.PI / 2)); }
    if (WORK.auto && !WORK.drag) WORK.spin += dt * 0.35;
    car.root.rotation.y = lerpAngle(car.root.rotation.y, WORK.spin, 1 - Math.pow(0.02, dt));
    const fx = PV && PV.t0 !== undefined && WORK.t - PV.t0 > 1.6 ? 'full' : WORK.focus; // a quick look at the part, then the whole car while you decide
    const shot = workShot(fx);
    if (shot) {
      const [look, eye] = shot, q = car.root.quaternion;
      _wl.copy(look).applyQuaternion(q).add(car.root.position); _wv.copy(eye).applyQuaternion(q).add(car.root.position);
      if (fx === 'full') { _wv.copy(eye).add(car.root.position); _wl.copy(look).add(car.root.position); } // the car turns, the camera stays
      // pull back when the sheet leaves only a small window for the car
      const vis = PV ? innerHeight - 90 : !SIDE.matches && UI.sheetH ? Math.max(120, sheetTopPx() - (PV || WORK.dealer ? 170 : 70)) : innerHeight * 0.8;
      _wv.sub(_wl).multiplyScalar(clamp(innerHeight * 0.48 / vis, 1, 1.9)).add(_wl);
      const kk = 1 - Math.pow(0.015, dt); WORK.pos.lerp(_wv, kk); WORK.look.lerp(_wl, kk);
    }
    // mark the part being previewed with a soft pulsing ring
    const r = WORK.ring, show = PV && PV.uid === carSel && fx !== 'full' && WORK.focus !== 'side' && WORK.focus !== 'low';
    r.material.opacity = lerp(r.material.opacity, show ? 0.55 + Math.sin(WORK.t * 5) * 0.25 : 0, 0.15);
    if (show) { r.position.copy(WORK.look); r.lookAt(WORK.pos); r.scale.setScalar(1 + Math.sin(WORK.t * 5) * 0.08); }
    // tire smoke preview: puffs from the rear wheels in the new color
    const smoke = PV && PV.orig && 'smoke' in PV.orig ? (curCar() || {}).smoke || SMOKES[0] : null;
    WORK.puffT -= dt;
    if (smoke && WORK.puffT <= 0) { WORK.puffT = 0.07; const p = WORK.puffs.find((x) => x.life <= 0); if (p) { const w = car.wheels.map((x) => x.getWorldPosition(new THREE.Vector3())).sort((a, b) => a.z - b.z)[0] || car.root.position; p.life = 1; p.sp.visible = true; p.sp.material.color.set(smoke); p.sp.position.copy(w).add(new THREE.Vector3(rand(-0.2, 0.2), 0.1, rand(-0.2, 0.2))); p.sp.scale.setScalar(0.6); p.v.set(rand(-0.4, 0.4), rand(0.5, 0.9), rand(-0.9, -0.3)); } }
    WORK.puffs.forEach((p) => { if (p.life <= 0) return; p.life -= dt * 0.8; p.sp.position.addScaledVector(p.v, dt); p.sp.scale.multiplyScalar(1 + dt * 1.6); p.sp.material.opacity = Math.max(0, p.life * 0.7); if (p.life <= 0) p.sp.visible = false; });
  }
  const cm = WORK.cam, a = innerWidth / innerHeight; if (cm.aspect !== a) { cm.aspect = a; }
  const sh = UI.sheetH || 0; // keep the car in the part of the screen the sheet doesn't cover
  if (PV) { const top = 70, bot = innerHeight - 16; cm.setViewOffset(innerWidth, innerHeight, 0, Math.round(innerHeight / 2 - (top + bot) / 2), innerWidth, innerHeight); } // full screen while you decide
  else if (sh > 0 && !SIDE.matches) { const top = (WORK.dealer ? 170 : 70), bot = sheetTopPx() - 8; cm.setViewOffset(innerWidth, innerHeight, 0, Math.round(innerHeight / 2 - (top + Math.max(top + 80, bot)) / 2), innerWidth, innerHeight); }
  else if (sh > 0 && SIDE.matches) cm.setViewOffset(innerWidth, innerHeight, -Math.round((UI.sheetW + 10) / 2), 0, innerWidth, innerHeight);
  else cm.clearViewOffset();
  cm.fov = a < 0.8 ? 52 : 40; cm.updateProjectionMatrix();
  cm.position.copy(WORK.pos); cm.lookAt(WORK.look);
}
// drag on the screen to turn the car
canvas.addEventListener('pointerdown', (e) => { if (!workOn()) return; e.stopImmediatePropagation(); try { canvas.setPointerCapture(e.pointerId); } catch (_) {} if (WORK.focus !== 'full') { WORK.spin = WORK.car ? WORK.car.root.rotation.y : 0; WORK.focus = 'full'; } WORK.drag = { x: e.clientX, s: WORK.spin }; WORK.auto = false; }, { capture: true });
canvas.addEventListener('pointermove', (e) => { if (!workOn() || !WORK.drag) return; e.stopImmediatePropagation(); WORK.spin = WORK.drag.s + (e.clientX - WORK.drag.x) * 0.012; }, { capture: true });
const workUp = (e) => { if (!WORK.drag) return; e.stopImmediatePropagation(); WORK.drag = null; };
canvas.addEventListener('pointerup', workUp, { capture: true }); canvas.addEventListener('pointercancel', workUp, { capture: true });
canvas.addEventListener('wheel', (e) => { if (workOn()) e.stopImmediatePropagation(); }, { capture: true });
// dealer cars: look at one on the turntable first, then buy it or put it back
function dealerBar() {
  let b = $('#dvBar');
  if (!WORK.on || !WORK.dealer) { if (b) b.hidden = true; return; }
  if (!b) { b = document.createElement('div'); b.id = 'dvBar'; b.className = 'pvBarLike'; $('#app').appendChild(b); }
  const d = carDef(WORK.dealer);
  b.innerHTML = `<div class="pvTxt">Looking at: <b>${esc(d.name)}</b> for $${fmt(carPrice(d))}</div><button class="btn ghost sm" data-act="dealerBack">Put back</button><button class="btn sm" data-act="dealerBuy">Buy</button>`;
  b.hidden = false; bindActions(b);
}
ACTS.dealerBack = () => { AU.click(); WORK.dealer = null; dealerBar(); workSyncCar(true); };
ACTS.dealerBuy = async () => { const id = WORK.dealer; if (!id) return; WORK.dealer = null; dealerBar(); await ACTS.buyCarYes(id); workSyncCar(true); };

/* ---- rare cars: barn finds + event prizes */
function specialReady(d) {
  const st = S.stats, mg = S.mg || {};
  if (d.special === 'sprintStreet') return sprintRec('street').wins >= 3;
  if (d.special === 'sprintAll') return sprintWins() >= 10;
  if (d.special === 'race') return st.wins >= 15;
  if (d.special === 'show') return (st.showWins || 0) >= 5;
  if (d.special === 'legend') return (st.legendWins || 0) >= 3;
  return false;
}
function specialProgress(d) {
  const st = S.stats, mg = S.mg || {};
  if (d.special === 'sprintStreet') return `${Math.min(3, sprintRec('street').wins)} / 3`;
  if (d.special === 'sprintAll') return `${Math.min(10, sprintWins())} / 10`;
  if (d.special === 'race') return `${st.wins} / 15`;
  if (d.special === 'show') return `${st.showWins || 0} / 5`;
  if (d.special === 'legend') return `${st.legendWins || 0} / 3`;
  return '';
}
const stockLook = (d) => { const o = {}; if (d.glow) o.glow = d.glow; if (d.livery) { o.livery = d.livery; o.stripeCol = d.stripeCol || '#1b1d22'; } return o; };
const ownsCar = (id) => S.cars.some((c) => c.id === id);
function barnLeft() { return Math.max(0, (S.barnAt || 0) + BARN.cooldown - now()); }
function rareCarsView() {
  const specials = CARS.filter((x) => x.special);
  const lockB = S.level < BARN.unlock, wait = barnLeft(), cost = BARN.cost(S.level);
  const owned = specials.filter((x) => ownsCar(x.id)).length;
  return `<div class="barn"><div class="barnTop"><span class="ic">${ICON.star}</span><span class="mid"><b>Barn Find</b><small>Search old barns for a rare car every ${Math.round(BARN.cooldown / 3600e3)} hours. Odds: Rare ${Math.round(BARN.odds.rare * 100)}% · Epic ${Math.round(BARN.odds.epic * 100)}% · Legendary ${Math.round(BARN.odds.legendary * 100)}%</small></span></div>
    ${lockB ? `<span class="tag t">Unlocks at level ${BARN.unlock}</span>` : wait ? `<button class="btn wide" disabled>Next search in ${fmtT(wait / 1000)}</button>` : `<button class="btn wide gold" data-act="barn">Search a barn · <span class="tag c">${fmt(cost)}</span></button>`}</div>
  <div class="sec">Rare cars (${owned}/${specials.length})</div><div class="list">${specials.map((x) => {
    const own = ownsCar(x.id), ready = !own && x.special !== 'barn' && specialReady(x);
    if (!rareShowAll && !ready) return ''; // only the ones you can claim, unless you ask to see them all
    const end = own ? '<span class="tag x">Owned</span>' : ready ? `<button class="btn sm gold" data-act="claimSpecial" data-a="${x.id}">Claim</button>` : `<span class="tag t">${x.special === 'barn' ? 'Barn Find' : x.special === 'redline' ? 'Redline cards' : 'Event'}</span>`;
    return `<div class="row rare ${own ? '' : 'unowned'}" style="--rc:${RARITY[x.rarity].col}"><span class="ic"><span class="sw" style="width:28px;height:28px;border-radius:9px;background:${x.paint}"></span></span><span class="mid"><b>${esc(x.name)} ${rarTag(x)}</b><small>${own ? esc(x.blurb) : x.how ? `${esc(x.how)} (${specialProgress(x)})` : 'Found in Barn Finds'}</small><small>${finishDef(x.finish).name} finish · ${x.hp} hp</small></span><span class="end">${end}</span></div>`;
  }).join('')}<button class="btn ghost wide sm" data-act="rareAll">${rareShowAll ? 'Hide rare cars' : 'Show all rare cars'}</button></div>`;
}
/* ---- the car binder (Dec 12, Jordan): every car you've ever had, sorted by section (Classic, Muscle, Drift, Street, Off-road) and
   rarity. Each section + rarity is one page. Fill a page and it pays out; fill all four pages of a section for a bonus. */
const RAR_ORDER = ['common', 'rare', 'epic', 'legendary'];
const carCat = (d) => d.cat || CAR_CAT[d.id] || 'street';
const bndKey = (cat, r) => cat + '-' + r;
const bndCars = (cat, r) => CARS.filter((d) => carCat(d) === cat && d.rarity === r);
const bndHave = (id) => (S.got || []).includes(id) || ownsCar(id);
const bndFull = (cat, r) => { const l = bndCars(cat, r); return l.length > 0 && l.every((d) => bndHave(d.id)); };
const bndSecFull = (cat) => RAR_ORDER.every((r) => !bndCars(cat, r).length || (S.bnd && S.bnd.p[bndKey(cat, r)]));
const bndReady = () => { let n = 0; for (const c of BINDER_CATS) { for (const r of RAR_ORDER) if (bndFull(c.id, r) && !S.bnd.p[bndKey(c.id, r)]) n++; if (bndSecFull(c.id) && !S.bnd.s[c.id]) n++; } return n; };
let bndCat = 'classic';
const BND_SHAPES = { // little side views, one per body family
  car: 'M6 30h52l-2-8-10-2-8-8H22l-8 8-8 2z',
  race: 'M4 30h56l-4-7-14-3-8-6H24l-10 6-8 3z',
  van: 'M6 30h52V16l-6-6H10l-4 6z',
  truck: 'M4 30h56v-9H36V12H20l-6 9H6z',
  suv: 'M6 30h52v-9l-8-2-6-8H16l-6 8-4 2z',
};
const bndShape = (m) => (['race', 'race-future'].includes(m) ? 'race' : ['van', 'delivery', 'ambulance', 'schoolbus', 'partybus', 'limo', 'garbage-truck', 'firetruck'].includes(m) ? 'van' : ['truck', 'tractor'].includes(m) ? 'truck' : ['suv', 'suv-luxury'].includes(m) ? 'suv' : 'car');
function bndSvg(d, have) {
  const fill = have ? d.paint : '#1b1d22', wheel = have ? '#1b1d22' : '#0c0d10';
  const stripe = have && d.livery ? `<path d="M10 22h44" stroke="${d.stripeCol || '#1b1d22'}" stroke-width="2.5"/>` : '';
  return `<svg viewBox="0 0 64 38" class="bndCar ${have ? '' : 'dark'}"><path d="${BND_SHAPES[bndShape(d.model)]}" fill="${fill}" stroke="#1b1d22" stroke-width="2" stroke-linejoin="round"/>${stripe}<circle cx="18" cy="30" r="5" fill="${wheel}" stroke="#1b1d22" stroke-width="1.5"/><circle cx="46" cy="30" r="5" fill="${wheel}" stroke="#1b1d22" stroke-width="1.5"/></svg>`;
}
function bndHow(d) {
  if (d.special === 'barn') return 'Barn Find';
  if (d.special === 'redline') return 'Redline cards';
  if (d.special) return d.how || 'Event';
  return d.l > S.level ? `Dealer · level ${d.l}` : `Dealer · $${fmt(carPrice(d))}`;
}
function binderView() {
  if (!BINDER_CATS.some((c) => c.id === bndCat)) bndCat = BINDER_CATS[0].id;
  const all = CARS.length, have = CARS.filter((d) => bndHave(d.id)).length;
  const chips = BINDER_CATS.map((c) => {
    const l = CARS.filter((d) => carCat(d) === c.id), n = l.filter((d) => bndHave(d.id)).length;
    const ready = RAR_ORDER.some((r) => bndFull(c.id, r) && !S.bnd.p[bndKey(c.id, r)]) || (bndSecFull(c.id) && !S.bnd.s[c.id]);
    return `<button class="bndChip ${c.id === bndCat ? 'on' : ''} ${S.bnd.s[c.id] ? 'done' : ''}" style="--bc:${c.col}" data-act="bndCat" data-a="${c.id}">${esc(c.name)}<small>${n}/${l.length}</small>${ready ? '<i class="bndDot"></i>' : ''}</button>`;
  }).join('');
  const cat = BINDER_CATS.find((c) => c.id === bndCat);
  const pages = RAR_ORDER.map((r) => {
    const l = bndCars(cat.id, r); if (!l.length) return '';
    const n = l.filter((d) => bndHave(d.id)).length, key = bndKey(cat.id, r), claimed = !!S.bnd.p[key], full = n === l.length, pay = BINDER_PAY[r];
    const payTxt = `$${fmt(pay.c)}${pay.g ? ` + ${pay.g} gems` : ''}`;
    const end = claimed ? '<span class="tag x">Paid</span>' : full ? `<button class="btn sm gold" data-act="bndClaim" data-a="${key}">Collect ${payTxt}</button>` : `<span class="tag t">${n}/${l.length} · ${payTxt}</span>`;
    const slots = l.map((d) => { const h = bndHave(d.id); return `<div class="bndSlot ${h ? 'have' : ''}">${bndSvg(d, h)}<b>${esc(d.name)}</b><small>${h ? `${tierOf(d.id).t}-tier · ${d.hp} hp` : esc(bndHow(d))}</small></div>`; }).join('');
    return `<div class="bndPage ${claimed ? 'paid' : ''}" style="--rc:${RARITY[r].col}"><div class="bndHd"><b>${esc(cat.name)} · ${RARITY[r].name}</b>${end}</div><div class="bndGrid">${slots}</div></div>`;
  }).join('');
  const secClaimed = !!S.bnd.s[cat.id], secFull = bndSecFull(cat.id);
  const sec = `<div class="bndSec">${secClaimed ? `<b>${esc(cat.name)} section complete</b><span class="tag x">Paid</span>` : secFull ? `<b>Every ${esc(cat.name)} page is done!</b><button class="btn sm gold" data-act="bndSecClaim" data-a="${cat.id}">Collect ${BINDER_SECTION.g} gems</button>` : `<span>Finish all four ${esc(cat.name)} pages for a bonus of ${BINDER_SECTION.g} gems.</span>`}</div>`;
  return `<div class="bndTop"><b>Car binder</b><small>${have} of ${all} cars collected. Every car you've ever owned counts, even ones you sold.</small></div><div class="bndChips">${chips}</div>${pages}${sec}`;
}
ACTS.bndCat = (c) => { if (!BINDER_CATS.some((x) => x.id === c)) return; AU.click(); bndCat = c; renderSheet(); const bd = $('#sheetBody'); if (bd) bd.scrollTop = 0; const ch = $('.bndChip.on'); if (ch) ch.parentElement.scrollLeft = ch.offsetLeft - 40; };
ACTS.bndClaim = (key) => {
  const [cat, r] = String(key).split('-'); if (!BINDER_CATS.some((x) => x.id === cat) || !BINDER_PAY[r]) return;
  if (S.bnd.p[key] || !bndFull(cat, r)) return;
  const pay = BINDER_PAY[r]; S.bnd.p[key] = 1;
  addCoins(pay.c, { x: innerWidth / 2, y: innerHeight * 0.4 }); if (pay.g) { S.gems += pay.g; bumpHud(); }
  AU.bigCoin(); confetti(50); toast(`${BINDER_CATS.find((x) => x.id === cat).name} ${RARITY[r].name} page done: +$${fmt(pay.c)}${pay.g ? ` and ${pay.g} gems` : ''}`, 'good');
  save(); renderSheet();
};
ACTS.bndSecClaim = (cat) => {
  const c = BINDER_CATS.find((x) => x.id === cat); if (!c || S.bnd.s[cat] || !bndSecFull(cat)) return;
  S.bnd.s[cat] = 1; S.gems += BINDER_SECTION.g; bumpHud();
  AU.levelUp(); confetti(90); toast(`${c.name} section complete: +${BINDER_SECTION.g} gems`, 'good');
  save(); renderSheet();
};
function bndNotice(id) { // a new car just filled a page
  const d = carDef(id); if (!d || !S.bnd) return; const cat = carCat(d);
  if (bndFull(cat, d.rarity) && !S.bnd.p[bndKey(cat, d.rarity)]) toast(`${BINDER_CATS.find((x) => x.id === cat).name} ${RARITY[d.rarity].name} page is full! Collect it in My Cars › Binder`, 'good');
}
async function grantCar(id, how) {
  const d = carDef(id);
  if (S.cars.length >= maxCars()) { const v = Math.round(d.price * 0.5); addCoins(v, { x: innerWidth / 2, y: innerHeight / 2 }); toast(`Lot is full (${maxCars()} cars). Sold the ${d.name} for $${fmt(v)}.`, 'bad'); return; }
  await need(['car:' + d.model]);
  const c = { uid: S.nextUid++, id, paint: d.paint, finish: d.finish || 'gloss', glow: d.rarity === 'legendary' ? '#ffcf3d' : null, ride: 'stock', rims: d.rarity === 'common' ? 'stock' : 'chrome', eng: 0, tires: 0, gear: 0, nitro: 0, ...stockLook(d) };
  S.cars.push(c); carSel = c.uid; syncLot(); saveSoon();
  AU.levelUp(); confetti(60);
  modal(`<div class="burst" style="background:${RARITY[d.rarity].col}">★</div><h3>${RARITY[d.rarity].name} car!</h3><p><b>${esc(d.name)}</b><br>${esc(d.blurb)}</p><p class="note">${esc(how)} · ${finishDef(d.finish).name} finish · ${d.hp} hp</p><div class="acts"><button class="btn" data-act="closeModal">Awesome</button></div>`);
  const e = lotCars.get(c.uid); if (e) sparkle(e.car.root.position);
  if (UI.view) renderSheet();
}
ACTS.barn = () => {
  if (S.level < BARN.unlock || barnLeft()) return;
  const cost = BARN.cost(S.level); if (!spend(cost)) return;
  S.barnAt = now(); saveSoon();
  const r = Math.random(), rarity = r < BARN.odds.legendary ? 'legendary' : r < BARN.odds.legendary + BARN.odds.epic ? 'epic' : 'rare';
  closeModal(); closeSheet();
  startBarnScene(barnPick(rarity), rarity, cost);
};
/* ---- Barn Find scene: inside an old barn, tap hay bales out of the way, open the glowing crate, the car rolls out */
const BARNX = { built: false, scene: null, cam: null };
function buildBarnScene() {
  const sc = new THREE.Scene(); BARNX.scene = sc;
  sc.background = new THREE.Color('#1c1410'); sc.fog = new THREE.Fog('#1c1410', 14, 34);
  sc.environment = scene.environment; sc.environmentIntensity = 0.25;
  sc.add(new THREE.HemisphereLight('#ffe2b0', '#3a2a1c', 0.55));
  const sun = new THREE.DirectionalLight('#ffd79a', 2.4); sun.position.set(-6, 9, 4); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 30 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; sc.add(sun);
  const plank = canvasTex(256, 256, (g, w, h) => { for (let y = 0; y < h; y += 32) { g.fillStyle = pick(['#7a4a2b', '#6e4126', '#83512f', '#6a3d24']); g.fillRect(0, y, w, 31); speckle(g, w, 32, 120, ['#5a331d', '#8d5a36'], 2); g.fillStyle = '#3e2414'; g.fillRect(0, y + 30, w, 2); } }, true);
  plank.repeat.set(4, 2);
  const wallM = new THREE.MeshStandardMaterial({ map: plank, roughness: 0.9 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(18, 8), wallM); back.position.set(0, 4, -6); back.receiveShadow = true; sc.add(back);
  [-9, 9].forEach((x) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(14, 8), wallM); w.position.set(x, 4, 1); w.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; sc.add(w); });
  const hayT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#c99a45'; g.fillRect(0, 0, w, h); for (let k = 0; k < 500; k++) { g.strokeStyle = pick(['#e2b85e', '#a87b31', '#d6aa52', '#b88a3a']); g.lineWidth = 1.5; const x = Math.random() * w, y = Math.random() * h, a = rand(-0.4, 0.4); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); g.stroke(); } }, true);
  const floorT = hayT.clone(); floorT.needsUpdate = true; floorT.repeat.set(8, 6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), new THREE.MeshStandardMaterial({ color: '#8a6a3c', map: floorT, roughness: 1 })); floor.rotation.x = -Math.PI / 2; floor.position.z = 1; floor.receiveShadow = true; sc.add(floor);
  // beams, a hanging lamp, old junk along the walls
  const beamM = new THREE.MeshStandardMaterial({ color: '#4a2c18', roughness: 0.9 });
  [-4, 0, 4].forEach((z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(18, 0.4, 0.4), beamM); b.position.set(0, 6.4, z); sc.add(b); });
  [-8.6, 8.6].forEach((x) => [-5.6, -1, 3.6].forEach((z) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, 8, 0.4), beamM); p.position.set(x, 4, z); sc.add(p); }));
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), new THREE.MeshStandardMaterial({ color: '#ffd27a', emissive: '#ffb84a', emissiveIntensity: 3 })); lamp.position.set(1.5, 5.2, -1.2); sc.add(lamp);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2), beamM); cord.position.set(1.5, 5.85, -1.2); sc.add(cord);
  const pl = new THREE.PointLight('#ffbf6a', 18, 14, 1.6); pl.position.copy(lamp.position); sc.add(pl);
  // light shafts through gaps in the wall
  const shaftM = new THREE.MeshBasicMaterial({ color: '#ffe0a0', transparent: true, opacity: 0.08, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  BARNX.shafts = [];
  [-3, 0.5, 3.5].forEach((x, k) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 1.1, 9, 10, 1, true), shaftM.clone()); s.position.set(x, 3.6, -2); s.rotation.z = -0.55; s.rotation.x = 0.15; sc.add(s); BARNX.shafts.push({ m: s, ph: k * 2 }); });
  const tireM = new THREE.MeshStandardMaterial({ color: '#1f1f22', roughness: 0.9 });
  for (let k = 0; k < 3; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.18, 8, 16), tireM); t.rotation.x = Math.PI / 2; t.position.set(-7.4, 0.18 + k * 0.36, -4.4); t.castShadow = true; sc.add(t); }
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.8, 12), new THREE.MeshStandardMaterial({ color: '#8c2d22', roughness: 0.6, metalness: 0.3 })); can.position.set(7, 0.4, -4.6); sc.add(can);
  // dust floating in the air
  BARNX.dust = [];
  for (let k = 0; k < 40; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#ffe6b0', transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.setScalar(rand(0.05, 0.12)); sp.position.set(rand(-6, 6), rand(0.5, 5.5), rand(-5, 3)); sc.add(sp); BARNX.dust.push({ sp, v: rand(0.05, 0.18), ph: Math.random() * 6 }); }
  BARNX.hayM = new THREE.MeshStandardMaterial({ map: hayT, roughness: 1 });
  BARNX.cam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 80);
  BARNX.built = true;
}
function barnPick(rarity) { const fresh = CARS.filter((x) => x.special === 'barn' && x.rarity === rarity && !ownsCar(x.id)); return fresh.length ? pick(fresh) : null; }
async function startBarnScene(found, rarity, cost) {
  if (found) await need(['car:' + found.model]);
  AU.whoosh(); await wipe();
  if (!BARNX.built) buildBarnScene();
  const sc = BARNX.scene;
  (BARNX.temp || []).forEach((o) => { // last find's crate, bales and car: free what they own
    sc.remove(o); if (o.userData.car) { disposeCar(o.userData.car); return; }
    o.traverse((m) => { if (!m.isMesh) return; m.geometry.dispose(); if (m.material === BARNX.hayM) return; if (m.material.map && m.material.map !== TEX.glow) m.material.map.dispose(); m.material.dispose(); });
  }); BARNX.temp = [];
  const add = (o) => { sc.add(o); BARNX.temp.push(o); return o; };
  const col = RARITY[rarity].col;
  // the crate (glows in the rarity color) sits behind a wall of hay
  const crate = add(new THREE.Group()); crate.position.set(0, 0, -2.6);
  const crateM = new THREE.MeshStandardMaterial({ color: '#8a5a32', roughness: 0.85, emissive: col, emissiveIntensity: 0.25 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2, 2.6), crateM); box.position.y = 1; box.castShadow = true; crate.add(box);
  const slatM = new THREE.MeshStandardMaterial({ color: '#5c3a1e', roughness: 0.9 });
  [-1.6, 0, 1.6].forEach((x) => { const s = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.06, 2.66), slatM); s.position.set(x, 1, 0); crate.add(s); });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: signTex('?', col, '#ffffff', 256, 256), transparent: true })); q.position.set(0, 1.1, 1.32); crate.add(q);
  const aura = new THREE.Mesh(new THREE.PlaneGeometry(9, 6), new THREE.MeshBasicMaterial({ map: TEX.glow, color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); aura.position.set(0, 1.4, -1.4); crate.add(aura);
  const crateL = add(new THREE.PointLight(col, 0, 9, 1.4)); crateL.position.set(0, 1.6, -0.8);
  // hay bales stacked in front, two rows
  const bales = [];
  const spots = [[-2.1, 0, 0], [0, 0, 0], [2.1, 0, 0], [-1.05, 1, 0], [1.05, 1, 0], [0, 2, 0], [-2.5, 0, 1.25], [2.5, 0, 1.25]];
  spots.forEach(([x, row, dz], k) => {
    const b = add(new THREE.Mesh(new THREE.BoxGeometry(2, 1, 1.15), BARNX.hayM)); b.position.set(x, 0.5 + row, -0.6 + dz + rand(-0.08, 0.08)); b.rotation.y = rand(-0.08, 0.08); b.castShadow = true; b.receiveShadow = true;
    [-0.5, 0.5].forEach((ox) => { const tw = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.02, 1.17), new THREE.MeshStandardMaterial({ color: '#6b4a22' })); tw.position.x = ox; b.add(tw); });
    bales.push({ m: b, row, gone: false, t: 0, vx: 0, vy: 0, vz: 0, spin: 0 });
  });
  let car = null;
  if (found) { car = makeCar(found.model, { paint: found.paint, finish: found.finish, rims: 'chrome', glow: rarity === 'legendary' ? '#ffcf3d' : null }); car.root.position.set(0, 0, -2.6); car.root.visible = false; add(car.root); }
  const B = { found, rarity, cost, stage: 'hay', t: 0, cam: 0, crateT: 0, pop: 0, shake: 0, done: false };
  BARNX.run = B;
  MG.active = true; MG.kind = 'barn'; MG.quit = false; MG.scene = sc; MG.cam = BARNX.cam;
  const el = mgOverlay('Barn Find'); el.classList.add('barnfind');
  $('#mgBody').innerHTML = `<div class="bfHint" id="bfHint">Tap the hay bales to move them</div><div class="bfCard" id="bfCard" hidden></div>`;
  const hint = $('#bfHint'), card = $('#bfCard');
  const left = () => bales.filter((b) => !b.gone).length;
  $('#mgInfo').textContent = `${left()} bales`;
  const toss = (b) => {
    // a bale can only move once nothing sits on top of it
    if (bales.some((o) => !o.gone && o.row > b.row && Math.abs(o.m.position.x - b.m.position.x) < 1.9)) { AU.error(); b.wob = 0.3; hint.textContent = 'Move the top bales first'; return; }
    b.gone = true; const side = b.m.position.x >= 0 ? 1 : -1;
    b.vx = side * rand(5, 7.5); b.vy = rand(4, 6); b.vz = rand(1, 3); b.spin = rand(-6, 6);
    AU.tone(180 + Math.random() * 60, 0.12, 'triangle', 0.08); if (navigator.vibrate) navigator.vibrate(12);
    B.shake = 0.08;
    const n = left(); $('#mgInfo').textContent = n ? `${n} bales` : '';
    if (!n) { B.stage = 'crate'; hint.textContent = 'Something is glowing. Tap the crate!'; AU.beep(true); }
    else hint.textContent = n > 4 ? 'Keep going' : n > 1 ? 'Almost there' : 'One more';
  };
  const openCrate = () => {
    if (B.stage !== 'crate') return; B.stage = 'open'; B.crateT = 0; hint.textContent = '';
    AU.levelUp(); B.shake = 0.18; if (navigator.vibrate) navigator.vibrate([20, 40, 30]);
  };
  const onDown = (e) => {
    if (MG.kind !== 'barn' || e.target.closest('#mgQuit') || e.target.closest('#bfCard')) return;
    const r = renderer.domElement.getBoundingClientRect();
    const v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    _ray.setFromCamera(v, BARNX.cam);
    if (B.stage === 'hay') {
      const hit = _ray.intersectObjects(bales.filter((b) => !b.gone).map((b) => b.m), true)[0];
      if (hit) { let o = hit.object; while (o.parent && !bales.find((b) => b.m === o)) o = o.parent; const b = bales.find((x) => x.m === o); if (b) toss(b); }
    } else if (B.stage === 'crate') { if (_ray.intersectObject(box, false)[0]) openCrate(); else hint.textContent = 'Tap the glowing crate'; }
  };
  el.onpointerdown = onDown;
  const showCard = () => {
    B.stage = 'card';
    if (found) {
      card.innerHTML = `<div class="bfRar" style="background:${col}">${RARITY[rarity].name}</div><b>${esc(found.name)}</b><p>${esc(found.blurb)}</p><div class="bfStats"><span><i>${found.hp}</i>hp</span><span><i>${finishDef(found.finish).name}</i>finish</span><span><i>${found.seats || 2}</i>seats</span></div><button class="btn red wide" data-act="barnHome">Take it home</button>`;
    } else {
      const coins = Math.round(cost * (rarity === 'legendary' ? 3 : rarity === 'epic' ? 1.6 : 1.1)), gems = rarity === 'legendary' ? 10 : rarity === 'epic' ? 5 : 2;
      B.pay = { coins, gems };
      card.innerHTML = `<div class="bfRar" style="background:${col}">${RARITY[rarity].name} parts</div><b>Spare parts!</b><p>You already own every ${RARITY[rarity].name.toLowerCase()} barn car, so you sold what was in the crate.</p><div class="bfStats"><span><i>${fmt(coins)}</i>cash</span><span><i>${gems}</i>gems</span></div><button class="btn red wide" data-act="barnHome">Collect</button>`;
    }
    card.hidden = false; bindActions(card);
  };
  MG.update = (dt) => {
    B.t += dt;
    for (const b of bales) {
      if (b.wob) { b.wob = Math.max(0, b.wob - dt); b.m.rotation.z = Math.sin(b.wob * 60) * b.wob * 0.15; }
      if (!b.gone) continue;
      if (b.t > 1.6) { b.m.visible = false; continue; }
      b.t += dt; b.vy -= 18 * dt; b.m.position.x += b.vx * dt; b.m.position.y = Math.max(0.5, b.m.position.y + b.vy * dt); b.m.position.z += b.vz * dt;
      if (b.m.position.y <= 0.5 && b.vy < 0) { b.vy *= -0.3; b.vx *= 0.6; b.spin *= 0.5; }
      b.m.rotation.z += b.spin * dt; b.m.scale.setScalar(Math.max(0.01, 1 - Math.max(0, b.t - 1.1) * 2));
    }
    // the crate glows brighter as the hay comes off
    const reveal = 1 - left() / bales.length;
    if (B.stage !== 'open' && B.stage !== 'card') {
      const pulse = 0.5 + 0.5 * Math.sin(B.t * 4);
      crateM.emissiveIntensity = 0.15 + reveal * (0.4 + pulse * 0.5); aura.material.opacity = reveal * (0.35 + pulse * 0.25); crateL.intensity = reveal * (6 + pulse * 6);
      if (B.stage === 'crate') crate.scale.setScalar(1 + pulse * 0.03);
    }
    if (B.stage === 'open') {
      B.crateT += dt; const k = B.crateT;
      // shake, then the boards fly apart in a flash and the car rolls forward
      crate.position.x = k < 0.6 ? Math.sin(k * 70) * 0.06 : 0;
      if (k > 0.6 && box.visible) { box.visible = false; q.visible = false; crate.children.forEach((s) => { if (s !== aura && s !== box && s !== q) { s.userData.v = new THREE.Vector3(rand(-4, 4), rand(4, 8), rand(2, 5)); s.userData.s = rand(-5, 5); } }); confetti(70); if (car) { car.root.visible = true; B.pop = 0; } }
      if (k > 0.6) {
        crate.children.forEach((s) => { const v = s.userData.v; if (!v) return; v.y -= 16 * dt; s.position.addScaledVector(v, dt); s.rotation.x += s.userData.s * dt; if (s.position.y < -3) s.visible = false; });
        aura.material.opacity = Math.max(0.3, 1.4 - (k - 0.6) * 0.8); crateL.intensity = Math.max(5, 30 - (k - 0.6) * 16);
        if (car) { B.pop = Math.min(1, B.pop + dt * 1.8); const e = 1 + Math.sin(B.pop * Math.PI) * 0.12; car.root.scale.setScalar(B.pop * e); car.root.position.z = -2.6 + Math.min(1, (k - 0.6) / 1.4) * 2.4; car.spin -= dt * 6 * Math.max(0, 1 - (k - 0.6) / 1.4); spinWheels(car); }
      }
      if (k > 2.2) showCard();
    }
    if (B.stage === 'card' && car) car.root.rotation.y += dt * 0.6;
    for (const s of BARNX.shafts) s.m.material.opacity = 0.06 + 0.03 * Math.sin(B.t * 0.8 + s.ph);
    for (const d of BARNX.dust) { d.sp.position.y += d.v * dt; d.sp.position.x += Math.sin(B.t + d.ph) * 0.002; if (d.sp.position.y > 5.8) d.sp.position.y = 0.4; }
    // camera: wide on the hay, then eases in toward the crate and car
    const c = BARNX.cam, portrait = innerWidth < innerHeight; c.aspect = innerWidth / innerHeight; c.fov = portrait ? 62 : 46; c.updateProjectionMatrix();
    const goal = B.stage === 'hay' ? 0 : B.stage === 'crate' ? 0.4 : 1; B.cam = lerp(B.cam, goal, 1 - Math.pow(0.15, dt));
    B.shake = Math.max(0, B.shake - dt * 0.4);
    const d = (portrait ? 11 : 8.5) - B.cam * (portrait ? 2.5 : 1.8), y = 2.8 - B.cam * 0.6;
    c.position.set(Math.sin(B.t * 0.25) * 0.5 + rand(-B.shake, B.shake), y + rand(-B.shake, B.shake), d);
    c.lookAt(0, B.stage === 'card' && portrait ? 0.4 : 1.3, -1.6);
    renderer.shadowMap.needsUpdate = true;
  };
}
// grants the car (or the parts payout) whenever the scene ends, even if they close it early
function barnFinish() {
  const B = BARNX.run; if (!B || B.done) return; B.done = true;
  if (B.found) {
    const d = B.found;
    if (S.cars.length >= maxCars()) { const v = Math.round(d.price * 0.5); addCoins(v, { x: innerWidth / 2, y: innerHeight / 2 }); toast(`Lot is full (${maxCars()} cars). Sold the ${d.name} for $${fmt(v)}.`, 'bad'); }
    else { const c = { uid: S.nextUid++, id: d.id, paint: d.paint, finish: d.finish || 'gloss', glow: d.rarity === 'legendary' ? '#ffcf3d' : null, ride: 'stock', rims: 'chrome', eng: 0, tires: 0, gear: 0, nitro: 0 }; S.cars.push(c); carSel = c.uid; syncLot(); toast(`${d.name} is parked in your garage`, 'good'); }
  } else if (B.pay) { S.gems += B.pay.gems; addCoins(B.pay.coins, { x: innerWidth / 2, y: innerHeight * 0.4 }); }
  else { const coins = Math.round(B.cost * 1.1); addCoins(coins, { x: innerWidth / 2, y: innerHeight * 0.4 }); }
  saveSoon();
}
ACTS.barnHome = async () => { barnFinish(); AU.whoosh(); await wipe(); mgClose(); if (UI.view) renderSheet(); };
ACTS.claimSpecial = (id) => { const d = carDef(id); if (!d || ownsCar(id) || !specialReady(d)) return; grantCar(id, 'Event prize'); };
function checkSpecials() {
  if (!S.notified) S.notified = {};
  for (const d of CARS) if (d.special && d.special !== 'barn' && !ownsCar(d.id) && !S.notified[d.id] && specialReady(d)) { S.notified[d.id] = 1; toast(`${d.name} unlocked! Claim it in My Cars › Dealer`, 'good'); }
}
ACTS.selCar = (uid) => { pvCancel(true); carSel = +uid; AU.click(); renderSheet(); focusCar(); WORK.dealer = null; dealerBar(); workEnter(); workFocus('full'); };
ACTS.carPrev = () => { pvCancel(true); const k = S.cars.findIndex((c) => c.uid === carSel); carSel = S.cars[(k - 1 + S.cars.length) % S.cars.length].uid; renderSheet(); focusCar(); AU.click(); };
ACTS.carNext = () => { pvCancel(true); const k = S.cars.findIndex((c) => c.uid === carSel); carSel = S.cars[(k + 1) % S.cars.length].uid; renderSheet(); focusCar(); AU.click(); };
ACTS.setActive = () => { S.activeCar = carSel; AU.buy(); toast('Race car set!', 'good'); syncLot(); renderSheet(); saveSoon(); };
ACTS.sellCar = () => {
  const c = S.cars.find((x) => x.uid === carSel), d = carDef(c.id), val = Math.round(d.price * 0.5);
  modal(`<h3>Sell ${esc(d.name)}?</h3><p>You'll get $${fmt(val)}. Upgrades and style are not refunded.</p><div class="acts"><button class="btn ghost" data-act="closeModal">Keep it</button><button class="btn red" data-act="sellYes">Sell</button></div>`);
};
ACTS.sellYes = () => {
  const k = S.cars.findIndex((x) => x.uid === carSel); if (k < 0 || S.cars.length < 2) return;
  const c = S.cars[k]; const val = Math.round(carDef(c.id).price * 0.5);
  S.cars.splice(k, 1); if (S.activeCar === c.uid) S.activeCar = S.cars[0].uid; carSel = S.activeCar;
  addCoins(val, { x: innerWidth / 2, y: innerHeight / 2 }); closeModal(); syncLot(); renderSheet(); saveSoon();
};
ACTS.finish = (id) => {
  const c = S.cars.find((x) => x.uid === carSel), f = finishDef(id); if ((c.finish || 'gloss') === id) return;
  if (f.l > S.level) { toast(`${f.name} unlocks at level ${f.l}`, 'bad'); AU.error(); return; }
  if (f.rl && !rlHas('fin:' + id)) return;
  pvStart(c, { finish: id }, f.price || 0, f.name);
};
const curCar = () => S.cars.find((x) => x.uid === carSel);
function restyled(c, txt) { if (WORK.on && WORK.car) WORK.pop = 0; AU.buy(); syncLot(); renderSheet(); saveSoon(); const e = lotCars.get(c.uid); if (e) { floatText(e.car.root.position.clone().setY(1.6), txt || 'Fresh!', '#fff'); sparkle(e.car.root.position); } }
ACTS.customPaint = () => {
  const c = curCar(), v = ($('#cpick') || {}).value; if (!/^#[0-9a-f]{6}$/i.test(v || '') || v.toLowerCase() === c.paint.toLowerCase()) return;
  pvStart(c, { paint: v.toLowerCase() }, COSMETIC_COST.custom, 'Custom paint');
};
ACTS.pvCancel = () => pvCancel();
function workWrapActs() { // move the work-bay camera to the part each button changes
  const F = { part: (k) => ({ spoiler: 'spoiler', roof: 'roof', bumper: 'front', exhaust: 'rear', livery: 'side' })[k], partCol: (k) => ({ spoilerCol: 'spoiler', roofCol: 'roof', bumperCol: 'front' })[k], stripeCol: () => 'side', smoke: () => 'wheelRear', plate: () => 'rear', plateOff: () => 'rear',
    cos: (k) => ({ paint: 'full', rims: 'wheel', ride: 'wheel', glow: 'under' })[k], finish: () => 'full', customPaint: () => 'full', upg: (k) => ({ eng: 'engine', tires: 'wheel', gear: 'under', nitro: 'rear' })[k] };
  for (const k in F) { const f = ACTS[k]; if (!f) continue; ACTS[k] = (...a) => { const r = f(...a); if (WORK.on) { const t = F[k](...a); if (t) workFocus(t); } return r; }; }
}
ACTS.pvBuy = () => pvBuy();
ACTS.part = (kind, id) => {
  const c = curCar(), p = (PARTS[kind] || []).find((x) => x.id === id); if (!p || (c[kind] || 'none') === id) return;
  if (p.l > S.level) { toast(`${p.name} unlocks at level ${p.l}`, 'bad'); AU.error(); return; }
  pvStart(c, { [kind]: id === 'none' ? undefined : id }, p.price || 0, id === 'none' ? 'Remove ' + kind : p.name, id !== 'none' ? Math.max(2, Math.round(p.price / 150)) : 0);
};
ACTS.partCol = (key, val) => { const c = curCar(); if ((c[key] || 'body') === val) return; pvStart(c, { [key]: val === 'body' ? undefined : val }, COSMETIC_COST.partCol, 'Part color'); };
ACTS.stripeCol = (val) => { const c = curCar(); if ((c.stripeCol || '#f5f5f5') === val) return; pvStart(c, { stripeCol: val }, COSMETIC_COST.stripe, 'Stripe color'); };
ACTS.smoke = (val) => { const c = curCar(); if ((c.smoke || SMOKES[0]) === val) return; pvStart(c, { smoke: val === SMOKES[0] ? undefined : val }, COSMETIC_COST.smoke, 'Tire smoke'); };
ACTS.plate = () => {
  const c = curCar(), v = (($('#plateIn') || {}).value || '').toUpperCase().replace(/[^A-Z0-9 -]/g, '').trim().slice(0, 7);
  if (!v) { toast('Type up to 7 letters or numbers'); return; } if (v === c.plate) return;
  pvStart(c, { plate: v }, COSMETIC_COST.plate, 'Plate ' + v);
};
ACTS.decalCol = (val) => { const c = curCar(); if (!/^#[0-9a-f]{6}$/i.test(val) || (c.decalCol || '') === val) return; pvStart(c, { decalCol: val }, COSMETIC_COST.stripe, 'Decal color'); };
ACTS.carNum = () => { const c = curCar(), n = Math.floor(Number((($('#numIn') || {}).value || '').replace(/\D/g, ''))); if (!(n >= 0 && n <= 99)) { toast('Pick a number from 0 to 99'); return; } if (n === (c.num ?? 7)) return; pvStart(c, { num: n }, COSMETIC_COST.plate, 'Number ' + n); };
ACTS.plateOff = () => { const c = curCar(); c.plate = undefined; restyled(c, 'Removed'); };
ACTS.cos = (kind, val) => {
  const c = S.cars.find((x) => x.uid === carSel);
  const cur = c[kind] || (kind === 'wsz' ? 'stock' : ''); if (cur === (val || '')) return;
  if (kind === 'wsz' && !WHEEL_SIZES.some((w) => w.id === val)) return;
  if (kind === 'rims' && (RIMS.find((r) => r.id === val) || {}).rl && !rlHas('rim:' + val)) return;
  if (kind === 'glow' && RL_GLOWS.includes(val) && !rlHas('glow:' + val)) return;
  if (kind === 'glow' && !val) { c.glow = null; syncLot(); renderSheet(); saveSoon(); return; }
  pvStart(c, { [kind]: val || null }, COSMETIC_COST[kind], { paint: 'New paint', rims: 'New rims', ride: 'New ride height', glow: 'Underglow', wsz: 'New wheel size' }[kind] || 'New look');
};
ACTS.look = (kind, val) => {
  const c = S.cars.find((x) => x.uid === carSel); if (!c) return;
  const L = { tint: TINTS, trim: TRIMS, hl: HEADLIGHTS, tl: TAILS, camber: CAMBERS }[kind];
  if (kind === 'roofTone') { if (val && !ROOF_TONES.includes(val)) return; if ((c.roofTone || '') === (val || '')) return; pvStart(c, { roofTone: val || undefined }, val ? COSMETIC_COST.roofTone : 0, val ? 'Two-tone roof' : 'Roof back to body color'); return; }
  if (!L || !L.some((x) => x.id === val) || (c[kind] || 'stock') === val) return;
  const def = L.find((x) => x.id === val);
  pvStart(c, { [kind]: val === 'stock' ? undefined : val }, val === 'stock' ? 0 : COSMETIC_COST[kind], { tint: 'Window tint', trim: 'Trim', hl: 'Headlights', tl: 'Tail lights', camber: 'Camber' }[kind] + ': ' + def.name);
};
ACTS.upg = (id) => {
  const c = S.cars.find((x) => x.uid === carSel), u = UPGRADES.find((x) => x.id === id);
  if (c[id] >= u.max) return; const cost = upgradeCost(c, u), pi0 = carStats(c).pi;
  pvStart(c, { [id]: c[id] + 1 }, cost, `${u.name} ${c[id] + 1}/${u.max}`, Math.round(cost / 60));
  if (PV) { PV.label += ` · PI ${pi0}→${carStats(c).pi}`; pvBar(); }
};
ACTS.buyCar = (id) => {
  const d = carDef(id); if (!d || d.l > S.level) return;
  if (UI.view && UI.view.title === 'My Cars') { pvCancel(true); AU.click(); workEnter(id).then(() => { WORK.dealer = id; workFocus('full'); WORK.auto = true; dealerBar(); workSyncCar(true); }); return; }
  modal(`<h3>${esc(d.name)}</h3><p>${esc(d.blurb)}</p><div class="big">$${fmt(carPrice(d))}</div><div class="acts"><button class="btn ghost" data-act="closeModal">Not now</button><button class="btn" data-act="buyCarYes" data-a="${id}">Buy it</button></div>`);
};
ACTS.buyCarYes = async (id) => {
  if (S.cars.length >= maxCars()) { toast(`Your lot holds ${maxCars()} cars per shop. Sell one first.`, 'bad'); AU.error(); closeModal(); return; }
  const d = carDef(id), price = carPrice(d); if (S.coins < price) { spend(price); return; }
  closeModal(); await need(['car:' + d.model]); if (!spend(price)) return;
  const c = { uid: S.nextUid++, id, paint: d.paint, glow: null, ride: 'stock', rims: 'stock', eng: 0, tires: 0, gear: 0, nitro: 0, ...stockLook(d) };
  S.cars.push(c); carSel = c.uid; AU.levelUp(); confetti(30); closeModal(); syncLot();
  addXp(Math.max(5, Math.round(price / 100)));
  toast(`${d.name} is in your lot!`, 'good');
  // drive the new car into the lot
  const e = lotCars.get(c.uid);
  if (e) { const spot = e.car.root.position.clone(); e.car.driving = true; e.car.root.position.set(CARS_X, 0, 14); driveAlong(e.car.root, [new THREE.Vector3(CARS_X, 0, 14), new THREE.Vector3(CARS_X, 0, 6.6), new THREE.Vector3(CARS_X, 0, 0.6), new THREE.Vector3(spot.x, 0, spot.z < 0 ? -0.2 : 0.4), spot], { speed: 8, face: true, car: e.car, onDone: () => { e.car.driving = false; e.car.root.rotation.y = 0; } }); }
  if (UI.view) { UI.view.tab = 'garage'; renderSheet(); } focusCar(); saveSoon();
};

// one car is 25% off each day, picked from cars you can buy at your level
function dailyDeal() {
  const d = new Date(now()); const seed = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate();
  const pool = CARS.filter((c) => c.price > 0 && c.l <= S.level); if (!pool.length) return null;
  return pool[seed % pool.length].id;
}
const carPrice = (x) => (x.id === dailyDeal() ? Math.round(x.price * 0.75 / 10) * 10 : x.price);
/* ------------------------------------------------------------------ UI: shop (decor, bays, crew) */
let shopSlot = null;
function upgNext(br) { const n = upg(br.id); return n < br.tiers.length ? br.tiers[n] : null; }
function upgAffordable() { return SHOP_TREE.filter((br) => { const t = upgNext(br); return t && t.l <= S.level && S.coins >= t.c; }).length; }
function upgSummary(br) {
  const n = upg(br.id);
  if (br.id === 'speed') return n ? `Jobs ${n * 10}% faster` : 'Make every job faster';
  if (br.id === 'money') return n ? `+${n * 8}% cash from jobs and trips` : 'Earn more from every job';
  return n ? `${n} of ${br.tiers.length} perks` : 'Handy perks for the shop';
}
// what each upgrade adds to the look of the shop (see dressPiece)
const UPG_LOOK = { money: ['a loyalty board out front', 'a five-star sign on the roof', 'a lit display of premium parts', 'fleet flags on the roof', 'a red carpet and search lights'],
  hustle: ['a neon coffee sign', 'an awning and a bench out front', 'a glowing gem sign', 'string lights over the lounge', 'a rooftop billboard'],
  speed: ['', '', '', 'a pit crew banner and race tires', 'a robot arm in every bay'] };
function upgView() {
  const bi = S.bays.length, bp = bayP(bi); // the next work bay to buy, if any
  const bay = bp ? `<div class="list"><div class="row ${S.level >= bp.l ? '' : 'lock'}"><span class="ic">${ICON.bay}</span><span class="mid"><b>Bay ${bi + 1}</b><small>${S.level >= bp.l ? `One more car at a time · you have ${bi}` : `Opens at level ${bp.l}`}</small></span><span class="end">${S.level >= bp.l ? `<button class="btn sm" data-act="buyBayShop" data-a="${bi}"><span class="tag c">${fmt(bp.c)}</span></button>` : `<span class="tag t">Lv ${bp.l}</span>`}</span></div></div>` : '';
  const prices = `<div class="list"><div class="row"><span class="ic">${ICON.star}</span><span class="mid"><b>Prices and reviews</b><small>Set what each job costs and see what customers say${S.reviews.length ? ` · ${revAvg().toFixed(1)} stars` : ''}</small></span><span class="end"><button class="btn sm" data-act="openPrices">Open</button></span></div></div>`;
  return `${prices}${bay}${SHOP_TREE.map((br) => {
    const n = upg(br.id);
    return `<div class="tree"><div class="treeHead"><span class="ic">${ICON[br.icon] || ICON.star}</span><span class="mid"><b>${esc(br.name)}</b><small>${esc(upgSummary(br))}</small></span><span class="tag x">${n}/${br.tiers.length}</span></div>${br.tiers.map((t, k) => {
      if (k < n || k > n + 1) return ''; // owned tiers sum up in the header; only the next two show
      const own = k < n, next = k === n, lock = t.l > S.level, look = (UPG_LOOK[br.id] || [])[k], desc = (t.desc || br.each).replace(/([^.!])$/, '$1.') + (look ? ` Adds ${look}.` : '');
      const end = own ? '<span class="tag x">Owned</span>' : next ? (lock ? `<span class="tag t">Lv ${t.l}</span>` : `<button class="btn sm" data-act="buyUpg" data-a="${br.id}"><span class="tag c">${fmt(t.c)}</span></button>`) : `<span class="tag t">${lock ? `Lv ${t.l}` : fmt(t.c)}</span>`;
      return `<div class="node ${own ? 'own' : next ? 'next' : 'later'}"><i class="pip"></i><span class="mid"><b>${esc(t.name)}</b><small>${esc(desc)}</small></span><span class="end">${end}</span></div>`;
    }).join('')}</div>`;
  }).join('')}${wzTree()}${garageTree()}${comfortTree()}<div class="sec">Get more customers</div>${adsView()}`;
}
// customer comfort: the old waiting-area steps, bought here one at a time. Each step means bigger tips on crew jobs.
function comfortTree() {
  const nx = waitNext(), n = WAIT_PATH.filter(waitOwn).length;
  return `<div class="tree"><div class="treeHead"><span class="ic">${ICON.star}</span><span class="mid"><b>Customer comfort</b><small>Tips on crew jobs +${Math.round(loungeTip() * 100)}%</small></span><span class="tag x">${n}/${WAIT_PATH.length}</span></div>${WAIT_PATH.map((st, k) => {
    if (waitOwn(st) || nx < 0 || k < nx || k > nx + 1) return '';
    const d = waitDef(st), own = waitOwn(st), next = k === nx, lock = d.l > S.level;
    const what = st.k === 'seat' ? `Tips +${Math.round(d.tip * 100)}% in all from seating` : `Tips +${Math.round(d.tip * 100)}%`;
    const end = own ? '<span class="tag x">Owned</span>' : next ? (lock ? `<span class="tag t">Lv ${d.l}</span>` : `<button class="btn sm" data-act="waitBuy" data-a="${k}"><span class="tag c">${fmt(d.price)}</span></button>`) : `<span class="tag t">${lock ? `Lv ${d.l}` : fmt(d.price)}</span>`;
    return `<div class="node ${own ? 'own' : next ? 'next' : 'later'}"><i class="pip"></i><span class="mid"><b>${esc(d.name)}</b><small>${what}</small></span><span class="end">${end}</span></div>`;
  }).join('')}</div>`;
}
ACTS.buyUpg = (id, _b, _el, free) => {
  const br = SHOP_TREE.find((b) => b.id === id), t = br && upgNext(br); if (!t) return;
  if (t.l > S.level) { toast(`Unlocks at level ${t.l}`, 'bad'); AU.error(); return; }
  const before = speedMult();
  if (free !== 'free' && !spend(t.c)) return;
  if (!S.upg) S.upg = {};
  S.upg[id] = upg(id) + 1;
  if (id === 'speed') { // running jobs finish sooner too
    const k = speedMult() / before, tn = now();
    for (const b of S.bays) if (b.job && b.job.crew && b.job.end > tn) b.job.end = tn + (b.job.end - tn) * k;
    const n = upg('speed'); if (n === 1 || n === 3) refreshBayKit('tool'); else if (n === 2) refreshBayKit('lift');
  }
  AU.levelUp(); confetti(26); addXp(Math.max(5, Math.round(t.c / 80)));
  const fresh = rebuildShopDress(true);
  if (fresh && camState.scene === 'shop') { closeSheet(); camFocus(new THREE.Vector3(fresh.anchor.x, 0, clamp(fresh.anchor.z - 2, -4, 2)), 1.2); }
  toast(fresh ? `${t.name} installed! Look at the shop.` : `${t.name} installed!`, 'good');
  renderSheet(); refreshNavDots(); saveSoon();
};
ACTS.favCar = (uid) => { uid = +uid; if (!S.cars.some((c) => c.uid === uid)) return; S.fav = uid; PODIUM.key = ''; syncPodium(); AU.click(); toast(garageLv() >= 2 ? 'On the podium now' : 'Set as your favorite. It goes on the podium once you have a Showroom', 'good'); renderSheet(); saveSoon(); };
ACTS.buyGarage = () => {
  const nx = GARAGE[garageLv() + 1]; if (!nx) return;
  if (nx.l > S.level) { toast(`Unlocks at level ${nx.l}`, 'bad'); AU.error(); return; }
  if (!spend(nx.c)) return;
  S.garage = garageLv() + 1; saveSoon();
  AU.levelUp(); confetti(40); addXp(Math.max(10, Math.round(nx.c / 120)));
  rebuildCarsRoom(); syncPodium();
  // show off the new garage
  closeSheet(); goScene('cars');
  toast(`${nx.name} built! ${nx.cap} car spots now.`, 'good');
};
function openShop(tab = 'upg', slot = null) {
  shopSlot = slot; storeSeenN = upgAffordable(); refreshNavDots();
  if (tab === 'crew' || tab === 'apps') { openReception(tab); return; }
  setNav('shop');
  if (camState.scene !== 'shop') goScene('shop', { instant: true });
  if (slot !== null) camFocus(SLOTS[slot].clone(), 1.6); else camFocus(new THREE.Vector3(11.5, 0, -1), 1.15);
  openSheet('Store', (t) => shopView(t), { tabs: [['upg', 'Upgrades'], ['decor', 'Decor'], ['style', 'Looks'], ['move', 'Move up']], tab: tab === 'bays' ? 'upg' : tab === 'gems' ? 'upg' : tab, tall: true });
}
// Reception: applicants come to the front desk here, and you manage your crew
async function openReception(tab) { // Staff: a small centered window with Hire and your crew
  if (UI.view) closeSheet();
  if (!S.apps.length) fillApps();
  staffModal(tab === 'crew' ? 'crew' : S.crew.length >= crewMax() || !S.apps.length ? 'crew' : 'hire');
}
// a photo card of one of your cars, to save or send to a friend
let photoR = null, photoUrl = '', photoName = '';
function carPhoto(c) {
  const d = carDef(c.id), st = carStats(c), W = 720, H = 960, CH = 600;
  if (!photoR) { photoR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); photoR.setPixelRatio(1); photoR.setSize(W, CH, false); photoR.outputColorSpace = THREE.SRGBColorSpace; photoR.toneMapping = THREE.ACESFilmicToneMapping; }
  const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#ffffff', '#4a5368', 2.1));
  const key = new THREE.DirectionalLight('#fff4e0', 2.6); key.position.set(4, 7, 6); sc.add(key);
  const rimL = new THREE.DirectionalLight('#9fd8ff', 1.4); rimL.position.set(-6, 3, -5); sc.add(rimL);
  const car = makeCar(d.model, c); sc.add(car.root); if (car.shadow) car.shadow.material.opacity = 0.7;
  car.root.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(car.root), size = bb.getSize(new THREE.Vector3()), ctr = bb.getCenter(new THREE.Vector3());
  const cam = new THREE.PerspectiveCamera(28, W / CH, 0.1, 200), rad = size.length() * 0.5, dist = rad / Math.sin(18 * Math.PI / 180);
  const dir = new THREE.Vector3(0.78, 0.34, 0.62).normalize();
  cam.position.copy(ctr).addScaledVector(dir, dist); cam.lookAt(ctr.x, ctr.y - size.y * 0.08, ctr.z);
  photoR.render(sc, cam); disposeCar(car);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#20345c'); bg.addColorStop(0.62, '#14223d'); bg.addColorStop(1, '#0c1424'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W / 2, 400, 20, W / 2, 400, 360); glow.addColorStop(0, 'rgba(31,209,178,.35)'); glow.addColorStop(1, 'rgba(31,209,178,0)'); g.fillStyle = glow; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(W / 2, 500, 290, 44, 0, 0, Math.PI * 2); g.fill();
  g.drawImage(photoR.domElement, 0, 90);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.fillStyle = '#ffc533'; g.font = '400 30px Bungee, sans-serif'; g.fillText(cleanBrand(S.brand).name.toUpperCase().slice(0, 28), W / 2, 66);
  g.fillStyle = '#ffffff'; g.font = '400 52px Bungee, sans-serif';
  let nm = d.name; while (g.measureText(nm).width > W - 60 && nm.length > 4) nm = nm.slice(0, -2) + '…';
  g.fillText(nm, W / 2, 740);
  // class badge, PI and power on one line
  const line = `PI ${st.pi}  ·  ${Math.round(st.hp)} HP`; g.font = '400 34px Bungee, sans-serif'; const lw = g.measureText(line).width, bx = W / 2 - (lw + 70) / 2;
  g.fillStyle = st.cls.col; g.strokeStyle = '#0c1424'; g.lineWidth = 4; g.beginPath(); g.roundRect(bx, 774, 56, 52, 12); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.font = '400 32px Bungee, sans-serif'; g.fillText(st.cls.c, bx + 28, 812);
  g.fillStyle = '#e8edf6'; g.font = '400 34px Bungee, sans-serif'; g.textAlign = 'left'; g.fillText(line, bx + 70, 813); g.textAlign = 'center';
  if (c.plate) { g.fillStyle = '#f4f1e8'; g.strokeStyle = '#0c1424'; g.lineWidth = 4; g.beginPath(); g.roundRect(W / 2 - 110, 846, 220, 54, 10); g.fill(); g.stroke(); g.fillStyle = '#1f2633'; g.font = '400 30px Bungee, sans-serif'; g.fillText(String(c.plate).slice(0, 7), W / 2, 884); }
  if (cleanBrand(S.brand).name.toUpperCase() !== 'LUGNUT LANE') { g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '400 22px Bungee, sans-serif'; g.fillText('LUGNUT LANE', W / 2, H - 22); }
  photoName = d.name.replace(/[^\w -]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'my-car';
  return cv.toDataURL('image/png');
}
ACTS.carPhoto = () => {
  const c = S.cars.find((x) => x.uid === carSel) || S.cars[0]; if (!c) return; AU.click();
  try { photoUrl = carPhoto(c); } catch (e) { console.warn('photo', e); toast('Could not take the photo on this device', 'bad'); return; }
  const canShare = !!(navigator.share && navigator.canShare);
  modal(`<h3>Car photo</h3><img class="carphoto" src="${photoUrl}" alt="Photo of your car"><div class="acts"><button class="btn ghost" data-act="photoSave">Save</button>${canShare ? '<button class="btn ghost" data-act="photoShare">Share</button>' : ''}<button class="btn" data-act="closeModal">Done</button></div>`);
};
ACTS.photoSave = () => { if (!photoUrl) return; const a = document.createElement('a'); a.href = photoUrl; a.download = `${photoName}.png`; document.body.appendChild(a); a.click(); a.remove(); toast('Photo saved'); };
ACTS.photoShare = async () => {
  if (!photoUrl) return;
  try { const blob = await (await fetch(photoUrl)).blob(), file = new File([blob], `${photoName}.png`, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: 'My car in Lugnut Lane' }); else ACTS.photoSave(); }
  catch (e) { if (e && e.name !== 'AbortError') ACTS.photoSave(); }
};
// a staff ID photo: the worker's own 3D character, drawn once into a small picture
const PORTRAIT = new Map(); let portraitR = null;
const portraitKey = (w) => w.id + '|' + w.model + '|' + (w.hatC || w.color) + '|' + (ASSETS['chr:' + w.model] ? 1 : 0);
// Lazy portraits for long lists: a cached face shows at once, a new one is drawn one per frame after the list is up, so a tap never waits on a dozen renders.
const picQ = [];
function lazyPic(w) {
  if (PORTRAIT.has(portraitKey(w))) return PORTRAIT.get(portraitKey(w));
  if (!picQ.some((x) => x.id === w.id)) picQ.push(w);
  if (picQ.length === 1) requestAnimationFrame(drainPics);
  return '';
}
function drainPics() {
  const w = picQ.shift(); if (!w) return;
  const url = portraitOf(w);
  document.querySelectorAll(`img[data-pid="${CSS.escape(w.id)}"]`).forEach((im) => { im.src = url; im.classList.add('in'); });
  if (picQ.length) requestAnimationFrame(drainPics);
}
function portraitOf(w) {
  const key = portraitKey(w);
  if (PORTRAIT.has(key)) return PORTRAIT.get(key);
  let url = '';
  try {
    if (!portraitR) { portraitR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); portraitR.setPixelRatio(1); portraitR.setSize(180, 210, false); portraitR.outputColorSpace = THREE.SRGBColorSpace; portraitR.toneMapping = THREE.ACESFilmicToneMapping; }
    const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#ffffff', '#5a6378', 2.2));
    const dl = new THREE.DirectionalLight('#fff4e0', 2.4); dl.position.set(1.5, 3, 4); sc.add(dl);
    const ch = makeChar(w.model, 2, w.color, lookFor(w)); sc.add(ch.obj); ch.obj.rotation.y = 0.25;
    if (ch.mixer) { ch.play('idle'); ch.mixer.update(0.6); }
    ch.obj.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(ch.obj), h = bb.max.y - bb.min.y, cy = bb.min.y + h * 0.74;
    const cm = new THREE.PerspectiveCamera(24, 180 / 210, 0.05, 50), d = (h * 0.68 / 2) / Math.tan(12 * Math.PI / 180);
    cm.position.set(d * 0.12, cy + h * 0.02, d); cm.lookAt(0, cy - h * 0.03, 0);
    portraitR.render(sc, cm); url = portraitR.domElement.toDataURL('image/png');
  } catch (e) { console.warn('portrait', e); }
  PORTRAIT.set(key, url); return url;
}
let staffPick = null, staffTabNow = null;
function staffModal(tab = 'hire') {
  const card0 = $('#modalCard'), open = !$('#modal').hidden && card0.querySelector('.staffwin');
  const q = (sel) => card0.querySelector(sel);
  const keep = open && staffTabNow === tab ? { b: q('.stBody') ? q('.stBody').scrollTop : 0, c: q('.crewActs') ? q('.crewActs').scrollLeft : 0, t: q('.stbl') ? q('.stbl').scrollLeft : 0, tt: q('.stbl') ? q('.stbl').scrollTop : 0 } : null;
  const full = S.crew.length >= crewMax();
  const seg = `<div class="seg"><button class="${tab === 'hire' ? 'on' : ''}" data-act="staffTab" data-a="hire">Hire${S.apps.length ? ` (${S.apps.length})` : ''}</button><button class="${tab === 'crew' ? 'on' : ''}" data-act="staffTab" data-a="crew">Crew (${S.crew.length})</button><button class="${tab === 'table' ? 'on' : ''}" data-act="staffTab" data-a="table">Stats</button><button class="${tab === 'mgr' ? 'on' : ''} ${mgrOn('staff') || mgrOn('hire') ? 'live' : ''}" data-act="staffTab" data-a="mgr">Managers</button></div>`;
  let body = '';
  if (tab === 'table') body = staffTable();
  else if (tab === 'mgr') body = mgrView();
  else if (tab === 'hire') { S.appsSeen = S.apps.map((a) => a.id); refreshNavDots();
    body = `${full ? `<p class="note">Your crew is full (${crewMax()}). Let someone go to hire.</p>` : hireTimer()}${mgrOn('hire') ? `<p class="note mgrnote">🔍 Your hiring manager shows real stats for ${fmtT(mgrLeft('hire') / 1000)} more.</p>` : S.apps.length ? '<button class="mgrhint" data-act="staffTab" data-a="mgr">🔍 Rent a hiring manager to see every stat up close and get a best pick</button>' : ''}
    ${S.apps.length ? `<div class="hirelist">${S.apps.slice(0, HIRE_N).map((a) => `<div class="hirecard ${a.leg ? 'legend' : ''} t-${wTier(a).id}" style="--rc:${wTier(a).col}"><img class="av pic" src="${portraitOf(a)}" alt="" style="background:${a.color}"><span class="mid"><b>${a.leg ? '★ ' : ''}${esc(a.name)}</b><small>${tierTag(a)} ${STAFF_TYPES[a.type].name} · $${fmt(a.wage)}/day</small>${statLine(a, true)}${hireExtra(a)}</span><button class="btn sm gold" data-act="hireApp" data-a="${a.id}" ${full ? 'disabled' : ''}><span>Hire</span><span class="tag c">${fmt(fee(a))}</span></button></div>`).join('')}</div>` : '<div class="empty">Nobody is looking for work right now.</div>'}`;
  } else {
    if (!S.crew.includes(staffPick)) staffPick = S.crew[0];
    const d = crewDef(staffPick), busy = crewBusy(staffPick), cd = d && d.raceCd > now(), total = wagesTotal();
    body = `${total ? `<p class="note">Wages $${fmt(total)} a day · payday in ${fmtT(Math.max(0, (S.pay.last + PAY_EVERY - now()) / 1000))}</p>` : ''}
    <div class="crewActs">${S.crew.map((id) => { const x = crewDef(id); if (!x) return ''; const pic = lazyPic(x); return `<button class="caChip ${id === staffPick ? 'on' : ''}" data-act="staffSee" data-a="${esc(id)}" style="--rc:${wTier(x).col}"><img data-pid="${esc(id)}" class="${pic ? 'in' : ''}" src="${pic || 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='}" alt="" style="background:${x.color}"><b>${x.leg ? '★ ' : ''}${esc(x.name.split(' ')[0])}</b>${actTag(id)}</button>`; }).join('')}</div>
    ${d ? `<div class="idcard" style="--ic:${STAFF_TYPES[d.type].color || d.color}"><div class="idtop"><span>${esc(cleanBrand(S.brand).name)}</span><span>STAFF ID</span></div>
      <div class="idmain"><img class="idpic" src="${portraitOf(d)}" alt="" style="background:${d.color}"><div class="idinfo"><b>${d.leg ? '★ ' : ''}${esc(d.name)}</b><small>${tierTag(d)} ${STAFF_TYPES[d.type].name} <button class="infob" data-act="statHelp" data-a="${d.type}" aria-label="What the stats do">?</button></small><small>${d.free ? 'Works for a share' : `$${fmt(d.wage)} a day`}</small>${actTag(d.id)}</div></div>
      ${statLine(d, false)}${d.perk !== 'none' && d.v ? `<small class="perk">+${Math.round(d.v * 100)}% ${PERK_TXT[d.perk]}</small>` : ''}<p class="bio">"${esc(d.fact)}"</p></div><button class="btn sm gold ivSee" data-act="idvSee" data-a="${esc(d.id)}">See ${esc(csFirst(d.id))} up close</button>` : ''}
    ${d && d.type !== 'desk' && S.level >= ORDER_LEVEL ? (S.cs.crew === d.id ? `<button class="btn sm ghost" data-act="csSet" data-a="|staff">Bring ${esc(csFirst(d.id))} back from the custom shop</button>` : `<button class="btn sm" data-act="csSet" data-a="${esc(d.id)}|staff" ${busy === 'bay' || busy === 'trip' ? 'disabled' : ''}>Put ${esc(csFirst(d.id))} in the custom shop</button>${busy === 'bay' || busy === 'trip' ? '<p class="note">Free once their current job is done.</p>' : ''}`) : ''}
    ${d && S.crew.length > 1 ? (busy === 'trip' ? `<p class="note">${esc(d.name.split(' ')[0])} is on a road trip. You can let them go when they're back.</p>` : `<button class="btn sm ghost letgo" data-act="fireAsk" data-a="${esc(d.id)}">Let ${esc(d.name.split(' ')[0])} go</button>`) : ''}`;
  }
  modal(`<div class="staffwin"><h3>Staff</h3>${seg}<div class="stBody t-${tab}">${body}</div><div class="acts"><button class="btn" data-act="closeModal">Done</button></div></div>`, { onBind: (el) => { const sel = el.querySelector('#staffSel'); if (sel) sel.onchange = () => { staffPick = sel.value; AU.click(); staffModal('crew'); }; } });
  card0.classList.add('stcard'); staffTabNow = tab;
  if (keep) { if (q('.stBody')) q('.stBody').scrollTop = keep.b; if (q('.crewActs')) q('.crewActs').scrollLeft = keep.c; if (q('.stbl')) { q('.stbl').scrollLeft = keep.t; q('.stbl').scrollTop = keep.tt; } }
  else if (tab === 'crew') { const on = q('.caChip.on'), row = q('.crewActs'); if (on && row) row.scrollLeft = Math.max(0, on.offsetLeft - row.offsetLeft - (row.clientWidth - on.offsetWidth) / 2); }
  setNav(sceneTab());
}
ACTS.staffTab = (t) => { AU.click(); staffModal(t); };
// Stats table: every worker on one sheet, like a spreadsheet. Tap a column to sort by it (tap again to flip), tap a row to open that person.
const TBL_COLS = [['name', 'Name'], ['tier', 'Tier'], ['type', 'Job'], ...STAT_KEYS.map((k) => [k, STAT_NAMES[k]]), ['total', 'Total'], ['wage', 'Wage']];
let tblSort = { k: 'total', dir: -1 };
function tblVal(w, k, app) {
  if (k === 'name') return w.name.toLowerCase();
  if (k === 'type') return STAFF_TYPES[w.type].name;
  if (k === 'tier') return WRARITY.indexOf(wTier(w));
  if (k === 'wage') return app ? fee(w) : w.free ? 0 : w.wage;
  const one = (kk) => { if (!app) return w.st[kk] || 0; const g = seenStat(w, kk); if (g === '?') return -1; const ix = g.split('–').map((x) => GRADES.findIndex((q) => q[0] === x)); return (ix[0] + ix[ix.length - 1]) / 2 * 16 + 8; };
  if (k === 'total') { const v = STAT_KEYS.filter((kk) => kk !== 'scout' || w.type === 'desk').map(one); return v.some((x) => x < 0) && app ? v.filter((x) => x >= 0).reduce((a, b) => a + b, 0) - 0.5 : v.reduce((a, b) => a + b, 0); }
  return one(k);
}
function staffTable() {
  const { k, dir } = tblSort;
  const sortRows = (rows, app) => rows.slice().sort((a, b) => { const x = tblVal(a, k, app), y = tblVal(b, k, app); return (typeof x === 'string' ? x.localeCompare(y) : x - y) * dir; });
  const best = {}; for (const kk of [...STAT_KEYS, 'total']) best[kk] = Math.max(...S.crew.map((id) => { const w = crewDef(id); return w ? tblVal(w, kk, false) : -1; }));
  const cell = (w, kk, app) => {
    if (kk === 'name') return `<th class="nm" scope="row" style="--rc:${wTier(w).col}"><i style="background:${w.color}"></i>${w.leg ? '★ ' : ''}${esc(w.name)}</th>`;
    if (kk === 'tier') return `<td class="tier" style="--rc:${wTier(w).col}">${wTier(w).name}</td>`;
    if (kk === 'type') return `<td class="job" style="--jc:${STAFF_TYPES[w.type].color}">${({ mech: 'Mech', custom: 'Custom', racer: 'Racer', desk: 'Hiring' })[w.type] || STAFF_TYPES[w.type].name}</td>`;
    if (kk === 'wage') return `<td>${app ? `$${fmt(fee(w))}` : w.free ? 'share' : `$${fmt(w.wage)}`}</td>`;
    const main = kk === STAFF_TYPES[w.type].stat;
    if (kk === 'scout' && w.type !== 'desk') return '<td class="na">–</td>';
    if (app) { const g = kk === 'total' ? '' : seenStat(w, kk); return `<td class="${main ? 'main' : ''} ${g === '?' ? 'q' : ''}">${kk === 'total' ? '' : g}</td>`; }
    const v = kk === 'total' ? tblVal(w, 'total', false) : (w.st[kk] || 0);
    return `<td class="${main ? 'main' : ''} ${S.crew.length > 1 && v === best[kk] ? 'top' : ''}">${v}${kk === 'total' ? '' : `<small>${gradeOf(v)}</small>`}</td>`;
  };
  const head = `<tr>${TBL_COLS.map(([kk, nm]) => `<th class="${kk === 'name' ? 'nm' : ''} ${kk === k ? 'on' : ''}" scope="col"><button data-act="tblSort" data-a="${kk}">${nm}${kk === k ? (dir < 0 ? ' ▼' : ' ▲') : ''}</button></th>`).join('')}</tr>`;
  const crew = sortRows(S.crew.map(crewDef).filter(Boolean), false).map((w) => `<tr class="t-${wTier(w).id}" style="--rc:${wTier(w).col}" data-act="staffSee" data-a="${esc(w.id)}">${TBL_COLS.map(([kk]) => cell(w, kk, false)).join('')}</tr>`).join('');
  const apps = sortRows(S.apps.slice(0, HIRE_N), true).map((w) => `<tr class="app t-${wTier(w).id}" style="--rc:${wTier(w).col}" data-act="staffTab" data-a="hire">${TBL_COLS.map(([kk]) => cell(w, kk, true)).join('')}</tr>`).join('');
  return `<div class="rkey">${WRARITY.map((t) => `<span class="rar" style="--rc:${t.col}">${t.id === 'legendary' ? '★ ' : ''}${t.name}</span>`).join('')}<button class="infob wide" data-act="statHelp" data-a="">What do the stats do?</button></div><p class="note">Tap a column to sort by it. A gold number is your best in that column.</p><div class="stbl"><table><thead>${head}</thead><tbody>${crew}${apps ? `<tr class="sep"><th class="nm" scope="row">For hire</th><td colspan="${TBL_COLS.length - 1}"></td></tr>${apps}` : ''}</tbody></table></div>`;
}
ACTS.statHelp = (type) => {
  AU.click(); const back = $('#modalCard .staffwin') ? 1 : 0;
  modal(`<h3>What the stats do</h3><div class="shelp">${STAT_KEYS.map((k) => `<p><b>${STAT_NAMES[k]}</b> ${esc(STAT_HELP[k])}</p>`).join('')}
    <p class="note">Grades: F under 20, D from 20, C from 35, B from 50, A from 65, S from 80. Every worker's main skill is the one for their job.</p>
    <div class="sec">Jobs</div>${Object.entries(STAFF_TYPES).map(([k, t]) => `<p class="${k === type ? 'on' : ''}"><b style="color:${t.color}">${t.name}</b> Main skill ${STAT_NAMES[t.stat]}. ${esc(t.does)}.</p>`).join('')}
    <div class="sec">Tiers</div><p>${WRARITY.map((t) => `<span class="rar" style="--rc:${t.col}">${t.name}</span>`).join(' ')}</p><p class="note">The tier comes from the main skill: Common under C, Uncommon C, Rare B, Epic A or S, Legendary is the rare star find with top stats all round.</p></div>
    <div class="acts"><button class="btn" data-act="${back ? 'staffBack' : 'closeModal'}" data-a="${type ? 'crew' : 'table'}">Got it</button></div>`);
};
ACTS.staffBack = (t) => staffModal(t === 'table' ? 'table' : 'crew');
ACTS.tblSort = (k) => { if (!TBL_COLS.some((c) => c[0] === k)) return; tblSort = tblSort.k === k ? { k, dir: -tblSort.dir } : { k, dir: k === 'name' || k === 'type' ? 1 : -1 }; AU.click(); staffModal('table'); };
ACTS.staffSee = (id) => { if (!S.crew.includes(id)) return; staffPick = id; AU.click(); staffModal('crew'); const r = $('#modalCard .crewActs'), on = $('#modalCard .caChip.on'); if (r && on && (on.offsetLeft - r.offsetLeft < r.scrollLeft || on.offsetLeft - r.offsetLeft + on.offsetWidth > r.scrollLeft + r.clientWidth)) r.scrollTo({ left: Math.max(0, on.offsetLeft - r.offsetLeft - (r.clientWidth - on.offsetWidth) / 2), behavior: 'smooth' }); const b = $('#modalCard .stBody'), c = $('#modalCard .idcard'); if (b && c) { const top = c.offsetTop - b.offsetTop, need = top + c.offsetHeight - b.clientHeight + 10, cap = top - (r ? r.offsetHeight : 0) - 4, to = Math.max(0, Math.min(need, cap)); if (Math.abs(to - b.scrollTop) > 24 && (need > b.scrollTop || cap < b.scrollTop)) b.scrollTo({ top: to, behavior: 'smooth' }); } };
const HIRE_N = 3;
const APP_ROUND = 2 * 3600e3;
const appRound = () => APP_ROUND / (deskScout() >= 0 || mgrOn('hire') ? 1.33 : 1);
const rerollCash = () => Math.round((400 + 120 * S.level) / 100) * 100, REROLL_GEMS = 2;
function newApps(t) { // the whole desk turns over: everyone waiting leaves and three new people walk in
  S.appNext = t + appRound(); S.apps = [];
  let a = null; while (S.apps.length < HIRE_N) { a = genApplicant(); a.leaves = S.appNext + 60e3; S.apps.push(a); }
  return a;
}
function hireTimer() {
  const full = S.crew.length >= crewMax(), left = fmtT(Math.max(60, (S.appNext - now()) / 1000));
  return `<div class="hireTimer"><span><small>New applicants in</small><b>${left}</b></span><span class="hireRe"><small>New faces now</small><span class="rr"><button class="btn sm gold" data-act="appReroll" data-a="cash" ${full ? 'disabled' : ''}><span class="tag c">${fmt(rerollCash())}</span></button><button class="btn sm" data-act="appReroll" data-a="gems" ${full ? 'disabled' : ''}><span class="tag g">${REROLL_GEMS}</span></button></span></span></div>`;
}
ACTS.appReroll = (how) => {
  if (S.crew.length >= crewMax()) return;
  if (!(how === 'gems' ? spendGems(REROLL_GEMS) : spend(rerollCash()))) return;
  const a = newApps(now()); syncApps(true); saveSoon(); refreshNavDots(); AU.coin();
  toast(a && S.apps.some((x) => x.leg) ? 'A legendary worker is in this batch!' : 'Three new people want to work for you.', 'good');
  if (!$('#modal').hidden && $('#modalCard .staffwin')) staffModal('hire'); else if (!$('#modal').hidden && $('#modalCard .hirelist')) hireModal();
};
function fillApps() { // keep three people at the desk; a new one walks in for each spot that opened up when the next round comes
  let added = false;
  while (S.apps.length < HIRE_N) { const a = genApplicant(); if (S.appNext > now()) a.leaves = S.appNext + 60e3; S.apps.push(a); added = true; }
  if (added) { syncApps(true); saveSoon(); refreshNavDots(); }
}
function hireModal() {
  const full = S.crew.length >= crewMax();
  modal(`<h3>Hire</h3>${full ? `<p class="note">Your crew is full (${crewMax()}). Let someone go to hire.</p>` : hireTimer()}
  <div class="hirelist">${S.apps.slice(0, HIRE_N).map((a) => `<div class="hirecard ${a.leg ? 'legend' : ''} t-${wTier(a).id}" style="--rc:${wTier(a).col}"><span class="av" style="background:${a.color}">${esc(a.name[0])}</span><span class="mid"><b>${a.leg ? '★ ' : ''}${esc(a.name)}</b><small>${tierTag(a)} ${STAFF_TYPES[a.type].name} · $${fmt(a.wage)}/day</small>${statLine(a, true)}${hireExtra(a)}</span><button class="btn sm gold" data-act="hireApp" data-a="${a.id}" ${full ? 'disabled' : ''}><span>Hire</span><span class="tag c">${fmt(fee(a))}</span></button></div>`).join('')}</div>
  <div class="acts"><button class="btn ghost" data-act="myCrew">My crew (${S.crew.length})</button><button class="btn" data-act="closeModal">Done</button></div>`);
}
ACTS.myCrew = () => { AU.click(); staffModal('crew'); };
function freeSlot() { return S.decor.length < DECOR.length ? S.decor.length : -1; } // the next lounge piece in the set order
function shopView(tab) {
  if (tab === 'upg') return upgView();
  if (tab === 'move') return moveView();
  if (tab === 'decor') {
    const nx = freeSlot();
    const have = S.decor.length, ownRow = have ? `<div class="node own"><i class="pip"></i><span class="mid"><b>${have} piece${have > 1 ? 's' : ''} in the lounge</b><small>Earning $${fmt(DECOR.slice(0, have).reduce((a, d) => a + Math.round(d.rate * 3600 / d.every), 0))} an hour</small></span></div>` : '';
    return `<p class="note">Each lounge piece earns cash, even while you're away.</p><div class="tree">${ownRow}${DECOR.map((d, k) => {
      const own = k < S.decor.length, next = k === nx, lock = d.l > S.level;
      if (own || (nx >= 0 && k > nx + 2)) return ''; // owned pieces sum up in one line, and only the next 3 show
      const end = own ? '<span class="tag x">In the lounge</span>' : next ? (lock ? `<span class="tag t">Lv ${d.l}</span>` : `<button class="btn sm" data-act="buyDecor" data-a="${d.id}"><span class="tag c">${fmt(d.price)}</span></button>`) : `<span class="tag t">${lock ? `Lv ${d.l}` : fmt(d.price)}</span>`;
      return `<div class="node ${own ? 'own' : next ? 'next' : 'later'}"><i class="pip"></i><span class="mid"><b>${esc(d.name)}</b><small>$${d.rate} every ${fmtT(d.every)}</small></span><span class="end">${end}</span></div>`;
    }).join('')}</div>${nx < 0 ? '<p class="note">The lounge is complete. Nice work.</p>' : ''}`;
  }
  if (tab === 'style') return styleView();
  return '';
}
const gemCoinRate = () => 100 + S.level * 60;
ACTS.gemSwap = () => { if (!spendGems(1)) return; addCoins(gemCoinRate(), { x: innerWidth / 2, y: innerHeight * 0.5 }); AU.coin(); gemsModal(); };
// tap the gem count at the top: what gems do, and the swap for cash
function gemsModal() {
  modal(`<h3>Gems</h3><p>You have ${S.gems}. Earn them by leveling up, daily streaks and goals. 1 gem rushes up to 15 minutes of a job.</p>
  <div class="row"><span class="ic">${ICON.coin}</span><span class="mid"><b>Trade 1 gem for cash</b><small>$${fmt(gemCoinRate())} at your level</small></span><span class="end"><button class="btn sm gold" data-act="gemSwap" ${S.gems < 1 ? 'disabled' : ''}>Swap</button></span></div>
  <div class="acts"><button class="btn" data-act="closeModal">Done</button></div>`);
}
$('#gemPill').onclick = () => { AU.init(); AU.click(); gemsModal(); };
ACTS.buyBayShop = (i) => { buyBayPrompt(+i); };
ACTS.buyDecor = async (id) => {
  const slot = freeSlot(), d = DECOR[slot]; if (slot < 0 || !d || d.id !== id) return;
  if (d.l > S.level) { toast(`Unlocks at level ${d.l}`, 'bad'); AU.error(); return; }
  if (S.coins < d.price) { spend(d.price); return; }
  await need(['dec:' + id]); if (freeSlot() !== slot || !spend(d.price)) return;
  S.decor.push({ slot, id, last: now() }); AU.buy(); syncDecor(); toast(`${d.name} added to the lounge!`, 'good'); addXp(Math.max(2, Math.round(d.price / 80)));
  shopSlot = null; camFocus(SLOTS[slot].clone(), 1.6); renderSheet(); saveSoon();
};
/* ---- hiring: applicants walk in to the front desk */
const crewMax = () => shopCrew(S && S.shop);
const CREW_BASE = 12, PAY_EVERY = 3600e3, PAY_CAP = 4, RACE_REST = 10 * 60e3;
const deskScout = () => 60; // there's no front desk any more: everyone sees a bit of each applicant's stats, as a hiring specialist used to show
const wagesTotal = () => S.crew.reduce((a, id) => a + (crewDef(id).wage || 0), 0) ;
function staffName() {
  const used = new Set([...S.crew.map((id) => crewDef(id).name), ...S.apps.map((a) => a.name)]);
  const firsts = new Set([...used].map((n) => n.split(' ')[0])); // the crew go by first names, so keep those different
  const lasts = new Set([...used].map((n) => n.split(' ').slice(-1)[0]));
  for (let k = 0; k < 40; k++) { const f = pick(FIRST_NAMES), l = pick(LAST_NAMES); if (!firsts.has(f) && !lasts.has(l)) return `${f} ${l}`; }
  for (let k = 0; k < 40; k++) { const f = pick(FIRST_NAMES), n = `${f} ${pick(LAST_NAMES)}`; if (!used.has(n) && !firsts.has(f)) return n; }
  for (let k = 0; k < 30; k++) { const n = `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`; if (!used.has(n)) return n; }
  return `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)} ${randi(2, 9)}`;
}
const HAT_COLORS = ['#e84a3c', '#2d6cdf', '#3fae49', '#ffc21a', '#8b5cf6', '#ff5fa2', '#1fd1b2', '#ff8a2b', '#1b1d22', '#f5f5f5'];
function usedModels() { const u = []; try { (S.crew || []).forEach((id) => { const d = crewDef(id); if (d) u.push(d.model); }); (S.apps || []).forEach((a) => u.push(a.model)); if (S.recep && S.recep.model) u.push(S.recep.model); } catch (e) { /* */ } return u; }
function freeModel() { const used = usedModels(); const free = CHAR_MODELS.filter((m) => !used.includes(m)); return pick(free.length ? free : CHAR_MODELS.filter((m) => m !== 'character-male-a')); }
function genApplicant() {
  // mechanics from the start; custom specialists with custom work (level 5); racers and hiring specialists with build work (level 8)
  const pool = [['mech', 0.4], ...(S.level >= KIND_LEVEL.custom ? [['custom', 0.25]] : []), ...(S.level >= KIND_LEVEL.build ? [['racer', 0.22]] : [])];
  let roll = Math.random() * pool.reduce((a, b) => a + b[1], 0), type = 'mech';
  for (const [k, w] of pool) { roll -= w; if (roll <= 0) { type = k; break; } }
  // roll the tier first, then stats inside its ranges; a higher level and a good scout tilt the odds up
  const L = S.level, ws = WRARITY.map((t, i) => [t, i === 0 ? Math.max(12, t.w - L * 1.4) : i === 1 ? t.w : i === 2 ? t.w + L * 0.5 : i === 3 ? t.w + L * 0.3 : (deskScout() >= 65 || mgrOn('hire') ? 5 : 3)]);
  let roll2 = Math.random() * ws.reduce((a, b) => a + b[1], 0), tier = WRARITY[0];
  for (const [t, w] of ws) { roll2 -= w; if (roll2 <= 0) { tier = t; break; } }
  const leg = tier.id === 'legendary';
  const st = {}; for (const k of STAT_KEYS) st[k] = randi(tier.rest[0], tier.rest[1]);
  st.speed = randi(tier.speed[0], tier.speed[1]);
  const spec = STAFF_TYPES[type].stat;
  st[spec] = randi(tier.spec[0], tier.spec[1]);
  let name = staffName(); if (leg) { const [f, ...l] = name.split(' '); name = `${f} "${pick(NICKS)}" ${l.join(' ')}`; }
  return finishStaff({ id: 'w' + now().toString(36) + randi(10, 99), name, type, st, leg, fact: leg ? pick(LEGEND_FACTS) : pick(FACTS), color: pick(CREW_COLORS), model: freeModel(), hatC: pick(HAT_COLORS), raceCd: 0, r: Math.random(), arrived: now(), leaves: now() + 45 * 60e3 });
}
// what you can see before hiring depends on your hiring specialist
function seenStat(a, k) {
  if (mgrOn('hire')) return gradeOf(a.st[k]);
  const sc = deskScout(), spec = STAFF_TYPES[a.type].stat, g = gradeIdx(a.st[k]);
  let w;
  if (k === spec) w = sc < 0 ? (a.r < 0.3 ? 0 : 3) : sc < 50 ? 2 : 1;
  else { const others = STAT_KEYS.filter((x) => x !== spec), pickK = others[Math.floor(a.r * others.length)]; w = sc >= 80 ? 1 : sc >= 65 ? 2 : sc >= 50 && k === pickK ? 2 : 0; }
  if (!w) return '?';
  const lo = clamp(g - Math.floor(a.r * w), 0, 5), hi = clamp(lo + w - 1, 0, 5);
  return lo === hi ? GRADES[lo][0] : `${GRADES[lo][0]}–${GRADES[hi][0]}`;
}
function statLine(w, seen) {
  return `<div class="stats">${STAT_KEYS.filter((k) => k !== 'scout' || w.type === 'desk').map((k) => { const v = seen ? seenStat(w, k) : gradeOf(w.st[k]); return `<span class="st ${k === STAFF_TYPES[w.type].stat ? 'main' : ''} ${v === '?' ? 'q' : ''}"><i>${STAT_NAMES[k]}</i>${v}</span>`; }).join('')}</div>`;
}
const fee = (w) => w.wage * 6;
const appChars = {};
const appSpot = (k) => new THREE.Vector3(RECEPT_X - 2.2 + k * 1.3, 0, 0.6); // applicants wait in front of the reception desk
const RECEPT_DOOR = new THREE.Vector3(RECEPT_X + 3.6, 0, 5.2);
function syncApps(walkIn) {
  S.apps.forEach((a, k) => {
    let ch = appChars[a.id];
    if (!ch) { ch = makeChar(a.model, 2.25, a.color, lookFor(a)); world.add(ch.obj); appChars[a.id] = ch; ch.app = true; if (walkIn) { ch.obj.position.copy(RECEPT_DOOR); } else ch.obj.position.copy(appSpot(k)); }
    walkTo(ch, appSpot(k), () => { turnTo(ch, Math.PI); ch.play('idle'); });
  });
  for (const id of Object.keys(appChars)) if (!S.apps.some((a) => a.id === id)) { const ch = appChars[id]; delete appChars[id]; ch.app = 'gone'; walkTo(ch, RECEPT_DOOR.clone(), () => freeChar(ch)); }
}
function appTick() {
  const t = now(); let changed = false;
  const before = S.apps.length; S.apps = S.apps.filter((a) => a.leaves > t); if (S.apps.length !== before) changed = true;
  if (t >= S.appNext) {
    { const a = newApps(t); changed = true; toast(a.leg ? `A legendary ${STAFF_TYPES[a.type].name.toLowerCase()} just walked in!` : 'New people are looking for work.', a.leg ? 'good' : ''); AU.tone(880, 0.1, 'triangle', 0.08); AU.tone(660, 0.14, 'triangle', 0.08, 0.12); }
  }
  if (changed) { syncApps(true); saveSoon(); refreshNavDots(); if (UI.view && UI.view.title === 'Store' && !UI.pressing) renderSheet(); }
}
function payTick() {
  const t = now(); if (t < S.pay.last + PAY_EVERY) return;
  let n = Math.floor((t - S.pay.last) / PAY_EVERY); const capped = n > PAY_CAP; n = Math.min(n, PAY_CAP);
  const total = wagesTotal() * n; S.pay.last = capped ? t : S.pay.last + n * PAY_EVERY;
  if (total > 0) { // wages never push you into the red: when cash is short the crew lets the rest slide
    const paid = Math.min(total, Math.max(0, S.coins)); S.coins -= paid; bumpHud();
    toast(paid < total ? `Payday: you paid $${fmt(paid)} of $${fmt(total)} in wages. The crew let the rest slide this time.` : `Payday: ${fmt(total)} in wages${n > 1 ? ` for ${n} shop days` : ''}`, paid < total ? 'bad' : '');
  }
  saveSoon();
}
let hiring = false;
/* ---- managers you rent for a few hours: a staffing manager who puts everyone in the right spot, and a hiring manager who shows applicants up close */
const MGR_RENT = 4 * 3600e3, MGR_CAP = 12 * 3600e3;
const MGRS = {
  staff: { name: 'Staffing manager', icon: '📋', does: 'Puts every worker where their stats fit best: your best mechanics in the bays, your best stylist in the custom shop and your best driver behind the wheel. Keeps it that way as jobs finish.', cash: () => Math.round((2000 + S.level * 300) / 100) * 100, gems: 6 },
  hire: { name: 'Hiring manager', icon: '🔍', does: 'Shows every applicant\'s real stats and rarity up close, points out the best pick for your crew, and brings in better people a little more often.', cash: () => Math.round((1200 + S.level * 200) / 100) * 100, gems: 4 },
};
const mgrLeft = (k) => Math.max(0, ((S.mgr && S.mgr[k]) || 0) - now());
const mgrOn = (k) => !!(S && S.mgr && mgrLeft(k) > 0 && !(k === 'staff' && S.mgr.staffOff));
const mgrFirst = (id) => crewDef(id).name.replace(/ ".*?"/, '').split(' ')[0];
// who goes where; a quiet pass every few seconds while the staffing manager is on, or one tap from the Managers tab
function staffNow(manual) {
  if (!S || !S.crew) return 0;
  let moved = 0;
  const nd = S.crew.filter((id) => { const d = crewDef(id); return d && d.type !== 'desk'; });
  const away = (id) => crewBusy(id) === 'trip';
  // driver: the best driver who is rested
  if (!RACE.active) {
    const drv = nd.filter((id) => statOf(id, 'drive') >= 35 && !(crewDef(id).raceCd > now()) && !away(id)).sort((a, z) => statOf(z, 'drive') - statOf(a, 'drive'))[0];
    const cur = S.driver, curOk = cur !== 'you' && crewDef(cur) && !(crewDef(cur).raceCd > now()) && !away(cur);
    if (drv && drv !== cur && (!curOk || statOf(drv, 'drive') > statOf(cur, 'drive') + 4)) { S.driver = drv; moved++; }
  }
  // custom shop: the best stylist, when the shop isn't in the middle of a build
  if (S.level >= ORDER_LEVEL && S.cs && !(S.cs.job && now() < S.cs.job.end)) {
    const sc = (id) => statOf(id, 'style') + (crewDef(id).type === 'custom' ? 10 : 0);
    const spare = nd.length > S.bays.length;
    const cands = nd.filter((id) => !away(id) && crewBusy(id) !== 'bay' && pbOf(id) < 0 && !bsOf(id) && (spare || statOf(id, 'style') >= 50 || crewDef(id).type === 'custom')).sort((a, z) => sc(z) - sc(a));
    const best = cands[0], cur = S.cs.crew;
    if (best && best !== cur && (!cur || !S.crew.includes(cur) || sc(best) > sc(cur) + 8)) { if (csAssign(best, true)) moved++; }
  }
  // the sign twirler comes back in when a bay has nobody
  if (S.twirl && S.bays.some((b) => !b.crew)) {
    const old = S.twirl; S.twirl = null; if (crewChars[old]) { endGag2(crewChars[old]); sendCrewHome(old); } moved++;
  }
  if (!S.autoSort) { S.autoSort = true; moved++; }
  if (autoAssign(true)) moved++;
  if (moved) saveSoon();
  if (manual) { AU.click(); toast(moved ? 'Everyone is in their best spot' : 'Everyone is already in their best spot', 'good'); }
  return moved;
}
let mgrT = 0;
function mgrTick() {
  if (!S || !S.mgr) return;
  for (const k of ['staff', 'hire']) {
    if (S.mgr[k] && now() >= S.mgr[k] && !S.mgr[k + 'Told']) { S.mgr[k + 'Told'] = true; toast(`Your ${MGRS[k].name.toLowerCase()}'s time is up. You can rent again in Staff > Managers.`); saveSoon(); }
  }
  if (mgrOn('staff') && now() - mgrT > 5000 && !(MG && MG.kind)) { mgrT = now(); staffNow(false); }
}
ACTS.mgrRent = (k, how) => {
  const m = MGRS[k]; if (!m) return;
  const base = Math.max(now(), S.mgr[k] || 0);
  if (base - now() + MGR_RENT > MGR_CAP) { toast('You can rent up to 12 hours at a time', 'bad'); AU.error(); return; }
  if (how === 'gems' ? !spendGems(m.gems) : !spend(m.cash())) return;
  S.mgr[k] = base + MGR_RENT; S.mgr[k + 'Told'] = false; if (k === 'staff') S.mgr.staffOff = false;
  AU.buy(); toast(`${m.name} is on for ${fmtT(mgrLeft(k) / 1000)}`, 'good');
  if (k === 'staff') staffNow(false);
  saveSoon(); staffModal(k === 'hire' && S.apps.length ? 'hire' : 'mgr');
};
ACTS.mgrNow = () => { if (!mgrOn('staff')) return; staffNow(true); staffModal('mgr'); };
ACTS.mgrPause = () => { if (!mgrLeft('staff')) return; S.mgr.staffOff = !S.mgr.staffOff; AU.click(); toast(S.mgr.staffOff ? 'The staffing manager stopped moving people. You place everyone yourself.' : 'The staffing manager is moving people again', 'good'); if (!S.mgr.staffOff) staffNow(false); saveSoon(); staffModal('mgr'); };
function mgrView() {
  const card = (k) => {
    const m = MGRS[k], left = mgrLeft(k), on = left > 0, paused = k === 'staff' && on && S.mgr.staffOff, full = left + MGR_RENT > MGR_CAP;
    return `<div class="mgrcard ${on ? 'on' : ''}"><div class="mgrtop"><span class="mgric">${m.icon}</span><b>${m.name}</b>${on ? `<span class="tag ${paused ? 't' : 'x'}">${paused ? 'Paused' : 'On'} · ${fmtT(left / 1000)} left</span>` : ''}</div>
    <p>${m.does}</p>
    ${on && k === 'staff' ? `<div class="acts"><button class="btn sm" data-act="mgrNow" ${paused ? 'disabled' : ''}>Staff everyone now</button><button class="btn sm ghost" data-act="mgrPause">${paused ? 'Resume' : 'Pause'}</button></div>` : ''}
    ${on && k === 'hire' ? `<div class="acts"><button class="btn sm" data-act="staffTab" data-a="hire">See applicants</button></div>` : ''}
    <div class="mgrbuy"><small>${on ? 'Add 4 hours' : 'Rent for 4 hours'}</small><button class="btn sm gold" data-act="mgrRent" data-a="${k}" data-b="cash" ${full ? 'disabled' : ''}><span class="tag c">${fmt(m.cash())}</span></button><button class="btn sm" data-act="mgrRent" data-a="${k}" data-b="gems" ${full ? 'disabled' : ''}><span class="tag g">${m.gems}</span></button></div></div>`;
  };
  return `<p class="note">Rent a manager for 4 hours with cash or gems. Rent again to add time, up to 12 hours.</p>${card('staff')}${card('hire')}${S.level < KIND_LEVEL.build ? '' : '<p class="note">The build shop gets staffed too once it has its own crew.</p>'}`;
}
// the hiring manager's pick: the applicant who adds the most to your crew
function appFit(a) {
  const spec = STAFF_TYPES[a.type].stat, have = S.crew.filter((id) => (crewDef(id) || {}).type === a.type).length;
  return a.st[spec] + WRARITY.indexOf(wTier(a)) * 8 + (a.leg ? 30 : 0) + (have ? 0 : a.type === 'desk' ? 4 : 15) + a.st.speed * 0.2;
}
function appWhy(a) {
  const spec = STAFF_TYPES[a.type].stat, have = S.crew.filter((id) => (crewDef(id) || {}).type === a.type).length;
  if (a.leg) return 'A legendary worker. These are rare.';
  if (!have && a.type !== 'desk') return `You have no ${STAFF_TYPES[a.type].name.toLowerCase()} yet, and ${STAT_NAMES[spec]} ${gradeOf(a.st[spec])} is solid.`;
  const top = S.apps.every((x) => x === a || (x.st[spec] || 0) <= a.st[spec]);
  return top ? `The best ${STAT_NAMES[spec]} of everyone looking for work.` : `The best mix of skill and rarity of everyone looking.`;
}
const bestApp = () => (mgrOn('hire') && S.apps.length > 1 ? [...S.apps.slice(0, HIRE_N)].sort((p, q) => appFit(q) - appFit(p))[0] : null);
function hireExtra(a) {
  if (!mgrOn('hire')) return '';
  const b = bestApp();
  return `<span class="hx">${b === a ? '<span class="tag best">Best pick</span>' : ''}<button class="btn xs ghost" data-act="appLook" data-a="${a.id}">Close look</button></span>`;
}
ACTS.appLook = (id) => {
  const a = S.apps.find((x) => x.id === id); if (!a || !mgrOn('hire')) return; AU.click();
  const t = wTier(a), spec = STAFF_TYPES[a.type].stat, full = S.crew.length >= crewMax(), best = bestApp() === a;
  const bars = STAT_KEYS.filter((k) => k !== 'scout' || a.type === 'desk').map((k) => { const v = Math.round(a.st[k]); return `<div class="lkrow ${k === spec ? 'main' : ''}"><span>${STAT_NAMES[k]}</span><i><b style="width:${clamp(v, 2, 100)}%;background:${k === spec ? t.col : '#7d8796'}"></b></i><em>${gradeOf(v)} · ${v}</em></div>`; }).join('');
  modal(`<div class="staffwin"><div class="look" style="--rc:${t.col}"><img class="lkpic" src="${portraitOf(a)}" alt="" style="background:${a.color}"><h3>${a.leg ? '★ ' : ''}${esc(a.name)}</h3>
  <p>${tierTag(a)} ${STAFF_TYPES[a.type].name}</p>${best ? `<p class="lkbest"><span class="tag best">Best pick</span> ${esc(appWhy(a))}</p>` : ''}
  <div class="lkstats">${bars}</div>
  ${a.perk !== 'none' && a.v ? `<p class="perk">+${Math.round(a.v * 100)}% ${PERK_TXT[a.perk]}</p>` : ''}
  <p class="note">${STAFF_TYPES[a.type].does}. Wage $${fmt(a.wage)} a day.</p><p class="bio">"${esc(a.fact)}"</p></div>
  <div class="acts"><button class="btn ghost" data-act="staffTab" data-a="hire">Back</button><button class="btn gold" data-act="hireApp" data-a="${a.id}" ${full ? 'disabled' : ''}><span>Hire</span><span class="tag c">${fmt(fee(a))}</span></button></div></div>`);
};
ACTS.hireApp = async (id) => {
  const a = S.apps.find((x) => x.id === id); if (hiring || !a || S.crew.length >= crewMax() || S.crew.includes(a.id)) return;
  if (!spend(fee(a))) return;
  hiring = true; setTimeout(() => { hiring = false; }, 600);
  S.apps = S.apps.filter((x) => x !== a); delete a.leaves; delete a.arrived;
  S.staff[a.id] = finishStaff(a); S.staff[a.id].since = now(); S.staff[a.id].car = cleanCareer(null); S.crew.push(a.id);
  const ach = appChars[a.id]; let from = null; if (ach) { from = ach.obj.position.clone(); delete appChars[a.id]; freeChar(ach); }
  spawnCrewChars(); const ch = crewChars[a.id]; if (ch && from) { ch.obj.position.copy(from); walkTo(ch, crewHomeSpot(a.id), () => { ch.play('idle'); arriveHome(ch, a.id, true); }); }
  AU.levelUp(); if (a.leg) confetti(); toast(`${a.name} joined the crew!`, 'good'); autoAssign(); syncApps(); if (!$('#modal').hidden && $('#modalCard .staffwin')) { staffPick = a.id; staffModal('crew'); } else if (!$('#modal').hidden && $('#modalCard .hirelist')) closeModal(); else renderSheet(); refreshNavDots(); saveSoon();
};
ACTS.passApp = (id) => { S.apps = S.apps.filter((x) => x.id !== id); AU.click(); syncApps(); renderSheet(); refreshNavDots(); saveSoon(); };
ACTS.fireAsk = (id) => { const d = crewDef(id); if (!d) return;
  if (d.loaf) { modal(`<h3>${esc(d.name)} isn't leaving</h3><p>He says he's "between opportunities". The only way to get rid of him is to pay him $1,000,000 to go.</p><div class="acts"><button class="btn ghost" data-act="closeModal">Let him stay</button><button class="btn red" data-act="fireLoaf" data-a="${id}" ${S.coins < 1e6 ? 'disabled' : ''}>Pay $1,000,000</button></div>`); return; } modal(`<h3>Let ${esc(d.name)} go?</h3><p>They leave today and you stop paying their $${fmt(d.wage)} a day. You don't get the signing fee back.</p>${crewBusy(id) === 'bay' ? `<p class="note">They're on a job. It stays in the bay with its progress kept, and the next free worker (or you) finishes it.</p>` : ''}<div class="acts"><button class="btn ghost" data-act="closeModal">Keep them</button><button class="btn red" data-act="fireYes" data-a="${id}">Let go</button></div>`); };
ACTS.fireLoaf = (id) => { if (!isLoaf(id) || !spend(1e6)) return; S.staff[id].loaf = false; ACTS.fireYes(id); toast('He took the million and left. The corner is quiet now.', 'good'); };
ACTS.fireYes = (id) => {
  if (!S.crew.includes(id) || S.crew.length < 2) { closeModal(); return; }
  if (crewBusy(id) === 'trip') { closeModal(); toast(`${crewDef(id).name.split(' ')[0]} is on a road trip. Let them go when they're back.`, 'bad'); return; }
  takeCrew(id);
  // a job they were leading goes to a helper on it, or to someone free; it keeps its progress
  for (const b of S.bays) {
    const j = b.job; if (!j) continue;
    if ((j.helpers || []).includes(id)) { j.helpers = j.helpers.filter((h) => h !== id); j.auto = (j.auto || []).filter((h) => h !== id); }
    if (j.crew !== id) continue;
    const next = (j.helpers || [])[0] || S.crew.find((x) => x !== id && !crewBusy(x) && (crewDef(x) || {}).type !== 'desk' && !isDeskCrew(x));
    if (!next) { // nobody free: the car waits in the bay with its progress kept, for you or the next free worker to finish
      const span = Math.max(1, j.end - j.start); j.diy = clamp((now() - j.start) / span, 0, 0.97); j.crew = null; j.helpers = []; j.auto = []; j.end = j.start + 1e11; b.crew = null;
      continue;
    }
    j.crew = next; j.helpers = (j.helpers || []).filter((h) => h !== next); j.auto = (j.auto || []).filter((h) => h !== next); b.crew = next;
    if (GFX.booted && crewChars[next]) placeCrewNow(next);
  }
  if (S.cs && S.cs.crew === id) S.cs.crew = null;
  if (S.cs && S.cs.job && S.cs.job.by === id) S.cs.job.by = 'you';
  if (pbOf(id) >= 0) S.cs.pb[pbOf(id)].crew = null;
  if (bsOf(id)) S.build.crew = null;
  const d = crewDef(id); if (S.twirl === id) S.twirl = null; S.crew = S.crew.filter((x) => x !== id); S.bays.forEach((b) => { if (b.crew === id) b.crew = null; }); delete S.staff[id]; autoAssign(); if (S.driver === id) S.driver = 'you';
  const ch = crewChars[id]; if (ch) { delete crewChars[id]; if (ch.label) ch.label.remove && ch.label.remove(); ch.play('walk'); walkTo(ch, new THREE.Vector3(13.8, 0, 9.5), () => freeChar(ch)); }
  closeModal(); AU.click(); toast(`${d.name} packed up their toolbox.`); renderSheet(); saveSoon();
};
/* ---- racers drive your races, then rest */
const driverMult = (id) => (id === 'you' || !crewDef(id) ? 1 : 1 + clamp((statOf(id, 'drive') - 35) / 65, 0, 1) * 0.1);
function driverRow() {
  const racers = S.crew.filter((id) => statOf(id, 'drive') >= 35 || crewDef(id).type === 'racer');
  if (!racers.length) return '';
  const chip = (id) => { if (id === 'you') return `<button class="chip ${S.driver === 'you' ? 'on' : ''}" data-act="pickDriver" data-a="you"><span class="av" style="background:#6b7383">Y</span>You <small>no boost</small></button>`; const d = crewDef(id), cd = d.raceCd > now(), busy = crewBusy(id) === 'trip'; return `<button class="chip ${S.driver === id ? 'on' : ''} ${cd || busy ? 'off' : ''}" data-act="${cd || busy ? '' : 'pickDriver'}" data-a="${id}"><span class="av" style="background:${d.color}">${esc(d.name[0])}</span>${esc(d.name.replace(/ ".*?"/, ''))} <small>${cd ? `rests ${fmtT((d.raceCd - now()) / 1000)}` : `+${Math.round((driverMult(id) - 1) * 100)}% power`}</small></button>`; };
  return `<div class="sec">Driver</div><div class="seat">${['you', ...racers].map(chip).join('')}</div><p class="note">A racer adds power, then rests for 10 minutes.</p>`;
}
ACTS.pickDriver = (id) => { S.driver = id; AU.click(); renderSheet(); saveSoon(); };
ACTS.hire = async (id) => {
  const c = crewDef(id); if (!c || S.crew.includes(id) || c.l > S.level) return;
  if (S.coins < c.cost) { spend(c.cost); return; }
  if (S.crew.includes(id) || !spend(c.cost)) return;
  S.crew.push(id); AU.levelUp(); spawnCrewChars(); toast(`${c.name} joined the crew!`, 'good'); renderSheet(); saveSoon();
  const ch = crewChars[id]; if (ch) { ch.obj.position.set(13.8, 0, 9); walkTo(ch, crewHomeSpot(id), () => { ch.play('idle'); arriveHome(ch, id, true); }); }
};
function openDecorInfo(slot) {
  const d = S.decor.find((x) => x.slot === slot); const def = decorDef(d.id); const st = decorStored(d);
  camFocus(SLOTS[slot].clone(), 1.7);
  modal(`<h3>${esc(def.name)}</h3><p>Earns $${def.rate} every ${fmtT(def.every)} and holds up to ${fmt(capOf(def) * def.rate)} (about ${perk(4) ? 12 : 8} hours).</p><p>${st.full ? 'Full! Collect it.' : `More cash in ${fmtT(st.next)}`}</p><div class="acts"><button class="btn" data-act="closeModal">OK</button></div>`);
}


/* ------------------------------------------------------------------ garage styles (floor + walls) */
function FLOORS_ALL() { return FLOORS; }
function WALLS_ALL() { return WALLS; }
const FLOORS = [
  { id: 'concrete', name: 'Shop concrete', price: 0, l: 1 },
  { id: 'checker', name: 'Checkered tile', price: 2500, l: 4 },
  { id: 'epoxyBlue', name: 'Blue epoxy', price: 4000, l: 6 },
  { id: 'epoxyRed', name: 'Race-red epoxy', price: 6000, l: 8 },
  { id: 'diamond', name: 'Diamond plate', price: 9000, l: 11 },
];
const WALLS = [
  { id: 'brick', name: 'Red brick', price: 0, l: 1 },
  { id: 'mint', name: 'Mint paint', price: 1500, l: 3 },
  { id: 'tile', name: 'White subway tile', price: 3500, l: 6 },
  { id: 'charcoal', name: 'Charcoal stripes', price: 5000, l: 9 },
];
const styleTex = {};
function floorTex(id) {
  if (styleTex['f' + id]) return styleTex['f' + id];
  let t;
  if (id === 'concrete') t = TEX.concrete;
  else if (id === 'checker') t = canvasTex(256, 256, (g, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#2a2e36' : '#f1efe9'; g.fillRect(x * 64, y * 64, 64, 64); } speckle(g, w, h, 600, ['#888', '#ddd']); }, [26, 11]);
  else if (id === 'diamond') t = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#a9b0b8'; g.fillRect(0, 0, w, h); g.fillStyle = '#d7dce1'; for (let y = 0; y < h; y += 32) for (let x = 0; x < w; x += 32) { g.save(); g.translate(x + 8 + (y / 32 % 2) * 16, y + 16); g.rotate(0.6); g.fillRect(-9, -2, 18, 4); g.restore(); } }, [40, 17]);
  else { const c = id === 'epoxyBlue' ? ['#2f6fd6', '#2a62bd', '#3d7fe6'] : ['#d23b2a', '#bd3223', '#e45140']; t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = c[0]; g.fillRect(0, 0, w, h); speckle(g, w, h, 2500, [c[1], c[2], '#ffffff'], 2); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); }, [13, 6]); }
  return (styleTex['f' + id] = t);
}
function wallTex(id) {
  if (styleTex['w' + id]) return styleTex['w' + id];
  let t;
  if (id === 'brick') t = TEX.brick;
  else if (id === 'mint') t = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#9fe3cf'; g.fillRect(0, 0, w, h); speckle(g, w, h, 800, ['#86d6be', '#b8efe0']); }, [9, 1.4]);
  else if (id === 'tile') t = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#c9ced6'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = -32; x < w; x += 32) { g.fillStyle = '#f7f8fa'; g.fillRect(x + ((y / 16) % 2 ? 16 : 0) + 1, y + 1, 30, 14); } }, [9, 1.4]);
  else t = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#353a45'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff5a36'; g.fillRect(0, h * 0.62, w, 10); g.fillStyle = '#ffc533'; g.fillRect(0, h * 0.62 + 14, w, 5); }, [9, 1.4]);
  return (styleTex['w' + id] = t);
}
let SHOP_SIGN = null;
function applyBrand(b) {
  b = cleanBrand(b || S.brand); if (!SHOP_SIGN) return;
  const old = SHOP_SIGN.material.map; SHOP_SIGN.material.map = SHOP_SIGN.material.emissiveMap = signTex(b.name, b.c1, b.c2); SHOP_SIGN.material.needsUpdate = true; if (old) old.dispose();
}
function applyGarageStyle() {
  if (!S.style) S.style = { floor: 'concrete', wall: 'brick', own: ['concrete', 'brick'] };
  if (STYLE3D.floor) { STYLE3D.floor.map = floorTex(S.style.floor); STYLE3D.floor.roughness = S.style.floor.startsWith('epoxy') ? 0.35 : 0.75; STYLE3D.floor.metalness = S.style.floor === 'diamond' ? 0.5 : 0; STYLE3D.floor.needsUpdate = true; }
  if (STYLE3D.wall) { STYLE3D.wall.map = wallTex(S.style.wall); STYLE3D.wall.needsUpdate = true; }
}
ACTS.style = (kind, id) => {
  const list = kind === 'floor' ? FLOORS : WALLS; const it = list.find((x) => x.id === id); if (!it || it.l > S.level) return;
  if (!S.style) applyGarageStyle();
  if (!S.style.own.includes(id)) { if (!spend(it.price)) return; S.style.own.push(id); AU.buy(); addXp(Math.round(it.price / 100)); }
  else AU.click();
  S.style[kind] = id; applyGarageStyle(); renderSheet(); saveSoon();
};
ACTS.brandName = () => { const v = ($('#brandIn') || {}).value || ''; const b = cleanBrand({ ...S.brand, name: v }); S.brand = b; applyBrand(); AU.buy(); toast(`Sign now reads ${b.name}`, 'good'); renderSheet(); saveSoon(); };
ACTS.brandCol = (k, c) => { if (!BRAND_COLS.includes(c) || (k !== 'c1' && k !== 'c2')) return; S.brand = cleanBrand({ ...cleanBrand(S.brand), [k]: c }); applyBrand(); AU.click(); renderSheet(); saveSoon(); };
function styleView() {
  if (!S.style) applyGarageStyle();
  const row = (kind, it) => { const own = S.style.own.includes(it.id), on = S.style[kind] === it.id, lock = it.l > S.level;
    return `<div class="row ${lock ? 'lock' : ''} ${on ? 'sel' : ''}"><span class="ic">${ICON.bay}</span><span class="mid"><b>${esc(it.name)}</b><small>${lock ? `Level ${it.l}` : on ? 'In use' : own ? 'Owned' : 'Cosmetic'}</small></span><span class="end">${lock ? `<span class="tag t">Lv ${it.l}</span>` : on ? '<span class="tag x">On</span>' : `<button class="btn sm ${own ? 'ghost' : ''}" data-act="style" data-a="${kind}" data-b="${it.id}">${own ? 'Use' : `<span class="tag c">${fmt(it.price)}</span>`}</button>`}</span></div>`; };
  const b = cleanBrand(S.brand), sw = (k) => BRAND_COLS.map((c) => `<button class="sw ${b[k] === c ? 'on' : ''}" style="background:${c}" data-act="brandCol" data-a="${k}" data-b="${c}" aria-label="color"></button>`).join('');
  const brand = `<div class="sec">Shop name and sign</div><div class="row"><span class="mid"><input id="brandIn" maxlength="16" value="${esc(b.name)}" style="width:100%;font:inherit;font-weight:800;padding:8px;border:2.5px solid var(--ink);border-radius:10px;text-transform:uppercase"></span><span class="end"><button class="btn sm" data-act="brandName">Save</button></span></div><p class="note">Sign color</p><div class="swatches">${sw('c1')}</div><p class="note">Letter color</p><div class="swatches">${sw('c2')}</div><p class="note">Free to change. Friends see your shop name.</p>`;
  return `${brand}<div class="sec">Floor</div><div class="list">${FLOORS.map((f) => row('floor', f)).join('')}</div><div class="sec">Walls</div><div class="list">${WALLS.map((w) => row('wall', w)).join('')}</div>`;
}

/* ------------------------------------------------------------------ UI: trips */
let tripCtx = { trip: null, car: null, crew: [], step: 1 };
function openTrips() {
  setNav('trips');
  openSheet('Road Trips', (tab) => tripsView(tab), { tabs: [['plan', 'Plan a trip'], ['active', `On the road (${S.trips.length})`], ['convoy', `Convoys${cvReady() ? ' ★' : ''}`]], tab: cvReady() ? 'convoy' : S.trips.some((t) => now() >= t.end) ? 'active' : (UI.view && UI.view.title === 'Road Trips' ? UI.view.tab : 'plan'), tall: true });
  UI.live = true;
}
function tripsView(tab) {
  if (tab === 'convoy') return cvView();
  if (tab === 'active') {
    if (!S.trips.length) return '<div class="empty">No cars on the road. Plan a trip to earn while you wait.</div>';
    return `<div class="list">${S.trips.map((t, k) => {
      const d = tripDef(t.id), car = S.cars.find((c) => c.uid === t.car), rem = (t.end - now()) / 1000, r = tripReward(t, car || { id: 'plodder' }, t.crew);
      return `<div class="row"><span class="ic">${ICON.pin}</span><span class="mid"><b>${esc(d.name)}</b><small>${esc(car ? carDef(car.id).name : 'Car')} · ${t.crew.length ? t.crew.map((id) => esc(crewDef(id).name)).join(', ') : 'solo'}</small><div class="progress"><b style="width:${clamp(((now() - t.start) / (t.end - t.start)) * 100, 0, 100)}%"></b></div></span><span class="end">${rem > 0 ? `<span class="tag t">${fmtT(rem)}</span><span class="tag c">${fmt(r.c)}</span><button class="btn sm ghost" data-act="rushTripAsk" data-a="${k}">Hurry <span class="tag g">${rushGems(rem)}</span></button>` : `<button class="btn sm gold" data-act="collectTrip" data-a="${k}">Collect</button>`}</span></div>`;
    }).join('')}</div>`;
  }
  const freeCars = S.cars.filter((c) => !carBusy(c.uid));
  if (!tripCtx.car || !freeCars.some((c) => c.uid === tripCtx.car)) tripCtx.car = freeCars[0] ? freeCars[0].uid : null;
  if (!tripCtx.trip) tripCtx.trip = 'pizza';
  if (!freeCars.length) return '<div class="empty">All your cars are on the road. Buy another car at the Dealer.</div>';
  const car = S.cars.find((c) => c.uid === tripCtx.car), cd = carDef(car.id), seats = cd.seats - 1;
  tripCtx.crew = tripCtx.crew.filter((id) => !busyFor(id)).slice(0, seats);
  const r = tripReward({ id: tripCtx.trip }, car, tripCtx.crew);
  // one step at a time: picking a destination moves on to the car, then the passengers, then the summary
  const steps = [1, freeCars.length > 1 ? 2 : 0, seats > 0 ? 3 : 0, 4].filter(Boolean);
  if (!steps.includes(tripCtx.step)) tripCtx.step = steps.find((x) => x > tripCtx.step) || 4;
  const n = steps.indexOf(tripCtx.step) + 1, head = (t) => `<div class="sec">${n > 1 ? `<button class="btn ghost sm" data-act="tripBack" style="margin-right:8px">Back</button>` : ''}Step ${n} of ${steps.length}: ${t}</div>`;
  const sum = `<div class="row" style="margin-top:10px"><span class="ic">${ICON.pin}</span><span class="mid"><b>${esc(tripDef(tripCtx.trip).name)}</b><small>${esc(cd.name)} · ${tripCtx.crew.length ? tripCtx.crew.map((id) => esc(crewDef(id).name)).join(', ') : 'solo'}</small></span><span class="end"><span class="tag c">${fmt(r.c)}</span><span class="tag x">+${r.x} XP</span></span></div>`;
  if (tripCtx.step === 1) return `${head('Destination')}<div class="list">${TRIPS.filter((t, k) => t.l <= S.level || k === TRIPS.findIndex((x) => x.l > S.level)).map((t) => { const lock = t.l > S.level; return `<button class="row ${lock ? 'lock' : ''} ${tripCtx.trip === t.id ? 'sel' : ''}" data-act="${lock ? '' : 'tripPick'}" data-a="${t.id}"><span class="ic">${ICON.pin}</span><span class="mid"><b>${esc(t.name)}</b><small>${lock ? `Level ${t.l}` : esc(t.blurb)}</small></span><span class="end"><span class="tag t">${fmtT(tripTime(t, car))}</span><span class="tag c">${fmt(Math.round(t.c * moneyMult()))}+</span></span></button>`; }).join('')}</div>`;
  if (tripCtx.step === 2) return `${head('Car')}<div class="list">${freeCars.map((c) => `<button class="row ${c.uid === tripCtx.car ? 'sel' : ''}" data-act="tripCar" data-a="${c.uid}"><span class="ic">${ICON.car}</span><span class="mid"><b>${esc(carDef(c.id).name)}</b><small>${carDef(c.id).seats} seat${carDef(c.id).seats === 1 ? '' : 's'} · PI ${carStats(c).pi}</small></span><span class="end"><span class="tag t">${fmtT(tripTime(tripDef(tripCtx.trip), c))}</span></span></button>`).join('')}</div><p class="note">Faster cars get back sooner.</p>`;
  if (tripCtx.step === 3) return `${head(`Passengers (${tripCtx.crew.length}/${seats})`)}<div class="seat">${S.crew.map((id) => { const d = crewDef(id), busy = busyFor(id), on = tripCtx.crew.includes(id); return `<button class="chip ${on ? 'on' : ''} ${busy ? 'off' : ''}" data-act="${busy ? '' : 'tripCrew'}" data-a="${id}"><span class="av" style="background:${d.color}">${esc(d.name[0])}</span>${esc(d.name)}${d.perk === 'trip' ? ` <small>+${Math.round(d.v * 100)}%</small>` : ''}</button>`; }).join('')}</div><p class="note">Each passenger adds 40%, and a full car adds 50% more. Crew on a trip can't work bays.</p>${sum}<div class="acts" style="margin-top:10px"><button class="btn ghost" data-act="tripFill">Fill seats</button><button class="btn" data-act="tripNext">Next</button></div>`;
  return `${head('Ready to go')}${sum}<p class="note">${r.full ? 'Full-car bonus!' : seats ? `${seats - tripCtx.crew.length} empty seat${seats - tripCtx.crew.length === 1 ? '' : 's'}` : 'This one is a solo ride. Bigger cars carry more friends and earn more.'}</p>
  <button class="btn wide" style="margin-top:10px" data-act="tripGo">Hit the road · ${fmtT(tripTime(tripDef(tripCtx.trip), car))}</button>`;
}
function tripSteps() { const free = S.cars.filter((c) => !carBusy(c.uid)), car = S.cars.find((c) => c.uid === tripCtx.car); return [1, free.length > 1 ? 2 : 0, car && carDef(car.id).seats > 1 ? 3 : 0, 4].filter(Boolean); }
function tripAdvance() { const st = tripSteps(); tripCtx.step = st[st.indexOf(tripCtx.step) + 1] || 4; AU.click(); renderSheet(); }
ACTS.tripBack = () => { const st = tripSteps(); tripCtx.step = st[Math.max(0, st.indexOf(tripCtx.step) - 1)] || 1; AU.click(); renderSheet(); };
ACTS.tripNext = () => tripAdvance();
ACTS.tripFill = () => { const car = S.cars.find((c) => c.uid === tripCtx.car), seats = carDef(car.id).seats - 1; for (const id of S.crew) { if (tripCtx.crew.length >= seats) break; if (!busyFor(id) && !tripCtx.crew.includes(id)) tripCtx.crew.push(id); } AU.click(); renderSheet(); };
ACTS.tripPick = (id) => { tripCtx.trip = id; tripAdvance(); };
ACTS.tripCar = (uid) => { tripCtx.car = +uid; tripAdvance(); };
ACTS.tripCrew = (id) => {
  const car = S.cars.find((c) => c.uid === tripCtx.car), seats = carDef(car.id).seats - 1;
  if (tripCtx.crew.includes(id)) tripCtx.crew = tripCtx.crew.filter((x) => x !== id);
  else if (tripCtx.crew.length < seats) tripCtx.crew.push(id); else { toast('No more seats in this car'); return; }
  AU.click(); renderSheet();
};
ACTS.tripGo = () => { startTrip(tripCtx.trip, tripCtx.car, tripCtx.crew); tripCtx.crew = []; tripCtx.step = 1; if (UI.view) { UI.view.tab = 'active'; renderSheet(); } syncLot(); };
ACTS.collectTrip = (k) => { collectTrip(+k); renderSheet(); };

/* ------------------------------------------------------------------ UI: race select */
let raceTab = 'race';
function openRace(tab) {
  setNav('race');
  if (tab) raceTab = tab;
  const online = NET.ready || NET.roomReady;
  if (!online && raceTab === 'friends') raceTab = 'race';
  openSheet('Race', (t) => { raceTab = t; return raceView(t); }, { tabs: [['race', 'Daily'], ['bl', BL_NAME], ...(online ? [['friends', 'Friends']] : []), ['games', 'Games']], tab: raceTab, tall: true });
  const bd = $('#sheetBody'); if (bd) bd.scrollTop = 0;
}
// the car you race with, its fuel and your record: one card at the top of every Race tab
function raceCarRows(car, st, d, away) {
  const n = fuelNow().n, full = n >= FUEL_MAX;
  const rec = S.stats.races ? `${S.stats.wins} win${S.stats.wins === 1 ? '' : 's'} in ${S.stats.races}${S.stats.long ? ` · best ${S.stats.long.toFixed(2)}s` : ''}` : 'No races yet';
  return `<div class="rcHero">
    <div class="rcCar"><span class="classb" style="background:${st.cls.col}">${st.cls.c}</span><span class="mid"><b>${esc(d.name)}</b><small><em>PI ${st.pi}</em> · ${Math.round(st.hp)} hp${away ? ' · on a road trip' : ''}</small></span><button class="btn ghost sm" data-act="raceSwap">Change</button></div>
    <div class="rcFuel"><span class="rcLbl" title="Race fuel">${ICON.bolt}</span><span class="pips">${Array.from({ length: FUEL_MAX }, (_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</span><small>${full ? 'Fuel full' : `+1 in ${fmtT(fuelNext())}`}</small>${full ? '' : `<button class="btn sm gold" data-act="refuel">Fill <span class="tag g">1</span></button>`}</div>
    ${S.stats.races ? `<div class="rcRec">${ICON.flag}${rec}</div>` : ''}
  </div>`;
}
const rcIcon = (type) => `<span class="rcType" style="--rt:${RACE_TYPES[type].color}">${RACE_TYPES[type].name.charAt(0)}</span>`;
// each rival in Daily races and Cash runs takes you on once a day; they're back after midnight
function racedToday() { if (!S.raced || S.raced.d !== todayStr() || !Array.isArray(S.raced.ids)) S.raced = { d: todayStr(), ids: [] }; return S.raced.ids; }
const didRace = (key) => racedToday().includes(key);
function markRaced(key) { const ids = racedToday(); if (!ids.includes(key)) ids.push(key); saveSoon(); }
function backIn() { const d = new Date(now()); d.setHours(24, 0, 0, 0); return fmtT((d - now()) / 1000); }
function rcRow(t, car, away) {
  if (didRace('d:' + t.id)) { const type = t.type || 'street'; return `<div class="row rcRow done">${rcIcon(type)}<span class="mid"><b>${esc(t.name)}</b><small>Raced today · back in ${backIn()}</small></span><span class="end"><span class="tag x">Done</span></span></div>`; }
  const type = t.type || 'street';
  return `<div class="row rcRow">${rcIcon(type)}<span class="mid"><b>${esc(t.name)}</b><small><span class="rcTy" style="--rt:${RACE_TYPES[type].color}">${RACE_TYPES[type].name}</span> · ${fitShort(car, type)}</small><small>Rivals PI ${t.pi[0]}–${t.pi[1]} · ${t.fee ? `$${fmt(t.fee)} entry` : 'free'}</small>${t.season ? `<small>Holiday race: +1 gem for your first win each day${S.frostDay === todayStr() ? ' (got today’s)' : ''}</small>` : ''}</span><span class="end"><span class="rcPrize"><span class="tag c">${fmt(t.purse)}</span>${t.gems ? `<span class="tag g">${t.gems}</span>` : ''}</span><button class="btn sm red" data-act="raceGo" data-a="${t.id}" ${away ? 'disabled' : ''}>Race</button></span></div>`;
}
function raceView(tab) {
  const car = S.cars.find((c) => c.uid === S.activeCar) || S.cars[0];
  const st = carStats(car), d = carDef(car.id), away = carBusy(car.uid);
  const top = raceCarRows(car, st, d, away);
  if (tab === 'bl') return top + blSection();
  if (tab === 'friends') return top + friendRaceSection();
  if (tab === 'games') return `${top}<div class="sec">Mini games</div><div class="list">
    <div class="row rcRow"><span class="rcType" style="--rt:var(--red)">${ICON.flag}</span><span class="mid"><b>Tap Sprint</b><small>Tap fast to beat two rivals. Uses 1 fuel.</small></span><span class="end"><button class="btn sm gold" data-act="sprintPick" ${away ? 'disabled' : ''}>Play</button></span></div>    ${showRow(away)}
    </div>${casinoRows(away)}${cashSection(car, away)}`;
  const open = RACE_TIERS.filter((t) => t.l <= S.level), locked = RACE_TIERS.filter((t) => t.l > S.level);
  const nextLock = locked[0];
  return `${top}
    <div class="sec">Races</div>
    <div class="list">${(open.length > 5 && !rcShowAll ? open.slice(-5) : open).map((t) => rcRow(t, car, away)).join('')}${open.length > 5 ? `<button class="btn ghost wide sm" data-act="rcAll">${rcShowAll ? 'Hide the easier races' : `Show ${open.length - 5} easier race${open.length - 5 > 1 ? 's' : ''}`}</button>` : ''}
    ${nextLock ? `<div class="row lock rcRow">${rcIcon(nextLock.type || 'street')}<span class="mid"><b>${esc(nextLock.name)}</b><small>Opens at level ${nextLock.l}${locked.length > 1 ? ` · ${locked.length - 1} more after that` : ''}</small></span><span class="end"><span class="tag t">Lv ${nextLock.l}</span></span></div>` : ''}</div>
    ${driverRow()}
    ${S.stats.races >= 5 ? '' : `<div class="rcHow"><b>How to race</b> Tap GAS on green, then SHIFT in the green zone. The thin blue band gives a boost. Jump the light and you lose. Green fit means your car suits the race type.</div>`}`;
}
function friendRaceSection() {
  if (!NET.ready && !NET.roomReady) return `<div class="empty">Online play isn't on right now, or you're offline. When it is, friends who are playing show up here for live races, and you can race the cars in their garages.</div>`;
  const ps = onlinePeers(), others = NET.players.filter(realFriend);
  const live = ps.length ? `<div class="list">${ps.map((p) => { const c = p.presence.car && carDef(p.presence.car.id); return `<div class="row"><span class="ic"><span class="av live"></span></span><span class="mid"><b>${esc(peerName(p))}</b><small>${lvlTxt(p.presence.pr, p.presence.lvl)}${c ? ` · ${esc(c.name)} · PI ${Number(p.presence.car.pi) || '?'}` : ''}${p.presence.busy ? ' · busy' : ''}</small></span><span class="end"><button class="btn sm red" data-act="challenge" data-a="${esc(p.peer)}" ${p.presence.busy || NET.myChal ? 'disabled' : ''}>${NET.myChal && NET.myChal.to === p.peer ? 'Waiting…' : 'Race live'}</button></span></div>`; }).join('')}</div>` : `<div class="empty">No friends are playing right now.</div>`;
  const gh = others.filter((p) => cleanCar((p.cars || [])[0]));
  const ghosts = gh.length ? `<div class="list">${gh.sort((a, b) => (b.t || 0) - (a.t || 0)).slice(0, 20).map((p) => { const car = cleanCar(p.cars[0]); const cd = carDef(car.id); return `<div class="row"><span class="ic"><span class="sw" style="width:30px;height:30px;border-radius:9px;background:${car.paint}"></span></span><span class="mid"><b>${esc(nameOf(p.uid))}</b><small>${esc(cd.name)} · PI ${carStats(car).pi}</small></span><span class="end"><button class="btn sm red" data-act="ghost" data-a="${esc(p.uid)}">Race</button></span></div>`; }).join('')}</div>` : `<div class="empty">No friends' cars to race yet.</div>`;
  return `<div class="sec">Playing now</div><p class="note">Live drag race. No fuel needed, the winner takes the purse.</p>${live}<div class="sec">Race a friend's car</div><p class="note">The computer drives their race car. Uses 1 fuel.</p>${ghosts}`;
}
/* ---- Lugnut Casino: slots, blackjack and a daily prize wheel. In-game cash and gems only, never real money. */
const $$q = (s) => [...document.querySelectorAll(s)];
const CASINO_LEVEL = 3;
const CAS = { bet: 0, busy: false, bj: null };
// bets double from $2,500 all the way to $1M (Dec 12, Jordan: "2.5 times 2 ... 5,000 ... 10,000, then 20,000 ... just make it 1M").
// Only the bets you can pay for show up.
const CAS_TOP = 1e6;
const CAS_CHIPS = (() => { const a = [25, 100, 500, 2500]; while (a[a.length - 1] * 2 < CAS_TOP) a.push(a[a.length - 1] * 2); a.push(CAS_TOP); return a; })();
const casMaxBet = () => CAS_TOP;
const casChips = () => { const ok = CAS_CHIPS.filter((c) => c <= S.coins); return ok.length ? ok : [CAS_CHIPS[0]]; };
const chipTxt = (c) => (c >= 1e6 ? c / 1e6 + 'M' : c >= 1000 ? Math.round(c / 100) / 10 + 'k' : c);
function casBet() { const ch = casChips(); if (!CAS.bet || !ch.includes(CAS.bet)) { const lo = ch.filter((c) => c <= (CAS.bet || 0)); CAS.bet = lo.length ? lo[lo.length - 1] : ch[Math.min(1, ch.length - 1)]; } return CAS.bet; }
function casChipRow(act) {
  return `<div class="casChips">${casChips().map((c) => `<button class="casChip ${c === casBet() ? 'on' : ''}" data-act="${act}" data-a="${c}" ${CAS.busy ? 'disabled' : ''}>$${chipTxt(c)}</button>`).join('')}</div>`;
}
const CAS_GAMES = { slots: 'Slots', bj: 'Blackjack' };
function casG(k) { const g = S.casino.games || (S.casino.games = {}); return g[k] || (g[k] = { w: 0, l: 0, p: 0, net: 0 }); }
function casNote(won, k) {
  S.casino.plays++; S.casino.net += won; if (won > (S.casino.best || 0)) S.casino.best = won;
  if (k) { const g = casG(k); if (won > 0) g.w++; else if (won < 0) g.l++; else g.p++; g.net += won; }
  saveSoon();
}
function casTot() { const t = { w: 0, l: 0, p: 0, net: 0 }; for (const k in CAS_GAMES) { const g = casG(k); t.w += g.w; t.l += g.l; t.p += g.p; t.net += g.net; } return t; }
const casUpDown = (n) => n > 0 ? `<b class="cUp">up $${fmt(n)}</b>` : n < 0 ? `<b class="cDn">down $${fmt(-n)}</b>` : `<b>even</b>`;
function casStatLine(k) {
  const g = k ? casG(k) : casTot(), n = g.w + g.l + g.p;
  if (!n) return `<div class="casStats"><span>No games yet</span></div>`;
  return `<div class="casStats"><span><b class="cUp">${fmt(g.w)}</b> won</span><span><b class="cDn">${fmt(g.l)}</b> lost</span>${g.p ? `<span><b>${fmt(g.p)}</b> even</span>` : ''}<span>${casUpDown(g.net)}</span></div>`;
}
function casinoRows(away) {
  if (S.level < CASINO_LEVEL) return `<div class="row lock rcRow"><span class="rcType" style="--rt:#d4a017">${ICON.star}</span><span class="mid"><b>Lucky Lug Casino</b><small>Opens at level ${CASINO_LEVEL}</small></span><span class="end"><span class="tag t">Lv ${CASINO_LEVEL}</span></span></div>`;
  const spun = S.casino.day === todayStr();
  return `<div class="sec">Lucky Lug Casino</div><p class="note">Play for in-game cash. Bets run from $25 up to $1M, as much as your cash covers.${S.casino.best ? ` Your biggest win is $${fmt(S.casino.best)}.` : ''}</p><div class="casTotBox"><small>All games</small>${casStatLine()}</div><div class="list">
    <div class="row rcRow"><span class="rcType casIc" style="--rt:#d4a017">🎰</span><span class="mid"><b>Parts Slots</b><small>Line up three of a kind. Three gems pays 400 times your bet.</small>${casStatLine('slots')}</span><span class="end"><button class="btn sm gold" data-act="casSlots">Play</button></span></div>
    <div class="row rcRow"><span class="rcType casIc" style="--rt:#2f9e57">🃏</span><span class="mid"><b>Blackjack</b><small>Beat the dealer to 21. Blackjack pays 3 to 2.</small>${casStatLine('bj')}</span><span class="end"><button class="btn sm gold" data-act="casBj">Play</button></span></div>
    <div class="row rcRow ${spun ? 'done' : ''}"><span class="rcType casIc" style="--rt:#e2483d">🎡</span><span class="mid"><b>Prize Wheel</b><small>${spun ? `Spun today · next free spin tomorrow` : 'One free spin a day for cash or gems.'}</small></span><span class="end">${spun ? '<span class="tag x">Done</span>' : '<button class="btn sm gold" data-act="casWheel">Spin</button>'}</span></div>
  </div>`;
}

function casinoMenu() {
  AU.click(); if (UI.view) closeSheet();
  if (S.level < CASINO_LEVEL) { modal(`<h3>Lucky Lug Casino</h3><p>The casino across the street lets you in at level ${CASINO_LEVEL}. It's for in-game cash only.</p><p class="note">You're level ${S.level}.</p><div class="acts"><button class="btn" data-act="closeModal">Got it</button></div>`); return; }
  const spun = S.casino.day === todayStr();
  modal(`<h3>Lucky Lug Casino</h3><p class="note">In-game cash only. Bets run from $25 up to $1M, as much as your cash covers.</p><div class="casTotBox"><small>All games</small>${casStatLine()}</div><div class="list">
    <button class="row" data-act="casSlots"><span class="ic casIc">🎰</span><span class="mid"><b>Parts Slots</b><small>Three of a kind pays up to 400 times your bet</small>${casStatLine('slots')}</span></button>
    <button class="row" data-act="casBj"><span class="ic casIc">🃏</span><span class="mid"><b>Blackjack</b><small>Beat the dealer to 21</small>${casStatLine('bj')}</span></button>
    <button class="row" data-act="casWheel" ${spun ? 'disabled' : ''}><span class="ic casIc">🎡</span><span class="mid"><b>Prize Wheel</b><small>${spun ? 'Spun today. Next free spin tomorrow' : 'Your free spin for today is ready'}</small></span></button>
  </div><div class="acts"><button class="btn ghost" data-act="closeModal">Leave</button></div>`);
}
/* slots */
const SLOT_SYM = [['🔩', 7, 6], ['🔧', 5, 12], ['🛞', 4, 18], ['⛽', 2.5, 35], ['🏁', 1.2, 90], ['💎', 0.3, 400]];
const SLOT_W = SLOT_SYM.reduce((a, s) => a + s[1], 0);
function slotRoll() { let r = Math.random() * SLOT_W; for (let i = 0; i < SLOT_SYM.length; i++) { r -= SLOT_SYM[i][1]; if (r <= 0) return i; } return 0; }
function slotPay(a, b, c) { // multiplier of the bet: 3 of a kind, first two match, or two gems
  if (a === b && b === c) return SLOT_SYM[a][2];
  if (a === b) return 1.2;
  if ([a, b, c].filter((x) => x === 5).length === 2) return 5;
  return 0;
}
function slotsModal(msg = 'Pick a bet and pull.') {
  const st = CAS.slots || (CAS.slots = [0, 1, 2]);
  modal(`<h3>Parts Slots</h3><div class="slotBox"><div class="slotWin"></div>${st.map((s, i) => `<div class="reel" data-r="${i}"><div class="strip"><span>${SLOT_SYM[s][0]}</span></div></div>`).join('')}</div>
    <p class="casMsg">${esc(msg)}</p>${casStatLine('slots')}${casChipRow('casSlotBet')}
    <div class="slotPays">${SLOT_SYM.slice().reverse().map((s) => `<span>${s[0]}${s[0]}${s[0]} <b>×${s[2]}</b></span>`).join('')}<span>💎💎 <b>×5</b></span><span>first two match <b>×1.2</b></span></div>
    <div class="acts"><button class="btn ghost" data-act="closeModal" ${CAS.busy ? 'disabled' : ''}>Leave</button><button class="btn gold" data-act="casPull" ${CAS.busy ? 'disabled' : ''}>Pull · $${fmt(casBet())}</button></div>`);
}
ACTS.casSlots = () => { AU.click(); CAS.busy = false; slotsModal(); };
ACTS.casSlotBet = (a) => { CAS.bet = Number(a) || CAS.bet; AU.click(); slotsModal(); };
ACTS.casPull = async () => {
  if (CAS.busy) return; const bet = casBet(); if (!spend(bet)) return;
  CAS.busy = true; $('#modal').dataset.lock = '1';
  const res = [slotRoll(), slotRoll(), slotRoll()];
  $$q('#modalCard .acts button, #modalCard .casChip').forEach((b) => { b.disabled = true; });
  $('#modalCard .casMsg').textContent = 'Spinning…';
  const reels = $$q('#modalCard .reel'), tease = res[0] === res[1]; // first two match: the last reel takes its time
  const dur = (i) => 0.9 + i * 0.45 + (tease && i === 2 ? 1.1 : 0);
  if (tease) { setTimeout(() => { reels[2] && reels[2].classList.add('tease'); for (let k = 0; k < 8; k++) AU.tone(440 + k * 70, 0.09, 'triangle', 0.06, k * 0.13); }, 1400); }
  reels.forEach((rl, i) => {
    const strip = rl.querySelector('.strip'), n = 14 + i * 5 + (tease && i === 2 ? 10 : 0), cur = CAS.slots[i];
    let h = `<span>${SLOT_SYM[cur][0]}</span>`; for (let k = 0; k < n; k++) h += `<span>${SLOT_SYM[k === n - 1 ? res[i] : slotRoll()][0]}</span>`;
    strip.innerHTML = h; strip.style.transition = 'none'; strip.style.transform = 'translateY(0)';
    strip.getBoundingClientRect();
    strip.style.transition = `transform ${dur(i)}s cubic-bezier(.2,.7,.25,1.08)`; strip.style.transform = `translateY(-${n * 100 / (n + 1)}%)`;
    setTimeout(() => { AU.ratchet(1); buzz(8); }, dur(i) * 1000);
  });
  AU.ratchet(6);
  await sleep(dur(2) * 1000 + 200);
  CAS.slots = res; const m = slotPay(...res), won = Math.round(bet * m);
  if (won) addCoins(won, { x: innerWidth / 2, y: innerHeight * 0.4 });
  casNote(won - bet, 'slots'); CAS.busy = false; delete $('#modal').dataset.lock;
  if ($('#modal').hidden || !$('#modalCard .slotBox')) return;
  const big = m >= 30;
  slotsModal(won ? (big ? `JACKPOT! You won $${fmt(won)}` : `You won $${fmt(won)}`) : 'No match. Pull again?');
  if (won) { $('#modalCard .slotBox').classList.add(big ? 'cbig' : 'cwin'); if (big) { AU.levelUp(); confetti(60); CAS_FLASH = performance.now() + 6000; } else AU.bigCoin(); } else AU.error();
};

/* blackjack: dealer stands on all 17s, blackjack pays 3:2, double on the first two cards */
const BJ_SUITS = ['♠', '♥', '♦', '♣'], BJ_RANK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
function bjDraw() { return { r: BJ_RANK[Math.floor(Math.random() * 13)], s: BJ_SUITS[Math.floor(Math.random() * 4)] }; }
function bjVal(h) { let t = 0, a = 0; for (const c of h) { if (c.r === 'A') { a++; t += 11; } else t += 'JQK'.includes(c.r) || c.r === '10' ? 10 : Number(c.r); } while (t > 21 && a) { t -= 10; a--; } return t; }
const bjCard = (c, i, hide) => hide ? `<span class="bjc cback" style="--i:${i}"></span>` : `<span class="bjc ${'♥♦'.includes(c.s) ? 'cred' : ''}" style="--i:${i}"><b>${c.r}</b><i>${c.s}</i></span>`;
function bjModal(msg) {
  const g = CAS.bj;
  if (!g) {
    modal(`<h3>Blackjack</h3><p class="casMsg">${esc(msg || 'Pick a bet and deal.')}</p>${casStatLine('bj')}${casChipRow('casBjBet')}<p class="note">Dealer stands on 17. Double on your first two cards, or split a pair.</p>
      <div class="acts"><button class="btn ghost" data-act="closeModal">Leave</button><button class="btn gold" data-act="casDeal">Deal · $${fmt(casBet())}</button></div>`);
    return;
  }
  const hide = !g.done;
  modal(`<h3>Blackjack · $${fmt(g.bet)}</h3>
    <div class="bjHand"><small>Dealer${hide ? '' : ` · ${bjVal(g.d)}`}</small><div class="bjCards">${g.d.map((c, i) => bjCard(c, i, hide && i === 1)).join('')}</div></div>
    ${(g.parts || []).map((h, k) => `<div class="bjHand bjDone"><small>Hand ${k + 1} · ${h.bust ? 'Bust' : bjVal(h.p)}${h.res ? ' · ' + h.res : ''}</small><div class="bjCards">${h.p.map((c, i) => bjCard(c, i)).join('')}</div></div>`).join('')}
    ${g.p ? `<div class="bjHand"><small>${g.parts ? `Hand ${g.parts.length + 1}` : 'You'} · ${bjVal(g.p)}</small><div class="bjCards">${g.p.map((c, i) => bjCard(c, i)).join('')}</div></div>` : ''}
    <p class="casMsg ${g.res || ''}">${esc(msg || 'Hit or stand?')}</p>
    ${g.done ? `${casStatLine('bj')}${casChipRow('casBjBet')}<div class="acts"><button class="btn ghost" data-act="casBjLeave">Leave</button><button class="btn gold" data-act="casDeal">Deal again · $${fmt(casBet())}</button></div>`
      : `<div class="acts"><button class="btn ghost" data-act="casStand">Stand</button>${g.p.length === 2 && S.coins >= g.bet ? `<button class="btn" data-act="casDouble">Double</button>` : ''}${bjCanSplit(g) ? `<button class="btn" data-act="casSplit">Split</button>` : ''}<button class="btn gold" data-act="casHit">Hit</button></div>`}`);
  $('#modal').dataset.lock = g.done ? '' : '1'; if (g.done) delete $('#modal').dataset.lock;
}
ACTS.casBj = () => { AU.click(); CAS.bj = null; bjModal(); };
ACTS.casBjBet = (a) => { CAS.bet = Number(a) || CAS.bet; AU.click(); if (CAS.bj && CAS.bj.done) CAS.bj = null; bjModal(); };
ACTS.casBjLeave = () => { CAS.bj = null; closeModal(); };
ACTS.casDeal = () => {
  if (CAS.bj && !CAS.bj.done) return; const bet = casBet(); if (!spend(bet)) return;
  AU.click(); CAS.bj = { bet, p: [bjDraw(), bjDraw()], d: [bjDraw(), bjDraw()], done: false };
  const g = CAS.bj, pb = bjVal(g.p) === 21, db = bjVal(g.d) === 21;
  if (pb || db) return bjEnd(pb && db ? 'push' : pb ? 'bj' : 'lose');
  bjModal();
};
ACTS.casHit = () => { const g = CAS.bj; if (!g || g.done) return; AU.click(); g.p.push(bjDraw()); const v = bjVal(g.p); if (v > 21) return bjNext(true); if (v === 21) return bjNext(false); bjModal(); };
ACTS.casStand = () => { if (CAS.bj && !CAS.bj.done) bjNext(false); };
ACTS.casDouble = () => { const g = CAS.bj; if (!g || g.done || g.p.length !== 2 || !spend(g.bet)) return; g.bet *= 2; g.p.push(bjDraw()); bjNext(bjVal(g.p) > 21); };
// split a pair into two hands (once per deal); each hand plays out, then the dealer plays once against both
const bjRankV = (c) => 'JQK'.includes(c.r) ? '10' : c.r;
function bjCanSplit(g) { return !g.parts && g.p.length === 2 && bjRankV(g.p[0]) === bjRankV(g.p[1]) && S.coins >= g.bet; }
ACTS.casSplit = () => {
  const g = CAS.bj; if (!g || g.done || !bjCanSplit(g) || !spend(g.bet)) return; AU.click(); buzz(10);
  g.base = g.bet; g.parts = []; g.queue = [[g.p[1]]]; g.p = [g.p[0], bjDraw()]; bjModal('First hand. Hit or stand?');
};
function bjNext(bust) { // the hand in play is finished
  const g = CAS.bj; if (!g.parts) return bust ? bjEnd('bust') : bjDealer();
  g.parts.push({ p: g.p, bet: g.bet, bust });
  if (g.queue.length) { g.p = [...g.queue.shift(), bjDraw()]; g.bet = g.base; bjModal('Second hand. Hit or stand?'); return; }
  g.p = null; g.done = true;
  if (g.parts.some((h) => !h.bust)) while (bjVal(g.d) < 17) g.d.push(bjDraw());
  const d = bjVal(g.d); let won = 0, bet = 0;
  g.parts.forEach((h) => { const v = bjVal(h.p); bet += h.bet; const r = h.bust ? 'lose' : d > 21 || v > d ? 'win' : v === d ? 'push' : 'lose'; h.res = { win: 'Win', push: 'Push', lose: 'Lose' }[r]; won += h.bet * { win: 2, push: 1, lose: 0 }[r]; });
  won = Math.round(won); if (won) addCoins(won, { x: innerWidth / 2, y: innerHeight * 0.45 }); casNote(won - bet, 'bj');
  g.bet = bet; g.res = won > bet ? 'good' : won === bet ? '' : 'bad';
  if (won > bet) AU.bigCoin(); else if (won < bet) AU.error();
  bjModal(won > bet ? `You won $${fmt(won)} on two hands` : won === bet ? 'Even. Your bets come back.' : won ? `You got $${fmt(won)} back` : 'Both hands lose.');
}
function bjDealer() { const g = CAS.bj; while (bjVal(g.d) < 17) g.d.push(bjDraw()); const p = bjVal(g.p), d = bjVal(g.d); bjEnd(d > 21 || p > d ? 'win' : p === d ? 'push' : 'lose'); }
function bjEnd(r) {
  const g = CAS.bj; g.done = true; const pay = { bj: 2.5, win: 2, push: 1 }[r] || 0, won = Math.round(g.bet * pay);
  if (won) addCoins(won, { x: innerWidth / 2, y: innerHeight * 0.45 }); casNote(won - g.bet, 'bj');
  g.res = won > g.bet ? 'good' : won === g.bet ? '' : 'bad';
  const msg = { bj: `Blackjack! You won $${fmt(won)}`, win: bjVal(g.d) > 21 ? `Dealer busts! You won $${fmt(won)}` : `You win $${fmt(won)}`, push: 'Push. Your bet comes back.', lose: bjVal(g.d) === 21 && g.d.length === 2 ? 'Dealer has blackjack.' : 'Dealer wins.', bust: 'Bust! Over 21.' }[r];
  if (r === 'bj') { AU.levelUp(); confetti(40); CAS_FLASH = performance.now() + 5000; } else if (r === 'win') AU.bigCoin(); else if (r !== 'push') AU.error();
  bjModal(msg);
}

/* daily prize wheel */
function wheelSegs() {
  const b = Math.round((150 + S.level * 60) / 10) * 10;
  return [{ t: '$' + fmt(b), c: b, w: 3, col: '#4cc276' }, { t: '2 💎', g: 2, w: 2, col: '#3cc8ff' }, { t: '$' + fmt(b * 2), c: b * 2, w: 2.2, col: '#ffcf3d' }, { t: '$' + fmt(b * 1.5), c: b * 1.5, w: 2.6, col: '#ff8a3d' },
    { t: '5 💎', g: 5, w: 1, col: '#a35bd6' }, { t: '$' + fmt(b * 3), c: b * 3, w: 1.4, col: '#e2483d' }, { t: '$' + fmt(b), c: b, w: 3, col: '#4cc276' }, { t: 'JACKPOT $' + fmt(b * 10), c: b * 10, w: 0.4, col: '#1c2433', big: 1 }];
}
function wheelSvg(segs) {
  const tot = segs.reduce((a, s) => a + s.w, 0); let a0 = -Math.PI / 2, out = '';
  segs.forEach((s) => { const a1 = a0 + (s.w / tot) * Math.PI * 2, lg = a1 - a0 > Math.PI ? 1 : 0, p = (a) => `${(100 + 96 * Math.cos(a)).toFixed(1)} ${(100 + 96 * Math.sin(a)).toFixed(1)}`, mid = (a0 + a1) / 2;
    out += `<path d="M100 100 L${p(a0)} A96 96 0 ${lg} 1 ${p(a1)}Z" fill="${s.col}" stroke="#1c2433" stroke-width="2.5"/>`;
    out += `<text x="${(100 + 62 * Math.cos(mid)).toFixed(1)}" y="${(100 + 62 * Math.sin(mid)).toFixed(1)}" transform="rotate(${(mid * 180 / Math.PI + (Math.cos(mid) < -0.01 ? 180 : 0)).toFixed(1)} ${(100 + 62 * Math.cos(mid)).toFixed(1)} ${(100 + 62 * Math.sin(mid)).toFixed(1)})" font-size="${s.big ? 8.5 : 12}" fill="#fff" stroke="#1c2433" stroke-width="2.6" paint-order="stroke" text-anchor="middle" dominant-baseline="middle" font-family="Bungee,sans-serif">${s.t}</text>`;
    s.a0 = a0; s.a1 = a1; a0 = a1; });
  return `<svg viewBox="0 0 200 200">${out}<circle cx="100" cy="100" r="13" fill="#fff" stroke="#1c2433" stroke-width="3"/></svg>`;
}
ACTS.casWheel = () => {
  if (S.casino.day === todayStr()) { toast('You already spun today. Come back tomorrow.'); return; }
  AU.click(); const segs = wheelSegs();
  modal(`<h3>Prize Wheel</h3><div class="cwheelBox"><div class="cwheelPin"></div><div class="cwheel">${wheelSvg(segs)}</div></div><p class="casMsg">One free spin a day.</p><div class="acts"><button class="btn ghost" data-act="closeModal">Later</button><button class="btn gold" data-act="casSpin">Spin!</button></div>`);
  CAS.segs = segs;
};
ACTS.casSpin = async () => {
  if (CAS.busy || S.casino.day === todayStr()) return; const segs = CAS.segs; if (!segs) return;
  CAS.busy = true; S.casino.day = todayStr(); saveSoon(); $('#modal').dataset.lock = '1';
  $$q('#modalCard .acts button').forEach((b) => { b.disabled = true; });
  const tot = segs.reduce((a, s) => a + s.w, 0); let r = Math.random() * tot, pick = segs[0];
  for (const s of segs) { r -= s.w; if (r <= 0) { pick = s; break; } }
  const at = pick.a0 + (pick.a1 - pick.a0) * (0.2 + Math.random() * 0.6); // land inside the slice, under the pin at the top
  const deg = 360 * 6 + (-90 - (at * 180) / Math.PI);
  const wh = $('#modalCard .cwheel'); wh.style.transition = 'transform 4.2s cubic-bezier(.12,.75,.18,1)'; wh.style.transform = `rotate(${deg}deg)`;
  for (let i = 0; i < 22; i++) setTimeout(() => AU.tone && AU.tone(1400, 0.02, 'square', 0.03), i * i * 8.5);
  await sleep(4400);
  CAS.busy = false; delete $('#modal').dataset.lock;
  if (pick.c) addCoins(pick.c, { x: innerWidth / 2, y: innerHeight * 0.4 }); if (pick.g) { S.gems += pick.g; bumpHud(); }
  if (pick.big) { AU.levelUp(); confetti(70); CAS_FLASH = performance.now() + 6000; } else AU.bigCoin();
  saveSoon();
  if ($('#modal').hidden || !$('#modalCard .cwheelBox')) { toast(`Prize Wheel: ${pick.c ? '$' + fmt(pick.c) : pick.g + ' gems'}`, 'good'); return; }
  $('#modalCard .casMsg').textContent = pick.big ? `JACKPOT! $${fmt(pick.c)}` : `You won ${pick.c ? '$' + fmt(pick.c) : pick.g + ' gems'}!`;
  $('#modalCard .acts').innerHTML = '<button class="btn gold" data-act="closeModal">Sweet!</button>'; bindActions($('#modalCard .acts'));
  if (!$('#sheet').hidden && raceTab === 'games') renderSheet();
};

/* ---- cash runs: race again and again for coins. No fuel, no entry fee, a win pays CASH_CUT of the purse */
const CASH_CUT = 0.6;
const cashPay = (t) => Math.round(t.purse * CASH_CUT / 10) * 10;
function cashSection(car, away) {
  const open = RACE_TIERS.filter((t) => t.l <= S.level);
  return `<div class="sec">Cash runs</div><p class="note">One run against each crew a day. No fuel, no entry fee. A win pays ${Math.round(CASH_CUT * 100)}% of the purse.</p>
  <div class="rcCashGrid">${open.map((t) => { const type = t.type || 'street'; return `<div class="rcCash" style="--rt:${RACE_TYPES[type].color}"><b>${esc(t.name)}</b><small>${fitShort(car, type)}</small><span class="rcCashFoot">${didRace('c:' + t.id) ? `<small>Back in ${backIn()}</small>` : `<span class="tag c">${fmt(cashPay(t))}</span><button class="btn sm gold" data-act="cashGo" data-a="${t.id}" ${away ? 'disabled' : ''}>Go</button>`}</span></div>`; }).join('')}</div>`;
}
ACTS.cashGo = (id) => { if (raceBusy) return; const t = RACE_TIERS.find((x) => x.id === id); if (!t || t.l > S.level || didRace('c:' + t.id)) return; markRaced('c:' + t.id); closeSheet(); startRace(t, { cash: true }); };
let rcShowAll = false;
ACTS.rcAll = () => { rcShowAll = !rcShowAll; AU.click(); renderSheet(); };
ACTS.raceSwap = () => { closeSheet(); openCars(S.activeCar); };
ACTS.refuel = () => { if (!spendGems(1)) return; S.fuel = { n: FUEL_MAX, last: now() }; AU.buy(); renderSheet(); saveSoon(); };
ACTS.raceGo = (id) => {
  if (raceBusy) return; const t = RACE_TIERS.find((x) => x.id === id); if (!t || didRace('d:' + t.id)) return;
  if (fuelNow().n < 1) { toast(`Out of race fuel. +1 in ${fmtT(fuelNext())}`, 'bad'); AU.error(); return; }
  if (t.fee && !spend(t.fee)) return;
  S.fuel.n--; if (S.fuel.n === FUEL_MAX - 1) S.fuel.last = now();
  markRaced('d:' + t.id); closeSheet(); startRace(t);
};



/* ------------------------------------------------------------------ Redline 100 (ranked racers + card flip) */
const BL_ALL = [...BL_TIER1, ...BL_TIER2, ...BL_TIER3, ...BL_TIER4, ...BL_TIER5];
const BL_TIERS = [null, BL_TIER1, BL_TIER2, BL_TIER3, BL_TIER4, BL_TIER5];
const BL_LOCKS = [null, null, { ...BL_UNLOCK2, text: 'Ten faster racers, #90 to #81, with new black market parts. The Duchess waits at #81.' }, { ...BL_UNLOCK3, text: 'Ten tougher racers, #80 to #71, with stronger black market parts. Silas Crane waits at #71.' }, { ...BL_UNLOCK4, text: 'The fastest racers in town, #70 to #61, in brand new supercars. Vivian Steele waits at #61 with a Quad Turbo Kit.' }, { ...BL_UNLOCK5, text: 'The racers nobody talks about, #60 to #51. Cyrus Vane waits at #51 in a Zenith with an Ion Injector.' }];
const blTierNo = (b) => (b.rank > 90 ? 1 : b.rank > 80 ? 2 : b.rank > 70 ? 3 : b.rank > 60 ? 4 : 5);
const blReady = (b) => blTierNo(b) === 1 || S.level >= BL_LOCKS[blTierNo(b)].level;
const blTier = (b) => ({ id: 'bl', type: b.type || 'street', name: BL_NAME, purse: 0, xp: (b.boss ? 120 : 60) * blTierNo(b), fee: 0, gems: (b.boss ? 2 : 0) * blTierNo(b), ai: b.ai, pi: [0, 9999], harder: 1 });
const blOpen = () => S.level >= BL_UNLOCK.level && S.stats.wins >= BL_UNLOCK.wins;
const blNext = () => BL_ALL.find((b) => !S.bl.beaten[b.rank]);
function blBest() { const r = BL_ALL.filter((b) => S.bl.beaten[b.rank]).map((b) => b.rank); return r.length ? Math.min(...r) : null; } // best (lowest) Redline number beaten
const blHp0 = (b) => carDef(b.car).hp * (1 + 0.12 * b.eng) * (BM_POWER[b.bm] || 1);
const blRest = (b) => 80 + b.tires * 20 + b.gear * 15 + b.nitro * 30;
// each tier's racers get tougher as the number drops: the tier keeps its spread of power, handed out in rank order (bosses stay on top)
for (const T of BL_TIERS.slice(1)) { const hps = T.map(blHp0).sort((x, y) => x - y); [...T].sort((x, y) => y.rank - x.rank).forEach((b, i) => { b.hpMul = hps[i] / blHp0(b); }); }
const blHp = (b) => Math.round(blHp0(b) * (b.hpMul || 1));
const blPi = (b) => Math.round(blHp(b) * 0.9 + blRest(b));
let blShowOld = false;
ACTS.blOld = () => { blShowOld = !blShowOld; AU.click(); renderSheet(); };
/* Redline tab, redone (Dec 12, Jordan: "the racers' names and like whether it's a good fit or not, that whole tab for them is just
   poopy ... put a random picture of that racer ... when you tap on whatever one you're about to race"). Every racer has a face that
   never changes (rolled from their number), one plain matchup word, and tapping a racer opens their card before you race. */
const blType = (t) => `<span class="blType" style="--rt:${RACE_TYPES[t || 'street'].color}">${RACE_TYPES[t || 'street'].name}</span>`;
const blHash = (b) => { let h = 2166136261; for (const c of 'bl' + b.rank) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return h; };
function blFace(b) { const h = blHash(b); return { id: 'bl' + b.rank, model: CHAR_MODELS[h % CHAR_MODELS.length], color: b.paint || '#2d3a8c', hatC: HAT_COLORS[(h >>> 7) % HAT_COLORS.length], r: ((h >>> 11) % 1000) / 1000 }; }
function blMatch(b) {
  const me = S.cars.find((c) => c.uid === S.activeCar) || S.cars[0], f = carFit(me, b.type || 'street'), myHp = carStats(me).hp, hp = blHp(b);
  const eff = myHp * f.mult, r = eff / hp, skill = 1 - 0.04 * (blTierNo(b) - 1); // later tiers shift cleaner, so the same power gap counts for more
  const k = r * skill >= 1.06 ? ['good', 'Good matchup', '#119a72', 'You out-power them. Clean shifts should win it.'] : r * skill >= 0.9 ? ['even', 'Even race', '#c98a00', 'Close on power. Your shifting decides it.'] : r * skill >= 0.72 ? ['tough', 'Tough race', '#e07020', 'They have more power. You need near-perfect shifts.'] : ['hard', 'Very tough', '#d8312a', 'They have a lot more power. Upgrade first or try another car.'];
  return { me, f, myHp, hp, eff: Math.round(eff), id: k[0], name: k[1], col: k[2], tip: k[3] };
}
function blRow(b, kind) {
  const d = carDef(b.car), m = blMatch(b), pic = kind === 'soon' ? '' : lazyPic(blFace(b));
  const end = kind === 'soon' ? `<span class="blLock">${ICON.lock || '🔒'}</span>` : `<button class="btn sm ${kind === 'next' ? 'red' : 'ghost'}" data-act="blGo" data-a="${b.rank}" ${carBusy(S.activeCar) ? 'disabled' : ''}>${kind === 'next' ? 'Race' : 'Rematch'}</button>`;
  const sub = kind === 'old' ? `<small class="blBeat">✓ Beaten${(S.bl.wins[b.rank] || 0) > 1 ? ` ${S.bl.wins[b.rank]} times` : ''}${S.bl.slip[b.rank] ? ' · pink slip won' : ''}</small>` : kind === 'soon' ? `<small>${esc(d.name)} · ${RACE_TYPES[b.type || 'street'].name}</small>` : '';
  const face = kind === 'soon' ? `<span class="blNo">#${b.rank}</span>` : `<span class="blPic" style="--pc:${b.paint || '#2d3a8c'}"><img data-pid="bl${b.rank}" class="${pic ? 'in' : ''}" src="${pic || 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='}" alt=""><i>#${b.rank}</i></span>`;
  const meta = kind === 'soon' ? '' : `<small class="blCarLn">${esc(d.name)} · ${RACE_TYPES[b.type || 'street'].name}</small><span class="blMatch" style="--mc:${m.col}">${m.name}</span>`;
  return `<div class="blrow2 ${kind}" ${kind === 'soon' ? '' : `data-act="blGo" data-a="${b.rank}"`}>${face}<span class="mid"><b>${esc(b.name)}${b.boss ? ' <span class="blBoss">Boss</span>' : ''}</b>${meta}${sub}</span><span class="end">${end}</span></div>`;
}
function blSection() {
  if (!blOpen()) {
    const lv = Math.min(S.level, BL_UNLOCK.level), w = Math.min(S.stats.wins, BL_UNLOCK.wins);
    const bar = (label, v, max) => `<div class="stat"><span>${label}</span><i><b style="width:${Math.round(100 * v / max)}%"></b></i><span>${v}/${max}</span></div>`;
    return `<div class="rcLock"><span class="rcLockTop">${ICON.flag}<b>The ${BL_NAME}</b></span><p>The 100 toughest street racers in town. Reach level ${BL_UNLOCK.level} and win ${BL_UNLOCK.wins} races to get a shot at #100.</p>${bar('Level', lv, BL_UNLOCK.level)}${bar('Wins', w, BL_UNLOCK.wins)}</div>`;
  }
  const nx = blNext(), tn = nx ? blTierNo(nx) : BL_TIERS.length - 1, here = BL_ALL.filter((b) => blTierNo(b) === tn), beaten = here.filter((b) => S.bl.beaten[b.rank]);
  const lastTn = BL_TIERS.length - 1, tierNotes = ['', 'Much better than street rivals.', 'Faster cars, rarely miss a shift. Double XP.', 'The fastest cars in town, almost never miss a shift. Triple XP.', 'Supercars and the best drivers in town. Four times the XP.', 'They almost never miss. Five times the XP.'];
  const old = BL_ALL.filter((b) => blTierNo(b) < tn && S.bl.beaten[b.rank]);
  const tot = BL_ALL.filter((b) => S.bl.beaten[b.rank]).length;
  const prog = `<div class="blHead"><div><b>Tier ${tn}</b><small>${tierNotes[tn]}</small></div><div class="blProg"><b>${beaten.length}/${here.length}</b><small>beaten</small></div><i class="blBar"><b style="width:${Math.round(100 * beaten.length / here.length)}%"></b></i><small class="blTot">${tot} of ${BL_ALL.length} Redline racers beaten${blBest() ? ` · best #${blBest()}` : ''}</small></div>`;
  const tDone = tn > 1 ? `<div class="blrow2 old tiers"><span class="blNo">${ICON.star}</span><span class="mid"><b>${tn > 2 ? `Tiers 1 to ${tn - 1}` : 'Tier 1'} cleared</b><small>Rematch them any time for cash and cards.</small></span><span class="end"><button class="btn sm ghost" data-act="blOld">${blShowOld ? 'Hide' : 'Show'}</button></span></div>${blShowOld ? old.slice().reverse().map((b) => blRow(b, 'old')).join('') : ''}` : '';
  const lk = nx ? BL_LOCKS[tn] : null;
  let next = '';
  if (!nx) next = `<div class="blrow2 next"><span class="blNo">${ICON.star}</span><span class="mid"><b>Tier ${lastTn} cleared!</b><small>You beat all ${BL_ALL.length}. Numbers #${100 - BL_ALL.length} to #1 come in a later update.</small></span></div>`;
  else if (!blReady(nx)) next = `<div class="rcLock"><span class="rcLockTop">${ICON.flag}<b>Tier ${tn} opens at level ${lk.level}</b></span><p>${lk.text}</p><div class="stat"><span>Level</span><i><b style="width:${Math.round(100 * Math.min(S.level, lk.level) / lk.level)}%"></b></i><span>${Math.min(S.level, lk.level)}/${lk.level}</span></div></div>`;
  else {
    const m = blMatch(nx), d = carDef(nx.car), pic = lazyPic(blFace(nx)), w = Math.max(m.eff, m.hp);
    next = `<div class="blNext" data-act="blGo" data-a="${nx.rank}" style="--mc:${m.col};--pc:${nx.paint || '#2d3a8c'}"><div class="blNtop"><span class="blBig"><img data-pid="bl${nx.rank}" class="${pic ? 'in' : ''}" src="${pic || 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='}" alt=""></span><span class="mid"><small class="blUp">Up next · #${nx.rank}${nx.boss ? ' · Boss' : ''}</small><b>${esc(nx.name)}</b><small>${esc(d.name)} ${blType(nx.type)}</small><span class="blMatch big">${m.name}</span></span></div>
      <div class="blVs"><span>You</span><i><b style="width:${Math.round(100 * m.eff / w)}%;background:#2d6cdf"></b></i><em>${fmt(m.eff)} hp</em><span>Them</span><i><b style="width:${Math.round(100 * m.hp / w)}%;background:${nx.paint || '#d8312a'}"></b></i><em>${fmt(m.hp)} hp</em></div>
      <small class="blFit" style="--fc:${m.f.color}">Your ${esc(carDef(m.me.id).name)} is a <b>${m.f.name.toLowerCase()}</b> for ${RACE_TYPES[nx.type || 'street'].name.toLowerCase()}${Math.round((m.f.mult - 1) * 100) ? ` (${m.f.mult > 1 ? '+' : ''}${Math.round((m.f.mult - 1) * 100)}% power)` : ''}.</small>
      <button class="btn red blGoBtn" data-act="blGo" data-a="${nx.rank}" ${carBusy(S.activeCar) ? 'disabled' : ''}>See ${esc(nx.name.split(' ')[0])} and race</button></div>`;
  }
  const soon = nx && blReady(nx) ? here.filter((b) => b.rank < nx.rank && !S.bl.beaten[b.rank]).sort((x, y) => y.rank - x.rank) : [];
  return `${prog}${next}${soon.length ? `<div class="sec">Still to come</div><div class="list bl2">${soon.map((b) => blRow(b, 'soon')).join('')}</div>` : ''}${beaten.length || tDone ? `<div class="sec">Beaten</div><div class="list bl2">${beaten.slice().reverse().map((b) => blRow(b, 'old')).join('')}${tDone}</div>` : ''}${Object.keys(S.bl.beaten).length ? '' : '<p class="note">Beat one and flip a card: their pink slip, a black market part or cash. Each race uses 1 fuel.</p>'}`;
}
// Tap a racer: their card with a picture, their car, the matchup, then Race (Dec 12, Jordan)
ACTS.blGo = (rank) => {
  if (raceBusy) return;
  const b = BL_ALL.find((x) => x.rank === +rank); if (!b || !blOpen() || !blReady(b)) return;
  if (b !== blNext() && !S.bl.beaten[b.rank]) return;
  AU.click();
  const m = blMatch(b), d = carDef(b.car), w = Math.max(m.eff, m.hp), busy = carBusy(S.activeCar), fu = fuelNow().n;
  modal(`<div class="blCard" style="--pc:${b.paint || '#2d3a8c'};--mc:${m.col}"><div class="blCtop"><span class="blCno">#${b.rank}</span>${b.boss ? '<span class="blBoss">Boss</span>' : ''}<span class="blCtier">Redline · Tier ${blTierNo(b)}</span></div>
    <div class="blCrow"><div class="blCpic"><img src="${portraitOf(blFace(b))}" alt=""></div><div class="blCwho"><h3>${esc(b.name)}</h3><p class="blCcar">${esc(d.name)} ${blType(b.type)}</p>${b.line ? `<p class="blQuote">"${esc(b.line)}"</p>` : ''}</div></div>
    <div class="blCmatch"><b>${m.name}</b><small>${m.tip}</small></div>
    <div class="blVs"><span>You</span><i><b style="width:${Math.round(100 * m.eff / w)}%;background:#2d6cdf"></b></i><em>${fmt(m.eff)} hp</em><span>Them</span><i><b style="width:${Math.round(100 * m.hp / w)}%;background:${b.paint || '#d8312a'}"></b></i><em>${fmt(m.hp)} hp</em></div>
    <small class="blFit" style="--fc:${m.f.color}">Your ${esc(carDef(m.me.id).name)}: <b>${m.f.name.toLowerCase()}</b> for ${RACE_TYPES[b.type || 'street'].name.toLowerCase()}${Math.round((m.f.mult - 1) * 100) ? ` (${m.f.mult > 1 ? '+' : ''}${Math.round((m.f.mult - 1) * 100)}% power)` : ''}</small>
    ${S.bl.beaten[b.rank] ? `<p class="note">Beaten${(S.bl.wins[b.rank] || 0) > 1 ? ` ${S.bl.wins[b.rank]} times` : ''}${S.bl.slip[b.rank] ? '. You already won their pink slip.' : '.'}</p>` : '<p class="note">Win to flip a card: pink slip, cash or a black market part.</p>'}
    <div class="acts"><button class="btn ghost" data-act="closeModal">Back</button><button class="btn red" data-act="blStart" data-a="${b.rank}" ${busy || fu < 1 ? 'disabled' : ''}>${busy ? 'Car is busy' : fu < 1 ? 'Out of fuel' : 'Race · 1 fuel'}</button></div></div>`);
};
ACTS.blStart = (rank) => {
  if (raceBusy) return;
  const b = BL_ALL.find((x) => x.rank === +rank); if (!b || !blOpen() || !blReady(b)) return;
  if (b !== blNext() && !S.bl.beaten[b.rank]) return;
  if (fuelNow().n < 1) { toast(`Out of race fuel. +1 in ${fmtT(fuelNext())}`, 'bad'); AU.error(); return; }
  S.fuel.n--; if (S.fuel.n === FUEL_MAX - 1) S.fuel.last = now();
  closeModal(); closeSheet(); blTalk(b, 'taunt', 4200); startRace(blTier(b), { bl: b });
};
/* ---- Redline trash talk: the racer says a line before the race, and one after (Dec 12, Jordan). Spoken with the
   browser's own voices, no outside service; a tap on the bubble skips it. Speech follows the game's sound switch. */
const TALK = { el: null, hide: 0, voices: [] };
const FEM = /female|samantha|victoria|karen|moira|tessa|fiona|zira|susan|serena|allison|ava|kate|veena|hazel|catherine|nicky|joana|monica|paulina|amelie|anna/i;
const MAL = /\bmale|daniel|alex\b|fred|david|mark|rishi|aaron|arthur|gordon|oliver|thomas|tom\b|lee\b|george|ralph|bruce|junior|reed|rocko|grandpa|eddy/i;
function talkVoices() { try { const v = (window.speechSynthesis && speechSynthesis.getVoices()) || []; TALK.voices = v.filter((x) => /^en/i.test(x.lang)); if (!TALK.voices.length) TALK.voices = v; } catch (e) { TALK.voices = []; } return TALK.voices; }
try { if (window.speechSynthesis) { talkVoices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', talkVoices); } } catch (e) { /* no speech here */ }
function blTalkLine(b, kind) {
  const t = BL_TALK[b.rank] || ['m', 1, 1, 'Not bad. Not bad at all.', 'Better luck next time.'];
  return kind === 'taunt' ? (t[5] || b.line || 'You think you can beat me?') : kind === 'lose' ? t[3] : t[4];
}
function blSpeak(b, text) {
  if (S.muted || S.voice === false || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  try {
    const t = BL_TALK[b.rank] || ['m', 1, 1], vs = TALK.voices.length ? TALK.voices : talkVoices();
    const pool = vs.filter((v) => (t[0] === 'f' ? FEM : MAL).test(v.name)), list = pool.length ? pool : vs;
    let h = 0; for (const ch of b.name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); if (list.length) u.voice = list[h % list.length];
    // when no voice matches, lean the pitch toward the racer instead
    u.pitch = clamp(t[1] + (pool.length ? 0 : t[0] === 'f' ? 0.25 : -0.15), 0.1, 2); u.rate = clamp(t[2], 0.5, 1.6); u.volume = 1;
    speechSynthesis.speak(u);
  } catch (e) { /* speech is a bonus */ }
}
function blTalk(b, kind, ms = 3600) {
  if (!b) return; const text = blTalkLine(b, kind);
  if (!TALK.el) { TALK.el = document.createElement('div'); TALK.el.id = 'talk'; TALK.el.addEventListener('pointerdown', (e) => { e.stopPropagation(); talkHide(); }); document.body.appendChild(TALK.el); }
  const col = b.paint || '#ff4d3d';
  TALK.el.innerHTML = `<span class="tav" style="background:${col}">${b.rank && b.paint ? `<img src="${portraitOf(blFace(b))}" alt="">` : esc(b.name.replace(/^The /, '').split(' ').map((w) => w[0]).join('').slice(0, 2))}</span><span class="tbody"><b>${esc(b.name)} <small>#${b.rank}</small></b><span>${esc(text)}</span></span><small class="tskip">tap to skip</small>`;
  TALK.el.className = 'show ' + kind; clearTimeout(TALK.hide); TALK.hide = setTimeout(talkHide, ms);
  blSpeak(b, text);
}
function talkHide() { clearTimeout(TALK.hide); if (TALK.el) TALK.el.className = ''; try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { /* none */ } }
/* Redline exclusives: cosmetics and cars you can only win from Redline cards, plus a free shop upgrade (Dec 12, Jordan) */
const rlHas = (k) => !!(S && S.rlx && S.rlx.includes(k));
const RLX_ITEMS = [
  { id: 'rim:redline', t: 'Redline Red rims', r: 'rare' },
  { id: 'glow:#ff1f3d', t: 'Redline red underglow', r: 'rare' },
  { id: 'rim:obsidian', t: 'Obsidian rims', r: 'epic' },
  { id: 'fin:inferno', t: 'Inferno paint finish', r: 'epic' },
  { id: 'glow:#f4f1ff', t: 'Ghost white underglow', r: 'epic' },
  { id: 'fin:galaxy', t: 'Galaxy paint finish', r: 'legendary' },
];
function rlCards(b) {
  const out = [];
  const cos = RLX_ITEMS.filter((x) => !rlHas(x.id));
  if (cos.length) { const x = pick(cos); out.push([x.r === 'legendary' ? 0.5 : x.r === 'epic' ? 1.0 : 1.4, { k: 'rlx', id: x.id, t: x.t, sub: 'Redline exclusive', r: x.r }]); }
  const cars = CARS.filter((d) => d.special === 'redline' && !ownsCar(d.id)).filter((d) => d.rarity !== 'legendary' || b.rank <= 80);
  if (cars.length) { const d = pick(cars); out.push([d.rarity === 'legendary' ? 0.25 : 0.45, { k: 'rlcar', id: d.id, t: d.name, sub: 'Redline exclusive car', r: d.rarity === 'legendary' ? 'legendary' : 'epic' }]); }
  const br = SHOP_TREE.map((x) => [x, upgNext(x)]).filter(([, t]) => t && t.l <= S.level);
  if (br.length) { const [x, t] = pick(br); out.push([1.1, { k: 'fup', id: x.id, t: 'Free upgrade', sub: t.name, r: 'rare' }]); }
  return out;
}
let deck = null;
ACTS.blCards = () => {
  const b = R && R.bl; if (!b) return;
  const wins = S.bl.wins[b.rank] || 1, gotSlip = !!S.bl.slip[b.rank];
  const cash = Math.round(b.cash * 2 * (1 + 0.15 * S.shop)); // Dec 12: cash cards doubled
  const slip = { k: 'slip', t: 'Pink slip', sub: carDef(b.car).name + (gotSlip ? ' (another one)' : '') }; // Dec 12 (Jordan): the pink slip is always one of the five
  const money = { k: 'cash', v: cash, t: 'Cash', sub: '$' + fmt(cash), r: 'common' };
  // Dec 12 (Jordan): five cards now, with more kinds of prize. The black market part only turns up now and then.
  const gemsN = 4 + Math.round((100 - b.rank) / 8), xpN = Math.round(60 + (100 - b.rank) * 9);
  const pool = [
    [3.5, money],
    [3, { k: 'xp', v: xpN, t: 'XP boost', sub: `+${fmt(xpN)} XP`, r: 'common' }],
    [3, { k: 'fuel', t: 'Race fuel', sub: 'Tank filled to the top', r: 'common' }],
    [2.6, { k: 'gems', v: gemsN, t: 'Gems', sub: `${gemsN} gems`, r: 'uncommon' }],
    [1.6, { k: 'cash', v: cash * 3, t: 'Jackpot', sub: '$' + fmt(cash * 3), r: 'rare' }],
    [1.2, { k: 'wup', t: 'Worker upgrade', sub: 'Raise one stat a full grade', r: 'epic' }],
    ...(BLACK_MARKET[b.bm] && !S.bm.owned.includes(b.bm) ? [[0.8, { k: 'part', id: b.bm, t: BLACK_MARKET[b.bm].name, sub: BLACK_MARKET[b.bm].desc, r: 'epic' }]] : []),
    [0.6, { k: 'gems', v: gemsN * 4, t: 'Gem stash', sub: `${gemsN * 4} gems`, r: 'legendary' }],
    ...rlCards(b),
  ];
  const extra = []; while (extra.length < 4 && pool.length) { let roll = Math.random() * pool.reduce((a, x) => a + x[0], 0), i = 0; for (; i < pool.length - 1; i++) { roll -= pool[i][0]; if (roll <= 0) break; } extra.push(pool.splice(i, 1)[0][1]); }
  slip.r = 'legendary';
  const cards = [slip, ...extra].sort(() => Math.random() - 0.5);
  deck = { b, cards, picked: 0, pity: !gotSlip && wins >= CARD_RULES.pityWins };
  modal(`<h3>Pick a card</h3><p>You beat <b>#${b.rank} ${esc(b.name)}</b>. One card is always their pink slip. The rest are surprises: cash, gems, XP, fuel, a worker upgrade, a free shop upgrade, Redline-only rims, finishes and cars, and now and then a black market part. ${CARD_RULES.pick > 1 ? `Flip ${CARD_RULES.pick}.` : 'Flip one.'}</p>${deck.pity ? '<p class="note">Third win against this racer: the pink slip is guaranteed.</p>' : ''}
  <div class="cards">${cards.map((_, i) => `<button class="pcard" data-act="blFlip" data-a="${i}"><span class="face back"><b>?</b></span></button>`).join('')}</div><div class="acts" id="cardActs"></div>`);
  $('#modal').dataset.lock = '1';
};
const CARD_BIG = { slip: 'SLIP', part: 'PART', cash: '$$$', gems: 'GEMS', xp: 'XP', fuel: 'FUEL', recruit: 'STAR', wup: 'UP', rlx: 'RL', rlcar: 'CAR', fup: 'FREE' };
function cardFace(c, mine) { const rc = (WRARITY.find((t) => t.id === c.r) || WRARITY[0]); return `<span class="face ${c.k} ${mine ? 'mine' : ''}" style="--rc:${rc.col}"><em class="rar" style="background:${rc.col}">${esc(rc.name || rc.id)}</em><small>${esc(c.t)}</small><b>${CARD_BIG[c.k] || '?'}</b><small>${esc(c.sub)}</small></span>`; }
ACTS.blFlip = (i) => {
  if (!deck || deck.picked >= CARD_RULES.pick) return; i = +i;
  const btns = [...document.querySelectorAll('.pcard')]; if (!btns[i] || btns[i].classList.contains('open')) return;
  if (deck.pity) { const si = deck.cards.findIndex((c) => c.k === 'slip'); if (si >= 0 && si !== i) [deck.cards[si], deck.cards[i]] = [deck.cards[i], deck.cards[si]]; deck.pity = false; }
  const c = deck.cards[i]; deck.picked++;
  btns[i].classList.add('open'); btns[i].innerHTML = cardFace(c, true); AU.cardFlip();
  setTimeout(() => blClaim(c, deck.b), 350);
  if (deck.picked >= CARD_RULES.pick) setTimeout(() => {
    btns.forEach((el, k) => { if (!el.classList.contains('open')) { el.classList.add('open', 'dim'); el.innerHTML = cardFace(deck.cards[k], false); } });
    const a = $('#cardActs'); if (a) { a.innerHTML = (S.wUp > 0 ? '<button class="btn gold" data-act="wUpPick">Upgrade a worker</button>' : '') + '<button class="btn" data-act="raceLeave">Back to garage</button>'; bindActions(a); }
  }, 900);
};
function blClaim(c, b) {
  const at = { x: innerWidth / 2, y: innerHeight / 2 };
  if (c.k === 'cash') { addCoins(c.v, at); AU.bigCoin(); }
  else if (c.k === 'gems') { S.gems += c.v; bumpHud(); AU.bigCoin(); toast(`+${c.v} gems`, 'good'); }
  else if (c.k === 'xp') { addXp(c.v, at); AU.coin(); }
  else if (c.k === 'fuel') { fuelNow(); S.fuel.n = Math.max(S.fuel.n, FUEL_MAX); S.fuel.last = now(); AU.buy(); toast('Race fuel topped up.', 'good'); }
  else if (c.k === 'rlx') { if (!rlHas(c.id)) S.rlx.push(c.id); AU.levelUp(); toast(`${c.t} is yours. Only Redline winners have it. Find it in My Cars > Style.`, 'good'); }
  else if (c.k === 'rlcar') {
    const d = carDef(c.id);
    if (S.cars.length >= maxCars()) { const v = Math.round(d.price * 0.8); addCoins(v, at); toast(`Your lot is full, so you sold the ${d.name} for $${fmt(v)}.`, 'bad'); }
    else { S.cars.push({ uid: S.nextUid++, id: d.id, paint: d.paint, finish: d.finish || 'gloss', glow: d.glow || null, ride: 'lowered', rims: 'redline', eng: 0, tires: 0, gear: 0, nitro: 0 }); if (!rlHas('rim:redline')) S.rlx.push('rim:redline'); need(['car:' + d.model]).then(() => syncLot()); AU.levelUp(); confetti(40); toast(`The ${d.name} is yours. Nobody can buy one.`, 'good'); }
  }
  else if (c.k === 'fup') { if (c.id) { ACTS.buyUpg(c.id, null, null, 'free'); } else { addCoins(c.v || 2000, at); } }
  else if (c.k === 'wup') { S.wUp = (S.wUp || 0) + 1; AU.levelUp(); toast('Worker upgrade won. Pick who gets it.', 'good'); }
  else if (c.k === 'recruit') {
    let a = null; for (let k = 0; k < 60; k++) { const x = genApplicant(); if (WRARITY.indexOf(wTier(x)) >= 2) { a = x; break; } a = a || x; }
    if (a) { S.apps.unshift(a); S.apps = S.apps.slice(0, Math.max(HIRE_N, 3)); refreshNavDots && refreshNavDots(); toast(`${a.name} wants to join. Tap Hire to meet them.`, 'good'); AU.levelUp(); }
  }
  else if (c.k === 'part') {
    if (S.bm.owned.includes(c.id)) { const v = Math.round(b.cash * 0.8); addCoins(v, at); toast(`You already have the ${c.t}. Sold the spare for $${fmt(v)}.`, 'good'); }
    else { S.bm.owned.push(c.id); toast(`${c.t} added. Fit it in My Cars > Tune.`, 'good'); AU.levelUp(); }
  } else if (c.k === 'slip') {
    S.bl.slip[b.rank] = true;
    const d = carDef(b.car);
    if (S.cars.length >= maxCars()) { const v = Math.round(d.price * 0.8); addCoins(v, at); toast(`Your lot is full, so you sold their ${d.name} for $${fmt(v)}.`, 'bad'); }
    else { S.cars.push({ uid: S.nextUid++, id: b.car, paint: b.paint, finish: 'gloss', glow: b.boss ? '#ff3df2' : null, ride: 'lowered', rims: 'black', eng: b.eng, tires: b.tires, gear: b.gear, nitro: b.nitro, slip: b.rank }); need(['car:' + d.model]).then(() => syncLot()); toast(`Their ${d.name} is yours!`, 'good'); AU.levelUp(); confetti(50); }
  }
  saveSoon();
}
function bmView(c) {
  if (!S.bm.owned.length) return '';
  const on = bmOf(c);
  const order = Object.keys(BLACK_MARKET); // fitted part first, then strongest power parts, then the rest in list order
  const rank = (id) => (id === on ? -1e3 : -(BM_POWER[id] || 0) * 100 + order.indexOf(id) * 0.01);
  return `<div class="sec">Black market</div>` + S.bm.owned.slice().sort((a, b) => rank(a) - rank(b)).map((id) => {
    const p = BLACK_MARKET[id], where = Object.entries(S.bm.fit).find(([, v]) => v === id), here = on === id;
    const other = where && +where[0] !== c.uid ? S.cars.find((x) => x.uid === +where[0]) : null;
    return `<div class="upg"><div class="mid"><b>${esc(p.name)}</b><br><small class="note">${esc(p.desc)}${other ? ` · on your ${esc(carDef(other.id).name)}` : ''}</small></div>${here ? '<button class="btn sm ghost" data-act="bmOff">Remove</button>' : `<button class="btn sm" data-act="bmFit" data-a="${id}">Fit</button>${where ? '' : `<button class="btn sm ghost" data-act="bmSellAsk" data-a="${id}">Sell</button>`}`}</div>`;
  }).join('');
}
ACTS.bmFit = (id) => { const c = S.cars.find((x) => x.uid === carSel); if (!c || !S.bm.owned.includes(id)) return; for (const k of Object.keys(S.bm.fit)) if (S.bm.fit[k] === id) delete S.bm.fit[k]; S.bm.fit[c.uid] = id; AU.buy(); toast(`${BLACK_MARKET[id].name} fitted`, 'good'); renderSheet(); saveSoon(); };
/* worker upgrade (Redline card): one stat goes up a full grade, B to A and so on (Dec 12, Jordan) */
const nextGradeAt = (v) => { const i = gradeIdx(v); return i >= GRADES.length - 1 ? 100 : GRADES[i + 1][1]; };
ACTS.wUpPick = () => {
  if (!(S.wUp > 0)) { toast('No worker upgrades left.', 'bad'); return; }
  if (!S.crew.length) { toast('Hire a worker first. The upgrade keeps.', 'bad'); return; }
  const chip = (id, d, k) => { const v = d.st[k] || 0, to = nextGradeAt(v), name = k[0].toUpperCase() + k.slice(1); return `<button class="chip ${v >= 100 ? 'off' : ''}" data-act="wUpGo" data-a="${esc(id)}" data-b="${k}" ${v >= 100 ? 'disabled' : ''}>${name} ${gradeOf(v)}${v >= 100 ? '' : ` → ${gradeOf(v) === 'S' ? '100' : gradeOf(to)}`}</button>`; };
  const row = (id) => { const d = crewDef(id); if (!d || !d.st) return ''; return `<div class="wup"><b>${esc(d.name)}</b> ${tierTag(d)}<div class="wupS">${STAT_KEYS.map((k) => chip(id, d, k)).join('')}</div></div>`; };
  delete $('#modal').dataset.lock;
  modal(`<h3>Worker upgrade${S.wUp > 1 ? ` ×${S.wUp}` : ''}</h3><p>Pick a worker and a stat. It jumps up one full grade.</p><div class="wupList">${S.crew.map(row).join('')}</div><div class="acts"><button class="btn ghost" data-act="${R && RACE.active ? 'raceLeave' : 'closeModal'}">Save it for later</button></div>`);
};
ACTS.wUpGo = (id, k) => {
  const d = crewDef(id); if (!(S.wUp > 0) || !d || !d.st || !STAT_KEYS.includes(k)) return;
  const v = d.st[k] || 0; if (v >= 100) return; const to = nextGradeAt(v);
  d.st[k] = to; S.wUp--; AU.levelUp(); toast(`${d.name.split(' ')[0]}'s ${k} is now ${to === 100 ? '100' : gradeOf(to)}.`, 'good'); saveSoon();
  if (S.wUp > 0) ACTS.wUpPick(); else if (R && RACE.active) ACTS.raceLeave(); else closeModal();
};
/* sell a black market part you don't want, for about half its value (Dec 12, Jordan) */
const bmValue = (id) => Math.round((3000 + ((BM_POWER[id] || 1.04) - 1) * 60000) / 100) * 100;
ACTS.bmSellAsk = (id) => {
  if (!S.bm.owned.includes(id)) return; const p = BLACK_MARKET[id];
  if (Object.values(S.bm.fit).includes(id)) { toast(`Take the ${p.name} off the car first.`, 'bad'); return; }
  const v = Math.round(bmValue(id) / 2);
  modal(`<h3>Sell the ${esc(p.name)}?</h3><p>You get $${fmt(v)}, about half what it's worth. It's gone for good.</p><div class="acts"><button class="btn ghost" data-act="closeModal">Keep it</button><button class="btn red" data-act="bmSell" data-a="${esc(id)}">Sell for $${fmt(v)}</button></div>`);
};
ACTS.bmSell = (id) => {
  if (!S.bm.owned.includes(id) || Object.values(S.bm.fit).includes(id)) { closeModal(); return; }
  S.bm.owned = S.bm.owned.filter((x) => x !== id); const v = Math.round(bmValue(id) / 2);
  addCoins(v, { x: innerWidth / 2, y: innerHeight / 2 }); AU.bigCoin(); closeModal(); toast(`Sold the ${BLACK_MARKET[id].name} for $${fmt(v)}.`, 'good'); renderSheet(); saveSoon();
};
ACTS.bmOff = () => { const c = S.cars.find((x) => x.uid === carSel); if (c) delete S.bm.fit[c.uid]; AU.click(); renderSheet(); saveSoon(); };


/* ------------------------------------------------------------------ prestige: auction your cars, move to a bigger shop */
const keepN = () => 1 + (moveCtx.redo ? (S.perks || []).slice(0, -1) : (S.perks || [])).filter((p) => p === 'keep').length + (moveCtx.perk === 'keep' ? 1 : 0);
let moveCtx = { perk: null, keep: [] };
function carValue(c) {
  const d = carDef(c.id); let v = Math.max(400, d.price * 0.55);
  for (const u of UPGRADES) for (let k = 0; k < (c[u.id] || 0); k++) v += upgradeCost({ ...c, [u.id]: k }, u) * 0.4;
  return Math.round(v / 10) * 10;
}
function moveView() {
  const cur = SHOPS[S.shop], nx = SHOPS[S.shop + 1];
  if (!nx) return `<div class="empty">You run ${esc(cur.name)}, the biggest shop in town. More shops are coming.</div>`;
  const ready = S.level >= nx.l && S.coins >= nx.cost;
  return `<div class="row sel"><span class="ic">${ICON.bay}</span><span class="mid"><b>Now: ${esc(cur.name)}</b><small>Shop ${S.shop + 1} · ${S.cars.length}/${maxCars()} cars${S.perks.length ? ' · perks: ' + S.perks.map((p) => PERKS.find((x) => x.id === p).name).join(', ') : ''}</small></span></div>
  <div class="row"><span class="ic">${ICON.star}</span><span class="mid"><b>Next: ${esc(nx.name)}</b><small>A bigger shop with room for ${shopBays(S.shop + 1)} bays and ${shopCrew(S.shop + 1)} crew, customers pay ${Math.round(nx.pay * 100 - 100)}% more, and you pick a new perk.</small><small>Needs level ${nx.l} and $${fmt(nx.cost)}${ready ? '.' : ` (you have level ${S.level} and $${fmt(S.coins)}).`}</small></span></div>
  <p class="note">Moving starts you over at level 1 with one bay and Dex: cash, upgrades, lot and lounge upgrades, decor, crew, and the custom and build shops all reset. You keep your perks, gems, ${BL_NAME} wins, black market parts, Redline exclusives and ${keepN()} of your cars. Big Lou buys the rest. Running jobs and trips are cancelled.</p>
  <button class="btn wide ${ready ? 'gold' : ''}" data-act="moveStart" ${ready ? '' : 'disabled'}>Move to ${esc(nx.name)}</button>`;
}
ACTS.moveStart = () => {
  const nx = SHOPS[S.shop + 1]; if (!nx || S.level < nx.l || S.coins < nx.cost) return;
  moveCtx = { perk: null, keep: [S.activeCar] };
  const opts = PERKS.filter((p) => !(S.perks.includes(p.id) && p.id !== 'keep'));
  closeSheet();
  modal(`<h3>Pick a perk for the new shop</h3><p>Perks stay with you for good.</p><div class="list">${opts.map((p) => `<button class="row" data-act="movePerk" data-a="${p.id}"><span class="ic">${ICON.bolt}</span><span class="mid"><b>${esc(p.name)}</b><small>${esc(p.desc)}</small></span></button>`).join('')}</div><div class="acts"><button class="btn ghost" data-act="closeModal">Not yet</button></div>`);
};
ACTS.movePerk = (id) => { moveCtx.perk = id; AU.click(); moveKeepModal(); };
/* Prestige test for an old prestige (Dec 12, Jordan: "when I load and say, would you like to prestige and then run the prestige").
   A save whose only prestige came from before the history was kept (Jordan's) is asked once on load. Yes runs the real
   prestige: perk, keep a car, Big Lou buys the rest, fresh start at level 1. It stays Prestige 1 in the same shop, and the
   new perk takes the old one's place. A copy of the save is kept first in localStorage 'lugnut-lane-before-prestige-test'. */
const PR_TEST_KEY = 'lugnut-lane-before-prestige-test';
const PR_TEST_ON = false; // on hold (Dec 12, Jordan: "Just put that on hold ... just let me continue where I was at")
const prTestDue = () => PR_TEST_ON && S.moves === 1 && !S.prAsk && Array.isArray(S.prH) && S.prH[0] && !S.prH[0].at;
function prTestBackup() { try { if (!localStorage.getItem(PR_TEST_KEY)) localStorage.setItem(PR_TEST_KEY, JSON.stringify(S)); } catch (e) { /* */ } }
function prTestAsk() {
  prTestBackup();
  modal(`<div class="burst">${prBadge(1, 64)}</div><h3>Would you like to prestige?</h3><p>Run Prestige 1 again from where you are now: pick a perk, keep a car, Big Lou buys the rest, and you start fresh at level 1 with one bay and Dex. You stay at Prestige 1, and the perk you pick takes the place of your old one.</p><p class="note">A copy of your save is kept first.</p><div class="acts"><button class="btn ghost" data-act="prTestNo">Not now</button><button class="btn gold" data-act="prTestGo">Prestige</button></div>`);
}
ACTS.prTestNo = () => { S.prAsk = 1; save(); closeModal(); };
ACTS.prTestGo = () => {
  if (S.moves !== 1) { closeModal(); return; }
  prTestBackup(); S.prAsk = 1; save();
  moveCtx = { perk: null, keep: [S.activeCar], redo: true };
  closeSheet();
  modal(`<h3>Pick a perk for your shop</h3><p>Perks stay with you for good. This one takes the place of ${esc((PERKS.find((x) => x.id === S.perks[S.perks.length - 1]) || { name: 'your old perk' }).name)}.</p><div class="list">${PERKS.map((p) => `<button class="row" data-act="movePerk" data-a="${p.id}"><span class="ic">${ICON.bolt}</span><span class="mid"><b>${esc(p.name)}</b><small>${esc(p.desc)}</small></span></button>`).join('')}</div><div class="acts"><button class="btn ghost" data-act="closeModal">Not yet</button></div>`);
};
function moveKeepModal() {
  const n = keepN();
  modal(`<h3>Keep ${n === 1 ? 'one car' : n + ' cars'}</h3><p>Big Lou buys the rest. Tap to choose.</p><div class="list">${S.cars.map((c) => { const d = carDef(c.id), on = moveCtx.keep.includes(c.uid); return `<button class="row ${on ? 'sel' : ''}" data-act="moveKeep" data-a="${c.uid}"><span class="ic"><span class="sw" style="width:26px;height:26px;border-radius:8px;background:${c.paint}"></span></span><span class="mid"><b>${esc(d.name)}</b><small>${tierOf(c.id).t}-tier · worth about ${fmt(carValue(c))}${c.slip ? ' · pink slip' : ''}</small></span><span class="end">${on ? '<span class="tag x">Keep</span>' : ''}</span></button>`; }).join('')}</div>
  <div class="acts"><button class="btn ghost" data-act="closeModal">Not yet</button><button class="btn gold" data-act="moveGo" ${moveCtx.keep.length ? '' : 'disabled'}>Sell to Big Lou</button></div>`);
}
ACTS.moveKeep = (uid) => {
  uid = +uid; const k = moveCtx.keep.indexOf(uid);
  if (k >= 0) moveCtx.keep.splice(k, 1); else { moveCtx.keep.push(uid); while (moveCtx.keep.length > keepN()) moveCtx.keep.shift(); }
  AU.click(); moveKeepModal();
};
ACTS.moveGo = async () => {
  const redo = !!moveCtx.redo && S.moves === 1;
  const nx = redo ? SHOPS[S.shop] : SHOPS[S.shop + 1]; if (!nx || !moveCtx.keep.length || !moveCtx.perk) return;
  closeModal();
  const sell = S.cars.filter((c) => !moveCtx.keep.includes(c.uid));
  const boost = await runDeal(sell);
  await runMoveScene(nx.name, boost, boost);
  const keep = S.cars.filter((c) => moveCtx.keep.includes(c.uid));
  const fit = {}; for (const c of keep) if (S.bm.fit[c.uid]) fit[c.uid] = S.bm.fit[c.uid];
  Object.assign(S, {
    coins: 300 + boost, ...(redo
      ? { perks: [...S.perks.slice(0, -1), moveCtx.perk], prH: [...(S.prH || []).slice(0, -1), { n: 1, at: now(), lv: S.level, shop: S.shop, perk: moveCtx.perk }] }
      : { shop: S.shop + 1, perks: [...S.perks, moveCtx.perk], moves: (S.moves || 0) + 1, prH: [...(S.prH || []), { n: (S.moves || 0) + 1, at: now(), lv: S.level, shop: S.shop + 1, perk: moveCtx.perk }] }), justMoved: true, prV: 2, cars: keep, activeCar: keep[0].uid,
    ...prestigeReset(),
  });
  S.bm.fit = fit;
  save(); noSave = true; location.reload();
};
// everything a move starts over: level, cash upgrades, lot and lounge upgrades, decor, bays, crew, custom and build shops
function prestigeReset() {
  return {
    level: 1, xp: 0, upg: {}, wz: 0, garage: 0, lounge: { seat: 0, add: {} }, recep: { model: S.recep && S.recep.model, lv: 0 }, decor: [], style: undefined, ads: {}, wUp: 0,
    crew: ['dex'], staff: { dex: legacyStaff(CREW.find((c) => c.id === 'dex')) }, apps: [], appNext: now() + 90000, driver: 'you', pay: { last: now() }, twirl: null,
    bays: [{ job: null }], trips: [], curb: [], nextCurb: now() + 8000, order: null, orderNext: now() + 45000, cs: { crew: null, job: null, pb: [] }, build: { unl: { ...BUILD.start }, n: 0, job: null, crew: null },
  };
}
// a shop moved into before moves started over gets asked once whether to start it fresh at level 1
ACTS.prFresh = () => {
  if (!(S.moves > 0) || S.prV === 2) return;
  Object.assign(S, { prV: 2, coins: Math.min(S.coins, 300), ...prestigeReset() });
  save(); noSave = true; location.reload();
};
ACTS.prKeep = () => { S.prV = 2; save(); closeModal(); };
// the lowest level that still opens every bay you own
const bayLevel = (n) => { let lv = 1; for (let i = 1; i < n; i++) { const p = BAY_PRICES[Math.min(i, BAY_PRICES.length - 1)]; if (p && p.l) lv = Math.max(lv, p.l); } return lv; };
// a move made before moves started over: keep your bays and crew, drop to the level those bays need, and start the rest over like a move does
ACTS.prFix = () => {
  if (!(S.moves > 0) || S.prV === 2) return;
  const lv = bayLevel(S.bays.length), r = prestigeReset();
  if (S.cs && S.cs.crew) S.cs.crew = null;
  Object.assign(S, { prV: 2, level: lv, xp: 0, coins: Math.min(S.coins, 300), upg: r.upg, wz: 0, garage: 0, lounge: r.lounge, recep: r.recep, decor: [], style: undefined, ads: {}, wUp: 0,
    order: null, orderNext: r.orderNext, cs: r.cs, build: r.build, curb: [], nextCurb: r.nextCurb });
  save(); noSave = true; location.reload();
};
function cutLayer() { let el = $('#cut'); if (!el) { el = document.createElement('div'); el.id = 'cut'; document.body.appendChild(el); } el.hidden = false; return el; }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function runAuction(cars) {
  const el = cutLayer(); let total = 0, skip = false;
  const lines = ['I want this!', 'Mine!', "I'll go higher!", 'Take my money!', 'Ooh, look at it!', 'Sold to me!', 'Is that the real paint?', 'One more bid!'];
  const people = ['#ff5a36', '#22b89a', '#ffc533', '#8b5cf6', '#3cc8ff'];
  el.innerHTML = `<div class="auc"><h2>Car Auction</h2><div class="aucCar"></div><div class="bidders">${people.map((c, i) => `<div class="bidder" style="--c:${c}"><span class="say" id="say${i}"></span><i></i><b></b></div>`).join('')}</div><div class="aucTot">Total: <b id="aucTot">0</b></div><button class="btn ghost sm" id="aucSkip">Skip</button></div>`;
  $('#aucSkip').onclick = () => { skip = true; };
  if (!cars.length) { el.querySelector('.aucCar').innerHTML = '<p>No cars to sell this time. You kept them all.</p>'; await sleep(1600); }
  for (const c of cars) {
    const d = carDef(c.id), v = carValue(c), final = Math.round(v * rand(0.95, 1.3) / 10) * 10;
    el.querySelector('.aucCar').innerHTML = `<span class="aucSw" style="background:${c.paint}"></span><div><b>${esc(d.name)}</b><small>${tierOf(c.id).t}-tier${c.slip ? ' · won by pink slip' : ''}</small><div class="bid">Bid: <b id="bidNow">${fmt(Math.round(v * 0.5))}</b></div></div>`;
    const steps = skip ? 1 : 5;
    for (let k = 1; k <= steps; k++) {
      const who = randi(0, people.length - 1); document.querySelectorAll('.say').forEach((s) => s.classList.remove('on'));
      const sEl = $('#say' + who); sEl.textContent = pick(lines); sEl.classList.add('on');
      $('#bidNow').textContent = fmt(Math.round(v * 0.5 + (final - v * 0.5) * k / steps)); AU.tone(700 + k * 60, 0.06, 'triangle', 0.08);
      await sleep(skip ? 60 : 380);
    }
    AU.gavel(); total += final; $('#aucTot').textContent = fmt(total);
    el.querySelector('.bid').innerHTML = `<span class="sold">SOLD ${fmt(final)}</span>`;
    await sleep(skip ? 120 : 800);
  }
  document.querySelectorAll('.say').forEach((s) => s.classList.remove('on'));
  el.querySelector('.aucCar').innerHTML = `<div><b>Auction total ${fmt(total)}</b><small>15% goes into the new shop's register as a starting boost.</small></div>`;
  await sleep(1800);
  return total;
}
// Big Lou's deal: take the base offer, or play higher-or-lower for up to double it
async function runDeal(cars) {
  const el = cutLayer();
  const worth = cars.reduce((a, c) => a + carValue(c), 0);
  const V = cars.length ? Math.max(300, Math.round((worth * 0.15) / 50) * 50) : 0;
  if (!V) { el.innerHTML = `<div class="auc deal"><h2>Big Lou's Lot</h2><p>No cars to sell this time. You kept them all.</p></div>`; await sleep(1600); return 0; }
  const steps = [1, 2, 4, 8].map((k) => Math.max(10, Math.round((V * k) / 31 / 10) * 10)); steps.push(Math.max(10, V - steps.reduce((a, b) => a + b, 0)));
  const sw = cars.slice(0, 10).map((c) => `<span class="dsw" style="background:${c.paint}"></span>`).join('');
  return new Promise((done) => {
    let cur = randi(3, 10), round = 0, bonus = 0, busy = false, state = 'offer';
    const odds = (n) => ({ up: Math.round(((12 - n) / 11) * 100), down: Math.round(((n - 1) / 11) * 100) });
    const ladder = () => steps.map((v, k) => `<li class="${k < round ? 'won' : k === round && state !== 'offer' && state !== 'bust' && state !== 'max' ? 'now' : ''}"><span>Win ${k + 1}</span><b>+${fmt(v)}</b></li>`).reverse().join('');
    const draw = (extra = '') => {
      const o = odds(cur);
      el.innerHTML = `<div class="auc deal"><h2>Big Lou's Lot</h2><div class="dcars">${sw}</div>
        <p class="dsub">${cars.length === 1 ? `Your ${esc(carDef(cars[0].id).name)}` : `Your ${cars.length} cars`} · base offer <b>${fmt(V)}</b></p>
        <div class="dmain"><div class="dcard" id="dCard">${cur}</div><ol class="dlad">${ladder()}</ol></div>
        <div class="dtot">Payout <b id="dTot">${fmt(V + bonus)}</b>${bonus ? ` <small>(${fmt(V)} + ${fmt(bonus)} bonus)</small>` : ''}</div>
        <div class="dmsg" id="dMsg">${extra}</div>
        <div class="dacts">${state === 'offer' ? `<button class="btn gold" data-d="take">Take ${fmt(V)}</button><button class="btn red" data-d="play">Play higher or lower</button>`
          : state === 'guess' ? `<button class="btn mint dbig" data-d="hi">Higher<small>${o.up}%</small></button><button class="btn red dbig" data-d="lo">Lower<small>${o.down}%</small></button>${round > 0 ? `<button class="btn gold wide" data-d="take">Cash out ${fmt(V + bonus)}</button>` : ''}`
          : `<button class="btn gold wide" data-d="take">Collect ${fmt(V + bonus)}</button>`}</div>
        ${state === 'offer' ? `<p class="dnote">Next number is 1 to 12. Each right guess adds a bonus and you can cash out after any win. Five right doubles the offer. One wrong guess loses the bonus, but you keep $${fmt(V)}.</p>` : ''}</div>`;
      el.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => act(b.dataset.d)));
    };
    const finish = () => { el.innerHTML = `<div class="auc deal"><h2>Sold!</h2><div class="dbigtot">${fmt(V + bonus)}</div><p class="dsub">goes into your new shop's register</p></div>`; AU.gavel(); AU.bigCoin(); setTimeout(() => done(V + bonus), 1500); };
    async function act(d) {
      if (busy) return; AU.init();
      if (d === 'take') { finish(); return; }
      if (d === 'play') { state = 'guess'; AU.click(); draw('Higher or lower than ' + cur + '?'); return; }
      if (state !== 'guess') return;
      busy = true;
      el.querySelectorAll('[data-d]').forEach((b) => { b.disabled = true; });
      $('#dMsg').textContent = d === 'hi' ? 'Higher...' : 'Lower...';
      let next; do { next = randi(1, 12); } while (next === cur);
      const card = $('#dCard'); card.classList.add('spin');
      for (let k = 0; k < 14; k++) { card.textContent = randi(1, 12); AU.tone(500 + k * 40, 0.04, 'square', 0.04); await sleep(45 + k * 9); }
      card.classList.remove('spin'); card.textContent = next;
      const right = d === 'hi' ? next > cur : next < cur;
      card.classList.add(right ? 'ok' : 'bad'); buzz(right ? 20 : [40, 40, 40]);
      await sleep(700);
      if (right) {
        bonus += steps[round]; round++; cur = next; AU.coin();
        if (round >= 5) { state = 'max'; AU.levelUp(); confetti(); busy = false; draw(`Five in a row! Big Lou pays double.`); return; }
        state = 'guess'; busy = false; draw(`Right! +${fmt(steps[round - 1])}. Cash out, or go for +${fmt(steps[round])}?`);
      } else {
        bonus = 0; state = 'bust'; AU.error(); busy = false; draw(`It was ${next}. Bonus lost, but you keep $${fmt(V)}.`);
      }
    }
    draw();
  });
}
async function runMoveScene(name, total, boost) {
  const el = cutLayer(); AU.truck();
  el.innerHTML = `<div class="move"><div class="sky"></div><div class="road"></div><div class="truck"><svg viewBox="0 0 220 90"><rect x="4" y="10" width="140" height="56" rx="6" fill="#f4f1e8" stroke="#1f2633" stroke-width="5"/><text x="74" y="46" text-anchor="middle" font-family="Bungee, sans-serif" font-size="17" fill="#ff5a36">LUGNUT LANE</text><path d="M148 30h38l24 22v14h-62z" fill="#ff5a36" stroke="#1f2633" stroke-width="5"/><rect x="160" y="36" width="24" height="14" fill="#9fd8ff" stroke="#1f2633" stroke-width="3"/><circle cx="34" cy="72" r="12" fill="#1f2633"/><circle cx="110" cy="72" r="12" fill="#1f2633"/><circle cx="184" cy="72" r="12" fill="#1f2633"/></svg></div><p class="moveTxt">Loading up the shop...</p></div>`;
  await sleep(3000);
  el.innerHTML = `<div class="black"><p>${esc(name)}</p><small>Starting cash ${fmt(300 + boost)}</small></div>`;
  await sleep(1800);
}

/* ------------------------------------------------------------------ custom orders: build a customer's car to match a vague request */
let orderCar = null, orderDraft = null, orderHB = null;
const ORDER_SPOT = new THREE.Vector3(-16.8, 0, 2.4); // the right-hand spot of the Customs lot, clear of its door
function newOrder() {
  // a live custom convoy sends some of the customers; the rest are regular custom orders
  const cv = (S.cv && S.cv.list || []).filter((x) => cvTpl(x.id).kind === 'custom' && cvLive(x) && !cvFull(x));
  if (cv.length && Math.random() < 0.6) { const x = pick(cv), t = cvTpl(x.id); S.order = { k: t.order, who: t.who, model: ORDERS[t.order].model, cv: x.code, arrived: now() }; saveSoon(); toast(`A car for the ${t.who} convoy just pulled up out front.`, 'good'); syncOrderCar(true); return; }
  const k = randi(0, ORDERS.length - 1), o = ORDERS[k];
  S.order = { k, who: o.who, model: o.model, arrived: now() }; saveSoon();
  toast(`${o.who} pulled up with a custom order. Tap their car out front.`, 'good');
  syncOrderCar(true);
}
// the custom order customer's car waits out front until you build it
let orderWait = null, orderLabel = null;
async function syncOrderCar(fresh) {
  const want = !!S.order && !orderCar && !NET.visit;
  if (!orderLabel) { orderLabel = makeLabel('', () => tapOrderCar()); orderLabel.pos.set(ORDER_SPOT.x, 2.2, ORDER_SPOT.z); }
  orderHB ||= hitbox(2.6, 1.8, 4.6, ORDER_SPOT, { type: 'order' }); orderHB.userData.off = !want; // the waiting car itself can be tapped, not just its sign
  if (!want) { if (orderWait && !S.order) { const c = orderWait; orderWait = null; leaveCustoms(c); } else if (orderWait && orderCar) { orderWait.root.visible = false; } orderLabel.show = false; return; }
  if (orderWait && orderWait.model !== S.order.model) { disposeCar(orderWait); orderWait = null; }
  if (!orderWait) {
    try { await need(['car:' + S.order.model]); } catch (e) { return; }
    if (!S.order || orderWait) return;
    const car = makeCar(S.order.model, { paint: '#9aa3ad' }); car.model = S.order.model; world.add(car.root); orderWait = car;
    if (fresh) { car.root.position.set(-50, 0, 8.75); driveAlong(car.root, [new THREE.Vector3(-50, 0, 8.75), new THREE.Vector3(ORDER_SPOT.x - 4.5, 0, 8.75), new THREE.Vector3(ORDER_SPOT.x - 0.6, 0, 7.0), new THREE.Vector3(ORDER_SPOT.x, 0, 5.2), ORDER_SPOT.clone()], { speed: 9, car, face: true }); }
    else { car.root.position.copy(ORDER_SPOT); car.root.rotation.y = Math.PI; }
  }
  orderWait.root.visible = true;
  orderLabel.set(`<div class="sign sm">${S.order.cv ? 'Convoy order' : 'Custom order'} · tap to pick the look</div>`); orderLabel.show = true;
}
// back out of the Customs spot, then pull away down the eastbound lane
function leaveCustoms(c) {
  const p = c.root.position.clone();
  driveAlong(c.root, [p, new THREE.Vector3(p.x, 0, 4.0), new THREE.Vector3(p.x - 0.3, 0, 5.4), new THREE.Vector3(p.x - 1.3, 0, 6.3), new THREE.Vector3(p.x - 2.6, 0, 6.5)], { speed: 3.2, reverse: true, car: c, onDone: () => {
    driveAlong(c.root, [new THREE.Vector3(p.x - 2.6, 0, 6.5), new THREE.Vector3(p.x + 0.4, 0, 6.6), new THREE.Vector3(p.x + 4, 0, 7.9), new THREE.Vector3(p.x + 8, 0, 8.75), new THREE.Vector3(48, 0, 8.75)], { speed: 9, car: c, onDone: () => disposeCar(c) });
  } });
}
function tapOrderCar() {
  if (!S.order) return; AU.click();
  if (S.cs && S.cs.job) { const j = S.cs.job, left = j.end - now();
    modal(`<h3>${esc(S.order.who)} is waiting</h3><p>Your custom shop is ${left > 0 ? `building ${esc(j.who)}'s ${carNameFor(j.model)}. It's ready in ${fmtT(left / 1000)}` : `done with ${esc(j.who)}'s ${carNameFor(j.model)}. Hand it over to make room`}. ${esc(S.order.who)} will wait until the shop is free.</p><div class="acts">${left > 0 ? '' : '<button class="btn gold" data-act="csCollect">Collect</button>'}<button class="btn ${left > 0 ? '' : 'ghost'}" data-act="closeModal">OK</button></div>`); return; }
  if (S.order.cv) { const x = S.cv.list.find((q) => q.code === S.order.cv); if (!x || !cvLive(x)) { S.order = null; S.orderNext = now() + 60000; syncOrderCar(); return; } ACTS.cvBuild(S.order.cv); return; }
  ACTS.orderOpen();
}
// Service work is open from the start. Custom work (custom orders, custom convoys) and Build work (build convoys) unlock later.
const KIND_LEVEL = { repair: 2, custom: 5, build: 8 };
const ORDER_LEVEL = KIND_LEVEL.custom;
const cvLevel = (t) => Math.max(t.l, KIND_LEVEL[t.kind] || 1);
function orderRow() {
  if (!S.order) return '';
  const o = ORDERS[S.order.k];
  return `<div class="sec">Custom order</div><button class="row sel" data-act="orderOpen"><span class="ic">${ICON.person}</span><span class="mid"><b>${esc(o.who)} wants a custom ${carNameFor(o.model)}</b><small>"${esc(o.text)}"</small></span><span class="end"><span class="tag c">Up to $${fmt(orderPay(100))}</span></span></button>`;
}
const carNameFor = (m) => ({ delivery: 'delivery van', 'garbage-truck': 'garbage truck', taxi: 'taxi', tractor: 'tractor', police: 'police car', ambulance: 'ambulance', firetruck: 'fire truck', truck: 'truck', 'sedan-sports': 'sports sedan', 'hatchback-sports': 'hot hatch', van: 'van', 'suv-luxury': 'luxury SUV', sedan: 'sedan', suv: 'SUV' })[m] || 'car';
const orderPay = (score) => Math.round((450 + S.level * 120) * SHOPS[S.shop].pay * (0.3 + score / 100 * 1.2) / 10) * 10;
ACTS.orderOpen = async () => {
  if (!S.order) return; const o = ORDERS[S.order.k];
  await need(['car:' + o.model]);
  if (orderWait) orderWait.root.visible = false;
  orderDraft = { paint: '#9aa3ad', finish: 'gloss', rims: 'stock', spoiler: 'none', ride: 'stock' };
  if (orderCar) disposeCar(orderCar);
  orderCar = makeCar(o.model, orderDraft); orderCar.root.position.copy(ORDER_SPOT); orderCar.root.rotation.y = Math.PI - 0.6; world.add(orderCar.root);
  openSheet('Custom order', orderView);
  camFocus(ORDER_SPOT.clone(), innerWidth / innerHeight < 0.8 ? 2.8 : 2.4);
};
let orderCtx = null; // set while building a car for a custom convoy
function orderView() {
  const o = ORDERS[orderCtx ? orderCtx.k : S.order ? S.order.k : 0], d = orderDraft;
  const chips = (key, list, label) => `<div class="sec">${label}</div><div class="seat">${list.map(([id, name, sw]) => `<button class="chip ${d[key] === id ? 'on' : ''}" data-act="od" data-a="${key}:${id}">${sw ? `<span class="sw" style="width:16px;height:16px;border-radius:5px;background:${sw};display:inline-block;vertical-align:middle"></span><small class="swn">${esc(PAINT_NAMES[sw] || '')}</small>` : esc(name)}${key !== 'paint' && csPartSecs(key, id) ? ` <small class="ptime">+${csPartSecs(key, id)}s</small>` : ''}</button>`).join('')}</div>`;
  return `<div class="row sel"><span class="ic">${ICON.person}</span><span class="mid"><b>${esc(o.who)}</b><small>"${esc(o.text)}"</small></span></div>
  ${orderWants(o, d)}
  ${(() => { const w = csCrew(), secs = csSecs(d, w || 'you'); return `<div class="row sel"><span class="ic">${ICON.person}</span><span class="mid"><b>Build time ${fmtT(secs)}</b><small>${w ? `${esc(csFirst(w))} builds it (Style ${gradeOf(statOf(w, 'style'))}). Their speed is counted in.` : 'You build it yourself, which is slower. Put a worker in the custom shop to go faster.'}</small></span><span class="end"><button class="btn sm ghost" data-act="csPickCrew">${w ? 'Change' : 'Pick worker'}</button></span></div>`; })()}
  ${chips('paint', PAINTS.map((p) => [p, p, p]), 'Paint')}
  ${chips('finish', FINISHES.filter((f) => !f.rare && f.id !== 'chrome').map((f) => [f.id, f.name]), 'Finish')}
  ${chips('rims', RIMS.map((r) => [r.id, r.name]), 'Wheels')}
  ${chips('spoiler', PARTS.spoiler.map((p) => [p.id, p.name]), 'Spoiler')}
  ${chips('ride', RIDES.map((r) => [r.id, r.name]), 'Ride height')}
  <p class="note">Customers pay more the closer you get. Parts and paint for orders are free. Fancier parts take longer to put on.</p>
  ${orderCtx ? `<p class="note">A 60% match or better counts toward the ${esc(cvTpl(orderCtx.id).who)} convoy.</p>` : ''}
  <button class="btn wide gold" data-act="orderDeliver">Start the build</button>`;
}
ACTS.csPickCrew = () => { AU.click(); const pool = S.crew.filter((id) => { const q = crewDef(id); return q && q.type !== 'desk'; }), w = csCrew();
  modal(`<h3>Who builds it?</h3><p class="note">Better Style and Speed build faster.</p><div class="seat">${pool.map((id) => { const q = crewDef(id), b = busyFor(id), bad = b && b !== 'custom' && b !== 'twirl'; return `<button class="chip ${w === id ? 'on' : ''}" data-act="csSet" data-a="${esc(id)}|order" ${bad ? 'disabled' : ''}><span class="av" style="background:${q.color}">${esc(q.name[0])}</span>${esc(csFirst(id))} <small>${gradeOf(statOf(id, 'style'))}</small></button>`; }).join('')}<button class="chip ${w ? '' : 'on'}" data-act="csSet" data-a="|order">Me</button></div><div class="acts"><button class="btn" data-act="closeModal">Done</button></div>`); };
ACTS.od = (a) => { const [k, v] = a.split(':'); orderDraft[k] = v; if (orderCar) styleCar(orderCar, orderDraft); AU.click(); renderSheet(); };
// the order notes: each part the customer asked for, named plainly, so it's a build and not a guessing game
const OW_LABEL = { paint: 'Paint', finish: 'Finish', rims: 'Wheels', spoiler: 'Spoiler', ride: 'Ride height' };
function owName(k, id) {
  if (k === 'paint') return PAINT_NAMES[id] || id;
  const list = k === 'finish' ? FINISHES : k === 'rims' ? RIMS : k === 'spoiler' ? PARTS.spoiler : RIDES;
  const x = list.find((q) => q.id === id); return x ? x.name : id;
}
const orList = (a) => (a.length < 2 ? a[0] : a.length === 2 ? `${a[0]} or ${a[1]}` : `${a.slice(0, -1).join(', ')} or ${a[a.length - 1]}`);
// The customer only spells out 2 of their 5 wishes. A custom worker with a good eye for Style reads more of them,
// and other custom staff with good Style chip in. The rest stay as question marks: read the customer's note and guess.
function owSeed() { const x = orderCtx ? 'cv' + (orderCtx.code || orderCtx.id || '') : S.order ? 'o' + S.order.arrived + '|' + S.order.k : 'none'; let h = 9; for (const c of String(x)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
function owOrder() { let h = owSeed(); const keys = Object.keys(OW_LABEL), out = []; while (keys.length) { h = (h * 1103515245 + 12345) >>> 0; out.push(keys.splice((h >>> 8) % keys.length, 1)[0]); } return out; }
function owReaders() {
  const lead = csCrew(), out = [];
  if (lead && crewDef(lead)) { const st = statOf(lead, 'style'); out.push({ id: lead, n: st >= 70 ? 3 : st >= 55 ? 2 : st >= 40 ? 1 : 0, lead: true }); }
  S.crew.forEach((id) => { const w = crewDef(id); if (!w || id === lead || w.type !== 'custom') return; const st = statOf(id, 'style'); if (st >= 50) out.push({ id, n: st >= 70 ? 2 : 1 }); });
  return out;
}
function owKnown() { const r = owReaders(), n = Math.min(5, 2 + r.reduce((a, x) => a + x.n, 0)); return { keys: new Set(owOrder().slice(0, n)), n, readers: r.filter((x) => x.n > 0) }; }
function orderWants(o, d) {
  const K = owKnown(); let got = 0, known = 0;
  const rows = Object.keys(OW_LABEL).map((k) => {
    if (!K.keys.has(k)) return `<div class="owrow q"><i>?</i><span>${OW_LABEL[k]}</span><b>? ? ?</b></div>`;
    const names = o.want[k].map((id) => owName(k, id)), ok = d && o.want[k].includes(d[k]); known++; if (ok) got++;
    const txt = k === 'spoiler' && o.want[k].length === 1 && o.want[k][0] === 'none' ? 'No spoiler' : orList(names);
    return `<div class="owrow ${ok ? 'ok' : ''}"><i>${ok ? '✓' : ''}</i><span>${OW_LABEL[k]}</span><b>${esc(txt)}</b></div>`;
  }).join('');
  const who = K.readers.map((x) => esc(csFirst(x.id)));
  const foot = K.n >= 5 ? `${orList(who)} read every wish off the note.` : who.length ? `${orList(who)} worked out ${K.n} of 5. A custom worker with better Style reads more. Guess the rest from the note.`
    : `${esc(o.who)} only spelled out 2 of 5. Guess the rest from the note, or put a custom worker with good Style in the shop to read more.`;
  return `<div class="owants"><div class="owhd">What ${esc(o.who)} wants <em>${K.n >= 5 ? `${d ? orderScore(o, d) : 0}% match` : `${got} of ${known} known`}</em></div>${rows}<p class="owft">${foot}</p></div>`;
}
function orderScore(o, d) {
  const W = { paint: 35, finish: 15, rims: 15, spoiler: 20, ride: 15 }; let s = 0;
  for (const k of Object.keys(W)) if (o.want[k].includes(d[k])) s += W[k];
  return s;
}
ACTS.orderDeliver = () => {
  if (orderCtx) { cvDeliverCustom(); return; }
  if (!S.order || !orderDraft) return;
  if (S.cs.job) { toast('The custom shop is busy. Collect the car inside first.', 'bad'); AU.error(); return; }
  const o = S.order; S.order = null; S.orderNext = now() + 150000;
  closeSheet();
  const car = orderCar; orderCar = null; if (orderWait) { disposeCar(orderWait); orderWait = null; } syncOrderCar();
  const secs = csStart({ k: o.k, who: o.who, model: o.model, d: orderDraft, by: csCrew() || 'you', h: true, car });
  AU.click(); toast(`${csCrew() ? esc(csFirst(csCrew())) + ' is' : "You're"} building ${esc(o.who)}'s ${carNameFor(o.model)}. Ready in ${fmtT(secs)}.`, 'good');
};
function orderFace(score) {
  const mouth = score >= 60 ? 'M14 30 Q24 40 34 30' : score >= 35 ? 'M15 33 H33' : 'M14 36 Q24 27 34 36';
  return `<svg viewBox="0 0 48 48" width="84" height="84"><circle cx="24" cy="24" r="21" fill="${score >= 60 ? '#ffc533' : score >= 35 ? '#ffd98a' : '#ff8a6a'}" stroke="#1f2633" stroke-width="3"/><circle cx="17" cy="19" r="2.8" fill="#1f2633"/><circle cx="31" cy="19" r="2.8" fill="#1f2633"/><path d="${mouth}" stroke="#1f2633" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
}
/* ---- the Customs building: one car at a time goes inside for a timed build, by you or the worker you put in there */
const CS_BASE = '#9aa3ad';
const csCrew = () => (S.cs && S.cs.crew && S.crew.includes(S.cs.crew) ? S.cs.crew : null);
const csFirst = (id) => (crewDef(id) ? crewDef(id).name.replace(/ ".*?"/, '').split(' ')[0] : 'Your worker');
// each pick adds build time, and fancier picks add more (seconds, before the worker's speed)
const CS_TIME = { base: 40, paint: 40, finish: { matte: 35, metal: 50, pearl: 75 }, rims: { black: 25, white: 25, blue: 30, bronze: 35, chrome: 40, gold: 40, candy: 45, neon: 45 }, spoiler: { lip: 30, gt: 55, big: 85 }, ride: { lowered: 35, lifted: 50, slammed: 55 } };
function csPartSecs(k, v) {
  if (k === 'paint') return v && v !== CS_BASE ? CS_TIME.paint : 0;
  const def = { finish: 'gloss', rims: 'stock', spoiler: 'none', ride: 'stock' }[k];
  return !v || v === def ? 0 : (CS_TIME[k] && CS_TIME[k][v]) || 30;
}
function csWorkMult(id) {
  if (id && id !== 'you' && crewDef(id)) return (1.3 - 0.6 * Math.min(100, statOf(id, 'style')) / 100) * (1.1 - 0.2 * Math.min(100, statOf(id, 'speed')) / 100) * speedMult();
  return 1.35 * speedMult();
}
function csSecs(d, id) {
  let t = CS_TIME.base; for (const k of ['paint', 'finish', 'rims', 'spoiler', 'ride']) t += csPartSecs(k, d[k]);
  return Math.max(30, Math.round(t * csWorkMult(id)));
}
function csStart(src) {
  const o = ORDERS[src.k], secs = csSecs(src.d, src.by);
  S.cs.job = { k: src.k, who: src.who, model: src.model, cv: src.cv || '', d: { ...src.d }, sc: orderScore(o, src.d), by: src.by || 'you', h: !!src.h, st: now(), end: now() + secs * 1000, told: false };
  if (src.car && CS3D) csCarIn(src.car); else { if (src.car) disposeCar(src.car); syncCsCar(); }
  saveSoon(); return secs;
}
function csCarIn(car) {
  if (CS3D.car && CS3D.car !== car) disposeCar(CS3D.car);
  CS3D.car = car; CS3D.carKey = S.cs.job ? S.cs.job.st + '' : ''; CS3D.look = ''; if (!car.root.parent) world.add(car.root);
  if (S.cs.job && now() < S.cs.job.end) styleCar(car, { paint: CS_BASE }); // the customer's car goes in plain; the look goes on step by step
  const p = car.root.position.clone(); CS3D.moving++;
  setTimeout(() => {
    if (CS3D.car !== car) { CS3D.moving = Math.max(0, CS3D.moving - 1); return; }
    driveAlong(car.root, [p, new THREE.Vector3((p.x + CS_IN.x) / 2, 0, 1.1), new THREE.Vector3(CS_IN.x, 0, -0.6), CS_IN.clone()], { speed: 2.6, car, face: true, onDone: () => { CS3D.moving = Math.max(0, CS3D.moving - 1); car.root.rotation.y = Math.PI; } });
  }, 1100);
}
async function syncCsCar() {
  if (!CS3D) return;
  const j = S.cs && S.cs.job, open = S.level >= ORDER_LEVEL && !NET.visit;
  if ((!j || !open) && CS3D.car && !CS3D.moving) { disposeCar(CS3D.car); CS3D.car = null; CS3D.carKey = ''; }
  if (!j || !open || CS3D.car) return;
  const key = j.st + ''; if (CS3D.loading === key) return; CS3D.loading = key;
  try { await need(['car:' + j.model]); } catch (e) { CS3D.loading = ''; return; }
  CS3D.loading = '';
  if (!S.cs.job || S.cs.job.st + '' !== key || CS3D.car) return;
  const st = csinState(), car = makeCar(j.model, now() >= j.end ? j.d : st ? st.look : { paint: CS_BASE }); car.root.position.copy(CS_IN); car.root.rotation.y = Math.PI; world.add(car.root);
  CS3D.car = car; CS3D.carKey = key; CS3D.look = st && now() < j.end ? JSON.stringify(st.look) : '';
}
function csDoorTick(dt) {
  const D = CS3D; if (!D.fresh.visible) return;
  let near = false; for (const k in crewChars) { const c = crewChars[k]; if (c.obj.visible && Math.abs(c.obj.position.x + 20) < 2.6 && Math.abs(c.obj.position.z + 0.6) < 1.9) { near = true; break; } }
  D.want = (S.cs && S.cs.job) || D.moving > 0 || near ? 1 : 0;
  if (Math.abs(D.open - D.want) > 0.001) D.open += Math.sign(D.want - D.open) * Math.min(Math.abs(D.want - D.open), dt * 0.9);
  const pnl = D.door.userData.panel, k = 1 - D.open; pnl.scale.y = Math.max(0.03, k); pnl.visible = k > 0.03;
  const cut = !!D.gF && !D.gF.visible, ud = D.door.userData;
  if (ud.wasCut !== cut) { ud.wasCut = cut; pnl.material.opacity = cut ? 0.18 : 1; pnl.material.depthWrite = !cut; pnl.castShadow = !cut; ud.roll.visible = !cut; ud.posts.forEach((q) => { q.visible = !cut; }); }
  csWorkTick();
}
// the custom shop worker stays in view now that the shop has no roof: working the car while a job runs, waiting beside the lift when it doesn't
// the car in the shop changes as each step is done: paint first, then the finish, wheels, spoiler and ride
function csStageTick(j, t) {
  const st = csinState(); if (!st) return; const key = JSON.stringify(st.look);
  if (CS3D.look === key) { if (!st.done && Math.random() < 0.25) { const sp = st.steps[st.i]; if (sp.k === 'paint' || sp.k === 'finish') emit(CS3D.car.root.position.clone().add(new THREE.Vector3(rand(-0.9, 0.9), rand(0.4, 1.3), rand(-1.4, 1.4))), 'mist', j.d.paint); else if (Math.random() < 0.3) emit(CS3D.car.root.position.clone().add(new THREE.Vector3(rand(-0.9, 0.9), 0.4, rand(-1.3, 1.3))), 'spark'); } return; }
  const first = !CS3D.look; CS3D.look = key; styleCar(CS3D.car, st.look);
  if (!first && GFX.booted && camState.scene === 'shop' && !RACE.active) { AU.ratchet(2); const sp = st.steps[Math.max(0, st.i - (st.f > 0.55 ? 0 : 1))]; if (sp) floatText(CS3D.car.root.position.clone().setY(2.2), sp.tag + ' done', '#e3d4ff'); }
}
function csWorkTick() {
  const id = csCrew(), ch = id && crewChars[id]; if (!ch || ch.atBay !== -1 || !ch.obj.visible) return;
  if (ch.obj.position.distanceTo(CS_DOOR) > 0.5 || [...movers].some((m) => m.ch === ch || m.obj === ch.obj)) return;
  const busy = !!(S.cs.job && now() < S.cs.job.end && CS3D.car && !CS3D.moving), want = busy ? 'interact-right' : 'idle';
  if (ch.cur !== want) { endGag2(ch); ch.play(want); }
  const face = Math.atan2(CS_IN.x - ch.obj.position.x, CS_IN.z - ch.obj.position.z); ch.obj.rotation.y = lerpAngle(ch.obj.rotation.y, face, 0.15);
}
function csTick() {
  if (!CS3D || !S.cs || S.level < ORDER_LEVEL || NET.visit) { if (CS3D) CS3D.L.show = false; pbHide(); return; }
  const t = now(), j = S.cs.job, jj0 = j;
  // a convoy car whose convoy ended drives off; other cars wait for you to pick the look
  if (!j && S.order && S.order.cv && !orderCar && !orderCtx) { const x = S.cv.list.find((q) => q.code === S.order.cv); if (!x || !cvLive(x)) { S.order = null; S.orderNext = t + 60000; syncOrderCar(); } }
  if (jj0 && CS3D.car && !CS3D.moving && jj0.st + '' === CS3D.carKey) csStageTick(jj0, t);
  const jj = S.cs.job;
  if (jj && t >= jj.end && !jj.told) { jj.told = true; if (CS3D.car && !jj.h) styleCar(CS3D.car, jj.d); if (GFX.booted && !RACE.active) toast(`${esc(jj.who)}'s ${carNameFor(jj.model)} is done. Tap the cash at Lugnut Customs.`, 'good'); saveSoon(); }
  if (jj && !CS3D.car) syncCsCar();
  if (!jj && S.order && orderWait && orderLabel && orderLabel.show) syncOrderCar();
  CS3D.L.set(!jj ? '' : t >= jj.end ? `<div class="bubble cash">${ICON.coin}<b>$${fmt(csPay(jj))}</b></div>` : `<div class="sign sm">Building · ${fmtT((jj.end - t) / 1000)}</div>`);
  CS3D.L.show = !!jj && camState.scene === 'shop';
  pbTick();
}
function csPay(j) {
  if (j.cv) return j.sc >= 60 ? Math.round(orderPay(j.sc) * 0.4 / 10) * 10 : 0;
  return Math.round(orderPay(j.sc) * (j.by && j.by !== 'you' ? 1 + crewBonus('coin', [j.by]) : 1) / 10) * 10;
}
function tapCustomsTag() { AU.click(); if (S.cs.job && now() >= S.cs.job.end) ACTS.csCollect(); else csinEnter(); }
ACTS.csCollect = () => {
  const j = S.cs.job; if (!j || now() < j.end) return; const o = ORDERS[j.k];
  const score = j.sc, by = j.by && j.by !== 'you' && crewDef(j.by) ? j.by : null;
  let pay = csPay(j), counts = false, x = null;
  if (j.cv) { x = S.cv.list.find((q) => q.code === j.cv); counts = score >= 60 && !!x && cvLive(x); if (!counts) pay = 0; }
  S.cs.job = null;
  const car = CS3D && CS3D.car; if (CS3D) { CS3D.car = null; CS3D.carKey = ''; }
  if (car) { styleCar(car, j.d); CS3D.moving++; setTimeout(() => { leaveCustoms(car); setTimeout(() => { CS3D.moving = Math.max(0, CS3D.moving - 1); }, 2600); }, 400); }
  closeModal();
  if (pay) addCoins(pay, { x: innerWidth / 2, y: innerHeight * 0.45 });
  if (by) { wCarAdd(by, 'c'); wCarAdd(by, 'm', pay); }
  if (j.cv) { if (counts) { addXp(8); AU.coin(); cvAdd(x, 1); } else AU.error(); }
  else { S.stats.orders = (S.stats.orders || 0) + 1; addXp(15 + Math.round(score / 4)); score >= 60 ? AU.levelUp() : AU.coin(); addReview('custom', { crew: by, sc: score }); }
  const t = j.cv ? cvTpl(x ? x.id : '') : null;
  const say = score >= 85 ? 'This is exactly what I pictured!' : score >= 60 ? 'Pretty close. I like it.' : score >= 35 ? "Hmm. Not really what I asked for." : 'Did you even read my note?';
  const builder = by ? `${esc(csFirst(by))} built it.` : 'You built it.';
  if (j.cv) modal(`<h3>${counts ? `Counts! ${cvTotal(x)} / ${t.goal}` : 'Not close enough'}</h3><p>Match ${score}%. ${builder} ${counts ? `${esc(t.who)} took it and paid $${fmt(pay)}.` : `It needs 60% or better to count. Their note: "${esc(o.text)}"`}</p><div class="acts"><button class="btn" data-act="closeModal">Done</button></div>`);
  else modal(`<div style="text-align:center">${orderFace(score)}</div><h3>${esc(j.who)}: "${say}"</h3><p>Match ${score}%. ${builder} They paid $${fmt(pay)}.</p><div class="acts"><button class="btn" data-act="closeModal">${score >= 60 ? 'Nice' : 'OK'}</button></div>`);
  saveSoon();
};
function customsModal() {
  if (S.level < ORDER_LEVEL) return;
  const j = S.cs.job, w = csCrew(), t = now();
  let st;
  if (j && t >= j.end) st = `<div class="row sel"><span class="ic">${ICON.coin}</span><span class="mid"><b>${esc(j.who)}'s ${carNameFor(j.model)} is done</b><small>Match ${j.sc}%. Hand it over to get paid and make room.</small></span><span class="end"><button class="btn sm gold" data-act="csCollect">Collect</button></span></div>`;
  else if (j) { const pc = clamp(Math.round((t - j.st) / Math.max(1, j.end - j.st) * 100), 0, 100);
    st = `<div class="row sel"><span class="ic">${ICON.person}</span><span class="mid"><b>Building ${esc(j.who)}'s ${carNameFor(j.model)}</b><small>${j.by !== 'you' && crewDef(j.by) ? esc(csFirst(j.by)) : 'You'} · ready in ${fmtT((j.end - t) / 1000)}</small><span class="bar" style="display:block;height:6px;border-radius:3px;background:#e6e8ee;margin-top:6px;overflow:hidden"><i style="display:block;height:100%;width:${pc}%;background:#7c3aed"></i></span></span></div>`; }
  else if (S.order) st = `<div class="row"><span class="ic">${ICON.person}</span><span class="mid"><b>${esc(S.order.who)} is waiting out front</b><small>${w ? `Pick the look to match their note, then ${esc(csFirst(w))} builds it.` : 'Pick the parts to match their note.'}</small></span><span class="end"><button class="btn sm" data-act="csDesign">Build it</button></span></div>`;
  else st = `<p class="note">The shop is empty. The next custom order pulls up in about ${fmtT(Math.max(20, ((S.orderNext || 0) - t) / 1000))}.</p>`;
  const pool = S.crew.filter((id) => { const d = crewDef(id); return d && d.type !== 'desk'; });
  const chips = pool.map((id) => { const d = crewDef(id), b = busyFor(id), bad = b && b !== 'custom' && b !== 'twirl'; return `<button class="chip ${w === id ? 'on' : ''}" data-act="csSet" data-a="${esc(id)}|shop" ${bad ? 'disabled' : ''}><span class="av" style="background:${d.color}">${esc(d.name[0])}</span>${esc(csFirst(id))} <small>${gradeOf(statOf(id, 'style'))}</small></button>`; }).join('');
  modal(`<h3>Lugnut Customs</h3><p>Customers leave their car with a note about the look they want. You pick the paint, finish, wheels, spoiler and ride height, then your worker builds it inside. Every pick adds build time. A closer match pays more.</p>
  ${st}
  <div class="sec">Shop worker</div><p class="note">${w ? `${esc(csFirst(w))} builds` : 'A worker here builds'} the looks you pick and skips bay jobs. Better Style and Speed build faster.</p>
  <div class="seat">${chips}<button class="chip ${w ? '' : 'on'}" data-act="csSet" data-a="|shop">Nobody</button></div>
  ${pbSection()}
  <div class="acts"><button class="btn" data-act="closeModal">Done</button></div>`);
}
/* ---- paint booths: each one has its own worker, and Paint Touch-up customers drive straight in to it instead of waiting for a bay */
const PB3D = [];
const pbRoutes = () => !!(S && S.level >= ORDER_LEVEL && S.cs && Array.isArray(S.cs.pb) && S.cs.pb.some((b) => b.crew && S.crew.includes(b.crew)));
const pbJob = () => jobById('paint');
function pbHide() { PB3D.forEach((P) => { if (!P) return; if (P.L) P.L.show = false; if (P.car) P.car.root.visible = false; }); }
function pbProps() { if (CS3D && CS3D.pbProps) CS3D.pbProps.forEach((g, i) => { g.visible = i < ((S.cs && S.cs.pb) || []).length; }); }
function pbNewJob(i) {
  const b = S.cs.pb[i], job = pbJob(); if (!job || !b.crew) return;
  const pal = Object.keys(PAINT_NAMES), from = pick(pal), to = pick(pal.filter((x) => x !== from)), t = now();
  b.job = { model: pick(CUSTOMER_MODELS), from, to, st: t, end: t + jobDuration(job, b.crew) * 1000, pay: jobPay(job, b.crew), xp: jobXp(job, b.crew), by: b.crew, told: false, fresh: true };
  saveSoon();
}
async function pbSyncCar(i) {
  const P = PB3D[i] || (PB3D[i] = { car: null, key: '', loading: '', moving: 0, L: null, paintAt: 0 });
  const b = S.cs.pb[i], j = b && b.job;
  if ((!j) && P.car && !P.moving) { disposeCar(P.car); P.car = null; P.key = ''; }
  if (!j || P.car) return;
  const key = j.st + ''; if (P.loading === key) return; P.loading = key;
  try { await need(['car:' + j.model]); } catch (e) { P.loading = ''; return; }
  P.loading = '';
  if (!S.cs.pb[i] || !S.cs.pb[i].job || S.cs.pb[i].job.st + '' !== key || P.car) return;
  const t = now(), half = t >= j.st + (j.end - j.st) * 0.55, car = makeCar(j.model, { paint: half ? j.to : j.from });
  P.car = car; P.key = key; P.painted = half; world.add(car.root);
  const at = pbIn(i);
  if (j.fresh && GFX.booted) { // a new customer drives in through the big door
    delete j.fresh; const from = new THREE.Vector3(CS_IN.x + 7, 0, 6.6); car.root.position.copy(from); P.moving++;
    driveAlong(car.root, [from, new THREE.Vector3(CS_IN.x + 1.5, 0, 3.2), new THREE.Vector3(CS_IN.x, 0, 1.2), new THREE.Vector3(CS_IN.x + (i ? 1.6 : -1.6), 0, -0.4), new THREE.Vector3(at.x, 0, -1.2), at.clone()], { speed: 5.5, car, face: true, onDone: () => { P.moving = Math.max(0, P.moving - 1); car.root.rotation.y = Math.PI; } });
  } else { delete j.fresh; car.root.position.copy(at); car.root.rotation.y = Math.PI; }
}
function pbLeave(i, car) {
  const P = PB3D[i]; if (P) P.moving++;
  const p = car.root.position.clone();
  driveAlong(car.root, [p, new THREE.Vector3(p.x, 0, -1.2), new THREE.Vector3(CS_IN.x + (i ? 1.4 : -1.4), 0, -0.2), new THREE.Vector3(CS_IN.x, 0, 1.0)], { speed: 4, reverse: true, car, onDone: () => { if (P) P.moving = Math.max(0, P.moving - 1); car.root.rotation.y = 0; leaveCustoms(car); } });
}
function pbTick() {
  if (!S.cs || !Array.isArray(S.cs.pb)) return;
  pbProps();
  const t = now(), scn = camState.scene === 'shop' && !RACE.active;
  S.cs.pb.forEach((b, i) => {
    const P = PB3D[i] || (PB3D[i] = { car: null, key: '', loading: '', moving: 0, L: null });
    if (!P.L) { P.L = makeLabel('cashtag', () => { AU.click(); const q = S.cs.pb[i] && S.cs.pb[i].job; if (q && now() >= q.end) ACTS.pbCollect(i); else customsModal(); }); const at = pbIn(i); P.L.pos.set(at.x, 3.3, at.z + 2.4); }
    if (b.crew && !S.crew.includes(b.crew)) b.crew = null;
    if (!b.job && b.crew && t >= (b.next || 0) && t - (pbTick.last || 0) > 7000) { pbTick.last = t; pbNewJob(i); }
    const j = b.job;
    if (j && !P.car) pbSyncCar(i);
    if (P.car) {
      P.car.root.visible = true;
      if (j && !P.moving && !P.painted && t >= j.st + (j.end - j.st) * 0.55) { P.painted = true; styleCar(P.car, { paint: j.to }); if (scn && GFX.booted) { AU.ratchet(2); floatText(P.car.root.position.clone().setY(2.2), 'Paint done', '#e3d4ff'); } }
      if (j && t < j.end && !P.moving && scn && Math.random() < 0.18) emit(P.car.root.position.clone().add(new THREE.Vector3(rand(-0.9, 0.9), rand(0.4, 1.3), rand(-1.6, 1.6))), 'mist', t >= j.st + (j.end - j.st) * 0.55 ? j.to : j.from);
    }
    if (j && t >= j.end && !j.told) { j.told = true; if (P.car) { P.painted = true; styleCar(P.car, { paint: j.to }); } if (GFX.booted && !RACE.active) toast(`Paint booth ${i + 1}: a fresh ${PAINT_NAMES[j.to] ? PAINT_NAMES[j.to].toLowerCase() + ' ' : ''}paint job is done. Tap the cash at Lugnut Customs.`, 'good'); saveSoon(); }
    P.L.set(!j ? '' : t >= j.end ? `<div class="bubble cash">${ICON.coin}<b>$${fmt(j.pay)}</b></div>` : `<div class="sign sm">Painting · ${fmtT((j.end - t) / 1000)}</div>`);
    P.L.show = !!j && scn && !!P.car && !P.moving;
    pbWorkTick(i);
  });
}
function pbWorkTick(i) {
  const b = S.cs.pb[i], id = b && b.crew, ch = id && crewChars[id]; if (!ch || ch.atBay !== -1 || !ch.obj.visible) return;
  const spot = pbSpot(i); if (ch.obj.position.distanceTo(spot) > 0.5 || [...movers].some((m) => m.ch === ch || m.obj === ch.obj)) return;
  const P = PB3D[i], busy = !!(b.job && now() < b.job.end && P && P.car && !P.moving), want = busy ? 'interact-right' : 'idle';
  if (ch.cur !== want) { endGag2(ch); ch.play(want); }
  const at = pbIn(i), face = Math.atan2(at.x - ch.obj.position.x, at.z - ch.obj.position.z); ch.obj.rotation.y = lerpAngle(ch.obj.rotation.y, face, 0.15);
}
ACTS.pbCollect = (i) => {
  i = +i; const b = S.cs.pb && S.cs.pb[i], j = b && b.job; if (!j || now() < j.end) return;
  b.job = null; b.next = now() + rand(15, 45) * 1000;
  const P = PB3D[i], car = P && P.car; if (P) { P.car = null; P.key = ''; P.painted = false; }
  if (car) { styleCar(car, { paint: j.to }); pbLeave(i, car); }
  const at = car ? car.root.position : pbIn(i), sp = GFX.booted ? screenOf(at.clone().setY(1.6)) : null;
  addCoins(j.pay, sp || { x: innerWidth / 2, y: innerHeight * 0.45 }); addXp(j.xp);
  S.stats.jobs++; cvOnJob(); const by = j.by && j.by !== 'you' && crewDef(j.by) ? j.by : null; if (by) { wCarAdd(by, 'j'); wCarAdd(by, 'm', j.pay); }
  AU.coin(); if (Math.random() < 0.35) addReview('good', { job: pbJob(), crew: by });
  saveSoon(); if (!$('#modal').hidden && $('#modalCard').querySelector('[data-act="pbBuy"],[data-act="pbSet"]')) customsModal();
};
function pbAssign(i, id) {
  const b = S.cs.pb[i]; if (!b) return false;
  const old = b.crew;
  if (!id || id === old) b.crew = null;
  else {
    const d = crewDef(id); if (!S.crew.includes(id) || !d || d.type === 'desk' || d.loaf) return false;
    takeCrew(id); const bz = crewBusy(id);
    if (bz === 'bay') { toast(`${csFirst(id)} is in the middle of a job. Try again when it's done.`, 'bad'); AU.error(); return false; }
    if (bz === 'trip') { toast(`${csFirst(id)} is on a road trip`, 'bad'); AU.error(); return false; }
    if (S.twirl === id) { S.twirl = null; if (crewChars[id]) endGag2(crewChars[id]); }
    if (S.cs.crew === id) S.cs.crew = null;
    const oi = pbOf(id); if (oi >= 0) S.cs.pb[oi].crew = null;
    if (bsOf(id)) S.build.crew = null;
    b.crew = id; if (b.job && now() < b.job.end) b.job.by = id;
    const bi = bayOf(id); if (bi >= 0) S.bays[bi].crew = null;
    if (!b.job) b.next = Math.min(b.next || 0, now() + 4000);
    if (S.autoSort) autoAssign(true);
  }
  if (old && old !== b.crew && crewChars[old]) sendCrewHome(old);
  if (b.crew && b.crew !== old && crewChars[b.crew]) sendCrewHome(b.crew);
  AU.click(); toast(b.crew ? `${csFirst(b.crew)} is working paint booth ${i + 1} now` : old ? `${csFirst(old)} is back in the main shop` : 'Nobody is in that booth', 'good');
  saveSoon(); return true;
}
ACTS.pbSet = (a) => { const [i, id] = String(a).split('|'); pbAssign(+i, id || null); customsModal(); };
ACTS.pbBuy = () => {
  const n = S.cs.pb.length, p = PB_PRICES[n]; if (!p || n >= PB_MAX) return;
  if (S.level < p.l) { toast(`Paint booth ${n + 1} unlocks at level ${p.l}`, 'bad'); AU.error(); return; }
  if (!spend(p.c)) return;
  S.cs.pb.push({ crew: null, next: 0, job: null }); pbProps(); AU.levelUp(); confetti(30);
  toast(`Paint booth ${n + 1} is built! Put a worker in it and paint jobs start coming in.`, 'good'); saveSoon(); customsModal();
};
function pbSection() {
  const t = now(), pool = S.crew.filter((id) => { const d = crewDef(id); return d && d.type !== 'desk' && !d.loaf; });
  const rows = S.cs.pb.map((b, i) => {
    const j = b.job, w = b.crew;
    let st;
    if (j && t >= j.end) st = `<div class="row sel"><span class="ic">${ICON.coin}</span><span class="mid"><b>Booth ${i + 1}: paint job done</b><small>${PAINT_NAMES[j.to] || 'New'} paint · $${fmt(j.pay)}</small></span><span class="end"><button class="btn sm gold" data-act="pbCollect" data-a="${i}">Collect</button></span></div>`;
    else if (j) { const pc = clamp(Math.round((t - j.st) / Math.max(1, j.end - j.st) * 100), 0, 100);
      st = `<div class="row"><span class="ic">${ICON.person}</span><span class="mid"><b>Booth ${i + 1}: painting a ${carNameFor(j.model)}</b><small>${w ? esc(csFirst(w)) : 'Nobody'} · ready in ${fmtT((j.end - t) / 1000)} · $${fmt(j.pay)}</small><span class="bar" style="display:block;height:6px;border-radius:3px;background:#e6e8ee;margin-top:6px;overflow:hidden"><i style="display:block;height:100%;width:${pc}%;background:#7c3aed"></i></span></span></div>`; }
    else st = `<div class="row"><span class="ic">${ICON.person}</span><span class="mid"><b>Booth ${i + 1}: ${w ? 'waiting for the next car' : 'needs a worker'}</b><small>${w ? `${esc(csFirst(w))} is ready. A car pulls in soon.` : 'Pick a worker below to start taking paint jobs.'}</small></span></div>`;
    const chips = pool.map((id) => { const d = crewDef(id), bz = busyFor(id), bad = (bz && bz !== 'custom' && bz !== 'twirl') || S.cs.crew === id || (pbOf(id) >= 0 && pbOf(id) !== i) || bsOf(id); return `<button class="chip ${w === id ? 'on' : ''}" data-act="pbSet" data-a="${i}|${esc(id)}" ${bad ? 'disabled' : ''}><span class="av" style="background:${d.color}">${esc(d.name[0])}</span>${esc(csFirst(id))} <small>${gradeOf(statOf(id, 'style'))}</small></button>`; }).join('');
    return `${st}<div class="seat">${chips}<button class="chip ${w ? '' : 'on'}" data-act="pbSet" data-a="${i}|">Nobody</button></div>`;
  }).join('');
  const nx = PB_PRICES[S.cs.pb.length];
  const buy = !nx ? '' : S.level < nx.l ? `<p class="note">Paint booth ${S.cs.pb.length + 1} unlocks at level ${nx.l} for $${fmt(nx.c)}.</p>` : `<button class="btn wide" data-act="pbBuy">Build paint booth ${S.cs.pb.length + 1} · <span class="tag c">${fmt(nx.c)}</span></button>`;
  return `<div class="sec">Paint booths</div><p class="note">Each booth has its own worker. While a booth has a worker, Paint Touch-up customers drive straight to Lugnut Customs instead of waiting for a bay. Better Style and Speed paint faster.</p>${rows}${buy}`;
}
ACTS.csDesign = () => { closeModal(); if (S.order) { if (S.order.cv) tapOrderCar(); else ACTS.orderOpen(); } };

/* ---- inside Lugnut Customs: tap the shop to walk in and watch the custom car being built */
const CSIN = { on: false, scene: null, cam: null, car: null, carKey: '', look: '', ch: null, chKey: '', pos: null, at: null, t: 0, yaw: 0, drag: null, idleT: 9, puffs: [], rails: null, lift: 0, html: '', stage: '', bb: null };
const csinOn = () => CSIN.on && !RACE.active && !MG.active && !UI.view && !NET.visit;
function csinBuild() {
  if (CSIN.scene) return;
  const sc = new THREE.Scene(); sc.background = new THREE.Color('#2b2540'); sc.fog = new THREE.Fog('#2b2540', 22, 46);
  sc.environment = scene.environment; sc.environmentIntensity = 0.45;
  sc.add(new THREE.HemisphereLight('#fff6ee', '#5b5170', 1.25));
  const key = new THREE.DirectionalLight('#ffffff', 2.1); key.position.set(-5, 11, 7); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 34 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; sc.add(key);
  const warm = new THREE.PointLight('#ffb36b', 16, 16); warm.position.set(5.5, 4, -6.5); sc.add(warm);
  const cool = new THREE.PointLight('#9f7bff', 14, 16); cool.position.set(-6, 4, -7); sc.add(cool);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
  const box = (w, h, d, m, x, y, z, par = sc) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y, z); me.castShadow = true; me.receiveShadow = true; par.add(me); return me; };
  const PURPLE = FUTURE_INFO.custom.color;
  // floor: light tiles with a painted bay box around the car
  const tile = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#e4dff0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9c2dc'; g.lineWidth = 4; g.strokeRect(0, 0, w, h); }, [12, 12]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), M('#ffffff', { map: tile, roughness: 0.55 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const lineM = M('#ffcf3a', { roughness: 0.6 });
  [[0, 3.9, 5.6, 0.14], [0, -3.9, 5.6, 0.14], [2.8, 0, 0.14, 7.8], [-2.8, 0, 0.14, 7.8]].forEach(([x, z, w, d]) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lineM); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.012, z); sc.add(l); });
  // two walls (the camera side stays open, like a doll house), a purple stripe, the sign
  const wallM = M('#f1edf8', { roughness: 0.85 }), stripeM = M(PURPLE, { roughness: 0.6 }), baseM = M('#3b3550');
  box(22, 6.5, 0.3, wallM, 0, 3.25, -9.2); box(0.3, 6.5, 19, wallM, 9.2, 3.25, 0.2);
  box(22, 0.5, 0.34, stripeM, 0, 2.2, -9.05); box(0.34, 0.5, 19, stripeM, 9.05, 2.2, 0.2);
  box(22, 0.4, 0.36, baseM, 0, 0.2, -9.0); box(0.36, 0.4, 19, baseM, 9.0, 0.2, 0.2);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.4), new THREE.MeshStandardMaterial({ map: signTex('LUGNUT CUSTOMS', PURPLE, '#ffffff', 1024, 200), roughness: 0.6, emissive: '#ffffff', emissiveIntensity: 0.15 }));
  sign.position.set(0, 4.6, -9.03); sc.add(sign);
  // windows on the side wall
  const glassM = M('#9fd8ff', { roughness: 0.2, metalness: 0.1, emissive: '#6fb8f0', emissiveIntensity: 0.25 });
  [-4, 3].forEach((z) => { box(0.1, 1.5, 2.6, glassM, 9.02, 3.9, z); box(0.16, 0.12, 2.8, baseM, 9.0, 3.1, z); box(0.16, 0.12, 2.8, baseM, 9.0, 4.7, z); });
  // overhead booth lights over the bay
  const lampM = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fffbe8', emissiveIntensity: 1.1 });
  [-1.4, 1.4].forEach((x) => { box(0.3, 0.12, 6.2, lampM, x, 5.6, 0); box(0.04, 0.9, 0.04, baseM, x, 6.1, -2.6); box(0.04, 0.9, 0.04, baseM, x, 6.1, 2.6); });
  // tool chest, a rolling cart, a compressor and a stack of tires
  box(2.2, 1.5, 0.8, M('#e0312b', { roughness: 0.45 }), -4.6, 0.75, -8.4); for (let k = 0; k < 5; k++) box(2.0, 0.04, 0.02, M('#9a1d18'), -4.6, 0.35 + k * 0.26, -7.99);
  box(1.0, 0.9, 0.6, M('#2d6cdf', { roughness: 0.45 }), -6.6, 0.45, -7.6);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.4, 20), M('#ff8a3d', { roughness: 0.45 })); tank.rotation.z = Math.PI / 2; tank.position.set(7.4, 0.62, -7.6); tank.castShadow = true; sc.add(tank);
  for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.21, 10, 22), M('#1d2027', { roughness: 0.9 })); t.rotation.x = Math.PI / 2; t.position.set(7.6, 0.21 + k * 0.4, -4.6); t.castShadow = true; sc.add(t); }
  // paint shelf with a can of every color
  box(4.6, 0.12, 0.7, baseM, 3.2, 1.3, -8.7); box(4.6, 0.12, 0.7, baseM, 3.2, 2.6, -8.7);
  PAINTS.slice(0, 14).forEach((p, i) => { const can = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.38, 14), M(p, { roughness: 0.35 })); can.position.set(1.3 + (i % 7) * 0.62, i < 7 ? 1.55 : 2.85, -8.6); can.castShadow = true; sc.add(can); });
  // wheel rack on the side wall
  RIMS.slice(0, 6).forEach((r, i) => { const g = new THREE.Group(); g.position.set(8.75, 1.4 + Math.floor(i / 3) * 1.5, 6.2 - (i % 3) * 1.25); g.rotation.y = -Math.PI / 2;
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.16, 10, 22), M('#1d2027', { roughness: 0.9 })); g.add(tire);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.12, 18), M(r.tint || '#c9ced6', { roughness: 0.3, metalness: 0.6 })); rim.rotation.x = Math.PI / 2; g.add(rim); sc.add(g); });
  // a scissor lift under the car
  const rails = new THREE.Group(), railM = M('#3a3f4a', { roughness: 0.5, metalness: 0.3 }), padM = M('#ffcf3a');
  [-0.75, 0.75].forEach((x) => { box(0.4, 0.12, 3.6, railM, x, 0.06, 0, rails); box(0.42, 0.03, 0.4, padM, x, 0.135, 1.6, rails); box(0.42, 0.03, 0.4, padM, x, 0.135, -1.6, rails); });
  sc.add(rails); CSIN.rails = rails;
  const legs = new THREE.Group(); [-0.6, 0.6].forEach((x) => { box(0.08, 0.08, 2.6, railM, x - 0.05, 0, 0, legs); box(0.08, 0.08, 2.6, railM, x + 0.05, 0, 0, legs); }); sc.add(legs); CSIN.legs = legs;
  // spray mist
  for (let k = 0; k < 22; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); sp.visible = false; sc.add(sp); CSIN.puffs.push({ sp, life: 0, v: new THREE.Vector3() }); }
  CSIN.scene = sc;
  CSIN.cam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 90);
}
// the build steps the customer asked for, in the order a shop would do them
function csinSteps(j) {
  const d = j.d, fin = FINISHES.find((f) => f.id === d.finish), out = [];
  if (d.paint !== CS_BASE) out.push({ k: 'paint', pose: 'spray', shot: 'side', say: 'painting the body', tag: 'Paint' });
  if (d.finish !== 'gloss') out.push({ k: 'finish', pose: 'wipe', shot: 'front', say: `laying on the ${(fin ? fin.name : d.finish).toLowerCase()} finish`, tag: 'Finish' });
  if (d.rims !== 'stock') out.push({ k: 'rims', pose: 'wheel', shot: 'wheel', say: 'fitting the new wheels', tag: 'Wheels' });
  if (d.spoiler !== 'none') out.push({ k: 'spoiler', pose: 'hood', shot: 'spoiler', say: 'mounting the spoiler', tag: 'Spoiler' });
  if (d.ride !== 'stock') out.push({ k: 'ride', pose: 'under', up: true, shot: 'lift', say: 'setting the ride height', tag: 'Ride' });
  if (!out.length) out.push({ k: 'detail', pose: 'wipe', shot: 'front', say: 'cleaning it up', tag: 'Detail' });
  return out;
}
function csinState() { // where the job is right now: which step, how far into it, what the car looks like
  const j = S.cs && S.cs.job; if (!j) return null;
  const steps = csinSteps(j), t = now(), done = t >= j.end, p = done ? 1 : clamp((t - j.st) / Math.max(1, j.end - j.st), 0, 0.9999);
  // each step takes its share of the time: a big wing takes longer than black wheels
  const w = steps.map((q) => Math.max(15, csPartSecs(q.k, j.d[q.k]))), tot = w.reduce((a, b) => a + b, 0);
  let i = 0, acc = 0; while (i < steps.length - 1 && p * tot >= acc + w[i]) { acc += w[i]; i++; }
  const f = clamp((p * tot - acc) / w[i], 0, 1);
  const look = { paint: CS_BASE, finish: 'gloss', rims: 'stock', spoiler: 'none', ride: 'stock' };
  steps.forEach((s, k) => { if (s.k !== 'detail' && (done || k < i || (k === i && f > 0.55))) look[s.k] = j.d[s.k]; });
  return { j, steps, i, f, p, done, look };
}
async function csinEnter() {
  if (S.level < ORDER_LEVEL || NET.visit || RACE.active) return;
  csinBuild(); closeSheet(); closeModal();
  CSIN.on = true; CSIN.yaw = 0; CSIN.idleT = 9; CSIN.t = 0; CSIN.html = ''; document.body.classList.add('csin');
  if (!CSIN.pos) { CSIN.pos = new THREE.Vector3(-8, 4, 8); CSIN.at = new THREE.Vector3(0, 0.6, 0); }
  csinPanel(true); csinSync();
}
function csinLeave() {
  if (!CSIN.on) return;
  CSIN.on = false; document.body.classList.remove('csin'); const p = $('#csIn'); if (p) p.hidden = true;
  if (CSIN.car) { CSIN.scene.remove(CSIN.car.root); disposeCar(CSIN.car); CSIN.car = null; CSIN.carKey = ''; CSIN.look = ''; }
  if (CSIN.ch) { freeChar(CSIN.ch); CSIN.ch = null; CSIN.chKey = ''; }
}
ACTS.csinBack = () => { AU.click(); csinLeave(); };
ACTS.csinWorker = () => { AU.click(); customsModal(); };
function csinWho() { const j = S.cs && S.cs.job; const id = j ? j.by : csCrew(); return id && id !== 'you' && crewDef(id) ? id : j ? 'you' : null; }
function csinSync() {
  const st = csinState(), j = st && st.j;
  // the car on the lift
  const key = j ? j.st + '|' + j.model : '';
  if (key !== CSIN.carKey) {
    if (CSIN.car) { CSIN.scene.remove(CSIN.car.root); disposeCar(CSIN.car); CSIN.car = null; }
    CSIN.carKey = key; CSIN.look = '';
    if (j) { if (!ASSETS['car:' + j.model]) { CSIN.carKey = ''; need(['car:' + j.model]).then(() => { if (CSIN.on) csinSync(); }); }
      else { CSIN.car = makeCar(j.model, st.look); CSIN.car.root.traverse((m) => { if (m.isMesh) m.castShadow = true; }); CSIN.scene.add(CSIN.car.root); CSIN.look = JSON.stringify(st.look); CSIN.bb = new THREE.Box3().setFromObject(CSIN.car.holder); CSIN.pop = 0; } }
  }
  if (CSIN.car && st) { const lk = JSON.stringify(st.look); if (lk !== CSIN.look) { CSIN.look = lk; styleCar(CSIN.car, st.look); csinPuff(CSIN.car.root.position.clone().setY(0.8), j.d.paint, 10, 1.6); AU.click(); } }
  // the worker
  const who = csinWho(), ck = who || '';
  if (ck !== CSIN.chKey) {
    if (CSIN.ch) { freeChar(CSIN.ch); CSIN.ch = null; }
    CSIN.chKey = ck;
    if (who) { const d = who === 'you' ? null : crewDef(who);
      const ch = makeChar(d ? d.model : 'character-male-a', 2.25, d ? d.color : PURPLE_OF(), d ? lookFor(d) : { hat: 'cap', c: FUTURE_INFO.custom.color });
      ch.noFx = true; if (ch.setTool) ch.setTool(Math.min(1, toolLevel())); ch.obj.position.set(-3.2, 0, 2.6); ch.play('idle'); CSIN.scene.add(ch.obj); CSIN.ch = ch; CSIN.spot = null; }
  }
}
const PURPLE_OF = () => FUTURE_INFO.custom.color;
// where the worker stands for each step, next to the part they're working on
function csinDims() { const bb = CSIN.bb; return bb ? { W: Math.max(0.6, -bb.min.x), L: Math.max(1, bb.max.z), H: Math.max(0.8, bb.max.y) } : { W: 0.9, L: 1.8, H: 1.2 }; }
function csinWheel() { const car = CSIN.car, { W, L } = csinDims(); const w = car && car.wheels.map((q) => q.getWorldPosition(new THREE.Vector3())).filter((q) => q.z > 0).sort((a, b) => a.x - b.x)[0]; return w ? w.setY(0.45) : new THREE.Vector3(-W * 0.9, 0.45, L * 0.6); }
function csinSpot(st) {
  const { W, L } = csinDims();
  if (!CSIN.car) return { p: new THREE.Vector3(-3.4, 0, 2.2), ry: Math.PI * 0.75 };
  if (!st || st.done) return { p: new THREE.Vector3(-W - 0.8, 0, L + 0.3), ry: -Math.PI * 0.75 };
  const s = st.steps[st.i];
  if (s.k === 'paint') return { p: new THREE.Vector3(-W - 1.15, 0, L * 0.5), ry: Math.PI * 0.6 };
  if (s.k === 'rims') { const w = csinWheel(); return { p: new THREE.Vector3(w.x - 0.62, 0, w.z - 0.55), ry: Math.PI * 0.32 }; }
  if (s.k === 'spoiler') return { p: new THREE.Vector3(W * 0.35, 0, -L - 0.5), ry: 0 };
  if (s.k === 'ride') return { p: new THREE.Vector3(-W * 0.15, 0, 0.1), ry: Math.PI / 2 };
  return { p: new THREE.Vector3(-W - 0.5, 0, -L * 0.3), ry: Math.PI / 2 };
}
// where the camera looks from for each step, in the car's frame (front is +z, the open side of the shop is -x)
function csinShot(st, wide) {
  const { W, L, H } = csinDims(), tall = innerWidth / innerHeight < 0.8, f = tall ? 1.4 : 1, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const s = st && !st.done ? st.steps[st.i] : null;
  if (!CSIN.car) return [V(0, 0.8, -2), V(-8.5 * f, 5.2, 8.5 * f)];
  if (wide || !s) return [V(0, H * 0.45, 0), V((-W - 4.6) * f, H + 2.6, (L + 3.6) * f)];
  if (s.k === 'paint') return [V(-W * 0.6, H * 0.5, L * 0.1), V((-W - 3.6) * f, H + 1.4, (-L - 1.6) * f)];
  if (s.k === 'rims') { const w = csinWheel(); return [V(w.x - 0.25, 0.55, w.z - 0.1), V(w.x - 2.4 * f, 1.35, w.z + 2.1 * f)]; }
  if (s.k === 'spoiler') return [V(0, H * 0.85, -L * 0.75), V((-W - 2.2) * f, H + 1.7, (-L - 2.4) * f)];
  if (s.k === 'ride') return [V(0, 1.0, 0), V((-W - 4.2) * f, 1.1, 1.8 * f)];
  return [V(-W * 0.6, H * 0.55, -L * 0.2), V((-W - 2.8) * f, H + 1.1, (L + 2.4) * f)];
}
function csinPuff(at, col, n, sp) {
  for (let k = 0; k < n; k++) { const q = CSIN.puffs.find((x) => x.life <= 0); if (!q) return;
    q.life = 1; q.sp.visible = true; q.sp.material.color.set(col || '#ffffff'); q.sp.position.copy(at).add(new THREE.Vector3(rand(-0.3, 0.3), rand(-0.2, 0.3), rand(-0.3, 0.3)));
    q.v.set(rand(-1, 1) * sp * 0.4, rand(0.1, 0.6), rand(-1, 1) * sp * 0.4); q.sp.scale.setScalar(0.3); }
}
const _cv = new THREE.Vector3(), _cl = new THREE.Vector3();
function csinTick(dt) {
  CSIN.t += dt; csinSync();
  const st = csinState(), car = CSIN.car, ch = CSIN.ch;
  // the lift raises the car for the ride-height step
  const s = st && !st.done ? st.steps[st.i] : null, upNow = !!(s && s.up);
  CSIN.lift = lerp(CSIN.lift, upNow ? 1.25 : 0, 1 - Math.pow(0.08, dt));
  CSIN.rails.position.y = CSIN.lift; CSIN.legs.position.y = CSIN.lift * 0.5; CSIN.legs.rotation.x = 0; CSIN.legs.scale.y = 1; CSIN.legs.children.forEach((a, k) => { a.rotation.x = (k % 2 ? -1 : 1) * Math.asin(clamp(CSIN.lift / 2.6, 0, 0.6)); });
  if (car) { car.root.position.y = CSIN.lift + 0.15; if (CSIN.pop !== undefined && CSIN.pop < 1) { CSIN.pop = Math.min(1, CSIN.pop + dt * 3); car.root.scale.setScalar(0.88 + 0.12 * Math.sin(CSIN.pop * Math.PI / 2)); } }
  // the worker walks to the part, then gets to work on it
  if (ch) {
    const key = st ? (st.done ? 'done' : st.i + '|' + s.k) : 'idle';
    if (key !== CSIN.stage || !CSIN.spot) { CSIN.stage = key; CSIN.spot = csinSpot(st); CSIN.working = false; }
    const sp = CSIN.spot, d = _cv.copy(sp.p).sub(ch.obj.position).setY(0), dist = d.length();
    if (dist > 0.08) { ch.play('walk'); const step = Math.min(dist, dt * 1.9); ch.obj.position.addScaledVector(d.normalize(), step); ch.obj.rotation.y = lerpAngle(ch.obj.rotation.y, Math.atan2(d.x, d.z), 1 - Math.pow(0.001, dt)); CSIN.working = false; }
    else {
      ch.obj.rotation.y = lerpAngle(ch.obj.rotation.y, sp.ry, 1 - Math.pow(0.01, dt));
      if (!CSIN.working) { CSIN.working = true;
        if (s) { ch.jobKind = s.pose; ch.workUp = !!s.up; ch.work.swing = s.pose === 'wheel' || s.pose === 'hood' || s.up ? 1 : 0; ch.cur = ''; ch.play('interact-right'); }
        else if (st && st.done) { ch.workUp = false; ch.play('emote-yes'); }
        else ch.play('idle'); }
    }
    // paint mist from the spray gun
    if (s && s.k === 'paint' && CSIN.working && Math.random() < dt * 14) { const hp = (ch.hand || ch.obj).getWorldPosition(new THREE.Vector3()); csinPuff(hp.add(new THREE.Vector3(0.35, 0, 0)), st.j.d.paint, 1, 1.2); }
    if (s && s.k === 'finish' && CSIN.working && Math.random() < dt * 3) { const hp = (ch.hand || ch.obj).getWorldPosition(new THREE.Vector3()); csinPuff(hp, '#ffffff', 1, 0.5); }
  }
  for (const q of CSIN.puffs) { if (q.life <= 0) continue; q.life -= dt * 0.9; q.sp.position.addScaledVector(q.v, dt); q.v.multiplyScalar(1 - dt * 1.5); q.sp.scale.setScalar(0.3 + (1 - q.life) * 0.9); q.sp.material.opacity = Math.max(0, q.life) * 0.55; if (q.life <= 0) q.sp.visible = false; }
  // camera: a close look at the part being worked on, with a step back now and then to see the shop
  const P = csinPanelH(), W = innerWidth, H = innerHeight;
  CSIN.cam.aspect = W / (H + P); CSIN.cam.setViewOffset(W, H + P, 0, P, W, H); CSIN.cam.updateProjectionMatrix();
  const wide = !s || !CSIN.working || (CSIN.t % 12) >= 8.5;
  const [look, eye] = csinShot(st, wide); look.y += CSIN.lift * (s && s.up ? 0.3 : 1); eye.y += s && s.up ? 0 : CSIN.lift * 0.6;
  if (!CSIN.drag) { CSIN.idleT += dt; if (CSIN.idleT > 6) CSIN.yaw *= Math.pow(0.6, dt); }
  const rel = eye.sub(look); rel.applyAxisAngle(THREE.Object3D.DEFAULT_UP, CSIN.yaw + (wide ? Math.sin(CSIN.t * 0.15) * 0.25 : 0));
  _cv.copy(look).add(rel); _cl.copy(look);
  const kk = 1 - Math.pow(0.04, dt); CSIN.pos.lerp(_cv, kk); CSIN.at.lerp(_cl, kk);
  CSIN.cam.position.copy(CSIN.pos); CSIN.cam.lookAt(CSIN.at);
  if ((CSIN.pt = (CSIN.pt || 0) + dt) > 0.4) { CSIN.pt = 0; csinPanel(); }
}
function csinPanelH() { const p = $('#csIn'); return p && !p.hidden ? Math.min(innerHeight * 0.45, p.offsetHeight + 16) : 0; }
function csinPanel(force) {
  let p = $('#csIn'); if (!p) { p = document.createElement('div'); p.id = 'csIn'; $('#app').appendChild(p); }
  const st = csinState(), w = csCrew(), t = now();
  const who = (id) => (id && id !== 'you' && crewDef(id) ? esc(csFirst(id)) : 'You');
  let head, line = '', bar = '', acts = '';
  if (st) { const j = st.j, name = `${esc(j.who)}'s ${carNameFor(j.model)}`;
    if (st.done) { head = `${name} is done`; line = `Match ${j.sc}%. Hand it over to get paid.`; acts = `<button class="btn sm gold" data-act="csCollect">Collect $${fmt(csPay(j))}</button>`; }
    else { const s = st.steps[st.i]; head = `Building ${name}`; line = `${who(j.by)} ${j.by && j.by !== 'you' && crewDef(j.by) ? 'is' : 'are'} ${s.say} · ready in ${fmtT((j.end - t) / 1000)}`; }
    bar = `<div class="csSteps">${st.steps.map((s, k) => `<span class="${st.done || k < st.i ? 'ok' : k === st.i ? 'now' : ''}">${s.k === 'paint' ? `<i style="background:${esc(j.d.paint)}"></i>` : ''}${s.tag}</span>`).join('')}</div><div class="csBar"><i style="width:${Math.round(st.p * 100)}%"></i></div>`;
  } else if (S.order) { head = `${esc(S.order.who)} is waiting out front`; line = w ? `${esc(csFirst(w))} will bring it in shortly, or you can build it yourself.` : 'Build it yourself to bring it in, or put a worker in the shop.'; acts = `<button class="btn sm" data-act="csDesign">Build it</button>`; }
  else { head = 'The shop is empty'; line = `The next custom order pulls up in about ${fmtT(Math.max(20, ((S.orderNext || 0) - t) / 1000))}.`; }
  const html = `<div class="csTop"><b>Lugnut Customs</b><button class="btn ghost sm" data-act="csinBack">Back</button></div><div class="csHead">${head}</div><div class="csLine">${line}</div>${bar}<div class="acts">${acts}<button class="btn ghost sm" data-act="csinWorker">${w ? 'Worker: ' + esc(csFirst(w)) : 'Pick a worker'}</button></div>`;
  if (html !== CSIN.html || force) { CSIN.html = html; p.innerHTML = html; bindActions(p); }
  p.hidden = !CSIN.on;
}
canvas.addEventListener('pointerdown', (e) => { if (!csinOn()) return; e.stopImmediatePropagation(); try { canvas.setPointerCapture(e.pointerId); } catch (_) {} CSIN.drag = { x: e.clientX, y0: CSIN.yaw }; CSIN.idleT = 0; }, { capture: true });
canvas.addEventListener('pointermove', (e) => { if (!csinOn() || !CSIN.drag) return; e.stopImmediatePropagation(); CSIN.yaw = clamp(CSIN.drag.y0 - (e.clientX - CSIN.drag.x) * 0.01, -1.4, 1.4); CSIN.idleT = 0; }, { capture: true });
const csinUp = (e) => { if (!CSIN.drag) return; CSIN.drag = null; if (csinOn()) e.stopImmediatePropagation(); };
canvas.addEventListener('pointerup', csinUp, { capture: true }); canvas.addEventListener('pointercancel', csinUp, { capture: true });
canvas.addEventListener('wheel', (e) => { if (csinOn()) e.stopImmediatePropagation(); }, { capture: true });
/* ---- worker close-up: tap a worker and the camera moves in, then cuts to them alone in a lit room with their staff ID */
const IDV = { on: false, id: null, scene: null, cam: null, ch: null, t: 0, yaw: 0, drag: null, html: '', idleT: 0, emoteT: 4, peek: null, say: '' };
const idvOn = () => IDV.on && !RACE.active && !MG.active && !UI.view && !NET.visit;
function idvBuild() {
  if (IDV.scene) return;
  const sc = new THREE.Scene(); sc.background = new THREE.Color('#1c2335'); sc.fog = new THREE.Fog('#1c2335', 12, 28);
  sc.environment = scene.environment; sc.environmentIntensity = 0.4;
  sc.add(new THREE.HemisphereLight('#f4f6ff', '#3a3550', 1.0));
  const key = new THREE.DirectionalLight('#fff3df', 2.2); key.position.set(-3, 8, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 5, bottom: -2, near: 1, far: 24 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.03; sc.add(key);
  const rim = new THREE.PointLight('#7fb0ff', 14, 10); rim.position.set(2.6, 3.4, -1.6); sc.add(rim);
  const warm = new THREE.PointLight('#ffb36b', 6, 10); warm.position.set(3, 2, 4); sc.add(warm);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), M('#2a3246')); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, 0.12, 48), M('#ece6d4', { roughness: 0.5 })); disc.position.y = 0.06; disc.receiveShadow = true; sc.add(disc);
  IDV.ringM = new THREE.MeshStandardMaterial({ color: '#ffcf3a', emissive: '#ffcf3a', emissiveIntensity: 0.9 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.045, 8, 64), IDV.ringM); ring.rotation.x = Math.PI / 2; ring.position.y = 0.125; sc.add(ring);
  // back wall with a height chart, like the wall behind an ID photo
  const chart = canvasTex(512, 1024, (g, w, h) => {
    g.fillStyle = '#d7dae4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a90a4'; g.fillStyle = '#5b6176'; g.font = 'bold 34px sans-serif';
    const ft = h / 15.3; // the wall is about 15 feet tall next to a 6 foot worker
    const y0 = h - h * 0.12 / 4.6; // the chart starts at the top of the stand the worker is on
    for (let k = 0; k <= 30; k++) { const y = y0 - k * ft / 2, big = k % 2 === 0; g.lineWidth = big ? 5 : 2;
      g.beginPath(); g.moveTo(0, y); g.lineTo(big ? 110 : 55, y); g.stroke(); g.beginPath(); g.moveTo(w, y); g.lineTo(w - (big ? 110 : 55), y); g.stroke();
      if (big && k) g.fillText(String(k / 2) + 'ft', 120, y + 11); }
  });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 4.6), M('#ffffff', { map: chart, roughness: 0.9 })); wall.position.set(0, 2.3, -1.9); wall.receiveShadow = true; sc.add(wall);
  const side = M('#323b52');
  [-1, 1].forEach((s) => { const p = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.6, 0.2), side); p.position.set(s * 3.1, 2.3, -1.95); p.receiveShadow = true; sc.add(p); });
  IDV.signM = new THREE.MeshStandardMaterial({ roughness: 0.6, emissive: '#ffffff', emissiveIntensity: 0.12 });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.7), IDV.signM); sign.position.set(0, 4.95, -1.88); sc.add(sign);
  // two lamps on stands, pointed at the worker
  const lampM = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fff3cf', emissiveIntensity: 1.4 }), poleM = M('#1f2633', { roughness: 0.5 });
  [-1, 1].forEach((s) => { const g = new THREE.Group(); g.position.set(s * 2.3, 0, 1.6);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 8), poleM); pole.position.y = 1.3; g.add(pole);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.16, 0.36, 16, 1, true), poleM); head.position.y = 2.7; head.rotation.x = Math.PI / 2; head.rotation.z = 0; g.add(head);
    const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.26, 16), lampM); bulb.position.set(0, 2.7, -0.17); bulb.rotation.y = Math.PI; g.add(bulb);
    g.lookAt(0, 0, 0); g.rotation.x = 0; sc.add(g); });
  IDV.scene = sc;
  IDV.cam = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.1, 60);
}
function idvSign() {
  const b = cleanBrand(S.brand), key = b.name + '|' + (STAFF_TYPES[crewDef(IDV.id).type] || {}).color;
  if (IDV.signKey === key) return; IDV.signKey = key;
  if (IDV.signM.map) IDV.signM.map.dispose();
  IDV.signM.map = signTex((b.name + ' staff').toUpperCase().slice(0, 28), STAFF_TYPES[crewDef(IDV.id).type].color || '#2d6cdf', '#ffffff', 1024, 200); IDV.signM.needsUpdate = true;
}
function idvSetChar() {
  if (IDV.ch) { freeChar(IDV.ch); IDV.ch = null; }
  const d = crewDef(IDV.id); if (!d) return;
  const ch = makeChar(d.model, 2.25, d.color, lookFor(d)); ch.noFx = true; if (ch.setTool) ch.setTool(toolLevel());
  ch.obj.position.set(0, 0.12, 0); ch.obj.rotation.y = 0; ch.play('emote-yes'); setTimeout(() => { if (IDV.ch === ch) ch.play('idle'); }, 1500); IDV.scene.add(ch.obj); IDV.ch = ch;
  IDV.yaw = 0.35; IDV.emoteT = 6; IDV.ringM.color.set(wTier(d).col); IDV.ringM.emissive.set(wTier(d).col); idvSign();
}
function idvOpen(id) {
  if (!S.crew.includes(id) || !crewDef(id) || RACE.active || MG.active) return;
  if (UI.view) closeSheet(); if (!$('#modal').hidden) closeModal();
  if (CSIN.on) csinLeave();
  idvBuild(); IDV.id = id; IDV.on = true; IDV.t = 0; IDV.peek = null; idvSetChar();
  document.body.classList.add('idv'); IDV.html = ''; idvPanel(true);
}
function idvLeave() {
  if (!IDV.on) return;
  IDV.on = false; document.body.classList.remove('idv'); const p = $('#idvCard'); if (p) p.hidden = true;
  if (IDV.ch) { freeChar(IDV.ch); IDV.ch = null; }
  const ch = crewChars[IDV.id]; if (ch && ch.obj.visible) camFocus(ch.obj.position.clone(), 1.6);
}
ACTS.idvBack = () => { AU.click(); idvLeave(); };
ACTS.idvCard = () => { AU.click(); const id = IDV.id; idvLeave(); staffPick = id; staffModal('crew'); };
ACTS.idvSee = (id) => { AU.click(); idvOpen(id || staffPick); };
ACTS.idvStep = (dir) => { const i = S.crew.indexOf(IDV.id), n = S.crew.length; if (n < 2) return; AU.click(); IDV.id = S.crew[(i + (Number(dir) || 1) + n) % n]; IDV.say = ''; idvSetChar(); IDV.html = ''; idvPanel(true); };
// career totals, kept with each worker in the save
function wCar(id) { const w = S.staff && S.staff[id]; if (!w) return null; return w.car || (w.car = { j: 0, h: 0, m: 0, c: 0, r: 0, rw: 0, t: 0 }); }
const jobHelpers = (j) => [...new Set([...(j.hd || []), ...(j.helpers || [])])].filter((h) => h !== j.crew && S.crew.includes(h));
function wCarAdd(id, k, n = 1) { const c = id && id !== 'you' ? wCar(id) : null; if (c) c[k] = (c[k] || 0) + n; }
function cleanCareer(x) { const o = { j: 0, h: 0, m: 0, c: 0, r: 0, rw: 0, t: 0 }; if (x && typeof x === 'object') for (const k in o) o[k] = Math.max(0, Math.floor(Number(x[k]) || 0)); o.rw = Math.min(o.rw, o.r); return o; }
const idNum = (id) => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 'LL-' + String(h % 90000 + 10000); };
function idvPanelH() { const p = $('#idvCard'); return p && !p.hidden ? Math.min(innerHeight * 0.6, p.offsetHeight + 16) : 0; }
function idvPanel(force) {
  let p = $('#idvCard'); if (!p) { p = document.createElement('div'); p.id = 'idvCard'; $('#app').appendChild(p); }
  const id = IDV.id, d = crewDef(id); if (!d) { idvLeave(); return; }
  const c = wCar(id) || cleanCareer(null), T = STAFF_TYPES[d.type], tier = wTier(d), main = T.stat;
  const days = Math.max(0, Math.floor((now() - (d.since || now())) / 86400000));
  const bars = STAT_KEYS.filter((k) => k !== 'scout' || d.type === 'desk').map((k) => { const v = d.st[k] || 0;
    return `<div class="ivSt ${k === main ? 'main' : ''}"><span>${STAT_NAMES[k]}</span><i><b style="width:${v}%"></b></i><em>${v}<small>${gradeOf(v)}</small></em></div>`; }).join('');
  const bd = bodyOf(d);
  const facts = [['Height', ftIn(bd.ht)], ['Weight', `${fmt(bd.wt)} lb`], ['Jobs done', fmt(c.j)], ['Jobs helped', fmt(c.h)], ['Money made', '$' + fmt(c.m)], ['Custom builds', fmt(c.c)],
    d.type === 'racer' || c.r ? ['Races won', `${fmt(c.rw)} of ${fmt(c.r)}`] : null, ['Road trips', fmt(c.t)],
    ['Days on crew', days >= 1 ? fmt(days) : `${Math.max(1, Math.floor((now() - (d.since || now())) / 3600000))} hr`], ['Wage', d.loaf ? '$100 a month' : d.free ? 'Profit share' : `$${fmt(d.wage)} a day`]].filter(Boolean);
  const [act, ac] = crewActivity(id), n = S.crew.length;
  const html = `<div class="ivTop" style="--ic:${T.color || d.color}"><span>${esc(cleanBrand(S.brand).name)}</span><span>STAFF ID · ${idNum(id)}</span></div>
    <div class="ivHead"><div><b>${d.leg ? '★ ' : ''}${esc(d.name)}</b><small>${tierTag(d)} ${esc(T.name)} · main skill ${gradeOf(d.st[main] || 0)}</small></div>${n > 1 ? `<span class="ivNav"><button class="btn ghost sm" data-act="idvStep" data-a="-1" aria-label="Previous worker">‹</button><button class="btn ghost sm" data-act="idvStep" data-a="1" aria-label="Next worker">›</button></span>` : ''}</div>
    <div class="ivNow"><span class="actTag" style="--ac:${ac}">${esc(act === 'Nothing' ? 'Free right now' : act)}</span>${d.perk !== 'none' && d.v ? `<small class="perk">+${Math.round(d.v * 100)}% ${PERK_TXT[d.perk]}</small>` : ''}</div>
    <div class="ivStats">${bars}</div>
    <div class="ivCar">${facts.map(([k, v]) => `<span><small>${k}</small><b>${v}</b></span>`).join('')}</div>
    ${d.fact ? `<p class="bio">"${esc(d.fact)}"</p>` : ''}
    <div class="acts"><button class="btn ghost sm" data-act="idvBack">Back to the shop</button><button class="btn sm" data-act="idvCard">Jobs and options</button></div>`;
  p.style.setProperty('--rc', tier.col);
  if (html !== IDV.html || force) { IDV.html = html; p.innerHTML = html; bindActions(p); }
  p.hidden = !IDV.on;
}
const _iv = new THREE.Vector3();
function idvTick(dt) {
  IDV.t += dt; const ch = IDV.ch; if (!ch || !S.crew.includes(IDV.id)) { idvLeave(); return; }
  if (!IDV.drag) { IDV.idleT += dt; if (IDV.idleT > 4) IDV.yaw = lerpAngle(IDV.yaw, 0.35 + Math.sin(IDV.t * 0.35) * 0.35, 1 - Math.pow(0.5, dt)); }
  ch.obj.rotation.y = IDV.yaw;
  IDV.emoteT -= dt; if (IDV.emoteT <= 0) { IDV.emoteT = rand(7, 12); ch.play('emote-yes'); setTimeout(() => { if (IDV.ch === ch) ch.play('idle'); }, 1500); }
  const P = idvPanelH(), W = innerWidth, H = innerHeight;
  IDV.cam.aspect = W / (H + P); IDV.cam.setViewOffset(W, H + P, 0, P, W, H); IDV.cam.updateProjectionMatrix();
  // a slow push in from wide to a full-length portrait
  // fit the whole worker in the space above the card, whatever the screen shape
  const fh = Math.max(2.5, (ch.s0 || 1) * 1.67 + 0.55), tn = 2 * Math.tan(THREE.MathUtils.degToRad(16)), vis = Math.max(140, H - P), fullH = fh * (H + P) / vis;
  const dist = Math.max(fullH / tn, 1.9 / (tn * W / (H + P))) * (1 + 0.5 * Math.exp(-IDV.t * 2.2));
  IDV.cam.position.set(Math.sin(-0.08) * dist, fh * 0.54 + 0.4 * Math.exp(-IDV.t * 2.2), dist); IDV.cam.lookAt(_iv.set(0, fh * 0.42, 0));
  if ((IDV.pt = (IDV.pt || 0) + dt) > 0.5) { IDV.pt = 0; idvPanel(); }
}
canvas.addEventListener('pointerdown', (e) => { if (!idvOn()) return; e.stopImmediatePropagation(); try { canvas.setPointerCapture(e.pointerId); } catch (_) {} IDV.drag = { x: e.clientX, y0: IDV.yaw, moved: false }; IDV.idleT = 0; }, { capture: true });
canvas.addEventListener('pointermove', (e) => { if (!idvOn() || !IDV.drag) return; e.stopImmediatePropagation(); if (Math.abs(e.clientX - IDV.drag.x) > 6) IDV.drag.moved = true; IDV.yaw = IDV.drag.y0 + (e.clientX - IDV.drag.x) * 0.012; IDV.idleT = 0; }, { capture: true });
const idvUp = (e) => { if (!IDV.drag) return; const tap = !IDV.drag.moved; IDV.drag = null; if (!idvOn()) return; e.stopImmediatePropagation(); if (tap && IDV.ch && e.type === 'pointerup') { IDV.ch.play('emote-yes'); IDV.emoteT = 6; AU.click(); setTimeout(() => { if (IDV.ch) IDV.ch.play('idle'); }, 1500); } };
canvas.addEventListener('pointerup', idvUp, { capture: true }); canvas.addEventListener('pointercancel', idvUp, { capture: true });
canvas.addEventListener('wheel', (e) => { if (idvOn()) e.stopImmediatePropagation(); }, { capture: true });
function csAssign(id, quiet) {
  const old = csCrew();
  if (!id || id === old) S.cs.crew = null;
  else {
    const d = crewDef(id); if (!S.crew.includes(id) || !d || d.type === 'desk' || d.loaf) return false;
    takeCrew(id); const b = crewBusy(id);
    if (b === 'bay') { if (!quiet) { toast(`${csFirst(id)} is in the middle of a job. Try again when it's done.`, 'bad'); AU.error(); } return false; }
    if (b === 'trip') { if (!quiet) { toast(`${csFirst(id)} is on a road trip`, 'bad'); AU.error(); } return false; }
    if (S.twirl === id) { S.twirl = null; if (crewChars[id]) endGag2(crewChars[id]); }
    if (pbOf(id) >= 0) S.cs.pb[pbOf(id)].crew = null;
    if (bsOf(id)) S.build.crew = null;
    S.cs.crew = id; const bi = bayOf(id); if (bi >= 0) S.bays[bi].crew = null;
    if (S.autoSort) autoAssign(true);
  }
  if (old && old !== S.cs.crew && crewChars[old]) sendCrewHome(old);
  if (S.cs.crew && S.cs.crew !== old && crewChars[S.cs.crew]) sendCrewHome(S.cs.crew);
  if (S.order) syncOrderCar();
  if (!quiet) AU.click(); if (!quiet) toast(S.cs.crew ? `${csFirst(S.cs.crew)} is working the custom shop now` : old ? `${csFirst(old)} is back in the main shop` : 'Nobody is in the custom shop', 'good');
  saveSoon(); return true;
}
ACTS.csSet = (a) => { const [id, from] = String(a).split('|'); csAssign(id); if (from === 'staff') staffModal('crew'); else if (from === 'order') { closeModal(); renderSheet(); } else customsModal(); };
/* ------------------------------------------------------------------ convoys (team goals)
   Start one from the board (Trips > Convoys) and share its code. Everyone who helps gets the reward.
   Shared progress lives in the page's database: convoys/<code> and convoys/<code>/parts/<player>.
   Without the database (or offline) a convoy still runs solo. */
const cvTpl = (id) => CONVOYS.find((t) => t.id === id);
const CV = { totals: {}, roster: {}, subs: {}, pushing: {}, again: {} };
function cvCodeNew() { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let c = ''; for (let i = 0; i < 6; i++) c += A[randi(0, A.length - 1)]; return c; }
function cvOffers() { // the same three offers for everyone on a given day: one build, one repair, one custom
  let h = 0; for (const ch of todayStr()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return ['build', 'repair', 'custom'].map((k) => { const pool = CONVOYS.filter((t) => t.kind === k); h = (h * 1103515245 + 12345) >>> 0; return pool[(h >>> 8) % pool.length]; });
}
const cvTotal = (x) => Math.max(x.mine, CV.totals[x.code] || 0);
const cvFull = (x) => cvTotal(x) >= cvTpl(x.id).goal;
const cvLive = (x) => !x.claimed && now() < x.end && !cvFull(x);
function cvReady() { return S && S.cv ? S.cv.list.filter((x) => !x.claimed && cvFull(x)).length + (NET.ready ? (S.cvInv || []).length : 0) : 0; }
function cvPerkText(p) { return p.car ? `a free ${carDef(p.car).name}` : p.gems ? `${p.gems} gems` : p.part ? `the ${BLACK_MARKET[p.part].name} part` : ''; }
function cvRefresh() { refreshNavDots(); if (UI.view && UI.view.title === 'Road Trips' && UI.view.tab === 'convoy' && !UI.pressing) renderSheet(); }
function cvWatch(x) {
  if (!NET.ready || CV.subs[x.code] || x.solo) return;
  try {
    CV.subs[x.code] = NET.db.collection(`convoys/${x.code}/parts`).onSnapshot((snap) => {
      let total = 0; const parts = [];
      snap.docs.forEach((d) => { const v = d.data(); const n = clamp(Math.floor(Number(v && v.n) || 0), 0, 99999); total += n; parts.push({ uid: d.id, n }); });
      const was = cvFull(x); CV.totals[x.code] = total; CV.roster[x.code] = parts.sort((a, b) => b.n - a.n);
      resolveNames(parts.map((q) => q.uid));
      if (!was && cvFull(x) && !x.claimed && GFX.booted) cvFilled(x);
      cvRefresh();
    }, () => { delete CV.subs[x.code]; });
  } catch (e) { /* bad path or no db */ }
}
async function cvPush(x) {
  if (!NET.ready || x.solo) return;
  if (CV.pushing[x.code]) { CV.again[x.code] = true; return; }
  CV.pushing[x.code] = true;
  try { await NET.db.doc(`convoys/${x.code}/parts/${NET.me}`).set({ n: x.mine, at: now() }); } catch (e) { /* kept locally; pushed again next time */ }
  CV.pushing[x.code] = false;
  if (CV.again[x.code]) { CV.again[x.code] = false; cvPush(x); }
}
function cvFilled(x) {
  const t = cvTpl(x.id); AU.levelUp(); confetti(40);
  toast(`${t.who} convoy is full! Collect your reward in Trips, Convoys.`, 'good');
}
function cvAdd(x, n) {
  const was = cvFull(x); x.mine += n; cvPush(x); saveSoon();
  if (!was && cvFull(x)) cvFilled(x);
  cvRefresh();
}
function cvOnJob() {
  for (const x of S.cv.list) if (cvTpl(x.id).kind === 'repair' && cvLive(x)) { cvAdd(x, 1); floatText(new THREE.Vector3(0, 3.6, BAY_Z), `+1 ${cvTpl(x.id).who}`, '#5fd4ff'); }
}
function cvRow(x) {
  const t = cvTpl(x.id), total = cvTotal(x), full = total >= t.goal, ended = !full && now() >= x.end;
  const left = Math.max(0, (x.end - now()) / 1000);
  const team = (CV.roster[x.code] || []).slice(); if (!team.some((q) => q.uid === NET.me)) team.push({ uid: NET.me, n: x.mine });
  const roster = team.sort((a, b) => b.n - a.n).slice(0, 6).map((q) => `${esc(q.uid === NET.me ? 'You' : nameOf(q.uid))} ${q.n}`).join(' · ');
  let act = '';
  if (x.claimed) act = `<span class="tag">Collected</span>`;
  else if (full) act = `<button class="btn sm gold" data-act="cvClaim" data-a="${x.code}">Collect</button>`;
  else if (ended) act = `<button class="btn sm ghost" data-act="cvDrop" data-a="${x.code}">Remove</button>`;
  else if (t.kind === 'build') act = `<button class="btn sm" data-act="cvSend" data-a="${x.code}">Send a car</button>`;
  else if (t.kind === 'custom') act = S.order && S.order.cv === x.code ? `<button class="btn sm" data-act="cvBuild" data-a="${x.code}">Build it</button>` : `<span class="tag">Cars arrive out front</span>`;
  const how = t.kind === 'build' ? `Send: ${[...new Set(t.models)].map((m) => carNameFor(m)).join(', ')}. You get 80% of each car's dealer price back.` : t.kind === 'repair' ? 'Every bay job you finish counts.' : `Their cars pull up out front now and then. Build "${ORDERS[t.order].text}" Parts are free.`;
  return `<div class="row ${full && !x.claimed ? 'sel' : ''}"><span class="ic">${ICON.car}</span><span class="mid"><b>${esc(t.who)}</b><small>${full ? `<b class="cvDone">Full! Tap Collect for your reward</b>` : ended ? 'Time ran out' : `${total} of ${t.goal} · ${t.goal - total} more needed · ${fmtT(left)} left`}</small>
    <div class="progress"><b style="width:${clamp((total / t.goal) * 100, 0, 100)}%"></b></div>
    <small class="cvPay">Pays everyone $${fmt(Math.round(t.coins * moneyMult()))} + ${esc(cvPerkText(t.perk))}</small>
    ${full ? '' : `<small>${esc(how)}</small>`}${!x.solo && NET.ready ? `<small>Sent so far: ${roster}</small>` : ''}
    ${!x.claimed && !ended && !full && NET.ready && !x.solo ? `<small>Code <b class="cvcode">${x.code}</b> <button class="btn sm ghost" data-act="cvInvite" data-a="${x.code}">Invite friends</button> <button class="btn sm ghost" data-act="chatCv" data-a="${x.code}">Chat</button></small>` : ''}</span>
    <span class="end">${act}</span></div>`;
}
function cvView() {
  if (S.cv.seen !== todayStr()) { S.cv.seen = todayStr(); saveSoon(); setTimeout(refreshNavDots, 0); }
  const mine = S.cv.list.filter((x) => !x.claimed);
  const running = cvOwnRunning();
  const offers = cvOffers();
  const offer = (t) => {
    const lock = cvLevel(t) > S.level, have = mine.some((x) => x.id === t.id && cvLive(x));
    const what = t.kind === 'build' ? `${t.goal} vehicles (${[...new Set(t.models)].map((m) => carNameFor(m)).join(', ')})` : t.kind === 'repair' ? `${t.goal} bay jobs` : `${t.goal} custom ${carNameFor(ORDERS[t.order].model)}s`;
    return `<div class="row ${lock ? 'lock' : ''}"><span class="ic">${ICON.car}</span><span class="mid"><b>${esc(t.who)}</b>${lock ? `<small>Opens at level ${cvLevel(t)}</small>` : `<small>${esc(t.ask)}: ${what} in ${t.days === 1 ? '1 day' : t.days + ' days'}</small><small>Pays $${fmt(t.coins)} + ${esc(cvPerkText(t.perk))}</small>`}</span>
      <span class="end">${lock ? `<span class="tag t">Lv ${cvLevel(t)}</span>` : have ? `<span class="tag">Running</span>` : running ? `<span class="tag">1 at a time</span>` : `<button class="btn sm red" data-act="cvStart" data-a="${t.id}">Start</button>`}</span></div>`;
  };
  const inv = (S.cvInv || []).filter((x) => !S.cv.list.some((c) => c.code === x.code));
  if (inv.length) resolveNames(inv.map((x) => x.from));
  const invHtml = inv.length && NET.ready ? `<div class="sec">Invites</div><div class="list">${inv.map((x) => `<div class="row sel"><span class="ic">${ICON.flag}</span><span class="mid"><b>${esc(nameOf(x.from))} wants your help</b><small>Convoy code ${x.code}</small></span><span class="end"><button class="btn sm gold" data-act="cvAccept" data-a="${x.code}">Join</button><button class="btn sm ghost" data-act="cvDecline" data-a="${x.code}">No thanks</button></span></div>`).join('')}</div>` : '';
  return `${invHtml}${mine.length ? `<div class="sec">Your convoys</div><div class="list">${mine.map(cvRow).join('')}</div>` : ''}
  <div class="sec">Convoy board · today</div>
  <p class="note">Big jobs with a deadline. You can run one convoy of your own at a time${NET.ready ? ', and join as many of your friends\' convoys as you like. When a convoy fills up, everyone on the team collects the same reward' : ''}.</p>
  <div class="list">${[...offers].sort((a, b) => (cvLevel(a) > S.level) - (cvLevel(b) > S.level) || (cvLevel(a) > S.level ? cvLevel(a) - cvLevel(b) : 0)).map(offer).join('')}</div>
  ${NET.ready ? `<div class="sec">Team up</div><button class="btn wide ghost" data-act="cvJoinAsk">Join a friend's convoy with a code</button>` : ''}`;
}
// you start one convoy at a time; convoys you joined from a friend's code don't count
const cvOwnRunning = () => S.cv.list.filter((x) => x.owner !== false && !x.claimed && (now() < x.end || cvFull(x))).length;
ACTS.cvStart = async (id) => {
  const t = cvTpl(id); if (!t || cvLevel(t) > S.level) return;
  if (cvOwnRunning()) { toast('Finish or collect your convoy first. You can start one at a time, and still join friends\' convoys.', 'bad'); AU.error(); return; }
  const x = { code: cvCodeNew(), id, start: now(), end: now() + t.days * 86400000, mine: 0, claimed: false, owner: true };
  if (NET.ready) {
    try { await NET.db.doc(`convoys/${x.code}`).set({ id, start: x.start, end: x.end, by: NET.me }); } catch (e) { x.solo = true; }
  } else x.solo = true;
  S.cv.list.push(x); saveSoon(); AU.buy(); cvWatch(x); cvRefresh();
  toast(`${t.who} convoy started!`, 'good');
};
// invite a friend straight from the game: it rides on your shared garage card, like a helping hand
ACTS.cvInvite = (code) => {
  const fr = NET.players.filter(realFriend), sent = new Set((S.pokes || []).filter((x) => x.k === 'cv:' + code).map((x) => x.to));
  resolveNames(fr.map((p) => p.uid));
  modal(`<h3>Invite to this convoy</h3>${fr.length ? `<div class="list">${fr.slice(0, 12).map((p) => `<div class="row"><span class="mid"><b>${esc(nameOf(p.uid))}</b><small>${lvlTxt(p.pr, p.lvl)}</small></span><span class="end">${sent.has(p.uid) ? '<span class="tag x">Invited</span>' : `<button class="btn sm gold" data-act="cvInvSend" data-a="${p.uid}|${code}">Invite</button>`}</span></div>`).join('')}</div>` : '<p class="note">No friends in the game yet. Share the code instead.</p>'}<p>Or share the code <b class="cvcode">${code}</b></p><div class="acts"><button class="btn ghost" data-act="cvCopy" data-a="${code}">Copy code</button><button class="btn" data-act="closeModal">Done</button></div>`);
};
ACTS.cvInvSend = (a) => { const [uid, code] = String(a).split('|'); if (!uid || !/^[A-Z0-9]{6}$/.test(code || '')) return; addPoke(uid, 'cv:' + code); publishSoon(); AU.buy(); toast(`Invite sent to ${nameOf(uid)}`, 'good'); ACTS.cvInvite(code); };
ACTS.cvAccept = (code) => { S.cvInv = (S.cvInv || []).filter((x) => x.code !== code); cvJoinCode(code); };
ACTS.cvDecline = (code) => { S.cvInv = (S.cvInv || []).filter((x) => x.code !== code); saveSoon(); cvRefresh(); };
ACTS.cvCopy = async (code) => {
  const msg = `Help me fill a convoy in Lugnut Lane. Open Trips, then Convoys, tap Join and enter code ${code}`;
  try { await navigator.clipboard.writeText(msg); toast('Invite copied. Paste it to your friends.', 'good'); }
  catch (e) { modal(`<h3>Invite friends</h3><p>Send them this code. They open Trips, then Convoys, and tap Join.</p><div class="big cvcode">${code}</div><div class="acts"><button class="btn" data-act="closeModal">Done</button></div>`); }
};
ACTS.cvJoinAsk = () => modal(`<h3>Join a convoy</h3><p>Enter the 6-letter code your friend sent you.</p><input id="cvIn" maxlength="6" autocomplete="off" style="width:100%;font:400 24px Bungee,sans-serif;text-align:center;text-transform:uppercase;border:3px solid var(--ink);border-radius:12px;padding:8px;user-select:text;-webkit-user-select:text"><div class="acts"><button class="btn ghost" data-act="closeModal">Cancel</button><button class="btn gold" data-act="cvJoin">Join</button></div>`);
ACTS.cvJoin = () => cvJoinCode(String(($('#cvIn') || {}).value || '').toUpperCase().replace(/[^A-Z0-9]/g, ''));
async function cvJoinCode(code) {
  if (!/^[A-Z0-9]{6}$/.test(code)) { toast('Codes are 6 letters and numbers', 'bad'); AU.error(); return; }
  if (S.cv.list.some((x) => x.code === code) || S.cv.done.includes(code)) { toast("You're already in that convoy"); closeModal(); return; }
  if (!NET.ready) { toast("Joining needs online play, which isn't set up yet", 'bad'); return; }
  let d = null;
  try { const snap = await NET.db.doc(`convoys/${code}`).get(); d = snap.exists ? snap.data() : null; } catch (e) { d = null; }
  const t = d && cvTpl(d.id);
  if (!t || !Number.isFinite(d.end)) { toast('No convoy with that code', 'bad'); AU.error(); return; }
  if (now() >= d.end) { toast('That convoy has ended', 'bad'); return; }
  let got = 0; try { const ps = await NET.db.collection(`convoys/${code}/parts`).get(); ps.docs.forEach((q) => { got += clamp(Math.floor(Number(q.data().n) || 0), 0, 99999); }); } catch (e) { got = 0; }
  if (got >= t.goal) { toast('That convoy is already full', 'bad'); AU.error(); return; }
  const x = { code, id: t.id, start: Number(d.start) || now(), end: d.end, mine: 0, claimed: false, owner: false };
  S.cv.list.push(x); saveSoon(); closeModal(); cvWatch(x); cvPush(x); AU.buy(); cvRefresh();
  toast(`You joined the ${t.who} convoy!`, 'good');
}
ACTS.cvDrop = (code) => { S.cv.list = S.cv.list.filter((x) => x.code !== code); if (CV.subs[code]) { CV.subs[code](); delete CV.subs[code]; } saveSoon(); cvRefresh(); };
ACTS.cvSend = (code) => {
  const x = S.cv.list.find((q) => q.code === code); if (!x || !cvLive(x)) return; const t = cvTpl(x.id);
  const ok = S.cars.filter((c) => t.models.includes(carDef(c.id).model) && !carBusy(c.uid));
  const buyable = CARS.filter((d) => !d.special && t.models.includes(d.model)).map((d) => `${esc(d.name)} (level ${d.l})`).join(', ');
  modal(`<h3>Send a car to ${esc(t.who)}</h3><p>The car leaves your lot and you get 80% of its dealer price back (selling pays only 50%).</p>
  ${ok.length ? `<div class="list">${ok.map((c) => { const d = carDef(c.id); return `<div class="row"><span class="ic">${ICON.car}</span><span class="mid"><b>${esc(d.name)}</b><small>Pays back ${fmt(Math.round((d.price || 500) * 0.8))}</small></span><span class="end"><button class="btn sm" data-act="cvSendCar" data-a="${code}|${c.uid}" ${S.cars.length < 2 ? 'disabled' : ''}>Send</button></span></div>`; }).join('')}</div>${S.cars.length < 2 ? '<p class="note">Keep at least one car in your lot.</p>' : ''}`
    : `<p class="note">None of your cars fit. This convoy takes: ${buyable}. Buy one at the dealer in My Cars.</p>`}
  <div class="acts"><button class="btn ghost" data-act="closeModal">Done</button></div>`);
};
ACTS.cvSendCar = (a) => {
  const [code, uidS] = String(a).split('|'); const uid = +uidS;
  const x = S.cv.list.find((q) => q.code === code); if (!x || !cvLive(x) || S.cars.length < 2) return;
  const k = S.cars.findIndex((c) => c.uid === uid); if (k < 0) return; const c = S.cars[k], d = carDef(c.id);
  if (!cvTpl(x.id).models.includes(d.model) || carBusy(uid)) return;
  S.cars.splice(k, 1); if (S.activeCar === uid) S.activeCar = S.cars[0].uid; if (carSel === uid) carSel = S.activeCar;
  if (S.bm.fit[uid]) delete S.bm.fit[uid];
  // drive it out of the lot and down the street
  const e = lotCars.get(uid);
  if (e) { lotCars.delete(uid); const L = lotLabels.get(uid); if (L) { L.remove(); lotLabels.delete(uid); } const p = e.car.root.position.clone(); e.car.driving = true; driveAlong(e.car.root, [p, new THREE.Vector3(p.x, 0, 7.2), new THREE.Vector3(p.x + 1.6, 0, 8.75), new THREE.Vector3(p.x + 8, 0, 8.75), new THREE.Vector3(48, 0, 8.75)], { speed: 8, car: e.car, onDone: () => disposeCar(e.car) }); }
  addCoins(Math.round((d.price || 500) * 0.8), { x: innerWidth / 2, y: innerHeight / 2 }); addXp(10); AU.buy();
  closeModal(); syncLot(); cvAdd(x, 1);
  toast(`${d.name} is on its way to ${cvTpl(x.id).who}`, 'good');
};
ACTS.cvBuild = async (code) => {
  const x = S.cv.list.find((q) => q.code === code); if (!x || !cvLive(x)) return; const t = cvTpl(x.id), o = ORDERS[t.order];
  if (!S.order || S.order.cv !== code) { toast(`${t.who}'s cars pull up out front on their own. Tap one when it arrives.`); return; }
  await need(['car:' + o.model]);
  if (orderWait) orderWait.root.visible = false;
  orderCtx = { code, id: t.id, k: t.order };
  orderDraft = { paint: '#9aa3ad', finish: 'gloss', rims: 'stock', spoiler: 'none', ride: 'stock' };
  if (orderCar) disposeCar(orderCar);
  orderCar = makeCar(o.model, orderDraft); orderCar.root.position.copy(ORDER_SPOT); orderCar.root.rotation.y = Math.PI - 0.6; world.add(orderCar.root);
  openSheet(`${t.who} convoy`, orderView);
  camFocus(ORDER_SPOT.clone(), innerWidth / innerHeight < 0.8 ? 2.8 : 2.4);
};
function cvDeliverCustom() {
  const ctx = orderCtx; orderCtx = null; const o = ORDERS[ctx.k];
  if (S.cs.job) { orderCtx = ctx; toast('The custom shop is busy. Collect the car inside first.', 'bad'); AU.error(); return; }
  if (S.order && S.order.cv === ctx.code) { S.order = null; S.orderNext = now() + 90000; }
  closeSheet();
  const car = orderCar; orderCar = null; if (orderWait) { disposeCar(orderWait); orderWait = null; } syncOrderCar();
  const secs = csStart({ k: ctx.k, who: cvTpl(ctx.id).who, model: o.model, cv: ctx.code, d: orderDraft, by: csCrew() || 'you', h: true, car });
  AU.click(); toast(`It went into the shop. Ready in ${fmtT(secs)}.`, 'good');
}
ACTS.cvBuildAgain = (code) => { closeModal(); ACTS.cvBuild(code); };
ACTS.cvClaim = async (code) => {
  const x = S.cv.list.find((q) => q.code === code); if (!x || x.claimed || !cvFull(x)) return; const t = cvTpl(x.id);
  x.claimed = true; S.cv.done.push(code); S.cv.list = S.cv.list.filter((q) => q !== x); if (CV.subs[code]) { CV.subs[code](); delete CV.subs[code]; }
  S.stats.convoys = (S.stats.convoys || 0) + 1;
  const coins = Math.round(t.coins * moneyMult());
  addCoins(coins, { x: innerWidth / 2, y: innerHeight * 0.45 }); addXp(t.xp);
  let extra = '';
  if (t.perk.gems) { S.gems += t.perk.gems; bumpHud(); extra = `${t.perk.gems} gems`; }
  if (t.perk.part) { if (S.bm.owned.includes(t.perk.part)) { addCoins(1500); extra = `1,500 coins (you already had the ${BLACK_MARKET[t.perk.part].name})`; } else { S.bm.owned.push(t.perk.part); extra = `the ${BLACK_MARKET[t.perk.part].name} part (fit it in My Cars, Tune)`; } }
  saveSoon(); closeSheet(); cvParade(t);
  if (t.perk.car) { extra = `a free ${carDef(t.perk.car).name}`; setTimeout(() => grantCar(t.perk.car, `Reward from the ${t.who} convoy`), 2600); }
  modal(`<div class="burst">★</div><h3>${esc(t.who)} convoy done!</h3><p>Everyone on the team gets paid. You got $${fmt(coins)}${extra ? ` and ${esc(extra)}` : ''}.</p><div class="acts"><button class="btn" data-act="closeModal">Nice</button></div>`);
  refreshNavDots();
};
// a line of trucks rolls past the shop when a convoy pays out
async function cvParade(t) {
  const models = t.kind === 'build' ? [...new Set(t.models)] : ['truck', 'van', 'delivery'];
  await need(models.map((m) => 'car:' + m));
  for (let i = 0; i < 6; i++) setTimeout(() => {
    const car = makeCar(models[i % models.length], { paint: pick(PAINTS) }); car.root.position.set(-48, 0, 8.75); car.root.rotation.y = Math.PI / 2; world.add(car.root);
    driveAlong(car.root, [new THREE.Vector3(-48, 0, 8.75), new THREE.Vector3(48, 0, 8.75)], { speed: 9, car, ease: false, onDone: () => disposeCar(car) });
    AU.tone(180, 0.18, 'square', 0.05);
  }, i * 900);
  camFocus(new THREE.Vector3(0, 0, 8.75), 1.0);
}

/* ------------------------------------------------------------------ prices and reviews */
// you set what each job costs; the farther above a fair price, the fewer customers pull in
const priceMult = (id) => (S && S.prices && S.prices[id]) || 1;
const fairPrice = (job) => Math.round(job.c * moneyMult());
const priceDemand = (pm) => (pm <= 1 ? 1 + (1 - pm) * 1.25 : Math.max(0.005, Math.exp(-(pm - 1) * 1.6)));
function pfbSee(id, came) {
  const pm = priceMult(id); let f = S.pfb[id];
  if (!f || f.m !== pm) f = S.pfb[id] = { m: pm, n: 0, c: 0 };
  f.n++; if (came) f.c++;
}
function priceMood(id) { // what customers think of the price, once a couple of them have seen it
  const pm = priceMult(id), f = S.pfb[id];
  if (!f || f.m !== pm || f.n < 2) return { t: 'No feedback yet', c: '#9aa3b2', face: '?', sub: `${f && f.m === pm ? f.n : 0} of 2 customers seen at this price` };
  const sub = `${f.c} of ${f.n} came in`;
  if (pm <= 0.85) return { t: 'Customers love the deal', c: '#2f9e44', face: '😄', sub };
  if (pm <= 1.1) return { t: 'Happy', c: '#2f9e44', face: '🙂', sub };
  if (pm <= 1.4) return { t: 'Okay, some grumbling', c: '#c9a10a', face: '😐', sub };
  if (pm <= 2) return { t: 'Upset, fewer cars', c: '#f08a1c', face: '😠', sub };
  return { t: "Way too expensive, no one's coming", c: '#e5372b', face: '😡', sub };
}
function cheapBoost() { const av = JOBS.filter((j) => j.l <= S.level); if (!av.length) return 1; const d = av.reduce((a, j) => a + Math.min(1.6, priceDemand(priceMult(j.id))), 0) / av.length; return 1 + Math.max(0, d - 1) * 0.6; }
const revAvg = () => (S.reviews.length ? S.reviews.reduce((a, r) => a + r.s, 0) / S.reviews.length : 0);
const starBoost = () => (S.reviews.length >= 3 ? 0.75 + (revAvg() - 1) * 0.125 : 1);
const CUST_FIRST = ['Gary', 'Linda', 'Big Mo', 'Tammy', 'Dwayne', 'Priya', 'Hector', 'Gladys', 'Chet', 'Rosa', 'Kev', 'Marjorie', 'Trevor', 'Yolanda', 'Doug', 'Fern', 'Ozzie', 'Bettina', 'Sal', 'Wendell', 'Kimmy', 'Abe', 'Lorraine', 'Mitch', 'Dolores', 'Rocco', 'Nell', 'Jasper', 'Wanda', 'Bud'];
const CUST_LAST = ['B.', 'T.', 'K.', 'M.', 'R.', 'S.', 'P.', 'D.', 'W.', 'L.', 'G.', 'H.'];
const firstName = (id) => { const d = crewDef(id); return d ? d.name.replace(/ ".*?"/, '').split(' ')[0] : 'the mechanic'; };
const RV = {
  custHi: ['Asked for a custom build and {w} nailed it. I keep walking outside just to look at it.', 'Told them the vibe in one sentence and they got it. {w} gets it.', 'My car finally looks like me. Thank you {w}.', 'Neighbors keep asking where I got my car done. I am not telling them. Okay fine, Lugnut Customs.', 'Exactly the car I described. Worth every penny.'],
  custMid: ['The custom work is clean, but it is not quite what I described.', 'Close to what I asked for. Some of it I did not ask for at all.', '{w} got about half my note right. The half they got right looks great.'],
  custLo: ['I asked for one thing and got a completely different car. Did {w} read my note?', 'My car came out looking like someone else ordered it.', 'Wrong color, wrong wheels, right price I guess. Read the note next time, {w}.', 'I described a dream car and drove home in a stranger.'],
  priceHi: ['{p} for {j}? I wanted my car fixed, not to buy the shop.', 'Paid {p} for {j}. My wallet is filing a complaint too.', 'Great work, but {p} for {j} is wild. Bring that price down and I will be back.', 'At {p} I expected {w} to wash the car and sing to it. Neither happened.', 'Good job on the {j}. The price made my eye twitch though.'],
  priceLo: ['Only {p} for {j}? Telling everyone I know.', 'Cheapest {j} in town and it still came out great. Do not tell them I said that.', '{p} for {j}. I checked the receipt twice. Love this place.', 'Prices this low feel illegal. Five stars before they change it.'],
  wait: ['Waited forever out front. You need another bay or more crew.', 'Sat in the lot so long I learned the names of every pigeon. Open another bay!', 'Fine work, but the line out front was long. More workers would help.', 'I aged a year in that waiting zone. Good {j} though.'],
  slow: ['{w} took ages on my {j}. Maybe get {w} better tools?', '{w} was friendly but slow. I watched a whole movie on my phone. Train that one up.', 'I think {w} was moving in slow motion. The car came out fine eventually.', '{w} stared at my engine like it was a puzzle box. Might need more practice.'],
  pro: ['{w} is a wizard. In and out, car runs like new.', 'Ask for {w}. Fast, friendly and did not judge the fries under my seat.', '{w} explained everything and fixed it quick. Hire more like {w}.', '{w} fixed my {j} before I finished my coffee. Legend.'],
  team: ['{w} and {h} swarmed my car like a pit crew. Done in no time.', 'Three people worked on my car at once. Felt like a race team.', '{h} jumped in to help {w}. Teamwork makes the {j} work.'],
  twirl: ['That sign spinner out front got me to pull in. Worth it.', 'Came in because of the guy spinning the sign. Stayed for the {j}.', 'The sign twirler is the real MVP of this shop.'],
  ad: ['Saw the billboard and figured I would try it. Not bad at all.', 'Your ad got me here. The {j} kept me happy.'],
  lounge: ['The lounge is comfy. I almost did not want my car back.', 'Nice lounge. I napped. No regrets.'],
  diy: ['The owner did my {j} by hand. Personal touch, love it.', 'The boss rolled up their sleeves and did it themselves. Respect.'],
  good: ['Solid {j}. No complaints.', 'Friendly crew, fair work. Will be back.', 'My car smells like {w} cared. That is a compliment.', 'Did the {j} right the first time. Rare these days.', 'Quick and easy. The air freshener was a nice touch.'],
  meh: ['It was fine. The {j} got done.', '{w} hummed the whole time. The car is okay though.', 'Not bad, not great. The coffee machine ate my dollar.', 'They got it done. I think {w} kept my pen.'],
  bad: ['{w} called my car "the little guy". Rude. Also the {j} took forever.', 'Found a wrench in my cupholder. {w}, is this yours?', 'My radio is now stuck on polka. Thanks, {w}.', 'I asked {w} for an update and got a thumbs up. Then nothing for an hour.'],
  walk: ['Slowed down, saw {p} for {j}, kept driving.', '{p} for {j}?! I am not made of money.', 'I would rather change my own oil in the rain than pay {p} for {j}.', 'Looked at the price board and laughed. {p} for {j}? Nope.'],
  gaveUp: ['Waited and waited. Nobody took my car, so I left. You need more bays or crew.', 'Gave up and went home. The waiting zone is where hope goes to nap.', 'Nobody came out to get my car. Open another bay, please.'],
};
function addReview(kind, ctx = {}) {
  if (!S.reviews) S.reviews = [];
  const job = ctx.job, pm = ctx.pm || (job ? priceMult(job.id) : 1);
  let s = 4, topic = 'good';
  const cand = [];
  if (kind === 'walk') { s = Math.random() < 0.6 ? 1 : 2; topic = 'walk'; }
  else if (kind === 'custom') { const sc = ctx.sc || 0; s = sc >= 85 ? 5 : sc >= 60 ? 4 : sc >= 35 ? (Math.random() < 0.5 ? 3 : 2) : 1; topic = s >= 4 ? 'custHi' : s === 3 ? 'custMid' : 'custLo'; }
  else if (kind === 'gaveUp') { s = Math.random() < 0.5 ? 1 : 2; topic = 'gaveUp'; }
  else {
    const lead = ctx.crew, sk = job ? jobSkill(job) : null, st = lead && sk ? statOf(lead, sk.stat) : 50, hs = ctx.helpers || [];
    if (pm <= 0.85) { s += 1; cand.push(['priceLo', 3]); }
    if (pm >= 1.25) { s -= 1; cand.push(['priceHi', 3]); } if (pm >= 1.6) s -= 1; if (pm >= 2.2) s -= 1;
    if ((ctx.w || 0) > 240e3) { s -= 1; cand.push(['wait', 2.5]); }
    if (lead && st < 40) { s -= 1; cand.push(['slow', 2.5]); } else if (lead && st >= 70) { s += 0.5; cand.push(['pro', 2]); }
    if (hs.length) { s += 0.5; cand.push(['team', 1.5]); }
    if (!lead) { s += 0.5; cand.push(['diy', 2]); }
    if (S.twirl) cand.push(['twirl', 0.8]);
    if (typeof adLeft === 'function' && adLeft('billboard') > 0) cand.push(['ad', 0.6]);
    if (S.decor && S.decor.length) cand.push(['lounge', 0.4]);
    s += (Math.random() - 0.5) * 1.2;
    s = Math.round(clamp(s, 1, 5));
    cand.push([s >= 4 ? 'good' : s === 3 ? 'meh' : 'bad', 1.2]);
    // pick a topic that matches the stars
    const fit = cand.filter(([k]) => (s >= 4 ? !['priceHi', 'wait', 'slow', 'bad', 'meh'].includes(k) : s <= 2 ? !['priceLo', 'pro', 'good', 'team', 'diy'].includes(k) : true));
    const pool = fit.length ? fit : cand; let r = Math.random() * pool.reduce((a, c) => a + c[1], 0); topic = pool[0][0];
    for (const [k, wgt] of pool) { r -= wgt; if (r <= 0) { topic = k; break; } }
  }
  const w = ctx.crew ? firstName(ctx.crew) : 'the owner', h = (ctx.helpers || [])[0] ? firstName(ctx.helpers[0]) : 'a coworker';
  const p = job ? '$' + fmt(Math.round(fairPrice(job) * pm)) : 'that price';
  const lines = (RV[topic] || RV.good).filter((l, k, a) => ctx.crew || !l.includes('{w}') || a.every((q) => q.includes('{w}'))), used = new Set(S.reviews.slice(-8).map((x) => x.x));
  let line = pick(lines); for (let k = 0; k < 4 && used.has(line); k++) line = pick(lines);
  const txt = line.replace(/\{w\}/g, w).replace(/\{h\}/g, h).replace(/\{j\}/g, job ? job.name.toLowerCase() : 'job').replace(/\{p\}/g, p);
  S.reviews.push({ t: now(), s, n: `${pick(CUST_FIRST)} ${pick(CUST_LAST)}`, x: txt, j: job ? job.id : '' });
  if (S.reviews.length > 30) S.reviews.splice(0, S.reviews.length - 30);
  S.revN = (S.revN || 0) + 1; syncRevBtn();
}
function syncRevBtn() {
  const b = $('#revBtn'); if (!b) return;
  const n = S.reviews.length, hn = $('#hint'); b.hidden = !n || RACE.active || !!(hn && !hn.hidden);
  const v = n ? revAvg().toFixed(1) : '–'; const el = $('#revAvg'); if (el && el.textContent !== v) el.textContent = v;
}
const starsHtml = (s) => `<span class="stars">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= Math.round(s) ? 'on' : ''}">★</i>`).join('')}</span>`;
function reviewsView(tab) {
  if (tab === 'prices') return pricesView();
  const n = S.reviews.length, avg = revAvg();
  if (!n) return '<p class="note">No reviews yet. Customers leave one after their car is done.</p>';
  const nudge = S.reviews.length >= 3 ? Math.round((starBoost() - 1) * 100) : 0;
  return `<div class="revTop"><b>${avg.toFixed(1)}</b>${starsHtml(avg)}<small>from the last ${n} review${n === 1 ? '' : 's'}${nudge ? ` · ${nudge > 0 ? `${nudge}% more` : `${-nudge}% fewer`} customers because of it` : ''}</small></div>
  <div class="list revList">${S.reviews.slice().reverse().map((r) => `<div class="row rev"><span class="mid"><span class="revHead"><b>${esc(r.n)}</b>${starsHtml(r.s)}</span><small>${esc(r.x)}</small></span></div>`).join('')}</div>`;
}
function pricesView() {
  const av = JOBS.filter((j) => j.l <= S.level);
  return `<p class="note">Set what each job costs. Cheaper brings more cars, pricier brings fewer. Customers show how they feel after a couple of them see a new price.</p>
  <div class="list">${av.map((j) => { const pm = priceMult(j.id), fair = fairPrice(j), m = priceMood(j.id), k = PSTEPS.indexOf(pm);
    return `<div class="row prow"><span class="mid"><b>${esc(j.name)}</b><small>Fair price $${fmt(fair)}</small><span class="pmood" style="--pc:${m.c}"><i>${m.face}</i>${esc(m.t)} <small>${esc(m.sub)}</small></span></span><span class="end pset"><button class="btn sm ghost" data-act="priceDn" data-a="${j.id}" ${k <= 0 ? 'disabled' : ''}>−</button><b class="${pm > 1 ? 'hi' : pm < 1 ? 'lo' : ''}">$${fmt(Math.round(fair * pm))}</b><button class="btn sm ghost" data-act="priceUp" data-a="${j.id}" ${k >= PSTEPS.length - 1 ? 'disabled' : ''}>+</button></span></div>`; }).join('')}</div>
  <div class="acts"><button class="btn ghost wide sm" data-act="priceReset">Set all back to fair</button></div>`;
}
function priceStep(id, d) { const pm = priceMult(id); let k = PSTEPS.indexOf(pm); if (k < 0) k = PSTEPS.indexOf(1); k = clamp(k + d, 0, PSTEPS.length - 1); if (PSTEPS[k] === 1) delete S.prices[id]; else S.prices[id] = PSTEPS[k]; AU.click(); renderSheet(); saveSoon(); }
ACTS.priceUp = (id) => priceStep(id, 1);
ACTS.priceDn = (id) => priceStep(id, -1);
ACTS.priceReset = () => { S.prices = {}; AU.click(); renderSheet(); saveSoon(); };
function openReviews(tab = 'rev') { openSheet('Reviews', (t) => reviewsView(t), { tabs: [['rev', 'Reviews'], ['prices', 'Prices']], tab, tall: true }); }
ACTS.openReviews = () => openReviews('rev');
ACTS.openPrices = () => openReviews('prices');

/* ------------------------------------------------------------------ car show */
// each show has a theme the judges are looking for; a new one rolls in every 2 hours and you get one entry per show
const SHOW_EVERY = 2 * 3600e3;
const showPrize = (place) => Math.round((300 + S.level * 90) * [0, 1, 0.5, 0.25, 0.1][place]);
function hexHsl(h) {
  const n = parseInt(String(h || '#888888').slice(1), 16), r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, dd = mx - mn;
  const s = dd === 0 ? 0 : dd / (1 - Math.abs(2 * l - 1));
  let hu = 0; if (dd) hu = mx === r ? ((g - b) / dd) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4;
  return { h: (hu * 60 + 360) % 360, s, l };
}
const SPORTY = ['hatchback-sports', 'sedan-sports', 'race', 'race-future'], WORKY = ['delivery', 'garbage-truck', 'ambulance', 'firetruck', 'schoolbus', 'tractor', 'van', 'truck', 'partybus', 'taxi'];
const pPaint = (c) => c.paint || carDef(c.id).paint, pFin = (c) => c.finish || carDef(c.id).finish || 'gloss', has = (c, k) => !!c[k] && c[k] !== 'none';
const nParts = (c) => ['spoiler', 'roof', 'exhaust', 'bumper', 'livery'].filter((k) => has(c, k)).length;
const SHOW_THEMES = [
  { id: 'tuner', name: 'Tuner Night', blurb: 'Low, light and loud. The judges love a sporty build.', want: [
    ['A sporty car', (c, d) => SPORTY.includes(d.model), 25], ['Lowered or slammed', (c) => c.ride === 'lowered' || c.ride === 'slammed', 20],
    ['A wing or ducktail', (c) => has(c, 'spoiler'), 15], ['Splitter or side skirts', (c) => c.bumper === 'splitter' || c.bumper === 'skirts', 15],
    ['Underglow', (c) => !!c.glow, 15], ['Custom rims', (c) => c.rims && c.rims !== 'stock', 10]] },
  { id: 'muscle', name: 'Muscle Meet', blurb: 'Big power, big pipes, racing stripes.', want: [
    ['Big power (400+ hp)', (c) => carStats(c).hp >= 400, 25], ['Quad tips or cannon exhaust', (c) => c.exhaust === 'quad' || c.exhaust === 'cannon', 20],
    ['Racing stripes', (c) => has(c, 'livery'), 20], ['Dark or red paint', (c) => { const p = hexHsl(pPaint(c)); return p.l < 0.3 || ((p.h < 20 || p.h > 340) && p.s > 0.5); }, 15],
    ['A sedan, coupe or truck', (c, d) => ['sedan-sports', 'police', 'truck', 'sedan', 'race'].includes(d.model), 10], ['Black or chrome rims', (c) => c.rims === 'black' || c.rims === 'chrome', 10]] },
  { id: 'lowrider', name: 'Lowrider Cruise', blurb: 'Slow and low. Shine counts more than speed.', want: [
    ['Slammed or lowered', (c) => c.ride === 'slammed' || c.ride === 'lowered', 25], ['Chrome or gold rims', (c) => c.rims === 'chrome' || c.rims === 'gold', 20],
    ['Pearl, metallic, chrome or gold paint', (c) => ['pearl', 'metal', 'chrome', 'gold', 'prism'].includes(pFin(c)), 20], ['Bright, rich color', (c) => { const p = hexHsl(pPaint(c)); return p.s > 0.55 && p.l > 0.3 && p.l < 0.75; }, 15],
    ['Underglow', (c) => !!c.glow, 10], ['No big wing', (c) => c.spoiler !== 'big' && c.spoiler !== 'gt', 10]] },
  { id: 'offroad', name: 'Off-road Rally', blurb: 'Mud tires and attitude. Built to climb.', want: [
    ['A 4x4, truck or van', (c, d) => ['suv', 'suv-luxury', 'truck', 'van', 'tractor'].includes(d.model), 25], ['Lifted', (c) => c.ride === 'lifted', 25],
    ['Roof rack, cargo box or light bar', (c) => ['rack', 'box', 'lights'].includes(c.roof), 15], ['Bull bar', (c) => c.bumper === 'bull', 15],
    ['Matte finish', (c) => pFin(c) === 'matte', 10], ['Earthy color', (c) => { const p = hexHsl(pPaint(c)); return (p.h >= 20 && p.h <= 150 && p.s < 0.75) || p.s < 0.15; }, 10]] },
  { id: 'stock', name: 'Clean Stock', blurb: 'Just like it left the factory. Less is more here.', want: [
    ['Factory paint', (c, d) => pPaint(c) === d.paint, 25], ['No body parts', (c) => nParts(c) === 0, 25], ['Stock rims', (c) => !c.rims || c.rims === 'stock', 15],
    ['Stock ride height', (c) => !c.ride || c.ride === 'stock', 15], ['No underglow', (c) => !c.glow, 10], ['A rare car', (c, d) => (d.rarity || 'common') !== 'common', 10]] },
  { id: 'wild', name: 'Wild Paint Jam', blurb: 'Loud colors and shiny finishes. Go big.', want: [
    ['Custom paint color', (c, d) => pPaint(c) !== d.paint, 20], ['Pearl, chrome, gold or prism finish', (c) => ['pearl', 'chrome', 'gold', 'prism'].includes(pFin(c)), 25],
    ['A livery or stripes', (c) => has(c, 'livery'), 15], ['Underglow', (c) => !!c.glow, 15], ['Candy, neon or blue rims', (c) => ['candy', 'neon', 'blue'].includes(c.rims), 15],
    ['A bright color', (c) => { const p = hexHsl(pPaint(c)); return p.s > 0.6 && p.l > 0.4; }, 10]] },
  { id: 'work', name: 'Work Rig Roundup', blurb: 'Buses, haulers and big rigs. The bigger the better.', want: [
    ['A work vehicle', (c, d) => WORKY.includes(d.model), 30], ['Five or more seats', (c, d) => d.seats >= 5, 15], ['A roof rack, box or light bar', (c) => ['rack', 'box', 'lights'].includes(c.roof), 15],
    ['A bull bar', (c) => c.bumper === 'bull', 15], ['Factory paint', (c, d) => pPaint(c) === d.paint, 15], ['Custom plate', (c) => !!c.plate, 10]] },
];
const showBlock = (t = Date.now()) => Math.floor(t / SHOW_EVERY);
const showTheme = (blk = showBlock()) => SHOW_THEMES[((blk * 3) % SHOW_THEMES.length + SHOW_THEMES.length) % SHOW_THEMES.length];
const showNextIn = () => (showBlock() + 1) * SHOW_EVERY - Date.now();
const showDone = () => S.showBlk === showBlock();
function showFit(c, th) { const d = carDef(c.id); return th.want.map(([txt, f, pts]) => { let ok = false; try { ok = !!f(c, d); } catch (e) { ok = false; } return { txt, pts, ok }; }); }
function showScore(c, th) { // judges' score before the luck of the day: theme fit counts most, shine and rarity a little
  const fit = showFit(c, th).reduce((a, w) => a + (w.ok ? w.pts : 0), 0), d = carDef(c.id);
  return Math.round(fit + finishDef(pFin(c)).score * 0.6 + RARITY[d.rarity || 'common'].score * 0.6);
}
function showRow(away) {
  const th = showTheme();
  if (showDone()) return `<div class="row rcRow done"><span class="rcType" style="--rt:#a35bd6">${ICON.star}</span><span class="mid"><b>Car Show: ${esc(th.name)}</b><small>Entered · next show in ${fmtT(showNextIn() / 1000)} (${esc(showTheme(showBlock() + 1).name)})</small></span><span class="end"><span class="tag x">Done</span></span></div>`;
  return `<div class="row rcRow"><span class="rcType" style="--rt:#a35bd6">${ICON.star}</span><span class="mid"><b>Car Show: ${esc(th.name)}</b><small>${esc(th.blurb)} New theme in ${fmtT(showNextIn() / 1000)}. Uses 1 fuel.</small></span><span class="end"><span class="rcPrize"><span class="tag c">${fmt(showPrize(1))}</span></span><button class="btn sm gold" data-act="showPeek" ${away ? 'disabled' : ''}>Look</button></span></div>`;
}
ACTS.showPeek = () => { // what the judges want and how your car stacks up, before you spend the fuel
  const th = showTheme(), me = S.cars.find((c) => c.uid === S.activeCar); if (!me) return;
  if (showDone()) { toast(`You already entered this show. Next one in ${fmtT(showNextIn() / 1000)}.`); return; }
  const fit = showFit(me, th), got = fit.reduce((a, w) => a + (w.ok ? w.pts : 0), 0);
  AU.click();
  modal(`<h3>${esc(th.name)}</h3><p>${esc(th.blurb)}</p><div class="sec">What the judges want</div>
  <div class="res showFit">${fit.map((w) => `<span class="${w.ok ? 'ok' : 'no'}">${w.ok ? '✓' : '✗'} ${esc(w.txt)}</span><span>${w.ok ? '+' : ''}${w.ok ? w.pts : 0}/${w.pts}</span>`).join('')}</div>
  <p class="note">Your ${esc(carDef(me.id).name)} fits ${got} of 100. Rival cars get better as yours does, so a strong fit matters. You can switch cars or change parts first.</p>
  <div class="acts"><button class="btn ghost" data-act="closeModal">Not now</button><button class="btn gold" data-act="carShow">Enter · 1 fuel</button></div>`);
};
ACTS.carShow = () => {
  if (showDone()) { closeModal(); toast(`You already entered this show. Next one in ${fmtT(showNextIn() / 1000)}.`); return; }
  if (fuelNow().n < 1) { toast(`Out of race fuel. +1 in ${fmtT(fuelNext())}`, 'bad'); AU.error(); return; }
  const me = S.cars.find((c) => c.uid === S.activeCar); if (!me) return;
  S.fuel.n--; if (S.fuel.n === FUEL_MAX - 1) S.fuel.last = now();
  S.showBlk = showBlock();
  const th = showTheme(), d = carDef(me.id), base = showScore(me, th);
  const mine = Math.round(base + rand(0, 14));
  // rivals scale with your car and your level: a perfect fit wins often, never every time
  const floor = Math.min(95, 25 + S.level * 1.5), top = Math.max(floor, base * 0.6 + 0.45 * Math.min(100, 62 + S.level * 2));
  const field = [{ name: 'You', car: d.name, score: mine, me: true }];
  const pool = RIVALS.slice().sort(() => Math.random() - 0.5), mul = [[0.86, 1.1], [0.75, 1.0], [0.6, 0.9]];
  const fits = CARS.filter((x) => x.l <= S.level + 4 && !x.special).sort((a, b) => showScore({ id: b.id }, th) - showScore({ id: a.id }, th));
  const pickd = fits.slice(0, 8).sort(() => Math.random() - 0.5);
  for (let i = 0; i < 3; i++) { const oc = pickd[i] || pick(CARS); field.push({ name: pool[i], car: oc.name, score: Math.round(top * rand(mul[i][0], mul[i][1]) + rand(0, 10)) }); }
  field.sort((a, b) => b.score - a.score);
  const place = field.findIndex((f) => f.me) + 1;
  const prize = showPrize(place), xp = [0, 40, 24, 12, 6][place];
  const miss = showFit(me, th).filter((w) => !w.ok).sort((a, b) => b.pts - a.pts).slice(0, 2);
  closeSheet(); AU.open();
  modal(`<div class="burst">${place}</div><h3>${place === 1 ? 'Best in show!' : place === 2 ? 'Runner-up' : place === 3 ? 'Third place' : 'Honorable mention'}</h3><p>${esc(th.name)} judges looked at your ${esc(d.name)}.</p>
  <div class="res">${field.map((f, i) => `<span>${i + 1}. ${esc(f.name)} · ${esc(f.car)}</span><span>${f.score}</span>`).join('')}</div>
  ${miss.length ? `<p class="note">The judges wanted to see: ${miss.map((w) => esc(w.txt.toLowerCase())).join(' and ')}.</p>` : '<p class="note">Your car hit everything the judges wanted.</p>'}
  <p class="note">Next show in ${fmtT(showNextIn() / 1000)}: ${esc(showTheme(showBlock() + 1).name)}.</p>
  <div class="big">+$${fmt(prize)}</div><div class="acts"><button class="btn" data-act="closeModal">Nice</button></div>`);
  if (place === 1) { AU.levelUp(); confetti(); } else AU.coin();
  setTimeout(() => { addCoins(prize, { x: innerWidth / 2, y: innerHeight * 0.4 }); addXp(xp); }, 400);
  S.stats.shows = (S.stats.shows || 0) + 1; if (place === 1) S.stats.showWins = (S.stats.showWins || 0) + 1; saveSoon(); checkSpecials();
};


/* ------------------------------------------------------------------ goals */
const GOALS = [
  { id: 'jobs',  name: 'Finish jobs',        tiers: [1, 5, 25, 100, 300, 1000], v: () => S.stats.jobs },
  { id: 'wins',  name: 'Win drag races',     tiers: [1, 5, 20, 60, 150],        v: () => S.stats.wins },
  { id: 'cars',  name: 'Own cars',           tiers: [2, 4, 7, 10, 16],          v: () => S.cars.length },
  { id: 'decor', name: 'Place lounge decor', tiers: [1, 3, 6, 8],               v: () => S.decor.length },
  { id: 'trips', name: 'Take road trips',    tiers: [1, 5, 20, 60],             v: () => S.stats.trips },
  { id: 'bays',  name: 'Open work bays',     tiers: [3, 4, 5, 6],               v: () => S.bays.length },
  { id: 'crew',  name: 'Hire crew',          tiers: [3, 5, 8, 10],              v: () => S.crew.length },
  { id: 'shows', name: 'Enter car shows',    tiers: [1, 5, 20],                 v: () => S.stats.shows || 0 },
  { id: 'level', name: 'Reach level',        tiers: [3, 5, 10, 15, 20, 30],     v: () => S.level },
  { id: 'redline', name: 'Beat Redline 100 racers', tiers: [1, 5, 10, 15, 20, 30, 40, 50], v: () => BL_ALL.filter((b) => S.bl.beaten[b.rank]).length },
  { id: 'convoy', name: 'Finish convoys',    tiers: [1, 3, 10, 25],             v: () => S.cv.done.length },
  { id: 'earned', name: 'Earn cash',         tiers: [5000, 25000, 100000, 500000, 2000000], v: () => S.stats.earned },
];
function goalState(g) {
  if (!S.goals) S.goals = {};
  const k = S.goals[g.id] || 0; const done = k >= g.tiers.length;
  const target = done ? g.tiers[g.tiers.length - 1] : g.tiers[k];
  return { k, done, target, cur: g.v(), ready: !done && g.v() >= target, reward: { c: Math.round(80 * Math.pow(2.2, k) / 10) * 10, g: k >= 2 ? 1 + Math.floor(k / 2) : 0 } };
}
/* ---- daily challenges: three small tasks, new each day, counted from the day's starting stats */
const DQ_POOL = [
  { id: 'jobs',  l: 1, n: (L) => Math.min(12, 4 + Math.floor(L / 2)), txt: (n) => `Finish ${n} jobs`, v: () => S.stats.jobs },
  { id: 'wins',  l: 1, n: (L) => (L < 4 ? 2 : L < 10 ? 3 : 4), txt: (n) => `Win ${n} drag races`, v: () => S.stats.wins },
  { id: 'races', l: 1, n: (L) => (L < 4 ? 3 : 5), txt: (n) => `Enter ${n} drag races`, v: () => S.stats.races },
  { id: 'earn',  l: 1, n: (L) => Math.round(300 * Math.pow(L, 1.35) / 50) * 50, txt: (n) => `Earn $${fmt(n)}`, v: () => S.stats.earned },
  { id: 'trips', l: 2, n: (L) => (L < 8 ? 1 : 2), txt: (n) => `Finish ${n} road trip${n > 1 ? 's' : ''}`, v: () => S.stats.trips },
  { id: 'shows', l: 3, n: () => 1, txt: () => 'Enter a car show', v: () => S.stats.shows || 0 },
];
function dqToday() {
  const day = todayStr();
  if (!S.dq || S.dq.day !== day || !Array.isArray(S.dq.list) || !S.dq.list.every((x) => x && typeof x.id === 'string' && x.n > 0)) {
    let h = 0; for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const pool = DQ_POOL.filter((q) => q.l <= S.level), list = [];
    while (list.length < 3 && pool.length) { h = (h * 1103515245 + 12345) >>> 0; const q = pool.splice((h >>> 8) % pool.length, 1)[0]; list.push({ id: q.id, n: q.n(S.level), base: q.v(), got: false }); }
    S.dq = { day, list, all: false }; saveSoon();
  }
  return S.dq;
}
function dqState(x) { const q = DQ_POOL.find((p) => p.id === x.id); const cur = q ? clamp((Number(q.v()) || 0) - (Number(x.base) || 0), 0, x.n) : 0; return { q, cur, ready: !!q && !x.got && cur >= x.n }; }
const dqCash = () => 100 + 60 * S.level;
function dqReadyN() { const d = dqToday(); return d.list.filter((x) => dqState(x).ready).length + (!d.all && d.list.length && d.list.every((x) => x.got) ? 1 : 0); }
function goalsReady() { return GOALS.filter((g) => goalState(g).ready).length + dqReadyN(); }
function refreshGoalDot() {
  const n = goalsReady(), b = $('#goalBtn'); let d = b.querySelector('.dot');
  if (n) { if (!d) { d = document.createElement('span'); d.className = 'dot'; b.appendChild(d); } d.textContent = n; } else if (d) d.remove();
}
function openGoals() {
  setNav('');
  openSheet('Goals', () => { const d = dqToday(), allDone = d.list.length && d.list.every((x) => x.got);
    return `<div class="sec">Today</div><div class="list">${d.list.map((x, i) => { const st = dqState(x); if (!st.q) return ''; return `<div class="row ${st.ready ? 'sel' : ''}"><span class="ic">${ICON.star}</span><span class="mid"><b>${esc(st.q.txt(x.n))}</b><div class="progress"><b style="width:${Math.round(100 * st.cur / x.n)}%"></b></div></span><span class="end">${x.got ? '<span class="tag x">Done</span>' : st.ready ? `<button class="btn sm gold" data-act="claimDq" data-a="${i}">Claim</button>` : `<span class="tag t">${fmt(st.cur)}/${fmt(x.n)}</span>`}<span class="tag c">${fmt(dqCash())}</span></span></div>`; }).join('')}
    <div class="row ${allDone && !d.all ? 'sel' : ''}"><span class="ic">${ICON.flag}</span><span class="mid"><b>Finish all three</b><small>New challenges every day.</small></span><span class="end">${d.all ? '<span class="tag x">Done</span>' : allDone ? '<button class="btn sm gold" data-act="claimDqAll">Claim</button>' : ''}<span class="tag g">2</span></span></div></div>
    <div class="sec">Milestones</div><div class="list">${(() => { const all = GOALS.map((g) => [g, goalState(g)]).sort(([, a], [, b]) => (b.ready - a.ready) || (a.done - b.done) || (b.cur / b.target - a.cur / a.target)); // ready to claim first, finished last
      const few = all.filter(([, st], i) => st.ready || (!st.done && i < all.filter(([, x]) => x.ready).length + 3)); // what you can claim, plus the 3 closest
      return { all, list: goalsShowAll ? all : few, more: all.length - few.length }; })().list.map(([g, st]) => {
    return `<div class="row ${st.ready ? 'sel' : ''}"><span class="ic">${ICON.flag}</span><span class="mid"><b>${esc(g.name)}: ${fmt(st.target)}</b><small>${st.done ? 'All tiers complete' : `Tier ${st.k + 1} of ${g.tiers.length}`}</small><div class="progress"><b style="width:${clamp(st.cur / st.target * 100, 0, 100)}%"></b></div></span><span class="end">${st.done ? '<span class="tag x">Done</span>' : st.ready ? `<button class="btn sm gold" data-act="claimGoal" data-a="${g.id}">Claim</button>` : `<span class="tag t">${fmt(Math.min(st.cur, st.target))}/${fmt(st.target)}</span>`}<span class="tag c">${fmt(st.reward.c)}</span>${st.reward.g ? `<span class="tag g">${st.reward.g}</span>` : ''}</span></div>`;
  }).join('')}${(() => { const n = GOALS.length - GOALS.filter((g) => { const st = goalState(g); return st.ready; }).length; return n > 3 ? `<button class="btn ghost wide sm" data-act="goalsAll">${goalsShowAll ? 'Show fewer' : 'Show all milestones'}</button>` : ''; })()}</div>`; }, { tall: true });
}
let goalsShowAll = false;
ACTS.goalsAll = () => { goalsShowAll = !goalsShowAll; AU.click(); renderSheet(); };
ACTS.claimDq = (i) => {
  const d = dqToday(), x = d.list[+i]; if (!x || !dqState(x).ready) return;
  x.got = true; addCoins(dqCash(), { x: innerWidth / 2, y: innerHeight * 0.35 }); AU.bigCoin(); confetti(18);
  refreshGoalDot(); renderSheet(); saveSoon();
};
ACTS.claimDqAll = () => {
  const d = dqToday(); if (d.all || !d.list.length || !d.list.every((x) => x.got)) return;
  d.all = true; S.gems += 2; toast("+2 gems for today's challenges", 'good'); AU.levelUp(); confetti(40);
  refreshGoalDot(); renderSheet(); saveSoon();
};
ACTS.claimGoal = (id) => {
  const g = GOALS.find((x) => x.id === id), st = goalState(g); if (!st.ready) return;
  S.goals[id] = st.k + 1; S.gems += st.reward.g;
  addCoins(st.reward.c, { x: innerWidth / 2, y: innerHeight * 0.35 }); AU.bigCoin(); confetti(24); if (st.reward.g) toast(`+${st.reward.g} gem${st.reward.g > 1 ? 's' : ''}`, 'good');
  refreshGoalDot(); renderSheet(); saveSoon();
};
$('#friendsBtn').onclick = () => { AU.init(); AU.click(); openFriends(); };
$('#revBtn').onclick = () => { AU.init(); AU.click(); openReviews('rev'); };
bindActions($('#visitBar'));
$('#goalBtn').onclick = () => { AU.init(); AU.click(); openGoals(); };

/* ------------------------------------------------------------------ menu / modals */
$('#menuBtn').onclick = () => {
  AU.init(); AU.click();
  modal(`<h3>Lugnut Lane</h3><p>Level ${S.level} · ${S.stats.jobs} jobs done · $${fmt(S.stats.earned)} earned${S.minis ? ` · ${S.minis} mini car${S.minis === 1 ? '' : 's'} found` : ''}</p>
  <div class="acts menuSw"><button class="btn ghost sm" data-act="toggleMute">Sound ${S.muted ? 'off' : 'on'}</button><button class="btn ghost sm" data-act="toggleVoice">Voices ${S.voice === false ? 'off' : 'on'}</button><button class="btn ghost sm" data-act="gfx">${GFX.level === 'low' ? 'Detail low' : 'Detail high'}</button></div>
  <label class="musicSl">🎵 Shop music<input type="range" min="0" max="100" step="5" value="${Math.round(MUSIC.level() * 100)}" data-music><small>${MUSIC.level() ? Math.round(MUSIC.level() * 100) + '%' : 'Off'}</small></label>
  <label class="musicSl">🔊 Sound effects<input type="range" min="0" max="100" step="5" value="${Math.round((Number.isFinite(S.sfx) ? S.sfx : 1) * 100)}" data-sfx><small>${S.sfx === 0 ? 'Off' : Math.round((Number.isFinite(S.sfx) ? S.sfx : 1) * 100) + '%'}</small></label>
  <div class="acts" style="flex-direction:column"><button class="btn ghost wide" data-act="howTo">How to play</button><button class="btn ghost wide" data-act="wnAll">Update history</button>${window.LUGNUT_NET ? `<button class="btn ghost wide" data-act="myName">My name for friends</button>` : ''}<button class="btn red wide" data-act="resetAsk">Start over</button><button class="btn wide" data-act="closeModal">Done</button></div>`);
};
$('#lvl').onclick = () => { if (adminTap()) return; AU.init(); AU.click(); const need = xpNeed(S.level); const next = unlocksAt(S.level + 1); modal(`<div class="burst">${S.level}</div><h3>Level ${S.level}</h3><p>${S.level >= MAX_LEVEL ? 'Max level. Legend status.' : `${fmt(need - S.xp)} XP to level ${S.level + 1}`}</p>${next.length ? `<p>Next level unlocks:</p><ul>${next.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<div class="acts"><button class="btn ghost" data-act="openPrestige">${S.moves ? `Prestige ${S.moves}` : 'Prestige'}</button><button class="btn" data-act="closeModal">Got it</button></div>`); };

ACTS.myName = () => { closeModal(); if (window.LUGNUT_NET) window.LUGNUT_NET.askName(true); };
ACTS.backup = () => {
  save();
  let code = ''; try { code = btoa(unescape(encodeURIComponent(saveJSON()))); } catch (e) { code = ''; }
  modal(`<h3>Your save</h3><p>Your garage saves in this browser${CLOUD.ready ? ' and online, so updates pick it up' : ''}. This code is an extra backup: copy it somewhere safe, or paste it on another device.</p>
  <textarea id="saveCode" style="width:100%;height:90px;font:12px/1.3 monospace;border:2.5px solid var(--ink);border-radius:12px;padding:8px;user-select:text;-webkit-user-select:text">${esc(code)}</textarea>
  <div class="acts"><button class="btn ghost" data-act="copySave">Copy</button><button class="btn gold" data-act="loadSave">Load pasted code</button><button class="btn" data-act="closeModal">Done</button></div>`);
};
ACTS.copySave = async () => { const t = $('#saveCode'); try { await navigator.clipboard.writeText(t.value); toast('Copied!', 'good'); } catch (e) { t.select(); toast('Select the code and copy it'); } };
ACTS.loadSave = () => {
  try {
    const d = upgradeSave(JSON.parse(decodeURIComponent(escape(atob($('#saveCode').value.trim())))));
    if (!d) throw new Error('bad');
    d.lastSeen = now(); noSave = true; lsSet(SAVE_KEY, JSON.stringify(d)); lsSet(SAVE_KEY + '-backup', JSON.stringify(d));
    if (CLOUD.ready) { withTimeout(CLOUD.ref.set({ json: JSON.stringify(d), v: SAVE_VER, at: now(), level: d.level }), 5000).catch(() => {}).finally(() => location.reload()); return; }
    location.reload();
  } catch (e) { toast("That code didn't work", 'bad'); AU.error(); }
};
ACTS.gfx = () => { const lv = GFX.level === 'low' ? 'high' : 'low'; GFX.pref = lv; try { localStorage.setItem('lugnut-gfx', lv); } catch (e) { /* */ } setGfx(lv); AU.click(); $('#menuBtn').click(); };
ACTS.toggleVoice = () => { S.voice = S.voice === false; if (!S.voice) { try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { /* none */ } } AU.click(); saveSoon(); $('#menuBtn').click(); };
ACTS.toggleMute = () => { S.muted = !S.muted; AU.setMuted(S.muted); saveSoon(); $('#menuBtn').click(); };
ACTS.howTo = () => modal(`<h3>How to play</h3><ul>
<li>Tap a bay or a waiting customer to start a job. Tap the cash by the bay when it's done.</li>
<li>Store: shop upgrades, and lounge decor that earns while you're away. Tap your gems to swap them for cash.</li>
<li>My Cars: buy, style and tune your cars.</li>
<li>Race: tap GAS on green, then SHIFT in the green zone. Beat the Redline 100 one by one for pink slips and black market parts.</li>
<li>Trips and Staff: send cars on road trips, and hire workers with their own skills.</li></ul><div class="acts"><button class="btn" data-act="closeModal">Let's go</button></div>`);
ACTS.credits = () => modal(`<h3>Credits</h3><p style="text-align:left">An original game inspired by the classic social garage sims. All cars, names and places are fictional.</p><ul>
<li>3D models: Car Kit, Mini Characters, Mini Arcade and Furniture Kit by Kenney (kenney.nl), CC0 public domain</li><li>Particle sprites (foam, dirt, sparkles): Particle Pack by Kenney (kenney.nl), CC0 public domain</li>
<li>3D engine: three.js (MIT)</li>
<li>Fonts: Bungee and Nunito (SIL Open Font License)</li>
<li>Sounds: synthesized in your browser</li></ul><div class="acts"><button class="btn" data-act="closeModal">Close</button></div>`);
ACTS.resetAsk = () => modal(`<h3>Start over?</h3><p>This wipes your garage, cars and cash, here and in your account's copy. It can't be undone.</p><div class="acts"><button class="btn ghost" data-act="closeModal">Keep playing</button><button class="btn red" data-act="resetYes">Wipe it</button></div>`);
ACTS.resetYes = async () => {
  noSave = true; lsSet(RESET_KEY, String(now()));
  try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(SAVE_KEY + '-backup'); } catch (e) { /* */ }
  if (CLOUD.ref) { try { await withTimeout(CLOUD.ref.delete(), 5000); } catch (e) { /* the reset time above still skips it */ } }
  location.reload();
};
function unlocksAt(L) {
  const out = [];
  JOBS.filter((j) => j.l === L).forEach((j) => out.push(`Job: ${j.name}`));
  CARS.filter((c) => c.l === L && c.price > 0 && !c.special).forEach((c) => out.push(`Car: ${c.name}`));
  DECOR.filter((d) => d.l === L).forEach((d) => out.push(`Decor: ${d.name}`));
  CREW.filter((c) => c.l === L && c.cost > 0).forEach((c) => out.push(`Crew: ${c.name}`));
  TRIPS.filter((t) => t.l === L).forEach((t) => out.push(`Trip: ${t.name}`));
  RACE_TIERS.filter((t) => t.l === L && L > 1).forEach((t) => out.push(`Race: ${t.name}`));
  BAY_PRICES.forEach((p, i) => { if (p && p.l === L && i < BAY_SLOTS) out.push(`Bay ${i + 1} for sale`); });
  SHOP_TREE.forEach((br) => br.tiers.forEach((t) => { if (t.l === L && t.l > 1) out.push(`Upgrade: ${t.name}`); }));
  if (L === BL_UNLOCK.level) out.push(`Race: ${BL_NAME} (after ${BL_UNLOCK.wins} wins)`);
  if (L === BL_UNLOCK2.level) out.push(`Race: ${BL_NAME} Tier 2 (after #91)`);
  if (L === BL_UNLOCK3.level) out.push(`Race: ${BL_NAME} Tier 3 (after #81)`);
  if (L === BL_UNLOCK4.level) out.push(`Race: ${BL_NAME} Tier 4 (after #71)`);
  if (L === BL_UNLOCK5.level) out.push(`Race: ${BL_NAME} Tier 5 (after #61)`);
  if (L > VET_FROM) out.push(`Veteran pay: all jobs +${L - VET_FROM}%`);
  if (isMilestone(L)) out.push(`Milestone: +${L / 2} bonus gems`);
  return out;
}
function sparkle(pos) {
  const p = screenOf(pos.clone().setY(1)); const app = $('#app');
  for (let i = 0; i < 14; i++) {
    const el = document.createElement('i'); el.className = 'spark'; el.style.left = p.x + 'px'; el.style.top = p.y + 'px'; app.appendChild(el);
    const a = rand(0, Math.PI * 2), v = rand(30, 90);
    el.animate([{ transform: 'translate(-50%,-50%) scale(0)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * v}px),calc(-50% + ${Math.sin(a) * v}px)) scale(1)`, opacity: 1, offset: 0.5 }, { transform: `translate(calc(-50% + ${Math.cos(a) * v * 1.3}px),calc(-50% + ${Math.sin(a) * v * 1.3 - 20}px)) scale(0)`, opacity: 0 }], { duration: rand(600, 1000), easing: 'ease-out' }).onfinish = () => el.remove();
  }
}
function confetti(n = 46) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const cols = ['#ff5a3c', '#ffc21a', '#2fc6a0', '#5b8def', '#ff5fa2', '#fff'], W = innerWidth, H = innerHeight, app = $('#app');
  for (let i = 0; i < n; i++) {
    const el = document.createElement('i'); el.className = 'conf';
    el.style.background = pick(cols); el.style.left = (W / 2 + rand(-40, 40)) + 'px'; el.style.top = (H * 0.38) + 'px';
    if (Math.random() < 0.4) el.style.borderRadius = '50%';
    app.appendChild(el);
    const a = rand(0, Math.PI * 2), v = rand(140, Math.min(W, 520) * 0.75), dx = Math.cos(a) * v, dy = Math.sin(a) * v - 160;
    el.animate([
      { transform: 'translate(0,0) rotate(0) scale(1)', opacity: 1 },
      { transform: `translate(${dx}px,${dy}px) rotate(${rand(-360, 360)}deg) scale(1)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx * 1.2}px,${dy + H * 0.5}px) rotate(${rand(-720, 720)}deg) scale(.6)`, opacity: 0 },
    ], { duration: rand(1300, 2000), easing: 'cubic-bezier(.15,.7,.4,1)' }).onfinish = () => el.remove();
  }
}
// "Car: A", "Car: B" -> "Cars: A, B" so a multi-level jump stays short
function groupUnlocks(list) {
  if (list.length <= 5) return list;
  const m = new Map(), rest = [];
  for (const s of list) { const i = s.indexOf(': '); if (i < 0) { rest.push(s); continue; } const k = s.slice(0, i); if (!m.has(k)) m.set(k, []); m.get(k).push(s.slice(i + 2)); }
  return [...[...m].map(([k, v]) => (v.length > 1 ? `${/^(Decor|Crew)$/.test(k) ? k : k + 's'}: ${v.join(', ')}` : `${k}: ${v[0]}`)), ...rest];
}
// keep the level-up card short: the four biggest unlocks, then one line naming the rest
const UNLOCK_ORDER = ['Car', 'Job', 'Race', 'Trip', 'Bay', 'Upgrade', 'Crew', 'Decor'];
function shortUnlocks(list) {
  const rank = (x) => { const i = UNLOCK_ORDER.findIndex((k) => x.startsWith(k)); return i < 0 ? UNLOCK_ORDER.length : i; };
  const sorted = [...list].sort((a, b) => rank(a) - rank(b));
  if (sorted.length <= 5) return sorted;
  const PL = { car: 'cars', job: 'jobs', race: 'races', trip: 'trips', upgrade: 'upgrades', crew: 'crew', decor: 'decor' };
  const more = [...new Set(sorted.slice(4).map((x) => (/^Bay \d+/.test(x) ? x.replace(/ for sale$/, '') : PL[x.split(/[:\s]/)[0].replace(/s$/, '').toLowerCase()] || x)))];
  return [...sorted.slice(0, 4), `Also new: ${more.join(', ').replace(/, ([^,]*)$/, ' and $1')}`];
}
function levelUpModal(L, first = L) {
  let bonus = 0; const ul = [];
  for (let k = first; k <= L; k++) { bonus += 50 * k; ul.push(...unlocksAt(k)); }
  { const vet = ul.filter((x) => x.startsWith('Veteran pay')); for (let k = ul.length - 1; k >= 0; k--) if (ul[k].startsWith('Veteran pay')) ul.splice(k, 1); if (vet.length) ul.push(vet[vet.length - 1]); } // only the newest pay line
  let gems = 2 * (L - first + 1); for (let k = first; k <= L; k++) if (isMilestone(k)) gems += k / 2;
  S.gems += gems; S.coins += bonus; bumpHud(true);
  AU.levelUp(); confetti();
  modal(`<div class="burst">${L}</div><h3>${L > first ? `Up ${L - first + 1} levels!` : 'Level up!'}</h3><p>+$${fmt(bonus)} and +${gems} gems</p>${ul.length ? `<ul>${shortUnlocks(groupUnlocks(ul)).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}<div class="acts"><button class="btn" data-act="closeModal">Sweet!</button></div>`);
  Object.values(crewChars).forEach((ch) => { if (ch.atBay === -1 && ch.obj.visible) { ch.play('emote-yes'); setTimeout(() => ch.atBay === -1 && ch.play('idle'), 2000); } });
  updateSlotLabels();
  saveSoon();
}

/* ------------------------------------------------------------------ hints (light tutorial) */
function updateHint() {
  const h = $('#hint'); let txt = '';
  if (RACE.active || UI.view || !$('#modal').hidden || camState.scene !== 'shop') { h.hidden = true; return; }
  const anyJob = S.bays.some((b) => b.job), anyDone = S.bays.some((b) => b.job && now() >= b.job.end);
  if (S.tut === 0 && !anyJob) txt = S.curb.length ? 'Customers pull into free bays. Tap one to see the job' : 'Customers pull into free bays. Extra cars wait out front';
  else if (S.stats.jobs <= 3 && S.bays.some((b) => b.cash)) txt = 'Job done! Tap the cash by the bay';
  h.hidden = !txt; if (txt && h.textContent !== txt) h.textContent = txt;
}

/* ------------------------------------------------------------------ input: pan, zoom, tap */
const pointers = new Map();
let gesture = null;
const panVel = { x: 0, y: 0 };
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
canvas.addEventListener('pointerdown', (e) => {
  AU.init(); try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
  // The first finger of a new touch can't have company: drop any finger the phone never told us was lifted
  // (a stuck one turned every later one-finger slide into a zoom until a reload).
  if (e.isPrimary) { pointers.clear(); PINCH.on = false; gesture = null; }
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY });
  if (pointers.size === 1) { gesture = { moved: false, t: performance.now() }; panVel.x = panVel.y = 0; }
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; gesture = { pinch: Math.hypot(a.x - b.x, a.y - b.y), z0: camState.wantZoom, moved: true }; }
});
canvas.addEventListener('pointermove', (e) => {
  const p = pointers.get(e.pointerId); if (!p || RACE.active) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (PINCH.on || (gesture && gesture.pinchDone)) return; // two fingers zoom; the finger left over after a pinch doesn't drag the view
  if (pointers.size === 2 && gesture && gesture.pinch) {
    const [a, b] = [...pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
    camState.wantZoom = clamp(gesture.z0 * d / gesture.pinch, 0.6, 3); camState.zoom = camState.wantZoom; updateCamProj(); return;
  }
  if (!gesture) return;
  if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 8) gesture.moved = true;
  if (gesture.moved) { panBy(dx, dy); const t = performance.now(), el = Math.max(8, t - (gesture.lt || t - 16)); gesture.lt = t; panVel.x = lerp(panVel.x, dx / el * 1000, 0.5); panVel.y = lerp(panVel.y, dy / el * 1000, 0.5); }
});
function endPointer(e) {
  const p = pointers.get(e.pointerId); pointers.delete(e.pointerId);
  if (gesture && gesture.pinch) gesture.pinchDone = true;
  if (!p || RACE.active) return;
  if (gesture && !gesture.moved && pointers.size === 0 && performance.now() - gesture.t < 600) tapAt(e.clientX, e.clientY);
  if (pointers.size === 0) { if (gesture && gesture.lt && performance.now() - gesture.lt > 80) panVel.x = panVel.y = 0; gesture = null; }
}
canvas.addEventListener('pointerup', endPointer);
// Pinch with two fingers anywhere over the game, even when a finger lands on a name tag or timer bubble
// (those take the pointer for themselves, so the canvas alone would only ever see one finger and drag).
const PINCH = { on: false, d0: 0, z0: 1 };
const pinchSpot = (e) => !RACE.active && !MG.active && !workOn() && !csinOn() && !idvOn() && !vsOn() && camState.scene && ![...e.touches].some((t) => t.target && t.target.closest && t.target.closest('#sheet, #modal, #nav, #diy, #mg, #hud, input'));
const touchGap = (e) => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
window.addEventListener('touchstart', (e) => {
  if (e.touches.length !== 2 || !pinchSpot(e)) return;
  PINCH.on = true; PINCH.d0 = Math.max(20, touchGap(e)); PINCH.z0 = camState.wantZoom; panVel.x = panVel.y = 0;
  if (gesture) { gesture.moved = true; gesture.pinchDone = true; } else gesture = { moved: true, pinchDone: true, t: performance.now() };
}, { passive: true });
window.addEventListener('touchmove', (e) => {
  if (!PINCH.on || e.touches.length < 2) return;
  camState.wantZoom = clamp(PINCH.z0 * touchGap(e) / PINCH.d0, 0.6, 3); camState.zoom = camState.wantZoom; updateCamProj();
}, { passive: true });
const pinchEnd = (e) => { if (PINCH.on && e.touches.length < 2) PINCH.on = false; if (!e.touches.length && !pointers.size && gesture && gesture.pinchDone) gesture = null; };
window.addEventListener('touchend', pinchEnd, { passive: true }); window.addEventListener('touchcancel', pinchEnd, { passive: true });
canvas.addEventListener('pointercancel', (e) => { pointers.delete(e.pointerId); gesture = null; });
canvas.addEventListener('lostpointercapture', (e) => { if (pointers.has(e.pointerId)) { pointers.delete(e.pointerId); if (!pointers.size) gesture = null; } });
// leaving the app (home swipe, notification, call) can swallow the finger lift: start clean when we come back
const resetTouch = () => { pointers.clear(); gesture = null; PINCH.on = false; panVel.x = panVel.y = 0; };
document.addEventListener('visibilitychange', resetTouch); window.addEventListener('blur', resetTouch); window.addEventListener('pagehide', resetTouch);
window.addEventListener('touchend', (e) => { if (!e.touches.length) setTimeout(() => { if (!touchesDown && pointers.size) { pointers.clear(); gesture = null; } PINCH.on = false; }, 60); }, { passive: true });
let touchesDown = 0;
// iPhone browsers can still zoom the whole page on a pinch even with zoom turned off in the page settings
['gesturestart', 'gesturechange'].forEach((t) => document.addEventListener(t, (e) => e.preventDefault(), { passive: false }));
window.addEventListener('touchstart', (e) => { touchesDown = e.touches.length; if (e.touches.length === 1) PINCH.on = false; }, { passive: true, capture: true });
window.addEventListener('touchend', (e) => { touchesDown = e.touches.length; }, { passive: true, capture: true });
window.addEventListener('touchcancel', (e) => { touchesDown = e.touches.length; if (!e.touches.length) resetTouch(); }, { passive: true, capture: true });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); camState.wantZoom = clamp(camState.wantZoom * (e.deltaY > 0 ? 0.9 : 1.1), 0.6, 3); }, { passive: false });
function panBy(dx, dy) {
  const upp = (cam.top - cam.bottom) / innerHeight; // world units per pixel
  const a = Math.PI / 4 + camState.yaw, right = new THREE.Vector3(Math.cos(a), 0, -Math.sin(a)), fwd = new THREE.Vector3(-Math.sin(a), 0, -Math.cos(a));
  camState.want.addScaledVector(right, -dx * upp).addScaledVector(fwd, dy * upp / Math.sin(ELEV));
  const sc = SCENES[camState.scene] || SCENES.shop;
  camState.want.x = clamp(camState.want.x, sc.x0, sc.x1); camState.want.z = clamp(camState.want.z, sc.z0, sc.z1);
  camState.target.copy(camState.want);
}
/* scenes: the shop lot, the My Cars garage and the reception office are separate places in the same world, far apart.
   The bottom tabs jump between them (with a quick fade), so nothing in one blocks the view of another. */
const SCENES = {
  shop: { x0: -27, x1: 41, z0: -10, z1: 14, home: () => HOME(), zoom: 1 },
  cars: { get x0() { return CARS_X - garageW() / 2; }, get x1() { return CARS_X + garageW() / 2; }, get z0() { return -garageD() / 2 + 0.8; }, get z1() { return garageD() / 2 - 0.8; }, home: () => new THREE.Vector3(CARS_X, 0, 0.2), zoom: () => (phoneish() ? 1.0 : 1.05) * Math.min(1, 16.4 / garageW()) },
  reception: { x0: RECEPT_X - 6, x1: RECEPT_X + 6, z0: -5, z1: 5, home: () => new THREE.Vector3(RECEPT_X, 0, 0), zoom: () => (phoneish() ? 1.15 : 1.2) },
};
const sceneOf = (p) => (p.x > 150 ? 'cars' : p.x < -150 ? 'reception' : 'shop');
let fadeEl = null, sceneSeq = 0;
async function goScene(name, { instant = false, keepCam = false } = {}) {
  const sc = SCENES[name]; if (!sc) return;
  const my = ++sceneSeq; // a newer call wins, and the fade never gets left on
  if (camState.scene === name) { if (fadeEl) fadeEl.classList.remove('on'); if (!keepCam) { camState.want.copy(sc.home()); camState.wantZoom = typeof sc.zoom === 'function' ? sc.zoom() : sc.zoom; } return; }
  if (!fadeEl) { fadeEl = document.createElement('div'); fadeEl.id = 'sceneFade'; document.body.appendChild(fadeEl); }
  if (!instant) { fadeEl.classList.add('on'); await sleep(180); if (my !== sceneSeq) return; }
  camState.scene = name; areaNow = null; panVel.x = panVel.y = 0;
  const p = sc.home(); camState.want.copy(p); camState.target.copy(p);
  camState.wantZoom = camState.zoom = typeof sc.zoom === 'function' ? sc.zoom() : sc.zoom; updateCamProj();
  document.body.dataset.scene = name;
  if (typeof syncOverviewBtn === 'function') syncOverviewBtn(); if (waitBtn) syncWaitBtn();
  if (!instant) { await sleep(60); if (my === sceneSeq) fadeEl.classList.remove('on'); } else fadeEl.classList.remove('on');
}
/* areas of the lot: tap empty ground in one to zoom to it, tap again or press Overview to zoom back out */
const phoneish = () => innerWidth / innerHeight < 0.8;
const AREAS = {
  garage: () => { const n = S.bays.length; return { p: new THREE.Vector3((bayX(0) + bayX(n - 1)) / 2, 0, BAY_Z + 1.2), z: phoneish() ? (n <= 2 ? 2.4 : 1.7) : (n <= 2 ? 2.2 : 1.6) }; },
  lot: () => ({ p: new THREE.Vector3(LX(-15.9), 0, -0.9), z: phoneish() ? 2.0 : 1.7 }),
  lounge: () => ({ p: new THREE.Vector3(11.9, 0, -0.8), z: phoneish() ? 2.0 : 1.7 }),
  crew: () => ({ p: new THREE.Vector3(7.6, 0, -0.6), z: phoneish() ? 2.3 : 1.9 }),
  curb: () => ({ p: new THREE.Vector3(20.4, 0, 1.6), z: phoneish() ? 2.1 : 1.8 }),
  yard: () => ({ p: new THREE.Vector3(ORDER_SPOT.x, 0, ORDER_SPOT.z - 0.5), z: phoneish() ? 2.0 : 1.7 }),
};
function areaAt(x, z) {
  if (x < LX(-11)) return x > LX(-27) && z > -0.5 && z < 5.6 && S.level >= ORDER_LEVEL ? 'yard' : null; // the Customs lot
  if (x >= 16.3 && z < 8) return 'curb';
  if (x >= 9.4 && z < 4.6) return 'lounge';
  if (x >= 6 && x < 9.4 && z < 4.6) return 'crew';
  if (z <= 1.6) return 'garage';
  return null;
}
let areaNow = null;
function zoomArea(name) {
  const a = AREAS[name] && AREAS[name](); if (!a) return;
  areaNow = name; camFocus(a.p, a.z); syncOverviewBtn(); if (waitBtn) syncWaitBtn();
}
function overview() { areaNow = null; if (waitBtn) syncWaitBtn(); panVel.x = panVel.y = 0; camState.want.copy(HOME()); camState.wantZoom = 1; syncOverviewBtn(); }
let ovBtn = null;
function syncOverviewBtn() {
  if (!ovBtn) { ovBtn = document.createElement('button'); ovBtn.id = 'ovBtn'; ovBtn.className = 'btn sm'; ovBtn.innerHTML = '&#x2922; Overview'; ovBtn.onclick = (e) => { e.stopPropagation(); AU.click(); if (UI.view) closeSheet(); overview(); }; $('#app').appendChild(ovBtn); }
  ovBtn.hidden = !(camState.wantZoom > 1.15) || !!UI.view || RACE.active || camState.scene !== 'shop';
  if (!rotBtn) { rotBtn = document.createElement('button'); rotBtn.id = 'rotBtn'; rotBtn.className = 'btn sm'; rotBtn.title = 'Turn the camera'; rotBtn.innerHTML = '&#x21bb;'; rotBtn.onclick = (e) => { e.stopPropagation(); AU.click(); camState.wantYaw += Math.PI / 2; }; $('#app').appendChild(rotBtn); }
  rotBtn.hidden = !!UI.view || RACE.active;
  inboxSync();
}
let rotBtn = null;
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), _gp = new THREE.Vector3();
function tapAt(x, y) {
  if (NET.visit) { if (UI.view) closeSheet(); return; } // visiting is look-only
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, cam);
  const hits = ray.intersectObjects(pickables, false).filter((h) => h.object.userData.pick && !h.object.userData.off);
  const cw = crewAtScreen(x, y);
  if (cw && (!hits.length || crewChars[cw].atBay === -1 || hits[0].object.userData.pick.type !== 'bay')) { if (UI.view) closeSheet(); crewTap(cw); return; }
  if (!hits.length) {
    if (UI.view) { closeSheet(); return; }
    if (!ray.ray.intersectPlane(_groundPlane, _gp)) return;
    const a = areaAt(_gp.x, _gp.z);
    if (!a || (areaNow === a && camState.wantZoom > 1.15)) overview(); else { AU.click(); zoomArea(a); }
    return;
  }
  const d = hits[0].object.userData.pick;
  if (d.type === 'bay') tapBay(d.i);
  else if (d.type === 'slot') tapSlot(d.i);
  else if (d.type === 'podium') { if (PODIUM.uid != null && S.cars.some((c) => c.uid === PODIUM.uid)) { AU.click(); openCars(PODIUM.uid); } }
  else if (d.type === 'lot') { const c = S.cars[d.i]; if (c) { AU.click(); openCars(c.uid); } }
  else if (d.type === 'curb') { const c = S.curb.find((k) => k.spot === d.i); if (c) tapCurb(c.key); }
  else if (d.type === 'future') tapFuture(d.kind);
  else if (d.type === 'order') tapOrderCar();
  else if (d.type === 'casino') { if (CASINO_POS) camFocus(CASINO_POS.clone().add(new THREE.Vector3(0, 0, -2)), 1.5); CAS_FLASH = performance.now() + 900; AU.click(); setTimeout(casinoMenu, 380); }
  else if (d.type === 'prank') cleanPranks();
  else if (d.type === 'mini') collectMini();
}

/* ---- tap a worker on the shop floor: they react and say something; tap the bubble for their staff card */
const _ct = new THREE.Vector3();
function crewAtScreen(x, y) {
  if (RACE.active || camState.scene !== 'shop') return null;
  let best = null, bd = 1e9;
  for (const id of S.crew) {
    const ch = crewChars[id]; if (!ch || !ch.obj.visible || sceneOf(ch.obj.position) !== 'shop') continue;
    const foot = screenOf(_ct.copy(ch.obj.position)), head = screenOf(_ct.copy(ch.obj.position).setY(ch.obj.position.y + 1.7));
    const hgt = Math.max(18, foot.y - head.y), hw = Math.max(16, hgt * 0.42);
    if (x < foot.x - hw || x > foot.x + hw || y < head.y - 10 || y > foot.y + 6) continue;
    const d = Math.abs(x - foot.x) + Math.abs(y - (head.y + foot.y) / 2) * 0.5; if (d < bd) { bd = d; best = id; }
  }
  return best;
}
const CREW_LINES = {
  any: ['Need anything, boss?', 'This shop has the best coffee on the street.', 'I could fix a car in my sleep. Please do not test that.', 'Who keeps moving my 10 mm socket?', 'Ask me about my favorite wrench. Actually, please don\'t.', 'Is it lunch yet?', 'I hear a car pulling in.', 'Every car leaves cleaner than it came. That\'s the rule.'],
  mech: ['Engines talk. I listen.', 'Point me at the hardest job you\'ve got.', 'If it rattles, I\'ll find it.'],
  custom: ['That paint job out front? Mine.', 'Chrome is a lifestyle.', 'Give me a dull car and I\'ll give you a shiny one.'],
  racer: ['Put me behind the wheel already.', 'I shift on the beat. Every time.', 'Half a mile is plenty of room to pass someone.'],
  desk: ['I have three great people for you to meet.', 'The phone has not stopped ringing today.'],
  bay: ['Almost done with this one.', 'Hand me that light, would you?', 'This one needs a little extra love.', 'On it!'],
  twirl: ['Spinning for customers!', 'My arms are made of steel now.'],
  tired: ['Still catching my breath from that race.'],
};
let crewBubble = null;
function crewTap(id) {
  const ch = crewChars[id], d = crewDef(id); if (!ch || !d) return;
  AU.click();
  if (crewBubble) { crewBubble.L.remove(); crewBubble = null; }
  const atBay = ch.atBay !== -1, walking = [...movers].some((m) => m.obj === ch.obj);
  const pool = atBay ? CREW_LINES.bay : S.twirl === id ? CREW_LINES.twirl : d.raceCd > now() ? CREW_LINES.tired : [...CREW_LINES.any, ...(CREW_LINES[d.type] || [])];
  if (!atBay && !walking && S.twirl !== id && !ch.gag) { ch.play('emote-yes'); setTimeout(() => { if (ch.atBay === -1 && ch.cur !== 'walk' && ![...movers].some((m) => m.obj === ch.obj)) ch.play('idle'); }, 1500); }
  IDV.peek = id; camFocus(ch.obj.position.clone().setY(0.9), 2.7);
  setTimeout(() => { if (IDV.peek === id && !RACE.active && !MG.active) idvOpen(id); else if (IDV.peek === id) IDV.peek = null; }, 620);
}

/* ------------------------------------------------------------------ day / night by local clock */
let todT = -1;
function applyTimeOfDay(force) {
  const d = new Date(); let h = d.getHours() + d.getMinutes() / 60;
  try { const dbg = localStorage.getItem('lugnut-debug-hour'); if (dbg) h = +dbg; } catch (e) { /* */ }
  if (!force && Math.abs(h - todT) < 0.05) return; todT = h;
  // night factor 0 (day) .. 1 (night)
  let n = 0;
  if (h < 5.5 || h > 20.5) n = 1; else if (h < 7.5) n = 1 - (h - 5.5) / 2; else if (h > 18.5) n = (h - 18.5) / 2;
  const dusk = Math.max(0, 1 - Math.abs(n - 0.5) * 2);
  const sky = new THREE.Color(shopLook().sky || '#79b4dc').lerp(new THREE.Color('#ffb38a'), dusk * 0.6).lerp(new THREE.Color('#25305a'), n * 0.85);
  scene.background = sky; document.body.style.background = '#' + sky.getHexString();
  hemi.intensity = lerp(0.82, 0.46, n); hemi.color.set('#dff1ff').lerp(new THREE.Color('#6f86e8'), n);
  sun.intensity = lerp(2.0, 0.5, n); sun.color.set('#fff3dc').lerp(new THREE.Color('#ff9a5a'), dusk * 0.7).lerp(new THREE.Color('#9fb4ff'), n * 0.8);
  scene.environmentIntensity = lerp(0.32, 0.17, n);
  lightPools.forEach((m) => { m.opacity = n * 0.55; });
  shopLights.forEach((l) => { l.intensity = n * 22; l.visible = n > 0.02; });
  setBloomForNight(n);
  NIGHT = n;
  lamps.forEach((l) => { l.m.emissiveIntensity = l.street ? lerp(l.off || 0, l.on, n) : lerp(l.off ?? 0, l.on, Math.max(n, 0.35)); });
}

/* ------------------------------------------------------------------ DRAG RACE */
const RACE = { active: false, cam: null };
const SCALE = 1 / 1.8; // world units per metre
const DIST = RP.DIST;
function buildRaceScene() {
  const rs = new THREE.Scene();
  rs.background = new THREE.Color('#1c2547');
  rs.fog = new THREE.Fog('#1c2547', 60, 190);
  rs.environment = scene.environment; rs.environmentIntensity = 0.35;
  rs.add(new THREE.HemisphereLight('#b9c8ff', '#3a3340', 0.9));
  const s = new THREE.DirectionalLight('#ffe6c4', 1.6); s.position.set(20, 30, 20); rs.add(s);
  const len = DIST * SCALE + 120;
  const road = new THREE.Mesh(new THREE.PlaneGeometry(len, 9), new THREE.MeshStandardMaterial({ map: canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#3d414a'; g.fillRect(0, 0, w, h); speckle(g, w, h, 4000, ['#30333b', '#4b5059'], 2); g.fillStyle = '#f4f1e8'; g.fillRect(0, h / 2 - 2, w, 4); g.fillRect(0, 6, w, 4); g.fillRect(0, h - 10, w, 4); g.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 0; x < w; x += 64) { g.fillRect(x, 26, 40, 12); g.fillRect(x + 20, h - 40, 40, 12); } }, [len / 8, 1]), roughness: 0.9 }));
  road.rotation.x = -Math.PI / 2; road.position.set(len / 2 - 40, 0, 0); rs.add(road); RACE.road = road;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(len + 200, 200), new THREE.MeshStandardMaterial({ color: '#2f4a3a', roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(len / 2 - 40, -0.03, 0); rs.add(ground); RACE.ground = ground;
  // start + finish lines
  const chk = canvasTex(64, 256, (g, w, h) => { for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) { g.fillStyle = ((x + y) / 16) % 2 ? '#111' : '#fff'; g.fillRect(x, y, 16, 16); } });
  [0, DIST * SCALE].forEach((x) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 9), new THREE.MeshBasicMaterial({ map: chk })); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.01, 0); rs.add(l); });
  // barriers (instanced)
  const bGeo = new THREE.BoxGeometry(3.6, 0.7, 0.3); const bMat = new THREE.MeshStandardMaterial({ color: '#e9e4da', roughness: 0.7 });
  const n = Math.ceil(len / 4); const bars = new THREE.InstancedMesh(bGeo, bMat, n * 2); const m4 = new THREE.Matrix4(); let k = 0;
  const cA = new THREE.Color('#ff5a36'), cB = new THREE.Color('#f4f1e8');
  for (let i = 0; i < n; i++) for (const z of [-4.8, 4.8]) { m4.makeTranslation(-40 + i * 4, 0.35, z); bars.setMatrixAt(k, m4); bars.setColorAt(k, i % 2 ? cA : cB); k++; }
  rs.add(bars);
  // light poles + crowd stands
  const poleMat = new THREE.MeshStandardMaterial({ color: '#2b2f38' }); const headMat = new THREE.MeshStandardMaterial({ color: '#fff', emissive: '#fff2c4', emissiveIntensity: 2 });
  for (let x = -20; x < len - 40; x += 22) for (const z of [-7, 7]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 7, 6), poleMat); p.position.set(x, 3.5, z); rs.add(p);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 0.6), headMat); hd.position.set(x, 7, z * 0.92); rs.add(hd);
  }
  const standMat = new THREE.MeshStandardMaterial({ color: '#5a6170' });
  const crowdGeo = new THREE.BoxGeometry(0.4, 0.6, 0.4); const crowdN = 2200; const crowd = new THREE.InstancedMesh(crowdGeo, new THREE.MeshStandardMaterial({ roughness: 0.8 }), crowdN);
  const ccols = ['#ff5a36', '#ffc533', '#22b89a', '#3cc8ff', '#f4f1e8', '#8b5cf6', '#ff5fa2'].map((c) => new THREE.Color(c)); let ci = 0;
  for (let sIdx = 0; sIdx < Math.ceil((len - 40) / 38); sIdx++) {
    const sx = -10 + sIdx * 38;
    for (let r = 0; r < 4; r++) { const st = new THREE.Mesh(new THREE.BoxGeometry(26, 0.6, 1.4), standMat); st.position.set(sx, 0.3 + r * 0.6, -9.5 - r * 1.4); rs.add(st);
      for (let q = 0; q < 34 && ci < crowdN; q++) { if (Math.random() < 0.25) continue; m4.makeTranslation(sx - 12.5 + q * 0.75 + rand(-0.1, 0.1), 0.9 + r * 0.6, -9.5 - r * 1.4); crowd.setMatrixAt(ci, m4); crowd.setColorAt(ci, pick(ccols)); ci++; } }
  }
  crowd.count = ci; rs.add(crowd);
  // christmas tree
  const tree = new THREE.Group(); tree.position.set(2.2, 0, 0); rs.add(tree);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.2, 0.25), poleMat); post.position.y = 1.6; tree.add(post);
  const bulbs = [];
  ['#ffb000', '#ffb000', '#ffb000', '#2dff6a'].forEach((c, i) => { for (const z of [-0.32, 0.32]) { const m = new THREE.MeshStandardMaterial({ color: '#222', emissive: c, emissiveIntensity: 0 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 8), m); b.position.set(0, 3.0 - i * 0.45, z); tree.add(b); bulbs.push({ m, i }); } });
  // finish gantry
  const gant = new THREE.Group(); gant.position.x = DIST * SCALE; rs.add(gant);
  [-5, 5].forEach((z) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6, 0.4), poleMat); p.position.set(0, 3, z); gant.add(p); });
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 1.6), new THREE.MeshStandardMaterial({ map: signTex('FINISH', '#ff5a36', '#fff', 1024, 160), emissive: '#fff', emissiveIntensity: 0.4 })); banner.material.emissiveMap = banner.material.map; banner.position.set(0, 5.6, 0); banner.rotation.y = -Math.PI / 2; gant.add(banner);
  const startB = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 1.6), new THREE.MeshStandardMaterial({ map: signTex('LUGNUT LANE DRAGWAY', '#22b89a', '#fff', 1024, 160), emissive: '#fff', emissiveIntensity: 0.4 })); startB.material.emissiveMap = startB.material.map; startB.position.set(16, 5.6, 0); startB.rotation.y = -Math.PI / 2; rs.add(startB);
  [-5.4, 5.4].forEach((z) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6, 0.4), poleMat); p.position.set(16, 3, z); rs.add(p); });
  // speed streak particles
  const sgeo = new THREE.BufferGeometry(); const sp = new Float32Array(300 * 3); for (let i = 0; i < 300; i++) { sp[i * 3] = rand(-40, len); sp[i * 3 + 1] = rand(0.2, 5); sp[i * 3 + 2] = rand(-12, 12); }
  sgeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  RACE.smoke = [];
  for (let i = 0; i < 48; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, color: '#d9dde4', transparent: true, opacity: 0, depthWrite: false })); sp.visible = false; rs.add(sp); RACE.smoke.push({ sp, life: 0 }); }
  RACE.smokeI = 0;
  RACE.scene = rs; RACE.bulbs = bulbs;
  RACE.cam = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 400);
}

// physics lives in race.js (shared with the balance tests)
const { makeRacer, stepRacer } = RP;
function doShift(r) { return RP.doShift(r); }
function perfectZone(r) { const z = r.zone || RP.newZone(r); return [z.lo, z.hi]; }
let raceEls = null;
function wipe() {
  const el = $('#wipe');
  if (!el || matchMedia('(prefers-reduced-motion:reduce)').matches) return Promise.resolve();
  el.hidden = false; el.classList.remove('out'); void el.offsetWidth; el.classList.add('in');
  return new Promise((res) => setTimeout(() => { res(); requestAnimationFrame(() => { el.classList.remove('in'); el.classList.add('out'); setTimeout(() => { el.hidden = true; el.classList.remove('out'); }, 380); }); }, 300));
}
// one race change at a time: a start or a leave that is still wiping the screen blocks the next one,
// so a quick double tap can't start two races or leave the race screen half torn down
let raceBusy = false;
async function startRace(tier, opts = {}) {
  if (raceBusy) return false; raceBusy = true; document.body.classList.add('raceBusy');
  try { await startRace0(tier, opts); return true; } catch (e) { console.warn('race start', e); return false; } finally { raceBusy = false; document.body.classList.remove('raceBusy'); }
}
// street rivals: matched near your car's PI inside the tier's band. Dec 12: Jordan asked for harder races, so rivals now sit a little above you
// and carry more power. The first few races stay gentle.
const RIVAL = { hp: [1.22, 0.32], pi: [-40, 40] }; // power: 1.22 - 0.32 x the tier's driving skill, aimed at about 6 wins in 10
function rivalPi(ms, tier) { return Math.round(clamp(ms.pi + (S.stats.races < 3 ? rand(-100, -45) : rand(RIVAL.pi[0], RIVAL.pi[1])), tier.pi[0], tier.pi[1])); }
function rivalHp(opi, t, g, n, tier) { const m = S.stats.races < 3 ? 1 : clamp(RIVAL.hp[0] - RIVAL.hp[1] * ((tier && tier.ai && tier.ai[2]) || 0.5), 1, 1.18); return Math.max(80, (opi - 80 - t * 20 - g * 15 - n * 30) / 0.9) * m; }
async function startRace0(tier, opts = {}) {
  if (PV) pvCancel(true);
  if (!RACE.scene) buildRaceScene();
  const me = S.cars.find((c) => c.uid === S.activeCar); const md = carDef(me.id); const ms = carStats(me);
  const rtype = typeOfTier(tier), myFit = carFit(me, rtype);
  let drv = S.driver; if (drv !== 'you' && (!crewDef(drv) || crewDef(drv).raceCd > now() || crewBusy(drv) === 'trip')) { if (drv !== 'you') toast(`${crewDef(drv) ? crewDef(drv).name.split(' ')[0] + ' is resting' : 'No driver'}, so you're driving.`); drv = 'you'; }
  const dMult = driverMult(drv); if (drv !== 'you') takeCrew(drv); if (drv !== 'you') { S.staff[drv].raceCd = now() + RACE_REST; saveSoon(); }
  // opponent
  // rivals are matched near your car's PI, inside the tier's band
  let opi = rivalPi(ms, tier);
  let oppDef = CARS.filter((x) => !x.special && fitFor(x.model, rtype) !== 'poor').sort((a, b) => Math.abs(carStats({ id: a.id, eng: 0, tires: 0, gear: 0, nitro: 0 }).pi - opi) - Math.abs(carStats({ id: b.id, eng: 0, tires: 0, gear: 0, nitro: 0 }).pi - opi))[randi(0, 2)];
  // rivals carry about the same parts as you, so a matched PI means a matched race (not a stock car with a huge engine)
  const otires = me.tires || 0, ogear = me.gear || 0, onitro = me.nitro ? 1 : 0;
  let ohp = rivalHp(opi, otires, ogear, onitro, tier);
  const look = opts.opp && opts.opp.look;
  if (look) { oppDef = carDef(look.id); const os = carStats(look); ohp = os.hp; opi = opts.opp.pi || os.pi; }
  const bl = opts.bl || null;
  if (bl) { oppDef = carDef(bl.car); ohp = blHp(bl); opi = blPi(bl); }
  await need(['car:' + md.model, 'car:' + oppDef.model]);
  R = {
    drv, tier, phase: 'pre', t: 0, light: -1, me: makeRacer(ms.hp * myFit.mult * dMult, me.tires, me.gear, me.nitro, null, bmOf(me)), op: bl ? makeRacer(ohp * FIT[fitFor(oppDef.model, rtype)].mult, bl.tires, bl.gear, bl.nitro, bl.ai, bl.bm) : makeRacer(ohp, look ? look.tires : otires, look ? look.gear : ogear, look ? look.nitro || 0 : onitro, tier.ai), bl,
    live: opts.live ? { ...opts.live } : null, cash: !!opts.cash && !opts.bl && !opts.live, wager: opts.opp && !opts.bl ? wagerOk(opts.wager) : 0,
    oppName: bl ? `#${bl.rank} ${bl.name}` : opts.opp ? opts.opp.name : pick(RIVALS), oppPi: opi, jump: false, greenAt: 0, result: null, msgT: 0,
  };
  R.me.harder = tier.harder || 1; RP.newZone(R.me); RP.newZone(R.op);
  raceEvents();
  R.op.react = rand(R.op.ai[0], R.op.ai[1]);
  if (RACE.smoke) RACE.smoke.forEach((p) => p.sp.material.color.set(me.smoke || '#d9dde4'));
  // build cars
  disposeCar(RACE.myCar); disposeCar(RACE.opCar);
  RACE.myCar = makeCar(md.model, me); RACE.opCar = makeCar(oppDef.model, look || (bl ? { paint: bl.paint, rims: 'black', ride: 'lowered', glow: bl.boss ? '#ff3df2' : null } : null) || { paint: pick(PAINTS.filter((p) => p !== me.paint)), rims: pick(['black', 'chrome', 'gold']), glow: Math.random() < 0.4 ? pick(GLOWS) : null });
  [RACE.myCar, RACE.opCar].forEach((c, i) => { c.root.rotation.y = Math.PI / 2; c.root.position.set(-0.6, 0, i === 0 ? 2.2 : -2.2); RACE.scene.add(c.root); });
  RACE.bulbs.forEach((b) => (b.m.emissiveIntensity = 0));
  AU.whoosh(); await wipe();
  RACE.active = true; document.body.classList.add('racing');
  $('#race').hidden = false; $('#hud').style.display = 'none'; $('#nav').style.display = 'none'; $('#hint').hidden = true;
  $('#rMeName').textContent = `${md.name} · ${myFit.name}${drv !== 'you' ? ` · ${crewDef(drv).name.split(' ')[0]} driving` : ''}`;
  if (RACE.road) { RACE.road.material.color.set(rtype === 'offroad' ? '#c79a62' : '#ffffff'); RACE.ground.material.color.set(rtype === 'offroad' ? '#6b5434' : rtype === 'drift' ? '#3b3350' : '#2f4a3a'); } $('#rOpName').textContent = `${R.oppName} (PI ${opi})`;
  $('#rNos').hidden = !R.me.nitroLeft; nosLabel();
  setRaceBtn('GAS', ''); $('#rBtn').style.visibility = ''; $('#rMsg').className = ''; clearFireworks();
  raceMsg(tier.season ? tier.name : `${RACE_TYPES[rtype].name} race`); AU.init(); AU.startEngine(); AU.setRpm(1100, 0.2);
  R.lightStart = R.live ? 2.4 : 1.4 + rand(0, 0.8);
  if (R.live) setPresence({ busy: true, race: { id: R.live.id, x: 0, v: 0, done: false } });
  RACE.camPos = null; RACE.cam.fov = innerWidth / innerHeight < 0.8 ? 68 : 48;
}
let R = null;
function setRaceBtn(txt, cls) { const b = $('#rBtn'); b.textContent = txt; b.className = cls; }
function raceMsg(t, dur = 0) { $('#rMsg').textContent = t; R.msgT = dur; }
let gradeTimer = 0;
function raceGrade(t, col) { const g = $('#rGrade'); g.textContent = t; g.style.color = col || ''; g.classList.add('show'); clearTimeout(gradeTimer); gradeTimer = setTimeout(() => g.classList.remove('show'), 700); }
function raceTap() {
  if (!R || !RACE.active) return;
  AU.init();
  if (R.phase === 'pre' || R.phase === 'tree') {
    if (R.light < 3) { R.jump = true; R.me.launched = false; finishRace('jump'); return; }
    R.me.launched = true; R.me.react = R.t - R.greenAt; R.phase = 'run';
    raceGrade(R.me.react < 0.2 ? `Great launch ${R.me.react.toFixed(3)}s` : `Reaction ${R.me.react.toFixed(3)}s`, R.me.react < 0.2 ? '#7ef0cf' : '#ffc533');
    setRaceBtn('SHIFT', 'shift'); AU.noise(0.4, 0.2, 400);
    return;
  }
  if (R.phase === 'run' && R.me.launched && !R.me.finished) {
    if (R.me.g >= R.me.ng) { gunTap(); return; }
    const g = doShift(R.me); if (!g) return;
    AU.shift(); if (g === 'Elite') AU.elite(); buzz(g === 'Elite' ? [15, 30, 15] : 12);
    raceGrade(g === 'Elite' ? 'ELITE SHIFT! Big boost' : g === 'Good' ? 'Good shift' : g === 'Early' ? 'Too early! Engine bogged' : 'Too late! Lost speed', g === 'Elite' ? '#5fd4ff' : g === 'Good' ? '#7ef0cf' : '#ff8a6a');
    if (g === 'Early' || g === 'Late') { AU.tone(150, 0.25, 'sawtooth', 0.07); buzz([40, 30, 40]); }
    if (R.me.g >= R.me.ng) setRaceBtn(R.me.ng + 'th', 'shift');
  }
}
$('#rBtn').addEventListener('pointerdown', (e) => { e.preventDefault(); raceTap(); });
// the nitrous button shows how many shots are left; tap it any time after launch for a big push
function nosLabel() { const b = $('#rNos'); if (!R) return; const n = R.me.nitroLeft; b.innerHTML = `NOS<small>${n > 1 ? '×' + n : n === 1 ? 'tap!' : ''}</small>`; b.classList.toggle('ready', !!R.me.launched && n > 0 && R.me.nitroT <= 0); }
$('#rNos').addEventListener('pointerdown', (e) => { e.preventDefault(); if (R && R.me.launched && R.me.nitroLeft > 0 && R.me.nitroT <= 0) { R.me.nitroLeft--; R.me.nitroT = 2.2; nosLabel(); if (R.me.nitroLeft <= 0) setTimeout(() => { if (R && R.me.nitroLeft <= 0) $('#rNos').hidden = true; }, 2200); AU.noise(1.2, 0.3, 900); buzz(25); raceGrade('NITROUS!', '#3cc8ff'); } });
// ramps on the way: tap JUMP as you reach the lip. Perfect timing pays a big boost on landing, good timing a small one,
// too early or no tap at all and you bottom out and lose speed. The window is in seconds, so it feels the same at any speed.
const JUMP = { show: 1.5, good: 0.42, perfect: 0.16 }; // seconds before the lip
function raceEvents() {
  if (RACE.evObjs) RACE.evObjs.forEach((o) => { RACE.scene.remove(o); o.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); });
  RACE.evObjs = []; R.events = [];
  const spans = [[0.13, 0.21], [0.31, 0.4], [0.5, 0.6], [0.7, 0.82]], n = randi(3, 4), use = spans.slice().sort(() => Math.random() - 0.5).slice(0, n).sort((a, b) => a[0] - b[0]);
  if (!RACE.rampMat) {
    const tex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#ffc533'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f2633'; for (let k = -2; k < 6; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32 + 16, 0); g.lineTo(k * 32 + 16 + h, h); g.lineTo(k * 32 + h, h); g.closePath(); g.fill(); } });
    RACE.rampMat = [new THREE.MeshStandardMaterial({ color: '#59606e', roughness: 0.7 }), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 })];
  }
  // a wedge: flat on the road, rising toward the finish
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(2.8, 0); sh.lineTo(2.8, RAMP_H); sh.closePath();
  for (const sp of use) {
    const x = DIST * rand(sp[0], sp[1]);
    const e = { kind: 'ramp', x, me: null, op: null, objs: {} };
    for (const [who, z] of [['me', 2.2], ['op', -2.2]]) {
      const g = new THREE.Group(); g.position.set(rampLip(x) - 2.8, 0, z);
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 2.3, bevelEnabled: false }); geo.translate(0, 0, -1.15);
      const w = new THREE.Mesh(geo, RACE.rampMat); w.castShadow = true; w.receiveShadow = true; g.add(w);
      RACE.scene.add(g); RACE.evObjs.push(g); e.objs[who] = g;
    }
    R.events.push(e);
  }
  $('#rEvt').hidden = true; $('#rJump').hidden = true; R.evOn = null; $('#rGun').hidden = true; R.gunOn = false; R.gunTaps = 0;
}
// grade: 'perfect' | 'good' | 'early' | 'miss'
function evApply(r, grade) {
  const air = (h, dur) => { r.air = { t0: R ? R.t : 0, h, dur }; }; // leaves the lip at ramp height
  if (grade === 'perfect') { r.evB = 1.5; air(1.25, 0.75); return; }
  if (grade === 'good') { r.evB = 0.6; air(0.8, 0.6); return; }
  r.v *= 0.92; r.bog = 0.5; r.bogMul = 0.55; air(0.3, 0.32);
}
const JUMP_TXT = { perfect: ['PERFECT JUMP! Big boost', '#ffd23f'], good: ['Good jump', '#7ef0cf'], early: ['Jumped too early! Bottomed out', '#ff8a6a'], miss: ['Missed the jump! Bottomed out', '#ff8a6a'] };
function evTick() {
  const me = R.me, op = R.op;
  let near = null;
  for (const e of R.events) {
    const tt = me.v > 1 ? (e.x - me.x) / me.v : 99;
    if (me.launched && !me.finished && e.me !== 'done' && e.x > me.x && tt < JUMP.show && !near) near = e;
    if (me.launched && e.me !== 'done' && me.x >= e.x) {
      const grade = e.me === 'perfect' || e.me === 'good' ? e.me : e.me === 'early' ? 'early' : 'miss';
      e.me = 'done'; evApply(me, grade);
      const [txt, col] = JUMP_TXT[grade]; raceGrade(txt, col);
      if (grade === 'perfect') { AU.tone(1320, 0.1, 'triangle', 0.08); AU.tone(1760, 0.12, 'triangle', 0.07, 0.08); buzz([15, 30, 15]); }
      else if (grade === 'good') AU.tone(1320, 0.1, 'triangle', 0.07);
      else { AU.noise(0.25, 0.25, 300); buzz([60, 30, 60]); }
    }
    // the rival rolls for it when they get there
    if (!R.live && op.launched && e.op === null && op.x >= e.x) {
      const pg = clamp(((op.ai && op.ai[2]) || 0.5) + ((op.ai && op.ai[3]) || 0.04), 0.35, 0.9), pp = clamp(((op.ai && op.ai[3]) || 0.04) * 2.5, 0.05, 0.5), p = Math.random();
      const grade = p < pp ? 'perfect' : p < pg ? 'good' : 'miss'; e.op = grade; evApply(op, grade);
    }
  }
  if (near !== R.evOn) {
    R.evOn = near; const b = $('#rEvt');
    if (near) { b.textContent = 'JUMP!'; b.dataset.k = 'ramp'; b.hidden = near.me !== null; $('#rJump').hidden = false; raceMsg('Ramp ahead!', 0.9); AU.tone(990, 0.06, 'square', 0.06); }
    else { b.hidden = true; $('#rJump').hidden = true; }
  }
  if (near) { // the timing bar: the marker slides right as the lip gets close, the green is a good jump, the gold a perfect one
    const tt = me.v > 1 ? (near.x - me.x) / me.v : JUMP.show, pct = (s) => clamp((1 - s / JUMP.show) * 100, 0, 100);
    $('#rJm').style.left = pct(tt) + '%';
    if (!R.jumpBarSet) { R.jumpBarSet = true; $('#rJg').style.left = pct(JUMP.good) + '%'; $('#rJg').style.width = (100 - pct(JUMP.good)) + '%'; $('#rJp').style.left = pct(JUMP.perfect) + '%'; $('#rJp').style.width = (100 - pct(JUMP.perfect)) + '%'; }
  }
  // slipstream: tuck in right behind the other car for a little extra pull
  if (!R.live) {
    me.draft = me.launched && !me.finished && op.x > me.x && op.x - me.x < 18;
    op.draft = op.launched && !op.finished && me.x > op.x && me.x - op.x < 18;
  }
  const d = $('#rDraft'); if (d) { const on = !!me.draft; if (d.hidden === on) d.hidden = !on; }
}
function evTap() {
  if (!R || !R.evOn || R.evOn.me !== null) return;
  const me = R.me, e = R.evOn, tt = me.v > 1 ? (e.x - me.x) / me.v : 99;
  e.me = tt <= JUMP.perfect ? 'perfect' : tt <= JUMP.good ? 'good' : 'early';
  $('#rEvt').hidden = true; AU.click(); buzz(15);
  if (e.me === 'early') raceGrade('Too early!', '#ff8a6a');
}
// how high a car is off the road right now, for the jump arc
function rampLip(x) { return -0.6 + x * SCALE + 1.0; } // world x of a ramp's lip: the car's front wheels are on it the moment it counts
function airOf(r, wx) {
  const a = r.air;
  if (a && R) { const k = (R.t - a.t0) / a.dur; if (k >= 1) r.air = null; else return Math.max(0, RAMP_H * (1 - k) + a.h * 4 * k * (1 - k)); }
  if (!R || !R.events) return 0; // rolling up a ramp
  const fx = wx + 1.0; for (const e of R.events) { const lip = rampLip(e.x); if (fx > lip - 2.8 && fx <= lip) return RAMP_H * (fx - (lip - 2.8)) / 2.8; }
  return 0;
}
const RAMP_H = 0.55;
$('#rEvt').addEventListener('pointerdown', (e) => { e.preventDefault(); evTap(); });
// GUN IT: the very last stretch. A big button comes up at the bottom; tap it as fast as you can for a small push.
function gunTap() {
  if (!R || R.phase !== 'run' || !RP.gunTap(R.me)) return;
  R.gunTaps = (R.gunTaps || 0) + 1; buzz(8);
  AU.tone(520 + Math.min(14, R.gunTaps) * 30, 0.04, 'square', 0.04);
  const b = $('#rGun'); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
}
function gunTick() {
  const me = R.me, on = R.phase === 'run' && RP.inStretch(me), b = $('#rGun');
  if (!on && !R.gunWarn && R.phase === 'run' && RP.nearStretch && RP.nearStretch(me)) { R.gunWarn = 1; raceGrade('GET READY TO GUN IT...', '#ffd23a'); AU.tone(520, 0.06, 'square', 0.05); }
  if (on !== R.gunOn) {
    R.gunOn = on; b.hidden = !on;
    if (on) { raceGrade('FINAL STRETCH! GUN IT!', '#ff9a3c'); AU.tone(660, 0.08, 'square', 0.07); AU.tone(990, 0.1, 'square', 0.07, 0.08); buzz([20, 20, 20]); }
  }
  if (on) { const k = clamp((me.gun || 0) / RP.GUN.cap, 0, 1); $('#rGunF').style.width = (k * 100).toFixed(1) + '%'; b.classList.toggle('max', k > 0.85); }
}
$('#rGun').addEventListener('pointerdown', (e) => { e.preventDefault(); gunTap(); });
window.addEventListener('keydown', (e) => { if (!RACE.active) return; if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) raceTap(); } if (e.code === 'KeyN') $('#rNos').dispatchEvent(new Event('pointerdown')); if (e.code === 'KeyE' || e.code === 'ArrowDown') { e.preventDefault(); evTap(); } });
$('#rQuit').onclick = () => { if (R && R.phase !== 'done') { R.phase = 'done'; } endRaceMode(); };
function aiStep(r, dt = 1 / 240) {
  const n = r.shifts.length; RP.aiStep(r); RP.aiNos(r); RP.aiGun(r, dt);
  if (r === (R && R.op) && r.shifts.length > n) { // show the rival's shift so their rolls are visible
    const g = r.shifts[r.shifts.length - 1], el = $('#rOpName');
    if (el) { el.dataset.g = g; el.classList.remove('opg'); void el.offsetWidth; el.classList.add('opg'); }
  }
}
function updateRace(dt) {
  if (!R) return;
  R.t += dt;
  const me = R.me, op = R.op;
  if (me.nitroLeft > 0 && !$('#rNos').hidden && $('#rNos').classList.contains('ready') !== (me.launched && me.nitroT <= 0)) nosLabel();
  // christmas tree
  if (R.phase === 'pre' && R.t > R.lightStart) { R.phase = 'tree'; R.treeT = R.t; R.light = -1; }
  if (R.phase === 'tree' || (R.phase === 'run' && R.light < 3)) {
    const k = Math.floor((R.t - R.treeT) / 0.5);
    if (k > R.light && k <= 3) {
      R.light = k; RACE.bulbs.forEach((b) => (b.m.emissiveIntensity = b.i === k ? 3 : (b.i < k && b.i < 3 ? 0.4 : 0)));
      AU.beep(k === 3);
      if (k === 3) { R.greenAt = R.treeT + 1.5; op.launchAt = R.greenAt + op.react; raceMsg('GO!', 0.7); }
      else raceMsg('');
    }
  }
  if (R.light === 3 && !op.launched && R.t >= op.launchAt) { op.launched = true; }
  const steps = Math.ceil(dt / (1 / 240));
  const h = dt / steps;
  if (R.live) { for (let i = 0; i < steps; i++) stepRacer(me, h); liveOpponent(dt); liveReport(); }
  else for (let i = 0; i < steps; i++) { stepRacer(me, h); stepRacer(op, h); aiStep(op, h); }
  if (R.phase === 'run') evTick();
  gunTick();
  if (R.msgT > 0) { R.msgT -= dt; if (R.msgT <= 0) $('#rMsg').textContent = ''; }
  // idle revving before launch
  if (!me.launched && R.phase !== 'done') { me.rpm = 1100 + Math.sin(R.t * 3) * 200 + (R.light >= 0 ? 1500 : 0); }
  if (me.finished) { // over the line: you lift off, the engine winds down as the car rolls to a stop
    if (!R.lineT) { R.lineT = R.t; AU.finishLine(!op.finished || op.et > me.et); AU.brake(1, 0.9); }
    const k = clamp((R.t - R.lineT) / 2.2, 0, 1); AU.setRpm(lerp(Math.min(me.rpm, 6200), 1100, k * (2 - k)), 0.15, (1 - k) * 0.8);
  } else AU.setRpm(me.rpm, me.launched ? 1 : 0.3, me.gv ? clamp(me.v / me.gv[me.ng - 1], 0, 1) : 0);
  if (me.finished && $('#rBtn').style.visibility !== 'hidden') { $('#rBtn').style.visibility = 'hidden'; $('#rNos').hidden = true; }
  if (R.phase === 'run' && me.rpm >= 6990 && me.g < me.ng && me.shifting <= 0) { me.limT = (me.limT || 0) + dt; if (me.limT > 0.35 && me.limWarn !== me.g) { me.limWarn = me.g; raceGrade('SHIFT NOW!', '#ff5a3c'); AU.tone(880, 0.08, 'square', 0.08); AU.tone(880, 0.08, 'square', 0.08, 0.12); } } else if (me) me.limT = 0;
  if (R.phase === 'run' && R.light === 3 && me.launched && me.rpm > perfectZone(me)[0] && me.g < me.ng && me.shifting <= 0) $('#rBtn').classList.add('hot'); else $('#rBtn').classList.remove('hot');
  // finish check: once both done or me done & op far
  if (R.live) {
    if (R.phase === 'run' && me.finished) { R.live.wait = (R.live.wait || 0) + dt; if (op.finished || R.live.wait > 15 || (R.live.gone || 0) > 4) finishRace(); }
    else if (R.phase === 'run' && (R.t - R.greenAt > 75 || (R.live.gone || 0) > 8)) finishRace();
  } else if (R.phase === 'run' && me.finished) {
    if (me.doneAt == null) me.doneAt = R.t;
    if (op.finished || R.t - me.doneAt > 5) { if (!op.finished) R.opEt = ghostEt(op); finishRace(); }
  } else if (R.phase === 'run' && op.finished && !me.finished && op.x >= DIST && me.x < DIST * 0.5 && R.t - R.greenAt > 60) finishRace();
  // visuals: past the line a car keeps rolling and brakes to a stop instead of freezing on the line
  const coast = (r) => { if (!r.finished || r.jumped) return; if (r.cx == null) { r.cx = Math.max(r.x, DIST); r.cv = r.trap || r.v; r.ft = R.t; } r.cv = Math.max(0, r.cv - (R.t - r.ft > 0.6 ? 16 : 3) * dt); r.cx = Math.min(r.cx + r.cv * dt, DIST + 130); };
  coast(me); if (!R.live) coast(op);
  const posX = (r) => (r.cx != null && !(R.live && r === op) ? r.cx : r.x), velOf = (r) => (r.cx != null && !(R.live && r === op) ? r.cv : r.v);
  const placeCar = (c, r, z) => { const wx = -0.6 + posX(r) * SCALE, y = airOf(r, wx); c.root.position.set(wx, y, z); c.spin += velOf(r) * SCALE * dt / 0.3; const squat = r.launched && r.t < 0.6 ? 0.06 : 0, pitch = r.air ? 0.22 * (1 - 2 * clamp((R.t - r.air.t0) / r.air.dur, 0, 1)) * Math.min(1, r.air.h) : 0; c.holder.rotation.z = lerp(c.holder.rotation.z, squat + pitch, r.air ? 0.35 : 0.2); };
  placeCar(RACE.myCar, me, 2.2); placeCar(RACE.opCar, op, -2.2);
  const puff = (r, z) => { const p = RACE.smoke[RACE.smokeI++ % RACE.smoke.length]; p.life = 1; p.sp.visible = true; p.sp.position.set(-0.6 + r.x * SCALE - 1.1, 0.3, z + rand(-0.5, 0.5)); p.sp.scale.setScalar(0.6); };
  [[me, 2.2], [op, -2.2]].forEach(([r, z]) => { if (r.launched && r.t < 1.1 - r.tires * 0.15 && Math.random() < 0.8) puff(r, z); });
  RACE.smoke.forEach((p) => { if (p.life <= 0) return; p.life -= dt * 1.1; p.sp.material.opacity = Math.max(0, p.life * 0.55); p.sp.scale.multiplyScalar(1 + dt * 1.8); p.sp.position.y += dt * 0.6; if (p.life <= 0) p.sp.visible = false; });
  spinWheels(RACE.myCar); spinWheels(RACE.opCar);
  const cx = RACE.myCar.root.position.x;
  const spd = velOf(me);
  if (R.post) postScene(dt);
  if (R.post && R.post.t > 0.5 && !R.post.jump) { // the result: circle the winner
    const wc = (R.post.win ? RACE.myCar : RACE.opCar).root.position, a = 0.9 + (R.post.t - 0.5) * 0.32;
    const want = new THREE.Vector3(wc.x - Math.cos(a) * 8.5, 3.2, wc.z + Math.sin(a) * 8.5);
    if (!RACE.camPos) RACE.camPos = want.clone(); RACE.camPos.lerp(want, 0.05);
    RACE.cam.position.copy(RACE.camPos); RACE.cam.lookAt(wc.x, 0.8, wc.z);
  } else if (me.finished && !(R.post && R.post.jump) && !(R.live && !op.finished) && op.launched && !op.finished) { // you're through: watch the other car come across the line
    const fx = DIST * SCALE - 0.6, want = new THREE.Vector3(fx + 7, 2.6, 6.5);
    if (!RACE.camPos) RACE.camPos = want.clone(); RACE.camPos.lerp(want, 0.06);
    RACE.cam.position.copy(RACE.camPos); RACE.cam.lookAt(Math.min(RACE.opCar.root.position.x, fx) - 4, 0.6, -1.2);
  } else {
  const tall = innerWidth / innerHeight < 0.8; // on a phone held upright, pull back toward the middle so both cars stay in view
  const want = tall ? new THREE.Vector3(cx - 10.5 - spd * 0.03, 4 + spd * 0.01, 1.3 + spd * 0.01) : new THREE.Vector3(cx - 8.5 - spd * 0.03, 3.4 + spd * 0.01, 5.2 + spd * 0.01);
  if (!RACE.camPos) RACE.camPos = want.clone(); RACE.camPos.lerp(want, 0.12);
  RACE.cam.position.copy(RACE.camPos);
  if (me.nitroT > 0 || me.boost > 0 || me.gun > 0.04) RACE.cam.position.y += rand(-0.03, 0.03);
  RACE.cam.lookAt(cx + 6, 0.3, tall ? -0.5 : -0.6);
  }
  RACE.cam.fov = lerp(RACE.cam.fov, (innerWidth / innerHeight < 0.8 ? 68 : 48) + spd * 0.15, 0.05); RACE.cam.updateProjectionMatrix();
  // HUD
  $('#rMeBar').style.width = clamp(me.x / DIST * 100, 0, 100) + '%';
  $('#rOpBar').style.width = clamp(op.x / DIST * 100, 0, 100) + '%';
  $('#rGear').textContent = me.launched ? me.g : 'N';
  $('#rSpd').textContent = Math.round(spd * 2.237);
  drawTach(me);
}
function spinWheels(c) { c.wheels.forEach((w) => { w.rotation.x = c.spin; }); }
const tachCtx = $('#tach').getContext('2d');
function drawTach(r) {
  const g = tachCtx, W = 300, H = 190, cx = 150, cy = 160, R0 = 130;
  g.clearRect(0, 0, W, H);
  const a0 = Math.PI * 1.05, a1 = Math.PI * 1.95, ang = (rpm) => a0 + (a1 - a0) * (rpm - 0) / 8000;
  g.lineCap = 'butt';
  g.beginPath(); g.arc(cx, cy, R0, a0 - 0.06, a1 + 0.06); g.lineWidth = 34; g.strokeStyle = '#1f2633'; g.stroke();
  g.beginPath(); g.arc(cx, cy, R0, a0, a1); g.lineWidth = 26; g.strokeStyle = '#f4f1e8'; g.stroke();
  const z = r.zone || RP.newZone(r);
  g.beginPath(); g.arc(cx, cy, R0, ang(z.lo), ang(z.hi)); g.strokeStyle = '#22b89a'; g.stroke();
  const em = (z.elo + z.ehi) / 2, ea = Math.max(0.012, ang(z.ehi) - ang(z.elo));
  g.beginPath(); g.arc(cx, cy, R0, ang(em) - ea / 2, ang(em) + ea / 2); g.strokeStyle = '#5fd4ff'; g.stroke();
  g.beginPath(); g.arc(cx, cy, R0, ang(7000), a1); g.strokeStyle = '#ff5a36'; g.stroke();
  g.fillStyle = '#1f2633'; g.font = '400 16px Bungee, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let k = 0; k <= 8; k++) { const a = ang(k * 1000); g.fillText(k, cx + Math.cos(a) * (R0 - 32), cy + Math.sin(a) * (R0 - 32)); }
  const a = ang(r.rpm);
  g.save(); g.translate(cx, cy); g.rotate(a); g.fillStyle = '#ff5a36'; g.strokeStyle = '#1f2633'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(0, -7); g.lineTo(R0 + 4, 0); g.lineTo(0, 7); g.closePath(); g.fill(); g.stroke(); g.restore();
  g.beginPath(); g.arc(cx, cy, 14, 0, Math.PI * 2); g.fillStyle = '#1f2633'; g.fill();
  g.font = '400 12px Bungee, sans-serif'; g.fillText('x1000 rpm', cx, cy - 34);
  zoneBar(r, z);
}
function zoneBar(r, z) {
  const bar = $('#zbar'); if (!bar) return;
  const show = r.launched && !r.finished && r.g < r.ng; bar.style.visibility = show ? 'visible' : 'hidden'; if (!show) return;
  const lo = z.lo - 450, hi = 7000, pct = (v) => clamp((v - lo) / (hi - lo) * 100, 0, 100);
  $('#zG').style.left = pct(z.lo) + '%'; $('#zG').style.width = (pct(z.hi) - pct(z.lo)) + '%';
  $('#zE').style.left = pct(z.elo) + '%'; $('#zE').style.width = (pct(z.ehi) - pct(z.elo)) + '%';
  $('#zN').style.left = pct(r.shifting > 0 ? lo : r.rpm) + '%';
}
function finishRace(reason) {
  { const gb = $("#rGun"); if (gb) gb.hidden = true; if (R) R.gunOn = false; }
  if (R.phase === 'done') return; R.phase = 'done';
  const me = R.me, op = R.op, t = R.tier;
  setRaceBtn('', ''); $('#rBtn').style.visibility = 'hidden'; $('#rNos').hidden = true; $('#rEvt').hidden = true; $('#rJump').hidden = true; $('#rDraft').hidden = true; if (R) R.evOn = null;
  const opEt = op.finished ? op.et : R.opEt || 0;
  const win = reason !== 'jump' && me.finished && (!opEt || me.et < opEt);
  R.post = { t: 0, win, jump: reason === 'jump', fwT: 0 };
  S.stats.races++;
  let purse = 0;
  if (win && t.id === 'legend') S.stats.legendWins = (S.stats.legendWins || 0) + 1;
  if (win && t.id === 'live') S.stats.liveWins = (S.stats.liveWins || 0) + 1;
  if (R.live) { if (reason === 'jump') { R.jump = true; liveReport(); } else liveReport(); }
  if (win) { S.stats.wins++; purse = R.cash ? cashPay(t) : t.purse; }
  if (R.drv && R.drv !== 'you' && reason !== 'jump') { wCarAdd(R.drv, 'r'); if (win) { wCarAdd(R.drv, 'rw'); wCarAdd(R.drv, 'm', purse); } }
  // best time on the 1 km track, from any clean finish (the old quarter-mile and half-mile bests stay in the save but are no longer shown)
  const prevBest = S.stats.long; R.newBest = false;
  if (reason !== 'jump' && me.finished && me.et > 5 && me.et < 90 && (!prevBest || me.et < prevBest)) { S.stats.long = me.et; R.newBest = !!prevBest; }
  let frostGem = 0; if (win && t.id === 'frost' && !R.cash && S.frostDay !== todayStr()) { S.frostDay = todayStr(); frostGem = 1; } // holiday race: one gem a day
  R.reward = R.cash ? { purse, xp: win ? Math.round(t.xp * 0.25) : 0, gems: 0 } : { purse, xp: win ? t.xp : Math.round(t.xp * 0.25), gems: win ? t.gems + frostGem : 0 };
  R.reward.bet = R.wager ? (win ? R.wager : -R.wager) : 0;
  setTimeout(() => {
    if (!R) return;
    AU.stopEngine();
    const gap = opEt && me.et ? Math.abs(me.et - opEt) : 9;
    raceMsg(reason === 'jump' ? 'RED LIGHT' : win ? 'YOU WIN!' : gap < 0.6 ? 'SO CLOSE' : 'BEATEN'); if (reason !== 'jump') $('#rMsg').className = 'banner ' + (win ? 'win' : 'lose');
    if (win) { AU.levelUp(); confetti(); } else AU.error();
    if (R.bl && reason !== 'jump') setTimeout(() => { if (R && RACE.active) blTalk(R.bl, win ? 'lose' : 'gloat', 3200); }, 700);
    setTimeout(() => {
      if (!R || !RACE.active) return;
      $('#modal').dataset.lock = '1';
      const perfect = me.shifts.filter((s) => s === 'Elite').length;
      const blWin = win && R.bl && reason !== 'jump';
      if (blWin) { S.bl.beaten[R.bl.rank] = true; S.bl.wins[R.bl.rank] = (S.bl.wins[R.bl.rank] || 0) + 1; saveSoon(); }
      modal(`<h3>${reason === 'jump' ? 'Jump start!' : win ? 'Victory!' : 'Beaten'}</h3>
      <p>${reason === 'jump' ? 'You left before the green. Wait for it next time.' : R.bl ? `<span class="tline">“${esc(blTalkLine(R.bl, win ? 'lose' : 'gloat'))}” <small>${esc(R.bl.name)}</small></span>` : win ? `${esc(R.oppName)} is buying the sodas.` : (gap < 0.6 ? `${esc(R.oppName)} edged you out by ${gap.toFixed(2)}s. Tighter shifts!` : `${esc(R.oppName)} won by ${gap.toFixed(1)}s. An engine or gearbox upgrade will help.`)}</p>
      ${reason === 'jump' ? '' : `<div class="res"><span>Your time</span><span>${me.et.toFixed(3)}s</span><span>Rival time</span><span>${opEt && opEt < 90 ? opEt.toFixed(3) + 's' : '—'}</span><span>Reaction</span><span>${me.react.toFixed(3)}s</span><span>Elite shifts</span><span>${perfect} / ${me.shifts.length}</span>${S.stats.half ? `<span>Best time</span><span>${S.stats.half.toFixed(3)}s${R.newBest ? ' <b class="newbest">New best!</b>' : ''}</span>` : ''}</div>${me.shifts.length ? `<div class="shiftrow">${me.shifts.map((g, i) => `<span class="sg ${g.toLowerCase()}" title="Gear ${i + 2}: ${g}">${i + 2}</span>`).join('')}</div>` : ''}`}
      ${win ? `<div class="big">+$${fmt(purse)}</div>` : ''}${R.wager ? `<p class="note"><b>Bet ${win ? 'won' : 'lost'}: ${win ? '+' : '-'}$${fmt(R.wager)}</b></p>` : ''}
      <div class="acts">${blWin ? `<button class="btn gold" data-act="blCards">Flip a card</button>` : `<button class="btn ghost" data-act="raceLeave">Back to garage</button>${R.live || t.id === 'ghost' || !R.bl ? '' : `<button class="btn red" data-act="raceAgain">Rematch (fuel ${fuelNow().n})</button>`}`}</div>`);

    }, reason === 'jump' ? 1300 : 3400);
  }, reason === 'jump' ? 200 : 900);
}
// the trailing car's time, worked out on a copy so the real car can keep driving on screen
function ghostEt(op) {
  const g = JSON.parse(JSON.stringify(op)); g.launched = true; let guard = 0;
  while (!g.finished && guard++ < 40000) { stepRacer(g, 1 / 240); aiStep(g, 1 / 240); }
  return g.finished ? g.et : 99;
}
// after the line: the winner spins a celebration donut in its own smoke, fireworks go up when you win
function postScene(dt) {
  const P = R.post; P.t += dt; if (P.jump) return;
  const wr = P.win ? R.me : R.op, wc = P.win ? RACE.myCar : RACE.opCar;
  if (wr.finished && (wr.cv == null || wr.cv < 14) && P.t < 8) {
    P.spin = (P.spin || 0) + dt; wc.root.rotation.y = Math.PI / 2 + Math.min(P.spin, 0.6) / 0.6 * P.spin * 2.6; wc.spin += dt * 30;
    if (Math.random() < 0.7) { const p = RACE.smoke[RACE.smokeI++ % RACE.smoke.length]; p.life = 1; p.sp.visible = true; p.sp.position.set(wc.root.position.x + rand(-1, 1), 0.3, wc.root.position.z + rand(-1, 1)); p.sp.scale.setScalar(0.8); }
  }
  if (P.win && P.t < 5) { P.fwT -= dt; if (P.fwT <= 0) { P.fwT = rand(0.25, 0.5); fireworkBurst(new THREE.Vector3(wc.root.position.x + rand(-14, 14), rand(9, 17), rand(-16, 16))); } }
  fireworksTick(dt);
}
const FW = [];
function fireworkBurst(at) {
  const n = 70, pos = new Float32Array(n * 3), vel = [];
  for (let i = 0; i < n; i++) { pos.set([at.x, at.y, at.z], i * 3); const v = new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(rand(5, 9)); vel.push(v); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color: pick(['#ff5a36', '#ffc533', '#5fd4ff', '#7ef0cf', '#ff5fa2', '#b07cff', '#ffffff']), size: 0.55, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const pts = new THREE.Points(geo, m); RACE.scene.add(pts); FW.push({ pts, vel, life: 1.7 });
  AU.noise(0.25, 0.12, 300);
}
function fireworksTick(dt) {
  for (let k = FW.length - 1; k >= 0; k--) {
    const f = FW[k]; f.life -= dt; const a = f.pts.geometry.attributes.position;
    for (let i = 0; i < f.vel.length; i++) { const v = f.vel[i]; v.y -= 5 * dt; v.multiplyScalar(1 - dt * 0.9); a.array[i * 3] += v.x * dt; a.array[i * 3 + 1] += v.y * dt; a.array[i * 3 + 2] += v.z * dt; }
    a.needsUpdate = true; f.pts.material.opacity = Math.max(0, f.life / 1.7);
    if (f.life <= 0) { RACE.scene.remove(f.pts); f.pts.geometry.dispose(); f.pts.material.dispose(); FW.splice(k, 1); }
  }
}
function clearFireworks() { while (FW.length) { const f = FW.pop(); if (RACE.scene) RACE.scene.remove(f.pts); f.pts.geometry.dispose(); f.pts.material.dispose(); } }
function payRace() {
  if (!R || !R.reward || R.paid) return; R.paid = true;
  const { purse, xp, gems, bet } = R.reward;
  if (purse) addCoins(purse, { x: innerWidth / 2, y: innerHeight * 0.45 });
  if (bet > 0) addCoins(bet, { x: innerWidth / 2, y: innerHeight * 0.5 }); else if (bet < 0) S.coins = Math.max(0, S.coins + bet);
  if (gems) { S.gems += gems; toast(`+${gems} gem`, 'good'); }
  addXp(xp);
  if (S.tut === 2 && S.stats.races > 0) S.tut = 3;
  saveSoon();
}
ACTS.raceLeave = () => { delete $('#modal').dataset.lock; closeModal(); endRaceMode(); };
// daily and cash rivals are once a day; only Redline rematches
ACTS.raceAgain = () => { if (!R || raceBusy || !R.bl) return; delete $('#modal').dataset.lock; closeModal(); const t = R.tier, blAgain = R.bl; blTalk(blAgain, 'taunt', 3600); payRace();
  if (R.cash) { $('#rBtn').style.visibility = ''; startRace(t, { cash: true }); return; } if (fuelNow().n < 1) { toast(`Out of race fuel. +1 in ${fmtT(fuelNext())}`, 'bad'); endRaceMode(); return; } if (t.fee && !spend(t.fee)) { endRaceMode(); return; } S.fuel.n--; if (S.fuel.n === FUEL_MAX - 1) S.fuel.last = now(); $('#rBtn').style.visibility = ''; startRace(t, blAgain ? { bl: blAgain } : {}); };
async function endRaceMode() {
  if (raceBusy) return;
  if (R && R.live) setPresence({ busy: false, race: null, acc: null, chal: null });
  if (R && R.leaving) return; if (R) R.leaving = true;
  raceBusy = true; AU.whoosh(); try { await wipe(); } finally { raceBusy = false; }
  payRace();
  RACE.active = false; document.body.classList.remove('racing'); AU.stopEngine(); $('#race').hidden = true; $('#hud').style.display = ''; $('#nav').style.display = ''; $('#rBtn').style.visibility = ''; $('#rMsg').textContent = ''; $('#rMsg').className = ''; clearFireworks();
  setNav('garage'); R = null;
}


/* ------------------------------------------------------------------ admin mode (local test sandbox)
   Tap the level badge 5 times quickly, then enter the code. Nothing is saved, synced or shown to friends
   while it's on, and leaving it reloads the real save exactly as it was. */
const ADMIN_CODE = '2580';
function adminTap() {
  const t = Date.now(); ADMIN.taps = ADMIN.taps.filter((x) => t - x < 2500); ADMIN.taps.push(t);
  if (ADMIN.taps.length < 5) return false;
  ADMIN.taps = [];
  if (ADMIN.on) { adminPanel(); return true; }
  modal(`<h3>Test mode</h3><p>Enter the code.</p><input id="admCode" class="inp" inputmode="numeric" autocomplete="off" maxlength="8" style="width:100%;font-size:22px;text-align:center;letter-spacing:6px"><div class="acts"><button class="btn ghost" data-act="closeModal">Cancel</button><button class="btn gold" data-act="adminGo">Open</button></div>`);
  setTimeout(() => { const i = $('#admCode'); if (i) { i.focus(); i.onkeydown = (e) => { if (e.key === 'Enter') ACTS.adminGo(); }; } }, 50);
  return true;
}
ACTS.adminGo = () => {
  const i = $('#admCode'); if (!i) return;
  if (i.value.trim() !== ADMIN_CODE) { AU.error(); i.value = ''; toast('Wrong code', 'bad'); return; }
  clearTimeout(saveTimer); save(); // flush the real save first; from here on nothing is written
  ADMIN.on = true;
  if (NET.roomReady) NET.room.presence({ g: 'off' }).catch(() => {});
  document.body.classList.add('admin');
  let b = $('#adminBar'); if (!b) { b = document.createElement('div'); b.id = 'adminBar'; document.body.appendChild(b); }
  b.innerHTML = `<b>TEST MODE</b> · nothing is saved <button data-act="adminPanel">Tools</button><button data-act="adminExit">Exit</button>`; bindActions(b);
  closeModal(); AU.levelUp(); adminPanel();
};
function adminPanel() {
  modal(`<h3>Test mode tools</h3><p class="note">Changes here are thrown away when you exit. Your real save is untouched.</p>
  <div class="list">
  <button class="row" data-act="adminDo" data-a="cash"><span class="mid"><b>+ $1,000,000</b></span></button>
  <button class="row" data-act="adminDo" data-a="gems"><span class="mid"><b>+ 1,000 gems</b></span></button>
  <button class="row" data-act="adminDo" data-a="lvl"><span class="mid"><b>+1 level</b><small>Now level ${S.level}</small></span></button>
  <button class="row" data-act="adminDo" data-a="max"><span class="mid"><b>Max level</b><small>Unlocks every shop, race and part</small></span></button>
  <button class="row" data-act="adminDo" data-a="fuel"><span class="mid"><b>Fill race fuel</b></span></button>
  <button class="row" data-act="adminDo" data-a="jobs"><span class="mid"><b>Finish every job and trip now</b></span></button>
  <button class="row" data-act="adminDo" data-a="cars"><span class="mid"><b>Add 5 random cars</b></span></button>
  <button class="row" data-act="loafPick"><span class="mid"><b>Send Sean Hersho to a friend</b><small>A freeloader for one player you pick. This one is real, not test mode.</small></span></button>
  </div><div class="acts"><button class="btn ghost" data-act="closeModal">Close</button><button class="btn red" data-act="adminExit">Exit test mode</button></div>`);
}
ACTS.adminPanel = () => adminPanel();
ACTS.adminDo = async (k) => {
  if (!ADMIN.on) return;
  if (k === 'cash') S.coins += 1e6;
  else if (k === 'gems') S.gems += 1000;
  else if (k === 'lvl' && S.level < MAX_LEVEL) { S.level++; S.xp = 0; }
  else if (k === 'max') { S.level = MAX_LEVEL; S.xp = 0; }
  else if (k === 'fuel') S.fuel = { n: FUEL_MAX, last: now() };
  else if (k === 'jobs') { const t = now(); for (const b of S.bays) if (b.job) { b.job.start = t - 1; b.job.end = t; } for (const tr of S.trips || []) if (tr && tr.end) tr.end = t; }
  else if (k === 'cars') { closeModal(); const ids = CARS.map((c) => c.id).filter((id) => !ownsCar(id)); for (let n = 0; n < 5 && ids.length && S.cars.length < maxCars(); n++) { const id = ids.splice(Math.floor(Math.random() * ids.length), 1)[0]; const d = carDef(id); await need(['car:' + d.model]); S.cars.push({ uid: S.nextUid++, id, paint: d.paint, finish: d.finish || 'gloss', glow: null, ride: 'stock', rims: 'stock', eng: 0, tires: 0, gear: 0, nitro: 0 }); } syncLot(); toast('Added cars'); return; }
  AU.buy(); bumpHud(); syncFutureShops(); if (typeof syncBaysSoon === 'function') syncBaysSoon(); adminPanel();
};
ACTS.adminExit = () => { ADMIN.on = false; noSave = true; AU.whoosh(); location.reload(); };

/* ------------------------------------------------------------------ customer lounge: drivers wait out front while their car is worked on */
const LOUNGE_SEATS = [
  { name: 'Folding chairs', n: 2, tip: 0, price: 0, l: 1, think: ['This chair is hard', 'Is it done yet?'] },
  { name: 'Padded chairs', n: 3, tip: 0.05, price: 600, l: 2, think: ['Not bad', 'Comfy enough'] },
  { name: 'Big sofa', n: 4, tip: 0.1, price: 2500, l: 4, think: ['Comfy couch', 'I could nap here'] },
  { name: 'Leather lounge', n: 4, tip: 0.16, price: 9000, l: 7, think: ['Fancy!', 'Five stars for this shop'] },
];
const LOUNGE_ADDS = [
  { id: 'mags', name: 'Magazine rack', tip: 0.02, price: 250, l: 1, think: 'Reading about cars' },
  { id: 'coffee', name: 'Coffee cart', tip: 0.04, price: 400, l: 2, think: 'Good coffee' },
  { id: 'snacks', name: 'Snack machine', tip: 0.04, price: 800, l: 3, think: 'Mm, chips' },
  { id: 'wifi', name: 'Free Wi-Fi', tip: 0.05, price: 1200, l: 5, think: 'Fast Wi-Fi!' },
];
// the waiting area out front also grows one step at a time, in this order
const WAIT_PATH = [{ k: 'add', id: 'mags' }, { k: 'seat', n: 1 }, { k: 'add', id: 'coffee' }, { k: 'add', id: 'snacks' }, { k: 'seat', n: 2 }, { k: 'add', id: 'wifi' }, { k: 'seat', n: 3 }];
const waitDef = (st) => (st.k === 'seat' ? LOUNGE_SEATS[st.n] : LOUNGE_ADDS.find((d) => d.id === st.id));
const waitOwn = (st) => (st.k === 'seat' ? S.lounge.seat >= st.n : !!S.lounge.add[st.id]);
const waitNext = () => WAIT_PATH.findIndex((st) => !waitOwn(st));
const loungeTip = () => LOUNGE_SEATS[S.lounge.seat].tip + LOUNGE_ADDS.reduce((a, d) => a + (S.lounge.add[d.id] ? d.tip : 0), 0);
const LZ = SHOP_Z1 + 0.62; // seats sit just outside the lounge window, facing the street
const seatX = (k) => 9.75 + k * 0.9;
const LOUNGE = { g: null, label: null, guests: [] };
function syncLounge() { // the outdoor waiting area was removed; comfort upgrades now live in Store, Upgrades
  if (LOUNGE.g) { world.remove(LOUNGE.g); LOUNGE.g.traverse((o) => o.geometry && o.geometry.dispose()); LOUNGE.g = null; }
  if (LOUNGE.label) { LOUNGE.label.remove(); LOUNGE.label = null; }
}
const freeSeat = () => { const n = LOUNGE_SEATS[S.lounge.seat].n; for (let k = 0; k < n; k++) if (!LOUNGE.guests.some((g) => g.seat === k && g.state !== 'leave')) return k; return -1; };
function seatGuest(gu) { const ch = gu.ch; ch.obj.position.set(seatX(gu.seat), S.lounge.seat >= 2 ? 0.1 : 0.12, LZ - 0.05); ch.obj.rotation.y = 0; ch.play('sit'); gu.state = 'sit'; }
function guestArrives(bay, from, instant) {
  return; // drivers no longer wait out front
  if (!S.bays[bay] || !S.bays[bay].job || !S.bays[bay].job.crew || LOUNGE.guests.some((g) => g.bay === bay) || RACE.active) return;
  const seat = freeSeat();
  const ch = makeChar(pick(CHAR_MODELS), 1.55); world.add(ch.obj);
  const gu = { ch, bay, seat, state: 'walk', think: rand(4, 9), label: makeLabel('think'), bubbleT: 0 };
  gu.label.show = false; LOUNGE.guests.push(gu);
  if (seat < 0) { ch.obj.position.set(DOOR_X, 0, SHOP_Z1 + 1.2); guestGo(gu); return; } // no seat free: they wait somewhere else
  if (instant) { seatGuest(gu); return; }
  const p0 = from ? from.clone().setX(from.x - 1.4).setZ(from.z + 1.8) : new THREE.Vector3(18, 0, 5.4);
  ch.obj.position.copy(p0);
  walkStraight(ch, new THREE.Vector3(seatX(seat), 0, LZ + 0.75), () => { if (gu.state === 'walk') seatGuest(gu); });
}
function guestGo(gu) {
  gu.state = 'leave'; gu.label.remove(); const ch = gu.ch; ch.obj.position.y = 0; ch.play('walk');
  walkStraight(ch, new THREE.Vector3(ch.obj.position.x, 0, SHOP_Z1 + 1.7), () => walkStraight(ch, new THREE.Vector3(19.6, 0, 6.2), () => walkStraight(ch, new THREE.Vector3(30, 0, 7.0), () => { freeChar(ch); LOUNGE.guests = LOUNGE.guests.filter((g) => g !== gu); }, { carry: true }), { through: true, carry: true }), { through: true });
}
function guestLeaves(bay, tip) {
  const gu = LOUNGE.guests.find((g) => g.bay === bay && g.state !== 'leave'); if (!gu) return;
  if (tip > 0) floatText(gu.ch.obj.position.clone().setY(1.9), `Tip +$${fmt(tip)}`, '#7ef0cf');
  gu.ch.play('emote-yes'); setTimeout(() => guestGo(gu), 900);
}
function loungeTick(dt) {
  for (const gu of LOUNGE.guests) {
    gu.label.pos.set(gu.ch.obj.position.x, 2.05, gu.ch.obj.position.z);
    if (gu.state !== 'sit') continue;
    if (!S.bays[gu.bay] || !S.bays[gu.bay].job) { guestGo(gu); continue; }
    if (gu.bubbleT > 0) { gu.bubbleT -= dt; if (gu.bubbleT <= 0) gu.label.show = false; continue; }
    gu.think -= dt;
    if (gu.think <= 0) {
      const pool = [...LOUNGE_SEATS[S.lounge.seat].think, ...LOUNGE_ADDS.filter((d) => S.lounge.add[d.id]).map((d) => d.think)];
      gu.label.set(esc(pick(pool))); gu.label.show = camState.zoom > 0.75; gu.bubbleT = 3.2; gu.think = rand(9, 18);
    }
  }
}
function syncGuests() { return; S.bays.forEach((b, i) => { if (b.job && b.job.crew && !LOUNGE.guests.some((g) => g.bay === i)) guestArrives(i, null, true); }); }
function openLounge() { openShop('upg'); }
ACTS.waitBuy = (k) => {
  k = +k; if (k !== waitNext()) return; const st = WAIT_PATH[k], d = waitDef(st);
  if (d.l > S.level) { toast(`Unlocks at level ${d.l}`, 'bad'); AU.error(); return; }
  if (!spend(d.price)) return;
  if (st.k === 'seat') { S.lounge.seat = Math.max(S.lounge.seat, st.n); confetti(30); } else S.lounge.add[st.id] = 1;
  AU.buy(); toast(`${d.name} added! Tips on crew jobs are now +${Math.round(loungeTip() * 100)}%`, 'good'); renderSheet(); saveSoon();
};
/* ------------------------------------------------------------------ offline + daily */
function welcomeBack(awayMs) {
  const t = now();
  const done = S.bays.reduce((a, b) => a + (b.cash ? b.cash.n : 0), 0);
  const trips = S.trips.filter((x) => x.end <= t).length;
  const decor = S.decor.reduce((s, d) => s + decorStored(d).coins, 0);
  const lines = [];
  const piles = S.bays.reduce((a, b) => a + (b.cash ? b.cash.c : 0), 0);
  if (done) lines.push(`${done} job${done > 1 ? 's' : ''} finished`);
  if (piles) lines.push(`$${fmt(piles)} in cash waiting at the bays`);
  if (trips) lines.push(`${trips} road trip${trips > 1 ? 's' : ''} back home`);
  if (decor) lines.push(`$${fmt(decor)} waiting in the lounge`);
  if (S.curb.length) lines.push(`${S.curb.length} customer${S.curb.length > 1 ? 's' : ''} at the curb`);
  return lines;
}
function todayStr(d = new Date(now())) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function checkDaily(lines) {
  const today = todayStr(); if (S.daily.last === today) return false;
  const y = new Date(now()); y.setDate(y.getDate() - 1);
  const streak = S.daily.last === todayStr(y) ? Math.min(7, S.daily.streak + 1) : 1;
  S.daily = { last: today, streak };
  const coins = 80 * streak + 20 * S.level; const gems = streak === 7 ? 3 : streak >= 4 ? 1 : 0;
  S.coins += coins; S.gems += gems; bumpHud(true); saveSoon();
  modal(`<div class="burst">${streak}</div><h3>Day ${streak} bonus</h3><p>Come back every day to grow your streak (up to 7).</p><div class="big">+$${fmt(coins)}</div>${gems ? `<p>+${gems} gem${gems > 1 ? 's' : ''}</p>` : ''}${lines.length ? `<ul>${lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}<div class="acts"><button class="btn" data-act="closeModal">Open the shop</button></div>`);
  AU.bigCoin();
  return true;
}



/* ------------------------------------------------------------------ bay effects (suds + sparks) */
const FX = [];
let fxI = 0;
function initFx() {
  for (let i = 0; i < 70; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: TEX.glow, transparent: true, depthWrite: false, opacity: 0 })); sp.visible = false; world.add(sp); FX.push({ sp, life: 0, v: new THREE.Vector3() }); }
}
function emit(pos, kind, col) {
  const p = FX[fxI++ % FX.length]; p.life = 1; p.kind = kind; p.sp.visible = true; p.sp.position.copy(pos);
  if (kind === 'mist') { p.sp.material.color.set(col || '#ffffff'); p.sp.scale.setScalar(rand(0.3, 0.55)); p.v.set(rand(-0.6, 0.6), rand(0.2, 0.7), rand(-0.6, 0.6)); p.decay = 0.9; return; }
  if (kind === 'suds') { p.sp.material.color.set(Math.random() < 0.5 ? '#ffffff' : '#bfe9ff'); p.sp.scale.setScalar(rand(0.25, 0.45)); p.v.set(rand(-0.3, 0.3), rand(0.4, 0.9), rand(-0.3, 0.3)); p.decay = 0.6; }
  else { p.sp.material.color.set(Math.random() < 0.5 ? '#ffb347' : '#fff1a0'); p.sp.scale.setScalar(rand(0.1, 0.18)); p.v.set(rand(-1.6, 1.6), rand(1, 2.4), rand(-1.6, 1.6)); p.decay = 2.2; }
}
const SUDS_JOBS = new Set(['fresh', 'wash', 'detail', 'paint']);
function updateFx(dt) {
  const t = now();
  S.bays.forEach((b, i) => {
    const j = b.job; if (!j || t >= j.end) return; const B = BAYS3D[i]; if (!B.car || [...movers].some((m) => m.obj === B.car.root)) return;
    if (SUDS_JOBS.has(j.id)) { if (Math.random() < dt * 6) emit(new THREE.Vector3(B.x + rand(-0.8, 0.8), B.lift + rand(0.6, 1.3), BAY_Z + rand(-1.2, 1.2)), 'suds'); }
    else if (Math.random() < dt * 3) { for (let k = 0; k < 3; k++) emit(new THREE.Vector3(B.x + 1.0, B.lift + 0.7, BAY_Z + 0.6), 'spark'); }
  });
  for (const p of FX) {
    if (p.life <= 0) continue;
    p.life -= dt * p.decay;
    if (p.kind === 'spark') p.v.y -= 6 * dt;
    p.sp.position.addScaledVector(p.v, dt);
    p.sp.material.opacity = Math.max(0, Math.min(1, p.life * 1.4)) * (p.kind === 'suds' ? 0.85 : 1);
    if (p.life <= 0) p.sp.visible = false;
  }
}

/* ------------------------------------------------------------------ ambient life */
let trafficN = 0;
function spawnTraffic() {
  if (trafficN >= 5 || document.hidden) return;
  const loaded = Object.keys(ASSETS).filter((k) => k.startsWith('car:')).map((k) => k.slice(4));
  const model = Math.random() < 0.7 ? pick(CUSTOMER_MODELS) : pick(loaded); if (!model || !ASSETS['car:' + model]) return;
  const fixed = /police|taxi|ambulance|fire|garbage|delivery/.test(model);
  const car = makeCar(model, { paint: fixed ? undefined : pick(PAINTS), rims: pick(['stock', 'black', 'chrome']) }); world.add(car.root); trafficN++;
  if (camState.zoom > 0.9 && Math.random() < 0.18) setTimeout(() => AU.honk(), rand(1500, 3500));
  const east = Math.random() < 0.5; const z = east ? 8.75 : 11.3;
  const a = new THREE.Vector3(east ? -55 : 55, 0, z), b = new THREE.Vector3(east ? 55 : -55, 0, z);
  car.root.position.copy(a);
  const dir = east ? 1 : -1;
  if (TRAF.some((t) => t.z === z && Math.abs(t.x - a.x) < 9) || (FB.on && FB.on.z === z && [FB.on.lead, FB.on.back].some((c) => Math.abs(c.x - a.x) < 9))) { disposeCar(car); trafficN--; return; } // lane entrance is busy
  car.root.rotation.y = dir * Math.PI / 2;
  TRAF.push({ car, x: a.x, z, dir, v: rand(8, 12), vmax: rand(8, 12), len: carLen(car) });
  if (!FB.on && S.level >= 2 && now() > FB.next && S.curb.length < wzSpots() && Math.random() < 0.14) fenderBender();
}
// street traffic keeps its lane and its distance: nobody drives through the car in front, and a crash holds up the lane
const TRAF = [];
function carLen(car) { const r = car.root.rotation.y; car.root.rotation.y = 0; car.root.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(car.holder || car.root); car.root.rotation.y = r; const L = bb.max.z - bb.min.z; return Number.isFinite(L) && L > 1.5 && L < 9 ? L : 4.3; }
function laneAhead(me) { // gap to the back bumper of the nearest car ahead in my lane
  let gap = Infinity;
  const look = (x, len) => { const d = me.dir * (x - me.x); if (d > 0) gap = Math.min(gap, d - (len + me.len) / 2); };
  for (const t of TRAF) if (t !== me && t.z === me.z) look(t.x, t.len);
  if (FB.on && FB.on.z === me.z && FB.on !== me.fb) for (const c of [FB.on.lead, FB.on.back]) if (c !== me) look(c.x, c.len);
  return gap;
}
function trafTick(dt) {
  for (let k = TRAF.length - 1; k >= 0; k--) {
    const t = TRAF[k], gap = laneAhead(t);
    const want = gap < 1.2 ? 0 : Math.min(t.vmax, (gap - 1.2) * 1.4);
    t.v = want < t.v ? Math.max(want, t.v - 16 * dt) : Math.min(want, t.v + 5 * dt);
    t.x += t.dir * t.v * dt; t.car.root.position.set(t.x, 0, t.z);
    t.car.spin = (t.car.spin || 0) + (t.v * dt) / 0.36; spinWheels(t.car);
    if (Math.abs(t.x) > 56) { disposeCar(t.car); trafficN--; TRAF.splice(k, 1); }
  }
}
/* ---- hidden mini cars: now and then a toy-sized car tucks itself somewhere sneaky (a rooftop, behind the tires,
   a corner of the lot). No marker, no pop-up: spot it, tap it, get paid. Collect all never picks these up. */
const MINI = { on: null, next: 0 };
const _mRay = new THREE.Raycaster(), _mDown = new THREE.Vector3(0, -1, 0);
function miniSpot() {
  const solid = (h) => { const o = h.object, m = o.material; if (!o.visible || o.userData.pick || o.isSprite || o.isInstancedMesh) return false; if (m && (Array.isArray(m) ? m[0] : m).transparent) return false; let q = o; while (q) { if (q.userData && (q.userData.car || q.userData.mini)) return false; q = q.parent; } return true; };
  for (let k = 0; k < 50; k++) {
    const x = rand(-26, 34), z = rand(-16, 21); if (z > 7.2 && z < 12.8) continue; // not on the road
    _mRay.set(new THREE.Vector3(x, 40, z), _mDown); _mRay.far = 60; _mRay.camera = cam;
    const h = _mRay.intersectObject(world, true).find(solid); if (!h) continue;
    const high = h.point.y > 1.1; if (!high && Math.random() < 0.75) continue; // mostly up on things
    if (h.face && h.face.normal && h.object.matrixWorld) { const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (n.y < 0.85) continue; } // a flat place to park
    if (Array.from({ length: wzSpots() }, (_, k) => spotPos(k)).some((q) => Math.abs(q.y - h.point.y) < 1.2 && Math.hypot(q.x - h.point.x, q.z - h.point.z) < 2.2)) continue; // not where a customer will park
    if (h.point.y < 0.6 && h.point.x > bayX(0) - 1.6 && h.point.x < bayX(BAY_SLOTS - 1) + 1.6 && Math.abs(h.point.z - (BAY_Z + 1.2)) < 4) continue; // nor in a bay
    return h.point.clone();
  }
  return null;
}
function spawnMini() {
  if (MINI.on || RACE.active || MG.active || NET.visit || camState.scene !== 'shop') return;
  const models = Object.keys(ASSETS).filter((k) => k.startsWith('car:') && ASSETS[k] && ASSETS[k].scene).map((k) => k.slice(4)); if (!models.length) return;
  const p = miniSpot(); if (!p) return;
  const car = makeCar(pick(models), { paint: pick(PAINTS) }); car.root.scale.multiplyScalar(0.2); car.root.position.copy(p); car.root.rotation.y = rand(0, Math.PI * 2); car.root.userData.mini = 1;
  if (car.shadow) car.shadow.visible = false; world.add(car.root);
  const hb = hitbox(1.3, 0.9, 1.3, p, { type: 'mini' });
  MINI.on = { car, hb, amt: Math.round((40 + S.level * 20) * rand(0.8, 1.4) / 5) * 5, until: now() + 240e3 };
}
function removeMini() { const m = MINI.on; if (!m) return; MINI.on = null; disposeCar(m.car); world.remove(m.hb); m.hb.geometry.dispose(); const k = pickables.indexOf(m.hb); if (k >= 0) pickables.splice(k, 1); MINI.next = now() + rand(45e3, 90e3); }
function collectMini() {
  const m = MINI.on; if (!m) return; const at = m.car.root.position.clone();
  addCoins(m.amt, screenOf(at)); floatText(at.clone().setY(at.y + 0.8), `Found one! +$${fmt(m.amt)}`, '#ffe27a'); AU.coin && AU.coin(); buzz(15); sparkle(at);
  S.minis = (S.minis || 0) + 1; removeMini(); saveSoon();
}
function miniTick() {
  if (MINI.on) { if (now() > MINI.on.until || RACE.active || camState.scene !== 'shop' || NET.visit) removeMini(); return; }
  if (!MINI.next) MINI.next = now() + rand(30e3, 60e3);
  if (now() > MINI.next) { MINI.next = now() + 20e3; spawnMini(); } // tries again soon if nothing fit
}
/* ---- fender-benders: a car stops short, the one behind taps it, and the driver pulls in for a repair */
const FB = { on: null, next: 0 };
function fenderBender() {
  const pool = CUSTOMER_MODELS.filter((m) => ASSETS['car:' + m]); if (pool.length < 1) return;
  const east = Math.random() < 0.5, dir = east ? 1 : -1, z = east ? 8.75 : 11.3;
  const mk = () => { const m = pick(pool), paint = pick(PAINTS); const c = makeCar(m, { paint }); world.add(c.root); const len = carLen(c); c.root.rotation.y = dir * Math.PI / 2; return { car: c, model: m, paint, len, dir }; };
  if (TRAF.some((t) => t.z === z && Math.abs(t.x + dir * 55) < 22)) return; // wait for a clear lane
  const lead = mk(), back = mk();
  lead.x = -dir * 55; back.x = lead.x - dir * 9; lead.v = back.v = 10;
  lead.car.root.position.set(lead.x, 0, z); back.car.root.position.set(back.x, 0, z);
  FB.on = { lead, back, z, dir, phase: 'drive', t: 0, stopX: dir * rand(-4, 14) }; FB.next = now() + rand(4, 8) * 60e3; trafficN += 2;
}
function fbTick(dt) {
  const F = FB.on; if (!F) return;
  const { lead, back, dir } = F; F.t += dt;
  const move = (c) => { c.x += dir * c.v * dt; c.car.root.position.x = c.x; c.car.spin = (c.car.spin || 0) + c.v * dt / 0.36; spinWheels(c.car); };
  const touch = (lead.len + back.len) / 2, gapNow = () => dir * (lead.x - back.x) - touch;
  const tilt = (c, a) => { if (c.car.holder) c.car.holder.rotation.x = a; };
  if (F.phase === 'drive') {
    if (dir * (F.stopX - lead.x) < 9) lead.v = Math.max(0, lead.v - 14 * dt); // the lead car brakes hard
    if (lead.v < 6) tilt(lead, 0.04);
    if (lead.v === 0 && !F.honked) { F.honked = true; if (camState.zoom > 0.6) AU.honk(); }
    if (lead.v < 4 && gapNow() < 3) back.v = Math.max(3.5, back.v - 10 * dt); // the driver behind sees it too late
    move(lead); move(back);
    if (gapNow() <= 0) { // bumpers meet: the back car stops dead, the front car gets shoved forward
      back.x = lead.x - dir * touch; back.car.root.position.x = back.x;
      F.phase = 'hit'; F.t = 0; F.hitV = back.v; back.v = 0; lead.v = 1.2 + F.hitV * 0.45; AU.thud(); setTimeout(() => AU.thud(), 90); buzz(25);
      const at = new THREE.Vector3(lead.x - dir * lead.len / 2, 0.6, F.z); sparkle(at); floatText(at.clone().setY(1.8), 'Fender-bender!', '#ffb36b');
      F.bits = []; for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.09), gagMat(k % 2 ? 'glass' : 'trim', k % 2 ? '#d7f0ff' : '#2a2f3a')); m.position.copy(at); world.add(m); F.bits.push({ m, v: new THREE.Vector3(rand(-2, 2) - dir * 1.5, rand(2, 4), rand(-2, 2)) }); }
    }
  } else if (F.phase === 'hit') {
    lead.v = Math.max(0, lead.v - 9 * dt); move(lead);
    const k = Math.max(0, 1 - F.t * 1.6);
    tilt(lead, Math.sin(F.t * 26) * 0.06 * k); tilt(back, 0.07 * Math.max(0, 1 - F.t * 3)); // the front car rocks, the back car nose-dives
    lead.car.root.rotation.z = Math.sin(F.t * 30) * 0.03 * k;
    for (const b of F.bits || []) { b.v.y -= 12 * dt; b.m.position.addScaledVector(b.v, dt); if (b.m.position.y < 0.03) { b.m.position.y = 0.03; b.v.multiplyScalar(0.5); b.v.y = 0; } b.m.rotation.x += dt * 8; }
    if (F.t > 3.2) { F.phase = 'go'; F.t = 0; lead.car.root.rotation.z = 0; tilt(lead, 0); tilt(back, 0); for (const b of F.bits || []) { world.remove(b.m); b.m.geometry.dispose(); } F.bits = []; }
  } else {
    lead.v = Math.min(9, lead.v + 6 * dt); back.v = Math.min(9, back.v + 5 * dt, Math.max(0, (gapNow() - 1.5) * 2)); move(lead); move(back);
    if (Math.abs(back.x) > 56) {
      disposeCar(lead.car); disposeCar(back.car); trafficN -= 2; FB.on = null;
      // the car that was hit comes back for a repair, a little shaken and ready to tip
      if (S.curb.length < wzSpots() && !RACE.active) {
        const all = Array.from({ length: wzSpots() }, (_, k) => k).filter(curbOpen); if (!all.length) return;
        const low = Math.min(...all.map((k) => Math.floor(k / 3))), free = all.filter((k) => Math.floor(k / 3) === low);
        const avail = JOBS.filter((j) => j.l <= S.level); const job = avail.find((j) => j.id === 'paint') || avail.find((j) => j.id === 'detail') || avail[avail.length - 1];
        const t = now(); S.curb.push({ key: 'fb' + t + Math.random().toString(36).slice(2, 5), spot: pick(free), job: job.id, bonus: 0.6, crash: 1, expires: t + wzTier().wait * 60e3, model: lead.model, paint: lead.paint, arrived: t, q: t });
        updateCurb(); toast('The driver who got bumped wants it fixed'); saveSoon();
      }
    }
  }
}
function crewWander() {
  const idle = S.crew.filter((id) => !crewBusy(id) && bayOf(id) < 0 && !isDeskCrew(id) && crewChars[id] && crewChars[id].atBay === -1 && crewChars[id].obj.visible && sceneOf(crewChars[id].obj.position) === 'shop');
  const ready = idle.filter((id) => { const ch = crewChars[id]; return !(ch.gag && now() - ch.gag.since < 25000) && ![...movers].some((m) => m.obj === ch.obj); });
  if (!ready.length) return;
  const id = pick(ready), ch = crewChars[id];
  const used = new Set(); for (const k in crewChars) if (crewChars[k].station != null) used.add(crewChars[k].station);
  const free = STATIONS.map((_, i) => i).filter((i) => !used.has(i) && i < 5 + Math.max(0, idle.length - 5)); // out back only when the shop floor is full
  if (!free.length) return;
  ch.station = pick(free); endGag2(ch);
  walkTo(ch, STATIONS[ch.station].p, () => { ch.play('idle'); arriveHome(ch, id); });
}

/* ------------------------------------------------------------------ MINIGAMES: Tap Sprint and the barn find scene */
const MG = { active: false, kind: null, scene: null, cam: null, update: null };
function mgOverlay(title) {
  const el = $('#mg'); el.hidden = false; el.className = ''; $('#mgTitle').textContent = title; $('#mgScore').textContent = ''; $('#mgInfo').textContent = ''; $('#mgBody').innerHTML = '';
  $('#hud').style.display = 'none'; $('#nav').style.display = 'none'; $('#hint').hidden = true; document.body.classList.add('racing');
  setPresence({ busy: true });
  return el;
}
function mgClose() {
  if (MG.kind === 'barn') barnFinish();
  setPresence({ busy: false });
  $('#mg').hidden = true; $('#mgBody').innerHTML = ''; $('#hud').style.display = ''; $('#nav').style.display = ''; document.body.classList.remove('racing');
  MG.active = false; MG.kind = null; MG.update = null; setNav('garage'); AU.stopEngine(); AU.sirenStop();
}
function useFuel() {
  if (fuelNow().n < 1) { toast(`Out of race fuel. +1 in ${fmtT(fuelNext())}`, 'bad'); AU.error(); return false; }
  S.fuel.n--; if (S.fuel.n === FUEL_MAX - 1) S.fuel.last = now(); saveSoon(); return true;
}
function mgResult(title, lines, coins, xp, again) {
  $('#modal').dataset.lock = '1';
  modal(`<h3>${title}</h3><div class="res">${lines.map(([a, b]) => `<span>${a}</span><span>${b}</span>`).join('')}</div>${coins ? `<div class="big">+$${fmt(coins)}</div>` : ''}<p class="note">+${xp} XP</p>
  <div class="acts"><button class="btn ghost" data-act="mgLeave">Back to garage</button><button class="btn red" data-act="${again}">Play again (fuel ${fuelNow().n})</button></div>`);
  MG.pay = { coins, xp };
}
function mgPay() { if (!MG.pay) return; const { coins, xp } = MG.pay; MG.pay = null; if (coins) addCoins(coins, { x: innerWidth / 2, y: innerHeight * 0.45 }); addXp(xp); checkSpecials(); saveSoon(); }
ACTS.mgLeave = async () => { delete $('#modal').dataset.lock; closeModal(); mgPay(); AU.whoosh(); await wipe(); mgClose(); };
$('#mgQuit').addEventListener('click', async () => { if (!MG.active) return; MG.quit = true; AU.whoosh(); await wipe(); mgClose(); });

/* ---- Tap Sprint: tap as fast as you can, the faster you tap the faster your car goes */
const SPRINT = { scene: null, cam: null, built: false, len: 260, lanes: [-2.6, 0, 2.6] };
const SPRINT_TIERS = [
  { id: 'rookie', name: 'Rookie Sprint', l: 1, tps: 4.6, prize: 220, who: ['Dusty', 'Tilly'] },
  { id: 'street', name: 'Street Sprint', l: 4, tps: 6.0, prize: 520, who: ['Vince', 'Roxy'] },
  { id: 'pro', name: 'Pro Sprint', l: 8, tps: 7.3, prize: 1100, who: ['Blaze', 'Kat'] },
  { id: 'legend', name: 'Legend Sprint', l: 12, tps: 8.4, prize: 2200, who: ['Ghost', 'Nova'] },
];
function sprintRec(id) { S.mg.sprint = S.mg.sprint && typeof S.mg.sprint === 'object' ? S.mg.sprint : {}; const r = S.mg.sprint[id]; return r && typeof r === 'object' ? { best: Number(r.best) > 0 ? Number(r.best) : 0, wins: Math.max(0, Math.floor(Number(r.wins) || 0)) } : { best: 0, wins: 0 }; }
function sprintWins() { return SPRINT_TIERS.reduce((n, t) => n + sprintRec(t.id).wins, 0); }
ACTS.sprintPick = () => {
  const shownSprint = nextLockOnly(SPRINT_TIERS);
  modal(`<h3>Tap Sprint</h3><p>Tap as fast as you can. The faster you tap, the faster your car goes. Beat both rivals to the line.</p><div class="list">${SPRINT_TIERS.map((t, k) => {
    const r = sprintRec(t.id), lock = t.l > S.level; if (!shownSprint.includes(t)) return '';
    return `<div class="row ${lock ? 'lock' : ''}"><span class="ic">${ICON.flag}</span><span class="mid"><b>${esc(t.name)}</b><small>${lock ? `Unlocks at level ${t.l}` : `Win $${fmt(Math.round(t.prize * moneyMult()))}${r.best ? ' · best ' + r.best.toFixed(2) + 's' : ''}`}</small></span>
    <span class="end">${lock ? `<span class="tag t">Lv ${t.l}</span>` : `<button class="btn sm red" data-act="sprintGo" data-a="${k}">Go</button>`}</span></div>`;
  }).join('')}</div><p class="note">Uses 1 race fuel. You have ${fuelNow().n}.</p><div class="acts"><button class="btn ghost" data-act="closeModal">Not now</button></div>`);
};
ACTS.sprintGo = (k) => { k = +k; const t = SPRINT_TIERS[k]; if (!t || t.l > S.level) return; if (!useFuel()) return; closeModal(); closeSheet(); startSprint(k); };
ACTS.sprintAgain = () => { delete $('#modal').dataset.lock; closeModal(); mgPay(); if (!useFuel()) { AU.whoosh(); wipe().then(mgClose); return; } startSprint(SPRINT.k); };
function buildSprintScene() {
  const sc = new THREE.Scene(); SPRINT.scene = sc;
  sc.background = new THREE.Color('#8fc8ef'); sc.fog = new THREE.Fog('#8fc8ef', 50, 150);
  sc.environment = scene.environment; sc.environmentIntensity = 0.45;
  sc.add(new THREE.HemisphereLight('#f2f8ff', '#6f8a55', 1.2));
  const sun = new THREE.DirectionalLight('#fff0d8', 2.2); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 }); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03; sc.add(sun, sun.target); SPRINT.sun = sun;
  const L = SPRINT.len + 120;
  const roadT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#4a4e57'; g.fillRect(0, 0, w, h); speckle(g, w, h, 1600, ['#3d4048', '#575b64'], 2); g.fillStyle = '#f4f1e8'; g.fillRect(4, 0, 6, h); g.fillRect(w - 10, 0, 6, h); [w / 3, (w * 2) / 3].forEach((x) => { for (let y = 0; y < h; y += 64) g.fillRect(x - 3, y, 6, 36); }); }, true);
  roadT.repeat.set(1, L / 9);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(8.6, L), new THREE.MeshStandardMaterial({ map: roadT, roughness: 0.85 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -L / 2 + 30); road.receiveShadow = true; sc.add(road);
  const grassT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#6fb35a'; g.fillRect(0, 0, w, h); speckle(g, w, h, 900, ['#62a64f', '#7cc066', '#5a9a48'], 2); }, true); grassT.repeat.set(40, L / 6);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(240, L), new THREE.MeshStandardMaterial({ map: grassT, roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.set(0, -0.01, -L / 2 + 30); grass.receiveShadow = true; sc.add(grass);
  // barriers, distance boards, cheering crowd stands and a finish arch
  const wallM = new THREE.MeshStandardMaterial({ color: '#f4f1e8', roughness: 0.7 }), redM = new THREE.MeshStandardMaterial({ color: '#e84a3c', roughness: 0.6 });
  for (let z = 20; z > -SPRINT.len - 60; z -= 4) [-4.7, 4.7].forEach((x) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.6, 3.8), Math.round(z / 4) % 2 ? wallM : redM); b.position.set(x, 0.3, z); b.castShadow = true; sc.add(b); });
  [50, 100, 150, 200].forEach((m) => { const z = -SPRINT.len * (m / 260); const bd = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), new THREE.MeshStandardMaterial({ map: signTex(String(260 - m), '#1f2633', '#ffffff', 256, 128), roughness: 0.6 })); bd.position.set(-6.2, 1.4, z); bd.rotation.y = Math.PI / 2; sc.add(bd); });
  const crowdC = ['#e84a3c', '#ffc21a', '#1fd1b2', '#5b8def', '#ff5fa2', '#7c3aed', '#f4f1e8'];
  SPRINT.fans = [];
  [-1, 1].forEach((side) => {
    for (let z = -20; z > -SPRINT.len - 30; z -= 14) {
      const st = new THREE.Mesh(new THREE.BoxGeometry(3, 1.4, 10), new THREE.MeshStandardMaterial({ color: '#8a919e', roughness: 0.8 })); st.position.set(side * 8.6, 0.7, z); sc.add(st);
      for (let k = 0; k < 9; k++) { const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.35, 3, 6), new THREE.MeshStandardMaterial({ color: pick(crowdC), roughness: 0.8 })); f.position.set(side * (8.0 + (k % 3) * 0.7), 1.75 + (k % 3) * 0.3, z - 4 + Math.floor(k / 3) * 3.6 + rand(-0.5, 0.5)); sc.add(f); SPRINT.fans.push({ m: f, y0: f.position.y, ph: Math.random() * 6 }); }
    }
  });
  const chk = canvasTex(256, 64, (g, w, h) => { for (let x = 0; x < w; x += 16) for (let y = 0; y < h; y += 16) { g.fillStyle = ((x + y) / 16) % 2 ? '#1f2633' : '#ffffff'; g.fillRect(x, y, 16, 16); } });
  const line = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 1.2), new THREE.MeshBasicMaterial({ map: chk })); line.rotation.x = -Math.PI / 2; line.position.set(0, 0.03, -SPRINT.len); sc.add(line);
  const archM = new THREE.MeshStandardMaterial({ color: '#1f2633', roughness: 0.5, metalness: 0.4 });
  [-5.2, 5.2].forEach((x) => { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5.4, 0.5), archM); p.position.set(x, 2.7, -SPRINT.len); sc.add(p); });
  const banner = new THREE.Mesh(new THREE.BoxGeometry(11, 1.3, 0.3), [archM, archM, archM, archM, new THREE.MeshStandardMaterial({ map: signTex('FINISH', '#ffffff', '#e84a3c', 1024, 160), roughness: 0.6 }), archM]); banner.position.set(0, 5.6, -SPRINT.len); sc.add(banner);
  const startB = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 0.4), new THREE.MeshBasicMaterial({ color: '#ffffff' })); startB.rotation.x = -Math.PI / 2; startB.position.set(0, 0.03, 2.6); sc.add(startB);
  SPRINT.cam = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 300);
  SPRINT.built = true;
}
async function startSprint(k) {
  const T = SPRINT_TIERS[k]; SPRINT.k = k;
  const car = S.cars.find((c) => c.uid === S.activeCar) || S.cars[0];
  const rivalModels = CUSTOMER_MODELS.slice(0, 6);
  const rm = [pick(rivalModels), pick(rivalModels)];
  await need(['car:' + carDef(car.id).model, ...rm.map((m) => 'car:' + m)]);
  AU.whoosh(); await wipe();
  if (!SPRINT.built) buildSprintScene();
  const sc = SPRINT.scene;
  (SPRINT.cars || []).forEach((c) => sc.remove(c.car.root));
  const mk = (model, opts, lane, who, tps) => { const c = makeCar(model, opts); c.root.rotation.y = Math.PI; c.root.position.set(SPRINT.lanes[lane], 0, 0); sc.add(c.root); return { car: c, lane, z: 0, v: 0, who, tps, done: 0 }; };
  const me = mk(carDef(car.id).model, car, 1, 'You', 0); me.me = true;
  const r1 = mk(rm[0], { paint: pick(PAINTS), rims: 'chrome' }, 0, T.who[0], T.tps * rand(0.92, 1.0));
  const r2 = mk(rm[1], { paint: pick(PAINTS), rims: 'stock' }, 2, T.who[1], T.tps * rand(0.82, 0.95));
  SPRINT.cars = [me, r1, r2];
  const st = carStats(car), pBoost = 1 + clamp((st.pi - 180) / 2600, 0, 0.35); // a better car helps a little; tapping does the rest
  const R = { t: -3.2, taps: [], over: false, shake: 0, place: 0, finishT: 0, lastTap: 0, peak: 0, total: 0 };
  MG.active = true; MG.kind = 'sprint'; MG.quit = false; MG.scene = sc; MG.cam = SPRINT.cam;
  const el = mgOverlay('Tap Sprint'); el.classList.add('sprint');
  $('#mgBody').innerHTML = `<div class="spMsg" id="spMsg">3</div><div class="spBar"><i class="fin"></i>${SPRINT.cars.map((c, i) => `<b class="${c.me ? 'me' : ''}" data-i="${i}" style="background:${c.me ? '#ffc533' : '#ffffff'}"></b>`).join('')}</div><div class="spMeter"><i id="spFill"></i><span id="spTps">0 taps/s</span></div><div class="spCount"><b id="spTot">0</b> taps</div><button class="spTap" id="spTap">TAP!</button>`;
  const msg = $('#spMsg'), fill = $('#spFill'), tpsEl = $('#spTps'), btn = $('#spTap'), totEl = $('#spTot');
  const tap = (e) => {
    if (e) e.preventDefault();
    if (R.over || MG.kind !== 'sprint') return;
    if (R.t < 0) return; // no jump starts: taps before GO don't count
    if (R.over) return; R.taps.push(performance.now()); R.total++; totEl.textContent = R.total; btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit');
    AU.tone(520 + Math.min(10, R.taps.length % 12) * 30, 0.03, 'square', 0.03); if (navigator.vibrate) navigator.vibrate(6);
  };
  btn.onpointerdown = tap; el.onpointerdown = (e) => { if (e.target === btn || e.target.closest('#mgQuit')) return; tap(e); };
  SPRINT.key = (e) => { if (MG.kind !== 'sprint') return; if (e.code === 'Space' || e.code === 'Enter') { if (!e.repeat) tap(e); } };
  window.removeEventListener('keydown', SPRINT.keyRef || (() => {})); SPRINT.keyRef = SPRINT.key; window.addEventListener('keydown', SPRINT.key);
  AU.startEngine();
  let lastCount = 3;
  MG.update = (dt) => {
    const prev = R.t; R.t += dt;
    if (R.t < 0) { const n = Math.min(3, Math.ceil(-R.t)); if (n !== lastCount && n > 0) { lastCount = n; msg.textContent = n; AU.beep(false); } }
    else if (prev < 0) { msg.textContent = 'GO!'; AU.beep(true); setTimeout(() => { if (msg.textContent === 'GO!') msg.textContent = ''; }, 700); }
    const go = R.t >= 0;
    // your speed follows your taps over the last second
    const nowMs = performance.now(); R.taps = R.taps.filter((x) => x > nowMs - 1000); // real time, so a slow phone doesn't count extra taps
    const tps = R.taps.length; R.peak = Math.max(R.peak, tps);
    for (const c of SPRINT.cars) {
      let want;
      if (c.me) want = go ? (4 + tps * 4.4) * pBoost : 0;
      else want = go ? (4 + c.tps * (0.9 + 0.2 * Math.sin(R.t * 1.7 + c.lane)) * 4.4) : 0;
      if (c.done) want = Math.max(0, c.v - 30 * dt);
      c.v = lerp(c.v, Math.min(want, 58), 1 - Math.pow(c.me ? 0.08 : 0.2, dt));
      c.z -= c.v * dt;
      if (!c.done && -c.z >= SPRINT.len) { c.done = R.t; if (c.me) finish(); }
      c.car.root.position.z = c.z; c.car.spin -= c.v * dt / 0.35; spinWheels(c.car);
      c.car.holder.rotation.x = lerp(c.car.holder.rotation.x, clamp((want - c.v) * 0.004, -0.05, 0.06), 0.2); // nose lifts as it pulls
    }
    if (go && !R.over && R.t > 40) finish(); // stopped tapping
    const pct = clamp(tps / 9, 0, 1); fill.style.width = (pct * 100).toFixed(0) + '%'; fill.style.background = pct > 0.75 ? '#1fd1b2' : pct > 0.45 ? '#ffc533' : '#ff7a45'; tpsEl.textContent = `${tps} taps/s`;
    $('#mgScore').textContent = go ? R.t.toFixed(2) + 's' : ''; $('#mgInfo').textContent = `${Math.max(0, Math.round(SPRINT.len - -me.z))} m to go`;
    document.querySelectorAll('.spBar b').forEach((b) => { const c = SPRINT.cars[+b.dataset.i]; b.style.left = (clamp(-c.z / SPRINT.len, 0, 1) * 100).toFixed(1) + '%'; });
    AU.setRpm(1200 + Math.min(1, me.v / 55) * 6200, 0.8);
    for (const f of SPRINT.fans) f.m.position.y = f.y0 + Math.max(0, Math.sin(R.t * 9 + f.ph)) * 0.18;
    // camera rides behind and above your car, pulling back as you speed up
    const c = SPRINT.cam, portrait = innerWidth < innerHeight; c.aspect = innerWidth / innerHeight; c.fov = portrait ? 66 : 52;
    c.updateProjectionMatrix();
    const back = (portrait ? 10.5 : 8) + me.v * 0.05;
    R.shake = me.v > 40 ? 0.04 : 0;
    c.position.set(0.8 + rand(-R.shake, R.shake), (portrait ? 7.2 : 4.4) + me.v * 0.01, me.z + back); c.lookAt(0, 0, me.z + (portrait ? -1.5 : -12));
    SPRINT.sun.position.set(10, 22, me.z + 8); SPRINT.sun.target.position.set(0, 0, me.z - 6);
    renderer.shadowMap.needsUpdate = true;
  };
  function finish() {
    if (R.over) return; R.over = true; AU.stopEngine(); window.removeEventListener('keydown', SPRINT.key);
    const myT = me.done || 99, others = SPRINT.cars.filter((c) => !c.me).map((c) => c.done || (R.t + (SPRINT.len - -c.z) / Math.max(5, c.v)));
    const place = 1 + others.filter((t) => t < myT).length;
    const rec = sprintRec(T.id), best = me.done && (!rec.best || myT < rec.best);
    S.mg.sprint[T.id] = { best: best ? +myT.toFixed(2) : rec.best, wins: rec.wins + (place === 1 ? 1 : 0) };
    S.mg.sprintPlays = (S.mg.sprintPlays || 0) + 1;
    const tapRec = R.total > (S.mg.tapBest || 0); if (tapRec) S.mg.tapBest = R.total;
    const coins = Math.round(T.prize * [0, 1, 0.4, 0.15][place] * moneyMult()), xp = [0, 30, 16, 8][place] + k * 6;
    msg.textContent = place === 1 ? 'YOU WIN!' : place === 2 ? '2nd' : '3rd';
    if (place === 1) { confetti(40); AU.levelUp(); } else AU.whoosh();
    setTimeout(() => mgResult(place === 1 ? 'You won the sprint!' : place === 2 ? 'Second place' : 'Third place', [['Your time', me.done ? myT.toFixed(2) + 's' : 'DNF'], ['Best', (S.mg.sprint[T.id].best ? S.mg.sprint[T.id].best.toFixed(2) + 's' : '–') + (best ? ' (new!)' : '')], ['Total taps', `${R.total}` + (tapRec ? ' (new best!)' : ` (best ${S.mg.tapBest})`)], ['Fastest tapping', `${R.peak} taps/s`]], coins, xp, 'sprintAgain'), 1300);
    saveSoon();
  }
}

// Cop Chase was taken out Dec 12 (Jordan: "Remove cop chase"). Old saves keep their s.chase data; nothing reads it.
/* ------------------------------------------------------------------ MULTIPLAYER (shared db + live room) */
// Works when online play (Firebase) is set up. Everything degrades to single-player.
const NET = { db: null, user: null, room: null, me: null, myPeer: null, players: [], gifts: [], names: {}, ready: false, roomReady: false, lastPub: '', seenChal: new Set(), visit: null };
const GHOST_TIER = { id: 'ghost', name: 'Friend ghost race', pi: [0, 9999], ai: [0.18, 0.3, 0.6], purse: 0, xp: 30, gems: 0 };
const LIVE_TIER = { id: 'live', name: 'Live race', pi: [0, 9999], ai: [0.2, 0.3, 0.6], purse: 0, xp: 45, gems: 1 };
const lookOf = (c) => { const o = {}; for (const k of ['id', 'paint', 'finish', 'glow', 'ride', 'rims', 'wsz', 'livery', 'stripeCol', 'spoiler', 'spoilerCol', 'roof', 'roofCol', 'exhaust', 'bumper', 'bumperCol', 'plate', 'smoke', 'hood', 'hoodCol', 'decal', 'decalCol', 'num', 'lights', 'eng', 'tires', 'gear', 'nitro']) if (c[k] !== undefined && c[k] !== null) o[k] = c[k]; return o; };
// anything from another player is untrusted: rebuild it from known values only
function cleanCar(x) {
  if (!x || typeof x !== 'object' || !carDef(x.id)) return null;
  const hex = (v) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : undefined);
  const inList = (v, list) => (list.some((p) => p.id === v) ? v : undefined);
  const c = { id: x.id, paint: hex(x.paint) || carDef(x.id).paint, finish: inList(x.finish, FINISHES) || 'gloss', glow: hex(x.glow) || null, ride: inList(x.ride, RIDES) || 'stock', rims: inList(x.rims, RIMS) || 'stock' };
  { const v = inList(x.wsz, WHEEL_SIZES); if (v && v !== 'stock') c.wsz = v; }
  for (const k of Object.keys(PARTS)) { const v = inList(x[k], PARTS[k]); if (v && v !== 'none') c[k] = v; }
  for (const k of ['stripeCol', 'spoilerCol', 'roofCol', 'bumperCol', 'smoke', 'hoodCol', 'decalCol']) { const v = x[k] === 'body' ? undefined : hex(x[k]); if (v) c[k] = v; }
  { const nn = Math.floor(Number(x.num)); if (nn >= 0 && nn <= 99) c.num = nn; }
  for (const [k, L] of [['tint', TINTS], ['trim', TRIMS], ['hl', HEADLIGHTS], ['tl', TAILS], ['camber', CAMBERS]]) { const v = inList(x[k], L); if (v && v !== 'stock') c[k] = v; }
  if (ROOF_TONES.includes(x.roofTone)) c.roofTone = x.roofTone;
  if (typeof x.plate === 'string') { const p = x.plate.toUpperCase().replace(/[^A-Z0-9 -]/g, '').slice(0, 7); if (p) c.plate = p; }
  for (const k of ['eng', 'tires', 'gear', 'nitro']) c[k] = clamp(Math.floor(Number(x[k]) || 0), 0, 5);
  if (TTYPES[x.ttype]) c.ttype = x.ttype;
  if (x.built) c.built = 1;
  return c;
}
const nameOf = (id) => (id && NET.names[id]) || 'A friend';
async function resolveNames(ids) {
  ids = [...new Set(ids.filter((id) => id && !(id in NET.names)))]; if (!ids.length || !NET.user) return;
  for (const id of ids) NET.names[id] = undefined; // asked once; '' afterwards means they never picked a name
  try { const ps = await NET.user.profiles(ids); for (const id of ids) { const n = ps && ps[id] && ps[id].name; NET.names[id] = n && n !== 'A friend' ? n : ''; } } catch (e) { for (const id of ids) delete NET.names[id]; }
  if (UI.view && UI.view.title === 'Friends') renderSheet();
}
async function netInit() {
  if (!window.claude || typeof window.claude.use !== 'function') return;
  try {
    [NET.user, NET.db] = await Promise.all([claude.use('user'), claude.use('db')]);
    if (NET.user) NET.me = await NET.user.id();
    if (NET.db && NET.me) {
      NET.ready = true; setTimeout(() => S.cv.list.forEach((x) => { cvWatch(x); if (x.mine > 0) cvPush(x); }), 0);
      NET.db.collection('players').onSnapshot((snap) => {
        NET.players = snap.docs.map((d) => d.data()).filter((p) => p && typeof p.uid === 'string' && p.ep === RESET_EPOCH); /* cards from before the full reset stay hidden */ NET.players.forEach((p) => { if (typeof p.nm === 'string' && p.nm.trim()) NET.names[p.uid] = p.nm.trim().slice(0, 20); }); if (CHAT.room) chatPaint();
        resolveNames(NET.players.map((p) => p.uid));
        readPokes();
        if (UI.view && UI.view.title === 'Friends' && !UI.pressing) renderSheet();
        if (NET.visit) { const vp = NET.players.find((x) => x.uid === NET.visit.uid); if (vp) visitLive(vp); }
      }, () => { NET.ready = false; });
      NET.db.collection('gifts').onSnapshot((snap) => {
        const mine = []; snap.docs.forEach((d) => { const g = d.data(); if (!g || !Array.isArray(g.list)) return; g.list.forEach((x) => { if (x && x.w === 'loaf' && x.to === NET.me && typeof x.gid === 'string' && (Number(x.t) || 0) >= RESET_EPOCH && !(S.gotGifts || []).includes(x.gid)) loafArrives(x.gid, g.from); if (x && x.to === NET.me && typeof x.gid === 'string' && (Number(x.t) || 0) >= RESET_EPOCH && !(S.gotGifts || []).includes(x.gid)) { const car = cleanCar(x.car); if (car) mine.push({ gid: x.gid, from: g.from, car }); } }); });
        const fresh = mine.filter((g) => !NET.gifts.some((o) => o.gid === g.gid)); NET.gifts = mine;
        if (fresh.length) { resolveNames(fresh.map((g) => g.from)); toast(`🎁 You got ${fresh.length > 1 ? fresh.length + ' cars' : 'a car'} from a friend! Open Friends to claim.`, 'good'); }
        refreshFriendDot();
      }, () => {});
      publishProfile(); setInterval(publishProfile, 90e3);
      window.addEventListener('lugnut-name', () => { NET.lastPub = ''; publishProfile(); });
    }
    NET.room = await claude.use('room');
    if (NET.room) {
      NET.roomReady = true;
      NET.room.onPeers((ch) => { const meP = ch.peers.find((p) => p.sameTab); if (meP) NET.myPeer = meP.peer; onPeersChanged(ch.peers); }, () => { NET.roomReady = false; });
      setPresence();
    }
  } catch (e) { console.warn('multiplayer off', e); }
  refreshFriendDot();
}
const FRIEND_STALE_MS = 21 * 864e5;
const myName = () => { try { return (localStorage.getItem('lugnut-name') || '').trim().toLowerCase(); } catch (e) { return ''; } };
function realFriend(p) {
  if (!p || p.uid === NET.me) return false;
  const n = (p.nm || NET.names[p.uid] || '').trim();
  if (!n) return false; // never picked a name: an unfinished or test copy of the game
  if (Date.now() - (Number(p.t) || 0) > FRIEND_STALE_MS) return false;
  const me = myName(); if (me && n.toLowerCase() === me) return false; // my own game on another browser or the home screen
  return true;
}
function profileDoc() {
  const show = [S.cars.find((c) => c.uid === S.activeCar), ...S.cars.filter((c) => c.uid !== S.activeCar).sort((a, b) => carStats(b).pi - carStats(a).pi)].filter(Boolean).slice(0, 5);
  return { uid: NET.me, v: 1, ep: RESET_EPOCH, nm: (() => { try { return (localStorage.getItem('lugnut-name') || '').slice(0, 20); } catch (e) { return ''; } })(), lvl: S.level, pr: S.moves || 0, bays: S.bays.length, jobs: S.bays.slice(0, 12).map((b) => (b.job && b.job.id ? String(b.job.id).slice(0, 24) : '')), decor: S.decor.map((d) => d.id).slice(0, 8), style: S.style ? { floor: S.style.floor, wall: S.style.wall } : null, brand: cleanBrand(S.brand), pokes: (S.pokes || []).slice(-10).map((x) => ({ to: x.to, k: x.k, id: x.id, t: x.t })), cars: show.map(lookOf), nCars: S.cars.length, rate: S.reviews.length ? Math.round(revAvg() * 10) / 10 : 0,
    crew: S.crew.slice(0, 8).map((id) => { const d = crewDef(id); if (!d) return null; const b = bodyOf(d); return { id: String(id).slice(0, 24), m: d.model, c: d.color, hc: d.hatC || null, r: Math.round((d.r || 0) * 100) / 100, ht: b.ht, wt: b.wt, b: bayOf(id), n: String(d.name || '').replace(/ ".*?"/, '').split(' ')[0].slice(0, 16) }; }).filter(Boolean),
    st: { wins: S.stats.wins, races: S.stats.races, best: S.stats.best || null, hm: S.stats.half || null, km: S.stats.long || null, sw: sprintWins(), rl: blBest(), shows: S.stats.showWins || 0, rare: S.cars.filter((c) => carDef(c.id).special).length, col: (S.got || []).length, tb: S.mg.tapBest || 0 }, cm: (S.cm || []).filter((m) => m.t > Date.now() - 3 * 864e5).slice(-25) };
}
// friends see changes to this shop within a few seconds: publish shortly after each save (at most every 8 s)
let pubTimer = 0, pubLast = 0;
function publishSoon() {
  if (!NET.ready || pubTimer) return;
  pubTimer = setTimeout(() => { pubTimer = 0; pubLast = Date.now(); publishProfile(); }, Math.max(1500, pubLast + 8000 - Date.now()));
}
async function publishProfile() {
  if (!NET.ready || !myName() || ADMIN.on) return;
  const d = profileDoc(), key = JSON.stringify(d); if (key === NET.lastPub) return;
  try { await NET.db.doc('players/' + NET.me).set({ ...d, t: Date.now() }); NET.lastPub = key; NET.canWrite = true; } catch (e) { NET.canWrite = false; }
}
function setPresence(extra = {}) {
  if (!NET.roomReady || ADMIN.on) return;
  const c = S.cars.find((x) => x.uid === S.activeCar) || S.cars[0];
  NET.room.presence({ g: 'lugnut', uid: NET.me || null, lvl: S.level, pr: S.moves || 0, car: c ? { id: c.id, pi: carStats(c).pi } : null, busy: !!(RACE.active || MG.active), ...extra }).catch(() => {});
}
function onlinePeers() {
  if (!NET.roomReady) return [];
  return NET.room.peers().filter((p) => !p.isMe && p.kind === 'viewer' && p.presence && p.presence.g === 'lugnut');
}
function onPeersChanged(peers) {
  resolveNames(peers.map((p) => p.by || (p.presence && p.presence.uid)).filter((x) => typeof x === 'string'));
  for (const p of peers) {
    if (p.isMe || !p.presence) continue;
    const ch = p.presence.chal;
    // someone challenged me
    if (ch && ch.to === NET.myPeer && typeof ch.id === 'string' && !NET.seenChal.has(ch.id) && Date.now() - (ch.t || 0) < 60e3) {
      NET.seenChal.add(ch.id); showChallenge(p, ch.id);
    }
    // my challenge was accepted
    const acc = p.presence.acc;
    if (NET.myChal && acc && acc.id === NET.myChal.id && acc.to === NET.myPeer && !RACE.active) { const id = NET.myChal.id, w = wagerOk(NET.myChal.w); NET.myChal = null; setPresence({ chal: null }); beginLive(p, id, wagerOk(acc.w) === w ? w : 0); }
  }
  if (UI.view && UI.view.title === 'Friends' && UI.view.tab === 'online' && !UI.pressing) renderSheet();
  refreshFriendDot();
}
function peerName(p) { return nameOf(p.by || (p.presence && p.presence.uid)); }
function showChallenge(p, id) {
  if (RACE.active || MG.active) return;
  AU.beep(true);
  const pc = p.presence.car && carDef(p.presence.car.id);
  queueModal(() => modal(`<div class="burst">⚑</div><h3>Race challenge!</h3><p><b class="pname"></b> wants a live drag race${pc ? ` in their ${esc(pc.name)} (PI ${Number(p.presence.car.pi) || '?'})` : ''}.</p>${wagerOk(p.presence.chal && p.presence.chal.w) ? `<p><b>Bet: $${fmt(wagerOk(p.presence.chal.w))}</b> in-game cash, winner takes it.</p>` : ''}<p class="note">No fuel needed. Winner takes the purse.</p><div class="acts"><button class="btn ghost" data-act="closeModal">Not now</button><button class="btn red" data-act="acceptLive" data-a="${esc(p.peer)}" data-b="${esc(id)}">Race!</button></div>`));
  setTimeout(() => { const el = $('#modal .pname'); if (el) el.textContent = peerName(p); }, 30);
}
ACTS.challenge = (peer) => {
  const p = onlinePeers().find((x) => x.peer === peer); if (!p) { toast('They just left'); return; }
  if (p.presence.busy) { toast('They are busy right now'); return; }
  if (carBusy(S.activeCar)) { toast('Your race car is on a road trip', 'bad'); return; }
  wagerPick(`Race ${peerName(p)} live`, 'challengeGo', peer);
};
ACTS.challengeGo = (peer, w) => {
  closeModal(); w = wagerOk(w); const p = onlinePeers().find((x) => x.peer === peer); if (!p) { toast('They just left'); return; }
  if (w > S.coins) { toast('Not enough cash for that bet', 'bad'); return; }
  NET.myChal = { id: Math.random().toString(36).slice(2, 10), to: peer, t: Date.now(), w };
  setPresence({ chal: NET.myChal }); AU.click(); toast('Challenge sent! Waiting for them to accept…');
  setTimeout(() => { if (NET.myChal && NET.myChal.to === peer) { NET.myChal = null; setPresence({ chal: null }); toast('No answer. Try again later.'); } }, 45e3);
};
ACTS.acceptLive = (peer, id) => {
  closeModal(); const p = onlinePeers().find((x) => x.peer === peer); if (!p) { toast('They left before the race'); return; }
  if (carBusy(S.activeCar)) { toast('Your race car is on a road trip', 'bad'); return; }
  const w = wagerOk(p.presence.chal && p.presence.chal.id === id ? p.presence.chal.w : 0);
  if (w > S.coins) { toast(`You need $${fmt(w)} to take that bet`, 'bad'); return; }
  setPresence({ acc: { id, to: peer, w } }); beginLive(p, id, w);
};
async function beginLive(p, id, w = 0) {
  closeSheet();
  const pc = p.presence.car && carDef(p.presence.car.id) ? p.presence.car : { id: 'plodder', pi: 200 };
  const tier = { ...LIVE_TIER, purse: 250 + S.level * 25 };
  await startRace(tier, { opp: { name: peerName(p), look: cleanCar({ id: pc.id }), pi: Number(pc.pi) || 200 }, live: { id, peer: p.peer }, wager: Math.min(wagerOk(w), S.coins) });
}
// remote racer: follow what the other player's page reports
function liveOpponent(dt) {
  const p = NET.roomReady && NET.room.peers().find((x) => x.peer === R.live.peer);
  const rr = p && p.presence && p.presence.race;
  const op = R.op;
  if (!p) { R.live.gone = (R.live.gone || 0) + dt; return; }
  if (!rr || rr.id !== R.live.id) return;
  const x = Number(rr.x) || 0, v = Number(rr.v) || 0;
  if (rr.jump) { op.jumped = true; op.finished = true; op.et = 99; return; }
  const age = p._rx ? clamp((performance.now() - p._rx) / 1000, 0, 0.6) : 0.05; op.v = v; op.x = Math.max(op.x, lerp(op.x, x + v * age, 0.35)); op.launched = x > 0.05; op.rpm = Number(rr.rpm) || op.rpm; op.g = clamp(Number(rr.g) || 1, 1, 5);
  if (rr.done && !op.finished) { op.finished = true; op.et = Number(rr.et) || 99; op.x = Math.max(op.x, DIST); }
}
function liveReport() {
  const me = R.me;
  setPresence({ acc: null, race: { id: R.live.id, x: +(me.cx != null ? me.cx : me.x).toFixed(2), v: +(me.finished ? me.cv || 0 : me.v).toFixed(2), rpm: Math.round(me.rpm), g: me.g, done: !!me.finished, et: me.finished ? +me.et.toFixed(3) : null, jump: !!R.jump } });
}
// ---- friends sheet
function refreshFriendDot() {
  const b = $('#friendsBtn'); if (!b) return;
  const n = NET.gifts.length + unreadN(); let d = b.querySelector('.dot');
  if (n) { if (!d) { d = document.createElement('span'); d.className = 'dot'; b.appendChild(d); } d.textContent = n; } else if (d) d.remove();
  b.classList.toggle('live', onlinePeers().length > 0);
}
function openFriends(tab) {
  openSheet('Friends', (t) => friendsView(t), { tabs: !NET.ready && !NET.roomReady ? null : [['online', 'Online'], ['garages', 'Garages'], ['board', 'Leaderboard'], ['msgs', `Messages${unreadN() ? ` (${unreadN()})` : ''}`], ['gifts', `Gifts${NET.gifts.length ? ` (${NET.gifts.length})` : ''}`]], tab: tab || (NET.gifts.length ? 'gifts' : unreadN() ? 'msgs' : 'online'), tall: true });
  publishProfile();
}
let boardKind = 'lvl';
const unreadN = () => Object.keys((S && S.chatNew) || {}).filter((u) => !muted.has(u)).length;
function noteDm(uid) { if (typeof uid !== 'string' || uid === NET.me) return; S.dms = [...(S.dms || []).filter((x) => x !== uid), uid].slice(-20); saveSoon(); }
// inbox: unread first, then people you've talked to, then everyone else in your friends list
function msgsView() {
  const fr = NET.players.filter(realFriend).map((p) => p.uid), unread = Object.keys(S.chatNew || {});
  const seen = new Set(), ids = [];
  for (const u of [...unread, ...[...(S.dms || [])].reverse(), ...fr]) if (u && u !== NET.me && !seen.has(u)) { seen.add(u); ids.push(u); }
  resolveNames(ids);
  if (!ids.length) return `<div class="empty">No one to message yet. When friends open the game, you can message them here. You can also message anyone whose garage you visit.</div>`;
  return `<div class="list">${ids.slice(0, 40).map((u) => { const nw = (S.chatNew || {})[u] && !muted.has(u), talked = (S.dms || []).includes(u); return `<div class="row frow"><span class="ic"><span class="mbub ${nw ? 'new' : ''}">${nw ? '!' : '✉'}</span></span><span class="mid"><b>${esc(nameOf(u))}</b><small>${muted.has(u) ? 'Muted' : nw ? 'New message' : talked ? 'Chatted before' : 'Friend'}</small></span><span class="end"><button class="btn sm ${nw ? 'mint' : 'ghost'}" data-act="chatDm" data-a="${esc(u)}">${nw ? 'Read' : 'Message'}</button></span></div>`; }).join('')}</div><p class="note">Messages are text only, up to ${CHAT_MAX} letters. Links are removed. Open a chat to mute someone.</p>`;
}
// friends rank by prestige first, then level: prestige 1 at level 1 beats prestige 0 at level 50
const prOf = (pr) => clamp(Math.floor(Number(pr) || 0), 0, 99);
const prRank = (pr, lvl) => prOf(pr) * 1000 + clamp(Math.floor(Number(lvl) || 1), 1, MAX_LEVEL);
const lvlTxt = (pr, lvl, short) => { const p = prOf(pr), l = clamp(Math.floor(Number(lvl) || 1), 1, MAX_LEVEL); return p ? (short ? `P${p} · Lv ${l}` : `Prestige ${p} · Level ${l}`) : (short ? `Lv ${l}` : `Level ${l}`); };
function friendsView(tab) {
  if (!NET.ready && !NET.roomReady) return `<div class="empty">You're offline right now. Once you're back online, you can race friends, visit their garages and send them cars.</div>`;
  const others = NET.players.filter(realFriend);
  if (tab === 'online') {
    const ps = onlinePeers();
    return `<p class="note">Friends playing right now. Challenge one to a live drag race: no fuel needed, the winner takes the purse.</p>${ps.length ? `<div class="list">${ps.map((p) => { const c = p.presence.car && carDef(p.presence.car.id); return `<div class="row"><span class="ic"><span class="av live"></span></span><span class="mid"><b>${esc(peerName(p))}</b><small>${lvlTxt(p.presence.pr, p.presence.lvl)}${c ? ` · ${esc(c.name)} · PI ${Number(p.presence.car.pi) || '?'}` : ''}${p.presence.busy ? ' · busy' : ''}</small></span><span class="end"><button class="btn sm red" data-act="challenge" data-a="${esc(p.peer)}" ${p.presence.busy || NET.myChal ? 'disabled' : ''}>${NET.myChal && NET.myChal.to === p.peer ? 'Waiting…' : 'Race'}</button></span></div>`; }).join('')}</div>` : `<div class="empty">Nobody else is playing right now. Visit their garages or race their ghosts in the Garages tab.</div>`}`;
  }
  if (tab === 'garages') {
    if (!others.length) return `<div class="empty">No friends' garages yet. When friends open the game, their garages show up here.</div>`;
    return `<div class="list">${others.sort((a, b) => prRank(b.pr, b.lvl) - prRank(a.pr, a.lvl) || (b.t || 0) - (a.t || 0)).map((p) => { const car = cleanCar((p.cars || [])[0]); const d = car && carDef(car.id); return `<div class="row frow"><span class="ic"><span class="sw" style="width:30px;height:30px;border-radius:9px;background:${car ? car.paint : '#ccc'}"></span></span><span class="mid"><b>${esc(nameOf(p.uid))}</b><small>${esc(cleanBrand(p.brand).name)} · ${lvlTxt(p.pr, p.lvl)} · ${Number(p.nCars) || 0} cars · ${Number(p.bays) || 2} bays</small>${d ? `<small>Race car: ${esc(d.name)} · PI ${carStats(car).pi}</small>` : ''}</span><span class="end fbtns"><button class="btn sm ghost" data-act="visit" data-a="${esc(p.uid)}">Visit</button>${car ? `<button class="btn sm red" data-act="ghost" data-a="${esc(p.uid)}">Race</button>` : ''}<button class="btn sm gold" data-act="giftPick" data-a="${esc(p.uid)}">Gift</button><button class="btn sm ${(S.chatNew || {})[p.uid] ? 'mint' : 'ghost'}" data-act="chatDm" data-a="${esc(p.uid)}">${(S.chatNew || {})[p.uid] ? 'New message' : 'Chat'}</button></span></div>`; }).join('')}</div><p class="note">Ghost races put you against a friend's race car driven by the computer. Uses 1 fuel.</p>`;
  }
  if (tab === 'msgs') return msgsView();
  if (tab === 'board') {
    const kinds = [['lvl', 'Level'], ['best', 'Best time'], ['rl', BL_NAME], ['tb', 'Most taps'], ['col', 'Collection']];
    const all = NET.players.filter(realFriend); if (NET.me) all.push({ ...profileDoc() });
    const val = (p) => { const st = p.st || {}; return boardKind === 'lvl' ? prRank(p.pr, p.lvl) : boardKind === 'best' ? (Number(st.km) > 5 ? Number(st.km) : null) : boardKind === 'col' ? Number(st.col) || 0 : boardKind === 'rl' ? Number(st.rl) || null : boardKind === 'tb' ? clamp(Math.floor(Number(st.tb) || 0), 0, 5000) : Number(st.rare) || 0; };
    const low = boardKind === 'best' || boardKind === 'rl';
    const rows = all.filter((p) => val(p) !== null && val(p) !== 0).sort((a, b) => (low ? val(a) - val(b) : val(b) - val(a))).slice(0, 30);
    const fmtV = (v) => (boardKind === 'lvl' ? lvlTxt(Math.floor(v / 1000), v % 1000, true) : boardKind === 'best' ? v.toFixed(2) + 's' : boardKind === 'rl' ? '#' + v : fmt(v));
    return `<div class="opts">${kinds.map(([k, n]) => `<button class="opt ${boardKind === k ? 'on' : ''}" data-act="board" data-a="${k}">${n}</button>`).join('')}</div><div class="list board">${rows.length ? rows.map((p, i) => `<div class="row ${p.uid === NET.me ? 'sel' : ''}"><span class="ic"><b class="rank r${i + 1}">${i + 1}</b></span><span class="mid"><b>${p.uid === NET.me ? 'You' : esc(nameOf(p.uid))}</b></span><span class="end"><span class="tag x">${fmtV(val(p))}</span></span></div>`).join('') : '<div class="empty">No scores yet.</div>'}</div>`;
  }
  if (tab === 'gifts') {
    return `${NET.gifts.length ? `<div class="list">${NET.gifts.map((g) => { const d = carDef(g.car.id); return `<div class="row rare" style="--rc:${RARITY[d.rarity || 'common'].col}"><span class="ic"><span class="sw" style="width:30px;height:30px;border-radius:9px;background:${g.car.paint}"></span></span><span class="mid"><b>${esc(d.name)} ${rarTag(d)}</b><small>From ${esc(nameOf(g.from))}</small></span><span class="end"><button class="btn sm gold" data-act="claimGift" data-a="${esc(g.gid)}">Claim</button></span></div>`; }).join('')}</div>` : '<div class="empty">No gifts waiting.</div>'}
    <p class="note">To send a car, press Gift next to a friend in Garages.</p>`;
  }
  return '';
}
ACTS.board = (k) => { boardKind = k; AU.click(); renderSheet(); };
/* ------------------------------------------------------------------ chat
   Friends can talk one to one, and everyone in a convoy can talk to the convoy.
   Messages live at chat/<room>/msgs/<id>: dm_<uid>_<uid> for two friends, cv_<code> for a convoy.
   Only members can read or write a room; the page shows the newest 100.
   Dec 12 (Jordan: "the chat is not working"): the chat rules were never switched on in Firebase, so every send was
   refused. Each player's recent messages now also ride on their own garage card (players/<uid>.cm, last 3 days), which
   the rules already allow, and a room shows both, matched by message id. */
const CHAT = { room: null, who: '', msgs: [], unsub: null, sent: [], draft: '', err: false, dmPing: {} };
const CHAT_MAX = 200;
const muted = (() => { try { return new Set(JSON.parse(localStorage.getItem('lugnut-mute') || '[]')); } catch (e) { return new Set(); } })();
const saveMuted = () => { try { localStorage.setItem('lugnut-mute', JSON.stringify([...muted].slice(-50))); } catch (e) { /* */ } };
const dmRoom = (uid) => 'dm_' + [NET.me, uid].sort().join('_');
function chatClean(t) { return String(t || '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/(https?:\/\/|www\.)\S+/gi, '(link removed)').replace(/\s+/g, ' ').trim().slice(0, CHAT_MAX); }
function chatStop() { if (CHAT.unsub) { try { CHAT.unsub(); } catch (e) { /* */ } } CHAT.unsub = null; CHAT.room = null; CHAT.msgs = []; }
function chatOpen(room, who, peer) {
  if (!NET.ready || !NET.me) { toast("Chat needs online play, which isn't on right now", 'bad'); return; }
  if (CHAT.room !== room) {
    chatStop(); CHAT.room = room; CHAT.who = who; CHAT.peer = peer || null; CHAT.draft = ''; CHAT.err = false;
    try {
      CHAT.unsub = NET.db.collection(`chat/${room}/msgs`).recent('t', 100, (snap) => {
        CHAT.msgs = snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((m) => m && typeof m.text === 'string' && typeof m.from === 'string' && (Number(m.t) || 0) >= RESET_EPOCH).sort((a, b) => (a.t || 0) - (b.t || 0));
        CHAT.err = false; resolveNames(CHAT.msgs.map((m) => m.from)); chatPaint();
      }, () => { CHAT.err = true; chatPaint(); });
    } catch (e) { CHAT.err = true; }
  }
  if (peer && S.chatNew) { delete S.chatNew[peer]; saveSoon(); refreshFriendDot(); }
  openSheet(`Chat · ${who}`, chatView, { tall: true });
  setTimeout(() => { const i = $('#chatIn'); if (i && innerWidth > 700) i.focus(); }, 60);
}
function chatAll() {
  const room = CHAT.room, by = new Map();
  if (!room) return [];
  const add = (m) => { if (m && m.id && !by.has(m.id) && typeof m.text === 'string' && (Number(m.t) || 0) >= RESET_EPOCH) by.set(m.id, m); };
  CHAT.msgs.forEach(add);
  (S.cm || []).filter((m) => m.to === room).forEach((m) => add({ id: m.id, from: NET.me, text: m.text, t: m.t }));
  const parts = room.startsWith('dm_') ? room.slice(3).split('_') : null;
  for (const p of NET.players || []) {
    if (!p || p.uid === NET.me || !Array.isArray(p.cm) || (parts && !parts.includes(p.uid))) continue;
    p.cm.slice(-25).forEach((m) => { if (m && m.to === room && typeof m.id === 'string') add({ id: m.id, from: p.uid, text: String(m.text || ''), t: Number(m.t) || 0 }); });
  }
  return [...by.values()].sort((a, b) => a.t - b.t).slice(-100);
}
function chatRows() {
  const list = chatAll().filter((m) => m.from === NET.me || !muted.has(m.from));
  if (!list.length) return `<div class="empty">No messages yet. Say hi!</div>`;
  return list.map((m) => { const mine = m.from === NET.me; return `<div class="cmsg ${mine ? 'me' : ''}">${mine || CHAT.peer ? '' : `<b>${esc(nameOf(m.from))}</b>`}<span>${esc(chatClean(m.text))}</span><small>${new Date(m.t || 0).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</small></div>`; }).join('');
}
function chatView() {
  return `<div id="chatList" class="chatlist">${chatRows()}</div>
  <form id="chatForm" class="chatform" onsubmit="return false"><input id="chatIn" maxlength="${CHAT_MAX}" autocomplete="off" placeholder="Message ${esc(CHAT.who)}" value="${esc(CHAT.draft)}"><button class="btn sm" data-act="chatSend">Send</button></form>
  <p class="note">Be kind. Links are removed.${CHAT.peer ? ` <button class="linkbtn" data-act="chatMute" data-a="${esc(CHAT.peer)}">${muted.has(CHAT.peer) ? 'Unmute' : 'Mute'} ${esc(CHAT.who)}</button>` : ''}</p>`;
}
function chatPaint() {
  const el = $('#chatList'); if (!el) return;
  const atEnd = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
  el.innerHTML = chatRows(); if (atEnd || !chatPaint.did) el.scrollTop = el.scrollHeight; chatPaint.did = true;
}
document.addEventListener('input', (e) => { if (e.target && e.target.id === 'chatIn') CHAT.draft = e.target.value; });
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target && e.target.id === 'chatIn') { e.preventDefault(); ACTS.chatSend(); } });
ACTS.chatSend = async () => {
  const i = $('#chatIn'); const text = chatClean(i ? i.value : CHAT.draft);
  if (!text || !CHAT.room) return;
  const t = now(); CHAT.sent = CHAT.sent.filter((x) => t - x < 60e3);
  if (CHAT.sent.length && t - CHAT.sent[CHAT.sent.length - 1] < 1500) { toast('Slow down a little'); return; }
  if (CHAT.sent.length >= 10) { toast('That\'s a lot of messages. Take a breather.'); return; }
  CHAT.sent.push(t); CHAT.draft = ''; if (i) i.value = '';
  const id = t.toString(36) + Math.random().toString(36).slice(2, 6);
  S.cm = [...(S.cm || []), { id, to: CHAT.room, text, t }].slice(-30); chatPaint(); AU.click(); saveSoon();
  clearTimeout(pubTimer); pubTimer = 0; pubLast = Date.now(); publishProfile();
  NET.db.doc(`chat/${CHAT.room}/msgs/${id}`).set({ from: NET.me, text, t }).catch(() => {});
  // let a friend know they have a message, at most every 10 minutes
  if (CHAT.peer && !(t - (CHAT.dmPing[CHAT.peer] || 0) < 600e3)) { CHAT.dmPing[CHAT.peer] = t; addPoke(CHAT.peer, 'chat'); publishSoon(); }
};
ACTS.chatMute = (uid) => { if (muted.has(uid)) muted.delete(uid); else muted.add(uid); saveMuted(); renderSheet(); chatPaint(); };
ACTS.chatDm = (uid) => { if (typeof uid !== 'string' || !uid) return; noteDm(uid); chatOpen(dmRoom(uid), nameOf(uid), uid); };
ACTS.visitMsg = () => { if (NET.visit) ACTS.chatDm(NET.visit.uid); };
ACTS.chatCv = async (code) => { const x = S.cv.list.find((c) => c.code === code); if (!x) return; await cvPush(x); chatOpen('cv_' + code, `${cvTpl(x.id).who} convoy`); };
// friend races can carry a side bet in in-game cash; each player's own garage pays or collects, nobody else's save is touched
const WAGERS = [0, 100, 500, 1000, 5000];
function wagerPick(title, actGo, a) {
  const opts = WAGERS.filter((w) => w <= S.coins);
  modal(`<h3>${esc(title)}</h3><p>Put some cash on it? Winner takes the bet on top of the purse. In-game cash only.</p><div class="opts">${opts.map((w) => `<button class="opt" data-act="${actGo}" data-a="${esc(a)}" data-b="${w}">${w ? '$' + fmt(w) : 'No bet'}</button>`).join('')}</div><div class="acts"><button class="btn ghost" data-act="closeModal">Not now</button></div>`);
}
const wagerOk = (w) => { w = Math.max(0, Math.round(+w || 0)); return WAGERS.includes(w) ? w : 0; };
ACTS.ghost = (uid) => { const p = NET.players.find((x) => x.uid === uid); if (!p) return; if (carBusy(S.activeCar)) { toast('Your race car is on a road trip', 'bad'); return; } wagerPick(`Race ${nameOf(uid)}'s ghost`, 'ghostGo', uid); };
ACTS.ghostGo = async (uid, w) => {
  if (raceBusy) return; closeModal(); w = wagerOk(w); if (w > S.coins) { toast('Not enough cash for that bet', 'bad'); return; }
  const p = NET.players.find((x) => x.uid === uid); const car = p && cleanCar((p.cars || [])[0]); if (!car) return;
  if (carBusy(S.activeCar)) { toast('Your race car is on a road trip', 'bad'); return; }
  if (!useFuel()) return;
  closeSheet();
  await startRace({ ...GHOST_TIER, purse: 120 + S.level * 18 }, { opp: { name: nameOf(uid) + "'s ghost", look: car, pi: carStats(car).pi }, wager: w });
};
// ---- visit a friend's garage: their cars and style appear on your lot for a while
const visitKey = (p) => JSON.stringify([p.cars || [], p.style || null, p.lvl, p.bays, p.jobs || []]);
// ---- lend a hand and pranks: each player only writes their own shared record; the friend's game reads it and reacts in their own save
const PRANKS = {
  ducks: { name: 'Rubber ducks', cost: 150, txt: 'filled your shop with rubber ducks' },
  balloons: { name: 'Party balloons', cost: 250, txt: 'tied balloons to your sign' },
  tp: { name: 'Toilet paper', cost: 200, txt: 'toilet-papered your shop' },
};
const HELP_GAP = 4 * 3600e3;
function addPoke(to, k) { S.pokes = [...(S.pokes || []), { to, k, id: Math.random().toString(36).slice(2, 10), t: now() }].slice(-10); saveSoon(); }
ACTS.lendHand = () => {
  if (!NET.visit) return; const uid = NET.visit.uid, last = (S.helped || {})[uid] || 0;
  if (now() - last < HELP_GAP) { toast(`You helped ${NET.visit.name} recently. Try again in ${fmtT((HELP_GAP - (now() - last)) / 1000)}.`); return; }
  S.helped[uid] = now(); addPoke(uid, 'help');
  const c = 40 + S.level * 4; addCoins(c, { x: innerWidth / 2, y: innerHeight * 0.4 }); addXp(10); AU.levelUp();
  toast(`You lent ${NET.visit.name} a hand! Their bays speed up when they're next in.`, 'good');
};
ACTS.prankPick = () => {
  if (!NET.visit) return;
  modal(`<h3>Prank ${esc(NET.visit.name)}</h3><p>Harmless and it cleans itself up in 15 minutes. Paid with in-game cash.</p><div class="list">${Object.entries(PRANKS).map(([k, p]) => `<button class="row" data-act="prankGo" data-a="${k}"><span class="mid"><b>${esc(p.name)}</b></span><span class="end"><span class="tag c">${fmt(p.cost)}</span></span></button>`).join('')}</div><div class="acts"><button class="btn ghost" data-act="closeModal">Not now</button></div>`);
};
ACTS.prankGo = (k) => {
  const p = PRANKS[k]; if (!p || !NET.visit) return;
  const recent = (S.pokes || []).filter((x) => x.to === NET.visit.uid && x.k.startsWith('prank') && now() - x.t < 3600e3).length;
  if (recent >= 2) { toast('Give them a break. Two pranks an hour is the limit.'); closeModal(); return; }
  if (!spend(p.cost)) return;
  addPoke(NET.visit.uid, 'prank:' + k); closeModal(); AU.honk && AU.honk(); toast(`Pranked! ${NET.visit.name} will find the ${p.name.toLowerCase()} next time they look.`, 'good');
};
function readPokes() {
  if (!S || !NET.me) return; const seen = new Set(S.pokeSeen || []); let help = [], pr = [], inv = [], msg = [];
  for (const p of NET.players) {
    if (p.uid === NET.me || !Array.isArray(p.pokes)) continue;
    for (const x of p.pokes) {
      if (!x || x.to !== NET.me || typeof x.id !== 'string' || seen.has(x.id) || !(now() - (Number(x.t) || 0) < 864e5)) continue;
      seen.add(x.id); S.pokeSeen = [...(S.pokeSeen || []), x.id].slice(-150);
      if (x.k === 'help') help.push(p.uid);
      else if (x.k === 'chat') { if (!muted.has(p.uid)) { S.chatNew = { ...(S.chatNew || {}), [p.uid]: 1 }; noteDm(p.uid); msg.push(p.uid); } }
      else if (typeof x.k === 'string' && /^cv:[A-Z0-9]{6}$/.test(x.k)) { const code = x.k.slice(3); if (!S.cv.list.some((c) => c.code === code) && !S.cv.done.includes(code) && !(S.cvInv || []).some((c) => c.code === code)) { S.cvInv = [...(S.cvInv || []), { code, from: p.uid, t: now() }].slice(-6); inv.push(p.uid); } }
      else if (typeof x.k === 'string' && PRANKS[x.k.slice(6)]) pr.push([p.uid, x.k.slice(6)]);
    }
  }
  if (help.length) {
    resolveNames(help); let cut = 0;
    for (const b of S.bays) if (b.job && b.job.crew && b.job.end > now()) { const d = Math.min(120000 * help.length, b.job.end - now()); b.job.end -= d; b.job.start -= d; cut++; }
    const tip = (25 + S.level * 5) * help.length; addCoins(tip, { x: innerWidth / 2, y: innerHeight * 0.4 });
    setTimeout(() => toast(`${help.map(nameOf).join(' and ')} lent you a hand! ${cut ? 'Your jobs are 2 minutes closer to done and ' : ''}+$${fmt(tip)}.`, 'good'), 400);
  }
  for (const [from, k] of pr) { S.pranks = [...(S.pranks || []), { k, from, until: now() + 15 * 60e3 }].slice(-6); setTimeout(() => toast(`${nameOf(from)} ${PRANKS[k].txt}! Tap it to clean up.`, 'good'), 600); }
  if (inv.length) { resolveNames(inv); setTimeout(() => toast(`${nameOf(inv[0])} invited you to a convoy! See Trips, Convoys.`, 'good'), 800); refreshNavDots(); cvRefresh(); }
  if (msg.length && !(CHAT.peer && msg.includes(CHAT.peer) && CHAT.room)) { resolveNames(msg); setTimeout(() => toast(`${nameOf(msg[0])} sent you a message. Open Friends to read it.`, 'good'), 1000); refreshFriendDot(); if (UI.view && UI.view.title === 'Friends' && !UI.pressing) renderSheet(); }
  if (help.length || pr.length || inv.length || msg.length) { syncPranks(); saveSoon(); }
}
// prank visuals in your shop; tapping one cleans them all up for a little cash
const PRANK_G = new THREE.Group(); let prankKey = '';
function syncPranks() {
  if (!S) return; S.pranks = (S.pranks || []).filter((x) => x.until > now());
  const key = [...new Set(S.pranks.map((x) => x.k))].sort().join(',');
  if (key === prankKey) return; prankKey = key;
  if (!PRANK_G.parent) world.add(PRANK_G);
  while (PRANK_G.children.length) { const o = PRANK_G.children.pop(); o.traverse((m) => { if (m.isMesh) m.geometry.dispose(); }); const i = pickables.indexOf(o.userData.hb); if (i >= 0) pickables.splice(i, 1); if (o.userData.hb) world.remove(o.userData.hb); }
  const ks = key ? key.split(',') : [];
  const yel = mat('#ffd23a'), ora = mat('#ff8a1e'), wht = mat('#f7f5ee', { roughness: 1 });
  const hb = (g, w, h, d, p) => { g.userData.hb = hitbox(w, h, d, p, { type: 'prank' }); };
  if (ks.includes('ducks')) {
    const g = new THREE.Group(); PRANK_G.add(g);
    for (let i = 0; i < 16; i++) {
      const d = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), yel); b.scale.set(1.2, 0.8, 1); d.add(b);
      const h = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), yel); h.position.set(0.17, 0.2, 0); d.add(h);
      const k = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.12, 6), ora); k.rotation.z = -Math.PI / 2; k.position.set(0.32, 0.18, 0); d.add(k);
      d.position.set(rand(-9.5, 9), 0.15, rand(-1, 4.5)); d.rotation.y = rand(0, 6.28); d.userData.bob = rand(0, 6); d.traverse((m) => { if (m.isMesh) m.castShadow = true; }); g.add(d);
    }
    hb(g, 19, 1, 6, new THREE.Vector3(-0.3, 0, 1.8));
  }
  if (ks.includes('balloons')) {
    const g = new THREE.Group(); PRANK_G.add(g); const cols = ['#ff5a8a', '#5bc0ff', '#ffd23a', '#7ee081', '#b07cff', '#ff8a1e'];
    cols.forEach((c, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), mat(c, { roughness: 0.3 })); b.scale.y = 1.2; b.position.set(-5.5 + i * 1.8, 8.2 + (i % 2) * 0.5, -6.1); b.userData.bob = i; g.add(b);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.8, 3), wht); st.position.set(b.position.x, b.position.y - 1.2, -6.1); g.add(st); });
    hb(g, 12, 2.5, 1.5, new THREE.Vector3(-1, 7.2, -6.0));
  }
  if (ks.includes('tp')) {
    const g = new THREE.Group(); PRANK_G.add(g);
    for (let i = 0; i < 9; i++) { const len = rand(1.6, 3.2), r = new THREE.Mesh(new THREE.PlaneGeometry(0.22, len, 1, 6), wht); r.material.side = THREE.DoubleSide; const pa = r.geometry.attributes.position; for (let v = 0; v < pa.count; v++) pa.setZ(v, Math.sin(pa.getY(v) * 3 + i) * 0.08); r.position.set(-9 + i * 2.2, 6.3 - len / 2, -6.25); r.rotation.z = rand(-0.15, 0.15); g.add(r); }
    for (let i = 0; i < 4; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.22, 10), wht); c.rotation.z = Math.PI / 2; c.position.set(rand(-8, 7), 0.12, rand(0, 4)); g.add(c); }
    hb(g, 20, 3, 1.2, new THREE.Vector3(-1, 3.3, -5.9));
  }
}
function updatePranks(t) { for (const g of PRANK_G.children) g.traverse((o) => { if (o.userData.bob != null) o.position.y += Math.sin(t * 2 + o.userData.bob) * 0.0025; }); }
function cleanPranks() { const n = (S.pranks || []).length; if (!n) return; S.pranks = []; syncPranks(); addCoins(20 * n, { x: innerWidth / 2, y: innerHeight * 0.45 }); AU.clank && AU.clank(); toast('All cleaned up!', 'good'); saveSoon(); }
function visitBarText(p) {
  const busy = (Array.isArray(p.jobs) ? p.jobs : []).filter(Boolean).length, bays = Number(p.bays) || 1;
  return [`${NET.visit.name}'s ${cleanBrand(p.brand).name}`, `${lvlTxt(p.pr, p.lvl)} · ${busy} of ${bays} bay${bays === 1 ? '' : 's'} working · look only`];
}
function showVisit(p, cars, first) {
  NET.visit.cars.forEach((c) => disposeCar(c)); NET.visit.cars = [];
  cars.forEach((c, i) => { const car = makeCar(carDef(c.id).model, c); car.root.position.copy(LOT[i]); world.add(car.root); NET.visit.cars.push(car); if (first && i === 0) sparkle(car.root.position); });
  const fl = FLOORS.find((f) => f.id === (p.style && p.style.floor)), wl = WALLS.find((w) => w.id === (p.style && p.style.wall));
  if (STYLE3D.floor && fl) { STYLE3D.floor.map = floorTex(fl.id); STYLE3D.floor.needsUpdate = true; }
  if (STYLE3D.wall && wl) { STYLE3D.wall.map = wallTex(wl.id); STYLE3D.wall.needsUpdate = true; }
  const vt = visitBarText(p); $('#visitName').textContent = vt[0]; $('#visitSub').textContent = vt[1];
  NET.visit.list = cars; NET.visit.key = visitKey(p);
}
ACTS.visit = async (uid) => {
  const p = NET.players.find((x) => x.uid === uid); if (!p) return;
  const cars = (p.cars || []).map(cleanCar).filter(Boolean).slice(0, LOT.length);
  closeSheet(); await need(cars.map((c) => 'car:' + carDef(c.id).model));
  endVisit(true);
  NET.visit = { uid, cars: [], name: nameOf(uid) };
  lotCars.forEach((e) => { e.car.root.visible = false; }); lotLabels.forEach((L) => { L.show = false; });
  $('#visitBar').hidden = false; document.body.classList.add('visiting');
  showVisit(p, cars, true);
  camState.wantYaw = 0; await goScene('cars'); camFocus(SCENES.cars.home(), SCENES.cars.zoom()); AU.open();
};
// their shop changed while you're looking at it: show the new cars, style and bays live
async function visitLive(p) {
  if (!NET.visit || NET.visit.loading || visitKey(p) === NET.visit.key) return;
  const uid = NET.visit.uid, cars = (p.cars || []).map(cleanCar).filter(Boolean).slice(0, LOT.length);
  NET.visit.loading = true;
  try { await need(cars.map((c) => 'car:' + carDef(c.id).model)); } catch (e) { /* show what loaded */ }
  if (!NET.visit || NET.visit.uid !== uid) return;
  NET.visit.loading = false;
  const fresh = NET.players.find((x) => x.uid === uid) || p;
  showVisit(fresh, (fresh.cars || []).map(cleanCar).filter(Boolean).slice(0, LOT.length), false);
  toast(`${NET.visit.name} just changed their shop`);
}
function endVisit(quiet) {
  if (!NET.visit) return;
  vsLeave(); NET.visit.cars.forEach((c) => disposeCar(c)); NET.visit = null; $('#visitBar').hidden = true; document.body.classList.remove('visiting');
  applyGarageStyle(); syncLot(); if (!quiet) goScene('shop');
}
ACTS.endVisit = () => { AU.click(); endVisit(); };
ACTS.visitCars = () => {
  if (!NET.visit) return;
  modal(`<h3 class="vname"></h3><div class="list">${NET.visit.list.map((c) => { const d = carDef(c.id), st = carStats(c); const parts = Object.keys(PARTS).filter((k) => c[k]).map((k) => PARTS[k].find((x) => x.id === c[k]).name); return `<div class="row"><span class="ic"><span class="classb" style="background:${st.cls.col}">${st.cls.c}</span></span><span class="mid"><b>${esc(d.name)} ${rarTag(d)}</b><small>PI ${st.pi} · ${finishDef(c.finish).name}${c.plate ? ` · plate “${esc(c.plate)}”` : ''}</small>${parts.length ? `<small>${esc(parts.join(', '))}</small>` : ''}</span><span class="end"><button class="btn sm ghost" data-act="copyLook" data-a="${esc(c.id)}">Copy look</button></span></div>`; }).join('')}</div><p class="note">Copy look puts this paint and these parts on your own car of the same model, if you have one. Costs ${fmt(copyCost())} coins.</p><div class="acts"><button class="btn" data-act="closeModal">Close</button></div>`);
  $('#modal .vname').textContent = NET.visit.name + "'s cars";
};
/* ---- a friend's shop, look only (Dec 12, Jordan: "when you go to visit somebody's garages and cars, I wanna be able to see their shop too").
   Built from the card they share online: their bays and which ones are busy, their crew with each one's size, their decor, floor and walls,
   level and rating. Nothing here can change their shop or yours. */
const VS = { on: false, scene: null, cam: null, chars: [], cars: [], yaw: 0, t: 0, drag: null, w: 10 };
const vsOn = () => VS.on && !!NET.visit && !RACE.active && !MG.active && !UI.view;
const VS_BAY = 3.4;
const vsHash = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
function vsCrewOf(p) {
  return (Array.isArray(p.crew) ? p.crew : []).slice(0, 8).map((x) => x && typeof x === 'object' ? {
    m: CHAR_MODELS.includes(x.m) ? x.m : 'character-male-a', c: /^#[0-9a-f]{6}$/i.test(x.c) ? x.c : '#2d6cdf', hc: /^#[0-9a-f]{6}$/i.test(x.hc) ? x.hc : undefined,
    r: Number.isFinite(x.r) ? clamp(x.r, 0, 1) : 0.5, ht: clamp(Math.round(Number(x.ht) || 66), BODY_H[0], BODY_H[1]), wt: clamp(Math.round(Number(x.wt) || 170), BODY_W[0], BODY_W[1]),
    b: Number.isInteger(x.b) ? clamp(x.b, -1, 11) : -1, n: String(x.n || 'Worker').replace(/[<>&"]/g, '').slice(0, 16), id: String(x.id || '').slice(0, 24) } : null).filter(Boolean);
}
function vsFree() {
  VS.chars.forEach((ch) => { if (ch.obj.parent) ch.obj.parent.remove(ch.obj); freeChar(ch); }); VS.chars = [];
  VS.cars.forEach((c) => { if (c.root.parent) c.root.parent.remove(c.root); disposeCar(c); }); VS.cars = [];
  if (VS.scene) VS.scene.traverse((o) => { if (o.isMesh) { o.geometry && o.geometry.dispose(); const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => { if (m && m.map && m.map.userData && m.map.userData.vs) m.map.dispose(); m && m.dispose && m.dispose(); }); } });
  VS.scene = null;
}
async function vsBuild(p) {
  const n = clamp(Number(p.bays) || 1, 1, 6), jobs = Array.isArray(p.jobs) ? p.jobs : [], crew = vsCrewOf(p);
  const decor = (Array.isArray(p.decor) ? p.decor : []).filter((id) => decorDef(id)).slice(0, 8);
  const carModel = (i) => CUSTOMER_MODELS[vsHash(jobs[i] + ':' + i + ':' + NET.visit.uid) % CUSTOMER_MODELS.length];
  const keys = [...crew.map((c) => 'chr:' + c.m), ...decor.map((id) => 'dec:' + id)];
  for (let i = 0; i < n; i++) if (jobs[i]) keys.push('car:' + carModel(i));
  try { await need([...new Set(keys)]); } catch (e) { /* show what loaded */ }
  if (!VS.on || !NET.visit) return;
  vsFree();
  const sc = new THREE.Scene(); sc.background = new THREE.Color('#bcd7ee'); VS.scene = sc;
  sc.environment = scene.environment; sc.environmentIntensity = 0.5;
  sc.add(new THREE.HemisphereLight('#ffffff', '#8a8070', 1.25));
  const sun = new THREE.DirectionalLight('#fff3df', 2.0); sun.position.set(-6, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
  const W = n * VS_BAY + 6; VS.w = W;
  Object.assign(sun.shadow.camera, { left: -W / 2 - 2, right: W / 2 + 2, top: 8, bottom: -8, near: 1, far: 40 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sc.add(sun, sun.target);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
  const fl = FLOORS.find((f) => f.id === (p.style && p.style.floor)), wl = WALLS.find((w) => w.id === (p.style && p.style.wall));
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), M('#a9c98f')); grass.rotation.x = -Math.PI / 2; grass.position.y = -0.02; grass.receiveShadow = true; sc.add(grass);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, 9.5), new THREE.MeshStandardMaterial({ map: fl ? floorTex(fl.id) : TEX.concrete, roughness: 0.75 })); floor.rotation.x = -Math.PI / 2; floor.position.z = 0.4; floor.receiveShadow = true; sc.add(floor);
  const wallM = new THREE.MeshStandardMaterial({ map: wl ? wallTex(wl.id) : TEX.brick, roughness: 0.95 });
  const back = new THREE.Mesh(new THREE.BoxGeometry(W, 3.8, 0.3), wallM); back.position.set(0, 1.9, -4.4); back.receiveShadow = true; sc.add(back);
  [-1, 1].forEach((s) => { const side = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.1, 9.5), wallM); side.position.set(s * W / 2, 0.55, 0.4); side.castShadow = true; sc.add(side); });
  const B = cleanBrand(p.brand), signT = signTex(B.name, B.c1, B.c2); signT.userData.vs = 1;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(W - 1, 9), Math.min(W - 1, 9) / 4), new THREE.MeshStandardMaterial({ map: signT, roughness: 0.6 })); sign.position.set(0, 3.8 + Math.min(W - 1, 9) / 8 + 0.1, -4.2); sc.add(sign);
  const liftM = M('#ff5a36', { roughness: 0.45, metalness: 0.3 }), padM = M('#3a3f4a', { roughness: 0.6, metalness: 0.5 }), yel = new THREE.MeshBasicMaterial({ color: '#f5c518' });
  const bx = (w, h, d, m, x, y, z) => { const me = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); me.position.set(x, y + h / 2, z); me.castShadow = true; me.receiveShadow = true; sc.add(me); return me; };
  const bayXv = (i) => (i - (n - 1) / 2) * VS_BAY;
  for (let i = 0; i < n; i++) {
    const x = bayXv(i);
    [-1.42, 1.42].forEach((dx) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 6.6), yel); s.rotation.x = -Math.PI / 2; s.position.set(x + dx, 0.012, 0.6); sc.add(s); });
    bx(0.28, 3.0, 0.28, liftM, x - 1.25, 0, -1.6); bx(0.28, 3.0, 0.28, liftM, x + 1.25, 0, -1.6); bx(2.8, 0.18, 0.2, liftM, x, 3.0, -1.6);
    const busy = !!jobs[i], lift = busy ? 0.35 : 0;
    bx(0.12, 0.08, 2.6, padM, x - 0.95, lift, -0.3); bx(0.12, 0.08, 2.6, padM, x + 0.95, lift, -0.3);
    const num = signTex(String(i + 1), '#1f2633', '#ffc533', 256, 256); num.userData.vs = 1;
    const nm = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshBasicMaterial({ map: num })); nm.position.set(x, 3.0, -4.22); sc.add(nm);
    if (busy && ASSETS['car:' + carModel(i)]) {
      const car = makeCar(carModel(i), { paint: PAINTS[vsHash(jobs[i] + i) % PAINTS.length] }); car.root.position.set(x, lift + 0.05, -0.3); car.root.rotation.y = Math.PI; sc.add(car.root); VS.cars.push(car);
    }
  }
  // crew: whoever leads a busy bay works on its car, the rest stand by their bay or out front
  let spare = 0;
  crew.forEach((c, k) => {
    if (!ASSETS['chr:' + c.m]) return;
    const w = { id: c.id || 'v' + k, r: c.r, hatC: c.hc, color: c.c, ht: c.ht, wt: c.wt };
    const ch = makeChar(c.m, 2.25, c.c, lookFor(w)); ch.noFx = true; sc.add(ch.obj); VS.chars.push(ch);
    const bi = c.b >= 0 && c.b < n ? c.b : -1;
    if (bi >= 0 && jobs[bi]) { ch.obj.position.set(bayXv(bi) + 1.75, 0, 0.3); ch.obj.rotation.y = -Math.PI / 2; ch.play('interact-right'); }
    else if (bi >= 0) { ch.obj.position.set(bayXv(bi) + 0.9, 0, 2.6); ch.obj.rotation.y = 0; ch.play('idle'); }
    else { ch.obj.position.set(-W / 2 + 1.2 + spare * 1.1, 0, 4.0); ch.obj.rotation.y = 0.3; ch.play('idle'); spare++; }
  });
  // decor along the front of the shop
  decor.forEach((id, k) => {
    const def = decorDef(id), src = ASSETS['dec:' + id]; if (!src) return;
    const g = new THREE.Group(), o = src.scene.clone(true); o.scale.multiplyScalar(def.s);
    o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    const bb = new THREE.Box3().setFromObject(o), cc = bb.getCenter(new THREE.Vector3()); o.position.x -= cc.x; o.position.z -= cc.z;
    if (def.base) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.7), M('#7a4b2a')); b.position.y = 0.45; g.add(b); o.position.y = 0.9; }
    if (def.stand) { const b = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.55, 0.45), M('#1f2633')); b.position.y = 0.275; g.add(b); o.position.y = 0.55; }
    if (def.floor) o.position.y = 0.03;
    g.add(o); g.rotation.y = def.ry || 0;
    const slots = Math.max(1, decor.length), x = -W / 2 + 1.4 + (W - 2.8) * (decor.length === 1 ? 0.5 : k / (slots - 1));
    g.position.set(x, 0, -3.6); sc.add(g);
  });
  VS.cam = VS.cam || new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 200);
  VS.t = 0; VS.yaw = 0.35;
  vsCard(p, crew);
}
function vsCard(p, crew) {
  let el = $('#vsCard'); if (!el) { el = document.createElement('div'); el.id = 'vsCard'; $('#app').appendChild(el); }
  const n = clamp(Number(p.bays) || 1, 1, 12), busy = (Array.isArray(p.jobs) ? p.jobs : []).filter(Boolean).length, rate = Number(p.rate) || 0;
  const crewHtml = crew.length ? crew.map((c) => `<span class="vsW"><i style="background:${c.c}"></i><b>${esc(c.n)}</b><small>${ftIn(c.ht)} · ${fmt(c.wt)} lb</small></span>`).join('')
    : '<p class="note">Their crew shows up here once they open the game on the latest version.</p>';
  el.innerHTML = `<div class="vsTop"><span>${lvlTxt(p.pr, p.lvl)}</span><span>${rate ? `★ ${rate.toFixed(1)}` : 'No reviews yet'}</span><span>${busy} of ${n} bay${n === 1 ? '' : 's'} working</span></div><div class="vsCrew">${crewHtml}</div><p class="vsHint">Look only. Drag to turn the shop.</p>`;
  el.hidden = false;
}
async function vsOpen() {
  if (!NET.visit) return;
  const p = NET.players.find((x) => x.uid === NET.visit.uid); if (!p) return;
  VS.on = true; document.body.classList.add('vshop'); vsBtn(); AU.open();
  await vsBuild(p);
}
function vsLeave() {
  if (!VS.on) return;
  VS.on = false; document.body.classList.remove('vshop'); const el = $('#vsCard'); if (el) el.hidden = true; vsFree(); vsBtn();
}
function vsBtn() { const b = $('#visitBar [data-act="visitShop"]'); if (b) b.textContent = VS.on ? 'Their lot' : 'Their shop'; }
ACTS.visitShop = () => { AU.click(); if (VS.on) vsLeave(); else vsOpen(); };
function vsTick(dt) {
  VS.t += dt; if (!VS.drag) VS.yaw = lerpAngle(VS.yaw, 0.35 + Math.sin(VS.t * 0.18) * 0.25, 1 - Math.pow(0.6, dt));
  const cardH = (() => { const c = $('#vsCard'); return c && !c.hidden ? c.offsetHeight + 12 : 0; })(), bar = $('#visitBar'), top = bar && !bar.hidden ? bar.getBoundingClientRect().bottom + 6 : 0;
  const W = innerWidth, H = innerHeight, P = Math.max(0, cardH - top), full = H + P, cam = VS.cam;
  cam.aspect = W / full; cam.setViewOffset(W, full, 0, P, W, H); cam.updateProjectionMatrix();
  const vf = THREE.MathUtils.degToRad(cam.fov), hf = 2 * Math.atan(Math.tan(vf / 2) * cam.aspect);
  const visFrac = Math.max(0.3, (H - cardH - top) / full), d = Math.max((VS.w * 0.34) / Math.tan(hf / 2), 3.4 / (Math.tan(vf / 2) * visFrac)) * (1 + 0.4 * Math.exp(-VS.t * 2));
  cam.position.set(Math.sin(VS.yaw) * d * 0.9, d * 0.55, Math.cos(VS.yaw) * d * 0.9 + 1); cam.lookAt(0, 0.8, -0.4);
}
canvas.addEventListener('pointerdown', (e) => { if (!vsOn()) return; e.stopImmediatePropagation(); try { canvas.setPointerCapture(e.pointerId); } catch (_) {} VS.drag = { x: e.clientX, y0: VS.yaw }; }, { capture: true });
canvas.addEventListener('pointermove', (e) => { if (!vsOn() || !VS.drag) return; e.stopImmediatePropagation(); VS.yaw = clamp(VS.drag.y0 + (e.clientX - VS.drag.x) * 0.008, -1.2, 1.2); VS.t = Math.max(VS.t, 0.6); }, { capture: true });
const vsUp = (e) => { if (!VS.drag) return; VS.drag = null; if (vsOn()) e.stopImmediatePropagation(); };
canvas.addEventListener('pointerup', vsUp, { capture: true }); canvas.addEventListener('pointercancel', vsUp, { capture: true });
canvas.addEventListener('wheel', (e) => { if (vsOn()) e.stopImmediatePropagation(); }, { capture: true });
const copyCost = () => 500 + S.level * 60;
ACTS.copyLook = (id) => {
  const src = NET.visit && NET.visit.list.find((c) => c.id === id); if (!src) return;
  const mine = S.cars.find((c) => c.id === id) || S.cars.find((c) => carDef(c.id).model === carDef(id).model);
  if (!mine) { toast(`You need a ${carDef(id).name} to copy this look`, 'bad'); return; }
  if (!spend(copyCost())) return;
  for (const k of ['paint', 'finish', 'glow', 'ride', 'rims', 'wsz', 'livery', 'stripeCol', 'spoiler', 'spoilerCol', 'roof', 'roofCol', 'exhaust', 'bumper', 'bumperCol', 'smoke', 'hood', 'hoodCol', 'decal', 'decalCol', 'num', 'lights']) mine[k] = src[k];
  if (FINISHES.find((f) => f.id === mine.finish)?.rare && carDef(mine.id).finish !== mine.finish) mine.finish = 'metal'; // rare finishes stay rare
  closeModal(); AU.buy(); toast(`Look copied onto your ${carDef(mine.id).name}!`, 'good'); saveSoon();
};
// ---- gifts
// a freeloader a friend sends you: F in everything, plays video games in the corner, $100 a month, and only a million gets rid of him
function loafArrives(gid, from) {
  if (!S || ADMIN.on || NET.visit || (S.gotGifts || []).includes(gid)) return;
  if (!S.gotGifts) S.gotGifts = []; S.gotGifts.push(gid); S.gotGifts = S.gotGifts.slice(-200);
  if (S.crew.some(isLoaf)) { saveSoon(); return; }
  const id = 'loaf' + Date.now().toString(36);
  const w = { id, name: 'Sean Hersho', type: 'mech', st: { wrench: 3, style: 2, drive: 4, speed: 1, scout: 2 }, fact: 'Says he is "streaming". Nobody has ever seen the stream.', leg: false, free: false, wageK: 1, color: '#8b5cf6', model: freeModel(), hatC: '#8b5cf6', raceCd: 0, loaf: true, hersho: true, r: 0.5, since: now(), car: cleanCareer(null) };
  S.staff[id] = finishStaff(w); S.crew.push(id); saveSoon();
  try { spawnCrewChars(); } catch (e) {}
  resolveNames([from]);
  setTimeout(() => queueModal(() => modal(`<div class="burst">🎮</div><h3>New worker: Sean Hersho</h3><p>${esc(nameOf(from) || 'A friend')} sent you a new worker. He has F in every stat, plays video games in the corner all day, and costs the shop $100 a month.</p><p class="note">He's permanent. The only way to get rid of him is to pay him $1,000,000.</p><div class="acts"><button class="btn" data-act="closeModal">Great...</button></div>`)), 1500);
}
ACTS.loafPick = () => {
  if (!ADMIN.on || !NET.ready) { toast('Online play is needed for this', 'bad'); return; }
  const fr = NET.players.filter(realFriend); resolveNames(fr.map((p) => p.uid));
  modal(`<h3>Send Sean Hersho</h3><p>Pick who gets the freeloader. It goes only to that player.</p>${fr.length ? `<div class="list">${fr.slice(0, 30).map((p) => `<div class="row"><span class="mid"><b>${esc(nameOf(p.uid) || 'No name yet')}</b><small>${lvlTxt(p.pr, p.lvl)} · ${esc(cleanBrand(p.brand).name)}</small></span><span class="end"><button class="btn sm red" data-act="loafSend" data-a="${esc(p.uid)}">Send</button></span></div>`).join('')}</div>` : '<p class="note">No friends found yet.</p>'}<div class="acts"><button class="btn ghost" data-act="adminPanel">Back</button></div>`);
};
ACTS.loafSend = async (uid) => {
  if (!ADMIN.on || !NET.ready || typeof uid !== 'string') return;
  let doc = { from: NET.me, list: [] };
  try { const snap = await NET.db.doc('gifts/' + NET.me).get(); if (snap.exists) { const d = snap.data(); if (d && Array.isArray(d.list)) doc.list = d.list.slice(-11); } } catch (e) { /* */ }
  doc.list.push({ gid: NET.me.slice(0, 8) + '-L' + Date.now().toString(36), to: uid, w: 'loaf', t: Date.now() });
  try { await NET.db.doc('gifts/' + NET.me).set(doc); } catch (e) { toast("Couldn't send him. Check your connection and try again.", 'bad'); return; }
  AU.buy(); toast(`Sean Hersho is on his way to ${nameOf(uid) || 'them'}.`, 'good'); adminPanel();
};
ACTS.giftPick = (uid) => {
  const free = S.cars.filter((c) => !carBusy(c.uid) && c.uid !== S.activeCar);
  if (!NET.ready) return;
  if (!free.length) { toast('You need a spare car to gift (not your race car)', 'bad'); return; }
  modal(`<h3>Gift a car</h3><p>To <b class="gname"></b>. The car leaves your garage and goes to theirs, with all its paint, parts and upgrades.</p><div class="list">${free.map((c) => { const d = carDef(c.id); return `<button class="row" data-act="giftSend" data-a="${esc(uid)}" data-b="${c.uid}"><span class="ic"><span class="sw" style="width:26px;height:26px;border-radius:8px;background:${c.paint}"></span></span><span class="mid"><b>${esc(d.name)} ${rarTag(d)}</b><small>PI ${carStats(c).pi}</small></span></button>`; }).join('')}</div><div class="acts"><button class="btn ghost" data-act="closeModal">Cancel</button></div>`);
  $('#modal .gname').textContent = nameOf(uid);
};
ACTS.giftSend = async (uid, cuid) => {
  const k = S.cars.findIndex((c) => c.uid === +cuid); if (k < 0 || S.cars.length < 2) return;
  const car = S.cars[k];
  let doc = { from: NET.me, list: [] };
  try { const snap = await NET.db.doc('gifts/' + NET.me).get(); if (snap.exists) { const d = snap.data(); if (d && Array.isArray(d.list)) doc.list = d.list.slice(-11); } } catch (e) { /* */ }
  doc.list.push({ gid: NET.me.slice(0, 8) + '-' + Date.now().toString(36), to: uid, car: lookOf(car), t: Date.now() });
  try { await NET.db.doc('gifts/' + NET.me).set(doc); } catch (e) { closeModal(); toast("Couldn't send the gift. Check your connection and try again.", 'bad'); return; }
  S.cars.splice(k, 1); if (S.activeCar === car.uid) S.activeCar = S.cars[0].uid; carSel = S.activeCar;
  closeModal(); syncLot(); saveSoon(); publishProfile(); AU.buy(); confetti(24);
  toast(`${carDef(car.id).name} is on its way to ${nameOf(uid)}!`, 'good');
};
ACTS.claimGift = async (gid) => {
  const g = NET.gifts.find((x) => x.gid === gid); if (!g) return;
  if (!S.gotGifts) S.gotGifts = []; S.gotGifts.push(gid); S.gotGifts = S.gotGifts.slice(-200);
  NET.gifts = NET.gifts.filter((x) => x.gid !== gid);
  await need(['car:' + carDef(g.car.id).model]);
  const c = { ...g.car, uid: S.nextUid++ }; S.cars.push(c); carSel = c.uid; syncLot(); saveSoon(); refreshFriendDot();
  AU.levelUp(); confetti(40); toast(`${carDef(c.id).name} from ${nameOf(g.from)} is in your lot!`, 'good');
  const e = lotCars.get(c.uid); if (e) sparkle(e.car.root.position);
  renderSheet();
};

/* ------------------------------------------------------------------ auto quality */
// if the phone can't keep up with the fancy look for a few seconds, drop to the light look once
function fpsWatch(dt) {
  if (GFX.fpsChecked || GFX.pref !== 'auto' || GFX.level === 'low' || document.hidden || !GFX.booted) return;
  GFX.fpsT += dt; GFX.fpsN++;
  if (GFX.fpsT > 6) {
    const fps = GFX.fpsN / GFX.fpsT; GFX.fpsChecked = true;
    if (fps < 30) setGfx('low', 'Switched to low detail for smoother play');
  }
}
/* ------------------------------------------------------------------ main loop */
const clock = new THREE.Clock();
let tick = 0, slowT = 0, liveT = 0, shadowF = 0, trafficT = 3, wanderT = 6;
// Dec 1 to Jan 6 on the player's own clock
function winterSeason() { const d = new Date(), m = d.getMonth(); return m === 11 || (m === 0 && d.getDate() <= 6); }
// a string of colored bulbs that sags between pins and glows at night
function holidayLights(parent, cx, z, w, ys) {
  const cols = ['#ff4040', '#3ddc6a', '#ffc533', '#4aa3ff'], per = 26, geo = new THREE.SphereGeometry(0.075, 8, 6);
  const wireM = new THREE.LineBasicMaterial({ color: '#1f2633' });
  const mats = cols.map((c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.35 }));
  const inst = mats.map((m) => { const im = new THREE.InstancedMesh(geo, m, Math.ceil(per * ys.length / cols.length) + 1); im.count = 0; parent.add(im); lamps.push({ m, on: 1.3, off: 0.3 }); return im; });
  const M4 = new THREE.Matrix4(); let n = 0;
  ys.forEach((y) => {
    const pts = [];
    for (let i = 0; i <= per; i++) {
      const u = i / per, x = cx - w / 2 + u * w, sag = 0.16 * Math.abs(Math.sin(u * Math.PI * 4)), yy = y - sag;
      pts.push(new THREE.Vector3(x, yy, z));
      const im = inst[n++ % cols.length]; M4.makeTranslation(x, yy - 0.08, z + 0.03); im.setMatrixAt(im.count++, M4);
    }
    parent.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireM));
  });
  inst.forEach((im) => { im.instanceMatrix.needsUpdate = true; });
}
/* ------------------------------------------------------------------ winter snow: Dec 1 to Jan 6, a light overlay over the shop, off in the menu */
const SNOW = { cv: null, cx: null, flakes: [], w: 0, h: 0, shown: false, pref: 'on', season: false };
// snow is always on in the winter season (Dec 12: Jordan asked to drop the on/off switch)
SNOW.season = winterSeason();
function snowTick(dt) {
  const want = SNOW.season && SNOW.pref === 'on' && (!RACE.active || (R && R.tier && R.tier.id === 'frost')) && !MG.active && (RACE.active || camState.scene === 'shop'); // not over the car garage view
  if (!want) { if (SNOW.shown) { SNOW.cv.style.display = 'none'; SNOW.shown = false; } return; }
  if (!SNOW.cv) {
    SNOW.cv = document.createElement('canvas'); SNOW.cv.id = 'snow'; SNOW.cx = SNOW.cv.getContext('2d');
    $('#c').after(SNOW.cv);
  }
  const k = Math.min(devicePixelRatio || 1, 2), w = Math.round(innerWidth * k), h = Math.round(innerHeight * k);
  if (w !== SNOW.w || h !== SNOW.h) { SNOW.w = SNOW.cv.width = w; SNOW.h = SNOW.cv.height = h; SNOW.flakes = []; }
  if (!SNOW.shown) { SNOW.cv.style.display = ''; SNOW.shown = true; }
  const n = GFX.level === 'low' ? 30 : 60;
  while (SNOW.flakes.length < n) SNOW.flakes.push({ x: Math.random() * w, y: Math.random() * h, r: (1.6 + Math.random() * 2.4) * k, vy: (18 + Math.random() * 26) * k, ph: Math.random() * 6.3, sw: (6 + Math.random() * 10) * k });
  SNOW.flakes.length = n;
  const c = SNOW.cx, t = performance.now() / 1000; c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath();
  for (const f of SNOW.flakes) {
    f.y += f.vy * dt; if (f.y > h + 6) { f.y = -6; f.x = Math.random() * w; }
    const x = f.x + Math.sin(t * 0.8 + f.ph) * f.sw;
    c.moveTo(x + f.r, f.y); c.arc(x, f.y, f.r, 0, 6.283);
  }
  c.fill();
}
ACTS.snow = () => { SNOW.pref = SNOW.pref === 'on' ? 'off' : 'on'; try { localStorage.setItem('lugnut-snow', SNOW.pref); } catch (e) { /* */ } AU.click(); $('#menuBtn').click(); };
/* ------------------------------------------------------------------ Santa's sleigh (Dec 12): in the winter season Santa flies over the shop now and then and drops a present to tap */
const SANTA = { g: null, on: false, x: 0, dropX: 0, dropped: false, gift: null, L: null, fall: null, bellT: 0 };
const SANTA_MAX = 4; // presents a day
function santaState() {
  if (!S.santa || typeof S.santa !== 'object') S.santa = {};
  const d = new Date().toDateString(), st = S.santa;
  if (st.day !== d) { st.day = d; st.n = 0; st.next = now() + (60 + Math.random() * 60) * 1000; } // the first sleigh of the day comes a minute or two in
  if (!Number.isFinite(st.next)) st.next = now() + 20 * 60000;
  return st;
}
function santaMesh() {
  const g = new THREE.Group();
  const red = mat('#d62828', { roughness: 0.5 }), gold = mat('#f4c542', { metalness: 0.6, roughness: 0.35 }), brown = mat('#7a4a26'), white = mat('#ffffff'), skin = mat('#f2c9a0'), dark = mat('#3a2412'), sack = mat('#8a5a2e');
  // the sleigh: body, high back, gold runners curling up at the front
  box(2.0, 0.6, 1.1, red, 0, 0.18, 0, g); box(0.45, 0.75, 1.1, red, -0.8, 0.78, 0, g); box(2.1, 0.08, 1.16, gold, 0, 0.74, 0, g, false);
  [-0.45, 0.45].forEach((z) => { box(2.6, 0.07, 0.07, gold, 0.1, 0, z, g, false); box(0.07, 0.45, 0.07, gold, 1.38, 0, z, g, false); box(0.07, 0.3, 0.07, gold, -0.6, 0, z, g, false); box(0.07, 0.3, 0.07, gold, 0.6, 0, z, g, false); });
  const sk = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), sack); sk.position.set(-0.55, 1.05, 0.15); g.add(sk);
  // Santa
  cyl(0.32, 0.4, 0.75, red, 0.1, 0.75, 0, 12, g); box(0.74, 0.1, 0.74, white, 0.1, 0.78, 0, g, false);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), skin); head.position.set(0.12, 1.72, 0); g.add(head);
  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), white); beard.scale.set(0.8, 1.1, 1); beard.position.set(0.25, 1.58, 0); g.add(beard);
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 12), red); hat.position.set(0.08, 2.04, 0); hat.rotation.z = 0.35; g.add(hat);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), white); pom.position.set(-0.02, 2.25, 0); g.add(pom);
  // two pairs of reindeer pulling on gold reins
  const deer = [];
  [[2.5, -0.4], [2.5, 0.4], [3.9, -0.4], [3.9, 0.4]].forEach(([x, z]) => {
    const d = new THREE.Group(); d.position.set(x, 0.2, z); g.add(d);
    box(0.95, 0.42, 0.34, brown, 0, 0.45, 0, d); box(0.22, 0.5, 0.2, brown, 0.52, 0.75, 0, d); box(0.36, 0.2, 0.2, brown, 0.7, 1.15, 0, d);
    [-0.07, 0.07].forEach((k) => { box(0.04, 0.32, 0.04, dark, 0.58, 1.3, k * 2, d, false); box(0.16, 0.04, 0.04, dark, 0.62, 1.52, k * 2, d, false); });
    const legs = []; [[-0.35, -0.1], [-0.35, 0.1], [0.35, -0.1], [0.35, 0.1]].forEach(([lx, lz]) => legs.push(box(0.08, 0.45, 0.08, brown, lx, 0, lz, d, false)));
    deer.push({ d, legs });
  });
  [-0.4, 0.4].forEach((z) => box(3.0, 0.03, 0.03, gold, 2.3, 0.85, z, g, false));
  g.userData.deer = deer; g.scale.setScalar(1.25);
  return g;
}
function santaGiftMesh() {
  const g = new THREE.Group(), wrap = mat(pick(['#d62828', '#1f9d55', '#2d6cdf']), { roughness: 0.6 }), rib = mat('#f4c542', { metalness: 0.5, roughness: 0.4 });
  box(0.7, 0.6, 0.7, wrap, 0, 0, 0, g); box(0.74, 0.62, 0.14, rib, 0, 0, 0, g, false); box(0.14, 0.62, 0.74, rib, 0, 0, 0, g, false);
  [-1, 1].forEach((k) => { const b = box(0.22, 0.14, 0.1, rib, k * 0.12, 0.62, 0, g, false); b.rotation.z = k * 0.5; });
  return g;
}
function santaJingle() { if (!AU.ctx || S.muted) return; [1568, 1760, 1568, 2093].forEach((f, i) => AU.tone(f, 0.09, 'triangle', 0.07, i * 0.11)); }
function santaPlaceGift(x, z, y = 0) {
  if (!SANTA.gift) { SANTA.gift = santaGiftMesh(); world.add(SANTA.gift); }
  SANTA.gift.position.set(x, y, z); SANTA.gift.visible = true;
  if (!SANTA.L) SANTA.L = makeLabel('cashtag', () => santaOpen());
  SANTA.L.pos.set(x, 1.5, z); SANTA.L.set(`<div class="bubble cash">🎁 <b>Tap to open</b></div>`); SANTA.L.show = false;
}
function santaStart() {
  const st = santaState(); st.n = (st.n || 0) + 1; st.next = now() + (25 + Math.random() * 20) * 60000; saveSoon();
  if (!SANTA.g) { SANTA.g = santaMesh(); world.add(SANTA.g); }
  SANTA.on = true; SANTA.x = -46; SANTA.dropped = false; SANTA.g.visible = true;
  SANTA.dropX = clamp(camState.target.x + (Math.random() * 6 - 3), -12, 13);
  toast('Ho ho ho! Santa is flying over your shop.', 'good'); santaJingle();
}
function santaTick(dt) {
  if (!S || !GFX.booted) return;
  if (!winterSeason()) { if (SANTA.g) SANTA.g.visible = false; if (SANTA.L) SANTA.L.show = false; return; }
  const st = santaState(), inShop = camState.scene === 'shop' && !NET.visit && !RACE.active && !MG.active;
  // a present on the ground from before a reload
  if (st.gift && !SANTA.fall && (!SANTA.gift || !SANTA.gift.visible)) santaPlaceGift(st.gift.x, st.gift.z);
  if (SANTA.L) SANTA.L.show = inShop && !!st.gift && !SANTA.fall;
  if (!SANTA.on && inShop && !st.gift && (st.n || 0) < SANTA_MAX && now() >= st.next && $('#modal').hidden) santaStart();
  if (SANTA.on) {
    SANTA.x += dt * 9; const t = performance.now() / 1000, g = SANTA.g;
    g.position.set(SANTA.x, 10 + Math.sin(t * 2) * 0.35, 2.4); g.rotation.y = 0; g.rotation.z = Math.sin(t * 2 + 1) * 0.04; g.visible = camState.scene === 'shop';
    g.userData.deer.forEach((q, i) => { q.d.position.y = 0.2 + Math.sin(t * 9 + i) * 0.12; q.legs.forEach((l, k) => { l.rotation.z = Math.sin(t * 12 + i + k * 1.6) * 0.5; }); });
    SANTA.bellT -= dt; if (SANTA.bellT <= 0) { SANTA.bellT = 1.6; if (g.visible && Math.abs(SANTA.x - camState.target.x) < 26) santaJingle(); }
    if (!SANTA.dropped && SANTA.x >= SANTA.dropX) { SANTA.dropped = true; st.gift = { x: Math.round(SANTA.x * 10) / 10, z: 3.4 }; saveSoon(); santaPlaceGift(st.gift.x, 3.4, 10); SANTA.fall = { y: 9.4, v: 0, x: st.gift.x, z: 3.4 }; }
    if (SANTA.x > 62) { SANTA.on = false; g.visible = false; }
  }
  if (SANTA.fall && SANTA.gift) { // the present tumbles down, lands and bounces once
    const F = SANTA.fall; F.v -= 14 * dt; F.y += F.v * dt; SANTA.gift.rotation.y += dt * 3;
    if (F.y <= 0) { F.y = 0; if (F.v < -4) { F.v = -F.v * 0.35; AU.thud && AU.thud(); } else { SANTA.fall = null; SANTA.gift.rotation.y = 0.4; } }
    SANTA.gift.position.set(F.x, F.y, F.z);
  }
}
const SANTA_PRIZES = [{ id: 'cash', w: 55 }, { id: 'xp', w: 25 }, { id: 'gem', w: 20 }];
function santaOpen() {
  const st = santaState(); if (!st.gift || SANTA.fall) return;
  const pos = new THREE.Vector3(st.gift.x, 1, st.gift.z);
  st.gift = null; if (SANTA.gift) SANTA.gift.visible = false; if (SANTA.L) SANTA.L.show = false;
  let r = Math.random() * 100, q = SANTA_PRIZES[0]; for (const x of SANTA_PRIZES) { if (r < x.w) { q = x; break; } r -= x.w; }
  let title = '', text = '';
  if (q.id === 'cash') { const n = Math.round(((800 + 400 * (S.level || 1)) * (1 + Math.random() * 1.5)) / 100) * 100; S.coins += n; S.stats.earned += n; bumpHud(); AU.bigCoin(); floatText(pos, `+$${fmt(n)}`, '#ffd34d'); title = `Santa left you $${fmt(n)}`; text = 'It went straight into the shop’s cash.'; }
  else if (q.id === 'gem') { const n = 3 + Math.floor(Math.random() * 4); S.gems = (S.gems || 0) + n; bumpHud(); AU.coin(); title = `Santa left you ${n} gems`; text = `${n} gems were added to your account.`; }
  else { const n = Math.max(80, Math.round(xpNeed(S.level) * (0.3 + Math.random() * 0.3))); addXp(n, pos); AU.levelUp(); title = `Santa left you ${fmt(n)} XP`; text = 'That counts toward your next level.'; }
  confetti(30); save();
  const left = SANTA_MAX - (st.n || 0);
  modal(`<div class="burst" style="background:#d62828">🎁</div><h3>${title}</h3><p>${text}</p><p class="note">${left > 0 ? 'Santa comes back a few more times today. Keep an eye on the sky.' : 'That was Santa’s last stop at your shop today. He comes back tomorrow.'}</p><div class="acts"><button class="btn" data-act="closeModal">Nice</button></div>`);
}
/* ------------------------------------------------------------------ inbox (Dec 12): good news you might have missed, plus how your convoys stand */
function inboxAdd(msg) {
  if (!S || typeof msg !== 'string') return;
  if (!Array.isArray(S.inbox)) S.inbox = [];
  const m = msg.slice(0, 160), last = S.inbox[0];
  if (last && last.m === m && now() - last.t < 60000) return; // the same news twice in a minute is one line
  S.inbox.unshift({ t: now(), m }); S.inbox.length = Math.min(S.inbox.length, 40);
  inboxSync(); saveSoon();
}
var inboxBtn = null; // var: toast() can run before this line
const inboxUnread = () => (S && Array.isArray(S.inbox) ? S.inbox.filter((x) => x.t > (S.inboxSeen || 0)).length : 0) + (S && S.cv ? cvReady() : 0);
function inboxSync() {
  if (!S || !$('#app')) return;
  if (!inboxBtn) { inboxBtn = document.createElement('button'); inboxBtn.id = 'inboxBtn'; inboxBtn.className = 'btn sm'; inboxBtn.title = 'Inbox'; inboxBtn.onclick = (e) => { e.stopPropagation(); AU.click(); inboxOpen(); }; $('#app').appendChild(inboxBtn); }
  const n = inboxUnread(), html = `<svg viewBox="0 0 24 24" width="20" height="20"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z" fill="#ffc533" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10 20a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="2"/></svg>${n ? `<i class="ibDot">${n > 9 ? '9+' : n}</i>` : ''}`;
  if (inboxBtn.dataset.h !== html) { inboxBtn.innerHTML = html; inboxBtn.dataset.h = html; }
  inboxBtn.hidden = !!UI.view || RACE.active;
  let rot = false; try { rot = !!(rotBtn && !rotBtn.hidden); } catch (e) { /* not made yet */ }
  inboxBtn.style.right = rot ? '64px' : '12px';
}
function agoTxt(t) { const s = Math.max(0, (now() - t) / 1000); return s < 60 ? 'just now' : s < 3600 ? `${Math.floor(s / 60)} min ago` : s < 86400 ? `${Math.floor(s / 3600)} h ago` : `${Math.floor(s / 86400)} d ago`; }
function inboxView() {
  const cvs = (S.cv && S.cv.list || []).filter((x) => !x.claimed && cvTpl(x.id));
  const cvHtml = cvs.length ? `<div class="sec">Convoys</div><div class="list">${cvs.map((x) => { const t = cvTpl(x.id), tot = Math.min(cvTotal(x), t.goal), full = tot >= t.goal, ended = !full && now() >= x.end;
      return `<div class="row"><span class="mid"><b>${esc(t.who)}</b><small>${tot} of ${t.goal} done · ${full ? 'Full! Collect your reward' : ended ? 'Time ran out' : `${x.end - now() > 172800000 ? `${Math.floor((x.end - now()) / 86400000)} days` : fmtT((x.end - now()) / 1000)} left`}</small><i class="ibBar"><b style="width:${Math.round((tot / t.goal) * 100)}%"></b></i></span><span class="end"><button class="btn sm ${full ? 'gold' : 'ghost'}" data-act="inboxConvoys">${full ? 'Collect' : 'Open'}</button></span></div>`; }).join('')}</div>` : '';
  const seen = S.inboxSeen || 0, list = Array.isArray(S.inbox) ? S.inbox : [];
  const msgs = list.length ? `<div class="list">${list.map((x) => `<div class="row ${x.t > seen ? 'ibNew' : ''}"><span class="mid"><b class="ibMsg">${esc(x.m)}</b><small>${agoTxt(x.t)}</small></span></div>`).join('')}</div>` : `<p class="note">Nothing yet. Good news from your shop shows up here, like unlocks, finished builds and convoys that fill up.</p>`;
  return `${cvHtml}<div class="sec">Recent</div>${msgs}`;
}
function inboxOpen() {
  modal(`<h3>Inbox</h3><div class="ibScroll">${inboxView()}</div><div class="acts"><button class="btn" data-act="closeModal">Done</button></div>`);
  S.inboxSeen = now(); saveSoon(); inboxSync();
}
ACTS.inboxConvoys = () => { closeModal(); openTrips(); if (UI.view && UI.view.tab !== 'convoy') { UI.view.tab = 'convoy'; renderSheet(); } };
setInterval(() => { try { inboxSync(); } catch (e) { /* */ } }, 3000);
function frame() {
  requestAnimationFrame(frame);
  const raw = clock.getDelta(), dt = Math.min(raw, 0.05);
  snowTick(dt);
  santaTick(dt); xmasTick(dt);
  tick += Math.min(raw, 1); slowT += Math.min(raw, 1); // shop logic runs on the real clock, so a slow phone still fills bays every second
  if (MG.active && (MG.kind === 'sprint' || MG.kind === 'barn') && MG.update) { MG.update(dt); draw(MG.scene, MG.cam); return; }
  if (RACE.active && R) {
    updateRace(dt);
    renderer.shadowMap.needsUpdate = true;
    draw(RACE.scene, RACE.cam);
    return;
  }
  // pan inertia
  if (!pointers.size && (Math.abs(panVel.x) > 5 || Math.abs(panVel.y) > 5)) { panBy(panVel.x * dt, panVel.y * dt); const k = Math.pow(0.04, dt); panVel.x *= k; panVel.y *= k; }
  // camera ease
  camState.target.lerp(camState.want, 1 - Math.pow(0.001, dt));
  if (Math.abs(camState.yaw - camState.wantYaw) > 0.0005) { setYaw(Math.abs(camState.yaw - camState.wantYaw) < 0.002 ? camState.wantYaw : lerp(camState.yaw, camState.wantYaw, 1 - Math.pow(0.004, dt))); syncWallCut(); }
  if (Math.abs(camState.zoom - camState.wantZoom) > 0.001) { camState.zoom = lerp(camState.zoom, camState.wantZoom, 1 - Math.pow(0.002, dt)); updateCamProj(); }
  cam.position.copy(camState.target).addScaledVector(CAM_DIR, 60);
  cam.lookAt(camState.target);
  updateMovers(dt);
  updateFx(dt);
  if (PRANK_G.children.length) { updatePranks(performance.now() / 1000); if (Math.random() < dt * 0.2) syncPranks(); }
  mixers.forEach((m) => m.update(dt));
  mechs.forEach((ch) => { if (ch.obj.visible) updateMech(ch, dt); });
  updateDoors(dt);
  bayWork(dt);
  // lifts
  BAYS3D.forEach((B) => {
    B.lift = lerp(B.lift, B.liftWant, 1 - Math.pow(0.05, dt));
    B.arms.position.y = B.lift;
    if (B.car && !movers.size) B.car.holder.position.y = B.lift;
    else if (B.car) { const moving = [...movers].some((m) => m.obj === B.car.root); B.car.holder.position.y = moving ? 0 : B.lift; }
  });
  // wheels spin for driving cars
  for (const m of movers) if (m.car) spinWheels(m.car);
  // decor pop-in + gentle idle
  decorObjs.forEach((d) => { if (d.obj.userData.pop !== undefined && d.obj.userData.pop < 1) { d.obj.userData.pop = Math.min(1, d.obj.userData.pop + dt * 3); const k = d.obj.userData.pop; d.obj.scale.setScalar(Math.max(0.01, 1 + Math.sin(k * Math.PI) * 0.25 * (1 - k) + (k - 1) * 0)); if (k >= 1) d.obj.scale.setScalar(1); } });
  // focused car slowly turns in the lot when customizing
  if (UI.view && UI.view.title === 'My Cars') { const e = lotCars.get(carSel); if (e && !e.car.driving) e.car.root.rotation.y += dt * 0.5; }
  else lotCars.forEach((e) => { if (!e.car.driving && Math.abs(e.car.root.rotation.y) > 0.001) e.car.root.rotation.y = lerpAngle(e.car.root.rotation.y, 0, 0.08); });
  // crew name tags
  if (CASINO_POS) { // a little 'free spin' sign over the casino while today's wheel spin is unused
    if (!CASINO_TAG) { CASINO_TAG = makeLabel('castag', () => { if (CASINO_POS) camFocus(CASINO_POS.clone().add(new THREE.Vector3(0, 0, -2)), 1.5); setTimeout(() => ACTS.casWheel(), 300); }); CASINO_TAG.pos.copy(CASINO_POS).setY(6.4); CASINO_TAG.set('<div class="sign sm">🎡 Free spin</div>'); }
    const tn = performance.now(); if (tn - (CASINO_TAG.t || 0) > 1000) { CASINO_TAG.t = tn; CASINO_TAG.free = S.level >= CASINO_LEVEL && !!S.casino && S.casino.day !== todayStr(); }
    CASINO_TAG.show = CASINO_TAG.free && camState.scene === 'shop' && !NET.visit;
  }
  if (CASINO_BULBS && camState.scene === 'shop') { const nw = performance.now(), fl = nw < CAS_FLASH, a = Math.floor(nw / (fl ? 90 : 180)), key = (fl ? 'f' : 'n') + a;
    if (key !== CASINO_BULBS.userData.ph) { CASINO_BULBS.userData.ph = key; const c = casBulbCol; // only when the pattern steps, not every frame
      for (let i = 0; i < 14; i++) CASINO_BULBS.setColorAt(i, c.set(fl ? (a % 2 ? ['#ffcf3d', '#ff5a3d', '#4cc276', '#3da0ff'][(i + a) % 4] : '#2a2140') : (i + a) % 3 ? '#fff3b0' : '#ff5a3d'));
      CASINO_BULBS.instanceColor.needsUpdate = true; } }
  Object.values(crewChars).forEach((ch) => { if (ch.label) { ch.label.pos.set(ch.obj.position.x, 1.65 * (ch.s0 || 1) + 0.1, ch.obj.position.z); ch.label.show = ch.obj.visible && IDV.peek === ch.id; } });
  trafficT -= dt;
  if (trafficT <= 0) { trafficT = rand(2.2, 6); spawnTraffic(); }
  trafTick(dt); fbTick(dt); miniTick(); loungeTick(dt); futureTick(dt); podiumTick(dt); neonTick(dt); dressTick(dt);
  wanderT -= dt;
  if (wanderT <= 0) { wanderT = rand(5, 11); crewWander(); }
  if (slowT > 0.25) {
    slowT = 0;
    updateBayLabels(); updateSlotLabels(); updateHint();
    if (orderCar && !(UI.view && (UI.view.title === 'Custom order' || / convoy$/.test(UI.view.title)))) { disposeCar(orderCar); orderCar = null; orderCtx = null; syncOrderCar(); }
    liveT++;
    if (liveT % 4 === 0 && UI.view && !UI.pressing && ((UI.view.title.startsWith('Bay') && !UI.view.title.includes('pick')) || (UI.view.title === 'Road Trips' && UI.view.tab === 'active'))) renderSheet();
    if (tick > 1) { tick = 0; updateCurb(); refreshNavDots(); refreshGoalDot(); applyTimeOfDay(); checkSpecials(); appTick(); payTick(); autoTick(); AU.quietTick(); syncCashPiles(); syncAllBtn(); if (BILL ? BILL.visible !== adLeft('billboard') > 0 || (BILL.visible && BILL.userData.bk !== JSON.stringify(cleanBrand(S.brand))) : false) syncBillboard(); }
  }
  updateLabels();
  // shadows only need refreshing every few frames (and every frame while cars drive)
  shadowF++; if (movers.size > 0 || FB.on || TRAF.length || shadowF % 2 === 0) renderer.shadowMap.needsUpdate = true; // every frame while cars drive, so their shadows never stutter
  if (!WORK.on && !WORK.entering && UI.view && UI.view.title === 'My Cars' && /^(style|parts|perf)$/.test(UI.view.tab)) workEnter();
  if (workOn()) { workTick(dt); draw(WORK.scene, WORK.cam); } else if (vsOn() && VS.scene) { vsTick(dt); draw(VS.scene, VS.cam); } else if (idvOn()) { idvTick(dt); draw(IDV.scene, IDV.cam); } else if (csinOn()) { csinTick(dt); draw(CSIN.scene, CSIN.cam); } else { if (WORK.on && !(UI.view && UI.view.title === 'My Cars')) workLeave(); if (CSIN.on) csinLeave(); if (IDV.on) idvLeave(); draw(scene, cam); }
  fpsWatch(dt);
}

/* ------------------------------------------------------------------ boot */
async function boot() {
  load();
  BAY_SLOTS = shopBays(S.shop); XOFF = (BAY_SLOTS - 6) * 3.05; // a bigger shop for each prestige: set before the world is built
  if (XOFF) { SHOP_X0 -= XOFF; for (const v of [CS_IN, CS_DOOR, ORDER_SPOT, LOAF_SPOT]) v.x -= XOFF; SCENES.shop.x0 -= XOFF; }
  // offline catch-up: drop curbs that expired, bays/decor/trips are timestamp based
  const away = now() - (S.lastSeen || now());
  makeTextures();
  try { await document.fonts.load('400 64px Bungee'); } catch (e) { /* */ }
  await loadAll((p) => { $('#loadBar').style.width = Math.round(p * 100) + '%'; });
  // re-make signs now that the font is surely loaded
  buildWorld();
  initFx();
  applyGarageStyle(); applyBrand(); syncPranks();
  setupComposer();
  resize();
  applyTimeOfDay(true);
  finishJobs(true); autoAssign();
  S.bays.forEach((_, i) => syncBay(i, false));
  for (let i = S.bays.length; i < BAY_SLOTS; i++) syncBay(i, false);
  spawnCrewChars();
  syncLot(); syncDecor(); updateCurb(); updateBayLabels(); updateSlotLabels(); syncOrderCar(); syncCashPiles(); syncLounge(); syncGuests();
  bumpHud(); refreshNavDots();
  camState.want.copy(HOME()); camState.target.copy(camState.want);
  $('#loading').classList.add('done'); setTimeout(() => $('#loading').remove(), 600);
  setTimeout(() => { GFX.booted = true; }, 2500);
  netInit();
  frame();
  setTimeout(prefetchRest, 2500);
  const lines = away > 60000 ? welcomeBack(away) : [];
  if (!checkDaily(lines) && lines.length) {
    modal(`<h3>Welcome back!</h3><p>While you were away (${fmtT(away / 1000)}):</p><ul>${lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul><div class="acts"><button class="btn" data-act="closeModal">Let's go</button></div>`);
  }
  if (S.justMoved) { const sh = SHOPS[S.shop]; delete S.justMoved; modal(`<div class="burst">${S.shop + 1}</div><h3>Welcome to ${esc(sh.name)}</h3><p>A fresh start at level 1 with one bay and Dex. Customers here pay ${Math.round(sh.pay * 100 - 100)}% more, and your perks${S.perks.length ? ` (${S.perks.map((p) => PERKS.find((x) => x.id === p).name).join(', ')})` : ''} came with you.</p><div class="acts"><button class="btn" data-act="closeModal">Open the doors</button></div>`); }
  else if (S.moves > 0 && S.prV !== 2) modal(`<div class="burst">${S.shop + 1}</div><h3>Start ${esc(SHOPS[S.shop].name)} fresh?</h3><p>Moving to a new shop now starts you over at level 1: one bay, just Dex, no upgrades, and the custom and build shops locked until you level up again, and cash back to $300. You keep your perks, the higher customer pay, your cars, gems and ${BL_NAME} wins.</p><p class="note">You moved here before this change, so it's your call. This can't be undone.</p><div class="list"><button class="row" data-act="prFix"><span class="mid"><b>Fix my level</b><small>Drop to level ${bayLevel(S.bays.length)}, the lowest that still opens your ${S.bays.length} ${S.bays.length === 1 ? 'bay' : 'bays'}. You keep your bays and crew. Upgrades, lot, lounge, decor and cash ($300) start over, and the custom and build shops lock again until you reach their levels.</small></span></button>
  <button class="row" data-act="prFresh"><span class="mid"><b>Start fresh</b><small>Level 1, one bay, just Dex, cash back to $300.</small></span></button>
  <button class="row" data-act="prKeep"><span class="mid"><b>Keep my run</b><small>Leave everything as it is.</small></span></button></div>`);
  else if (prTestDue()) prTestAsk();
  else if (S.stats.jobs === 0 && S.stats.races === 0 && !S.tut && away < 1000) {
    try { localStorage.setItem(SEEN_VER_KEY, (WHATS_NEW[0] || {}).v || ''); } catch (e) {} // a brand-new player has nothing to catch up on
    modal(`<div class="burst">1</div><h3>Welcome to Lugnut Lane</h3><p>Your aunt left you a one-bay garage, a floor jack, a tire iron, a Plodder 4-Door and one very eager mechanic, Dex. Time to make it the best shop in town.</p><div class="acts"><button class="btn ghost" data-act="howTo">How to play</button><button class="btn" data-act="closeModal">Open the shop</button></div>`);
  }
  setTimeout(whatsNew, 1200);
  save();
  cloudInit();
  if (/[?&]dbg\b/.test(location.search)) window.LL = { get S() { return S; }, ev: (src) => eval(src) };
}
window.addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { save(); cloudPush(); }
  else { updateCurb(); updateBayLabels(); refreshNavDots(); applyTimeOfDay(true); clock.getDelta(); }
});
window.addEventListener('pagehide', save);
setInterval(save, 10000);
/* ---- Sean Hersho's secret (Dec 12, Jordan): once a day, a 1 in 10 chance his stream actually works, and then you spin his bonus wheel */
const HW_PRIZES = [
  { id: 'c5', w: 27, label: '$5K', col: '#3fae49' },
  { id: 'c15', w: 19, label: '$15K', col: '#22b89a' },
  { id: 'gem', w: 14, label: '15 gems', col: '#8b5cf6' },
  { id: 'upg', w: 14, label: 'Free upgrade', col: '#ff8a2b' },
  { id: 'c50', w: 10, label: '$50K', col: '#2d6cdf' },
  { id: 'xp', w: 12, label: 'Big XP', col: '#e0479e' },
  { id: 'buff', w: 3.7, label: 'All-S Sean', col: '#d8312a' },
  { id: 'mil', w: 0.3, label: '$1M', col: '#ffcf3d' },
];
const hershoId = () => (S && S.crew ? S.crew.find((id) => S.staff[id] && S.staff[id].hersho) : null);
function hershoDaily() {
  if (!S || ADMIN.on || NET.visit || RACE.active) return;
  const id = hershoId(); if (!id) return;
  const day = new Date().toDateString();
  if (!S.hersho || typeof S.hersho !== 'object') S.hersho = {};
  const H = S.hersho;
  if (H.day !== day) { H.day = day; H.won = Math.random() < 0.1; H.used = false; delete H.prize; saveSoon(); if (H.won) hershoStream(); }
  else if (H.won && !H.used && !hershoDaily.shown) hershoStream();
}
function hershoStream() {
  hershoDaily.shown = true; AU.levelUp(); confetti(40);
  queueModal(() => modal(`<div class="burst" style="background:#8b5cf6">🎮</div><h3>Sean Hersho's stream went viral!</h3><p>For once, people actually watched. He's so happy he's letting you spin the <b>Sean Hersho Bonus Wheel</b>.</p><div class="acts"><button class="btn gold" data-act="hershoWheel">Spin the wheel</button></div>`) || ($('#modal').dataset.lock = '1'));
}
function hwSvg() {
  const tot = HW_PRIZES.reduce((a, q) => a + q.w, 0), R = 120, C = 130; let a0 = 0, out = '';
  const pt = (deg, r) => { const t = deg * Math.PI / 180; return `${(C + r * Math.sin(t)).toFixed(2)},${(C - r * Math.cos(t)).toFixed(2)}`; };
  HW_PRIZES.forEach((q) => {
    const sw = q.w / tot * 360, a1 = a0 + sw, mid = a0 + sw / 2; q.a0 = a0; q.a1 = a1;
    out += `<path d="M${C},${C} L${pt(a0, R)} A${R},${R} 0 ${sw > 180 ? 1 : 0} 1 ${pt(a1, R)} Z" fill="${q.col}" stroke="#fff" stroke-width="${sw < 3 ? 0.4 : 2}"/>`;
    const flip = mid > 90 && mid < 270, fs = q.label.length > 8 ? 10 : sw >= 30 ? 14 : 12; // the bottom half's words turn around so none read upside down
    if (sw >= 14) out += `<text x="${C}" y="${flip ? C + R * 0.6 : C - R * 0.6}" transform="rotate(${(flip ? mid - 180 : mid).toFixed(2)} ${C} ${C})" text-anchor="middle" dominant-baseline="middle" font-size="${fs}" font-weight="800" fill="#fff">${q.label}</text>`;
    else out += `<text x="${C}" y="${C - R * 0.86}" transform="rotate(${mid.toFixed(2)} ${C} ${C})" text-anchor="middle" dominant-baseline="middle" font-size="12" fill="#ffcf3d">★</text>`;
    a0 = a1;
  });
  return `<svg viewBox="0 0 260 260" class="hwWheel" id="hwWheel"><g id="hwRot" style="transform-origin:130px 130px">${out}<circle cx="${C}" cy="${C}" r="20" fill="#1f2633"/><text x="${C}" y="${C + 1}" text-anchor="middle" dominant-baseline="middle" font-size="10" font-weight="800" fill="#ffcf3d">SEAN</text></g></svg>`;
}
ACTS.hershoWheel = () => {
  const H = S.hersho; if (!H || !H.won || H.used) { closeModal(); return; }
  modal(`<h3>Sean Hersho Bonus Wheel</h3><p class="note">Cash, gems, free upgrades, a big XP boost. A tiny gold sliver pays $1,000,000, and a small red slice turns Sean into an S in every stat.</p><div class="hwWrap"><div class="hwPin"></div>${hwSvg()}</div><div class="acts"><button class="btn gold wide" data-act="hwSpin" id="hwBtn">Spin</button></div>`);
  $('#modal').dataset.lock = '1';
};
ACTS.hwSpin = () => {
  const H = S.hersho; if (!H || !H.won || H.used || ACTS.hwSpin.busy) return;
  const tot = HW_PRIZES.reduce((a, q) => a + q.w, 0); let r = Math.random() * tot, q = HW_PRIZES[0];
  for (const x of HW_PRIZES) { if (r < x.w) { q = x; break; } r -= x.w; }
  H.used = true; H.prize = q.id; save(); // spent the moment it spins, so a reload can't spin it twice
  const res = hwGive(q); save();
  if (!q.a1) hwSvg(); const land = q.a0 + (q.a1 - q.a0) * (0.2 + Math.random() * 0.6), rot = 360 * 6 + (360 - land);
  const g = document.getElementById('hwRot'), b = document.getElementById('hwBtn'); if (b) b.disabled = true;
  ACTS.hwSpin.busy = true; AU.ratchet(8);
  if (g) { g.style.transition = 'transform 5s cubic-bezier(.12,.75,.12,1)'; requestAnimationFrame(() => { g.style.transform = `rotate(${rot}deg)`; }); }
  setTimeout(() => {
    ACTS.hwSpin.busy = false; delete $('#modal').dataset.lock;
    const big = q.id === 'mil' || q.id === 'buff'; if (big) { AU.levelUp(); confetti(120); } else { AU.coin(); confetti(40); }
    if (res.cash) addCoins(0, { x: innerWidth / 2, y: innerHeight * 0.45 });
    modal(`<div class="burst" style="background:${q.col}">${big ? '★' : '🎁'}</div><h3>${esc(res.title)}</h3><p>${esc(res.text)}</p><p class="note">Sean's stream might go viral again another day.</p><div class="acts"><button class="btn" data-act="closeModal">Nice</button></div>`);
  }, GFX.booted && g ? 5300 : 50);
};
function hwGive(q) {
  const id = hershoId(), nm = 'Sean';
  if (q.id === 'c5' || q.id === 'c15' || q.id === 'c50' || q.id === 'mil') { const n = { c5: 5000, c15: 15000, c50: 50000, mil: 1000000 }[q.id]; S.coins += n; S.stats.earned += n; bumpHud();
    return { cash: true, title: q.id === 'mil' ? 'JACKPOT! $1,000,000!' : `You won $${fmt(n)}`, text: q.id === 'mil' ? `${nm}'s stream broke the internet. You get a million dollars.` : `$${fmt(n)} went straight into the shop's cash.` }; }
  if (q.id === 'gem') { S.gems = (S.gems || 0) + 15; bumpHud(); return { title: 'You won 15 gems', text: '15 gems were added to your account.' }; }
  if (q.id === 'xp') { const n = Math.max(200, Math.round(xpNeed(S.level) * 0.5)); addXp(n); return { title: `You won ${fmt(n)} XP`, text: 'That counts toward your next level.' }; }
  if (q.id === 'upg') {
    const br = SHOP_TREE.filter((b) => { const t = upgNext(b); return t && t.l <= S.level; });
    if (br.length) { const b = pick(br), t = upgNext(b); ACTS.buyUpg(b.id, 0, 0, 'free'); return { title: `Free upgrade: ${t.name}`, text: `${t.name} was installed in your shop for free.` }; }
    const car = S.cars.find((c) => c.uid === S.activeCar) || S.cars[0], u = car && UPGRADES.find((x) => (car[x.id] || 0) < x.max);
    if (u) { car[u.id] = (car[u.id] || 0) + 1; syncLot(); return { title: `Free upgrade: ${u.name}`, text: `Your ${carDef(car.id).name} got a free ${u.name.toLowerCase()} stage.` }; }
    S.coins += 25000; bumpHud(); return { cash: true, title: 'You won $25,000', text: 'Everything is already upgraded, so Sean paid you $25,000 instead.' };
  }
  if (q.id === 'buff') {
    const w = id && S.staff[id];
    if (!w || w.buffed) { S.coins += 100000; bumpHud(); return { cash: true, title: 'You won $100,000', text: 'Sean is already maxed out, so he paid you $100,000 instead.' }; }
    for (const k of STAT_KEYS) w.st[k] = 90;
    w.loaf = false; w.buffed = true; w.fact = 'Had one great stream and came back a legend. Still talks about it.'; finishStaff(w);
    const ch = crewChars[id]; if (ch) { ch.loafSit = false; ch.obj.position.y = 0; }
    try { autoAssign(true); sendCrewHome(id); } catch (e) { /* he walks over on the next reload */ }
    return { title: 'Sean is now all S!', text: 'Sean Hersho has an S in every stat and gets off the beanbag to work. He still only costs $3 a day.' };
  }
  return { title: 'Nice', text: '' };
}
setInterval(() => { try { hershoDaily(); } catch (e) {} }, 30000); setTimeout(() => { try { hershoDaily(); } catch (e) {} }, 9000);
// a phone can keep showing an old copy of the game; look for a newer one now and then and offer it
const MY_VER = new URL(import.meta.url).searchParams.get('v') || '';
let verBtn = null, verLast = 0;
async function checkVersion() {
  if (!MY_VER || NET.visit || Date.now() - verLast < 60000) return; verLast = Date.now();
  try {
    const r = await fetch('index.html?u=' + Date.now(), { cache: 'reload' }); if (!r.ok) return;
    const m = (await r.text()).match(/game\.js\?v=([\w-]+)/); if (!m || m[1] === MY_VER) return;
    fetch('index.html', { cache: 'reload' }).catch(() => {}); // refresh the browser's copy so the reload gets the new one
    if (!verBtn) { verBtn = document.createElement('button'); verBtn.id = 'verBtn'; verBtn.className = 'btn sm gold'; verBtn.innerHTML = 'Update ready · tap to load it'; verBtn.onclick = (e) => { e.stopPropagation(); if (RACE.active) { toast('Finish the race first'); return; } save(); noSave = true; location.reload(); }; $('#app').appendChild(verBtn); }
  } catch (e) {}
}
setInterval(checkVersion, 5 * 60e3); setTimeout(checkVersion, 20000);
// a short list of what changed, shown once after each new version loads (the newest first; add one at the top with every release)
const WHATS_NEW = [
  { v: '20261218k', name: 'Garage Decor Update', d: 'Dec 13', items: ['The Neon tab in My Cars is now Decor, and it has floors and walls for your garage too.', 'Try a checkered floor, epoxy, diamond plate, brick, mint, subway tile or charcoal stripes in your garage before you buy.', 'Any floor or wall you already bought for the shop is free in your garage.'] },
  { v: '20261218j', name: 'Christmas Update', d: 'Dec 12', items: ['The park has a big Christmas tree with twinkling lights, a gold star and presents, and two snowmen stand guard.', 'Wreaths hang over every workbench in the shop.', 'My Cars has its own little tree and a wreath on the wall.'] },
  { v: '20261218i', name: 'Garage Neon Update', d: 'Dec 12', items: ['My Cars has a new Neon tab with light strips in 8 colors, rainbow included, and 9 neon signs.', 'Tap one to see it glowing on your garage wall first, then buy it only if you like it.', 'Signs go in a left and a right spot. Anything you bought goes up or comes down for free.'] },
  { v: '20261218h', name: 'Build Shop Fix', d: 'Dec 12', items: ['Building a car part by part: the list of options now scrolls all the way down, and the Back and Next buttons stay in place.'] },
  { v: '20261218g', name: 'Car Parts Update', d: 'Dec 12', items: ['Build a car one part at a time in the build shop: tires first, then the body, tire size, grip, engine, gearbox, nitrous and looks.', 'Tires pick what the car is for: street, drift or off-road. Big tires help off-road, little tires help on pavement.', 'Every part shows its price and what it helps in green and hurts in red. The more you put on, the more it costs.'] },
  { v: '20261218f', name: 'Inbox Update', d: 'Dec 12', items: ['A bell next to the camera button opens your inbox, with a dot when something new happened.', 'It keeps your good news, like unlocks, finished builds and Santa visits, so you can read anything you missed.', 'Your convoys show at the top with how far along they are and how much time is left.'] },
  { v: '20261218e', name: 'Santa Update', d: 'Dec 12', items: ['Santa flies over your shop a few times a day in the holiday season and drops a present.', 'Tap the present to open it for cash, gems or XP.'] },
  { v: '20261218d', name: 'Build Shop Update', d: 'Dec 12', items: ['The build shop is bigger now, with a real assembly line: frame jig, engine hoist, welding robot, tire stack and paint booth.', 'Your car rides the belt from station to station as it gets built.', 'Pick a builder to start a build. Better Wrench and Speed build faster, and the builder skips bay jobs while on the line.'] },
  { v: '20261218c', name: 'Road Trip Update', d: 'Dec 12', items: ['Faster cars get back from road trips sooner. A top car takes about half the time.', 'Each car shows its trip time when you pick one.', 'Sean might not be useless?'] },
  { v: '20261218a', name: 'Custom Shop Update', d: 'Dec 12', items: ['Lugnut Customs can build up to 2 paint booths beside the main lift, each with its own worker.', 'While a booth has a worker, Paint Touch-up customers drive straight into Customs and get painted there instead of waiting for a bay.', 'Tap the cash over a booth car to get paid. Booths start over when you prestige.'] },
  { v: '20261217z', name: 'Car Binder Update', d: 'Dec 12', items: ['New Binder tab in My Cars: Classic, Muscle, Drift, Street and Off-road', 'Fill a page to get paid: Common $15,000, up to Legendary $250,000 and 40 gems', 'Finish a whole section for 50 more gems', '54 new cars, including S-tier and S+ off-road trucks', 'Cars you sold still count in your binder', 'New S+ tier for the fastest cars'] },
  { v: '20261217y', name: 'Bigger Shop Update', d: 'Dec 12', items: ['Each prestige shop is bigger: 2 more bays and 4 more crew', 'Prestige 1 shop: up to 8 bays and 16 crew'] },
  { v: '20261217w', name: 'Chat Update', d: 'Dec 12', items: ['Friend and convoy chat works again'] },
  { v: '20261217u', name: 'Money Update', d: 'Dec 12', items: ['Cash and gems fit the top bar, up to trillions'] },
  { v: '20261217t', name: 'History Update', d: 'Dec 12', items: ['Update history in the menu', 'Every update has a name'] },
  { v: '20261217s', name: 'Hersho Update', d: 'Dec 12', items: ['Cleaner prestige badge by your level', 'Friends can now get a surprise worker'] },
  { v: '20261217r', name: 'Convoy Update', d: 'Dec 12', items: ['Everyone on a full convoy can collect', 'Convoy cards show the reward and who sent what', 'No invites on a full convoy, and full ones can\'t be joined', 'One convoy of your own at a time'] },
  { v: '20261217q', name: 'Prestige Update', d: 'Dec 12', items: ['What\'s new list after each update', 'Prestige badge by your level. Tap it', 'Friends rank by prestige, then level', 'Leaderboard: Collection and Most taps', 'Front desk is gone. Its cost came back as cash', 'Worker stats count right, helpers get credit'] },
  { v: '20261217p', name: 'Car Looks Update', d: 'Dec 12', items: ['Fix my level button for old prestige runs', 'Idle workers help busy bays', 'Cleaner menu', 'New car looks: tint, trim, lights, camber', 'Two-tone roofs and 26 paints'] },
  { v: 'h-fresh', name: 'Fresh Start Update', d: 'Dec 12', items: ['Helpers make jobs visibly faster', 'Moving shops starts fresh at level 1', 'Each shop has its own look'] },
  { v: 'h-crew', name: 'Crew Update', d: 'Dec 12', items: ['Workers look their real height', 'Smoother Staff page', 'Redline tab redo with racer faces', 'Visit a friend\'s shop', 'Workers keep their own bay', 'Cop Chase removed'] },
  { v: 'h-music', name: 'Music Update', d: 'Dec 12', items: ['Soft 8-bit shop music with 808s', 'Sound effects slider', 'Worker ID cards with career totals', 'Casino win and loss totals', 'Rented staffing and hiring managers'] },
  { v: 'h-redline', name: 'Redline Update', d: 'Dec 12', items: ['Redline trash talk', '5-card flips with new prizes', 'Sell black market parts', 'Hurry trips', 'Worker tiers Common to Legendary'] },
  { v: 'h-build', name: 'Build Shop Update', d: 'Dec 12', items: ['Build your own car from parts', 'Custom shop: pick the look first', 'Wheel sizes', 'Harder races with Gun It'] },
  { v: 'h-casino', name: 'Casino Update', d: 'Dec 12', items: ['Lucky Lug Casino across the street', 'Slots, blackjack and a daily free spin', 'In-game cash only'] },
  { v: 'h-race', name: 'Race Update', d: 'Dec 12', items: ['Half-mile races with ramp jumps', '12 shifts', 'Redline 100 Tier 5'] },
  { v: 'h-vip', name: 'VIP Update', d: 'Dec 12', items: ['VIP customers with big tips', 'Custom shop opens at level 5', 'Reviews and job prices', 'Tap a worker to hear them talk'] },
  { v: 'h-cartoon', name: 'Cartoon Update', d: 'Dec 11', items: ['Cel-shaded cartoon look', 'Level cap 100', 'Waiting zone, ads, sign twirler, nitrous', 'Hidden mini cars to find'] },
];
const SEEN_VER_KEY = 'lugnut-lane-seen-ver';
function whatsNew() {
  if (NET.visit || ADMIN.on || prTestDue()) return;
  let seen = ''; try { seen = localStorage.getItem(SEEN_VER_KEY) || ''; } catch (e) {}
  const top = WHATS_NEW[0]; if (!top || seen === top.v) return;
  const k = WHATS_NEW.findIndex((n) => n.v === seen), list = WHATS_NEW.slice(0, k < 0 ? 2 : Math.max(1, Math.min(k, 3)));
  try { localStorage.setItem(SEEN_VER_KEY, top.v); } catch (e) {}
  queueModal(() => modal(`<h3>What's new</h3><div class="wnList">${list.map(wnBlock).join('')}</div><div class="acts"><button class="btn ghost" data-act="wnAll">All updates</button><button class="btn gold" data-act="closeModal">Got it</button></div>`));
}
const wnBlock = (n) => `<div class="wnName">${esc(n.name)}<small>${esc(n.d || '')}</small></div><ul>${n.items.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
function updateHistory() { modal(`<h3>Update history</h3><div class="wnList">${WHATS_NEW.map(wnBlock).join('')}</div><div class="acts"><button class="btn" data-act="closeModal">Done</button></div>`); }
ACTS.wnAll = () => { AU.click(); closeModal(); setTimeout(updateHistory, 220); };
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkVersion(); });
workWrapActs();
boot().catch((e) => { console.error(e); $('#loadTxt').textContent = 'Something went wrong loading the shop. Try reloading.'; });
