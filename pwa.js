/* Lugnut Lane: "Add to home screen" button in the corner.
   Android Chrome: one tap opens the browser's own install prompt.
   iPhone and iPad (Safari, Chrome and others): a page can't add itself, so the button opens a short guide
   with an arrow to the Share button, then Add to Home Screen.
   Hidden once the game runs from the home screen. */
(function () {
  'use strict';
  var ua = navigator.userAgent || '';
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/.test(ua);
  function installed() {
    return navigator.standalone === true || (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches));
  }
  if (installed()) return;

  var deferred = null, btn = null;
  var HOME_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="4" fill="#fff" stroke="currentColor" stroke-width="2"/><path d="M12 8v7M8.5 11.5h7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
  var SHARE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" class="a2-ic"><path d="M8 9H6v11h12V9h-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 15V3M8.5 6.5L12 3l3.5 3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ADD_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true" class="a2-ic"><rect x="4" y="4" width="16" height="16" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v8M8 12h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var DOTS = '<b class="a2-key">•••</b>';

  function makeButton() {
    if (btn || installed()) return;
    btn = document.createElement('button');
    btn.id = 'a2hs'; btn.type = 'button';
    btn.innerHTML = HOME_ICON + '<span>Add to home screen</span>';
    btn.addEventListener('click', function (e) { e.stopPropagation(); onTap(); });
    (document.getElementById('app') || document.body).appendChild(btn);
  }
  function removeButton() { if (btn) { btn.remove(); btn = null; } }

  function onTap() {
    if (deferred) {
      var p = deferred; deferred = null;
      p.prompt();
      p.userChoice.then(function (c) { if (c && c.outcome === 'accepted') removeButton(); }).catch(function () {});
      return;
    }
    guide();
  }

  function guide() {
    if (document.getElementById('a2guide')) return;
    var chrome = /CriOS/.test(ua), firefox = /FxiOS/.test(ua), edge = /EdgiOS/.test(ua);
    var where, steps;
    if (isIOS && chrome) {
      where = 'top';
      steps = ['Tap the <b>Share</b> button ' + SHARE_ICON + ' at the top, next to the address bar', 'Tap <b>Add to Home Screen</b> ' + ADD_ICON + ' (scroll down the list if you don’t see it)', 'Tap <b>Add</b>. Lugnut Lane opens full screen from its new icon'];
    } else if (isIOS && (firefox || edge)) {
      where = 'bottom';
      steps = ['Tap the menu button ' + DOTS + ' at the bottom, then <b>Share</b> ' + SHARE_ICON, 'Tap <b>Add to Home Screen</b> ' + ADD_ICON, 'Tap <b>Add</b>. Lugnut Lane opens full screen from its new icon'];
    } else if (isIOS) {
      where = 'bottom';
      steps = ['Tap the <b>Share</b> button ' + SHARE_ICON + ' at the bottom of Safari. On newer iPhones it’s inside the ' + DOTS + ' button', 'Scroll down and tap <b>Add to Home Screen</b> ' + ADD_ICON, 'Tap <b>Add</b>. Lugnut Lane opens full screen from its new icon'];
    } else {
      where = 'top';
      steps = ['Tap the browser menu <b class="a2-key">⋮</b> at the top right', 'Tap <b>Add to Home screen</b> or <b>Install app</b>', 'Tap <b>Add</b> or <b>Install</b>. Lugnut Lane opens full screen from its new icon'];
    }
    var g = document.createElement('div');
    g.id = 'a2guide'; g.className = 'a2-' + where;
    g.innerHTML = '<div class="a2-card"><div class="a2-title">Put Lugnut Lane on your home screen</div><ol>' +
      steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') +
      '</ol><button type="button" class="btn wide" id="a2close">Got it</button></div><div class="a2-arrow" aria-hidden="true">↓</div>';
    g.addEventListener('click', function (e) { if (e.target === g || e.target.id === 'a2close') g.remove(); });
    document.body.appendChild(g);
  }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; makeButton(); });
  window.addEventListener('appinstalled', function () { deferred = null; removeButton(); });
  function start() {
    if (isIOS) makeButton();
    else if (isAndroid) setTimeout(makeButton, 4000); // no install prompt offered: the button shows the menu steps
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
