/* بوابة الدخول الموحّدة
   كل الصفحات المحمية تُفتح من صفحة الدخول login.html. إذا فُتحت الصفحة بدون جلسة تُحوَّل لصفحة الدخول،
   وإذا كانت هناك جلسة تُفتح مباشرة دون إظهار شاشة الدخول القديمة. الجلسة خاصة بهذا التبويب فقط
   (sessionStorage) وتنتهي بتسجيل الخروج أو بإغلاق التبويب. */
(function () {
  var KEY = 'mk_sess', MAX = 12 * 60 * 60 * 1000;
  function get() { try { var s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); return s && Date.now() - (s.t || 0) < MAX ? s : null; } catch (e) { return null; } }
  function clear() { try { sessionStorage.removeItem(KEY); } catch (e) {} }
  function page() { return (location.pathname.split('/').pop() || 'index.html'); }
  function toLogin(q, replace) { var u = 'login.html' + (q ? '?' + q : ''); if (replace === false) location.href = u; else location.replace(u); }
  var embed = /[?&]embed=1/.test(location.search);

  var css = document.createElement('style');
  css.textContent = 'html.mk-gate body{visibility:hidden}' +
    'html.mk-gate::before{content:"";position:fixed;inset:0;z-index:2147483646;background:#F6F3FB}' +
    'html.mk-gate::after{content:"";position:fixed;z-index:2147483647;top:50%;left:50%;width:42px;height:42px;margin:-21px 0 0 -21px;border-radius:50%;border:4px solid #E4DAF3;border-top-color:#6B4C9A;animation:mkgs .8s linear infinite}' +
    '@keyframes mkgs{to{transform:rotate(360deg)}}';
  (document.head || document.documentElement).appendChild(css);

  var AG = { get: get, clear: clear, embed: embed, current: null, tab: 'student', q: '' };

  /* o = { kind:'student'|'teacher'|'lead', role?, prog?, tab, run(cred), ok():bool, fail():bool } */
  AG.guard = function (o) {
    if (embed) return;
    AG.tab = o.tab;
    var q = 'tab=' + o.tab + (o.prog ? '&prog=' + o.prog : '') + '&to=' + encodeURIComponent(page() + location.hash);
    AG.q = q;
    var c = get();
    if (!c || c.kind !== o.kind || (o.role && c.role !== o.role) || (o.prog && c.prog !== o.prog)) {
      // الوصول المباشر من الرابط القديم للقيادات: لا نخلط بين الحسابات
      document.documentElement.classList.add('mk-gate');
      toLogin(q);
      return;
    }
    AG.current = c;
    document.documentElement.classList.add('mk-gate');
    var done = false;
    function finish(ok) {
      if (done) return; done = true;
      if (ok) { document.documentElement.classList.remove('mk-gate'); try { c.t = Date.now(); sessionStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {} }
      else { clear(); toLogin(q + '&err=1'); }
    }
    function start() {
      try { o.run(c); } catch (e) { return finish(false); }
      var t0 = Date.now();
      (function poll() {
        var ok = false, bad = false;
        try { ok = !!o.ok(); } catch (e) {}
        if (!ok) { try { bad = o.fail ? !!o.fail() : false; } catch (e) {} }
        if (ok) return finish(true);
        if (bad || Date.now() - t0 > 15000) return finish(false);
        setTimeout(poll, 120);
      })();
    }
    if (document.readyState === 'complete') setTimeout(start, 30);
    else window.addEventListener('load', function () { setTimeout(start, 30); });
  };

  AG.logout = function () {
    clear();
    var c = AG.current || {}, q = 'out=1&tab=' + AG.tab + (c.prog ? '&prog=' + c.prog : '');
    toLogin(q, false);
  };
  // يغلّف دوال الخروج الموجودة في الصفحة لتعود لصفحة الدخول الموحّدة
  AG.hookLogout = function (names) {
    if (embed) return;
    var wrap = function () {
      names.forEach(function (n) {
        var f = window[n]; if (typeof f !== 'function' || f.__mk) return;
        var g = function () { try { f.apply(this, arguments); } catch (e) {} AG.logout(); };
        g.__mk = 1; window[n] = g;
      });
    };
    if (document.readyState === 'complete') wrap(); else window.addEventListener('load', wrap);
  };
  // صفحات لا تُفتح إلا من داخل بوابة أخرى (مثل لوحة مشرف البرنامج)
  AG.onlyEmbedded = function (target) { if (!embed) { document.documentElement.classList.add('mk-gate'); location.replace(target); } };
  // يستخدمه index وغيره لفتح صفحة الدخول
  AG.open = function (tab) { location.href = 'login.html' + (tab ? '?tab=' + tab : ''); };
  window.AuthGate = AG;
})();
