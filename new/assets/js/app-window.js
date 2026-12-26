/* عند فتح المنصة كتطبيق من الشاشة الرئيسية (بدون متصفح) لا يوجد زر رجوع للنوافذ الجديدة.
   هذا الملف يعرض الخطة والتقارير وأوراق الطباعة داخل نافذة في نفس الصفحة، فيها زر «رجوع» وزر «طباعة». */
(function () {
  var standalone = false;
  try { standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; } catch (e) {}
  if (!standalone) return;
  var CSS = '#mk-ov{position:fixed;inset:0;z-index:2147483000;background:#fff;display:flex;flex-direction:column}' +
    '#mk-ov .bar{flex:none;display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 8px) 12px 8px;background:#2E2148;color:#fff;direction:rtl;font-family:Cairo,Tahoma,sans-serif}' +
    '#mk-ov .bar button{font:800 15px Cairo,Tahoma,sans-serif;border:0;border-radius:10px;padding:9px 16px;cursor:pointer}' +
    '#mk-ov .bk{background:#fff;color:#2E2148}#mk-ov .pr{background:#F2C66D;color:#2E2148;margin-inline-start:auto}' +
    '#mk-ov iframe{flex:1;width:100%;border:0;background:#fff}';
  var stack = [];
  function close() {
    var ov = stack.pop(); if (ov) ov.remove();
    if (!stack.length) document.documentElement.style.overflow = '';
  }
  function open(url) {
    if (!document.getElementById('mk-ov-css')) { var st = document.createElement('style'); st.id = 'mk-ov-css'; st.textContent = CSS; document.head.appendChild(st); }
    var ov = document.createElement('div'); ov.id = 'mk-ov';
    ov.innerHTML = '<div class="bar"><button type="button" class="bk">→ رجوع</button><button type="button" class="pr">🖨️ طباعة / حفظ PDF</button></div>';
    var fr = document.createElement('iframe'); fr.setAttribute('title', 'عرض');
    ov.appendChild(fr); document.body.appendChild(ov); stack.push(ov);
    document.documentElement.style.overflow = 'hidden';
    ov.querySelector('.bk').onclick = function () { try { history.back(); } catch (e) { close(); } };
    ov.querySelector('.pr').onclick = function () { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) {} };
    try { history.pushState({ mkov: stack.length }, ''); } catch (e) {}
    if (url) fr.src = url;
    var w = fr.contentWindow;
    try { w.close = function () { try { history.back(); } catch (e) { close(); } }; } catch (e) {}
    return w;
  }
  window.addEventListener('popstate', function () { if (stack.length) close(); });
  var orig = window.open;
  window.open = function (url, target, features) {
    var u = url == null ? '' : String(url);
    if (u === '' || u === 'about:blank') return open(null);
    // صفحات الموقع تُعرض داخل التطبيق، أما ملفات PDF فيفتحها الجهاز بعارضه الخاص (وفيه زر «تم» للرجوع)
    try { var a = new URL(u, location.href); if (a.origin === location.origin && !/\.pdf($|[?#])/i.test(a.pathname)) return open(a.href); } catch (e) {}
    return orig.call(window, url, target, features);
  };
  // روابط target=_blank داخل الموقع (مثل أوراق الكتابة PDF)
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[target="_blank"]'); if (!a || !a.href) return;
    try { var x = new URL(a.href, location.href); if (x.origin !== location.origin || /\.pdf($|[?#])/i.test(x.pathname)) return; } catch (er) { return; }
    e.preventDefault(); open(a.href);
  }, true);
  window.MK_APPWIN = { open: open, close: close };
})();
