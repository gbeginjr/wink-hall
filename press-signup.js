/* WiNK Press sign-up
   One form for every WiNK paper. Use it two ways:
     WinkSignup.open({source:'coming-soon'})            -> plain sign-up form
     WinkSignup.allow(pageNumber, {source:'garezette'})  -> call before turning to a page.
        Returns true if the reader may see that page. From page 6 on (FREE_PAGES = 5),
        readers who haven't signed up get the form; it resolves the gate when they finish.
   Sign-ups go to a Google Sheet through a Google Apps Script web app (ENDPOINT below).
   Until ENDPOINT is set, sign-ups are kept on the reader's device and sent once it is. */
(function () {
  'use strict';
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycby4K1PgLNWB60a8Tx--uJdw9LyA12T15_HunDr-9YpNww-XiLtEfh36jNeeQ5Rytrem/exec'; // Apps Script web app
  var FREE_PAGES = 5;
  var KEY = 'winkPress.subscriber', QKEY = 'winkPress.queue';

  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function signedUp() { return !!store(KEY); }

  function send(rec) {
    var q = store(QKEY) || []; q.push(rec); store(QKEY, q); flush();
  }
  function flush() {
    if (!ENDPOINT) return;
    var q = store(QKEY) || []; if (!q.length) return;
    var rec = q[0];
    fetch(ENDPOINT, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(rec) })
      .then(function () { var r = store(QKEY) || []; r.shift(); store(QKEY, r); if (r.length) flush(); })
      .catch(function () { /* try again next visit */ });
  }

  var css = '' +
    '.wps-back{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(5,3,2,.78);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font-family:Georgia,"Times New Roman",serif;opacity:0;transition:opacity .35s}' +
    '.wps-back.on{opacity:1}' +
    '.wps{position:relative;width:min(440px,100%);max-height:100%;overflow:auto;box-sizing:border-box;padding:26px 24px 22px;background:#e9e3d5;color:#1b1712;border-radius:6px;box-shadow:0 30px 90px rgba(0,0,0,.7)}' +
    '.wps .mast{text-align:center;font-weight:700;font-size:40px;line-height:1;letter-spacing:-.02em}.wps .mast b{color:#8a1f17}' +
    '.wps .kick{text-align:center;font-size:12px;letter-spacing:.18em;text-transform:uppercase;font-weight:700;border-top:1.5px solid #1b1712;border-bottom:1.5px solid #1b1712;padding:6px 0;margin:12px 0 14px}' +
    '.wps p{margin:0 0 14px;font-size:16px;line-height:1.45;font-style:italic;color:#3b342c}' +
    '.wps label.f{display:block;font-size:12px;letter-spacing:.12em;text-transform:uppercase;font-weight:700;margin:0 0 10px}' +
    '.wps input[type=text],.wps input[type=email]{display:block;width:100%;box-sizing:border-box;margin-top:5px;padding:11px 12px;font:16px Georgia,serif;color:#1b1712;background:#f6f2e9;border:1.5px solid #1b1712;border-radius:3px}' +
    '.wps fieldset{border:0;padding:0;margin:6px 0 12px}.wps legend{font-size:12px;letter-spacing:.12em;text-transform:uppercase;font-weight:700;margin-bottom:6px}' +
    '.wps .opt{display:flex;gap:10px;align-items:flex-start;padding:7px 0;font-size:15px;line-height:1.35;cursor:pointer}.wps .opt input{margin-top:3px;width:18px;height:18px;accent-color:#8a1f17;flex:none}' +
    '.wps .opt small{display:block;color:#5a5047;font-size:13px}.wps .sub{padding-left:28px}' +
    '.wps .go{display:block;width:100%;margin-top:8px;padding:13px;font:700 15px Georgia,serif;letter-spacing:.14em;text-transform:uppercase;color:#f1ead9;background:#1b1712;border:0;border-radius:3px;cursor:pointer}' +
    '.wps .go:hover{background:#8a1f17}.wps .fine{font-size:12px;color:#5a5047;margin:10px 0 0;font-style:normal;text-align:center}' +
    '.wps .err{color:#8a1f17;font-size:14px;margin:4px 0 0;min-height:1em;font-style:normal}' +
    '.wps .x{position:absolute;top:8px;right:10px;background:none;border:0;font-size:26px;line-height:1;color:#1b1712;cursor:pointer;padding:4px 8px}' +
    '.wps .hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}';

  var open_ = null;
  function open(opts) {
    opts = opts || {};
    if (open_) return open_;
    if (!document.getElementById('wps-css')) { var s = document.createElement('style'); s.id = 'wps-css'; s.textContent = css; document.head.appendChild(s); }
    var back = document.createElement('div'); back.className = 'wps-back';
    var gate = !!opts.gate;
    back.innerHTML =
      '<form class="wps" novalidate role="dialog" aria-modal="true" aria-labelledby="wps-t">' +
      (gate ? '' : '<button type="button" class="x" aria-label="Close">×</button>') +
      '<div class="mast" id="wps-t"><b>Gar</b>ezette</div>' +
      '<div class="kick">' + (gate ? 'Keep reading, it\'s free' : 'Get the paper') + '</div>' +
      '<p>' + (gate ? 'You\'ve read the first ' + FREE_PAGES + ' pages. Tell us who you are to read the rest.' : 'Sign up and pick the papers you want.') + '</p>' +
      '<label class="f">Preferred name<input type="text" name="name" autocomplete="given-name" required maxlength="80"></label>' +
      '<label class="f">Email<input type="email" name="email" autocomplete="email" required maxlength="160"></label>' +
      '<fieldset><legend>Send me (optional)</legend>' +
      '<label class="opt"><input type="checkbox" name="daily"><span>The Daily Garezette<small>Every morning.</small></span></label>' +
      '<label class="opt"><input type="checkbox" name="sunday"><span>The Sunday Weekly<small>The week in one issue, every Sunday.</small></span></label>' +
      '<label class="opt"><input type="checkbox" name="press"><span>Papers from the WiNK Press<small>Other papers WiNK makes for clients, when the client approves.</small></span></label>' +
      '<div class="sub" hidden>' +
      '<label class="opt"><input type="checkbox" name="press_business" checked><span>Business papers</span></label>' +
      '<label class="opt"><input type="checkbox" name="press_personal" checked><span>Personal papers</span></label>' +
      '</div></fieldset>' +
      '<div class="hp" aria-hidden="true"><label>Leave empty<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
      '<div class="err" role="alert"></div>' +
      '<button class="go" type="submit">' + (gate ? 'Keep reading' : 'Sign me up') + '</button>' +
      '<p class="fine">You only get what you tick. Unsubscribe anytime.</p>' +
      '</form>';
    document.body.appendChild(back);
    requestAnimationFrame(function () { back.classList.add('on'); });
    var f = back.querySelector('form'), nm = f.querySelector('[name=name]'), err = back.querySelector('.err'), sub = back.querySelector('.sub');
    f.press.addEventListener('change', function () { sub.hidden = !f.press.checked; });
    var resolveFn;
    var p = new Promise(function (res) { resolveFn = res; });
    function close(ok) { back.classList.remove('on'); setTimeout(function () { back.remove(); }, 350); open_ = null; resolveFn(ok); }
    var x = back.querySelector('.x'); if (x) x.addEventListener('click', function () { close(false); });
    back.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !gate) close(false); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = nm.value.trim(), email = f.email.value.trim();
      if (!name) { err.textContent = 'Please add the name you go by.'; nm.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'That email doesn\'t look right.'; f.email.focus(); return; }
      if (f.website.value) { close(true); return; } // bot
      var rec = {
        name: name, email: email,
        daily: f.daily.checked ? 'yes' : '', sunday: f.sunday.checked ? 'yes' : '',
        press_business: f.press.checked && f.press_business.checked ? 'yes' : '',
        press_personal: f.press.checked && f.press_personal.checked ? 'yes' : '',
        source: opts.source || location.pathname, signed_up: new Date().toISOString()
      };
      store(KEY, { name: name, email: email, at: rec.signed_up });
      send(rec);
      f.innerHTML = '<div class="mast"><b>Gar</b>ezette</div><div class="kick">You\'re on the list</div><p>Thanks, ' + name.replace(/[<>&"]/g, '') + '.' + (gate ? ' Enjoy the rest of the paper.' : '') + '</p>';
      setTimeout(function () { close(true); }, gate ? 1200 : 2200);
    });
    setTimeout(function () { nm.focus(); }, 50);
    open_ = p;
    return p;
  }

  function allow(pageNumber, opts) {
    if (pageNumber <= FREE_PAGES || signedUp()) return true;
    opts = opts || {}; opts.gate = true;
    var p = open(opts);
    if (opts.onAllowed) p.then(function (ok) { if (ok) opts.onAllowed(); });
    return false;
  }

  window.WinkSignup = { open: open, allow: allow, signedUp: signedUp, FREE_PAGES: FREE_PAGES };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', flush); else flush();
})();
