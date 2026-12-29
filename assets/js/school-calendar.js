/* التقويم الدراسي للعام 1448هـ — الإدارة العامة للتعليم بمحافظة جدة (نظام الفصلين الدراسيين)
   الأسبوع الدراسي: الأحد – الخميس. التواريخ بالميلادي (YYYY-MM-DD). */
(function () {
  var TERMS = [
    { n: 1, name: 'الفصل الدراسي الأول', start: '2026-08-30', end: '2027-01-07', exams: ['2027-01-03', '2027-01-07'] },
    { n: 2, name: 'الفصل الدراسي الثاني', start: '2027-01-17', end: '2027-07-01', exams: ['2027-06-27', '2027-07-01'] }
  ];
  var HOLIDAYS = [
    { from: '2026-09-23', to: '2026-09-24', name: 'إجازة اليوم الوطني' },
    { from: '2026-10-25', to: '2026-10-25', name: 'إجازة إضافية' },
    { from: '2026-11-20', to: '2026-11-28', name: 'إجازة الخريف' },
    { from: '2027-01-08', to: '2027-01-16', name: 'إجازة منتصف العام' },
    { from: '2027-02-21', to: '2027-02-22', name: 'إجازة يوم التأسيس' },
    { from: '2027-02-26', to: '2027-03-13', name: 'إجازة عيد الفطر' },
    { from: '2027-04-30', to: '2027-05-22', name: 'إجازة عيد الأضحى' }
  ];
  function p(s) { var a = String(s || '').split('-'); return a.length === 3 ? new Date(+a[0], +a[1] - 1, +a[2]) : null; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function holidayOf(s) { for (var i = 0; i < HOLIDAYS.length; i++) if (s >= HOLIDAYS[i].from && s <= HOLIDAYS[i].to) return HOLIDAYS[i].name; return null; }
  function termOf(s) { for (var i = 0; i < TERMS.length; i++) if (s >= TERMS[i].start && s <= TERMS[i].end) return TERMS[i]; return null; }
  function isExam(s) { var t = termOf(s); return !!(t && s >= t.exams[0] && s <= t.exams[1]); }
  function isStudyDay(s) { var d = p(s); if (!d) return false; var w = d.getDay(); return w !== 5 && w !== 6 && !!termOf(s) && !holidayOf(s); }
  // أيام الدراسة بين تاريخين (تستثني الجمعة والسبت والإجازات، وأسبوع الاختبارات إن طُلب)
  function studyDays(a, b, opt) {
    var out = [], d = p(a), e = p(b); if (!d || !e) return out;
    for (var i = 0; i < 800 && d <= e; i++) { var s = iso(d); if (isStudyDay(s) && !(opt && opt.noExams && isExam(s))) out.push(s); d.setDate(d.getDate() + 1); }
    return out;
  }
  // أسابيع الفصل: [{n, from, to, days, holiday, exams}] — n للأسابيع الدراسية فقط
  function weeks(termN) {
    var t = TERMS[termN - 1], out = [], d = p(t.start), n = 0;
    while (iso(d) <= t.end) {
      var from = iso(d), e = new Date(d); e.setDate(e.getDate() + 4); var to = iso(e), days = studyDays(from, to < t.end ? to : t.end);
      if (!days.length) {
        var hn = holidayOf(from) || holidayOf(to) || 'إجازة', last = out[out.length - 1];
        if (last && last.holiday === hn) last.to = to; else out.push({ n: 0, from: from, to: to, days: [], holiday: hn });
      } else {
        n++; var partial = days.length < 5 ? (holidayOf(from) || holidayOf(to) || holidayOf(iso(new Date(d.getTime() + 86400000 * 2)))) : null;
        out.push({ n: n, from: days[0], to: days[days.length - 1], days: days, holiday: partial, exams: isExam(days[0]) });
      }
      d.setDate(d.getDate() + 7);
    }
    return out;
  }
  function termRange(which) {
    if (which === '1') return { start: TERMS[0].start, end: TERMS[0].end };
    if (which === '2') return { start: TERMS[1].start, end: TERMS[1].end };
    return { start: TERMS[0].start, end: TERMS[1].end };
  }
  var HF = null; try { HF = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' }); } catch (e) {}
  var hCalc = function (d) {
    // تحويل هجري (أم القرى) يعمل على كل الأجهزة: بعض أجهزة آيفون ترجع اسم الشهر بدل رقمه
    var MN = ['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
    var enM = function (t) { t = t.toLowerCase();
      if (/^muh/.test(t)) return 1; if (/^saf/.test(t)) return 2;
      if (/^rab/.test(t)) return /(\bii\b|2|thani|akhir)/.test(t) ? 4 : 3;
      if (/^jum/.test(t)) return /(\bii\b|2|thani|akhir)/.test(t) ? 6 : 5;
      if (/^raj/.test(t)) return 7; if (/^shaw/.test(t)) return 10; if (/^sha/.test(t)) return 8; if (/^ram/.test(t)) return 9;
      if (/^dh?u/.test(t)) return /q/.test(t) ? 11 : 12; return 0; };
    var dig = function (v) { return String(v || '').replace(/[٠-٩]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(c); }).replace(/[۰-۹]/g, function (c) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(c); }); };
    var tries = ['en-u-ca-islamic-umalqura-nu-latn', 'ar-SA-u-ca-islamic-umalqura-nu-latn', 'en-u-ca-islamic-umalqura', 'ar-SA-u-ca-islamic-umalqura'];
    for (var i = 0; i < tries.length; i++) {
      try {
        var o = {}; new Intl.DateTimeFormat(tries[i], { day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(d).forEach(function (x) { if (x.type !== 'literal') o[x.type] = x.value; });
        var dd = parseInt(dig(o.day), 10), yy = parseInt(dig(o.year).replace(/\D/g, ''), 10), mm = parseInt(dig(o.month), 10);
        if (isNaN(mm) && o.month) { var t = String(o.month).trim(); mm = MN.indexOf(t) + 1 || enM(t); if (!mm && /ربيع/.test(t)) mm = /الثاني|الآخر/.test(t) ? 4 : 3; if (!mm && /جماد/.test(t)) mm = /الثاني|الآخر/.test(t) ? 6 : 5; }
        if (dd && mm && yy && yy > 1300) return { d: dd, m: mm, y: yy };
      } catch (e) {}
    }
    return null;
  };
  function hParts(s) { var d = p(s); return d ? hCalc(d) : null; }
  function hShort(s) { var h = hParts(s); return h ? h.d + '/' + h.m : ''; }
  function gShort(s) { var d = p(s); return d ? d.getDate() + '/' + (d.getMonth() + 1) : ''; }
  // نص فترة الأسبوع: «17/3 – 21/3هـ (30/8 – 3/9م)»
  // ترتيب عربي: البداية يميناً والنهاية يساراً
  function hShortY(s) { var h = hParts(s); return h ? h.d + '/' + h.m + '/' + h.y : ''; }
  // الهجري مع السنة: «17/3 – 21/3/1448هـ»، وإذا اختلفت السنة تظهر في الطرفين
  function rangeText(a, b) { var ha = hParts(a), hb = hParts(b); var s = ha && hb && ha.y !== hb.y ? hShortY(a) : hShort(a); return '<bdi>' + s + '</bdi> – <bdi>' + hShortY(b) + '</bdi>هـ'; }
  function rangeTextG(a, b) { return '<bdi>' + gShort(a) + '</bdi> – <bdi>' + gShort(b) + '</bdi>م'; }
  // توزيع المنهج: يحوّل بيانات المادة القديمة (weeks) إلى فصلين (weeks1/weeks2) بعدد أسابيع التقويم
  function normCurr(subj) {
    if (!subj) return subj;
    var n1 = weeks(1).filter(function (w) { return w.n; }).length, n2 = weeks(2).filter(function (w) { return w.n; }).length;
    if (!Array.isArray(subj.weeks1)) { subj.weeks1 = Array.isArray(subj.weeks) ? subj.weeks.slice(0, n1) : []; }
    if (!Array.isArray(subj.weeks2)) subj.weeks2 = [];
    while (subj.weeks1.length < n1) subj.weeks1.push({ topic: '', notes: '' });
    while (subj.weeks2.length < n2) subj.weeks2.push({ topic: '', notes: '' });
    delete subj.weeks; subj.year = '1448';
    return subj;
  }
  window.SCHOOL_CAL = { hParts: hParts, hShort: hShort, gShort: gShort, rangeText: rangeText, rangeTextG: rangeTextG, normCurr: normCurr,  year: '1448', region: 'تعليم جدة', TERMS: TERMS, HOLIDAYS: HOLIDAYS, holidayOf: holidayOf, termOf: termOf, isExam: isExam, isStudyDay: isStudyDay, studyDays: studyDays, weeks: weeks, termRange: termRange };
})();
