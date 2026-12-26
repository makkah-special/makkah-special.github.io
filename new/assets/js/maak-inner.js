/* رأس موحّد للصفحات الداخلية: شريط واحد بشعار مَعَاك واسم الصفحة وأزرار الرئيسية والخروج،
   وبطاقة بيضاء لبيانات المستخدم بدل الشريط الداكن الثاني */
(function () {
  function run() {
    if (/[?&]embed=1/.test(location.search)) return;
    var hd = null;
    document.querySelectorAll('body header').forEach(function (h) { if (!hd && h.querySelector('.header-left')) hd = h; });
    if (!hd) return;
    hd.classList.add('mk-head');
    var ic = hd.querySelector('.header-icon');
    if (ic) ic.innerHTML = '<img src="mark.png" alt="مَعَاك">';
    else { var hl = hd.querySelector('.header-left'); if (hl) { var d = document.createElement('div'); d.className = 'header-icon'; d.innerHTML = '<img src="mark.png" alt="مَعَاك">'; hl.insertBefore(d, hl.firstChild); } }
    // مجموعة الأزرار
    var acts = document.createElement('div'); acts.className = 'mk-hacts';
    var home = null;
    Array.prototype.forEach.call(hd.querySelectorAll('a[href="index.html"]'), function (a) { if (!home) home = a; });
    if (home) { home.removeAttribute('style'); home.className = 'mk-hbtn'; home.innerHTML = '<svg viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>الرئيسية'; acts.appendChild(home); }
    var out = document.querySelector('.portal-banner .logout-btn');
    if (out) { out.className = 'mk-hbtn out'; out.innerHTML = '<svg viewBox="0 0 24 24"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3"/><path d="M10 17l-5-5 5-5M5 12h11"/></svg>تسجيل الخروج'; acts.appendChild(out); }
    hd.appendChild(acts);
    document.querySelectorAll('.portal-banner').forEach(function (b) {
      b.classList.add('mk-ucard');
      // عرض البطاقة = عرض محتوى الصفحة تحتها
      var fit = function () { var pb = b.parentNode && b.parentNode.querySelector('.portal-body'); if (!pb || !pb.offsetWidth) return; var cs = getComputedStyle(pb), w = pb.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight); if (w > 200 && innerWidth > 700) b.style.maxWidth = w + 'px'; else b.style.maxWidth = ''; };
      fit(); window.addEventListener('resize', fit); new MutationObserver(fit).observe(b.parentNode, { attributes: true, attributeFilter: ['style'] });
      setTimeout(fit, 400); setTimeout(fit, 1500);
    });
    document.documentElement.classList.add('mk-inner');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
