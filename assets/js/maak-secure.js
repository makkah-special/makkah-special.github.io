/* منصة مَعَاك — طبقة الحماية في المتصفح
   كل قراءة أو كتابة لبيانات Supabase (التخزين والجداول) تُحوَّل إلى بوابة الحماية (الدالة maak)
   مع رمز جلسة المستخدم. الخادم هو من يقرر الصلاحية، فلا تكفي معرفة رابط الملف للوصول إليه.
   يُحمَّل هذا الملف أول شيء في كل صفحة. */
/* السنة الهجرية الحالية: مصدر واحد لكل عناوين «العام الدراسي» و«©»، فتتحدث لحالها كل سنة.
   العناصر اللي فيها data-mk-year تتعبّى تلقائياً ("ar" = أرقام عربية). */
(function () {
  var y = 1448;
  try { var t = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { year: 'numeric' }).format(new Date()); var m = t.match(/\d{4}/); if (m) y = +m[0]; } catch (e) {}
  window.MK_YEAR = y;
  window.MK_YEAR_AR = String(y).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
  function fill() { var l = document.querySelectorAll('[data-mk-year]'); for (var i = 0; i < l.length; i++) l[i].textContent = l[i].getAttribute('data-mk-year') === 'ar' ? window.MK_YEAR_AR : window.MK_YEAR; }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fill); else fill();
  window.MK_fillYear = fill;
})();
/* رسائل التنبيه: بدل نافذة المتصفح الرمادية، رسالة أنيقة أعلى الصفحة تختفي لحالها (وتُغلق بالضغط). */
(function () {
  try {
    window._nativeAlert = window.alert;
    var box = null;
    function host() {
      if (box && document.body.contains(box)) return box;
      var st = document.createElement('style');
      st.textContent = '#mk-alerts{position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:2147483000;display:flex;flex-direction:column;gap:8px;width:min(440px,calc(100vw - 24px));pointer-events:none;direction:rtl}' +
        '.mk-al{pointer-events:auto;background:#2B1D47;color:#fff;border-radius:14px;padding:12px 16px 12px 40px;box-shadow:0 10px 30px rgba(20,10,40,.35);font:600 14.5px/1.7 Tajawal,Cairo,system-ui,sans-serif;white-space:pre-line;position:relative;cursor:pointer;animation:mkAlIn .22s ease-out}' +
        '.mk-al.err{background:#8A1C2B}.mk-al.warn{background:#7A4B00}.mk-al.ok{background:#14532D}' +
        '.mk-al b.x{position:absolute;left:12px;top:10px;font-size:16px;opacity:.75}' +
        '@keyframes mkAlIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}@media print{#mk-alerts{display:none}}';
      document.head.appendChild(st);
      box = document.createElement('div'); box.id = 'mk-alerts'; box.setAttribute('role', 'alert'); box.setAttribute('aria-live', 'assertive');
      document.body.appendChild(box); return box;
    }
    window.alert = function (m) {
      try {
        if (!document.body) return window._nativeAlert(m);
        var t = String(m == null ? '' : m), el = document.createElement('div');
        el.className = 'mk-al' + (/^\s*(❌|⛔)/.test(t) ? ' err' : /^\s*⚠️/.test(t) ? ' warn' : /^\s*✅/.test(t) ? ' ok' : '');
        el.textContent = t; var x = document.createElement('b'); x.className = 'x'; x.textContent = '✕'; el.appendChild(x);
        var h = host(); h.appendChild(el); while (h.children.length > 3) h.removeChild(h.firstChild);
        var kill = function () { if (el.parentNode) el.parentNode.removeChild(el); };
        el.onclick = kill; setTimeout(kill, Math.min(12000, 4000 + t.length * 60));
      } catch (e) { try { window._nativeAlert(m); } catch (e2) {} }
    };
  } catch (e) {}
})();
/* طباعة موحّدة: كل نافذة طباعة تُفتح فارغة تأخذ قواعد أساسية — طباعة الألوان والخلفيات كما تظهر،
   وعدم قصّ صف جدول أو صورة بين صفحتين، وتكرار رأس الجدول في كل صفحة. */
(function () {
  try {
    var _open = window.open;
    var CSS = '<style id="mk-print-base">*{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}' +
      '@media print{html,body{min-height:0!important}tr,img,svg{break-inside:avoid;page-break-inside:avoid}thead{display:table-header-group}h1,h2,h3,h4{break-after:avoid;page-break-after:avoid}}</style>';
    window.open = function (u) {
      var w = _open.apply(window, arguments);
      try {
        if (w && (!u || u === 'about:blank')) {
          var d = w.document, wr = d.write, done = false;
          d.write = function (h) {
            if (!done && typeof h === 'string' && /<head[^>]*>/i.test(h)) { h = h.replace(/<head([^>]*)>/i, '<head$1>' + CSS); done = true; }
            return wr.apply(d, arguments.length > 1 ? [h].concat([].slice.call(arguments, 1)) : [h]);
          };
        }
      } catch (e) {}
      return w;
    };
  } catch (e) {}
})();
(function () {
  var SB = 'https://pyrxwqgapwjwhiskowhk.supabase.co';
  var FN = SB + '/functions/v1/maak';
  var BUCKET = 'reports';
  var KEY = 'mk_sess';
  var origFetch = window.fetch.bind(window);

  function sess() { try { var s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); return s && s.token && (!s.exp || s.exp * 1000 > Date.now()) ? s : null; } catch (e) { return null; } }
  function token() { var s = sess(); return s ? s.token : ''; }
  function relogin() {
    try { sessionStorage.removeItem(KEY); } catch (e) {}
    if (!/login\.html/.test(location.pathname) && !/[?&]embed=1/.test(location.search)) location.replace('login.html?exp=1');
  }

  // قراءة نفس الملف مرتين في نفس اللحظة = طلب واحد للسيرفر (كل طرف ياخذ نسخة من الرد)
  var inflight = {};
  function call(action, data) {
    if (action === 'get' && data && data.path && Object.keys(data).length === 1) {
      var k = token() + '|' + data.path;
      if (!inflight[k]) { inflight[k] = call0(action, data); var done = function () { delete inflight[k]; }; inflight[k].then(done, done); }
      return inflight[k].then(function (r) { return r.clone(); });
    }
    return call0(action, data);
  }
  async function call0(action, data) {
    var h = { 'Content-Type': 'application/json' }, t = token();
    if (t) h['x-maak-token'] = t;
    var r = await origFetch(FN, { method: 'POST', headers: h, body: JSON.stringify(Object.assign({ action: action }, data || {})) });
    if (r.status === 401) { var c = r.clone(); try { var j = await c.json(); if (j && j.relogin) relogin(); } catch (e) {} }
    return r;
  }
  async function callJSON(action, data) {
    var r = await call(action, data), j = null;
    try { j = await r.json(); } catch (e) {}
    if (!r.ok) { var err = new Error((j && j.error) || ('خطأ ' + r.status)); err.status = r.status; err.data = j; throw err; }
    return j;
  }

  // ---------------------------------------------------------------- تحليل روابط Supabase
  function parse(url) {
    var u; try { u = new URL(url, location.href); } catch (e) { return null; }
    if (u.origin !== SB) return null;
    var p = decodeURIComponent(u.pathname), m;
    if ((m = p.match(/^\/storage\/v1\/object\/list\/([^/]+)\/?(.*)$/))) return { kind: 'list', bucket: m[1], path: m[2] };
    if ((m = p.match(/^\/storage\/v1\/object\/sign\/([^/]+)\/(.+)$/))) return { kind: 'sign', bucket: m[1], path: m[2], q: u.search };
    if ((m = p.match(/^\/storage\/v1\/object\/upload\/sign\/([^/]+)\/(.+)$/))) return { kind: 'upsign', bucket: m[1], path: m[2], q: u.search };
    if ((m = p.match(/^\/storage\/v1\/object\/(copy|move)$/))) return { kind: m[1] };
    if ((m = p.match(/^\/storage\/v1\/object\/(?:public\/|authenticated\/)?([^/]+)\/?(.*)$/))) return { kind: 'obj', bucket: m[1], path: m[2] };
    if ((m = p.match(/^\/rest\/v1\/([a-z_]+)$/))) return { kind: 'db', table: m[1], query: u.search.replace(/^\?/, '') };
    if (/^\/functions\//.test(p)) return null;
    return { kind: 'other' };
  }
  function isStorageUrl(url) { var p = parse(url); return !!(p && p.kind === 'obj' && p.bucket === BUCKET && p.path); }

  function b64(buf) { var s = '', a = new Uint8Array(buf), n = 0x8000; for (var i = 0; i < a.length; i += n) s += String.fromCharCode.apply(null, a.subarray(i, i + n)); return btoa(s); }
  async function bodyOf(body, ct) {
    if (body == null) return { text: '' };
    if (typeof body === 'string') return { text: body, contentType: ct };
    if (body instanceof URLSearchParams) return { text: body.toString(), contentType: ct };
    if (typeof FormData !== 'undefined' && body instanceof FormData) {
      var f = null; body.forEach(function (v) { if (!f && v instanceof Blob) f = v; });
      if (f) return bodyOf(f, ct || f.type);
      return { text: '' };
    }
    if (body instanceof Blob) {
      var type = ct || body.type || '';
      if (/json|text/.test(type)) return { text: await body.text(), contentType: type };
      return { blob: body, contentType: type || 'application/octet-stream' };
    }
    if (body instanceof ArrayBuffer || ArrayBuffer.isView(body)) return { blob: new Blob([body]), contentType: ct || 'application/octet-stream' };
    return { text: String(body), contentType: ct };
  }
  function hdr(init, name) {
    var h = init && init.headers; if (!h) return '';
    if (typeof Headers !== 'undefined' && h instanceof Headers) return h.get(name) || '';
    for (var k in h) if (k.toLowerCase() === name.toLowerCase()) return h[k];
    return '';
  }

  async function putObject(path, init) {
    var b = await bodyOf(init.body, hdr(init, 'content-type'));
    if (b.blob) {
      if (b.blob.size > 1024 * 1024) {
        // الملفات الكبيرة ترفع مباشرة برابط رفع مؤقت يصدره الخادم بعد التحقق من الصلاحية
        var j = await callJSON('upload_url', { path: path });
        return origFetch(j.url, { method: 'PUT', headers: { 'Content-Type': b.contentType, 'x-upsert': 'true' }, body: b.blob });
      }
      return call('put', { path: path, base64: b64(await b.blob.arrayBuffer()), contentType: b.contentType });
    }
    return call('put', { path: path, text: b.text, contentType: b.contentType || (path.endsWith('.json') ? 'application/json' : 'text/plain') });
  }

  // ---------------------------------------------------------------- اعتراض fetch
  window.fetch = async function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || String(input);
    var p = parse(url);
    if (!p || p.kind === 'other') return origFetch(input, init);
    init = init || {};
    if (typeof input !== 'string' && input instanceof Request && !init.method) init = { method: input.method, headers: input.headers, body: input.method === 'GET' || input.method === 'HEAD' ? undefined : await input.clone().blob() };
    var method = String(init.method || 'GET').toUpperCase();
    try {
      if (p.kind === 'db') {
        var body = null; if (init.body != null) { var t = (await bodyOf(init.body)).text; try { body = JSON.parse(t); } catch (e) { body = t; } }
        return await call('db', { table: p.table, method: method, query: p.query, body: body, prefer: hdr(init, 'prefer') || undefined });
      }
      if (p.kind === 'list') {
        var o = {}; try { o = JSON.parse((await bodyOf(init.body)).text || '{}'); } catch (e) {}
        var pre = o.prefix != null ? o.prefix : p.path; delete o.prefix;
        return await call('list', { prefix: (p.path && o.prefix == null && pre === p.path) ? p.path : pre, options: o });
      }
      if (p.kind === 'sign') {
        var r = await call('sign', { path: p.path }); if (!r.ok) return r;
        var j2 = await r.json();
        return new Response(JSON.stringify({ signedURL: j2.url.replace(SB + '/storage/v1', ''), signedUrl: j2.url }), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      if (p.kind === 'copy' || p.kind === 'move') {
        var cj = {}; try { cj = JSON.parse((await bodyOf(init.body)).text || '{}'); } catch (e) {}
        var src = await call('get', { path: cj.sourceKey }); if (!src.ok) return src;
        var blob = await src.blob();
        var put = await putObject(cj.destinationKey, { body: blob, headers: { 'content-type': blob.type } });
        if (put.ok && p.kind === 'move') await call('delete', { paths: [cj.sourceKey] });
        return put;
      }
      if (p.kind === 'obj') {
        if (p.bucket !== BUCKET) return origFetch(input, init);
        if (!p.path && method === 'DELETE') {
          var dj = {}; try { dj = JSON.parse((await bodyOf(init.body)).text || '{}'); } catch (e) {}
          return await call('delete', { paths: dj.prefixes || [] });
        }
        if (method === 'GET') return await call('get', { path: p.path });
        if (method === 'HEAD') { var hr = await call('head', { path: p.path }); return new Response(null, { status: hr.status }); }
        if (method === 'DELETE') return await call('delete', { paths: [p.path] });
        if (method === 'POST' || method === 'PUT') return await putObject(p.path, init);
      }
      return origFetch(input, init);
    } catch (e) {
      return new Response(JSON.stringify({ error: e.message || 'تعذر الاتصال' }), { status: e.status || 503, headers: { 'Content-Type': 'application/json' } });
    }
  };

  // ---------------------------------------------------------------- الصور والملفات المعروضة مباشرة بروابطها
  var BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
  var blobs = {};
  async function blobUrl(url) {
    var p = parse(url); if (!p) return null;
    if (blobs[p.path]) return blobs[p.path];
    var r = await call('get', { path: p.path }); if (!r.ok) return null;
    var u = URL.createObjectURL(await r.blob()); blobs[p.path] = u; return u;
  }
  async function signedUrl(url) { var p = parse(url); if (!p) return url; try { var j = await callJSON('sign', { path: p.path }); return j.url; } catch (e) { return null; } }

  var srcDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  function fixImg(img, url) {
    if (!isStorageUrl(url)) return false;
    img.removeAttribute('src'); // بدون صورة مؤقتة حتى لا تنطلق أحداث load/error قبل وصول الصورة الحقيقية
    blobUrl(url).then(function (u) {
      if (u) srcDesc.set.call(img, u);
      else { srcDesc.set.call(img, 'data:,'); } // يطلق onerror كما لو كان الملف غير موجود
    });
    return true;
  }
  Object.defineProperty(HTMLImageElement.prototype, 'src', {
    configurable: true, enumerable: srcDesc.enumerable,
    get: function () { return srcDesc.get.call(this); },
    set: function (v) { if (!fixImg(this, String(v))) srcDesc.set.call(this, v); }
  });
  var setAttr = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (n, v) {
    if (this instanceof HTMLImageElement && String(n).toLowerCase() === 'src' && fixImg(this, String(v))) return;
    return setAttr.call(this, n, v);
  };
  function scan(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('img[src*="/storage/v1/object/"]').forEach(function (img) { fixImg(img, img.getAttribute('src')); });
    root.querySelectorAll('iframe[src*="/storage/v1/object/"],embed[src*="/storage/v1/object/"]').forEach(function (el) {
      var s = el.getAttribute('src'); if (!isStorageUrl(s)) return; setAttr.call(el, 'src', 'about:blank');
      signedUrl(s).then(function (u) { if (u) setAttr.call(el, 'src', u); });
    });
  }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      if (m.type === 'attributes') { var el = m.target; if (el.tagName === 'IMG' && isStorageUrl(el.getAttribute('src'))) fixImg(el, el.getAttribute('src')); else if (/IFRAME|EMBED/.test(el.tagName)) scan(el.parentNode); }
      else m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.tagName === 'IMG') { if (isStorageUrl(n.getAttribute('src'))) fixImg(n, n.getAttribute('src')); } else scan(n); } });
    });
  }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  document.addEventListener('DOMContentLoaded', function () { scan(document); });

  // روابط الملفات (PDF وغيرها) تُفتح برابط مؤقت موقّع
  function openSigned(url, target) {
    var w = window.__mkOpen('', target || '_blank');
    signedUrl(url).then(function (u) { if (!u) { if (w) w.close(); alert('الملف غير متاح أو لا تملك صلاحية فتحه'); return; } if (w) w.location.href = u; else location.href = u; });
    return w;
  }
  window.__mkOpen = window.open.bind(window);
  window.open = function (url, target, f) { if (url && isStorageUrl(String(url))) return openSigned(String(url), target); return window.__mkOpen(url, target, f); };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var href = a.getAttribute('href'); if (!isStorageUrl(href)) return;
    e.preventDefault();
    if (a.hasAttribute('download')) { blobUrl(href).then(function (u) { if (!u) return; var t = document.createElement('a'); t.href = u; t.download = a.getAttribute('download') || ''; document.body.appendChild(t); t.click(); t.remove(); }); return; }
    openSigned(href, a.target || '_blank');
  }, true);

  // ---------------------------------------------------------------- فتح صفحات المنصة المحمية في تبويب جديد
  // التبويب الجديد لا يرث الجلسة (sessionStorage) من روابط target=_blank، فنمرّرها عبر تسليم قصير العمر
  function isProt(u) { try { var x = new URL(u, location.href); return x.origin === location.origin && /(^|\/)(periodic|evidence-gen|team)\.html$/.test(x.pathname); } catch (e) { return false; } }
  function handoff() { var s = sess(); if (!s) return; try { localStorage.setItem('mk_handoff', JSON.stringify({ s: s, at: Date.now() })); setTimeout(function () { try { localStorage.removeItem('mk_handoff'); } catch (e) {} }, 15000); } catch (e) {} }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var href = a.getAttribute('href') || ''; if (!isProt(href)) return;
    if ((a.target || '') !== '_blank' && !e.ctrlKey && !e.metaKey) return;
    e.preventDefault(); handoff(); window.open(new URL(href, location.href).href, '_blank');
  }, true);
  var _open = window.open;
  window.open = function (u) { try { if (u && isProt(String(u))) handoff(); } catch (e) {} return _open.apply(window, arguments); };

  // ---------------------------------------------------------------- واجهة للصفحات
  window.MAAK = {
    secure: true, fn: FN, call: call, json: callJSON, session: sess,
    roles: function () { var s = sess(); return (s && s.user && s.user.roles) || []; },
    can: function () { var r = this.roles(); if (r.indexOf('admin') >= 0) return true; for (var i = 0; i < arguments.length; i++) if (r.indexOf(arguments[i]) >= 0) return true; return false; },
    support: function () { var s = sess(); return !!(s && s.support); },
    relogin: relogin
  };

  // بطاقة تغيير كلمة المرور للموظفين: <div data-mk-pass></div>
  async function changePassword(o, n) {
    var r = await callJSON('change_password', { old: o, new: n });
    if (r && r.token) { try { var x = JSON.parse(sessionStorage.getItem(KEY)); x.token = r.token; sessionStorage.setItem(KEY, JSON.stringify(x)); } catch (e) {} }
    return r;
  }
  window.MAAK.changePassword = changePassword;
  function mountPass(root) {
    (root || document).querySelectorAll('[data-mk-pass]:not([data-mk-done])').forEach(function (el) {
      el.setAttribute('data-mk-done', '1');
      var s = sess();
      var box = 'background:#fff;border:1px solid #e7e0f3;border-radius:14px;padding:18px 20px;margin:12px 0;font-family:Cairo,Tajawal,sans-serif;direction:rtl;text-align:right';
      if (!s || s.kind === 'student' || /[?&]embed=1/.test(location.search)) { el.style.display = 'none'; return; }
      if (s.support) { el.innerHTML = '<div style="' + box + ';color:#92400e;background:#fffbeb;border-color:#fde68a;font-size:.85rem;font-weight:700">🔐 كلمة المرور: أنت في وضع الدعم الفني. لإعادة تعيين كلمة مرور هذا المستخدم استخدم لوحة الدعم ← الحسابات.</div>'; return; }
      var inp = 'width:100%;box-sizing:border-box;padding:10px 12px;border:1.5px solid #ddd3ee;border-radius:10px;font:600 .9rem Cairo,sans-serif;margin-top:4px;background:#faf8fd';
      var lb = 'display:block;font-size:.75rem;font-weight:800;color:#6b5a8a;margin-top:10px';
      el.innerHTML = '<div style="' + box + '">' +
        '<div style="font-weight:900;font-size:1rem;color:#3F2E63">🔐 تغيير كلمة المرور</div>' +
        '<div style="font-size:.78rem;color:#7a7091;margin-top:2px">حسابك: <b dir="ltr">' + String(s.u || '').replace(/[<>&]/g, '') + '</b> — كلمة المرور تعمل من أي جهاز.</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:0 12px;max-width:620px">' +
        '<label style="' + lb + '">كلمة المرور الحالية<input type="password" data-k="o" autocomplete="current-password" style="' + inp + '"></label>' +
        '<label style="' + lb + '">الجديدة (٨ أحرف أو أكثر)<input type="password" data-k="n" autocomplete="new-password" style="' + inp + '"></label>' +
        '<label style="' + lb + '">تأكيد الجديدة<input type="password" data-k="c" autocomplete="new-password" style="' + inp + '"></label></div>' +
        '<div data-k="m" style="font-size:.8rem;font-weight:700;min-height:20px;margin-top:8px"></div>' +
        '<button type="button" data-k="b" style="background:linear-gradient(135deg,#3F2E63,#8B6ABF);color:#fff;border:0;border-radius:10px;padding:10px 22px;font:800 .88rem Cairo,sans-serif;cursor:pointer">حفظ كلمة المرور</button></div>';
      var q = function (k) { return el.querySelector('[data-k="' + k + '"]'); };
      q('b').onclick = async function () {
        var o = q('o').value, n = q('n').value, c = q('c').value, m = q('m');
        var say = function (t, ok) { m.textContent = t; m.style.color = ok ? '#047857' : '#b91c1c'; };
        if (!o || !n) return say('اكتب كلمة المرور الحالية والجديدة');
        if (n.length < 8) return say('كلمة المرور الجديدة لازم تكون ٨ أحرف على الأقل');
        if (n !== c) return say('تأكيد كلمة المرور غير مطابق');
        if (n === o) return say('اختر كلمة مرور مختلفة عن الحالية');
        q('b').disabled = true;
        try { await changePassword(o, n); q('o').value = q('n').value = q('c').value = ''; say('✅ تم تغيير كلمة المرور', true); }
        catch (e) { say('❌ ' + e.message); }
        q('b').disabled = false;
      };
    });
  }
  window.MAAK.mountPass = mountPass;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mountPass(); }); else mountPass();

  // شريط وضع الدعم الفني
  function supportBar() {
    var s = sess(); if (!s || !s.support || /[?&]embed=1/.test(location.search)) return;
    var b = document.createElement('div'); b.className = 'mk-sup-bar';
    if (!document.getElementById('mk-sup-css')) { var st = document.createElement('style'); st.id = 'mk-sup-css'; st.textContent = '@media print{.mk-sup-bar{display:none!important}}'; document.head.appendChild(st); }
    b.style.cssText = 'position:fixed;bottom:14px;left:50%;transform:translateX(-50%);z-index:2147483000;background:#B45309;color:#fff;border-radius:999px;padding:8px 8px 8px 16px;font:800 13px Tajawal,Cairo,sans-serif;direction:rtl;display:flex;gap:10px;align-items:center;box-shadow:0 10px 30px rgba(0,0,0,.3)';
    b.innerHTML = '<span>🛠️ وضع الدعم الفني — تتصفح كـ: ' + String(s.as || s.u || s.p || '').replace(/[<>&]/g, '') + '</span><a href="support.html" style="background:#fff;color:#B45309;text-decoration:none;border-radius:999px;padding:5px 12px">↩ لوحة الدعم</a>';
    document.body.appendChild(b);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', supportBar); else supportBar();
})();
