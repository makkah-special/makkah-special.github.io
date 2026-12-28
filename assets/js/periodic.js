/* التقرير الدوري الإلكتروني: يُجهَّز من بيانات المنصة (الخطة وتقويم الدروس، أوراق العمل، الحضور، المستوى)
   ثم يضيف المعلم ملاحظاته ويعتمده بتوقيعه، ويعتمده وكيل الشؤون التعليمية قبل ظهوره لولي الأمر.
   يُحفظ في ملف الطالب: data.periodic[key] + data.reportFiles[key] = { ext: 'gen' } */
(function () {
  'use strict';
  var PER = { report1: { t: 1, label: 'التقرير الدوري ١', period: 'الفصل الدراسي الأول' }, report2: { t: 2, label: 'التقرير الدوري ٢', period: 'الفصل الدراسي الثاني' }, report3: { t: 0, label: 'التقرير الدوري ٣', period: 'نهاية العام الدراسي' } };
  var PN = { yaseer: 'يسير التعليمي (بطء التعلم)', dumaj: 'الدمج الفكري' };
  var LVN = { 1: 'المستوى الأول', 2: 'المستوى الثاني', 3: 'المستوى الثالث' };
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hj(d) { if (!d) return ''; try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(String(d).length === 10 ? d + 'T12:00:00' : d)); } catch (e) { return d; } }
  function subjName(prog, k) { if (prog === 'dumaj' && window.DUMAJ && DUMAJ.SUBJ[k]) return DUMAJ.SUBJ[k].name; return { arabic: 'لغتي', math: 'الرياضيات' }[k] || k; }
  function range(key) {
    var C = window.SCHOOL_CAL, p = PER[key], w1 = C.weeks(1).filter(function (w) { return w.n; }), w2 = C.weeks(2).filter(function (w) { return w.n; });
    var from = p.t === 2 ? w2[0].from : w1[0].from, to = p.t === 1 ? w1[w1.length - 1].to : w2[w2.length - 1].to, td = new Date().toISOString().slice(0, 10);
    return { from: from, to: to < td ? to : td, label: p.period };
  }
  async function attendance(prog, pin, R) {
    var out = { p: 0, a: 0, l: 0, e: 0, days: 0 };
    var L = []; try { L = await MAAK.json('list', { prefix: prog + '/attendance/' }); } catch (e) {}
    var names = (Array.isArray(L) ? L : []).map(function (x) { return x.name; }).filter(function (n) { var m = /^attendance-(\d{4}-\d{2}-\d{2})\.json$/.exec(n); if (!m) return false; var end = new Date(m[1] + 'T12:00:00'); end.setDate(end.getDate() + 6); return m[1] <= R.to && end.toISOString().slice(0, 10) >= R.from; });
    var files = await Promise.all(names.map(function (n) { return MAAK.json('get', { path: prog + '/attendance/' + n }).catch(function () { return null; }); }));
    files.forEach(function (f) { var r = f && f.data && f.data[pin]; if (!r) return; for (var i = 0; i < 5; i++) { var x = r['d' + i]; if (x === 'p' || x === 'a' || x === 'l' || x === 'e') { out[x]++; out.days++; } } });
    return out;
  }
  function lastRes(data, k, l) { var R = (data.wsResults || {})[k] || {}, all = []; Object.keys(R).forEach(function (x) { if (l.id && (x === l.id || x.indexOf(l.id + '#') === 0)) all = all.concat(R[x]); }); return all; }
  function plans(prog, data, R) {
    var P = data.iepPlan || {}, out = [];
    Object.keys(P).forEach(function (k) {
      var pl = P[k]; if (!pl || !(pl.goals || []).length) return;
      var goals = pl.goals.map(function (g, gi) {
        var Ls = (g.lessons || []).filter(function (l) { return !l.from || l.from <= R.to; }), inP = Ls.filter(function (l) { return !l.from || (l.from <= R.to && (l.to || l.from) >= R.from); });
        var ach = Ls.filter(function (l) { return l.eval === 'تحقق' || l.final === 'أتقن'; }).length, res = [];
        Ls.forEach(function (l) { res = res.concat(lastRes(data, k, l).filter(function (r) { return !r.date || (String(r.date).slice(0, 10) >= R.from && String(r.date).slice(0, 10) <= R.to); })); });
        var avg = res.length ? Math.round(res.reduce(function (a, r) { return a + (+r.pct || 0); }, 0) / res.length) : null;
        var st = !Ls.length ? 'later' : ach >= Ls.length ? 'done' : ach > 0 || res.length ? 'prog' : 'start';
        return { n: gi + 1, text: g.text || '', lessons: Ls.length, inPeriod: inP.length, ach: ach, ws: res.length, avg: avg, st: st };
      }).filter(function (g) { return g.st !== 'later'; });
      var ws = goals.reduce(function (a, g) { return a + g.ws; }, 0), sum = goals.filter(function (g) { return g.avg != null; });
      out.push({ k: k, name: subjName(prog, k), long: (pl.long && pl.long.text) || '', goals: goals, ws: ws, avg: sum.length ? Math.round(sum.reduce(function (a, g) { return a + g.avg; }, 0) / sum.length) : null });
    });
    return out;
  }
  async function compute(prog, pin, data, key) {
    var R = range(key), att = await attendance(prog, pin, R), pl = plans(prog, data, R);
    var done = [], need = [];
    pl.forEach(function (s) { s.goals.forEach(function (g) { (g.st === 'done' ? done : need).push(s.name + ': ' + g.text); }); });
    return {
      key: key, period: R.label, from: R.from, to: R.to, level: data.level || '', att: att, plans: pl,
      notes: { strengths: done.slice(0, 4).map(function (x) { return '• أتقن: ' + x; }).join('\n'), needs: need.slice(0, 4).map(function (x) { return '• يحتاج دعماً في: ' + x; }).join('\n'), home: '', general: '' }
    };
  }
  var ST = { done: ['✅ تحقق', '#15803D', '#DCFCE7'], prog: ['⏳ قيد التحقق', '#B45309', '#FEF3C7'], start: ['🔹 بدأ العمل عليه', '#5B4A7A', '#EDE6F8'] };
  // نص التقرير (يُستخدم في المعاينة وصفحة العرض والطباعة)
  function html(stu, S, opts) {
    opts = opts || {}; var base = opts.base || location.href.replace(/[^/]*$/, ''), a = S.att || {}, rate = a.days ? Math.round((a.p + a.l) * 100 / a.days) : null;
    var sig = function (lbl, name, img, at) { return '<td><b>' + lbl + '</b><div class="nm">' + E(name || '') + '</div>' + (img ? '<img src="' + E(img) + '" alt="التوقيع">' : '<div class="ph">' + (opts.pendingLabel && lbl.indexOf('وكيل') >= 0 ? opts.pendingLabel : '') + '</div>') + '<div class="dt">' + E(at ? hj(String(at).slice(0, 10)) : '') + '</div></td>'; };
    return '<div class="pr">' +
      '<table class="hd"><tr><td style="text-align:right;width:36%">المملكة العربية السعودية<br>وزارة التعليم<br>الإدارة العامة للتعليم بمحافظة جدة<br>متوسطة مكة المكرمة — قسم ذوي الإعاقة</td><td style="text-align:center"><img src="' + base + 'assets/plans/img/moe.jpg" style="height:74px" alt=""></td><td style="text-align:left;width:36%">' + E(PER[S.key].label) + '<br>' + E(S.period) + '<br>العام الدراسي 1448هـ</td></tr></table>' +
      '<h2>' + E(PER[S.key].label) + ' — ' + E(S.period) + '</h2>' +
      '<table class="inf"><tr><th>اسم الطالب</th><td>' + E(stu.name) + '</td><th>الصف</th><td>' + E(stu.grade || '') + '</td></tr><tr><th>البرنامج</th><td>' + E(PN[stu.prog] || '') + '</td><th>المستوى</th><td>' + E(LVN[String(S.level).match(/[123]/) ? String(S.level).match(/[123]/)[0] : ''] || S.level || '—') + '</td></tr><tr><th>الفترة</th><td colspan="3">من ' + E(hj(S.from)) + ' إلى ' + E(hj(S.to)) + '</td></tr></table>' +
      '<h3>📅 الحضور والانضباط</h3><table class="att"><tr><th>أيام الحضور</th><th>الغياب</th><th>الغياب بعذر</th><th>التأخر</th><th>نسبة الحضور</th></tr><tr><td>' + (a.p || 0) + '</td><td>' + (a.a || 0) + '</td><td>' + (a.e || 0) + '</td><td>' + (a.l || 0) + '</td><td><b>' + (rate == null ? '—' : rate + '٪') + '</b></td></tr></table>' +
      '<h3>📘 التقدم في أهداف الخطة التربوية الفردية</h3>' + ((S.plans || []).length ? S.plans.map(function (s) {
        return '<div class="sb"><div class="sh">' + E(s.name) + (s.avg != null ? '<span>متوسط نتائج أوراق العمل الإلكترونية: <b>' + s.avg + '٪</b> (' + s.ws + ' ورقة)</span>' : '') + '</div>' + (s.long ? '<div class="lg">الهدف بعيد المدى: ' + E(s.long) + '</div>' : '') +
          '<table class="gl"><tr><th style="width:5%">م</th><th>الهدف</th><th style="width:16%">الدروس المحققة</th><th style="width:15%">أوراق العمل</th><th style="width:16%">الحالة</th></tr>' + s.goals.map(function (g) { var st = ST[g.st]; return '<tr><td>' + g.n + '</td><td style="text-align:right">' + E(g.text) + '</td><td>' + g.ach + ' من ' + g.lessons + '</td><td>' + (g.avg != null ? g.avg + '٪' : '—') + '</td><td><span class="st" style="color:' + st[1] + ';background:' + st[2] + '">' + st[0] + '</span></td></tr>'; }).join('') + '</table></div>';
      }).join('') : '<div class="bx">لا توجد خطة تربوية محفوظة للطالب في هذه الفترة.</div>') +
      '<h3>💬 ملاحظات المعلم</h3><table class="nt"><tr><th>نقاط القوة</th><td>' + E(S.notes.strengths || '—') + '</td></tr><tr><th>جوانب تحتاج دعماً</th><td>' + E(S.notes.needs || '—') + '</td></tr><tr><th>توصيات للأسرة</th><td>' + E(S.notes.home || '—') + '</td></tr>' + (S.notes.general ? '<tr><th>ملاحظات عامة</th><td>' + E(S.notes.general) + '</td></tr>' : '') + '</table>' +
      '<table class="sg"><tr>' + sig('معلم البرنامج', S.by, S.teacherSig, S.generatedAt) + sig('وكيل الشؤون التعليمية (الاعتماد)', opts.appr && opts.appr.name, opts.appr && opts.appr.sig, opts.appr && opts.appr.at) + '</tr></table>' +
      '<div class="ft">أُعدّ هذا التقرير من سجلات منصة مَعَاك (الحضور، الخطة التربوية وتقويم الدروس، أوراق العمل)، وأضاف المعلم ملاحظاته.</div></div>';
  }
  var CSS = '.pr{font-family:Tajawal,Tahoma,sans-serif;direction:rtl;color:#111;font-size:13.5px}.pr table{width:100%;border-collapse:collapse;margin:6px 0}.pr td,.pr th{border:1px solid #8a8a8a;padding:6px 8px;text-align:center;vertical-align:middle}.pr th{background:#EDE6F8;color:#2E2148}.pr .hd td{border:0;font-weight:700;font-size:12.5px}.pr h2{text-align:center;color:#3F2E63;margin:8px 0 10px;font-size:19px}.pr h3{color:#4C2F7A;margin:14px 0 4px;font-size:15px}.pr .inf td{text-align:right}.pr .sb{border:1px solid #E4DAF3;border-radius:10px;padding:8px;margin:6px 0;page-break-inside:avoid}.pr .sh{font-weight:800;color:#3F2E63;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px}.pr .sh span{font-weight:600;font-size:12px;color:#555}.pr .lg{font-size:12px;color:#555;margin:3px 0}.pr .st{border-radius:99px;padding:2px 8px;font-weight:800;font-size:11.5px;white-space:nowrap}.pr .nt th{width:22%;text-align:right}.pr .nt td{text-align:right;white-space:pre-wrap}.pr .sg td{width:50%;border:1px solid #999;height:110px;vertical-align:top}.pr .sg img{max-height:46px;max-width:170px;display:block;margin:4px auto}.pr .sg .nm{margin-top:4px}.pr .sg .ph{height:46px;color:#B45309;font-size:12px;padding-top:14px}.pr .sg .dt{font-size:11px;color:#555}.pr .bx{border:1px dashed #bbb;border-radius:8px;padding:10px;color:#666}.pr .ft{font-size:10.5px;color:#777;text-align:center;margin-top:10px}@media print{.pr .sb{break-inside:avoid}}';

  // ---------------- مُجهِّز التقرير في بوابة المعلم ----------------
  var G = {};
  function CDT() { try { return typeof currentDetail !== 'undefined' ? currentDetail : null; } catch (e) { return null; } }
  function CT() { try { return typeof currentTeacher !== 'undefined' ? currentTeacher || {} : {}; } catch (e) { return {}; } }
  async function open(key) {
    var cd = CDT(); if (!cd || !PER[key]) return;
    G = { key: key, prog: cd.program, pin: cd.pin };
    var m = document.getElementById('per-md');
    if (!m) { m = document.createElement('div'); m.id = 'per-md'; m.innerHTML = '<style>' + CSS + '#per-md{position:fixed;inset:0;background:rgba(20,10,40,.6);z-index:9990;display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:16px}#per-md .bx2{background:#fff;border-radius:18px;max-width:900px;width:100%;padding:16px 18px;font-family:Tajawal,sans-serif}#per-md .tl{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px}#per-md .tl b{font-size:16px;color:#2E2148;flex:1}#per-md textarea{width:100%;font:600 13.5px Tajawal,sans-serif;border:1.5px solid #E6DDF3;border-radius:10px;padding:8px;min-height:60px;box-sizing:border-box}#per-md label{display:block;font-size:12.5px;font-weight:800;color:#5B4A7A;margin:8px 0 3px}#per-md .pv{border:1px solid #EEE7F8;border-radius:12px;padding:12px;margin-top:12px;background:#FCFBFE}</style><div class="bx2" id="per-bx"></div>'; document.body.appendChild(m); }
    m.style.display = 'flex';
    var bx = document.getElementById('per-bx'); bx.innerHTML = '<div style="padding:30px;text-align:center;color:#6E5F82">⏳ جارٍ تجميع بيانات الطالب (الحضور، الخطة، أوراق العمل)...</div>';
    var prev = (cd.data.periodic || {})[key], S = await compute(G.prog, G.pin, cd.data, key);
    if (prev && prev.notes) S.notes = Object.assign(S.notes, prev.notes);
    G.S = S; draw();
  }
  function stuOf() { var cd = CDT(); return { name: cd.data.name || cd.name || '', grade: cd.data.grade || cd.grade || '', prog: G.prog }; }
  function draw() {
    var S = G.S, bx = document.getElementById('per-bx');
    bx.innerHTML = '<div class="tl"><b>⚡ تجهيز ' + E(PER[S.key].label) + ' إلكترونياً</b><button class="btn-sm btn-sm-outline" data-per="x">إغلاق</button></div>' +
      '<div style="font-size:12.5px;color:#6E5F82;background:#F7F3FD;border-radius:10px;padding:8px 10px">جهّزت المنصة الأرقام من سجلات الطالب. راجع الملاحظات المقترحة وعدّلها وأضف توصياتك، ثم اعتمد التقرير بتوقيعك. يُرسَل لوكيل الشؤون التعليمية، ولا يظهر لولي الأمر إلا بعد اعتماده.</div>' +
      '<label>نقاط القوة</label><textarea data-pn="strengths">' + E(S.notes.strengths) + '</textarea>' +
      '<label>جوانب تحتاج دعماً</label><textarea data-pn="needs">' + E(S.notes.needs) + '</textarea>' +
      '<label>توصيات للأسرة</label><textarea data-pn="home" placeholder="مثال: مراجعة قراءة الكلمات مع الطالب ١٠ دقائق يومياً، وتشجيعه على حل أوراق العمل الإلكترونية في وقتها.">' + E(S.notes.home) + '</textarea>' +
      '<label>ملاحظات عامة (اختياري)</label><textarea data-pn="general" style="min-height:40px">' + E(S.notes.general) + '</textarea>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button class="btn-sm btn-sm-primary" data-per="send">✍️ اعتماد وتوقيع وإرسال للوكيل</button><button class="btn-sm btn-sm-outline" data-per="pv">🔄 تحديث المعاينة</button></div>' +
      '<div class="pv" id="per-pv">' + html(stuOf(), Object.assign({ by: CT().name || '' }, S), { pendingLabel: 'بعد الاعتماد' }) + '</div>';
    bx.querySelectorAll('[data-pn]').forEach(function (t) { t.oninput = function () { G.S.notes[t.dataset.pn] = t.value; }; });
  }
  async function send(btn) {
    if (window.MKSign) { var img = await MKSign.ensure(); if (!img) return; }
    var sig = window.MKSign ? await MKSign.get() : '', cd = CDT(), now = new Date();
    var rec = Object.assign({}, G.S, { by: CT().name || '', teacherSig: sig || '', generatedAt: now.toISOString() });
    var periodic = Object.assign({}, cd.data.periodic || {}); periodic[G.key] = rec;
    var rf = Object.assign({}, cd.data.reportFiles || {}); rf[G.key] = { ext: 'gen', name: PER[G.key].label + ' — إلكتروني', date: hj(now.toISOString().slice(0, 10)) + ' ' + now.toTimeString().slice(0, 5), by: rec.by };
    btn.disabled = true;
    var m = await saveStudentData(G.prog, G.pin, { periodic: periodic, reportFiles: rf });
    btn.disabled = false;
    if (!m) return showToast('⚠️ تعذر الحفظ');
    document.getElementById('per-md').style.display = 'none';
    showToast('✅ اعتُمد التقرير بتوقيعك وأُرسل لوكيل الشؤون التعليمية');
    try { var fresh = await MAAK.json('get', { path: G.prog + '/data/student-' + G.pin + '.json' }); var c2 = CDT(); if (fresh && c2 && c2.pin === G.pin) c2.data = Object.assign(c2.data, fresh); } catch (e) {}
    if (typeof renderTypedReports === 'function') renderTypedReports();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-per]'); if (!b) return;
    if (b.dataset.per === 'x') document.getElementById('per-md').style.display = 'none';
    if (b.dataset.per === 'pv') draw();
    if (b.dataset.per === 'send') send(b);
  });
  window.PERIODIC = { open: open, compute: compute, html: html, CSS: CSS, PER: PER };
})();
