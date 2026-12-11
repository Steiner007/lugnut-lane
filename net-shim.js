/* Lugnut Lane online play.
   The game talks to three small services: 'db' (shared garages, gifts, convoys and a cloud copy of the save),
   'user' (who am I, what are my friends called) and 'room' (who is playing right now, live race positions).
   This file provides them with Firebase: anonymous sign-in plus Firestore. With no config in
   firebase-config.js it does nothing, and the game runs single-player with saves in this browser. */
(function () {
  'use strict';
  var CFG = window.LUGNUT_FIREBASE;
  if (!CFG || typeof CFG !== 'object' || !CFG.apiKey || !CFG.projectId) return;

  var SDK = 'https://www.gstatic.com/firebasejs/13.5.0/';
  var NAME_KEY = 'lugnut-name';
  var STALE_MS = 75000;       // a player whose room entry is older than this has left
  var BEAT_MS = 30000;        // refresh my room entry this often while the game is open
  var RACE_GAP_MS = 300;      // fastest room write rate during a live race (about 3 a second)
  var IDLE_GAP_MS = 1500;     // fastest room write rate the rest of the time

  var boot = null;
  function start() {
    if (boot) return boot;
    boot = Promise.all([
      import(SDK + 'firebase-app.js'),
      import(SDK + 'firebase-auth.js'),
      import(SDK + 'firebase-firestore.js')
    ]).then(function (m) {
      var A = m[0], AU = m[1], F = m[2];
      var app = A.initializeApp(CFG);
      var auth = AU.getAuth(app);
      var fs = F.getFirestore(app);
      return new Promise(function (res, rej) {
        var done = false;
        AU.onAuthStateChanged(auth, function (u) {
          if (u && !done) { done = true; res({ F: F, fs: fs, uid: u.uid }); }
        });
        AU.signInAnonymously(auth).catch(function (e) { if (!done) { done = true; rej(e); } });
        setTimeout(function () { if (!done) { done = true; rej(new Error('sign-in timeout')); } }, 15000);
      });
    });
    boot.catch(function (e) { console.warn('online play off', e); });
    return boot;
  }

  // Firestore rejects undefined values; the game's objects are plain JSON
  function clean(o) { return JSON.parse(JSON.stringify(o)); }
  function docSnap(s) {
    return { id: s.id, exists: s.exists(), data: function () { return s.data(); }, metadata: { fromCache: !!(s.metadata && s.metadata.fromCache) } };
  }
  function querySnap(q) {
    return { docs: q.docs.map(function (d) { return { id: d.id, data: function () { return d.data(); } }; }) };
  }

  function makeDb(b) {
    var F = b.F, fs = b.fs;
    function docRef(path) {
      var ref = F.doc(fs, path);
      return {
        get: function () { return F.getDoc(ref).then(docSnap); },
        set: function (data) { return F.setDoc(ref, clean(data)); },
        onSnapshot: function (cb, err) { return F.onSnapshot(ref, function (s) { cb(docSnap(s)); }, err || function () {}); }
      };
    }
    return {
      doc: docRef,
      collection: function (path) {
        var col = F.collection(fs, path);
        return {
          doc: function (id) { return docRef(path + '/' + id); },
          onSnapshot: function (cb, err) { return F.onSnapshot(col, function (q) { cb(querySnap(q)); }, err || function () {}); },
          // the newest n documents by a field, newest first (chat keeps the last 100)
          recent: function (field, n, cb, err) { return F.onSnapshot(F.query(col, F.orderBy(field, 'desc'), F.limit(n)), function (q) { cb(querySnap(q)); }, err || function () {}); }
        };
      }
    };
  }

  // ---- names: each player picks the name friends see, stored at names/{uid}
  var bootRef = null, names = {};
  function cleanName(n) { return String(n || '').replace(/[<>\u0000-\u001f]/g, '').trim().slice(0, 20); }
  function saveName(n) {
    n = cleanName(n); if (!n) return;
    try { localStorage.setItem(NAME_KEY, n); } catch (e) { /* */ }
    if (bootRef) { names[bootRef.uid] = n; bootRef.F.setDoc(bootRef.F.doc(bootRef.fs, 'names/' + bootRef.uid), { name: n, t: Date.now() }).catch(function () {}); }
    try { window.dispatchEvent(new Event('lugnut-name')); } catch (e) { /* */ }
  }
  function askName(force) {
    var have = ''; try { have = localStorage.getItem(NAME_KEY) || ''; } catch (e) { /* */ }
    if (have && !force) { saveName(have); return; }
    if (document.getElementById('nameAsk')) return;
    var box = document.createElement('div');
    box.id = 'nameAsk';
    box.setAttribute('style', 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(10,20,40,.55);font-family:Nunito,system-ui,sans-serif');
    box.innerHTML = '<form style="background:#fff;border-radius:18px;padding:20px;width:min(320px,86vw);box-shadow:0 10px 30px rgba(0,0,0,.3);text-align:center">' +
      '<div style="font:900 20px Nunito,system-ui;color:#223">What should friends call you?</div>' +
      '<input maxlength="20" autocomplete="nickname" style="margin:14px 0;width:100%;box-sizing:border-box;font:800 18px Nunito,system-ui;padding:10px 12px;border:2px solid #9ab;border-radius:12px">' +
      '<button style="width:100%;font:900 17px Nunito,system-ui;padding:11px;border:0;border-radius:12px;background:#ffc533;color:#4a3300">Save</button></form>';
    var input = box.querySelector('input'); input.value = have;
    box.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault(); var n = cleanName(input.value); if (!n) { input.focus(); return; }
      saveName(n); box.remove();
    });
    document.body.appendChild(box); setTimeout(function () { input.focus(); }, 50);
  }

  function makeUser(b) {
    bootRef = b;
    setTimeout(function () { askName(false); }, 2500);
    return {
      id: function () { return Promise.resolve(b.uid); },
      profiles: function (ids) {
        return Promise.all(ids.map(function (id) {
          if (names[id]) return Promise.resolve([id, names[id]]);
          return b.F.getDoc(b.F.doc(b.fs, 'names/' + id)).then(function (s) {
            var n = s.exists() ? cleanName(s.data().name) : ''; if (n) names[id] = n; return [id, n];
          }).catch(function () { return [id, '']; });
        })).then(function (rows) { var o = {}; rows.forEach(function (r) { o[r[0]] = { name: r[1] }; }); return o; });
      }
    };
  }

  // ---- room: who is playing now. Each player keeps one entry at room/{uid}.
  function makeRoom(b) {
    var F = b.F, me = b.uid, ref = F.doc(b.fs, 'room/' + me);
    var docs = {}, rx = {}, listeners = [], mine = null, lastJson = '', lastWrite = 0, timer = 0, lastShown = '';
    function live(id) { var d = docs[id]; return d && (id === me || Date.now() - Math.max(rx[id] || 0, 0) < STALE_MS); }
    function list() {
      var out = [];
      Object.keys(docs).forEach(function (id) {
        if (!live(id)) return;
        var d = docs[id];
        out.push({ peer: id, by: id, isMe: id === me, sameTab: id === me, kind: 'viewer', presence: d.p || null, _rx: rx[id + ':perf'] || 0 });
      });
      if (!docs[me] && mine) out.push({ peer: me, by: me, isMe: true, sameTab: true, kind: 'viewer', presence: mine, _rx: 0 });
      return out;
    }
    function tell() { var l = list(); lastShown = l.map(function (p) { return p.peer; }).sort().join(','); listeners.forEach(function (cb) { try { cb({ peers: l }); } catch (e) { /* */ } }); }
    F.onSnapshot(F.collection(b.fs, 'room'), function (q) {
      var now = Date.now(), perf = performance.now(), seen = {};
      q.docs.forEach(function (d) {
        var v = d.data() || {}; seen[d.id] = 1;
        var changed = !docs[d.id] || JSON.stringify(docs[d.id]) !== JSON.stringify(v);
        // first sight: trust the entry's own time (it may be old); later changes: the time we saw them
        if (!docs[d.id]) rx[d.id] = Math.min(now, Number(v.t) || 0); else if (changed) rx[d.id] = now;
        if (changed) rx[d.id + ':perf'] = perf;
        docs[d.id] = v;
      });
      Object.keys(docs).forEach(function (id) { if (!seen[id]) delete docs[id]; });
      tell();
    }, function () { listeners.forEach(function (cb) { cb && cb.err && cb.err(); }); });
    // drop players who went quiet
    setInterval(function () { var ids = list().map(function (p) { return p.peer; }).sort().join(','); if (ids !== lastShown) tell(); }, 10000);
    function write() {
      timer = 0; if (!mine) return;
      lastWrite = performance.now(); lastJson = JSON.stringify(mine);
      F.setDoc(ref, { p: clean(mine), t: Date.now() }).catch(function () {});
    }
    function schedule() {
      var racing = !!(mine && mine.race);
      var gap = racing ? RACE_GAP_MS : IDLE_GAP_MS;
      // challenges and answers go out at once
      if (mine && (mine.chal || mine.acc)) gap = Math.min(gap, RACE_GAP_MS);
      var wait = Math.max(0, lastWrite + gap - performance.now());
      if (timer) return;
      if (wait === 0) write(); else timer = setTimeout(write, wait);
    }
    setInterval(function () { if (mine && document.visibilityState === 'visible') write(); }, BEAT_MS);
    function bye() { try { F.deleteDoc(ref); } catch (e) { /* */ } }
    window.addEventListener('pagehide', bye);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible' && mine) write(); });
    return {
      onPeers: function (cb, err) { listeners.push(cb); if (err) cb.err = err; setTimeout(tell, 0); return function () { listeners = listeners.filter(function (x) { return x !== cb; }); }; },
      peers: list,
      presence: function (obj) {
        mine = obj || null;
        if (JSON.stringify(mine) === lastJson) return Promise.resolve();
        schedule(); return Promise.resolve();
      }
    };
  }

  var made = {};
  window.LUGNUT_NET = { askName: function (force) { start().then(function () { askName(force); }).catch(function () {}); } };
  window.claude = {
    use: function (what) {
      if (made[what]) return made[what];
      made[what] = start().then(function (b) {
        if (what === 'db') return makeDb(b);
        if (what === 'user') return makeUser(b);
        if (what === 'room') return makeRoom(b);
        return null;
      }).catch(function () { return null; });
      return made[what];
    }
  };
})();
