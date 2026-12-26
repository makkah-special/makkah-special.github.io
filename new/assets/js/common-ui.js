/* ============================================================
   منصة مَعَاك — سكربت الواجهة الموحدة
   - يضيف شريط الوزارة الموحد للصفحات التي لا تحتويه
   - زر العودة للأعلى
   - فتح الروابط الخارجية في نافذة جديدة بأمان
   ============================================================ */
(function () {
  'use strict';
  if (window.__MK_COMMON_UI__) return;
  window.__MK_COMMON_UI__ = true;

  var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();

  function addTopbar() {
    // الصفحات التي فيها شريط الوزارة أصلاً لا نكرره
    if (document.querySelector('.topbar-inner, .topbar-gov, .mk-topbar')) return;
    if (/^portfolio-/.test(page)) return;
    var bar = document.createElement('div');
    bar.className = 'mk-topbar';
    bar.setAttribute('role', 'banner');
    var hasHome = document.querySelector('a[href="index.html"], a[href="./"], a[href="./index.html"]');
    var home = (page === 'index.html' || hasHome) ? '' : '<a class="mk-topbar-home" href="index.html">🏠 الرئيسية</a>';
    bar.innerHTML =
      '<div class="mk-topbar-inner">' +
        '<div class="mk-topbar-row">' +
          '<div class="mk-topbar-gov">' +
            '<a href="https://www.moe.gov.sa/" target="_blank" rel="noopener"><img src="moe-logo.png" alt="وزارة التعليم"></a>' +
            '<span>المملكة العربية السعودية — وزارة التعليم</span>' +
          '</div>' +
          home +
        '</div>' +
        '<div class="mk-topbar-dept">الإدارة العامة للتعليم بمحافظة جدة <i>›</i> الشؤون التعليمية <i>›</i> إدارة تنمية القدرات <i>›</i> قسم ذوي الإعاقة</div>' +
      '</div>';
    document.body.insertBefore(bar, document.body.firstChild);
  }

  function addBackTop() {
    if (document.querySelector('.mk-backtop, #backToTop')) return;
    var btn = document.createElement('button');
    btn.className = 'mk-backtop';
    btn.type = 'button';
    btn.title = 'العودة للأعلى';
    btn.setAttribute('aria-label', 'العودة للأعلى');
    btn.textContent = '↑';
    document.body.appendChild(btn);
    btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    var toggle = function () { btn.classList.toggle('show', window.scrollY > 450); };
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();
  }

  function markExternal() {
    document.querySelectorAll('a[href^="http"]').forEach(function (a) {
      if (a.hostname && a.hostname !== location.hostname) {
        a.setAttribute('target', '_blank');
        a.setAttribute('rel', 'noopener');
      }
    });
  }

  function init() { addTopbar(); addBackTop(); markExternal(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
