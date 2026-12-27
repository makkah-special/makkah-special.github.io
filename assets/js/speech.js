/* مَعَاك — مساحة عمل معلم اضطرابات النطق واللغة */
(function () {
  'use strict';
  var D = window.SPEECH;
  var SB = 'https://pyrxwqgapwjwhiskowhk.supabase.co';
  var KEY = 'sb_publishable_bfe-B4f-Rag1SR0-PoIb9w_nMfA1Ere';
  var ROOT = 'speech/';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function AR(v) { return String(v).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function today() { return new Date().toLocaleDateString('en-CA'); }
  function pc(a, b) { return b ? Math.round(a * 100 / b) : 0; }
  function hj(d, o) { try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab', o || { day: 'numeric', month: 'long', year: 'numeric' }).format(typeof d === 'string' ? new Date(d + 'T12:00') : d); } catch (e) { return d; } }
  function toast(t) { var x = document.createElement('div'); x.className = 'toast'; x.textContent = t; document.body.appendChild(x); setTimeout(function () { x.style.opacity = '0'; }, 1800); setTimeout(function () { x.remove(); }, 2200); }

  var ses = (window.MAAK && MAAK.session()) || {}, user = ses.user || {};
  var roles = user.roles || [], progs = user.programs || [];
  var CAN = progs.indexOf('speech') >= 0 || roles.indexOf('admin') >= 0;
  var PROG = { general: 'تعليم عام', dumaj: 'الدمج الفكري', yaseer: 'يسير التعليمي' };
  var GRADES = ['الأول المتوسط', 'الثاني المتوسط', 'الثالث المتوسط'];
  var COLORS = ['#7C3AED', '#2563EB', '#0891B2', '#DB2777', '#059669', '#D97706', '#9333EA', '#0F766E', '#B45309', '#4F46E5'];
  var S = { cl: null, docs: {}, view: 'dash', sid: null, ptab: 'info', atab: 'artic', ex: null };

  // ------------------------------------------------------------ التخزين (عبر خادم مَعَاك المحمي)
  function get(p) { return MAAK.json('get', { path: ROOT + p }).catch(function () { return null; }); }
  function put(p, d) {
    if (!CAN) return Promise.resolve(false);
    return fetch(SB + '/storage/v1/object/reports/' + ROOT + p, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', 'x-upsert': 'true' }, body: JSON.stringify(d) })
      .then(function (r) { if (!r.ok) toast('⚠️ تعذّر الحفظ'); return r.ok; }).catch(function () { toast('⚠️ تعذّر الحفظ — تحقق من الاتصال'); return false; });
  }
  var saveT = {};
  function saveCL() { S.cl.updatedAt = new Date().toISOString(); clearTimeout(saveT.cl); saveT.cl = setTimeout(function () { put('caseload.json', S.cl); }, 400); }
  function saveDoc(id) { var d = S.docs[id]; if (!d) return; d.updatedAt = new Date().toISOString(); clearTimeout(saveT[id]); saveT[id] = setTimeout(function () { put('students/st-' + id + '.json', d).then(function (ok) { if (ok) flashSaved(); }); }, 500); }
  function flashSaved() { var b = $('#savedFlag'); if (b) { b.textContent = '✓ تم الحفظ'; b.style.opacity = 1; setTimeout(function () { b.style.opacity = 0; }, 1400); } }
  function doc(id) {
    if (S.docs[id]) return Promise.resolve(S.docs[id]);
    return get('students/st-' + id + '.json').then(function (d) { S.docs[id] = d || newDoc(); return S.docs[id]; });
  }
  function newDoc() { return { history: {}, artic: { items: {} }, fluency: { counts: {}, sec: [] }, voice: { ratings: {}, hx: [] }, lang: { recep: {}, expr: {}, prag: {} }, oral: { items: {}, ddk: {} }, diag: { list: [], recs: [] }, plan: { goals: [] }, sessions: [] }; }
  function stu(id) { return (S.cl.students || []).filter(function (s) { return s.id === id; })[0]; }

  // ------------------------------------------------------------ طلاب افتراضيون للبداية
  function seed() {
    var base = [
      ['طالب افتراضي — أ', 'الأول المتوسط', '١', 'general', ['artic'], 'لثغة راء'],
      ['طالب افتراضي — ب', 'الثاني المتوسط', '٣', 'general', ['fluency'], 'تأتأة'],
      ['طالب افتراضي — ج', 'الأول المتوسط', '٢', 'dumaj', ['expr', 'recep'], 'تأخر لغوي'],
      ['طالب افتراضي — د', 'الثالث المتوسط', '١', 'yaseer', ['artic', 'phon'], 'لثغة سينية'],
      ['طالب افتراضي — هـ', 'الثاني المتوسط', '٢', 'general', ['voice'], 'بحة صوت'],
      ['طالب افتراضي — و', 'الثاني المتوسط', '١', 'dumaj', ['phon', 'expr'], 'اضطراب فونولوجي'],
      ['طالب افتراضي — ز', 'الأول المتوسط', '٤', 'yaseer', ['recep', 'prag'], 'لغة استقبالية']
    ];
    var cl = { students: [], screenings: [], schedule: {}, referrals: [], demo: true, createdAt: new Date().toISOString() };
    var docs = {};
    var day = 864e5, now = Date.now();
    base.forEach(function (b, i) {
      var id = 'd' + (i + 1);
      cl.students.push({ id: id, name: b[0], grade: b[1], cls: b[2], prog: b[3], domains: b[4], status: 'active', freq: i % 3 === 0 ? 3 : 2, demo: true, focus: b[5], createdAt: new Date(now - 40 * day).toISOString() });
      var d = newDoc();
      d.history = { 'عمر أول كلمة': 'سنة ونصف', 'السمع (آخر فحص ونتيجته)': 'سليم — فحص المدرسة', 'ملاحظات الأسرة على الكلام': b[5] };
      // تقييم نطق عيّنة
      if (b[4].indexOf('artic') >= 0 || b[4].indexOf('phon') >= 0) {
        D.SOUNDS.forEach(function (snd) { [0, 1, 2].forEach(function (p) { d.artic.items[snd.s + '-' + p] = { e: 'ok' }; }); });
        if (b[5] === 'لثغة راء') [0, 1, 2].forEach(function (p) { d.artic.items['ر-' + p] = { e: 'S', r: 'غ' }; });
        if (b[5] === 'لثغة سينية') { ['س', 'ز', 'ص'].forEach(function (s) { [0, 1, 2].forEach(function (p) { d.artic.items[s + '-' + p] = { e: 'S', r: s === 'س' ? 'ث' : s === 'ز' ? 'ذ' : 'ظ' }; }); }); }
        if (b[5] === 'اضطراب فونولوجي') { ['ك', 'ق'].forEach(function (s) { [0, 1, 2].forEach(function (p) { d.artic.items[s + '-' + p] = { e: 'S', r: 'ت' }; }); }); ['س', 'ش'].forEach(function (s) { [0, 1].forEach(function (p) { d.artic.items[s + '-' + p] = { e: 'S', r: 'ت' }; }); }); d.artic.items['م-2'] = { e: 'O' }; d.artic.items['ل-2'] = { e: 'O' }; }
        d.artic.at = new Date(now - 30 * day).toISOString();
      }
      if (b[4].indexOf('fluency') >= 0) d.fluency = { task: 'محادثة', syl: 300, counts: { snd: 9, syl: 7, word: 5, prol: 6, block: 4, phr: 3, int: 6 }, dur: 2.5, sec: ['رمش العينين', 'تجنب التواصل البصري'], at: new Date(now - 30 * day).toISOString(), time: 150 };
      if (b[4].indexOf('voice') >= 0) d.voice = { mpt: 8, s: 14, z: 8, ratings: { rough: 2, breath: 2, strain: 1, pitch: 0, loud: 1, hyper: 0, hypo: 0 }, hx: ['يصرخ كثيراً أو يتكلم بصوت عالٍ', 'قليل شرب الماء', 'بحة تزداد آخر اليوم'], at: new Date(now - 30 * day).toISOString() };
      if (b[4].indexOf('recep') >= 0 || b[4].indexOf('expr') >= 0) {
        ['recep', 'expr'].forEach(function (k) { D.LANG[k].forEach(function (g, gi) { g.items.forEach(function (_, ii) { d.lang[k][gi + '-' + ii] = (ii + gi) % 3 === 0 ? 0 : 1; }); }); });
        d.lang.sample = 'أنا روح مدرسة\nبابا جاب سيارة\nأبي ألعب كورة\nالولد يأكل تفاحة\nأمي في البيت'; d.lang.at = new Date(now - 30 * day).toISOString();
      }
      // خطة وجلسات
      var goalsFor = { artic: ['artic', 0, '{s}', b[5] === 'لثغة راء' ? 'ر' : 'س'], phon: ['phon', 0, '{p}', 'التقديم'], fluency: ['fluency', 0], voice: ['voice', 0], expr: ['expr', 0], recep: ['recep', 0], prag: ['prag', 0] };
      b[4].forEach(function (dm) {
        var g = goalsFor[dm]; if (!g) return; var bank = D.GOALS[g[0]][g[1]];
        var fill = function (t) { return g[2] ? t.replace(g[2], g[3]) : t; };
        d.plan.goals.push({ id: uid() + dm, d: dm, l: fill(bank.l), o: bank.o.slice(0, 3).map(fill), crit: '٨٠٪ في ٣ جلسات متتالية', start: new Date(now - 25 * day).toLocaleDateString('en-CA'), end: new Date(now + 90 * day).toLocaleDateString('en-CA') });
      });
      d.plan.freq = i % 3 === 0 ? 3 : 2; d.plan.mins = 35; d.plan.type = i % 2 ? 'جماعية' : 'فردية'; d.plan.at = new Date(now - 25 * day).toISOString();
      d.diag = { list: [b[5] === 'تأتأة' ? 'تأتأة' : b[5] === 'بحة صوت' ? 'اضطراب صوت وظيفي' : b[5] === 'تأخر لغوي' ? 'تأخر لغوي' : b[5] === 'لغة استقبالية' ? 'اضطراب لغة استقبالي' : b[5] === 'اضطراب فونولوجي' ? 'اضطراب فونولوجي' : 'اضطراب نطقي (أصوات محددة)'], recs: ['جلسات فردية ٢–٣ مرات أسبوعياً', 'برنامج تدريب منزلي أسبوعي'] };
      for (var k = 0; k < 8; k++) {
        var acc = Math.min(95, 35 + k * 7 + (i % 3) * 4 + (k % 2 ? 3 : 0));
        var t = 20, c = Math.round(t * acc / 100);
        d.sessions.push({ id: uid(), date: new Date(now - (24 - k * 3) * day).toLocaleDateString('en-CA'), mins: 35, type: d.plan.type, goals: d.plan.goals.map(function (g, gi) { return { gid: g.id, oi: 0, c: Math.max(0, c - gi * 2), t: t }; }), note: k === 7 ? 'تحسن ملحوظ، الانتقال لمستوى الجملة' : '', home: k % 2 === 0 });
      }
      docs[id] = d;
    });
    // مسح عينة
    var names = ['طالب ١', 'طالب ٢', 'طالب ٣', 'طالب ٤', 'طالب ٥', 'طالب ٦', 'طالب ٧', 'طالب ٨', 'طالب ٩', 'طالب ١٠'];
    names.forEach(function (n, i) {
      var ans = {}; D.SCREEN.forEach(function (it) { ans[it.id] = it.rev ? 1 : 0; });
      if (i % 4 === 1) { ans.s2 = 1; } if (i % 5 === 2) { ans.s3 = 1; ans.s4 = 1; } if (i === 6) { ans.s9 = 0; ans.s10 = 1; ans.s7 = 0; }
      cl.screenings.push({ id: uid(), name: n + ' (افتراضي)', grade: GRADES[i % 3], cls: AR(i % 4 + 1), prog: i % 3 === 0 ? 'dumaj' : i % 3 === 1 ? 'general' : 'yaseer', ans: ans, date: new Date(now - (10 - i) * day).toLocaleDateString('en-CA'), demo: true });
    });
    cl.schedule = { '0-1': ['d1'], '0-3': ['d2'], '1-2': ['d3', 'd6'], '1-4': ['d4'], '2-1': ['d5'], '2-3': ['d1'], '3-2': ['d2'], '3-5': ['d7', 'd3'], '4-1': ['d4'], '4-2': ['d6'] };
    return { cl: cl, docs: docs };
  }

  // ------------------------------------------------------------ الحسابات المشتركة
  function lastAcc(d, gid) { var s = (d.sessions || []).slice().reverse().find(function (x) { return (x.goals || []).some(function (g) { return g.gid === gid && g.t; }); }); if (!s) return null; var g = s.goals.find(function (g) { return g.gid === gid; }); return pc(g.c, g.t); }
  function accSeries(d, gid) { return (d.sessions || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).map(function (s) { var g = (s.goals || []).find(function (x) { return x.gid === gid && x.t; }); return g ? { date: s.date, v: pc(g.c, g.t) } : null; }).filter(Boolean); }
  function articStats(d) {
    var items = d.artic && d.artic.items || {}, n = 0, ok = 0, list = [], bySound = {};
    D.SOUNDS.forEach(function (snd) { [0, 1, 2].forEach(function (p) { var it = items[snd.s + '-' + p]; if (!it || !it.e) return; n++; if (it.e === 'ok') ok++; else { list.push({ s: snd.s, p: p, e: it.e, r: it.r, word: snd.w[p][0] }); bySound[snd.s] = bySound[snd.s] || []; bySound[snd.s].push(p); } }); });
    return { n: n, ok: ok, pcc: pc(ok, n), errs: list, sounds: Object.keys(bySound), proc: D.detectProcesses(list) };
  }
  function fluStats(f) {
    f = f || {}; var c = f.counts || {}, sld = 0, all = 0;
    D.DISFL.forEach(function (x) { var v = +c[x.id] || 0; all += v; if (x.sld) sld += v; });
    var syl = +f.syl || 0, pss = syl ? Math.round(sld * 1000 / syl) / 10 : 0;
    var rate = f.time && syl ? Math.round(syl * 60 / f.time) : 0;
    return { sld: sld, all: all, pss: pss, band: D.fluencyBand(pss), rate: rate };
  }
  function langStats(L) {
    L = L || {}; var out = {};
    ['recep', 'expr'].forEach(function (k) { var a = L[k] || {}, n = 0, ok = 0; Object.keys(a).forEach(function (x) { if (a[x] != null) { n++; if (a[x] === 1) ok++; } }); out[k] = { n: n, ok: ok, pc: pc(ok, n) }; });
    var pr = L.prag || {}, pn = 0, pok = 0; Object.keys(pr).forEach(function (x) { if (pr[x] != null) { pn++; if (pr[x] === 1) pok++; } }); out.prag = { n: pn, ok: pok, pc: pc(pok, pn) };
    var lines = String(L.sample || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
    var words = lines.map(function (l) { return l.split(/\s+/).filter(Boolean); }), tot = words.reduce(function (a, w) { return a + w.length; }, 0);
    var uniq = {}; words.forEach(function (w) { w.forEach(function (x) { uniq[x.replace(/[^\u0600-\u06FF\w]/g, '')] = 1; }); });
    out.mlu = lines.length ? Math.round(tot * 10 / lines.length) / 10 : 0; out.utt = lines.length; out.words = tot; out.ttr = tot ? Math.round(Object.keys(uniq).length * 100 / tot) / 100 : 0;
    out.longest = words.reduce(function (a, w) { return Math.max(a, w.length); }, 0);
    return out;
  }
  function weekSessions() { var ws = new Date(); ws.setHours(0, 0, 0, 0); ws.setDate(ws.getDate() - ws.getDay()); var k = ws.toLocaleDateString('en-CA'), n = 0; Object.keys(S.docs).forEach(function (id) { (S.docs[id].sessions || []).forEach(function (s) { if (s.date >= k) n++; }); }); return n; }

  // ------------------------------------------------------------ القائمة الجانبية
  var NAV = [
    ['', [['dash', '📊', 'لوحة البرنامج'], ['students', '👥', 'طلابي'], ['schedule', '🗓️', 'الجدول الأسبوعي']]],
    ['التشخيص', [['screen', '🔎', 'المسح الشامل'], ['referral', '📨', 'الإحالات'], ['tools', '🩺', 'أدوات التقييم']]],
    ['العلاج', [['library', '🎯', 'مكتبة التدريبات'], ['goals', '📋', 'بنك الأهداف'], ['annual', '📅', 'الخطة السنوية']]]
  ];
  function renderNav() {
    var nm = user.name || (CAN ? 'معلم اضطرابات النطق واللغة' : 'اطلاع');
    $('#nav').innerHTML = '<div class="sp-who"><b>' + E(nm) + '</b><span>' + (CAN ? 'معلم اضطرابات النطق واللغة' : 'اطلاع إداري') + '</span></div>' +
      NAV.map(function (g) { return (g[0] ? '<div class="sec">' + g[0] + '</div>' : '') + g[1].map(function (x) { return '<button data-v="' + x[0] + '" class="' + (S.view === x[0] || (x[0] === 'students' && S.view === 'profile') ? 'on' : '') + '"><span class="i">' + x[1] + '</span>' + x[2] + '</button>'; }).join(''); }).join('') +
      '<div class="sec">الطلاب الحاليون</div>' + (S.cl.students || []).filter(function (s) { return s.status !== 'done'; }).slice(0, 12).map(function (s, i) { return '<button data-sid="' + s.id + '" class="' + (S.view === 'profile' && S.sid === s.id ? 'on' : '') + '"><span class="i" style="font-size:.8rem">' + E(initial(s.name)) + '</span>' + E(s.name) + '</button>'; }).join('');
  }
  function initial(n) { n = String(n || '').replace(/^طالب افتراضي — /, ''); return n.trim().charAt(0) || '؟'; }
  function go(v, sid) { S.view = v; if (sid) { S.sid = sid; S.ptab = 'info'; } closeNav(); render(); window.scrollTo(0, 0); }
  function closeNav() { $('#nav').classList.remove('open'); $('#navBg').classList.remove('open'); }

  // ------------------------------------------------------------ العرض العام
  function render() {
    renderNav();
    var m = $('#main');
    var v = S.view, h = '<div class="ro-badge">👁️ وضع الاطلاع: تقدر تشوف كل البيانات، والتعديل لمعلم البرنامج فقط.</div>';
    if (v === 'dash') h += vDash();
    else if (v === 'students') h += vStudents();
    else if (v === 'profile') { m.innerHTML = h + '<div class="empty">⏳</div>'; doc(S.sid).then(function () { m.innerHTML = h + vProfile(); afterProfile(); }); return; }
    else if (v === 'screen') h += vScreen();
    else if (v === 'referral') h += vReferral();
    else if (v === 'tools') h += vTools();
    else if (v === 'library') h += vLibrary();
    else if (v === 'goals') h += vGoals();
    else if (v === 'schedule') h += vSchedule();
    else if (v === 'annual') h += vAnnual();
    m.innerHTML = h;
    if (v === 'dash') afterDash();
  }

  // ------------------------------------------------------------ لوحة البرنامج
  function vDash() {
    var st = S.cl.students || [], act = st.filter(function (s) { return s.status !== 'done'; });
    var sc = S.cl.screenings || [], ref = sc.filter(function (x) { return D.screenResult(x.ans).dec === 'refer'; }).length;
    var dom = {}; act.forEach(function (s) { (s.domains || []).forEach(function (d) { dom[d] = (dom[d] || 0) + 1; }); });
    var maxd = Math.max.apply(null, [1].concat(Object.keys(dom).map(function (k) { return dom[k]; })));
    var accs = []; act.forEach(function (s) { var d = S.docs[s.id]; if (!d) return; (d.plan.goals || []).forEach(function (g) { var a = lastAcc(d, g.id); if (a != null) accs.push(a); }); });
    var avg = accs.length ? Math.round(accs.reduce(function (a, b) { return a + b; }, 0) / accs.length) : null;
    var dow = new Date().getDay(), todays = [];
    if (dow <= 4) for (var p = 1; p <= 7; p++) (S.cl.schedule[dow + '-' + p] || []).forEach(function (id) { var s = stu(id); if (s) todays.push([p, s]); });
    var demo = st.some(function (s) { return s.demo; });
    return '<div class="pg-h"><div><h2>👋 أهلاً ' + E((user.name || '').split(' ').slice(0, 2).join(' ') || 'بك') + '</h2><p>برنامج اضطرابات النطق واللغة — ' + E(hj(new Date())) + '</p></div><div class="row"><button class="btn g" data-w data-act="addStu">＋ طالب جديد</button><button class="btn l" data-go="screen">🔎 مسح جديد</button></div></div>' +
      (demo ? '<div class="note" style="background:#FFF8EC;border-color:#F3DDB0;color:#7A4B00;margin-bottom:14px">🧪 <b>بيانات تجريبية:</b> الطلاب الحاليون افتراضيون لعرض إمكانات البرنامج. عند وصول كشف الطلاب الفعلي أضفهم من «طلابي»، ثم احذف الافتراضيين بضغطة' + (CAN ? ' <button class="btn s r" data-act="clearDemo" style="margin-right:6px">حذف البيانات التجريبية</button>' : '') + '</div>' : '') +
      '<div class="grid g4" style="margin-bottom:14px">' +
      kpi('👥', act.length, 'طالب في البرنامج', '#F1EBFA') + kpi('🔎', sc.length, 'طالب تم مسحه', '#E0F2FE') + kpi('📨', ref, 'محالون للتقييم', '#FDECEA') + kpi('📝', weekSessions(), 'جلسة هذا الأسبوع', '#E8F7F1') + '</div>' +
      '<div class="grid g2">' +
      '<div class="card"><h3>📊 توزيع الطلاب حسب الاضطراب</h3>' + (Object.keys(dom).length ? Object.keys(D.DOMAINS).filter(function (k) { return dom[k]; }).map(function (k) { return '<div style="margin:9px 0"><div class="row" style="justify-content:space-between;font-weight:800;font-size:.86rem"><span>' + D.DOMAINS[k].icon + ' ' + D.DOMAINS[k].name + '</span><span style="color:var(--p2)">' + AR(dom[k]) + '</span></div><div class="bar" style="margin-top:4px"><i style="width:' + pc(dom[k], maxd) + '%;background:' + D.DOMAINS[k].color + '"></i></div></div>'; }).join('') : '<div class="empty">أضف طلاباً لعرض التوزيع</div>') + '</div>' +
      '<div class="card"><h3>🗓️ جلسات اليوم <small>' + ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'][dow] + '</small></h3>' + (todays.length ? todays.map(function (x) { return '<div class="row" style="padding:8px 0;border-bottom:1px solid #F3EFF9;cursor:pointer" data-sid="' + x[1].id + '"><span class="chip">الحصة ' + AR(x[0]) + '</span><b style="flex:1">' + E(x[1].name) + '</b>' + doms(x[1]) + '</div>'; }).join('') : '<div class="empty">' + (dow > 4 ? 'إجازة نهاية الأسبوع 🌙' : 'لا توجد جلسات مجدولة اليوم') + '</div>') + '<div style="margin-top:10px"><button class="btn s l" data-go="schedule">الجدول الكامل</button></div></div>' +
      '</div>' +
      '<div class="grid g2">' +
      '<div class="card"><h3>📈 متوسط دقة الأهداف <small>آخر جلسة لكل هدف</small></h3><div style="display:flex;align-items:center;gap:18px">' + ring(avg) + '<div style="font-size:.86rem;line-height:1.9;color:var(--mut)">' + AR(accs.length) + ' هدفاً قيد العلاج<br>الهدف: ٨٠٪ في ٣ جلسات متتالية<br><b style="color:var(--ok)">' + AR(accs.filter(function (a) { return a >= 80; }).length) + '</b> هدفاً بلغ المعيار</div></div></div>' +
      '<div class="card"><h3>⚡ وصول سريع</h3><div class="grid g2">' +
      quick('🩺', 'أدوات التقييم', 'tools') + quick('🎯', 'مكتبة التدريبات', 'library') + quick('📋', 'بنك الأهداف', 'goals') + quick('📅', 'الخطة السنوية', 'annual') + '</div></div></div>' +
      '<div class="card"><h3>👥 الطلاب وتقدّمهم</h3><div class="tw"><table class="t"><thead><tr><th>الطالب</th><th>البرنامج</th><th>المجال</th><th>الجلسات</th><th>آخر دقة</th></tr></thead><tbody>' +
      act.map(function (s) { var d = S.docs[s.id] || newDoc(), g = (d.plan.goals || [])[0], a = g ? lastAcc(d, g.id) : null; return '<tr class="click" data-sid="' + s.id + '"><td><b>' + E(s.name) + '</b><div style="font-size:.74rem;color:var(--mut)">' + E(s.grade) + ' / ' + E(s.cls) + '</div></td><td>' + progChip(s.prog) + '</td><td>' + doms(s) + '</td><td>' + AR((d.sessions || []).length) + '</td><td style="min-width:120px">' + (a == null ? '—' : '<div class="row" style="gap:6px"><div class="bar" style="flex:1"><i style="width:' + a + '%"></i></div><b style="font-size:.8rem">' + AR(a) + '٪</b></div>') + '</td></tr>'; }).join('') + '</tbody></table></div>' + (act.length ? '' : '<div class="empty">لا يوجد طلاب بعد</div>') + '</div>';
  }
  function kpi(i, v, t, bg) { return '<div class="kpi"><div class="ic" style="background:' + bg + '">' + i + '</div><div><b>' + AR(v) + '</b><span>' + t + '</span></div></div>'; }
  function quick(i, t, v) { return '<button class="lc" data-go="' + v + '" style="text-align:right;font-family:inherit"><span class="i">' + i + '</span><b>' + t + '</b></button>'; }
  function ring(v) { var r = 34, c = 2 * Math.PI * r, o = v == null ? c : c * (1 - v / 100); return '<svg width="96" height="96" viewBox="0 0 96 96"><circle cx="48" cy="48" r="' + r + '" fill="none" stroke="#EEE8F7" stroke-width="10"/><circle cx="48" cy="48" r="' + r + '" fill="none" stroke="url(#rg)" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + o + '" transform="rotate(-90 48 48)"/><defs><linearGradient id="rg"><stop offset="0" stop-color="#8B6ABF"/><stop offset="1" stop-color="#3F2E63"/></linearGradient></defs><text x="48" y="54" text-anchor="middle" font-size="19" font-weight="900" fill="#3F2E63" font-family="Tajawal">' + (v == null ? '—' : AR(v) + '٪') + '</text></svg>'; }
  function doms(s) { return (s.domains || []).map(function (d) { var x = D.DOMAINS[d]; return x ? '<span class="chip" style="background:' + x.color + '18;color:' + x.color + '">' + x.icon + ' ' + x.short + '</span>' : ''; }).join(' '); }
  function progChip(p) { return '<span class="chip ' + (p === 'general' ? 'gray' : '') + '">' + (PROG[p] || p) + '</span>'; }
  function afterDash() {
    var need = (S.cl.students || []).filter(function (s) { return !S.docs[s.id]; });
    if (need.length) Promise.all(need.map(function (s) { return doc(s.id); })).then(function () { if (S.view === 'dash') render(); });
  }

  // ------------------------------------------------------------ الطلاب
  function vStudents() {
    var st = S.cl.students || [];
    return '<div class="pg-h"><div><h2>👥 طلابي</h2><p>طلاب البرنامج من ذوي الإعاقة والتعليم العام. اضغط على الطالب لفتح ملفه: التقييم، الخطة، الجلسات، والتقرير.</p></div><div class="row"><button class="btn g" data-w data-act="addStu">＋ طالب جديد</button></div></div>' +
      '<div class="card"><div class="row" style="margin-bottom:12px"><input class="in" id="stQ" placeholder="🔎 بحث بالاسم…" style="max-width:280px;margin:0"><div class="seg" id="stF"><button class="on" data-f="">الكل</button><button data-f="general">تعليم عام</button><button data-f="dumaj">الدمج</button><button data-f="yaseer">يسير</button><button data-f="done">منتهون</button></div></div>' +
      '<div class="tw"><table class="t"><thead><tr><th></th><th>الطالب</th><th>الصف</th><th>البرنامج</th><th>المجالات</th><th>الجلسات/أسبوع</th><th></th></tr></thead><tbody id="stT">' + stRows(st, '', '') + '</tbody></table></div></div>';
  }
  function stRows(st, q, f) {
    var rows = st.filter(function (s) { return (!q || s.name.indexOf(q) >= 0) && (f === 'done' ? s.status === 'done' : s.status !== 'done' && (!f || s.prog === f)); });
    return rows.map(function (s, i) { return '<tr class="click" data-sid="' + s.id + '"><td style="width:50px"><div class="av" style="background:' + COLORS[i % COLORS.length] + '">' + E(initial(s.name)) + '</div></td><td><b>' + E(s.name) + '</b>' + (s.demo ? ' <span class="chip demo">افتراضي</span>' : '') + (s.focus ? '<div style="font-size:.76rem;color:var(--mut)">' + E(s.focus) + '</div>' : '') + '</td><td>' + E(s.grade) + ' / ' + E(s.cls) + '</td><td>' + progChip(s.prog) + '</td><td>' + doms(s) + '</td><td>' + AR(s.freq || 2) + '</td><td><button class="btn s w" data-w data-act="editStu" data-id="' + s.id + '">✏️</button></td></tr>'; }).join('') || '<tr><td colspan="7" class="empty">لا يوجد طلاب</td></tr>';
  }
  function stuForm(s) {
    s = s || { prog: 'general', grade: GRADES[0], domains: [], freq: 2, status: 'active' };
    modal((s.id ? '✏️ تعديل بيانات الطالب' : '＋ طالب جديد'),
      '<div class="grid g2"><label class="f">اسم الطالب<input class="in" id="fN" value="' + E(s.name || '') + '"></label><label class="f">البرنامج<select class="in" id="fP">' + Object.keys(PROG).map(function (k) { return '<option value="' + k + '"' + (s.prog === k ? ' selected' : '') + '>' + PROG[k] + '</option>'; }).join('') + '</select></label>' +
      '<label class="f">الصف<select class="in" id="fG">' + GRADES.map(function (g) { return '<option' + (s.grade === g ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select></label><label class="f">الفصل<input class="in" id="fC" value="' + E(s.cls || '') + '"></label>' +
      '<label class="f">عدد الجلسات أسبوعياً<select class="in" id="fQ">' + [1, 2, 3, 4].map(function (n) { return '<option value="' + n + '"' + (+s.freq === n ? ' selected' : '') + '>' + AR(n) + '</option>'; }).join('') + '</select></label><label class="f">الحالة<select class="in" id="fS"><option value="active"' + (s.status !== 'done' ? ' selected' : '') + '>في البرنامج</option><option value="done"' + (s.status === 'done' ? ' selected' : '') + '>منتهٍ / متخرج</option></select></label></div>' +
      '<label class="f">ملاحظة مختصرة (تظهر تحت الاسم)<input class="in" id="fF" value="' + E(s.focus || '') + '" placeholder="مثال: لثغة راء، تأتأة…"></label>' +
      '<div class="f" style="font-size:.8rem;font-weight:800;color:var(--mut);margin-bottom:6px">مجالات الاضطراب</div><div class="row" id="fD">' + Object.keys(D.DOMAINS).map(function (k) { var on = (s.domains || []).indexOf(k) >= 0; return '<button type="button" class="chip" data-d="' + k + '" style="cursor:pointer;border:1px solid ' + (on ? D.DOMAINS[k].color : 'transparent') + ';background:' + (on ? D.DOMAINS[k].color + '22' : '#F1F0F4') + ';color:' + (on ? D.DOMAINS[k].color : '#6b6478') + ';padding:6px 12px">' + D.DOMAINS[k].icon + ' ' + D.DOMAINS[k].short + '</button>'; }).join('') + '</div>',
      [s.id ? ['🗑️ حذف', 'r', function () { if (!confirm('حذف الطالب «' + s.name + '» وكل بياناته من البرنامج؟')) return; S.cl.students = S.cl.students.filter(function (x) { return x.id !== s.id; }); Object.keys(S.cl.schedule).forEach(function (k) { S.cl.schedule[k] = S.cl.schedule[k].filter(function (x) { return x !== s.id; }); }); saveCL(); closeModal(); go('students'); }] : null, ['حفظ', '', function () {
        var nm = $('#fN').value.trim(); if (!nm) { $('#fN').focus(); return; }
        var ds = $$('#fD [data-d]').filter(function (b) { return b.dataset.on === '1' || (b.dataset.on !== '0' && (s.domains || []).indexOf(b.dataset.d) >= 0); }).map(function (b) { return b.dataset.d; });
        var rec = s.id ? s : { id: uid(), createdAt: new Date().toISOString() };
        rec.name = nm; rec.prog = $('#fP').value; rec.grade = $('#fG').value; rec.cls = $('#fC').value.trim(); rec.freq = +$('#fQ').value; rec.status = $('#fS').value; rec.focus = $('#fF').value.trim(); rec.domains = ds; delete rec.demo;
        if (!s.id) { S.cl.students.push(rec); S.docs[rec.id] = newDoc(); saveDoc(rec.id); }
        saveCL(); closeModal(); toast('✓ تم الحفظ'); if (!s.id) go('profile', rec.id); else render();
      }]].filter(Boolean));
    $$('#fD [data-d]').forEach(function (b) { b.onclick = function () { var on = !(b.dataset.on === '1' || (b.dataset.on !== '0' && (s.domains || []).indexOf(b.dataset.d) >= 0)); b.dataset.on = on ? '1' : '0'; var c = D.DOMAINS[b.dataset.d].color; b.style.borderColor = on ? c : 'transparent'; b.style.background = on ? c + '22' : '#F1F0F4'; b.style.color = on ? c : '#6b6478'; }; });
  }

  // ------------------------------------------------------------ ملف الطالب
  var PTABS = [['info', '🪪 البيانات ودراسة الحالة'], ['assess', '🩺 التقييم'], ['report', '📄 تقرير التشخيص'], ['plan', '🎯 الخطة الفردية'], ['sessions', '📝 الجلسات والتقدّم'], ['home', '🏠 التدريب المنزلي'], ['rec', '🎙️ التسجيلات']];
  function vProfile() {
    var s = stu(S.sid); if (!s) return '<div class="empty">الطالب غير موجود</div>';
    var d = S.docs[s.id], idx = S.cl.students.indexOf(s);
    var h = '<div class="card" style="display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div class="av" style="width:58px;height:58px;font-size:1.5rem;background:' + COLORS[idx % COLORS.length] + '">' + E(initial(s.name)) + '</div><div style="flex:1;min-width:200px"><h2 style="margin:0;color:var(--p);font-size:1.25rem">' + E(s.name) + (s.demo ? ' <span class="chip demo">افتراضي</span>' : '') + '</h2><div style="color:var(--mut);font-size:.85rem;font-weight:700;margin-top:3px">' + E(s.grade) + ' / فصل ' + E(s.cls) + ' <span style="opacity:.4">|</span> ' + (PROG[s.prog] || '') + ' <span style="opacity:.4">|</span> الجلسات: ' + AR(s.freq || 2) + ' أسبوعياً</div><div style="margin-top:6px">' + doms(s) + '</div></div><div class="row"><span id="savedFlag" class="chip ok" style="opacity:0;transition:.3s">✓</span><button class="btn s w" data-w data-act="editStu" data-id="' + s.id + '">✏️ تعديل</button><button class="btn s l" data-go="students">↩ الطلاب</button></div></div>';
    h += '<div class="tabs" id="ptabs">' + PTABS.map(function (t) { return '<button data-pt="' + t[0] + '" class="' + (S.ptab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
    h += '<div id="pbody">' + pBody(s, d) + '</div>';
    return h;
  }
  function pBody(s, d) {
    if (S.ptab === 'info') return pInfo(s, d);
    if (S.ptab === 'assess') return pAssess(s, d);
    if (S.ptab === 'report') return pReport(s, d);
    if (S.ptab === 'plan') return pPlan(s, d);
    if (S.ptab === 'sessions') return pSessions(s, d);
    if (S.ptab === 'home') return pHome(s, d);
    if (S.ptab === 'rec') return pRec(s, d);
    return '';
  }
  function rerenderP() { var s = stu(S.sid); $('#pbody').innerHTML = pBody(s, S.docs[s.id]); afterProfile(); }
  function afterProfile() { $$('#ptabs [data-pt]').forEach(function (b) { b.classList.toggle('on', b.dataset.pt === S.ptab); }); if (!CAN) $$('#pbody input,#pbody select,#pbody textarea').forEach(function (x) { x.disabled = true; }); }

  // ---- البيانات ودراسة الحالة
  function pInfo(s, d) {
    var H = d.history || {};
    return '<div class="card"><h3>🪪 دراسة الحالة <small>تُعبّأ مع ولي الأمر في أول لقاء</small></h3>' +
      D.HISTORY.map(function (g) { return '<div style="font-weight:900;color:var(--p2);margin:12px 0 6px">' + g.g + '</div><div class="grid g2">' + g.f.map(function (f) { return '<label class="f">' + f + '<input class="in" data-h="' + E(f) + '" value="' + E(H[f] || '') + '"></label>'; }).join('') + '</div>'; }).join('') +
      '<label class="f">ملاحظات إضافية<textarea class="in" data-h="ملاحظات">' + E(H['ملاحظات'] || '') + '</textarea></label>' +
      '<div class="row"><button class="btn w s" data-act="printHistory">🖨️ طباعة نموذج دراسة الحالة</button></div></div>';
  }

  // ---- التقييم
  var ATABS = [['artic', '🗣️ النطق'], ['fluency', '🌊 الطلاقة'], ['voice', '🎙️ الصوت'], ['lang', '💬 اللغة'], ['oral', '🦷 الفحص الفمي']];
  function pAssess(s, d) {
    var h = '<div class="seg" id="atabs" style="margin-bottom:12px">' + ATABS.map(function (t) { return '<button data-at="' + t[0] + '" class="' + (S.atab === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (S.atab === 'artic') h += aArtic(d); else if (S.atab === 'fluency') h += aFluency(d); else if (S.atab === 'voice') h += aVoice(d); else if (S.atab === 'lang') h += aLang(d); else h += aOral(d);
    return h;
  }
  function stamp(x) { return x && x.at ? '<span class="chip ok">آخر تحديث: ' + E(hj(new Date(x.at))) + '</span>' : '<span class="chip gray">لم يُطبّق بعد</span>'; }
  function aArtic(d) {
    var st = articStats(d), it = d.artic.items || {};
    var sum = '<div class="card"><h3>📊 ملخص اختبار النطق ' + stamp(d.artic) + '</h3><div class="grid g3"><div class="kpi"><div class="ic" style="background:#F1EBFA">🎯</div><div><b>' + (st.n ? AR(st.pcc) + '٪' : '—') + '</b><span>نسبة الأصوات الصحيحة</span></div></div><div class="kpi"><div class="ic" style="background:#FDECEA">❌</div><div><b>' + AR(st.errs.length) + '</b><span>استجابة خاطئة من ' + AR(st.n) + '</span></div></div><div class="kpi"><div class="ic" style="background:#E0F2FE">🔤</div><div><b>' + AR(st.sounds.length) + '</b><span>صوت متأثر</span></div></div></div>' +
      (st.sounds.length ? '<div style="margin-top:12px;font-weight:800">الأصوات المتأثرة: ' + st.sounds.map(function (x) { return '<span class="chip bad" style="font-size:.95rem">' + x + '</span>'; }).join(' ') + '</div>' : '') +
      (st.proc.length ? '<div style="margin-top:12px"><b style="color:var(--p)">🔍 الأنماط المكتشفة تلقائياً:</b>' + st.proc.map(function (x) { return '<div style="margin-top:6px;padding:8px 10px;background:var(--p0);border-radius:10px;font-size:.86rem"><b>' + x.p.name + '</b> (' + AR(x.n) + ') — ' + x.p.desc + '<div style="color:var(--mut);font-size:.8rem">أمثلة: ' + E(x.ex.join('، ')) + '</div></div>'; }).join('') + '</div>' : '') +
      '<div class="row" style="margin-top:12px"><button class="btn s l" data-w data-act="articAllOk">✓ تعيين الكل صحيح</button><button class="btn s w" data-act="printArtic">🖨️ طباعة ورقة الاختبار</button></div></div>';
    var legend = '<div class="note" style="margin-bottom:10px">اعرض الصورة واطلب من الطالب تسميتها. سجّل: <b style="color:#0F7A62">✓ صحيح</b> · <b style="color:#B42318">إ إبدال</b> (واكتب الصوت البديل) · <b style="color:#9A3412">ح حذف</b> · <b style="color:#7C3AED">ت تشويه</b> · <b style="color:#0369A1">ض إضافة</b>. يكتشف النظام الأنماط الفونولوجية تلقائياً.</div>';
    var grid = '<div class="art">' + D.SOUNDS.map(function (snd) {
      return '<div class="snd"><div class="hd"><div class="L">' + snd.s + '</div><div><b>/' + snd.s + '/</b><small style="display:block">' + snd.place + (snd.emph ? ' · مفخّم' : '') + '</small></div></div>' +
        snd.w.map(function (w, p) { var k = snd.s + '-' + p, x = it[k] || {}; return '<div class="wi"><span class="e">' + w[1] + '</span><span class="w">' + E(w[0]) + '<small>' + D.POS[p] + '</small></span><span class="eb" data-k="' + k + '">' + ['ok', 'S', 'O', 'D', 'A'].map(function (e) { var on = x.e === e; return '<button data-e="' + e + '" class="' + (on ? 'on' : '') + '" style="' + (on ? 'background:' + D.ERR[e].c : '') + '" title="' + D.ERR[e].t + '">' + { ok: '✓', S: 'إ', O: 'ح', D: 'ت', A: 'ض' }[e] + '</button>'; }).join('') + '</span>' + (x.e === 'S' ? '<input class="rin" data-r="' + k + '" value="' + E(x.r || '') + '" placeholder="؟" maxlength="2">' : '') + '</div>'; }).join('') + '</div>';
    }).join('') + '</div>';
    return sum + '<div class="card"><h3>🗣️ اختبار النطق المصوّر <small>' + AR(D.SOUNDS.length) + ' صوتاً × ٣ مواضع</small></h3>' + legend + grid + '</div>';
  }
  function aFluency(d) {
    var f = d.fluency || {}, st = fluStats(f), c = f.counts || {};
    return '<div class="card"><h3>📊 نتيجة تقييم الطلاقة ' + stamp(f) + '</h3><div class="grid g4"><div class="kpi"><div class="ic" style="background:' + st.band[1] + '18">🌊</div><div><b style="color:' + st.band[1] + '">' + AR(st.pss) + '٪</b><span>نسبة التأتأة (SS%)</span></div></div><div class="kpi"><div class="ic" style="background:#F1EBFA">🔁</div><div><b>' + AR(st.sld) + '</b><span>تأتأة حقيقية</span></div></div><div class="kpi"><div class="ic" style="background:#E0F2FE">⏱️</div><div><b>' + (st.rate ? AR(st.rate) : '—') + '</b><span>مقطع/دقيقة</span></div></div><div class="kpi"><div class="ic" style="background:#FEF3C7">⏸️</div><div><b>' + (f.dur ? AR(f.dur) : '—') + '</b><span>متوسط أطول ٣ توقفات (ث)</span></div></div></div>' +
      '<div style="margin-top:12px;padding:10px 12px;border-radius:12px;background:' + st.band[1] + '14;color:' + st.band[1] + ';font-weight:900">التصنيف المبدئي: ' + st.band[0] + '</div><div class="note" style="margin-top:10px">المعيار الوصفي: أقل من ٣٪ ضمن الطبيعي · ٣–٥٪ بسيطة · ٦–٩٪ متوسطة · ١٠٪ فأكثر شديدة. تُحسب من أنواع التأتأة الحقيقية فقط (تكرار الصوت والمقطع والكلمة، الإطالة، التوقف).</div></div>' +
      '<div class="card"><h3>🎧 عيّنة الكلام</h3><div class="grid g3"><label class="f">نوع المهمة<select class="in" data-fl="task">' + ['محادثة', 'قراءة', 'وصف صورة', 'سرد قصة'].map(function (x) { return '<option' + (f.task === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label><label class="f">عدد المقاطع المنطوقة<input class="in" type="number" min="0" data-fl="syl" value="' + E(f.syl || '') + '" placeholder="مثال: ٣٠٠"></label><label class="f">مدة العيّنة (ثانية)<input class="in" type="number" min="0" data-fl="time" value="' + E(f.time || '') + '"></label></div>' +
      '<div class="row"><button class="btn s l" data-act="stopwatch">⏱️ ساعة إيقاف</button><span id="swOut" style="font-weight:900;color:var(--p)"></span></div></div>' +
      '<div class="card"><h3>🔢 عدّاد أنواع عدم الطلاقة <small>اضغط ＋ عند كل حدوث أثناء الاستماع</small></h3><div class="grid g2">' + D.DISFL.map(function (x) { return '<div class="row" style="justify-content:space-between;border:1px solid var(--line);border-radius:12px;padding:8px 10px"><div><b>' + x.t + '</b> ' + (x.sld ? '<span class="chip bad">تأتأة</span>' : '<span class="chip gray">طبيعي</span>') + '<div style="font-size:.76rem;color:var(--mut)">' + x.ex + '</div></div><div class="row" style="gap:6px"><button class="btn s l" data-w data-cnt="' + x.id + '" data-n="-1">−</button><b style="min-width:28px;text-align:center;font-size:1.2rem">' + AR(+c[x.id] || 0) + '</b><button class="btn s" data-w data-cnt="' + x.id + '" data-n="1">＋</button></div></div>'; }).join('') + '</div>' +
      '<label class="f" style="margin-top:12px">متوسط مدة أطول ٣ توقفات/إطالات (ثانية)<input class="in" type="number" step="0.1" data-fl="dur" value="' + E(f.dur || '') + '" style="max-width:200px"></label></div>' +
      '<div class="card"><h3>👀 السلوكيات المصاحبة</h3><div class="row">' + D.SECONDARY.map(function (x) { var on = (f.sec || []).indexOf(x) >= 0; return '<button class="chip ' + (on ? 'bad' : 'gray') + '" data-sec="' + E(x) + '" style="cursor:pointer;border:0;padding:7px 12px">' + (on ? '✓ ' : '') + E(x) + '</button>'; }).join('') + '</div><label class="f" style="margin-top:12px">ملاحظات (مشاعر الطالب تجاه الكلام، المواقف الصعبة…)<textarea class="in" data-fl="notes">' + E(f.notes || '') + '</textarea></label></div>';
  }
  function aVoice(d) {
    var v = d.voice || {}, R = v.ratings || {}, sz = v.s && v.z ? Math.round(v.s * 100 / v.z) / 100 : null;
    var tot = D.VOICE.reduce(function (a, x) { return a + (+R[x.id] || 0); }, 0);
    return '<div class="card"><h3>📊 ملخص تقييم الصوت ' + stamp(v) + '</h3><div class="grid g3"><div class="kpi"><div class="ic" style="background:#FCE7F3">⏱️</div><div><b>' + (v.mpt ? AR(v.mpt) + ' ث' : '—') + '</b><span>أقصى زمن إطالة /آ/ ' + (v.mpt ? (v.mpt < 10 ? '<span class="chip bad">منخفض</span>' : '<span class="chip ok">مقبول</span>') : '') + '</span></div></div><div class="kpi"><div class="ic" style="background:#E0F2FE">⚖️</div><div><b>' + (sz ? AR(sz) : '—') + '</b><span>نسبة س/ز ' + (sz ? (sz > 1.4 ? '<span class="chip bad">مرتفعة</span>' : '<span class="chip ok">طبيعية</span>') : '') + '</span></div></div><div class="kpi"><div class="ic" style="background:#F1EBFA">🎚️</div><div><b>' + AR(tot) + ' / ' + AR(D.VOICE.length * 3) + '</b><span>مجموع المقياس الإدراكي</span></div></div></div>' +
      '<div class="note" style="margin-top:10px">نسبة س/ز = مدة إطالة /س/ ÷ مدة إطالة /ز/ (أفضل محاولة من ٣). نسبة أعلى من ١٫٤ قد تشير لمشكلة في انغلاق الأحبال الصوتية وتستدعي الإحالة لطبيب أنف وأذن وحنجرة.</div></div>' +
      '<div class="card"><h3>⏱️ القياسات</h3><div class="grid g3"><label class="f">أقصى زمن إطالة /آ/ (ث)<input class="in" type="number" step="0.1" data-vo="mpt" value="' + E(v.mpt || '') + '"></label><label class="f">إطالة /س/ (ث)<input class="in" type="number" step="0.1" data-vo="s" value="' + E(v.s || '') + '"></label><label class="f">إطالة /ز/ (ث)<input class="in" type="number" step="0.1" data-vo="z" value="' + E(v.z || '') + '"></label></div><div class="row"><button class="btn s l" data-act="stopwatch">⏱️ ساعة إيقاف</button><span id="swOut" style="font-weight:900;color:var(--p)"></span></div></div>' +
      '<div class="card"><h3>🎚️ المقياس الإدراكي للصوت <small>٠ طبيعي · ١ بسيط · ٢ متوسط · ٣ شديد</small></h3>' + D.VOICE.map(function (x) { var val = +R[x.id] || 0; return '<div class="row" style="justify-content:space-between;padding:7px 0;border-bottom:1px solid #F3EFF9"><b>' + x.t + '</b><div class="seg">' + [0, 1, 2, 3].map(function (n) { return '<button data-vr="' + x.id + '" data-n="' + n + '" class="' + (val === n ? 'on' : '') + '">' + AR(n) + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div>' +
      '<div class="card"><h3>📝 العادات الصوتية والتاريخ</h3><div class="row">' + D.VOICE_HX.map(function (x) { var on = (v.hx || []).indexOf(x) >= 0; return '<button class="chip ' + (on ? 'warn' : 'gray') + '" data-vhx="' + E(x) + '" style="cursor:pointer;border:0;padding:7px 12px">' + (on ? '✓ ' : '') + E(x) + '</button>'; }).join('') + '</div><label class="f" style="margin-top:12px">ملاحظات<textarea class="in" data-vo="notes">' + E(v.notes || '') + '</textarea></label></div>';
  }
  function aLang(d) {
    var L = d.lang || {}, st = langStats(L);
    var block = function (k, title) {
      var b = D.langBand(st[k].pc);
      return '<div class="card"><h3>' + title + ' ' + (st[k].n ? '<span class="chip" style="background:' + b[1] + '18;color:' + b[1] + '">' + AR(st[k].pc) + '٪ — ' + b[0] + '</span>' : '') + '</h3>' + D.LANG[k].map(function (g, gi) {
        return '<div style="font-weight:900;color:var(--p2);margin:12px 0 4px">' + g.g + '</div>' + g.items.map(function (it, ii) { var key = gi + '-' + ii, val = (L[k] || {})[key]; return '<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid #F3EFF9"><span style="font-size:.88rem;flex:1;min-width:160px">' + E(it) + '</span><span class="yn rev"><button class="y ' + (val === 1 ? 'on' : '') + '" data-lg="' + k + '" data-k="' + key + '" data-n="1">✓ ينجح</button><button class="n ' + (val === 0 ? 'on' : '') + '" data-lg="' + k + '" data-k="' + key + '" data-n="0">✗ لا ينجح</button></span></div>'; }).join('');
      }).join('') + '</div>';
    };
    var pb = D.langBand(st.prag.pc);
    return '<div class="card"><h3>📊 ملخص تقييم اللغة ' + stamp(L) + '</h3><div class="grid g4"><div class="kpi"><div class="ic" style="background:#D1FAE5">👂</div><div><b>' + (st.recep.n ? AR(st.recep.pc) + '٪' : '—') + '</b><span>اللغة الاستقبالية</span></div></div><div class="kpi"><div class="ic" style="background:#FEF3C7">💬</div><div><b>' + (st.expr.n ? AR(st.expr.pc) + '٪' : '—') + '</b><span>اللغة التعبيرية</span></div></div><div class="kpi"><div class="ic" style="background:#F3E8FF">🤝</div><div><b>' + (st.prag.n ? AR(st.prag.pc) + '٪' : '—') + '</b><span>اللغة الاجتماعية</span></div></div><div class="kpi"><div class="ic" style="background:#E0F2FE">📏</div><div><b>' + (st.mlu ? AR(st.mlu) : '—') + '</b><span>متوسط طول الجملة (كلمة)</span></div></div></div><div class="note" style="margin-top:10px">التصنيف الوصفي: ٨٠٪ فأكثر ضمن المتوقع · ٦٠–٧٩ ضعف بسيط · ٤٠–٥٩ متوسط · أقل من ٤٠ شديد. أداة غير مقننة لوصف الأداء وتحديد الأهداف.</div></div>' +
      block('recep', '👂 اللغة الاستقبالية') + block('expr', '💬 اللغة التعبيرية') +
      '<div class="card"><h3>🤝 اللغة الاجتماعية ' + (st.prag.n ? '<span class="chip" style="background:' + pb[1] + '18;color:' + pb[1] + '">' + AR(st.prag.pc) + '٪</span>' : '') + '</h3>' + D.LANG.prag.map(function (it, i) { var val = (L.prag || {})[i]; return '<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid #F3EFF9"><span style="font-size:.88rem;flex:1;min-width:160px">' + E(it) + '</span><span class="yn rev"><button class="y ' + (val === 1 ? 'on' : '') + '" data-lg="prag" data-k="' + i + '" data-n="1">✓ غالباً</button><button class="n ' + (val === 0 ? 'on' : '') + '" data-lg="prag" data-k="' + i + '" data-n="0">✗ نادراً</button></span></div>'; }).join('') + '</div>' +
      '<div class="card"><h3>📏 تحليل عيّنة اللغة <small>اكتب كل جملة قالها الطالب في سطر (٢٠–٥٠ جملة مثالياً)</small></h3><textarea class="in" data-lsample style="min-height:140px">' + E(L.sample || '') + '</textarea><div class="grid g4" style="margin-top:10px"><div class="chip" style="justify-content:center;padding:8px">الجمل: ' + AR(st.utt) + '</div><div class="chip" style="justify-content:center;padding:8px">الكلمات: ' + AR(st.words) + '</div><div class="chip" style="justify-content:center;padding:8px">أطول جملة: ' + AR(st.longest) + '</div><div class="chip" style="justify-content:center;padding:8px">تنوّع المفردات: ' + AR(st.ttr) + '</div></div></div>';
  }
  function aOral(d) {
    var o = d.oral || {}, it = o.items || {}, dd = o.ddk || {}, n = 0, ok = 0;
    Object.keys(it).forEach(function (k) { if (it[k] != null) { n++; if (it[k] === 1) ok++; } });
    return '<div class="card"><h3>🦷 الفحص الفمي الحركي ' + stamp(o) + ' ' + (n ? '<span class="chip ' + (ok === n ? 'ok' : 'warn') + '">' + AR(ok) + ' / ' + AR(n) + ' سليم</span>' : '') + '</h3>' +
      D.ORAL.map(function (g, gi) { return '<div style="font-weight:900;color:var(--p2);margin:12px 0 4px">' + g.g + '</div>' + g.items.map(function (x, ii) { var key = gi + '-' + ii, v = it[key]; return '<div class="row" style="justify-content:space-between;padding:6px 0;border-bottom:1px solid #F3EFF9"><span style="font-size:.88rem;flex:1;min-width:160px">' + E(x) + '</span><span class="yn rev"><button class="y ' + (v === 1 ? 'on' : '') + '" data-or="' + key + '" data-n="1">سليم</button><button class="n ' + (v === 0 ? 'on' : '') + '" data-or="' + key + '" data-n="0">يحتاج متابعة</button></span></div>'; }).join(''); }).join('') + '</div>' +
      '<div class="card"><h3>⚡ سرعة التناوب الحركي (DDK) <small>عدد التكرارات خلال ٥ ثوانٍ</small></h3><div class="grid g4">' + D.DDK.map(function (x) { var v = +dd[x.id] || 0, rate = v ? Math.round(v / 5 * 10) / 10 : 0; return '<label class="f">' + x.t + '<input class="in" type="number" data-ddk="' + x.id + '" value="' + E(dd[x.id] || '') + '"><span style="font-size:.74rem">' + (rate ? AR(rate) + ' /ث ' + (rate < (x.id === 'ptk' ? 1.5 : 4) ? '<span class="chip warn">بطيء</span>' : '<span class="chip ok">مقبول</span>') : '') + '</span></label>'; }).join('') + '</div><div class="row"><button class="btn s l" data-act="timer5">⏱️ عدّاد ٥ ثوانٍ</button><span id="swOut" style="font-weight:900;color:var(--p)"></span></div><div class="note" style="margin-top:10px">المرجع الوصفي لطلاب المرحلة المتوسطة: نحو ٥–٧ تكرارات/ث للمقطع المفرد، ونحو ٢ مجموعة/ث لـ «با-تا-كا». البطء أو عدم الانتظام يستدعي الملاحظة.</div></div>';
  }

  // ---- التقرير
  function autoSummary(s, d) {
    var out = [];
    var a = articStats(d); if (a.n) out.push('النطق: نسبة الأصوات الصحيحة ' + AR(a.pcc) + '٪' + (a.sounds.length ? '، مع أخطاء في الأصوات (' + a.sounds.join('، ') + ')' : '، دون أخطاء ملحوظة') + (a.proc.length ? '. الأنماط الظاهرة: ' + a.proc.map(function (x) { return x.p.name; }).join('، ') : '') + '.');
    if (d.fluency && d.fluency.syl) { var f = fluStats(d.fluency); out.push('الطلاقة: نسبة التأتأة ' + AR(f.pss) + '٪ في مهمة ' + (d.fluency.task || 'الكلام') + ' (' + f.band[0] + ')' + ((d.fluency.sec || []).length ? '، مع سلوكيات مصاحبة: ' + d.fluency.sec.join('، ') : '') + '.'); }
    if (d.voice && (d.voice.mpt || d.voice.at)) { var v = d.voice, sz = v.s && v.z ? Math.round(v.s * 100 / v.z) / 100 : null, R = v.ratings || {}; var hi = D.VOICE.filter(function (x) { return (+R[x.id] || 0) >= 2; }).map(function (x) { return x.t; }); out.push('الصوت: أقصى زمن إطالة ' + (v.mpt ? AR(v.mpt) + ' ثانية' : 'غير مقاس') + (sz ? '، ونسبة س/ز ' + AR(sz) : '') + (hi.length ? '، مع ' + hi.join(' و') + ' بدرجة متوسطة فأعلى' : '') + '.'); }
    if (d.lang && d.lang.at) { var L = langStats(d.lang); var parts = []; if (L.recep.n) parts.push('الاستقبالية ' + AR(L.recep.pc) + '٪ (' + D.langBand(L.recep.pc)[0] + ')'); if (L.expr.n) parts.push('التعبيرية ' + AR(L.expr.pc) + '٪ (' + D.langBand(L.expr.pc)[0] + ')'); if (L.mlu) parts.push('متوسط طول الجملة ' + AR(L.mlu) + ' كلمة'); if (parts.length) out.push('اللغة: ' + parts.join('، ') + '.'); }
    if (d.oral && d.oral.at) { var o = d.oral.items || {}, bad = []; D.ORAL.forEach(function (g, gi) { g.items.forEach(function (x, ii) { if (o[gi + '-' + ii] === 0) bad.push(x); }); }); out.push('الفحص الفمي: ' + (bad.length ? 'يحتاج متابعة في: ' + bad.join('، ') : 'أعضاء النطق سليمة بنية ووظيفة') + '.'); }
    return out;
  }
  function pReport(s, d) {
    var dg = d.diag || { list: [], recs: [] }, sum = autoSummary(s, d);
    return '<div class="card"><h3>🧠 نتائج التقييم (مولّدة تلقائياً)</h3>' + (sum.length ? '<ul style="margin:0;padding-right:20px;line-height:2.1">' + sum.map(function (x) { return '<li>' + E(x) + '</li>'; }).join('') + '</ul>' : '<div class="empty">طبّق أدوات التقييم أولاً من تبويب «التقييم»</div>') + '</div>' +
      '<div class="card"><h3>🩺 الانطباع التشخيصي</h3><div class="row">' + D.DIAG.map(function (x) { var on = dg.list.indexOf(x) >= 0; return '<button class="chip ' + (on ? '' : 'gray') + '" data-dg="' + E(x) + '" style="cursor:pointer;border:1px solid ' + (on ? 'var(--p3)' : 'transparent') + ';padding:7px 12px">' + (on ? '✓ ' : '') + E(x) + '</button>'; }).join('') + '</div><label class="f" style="margin-top:12px">ملخص المعلم وملاحظاته<textarea class="in" data-dgt="summary">' + E(dg.summary || '') + '</textarea></label></div>' +
      '<div class="card"><h3>✅ التوصيات</h3><div class="row">' + D.RECS.map(function (x) { var on = dg.recs.indexOf(x) >= 0; return '<button class="chip ' + (on ? 'ok' : 'gray') + '" data-rc="' + E(x) + '" style="cursor:pointer;border:0;padding:7px 12px">' + (on ? '✓ ' : '') + E(x) + '</button>'; }).join('') + '</div><label class="f" style="margin-top:12px">توصيات إضافية<textarea class="in" data-dgt="extra">' + E(dg.extra || '') + '</textarea></label>' +
      '<div class="row" style="margin-top:6px"><button class="btn g" data-act="printReport">🖨️ طباعة تقرير التشخيص</button></div></div>';
  }

  // ---- الخطة
  function pPlan(s, d) {
    var P = d.plan || { goals: [] };
    return '<div class="card"><h3>🎯 الخطة الفردية ' + (P.at ? '<span class="chip ok">' + E(hj(new Date(P.at))) + '</span>' : '') + '</h3><div class="grid g4"><label class="f">نوع الجلسات<select class="in" data-pl="type">' + ['فردية', 'جماعية', 'فردية وجماعية'].map(function (x) { return '<option' + (P.type === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label><label class="f">عدد الجلسات أسبوعياً<input class="in" type="number" min="1" max="5" data-pl="freq" value="' + E(P.freq || s.freq || 2) + '"></label><label class="f">مدة الجلسة (دقيقة)<input class="in" type="number" data-pl="mins" value="' + E(P.mins || 35) + '"></label><label class="f">موعد المراجعة<input class="in" type="date" data-pl="review" value="' + E(P.review || '') + '"></label></div>' +
      '<div class="row"><button class="btn" data-w data-act="addGoal">＋ إضافة هدف من البنك</button><button class="btn w" data-w data-act="customGoal">✍️ هدف خاص</button><button class="btn g" data-act="printPlan">🖨️ طباعة الخطة</button></div></div>' +
      ((P.goals || []).length ? P.goals.map(function (g, gi) {
        var dm = D.DOMAINS[g.d] || { icon: '🎯', name: '', color: '#3F2E63' }, a = lastAcc(d, g.id), ser = accSeries(d, g.id);
        var met = ser.length >= 3 && ser.slice(-3).every(function (x) { return x.v >= 80; });
        return '<div class="card" style="border-right:5px solid ' + dm.color + '"><div class="row" style="justify-content:space-between;align-items:flex-start"><div style="flex:1;min-width:220px"><span class="chip" style="background:' + dm.color + '18;color:' + dm.color + '">' + dm.icon + ' ' + dm.name + '</span> ' + (met ? '<span class="chip ok">🏅 تحقق المعيار</span>' : '') + '<div style="font-weight:900;font-size:1rem;margin-top:8px;line-height:1.7">' + AR(gi + 1) + '. ' + E(g.l) + '</div></div><div class="row"><b style="color:var(--p);font-size:1.3rem">' + (a == null ? '—' : AR(a) + '٪') + '</b><button class="btn s r" data-w data-delgoal="' + g.id + '">🗑️</button></div></div>' +
          '<ol style="margin:8px 0 0;padding-right:20px;line-height:2;font-size:.9rem">' + g.o.map(function (o) { return '<li>' + E(o) + '</li>'; }).join('') + '</ol>' +
          '<div class="row" style="margin-top:8px;font-size:.8rem;color:var(--mut);font-weight:700"><span>📏 المعيار: ' + E(g.crit || '٨٠٪ في ٣ جلسات متتالية') + '</span><span>📅 ' + E(g.start ? hj(g.start, { day: 'numeric', month: 'short' }) : '') + ' — ' + E(g.end ? hj(g.end, { day: 'numeric', month: 'short', year: 'numeric' }) : '') + '</span></div>' + (ser.length ? spark(ser, dm.color) : '') + '</div>';
      }).join('') : '<div class="card"><div class="empty">لا توجد أهداف بعد — أضف من بنك الأهداف الجاهز</div></div>');
  }
  function spark(ser, color) {
    var w = 600, h = 120, n = ser.length, pad = 24;
    var X = function (i) { return n === 1 ? w / 2 : pad + i * (w - pad * 2) / (n - 1); }, Y = function (v) { return h - 18 - v * (h - 36) / 100; };
    var pts = ser.map(function (p, i) { return X(i) + ',' + Y(p.v); }).join(' ');
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" style="width:100%;height:120px;margin-top:8px;background:#FBF9FE;border-radius:12px" preserveAspectRatio="none"><line x1="0" x2="' + w + '" y1="' + Y(80) + '" y2="' + Y(80) + '" stroke="#0F7A62" stroke-dasharray="5 5" stroke-width="1.5"/><text x="6" y="' + (Y(80) - 4) + '" font-size="11" fill="#0F7A62" font-family="Tajawal">المعيار ٨٠٪</text><polyline points="' + pts + '" fill="none" stroke="' + color + '" stroke-width="3" stroke-linejoin="round"/>' + ser.map(function (p, i) { return '<circle cx="' + X(i) + '" cy="' + Y(p.v) + '" r="4.5" fill="#fff" stroke="' + color + '" stroke-width="2.5"><title>' + p.date + ': ' + p.v + '%</title></circle>'; }).join('') + '</svg>';
  }
  function goalPicker(s, d, cb) {
    var cur = (s.domains || [])[0] || 'artic';
    var art = articStats(d);
    modal('📋 إضافة هدف من البنك', '<div class="seg" id="gpD" style="margin-bottom:10px">' + Object.keys(D.GOALS).map(function (k) { return '<button data-d="' + k + '" class="' + (k === cur ? 'on' : '') + '">' + D.DOMAINS[k].icon + ' ' + D.DOMAINS[k].short + '</button>'; }).join('') + '</div><div class="grid g2" id="gpFill"></div><div id="gpL"></div>', []);
    function draw(dm) {
      var fill = '';
      if (dm === 'artic') fill = '<label class="f">الصوت المستهدف<select class="in" id="gpS">' + D.SOUNDS.map(function (x) { return '<option' + (art.sounds[0] === x.s ? ' selected' : '') + '>' + x.s + '</option>'; }).join('') + '</select></label>';
      if (dm === 'phon') fill = '<label class="f">العملية الفونولوجية<select class="in" id="gpP">' + D.PROCESSES.map(function (x) { return '<option' + (art.proc[0] && art.proc[0].p.id === x.id ? ' selected' : '') + '>' + x.name + '</option>'; }).join('') + '</select></label>';
      $('#gpFill').innerHTML = fill;
      $('#gpL').innerHTML = D.GOALS[dm].map(function (g, i) { return '<div class="card" style="margin:8px 0;padding:12px"><b style="color:var(--p)">' + E(g.l) + '</b><div style="margin-top:6px">' + g.o.map(function (o, oi) { return '<label style="display:flex;gap:8px;align-items:flex-start;font-size:.86rem;padding:3px 0;cursor:pointer"><input type="checkbox" data-gi="' + i + '" data-oi="' + oi + '"' + (oi < 3 ? ' checked' : '') + '> ' + E(o) + '</label>'; }).join('') + '</div><button class="btn s" style="margin-top:8px" data-add="' + i + '">＋ إضافة هذا الهدف</button></div>'; }).join('');
      $$('#gpL [data-add]').forEach(function (b) { b.onclick = function () {
        var g = D.GOALS[dm][+b.dataset.add], sv = $('#gpS') ? $('#gpS').value : '', pv = $('#gpP') ? $('#gpP').value : '';
        var f = function (t) { return t.replace(/\{s\}/g, sv).replace(/\{p\}/g, pv); };
        var os = $$('#gpL input[data-gi="' + b.dataset.add + '"]').filter(function (x) { return x.checked; }).map(function (x) { return f(g.o[+x.dataset.oi]); });
        cb({ id: uid(), d: dm, l: f(g.l), o: os, crit: '٨٠٪ في ٣ جلسات متتالية', start: today(), end: new Date(Date.now() + 100 * 864e5).toLocaleDateString('en-CA') });
        closeModal();
      }; });
    }
    $$('#gpD [data-d]').forEach(function (b) { b.onclick = function () { $$('#gpD button').forEach(function (x) { x.classList.toggle('on', x === b); }); draw(b.dataset.d); }; });
    draw(cur);
  }

  // ---- الجلسات
  function pSessions(s, d) {
    var ss = (d.sessions || []).slice().sort(function (a, b) { return a.date < b.date ? 1 : -1; }), G = d.plan.goals || [];
    var gmap = {}; G.forEach(function (g) { gmap[g.id] = g; });
    return '<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">📝 سجل الجلسات <small>' + AR(ss.length) + ' جلسة</small></h3><button class="btn" data-w data-act="addSession">＋ تسجيل جلسة</button></div></div>' +
      (G.length ? '<div class="card"><h3>📈 منحنى التقدّم لكل هدف</h3>' + G.map(function (g) { var ser = accSeries(d, g.id), dm = D.DOMAINS[g.d] || { color: '#3F2E63', icon: '🎯' }; return '<div style="margin-bottom:14px"><div style="font-weight:800;font-size:.88rem">' + dm.icon + ' ' + E(g.l) + '</div>' + (ser.length ? spark(ser, dm.color) : '<div class="empty" style="padding:10px">لا توجد بيانات بعد</div>') + '</div>'; }).join('') + '</div>' : '') +
      '<div class="card"><div class="tw"><table class="t"><thead><tr><th>التاريخ</th><th>النوع</th><th>الأهداف والدقة</th><th>ملاحظات</th><th></th></tr></thead><tbody>' + (ss.map(function (x) { return '<tr><td style="white-space:nowrap"><b>' + E(hj(x.date, { weekday: 'short', day: 'numeric', month: 'short' })) + '</b><div style="font-size:.72rem;color:var(--mut)">' + AR(x.mins || 35) + ' دقيقة</div></td><td>' + E(x.type || '') + (x.home ? '<div><span class="chip ok" style="margin-top:3px">🏠 واجب منزلي</span></div>' : '') + '</td><td>' + (x.goals || []).map(function (g) { var a = pc(g.c, g.t), gg = gmap[g.gid]; return '<div style="font-size:.8rem;margin:2px 0"><span class="chip ' + (a >= 80 ? 'ok' : a >= 50 ? 'warn' : 'bad') + '">' + AR(a) + '٪</span> ' + AR(g.c) + '/' + AR(g.t) + ' — ' + E(gg ? gg.l.slice(0, 50) : 'هدف محذوف') + '</div>'; }).join('') + '</td><td style="font-size:.82rem;max-width:220px">' + E(x.note || '') + '</td><td><button class="btn s r" data-w data-delses="' + x.id + '">🗑️</button></td></tr>'; }).join('') || '<tr><td colspan="5" class="empty">لا توجد جلسات بعد</td></tr>') + '</tbody></table></div></div>';
  }
  function sessionForm(s, d, pre) {
    var G = d.plan.goals || [];
    if (!G.length) { toast('أضف أهدافاً للخطة أولاً'); S.ptab = 'plan'; rerenderP(); return; }
    modal('📝 تسجيل جلسة — ' + s.name, '<div class="grid g3"><label class="f">التاريخ<input class="in" type="date" id="sD" value="' + today() + '"></label><label class="f">المدة (دقيقة)<input class="in" type="number" id="sM" value="' + (d.plan.mins || 35) + '"></label><label class="f">النوع<select class="in" id="sT"><option>فردية</option><option>جماعية</option></select></label></div>' +
      G.map(function (g) { var p = pre && pre.gid === g.id ? pre : null; return '<div class="card" style="padding:12px;margin:8px 0"><b style="font-size:.88rem">' + E(g.l) + '</b><div class="row" style="margin-top:8px"><label class="f" style="margin:0;flex:1">صحيح<input class="in" type="number" min="0" data-sc="' + g.id + '" value="' + (p ? p.c : '') + '"></label><label class="f" style="margin:0;flex:1">من محاولات<input class="in" type="number" min="0" data-st="' + g.id + '" value="' + (p ? p.t : '') + '"></label><div class="row" style="gap:4px;margin-top:18px"><button class="btn s" type="button" data-plus="' + g.id + '">✓ +١</button><button class="btn s r" type="button" data-minus="' + g.id + '">✗ +١</button></div></div></div>'; }).join('') +
      '<label class="f">ملاحظات الجلسة<textarea class="in" id="sN"></textarea></label><label style="display:flex;gap:8px;align-items:center;font-weight:800;font-size:.86rem"><input type="checkbox" id="sH" checked> أُعطي الطالب تدريباً منزلياً</label>',
      [['حفظ الجلسة', '', function () {
        var goals = G.map(function (g) { var c = +($('[data-sc="' + g.id + '"]').value || 0), t = +($('[data-st="' + g.id + '"]').value || 0); return t ? { gid: g.id, c: Math.min(c, t), t: t } : null; }).filter(Boolean);
        d.sessions.push({ id: uid(), date: $('#sD').value || today(), mins: +$('#sM').value || 35, type: $('#sT').value, goals: goals, note: $('#sN').value.trim(), home: $('#sH').checked });
        saveDoc(s.id); closeModal(); toast('✓ تم تسجيل الجلسة'); S.ptab = 'sessions'; rerenderP();
      }]]);
    $$('[data-plus],[data-minus]').forEach(function (b) { b.onclick = function () { var id = b.dataset.plus || b.dataset.minus, c = $('[data-sc="' + id + '"]'), t = $('[data-st="' + id + '"]'); t.value = (+t.value || 0) + 1; if (b.dataset.plus) c.value = (+c.value || 0) + 1; else c.value = +c.value || 0; }; });
  }

  // ---- التدريب المنزلي
  function pHome(s, d) {
    var art = articStats(d), snd = (d.home && d.home.sound) || art.sounds[0] || 'ر';
    var o = D.SOUNDS.filter(function (x) { return x.s === snd; })[0] || D.SOUNDS[16];
    return '<div class="card"><h3>🏠 ورقة التدريب المنزلي <small>تُطبع وتُرسل لولي الأمر أسبوعياً</small></h3><div class="grid g3"><label class="f">الصوت المستهدف<select class="in" id="hmS">' + D.SOUNDS.map(function (x) { return '<option' + (x.s === snd ? ' selected' : '') + '>' + x.s + '</option>'; }).join('') + '</select></label><label class="f">المستوى<select class="in" id="hmL"><option value="w">كلمات</option><option value="s">جمل</option><option value="ws" selected>كلمات وجمل</option></select></label><label class="f">ملاحظة لولي الأمر<input class="in" id="hmN" value="' + E((d.home && d.home.note) || 'تدرّب مع ابنك ١٠ دقائق يومياً، وامدحه عند النطق الصحيح.') + '"></label></div>' +
      '<div class="row"><button class="btn g" data-act="printHome">🖨️ طباعة الورقة</button><button class="btn l" data-act="drillStu" data-s="' + snd + '">▶️ تدريب تفاعلي الآن</button></div></div>' +
      '<div class="card"><h3>👀 معاينة</h3><div class="grid g3">' + o.w.map(function (w, i) { return '<div class="kpi" style="flex-direction:column;text-align:center"><div style="font-size:2.4rem">' + w[1] + '</div><b style="font-size:1.2rem">' + E(w[0]) + '</b><span>' + D.POS[i] + '</span></div>'; }).join('') + '</div><ul style="line-height:2.1;margin-top:10px">' + (D.SENT[snd] || []).map(function (x) { return '<li>' + E(x) + '</li>'; }).join('') + '</ul></div>';
  }

  // ------------------------------------------------------------ المسح الشامل
  var scrFilter = '';
  function vScreen() {
    var sc = S.cl.screenings || [], cnt = { pass: 0, watch: 0, refer: 0 }, byD = {};
    sc.forEach(function (x) { var r = D.screenResult(x.ans); cnt[r.dec]++; Object.keys(r.flags).forEach(function (k) { byD[k] = (byD[k] || 0) + 1; }); });
    var list = sc.filter(function (x) { return !scrFilter || D.screenResult(x.ans).dec === scrFilter; }).slice().reverse();
    return '<div class="pg-h"><div><h2>🔎 المسح الشامل</h2><p>فحص سريع (٣–٥ دقائق للطالب) لكل طلاب المدرسة: ذوي الإعاقة والتعليم العام. ١٢ بنداً تغطي النطق والطلاقة والصوت واللغة، والنتيجة تلقائية: سليم، أو متابعة، أو إحالة للتقييم.</p></div><div class="row"><button class="btn g" data-w data-act="newScreen">＋ مسح طالب</button><button class="btn w" data-act="printScreen">🖨️ نموذج المسح الورقي</button></div></div>' +
      '<div class="grid g4" style="margin-bottom:14px">' + kpi('🔎', sc.length, 'طالب تم مسحه', '#F1EBFA') + kpi('✅', cnt.pass, 'سليم', '#E8F7F1') + kpi('👁️', cnt.watch, 'متابعة', '#FEF3C7') + kpi('📨', cnt.refer, 'إحالة للتقييم', '#FDECEA') + '</div>' +
      '<div class="grid g2"><div class="card"><h3>📊 المؤشرات حسب المجال</h3>' + (Object.keys(byD).length ? Object.keys(byD).sort(function (a, b) { return byD[b] - byD[a]; }).map(function (k) { return '<div style="margin:8px 0"><div class="row" style="justify-content:space-between;font-weight:800;font-size:.86rem"><span>' + D.DOMAINS[k].icon + ' ' + D.DOMAINS[k].name + '</span><span>' + AR(byD[k]) + ' طالب</span></div><div class="bar" style="margin-top:4px"><i style="width:' + pc(byD[k], sc.length) + '%;background:' + D.DOMAINS[k].color + '"></i></div></div>'; }).join('') : '<div class="empty">لا توجد مؤشرات</div>') + '</div>' +
      '<div class="card"><h3>🧭 خطوات المسح الشامل</h3><ol style="margin:0;padding-right:20px;line-height:2.1;font-size:.88rem"><li>نسّق مع وكيل الشؤون التعليمية جدول المرور على الفصول.</li><li>حادث الطالب دقيقتين (اسمه، هواياته، وصف صورة) واطلب قراءة سطرين.</li><li>عبّئ البنود الـ١٢ — النتيجة تظهر فوراً.</li><li>«متابعة»: ملاحظة صفية خلال أسبوعين ثم إعادة مسح.</li><li>«إحالة»: دراسة حالة + تقييم شامل + إشعار ولي الأمر.</li></ol></div></div>' +
      '<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h3 style="margin:0">📋 نتائج المسح</h3><div class="seg" id="scF"><button data-f="" class="' + (!scrFilter ? 'on' : '') + '">الكل</button><button data-f="refer" class="' + (scrFilter === 'refer' ? 'on' : '') + '">إحالة</button><button data-f="watch" class="' + (scrFilter === 'watch' ? 'on' : '') + '">متابعة</button><button data-f="pass" class="' + (scrFilter === 'pass' ? 'on' : '') + '">سليم</button></div></div><div class="tw"><table class="t"><thead><tr><th>الطالب</th><th>الصف</th><th>البرنامج</th><th>المؤشرات</th><th>النتيجة</th><th></th></tr></thead><tbody>' +
      (list.map(function (x) { var r = D.screenResult(x.ans), dc = D.DEC[r.dec]; return '<tr><td><b>' + E(x.name) + '</b><div style="font-size:.72rem;color:var(--mut)">' + E(hj(x.date, { day: 'numeric', month: 'short' })) + '</div></td><td>' + E(x.grade) + ' / ' + E(x.cls) + '</td><td>' + progChip(x.prog) + '</td><td>' + Object.keys(r.flags).map(function (k) { return '<span title="' + D.DOMAINS[k].name + '">' + D.DOMAINS[k].icon + '</span>'; }).join(' ') + '</td><td><span class="chip" style="background:' + dc.bg + ';color:' + dc.c + '">' + dc.t + '</span></td><td class="row" style="gap:4px;flex-wrap:nowrap">' + (r.dec === 'refer' ? '<button class="btn s" data-w data-toStu="' + x.id + '">＋ للبرنامج</button>' : '') + '<button class="btn s w" data-w data-edScr="' + x.id + '">✏️</button></td></tr>'; }).join('') || '<tr><td colspan="6" class="empty">لا توجد نتائج</td></tr>') + '</tbody></table></div></div>';
  }
  function screenForm(x) {
    x = x || { prog: 'general', grade: GRADES[0], ans: {} };
    var ans = JSON.parse(JSON.stringify(x.ans || {}));
    modal('🔎 مسح طالب', '<div class="grid g2"><label class="f">اسم الطالب<input class="in" id="scN" value="' + E(x.name || '') + '"></label><label class="f">البرنامج<select class="in" id="scP">' + Object.keys(PROG).map(function (k) { return '<option value="' + k + '"' + (x.prog === k ? ' selected' : '') + '>' + PROG[k] + '</option>'; }).join('') + '</select></label><label class="f">الصف<select class="in" id="scG">' + GRADES.map(function (g) { return '<option' + (x.grade === g ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select></label><label class="f">الفصل<input class="in" id="scC" value="' + E(x.cls || '') + '"></label></div>' +
      '<div id="scItems">' + D.SCREEN.map(function (it) { return '<div class="row" style="justify-content:space-between;padding:7px 0;border-bottom:1px solid #F3EFF9"><span style="font-size:.86rem;flex:1;min-width:180px">' + D.DOMAINS[it.d].icon + ' ' + E(it.q) + '</span><span class="yn' + (it.rev ? ' rev' : '') + '"><button class="y' + (ans[it.id] === 1 ? ' on' : '') + '" data-q="' + it.id + '" data-n="1">نعم</button><button class="n' + (ans[it.id] === 0 ? ' on' : '') + '" data-q="' + it.id + '" data-n="0">لا</button></span></div>'; }).join('') + '</div><div id="scRes" style="margin-top:12px"></div>',
      [x.id ? ['🗑️ حذف', 'r', function () { S.cl.screenings = S.cl.screenings.filter(function (y) { return y.id !== x.id; }); saveCL(); closeModal(); render(); }] : null, ['حفظ', '', function () {
        var nm = $('#scN').value.trim(); if (!nm) { $('#scN').focus(); return; }
        var rec = x.id ? x : { id: uid(), date: today() };
        rec.name = nm; rec.prog = $('#scP').value; rec.grade = $('#scG').value; rec.cls = $('#scC').value.trim(); rec.ans = ans; delete rec.demo;
        if (!x.id) S.cl.screenings.push(rec);
        saveCL(); closeModal(); toast('✓ تم حفظ المسح'); render();
      }]].filter(Boolean));
    function res() { var r = D.screenResult(ans), dc = D.DEC[r.dec], done = D.SCREEN.filter(function (it) { return ans[it.id] != null; }).length; $('#scRes').innerHTML = '<div style="padding:10px 12px;border-radius:12px;background:' + dc.bg + ';color:' + dc.c + ';font-weight:900">النتيجة: ' + dc.t + ' <span style="font-weight:700;font-size:.8rem">(' + AR(done) + ' من ' + AR(D.SCREEN.length) + ' بنداً)</span></div>'; }
    $$('#scItems [data-q]').forEach(function (b) { b.onclick = function () { ans[b.dataset.q] = +b.dataset.n; $$('#scItems [data-q="' + b.dataset.q + '"]').forEach(function (y) { y.classList.toggle('on', y === b); }); res(); }; });
    // تعبئة افتراضية سريعة: الكل سليم
    if (!x.id) D.SCREEN.forEach(function (it) { if (ans[it.id] == null) { ans[it.id] = it.rev ? 1 : 0; } });
    $$('#scItems [data-q]').forEach(function (b) { b.classList.toggle('on', ans[b.dataset.q] === +b.dataset.n); });
    res();
  }

  // ------------------------------------------------------------ الإحالات
  function vReferral() {
    var R = S.cl.referrals || [];
    return '<div class="pg-h"><div><h2>📨 الإحالات</h2><p>إحالات المعلمين وأولياء الأمور. اطبع النموذج ووزّعه على المعلمين، وسجّل الإحالات الواردة هنا.</p></div><div class="row"><button class="btn g" data-w data-act="newRef">＋ تسجيل إحالة</button><button class="btn w" data-act="printRef">🖨️ نموذج الإحالة للمعلمين</button></div></div>' +
      '<div class="card"><div class="tw"><table class="t"><thead><tr><th>الطالب</th><th>الصف</th><th>المُحيل</th><th>سبب الإحالة</th><th>الحالة</th><th></th></tr></thead><tbody>' +
      (R.slice().reverse().map(function (r) { return '<tr><td><b>' + E(r.name) + '</b><div style="font-size:.72rem;color:var(--mut)">' + E(hj(r.date, { day: 'numeric', month: 'short' })) + '</div></td><td>' + E(r.grade || '') + ' / ' + E(r.cls || '') + '</td><td>' + E(r.by || '') + '</td><td style="font-size:.84rem">' + (r.domains || []).map(function (k) { return D.DOMAINS[k] ? D.DOMAINS[k].icon + ' ' + D.DOMAINS[k].short : ''; }).join('، ') + (r.note ? '<div style="color:var(--mut)">' + E(r.note) + '</div>' : '') + '</td><td><select class="in" data-w data-refst="' + r.id + '" style="margin:0;padding:6px 8px;font-size:.8rem">' + ['جديدة', 'قيد التقييم', 'أُدرج في البرنامج', 'لا يحتاج'].map(function (x) { return '<option' + (r.status === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></td><td><button class="btn s r" data-w data-delref="' + r.id + '">🗑️</button></td></tr>'; }).join('') || '<tr><td colspan="6" class="empty">لا توجد إحالات بعد</td></tr>') + '</tbody></table></div></div>';
  }
  function refForm() {
    modal('📨 تسجيل إحالة', '<div class="grid g2"><label class="f">اسم الطالب<input class="in" id="rN"></label><label class="f">المُحيل<input class="in" id="rB" placeholder="معلم المادة / ولي الأمر"></label><label class="f">الصف<select class="in" id="rG">' + GRADES.map(function (g) { return '<option>' + g + '</option>'; }).join('') + '</select></label><label class="f">الفصل<input class="in" id="rC"></label></div><div style="font-size:.8rem;font-weight:800;color:var(--mut);margin-bottom:6px">سبب الإحالة</div><div class="row" id="rD">' + Object.keys(D.DOMAINS).map(function (k) { return '<label class="chip gray" style="cursor:pointer;padding:6px 10px"><input type="checkbox" value="' + k + '" style="margin:0 0 0 4px">' + D.DOMAINS[k].icon + ' ' + D.DOMAINS[k].short + '</label>'; }).join('') + '</div><label class="f" style="margin-top:10px">وصف المشكلة<textarea class="in" id="rT"></textarea></label>',
      [['حفظ', '', function () { var n = $('#rN').value.trim(); if (!n) return $('#rN').focus(); S.cl.referrals = S.cl.referrals || []; S.cl.referrals.push({ id: uid(), date: today(), name: n, by: $('#rB').value.trim(), grade: $('#rG').value, cls: $('#rC').value.trim(), domains: $$('#rD input:checked').map(function (x) { return x.value; }), note: $('#rT').value.trim(), status: 'جديدة' }); saveCL(); closeModal(); render(); }]]);
  }

  // ------------------------------------------------------------ أدوات التقييم (دليل)
  function vTools() {
    var T = [
      ['🗣️', 'اختبار النطق المصوّر', AR(D.SOUNDS.length) + ' صوتاً عربياً في ٣ مواضع، يسجّل نوع الخطأ (إبدال، حذف، تشويه، إضافة) ويكتشف الأنماط الفونولوجية تلقائياً، مثل التقديم والوقفية وعدم التفخيم واللثغة.', 'artic'],
      ['🌊', 'تقييم الطلاقة', 'عدّاد لأنواع عدم الطلاقة يحسب نسبة التأتأة (SS%) وسرعة الكلام، ويرصد السلوكيات المصاحبة، مع تصنيف مبدئي للشدة.', 'fluency'],
      ['🎙️', 'تقييم الصوت', 'أقصى زمن إطالة، ونسبة س/ز، ومقياس إدراكي من ٧ أبعاد (الخشونة، الهمس، الإجهاد، الحدة، الشدة، الخنة)، وسجل العادات الصوتية.', 'voice'],
      ['💬', 'تقييم اللغة', '٥٤ بنداً للغة الاستقبالية والتعبيرية، و٨ بنود للغة الاجتماعية، مع محلل عيّنة لغوية يحسب متوسط طول الجملة وتنوّع المفردات.', 'lang'],
      ['🦷', 'الفحص الفمي الحركي', 'فحص بنية ووظيفة الشفاه واللسان والأسنان وسقف الحلق، مع قياس سرعة التناوب الحركي (DDK) بعدّاد ٥ ثوانٍ.', 'oral'],
      ['🪪', 'دراسة الحالة', 'التاريخ الأسري والصحي والنمائي والتعليمي، يُعبّأ مع ولي الأمر.', 'info'],
      ['📄', 'تقرير التشخيص', 'يُولّد ملخص النتائج تلقائياً من التقييمات، مع الانطباع التشخيصي والتوصيات، جاهزاً للطباعة.', 'report']
    ];
    return '<div class="pg-h"><div><h2>🩺 أدوات التقييم والتشخيص</h2><p>كل الأدوات داخل ملف الطالب. اختر طالباً ثم افتح الأداة. النتائج تُحسب فوراً وتُحفظ تلقائياً.</p></div></div>' +
      '<div class="note" style="margin-bottom:14px">ℹ️ أدوات وصفية من إعداد المنصة للمسح والتقييم وتحديد الأهداف، صُممت للبيئة السعودية واللهجة المحلية. لا تغني عن الاختبارات المقننة عند الحاجة لتشخيص رسمي أو إحالة خارجية.</div>' +
      '<div class="lib">' + T.map(function (t) { return '<div class="lc" data-tool="' + t[3] + '"><span class="i">' + t[0] + '</span><b>' + t[1] + '</b><p>' + t[2] + '</p></div>'; }).join('') + '</div>';
  }
  function pickStudent(cb) {
    var st = (S.cl.students || []).filter(function (s) { return s.status !== 'done'; });
    modal('اختر الطالب', st.map(function (s) { return '<button class="lc" style="display:flex;gap:10px;align-items:center;width:100%;margin-bottom:8px;text-align:right;font-family:inherit" data-pick="' + s.id + '"><b style="margin:0;flex:1">' + E(s.name) + '</b>' + doms(s) + '</button>'; }).join('') || '<div class="empty">أضف طالباً أولاً</div>', []);
    $$('[data-pick]').forEach(function (b) { b.onclick = function () { closeModal(); cb(b.dataset.pick); }; });
  }

  // ------------------------------------------------------------ مكتبة التدريبات
  function vLibrary() {
    var ex = S.ex || 'sounds';
    var tabs = [['sounds', '🔤 بطاقات الأصوات'], ['pairs', '⚖️ الثنائيات الصغرى'], ['fluency', '🌊 الطلاقة'], ['voice', '🎙️ صحة الصوت'], ['oral', '🦷 التمارين الفمية'], ['lang', '💬 أنشطة اللغة']];
    var h = '<div class="pg-h"><div><h2>🎯 مكتبة التدريبات</h2><p>مواد علاجية جاهزة للجلسة: بطاقات تفاعلية تعرضها على الشاشة أو الجهاز اللوحي، مع عدّاد صحيح/خطأ يُحفظ في جلسة الطالب.</p></div></div><div class="tabs" id="exT">' + tabs.map(function (t) { return '<button data-ex="' + t[0] + '" class="' + (ex === t[0] ? 'on' : '') + '">' + t[1] + '</button>'; }).join('') + '</div>';
    if (ex === 'sounds') {
      var cur = S.exS || 'ر', o = D.SOUNDS.filter(function (x) { return x.s === cur; })[0];
      h += '<div class="card"><h3>اختر الصوت</h3><div class="sndgrid">' + D.SOUNDS.map(function (x) { return '<button data-exs="' + x.s + '" class="' + (x.s === cur ? 'on' : '') + '">' + x.s + '</button>'; }).join('') + '</div></div>' +
        '<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">صوت /' + cur + '/ <small>' + o.place + (o.emph ? ' · مفخّم' : '') + '</small></h3><button class="btn g" data-act="drill" data-s="' + cur + '">▶️ ابدأ التدريب التفاعلي</button></div>' +
        '<div style="font-weight:900;color:var(--p2);margin:14px 0 6px">١. المقاطع</div><div class="row">' + D.syllables(cur).map(function (x) { return '<span class="chip" style="font-size:1.25rem;padding:8px 16px">' + x + '</span>'; }).join('') + '</div>' +
        '<div style="font-weight:900;color:var(--p2);margin:14px 0 6px">٢. الكلمات</div><div class="grid g3">' + o.w.map(function (w, i) { return '<div class="kpi" style="flex-direction:column;text-align:center"><div style="font-size:2.6rem">' + w[1] + '</div><b style="font-size:1.25rem">' + E(w[0]) + '</b><span>' + D.POS[i] + '</span></div>'; }).join('') + '</div>' +
        '<div style="font-weight:900;color:var(--p2);margin:14px 0 6px">٣. الجمل</div><ul style="line-height:2.2;margin:0;font-size:1.02rem">' + (D.SENT[cur] || []).map(function (x) { return '<li>' + hl(x, cur) + '</li>'; }).join('') + '</ul>' +
        '<div class="note" style="margin-top:12px">🪜 التسلسل العلاجي: الصوت منفرداً ← المقاطع ← الكلمات (أول، وسط، آخر) ← الجمل ← القراءة ← المحادثة الموجهة ← الكلام التلقائي. انتقل للمستوى التالي عند تحقيق ٨٠٪ في ٣ جلسات.</div></div>';
    } else if (ex === 'pairs') {
      h += '<div class="note" style="margin-bottom:12px">الثنائيات الصغرى: كلمتان تختلفان في صوت واحد فيتغير المعنى. اطلب من الطالب أن يشير للكلمة التي تنطقها (تمييز سمعي)، ثم أن ينطق الكلمتين (إنتاج).</div><div class="lib">' + D.PAIRS.map(function (p, i) { return '<div class="lc" data-act="drillPair" data-i="' + i + '"><b style="font-size:1.1rem">/' + p.a + '/ ↔ /' + p.b + '/</b><p>' + p.w.map(function (w) { return w[0] + ' — ' + w[1]; }).join('<br>') + '</p></div>'; }).join('') + '</div>';
    } else if (ex === 'fluency') {
      h += '<div class="lib">' + D.TECH.fluency.map(function (t) { return '<div class="lc" style="cursor:default"><span class="i">' + t.i + '</span><b>' + t.t + '</b><p>' + t.d + '</p><ol style="font-size:.8rem;color:#43365a;line-height:1.9;padding-right:18px;margin:8px 0 0">' + t.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' + (t.ex.length ? '<div class="row" style="margin-top:8px">' + t.ex.map(function (x) { return '<span class="chip">' + x + '</span>'; }).join('') + '</div>' : '') + '</div>'; }).join('') + '</div><div class="card" style="margin-top:14px"><h3>🪜 هرم مواقف الكلام <small>من الأسهل للأصعب</small></h3><ol style="line-height:2.1;margin:0;padding-right:20px"><li>القراءة الجماعية مع المعلم</li><li>العدّ والأيام والأشهر</li><li>تسمية الصور</li><li>إجابات قصيرة</li><li>وصف صورة</li><li>محادثة مع المعلم</li><li>الحديث مع زميل</li><li>القراءة أمام الفصل</li><li>المشاركة في الإذاعة المدرسية</li><li>الحديث مع شخص غريب / الهاتف</li></ol></div>';
    } else if (ex === 'voice') {
      h += '<div class="lib">' + D.TECH.voice.map(function (t) { return '<div class="lc" style="cursor:default"><span class="i">' + t.i + '</span><b>' + t.t + '</b><p>' + t.d + '</p></div>'; }).join('') + '</div><div class="row" style="margin-top:12px"><button class="btn g" data-act="printVoice">🖨️ طباعة نشرة صحة الصوت</button></div>';
    } else if (ex === 'oral') {
      h += '<div class="note" style="margin-bottom:12px">تمارين داعمة قصيرة (٣–٥ دقائق) في بداية الجلسة أمام المرآة. تُستخدم كجزء من تدريب الكلام، لا بديلاً عنه.</div><div class="lib">' + D.TECH.oral.map(function (t) { return '<div class="lc" style="cursor:default"><span class="i">' + t.i + '</span><b>' + t.t + '</b><p>' + t.d + '</p></div>'; }).join('') + '</div>';
    } else if (ex === 'lang') {
      h += '<div class="lib">' + D.TECH.lang.map(function (t) { return '<div class="lc" style="cursor:default"><span class="i">' + t.i + '</span><b>' + t.t + '</b><p>' + t.d + '</p>' + (t.ex.length ? '<div class="row" style="margin-top:8px">' + t.ex.map(function (x) { return '<span class="chip">' + E(x) + '</span>'; }).join('') + '</div>' : '') + '</div>'; }).join('') + '</div>';
    }
    return h;
  }
  function hl(txt, s) { var b = s === 'هـ' ? 'ه' : s; return E(txt).split(b).join('<b style="color:#B45309">' + b + '</b>'); }

  // وضع التدريب التفاعلي
  // ---------- تسجيل نطق الطالب (يُحفظ بسرية في ملفه ويقيّمه الأخصائي) ----------
  var REC_OK = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  var RS = { on: false, mr: null, chunks: [], msg: '', t: null };
  function plain(h) { var d = document.createElement('div'); d.innerHTML = h; return (d.textContent || '').replace(/\s+/g, ' ').trim(); }
  function sayW(t) { try { if (window.ArTTS) return ArTTS.speak(t, { rate: 0.7 }); speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = 'ar-SA'; u.rate = 0.7; speechSynthesis.speak(u); } catch (e) {} }
  function recStart(sid, word, sub, repaint) {
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (st) {
      var mime = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].filter(function (m) { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } })[0] || '';
      var mr = new MediaRecorder(st, mime ? { mimeType: mime } : undefined); RS.mr = mr; RS.chunks = []; RS.on = true; RS.msg = '🔴 جارٍ التسجيل…';
      mr.ondataavailable = function (e) { if (e.data && e.data.size) RS.chunks.push(e.data); };
      mr.onstop = function () {
        st.getTracks().forEach(function (t) { t.stop(); }); RS.on = false;
        var type = (mr.mimeType || 'audio/webm').split(';')[0], blob = new Blob(RS.chunks, { type: type });
        if (blob.size < 800) { RS.msg = '⚠️ التسجيل قصير جداً'; repaint(); return; }
        RS.msg = '⏳ جارٍ الحفظ…'; repaint();
        var fr = new FileReader(); fr.onload = function () {
          var b64 = String(fr.result).split(',')[1], ext = /mp4/.test(type) ? 'm4a' : 'webm', id = uid(), path = ROOT + 'audio/' + sid + '/' + id + '.' + ext;
          MAAK.json('put', { path: path, base64: b64, contentType: type }).then(function () {
            return doc(sid).then(function (d) { d.audio = d.audio || []; d.audio.push({ id: id, path: path, type: type, word: word, sub: sub, date: today(), at: new Date().toISOString(), rating: '' }); saveDoc(sid); RS.msg = '✓ حُفظ التسجيل في ملف الطالب'; repaint(); });
          }).catch(function () { RS.msg = '⚠️ تعذّر حفظ التسجيل'; repaint(); });
        }; fr.readAsDataURL(blob);
      };
      mr.start(); clearTimeout(RS.t); RS.t = setTimeout(recStop, 8000); repaint();
    }).catch(function () { RS.on = false; RS.msg = '⚠️ اسمح للمتصفح باستخدام المايكروفون'; repaint(); });
  }
  function recStop() { clearTimeout(RS.t); try { if (RS.mr && RS.mr.state !== 'inactive') RS.mr.stop(); } catch (e) { RS.on = false; } }
  var AUD = {};
  function playRec(path) {
    if (AUD[path]) { new Audio(AUD[path]).play(); return; }
    MAAK.call('get', { path: path }).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { AUD[path] = URL.createObjectURL(b); new Audio(AUD[path]).play(); }).catch(function () { toast('⚠️ تعذّر تشغيل التسجيل'); });
  }
  function pRec(s, d) {
    var A = (d.audio || []).slice().sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
    var h = '<div class="note">🎙️ تسجيلات نطق الطالب من التدريب التفاعلي. التسجيلات سرية ولا يراها إلا الأخصائي والإدارة. استمع وقيّم كل تسجيل لتقارن التقدم عبر الأسابيع.</div>';
    if (!A.length) return h + '<div class="empty">لا توجد تسجيلات بعد. افتح «التدريب المنزلي» ← «▶️ تدريب تفاعلي» واضغط «🎙️ سجّل نطق الطالب».</div>';
    var by = {}; A.forEach(function (a) { (by[a.word] = by[a.word] || []).push(a); });
    var rated = A.filter(function (a) { return a.rating; }), good = rated.filter(function (a) { return a.rating === 'ok'; }).length;
    h += '<div class="card"><div class="row" style="justify-content:space-between"><b>عدد التسجيلات: ' + AR(A.length) + '</b><span>قُيّم: ' + AR(rated.length) + ' · صحيح: ' + (rated.length ? AR(pc(good, rated.length)) + '٪' : '—') + '</span></div></div>';
    Object.keys(by).forEach(function (w) {
      h += '<div class="card"><h3 style="margin:0 0 8px">' + E(w) + ' <small style="color:var(--mu)">' + E(by[w][0].sub || '') + '</small></h3>' + by[w].map(function (a) {
        return '<div class="row" style="justify-content:space-between;border-top:1px solid #F1ECF9;padding:6px 0"><span>' + E(hj(new Date(a.date + 'T12:00:00'))) + '</span><span>' +
          '<button class="btn l" data-act="recPlay" data-p="' + E(a.path) + '">▶ استمع</button> ' +
          (CAN ? '<button class="btn ' + (a.rating === 'ok' ? 'g' : 'l') + '" data-act="recRate" data-id="' + a.id + '" data-v="ok">✓ صحيح</button> <button class="btn ' + (a.rating === 'no' ? 'r' : 'l') + '" data-act="recRate" data-id="' + a.id + '" data-v="no">✗ يحتاج تدريب</button> <button class="btn l" data-act="recDel" data-id="' + a.id + '" title="حذف">🗑️</button>'
              : (a.rating === 'ok' ? '<span class="chip" style="background:#E8F7EE;color:#11612F">✓ صحيح</span>' : a.rating === 'no' ? '<span class="chip" style="background:#FDECEC;color:#B91C1C">يحتاج تدريب</span>' : '')) + '</span></div>';
      }).join('') + '</div>';
    });
    return h;
  }
  function drill(cards, title, sid) {
    var i = 0, ok = 0, no = 0, el = document.createElement('div'); el.className = 'drill';
    function paint() {
      var c = cards[i % cards.length];
      el.innerHTML = '<div class="dt"><button class="hb" data-x>✕ إنهاء</button><b>' + E(title) + '</b><span class="chip" style="background:rgba(255,255,255,.15);color:#fff">' + AR(i % cards.length + 1) + ' / ' + AR(cards.length) + '</span></div>' +
        '<div class="stage"><div class="emo">' + (c.e || '🗣️') + '</div><div class="wd">' + c.h + '</div><div class="sub">' + E(c.sub || '') + '</div></div>' +
        '<div class="score"><span>✓ ' + AR(ok) + '</span><span>✗ ' + AR(no) + '</span><span>' + (ok + no ? AR(pc(ok, ok + no)) + '٪' : '—') + '</span></div>' +
        (sid && CAN ? '<div class="rec"><button class="lis" data-l>🔊 اسمع الكلمة</button>' + (REC_OK ? '<button class="mic' + (RS.on ? ' on' : '') + '" data-r>' + (RS.on ? '⏹️ إيقاف التسجيل' : '🎙️ سجّل نطق الطالب') + '</button>' : '') + '<span class="rmsg">' + (RS.msg || '') + '</span></div>' : '<div class="rec"><button class="lis" data-l>🔊 اسمع الكلمة</button></div>') +
        '<div class="ctl"><button class="no" data-n>✗ خطأ</button><button class="nx" data-s>تخطّي</button><button class="yes" data-y>✓ صحيح</button></div>';
    }
    el.addEventListener('click', function (e) {
      var c0 = cards[i % cards.length];
      if (e.target.closest('[data-l]')) { sayW(plain(c0.h)); return; }
      if (e.target.closest('[data-r]')) { if (RS.on) recStop(); else recStart(sid, plain(c0.h), c0.sub || '', paint); paint(); return; }
      if (RS.on) recStop();
      RS.msg = '';
      if (e.target.closest('[data-y]')) { ok++; i++; paint(); } else if (e.target.closest('[data-n]')) { no++; i++; paint(); } else if (e.target.closest('[data-s]')) { i++; paint(); }
      else if (e.target.closest('[data-x]')) { el.remove(); if (ok + no && CAN) saveDrill(ok, no, title, sid); }
    });
    paint(); document.body.appendChild(el);
  }
  function saveDrill(ok, no, title, sid) {
    var done = function (id) {
      doc(id).then(function (d) {
        var s = stu(id), G = d.plan.goals || [];
        if (!G.length) { toast('النتيجة: ' + pc(ok, ok + no) + '٪ — أضف أهدافاً للخطة لحفظها'); return; }
        modal('حفظ نتيجة التدريب', '<div style="font-size:1.1rem;font-weight:900;color:var(--p);margin-bottom:10px">' + E(title) + ': ' + AR(ok) + ' / ' + AR(ok + no) + ' (' + AR(pc(ok, ok + no)) + '٪)</div><label class="f">الهدف<select class="in" id="dG">' + G.map(function (g) { return '<option value="' + g.id + '">' + E(g.l) + '</option>'; }).join('') + '</select></label>', [['حفظ في جلسة اليوم', '', function () {
          var gid = $('#dG').value, t = today(), ses = d.sessions.filter(function (x) { return x.date === t; })[0];
          if (!ses) { ses = { id: uid(), date: t, mins: d.plan.mins || 35, type: d.plan.type || 'فردية', goals: [], note: 'تدريب تفاعلي: ' + title, home: false }; d.sessions.push(ses); }
          var g = ses.goals.filter(function (x) { return x.gid === gid; })[0]; if (g) { g.c += ok; g.t += ok + no; } else ses.goals.push({ gid: gid, c: ok, t: ok + no });
          saveDoc(id); closeModal(); toast('✓ حُفظت في جلسة ' + s.name); if (S.view === 'profile') rerenderP();
        }]]);
      });
    };
    if (sid) done(sid); else if (confirm('حفظ النتيجة (' + pc(ok, ok + no) + '٪) في ملف طالب؟')) pickStudent(done);
  }
  function soundCards(s) {
    var o = D.SOUNDS.filter(function (x) { return x.s === s; })[0], c = [];
    D.syllables(s).forEach(function (x) { c.push({ e: '🗣️', h: x, sub: 'مقطع' }); });
    o.w.forEach(function (w, i) { c.push({ e: w[1], h: hl(w[0], s), sub: D.POS[i] }); });
    (D.SENT[s] || []).forEach(function (x) { c.push({ e: '💬', h: '<span style="font-size:.55em;line-height:1.6;display:block">' + hl(x, s) + '</span>', sub: 'جملة' }); });
    return c;
  }

  // ------------------------------------------------------------ بنك الأهداف
  function vGoals() {
    return '<div class="pg-h"><div><h2>📋 بنك الأهداف</h2><p>' + AR(Object.keys(D.GOALS).reduce(function (a, k) { return a + D.GOALS[k].length; }, 0)) + ' هدفاً طويل المدى، وتحت كل هدف أهداف قصيرة المدى متدرجة وقابلة للقياس. تُضاف لخطة الطالب بضغطة من تبويب «الخطة الفردية».</p></div></div>' +
      Object.keys(D.GOALS).map(function (k) { var dm = D.DOMAINS[k]; return '<div class="card" style="border-right:5px solid ' + dm.color + '"><h3>' + dm.icon + ' ' + dm.name + '</h3>' + D.GOALS[k].map(function (g) { return '<div style="margin:10px 0"><b style="line-height:1.8">🎯 ' + E(g.l.replace('{s}', '…').replace('{p}', '…')) + '</b><ol style="margin:4px 0 0;padding-right:22px;line-height:1.95;font-size:.88rem;color:#43365a">' + g.o.map(function (o) { return '<li>' + E(o.replace(/\{s\}/g, '…').replace(/\{p\}/g, '…')) + '</li>'; }).join('') + '</ol></div>'; }).join('') + '</div>'; }).join('');
  }

  // ------------------------------------------------------------ الجدول
  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
  function vSchedule() {
    var sch = S.cl.schedule || {};
    return '<div class="pg-h"><div><h2>🗓️ الجدول الأسبوعي للجلسات</h2><p>' + (CAN ? 'اضغط على أي حصة لإضافة طالب أو أكثر (جلسة جماعية).' : 'جدول جلسات البرنامج.') + '</p></div><div class="row"><button class="btn w" data-act="printSchedule">🖨️ طباعة الجدول</button></div></div>' +
      '<div class="card tw"><table class="t" style="min-width:760px"><thead><tr><th>اليوم</th>' + [1, 2, 3, 4, 5, 6, 7].map(function (p) { return '<th style="text-align:center">الحصة ' + AR(p) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      DAYS.map(function (d, di) { return '<tr><td><b>' + d + '</b></td>' + [1, 2, 3, 4, 5, 6, 7].map(function (p) { var ids = sch[di + '-' + p] || []; return '<td style="text-align:center;cursor:' + (CAN ? 'pointer' : 'default') + ';min-width:96px;height:62px;background:' + (ids.length ? '#F7F3FD' : '#fff') + '" data-slot="' + di + '-' + p + '">' + ids.map(function (id) { var s = stu(id); return s ? '<div class="chip" style="margin:2px 0;font-size:.7rem;max-width:100%;overflow:hidden;text-overflow:ellipsis">' + E(s.name.replace('طالب افتراضي — ', 'افتراضي ')) + '</div>' : ''; }).join('') + (ids.length > 1 ? '<div style="font-size:.64rem;color:var(--mut);font-weight:800">جماعية</div>' : '') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' +
      '<div class="card"><h3>📊 توزيع الحصص</h3><div class="row">' + (S.cl.students || []).filter(function (s) { return s.status !== 'done'; }).map(function (s) { var n = 0; Object.keys(sch).forEach(function (k) { if (sch[k].indexOf(s.id) >= 0) n++; }); var need = s.freq || 2; return '<span class="chip ' + (n >= need ? 'ok' : 'warn') + '">' + E(s.name.replace('طالب افتراضي — ', 'افتراضي ')) + ': ' + AR(n) + '/' + AR(need) + '</span>'; }).join('') + '</div></div>';
  }
  function slotForm(key) {
    var ids = (S.cl.schedule[key] || []).slice(), p = key.split('-');
    modal('🗓️ ' + DAYS[+p[0]] + ' — الحصة ' + AR(p[1]), (S.cl.students || []).filter(function (s) { return s.status !== 'done'; }).map(function (s) { return '<label style="display:flex;gap:10px;align-items:center;padding:8px;border-bottom:1px solid #F3EFF9;cursor:pointer;font-weight:700"><input type="checkbox" value="' + s.id + '"' + (ids.indexOf(s.id) >= 0 ? ' checked' : '') + '> ' + E(s.name) + ' ' + doms(s) + '</label>'; }).join(''), [['حفظ', '', function () { S.cl.schedule[key] = $$('.mdl input:checked').map(function (x) { return x.value; }); if (!S.cl.schedule[key].length) delete S.cl.schedule[key]; saveCL(); closeModal(); render(); }]]);
  }

  // ------------------------------------------------------------ الخطة السنوية
  function vAnnual() {
    return '<div class="pg-h"><div><h2>📅 الخطة السنوية للبرنامج</h2><p>العام الدراسي ١٤٤٨هـ — مراحل عمل برنامج اضطرابات النطق واللغة من التعريف حتى التقييم الختامي.</p></div><div class="row"><button class="btn w" data-act="printAnnual">🖨️ طباعة الخطة</button></div></div>' +
      '<div class="card">' + D.ANNUAL.map(function (a, i) { return '<div style="display:flex;gap:14px;padding:14px 0;' + (i ? 'border-top:1px solid #F3EFF9' : '') + '"><div style="flex:none;width:50px;height:50px;border-radius:15px;background:linear-gradient(135deg,var(--p),var(--p3));display:grid;place-items:center;font-size:1.4rem">' + a.i + '</div><div style="flex:1"><div class="row"><b style="font-size:1.02rem;color:var(--p)">' + AR(i + 1) + '. ' + a.p + '</b><span class="chip">' + a.w + '</span></div><div style="font-size:.88rem;color:#43365a;line-height:1.9;margin-top:4px">' + a.d + '</div></div></div>'; }).join('') + '</div>' +
      '<div class="grid g2"><div class="card"><h3>📏 معايير القبول في البرنامج</h3><ul style="line-height:2;margin:0;padding-right:20px;font-size:.88rem"><li>نتيجة «إحالة» في المسح الشامل أو إحالة من المعلم/الأسرة</li><li>اضطراب يؤثر على التحصيل أو التواصل في المدرسة</li><li>موافقة ولي الأمر الخطية</li><li>استبعاد ضعف السمع غير المعالج (إحالة أولاً)</li></ul></div>' +
      '<div class="card"><h3>🏁 معايير الإنهاء من البرنامج</h3><ul style="line-height:2;margin:0;padding-right:20px;font-size:.88rem"><li>تحقيق أهداف الخطة بمعيار ٨٠٪ في الكلام التلقائي</li><li>تعميم المهارة في الفصل بحسب تقرير المعلم</li><li>نسبة تأتأة أقل من ٣٪ مع اتجاه إيجابي نحو الكلام</li><li>متابعة لمدة شهر بعد الإنهاء</li></ul></div></div>';
  }

  // ------------------------------------------------------------ الطباعة (بنفس قالب خطط يسير)
  var SP_METHODS = ['النمذجة والمحاكاة', 'التدرج وتشكيل الاستجابة', 'التمييز السمعي', 'التلقين والإخفاء التدريجي', 'التغذية الراجعة الفورية', 'التعلم باللعب', 'لعب الأدوار', 'المراقبة الذاتية', 'أخرى'];
  var SP_AIDS = ['المرآة', 'البطاقات المصوّرة', 'الوسائل السمعية', 'التدريب التفاعلي على الجهاز اللوحي', 'ساعة الإيقاف', 'القصص والصور'];
  var SP_REINF = ['لفظي', 'مادي', 'معنوي', 'رمزي (نجوم)'];
  var SP_ASSESS = ['ملاحظة الأداء', 'تسجيل المحاولات ونسبة الدقة', 'المناقشة', 'التسجيل الصوتي', 'الاختبار'];
  var EVALS = ['تحقق', 'لم يتحقق', 'يعدل', 'يعاد'], FINALS = ['أتقن', 'لم يتقن'];
  var DOM_METH = { artic: [0, 1, 2, 4], phon: [2, 0, 1, 4], fluency: [0, 1, 7, 6], voice: [0, 4, 7], recep: [3, 5, 0], expr: [0, 3, 5, 6], prag: [6, 0, 4], oral: [0, 1, 5] };
  var DOM_AIDS = { artic: [0, 1, 3], phon: [1, 2, 3], fluency: [4, 2, 5], voice: [4, 2, 0], recep: [1, 5, 3], expr: [1, 5, 3], prag: [5, 1], oral: [0, 1] };
  var DOM_PROC = {
    artic: ['تهيئة: تمارين فمية قصيرة أمام المرآة (٣ دقائق).', 'التمييز السمعي: يميّز الطالب النطق الصحيح من الخاطئ في كلمات يقولها المعلم.', 'النمذجة: يوضح المعلم مخرج الصوت وطريقة نطقه، ويقلده الطالب أمام المرآة.', 'التدريب المتدرج حسب المستوى المستهدف (مقطع ← كلمة ← جملة) مع تسجيل المحاولات الصحيحة.', 'التعزيز والتغذية الراجعة الفورية بعد كل محاولة.', 'الختام: مراجعة سريعة وتسليم ورقة التدريب المنزلي.'],
    phon: ['تهيئة: نشاط استماع لكلمات تبدأ بالصوت المستهدف.', 'عرض ثنائيات صغرى والطلب من الطالب الإشارة للكلمة المنطوقة.', 'إنتاج الكلمتين وتوضيح اختلاف المعنى عند الخطأ.', 'التدريب على كلمات أحادية ثم متعددة المقاطع مع تسجيل المحاولات.', 'تعميم الصوت في جمل وألعاب لغوية.', 'الختام: تعزيز وتدريب منزلي.'],
    fluency: ['تهيئة: تمرين التنفس البطني والاسترخاء (٣ دقائق).', 'مراجعة أسلوب الطلاقة المستهدف ونمذجته من المعلم.', 'التدريب على الأسلوب في كلمات ثم عبارات ثم جمل.', 'التطبيق في مهمة كلام (قراءة / وصف صورة / محادثة) مع عدّ حالات عدم الطلاقة.', 'المراقبة الذاتية: يقيّم الطالب طلاقته ويحدد المواقف الصعبة.', 'الختام: تحديد موقف خارج الجلسة لتطبيق الأسلوب.'],
    voice: ['تهيئة: تمارين استرخاء الرقبة والكتفين.', 'تمرين التنفس البطني والإطالة على /آ/ مع قياس الزمن.', 'الهمهمة ثم الانتقال إلى المقاطع والكلمات بصوت مريح.', 'مراجعة سجل العادات الصوتية اليومي ومناقشة البدائل.', 'تطبيق الشدة المناسبة في مواقف تمثيلية.', 'الختام: تعزيز وتذكير بإرشادات صحة الصوت.'],
    recep: ['تهيئة: نشاط انتباه واستماع قصير.', 'عرض المفهوم أو المفردات بالصور والأشياء الحقيقية.', 'تنفيذ تعليمات متدرجة الصعوبة مع التلقين عند الحاجة ثم إخفائه.', 'أسئلة فهم حول صورة أو قصة قصيرة.', 'تسجيل الاستجابات الصحيحة وحساب الدقة.', 'الختام: تعزيز وتدريب منزلي.'],
    expr: ['تهيئة: حوار قصير حول اهتمامات الطالب.', 'عرض صور أو مواقف ونمذجة الجملة المستهدفة.', 'يكوّن الطالب جملاً مشابهة مع التوسيع والتصحيح غير المباشر.', 'نشاط سرد أو وصف باستخدام البطاقات.', 'تسجيل الاستجابات الصحيحة وحساب الدقة.', 'الختام: تعزيز وتدريب منزلي.'],
    prag: ['تهيئة: مناقشة موقف اجتماعي مصوّر.', 'نمذجة السلوك التواصلي المستهدف.', 'لعب أدوار في مواقف مدرسية واقعية.', 'تغذية راجعة وتقييم ذاتي.', 'تحديد موقف للتطبيق في الفصل.', 'الختام: تعزيز.'],
    oral: ['تهيئة أمام المرآة.', 'تمارين الشفاه ١٠ مرات.', 'تمارين اللسان ١٠ مرات.', 'تمارين النفخ والتحكم.', 'ربط الحركة بإنتاج الأصوات.', 'الختام: تمارين منزلية مصوّرة.']
  };
  var DOM_HW = { artic: 'ورقة التدريب المنزلي للصوت المستهدف (كلمات وجمل) ١٠ دقائق يومياً مع ولي الأمر.', phon: 'التدرب على قائمة الثنائيات الصغرى مع ولي الأمر يومياً.', fluency: 'تطبيق أسلوب الطلاقة عند قراءة صفحة يومياً وتسجيل المواقف في دفتر المتابعة.', voice: 'تعبئة سجل العادات الصوتية اليومي وشرب الماء بانتظام.', recep: 'تنفيذ تعليمات منزلية بسيطة وقراءة قصة مصوّرة مع ولي الأمر.', expr: 'التحدث عن اليوم الدراسي بثلاث جمل ووصف صورة مع ولي الأمر.', prag: 'تطبيق مهارة التحية وبدء الحديث مع أحد أفراد الأسرة يومياً.', oral: 'تمارين فمية أمام المرآة ٥ دقائق يومياً.' };
  function box(on) { return on ? '☑' : '☐'; }
  function termOf(d) { d = d ? new Date(d + (String(d).length === 10 ? 'T12:00' : '')) : new Date(); var m = d.getMonth(), dd = d.getDate(); return (m >= 7 || (m === 0 && dd < 15)) ? 1 : 2; }
  function TB(t) { return t === 1 ? '<span class="tb t1">الفصل الدراسي الأول</span>' : t === 2 ? '<span class="tb t2">الفصل الدراسي الثاني</span>' : '<span class="tb t0">الفصلان الدراسيان<br>الأول والثاني</span>'; }
  function HD(t) { return '<table class="hd"><tr><td class="hr">المملكة العربية السعودية<br>وزارة التعليم<br>الإدارة العامة للتعليم بمحافظة جدة<br>الشؤون التعليمية / إدارة تنمية القدرات<br>قسم ذوي الإعاقة<br>متوسطة مكة المكرمة<br>برنامج اضطرابات النطق واللغة</td><td class="hc"><img src="assets/plans/img/moe.jpg" alt="وزارة التعليم"></td><td class="hl">' + TB(t == null ? termOf() : t) + '</td></tr></table>'; }
  function PG(t, html, cls) { return '<section class="pg' + (cls ? ' ' + cls : '') + '">' + HD(t) + html + '</section>'; }
  function hd2(d) { return d ? E(hj(d, { day: 'numeric', month: 'numeric', year: 'numeric' })) : ''; }
  function stuT(s, extra) { return '<table class="l"><tr><th class="k">اسم الطالب</th><td class="tp">' + E(s.name) + '</td><th class="k2">الصف</th><td>' + E(s.grade) + ' / ' + E(s.cls) + '</td></tr><tr><th class="k">البرنامج</th><td>' + (PROG[s.prog] || '') + '</td><th class="k2">المجال</th><td>' + ((s.domains || []).map(function (d) { return D.DOMAINS[d] ? D.DOMAINS[d].short : ''; }).join('، ') || '—') + '</td></tr>' + (extra || '') + '</table>'; }
  function sigT(rows) { return '<table class="l sig">' + rows.map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + E(r[1] || '') + '</td><th class="s">التوقيع</th><td class="sv"></td></tr>'; }).join('') + '</table>'; }
  var SIG_STD = function () { return [['معلم البرنامج', user.name || ''], ['مدير المدرسة', 'أ. إبراهيم علي آل صمع'], ['المشرف التربوي', '']]; };
  function doPrint(html) {
    var a = $('#printArea'); a.innerHTML = '<div class="yp">' + html + '</div>';
    var fitPages = function () {
      // كل صفحة في ورقة واحدة: إذا زاد المحتوى عن الصفحة يُصغَّر تلقائياً
      var MM = 96 / 25.4, H = 285 * MM, old = a.getAttribute('style') || '';
      a.setAttribute('style', 'display:block;position:absolute;right:-10000px;top:0;width:200mm');
      $$('.pg', a).forEach(function (p) { var k = [].slice.call(p.children); k.forEach(function (c) { c.style.zoom = ''; }); var fl = [].slice.call(p.querySelectorAll('.proc,.tall')); fl.forEach(function (e) { e.style.height = ''; }); $$('table.l,table.g', p).forEach(function (t) { t.style.marginTop = ''; }); p.style.minHeight = '0'; var h = p.scrollHeight; p.style.minHeight = ''; if (h > H + 2) { var z = Math.max(0.7, (H - 6) / h).toFixed(3); k.forEach(function (c) { c.style.zoom = z; }); } else if (H - h > 24) { var gap = H - h - 12, tb = $$('table.l,table.g', p), used = 0; if (fl.length) { var g = Math.min(120, gap * 0.55 / fl.length); fl.forEach(function (e) { e.style.height = (e.offsetHeight + g) + 'px'; }); used = g * fl.length; } var rest = gap - used; if (tb.length && rest > 0) { var m = Math.min(44, rest / tb.length); tb.forEach(function (t) { t.style.marginTop = (6 + m) + 'px'; }); } } });
      a.setAttribute('style', old);
    };
    var go2 = function () { try { fitPages(); } catch (e) {} setTimeout(function () { window.print(); }, 250); };
    var fire = function () { try { Promise.all(['400', '700', '800', '900'].map(function (w) { return document.fonts.load(w + ' 16px Cairo', 'خط'); })).then(go2, go2); } catch (e) { go2(); } };
    var imgs = $$('img', a), n = imgs.length, c = 0;
    if (!n) return fire();
    imgs.forEach(function (im) { if (im.complete) { if (++c === n) fire(); } else im.onload = im.onerror = function () { if (++c === n) fire(); }; });
  }
  var ART = '<svg viewBox="0 0 240 170" xmlns="http://www.w3.org/2000/svg"><path d="M40 70c0-28 26-50 60-50s60 22 60 50-26 50-60 50c-8 0-16-1-23-4L45 130l10-26c-9-9-15-21-15-34z" fill="#E7F0FD" stroke="#1C7ED6" stroke-width="5"/><path d="M75 62h50M75 82h34" stroke="#1C7ED6" stroke-width="7" stroke-linecap="round"/><path d="M150 100c0-20 18-36 40-36s40 16 40 36-18 36-40 36c-6 0-11-1-16-3l-22 11 7-18c-6-7-9-16-9-26z" fill="#FFF1E6" stroke="#E8590C" stroke-width="5"/><circle cx="176" cy="100" r="5" fill="#E8590C"/><circle cx="192" cy="100" r="5" fill="#E8590C"/><circle cx="208" cy="100" r="5" fill="#E8590C"/></svg>';
  function resultRows(d) {
    var rows = [];
    var a = articStats(d); if (a.n) rows.push(['النطق', 'اختبار النطق المصوّر (' + AR(D.SOUNDS.length) + ' صوتاً × ٣ مواضع)', 'نسبة الأصوات الصحيحة ' + AR(a.pcc) + '٪', a.sounds.length ? 'أخطاء في: ' + a.sounds.join('، ') + (a.proc.length ? ' — الأنماط: ' + a.proc.map(function (x) { return x.p.name; }).join('، ') : '') : 'لا توجد أخطاء ملحوظة', d.artic.at]);
    if (d.fluency && d.fluency.syl) { var f = fluStats(d.fluency); rows.push(['الطلاقة', 'تحليل عيّنة كلام (' + E(d.fluency.task || '') + '، ' + AR(d.fluency.syl) + ' مقطعاً)', 'نسبة التأتأة ' + AR(f.pss) + '٪' + (f.rate ? ' — ' + AR(f.rate) + ' مقطع/دقيقة' : ''), f.band[0] + ((d.fluency.sec || []).length ? ' — سلوكيات مصاحبة: ' + d.fluency.sec.join('، ') : ''), d.fluency.at]); }
    if (d.voice && (d.voice.mpt || d.voice.at)) { var v = d.voice, sz = v.s && v.z ? Math.round(v.s * 100 / v.z) / 100 : null, R = v.ratings || {}, hi = D.VOICE.filter(function (x) { return (+R[x.id] || 0) >= 2; }).map(function (x) { return x.t; }); rows.push(['الصوت', 'القياسات الصوتية والمقياس الإدراكي', (v.mpt ? 'زمن الإطالة ' + AR(v.mpt) + ' ث' : '') + (sz ? ' — س/ز ' + AR(sz) : ''), (hi.length ? hi.join('، ') + ' (متوسط فأعلى)' : 'ضمن الحدود') + (sz && sz > 1.4 ? ' — نسبة س/ز مرتفعة' : ''), v.at]); }
    if (d.lang && d.lang.at) { var L = langStats(d.lang); if (L.recep.n) rows.push(['اللغة الاستقبالية', 'بنود الفهم (' + AR(L.recep.n) + ' بنداً)', AR(L.recep.pc) + '٪', D.langBand(L.recep.pc)[0], d.lang.at]); if (L.expr.n) rows.push(['اللغة التعبيرية', 'بنود التعبير (' + AR(L.expr.n) + ' بنداً)', AR(L.expr.pc) + '٪', D.langBand(L.expr.pc)[0], d.lang.at]); if (L.mlu) rows.push(['عيّنة اللغة', 'تحليل ' + AR(L.utt) + ' جملة', 'متوسط طول الجملة ' + AR(L.mlu) + ' كلمة', 'تنوّع المفردات ' + AR(L.ttr), d.lang.at]); if (L.prag.n) rows.push(['اللغة الاجتماعية', 'قائمة ملاحظة (' + AR(L.prag.n) + ' بنود)', AR(L.prag.pc) + '٪', D.langBand(L.prag.pc)[0], d.lang.at]); }
    if (d.oral && d.oral.at) { var o = d.oral.items || {}, bad = [], n = 0; D.ORAL.forEach(function (g, gi) { g.items.forEach(function (x, ii) { if (o[gi + '-' + ii] != null) n++; if (o[gi + '-' + ii] === 0) bad.push(x); }); }); rows.push(['الفحص الفمي الحركي', 'فحص البنية والوظيفة (' + AR(n) + ' بنداً)', bad.length ? AR(bad.length) + ' بنود تحتاج متابعة' : 'سليم', bad.join('، ') || 'أعضاء النطق سليمة', d.oral.at]); }
    return rows;
  }
  function splitDates(g) {
    var st = new Date((g.start || today()) + 'T12:00'), en = new Date((g.end || today()) + 'T12:00'), n = Math.max(1, g.o.length), step = (en - st) / n;
    return g.o.map(function (_, i) { return [new Date(st.getTime() + step * i).toLocaleDateString('en-CA'), new Date(st.getTime() + step * (i + 1) - (i < n - 1 ? 864e5 : 0)).toLocaleDateString('en-CA')]; });
  }
  var PR = {
    printPlan: function (s, d) {
      var P = d.plan || {}, G = P.goals || [], rows = resultRows(d);
      var st = G.map(function (g) { return g.start; }).filter(Boolean).sort()[0] || today(), en = G.map(function (g) { return g.end; }).filter(Boolean).sort().slice(-1)[0] || today();
      var pt = termOf(st) === termOf(en) ? termOf(st) : 0, semTxt = pt === 0 ? 'الفصلان الدراسيان الأول والثاني ١٤٤٨هـ' : (pt === 1 ? 'الفصل الدراسي الأول' : 'الفصل الدراسي الثاني') + ' ١٤٤٨هـ';
      var cover = PG(pt, '<h1>الخطة التربوية الفردية</h1><h2>' + E((s.domains || []).map(function (x) { return D.DOMAINS[x] ? D.DOMAINS[x].short : ''; }).filter(Boolean).join(' و ') || 'النطق واللغة') + '</h2><h3>( برنامج اضطرابات النطق واللغة )</h3><p class="sem">' + semTxt + '</p><table class="stu"><tr><th>اسم الطالب</th><td>' + E(s.name) + '</td><th>الصف</th><td>' + E(s.grade) + ' / ' + E(s.cls) + '</td></tr></table><div class="art">' + ART + '</div>', 'cover');
      var info = PG(pt, '<h2 class="tt">بيانات الطالب ومستوى الأداء الحالي</h2>' + stuT(s, '<tr><th class="k">نوع الجلسات</th><td>' + E(P.type || '') + '</td><th class="k2">الجلسات</th><td>' + AR(P.freq || s.freq || 2) + ' أسبوعياً × ' + AR(P.mins || 35) + ' دقيقة</td></tr><tr><th class="k">مدة الخطة</th><td colspan="3">من: <b>' + hd2(st) + '</b> &nbsp;&nbsp; إلى: <b>' + hd2(en) + '</b>' + (P.review ? ' &nbsp;&nbsp; موعد المراجعة: <b>' + hd2(P.review) + '</b>' : '') + '</td></tr>') +
        '<table class="l or"><tr><th style="width:17%">المجال</th><th>مستوى الأداء الحالي (من نتائج التقييم)</th></tr>' + (rows.map(function (r) { return '<tr><td class="cb">' + r[0] + '</td><td>' + r[2] + ' — ' + E(r[3]) + '</td></tr>'; }).join('') || '<tr><td></td><td class="tall"></td></tr>') + '</table>' +
        '<table class="l gr"><tr><th>نقاط القوة</th><th>الاحتياجات</th></tr><tr><td class="tall">' + (rows.length ? 'تعاون الطالب ورغبته في التحسن، وسلامة ' + (d.oral && d.oral.at ? 'أعضاء النطق' : 'الفهم العام') + '.' : '') + '</td><td class="tall">' + E(G.map(function (g) { return g.l; }).join('؛ ')) + '</td></tr></table>' +
        '<table class="l yl"><tr><th>الانطباع التشخيصي</th><th>التوصيات</th></tr><tr><td class="tall">' + E(((d.diag || {}).list || []).join('، ')) + '</td><td class="tall">' + E(((d.diag || {}).recs || []).join('، ')) + '</td></tr></table>');
      var prog = PG(pt, '<h2 class="pt">البرنامج التربوي الفردي ( <span>اضطرابات النطق واللغة</span> )</h2><p class="sem2">' + semTxt + '</p>' +
        '<table class="g lg"><tr><th rowspan="2" class="n">الرقم</th><th rowspan="2">الأهداف بعيدة المدى</th><th colspan="2" class="c">الفترة الزمنية لتحقيق الهدف</th></tr><tr><th class="d">من</th><th class="d">إلى</th></tr>' + G.map(function (g, i) { return '<tr><td class="n">' + AR(i + 1) + '</td><td>' + E(g.l) + '</td><td class="d">' + hd2(g.start) + '</td><td class="d">' + hd2(g.end) + '</td></tr>'; }).join('') + '</table>' +
        '<table class="g sg"><tr><th rowspan="2" class="n">الرقم</th><th rowspan="2">الأهداف قصيرة المدى</th><th rowspan="2" class="d">الفصل الدراسي</th><th colspan="2" class="c">الفترة الزمنية لتحقيق الهدف</th></tr><tr><th class="d">من</th><th class="d">إلى</th></tr>' +
        G.map(function (g, gi) { var ds = splitDates(g); return '<tr><td colspan="5" style="background:#EDE7F6;font-weight:900;text-align:center">الهدف بعيد المدى ' + AR(gi + 1) + ' — ' + (D.DOMAINS[g.d] ? D.DOMAINS[g.d].name : '') + '</td></tr>' + g.o.map(function (o, oi) { var tn = termOf(ds[oi][0]); return '<tr><td class="n">' + AR(gi + 1) + '-' + AR(oi + 1) + '</td><td>' + E(o) + '</td><td class="d">' + (tn === 1 ? 'الأول' : 'الثاني') + '</td><td class="d">' + hd2(ds[oi][0]) + '</td><td class="d">' + hd2(ds[oi][1]) + '</td></tr>'; }).join(''); }).join('') + '</table>' + sigT([['معلم البرنامج', user.name || ''], ['ولي الأمر', ''], ['مدير المدرسة', 'أ. إبراهيم علي آل صمع']]));
      var les = '';
      G.forEach(function (g, gi) {
        var ds = splitDates(g), ser = accSeries(d, g.id), met = ser.length >= 3 && ser.slice(-3).every(function (x) { return x.v >= 80; });
        var meth = DOM_METH[g.d] || [0], aids = DOM_AIDS[g.d] || [1], proc = DOM_PROC[g.d] || DOM_PROC.artic;
        var subj = (D.DOMAINS[g.d] || {}).name || '', snd = (g.l.match(/\/(.+?)\//) || [])[1];
        g.o.forEach(function (o, oi) {
          var done = met && oi === 0;
          les += PG(termOf(ds[oi][0]), '<h2 class="tt">الخطـــة العلاجيـــة</h2>' +
            '<table class="l"><tr><th class="k">المجال</th><td class="sb">' + E(subj) + '</td><th class="k2">المهارة</th><td class="tp">' + (snd ? 'صوت ( ' + E(snd) + ' )' : E(g.l.replace(/^أن /, '').slice(0, 60))) + '</td></tr>' +
            '<tr><th class="k">الهدف بعيد المدى</th><td colspan="3">' + E(g.l) + '</td></tr>' +
            '<tr><th class="k">الهدف قصير المدى</th><td colspan="3"><b>' + E(o) + '</b></td></tr>' +
            '<tr><th class="k">المدة</th><td colspan="3">من: <b>' + hd2(ds[oi][0]) + '</b> &nbsp;&nbsp; إلى: <b>' + hd2(ds[oi][1]) + '</b> &nbsp;&nbsp; — ' + AR(P.freq || s.freq || 2) + ' جلسات أسبوعياً × ' + AR(P.mins || 35) + ' دقيقة</td></tr></table>' +
            '<table class="l gr"><tr><th>الأهداف الإجرائية</th><th style="width:36%">التقييم</th></tr><tr><td>' + E(o) + '، بمساعدة النمذجة في البداية ثم بشكل مستقل، خلال ' + AR(Math.max(2, Math.round(((new Date(ds[oi][1]) - new Date(ds[oi][0])) / 864e5) / 7))) + ' أسابيع.</td><td class="cb">' + EVALS.map(function (x) { return box(done && x === 'تحقق') + ' ' + x; }).join(' &nbsp; ') + '</td></tr></table>' +
            '<table class="l or"><tr><th>إجراءات الجلسة</th><th style="width:22%">طرق التدريب</th></tr><tr><td class="proc">' + proc.map(function (x, i) { return AR(i + 1) + '. ' + E(snd ? x.replace('الصوت المستهدف', 'صوت ( ' + snd + ' )') : x); }).join('<br>') + '</td><td class="cbv">' + SP_METHODS.map(function (x, i) { return box(meth.indexOf(i) >= 0) + ' ' + x; }).join('<br>') + '</td></tr></table>' +
            '<table class="l yl"><tr><th>الوسائل</th><th>أساليب التعزيز</th><th>أساليب التقييم</th><th>التقويم النهائي للهدف</th></tr><tr>' +
            '<td class="cbv">' + SP_AIDS.map(function (x, i) { return box(aids.indexOf(i) >= 0) + ' ' + x; }).join('<br>') + '</td>' +
            '<td class="cbv">' + SP_REINF.map(function (x, i) { return box(i === 0 || i === 3) + ' ' + x; }).join('<br>') + '</td>' +
            '<td class="cbv">' + SP_ASSESS.map(function (x, i) { return box(i <= 1) + ' ' + x; }).join('<br>') + '</td>' +
            '<td class="cbv">' + FINALS.map(function (x) { return box(done && x === 'أتقن') + ' ' + x; }).join(' &nbsp; ') + '<br>المعيار: ' + E(g.crit || '٨٠٪ في ٣ جلسات متتالية') + '<br>ملاحظات:</td></tr></table>' +
            '<table class="l bl"><tr><th style="width:56%">التدريب المنزلي</th><th>الملاحظات</th></tr><tr><td class="tall">' + E(snd && g.d === 'artic' ? 'ورقة التدريب المنزلي لصوت ( ' + snd + ' ) — كلمات وجمل، ١٠ دقائق يومياً مع ولي الأمر.' : DOM_HW[g.d] || '') + '</td><td class="tall"></td></tr></table>' +
            sigT(SIG_STD()));
        });
      });
      doPrint(cover + info + prog + les);
    },
    printReport: function (s, d) {
      var dg = d.diag || {}, rows = resultRows(d), a = articStats(d);
      doPrint(PG(null, '<h2 class="tt">تقرير تقييم النطق واللغة</h2>' + stuT(s, '<tr><th class="k">سبب الإحالة</th><td colspan="3">' + E(s.focus || '—') + '</td></tr><tr><th class="k">تاريخ التقرير</th><td colspan="3">' + E(hj(new Date())) + '</td></tr>') +
        '<table class="g sg"><tr><th class="n">م</th><th style="width:15%">المجال</th><th style="width:24%">الأداة</th><th style="width:19%">النتيجة</th><th>التفسير</th><th class="d">التاريخ</th></tr>' + (rows.map(function (r, i) { return '<tr><td class="n">' + AR(i + 1) + '</td><td>' + r[0] + '</td><td style="font-weight:600">' + r[1] + '</td><td class="c">' + r[2] + '</td><td style="font-weight:600">' + E(r[3]) + '</td><td class="d">' + (r[4] ? hd2(new Date(r[4]).toLocaleDateString('en-CA')) : '') + '</td></tr>'; }).join('') || '<tr><td class="n"></td><td colspan="5" class="tall"></td></tr>') + '</table>' +
        (a.errs.length ? '<table class="l gr"><tr><th class="c">الصوت</th><th class="c">الكلمة</th><th class="c">الموضع</th><th class="c">نوع الخطأ</th><th class="c">النطق البديل</th></tr>' + a.errs.map(function (e) { return '<tr><td class="c cb">' + e.s + '</td><td class="c">' + E(e.word) + '</td><td class="c">' + D.POS[e.p] + '</td><td class="c">' + D.ERR[e.e].t + '</td><td class="c">' + E(e.r || '—') + '</td></tr>'; }).join('') + '</table>' : '') +
        '<table class="l or"><tr><th>الانطباع التشخيصي</th></tr><tr><td class="tall"><b>' + E((dg.list || []).join('، ') || '—') + '</b>' + (dg.summary ? '<br>' + E(dg.summary) : '') + '</td></tr></table>' +
        '<table class="l yl"><tr><th>التوصيات</th></tr><tr><td class="cbv">' + (D.RECS.map(function (x) { return box((dg.recs || []).indexOf(x) >= 0) + ' ' + x; }).join(' &nbsp;&nbsp; ')) + (dg.extra ? '<br>' + E(dg.extra) : '') + '</td></tr></table>' +
        '<div class="nt">* الأدوات المستخدمة أدوات وصفية غير مقننة من إعداد البرنامج لوصف الأداء وبناء الخطة.</div>' +
        sigT([['معلم البرنامج', user.name || ''], ['ولي الأمر', ''], ['مدير المدرسة', 'أ. إبراهيم علي آل صمع']])));
    },
    printHome: function (s, d) {
      var snd = $('#hmS').value, lv = $('#hmL').value, nt = $('#hmN').value, o = D.SOUNDS.filter(function (x) { return x.s === snd; })[0];
      d.home = { sound: snd, note: nt }; if (CAN) saveDoc(s.id);
      doPrint(PG(null, '<h2 class="tt">ورقة التدريب المنزلي</h2>' + stuT(s, '<tr><th class="k">الصوت المستهدف</th><td class="tp" style="font-size:18px">( ' + E(snd) + ' )</td><th class="k2">الأسبوع</th><td>' + E(hj(new Date())) + '</td></tr>') +
        '<table class="l bl"><tr><th>إرشادات لولي الأمر</th></tr><tr><td class="proc">١. ' + E(nt) + '<br>٢. اجلس أمام ابنك ليرى طريقة النطق، وانطق الكلمة بوضوح ثم اطلب منه تكرارها.<br>٣. امدح المحاولة الصحيحة، وعند الخطأ أعد النطق الصحيح بهدوء دون انتقاد.<br>٤. ضع علامة في جدول المتابعة بعد كل تدريب، وأعد الورقة للمعلم نهاية الأسبوع.</td></tr></table>' +
        (lv !== 's' ? '<table class="l or"><tr>' + o.w.map(function (w, i) { return '<th class="c">' + D.POS[i] + '</th>'; }).join('') + '</tr><tr>' + o.w.map(function (w) { return '<td class="c"><div class="pic">' + w[1] + '</div><b style="font-size:17px">' + E(w[0]) + '</b></td>'; }).join('') + '</tr></table>' : '') +
        (lv !== 'w' ? '<table class="g sg"><tr><th class="n">م</th><th>الجمل التدريبية</th><th class="d">المحاولات</th></tr>' + (D.SENT[snd] || []).map(function (x, i) { return '<tr><td class="n">' + AR(i + 1) + '</td><td style="font-size:15px">' + E(x) + '</td><td class="d">☐ ☐ ☐</td></tr>'; }).join('') + '</table>' : '') +
        '<table class="l gr"><tr><th></th>' + ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'].map(function (x) { return '<th class="c">' + x + '</th>'; }).join('') + '</tr><tr><th>تم التدريب</th>' + '<td class="c">☐</td>'.repeat(7) + '</tr><tr><th>توقيع ولي الأمر</th>' + '<td style="height:30px"></td>'.repeat(7) + '</tr></table>' +
        sigT([['معلم البرنامج', user.name || '']])));
    },
    printHistory: function (s, d) {
      var H = d.history || {}, cls = ['or', 'gr', 'yl', 'bl'];
      doPrint(PG(null, '<h2 class="tt">نموذج دراسة الحالة</h2>' + stuT(s) + D.HISTORY.map(function (g, gi) { return '<table class="l ' + cls[gi % 4] + '"><tr><th colspan="2">' + g.g + '</th></tr>' + g.f.map(function (f) { return '<tr><td class="cb" style="width:34%;background:#FAFAFA">' + f + '</td><td>' + E(H[f] || '') + '</td></tr>'; }).join('') + '</table>'; }).join('') + '<table class="l pk"><tr><th>ملاحظات</th></tr><tr><td class="tall">' + E(H['ملاحظات'] || '') + '</td></tr></table>' + sigT([['معلم البرنامج', user.name || ''], ['ولي الأمر', '']])));
    },
    printArtic: function (s, d) {
      var it = d.artic.items || {}, mark = function (e) { return !e || !e.e ? '' : e.e === 'ok' ? '✓' : D.ERR[e.e].t + (e.r ? ' (' + E(e.r) + ')' : ''); };
      doPrint(PG(null, '<h2 class="tt">اختبار النطق المصوّر — ورقة التسجيل</h2>' + stuT(s) + '<table class="g sg" style="font-size:11.5px"><tr><th class="n">الصوت</th><th class="c">الموضع</th><th class="c">أول الكلمة</th><th class="c">الاستجابة</th><th class="c">وسط الكلمة</th><th class="c">الاستجابة</th><th class="c">آخر الكلمة</th><th class="c">الاستجابة</th></tr>' +
        D.SOUNDS.map(function (x) { return '<tr><td class="n" style="font-size:15px">' + x.s + '</td><td class="c" style="font-size:10px;font-weight:600">' + x.place + '</td>' + x.w.map(function (w, p) { return '<td class="c">' + E(w[0]) + '</td><td class="c" style="width:11%;font-weight:600">' + mark(it[x.s + '-' + p]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table><div class="nt">رموز التسجيل: ✓ صحيح — إبدال (مع الصوت البديل) — حذف — تشويه — إضافة</div>' + sigT([['معلم البرنامج', user.name || '']])));
    },
    printScreen: function () {
      doPrint(PG(null, '<h2 class="tt">نموذج المسح الشامل لاضطرابات التواصل</h2><table class="l"><tr><th class="k">اسم الطالب</th><td></td><th class="k2">الصف</th><td style="width:24%"></td></tr><tr><th class="k">البرنامج</th><td>☐ تعليم عام &nbsp; ☐ الدمج الفكري &nbsp; ☐ يسير التعليمي</td><th class="k2">التاريخ</th><td></td></tr></table>' +
        '<table class="g sg"><tr><th class="n">م</th><th class="d">المجال</th><th>البند</th><th class="n">نعم</th><th class="n">لا</th></tr>' + D.SCREEN.map(function (it, i) { return '<tr><td class="n">' + AR(i + 1) + '</td><td class="d">' + D.DOMAINS[it.d].short + '</td><td>' + E(it.q) + '</td><td class="n" style="background:#fff">☐</td><td class="n" style="background:#fff">☐</td></tr>'; }).join('') + '</table>' +
        '<table class="l yl"><tr><th class="c">سليم</th><th class="c">متابعة وإعادة مسح بعد أسبوعين</th><th class="c">إحالة للتقييم الشامل</th></tr><tr><td class="c">☐</td><td class="c">☐</td><td class="c">☐</td></tr></table>' + sigT([['معلم البرنامج', user.name || ''], ['معلم الفصل', '']])));
    },
    printRef: function () {
      doPrint(PG(null, '<h2 class="tt">نموذج إحالة طالب</h2><table class="l"><tr><th class="k">اسم الطالب</th><td></td><th class="k2">الصف</th><td style="width:24%"></td></tr><tr><th class="k">اسم المُحيل</th><td></td><th class="k2">الصفة</th><td>☐ معلم ☐ ولي أمر ☐ أخرى</td></tr></table>' +
        '<table class="g sg"><tr><th class="n">م</th><th>الملاحظات على الطالب</th><th class="n">✓</th></tr>' + ['ينطق بعض الأصوات بشكل خاطئ (مثل: ر، س، ك، ج)', 'يكرر الأصوات أو المقاطع أو يتوقف أثناء الكلام', 'صوته مبحوح أو أنفي أو منخفض جداً بشكل مستمر', 'يجد صعوبة في فهم التعليمات أو الأسئلة', 'يجد صعوبة في التعبير أو تكوين الجمل', 'يتجنب الكلام أو المشاركة الشفهية', 'كلامه غير مفهوم للآخرين'].map(function (x, i) { return '<tr><td class="n">' + AR(i + 1) + '</td><td>' + x + '</td><td class="n" style="background:#fff">☐</td></tr>'; }).join('') + '</table>' +
        '<table class="l or"><tr><th>وصف المشكلة وأمثلة من كلام الطالب</th></tr><tr><td style="height:120px"></td></tr></table>' +
        '<table class="l yl"><tr><th class="c">مسح أولي</th><th class="c">تقييم شامل</th><th class="c">إدراج في البرنامج</th><th class="c">لا يحتاج</th></tr><tr><td class="c">☐</td><td class="c">☐</td><td class="c">☐</td><td class="c">☐</td></tr></table>' +
        sigT([['المُحيل', ''], ['معلم البرنامج', user.name || ''], ['وكيل الشؤون التعليمية', '']])));
    },
    printVoice: function () {
      doPrint(PG(null, '<h2 class="tt">نشرة توعوية: صحة الصوت</h2><p class="sem2" style="font-weight:700">الصوت أداة التواصل الأولى، والعادات اليومية تؤثر على صحة الأحبال الصوتية.</p><table class="g sg"><tr><th class="n">م</th><th style="width:24%">الإرشاد</th><th>التفاصيل</th></tr>' + D.TECH.voice.map(function (t, i) { return '<tr><td class="n">' + AR(i + 1) + '</td><td>' + t.t + '</td><td style="font-weight:600">' + t.d + '</td></tr>'; }).join('') + '</table><table class="l or"><tr><th>متى نراجع الطبيب؟</th></tr><tr><td>إذا استمرت البحة أكثر من أسبوعين، أو صاحبها ألم أو صعوبة في البلع أو التنفس، يُراجع طبيب الأنف والأذن والحنجرة.</td></tr></table>'));
    },
    printSchedule: function () {
      var sch = S.cl.schedule || {};
      doPrint(PG(null, '<h2 class="tt">الجدول الأسبوعي للجلسات</h2><table class="g sg"><tr><th class="d">اليوم</th>' + [1, 2, 3, 4, 5, 6, 7].map(function (p) { return '<th class="c">الحصة ' + AR(p) + '</th>'; }).join('') + '</tr>' + DAYS.map(function (d, di) { return '<tr><td class="n" style="width:70px">' + d + '</td>' + [1, 2, 3, 4, 5, 6, 7].map(function (p) { return '<td class="c" style="height:54px;font-size:10px;font-weight:600">' + (sch[di + '-' + p] || []).map(function (id) { var x = stu(id); return x ? E(x.name) : ''; }).join('<br>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>' + sigT([['معلم البرنامج', user.name || ''], ['وكيل الشؤون التعليمية', ''], ['مدير المدرسة', 'أ. إبراهيم علي آل صمع']])));
    },
    printAnnual: function () {
      doPrint(PG(0, '<h2 class="tt">الخطة السنوية للبرنامج</h2><p class="sem2">العام الدراسي ١٤٤٨هـ</p><table class="g lg"><tr><th class="n">م</th><th style="width:16%">المرحلة</th><th class="d">التوقيت</th><th>الإجراءات</th><th class="n">التنفيذ</th></tr>' + D.ANNUAL.map(function (a, i) { return '<tr><td class="n">' + AR(i + 1) + '</td><td>' + a.p + '</td><td class="d">' + a.w + '</td><td style="font-weight:600">' + a.d + '</td><td class="n" style="background:#fff">☐</td></tr>'; }).join('') + '</table>' + sigT([['معلم البرنامج', user.name || ''], ['رئيس قسم ذوي الإعاقة', ''], ['مدير المدرسة', 'أ. إبراهيم علي آل صمع']])));
    }
  };

  // ------------------------------------------------------------ النافذة
  function modal(title, body, btns) {
    closeModal();
    var m = document.createElement('div'); m.className = 'mdl'; m.id = 'mdl';
    m.innerHTML = '<div class="bx"><div class="row" style="justify-content:space-between;margin-bottom:6px"><h3 style="margin:0">' + E(title) + '</h3><button class="btn s l" data-close>✕</button></div><div style="margin-top:10px">' + body + '</div><div class="row" style="justify-content:flex-end;margin-top:14px" id="mdlB"></div></div>';
    document.body.appendChild(m);
    (btns || []).forEach(function (b) { var x = document.createElement('button'); x.className = 'btn ' + (b[1] || ''); x.textContent = b[0]; x.onclick = b[2]; $('#mdlB').appendChild(x); });
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('[data-close]')) closeModal(); });
  }
  function closeModal() { var m = $('#mdl'); if (m) m.remove(); }

  // ------------------------------------------------------------ المؤقت
  var sw = null;
  function stopwatch(out) { if (sw) { clearInterval(sw.t); var sec = Math.round((Date.now() - sw.s) / 100) / 10; sw = null; out.textContent = '⏹️ ' + AR(sec) + ' ثانية'; return; } sw = { s: Date.now() }; sw.t = setInterval(function () { out.textContent = '⏺️ ' + AR(Math.round((Date.now() - sw.s) / 100) / 10) + ' ث — اضغط مرة أخرى للإيقاف'; }, 100); }
  function timer5(out) { var end = Date.now() + 5000; out.textContent = '٣…'; var pre = 3, p = setInterval(function () { pre--; if (pre > 0) { out.textContent = AR(pre) + '…'; return; } clearInterval(p); var t = setInterval(function () { var left = Math.max(0, end - Date.now()); out.textContent = '🔴 عُدّ التكرارات: ' + AR((left / 1000).toFixed(1)); if (!left) { clearInterval(t); out.textContent = '✅ انتهت ٥ ثوانٍ — سجّل العدد'; try { navigator.vibrate && navigator.vibrate(300); } catch (e) {} } }, 100); end = Date.now() + 5000; }, 700); }

  // ------------------------------------------------------------ الأحداث
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button,[data-sid],[data-go],[data-tool],[data-slot],.lc[data-act]');
    if (!t || t.closest('.drill')) return;
    var ds = t.dataset;
    if (t.closest('#nav') && ds.v) return go(ds.v);
    if (ds.sid && !ds.act) return go('profile', ds.sid);
    if (ds.go) return go(ds.go);
    if (ds.tool) return pickStudent(function (id) { S.view = 'profile'; S.sid = id; if (['artic', 'fluency', 'voice', 'lang', 'oral'].indexOf(ds.tool) >= 0) { S.ptab = 'assess'; S.atab = ds.tool; } else S.ptab = ds.tool; render(); });
    if (ds.slot && CAN) return slotForm(ds.slot);
    if (ds.pt) { S.ptab = ds.pt; return rerenderP(); }
    if (ds.at) { S.atab = ds.at; return rerenderP(); }
    if (ds.ex) { S.ex = ds.ex; return render(); }
    if (ds.exs) { S.exS = ds.exs; return render(); }
    if (ds.f !== undefined && t.closest('#stF')) { $$('#stF button').forEach(function (b) { b.classList.toggle('on', b === t); }); $('#stT').innerHTML = stRows(S.cl.students, $('#stQ').value.trim(), ds.f); return; }
    if (ds.f !== undefined && t.closest('#scF')) { scrFilter = ds.f; return render(); }
    var s = S.sid && stu(S.sid), d = s && S.docs[s.id];
    var a = ds.act;
    if (a === 'recPlay') return playRec(ds.p);
    if (a === 'recRate' && d) { (d.audio || []).forEach(function (x) { if (x.id === ds.id) x.rating = x.rating === ds.v ? '' : ds.v; }); saveDoc(s.id); return rerenderP(); }
    if (a === 'recDel' && d) { var rx = (d.audio || []).filter(function (x) { return x.id === ds.id; })[0]; if (!rx || !confirm('حذف هذا التسجيل نهائياً؟')) return; d.audio = d.audio.filter(function (x) { return x !== rx; }); saveDoc(s.id); MAAK.json('delete', { path: rx.path }).catch(function () {}); return rerenderP(); }
    if (a === 'addStu') return stuForm();
    if (a === 'editStu') { e.stopPropagation(); return stuForm(stu(ds.id)); }
    if (a === 'clearDemo') { if (!confirm('حذف كل البيانات التجريبية (الطلاب الافتراضيين ونتائج المسح التجريبية)؟')) return; S.cl.students = S.cl.students.filter(function (x) { return !x.demo; }); S.cl.screenings = (S.cl.screenings || []).filter(function (x) { return !x.demo; }); Object.keys(S.cl.schedule).forEach(function (k) { S.cl.schedule[k] = S.cl.schedule[k].filter(function (id) { return stu(id); }); if (!S.cl.schedule[k].length) delete S.cl.schedule[k]; }); delete S.cl.demo; saveCL(); toast('✓ حُذفت البيانات التجريبية'); return render(); }
    if (a === 'newScreen') return screenForm();
    if (ds.edscr) return screenForm(S.cl.screenings.filter(function (x) { return x.id === ds.edscr; })[0]);
    if (ds.tostu) { var x = S.cl.screenings.filter(function (y) { return y.id === ds.tostu; })[0], r = D.screenResult(x.ans); var rec = { id: uid(), name: x.name.replace(' (افتراضي)', ''), grade: x.grade, cls: x.cls, prog: x.prog, domains: Object.keys(r.flags), status: 'active', freq: 2, focus: 'محال من المسح الشامل', createdAt: new Date().toISOString() }; S.cl.students.push(rec); S.docs[rec.id] = newDoc(); saveDoc(rec.id); saveCL(); toast('✓ أُضيف للبرنامج'); return go('profile', rec.id); }
    if (a === 'newRef') return refForm();
    if (ds.delref) { S.cl.referrals = S.cl.referrals.filter(function (x) { return x.id !== ds.delref; }); saveCL(); return render(); }
    if (a === 'drill') return drill(soundCards(ds.s), 'تدريب صوت /' + ds.s + '/');
    if (a === 'drillStu') return drill(soundCards(ds.s), 'تدريب صوت /' + ds.s + '/', s.id);
    if (a === 'drillPair') { var P = D.PAIRS[+ds.i], cards = []; P.w.forEach(function (w) { cards.push({ e: '⚖️', h: w[0] + ' <span style="opacity:.5">|</span> ' + w[1], sub: '/' + P.a + '/ ↔ /' + P.b + '/' }); }); return drill(cards, 'ثنائيات /' + P.a + '/ و /' + P.b + '/'); }
    if (a === 'stopwatch') return stopwatch($('#swOut'));
    if (a === 'timer5') return timer5($('#swOut'));
    if (PR[a]) return PR[a](s, d);
    if (!d) return;
    // داخل ملف الطالب
    if (!CAN) return;
    if (t.closest('.eb')) { var k = t.parentNode.dataset.k, it = d.artic.items[k] = d.artic.items[k] || {}; it.e = it.e === ds.e ? null : ds.e; if (it.e !== 'S') delete it.r; d.artic.at = new Date().toISOString(); saveDoc(s.id); return rerenderP(); }
    if (a === 'articAllOk') { D.SOUNDS.forEach(function (x) { [0, 1, 2].forEach(function (p) { var k2 = x.s + '-' + p; if (!d.artic.items[k2] || !d.artic.items[k2].e) d.artic.items[k2] = { e: 'ok' }; }); }); d.artic.at = new Date().toISOString(); saveDoc(s.id); return rerenderP(); }
    if (ds.cnt) { d.fluency.counts = d.fluency.counts || {}; d.fluency.counts[ds.cnt] = Math.max(0, (+d.fluency.counts[ds.cnt] || 0) + (+ds.n)); d.fluency.at = new Date().toISOString(); saveDoc(s.id); return rerenderP(); }
    if (ds.sec) { var L = d.fluency.sec = d.fluency.sec || [], i = L.indexOf(ds.sec); if (i >= 0) L.splice(i, 1); else L.push(ds.sec); d.fluency.at = new Date().toISOString(); saveDoc(s.id); return rerenderP(); }
    if (ds.vr) { d.voice.ratings = d.voice.ratings || {}; d.voice.ratings[ds.vr] = +ds.n; d.voice.at = new Date().toISOString(); saveDoc(s.id); return rerenderP(); }
    if (ds.vhx) { var V = d.voice.hx = d.voice.hx || [], j = V.indexOf(ds.vhx); if (j >= 0) V.splice(j, 1); else V.push(ds.vhx); d.voice.at = new Date().toISOString(); saveDoc(s.id); return rerenderP(); }
    if (ds.lg) { d.lang[ds.lg] = d.lang[ds.lg] || {}; var cur = d.lang[ds.lg][ds.k]; d.lang[ds.lg][ds.k] = cur === +ds.n ? null : +ds.n; d.lang.at = new Date().toISOString(); saveDoc(s.id); return rerenderP(); }
    if (ds.or) { d.oral.items = d.oral.items || {}; var c2 = d.oral.items[ds.or]; d.oral.items[ds.or] = c2 === +ds.n ? null : +ds.n; d.oral.at = new Date().toISOString(); saveDoc(s.id); return rerenderP(); }
    if (ds.dg) { d.diag = d.diag || { list: [], recs: [] }; var Lg = d.diag.list, q = Lg.indexOf(ds.dg); if (q >= 0) Lg.splice(q, 1); else Lg.push(ds.dg); saveDoc(s.id); return rerenderP(); }
    if (ds.rc) { d.diag = d.diag || { list: [], recs: [] }; var Rc = d.diag.recs, w = Rc.indexOf(ds.rc); if (w >= 0) Rc.splice(w, 1); else Rc.push(ds.rc); saveDoc(s.id); return rerenderP(); }
    if (a === 'addGoal') return goalPicker(s, d, function (g) { d.plan.goals.push(g); d.plan.at = new Date().toISOString(); saveDoc(s.id); rerenderP(); toast('✓ أُضيف الهدف'); });
    if (a === 'customGoal') return modal('✍️ هدف خاص', '<label class="f">المجال<select class="in" id="cgD">' + Object.keys(D.DOMAINS).map(function (k) { return '<option value="' + k + '">' + D.DOMAINS[k].name + '</option>'; }).join('') + '</select></label><label class="f">الهدف طويل المدى<textarea class="in" id="cgL"></textarea></label><label class="f">الأهداف قصيرة المدى (كل هدف في سطر)<textarea class="in" id="cgO" style="min-height:110px"></textarea></label>', [['إضافة', '', function () { var l = $('#cgL').value.trim(); if (!l) return; d.plan.goals.push({ id: uid(), d: $('#cgD').value, l: l, o: $('#cgO').value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean), crit: '٨٠٪ في ٣ جلسات متتالية', start: today(), end: new Date(Date.now() + 100 * 864e5).toLocaleDateString('en-CA') }); d.plan.at = new Date().toISOString(); saveDoc(s.id); closeModal(); rerenderP(); }]]);
    if (ds.delgoal) { if (!confirm('حذف هذا الهدف من الخطة؟')) return; d.plan.goals = d.plan.goals.filter(function (g) { return g.id !== ds.delgoal; }); saveDoc(s.id); return rerenderP(); }
    if (a === 'addSession') return sessionForm(s, d);
    if (ds.delses) { if (!confirm('حذف هذه الجلسة؟')) return; d.sessions = d.sessions.filter(function (x) { return x.id !== ds.delses; }); saveDoc(s.id); return rerenderP(); }
  });
  document.addEventListener('input', function (e) {
    var t = e.target, ds = t.dataset;
    if (t.id === 'stQ') { var f = ($('#stF .on') || {}).dataset; $('#stT').innerHTML = stRows(S.cl.students, t.value.trim(), f ? f.f : ''); return; }
    if (!CAN) return;
    var s = S.sid && stu(S.sid), d = s && S.docs[s.id]; if (!d) return;
    if (ds.h) { d.history[ds.h] = t.value; return saveDoc(s.id); }
    if (ds.r) { var it = d.artic.items[ds.r] = d.artic.items[ds.r] || { e: 'S' }; it.r = t.value.trim(); return saveDoc(s.id); }
    if (ds.fl) { d.fluency[ds.fl] = t.type === 'number' ? (t.value === '' ? '' : +t.value) : t.value; d.fluency.at = new Date().toISOString(); saveDoc(s.id); return; }
    if (ds.vo) { d.voice[ds.vo] = t.type === 'number' ? (t.value === '' ? '' : +t.value) : t.value; d.voice.at = new Date().toISOString(); saveDoc(s.id); return; }
    if (t.hasAttribute('data-lsample')) { d.lang.sample = t.value; d.lang.at = new Date().toISOString(); saveDoc(s.id); return; }
    if (ds.ddk) { d.oral.ddk = d.oral.ddk || {}; d.oral.ddk[ds.ddk] = t.value === '' ? '' : +t.value; d.oral.at = new Date().toISOString(); saveDoc(s.id); return; }
    if (ds.dgt) { d.diag = d.diag || { list: [], recs: [] }; d.diag[ds.dgt] = t.value; saveDoc(s.id); return; }
    if (ds.pl) { d.plan[ds.pl] = t.type === 'number' ? +t.value : t.value; saveDoc(s.id); return; }
  });
  document.addEventListener('change', function (e) {
    var t = e.target, ds = t.dataset;
    if (ds.refst && CAN) { var r = S.cl.referrals.filter(function (x) { return x.id === ds.refst; })[0]; r.status = t.value; saveCL(); return; }
    var s = S.sid && stu(S.sid), d = s && S.docs[s.id];
    if (t.id === 'hmS' && d) { d.home = d.home || {}; d.home.sound = t.value; if (CAN) saveDoc(s.id); return rerenderP(); }
    // تحديث المؤشرات بعد إدخال الأرقام
    if (d && (ds.fl || ds.vo || ds.ddk || ds.r || t.hasAttribute('data-lsample'))) { var y = window.scrollY; rerenderP(); window.scrollTo(0, y); }
  });
  $('#menuBtn').onclick = function () { $('#nav').classList.add('open'); $('#navBg').classList.add('open'); };
  $('#navBg').onclick = closeNav;
  $('#logoutBtn').onclick = function () { try { sessionStorage.removeItem('mk_sess'); } catch (e) {} location.href = 'login.html?out=1&tab=teacher'; };

  // ------------------------------------------------------------ التشغيل
  if (!CAN) document.body.classList.add('ro');
  (function () { var back = { principal: 'principal-dashboard.html', supervisor: 'supervisor.html', head: 'section-head.html', admin: 'support.html' }[ses.role]; var a = document.querySelector('.sp-top a[href="index.html"]'); if (back && a) { a.href = back; a.innerHTML = '↩ <span class="tx">لوحتي</span>'; } })();
  get('caseload.json').then(function (cl) {
    if (cl && cl.students) { S.cl = cl; S.cl.schedule = S.cl.schedule || {}; S.cl.screenings = S.cl.screenings || []; S.cl.referrals = S.cl.referrals || []; render(); return; }
    var sd = seed(); S.cl = sd.cl; S.docs = sd.docs; render();
    if (CAN) { put('caseload.json', S.cl); Object.keys(sd.docs).forEach(function (id) { put('students/st-' + id + '.json', sd.docs[id]); }); }
  });
})();
