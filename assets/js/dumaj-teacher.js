/* ============================================================
   برنامج الدمج الفكري — أدوات المعلم في بوابة المعلمين
   فصلي ومنهج الأسبوع · المنهج الدراسي · تقييم الأداء الحالي من المنهج
   (يعتمد على مناهج التربية الفكرية للمرحلة المتوسطة: assets/js/dumaj-curriculum.js)
   ============================================================ */
(function () {
  'use strict';
  var DJ = window.DUMAJ; if (!DJ) return;
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function T() { try { return currentTeacher; } catch (e) { return null; } }
  function C() { try { return currentDetail; } catch (e) { return null; } }
  function toast(m) { try { showToast(m); } catch (e) {} }
  function H(d) { return (window.EIEP && EIEP.hijri) ? EIEP.hijri(d) : d; }
  var TERM_C = { 1: ['#0284C7', '#E0F2FE', '#075985', '🍂 الفصل الدراسي الأول'], 2: ['#DB2777', '#FCE7F3', '#9D174D', '🌱 الفصل الدراسي الثاني'] };

  function role() { var t = T(); return t ? DJ.roleOf(t.username) : { type: 'roam', grade: '' }; }
  function isDT() { var t = T(); return !!(t && t.program === 'dumaj'); }
  function mySubj() { return DJ.subjectsFor(role()); }
  function roleText(r) { r = r || role(); return r.type === 'class' ? 'معلم فصل ' + DJ.GRADES[r.grade] + ' — لغتي والرياضيات' : 'معلم متجول — ' + DJ.ROAM_SUBJ.length + ' مواد لجميع الفصول'; }
  function weekNow() {
    if (!window.SCHOOL_CAL) return null;
    var t = DJ.today(), tm = SCHOOL_CAL.termOf(t); if (!tm) return null;
    var w = SCHOOL_CAL.weeks(tm.n).filter(function (x) { return x.n && t >= x.from && t <= x.to; })[0] || SCHOOL_CAL.weeks(tm.n).filter(function (x) { return x.n && x.from > t; })[0];
    return w ? { term: tm.n, n: w.n, from: w.from, to: w.to, exams: w.exams } : { term: tm.n, n: 0 };
  }

  // ---------- CSS ----------
  function css() {
    if (document.getElementById('dj-css')) return;
    var s = document.createElement('style'); s.id = 'dj-css';
    s.textContent =
      '.dj-hero{background:linear-gradient(135deg,#4C2F7A,#7B5BB5 60%,#A78BDA);color:#fff;border-radius:20px;padding:18px 20px;margin-bottom:16px;box-shadow:0 10px 30px rgba(76,47,122,.25);position:relative;overflow:hidden}' +
      '.dj-hero:after{content:"";position:absolute;left:-40px;top:-40px;width:180px;height:180px;border-radius:50%;background:rgba(255,255,255,.08)}' +
      '.dj-hero h3{margin:0;font-size:1.15rem;font-weight:900}.dj-hero .sub{font-size:.85rem;opacity:.92;margin-top:4px}' +
      '.dj-wk{display:inline-flex;gap:6px;align-items:center;background:rgba(255,255,255,.18);border-radius:999px;padding:4px 12px;font-weight:800;font-size:.8rem;margin-top:8px}' +
      '.dj-lessons{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin-top:14px;position:relative;z-index:1}' +
      '.dj-ls{background:#fff;color:#2E2148;border-radius:14px;padding:10px 12px;box-shadow:0 4px 12px rgba(0,0,0,.08)}.dj-ls .s{font-size:.74rem;font-weight:800;color:#7B5BB5}.dj-ls b{display:block;font-size:.9rem;margin:2px 0}.dj-ls .p{font-size:.72rem;color:#6E5F82}' +
      '.dj-grp{margin:18px 0 8px;display:flex;align-items:center;gap:10px;font-weight:900;color:#3F2E63}.dj-grp:after{content:"";flex:1;height:2px;background:linear-gradient(90deg,#E6DDF3,transparent)}.dj-grp .c{background:#F1EBFA;border-radius:999px;padding:2px 10px;font-size:.75rem;color:#6B4C9A}' +
      '.dj-prog{display:flex;gap:4px;margin-top:6px;flex-wrap:wrap}.dj-pill{font-size:.68rem;font-weight:800;border-radius:999px;padding:2px 8px;background:#F4F1FA;color:#6E5F82}.dj-pill.ok{background:#DCFCE7;color:#15803D}.dj-pill.half{background:#FEF3C7;color:#92400E}' +
      '.dj-chips{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.dj-chip{font-family:inherit;cursor:pointer;border:1.5px solid #E6DDF3;background:#fff;border-radius:12px;padding:7px 11px;font-weight:800;font-size:.82rem;color:#4A3B66;display:inline-flex;gap:6px;align-items:center}.dj-chip.on{background:#6B4C9A;border-color:#6B4C9A;color:#fff}.dj-chip .n{font-size:.7rem;background:rgba(0,0,0,.08);border-radius:999px;padding:0 7px}.dj-chip.on .n{background:rgba(255,255,255,.25)}.dj-chip.mine{border-color:#B9A3DD}' +
      '.dj-tt{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0 12px}.dj-tt button{font-family:inherit;cursor:pointer;border:2px solid #E6DDF3;background:#fff;border-radius:14px;padding:9px;font-weight:900;color:#5B4A7A}.dj-tt button.on.t1{background:#0284C7;border-color:#0284C7;color:#fff}.dj-tt button.on.t2{background:#DB2777;border-color:#DB2777;color:#fff}' +
      '.dj-row{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid #EEE7F8;border-radius:14px;margin-bottom:8px;background:#fff}.dj-row.now{border:2px solid #F59E0B;background:#FFFBEB}.dj-row .num{flex:none;width:30px;height:30px;border-radius:10px;background:#F1EBFA;color:#6B4C9A;font-weight:900;display:flex;align-items:center;justify-content:center;font-size:.85rem}' +
      '.dj-row .t{flex:1;min-width:0}.dj-row .t b{color:#2E2148;font-size:.92rem}.dj-row .o{font-size:.78rem;color:#6E5F82;margin-top:2px;line-height:1.7}.dj-row .m{font-size:.72rem;font-weight:800;color:#7A5410;background:#FFF5DB;border-radius:8px;padding:1px 7px;margin-inline-start:6px;white-space:nowrap}' +
      '.dj-seg{display:flex;gap:4px;flex:none}.dj-seg button{font-family:inherit;cursor:pointer;border:1.5px solid #E6DDF3;background:#fff;border-radius:10px;padding:6px 9px;font-weight:800;font-size:.76rem;color:#6E5F82;min-width:62px}' +
      '.dj-seg button.on.m{background:#16A34A;border-color:#16A34A;color:#fff}.dj-seg button.on.p{background:#F59E0B;border-color:#F59E0B;color:#fff}.dj-seg button.on.n{background:#DC2626;border-color:#DC2626;color:#fff}' +
      '.dj-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}.dj-kpi{border-radius:14px;padding:10px;text-align:center;font-weight:900}.dj-kpi div{font-size:1.4rem}.dj-kpi span{font-size:.74rem;font-weight:800}' +
      '.dj-bar{height:10px;border-radius:999px;background:#F1EBFA;overflow:hidden;display:flex}.dj-bar i{display:block;height:100%}' +
      '.dj-th{border-radius:12px;padding:8px 12px;margin:14px 0 8px;font-weight:900;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px}' +
      '.dj-save{position:sticky;bottom:10px;z-index:4;display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;background:rgba(255,255,255,.92);backdrop-filter:blur(6px);border:1px solid #E6DDF3;border-radius:14px;padding:8px;margin-top:10px}' +
      '.dj-pbtn{font-family:inherit;cursor:pointer;border:0;border-radius:10px;padding:8px 14px;font-weight:800;font-size:.82rem;color:#fff;background:linear-gradient(135deg,#6B4C9A,#8B6ABF)}' +
      '.dj-note{background:#F7F3FD;border:1px dashed #CDBDE8;border-radius:12px;padding:10px 12px;font-size:.82rem;color:#4A3B66;line-height:1.8;margin:8px 0}' +
      '@media(max-width:640px){.dj-row{flex-wrap:wrap}.dj-seg{width:100%}.dj-seg button{flex:1}.dj-kpis{grid-template-columns:repeat(2,1fr)}}';
    document.head.appendChild(s);
  }

  // ---------- فصلي ومنهج الأسبوع (أعلى «طلابي») ----------
  function heroHTML() {
    var r = role(), w = weekNow(), subs = mySubj(), grades = r.type === 'class' ? [r.grade] : ['1', '2', '3'];
    var cards = '';
    grades.forEach(function (g) {
      subs.forEach(function (k) {
        var l = DJ.current(g, k) || DJ.next(g, k); if (!l) return;
        cards += '<div class="dj-ls"><div class="s">' + DJ.SUBJ[k].icon + ' ' + E(DJ.SUBJ[k].name) + (grades.length > 1 ? ' · ' + E(DJ.GRADES[g].replace('الصف ', '')) : '') + '</div><b>' + E(l.title) + '</b><div class="p">📖 صفحة ' + l.page + ' · الأسبوع ' + (l.wFrom === l.wTo ? l.wFrom : l.wFrom + '–' + l.wTo) + '</div></div>';
      });
    });
    return '<div class="dj-hero"><h3>' + (r.type === 'class' ? '🏫 فصلي: ' + E(DJ.GRADES[r.grade]) : '🚶 معلم متجول — فصول الدمج الثلاثة') + '</h3><div class="sub">' + E(roleText(r)) + '</div>' +
      (w ? '<span class="dj-wk">📅 ' + TERM_C[w.term][3].replace(/^\S+\s/, '') + (w.n ? ' · الأسبوع ' + w.n : '') + (w.exams ? ' · أسبوع الاختبارات' : '') + '</span>' : '') +
      (cards ? '<div style="margin-top:12px;font-weight:800;font-size:.85rem;position:relative;z-index:1">📚 دروس هذا الأسبوع</div><div class="dj-lessons">' + cards + '</div>' : '') + '</div>';
  }

  // تقدم الطالب في مواد المعلم: التقييم والخطة
  function progressPills(data, g) {
    return mySubj().map(function (k) {
      var st = DJ.stats(data, g, k), plan = data && data.iepPlan && data.iepPlan[k];
      var cls = st.complete ? 'ok' : st.done ? 'half' : '';
      return '<span class="dj-pill ' + cls + '" title="' + E(DJ.SUBJ[k].name) + '">' + DJ.SUBJ[k].icon + ' ' + (st.done ? st.done + '/' + st.total : 'لم يُقيّم') + (plan ? ' · 📘' : '') + '</span>';
    }).join('');
  }

  // ---------- المنهج الدراسي ----------
  var CUR = { g: '', k: '', t: 0 };
  function renderCurriculum(hostId, opts) {
    css(); var host = document.getElementById(hostId); if (!host) return;
    if (opts) CUR.all = !!opts.all;
    var r = CUR.all ? { type: 'all', grade: '' } : role(); if (!CUR.g) CUR.g = r.grade || '1'; if (!CUR.k) CUR.k = CUR.all ? 'arabic' : mySubj()[0];
    var w = weekNow(); if (!CUR.t) CUR.t = (w && w.term) || 1;
    var L = DJ.lessons(CUR.g, CUR.k), list = L.filter(function (l) { return l.term === CUR.t; }), t = DJ.today();
    var order = CUR.all ? DJ.ORDER.slice() : mySubj(), grades = r.type === 'class' && r.grade ? [r.grade] : ['1', '2', '3'];
    if (order.indexOf(CUR.k) < 0) CUR.k = order[0];
    if (grades.indexOf(CUR.g) < 0) CUR.g = grades[0];
    L = DJ.lessons(CUR.g, CUR.k); list = L.filter(function (l) { return l.term === CUR.t; });
    var h = '<div class="dj-note">📚 <b>مناهج التربية الفكرية — المرحلة المتوسطة</b> (' + E(DJ.SOURCE) + '). الدروس موزعة على الفصلين الدراسيين وعلى أسابيع الدراسة الفعلية حسب تقويم ' + MK_YEAR + 'هـ. ' + (CUR.all ? 'جميع المواد والفصول.' : 'يظهر لك ' + (r.type === 'class' ? 'منهج فصلك في لغتي والرياضيات' : 'منهج موادك في الفصول الثلاثة') + '.') + '</div>' +
      '<div class="dj-chips">' + grades.map(function (g) { return '<button class="dj-chip' + (CUR.g === g ? ' on' : '') + '" data-cg="' + g + '">🏫 ' + E(DJ.GRADES[g]) + '' + '</button>'; }).join('') + '</div>' +
      '<div class="dj-chips">' + order.map(function (k) { return '<button class="dj-chip' + (CUR.k === k ? ' on' : '') + (mySubj().indexOf(k) >= 0 ? ' mine' : '') + '" data-ck="' + k + '">' + DJ.SUBJ[k].icon + ' ' + E(DJ.SUBJ[k].name) + '<span class="n">' + DJ.lessons(CUR.g, k).length + '</span></button>'; }).join('') + '</div>' +
      '<div class="dj-tt">' + [1, 2].map(function (x) { return '<button class="t' + x + (CUR.t === x ? ' on' : '') + '" data-ct="' + x + '">' + TERM_C[x][3] + ' (' + L.filter(function (l) { return l.term === x; }).length + ' درس)</button>'; }).join('') + '</div>' +
      '<div style="display:flex;justify-content:flex-end;gap:8px;margin-bottom:8px"><button class="dj-pbtn" data-cp="1">🖨️ طباعة توزيع ' + E(DJ.SUBJ[CUR.k].name) + ' — ' + E(DJ.GRADES[CUR.g]) + '</button></div>';
    h += list.map(function (l) {
      var now = l.from && t >= l.from && t <= l.to;
      return '<div class="dj-row' + (now ? ' now' : '') + '"><div class="num">' + (l.i + 1) + '</div><div class="t"><b>' + E(l.title) + '</b><span class="m">📖 ص ' + l.page + '</span>' + (now ? ' <span class="m" style="background:#FEF3C7;color:#92400E">📍 هذا الأسبوع</span>' : '') +
        '<div class="o">🎯 ' + E(l.obj) + '</div><div class="o">📅 الأسبوع ' + (l.wFrom === l.wTo ? l.wFrom : l.wFrom + ' – ' + l.wTo) + ' · ' + H(l.from) + ' ← ' + H(l.to) + '</div></div></div>';
    }).join('');
    host.innerHTML = h;
    if (!host._dj) {
      host._dj = 1;
      host.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.cg) { CUR.g = b.dataset.cg; renderCurriculum(hostId); }
        else if (b.dataset.ck) { CUR.k = b.dataset.ck; renderCurriculum(hostId); }
        else if (b.dataset.ct) { CUR.t = +b.dataset.ct; renderCurriculum(hostId); }
        else if (b.dataset.cp) printDistribution(CUR.g, CUR.k);
      });
    }
  }
  function head(title) {
    var base = location.href.replace(/[^/]*$/, '') + 'assets/plans/img/';
    return '<table class="hd"><tr><td class="hr">المملكة العربية السعودية<br>وزارة التعليم<br>الإدارة العامة للتعليم بمحافظة جدة<br>الشؤون التعليمية / إدارة تنمية القدرات<br>قسم ذوي الإعاقة<br>مدرسة مكة المكرمة المتوسطة<br>برنامج الدمج الفكري</td><td class="hc"><img src="' + base + 'moe.jpg" alt=""></td><td class="hl"><b>' + title + '</b><br>العام الدراسي ' + MK_YEAR + 'هـ</td></tr></table>';
  }
  var PCSS = '@page{size:A4;margin:10mm}body{font-family:Cairo,Tahoma,sans-serif;direction:rtl;color:#111;margin:0}.tools{position:sticky;top:0;background:#4C2F7A;color:#fff;padding:8px 12px;display:flex;justify-content:space-between;align-items:center}.tools button{font-family:inherit;border:0;border-radius:8px;padding:6px 14px;font-weight:800;cursor:pointer}' +
    '.pg{padding:10px 14px}table{width:100%;border-collapse:collapse}.hd td{vertical-align:middle;font-size:12px;font-weight:700;line-height:1.6}.hd .hr{width:38%}.hd .hc{text-align:center}.hd .hc img{height:84px}.hd .hl{width:30%;text-align:center;font-size:13px}' +
    'h2{text-align:center;color:#4C2F7A;margin:10px 0}.t th,.t td{border:1px solid #555;padding:5px 7px;font-size:12px}.t th{background:#E9E1F7}.tr1 td{background:#E0F2FE;font-weight:900;text-align:center}.tr2 td{background:#FCE7F3;font-weight:900;text-align:center}' +
    '.sig{margin-top:18px}.sig td{border:1px solid #555;padding:8px;font-size:12px;font-weight:700}@media print{.tools{display:none}}';
  function openPrint(title, body) {
    var w = window.open('', '_blank'); if (!w) { toast('⚠️ اسمح بالنوافذ المنبثقة'); return; }
    w.document.open(); w.document.write('<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>' + E(title) + '</title><link rel="stylesheet" href="' + new URL('assets/css/fonts.css?v=20270102', location.href).href + '"><style>' + PCSS + '</style></head><body><div class="tools"><span>' + E(title) + '</span><button onclick="print()">🖨️ طباعة / حفظ PDF</button></div><div class="pg">' + body + '</div></body></html>'); w.document.close();
  }
  function printDistribution(g, k) {
    var L = DJ.lessons(g, k), rows = '';
    [1, 2].forEach(function (t) {
      rows += '<tr class="tr' + t + '"><td colspan="5">' + (t === 1 ? 'الفصل الدراسي الأول' : 'الفصل الدراسي الثاني') + '</td></tr>';
      L.filter(function (l) { return l.term === t; }).forEach(function (l) { rows += '<tr><td style="text-align:center">' + (l.i + 1) + '</td><td><b>' + E(l.title) + '</b></td><td>' + E(l.obj) + '</td><td style="text-align:center">' + l.page + '</td><td style="text-align:center;white-space:nowrap">الأسبوع ' + (l.wFrom === l.wTo ? l.wFrom : l.wFrom + '–' + l.wTo) + '<br>' + H(l.from) + '</td></tr>'; });
    });
    openPrint('توزيع منهج ' + DJ.SUBJ[k].name + ' — ' + DJ.GRADES[g], head('توزيع المنهج') + '<h2>توزيع منهج ' + E(DJ.SUBJ[k].name) + ' — ' + E(DJ.GRADES[g]) + '</h2><table class="t"><tr><th>م</th><th>الدرس</th><th>الهدف</th><th>الصفحة</th><th>الأسبوع</th></tr>' + rows + '</table>' +
      '<table class="sig"><tr><td>المعلم: ' + E((T() || {}).name || '') + '</td><td>التوقيع:</td><td>مشرف البرنامج:</td><td>التوقيع:</td></tr></table>');
  }

  // ---------- تقييم الأداء الحالي من المنهج ----------
  var AS = { d: null, k: '', g: '', dirty: false };
  function gradeOfDetail() { var c = C(); return c ? DJ.gradeOf((c.info && c.info.grade) || (c.data && c.data.grade)) : ''; }
  function renderAssess(box) {
    css(); var c = C(); if (!c || !box) return;
    if (!AS.d || AS.pin !== c.pin) {
      AS.pin = c.pin; AS.dirty = false;
      AS.d = JSON.parse(JSON.stringify(c.data.dumajAssess || { subjects: {} }));
      AS.g = AS.d.grade || gradeOfDetail() || '';
      AS.k = mySubj()[0];
    }
    AS.box = box;
    if (!AS.g) {
      box.innerHTML = '<div class="dj-note">حدد صف الطالب لعرض أهداف منهجه:</div><div class="dj-chips">' + ['1', '2', '3'].map(function (g) { return '<button class="dj-chip" data-ag="' + g + '">🏫 ' + E(DJ.GRADES[g]) + '</button>'; }).join('') + '</div>';
      bindAssess(box); return;
    }
    var g = AS.g, k = AS.k, S = AS.d.subjects[k] || { marks: {} }, L = DJ.lessons(g, k), fake = { dumajAssess: AS.d }, st = DJ.stats(fake, g, k);
    var order = mySubj();
    if (order.indexOf(k) < 0) { AS.k = k = order[0]; S = AS.d.subjects[k] || { marks: {} }; L = DJ.lessons(g, k); st = DJ.stats(fake, g, k); }
    var h = '<div class="dj-note">🧪 <b>تقييم الأداء الحالي من منهج ' + E(DJ.GRADES[g]) + '</b>: حدّد مستوى الطالب في هدف كل درس. الأهداف التي يُحدَّد فيها «جزئياً» أو «لا يتقن» تصير أهدافاً في <b>الخطة التربوية الفردية</b> عند بنائها. يظهر لك ' + (role().type === 'class' ? 'لغتي والرياضيات (معلم الفصل)' : 'موادك (المعلم المتجول)') + '.' +
      ' <button class="btn-sm btn-sm-outline" style="margin-inline-start:6px" data-ag="x">تغيير الصف</button></div>' +
      '<div class="dj-chips">' + order.map(function (x) { var s2 = DJ.stats(fake, g, x); return '<button class="dj-chip' + (x === k ? ' on' : '') + '" data-ak="' + x + '">' + DJ.SUBJ[x].icon + ' ' + E(DJ.SUBJ[x].name) + '<span class="n">' + (s2.complete ? '✓' : s2.done + '/' + s2.total) + '</span></button>'; }).join('') + '</div>';
    var pc = function (v) { return st.total ? (v * 100 / st.total) : 0; };
    var TT = DJ.testOf && DJ.testOf(g, k);
    if (TT) h += '<div class="dj-row" style="border:2px solid #C4B5FD;background:linear-gradient(135deg,#F5F3FF,#fff);align-items:center;flex-wrap:wrap"><div style="font-size:1.8rem">🧪</div><div class="t"><b>الاختبار الإلكتروني — ' + E(DJ.SUBJ[k].name) + '</b><div class="o">' + TT.test.items.length + ' سؤال مبنية على أنشطة دروس ' + E(DJ.GRADES[g]) + '، سؤال أو أكثر لكل درس. بعد الاعتماد يُعبّأ «يتقن / جزئياً / لا يتقن» لكل درس، ويمكنك تعديله.</div>' +
      (S.test ? '<div class="o" style="color:#15803D;font-weight:800">✓ طُبّق ' + H(String(S.test.at || '').slice(0, 10)) + (S.test.minutes ? ' · ' + S.test.minutes + ' دقيقة' : '') + '</div>' : '') + '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap"><button class="dj-pbtn" data-atest="run">▶️ ' + (S.test ? 'إعادة الاختبار' : 'تطبيق الاختبار') + '</button><button class="btn-sm btn-sm-outline" data-atest="prev">👁️ معاينة</button></div></div>';
    h += '<div class="dj-kpis"><div class="dj-kpi" style="background:#DCFCE7;color:#15803D"><div>' + st.m + '</div><span>✅ يتقن</span></div><div class="dj-kpi" style="background:#FEF3C7;color:#B45309"><div>' + st.p + '</div><span>◐ جزئياً</span></div><div class="dj-kpi" style="background:#FEE2E2;color:#B91C1C"><div>' + st.n + '</div><span>✖ لا يتقن</span></div><div class="dj-kpi" style="background:#F1EBFA;color:#6B4C9A"><div>' + (st.total - st.done) + '</div><span>⏳ لم يُقيّم</span></div></div>' +
      '<div class="dj-bar"><i style="width:' + pc(st.m) + '%;background:#16A34A"></i><i style="width:' + pc(st.p) + '%;background:#F59E0B"></i><i style="width:' + pc(st.n) + '%;background:#DC2626"></i></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0"><b style="color:#3F2E63">' + DJ.SUBJ[k].icon + ' ' + E(DJ.SUBJ[k].name) + ' — ' + L.length + ' درس</b><span style="flex:1"></span>' +
      '<label style="font-size:.8rem;font-weight:700;color:#6E5F82">تاريخ التقييم <input type="date" data-adate value="' + E(S.date || DJ.today()) + '" style="font-family:inherit;border:1px solid #E6DDF3;border-radius:8px;padding:3px 6px"></label>' +
      '<button class="btn-sm btn-sm-outline" data-all="m">✅ الكل يتقن</button><button class="btn-sm btn-sm-outline" data-all="">↺ مسح</button></div>';
    [1, 2].forEach(function (t) {
      var part = L.filter(function (l) { return l.term === t; }); if (!part.length) return;
      h += '<div class="dj-th" style="background:' + TERM_C[t][1] + ';color:' + TERM_C[t][2] + '"><span>' + TERM_C[t][3] + '</span><span style="font-size:.78rem">' + part.length + ' درس</span></div>';
      h += part.map(function (l) {
        var v = (S.marks || {})[l.i] || '';
        return '<div class="dj-row"><div class="num">' + (l.i + 1) + '</div><div class="t"><b>' + E(l.title) + '</b><span class="m">📖 ص ' + l.page + '</span><div class="o">🎯 ' + E(l.obj) + '</div></div>' +
          '<div class="dj-seg">' + ['m', 'p', 'n'].map(function (x) { return '<button class="' + x + (v === x ? ' on' : '') + '" data-am="' + l.i + '" data-v="' + x + '">' + DJ.MARKS[x].i + ' ' + DJ.MARKS[x].t + '</button>'; }).join('') + '</div></div>';
      }).join('');
    });
    var hasPlan = c.data && c.data.iepPlan && c.data.iepPlan[k];
    h += '<div class="dj-save"><span style="flex:1;align-self:center;font-size:.8rem;font-weight:800;color:#B45309">' + (AS.dirty ? '● تعديلات غير محفوظة' : '') + '</span>' +
      '<button class="btn-sm btn-sm-outline" data-aprint="1">🖨️ طباعة نتيجة التقييم</button>' +
      '<button class="btn-sm btn-sm-outline" data-aplan="1">📘 ' + (hasPlan ? 'فتح' : 'بناء') + ' الخطة التربوية لـ' + E(DJ.SUBJ[k].name) + '</button>' +
      '<button class="btn-sm btn-sm-primary" data-asave="1">💾 حفظ التقييم</button></div>';
    box.innerHTML = h; bindAssess(box);
  }
  function bindAssess(box) {
    if (box._dja) return; box._dja = 1;
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || !AS.d) return;
      var k = AS.k, S = AS.d.subjects[k] = AS.d.subjects[k] || { marks: {} }; S.marks = S.marks || {};
      if (b.dataset.ag) { AS.g = b.dataset.ag === 'x' ? '' : b.dataset.ag; AS.d.grade = AS.g; AS.dirty = true; renderAssess(box); return; }
      if (b.dataset.ak) { AS.k = b.dataset.ak; renderAssess(box); return; }
      if (b.dataset.am != null) { var i = b.dataset.am; S.marks[i] = S.marks[i] === b.dataset.v ? '' : b.dataset.v; if (!S.marks[i]) delete S.marks[i]; AS.dirty = true; renderAssess(box); return; }
      if (b.dataset.all != null) { if (!b.dataset.all) S.marks = {}; else DJ.lessons(AS.g, k).forEach(function (l) { S.marks[l.i] = 'm'; }); AS.dirty = true; renderAssess(box); return; }
      if (b.dataset.atest) { runTest(b.dataset.atest === 'prev'); return; }
      if (b.dataset.asave) { saveAssess(); return; }
      if (b.dataset.aprint) { printAssess(); return; }
      if (b.dataset.aplan) { goPlan(); return; }
    });
    box.addEventListener('change', function (e) { if (e.target.dataset && e.target.dataset.adate != null && AS.d) { var S = AS.d.subjects[AS.k] = AS.d.subjects[AS.k] || { marks: {} }; S.date = e.target.value; AS.dirty = true; } });
  }
  async function saveAssess() {
    var c = C(), t = T(); if (!c) return;
    var g = AS.g, now = new Date().toISOString();
    Object.keys(AS.d.subjects).forEach(function (k) { var S = AS.d.subjects[k]; if (S._touched !== false) { S.date = S.date || DJ.today(); } });
    var S = AS.d.subjects[AS.k]; if (S) { S.teacher = (t && t.name) || ''; S.savedAt = now; }
    AS.d.grade = g;
    // ملخص الاحتياج والقوة (يظهر في «القوة والاحتياج» وملف الطالب)
    var strengths = Object.assign({}, c.data.strengths || {}), act = [];
    DJ.ORDER.forEach(function (k) {
      var a = AS.d.subjects[k]; if (!a || !Object.keys(a.marks || {}).length) return; act.push(k);
      var L = DJ.lessons(g, k);
      strengths[k] = { strengths: L.filter(function (l) { return a.marks[l.i] === 'm'; }).map(function (l) { return l.title; }), needs: L.filter(function (l) { return a.marks[l.i] === 'p' || a.marks[l.i] === 'n'; }).map(function (l) { return l.title; }) };
    });
    strengths._activeSubjects = act;
    var m = null; try { m = await saveStudentData(c.program, c.pin, { dumajAssess: AS.d, strengths: strengths }); } catch (e) {}
    if (m) { c.data = m; AS.dirty = false; toast('✅ تم حفظ تقييم الأداء الحالي'); renderAssess(AS.box); try { if (typeof renderStrengthsEditor === 'function') renderStrengthsEditor(); } catch (e) {} }
    else toast('⚠️ تعذر الحفظ، تحقق من الاتصال');
  }
  function runTest(preview) {
    var c = C(), g = AS.g, k = AS.k, TT = DJ.testOf && DJ.testOf(g, k); if (!TT || !window.DIAGX) return;
    DIAGX.run({ test: TT.test, skills: TT.skills, curriculum: true, subject: k, subjName: DJ.SUBJ[k].name, level: g, levelName: DJ.GRADES[g], student: preview ? 'معاينة' : ((c && c.info && c.info.name) || ''),
      onDone: preview ? null : function (sc, attempt) {
        var S = AS.d.subjects[k] = AS.d.subjects[k] || { marks: {} }; S.marks = S.marks || {};
        TT.skills.forEach(function (sk, i) { var v = sc[i]; if (v === '' || v == null) return; S.marks[i] = v >= sk[2] ? 'm' : (v / sk[1] >= 0.5 ? 'p' : 'n'); });
        S.date = DJ.today(); S.test = { at: attempt.at, minutes: attempt.minutes, scores: sc };
        AS.dirty = true; renderAssess(AS.box); saveAssess();
      } });
  }
  function goPlan() {
    if (AS.dirty) { toast('💾 احفظ التقييم أولاً'); return; }
    var btn = document.getElementById('eiep-detail-btn'); if (!btn) return;
    try { openDetailTab('eiep', btn); } catch (e) {}
    try { if (window.EIEP && EIEP.mountTeacher) { EIEP.mountTeacher('eiep-host'); var sb = document.querySelector('#eiep-host [data-sub="' + AS.k + '"]'); if (sb) sb.click(); } } catch (e) {}
  }
  function printAssess() {
    var c = C(); if (!c) return; var g = AS.g, body = '';
    DJ.ORDER.forEach(function (k) {
      var a = AS.d.subjects[k]; if (!a || !Object.keys(a.marks || {}).length) return;
      var st = DJ.stats({ dumajAssess: AS.d }, g, k);
      body += '<h2>' + E(DJ.SUBJ[k].name) + ' <span style="font-size:13px;color:#555">(يتقن ' + st.m + ' · جزئياً ' + st.p + ' · لا يتقن ' + st.n + ' من ' + st.total + ' — نسبة الإتقان ' + st.pct + '%)</span></h2><table class="t"><tr><th>م</th><th>الدرس</th><th>الهدف</th><th>يتقن</th><th>جزئياً</th><th>لا يتقن</th></tr>' +
        DJ.lessons(g, k).map(function (l) { var v = a.marks[l.i] || ''; return '<tr><td style="text-align:center">' + (l.i + 1) + '</td><td><b>' + E(l.title) + '</b></td><td>' + E(l.obj) + '</td>' + ['m', 'p', 'n'].map(function (x) { return '<td style="text-align:center;font-weight:900">' + (v === x ? '✔' : '') + '</td>'; }).join('') + '</tr>'; }).join('') +
        '</table><div style="font-size:12px;margin-top:4px">تاريخ التقييم: ' + H(a.date) + (a.teacher ? ' · المعلم: ' + E(a.teacher) : '') + '</div>';
    });
    if (!body) { toast('لا توجد نتائج محفوظة للطباعة'); return; }
    openPrint('تقييم الأداء الحالي — ' + (c.info.name || ''), head('تقييم الأداء الحالي') + '<table class="t"><tr><th>اسم الطالب</th><td>' + E(c.info.name || '') + '</td><th>الصف</th><td>' + E(DJ.GRADES[g] || c.info.grade || '') + '</td></tr></table>' + body +
      '<table class="sig"><tr><td>معلم الفصل:</td><td>المعلم المتجول:</td><td>مشرف البرنامج:</td><td>مدير المدرسة:</td></tr></table>');
  }


  // ---------- لوحة البرنامج (للمشرف والإدارة) ----------
  // opts: { students: [{pin,name,grade}], load: async pin => data }
  async function renderDashboard(hostId, opts) {
    css(); var host = document.getElementById(hostId); if (!host) return;
    host.innerHTML = '<div class="dj-note">⏳ جارٍ تجميع بيانات طلاب البرنامج...</div>';
    var list = (opts && opts.students) || [], rows = [];
    await Promise.all(list.map(async function (s) { var d = null; try { d = await opts.load(s.pin); } catch (e) {} rows.push({ s: s, d: d || {}, g: DJ.gradeOf((d && d.grade) || s.grade) }); }));
    rows.sort(function (a, b) { return (a.g || '9').localeCompare(b.g || '9') || String(a.s.name).localeCompare(String(b.s.name), 'ar'); });
    DASH.rows = rows; drawDashboard(host);
  }
  var DASH = { rows: [] };
  function cellOf(r, k) {
    var st = DJ.stats(r.d, r.g || '1', k), plan = r.d.iepPlan && r.d.iepPlan[k];
    return { st: st, plan: !!plan, goals: plan ? (plan.goals || []).length : 0 };
  }
  function heat(p) { return p >= 80 ? ['#DCFCE7', '#15803D'] : p >= 50 ? ['#FEF3C7', '#B45309'] : ['#FEE2E2', '#B91C1C']; }
  function summary() {
    var rows = DASH.rows, pairs = rows.length * DJ.ORDER.length, done = 0, plans = 0, sum = 0, cnt = 0;
    rows.forEach(function (r) { DJ.ORDER.forEach(function (k) { var c = cellOf(r, k); if (c.st.complete) { done++; sum += c.st.pct; cnt++; } if (c.plan) plans++; }); });
    return { students: rows.length, pairs: pairs, done: done, plans: plans, avg: cnt ? Math.round(sum / cnt) : 0, donePct: pairs ? Math.round(done * 100 / pairs) : 0 };
  }
  function drawDashboard(host) {
    var rows = DASH.rows, S = summary(), w = weekNow();
    var kpi = function (v, t, c, bg) { return '<div class="dj-kpi" style="background:' + bg + ';color:' + c + '"><div>' + v + '</div><span>' + t + '</span></div>'; };
    var h = '<div class="dj-hero"><h3>📊 لوحة برنامج الدمج الفكري — العام الدراسي ' + MK_YEAR + 'هـ</h3><div class="sub">مناهج التربية الفكرية للمرحلة المتوسطة · ' + DJ.ORDER.length + ' مواد · ثلاثة فصول</div>' +
      (w ? '<span class="dj-wk">📅 ' + TERM_C[w.term][3].replace(/^\S+\s/, '') + (w.n ? ' · الأسبوع ' + w.n : '') + '</span>' : '') + '</div>' +
      '<div class="dj-kpis">' + kpi(S.students, '👥 طالب', '#4C2F7A', '#F1EBFA') + kpi(S.donePct + '%', '🧪 اكتمال التقييم (' + S.done + '/' + S.pairs + ')', '#075985', '#E0F2FE') + kpi(S.plans, '📘 خطة تربوية مبنية', '#9D174D', '#FCE7F3') + kpi(S.avg + '%', '🎯 متوسط الإتقان', '#15803D', '#DCFCE7') + '</div>' +
      '<div style="display:flex;justify-content:flex-end;gap:8px;margin:6px 0 12px"><button class="dj-pbtn" data-dp="1">🖨️ تقرير البرنامج للطباعة</button></div>';
    // بطاقات الفصول
    h += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px">' + ['1', '2', '3'].map(function (g) {
      var R = rows.filter(function (r) { return r.g === g; }), ct = DJ.classTeacher(g), d = 0, p = 0, tot = R.length * DJ.ORDER.length;
      R.forEach(function (r) { DJ.ORDER.forEach(function (k) { var c = cellOf(r, k); if (c.st.complete) d++; if (c.plan) p++; }); });
      var pc = tot ? Math.round(d * 100 / tot) : 0;
      var cur = DJ.CLASS_SUBJ.map(function (k) { var l = DJ.current(g, k) || DJ.next(g, k); return l ? '<div class="o">' + DJ.SUBJ[k].icon + ' ' + E(l.title) + '</div>' : ''; }).join('');
      return '<div class="dj-row" style="flex-direction:column;align-items:stretch"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:1rem;color:#3F2E63">🏫 ' + E(DJ.GRADES[g]) + '</b><span class="m">' + R.length + ' طالب</span></div>' +
        '<div class="o">👨‍🏫 معلم الفصل: <b>' + E(ct ? ct.name : '—') + '</b></div>' +
        '<div class="o" style="margin-top:6px">🧪 اكتمال التقييم ' + pc + '% · 📘 ' + p + ' خطة</div><div class="dj-bar" style="margin:4px 0 6px"><i style="width:' + pc + '%;background:#7B5BB5"></i></div>' +
        '<div class="o" style="font-weight:800;color:#6B4C9A">📚 دروس هذا الأسبوع</div>' + cur + '</div>';
    }).join('') + '</div>';
    h += '<div class="dj-note" style="margin-top:12px">🚶 المعلمون المتجولون: ' + DJ.roamers().map(function (x) { return '<b>' + E(x.name) + '</b>'; }).join('، ') + ' — لمواد: ' + DJ.ROAM_SUBJ.map(function (k) { return DJ.SUBJ[k].name; }).join('، ') + '.</div>';
    // مصفوفة الطلاب × المواد
    h += '<div style="overflow-x:auto;margin-top:10px"><table style="width:100%;border-collapse:separate;border-spacing:3px;font-size:.78rem"><tr><th style="text-align:right;padding:6px;color:#3F2E63">الطالب</th>' + DJ.ORDER.map(function (k) { return '<th title="' + E(DJ.SUBJ[k].name) + '" style="padding:6px;color:#6B4C9A;white-space:nowrap">' + DJ.SUBJ[k].icon + '<br>' + E(DJ.SUBJ[k].name.split(' ')[0]) + '</th>'; }).join('') + '</tr>';
    var lastG = null;
    rows.forEach(function (r) {
      if (r.g !== lastG) { lastG = r.g; h += '<tr><td colspan="' + (DJ.ORDER.length + 1) + '" style="padding:8px 6px 2px;font-weight:900;color:#4C2F7A">🏫 ' + E(DJ.GRADES[r.g] || 'بدون صف') + '</td></tr>'; }
      h += '<tr><td style="padding:6px;font-weight:800;white-space:nowrap;background:#FBFAFE;border-radius:8px">' + E(r.s.name) + '</td>' + DJ.ORDER.map(function (k) {
        var c = cellOf(r, k);
        if (!c.st.done) return '<td style="text-align:center;background:#F4F1FA;color:#A79BBF;border-radius:8px;padding:6px">—' + (c.plan ? ' 📘' : '') + '</td>';
        var col = c.st.complete ? heat(c.st.pct) : ['#EEF2FF', '#3730A3'];
        return '<td style="text-align:center;background:' + col[0] + ';color:' + col[1] + ';font-weight:900;border-radius:8px;padding:6px" title="يتقن ' + c.st.m + ' · جزئياً ' + c.st.p + ' · لا يتقن ' + c.st.n + '">' + (c.st.complete ? c.st.pct + '%' : c.st.done + '/' + c.st.total) + (c.plan ? ' 📘' : '') + '</td>';
      }).join('') + '</tr>';
    });
    h += '</table></div><div class="dj-note">🟩 إتقان 80% فأكثر · 🟨 50–79% · 🟥 أقل من 50% · 🟦 تقييم غير مكتمل · — لم يُقيّم · 📘 خطة تربوية مبنية</div>';
    host.innerHTML = h;
    if (!host._djd) { host._djd = 1; host.addEventListener('click', function (e) { var b = e.target.closest('[data-dp]'); if (b) printDashboard(); }); }
  }
  function printDashboard() {
    var rows = DASH.rows, S = summary();
    var tbl = '<table class="t"><tr><th>الطالب</th><th>الصف</th>' + DJ.ORDER.map(function (k) { return '<th>' + E(DJ.SUBJ[k].name) + '</th>'; }).join('') + '</tr>' + rows.map(function (r) {
      return '<tr><td><b>' + E(r.s.name) + '</b></td><td>' + E((DJ.GRADES[r.g] || '').replace('الصف ', '')) + '</td>' + DJ.ORDER.map(function (k) { var c = cellOf(r, k); return '<td style="text-align:center">' + (c.st.complete ? c.st.pct + '%' : c.st.done ? c.st.done + '/' + c.st.total : '—') + (c.plan ? ' ✓' : '') + '</td>'; }).join('') + '</tr>';
    }).join('') + '</table>';
    openPrint('تقرير برنامج الدمج الفكري', head('تقرير البرنامج') + '<h2>تقرير برنامج الدمج الفكري — العام الدراسي ' + MK_YEAR + 'هـ</h2>' +
      '<table class="t"><tr><th>عدد الطلاب</th><td>' + S.students + '</td><th>اكتمال تقييم الأداء الحالي</th><td>' + S.donePct + '% (' + S.done + ' من ' + S.pairs + ')</td><th>الخطط التربوية المبنية</th><td>' + S.plans + '</td><th>متوسط الإتقان</th><td>' + S.avg + '%</td></tr></table>' +
      '<h2 style="font-size:15px">نتائج تقييم الأداء الحالي ونسبة الإتقان لكل مادة</h2>' + tbl + '<div style="font-size:11px;margin-top:4px">النسبة = نسبة أهداف دروس الصف التي يتقنها الطالب · ✓ = خطة تربوية فردية مبنية للمادة</div>' +
      '<table class="sig"><tr><td>مشرف البرنامج:</td><td>التوقيع:</td><td>مدير المدرسة:</td><td>التوقيع:</td></tr></table>');
  }
  window.DJT = { role: role, roleText: roleText, isDumajTeacher: isDT, mySubjects: mySubj, heroHTML: function () { css(); return heroHTML(); }, progressPills: progressPills,
    renderCurriculum: renderCurriculum, renderAssess: renderAssess, weekNow: weekNow, css: css, reset: function () { AS.d = null; AS.pin = null; }, head: head, openPrint: openPrint, renderDashboard: renderDashboard };
})();
