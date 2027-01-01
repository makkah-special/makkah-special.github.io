/* الدعم الفني ← «📚 توزيع المنهج»: إعداد توزيع المنهج الفصلي للمعلمين الذين لم يُدخلوا توزيعاً (يسير والدمج) */
(function () {
  'use strict';
  var T = [
    ['h.kubaishi', 'yaseer', 'حسين منصور الكبيشي'], ['saad.z', 'yaseer', 'سعد سالم الزهراني'], ['r.malki', 'yaseer', 'رامي المالكي'],
    ['a.ghamdi', 'dumaj', 'علي سعيد الغامدي'], ['m.suhayymi', 'dumaj', 'محمد أحمد السهيمي'], ['a.malki', 'dumaj', 'علي محمد المالكي'],
    ['z.qarni', 'dumaj', 'زين العابدين القرني'], ['h.ulyani', 'dumaj', 'حسن علي العلياني']
  ];
  var TTK = { 'z.qarni': 'alqarni', 'h.ulyani': 'alyani', 'a.ghamdi': 'alghamdi', 'm.suhayymi': 'suhaimy', 'a.malki': 'almalki' };
  var DJG = { 'أول متوسط': '1', 'ثاني متوسط': '2', 'ثالث متوسط': '3' };
  var ST = { rows: [], loaded: false };
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s) { return document.querySelector(s); }
  async function getJ(p) { try { return await MAAK.json('get', { path: p }); } catch (e) { return null; } }
  async function tt(key) { try { var r = await MAAK.json('db', { method: 'GET', table: 'teacher_portfolios', query: 'teacher_key=eq.' + encodeURIComponent(key) + '&select=data' }); return (Array.isArray(r) && r[0] && r[0].data) || null; } catch (e) { return null; } }
  function subjN(cur) { return (cur && cur.activeSubjects || []).filter(function (k) { var s = (cur.subjects || {})[k] || {}; return ['weeks', 'weeks1', 'weeks2'].some(function (w) { return (s[w] || []).some(function (x) { return x && String(x.topic || '').trim(); }); }); }).length; }
  function subjTxt(cur) { var n = subjN(cur); return n === 1 ? 'مادة واحدة' : n === 2 ? 'مادتان' : n + ' مواد'; }
  function filled(cur) { var n = 0; (cur && cur.activeSubjects || []).forEach(function (k) { var s = (cur.subjects || {})[k] || {}; ['weeks', 'weeks1', 'weeks2'].forEach(function (w) { (s[w] || []).forEach(function (x) { if (x && String(x.topic || '').trim()) n++; }); }); }); return n; }
  function subjKey(name) { var D = window.DUMAJ, n = String(name || ''); if (!n) return ''; var ks = D.ORDER.filter(function (k) { var a = D.SUBJ[k].name; return a === n || a.indexOf(n) >= 0 || n.indexOf(a) >= 0 || a.split(' ')[0] === n.split(' ')[0]; }); return ks[0] || ''; }

  async function planFor(u, prog, ctx) {
    if (prog === 'yaseer') {
      var pins = Object.keys(ctx.asg.yaseer || {}).filter(function (p) { return ctx.asg.yaseer[p] === u; }), lv = {};
      var ds = await Promise.all(pins.map(function (p) { return getJ('yaseer/data/student-' + p + '.json'); }));
      ds.forEach(function (d) { var l = d && String(d.level || '').match(/[123]/); if (l) lv[l[0]] = 1; });
      var L = Object.keys(lv).sort();
      return { levels: L.length ? L : ['1', '2', '3'], why: L.length ? 'حسب مستويات طلابه (' + L.map(function (x) { return CURRGEN.LV[x]; }).join('، ') + ')' : 'المستويات الثلاثة (لم تُحدَّد مستويات طلابه بعد)' };
    }
    var D = window.DUMAJ, role = D.roleOf(u);
    if (role.type === 'class' && role.grade) return { plan: D.CLASS_SUBJ.map(function (k) { return { g: role.grade, k: k }; }), why: 'معلم فصل ' + CURRGEN.GR[role.grade] + ' — لغتي والرياضيات' };
    var key = TTK[u], P = [], seen = {};
    Object.keys(DJG).forEach(function (gn) { var g = ctx.tt[gn]; if (!g) return; Object.keys(g).forEach(function (day) { Object.keys(g[day] || {}).forEach(function (n) { var c = g[day][n]; (c && Array.isArray(c.list) ? c.list : [c]).forEach(function (x) { if (!x || x.teacher !== key || x.type !== 'lesson') return; var k = subjKey(x.subject); if (k && D.CLASS_SUBJ.indexOf(k) < 0 && !seen[DJG[gn] + k]) { seen[DJG[gn] + k] = 1; P.push({ g: DJG[gn], k: k }); } }); }); }); });
    if (P.length) { P.sort(function (a, b) { return a.g.localeCompare(b.g) || D.ORDER.indexOf(a.k) - D.ORDER.indexOf(b.k); }); return { plan: P, why: 'حسب حصصه في الجدول الدراسي' }; }
    var all = []; ['1', '2', '3'].forEach(function (g) { D.ROAM_SUBJ.forEach(function (k) { all.push({ g: g, k: k }); }); });
    return { plan: all, why: 'كل مواد المتجولين للصفوف الثلاثة (لم تُحدَّد حصصه في الجدول)' };
  }
  function build(r) {
    var c = r.prog === 'yaseer' ? CURRGEN.yaseer(r.p.levels) : CURRGEN.dumaj(r.p.plan);
    c.meta = { date: new Date().toISOString(), teacher: 'مُعدّ من منهج البرنامج — قابل للتعديل من المعلم', prepared: true };
    return c;
  }
  async function load() {
    var box = $('#curOut'); box.innerHTML = '⏳ جارٍ فحص توزيع المنهج لكل معلم…';
    // أي معلم جديد في حسابات الموظفين يُضاف للقائمة تلقائياً
    try { var dir = await MAAK.json('staff_dir'); (dir.staff || []).forEach(function (s) { if ((s.roles || []).indexOf('teacher') < 0) return; var pg = (s.programs || []).filter(function (p) { return p === 'dumaj' || p === 'yaseer'; })[0]; if (!pg) return; var ex = T.filter(function (t) { return t[0] === s.u; })[0]; if (ex) ex[2] = s.name; else T.push([s.u, pg, s.name]); }); } catch (e) {}
    var ctx = { asg: (await getJ('teacher-assignments.json')) || {}, tt: {} };
    var g = await Promise.all(Object.keys(DJG).map(function (x) { return tt('dumaj_timetable_' + x); })); Object.keys(DJG).forEach(function (x, i) { ctx.tt[x] = g[i]; });
    ST.rows = await Promise.all(T.map(async function (t) { var cur = await getJ('curriculum/' + t[1] + '/' + t[0] + '.json'); return { u: t[0], prog: t[1], name: t[2], cur: cur, n: filled(cur), p: await planFor(t[0], t[1], ctx) }; }));
    ST.loaded = true; draw();
  }
  function draw() {
    var box = $('#curOut'), empty = ST.rows.filter(function (r) { return !r.n; });
    box.innerHTML = '<table><tr><th>المعلم</th><th>البرنامج</th><th>التوزيع الحالي</th><th>ما سيُعدّ</th><th class="noprint"></th></tr>' + ST.rows.map(function (r) {
      var cnt = r.prog === 'yaseer' ? r.p.levels.length * 2 : r.p.plan.length;
      return '<tr><td><b>' + E(r.name) + '</b></td><td>' + (r.prog === 'yaseer' ? 'يسير' : 'الدمج') + '</td><td>' + (r.n ? '<span class="chip ok">✅ مُدخل (' + subjTxt(r.cur) + ')</span>' + (r.cur && r.cur.meta && r.cur.meta.prepared ? ' <span class="chip">مُعدّ من المنصة</span>' : '') : '<span class="chip w">— لا يوجد</span>') + '</td><td style="font-size:.85rem">' + cnt + ' جدول — ' + E(r.p.why) + '</td><td class="noprint"><button class="btn ' + (r.n ? 'l' : 'g') + '" data-cg="' + r.u + '">' + (r.n ? '↻ إعادة الإعداد' : '✨ إعداد') + '</button></td></tr>';
    }).join('') + '</table>' +
      '<div class="row noprint" style="margin-top:12px">' + (empty.length ? '<button class="btn g" id="cgAll">✨ إعداد التوزيع لـ ' + empty.length + ' معلم ليس لديهم توزيع</button>' : '<span class="chip ok">✅ كل المعلمين لديهم توزيع منهج</span>') + '<a class="btn l" href="curriculum-viewer.html" target="_blank">📘 عرض التوزيعات</a></div><div id="cgMsg" style="margin-top:8px;color:var(--mut)"></div>';
  }
  async function save(list) {
    var msg = $('#cgMsg');
    try {
      msg.textContent = '⏳ نسخة احتياطية…'; var id = ''; for (var i = 0; i < 60; i++) { var b = await MAAK.json('backup', id ? { id: id } : {}); id = b.id; if (!b.remaining) break; }
      for (var j = 0; j < list.length; j++) { var r = list[j]; msg.textContent = '⏳ ' + (j + 1) + ' / ' + list.length + ' — ' + r.name; var c = build(r); await MAAK.json('put', { path: 'curriculum/' + r.prog + '/' + r.u + '.json', text: JSON.stringify(c), contentType: 'application/json' }); r.cur = c; r.n = filled(c); }
      draw(); $('#cgMsg').innerHTML = '✅ تم إعداد توزيع المنهج لـ ' + list.map(function (r) { return E(r.name); }).join('، ') + '. يظهر للمعلم في «توزيع المنهج» بالفصلين، ويقدر يعدّله ويطبع كل فصل لوحده.';
    } catch (e) { msg.textContent = '❌ ' + (e && e.message || 'تعذر الحفظ'); }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button'); if (!b) return;
    if (b.dataset.t === 'cur' && !ST.loaded) return load();
    if (b.id === 'cgAll') { var L = ST.rows.filter(function (r) { return !r.n; }); if (confirm('إعداد توزيع المنهج لـ ' + L.length + ' معلم؟ لن يُمس توزيع أي معلم أدخله بنفسه.')) save(L); return; }
    if (b.dataset.cg) { var r = ST.rows.filter(function (x) { return x.u === b.dataset.cg; })[0]; if (!r) return; if (r.n && !confirm('عند ' + r.name + ' توزيع مُدخل (' + subjTxt(r.cur) + '). إعادة الإعداد تستبدله بتوزيع المنصة — متأكد؟')) return; save([r]); }
  });
})();
