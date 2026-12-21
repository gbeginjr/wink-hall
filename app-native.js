/* WiNK Hall, phone-app layer. Only runs inside the store app (Capacitor); the website ignores it.
   Adds the native touches: full-screen, haptic taps, and the Android back button closing rooms. */
(function(){
  var C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  var P = C.Plugins || {};
  document.documentElement.classList.add('wink-app', 'wink-' + C.getPlatform());

  // Full screen: hide the status bar so the Hall fills the phone.
  if (P.StatusBar) { P.StatusBar.setOverlaysWebView({ overlay: true }).catch(function(){}); P.StatusBar.hide().catch(function(){}); }

  // A light haptic tap on buttons and hotspots (doors, arrows, panel buttons).
  if (P.Haptics) {
    document.addEventListener('click', function(e){
      var t = e.target && e.target.closest && e.target.closest('button,a,[role=button]');
      if (t) P.Haptics.impact({ style: 'LIGHT' }).catch(function(){});
    }, true);
  }

  // Android back button: closes the open paper or room (same as Escape). Twice quickly at the Hall leaves the app.
  if (P.App) {
    var last = 0;
    P.App.addListener('backButton', function(){
      var now = Date.now();
      if (now - last < 1500) { P.App.minimizeApp ? P.App.minimizeApp() : P.App.exitApp(); return; }
      last = now;
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    // Pause sound when the app goes to the background, resume when it comes back.
    P.App.addListener('appStateChange', function(s){
      document.querySelectorAll('video').forEach(function(v){ if (!s.isActive) v.pause(); else if (v.loop) v.play().catch(function(){}); });
      (window.__winkAudioCtxs || []).forEach(function(a){ s.isActive ? a.resume() : a.suspend(); });
    });
  }
})();
