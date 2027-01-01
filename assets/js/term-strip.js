/* شريط «وين وصلنا»: رقم الأسبوع الدراسي، والأيام الباقية على الاختبارات والإجازة القادمة، وتنبيه إذا الأسبوع القادم فيه إجازة.
   يعتمد على assets/js/school-calendar.js، ويظهر أعلى صفحة المعلم وصفحات القيادات. */
(function () {
  var C = window.SCHOOL_CAL; if (!C) return;
  var AR = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  function p(s) { var a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function diff(a, b) { return Math.round((p(b) - p(a)) / 864e5); }
  function hd(s) { var h = C.hParts(s); return h ? AR(h.d + '/' + h.m) : ''; }
  function inN(n) { return n === 1 ? 'غداً' : n === 2 ? 'بعد يومين' : 'بعد ' + AR(n) + (n <= 10 ? ' أيام' : ' يوماً'); }
  function plus(s, n) { var d = p(s); d.setDate(d.getDate() + n); return iso(d); }
  function status(today) {
    today = today || iso(new Date());
    var T = C.TERMS, term = null, i;
    for (i = 0; i < T.length; i++) if (today >= T[i].start && today <= T[i].end) term = T[i];
    var out = { today: today, items: [] };
    var hol = C.holidayOf(today);
    if (hol || !term) {
      // في إجازة أو بين الفصلين: موعد العودة
      var back = null; for (i = 0; i < 400; i++) { var s = plus(today, i + 1); if (C.isStudyDay(s)) { back = s; break; } }
      out.items.push({ ic: '🌴', t: (hol || 'إجازة') + (back ? ' — العودة ' + DAYS[p(back).getDay()] + ' ' + hd(back) + 'هـ' : '') });
      return out;
    }
    var W = C.weeks(term.n), study = W.filter(function (w) { return w.n; }), total = study.length;
    var cur = null, idx = -1;
    W.forEach(function (w, k) { if (today >= w.from && today <= plus(w.from, 6) && w.n && !cur) { cur = w; idx = k; } });
    if (!cur) W.forEach(function (w, k) { if (!cur && w.n && w.from > today) { cur = w; idx = k; } });
    out.items.push({ ic: '📅', t: term.name + ' · ' + (cur ? 'الأسبوع ' + AR(cur.n) + ' من ' + AR(total) : '') + (cur && cur.exams ? ' (أسبوع الاختبارات)' : ''), main: true });
    if (today < term.exams[0]) { var de = diff(today, term.exams[0]); out.items.push({ ic: '📝', t: 'الاختبارات ' + inN(de) + ' (' + DAYS[p(term.exams[0]).getDay()] + ' ' + hd(term.exams[0]) + ')' }); }
    else if (today <= term.exams[1]) out.items.push({ ic: '📝', t: 'أسبوع الاختبارات — آخر يوم ' + DAYS[p(term.exams[1]).getDay()] + ' ' + hd(term.exams[1]) });
    var nh = null; C.HOLIDAYS.forEach(function (h) { if (!nh && h.from > today) nh = h; });
    if (nh) { var dh = diff(today, nh.from); if (dh <= 60) out.items.push({ ic: '🌴', t: nh.name + ' ' + inN(dh) + ' (' + DAYS[p(nh.from).getDay()] + ' ' + hd(nh.from) + ')' }); }
    // تنبيه: الأسبوع القادم فيه إجازة أو ناقص أيام
    var nx = idx >= 0 ? W[idx + 1] : null;
    if (nx && (!nx.n || nx.holiday)) out.items.push({ ic: '⚠️', t: 'الأسبوع القادم: ' + (!nx.n ? nx.holiday : nx.holiday + ' — ' + AR(nx.days.length) + ' أيام دراسة'), warn: true });
    else if (cur && cur.holiday && today <= cur.to) out.items.push({ ic: '⚠️', t: 'هذا الأسبوع: ' + cur.holiday + ' — ' + AR(cur.days.length) + ' أيام دراسة', warn: true });
    return out;
  }
  var CSS = '.mk-ts{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;background:linear-gradient(135deg,#F4F0FA,#EEF6F8);border:1px solid #E4DCF0;border-radius:14px;padding:9px 14px;margin:0 0 14px;font-family:inherit;font-size:13px;color:#3F2E63;line-height:1.6}' +
    'a.mk-ts{text-decoration:none;cursor:pointer;transition:box-shadow .15s}a.mk-ts:hover{box-shadow:0 4px 14px rgba(63,46,99,.12)}.mk-ts .go{margin-inline-start:auto;font-weight:800;color:#5B3E96;font-size:12.5px}.mk-ts span{white-space:nowrap}.mk-ts .m{font-weight:800;font-size:13.5px}.mk-ts .w{background:#FFF4D6;color:#8A5A00;border-radius:99px;padding:1px 10px;font-weight:700}' +
    '@media(max-width:600px){.mk-ts{font-size:12px;padding:8px 11px;gap:4px 10px}.mk-ts span{white-space:normal}}@media print{.mk-ts{display:none}}';
  function html(st) { return st.items.map(function (x) { return '<span class="' + (x.main ? 'm' : x.warn ? 'w' : '') + '">' + x.ic + ' ' + x.t + '</span>'; }).join(''); }
  function mount() {
    if (document.querySelector('.mk-ts')) return true;
    var a = document.getElementById('main-tabs') || document.getElementById('lh-v');
    if (!a || !a.parentNode || !a.offsetParent) return false;
    if (!document.getElementById('mk-ts-css')) { var s = document.createElement('style'); s.id = 'mk-ts-css'; s.textContent = CSS; document.head.appendChild(s); }
    var el = document.createElement('a'); el.className = 'mk-ts'; el.href = 'calendar.html'; el.title = 'فتح التقويم الدراسي';
    try { el.innerHTML = html(status()) + '<span class="go">📆 التقويم الدراسي ←</span>'; } catch (e) { return true; }
    a.parentNode.insertBefore(el, a); return true;
  }
  window.TermStrip = { status: status, mount: mount };
  var tries = 0, t = setInterval(function () { if (mount() || ++tries > 60) clearInterval(t); }, 500);
})();
