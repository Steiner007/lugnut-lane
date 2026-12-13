// Lugnut Lane phone alerts sender. Runs on GitHub's timer (.github/workflows/alerts.yml).
// Reads each player's alert list from data/users/<id>/push and sends a push for anything that has finished.
// Needs the repo secret FIREBASE_KEY: the Firebase service account key (JSON) for the lugnut-lane project.
import admin from 'firebase-admin';
import webpush from 'web-push';
import fs from 'fs';

const raw = process.env.FIREBASE_KEY;
if (!raw) { console.log('FIREBASE_KEY is not set yet, so no alerts go out.'); process.exit(0); }
let cred;
try { cred = JSON.parse(raw); } catch (e) { console.log('FIREBASE_KEY is not valid JSON. Paste the whole key file.'); process.exit(1); }
admin.initializeApp({ credential: admin.credential.cert(cred) });
const db = admin.firestore();

// the alert keys live in an admin-only doc; the public half also goes in vapid-public.txt for the game to read
const kref = db.doc('admin/vapid');
let k = (await kref.get()).data();
if (!k || !k.publicKey || !k.privateKey) {
  const fresh = webpush.generateVAPIDKeys();
  try { await kref.create(fresh); k = fresh; } catch (e) { k = (await kref.get()).data(); }
}
fs.writeFileSync('vapid-public.txt', k.publicKey + '\n');
webpush.setVapidDetails('https://steiner007.github.io/lugnut-lane/', k.publicKey, k.privateKey);

const t = Date.now();
let players = 0, sent = 0;
const cols = await db.doc('data/users').listCollections();
for (const col of cols) {
  const ref = col.doc('push');
  const snap = await ref.get();
  if (!snap.exists) continue;
  const d = snap.data();
  if (!d || !d.sub || !d.sub.endpoint || !Array.isArray(d.due)) continue;
  players++;
  const done = new Set(Array.isArray(d.sent) ? d.sent : []);
  const ready = d.due.filter((x) => x && Number.isFinite(x.t) && x.t <= t + 60000 && !done.has(x.k));
  if (!ready.length) continue;
  const msg = ready.length === 1
    ? { title: ready[0].title, body: ready[0].body }
    : { title: `${ready.length} things are done at Lugnut Lane`, body: ready.slice(0, 4).map((x) => x.title).join(' · ') };
  try {
    await webpush.sendNotification(d.sub, JSON.stringify({ ...msg, tag: 'lugnut-' + t }), { TTL: 6 * 3600 });
    await ref.update({ sent: [...done, ...ready.map((x) => x.k)].slice(-80), lastSent: t });
    sent++;
  } catch (e) {
    if (e.statusCode === 404 || e.statusCode === 410) await ref.update({ sub: admin.firestore.FieldValue.delete(), gone: t });
    else console.log('send failed', e.statusCode || e.message);
  }
}
console.log(`checked ${players} phone(s), sent ${sent} alert(s)`);
