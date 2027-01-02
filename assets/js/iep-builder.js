/* ============================================================
   الخطة التربوية الفردية الإلكترونية — برنامج يسير
   تُبنى من جوانب الاحتياج (نتيجة اختبار تحديد المستوى) + مكتبة الخطط،
   مع توزيع التواريخ آلياً، وقابلة للتعديل والإضافة والطباعة بنفس نموذج الخطة.
   ============================================================ */
(function () {
  'use strict';
  var SUBJ_Y = {
    arabic: { name: 'لغتي', full: 'اللغة العربية (لغتي)', icon: '📖' },
    math: { name: 'الرياضيات', full: 'الرياضيات', icon: '🔢' }
  };
  var SUBJ = SUBJ_Y, PROG = 'yaseer', DLIB = null;
  var METHODS = ['التوجيه اللفظي', 'الحوار والنقاش', 'المحاكاة والنمذجة', 'القصص', 'التوجيه البدني', 'التمثيل', 'تحليل المهارة', 'التعلم باللعب', 'الخبرة المباشرة', 'أخرى'];
  var AIDS = ['الوسائل السمعية', 'الوسائل البصرية', 'الوسائل الحسية', 'وسائل التقنية الحديثة (الحاسب الآلي - السبورة الذكية - جهاز العرض)'];
  var REINF = ['لفظي', 'مادي', 'معنوي'];
  var ASSESS = ['ملاحظة الأداء', 'المناقشة', 'تأدية التمارين', 'تصحيح الأخطاء', 'الاختبارات'];
  var EVALS = ['تحقق', 'لم يتحقق', 'يعدل', 'يعاد'];
  var FINALS = ['أتقن', 'لم يتقن'];
  var LEVELS_Y = { '1': 'المستوى الأول', '2': 'المستوى الثاني', '3': 'المستوى الثالث' }, LEVELS = LEVELS_Y;
  // البرنامج الحالي: يسير (مكتبة خطط المستويات) أو الدمج الفكري (مناهج التربية الفكرية للمرحلة المتوسطة — 8 مواد حسب الصف)
  function isD() { return PROG === 'dumaj'; }
  function setProg(p) {
    PROG = (p === 'dumaj' && window.DUMAJ) ? 'dumaj' : 'yaseer';
    SUBJ = isD() ? window.DUMAJ.SUBJ : SUBJ_Y; LEVELS = isD() ? window.DUMAJ.GRADES : LEVELS_Y;
  }
  function LIB() { if (isD()) { if (!DLIB) DLIB = window.DUMAJ.lib(); return DLIB; } return window.EIEP_LIB || {}; }
  // الدمج: يظهر لكل معلم مواده فقط (معلم الفصل: لغتي والرياضيات، والمتجول: بقية المواد)
  function mySubjKeys() {
    if (!isD()) return Object.keys(SUBJ);
    var t = CT(); var mine = window.DUMAJ.subjectsFor(window.DUMAJ.roleOf(t && t.username));
    return mine.filter(function (k) { return SUBJ[k]; });
  }
  // أوراق العمل: يسير (لغتي والرياضيات)، والدمج: لغتي والرياضيات من بنك مناهج التربية الفكرية
  function HASWS(k) { k = k || ST.k; return !!window.WS && (!isD() || ((k === 'arabic' || k === 'math') && !!window.DWS_HOOK)); }
  function progName() { return isD() ? 'برنامج الدمج الفكري' : 'برنامج يسير التعليمي'; }
  function lvLabel() { return isD() ? 'الصف' : 'مستوى الطالب'; }
  var SIGN_DEF = { principal: 'إبراهيم علي آل صمع', deputy: 'محمد حسن الشمراني', supervisor: 'أحمد سعيد الزهراني' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // ---------- التواريخ ----------
  function iso(d) { var z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); }
  function parseISO(s) { var p = String(s || '').split('-'); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; }
  var HFMT = null;
  try { HFMT = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' }); } catch (e) {}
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
  function hParts(s) { var d = parseISO(s); return d ? hCalc(d) : null; }
  function hijri(s) { var p = hParts(s); return p ? '\u2066' + p.d + '/' + p.m + '/' + p.y + '\u2069هـ' : '—'; }
  function hijriPlain(s) { var p = hParts(s); return p ? p.y + '/' + p.m + '/' + p.d : ''; }
  function schoolDays(a, b) {
    if (window.SCHOOL_CAL) return SCHOOL_CAL.studyDays(a, b, { noExams: true });
    var out = [], d = parseISO(a), e = parseISO(b); if (!d || !e) return out;
    for (var i = 0; i < 400 && d <= e; i++) { var w = d.getDay(); if (w !== 5 && w !== 6) out.push(iso(d)); d.setDate(d.getDate() + 1); }
    return out;
  }
  var TERMS_LBL = { both: 'الفصلان الدراسيان الأول والثاني', '1': 'الفصل الدراسي الأول', '2': 'الفصل الدراسي الثاني' };
  function termsRange(t) { return window.SCHOOL_CAL ? SCHOOL_CAL.termRange(t || 'both') : defaultDates(); }
  function termsLabel(t) { return (t === 'both' || !t ? 'العام الدراسي ' + MK_YEAR + 'هـ — ' : '') + (TERMS_LBL[t || 'both'] || TERMS_LBL.both) + (t && t !== 'both' ? ' للعام ' + MK_YEAR + 'هـ' : ''); }
  function termNo(d) { var t = window.SCHOOL_CAL && d ? SCHOOL_CAL.termOf(d) : null; return t ? t.n : 0; }
  function defaultDates() {
    var d = new Date(); d.setHours(0, 0, 0, 0);
    while (d.getDay() !== 0) d.setDate(d.getDate() + 1);
    var e = new Date(d); e.setDate(e.getDate() + 7 * 13 - 3);
    return { start: iso(d), end: iso(e) };
  }
  function semesterLabel(start) {
    var p = hParts(start); if (!p) return 'الفصل الدراسي الأول للعام ' + MK_YEAR + 'هـ';
    var n = p.m <= 5 ? 'الأول' : (p.m <= 9 ? 'الثاني' : 'الثالث');
    return 'الفصل الدراسي ' + n + ' للعام ' + p.y + 'هـ';
  }

  // ---------- مطابقة الاحتياج بأهداف المكتبة ----------
  var ACT = [['read', /قراء|يقرأ|اقرأ/], ['write', /كتابة|يكتب|يرسم|إملاء|املاء/], ['copy', /نسخ|ينسخ/], ['order', /ترتيب|يرتب|يرتّب/],
    ['meaning', /معاني|معنى|دلالة|ترادف|تضاد|مفرد/], ['comp', /أسئلة|اسئلة|يستنتج|استخلاص|فكرة|أفكار|المقروء|يعرض|الإجابة/],
    ['place', /المنزلية/], ['compare', /مقارن|يقارن/], ['add', /جمع|يجمع/], ['sub', /طرح|يطرح/], ['mul', /ضرب/], ['div', /قسمة/],
    ['frac', /كسور|كسر/], ['shape', /الأشكال|أشكال|المجسمات|هندس|المستوية/], ['round', /تقريب|يقرب/], ['time', /الساعة|الوقت/],
    ['measure', /طول|قياس|السعة|الوزن/], ['pattern', /نمط|أنماط/], ['problem', /مسائل|المسألة/]];
  var OBJ = [['text', /نص/], ['word', /كلمات|كلمة/], ['sent', /جمل|جملة/], ['letter', /حروف|الحرف|الهجائية/], ['hamza', /همز|مهموز/],
    ['num', /الأعداد|أعداد|العدد/], ['r1000', /1000/], ['r10k', /عشرات الألوف/], ['r100', /\(\s*100\s*\)/], ['r20', /\(\s*20\s*\)/]];
  function feats(t) {
    var a = [], o = []; ACT.forEach(function (x) { if (x[1].test(t)) a.push(x[0]); }); OBJ.forEach(function (x) { if (x[1].test(t)) o.push(x[0]); });
    return { a: a, o: o };
  }
  function score(need, goal) {
    var f1 = feats(need), f2 = feats(goal);
    var a = f1.a.filter(function (x) { return f2.a.indexOf(x) >= 0; }).length;
    var o = f1.o.filter(function (x) { return f2.o.indexOf(x) >= 0; }).length;
    // نطاق الأعداد يجب أن يتوافق إن ذُكر
    var rn = ['r1000', 'r10k', 'r100', 'r20'];
    var r1 = f1.o.filter(function (x) { return rn.indexOf(x) >= 0; }), r2 = f2.o.filter(function (x) { return rn.indexOf(x) >= 0; });
    if (r1.length && r2.length && !r1.some(function (x) { return r2.indexOf(x) >= 0; })) return 0;
    var GEN = ['read', 'write'];
    var spec1 = f1.a.filter(function (x) { return GEN.indexOf(x) < 0; });
    var specOv = spec1.filter(function (x) { return f2.a.indexOf(x) >= 0; }).length;
    if (spec1.length) return specOv ? specOv * 3 + a + o : 0;      // للاحتياج مهارة محددة: يجب أن تتطابق
    return (a && o) ? a * 2 + o : 0;                                 // قراءة/كتابة فقط: يلزم تطابق نوع المحتوى (نص، كلمات، أعداد...)
  }
  function libGoals(k) {
    var L = LIB(), out = [];
    ['1', '2', '3'].forEach(function (lv) { var b = L[k + '-' + lv]; if (b) b.goals.forEach(function (g, i) { out.push({ lv: lv, i: i, g: g }); }); });
    return out;
  }

  // ---------- مساعد الخطة: ملاحظة المعلم بكلامه ← أهداف مقترحة من مكتبة الخطط ----------
  var AI_SYN = [[/يتلخبط|يخلط|يتداخل|المتشابهة|متشابهه/g, ' يميز الحروف '], [/ما يكمل|لا يكمل|ناقصة|ناقصه/g, ' يكمل جملة '], [/يكتب|كتابته|الكتابة/g, ' كتابة '],
    [/يقرا|قرائته|قراءته|القراءة/g, ' يقرأ قراءة '], [/الجمع|يجمع/g, ' جمع '], [/الطرح|يطرح/g, ' طرح '], [/جدول الضرب|الضرب/g, ' ضرب '], [/الساعه|الوقت/g, ' الساعة '],
    [/الفلوس|النقود|الريال/g, ' النقود '], [/الكسر|الكسور/g, ' كسور '], [/الفهم|يفهم|يستوعب/g, ' أسئلة المقروء فكرة ']];
  var AI_TPL = [
    { k: 'arabic', re: /متشابه|يخلط|يتلخبط|يميز الحروف/, text: 'أن يميّز الطالب بين الحروف المتشابهة في الشكل (ب، ت، ث) و(ج، ح، خ) قراءةً وكتابةً بنسبة لا تقل عن 80%' },
    { k: 'arabic', re: /يكمل جمل|ناقص/, text: 'أن يكمل الطالب جملة ناقصة بكلمة مناسبة من بين بدائل بنسبة لا تقل عن 80%' },
    { k: 'arabic', re: /الكلمات القصير|كلمات قصير|المقاطع|مقطع/, text: 'أن يقرأ الطالب كلمات قصيرة مكونة من مقطعين أو ثلاثة قراءة صحيحة بنسبة لا تقل عن 80%' },
    { k: 'arabic', re: /الاملاء|املاء|يخطي في الكتابه|اخطاء/, text: 'أن يكتب الطالب كلمات مألوفة إملائياً كتابة صحيحة بنسبة لا تقل عن 80%' },
    { k: 'arabic', re: /خطه|الخط|يرسم الحروف/, text: 'أن يكتب الطالب الحروف والكلمات بخط واضح مع مراعاة السطر والمسافات بنسبة لا تقل عن 80%' },
    { k: 'math', re: /جدول الضرب|الضرب/, text: 'أن يتقن الطالب حقائق الضرب حتى (10 × 10) بنسبة لا تقل عن 80%' },
    { k: 'math', re: /النقود|الريال|الفلوس/, text: 'أن يحسب الطالب مجموع مبالغ نقدية بسيطة ويحدد الباقي بنسبة لا تقل عن 80%' },
    { k: 'math', re: /القيمه المنزليه|المنزل/, text: 'أن يحدد الطالب القيمة المنزلية للرقم في عدد من ثلاثة أرقام بنسبة لا تقل عن 80%' },
    { k: 'math', re: /المسائل|المساله|المسأله|اللفظيه/, text: 'أن يحل الطالب مسائل لفظية بسيطة على الجمع والطرح بنسبة لا تقل عن 80%' }
  ];
  var AI_STOP = ' ان أن الى إلى في من على عن مع لكن ولكن او أو ما لا لم هو هي يعني كثير شوي بس جدا جداً عند لما مثل الطالب التلميذ ';
  function aiNorm(t) { return String(t || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'); }
  function aiToks(t) { return aiNorm(t).split(/[^\u0621-\u064A0-9]+/).filter(function (w) { return w.length >= 3 && AI_STOP.indexOf(' ' + w + ' ') < 0; }).map(function (w) { return w.replace(/^(ال|وال|بال|لل)/, '').slice(0, 5); }).filter(function (w) { return w.length >= 3; }); }
  function aiSuggest(k, note) {
    var txt = String(note || ''); AI_SYN.forEach(function (x) { txt = txt.replace(x[0], function (m) { return m + x[1]; }); });
    var parts = txt.split(/[،,.؛\n]+|\s+لكن\s+|\s+ولكن\s+/).map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 3; });
    if (!parts.length) return [];
    var lv = studentLevel(), seen = {}, out = [];
    parts.forEach(function (p) {
      var pt = aiToks(p);
      libGoals(k).forEach(function (it) {
        var gt = aiToks(it.g.text), ov = pt.filter(function (w) { return gt.indexOf(w) >= 0; }).length;
        var gap = (+it.lv) - (+lv), sc = score(p, it.g.text) * 2 + ov + (gap === 0 ? 2 : gap > 0 ? -3 * gap : -1);
        if (sc < 3) return;
        var key = it.lv + ':' + it.i;
        if (!seen[key] || seen[key].sc < sc) seen[key] = { it: it, sc: sc, need: p };
      });
    });
    Object.keys(seen).forEach(function (key) { out.push(seen[key]); });
    // أهداف مصاغة من قوالب جاهزة لما لا يوجد في مكتبة الخطط
    var norm = aiNorm(txt);
    AI_TPL.forEach(function (t) { if (t.k === k && t.re.test(norm) && !out.some(function (x) { return x.it.g.text === t.text; })) out.push({ it: { lv: lv, i: -1, g: { text: t.text, lessons: [] } }, sc: 6, need: (parts.filter(function (p) { return t.re.test(aiNorm(p)); })[0] || t.text), tpl: true }); });
    out.sort(function (a, b) { return b.sc - a.sc; });
    return out.slice(0, 6);
  }

  // ---------- بناء الخطة ----------
  var PROC_TPL = function (topic, indep) {
    return 'عرض الأمثلة: يعرض المعلم أمثلة على (' + topic + ') من أوراق العمل.\n' +
      '• النمذجة:\n- يقوم المعلم بأداء المهارة أمام التلميذ متحدثاً بخطواتها والتلميذ يسمعه ويشاهده.\n- مناقشة التلميذ عما تم وحثه على السؤال حال عدم الفهم.\n- يقوم التلميذ بتقليده وهو يقوم بنفس العمل مرة ثانية.\n' +
      '• التمارين:\n- يقوم التلميذ بحل التدريبات المرفقة بمساعدة المعلم مع تقديم التغذية الراجعة المباشرة عند الحاجة.\n- يقوم المعلم بتعزيز التلميذ لفظياً خلال أدائه التمارين.' +
      (indep ? '\n- يقوم التلميذ بحل عدد من التدريبات دون مساعدة المعلم.' : '');
  };
  function lessonObj(topic, beh, proc) {
    return { id: 'L' + Math.random().toString(36).slice(2, 9), topic: topic, beh: beh, proc: proc, from: '', to: '', methods: ['التوجيه اللفظي', 'المحاكاة والنمذجة'], aids: ['الوسائل البصرية'], reinf: ['لفظي', 'معنوي'], assess: ['ملاحظة الأداء', 'تأدية التمارين'], eval: '', final: '', finalNote: '', hw: '', notes: '' };
  }
  function shortTopic(t) { return String(t).replace(/^أن\s+\S+\s+(الطالب|التلميذ)\s+/, '').replace(/\s*(وذلك\s+)?(بنسبة|بإتقان|إتقان).*$/, '').slice(0, 70); }
  function goalFromLib(item, need) {
    var g = item.g, les = (g.lessons || []).map(function (l) { return lessonObj(l.topic || shortTopic(l.beh), l.beh, l.proc || PROC_TPL(shortTopic(l.beh), true)); });
    if (!les.length) {
      var t = shortTopic(g.text);
      les = [lessonObj(t, g.text.replace(/بنسبة.*$/, '') + ' بمساعدة المعلم بنسبة لا تقل عن 80%', PROC_TPL(t, false)), lessonObj(t, g.text, PROC_TPL(t, true))];
    }
    return { text: g.text, from: '', to: '', src: 'lib', ref: item.lv + ':' + item.i, needs: need ? [need] : [], lessons: les };
  }
  function goalFromNeed(need) {
    return { text: 'أن يتقن الطالب مهارة (' + need + ') بنسبة لا تقل عن 80%', from: '', to: '', src: 'need', needs: [need],
      lessons: [lessonObj(need, 'أن يؤدي الطالب مهارة (' + need + ') بمساعدة المعلم بنسبة لا تقل عن 80%', PROC_TPL(need, false)),
                lessonObj(need, 'أن يؤدي الطالب مهارة (' + need + ') باستقلالية بنسبة لا تقل عن 80%', PROC_TPL(need, true))] };
  }
  function buildD(k, needs, opt) {
    var g = String(opt.level || '1'), B = LIB()[k + '-' + g] || { goals: [] }, goals = [];
    (needs || []).forEach(function (n) {
      var i = -1; B.goals.forEach(function (x, j) { if (i < 0 && x && x.cur && x.cur.title === n) i = j; });
      if (i >= 0) { var gg = goalFromLib({ lv: g, i: i, g: B.goals[i] }, n); gg.cterm = B.goals[i].cur.term; gg.page = B.goals[i].cur.page; goals.push(gg); }
      else goals.push(goalFromNeed(n));
    });
    var terms = opt.terms || 'both';
    var plan = { level: g, terms: terms, semester: termsLabel(terms), start: opt.start, end: opt.end, prog: 'dumaj',
      long: { text: B.long || ('أن يتقن الطالب مهارات ' + SUBJ[k].name + ' المقررة في صفه بنسبة لا تقل عن 80%') },
      goals: goals, needs: (needs || []).slice(), sign: { teacher: opt.teacher || '', principal: SIGN_DEF.principal, supervisor: SIGN_DEF.supervisor },
      builtAt: new Date().toISOString() };
    distribute(plan); return plan;
  }
  function build(k, needs, opt) {
    if (isD()) return buildD(k, needs, opt);
    var lg = libGoals(k), goals = [], used = {};
    (needs || []).forEach(function (n) {
      var best = 0, picks = [];
      lg.forEach(function (it) { var s = score(n, it.g.text); if (s > best) { best = s; picks = [it]; } else if (s === best && s > 0) picks.push(it); });
      if (best >= 3) {
        var pref = String(opt.level || '1');
        picks.sort(function (x, y) { return (x.lv === pref ? 0 : 1) - (y.lv === pref ? 0 : 1); });
        var seen = [], chosen = [];
        picks.forEach(function (it) { var na = feats(n).a; var sig = feats(it.g.text).a.filter(function (x) { return na.indexOf(x) >= 0; }).sort().join(','); if (seen.indexOf(sig) < 0 && chosen.length < 2) { seen.push(sig); chosen.push(it); } });
        chosen.forEach(function (it) {
          var key = it.lv + ':' + it.i;
          if (used[key] != null) { var gg = goals[used[key]]; if (gg.needs.indexOf(n) < 0) gg.needs.push(n); return; }
          used[key] = goals.length; goals.push(goalFromLib(it, n));
        });
      } else goals.push(goalFromNeed(n));
    });
    var lv = String(opt.level || '1'), L = LIB()[k + '-' + lv] || {};
    // المستوى الثالث: تُستكمل الخطة بأهداف ومهارات المستوى الثالث من مكتبة المنصة
    if (lv === '3' && opt.fill3) {
      lg.filter(function (it) { return it.lv === '3'; }).forEach(function (it) { var key = '3:' + it.i; if (used[key] == null && goals.length < 8) { used[key] = goals.length; goals.push(goalFromLib(it, null)); } });
    }
    var terms = opt.terms || 'both';
    var plan = { level: lv, terms: terms, semester: termsLabel(terms), start: opt.start, end: opt.end,
      long: { text: L.long || ('أن يتقن الطالب مهارات ' + SUBJ[k].name + ' حتى صفه الحالي بنسبة لا تقل عن 80%') },
      goals: goals, needs: (needs || []).slice(), sign: { teacher: opt.teacher || '', principal: SIGN_DEF.principal, supervisor: SIGN_DEF.supervisor },
      builtAt: new Date().toISOString() };
    distribute(plan); return plan;
  }
  function spread(goals, days) {
    var all = []; goals.forEach(function (g) { g.lessons.forEach(function (l) { all.push(l); }); });
    if (!days.length || !all.length) return;
    var n = all.length, per = Math.max(1, Math.floor(days.length / n)), extra = Math.max(0, days.length - per * n), idx = 0;
    all.forEach(function (l, i) { var span = per + (i < extra ? 1 : 0); l.from = days[Math.min(idx, days.length - 1)]; l.to = days[Math.min(idx + span - 1, days.length - 1)]; idx += span; });
  }
  function distribute(plan) {
    if (window.SCHOOL_CAL && (plan.terms || 'both') === 'both' && plan.goals.length > 1) {
      var T = SCHOOL_CAL.TERMS, d1 = schoolDays(plan.start, T[0].end), d2 = schoolDays(T[1].start, plan.end);
      if (d1.length && d2.length) {
        var tot = 0; plan.goals.forEach(function (g) { tot += g.lessons.length; });
        var acc = 0, cut = plan.goals.length; // أول هدف يتجاوز نصف الخطط التعليمية ينتقل للفصل الثاني
        for (var i = 0; i < plan.goals.length; i++) { if (acc >= tot / 2 && i > 0) { cut = i; break; } acc += plan.goals[i].lessons.length; }
        if (cut >= plan.goals.length) cut = Math.ceil(plan.goals.length / 2);
        // الدمج: كل هدف يبقى في فصله حسب توزيع المنهج
        var c1 = plan.goals.filter(function (g) { return g.cterm === 1; }).length;
        if (plan.goals.every(function (g) { return g.cterm; }) && c1 > 0 && c1 < plan.goals.length) cut = c1;
        spread(plan.goals.slice(0, cut), d1); spread(plan.goals.slice(cut), d2);
        plan.goals.forEach(function (g, gi) { g.term = gi < cut ? 1 : 2; if (g.lessons.length) { g.from = g.lessons[0].from; g.to = g.lessons[g.lessons.length - 1].to; } });
        return plan;
      }
    }
    var days = schoolDays(plan.start, plan.end), all = [];
    plan.goals.forEach(function (g) { g.lessons.forEach(function (l) { all.push(l); }); });
    if (!days.length || !all.length) return plan;
    var n = all.length, per = Math.max(1, Math.floor(days.length / n)), extra = Math.max(0, days.length - per * n), idx = 0;
    all.forEach(function (l, i) {
      var span = per + (i < extra ? 1 : 0); var a = Math.min(idx, days.length - 1), b = Math.min(idx + span - 1, days.length - 1);
      l.from = days[a]; l.to = days[b]; idx += span;
    });
    plan.goals.forEach(function (g) { if (g.lessons.length) { g.from = g.lessons[0].from; g.to = g.lessons[g.lessons.length - 1].to; } g.term = termNo(g.from); });
    return plan;
  }
  function toIEP(k, plan, prev) {
    var old = {}; ((prev && prev.goals) || []).forEach(function (g) { old[g.text] = g.level; });
    return { name: SUBJ[k].full, icon: SUBJ[k].icon, core: true,
      plan: { title: 'الخطة التربوية الفردية — ' + SUBJ[k].name + ' (' + (LEVELS[plan.level] || '') + ')', teacher: plan.sign.teacher, from: hijriPlain(plan.start), to: hijriPlain(plan.end), longGoal: plan.long.text, needs: plan.needs || [] },
      goals: plan.goals.map(function (g) { return { text: g.text, level: old[g.text] || 'none', from: hijriPlain(g.from), to: hijriPlain(g.to), objectives: g.lessons.map(function (l) { return { t: l.beh, d: hijriPlain(l.from) }; }) }; }) };
  }

  // ---------- واجهة المعلم ----------
  var ST = { k: 'arabic', D: {}, host: null, wsHost: null, dirty: false, open: {}, wsSel: {}, view: 'now', q: '', og: {}, wsT: 0 };
  function getPath(o, p) { return p.split('.').reduce(function (a, k) { return a == null ? a : a[isNaN(k) ? k : +k]; }, o); }
  function setPath(o, p, v) { var ks = p.split('.'), last = ks.pop(); var t = ks.reduce(function (a, k) { return a[isNaN(k) ? k : +k]; }, o); t[isNaN(last) ? last : +last] = v; }

  function chk(path, arr, opts, name) {
    return '<div class="ei-chk">' + opts.map(function (o) { var on = (arr || []).indexOf(o) >= 0; return '<label><input type="checkbox" data-arr="' + path + '" value="' + esc(o) + '"' + (on ? ' checked' : '') + '> ' + esc(o) + '</label>'; }).join('') + '</div>';
  }
  function rad(path, val, opts) {
    return '<div class="ei-chk">' + opts.map(function (o) { return '<label><input type="radio" name="r-' + path + '" data-rad="' + path + '" value="' + esc(o) + '"' + (val === o ? ' checked' : '') + '> ' + esc(o) + '</label>'; }).join('') + '</div>';
  }
  function css() {
    if (document.getElementById('ei-css')) return;
    var s = document.createElement('style'); s.id = 'ei-css';
    s.textContent = '.ei-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px}.ei-sub{border:1.5px solid var(--border,#e6ddf3);background:#fff;border-radius:999px;padding:7px 16px;font:800 .9rem inherit;font-family:inherit;cursor:pointer;color:#3F2E63}.ei-sub.on{background:#3F2E63;color:#fff;border-color:#3F2E63}' +
      '.ei-box{border:1px solid #E6DDF3;border-radius:14px;padding:14px;margin-bottom:12px;background:#fff}.ei-ai{background:linear-gradient(135deg,#F6F2FC,#FFF8E6);border-color:#E4DAF3}.ei-aiopt{display:flex;gap:8px;align-items:flex-start;background:#fff;border:1px solid #E7E0F3;border-radius:12px;padding:8px 10px;margin-bottom:6px;cursor:pointer;font-size:.86rem;line-height:1.7}.ei-aiopt small{color:#6E5F82}.ei-aiopt.dup{opacity:.55}.ei-aiopt input{margin-top:5px}.ei-box h4{margin:0 0 8px;color:#3F2E63;font-size:.98rem}' +
      '.ei-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.ei-grid label,.ei-f label{display:block;font-size:.78rem;font-weight:700;color:#6E5F82;margin-bottom:3px}' +
      '.ei-in{width:100%;box-sizing:border-box;padding:8px 10px;border:1.5px solid #E2D8F0;border-radius:9px;font:inherit;font-size:.88rem;background:#fff}.ei-in:focus{outline:2px solid #B9A3DE;border-color:#B9A3DE}textarea.ei-in{resize:vertical;line-height:1.8}' +
      '.ei-chips{display:flex;flex-wrap:wrap;gap:6px}.ei-chip{font-size:.78rem;font-weight:700;padding:3px 10px;border-radius:999px;background:#FDECEC;color:#9B1C1C}.ei-chip.ok{background:#E7F6EC;color:#14532D}.ei-chip.src{background:#EEF2FF;color:#3730A3}' +
      '.ei-goal{border:1.5px solid #CDBBEA;border-radius:14px;margin-bottom:14px;overflow:hidden}.ei-gh{display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:#F3EEFB;padding:10px 12px}.ei-gh b{color:#3F2E63}.ei-num{width:28px;height:28px;border-radius:8px;background:#3F2E63;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800}' +
      '.ei-dates{font-size:.78rem;color:#7A5410;background:#FFF5DB;border-radius:8px;padding:2px 8px;font-weight:700}.ei-gb{padding:12px}.ei-les{border:1px dashed #D8CCEE;border-radius:12px;padding:12px;margin-top:10px;background:#FCFBFE}' +
      '.ei-les>summary{cursor:pointer;list-style:none}.ei-les>summary::-webkit-details-marker{display:none}.ei-les>summary b::before{content:"▸ ";color:#B9A3DE}.ei-les[open]>summary b::before{content:"▾ "}.ei-lh{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-bottom:8px}.ei-lh b{color:#6B4C9A}.ei-ic{border:1px solid #E2D8F0;background:#fff;border-radius:8px;padding:4px 9px;cursor:pointer;font-family:inherit;min-height:32px}.ei-ic.del{color:#B42318}' +
      '.ei-chk{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:.84rem}.ei-chk label{display:flex;align-items:center;gap:5px;cursor:pointer}.ei-sec{font-size:.8rem;font-weight:800;color:#3F2E63;margin:10px 0 4px}' +
      '.ei-wrow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:9px 10px;border:1px solid #EEE7F7;border-radius:10px;margin-top:8px;background:#fff}.ei-wrow.now{border-color:#F59E0B;background:#FFFDF5}.ei-wrow.hw{border-right:4px solid #F59E0B}.ei-wrow.hid{opacity:.55}.ei-hws{width:auto!important;padding:5px 8px!important;font-size:.78rem!important}' +
      '.ei-tt{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.ei-tt button{font-family:inherit;cursor:pointer;border:2px solid #E6DDF3;background:#fff;border-radius:14px;padding:10px 12px;text-align:center;font-weight:900;font-size:.95rem;color:#5B4A7A;line-height:1.5}.ei-tt button small{display:block;font-weight:700;font-size:.74rem;opacity:.85}.ei-tt button.on.t1{background:#0284C7;border-color:#0284C7;color:#fff}.ei-tt button.on.t2{background:#DB2777;border-color:#DB2777;color:#fff}' +
      '.ei-th{border-radius:14px;padding:10px 14px;margin:0 0 10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}.ei-th.t1{background:#E0F2FE;border:1.5px solid #7DD3FC;color:#075985}.ei-th.t2{background:#FCE7F3;border:1.5px solid #F9A8D4;color:#9D174D}.ei-th b{font-size:1rem}.ei-th .ei-chip{background:#fff}' +
      '.ei-gsec>summary,.ei-gsec>h4{cursor:pointer;font-weight:900;color:#3F2E63;font-size:.92rem;list-style:none;margin:0}.ei-gsec>summary::-webkit-details-marker{display:none}.ei-gsec>summary:before{content:"▸ "}.ei-gsec[open]>summary:before{content:"▾ "}.ei-gsec{margin-bottom:10px}' +
      '.ei-tbw{position:sticky;top:6px;z-index:5;display:flex;justify-content:flex-end;margin-bottom:8px;pointer-events:none}.ei-tbadge{display:inline-block;padding:7px 16px;border-radius:999px;font-weight:900;font-size:.9rem;color:#fff;box-shadow:0 4px 12px rgba(0,0,0,.15)}.ei-tbadge.t1{background:linear-gradient(135deg,#0284C7,#0EA5E9)}.ei-tbadge.t2{background:linear-gradient(135deg,#DB2777,#EC4899)}' +
      '.ei-vbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:4px 0 12px;padding:10px;background:#FAF8FD;border:1px solid #E6DDF3;border-radius:12px}' +
      '.ei-grow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:9px 12px;border:1px solid #E6DDF3;border-radius:12px;margin-bottom:8px;background:#fff}.ei-gtx{flex:1;min-width:200px;font-size:.84rem;color:#3F2E63;font-weight:600;line-height:1.7}' +
      '.ei-others{margin-top:16px}.ei-others>h4{margin:0 0 8px;color:#6E5F82;font-size:.88rem}' +
      '.ei-term{margin:18px 0 10px;padding:10px 14px;border-radius:12px;font-weight:900;font-size:1rem;color:#075985;background:#E0F2FE;border-right:5px solid #0284C7}.ei-term.t2{color:#9D174D;background:#FCE7F3;border-right-color:#DB2777}.ei-term span{font-weight:600;font-size:.8rem;margin-right:8px}' +
      '.ei-wsed{margin-top:10px;border:1.5px solid #FDE68A;background:#FFFBEB;border-radius:10px;padding:8px 10px}.ei-wsed>summary{cursor:pointer;font-weight:800;color:#7A5410;font-size:.86rem}.ei-wkrow{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:7px 0;border-top:1px dashed #FCD34D}' +
      '.ei-row2{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}.ei-note{font-size:.82rem;color:#6E5F82;background:#FBF6EA;border:1px solid #EAD9B0;border-radius:10px;padding:8px 12px;line-height:1.8;margin-bottom:12px}' +
      '.ei-dirty{font-size:.8rem;font-weight:800;color:#B45309}';
    document.head.appendChild(s);
  }

  function CD() { try { return typeof currentDetail !== 'undefined' ? currentDetail : null; } catch (e) { return null; } }
  function CT() { try { return typeof currentTeacher !== 'undefined' ? currentTeacher : null; } catch (e) { return null; } }
  // ---------- أوراق العمل ----------
  function name3(n) { var w = String(n || '').trim().split(/\s+/).filter(Boolean); return w.length > 3 ? [w[0], w[1], w[w.length - 1]].join(' ') : w.join(' '); }
  function assignedTeacher() { try { var c = CD(); if (!c) return ''; var u = ((typeof ASSIGNMENTS !== 'undefined' && ASSIGNMENTS[c.program]) || {})[c.pin]; if (u && typeof TEACHERS !== 'undefined' && TEACHERS[u]) return TEACHERS[u].name; } catch (e) {} return ''; }
  function termName(d) { var n = termNo(d); return n === 1 ? 'الفصل الدراسي الأول ' + MK_YEAR + 'هـ' : n === 2 ? 'الفصل الدراسي الثاني ' + MK_YEAR + 'هـ' : ''; }
  function wsMeta(stu, P, teacher) { return { progName: (isD() || P.prog === 'dumaj') ? 'برنامج الدمج الفكري' : 'برنامج يسير التعليمي', levelName: (isD() || P.prog === 'dumaj') ? (LEVELS[P.level] || '') : '', student: name3(stu.name), grade: stu.grade || '', teacher: teacher || P.assignedTeacher || (P.sign && P.sign.teacher) || '', principal: (P.sign && P.sign.principal) || SIGN_DEF.principal, level: P.level, hijri: hijri, termName: termName, base: location.href.replace(/[#?].*$/, '').replace(/[^/]*$/, '') }; }
  function lessonTerm(g, l) { return termNo(l.from) || g.term || termNo(g.from) || 0; }
  // أسابيع الخطة: كل أسبوع دراسي (بدون أسبوع الاختبارات) يُسند للخطة التعليمية التي تشغل أكثر أيامه — ورقة عمل لكل أسبوع
  function planWeeks(P) {
    var out = [], C = window.SCHOOL_CAL, les = [];
    P.goals.forEach(function (g, gi) { g.lessons.forEach(function (l, li) { les.push({ g: g, l: l, gi: gi, li: li }); }); });
    if (C) [1, 2].forEach(function (t) { C.weeks(t).forEach(function (w) {
      if (!w.n || w.exams || w.to < P.start || w.from > P.end) return;
      var best = null, bc = 0;
      les.forEach(function (x) { if (!x.l.from || !x.l.to) return; var c = w.days.filter(function (d) { return d >= x.l.from && d <= x.l.to; }).length; if (c > bc) { bc = c; best = x; } });
      if (best) out.push({ term: t, n: w.n, from: w.days.filter(function (d) { return d >= best.l.from; })[0] || w.from, to: w.to, x: best });
    }); });
    les.forEach(function (x) { if (!out.some(function (o) { return o.x === x; })) out.push({ term: termNo(x.l.from), n: 0, from: x.l.from, to: x.l.to, x: x }); });
    out.sort(function (a, b) { return String(a.from).localeCompare(String(b.from)) || (a.x.gi - b.x.gi) || (a.x.li - b.x.li); });
    les.forEach(function (x) { var w = out.filter(function (o) { return o.x === x; }); w.forEach(function (o, i) { o.wi = i; o.nw = w.length; }); });
    return out;
  }
  function weekLabel(o) { return (o.n ? 'الأسبوع ' + o.n + ' — ' + (o.term === 1 ? 'الفصل الأول' : 'الفصل الثاني') : '') + (o.nw > 1 ? (o.n ? ' — ' : '') + 'ورقة ' + (o.wi + 1) + ' من ' + o.nw : ''); }
  // only: 'gi-li' (كل أوراق الخطة التعليمية) أو 'gi-li-wi' (ورقة أسبوع واحد)؛ week: 'term-n'
  function wsList(k, P, term, only, week) {
    return planWeeks(P).filter(function (o) {
      if (term && o.term !== term) return false;
      if (week && (o.term + '-' + o.n) !== week) return false;
      if (only) { var key = o.x.gi + '-' + o.x.li; if (only !== key && only !== key + '-' + o.wi) return false; }
      return true;
    }).map(function (o) { return { k: k, ws: window.WS.forLesson(k, o.x.l, o.x.g, o.x.gi, o.x.li, o.wi, o.nw), lesson: o.x.l, goal: o.x.g, gi: o.x.gi, li: o.x.li, wi: o.wi, nw: o.nw, date: o.from, to: o.to, term: o.term, n: o.n, weekLabel: weekLabel(o) }; });
  }
  function lid(l) { if (!l.id) l.id = 'L' + Math.random().toString(36).slice(2, 9); return l.id; }
  function rkey(l, wi) { return l.id + '#' + (wi || 0); }
  function lastRes(data, k, l, wi) {
    var R = (data && data.wsResults && data.wsResults[k]) || {}, r;
    if (wi == null) { var all = []; Object.keys(R).forEach(function (x) { if (x === l.id || x.indexOf(l.id + '#') === 0) all = all.concat(R[x]); }); all.sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); }); return all.length ? all[all.length - 1] : null; }
    r = R[rkey(l, wi)] || (wi === 0 ? R[l.id] : null); return r && r.length ? r[r.length - 1] : null;
  }
  function resChip(r) { return r ? '<span class="ei-chip ' + (r.pct >= 80 ? 'ok' : '') + '" title="آخر حل إلكتروني' + (r.level ? ' — وصل لمستوى الصعوبة ' + r.level + ' من 4' : '') + '">📱 ' + r.pct + '%' + (r.level ? ' · مستوى ' + r.level + '/4' : '') + '</span>' : ''; }
  function addResult(data, k, l, res, wi) { var W = JSON.parse(JSON.stringify((data && data.wsResults) || {})); W[k] = W[k] || {}; lid(l); var key = rkey(l, wi); W[k][key] = (W[k][key] || []).concat([res]).slice(-10); return W; }
  function isHw(m) { return m === 'paper' || m === 'app' || m === 'both'; }
  // تحديد الواجب تلقائياً: كل ورقة أسبوعية = واجب إلكتروني (يُصحَّح آلياً وتصل نتيجته للمعلم)،
  // وورقة التقييم (آخر أسبوع في الدرس) = تقييم في الفصل مع المعلم. والمعلم يقدر يغيّر أي ورقة.
  function autoHw(wi, nw) { return (nw > 1 && wi === nw - 1) ? 'class' : 'app'; }
  function hwSet(l, wi) { return !!(l.hwW && l.hwW[wi] != null && l.hwW[wi] !== '__auto'); }
  function hwOf(l, wi, nw) { return hwSet(l, wi) ? l.hwW[wi] : (l.hwMode || autoHw(wi, nw || 1)); }
  var HWL = { paper: 'ورقياً', app: 'إلكترونياً', both: 'ورقياً أو إلكترونياً' };
  function hwSelect(l, o, cls, st) {
    var cur = hwOf(l, o.wi, o.nw), au = !hwSet(l, o.wi) && !l.hwMode, av = autoHw(o.wi, o.nw);
    return '<select class="' + cls + '"' + (st ? ' style="' + st + '"' : '') + ' data-hww="' + o.gi + '-' + o.li + '-' + o.wi + '">' + HWO.map(function (x) { return '<option value="' + x[0] + '"' + (cur === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + (au ? '' : '<option value="__auto">↺ رجوع للإعداد الأصلي</option>') + '</select>';
  }
  function needsOf(k) {
    var c = CD();
    if (isD()) return c ? window.DUMAJ.needs(c.data, studentLevel(), k).map(function (l) { return l.title; }) : [];
    var sw = (c && c.data && c.data.strengths) || {};
    return ((sw[k] && sw[k].needs) || []).filter(Boolean);
  }
  function studentLevel() {
    var c = CD();
    if (isD()) return (c && window.DUMAJ.gradeOf((c.info && c.info.grade) || (c.data && c.data.grade))) || '1';
    var l = c && c.data && c.data.level; return /^[123]$/.test(String(l)) ? String(l) : '1';
  }

  function wsEditor(k, g, l, gi, li, wi, nw) {
    var ws = window.WS.forLesson(k, l, g, gi, li, wi, nw), edited = !!((l.wsw && l.wsw[wi]) || (wi === 0 && l.ws));
    return '<div class="ei-wsed" style="margin-top:8px"><b style="color:#7A5410">✏️ تعديل ورقة ' + (wi + 1) + ' ' + (edited ? '<span class="ei-chip src">معدّلة</span>' : '<span class="ei-chip ok">تلقائية</span>') + '</b>' +
      '<div class="ei-note" style="margin:8px 0">عدّل الأسئلة ثم اضغط «اعتماد التعديل». الصور تُكتب بين قوسين مثل [apple] أو [ساعة 3:15] أو [كسر 1/4] أو [نقود 10+5].</div>' +
      '<div class="ei-f"><label>عنوان الورقة</label><input class="ei-in" data-wst="' + gi + '-' + li + '" value="' + esc(ws.title) + '"></div>' +
      ws.parts.map(function (pt, pi) { return '<div class="ei-f" style="margin-top:8px"><label>' + (pi + 1) + '. ' + (pt.mode === 'ind' ? '🟣 باستقلالية' : '🔵 بمساعدة') + ' — <input class="ei-in" style="display:inline-block;width:auto;min-width:60%;padding:4px 8px" data-wsh="' + gi + '-' + li + '-' + pi + '" value="' + esc(pt.title) + '"></label><textarea class="ei-in" rows="' + Math.min(8, Math.max(2, (window.WS.partToText(pt).match(/\n/g) || []).length + 2)) + '" data-wsx="' + gi + '-' + li + '-' + pi + '">' + esc(window.WS.partToText(pt)) + '</textarea><div style="font-size:.72rem;color:#8A7AA0">' + esc(window.WS.HELP[pt.type] || '') + '</div></div>'; }).join('') +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button type="button" class="btn-sm btn-sm-primary" data-act="wssave" data-g="' + gi + '" data-l="' + li + '" data-w="' + wi + '">💾 اعتماد التعديل</button>' + (edited ? '<button type="button" class="btn-sm btn-sm-outline" data-act="wsreset" data-g="' + gi + '" data-l="' + li + '" data-w="' + wi + '">↺ الرجوع للورقة الأصلية</button>' : '') + '<button type="button" class="btn-sm btn-sm-outline" data-act="wsedit" data-g="' + gi + '" data-l="' + li + '" data-w="-1">إغلاق</button></div></div>';
  }
  var HWO = [['app', '🏠 واجب إلكتروني'], ['paper', '🏠 واجب ورقي'], ['both', '🏠 واجب ورقي وإلكتروني'], ['class', '📋 تقييم في الفصل مع المعلم'], ['', '📖 تدريب اختياري'], ['hide', '🚫 لا تظهر في صفحة الطالب']];
  function wsRow(k, P, o, D, showGoal, noEdit) {
    var l = o.lesson, hw = hwOf(l, o.wi, o.nw), key = o.gi + '-' + o.li, today = todayISO(), now = o.date && o.to && today >= o.date && today <= o.to;
    return '<div class="ei-wrow' + (now ? ' now' : '') + (HWL[hw] ? ' hw' : '') + (hw === 'hide' ? ' hid' : '') + '"><div style="flex:1;min-width:220px">' +
      '<div style="font-size:.74rem;font-weight:800;color:' + (o.term === 2 ? '#9D174D' : '#075985') + '">' + (o.n ? 'الأسبوع ' + o.n : '—') + ' · ' + hijri(o.date) + ' ← ' + hijri(o.to) + (now ? ' <span class="ei-chip" style="background:#FEF3C7;color:#92400E">📍 هذا الأسبوع</span>' : '') + '</div>' +
      '<b style="color:#3F2E63">📄 ' + esc(o.ws.title) + '</b> ' + (o.ws.assess ? '<span class="ei-chip" style="background:#EDE9FE;color:#5B21B6">تقييم</span>' : '') + ' ' + resChip(lastRes(D, k, l, o.wi)) +
      (showGoal ? '<div style="font-size:.74rem;color:#6E5F82">🎯 الهدف ' + (o.gi + 1) + ' · الخطة التعليمية ' + (o.gi + 1) + '-' + (o.li + 1) + (o.nw > 1 ? ' · ورقة ' + (o.wi + 1) + ' من ' + o.nw : '') + '</div>' : '') + '</div>' +
      hwSelect(l, o, 'ei-in ei-hws') +
      '<button type="button" class="ei-ic" data-act="wsp" data-g="' + o.gi + '" data-l="' + o.li + '" data-w="' + o.wi + '" title="طباعة">🖨️ طباعة</button>' +
      '<button type="button" class="ei-ic" data-act="wsa" data-g="' + o.gi + '" data-l="' + o.li + '" data-w="' + o.wi + '" title="حل إلكتروني مع الطالب">📱 حل</button>' +
      (hw === 'paper' || hw === 'both' || hw === 'class' ? '<button type="button" class="ei-ic" data-act="wspg" data-g="' + o.gi + '" data-l="' + o.li + '" data-w="' + o.wi + '" title="تسجيل درجة الواجب الورقي">📝 ' + (hw === 'class' ? 'درجة التقييم' : 'درجة ورقي') + '</button>' : '') +
      '<button type="button" class="ei-ic" data-act="wsedit" data-g="' + o.gi + '" data-l="' + o.li + '" data-w="' + o.wi + '" title="تعديل الأسئلة">✏️ تعديل</button></div>' +
      (!noEdit && ST.wsSel[key] === o.wi ? wsEditor(k, o.goal, l, o.gi, o.li, o.wi, o.nw) : '');
  }
  // تبويب «أوراق العمل» في ملف الطالب داخل صفحة المعلم
  function renderWST() {
    var h = ST.wsHost; if (!h) return; css();
    var k = ST.k, P = ST.D[k], D = (CD() && CD().data) || {};
    var bar = '<div class="ei-bar">' + mySubjKeys().filter(function (x) { return HASWS(x); }).map(function (x) { return '<button type="button" class="ei-sub' + (x === k ? ' on' : '') + '" data-sub="' + x + '">' + SUBJ[x].icon + ' ' + SUBJ[x].name + '</button>'; }).join('') +
      '<span style="flex:1"></span>' + (P ? '<span class="ei-dirty">' + (ST.dirty ? '● تعديلات غير محفوظة' : '') + '</span><button type="button" class="btn-sm btn-sm-primary" data-act="save">💾 حفظ</button>' : '') + '</div>';
    if (isD() && !HASWS(k)) { var fk = mySubjKeys().filter(function (x) { return HASWS(x); })[0]; if (fk) { ST.k = fk; return renderWST(); } h.innerHTML = '<div class="ei-note">أوراق العمل الإلكترونية متاحة لمادتي لغتي والرياضيات.</div>'; return; }
    if (!P || !P.goals.length) { h.innerHTML = bar + '<div class="ei-note">لا توجد خطة تربوية فردية لهذه المادة بعد. ابنِ الخطة أولاً من تبويب «📘 الخطة التربوية الفردية»، وستظهر هنا ورقة عمل لكل أسبوع.</div>'; return; }
    if (!ST.wsT) ST.wsT = curTerm();
    var all = wsList(k, P, 0), t = ST.wsT, list = all.filter(function (o) { return (o.term || 1) === t; }), today = todayISO();
    var cur = all.filter(function (o) { return o.date && o.to && today >= o.date && today <= o.to; });
    var nHw = all.filter(function (o) { return HWL[hwOf(o.lesson, o.wi, o.nw)]; }).length;
    var weeks = {}, wopt = '', cnt = { 1: 0, 2: 0 };
    all.forEach(function (o) { cnt[o.term || 1]++; });
    list.forEach(function (o) { var key = o.term + '-' + o.n; if (!o.n || weeks[key]) return; weeks[key] = 1; wopt += '<option value="' + key + '"' + (today >= o.date && today <= o.to ? ' selected' : '') + '>الأسبوع ' + o.n + ' (' + hijri(o.date) + ')</option>'; });
    var nHwT = list.filter(function (o) { return HWL[hwOf(o.lesson, o.wi, o.nw)]; }).length;
    var nDone = list.filter(function (o) { return lastRes(D, k, o.lesson, o.wi); }).length;
    var out = bar + termTabs(t, cnt, 'data-act="wsT" data-t') +
      '<div class="ei-th t' + t + '"><b>' + (t === 1 ? '🍂 الفصل الدراسي الأول' : '🌱 الفصل الدراسي الثاني') + '</b><span style="font-size:.8rem;font-weight:700">' + termRange(t) + '</span>' +
      '<span class="ei-chip">📄 ' + list.length + ' ورقة</span><span class="ei-chip">🏠 ' + nHwT + ' واجب</span><span class="ei-chip">✅ ' + nDone + ' محلولة</span></div>' +
      '<div class="ei-vbar"><button type="button" class="btn-sm btn-sm-primary" data-act="hwrep" data-t="' + t + '">📊 تقرير متابعة واجبات ' + (t === 1 ? 'الفصل الأول' : 'الفصل الثاني') + '</button><button type="button" class="btn-sm btn-sm-outline" data-act="wsterm" data-t="' + t + '">🖨️ طباعة أوراق ' + (t === 1 ? 'الفصل الأول' : 'الفصل الثاني') + '</button>' +
      '<span style="flex:1"></span>' + (wopt ? '<select class="ei-in" id="ei-wk" style="width:auto;padding:5px 8px">' + wopt + '</select><button type="button" class="btn-sm btn-sm-outline" data-act="wsweek">🖨️ طباعة أسبوع</button>' : '') + '</div>' +
      '<div class="ei-note">✨ ورقة كل أسبوع = <b>واجب إلكتروني</b> يحله الطالب من صفحة ولي الأمر وتصلك درجته، وورقة آخر أسبوع في الدرس = <b>تقييم في الفصل</b>. لتغيير ورقة معيّنة اختر من قائمتها.</div>';
    var curT = cur.filter(function (o) { return (o.term || 1) === t; });
    if (curT.length) out += '<div class="ei-box" style="border:2px solid #F59E0B;background:#FFFBEB"><h4 style="color:#92400E">📍 ورقة هذا الأسبوع</h4>' + curT.map(function (o) { return wsRow(k, P, o, D, true, true); }).join('') + '</div>';
    if (!list.length) out += '<div class="ei-note">لا توجد أوراق في هذا الفصل.</div>';
    var groups = [], gmap = {};
    list.forEach(function (o) { if (!gmap[o.gi]) { gmap[o.gi] = { gi: o.gi, goal: o.goal, rows: [] }; groups.push(gmap[o.gi]); } gmap[o.gi].rows.push(o); });
    groups.forEach(function (g) {
      var okey = 'wsg' + t + '-' + g.gi, isNow = g.rows.some(function (o) { return today >= o.date && today <= o.to; }), open = ST.open[okey] != null ? ST.open[okey] : (isNow || groups.length === 1);
      out += '<details class="ei-box ei-gsec" data-open="' + okey + '"' + (open ? ' open' : '') + '><summary>🎯 الهدف ' + (g.gi + 1) + ' — ' + esc(String(g.goal.text || '').slice(0, 80)) + ' <span style="font-size:.76rem;color:#6E5F82;font-weight:700">(' + g.rows.length + ' ورقة · ' + hijri(g.rows[0].date) + ' ← ' + hijri(g.rows[g.rows.length - 1].to) + ')</span>' + (isNow ? ' <span class="ei-chip" style="background:#FEF3C7;color:#92400E">📍 الحالي</span>' : '') + '</summary>' +
        g.rows.map(function (o) { return wsRow(k, P, o, D, false); }).join('') + '</details>';
    });
    h.innerHTML = out;
  }
  function mountWS(hostId) { var h = document.getElementById(hostId); if (!h) return; ST.wsHost = h; ST.wsT = 0; if (!h.dataset.bound) { bind(h); h.dataset.bound = '1'; } renderWST(); }
  function wkCount(k, P, gi, li) { var ws = planWeeks(P).filter(function (o) { return o.x.gi === gi && o.x.li === li; }), l = P.goals[gi].lessons[li]; return { n: ws.length, hw: ws.some(function (o) { return isHw(hwOf(l, o.wi, o.nw)); }) }; }
  function wsWeeks(k, P, g, l, gi, li, D) {
    if (!HASWS(k)) return '';
    var key = gi + '-' + li, list = wsList(k, P, 0, key), sel = ST.wsSel[key], okey = 'ws' + key;
    var rows = list.map(function (o) {
      var hw = hwOf(l, o.wi, o.nw);
      return '<div class="ei-wkrow"><div style="flex:1;min-width:180px"><b>📄 ورقة ' + (o.wi + 1) + (o.n ? ' · الأسبوع ' + o.n : '') + '</b> ' + (o.ws.assess ? '<span class="ei-chip" style="background:#EDE9FE;color:#5B21B6">تقييم</span>' : '') + ' ' + resChip(lastRes(D, k, l, o.wi)) +
        '<div style="font-size:.74rem;color:#6E5F82">' + hijri(o.date) + ' ← ' + hijri(o.to) + ' · ' + esc(o.ws.title) + '</div></div>' +
        hwSelect(l, o, 'ei-in', 'width:auto;padding:5px 8px;font-size:.78rem') +
        '<button type="button" class="ei-ic" data-act="wsp" data-g="' + gi + '" data-l="' + li + '" data-w="' + o.wi + '" title="طباعة">🖨️</button>' +
        '<button type="button" class="ei-ic" data-act="wsa" data-g="' + gi + '" data-l="' + li + '" data-w="' + o.wi + '" title="حل إلكتروني مع الطالب">📱</button>' +
        '<button type="button" class="ei-ic" data-act="wsedit" data-g="' + gi + '" data-l="' + li + '" data-w="' + o.wi + '" title="تعديل الأسئلة">✏️</button></div>' +
        (sel === o.wi ? wsEditor(k, g, l, gi, li, o.wi, o.nw) : '');
    }).join('');
    return '<details class="ei-wsed" data-open="' + okey + '"' + (ST.open[okey] || sel != null && sel >= 0 ? ' open' : '') + '><summary>📝 أوراق العمل الأسبوعية (' + list.length + ') — طباعة، حل إلكتروني، واجب، تعديل</summary>' +
      '<div style="font-size:.76rem;color:#6E5F82;margin:6px 0">لكل أسبوع دراسي من مدة هذه الخطة ورقة بمحتوى مختلف، وآخر ورقة تقييم للخطة. حدّد من القائمة إن كانت الورقة واجبًا منزليًا وطريقة حلّه.</div>' + rows + '</details>';
  }
  function curGoal(P) { var t = todayISO(), i; for (i = 0; i < P.goals.length; i++) { var g = P.goals[i]; if (g.from && g.to && t >= g.from && t <= g.to) return i; } for (i = 0; i < P.goals.length; i++) { if (P.goals[i].from && P.goals[i].from > t) return i; } return P.goals.length - 1; }
  function goalStatus(g) { var t = todayISO(); if (g.to && t > g.to) return 'done'; if (g.from && t < g.from) return 'next'; return 'now'; }
  function curTerm() { var c = window.SCHOOL_CAL && SCHOOL_CAL.termOf(todayISO()); if (c) return c.n; return todayISO() > '2027-01-07' ? 2 : 1; }
  function termRange(n) { var T = window.SCHOOL_CAL && SCHOOL_CAL.TERMS && SCHOOL_CAL.TERMS[n - 1]; return T ? hijri(T.start) + ' ← ' + hijri(T.end) : ''; }
  function termTabs(cur, counts, attr) {
    return '<div class="ei-tt">' + [1, 2].map(function (x) { return '<button type="button" class="t' + x + (cur === x ? ' on' : '') + '" ' + attr + '="' + x + '">' + (x === 1 ? '🍂 الفصل الدراسي الأول' : '🌱 الفصل الدراسي الثاني') + '<small>' + (counts ? counts[x] + ' ورقة · ' : '') + termRange(x) + '</small></button>'; }).join('') + '</div>';
  }
  function termBadge(n) { return n ? '<div class="ei-tbw"><span class="ei-tbadge t' + n + '">' + (n === 1 ? '🍂 الفصل الدراسي الأول' : '🌱 الفصل الدراسي الثاني') + '</span></div>' : ''; }
  var STL = { done: ['✅ انتهى', '#E7F6EC', '#14532D'], now: ['📍 الحالي', '#FEF3C7', '#92400E'], next: ['⏳ قادم', '#EEF2FF', '#3730A3'] };
  function goalRow(g, gi, gt, sText) {
    var stt = STL[goalStatus(g)];
    return '<div class="ei-grow" data-s="' + esc(sText) + '"><span class="ei-num">' + (gi + 1) + '</span>' + (gt ? '<span class="ei-chip" style="background:' + (gt === 1 ? '#E0F2FE;color:#075985' : '#FCE7F3;color:#9D174D') + '">' + (gt === 1 ? 'الفصل الأول' : 'الفصل الثاني') + '</span>' : '') +
      '<span class="ei-chip" style="background:' + stt[1] + ';color:' + stt[2] + '">' + stt[0] + '</span><span class="ei-dates">' + hijri(g.from) + ' ← ' + hijri(g.to) + '</span><span class="ei-gtx">' + esc(g.text) + '</span>' +
      '<button type="button" class="btn-sm btn-sm-outline" data-act="gopen" data-g="' + gi + '">فتح ▾</button></div>';
  }
  function render() {
    var h = ST.host; if (!h) { renderWST(); return; } css();
    var k = ST.k, P = ST.D[k], needs = needsOf(k), lv = studentLevel(), dd = termsRange('both');
    var bar = '<div class="ei-bar">' + mySubjKeys().map(function (s) { return '<button type="button" class="ei-sub' + (s === k ? ' on' : '') + '" data-sub="' + s + '">' + SUBJ[s].icon + ' ' + SUBJ[s].name + (ST.D[s] ? ' ✓' : '') + '</button>'; }).join('') +
      '<span style="flex:1"></span>' + (P ? '<span class="ei-dirty" id="ei-dirty">' + (ST.dirty ? '● تعديلات غير محفوظة' : '') + '</span>' +
      '<button type="button" class="btn-sm btn-sm-primary" data-act="save">💾 حفظ الخطة</button><button type="button" class="btn-sm btn-sm-outline" data-act="print">🖨️ معاينة وطباعة</button>' : '') + '</div>';
    var needHTML = needs.length ? '<div class="ei-chips">' + needs.map(function (n) { return '<span class="ei-chip">' + esc(n) + '</span>'; }).join('') + '</div>'
      : (isD() ? '<div class="ei-note" style="margin:0">لا توجد أهداف غير متقنة محفوظة لهذه المادة. طبّق <b>تقييم الأداء الحالي</b> أولاً من تبويب «🧪 تقييم الأداء الحالي» وحدّد مستوى الطالب في أهداف دروس صفه.</div>'
      : '<div class="ei-note" style="margin:0">لا توجد جوانب احتياج محفوظة لهذه المادة. طبّق اختبار تحديد المستوى أولاً من تبويب «🧪 تحديد المستوى»، أو أضف الاحتياجات يدوياً من «💪 القوة والاحتياج».</div>');
    if (!P) {
      h.innerHTML = bar + (isD() ? '<div class="ei-note">تُبنى خطة <b>' + SUBJ[k].name + '</b> من <b>تقييم الأداء الحالي</b>: كل درس من منهج ' + (LEVELS[lv] || 'الصف') + ' لم يتقنه الطالب يصير هدفاً قصير المدى، وله خطتان تعليميتان (بمساعدة المعلم ثم باستقلالية)، وتتوزع الأهداف على الفصلين حسب توزيع المنهج في تقويم ' + MK_YEAR + 'هـ. وكل شيء بعدها قابل للتعديل والإضافة.</div>' : '<div class="ei-note">تُبنى الخطة آلياً من <b>جوانب الاحتياج</b> لدى الطالب: كل احتياج يُطابَق بالهدف المناسب من مكتبة خطط يسير (لغتي والرياضيات — المستويات الأول والثاني والثالث)، وإن لم يوجد هدف مطابق يُنشأ هدف خاص بالمهارة. وطالب المستوى الثالث تُستكمل خطته بأهداف ومهارات المستوى الثالث. ثم تُوزَّع الأهداف والخطط التعليمية على أيام الدراسة الفعلية في الفصلين حسب تقويم ' + MK_YEAR + 'هـ. وكل شيء بعدها قابل للتعديل والإضافة.</div>') +
        '<div class="ei-box"><h4>🎯 ' + (isD() ? 'الأهداف غير المتقنة في ' : 'جوانب الاحتياج في ') + SUBJ[k].name + ' (' + needs.length + ')</h4>' + needHTML + '</div>' +
        '<div class="ei-box"><h4>⚙️ إعدادات الخطة</h4><div class="ei-grid">' +
        '<div><label>' + lvLabel() + '</label><select class="ei-in" id="ei-lv">' + Object.keys(LEVELS).map(function (x) { return '<option value="' + x + '"' + (x === lv ? ' selected' : '') + '>' + LEVELS[x] + '</option>'; }).join('') + '</select></div>' +
        '<div><label>فصول الخطة (تقويم ' + MK_YEAR + 'هـ — تعليم جدة)</label><select class="ei-in" id="ei-tm"><option value="both" selected>الفصلان الدراسيان الأول والثاني</option><option value="1">الفصل الدراسي الأول فقط</option><option value="2">الفصل الدراسي الثاني فقط</option></select></div>' +
        '<div><label>بداية الخطة</label><input type="date" class="ei-in" id="ei-st" value="' + dd.start + '"></div>' +
        '<div><label>نهاية الخطة</label><input type="date" class="ei-in" id="ei-en" value="' + dd.end + '"></div></div>' +
        '<div style="font-size:.78rem;color:#6E5F82;margin-top:8px">📅 تُوزَّع الأهداف على أيام الدراسة الفعلية وفق التقويم الدراسي ' + MK_YEAR + 'هـ لتعليم جدة (تُستثنى الإجازات وأسبوع الاختبارات). عند اختيار الفصلين يُقسَم الأهداف: النصف الأول للفصل الأول والباقي للفصل الثاني.</div>' +
        '<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn-sm btn-sm-primary" data-act="build">🪄 بناء الخطة من ' + (isD() ? 'تقييم الأداء الحالي' : 'جوانب الاحتياج') + '</button>' +
        '<button type="button" class="btn-sm btn-sm-outline" data-act="blank">📄 خطة فارغة أبنيها بنفسي</button></div></div>';
      return;
    }
    var days = schoolDays(P.start, P.end).length, nles = 0; P.goals.forEach(function (g) { nles += g.lessons.length; });
    var cov = needs.map(function (n) { var on = P.goals.some(function (g) { return (g.needs || []).indexOf(n) >= 0; }); return '<span class="ei-chip' + (on ? ' ok' : '') + '">' + (on ? '✓ ' : '') + esc(n) + '</span>'; }).join('');
    var out = bar +
      '<div class="ei-box"><h4>⚙️ بيانات الخطة</h4><div class="ei-grid">' +
      '<div><label>' + lvLabel() + '</label><select class="ei-in" data-f="level">' + Object.keys(LEVELS).map(function (x) { return '<option value="' + x + '"' + (x === P.level ? ' selected' : '') + '>' + LEVELS[x] + '</option>'; }).join('') + '</select></div>' +
      '<div><label>فصول الخطة</label><select class="ei-in" data-f="terms">' + ['both', '1', '2'].map(function (x) { return '<option value="' + x + '"' + ((P.terms || '') === x ? ' selected' : '') + '>' + TERMS_LBL[x] + '</option>'; }).join('') + (P.terms ? '' : '<option value="" selected>مخصص</option>') + '</select></div>' +
      '<div><label>الفصل الدراسي (يظهر في الطباعة)</label><input class="ei-in" data-f="semester" value="' + esc(P.semester) + '"></div>' +
      '<div><label>بداية الخطة (' + hijri(P.start) + ')</label><input type="date" class="ei-in" data-f="start" value="' + P.start + '"></div>' +
      '<div><label>نهاية الخطة (' + hijri(P.end) + ')</label><input type="date" class="ei-in" data-f="end" value="' + P.end + '"></div>' +
      '<div><label>معلم المادة</label><input class="ei-in" data-f="sign.teacher" value="' + esc(P.sign.teacher) + '"></div>' +
      '<div><label>مدير المدرسة</label><input class="ei-in" data-f="sign.principal" value="' + esc(P.sign.principal) + '"></div></div>' +
      '<div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center"><button type="button" class="btn-sm btn-sm-outline" data-act="redist">🔁 إعادة توزيع التواريخ</button><button type="button" class="btn-sm btn-sm-outline" data-act="rebuild">🪄 إعادة البناء من الاحتياجات</button><button type="button" class="btn-sm btn-sm-outline" style="color:#B42318" data-act="delplan">🗑️ حذف الخطة</button>' +
      (HASWS(k) ? '<button type="button" class="btn-sm btn-sm-outline" data-act="wstab">📝 أوراق العمل والواجبات ←</button>' : '') + '' +
      '<span style="font-size:.8rem;color:#6E5F82">' + P.goals.length + ' أهداف قصيرة · ' + nles + ' خطة تعليمية · ' + days + ' يوم دراسي</span></div></div>' +
      (needs.length ? '<div class="ei-box"><h4>🎯 تغطية جوانب الاحتياج</h4><div class="ei-chips">' + cov + '</div></div>' : '') +
      '<div class="ei-box"><h4>🏁 الهدف بعيد المدى <span class="ei-dates">' + hijri(P.start) + ' ← ' + hijri(P.end) + '</span></h4><textarea class="ei-in" rows="2" data-f="long.text">' + esc((P.long || {}).text) + '</textarea></div>';
    var D = (CD() && CD().data) || {}, cg = curGoal(P), view = ST.view || 'now', pieces = [];
    var vt = view === 't1' ? 1 : view === 't2' ? 2 : (P.goals[cg] ? (P.goals[cg].term || termNo(P.goals[cg].from)) : 0) || curTerm();
    out = termBadge(vt) + out;
    out += '<div class="ei-vbar">' + [['now', '📍 الهدف الحالي'], ['t1', '🍂 الفصل الأول'], ['t2', '🌱 الفصل الثاني'], ['all', '📋 كل الأهداف']].map(function (v) { return '<button type="button" class="ei-sub' + (view === v[0] ? ' on' : '') + '" data-act="view" data-v="' + v[0] + '">' + v[1] + '</button>'; }).join('') +
      '<input class="ei-in" id="ei-q" style="flex:1;min-width:180px" placeholder="🔍 ابحث في الأهداف والخطط التعليمية..." value="' + esc(ST.q) + '"><span id="ei-qn" style="font-size:.78rem;color:#6E5F82"></span></div>';
    P.goals.forEach(function (g, gi) {
      var gt = g.term || termNo(g.from), mark = out.length;
      var inView = view === 'all' || view === 'now' || (view === 't1' && gt === 1) || (view === 't2' && gt === 2);
      if (!inView) return;
      var sText = (g.text + ' ' + g.lessons.map(function (l) { return (l.topic || '') + ' ' + (l.beh || ''); }).join(' ')).toLowerCase();
      var full = !!ST.og[gi] || (view === 'now' && gi === cg);
      if (!full) { pieces.push({ gi: gi, gt: gt, full: false, html: goalRow(g, gi, gt, sText) }); return; }
      if (false) { out += '<div class="ei-term t' + gt + '">' + (gt === 1 ? '🍂 الفصل الدراسي الأول' : '🌱 الفصل الدراسي الثاني') + ' <span>' + (window.SCHOOL_CAL ? hijri(SCHOOL_CAL.TERMS[gt - 1].start) + ' ← ' + hijri(SCHOOL_CAL.TERMS[gt - 1].end) : '') + '</span></div>'; }
      out += '<div class="ei-goal" data-s="' + esc(sText) + '"><div class="ei-gh"><span class="ei-num">' + (gi + 1) + '</span><b>الهدف قصير المدى</b>' + (function () { var stt = STL[goalStatus(g)]; return '<span class="ei-chip" style="background:' + stt[1] + ';color:' + stt[2] + '">' + stt[0] + '</span>'; })() + '<span class="ei-dates">' + hijri(g.from) + ' ← ' + hijri(g.to) + '</span>' + (g.term ? '<span class="ei-chip" style="background:' + (g.term === 1 ? '#E0F2FE;color:#075985' : '#FCE7F3;color:#9D174D') + '">' + (g.term === 1 ? 'الفصل الأول' : 'الفصل الثاني') + '</span>' : '') +
        (g.needs || []).map(function (n) { return '<span class="ei-chip src">احتياج: ' + esc(n) + '</span>'; }).join('') + (g.src === 'lib' ? '<span class="ei-chip ok">من مكتبة الخطط</span>' : '') +
        '<span style="flex:1"></span>' + (view === 'now' && gi === cg && !ST.og[gi] ? '' : '<button type="button" class="ei-ic" data-act="gclose" data-g="' + gi + '">طي ▴</button>') + '<button type="button" class="ei-ic" data-act="gup" data-g="' + gi + '" aria-label="تحريك للأعلى">⬆</button><button type="button" class="ei-ic" data-act="gdn" data-g="' + gi + '" aria-label="تحريك للأسفل">⬇</button><button type="button" class="ei-ic del" data-act="gdel" data-g="' + gi + '">🗑️ حذف الهدف</button></div>' +
        '<div class="ei-gb"><textarea class="ei-in" rows="2" data-f="goals.' + gi + '.text">' + esc(g.text) + '</textarea>';
      g.lessons.forEach(function (l, li) {
        lid(l);
        var p = 'goals.' + gi + '.lessons.' + li;
        var ok = gi + '-' + li;
        out += '<details class="ei-les" data-open="' + ok + '"' + (ST.open[ok] ? ' open' : '') + '><summary class="ei-lh"><b>📘 الخطة التعليمية ' + (gi + 1) + '-' + (li + 1) + ' <span class="ei-dates">' + hijri(l.from) + ' ← ' + hijri(l.to) + '</span> <span style="font-weight:600;color:#5E5072;font-size:.82rem">' + esc((l.topic || l.beh || '').slice(0, 60)) + '</span></b><span>' + (wkCount(k, P, gi, li).hw ? '<span class="ei-chip" style="background:#FEF3C7;color:#92400E">🏠 واجب</span> ' : '') + resChip(lastRes(D, k, l)) + ' <button type="button" class="ei-ic" data-act="wsp" data-g="' + gi + '" data-l="' + li + '" title="طباعة كل أوراق هذه الخطة">📄 أوراق العمل (' + wkCount(k, P, gi, li).n + ')</button> <button type="button" class="ei-ic" data-act="lup" data-g="' + gi + '" data-l="' + li + '" aria-label="للأعلى">⬆</button> <button type="button" class="ei-ic" data-act="ldn" data-g="' + gi + '" data-l="' + li + '" aria-label="للأسفل">⬇</button> <button type="button" class="ei-ic del" data-act="ldel" data-g="' + gi + '" data-l="' + li + '">🗑️</button></span></summary>' +
          '<div class="ei-row2"><div class="ei-f"><label>الموضوع</label><input class="ei-in" data-f="' + p + '.topic" value="' + esc(l.topic) + '"></div>' +
          '<div class="ei-f ei-grid" style="gap:8px"><div><label>من</label><input type="date" class="ei-in" data-f="' + p + '.from" value="' + esc(l.from) + '"></div><div><label>إلى</label><input type="date" class="ei-in" data-f="' + p + '.to" value="' + esc(l.to) + '"></div></div></div>' +
          '<div class="ei-f" style="margin-top:8px"><label>الهدف السلوكي (التدريسي)</label><textarea class="ei-in" rows="2" data-f="' + p + '.beh">' + esc(l.beh) + '</textarea></div>' +
          '<div class="ei-f" style="margin-top:8px"><label>العرض (خطوات التدريس)</label><textarea class="ei-in" rows="7" data-f="' + p + '.proc">' + esc(l.proc) + '</textarea></div>' +
          '<div class="ei-sec">طرق التدريس</div>' + chk(p + '.methods', l.methods, METHODS) +
          '<div class="ei-row2"><div><div class="ei-sec">الوسائل التعليمية</div>' + chk(p + '.aids', l.aids, AIDS) + '</div><div><div class="ei-sec">أساليب التعزيز</div>' + chk(p + '.reinf', l.reinf, REINF) + '<div class="ei-sec">أساليب التقييم</div>' + chk(p + '.assess', l.assess, ASSESS) + '</div></div>' +
          '<div class="ei-row2"><div><div class="ei-sec">التقييم</div>' + rad(p + '.eval', l.eval, EVALS) + '</div><div><div class="ei-sec">التقويم النهائي للهدف</div>' + rad(p + '.final', l.final, FINALS) + '<input class="ei-in" style="margin-top:6px" placeholder="ملاحظات التقويم" data-f="' + p + '.finalNote" value="' + esc(l.finalNote) + '"></div></div>' +
          '<div class="ei-row2" style="margin-top:8px"><div class="ei-f"><label>تعليمات الواجب المنزلي لولي الأمر</label><textarea class="ei-in" rows="2" placeholder="تعليمات الواجب لولي الأمر (اختياري)" data-f="' + p + '.hw">' + esc(l.hw) + '</textarea></div><div class="ei-f"><label>الملاحظات</label><textarea class="ei-in" rows="2" data-f="' + p + '.notes">' + esc(l.notes) + '</textarea></div></div>' + '</details>';
      });
      out += '<button type="button" class="btn-sm btn-sm-outline" style="margin-top:10px" data-act="ladd" data-g="' + gi + '">➕ إضافة خطة تعليمية (هدف سلوكي)</button></div></div>';
      pieces.push({ gi: gi, gt: gt, full: true, html: out.slice(mark) }); out = out.slice(0, mark);
    });
    (function () {
      var tdiv = function (t) { return '<div class="ei-term t' + t + '">' + (t === 1 ? '🍂 الفصل الدراسي الأول' : '🌱 الفصل الدراسي الثاني') + ' <span>' + (window.SCHOOL_CAL ? hijri(SCHOOL_CAL.TERMS[t - 1].start) + ' ← ' + hijri(SCHOOL_CAL.TERMS[t - 1].end) : '') + '</span></div>'; };
      if (view === 'now') {
        pieces.filter(function (x) { return x.full; }).forEach(function (x) { out += x.html; });
        var rest = pieces.filter(function (x) { return !x.full; });
        if (rest.length) out += '<div class="ei-others"><h4>📂 بقية الأهداف (' + rest.length + ') — اضغط «فتح» لعرض أي هدف، أو استخدم البحث</h4>' + rest.map(function (x) { return x.html; }).join('') + '</div>';
      } else {
        var lt = -1; pieces.forEach(function (x) { if (x.gt && x.gt !== lt) { lt = x.gt; out += tdiv(x.gt); } out += x.html; });
        if (!pieces.length) out += '<div class="ei-note">لا توجد أهداف في هذا العرض.</div>';
      }
    })();
    var opts = libGoals(k).map(function (it) { return '<option value="' + it.lv + ':' + it.i + '">' + LEVELS[it.lv] + ' — ' + esc(it.g.text.slice(0, 90)) + '</option>'; }).join('');
    out += '<div class="ei-box ei-ai"><h4>✨ مساعد الخطة</h4><div style="font-size:.8rem;color:#6E5F82;margin-bottom:6px">اكتب ملاحظتك عن الطالب بكلامك العادي، والمساعد يقترح أهدافاً من مكتبة الخطط بالصياغة الرسمية. أنت تختار ما يناسب.</div>' +
      '<textarea class="ei-in" id="ei-ainote" rows="3" style="width:100%;box-sizing:border-box;resize:vertical" placeholder="مثال: يقرأ الكلمات القصيرة لكن يتلخبط في الحروف المتشابهة، وما يكمل الجملة لما يكتب">' + esc(ST.aiNote || '') + '</textarea>' +
      '<div style="display:flex;justify-content:flex-end;margin-top:6px"><button type="button" class="btn-sm btn-sm-primary" data-act="aisug">✨ اقترح أهدافاً</button></div><div id="ei-aiout">' + (ST.aiHTML || '') + '</div></div>';
    out += '<div class="ei-box"><h4>➕ إضافة هدف قصير المدى</h4><div style="display:flex;gap:8px;flex-wrap:wrap"><select class="ei-in" id="ei-libsel" style="flex:1;min-width:220px">' + opts + '</select><button type="button" class="btn-sm btn-sm-primary" data-act="addlib">إضافة من مكتبة الخطط</button><button type="button" class="btn-sm btn-sm-outline" data-act="addnew">هدف جديد فارغ</button></div>' +
      '<div style="font-size:.78rem;color:#6E5F82;margin-top:6px">بعد الإضافة اضغط «🔁 إعادة توزيع التواريخ» لتوزيع الخطة من جديد.</div></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end"><button type="button" class="btn-sm btn-sm-primary" data-act="save">💾 حفظ الخطة</button><button type="button" class="btn-sm btn-sm-outline" data-act="print">🖨️ معاينة وطباعة</button></div>';
    h.innerHTML = out;
    if (ST.q) applySearch(h);
    renderWST();
  }
  function applySearch(h) {
    var q = String(ST.q || '').trim().toLowerCase(), n = 0;
    h.querySelectorAll('.ei-grow,.ei-goal').forEach(function (el) { var ok = !q || String(el.dataset.s || '').indexOf(q) >= 0; el.style.display = ok ? '' : 'none'; if (ok) n++; });
    h.querySelectorAll('.ei-term,.ei-others>h4').forEach(function (el) { el.style.display = q ? 'none' : ''; });
    var c = h.querySelector('#ei-qn'); if (c) c.textContent = q ? n + ' نتيجة' : '';
  }
  function markDirty() { ST.dirty = true; document.querySelectorAll('#ei-dirty,.ei-dirty').forEach(function (d) { d.textContent = '● تعديلات غير محفوظة'; }); }

  function bind(h) {
    h.addEventListener('toggle', function (e) { var d = e.target; if (d.dataset && d.dataset.open) ST.open[d.dataset.open] = d.open; }, true);
    h.addEventListener('input', function (e) {
      var t = e.target, P = ST.D[ST.k]; if (!P) return;
      if (t.id === 'ei-q') { ST.q = t.value; if (ST.q && ST.view !== 'all') { ST.view = 'all'; ST.og = {}; var pos = t.selectionStart; render(); var ni = h.querySelector('#ei-q'); if (ni) { ni.focus(); try { ni.setSelectionRange(pos, pos); } catch (x) {} } } else applySearch(h); return; }
      if (t.dataset.f) { setPath(P, t.dataset.f, t.value); markDirty(); }
    });
    h.addEventListener('change', function (e) {
      var t = e.target, P = ST.D[ST.k]; if (!P) return;
      if (t.dataset.arr) {
        var arr = getPath(P, t.dataset.arr) || []; var i = arr.indexOf(t.value);
        if (t.checked && i < 0) arr.push(t.value); if (!t.checked && i >= 0) arr.splice(i, 1); setPath(P, t.dataset.arr, arr); markDirty();
      } else if (t.dataset.rad) { setPath(P, t.dataset.rad, t.value); markDirty(); }
      else if (t.dataset.hww) { var hp = t.dataset.hww.split('-').map(Number), hl = P.goals[hp[0]].lessons[hp[1]]; hl.hwW = hl.hwW || {}; if (t.value === '__auto') delete hl.hwW[hp[2]]; else hl.hwW[hp[2]] = t.value; markDirty(); render(); tst(isHw(t.value) ? '🏠 حُدّدت الورقة واجبًا ' + HWL[t.value] + ' — اضغط «حفظ»' : t.value === 'hide' ? '🚫 لن تظهر الورقة في صفحة الطالب — اضغط «حفظ»' : '📖 الورقة تدريب يظهر للطالب — اضغط «حفظ»'); }
      else if (t.dataset.f === 'terms') {
        P.terms = t.value; if (t.value) { var r = termsRange(t.value); P.start = r.start; P.end = r.end; P.semester = termsLabel(t.value); distribute(P); }
        markDirty(); render(); tst('📅 أُعيد توزيع الخطة على ' + (TERMS_LBL[t.value] || 'التواريخ المحددة'));
      }
      else if (t.dataset.f && /(\.from|\.to|^start|^end|^level)$/.test(t.dataset.f)) {
        setPath(P, t.dataset.f, t.value);
        P.goals.forEach(function (g) { if (g.lessons.length) { g.from = g.lessons[0].from; g.to = g.lessons[g.lessons.length - 1].to; } });
        markDirty(); render();
      }
    });
    h.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act],[data-sub]'); if (!b) return;
      if (b.closest('summary')) e.preventDefault();
      if (b.dataset.sub) { ST.k = b.dataset.sub; render(); return; }
      if (b.dataset.act === 'wsT') { ST.wsT = +b.dataset.t; renderWST(); return; }
      if (b.dataset.act === 'view') { ST.view = b.dataset.v; ST.og = {}; render(); return; }
      if (b.dataset.act === 'gopen') { ST.og[+b.dataset.g] = true; render(); var el = h.querySelectorAll('.ei-goal'); setTimeout(function () { var t = [].slice.call(h.querySelectorAll('.ei-goal')).find(function (x) { return x.querySelector('[data-act=gclose][data-g="' + b.dataset.g + '"]'); }); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30); return; }
      if (b.dataset.act === 'gclose') { ST.og[+b.dataset.g] = false; render(); return; }
      if (b.dataset.act === 'wstab') { var tb = document.getElementById('ws-detail-btn'); if (tb) tb.click(); return; }
      var a = b.dataset.act, k = ST.k, P = ST.D[k], gi = +b.dataset.g, li = +b.dataset.l;
      var teacherName = assignedTeacher() || (CT() && CT().name) || '';
      if (a === 'build' || a === 'blank') {
        var st = document.getElementById('ei-st').value, en = document.getElementById('ei-en').value, lv = document.getElementById('ei-lv').value, tm = document.getElementById('ei-tm').value;
        var rr = termsRange(tm); if (st === rr.start && en === rr.end) {} else tm = (function () { var b = termsRange('both'), a1 = termsRange('1'), a2 = termsRange('2'); return (st === a1.start && en === a1.end) ? '1' : (st === a2.start && en === a2.end) ? '2' : (st === b.start && en === b.end) ? 'both' : ''; })();
        if (!st || !en || st > en) { tst('⚠️ تحقق من تاريخي بداية الخطة ونهايتها'); return; }
        ST.D[k] = build(k, a === 'build' ? needsOf(k) : [], { level: lv, start: st, end: en, teacher: teacherName, terms: tm, fill3: a === 'build' });
        if (!tm) ST.D[k].semester = semesterLabel(st);
        markDirty(); render(); tst(a === 'build' ? '🪄 تم بناء الخطة من جوانب الاحتياج — راجعها ثم اضغط حفظ' : '📄 تم إنشاء خطة فارغة'); return;
      }
      if (!P) return;
      if (a === 'save') { save(); return; }
      if (a === 'print') { printPlan(studentInfo(), P, k); return; }
      if (a === 'redist') { distribute(P); markDirty(); render(); tst('🔁 أُعيد توزيع التواريخ على ' + schoolDays(P.start, P.end).length + ' يوماً دراسياً'); return; }
      if (a === 'rebuild') { if (!confirm('إعادة بناء الخطة من جوانب الاحتياج الحالية؟ ستُستبدل الأهداف والخطط التعليمية الحالية.')) return; var keep = P.sign; ST.D[k] = build(k, needsOf(k), { level: P.level, start: P.start, end: P.end, teacher: keep.teacher, terms: P.terms, fill3: true }); if (!P.terms) ST.D[k].semester = P.semester; ST.D[k].sign = keep; markDirty(); render(); return; }
      var wi = b.dataset.w != null ? +b.dataset.w : null;
      if (a === 'wsp' || a === 'wsterm' || a === 'wsweek') {
        var stu = studentInfo(), M = wsMeta(stu, P, assignedTeacher()), tt = +b.dataset.t, wk = a === 'wsweek' ? (h.querySelector('#ei-wk') || {}).value : null;
        var list = a === 'wsp' ? wsList(k, P, 0, gi + '-' + li + (wi != null ? '-' + wi : '')) : a === 'wsweek' ? wsList(k, P, 0, null, wk) : wsList(k, P, tt);
        if (!list.length) { tst('لا توجد أوراق عمل'); return; }
        var ttl = a === 'wsp' ? (wi != null ? 'ورقة عمل' : 'أوراق عمل الخطة التعليمية ' + (gi + 1) + '-' + (li + 1)) : a === 'wsweek' ? 'أوراق عمل ' + list[0].weekLabel.split(' — ورقة')[0] : 'أوراق عمل ' + (tt === 1 ? 'الفصل الدراسي الأول' : 'الفصل الدراسي الثاني');
        window.WS.printSheets(list, M, ttl + ' — ' + SUBJ[k].name + ' — ' + M.student); return;
      }
      if (a === 'wsedit') { var ek = gi + '-' + li; ST.wsSel[ek] = (wi < 0 || ST.wsSel[ek] === wi) ? null : wi; ST.open['ws' + ek] = true; render(); return; }
      if (a === 'wsa') {
        var L0 = P.goals[gi].lessons[li], o0 = wsList(k, P, 0, gi + '-' + li + '-' + (wi || 0))[0]; if (!o0) return;
        window.WS.runApp(o0.ws, { goal: L0.beh || P.goals[gi].text, by: 'teacher' }, async function (res) {
          var c = CD(); if (!c) return false;
          var saved = (((c.data.iepPlan || {})[k] || {}).goals || []).some(function (g) { return (g.lessons || []).some(function (x) { return x.id === L0.id; }); });
          if (ST.dirty || !saved) await save();
          var m = await saveStudentData(c.program, c.pin, { wsResults: addResult(c.data, k, L0, res, o0.wi) });
          if (m) { c.data = m; render(); return true; } return false;
        }); return;
      }
      if (a === 'hwrep') { printHwReport(studentInfo(), P, k, +b.dataset.t || 0); return; }
      if (a === 'wspg') {
        var L2 = P.goals[gi].lessons[li], o2 = wsList(k, P, 0, gi + '-' + li + '-' + (wi || 0))[0]; if (!o2) return;
        var mx = (window.WS && window.WS.maxScore) ? window.WS.maxScore(o2.ws) : 10;
        var v = prompt('درجة الطالب في الواجب الورقي (من ' + mx + '):', ''); if (v == null) return;
        v = parseFloat(String(v).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })); if (isNaN(v) || v < 0 || v > mx) { tst('⚠️ أدخل رقماً من 0 إلى ' + mx); return; }
        (async function () {
          var c = CD(); if (!c) return;
          var saved = (((c.data.iepPlan || {})[k] || {}).goals || []).some(function (g) { return (g.lessons || []).some(function (x) { return x.id === L2.id; }); });
          if (ST.dirty || !saved) await save();
          var res = { score: v, n: mx, pct: Math.round(v / mx * 100), date: new Date().toISOString(), by: 'teacher', paper: true };
          var m = await saveStudentData(c.program, c.pin, { wsResults: addResult(c.data, k, L2, res, o2.wi) });
          if (m) { c.data = m; render(); if (ST.wsHost) renderWST(); tst('✅ سُجّلت درجة الواجب الورقي'); } else tst('⚠️ تعذّر الحفظ');
        })(); return;
      }
      if (a === 'wssave') {
        var L1 = P.goals[gi].lessons[li], o1 = wsList(k, P, 0, gi + '-' + li + '-' + wi)[0]; if (!o1) return;
        var W1 = JSON.parse(JSON.stringify(o1.ws));
        var tEl = h.querySelector('[data-wst="' + gi + '-' + li + '"]'); if (tEl) W1.title = tEl.value;
        W1.parts = W1.parts.map(function (pt, pi) { var x = h.querySelector('[data-wsx="' + gi + '-' + li + '-' + pi + '"]'), hh = h.querySelector('[data-wsh="' + gi + '-' + li + '-' + pi + '"]'); var np = x ? window.WS.textToPart(pt, x.value) : pt; if (hh) np.title = hh.value; return np; });
        delete W1.auto; L1.wsw = L1.wsw || {}; L1.wsw[wi] = W1; if (wi === 0) delete L1.ws; markDirty(); render(); tst('✅ اعتُمد تعديل الورقة — اضغط «حفظ الخطة»'); return;
      }
      if (a === 'wsreset') { var L2 = P.goals[gi].lessons[li]; if (L2.wsw) delete L2.wsw[wi]; if (wi === 0) delete L2.ws; markDirty(); render(); tst('↺ رجعت الورقة التلقائية'); return; }
      if (a === 'delplan') { if (!confirm('حذف خطة ' + SUBJ[k].name + ' من ملف الطالب؟')) return; delete ST.D[k]; save(true); return; }
      if (a === 'gdel') { if (!confirm('حذف هذا الهدف وخططه التعليمية؟')) return; P.goals.splice(gi, 1); }
      if (a === 'gup' && gi > 0) P.goals.splice(gi - 1, 0, P.goals.splice(gi, 1)[0]);
      if (a === 'gdn' && gi < P.goals.length - 1) P.goals.splice(gi + 1, 0, P.goals.splice(gi, 1)[0]);
      if (a === 'ldel') { if (!confirm('حذف هذه الخطة التعليمية؟')) return; P.goals[gi].lessons.splice(li, 1); }
      if (a === 'lup' && li > 0) { var L = P.goals[gi].lessons; L.splice(li - 1, 0, L.splice(li, 1)[0]); }
      if (a === 'ldn') { var L2 = P.goals[gi].lessons; if (li < L2.length - 1) L2.splice(li + 1, 0, L2.splice(li, 1)[0]); }
      if (a === 'ladd') { ST.open[gi + '-' + P.goals[gi].lessons.length] = true; }
      if (a === 'ladd') { var g = P.goals[gi], t = shortTopic(g.text), last = g.lessons[g.lessons.length - 1]; var nl = lessonObj(t, g.text, PROC_TPL(t, true)); nl.from = last ? last.to : P.start; nl.to = nl.from; g.lessons.push(nl); }
      if (a === 'aisug') {
        var note = (document.getElementById('ei-ainote') || {}).value || ''; ST.aiNote = note;
        if (note.trim().length < 6) { tst('✍️ اكتب ملاحظة أوضح عن الطالب'); return; }
        var sug = aiSuggest(k, note); ST.aiSug = sug;
        var have = {}; P.goals.forEach(function (g) { if (g.ref) have[g.ref] = 1; have['t:' + g.text] = 1; });
        ST.aiHTML = sug.length ? '<div class="ei-aiwrap"><div style="font-weight:800;color:#3F2E63;margin:8px 0 4px">أهداف مقترحة</div>' + sug.map(function (x, i) { var ref = x.it.lv + ':' + x.it.i, dup = x.tpl ? have['t:' + x.it.g.text] : have[ref]; return '<label class="ei-aiopt' + (dup ? ' dup' : '') + '"><input type="checkbox" data-ai="' + i + '"' + (dup ? ' disabled' : (i < 3 ? ' checked' : '')) + '> <span>' + esc(x.it.g.text) + (dup ? ' <small>(موجود في الخطة)</small>' : '') + '<br><small>' + esc(LEVELS[x.it.lv] || '') + ' · من ملاحظتك: «' + esc(x.need.slice(0, 50)) + '»</small></span></label>'; }).join('') +
          '<div style="display:flex;gap:8px;justify-content:space-between;align-items:center;margin-top:8px;flex-wrap:wrap"><small style="color:#6E5F82">المساعد يقترح فقط — القرار لك</small><button type="button" class="btn-sm btn-sm-primary" data-act="aiadd">➕ أضف المختار للخطة</button></div></div>'
          : '<div class="ei-note" style="margin-top:8px">ما لقيت أهدافاً مطابقة في مكتبة الخطط. جرّب تذكر المهارة بوضوح (قراءة، كتابة، الحروف، الجمل، الجمع، الطرح، الساعة…) أو أضف هدفاً جديداً بالأسفل.</div>';
        var box = document.getElementById('ei-aiout'); if (box) box.innerHTML = ST.aiHTML; return;
      }
      if (a === 'aiadd') {
        var picks = [].slice.call(h.querySelectorAll('#ei-aiout input[data-ai]:checked')).map(function (x) { return (ST.aiSug || [])[+x.dataset.ai]; }).filter(Boolean);
        if (!picks.length) { tst('اختر هدفاً واحداً على الأقل'); return; }
        picks.forEach(function (x) { var g = goalFromLib(x.it, x.need); if (x.tpl) { g.src = 'assist'; delete g.ref; } P.goals.push(g); });
        ST.aiHTML = ''; ST.aiNote = '';
        tst('✨ أُضيف ' + picks.length + ' هدف للخطة — اضغط «🔁 إعادة توزيع التواريخ» ثم «💾 حفظ الخطة»');
      }
      if (a === 'addlib') { var v = document.getElementById('ei-libsel').value.split(':'), it = libGoals(k).find(function (x) { return x.lv === v[0] && String(x.i) === v[1]; }); if (it) P.goals.push(goalFromLib(it, null)); tst('➕ أُضيف الهدف — اضغط «إعادة توزيع التواريخ»'); }
      if (a === 'addnew') { var ng = { text: 'أن ...', from: '', to: '', src: 'custom', needs: [], lessons: [lessonObj('', 'أن ...', PROC_TPL('المهارة', true))] }; P.goals.push(ng); }
      P.goals.forEach(function (g) { if (g.lessons.length) { g.from = g.lessons[0].from; g.to = g.lessons[g.lessons.length - 1].to; } });
      markDirty(); render();
    });
  }
  function tst(m) { if (typeof showToast === 'function') showToast(m); }
  // بيانات الطالب كما تظهر في صفحته (تُطبع صفحةً ثانية في الخطة)

  // ---------- صفحة بيانات الطالب (صفحة واحدة منسّقة) ----------
  var INFO_GROUPS = [
    { t: 'البيانات الشخصية', i: '👤', c: '#5B3FA0', f: ['رقم السجل المدني', 'تاريخ الميلاد', 'العمر', 'الجنسية', 'العنوان', 'جوال ولي الأمر'] },
    { t: 'البيانات التعليمية', i: '🎓', c: '#1C7ED6', f: ['الصف الدراسي', 'البرنامج', 'المستوى', 'المكان التربوي', 'العام الدراسي', 'تاريخ بدء البرنامج', 'تاريخ إنهاء البرنامج'] },
    { t: 'التشخيص والحالة', i: '🩺', c: '#E8590C', f: ['التشخيص', 'درجة الذكاء', 'الوضع الصحي', 'الوضع النفسي', 'الوضع الاجتماعي'] },
    { t: 'البيانات الأسرية', i: '🏠', c: '#2B8A3E', f: ['الترتيب بين إخوته', 'المستوى الاقتصادي', 'تعليم الأب', 'تعليم الأم'] }
  ];
  var INFO_CSS = '.ib{margin-top:4px}.ib-ttl{text-align:center;font-size:24px;font-weight:800;color:#222;margin:8px 0 12px}' +
    'table.ibt tbody.c1 tr.sec td{background:#9DC3E6}table.ibt tbody.c1 th{background:#BDD7EE}table.ibt tbody.c2 tr.sec td{background:#C5E0B3}table.ibt tbody.c2 th{background:#E2EFD9}table.ibt tbody.c3 tr.sec td{background:#FFD966}table.ibt tbody.c3 th{background:#FFF2CC}table.ibt tbody.c4 tr.sec td{background:#B4C6E7}table.ibt tbody.c4 th{background:#D9E2F3}' +
    'table.ibt{width:100%;border-collapse:collapse;table-layout:fixed;font-size:11pt}table.ibt th,table.ibt td{border:1.5px solid #222;padding:7px 9px;text-align:right;vertical-align:middle;line-height:1.6}' +
    'table.ibt th{background:#F8CBAD;font-weight:800;color:#222;-webkit-print-color-adjust:exact;print-color-adjust:exact}table.ibt td{font-weight:600;width:33%}' +
    'table.ibt tr.sec td{background:#F4B183;font-size:12pt;text-align:center;font-weight:800;color:#222;padding:6px;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
    '.ib-sg{display:flex;justify-content:space-between;margin-top:22px;font-weight:700;font-size:11pt}';
  function infoBlock(rows, opt) {
    opt = opt || {}; var m = {}; (rows || []).forEach(function (r) { m[r[0]] = r[1]; });
    var used = {}, clean = function (v) { return esc(String(v).replace(/^[^\u0600-\u06FF0-9]+\s*/, '')); };
    var groups = INFO_GROUPS.slice(); groups[0] = { t: 'البيانات الشخصية', f: ['اسم الطالب'].concat(INFO_GROUPS[0].f) };
    var parts = groups.map(function (g) {
      var rs = g.f.filter(function (k) { return m[k] != null && String(m[k]).trim() !== ''; }); rs.forEach(function (k) { used[k] = 1; }); return { t: g.t, rs: rs };
    });
    var extra = (rows || []).filter(function (r) { return !used[r[0]]; }).map(function (r) { return r[0]; });
    if (extra.length) parts.push({ t: 'بيانات أخرى', rs: extra });
    var body = parts.filter(function (x) { return x.rs.length; }).map(function (x, gi) {
      var out = '<tbody class="c' + gi + '"><tr class="sec"><td colspan="4">' + esc(x.t) + '</td></tr>', rs = x.rs.slice();
      if (rs[0] === 'اسم الطالب') { out += '<tr><th>اسم الطالب</th><td colspan="3">' + clean(m['اسم الطالب']) + '</td></tr>'; rs.shift(); }
      for (var i = 0; i < rs.length; i += 2) {
        var a = rs[i], b = rs[i + 1];
        out += '<tr><th>' + esc(a) + '</th>' + (b ? '<td>' + clean(m[a]) + '</td><th>' + esc(b) + '</th><td>' + clean(m[b]) + '</td>' : '<td colspan="3">' + clean(m[a]) + '</td>') + '</tr>';
      }
      return out + '</tbody>';
    }).join('');
    return '<div class="ib"><div class="ib-ttl">بيانات الطالب</div><table class="ibt"><colgroup><col style="width:18%"><col style="width:32%"><col style="width:18%"><col style="width:32%"></colgroup>' + body + '</table>' +
      (opt.teacher ? '<div class="ib-sg"><span>معلم البرنامج: ' + esc(opt.teacher) + '</span><span>التوقيع: ...................</span></div>' : '') + '</div>';
  }
  function infoRows(d, prog) {
    d = d || {};
    var H = function (v) { return /^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? hijri(v) : v; };
    var lv = { 1: 'المستوى الأول', 2: 'المستوى الثاني', 3: 'المستوى الثالث' }[String(d.level || '')];
    return [['اسم الطالب', d.name], ['رقم السجل المدني', d.id_full], ['الصف الدراسي', d.grade],
      ['البرنامج', (prog || d.program) === 'dumaj' ? 'برنامج الدمج الفكري' : 'برنامج يسير التعليمي'], ['المستوى', lv], ['جوال ولي الأمر', d.phone], ['العام الدراسي', '' + MK_YEAR + 'هـ'],
      ['تاريخ الميلاد', d.birthdate], ['الجنسية', d.nationality], ['العمر', d.age], ['العنوان', d.address], ['درجة الذكاء', d.iq], ['التشخيص', d.diagnosis],
      ['المكان التربوي', d.program_place], ['تاريخ بدء البرنامج', H('2026-08-30')], ['تاريخ إنهاء البرنامج', H('2027-07-01')],
      ['الوضع الصحي', d.status_health], ['الوضع النفسي', d.status_psych], ['الوضع الاجتماعي', d.status_social], ['الترتيب بين إخوته', d.sibling_order],
      ['المستوى الاقتصادي', d.economic_level], ['تعليم الأب', d.father_edu], ['تعليم الأم', d.mother_edu]]
      .filter(function (r) { return r[1] != null && String(r[1]).trim() !== ''; });
  }
  function studentInfo() {
    var c = CD() || {}, i = c.info || {}, d = c.data || {}, all = Object.assign({}, i, d);
    return { name: i.name || d.name || '', grade: i.grade || d.grade || '', rows: infoRows(all, c.program), data: d };
  }
  async function save(silentDel) {
    var d = currentDetail.data || {}, plans = clone(ST.D);
    var iep = clone(d.iep || {});
    Object.keys(SUBJ).forEach(function (k) { if (plans[k]) { plans[k].updatedAt = new Date().toISOString(); var at = assignedTeacher(); if (at) plans[k].assignedTeacher = at; iep[k] = toIEP(k, plans[k], (d.iep || {})[k]); } });
    var merged = await saveStudentData(currentDetail.program, currentDetail.pin, { iepPlan: plans, iep: iep });
    if (merged) {
      currentDetail.data = merged; ST.dirty = false; render();
      tst(silentDel ? '🗑️ تم حذف الخطة' : '✅ حُفظت الخطة، وظهرت أهدافها في «تقييم الأهداف» وصفحة ولي الأمر');
      try { if (typeof renderIEPEval === 'function') renderIEPEval(); } catch (e) {}
      try { document.dispatchEvent(new CustomEvent('eiep:saved')); } catch (e) {}
    } else tst('⚠️ تعذّر الحفظ، حاول مرة أخرى');
  }

  function mountTeacher(hostId) {
    var h = document.getElementById(hostId); if (!h) return;
    ST.host = h; ST.dirty = false;
    ST.D = clone((currentDetail.data && currentDetail.data.iepPlan) || {});
    setProg(currentDetail.program);
    if (isD()) { var mine = mySubjKeys(); ST.k = Object.keys(ST.D).filter(function (x) { return mine.indexOf(x) >= 0; })[0] || mine[0] || 'arabic'; }
    else ST.k = ST.D.arabic || !ST.D.math ? 'arabic' : 'math';
    if (!h.dataset.bound) { bind(h); h.dataset.bound = '1'; }
    render();
  }

  // ---------- الطباعة بنفس نموذج الخطة ----------
  function box(on) { return on ? '☑' : '☐'; }

  // ---------- الواجب المنزلي في الخطة المطبوعة: ورقة الأسبوع + رمز QR + سجل المتابعة + ملاحظة تلقائية ----------
  function qrSVG(text) {
    try { if (!window.qrcode) return ''; var q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 2, margin: 0, scalable: true }); } catch (e) { return ''; }
  }
  function parentLink() { return location.href.replace(/[^/]*$/, '') + (isD() ? 'dumaj-students.html#ws' : 'students.html#ws'); }
  var HWP = { paper: 'ورقي', app: 'إلكتروني', both: 'إلكتروني وورقي', hide: 'لا يظهر للطالب', class: 'تقييم في الفصل', '': 'تدريب اختياري' };
  function hwBlock(stu, P, k, l) {
    if ((isD() || P.prog === 'dumaj') && k !== 'arabic' && k !== 'math') { var g0 = P.goals.filter(function (g) { return g.lessons.indexOf(l) >= 0; })[0] || {}; return { hw: '<b>📖 الواجب:</b> حل أنشطة درس «' + esc(l.topic || '') + '» في كتاب الطالب والأنشطة' + (g0.page ? ' (صفحة ' + g0.page + ')' : '') + ' مع ولي الأمر.' + (l.hw ? '<div class="hn">📝 ' + esc(l.hw) + '</div>' : ''), notes: '<b>ملاحظات المعلم:</b><div class="hl2"></div><div class="hl2"></div>' + (l.notes ? '<div>' + esc(l.notes) + '</div>' : '') }; }
    var D = (stu && stu.data) || {}, today = todayISO();
    var W = planWeeks(P).filter(function (o) { return o.x.l === l; });
    if (!W.length) return { hw: esc(l.hw), notes: esc(l.notes) };
    var rows = W.map(function (o) {
      var m = hwOf(l, o.wi, o.nw), r = lastRes(D, k, l, o.wi), ws = HASWS(k) ? window.WS.forLesson(k, l, o.x.g, o.x.gi, o.x.li, o.wi, o.nw) : { title: l.topic };
      var st = r ? (m === 'class' ? '<span class="hk">✓ قُيّم</span>' : r.paper ? '<span class="hk">✓ سُلِّم</span>' : '<span class="hk">✓ حُلّ</span>') : m === 'class' ? ((o.to && today > o.to) ? '<span class="hx">✗ لم يُقيَّم</span>' : '<span class="hm">في الفصل</span>') : !isHw(m) ? '<span class="hm">—</span>' : (o.to && today > o.to) ? '<span class="hx">✗ لم يُحل</span>' : (o.from && today < o.from) ? '<span class="hm">لم يحن</span>' : '<span class="hw">⏳ لم يُحل</span>';
      return { o: o, m: m, r: r, ws: ws, st: st };
    });
    var modes = {}; rows.forEach(function (x) { modes[x.m || ''] = (modes[x.m || ''] || 0) + 1; });
    var anyA = rows.some(function (x) { return x.m === 'app' || x.m === 'both' || x.m === ''; }), anyP = rows.some(function (x) { return x.m === 'paper' || x.m === 'both'; });
    var qr = anyA ? qrSVG(parentLink()) : '';
    var chips = Object.keys(modes).filter(function (mm) { return mm !== 'class' && mm !== 'hide'; }).map(function (mm) { return '<span class="hc on">' + HWP[mm] + '</span>'; }).join('');
    var top = '<div class="hwt"><div style="flex:1"><b>📄 الواجب:</b> ورقة عمل أسبوعية في ' + esc(l.topic || '') +
      '<div style="margin-top:3px">' + chips + '</div>' +
      (anyA ? '<div class="hn">👨‍👩‍👦 لولي الأمر: امسح الرمز لفتح أوراق العمل وحلّها مع ابنك كل أسبوع، والنتيجة تصل للمعلم.</div>' : '') +
      (anyP ? '<div class="hn">الأوراق الورقية تُحلّ على الورقة وتُسلَّم للمعلم.</div>' : '') +
      (l.hw ? '<div class="hn">📝 ' + esc(l.hw) + '</div>' : '') + '</div>' +
      (qr ? '<div class="hq">' + qr + '<div>امسح للحل</div></div>' : '') + '</div>';
    var tbl = '<table class="ht"><tr><th>الأسبوع</th><th>الفترة</th><th>نوع الواجب</th><th>تم ✓</th></tr>' + rows.map(function (x) {
      return '<tr><td>' + (x.o.n ? x.o.n : '—') + (x.o.nw > 1 ? ' <span class="hm">(' + (x.o.wi + 1) + '/' + x.o.nw + ')</span>' : '') + '</td><td>' + hijri(x.o.from) + ' – ' + hijri(x.o.to) + '</td><td>' + HWP[x.m || ''] + '</td><td><span class="tk"></span></td></tr>';
    }).join('') + '</table><div class="hn" style="margin-top:4px">📊 درجات الواجبات ومتابعتها في «تقرير متابعة الواجبات» المنفصل.</div>';
    var notes = '<b>ملاحظات المعلم:</b>' + (l.notes ? '<div>' + esc(l.notes) + '</div>' : '') + '<div class="hl2"></div><div class="hl2"></div><div class="hl2"></div>';
    return { hw: top, notes: notes };
  }
  // ---------- تقرير متابعة الواجبات (صفحة منفصلة) ----------
  function hwReportHTML(stu, P, k, term) {
    var D = (stu && stu.data) || {}, today = todayISO(), base = (location.href.replace(/[^/]*$/, '')) + 'assets/plans/img/';
    var subj = SUBJ[k].name, lvl = LEVELS[P.level] || '';
    var W = planWeeks(P).filter(function (o) { return !term || o.term === term; }).map(function (o) {
      var l = o.x.l, m = hwOf(l, o.wi, o.nw), r = lastRes(D, k, l, o.wi), ws = HASWS(k) ? window.WS.forLesson(k, l, o.x.g, o.x.gi, o.x.li, o.wi, o.nw) : { title: l.topic };
      var due = o.to && today > o.to, cur = o.from <= today && today <= o.to, req = isHw(m) || m === 'class';
      var st = r ? 'done' : !req ? (m === 'hide' ? 'hid' : 'opt') : due ? 'miss' : cur ? 'now' : 'soon';
      return { o: o, l: l, g: o.x.g, gi: o.x.gi, m: m, r: r, ws: ws, st: st, due: due, req: req };
    });
    var reqW = W.filter(function (x) { return x.req && (x.due || x.r); }), doneW = W.filter(function (x) { return x.r; });
    var comp = reqW.length ? Math.round(reqW.filter(function (x) { return x.r; }).length / reqW.length * 100) : 0;
    var avg = doneW.length ? Math.round(doneW.reduce(function (a, x) { return a + (+x.r.pct || 0); }, 0) / doneW.length) : 0;
    var miss = W.filter(function (x) { return x.st === 'miss'; }).length;
    var lastD = doneW.length ? doneW.map(function (x) { return x.r.date; }).sort().pop() : '';
    var col = function (p) { return p >= 80 ? '#16A34A' : p >= 50 ? '#D97706' : '#DC2626'; };
    var STL = { done: ['✓ أُنجز', 'ok'], miss: ['✗ لم يُنجز', 'no'], now: ['⏳ هذا الأسبوع', 'nw'], soon: ['لم يحن', 'mu'], opt: ['تدريب اختياري', 'mu'], hid: ['غير ظاهر', 'mu'] };
    // رسم بياني بسيط: نسبة كل ورقة أُنجزت
    var chart = '';
    if (doneW.length) {
      var bw = Math.max(10, Math.min(34, Math.floor(620 / doneW.length) - 6)), gap = 6, wid = doneW.length * (bw + gap) + 40, hh = 150;
      chart = '<svg viewBox="0 0 ' + wid + ' ' + (hh + 34) + '" width="100%" height="' + (hh + 34) + '" style="direction:ltr">' +
        [0, 50, 80, 100].map(function (v) { var y = 10 + (100 - v) / 100 * hh; return '<line x1="30" x2="' + wid + '" y1="' + y + '" y2="' + y + '" stroke="' + (v === 80 ? '#16A34A' : '#E5E1EE') + '" stroke-dasharray="' + (v === 80 ? '4 3' : '0') + '"/><text x="0" y="' + (y + 4) + '" font-size="10" fill="#6B6480">' + v + '%</text>'; }).join('') +
        doneW.slice().reverse().map(function (x, i) { var p = +x.r.pct || 0, h = p / 100 * hh, X = 36 + i * (bw + gap); return '<rect x="' + X + '" y="' + (10 + hh - h) + '" width="' + bw + '" height="' + h + '" rx="3" fill="' + col(p) + '"/><text x="' + (X + bw / 2) + '" y="' + (hh + 26) + '" font-size="10" text-anchor="middle" fill="#6B6480">' + (x.o.n || '—') + '</text>'; }).join('') + '</svg>';
      chart = '<div class="rc"><div class="rct">📈 درجات الأوراق المنجزة حسب الأسبوع <span>(الخط الأخضر = محك الإتقان ٨٠٪)</span></div>' + chart + '</div>';
    }
    // تجميع حسب الهدف
    var goals = []; W.forEach(function (x) { var g = goals[x.gi] = goals[x.gi] || { g: x.g, gi: x.gi, rows: [] }; g.rows.push(x); });
    var body = goals.filter(Boolean).map(function (G) {
      var dn = G.rows.filter(function (x) { return x.r; }), ga = dn.length ? Math.round(dn.reduce(function (a, x) { return a + (+x.r.pct || 0); }, 0) / dn.length) : null;
      var gm = G.rows.filter(function (x) { return x.st === 'miss'; }).length;
      var note = ga == null ? 'لم تُنجز أوراق هذا الهدف بعد.' : ga >= 80 ? 'أداء متقن في أوراق هذا الهدف (متوسط ' + ga + '%).' : ga >= 50 ? 'أداء متوسط (' + ga + '%)، ويحتاج تدريباً إضافياً.' : 'يحتاج دعماً مكثفاً (' + ga + '%).';
      if (dn.length > 1) { var d1 = +dn[0].r.pct || 0, d2 = +dn[dn.length - 1].r.pct || 0; if (d2 - d1 >= 10) note += ' تحسّن من ' + d1 + '% إلى ' + d2 + '%.'; else if (d1 - d2 >= 10) note += ' تراجع من ' + d1 + '% إلى ' + d2 + '%.'; }
      if (gm) note += ' لم يُنجز ' + gm + ' من الأوراق المطلوبة.';
      return '<div class="rg"><div class="rgh"><span class="rgn">' + (G.gi + 1) + '</span><div style="flex:1">' + esc(G.g.text) + '</div>' + (ga != null ? '<span class="rgp" style="background:' + col(ga) + '">' + ga + '%</span>' : '') + '</div>' +
        '<table class="rt"><tr><th style="width:62px">الأسبوع</th><th>ورقة العمل</th><th style="width:96px">النوع</th><th style="width:96px">الحالة</th><th style="width:130px">الدرجة</th></tr>' + G.rows.map(function (x) {
          var p = x.r ? (+x.r.pct || 0) : null;
          return '<tr><td class="c">' + (x.o.n || '—') + '<div class="mu" style="font-size:9.5px">' + hijri(x.o.from) + '</div></td><td>' + esc(x.ws.title || x.l.topic) + (x.ws.assess ? ' <span class="as">تقييم</span>' : '') + '</td><td class="c">' + HWP[x.m || ''] + '</td>' +
            '<td class="c"><span class="st ' + STL[x.st][1] + '">' + STL[x.st][0] + '</span></td><td>' + (x.r ? '<div class="sb"><i style="width:' + p + '%;background:' + col(p) + '"></i></div><b>' + x.r.score + ' من ' + x.r.n + '</b> <span class="mu">(' + p + '%)' + (x.r.paper ? ' · ورقي' : ' · إلكتروني') + '</span>' : '<span class="mu">—</span>') + '</td></tr>';
        }).join('') + '</table><div class="rgn2">📝 ' + note + '</div></div>';
    }).join('');
    var termTxt = term === 1 ? 'الفصل الدراسي الأول' : term === 2 ? 'الفصل الدراسي الثاني' : 'الفصلان الدراسيان الأول والثاني';
    var css = '@page{size:A4;margin:10mm}*{box-sizing:border-box}body{margin:0;font-family:Cairo,Tahoma,Arial,sans-serif;color:#1F1A2E;direction:rtl;background:#ECE8F3;-webkit-print-color-adjust:exact;print-color-adjust:exact}' +
      '.tools{position:sticky;top:0;z-index:5;background:#2E2148;color:#fff;padding:10px 16px;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap}.tools button{font:800 .95rem Cairo,Tahoma,sans-serif;border:0;border-radius:10px;padding:8px 18px;cursor:pointer;background:#F2C66D;color:#2E2148}' +
      '.pg{width:190mm;margin:12px auto;background:#fff;padding:9mm;box-shadow:0 4px 18px rgba(0,0,0,.08)}' +
      '.hd{width:100%;border-collapse:collapse}.hd td{vertical-align:middle}.hr{font-weight:800;font-size:12px;line-height:1.55;text-align:center;width:36%}.hc{text-align:center}.hc img{height:84px}.hl{text-align:left;width:28%}' +
      '.tb{display:inline-block;padding:6px 14px;border-radius:999px;font-weight:900;font-size:12px;color:#fff;background:#6B4C9A}' +
      '.ttl{margin:10px 0 12px;padding:14px 18px;border-radius:14px;background:linear-gradient(135deg,#2F2350,#5B4596);color:#fff;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.ttl h1{margin:0;font-size:19px}.ttl div{font-size:12px;opacity:.9;line-height:1.8}' +
      '.kp{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px}.k{border:1px solid #E7E2F0;border-radius:12px;padding:9px 12px}.k small{display:block;color:#6B6480;font-weight:700;font-size:10.5px}.k b{font-size:19px;font-weight:900}' +
      '.rc{border:1px solid #E7E2F0;border-radius:12px;padding:10px 12px;margin-bottom:12px}.rct{font-weight:800;font-size:12px;color:#4C3A78;margin-bottom:4px}.rct span{font-weight:600;color:#6B6480;font-size:10.5px}' +
      '.rg{border:1px solid #E7E2F0;border-radius:12px;margin-bottom:10px;overflow:hidden}.rt tr,.rgh,.rgn2{break-inside:avoid}.kp,.rc,.ttl{break-inside:avoid}.rgh{display:flex;gap:10px;align-items:center;padding:9px 12px;background:#F6F3FC;font-weight:800;font-size:12px;line-height:1.7}' +
      '.rgn{width:24px;height:24px;border-radius:7px;background:#4C3A78;color:#fff;display:flex;align-items:center;justify-content:center;flex:none;font-size:12px}.rgp{color:#fff;border-radius:20px;padding:1px 10px;font-size:11px}' +
      'table.rt{width:100%;border-collapse:collapse;font-size:11px}.rt th{background:#FBFAFD;color:#6B6480;font-weight:800;padding:6px 8px;border-bottom:1px solid #E7E2F0;text-align:right}.rt td{padding:6px 8px;border-bottom:1px solid #F0EDF6;vertical-align:middle;line-height:1.6}.rt .c{text-align:center}' +
      '.st{font-weight:800;font-size:10.5px;border-radius:20px;padding:1px 8px;white-space:nowrap}.st.ok{background:#E8F7EE;color:#11612F}.st.no{background:#FDECEC;color:#B91C1C}.st.nw{background:#FEF5E7;color:#92400E}.st.mu{color:#8A8399}' +
      '.mu{color:#8A8399}.as{background:#EDE9FE;color:#5B21B6;border-radius:6px;padding:0 6px;font-size:10px;font-weight:800}.sb{height:6px;background:#F0EDF6;border-radius:6px;overflow:hidden;margin-bottom:2px}.sb i{display:block;height:100%}' +
      '.rgn2{padding:7px 12px;font-size:11px;color:#4C3A78;background:#FCFBFE;font-weight:700}' +
      '.sg{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:16px;font-size:12px;font-weight:800}.sg div{border-top:1.5px dashed #999;padding-top:6px}' +
      '@media print{body{background:#fff}.tools{display:none}.pg{margin:0;box-shadow:none;width:auto;padding:0}}';
    var head = '<table class="hd"><tr><td class="hr">المملكة العربية السعودية<br>وزارة التعليم<br>الإدارة العامة للتعليم بمحافظة جدة<br>الشؤون التعليمية / إدارة تنمية القدرات<br>قسم ذوي الإعاقة — مدرسة مكة المكرمة المتوسطة<br>برنامج يسير التعليمي</td><td class="hc"><img src="' + base + 'moe.jpg" alt="وزارة التعليم"></td><td class="hl"><span class="tb">' + termTxt + '</span></td></tr></table>';
    var kp = '<div class="kp"><div class="k"><small>نسبة إنجاز الواجبات</small><b style="color:' + col(comp) + '">' + comp + '%</b></div><div class="k"><small>متوسط الدرجات</small><b style="color:' + (doneW.length ? col(avg) : '#8A8399') + '">' + (doneW.length ? avg + '%' : '—') + '</b></div>' +
      '<div class="k"><small>أوراق أُنجزت</small><b>' + doneW.length + ' <span class="mu" style="font-size:12px">من ' + W.filter(function (x) { return x.req; }).length + ' مطلوبة</span></b></div><div class="k"><small>لم يُنجز بعد انتهاء موعده</small><b style="color:' + (miss ? '#DC2626' : '#16A34A') + '">' + miss + '</b></div></div>';
    return '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير متابعة الواجبات — ' + esc(subj) + ' — ' + esc(stu.name) + '</title><link rel="stylesheet" href="' + new URL('assets/css/fonts.css?v=20270102', location.href).href + '"><style>' + css + '</style></head><body>' +
      '<div class="tools"><span>تقرير متابعة الواجبات — ' + esc(subj) + '</span><button onclick="window.print()">🖨️ طباعة / حفظ PDF</button></div><div class="pg">' + head +
      '<div class="ttl"><h1>📊 تقرير متابعة الواجبات وأوراق العمل</h1><div><b>' + esc(stu.name || '') + '</b>' + (stu.grade ? ' · ' + esc(stu.grade) : '') + '<br>' + esc(subj) + ' · ' + esc(lvl) + ' · حتى تاريخ ' + hijri(today) + (lastD ? ' · آخر إنجاز ' + hijri(lastD.slice(0, 10)) : '') + '</div></div>' +
      kp + chart + (body || '<div class="rgn2">لا توجد أوراق عمل في هذه الفترة.</div>') +
      '<div class="sg"><div>معلم البرنامج: ' + esc(P.sign && P.sign.teacher || '') + '</div><div>اطلاع ولي الأمر: ...................</div></div></div></body></html>';
  }
  function printHwReport(stu, P, k, term) {
    var w = window.open('', '_blank'); if (!w) { tst('⚠️ اسمح بالنوافذ المنبثقة لعرض التقرير'); return; }
    w.document.open(); w.document.write(hwReportHTML(stu, P, k, term)); w.document.close();
  }
  function printHTML(stu, P, k) {
    var base = (location.href.replace(/[^/]*$/, '')) + 'assets/plans/img/';
    var subj = SUBJ[k].name, lvl = LEVELS[P.level] || '';
    var head = '<table class="hd"><tr><td class="hr">المملكة العربية السعودية<br>وزارة التعليم<br>الإدارة العامة للتعليم بمحافظة جدة<br>الشؤون التعليمية / إدارة تنمية القدرات<br>قسم ذوي الإعاقة<br>مدرسة مكة المكرمة المتوسطة<br>' + (isD() || P.prog === 'dumaj' ? 'برنامج الدمج الفكري' : 'برنامج يسير التعليمي') + '</td><td class="hc"><img src="' + base + 'moe.jpg" alt="وزارة التعليم"></td><td class="hl">@@TB@@</td></tr></table>';
    var TB = function (t) { return t === 1 ? '<span class="tb t1">الفصل الدراسي الأول</span>' : t === 2 ? '<span class="tb t2">الفصل الدراسي الثاني</span>' : '<span class="tb t0">الفصلان الدراسيان<br>الأول والثاني</span>'; };
    var H = function (t) { return head.replace('@@TB@@', TB(t)); };
    var pt = P.terms === '1' ? 1 : P.terms === '2' ? 2 : 0;
    var cover = '<section class="pg cover">' + H(pt) + '<h1>الخطة التربوية الفردية</h1><h2>' + subj + '</h2><h3>( ' + (isD() || P.prog === 'dumaj' ? 'برنامج الدمج الفكري' : 'برنامج يسير التعليمي') + ' )</h3><p class="sem">' + esc(P.semester) + '</p><p class="lv">' + lvl + '</p>' +
      (stu.name ? '<table class="stu"><tr><th>اسم الطالب</th><td>' + esc(stu.name) + '</td><th>الصف</th><td>' + esc(stu.grade) + '</td></tr></table>' : '') +
      (k === 'arabic' ? '<img class="art" src="' + base + 'abt.png" alt="">' : k !== 'math' ? '<div class="art num" style="font-size:90px">' + SUBJ[k].icon + '</div>' : '<div class="art num"><span style="color:#E8590C">١</span> <span style="color:#2F9E44">٢</span> <span style="color:#1C7ED6">٣</span></div>') + '</section>';
    var info = (stu.rows && stu.rows.length) ? '<section class="pg">' + H(pt) + infoBlock(stu.rows) + '</section>' : '';
    var prog = '<section class="pg">' + H(pt) + '<h2 class="pt">البرنامج التربوي الفردي لمادة ( <span>' + subj + '</span> )</h2><p class="sem2">' + esc(P.semester) + '</p><p class="lv">' + lvl + '</p>' +
      '<table class="g lg"><tr><th rowspan="2" class="n">الرقم</th><th rowspan="2">الأهداف بعيدة المدى</th><th colspan="2">الفترة الزمنية لتحقيق الهدف</th></tr><tr><th class="d">من</th><th class="d">إلى</th></tr>' +
      '<tr><td class="n">1</td><td>' + esc((P.long || {}).text) + '</td><td class="d">' + hijri(P.start) + '</td><td class="d">' + hijri(P.end) + '</td></tr></table>' +
      '<table class="g sg"><tr><th rowspan="2" class="n">الرقم</th><th rowspan="2">الأهداف قصيرة المدى</th><th rowspan="2" class="d">الفصل الدراسي</th><th colspan="2">الفترة الزمنية لتحقيق الهدف</th></tr><tr><th class="d">من</th><th class="d">إلى</th></tr>' +
      P.goals.map(function (g, i) { var tn = g.term || termNo(g.from), prev = i ? (P.goals[i - 1].term || termNo(P.goals[i - 1].from)) : 0; return (tn && tn !== prev ? '<tr><td colspan="5" style="background:' + (tn === 1 ? '#E0F2FE;color:#075985' : '#FCE7F3;color:#9D174D') + ';font-weight:900;text-align:center">' + (tn === 1 ? 'الفصل الدراسي الأول' : 'الفصل الدراسي الثاني') + '</td></tr>' : '') + '<tr><td class="n">' + (i + 1) + '</td><td>' + esc(g.text) + '</td><td class="d">' + (tn === 1 ? 'الأول' : tn === 2 ? 'الثاني' : '—') + '</td><td class="d">' + hijri(g.from) + '</td><td class="d">' + hijri(g.to) + '</td></tr>'; }).join('') + '</table></section>';
    var les = '';
    P.goals.forEach(function (g) {
      g.lessons.forEach(function (l) {
        les += '<section class="pg">' + H(termNo(l.from) || g.term || 0) + '<h2 class="tt">الخطـــة التعـليـمـيــة</h2>' +
          '<table class="l"><tr><th class="k">المادة</th><td class="sb">' + subj + '</td><th class="k2">الموضوع</th><td class="tp">' + esc(l.topic) + '</td></tr>' +
          '<tr><th class="k">الهدف قصير المدى</th><td colspan="3">' + esc(g.text) + '</td></tr>' +
          '<tr><th class="k">المدة</th><td colspan="3">من: <b>' + hijri(l.from) + '</b> &nbsp;&nbsp; إلى: <b>' + hijri(l.to) + '</b></td></tr></table>' +
          '<table class="l gr"><tr><th>الأهداف السلوكية (التدريسية)</th><th style="width:38%">التقييم</th></tr><tr><td>' + esc(l.beh) + '</td><td class="cb">' + EVALS.map(function (x) { return box(l.eval === x) + ' ' + x; }).join(' &nbsp; ') + '</td></tr></table>' +
          '<table class="l or"><tr><th>العرض</th><th style="width:19%">طرق التدريس</th></tr><tr><td class="proc">' + esc(l.proc).replace(/\n/g, '<br>') + '</td><td class="cbv">' + METHODS.map(function (x) { return box((l.methods || []).indexOf(x) >= 0) + ' ' + x; }).join('<br>') + '</td></tr></table>' +
          '<table class="l yl"><tr><th>الوسائل التعليمية</th><th>أساليب التعزيز</th><th>أساليب التقييم</th><th>التقويم النهائي للأهداف</th></tr><tr>' +
          '<td class="cbv">' + AIDS.map(function (x) { return box((l.aids || []).indexOf(x) >= 0) + ' ' + x; }).join('<br>') + '</td>' +
          '<td class="cbv">' + REINF.map(function (x) { return box((l.reinf || []).indexOf(x) >= 0) + ' ' + x; }).join('<br>') + '</td>' +
          '<td class="cbv">' + ASSESS.map(function (x) { return box((l.assess || []).indexOf(x) >= 0) + ' ' + x; }).join('<br>') + '</td>' +
          '<td class="cbv">' + FINALS.map(function (x) { return box(l.final === x) + ' ' + x; }).join(' &nbsp; ') + '<br>ملاحظات: ' + esc(l.finalNote) + '</td></tr></table>' +
          (function () { var hb = hwBlock(stu, P, k, l); return '<table class="l bl"><tr><th style="width:56%">الواجب المنزلي</th><th>الملاحظات</th></tr><tr><td class="tall hwc">' + hb.hw + '</td><td class="tall hwc">' + hb.notes + '</td></tr></table>'; })() +
          sigTable(P, k) + '</section>';
      });
    });
    var FB = location.href.replace(/[^/]*$/, '') + 'assets/fonts/';
    var FF = ['400', '700', '800', '900'].map(function (w) { return "@font-face{font-family:'Cairo';font-weight:" + w + ";font-display:block;src:url(" + FB + 'cairo-arabic-' + w + "-normal.woff2) format('woff2');unicode-range:U+0600-06FF,U+0750-077F,U+08A0-08FF,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC}@font-face{font-family:'Cairo';font-weight:" + w + ";font-display:block;src:url(" + FB + 'cairo-latin-' + w + "-normal.woff2) format('woff2');unicode-range:U+0000-00FF,U+2000-206F}"; }).join('');
    var cssP = FF + '@page{size:A4;margin:5mm}*{box-sizing:border-box}body{margin:0;font-family:Cairo,Tahoma,Arial,sans-serif;color:#111;direction:rtl;background:#ECE8F3}' +
      '.tools{position:sticky;top:0;z-index:5;background:#2E2148;color:#fff;padding:10px 16px;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap}.tools button{font:800 .95rem Cairo,Tahoma,sans-serif;border:0;border-radius:10px;padding:9px 18px;cursor:pointer;background:#E8C77A;color:#2E2148}' +
      '.pg{width:200mm;min-height:285mm;margin:12px auto;background:#fff;padding:3mm 4mm;overflow:hidden;border:2px dashed ' + ((isD() || P.prog === 'dumaj') ? '#4DABF7' : '#E8A55A') + ';page-break-after:always;break-after:page;position:relative}' +
      '.hd{width:100%;border-collapse:collapse;margin-bottom:6px}.hd td{vertical-align:middle;border:0}.hr{font-weight:800;font-size:12.5px;line-height:1.55;text-align:center;width:36%}.hc{text-align:center}.hc img{height:84px}.hl{text-align:left;width:28%;vertical-align:top!important}.tb{display:inline-block;padding:6px 14px;border-radius:999px;font-weight:900;font-size:12.5px;color:#fff;line-height:1.5;text-align:center;-webkit-print-color-adjust:exact;print-color-adjust:exact}.tb.t1{background:#0284C7}.tb.t2{background:#DB2777}.tb.t0{background:#6B4C9A}' +
      '.cover h1{text-align:center;color:#E8590C;font-size:40px;margin:60px 0 6px}.cover h2{text-align:center;color:#1C7ED6;font-size:32px;margin:6px 0}.cover h3{text-align:center;font-size:24px;margin:6px 0}.sem{text-align:center;font-size:20px;font-weight:800}.lv{text-align:center;color:#D4A017;font-weight:900;font-size:18px;margin:6px 0 14px}' +
      INFO_CSS +
      '.stu{margin:18px auto;border-collapse:collapse;font-size:15px}.stu th,.stu td{border:1.5px solid #333;padding:6px 14px}.stu th{background:#F3EEFB}.art{display:block;margin:40px auto 0;width:260px}.art.num{text-align:center;font-size:96px;font-weight:900;width:auto}' +
      '.pt{text-align:center;font-size:24px;margin:10px 0 2px}.pt span{color:#1C7ED6}.sem2{text-align:center;font-weight:800;margin:2px 0}.tt{text-align:center;font-size:24px;letter-spacing:2px;margin:6px 0 8px}' +
      'table.g,table.l{width:100%;border-collapse:collapse;margin:8px 0;font-size:13px}table.g th,table.g td,table.l th,table.l td{border:1.5px solid #222;padding:5px 7px;vertical-align:top;line-height:1.7}' +
      '.lg th{background:#F4B183}.sg th{background:#9DC3E6}.g .n{width:40px;text-align:center;font-weight:800}.g td.n{background:#F8CBAD}.sg td.n{background:#BDD7EE}.g .d{width:88px;text-align:center;font-size:12px}.g td{font-weight:700}' +
      '.l .k{background:#F2DCDB;width:16%}.l .k2{background:#F2DCDB;width:11%}.l .sb{color:#1C7ED6;font-weight:800;text-align:center;width:22%}.l .tp{color:#C00000;font-weight:800}' +
      '.gr th{background:#C5E0B3}.or th{background:#F8CBAD}.yl th{background:#FFD966}.bl th{background:#B4C6E7}.sig th{background:#A9D08E;width:16%}.sig .s{background:#FFC000;width:9%}.sig .sv{width:18%}' +
      '.cb{font-weight:700}.cbv{font-size:12px;font-weight:700;line-height:1.9}.proc{font-size:12.5px;line-height:1.9}.tall{height:60px}' +
      '.hwc{font-size:11.5px;line-height:1.7}.hwt{display:flex;gap:8px;align-items:flex-start}.hc{display:inline-block;border:1.2px solid #222;border-radius:4px;padding:0 6px;margin-left:5px;font-weight:700;font-size:11px}.hc.on{background:#FFD966}' +
      '.hn{color:#444;font-size:10.5px;margin-top:3px}.hq{text-align:center;font-size:9.5px;color:#444;flex:none}.hq svg{width:72px;height:72px;display:block;border:1.5px solid #222;padding:3px;background:#fff}' +
      'table.ht{width:100%;border-collapse:collapse;margin-top:6px}table.ht th,table.ht td{border:1px solid #888!important;padding:2px 5px!important;font-size:10.5px;text-align:center;line-height:1.5!important}table.ht th{background:#F2F2F2!important}' +
      '.tk{display:inline-block;width:13px;height:13px;border:1.3px solid #222;border-radius:2px;vertical-align:middle}.hk{color:#11612F;font-weight:800}.hw{color:#92400E;font-weight:800}.hx{color:#B91C1C;font-weight:800}.hm{color:#777}.hl2{border-bottom:1px dotted #777;height:18px}' +
      '@media print{body{background:#fff}.tools{display:none}.pg{margin:0;width:auto;min-height:285mm;padding:3mm 4mm}.hc img{height:64px}.tall{height:42px}table.g,table.l{margin:5px 0}table.g th,table.g td,table.l th,table.l td{padding:4px 6px;line-height:1.55}.proc,.cbv{line-height:1.6}.hwc{line-height:1.5}.hr{font-size:11.5px;line-height:1.45}.tt{margin:2px 0 4px}}';
    return '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>الخطة التربوية الفردية — ' + esc(subj) + ' — ' + esc(stu.name) + '</title><link rel="stylesheet" href="' + new URL('assets/css/fonts.css?v=20270102', location.href).href + '"><style>' + cssP + '</style></head><body>' +
      '<div class="tools"><span>الخطة التربوية الفردية — ' + esc(subj) + (stu.name ? ' — ' + esc(stu.name) : '') + '</span><button onclick="window.print()">🖨️ طباعة / حفظ PDF</button></div>' + cover + info + prog + les + '<script>(function(){var MM=96/25.4,H=285*MM;function fit(){document.querySelectorAll(".pg").forEach(function(p){var k=[].slice.call(p.children);k.forEach(function(c){c.style.zoom="";});var fl=[].slice.call(p.querySelectorAll(".proc,.tall"));fl.forEach(function(e){e.style.height="";});[].slice.call(p.querySelectorAll("table.l,table.g")).forEach(function(t){t.style.marginTop="";});p.style.minHeight="0";var h=p.scrollHeight;p.style.minHeight="";if(h>H+2){var z=Math.max(.7,(H-6)/h).toFixed(3);k.forEach(function(c){c.style.zoom=z;});}else if(H-h>24){var gap=H-h-12,tb=[].slice.call(p.querySelectorAll("table.l,table.g"));tb.forEach(function(t){t.style.marginTop="";});var used=0;if(fl.length){var g=Math.min(120,gap*0.55/fl.length);fl.forEach(function(e){e.style.height=(e.offsetHeight+g)+"px";});used=g*fl.length;}var rest=gap-used;if(tb.length&&rest>0){var m=Math.min(44,rest/tb.length);tb.forEach(function(t){t.style.marginTop=(6+m)+"px";});}}});}if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);window.addEventListener("load",fit);setTimeout(fit,600);})();<\/script></body></html>';
  }
  // خانات التوقيع: توقيع كل من اعتمد الخطة يظهر في خانته مع اسمه وتاريخ اعتماده
  function sigTable(P, k) {
    // التواقيع: معلم المادة ← وكيل الشؤون التعليمية (الاعتماد النهائي) ← مدير المدرسة (اطلاع)
    // إذا فوّض المدير الاعتماد لنفسه، أو كان الاعتماد قديماً بلا صفة، يكون توقيع المدير هو الاعتماد النهائي
    var A = (ST.appr && ST.appr.plans && ST.appr.plans[k]) || {}, fr = (ST.appr && ST.appr.finalRole) || 'deputy';
    var cell = function (x, note) { return x ? (x.sig ? '<img src="' + esc(x.sig) + '" alt="التوقيع" style="max-height:34px;max-width:150px;display:block;margin:0 auto">' : '') + '<div style="font-size:7.5pt;color:#555;text-align:center">' + (note ? note + ' · ' : '') + esc(hijri(String(x.at || '').slice(0, 10))) + '</div>' : ''; };
    var nm = function (x, def) { return esc(x ? String(x.name || '').replace(/ \(الدعم الفني\)$/, '') : def || ''); };
    var row = function (lbl, name, x, note) { return '<tr><th>' + lbl + '</th><td>' + name + '</td><th class="s">التوقيع</th><td class="sv">' + cell(x, note) + '</td></tr>'; };
    var SG = P.sign || {};
    var fin = A.final, finByPrincipal = fin ? (fin.role || 'principal') === 'principal' : fr === 'principal';
    var dep = finByPrincipal ? null : fin, pri = finByPrincipal ? fin : A.ack;
    return '<table class="l sig">' +
      row('معلم المادة', nm(A.teacher, SG.teacher), A.teacher) +
      row('وكيل الشؤون التعليمية', nm(dep, SIGN_DEF.deputy), dep, dep ? 'اعتماد' : '') +
      row('مدير المدرسة', nm(pri, SG.principal || SIGN_DEF.principal), pri, pri ? (finByPrincipal ? 'اعتماد' : 'اطلاع') : '') +
      '</table>';
  }
  function printPlan(stu, P, k) {
    var w = window.open('', '_blank');
    if (!w) { tst('⚠️ اسمح بالنوافذ المنبثقة لعرض الخطة'); return; }
    var pin = (stu && stu.pin) || (stu && stu.data && stu.data.pin) || ((CD() || {}).pin), prog = P.prog || (isD() ? 'dumaj' : 'yaseer');
    var go = function (A) { ST.appr = A || null; w.document.open(); w.document.write(printHTML(stu, P, k)); w.document.close(); ST.appr = null; };
    if (window.MAAK && pin) { try { w.document.write('<p style="font-family:Tahoma;text-align:center;margin-top:60px">⏳ جارٍ تجهيز الخطة...</p>'); } catch (e) {} MAAK.json('iep_state', { prog: prog, pin: String(pin) }).then(go, function () { go(null); }); }
    else go(null);
  }

  // ---------- عرض ولي الأمر (للاطلاع فقط) ----------
  function parentHTML(data) {
    setProg(data && data.program);
    var plans = (data && data.iepPlan) || {}, ks = Object.keys(SUBJ).filter(function (k) { return plans[k] && plans[k].goals && plans[k].goals.length; });
    if (!ks.length) return '';
    window.__EIEP_P = { plans: plans, stu: { name: data.name || '', grade: data.grade || '', rows: infoRows(data.info || data, data.program), data: data } };
    return '<div class="pdf-section" id="eiep-parent" style="margin-bottom:16px"><div class="pdf-section-title">📘 الخطة التربوية الفردية الإلكترونية</div>' +
      ks.map(function (k) {
        var P = plans[k];
        return '<div style="border:1px solid #E6DDF3;border-radius:12px;padding:12px 14px;margin-top:10px;background:#fff">' +
          '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between"><b style="color:#3F2E63">' + SUBJ[k].icon + ' ' + SUBJ[k].name + ' — ' + (LEVELS[P.level] || '') + '</b><span style="font-size:.78rem;color:#7A5410;background:#FFF5DB;border-radius:8px;padding:2px 8px;font-weight:700">' + hijri(P.start) + ' ← ' + hijri(P.end) + '</span></div>' +
          '<div style="font-size:.86rem;margin:8px 0;line-height:1.9"><b>الهدف بعيد المدى:</b> ' + esc((P.long || {}).text) + '</div>' +
          '<ol style="margin:0;padding-inline-start:20px;font-size:.86rem;line-height:1.9">' + P.goals.map(function (g) { return '<li>' + esc(g.text) + ' <span style="color:#7A5410;font-size:.76rem">(' + hijri(g.from) + ' ← ' + hijri(g.to) + ')</span></li>'; }).join('') + '</ol>' +
          '<button type="button" class="btn-pdf btn-pdf-primary" style="margin-top:10px;border:0;cursor:pointer;font-family:inherit" onclick="EIEP.printParent(\'' + k + '\')">📄 عرض الخطة كاملة / طباعة</button></div>';
      }).join('') + '</div>';
  }

  // ---------- أوراق العمل في صفحة ولي الأمر (للتدريب في البيت) ----------
  var PW = { k: null, t: 0, s: null, pin: '', host: null };
  function todayISO() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function renderParentWS(hostId, stu, pin, prog) {
    var host = document.getElementById(hostId); if (!host) return; css();
    if (prog) PW.prog = prog; setProg(PW.prog || 'yaseer');
    if (stu) { PW.s = stu; PW.pin = String(pin || stu.pin || ''); }
    PW.host = host; var st = PW.s || {}, plans = st.iepPlan || {};
    var ks = Object.keys(SUBJ).filter(function (k) { return plans[k] && plans[k].goals && plans[k].goals.length && HASWS(k); });
    if (!window.WS || !ks.length) { host.innerHTML = '<div class="ei-note" style="margin:16px">📝 لا توجد أوراق عمل بعد. ستظهر هنا بعد أن يبني المعلم الخطة التربوية الفردية الإلكترونية للطالب.</div>'; return; }
    if (ks.indexOf(PW.k) < 0) PW.k = ks[0];
    var today = todayISO();
    if (!PW.t) { var ct = window.SCHOOL_CAL && SCHOOL_CAL.termOf(today); PW.t = ct ? ct.n : (today > '2027-01-07' ? 2 : 1); }
    var k = PW.k, P = plans[k], T = PW.t, A = window.WS.arDigits, TN = T === 1 ? 'الفصل الأول' : 'الفصل الثاني';
    var vis = function (o) { var mm = hwOf(o.lesson, o.wi, o.nw); return mm !== 'hide' && mm !== 'class'; };
    var allV = wsList(k, P, 0).filter(vis), cnt = { 1: 0, 2: 0 }; allV.forEach(function (o) { cnt[o.term || 1]++; });
    var list = allV.filter(function (o) { return (o.term || 1) === T; });
    var btns = function (o, m) { return (m !== 'app' ? '<button type="button" class="btn-sm btn-sm-outline" data-pa="print" data-g="' + o.gi + '" data-l="' + o.li + '" data-w="' + o.wi + '">🖨️ طباعة</button>' : '') + (m !== 'paper' ? '<button type="button" class="btn-sm btn-sm-primary" data-pa="app" data-g="' + o.gi + '" data-l="' + o.li + '" data-w="' + o.wi + '">📱 حلّ مع ابني</button>' : ''); };
    var card = function (o, hi) {
      var r = lastRes(st, k, o.lesson, o.wi), m = hwOf(o.lesson, o.wi, o.nw);
      return '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:10px 0;border-top:1px dashed #E6DDF3">' +
        '<div style="flex:1;min-width:200px"><div style="font-size:.74rem;font-weight:800;color:' + (T === 1 ? '#075985' : '#9D174D') + '">' + (o.n ? 'الأسبوع ' + A(o.n) + ' · ' : '') + hijri(o.date) + ' ← ' + hijri(o.to) + '</div>' +
        '<b style="color:#3F2E63">📄 ' + esc(A(o.ws.title)) + '</b> ' + resChip(r) + (r && m !== 'paper' ? ' <span class="ei-chip ok">✓ تم الحل</span>' : '') +
        '<div style="font-size:.74rem;color:#6E5F82;margin-top:2px">🎯 الهدف ' + A(o.gi + 1) + ': ' + esc(o.goal.text.slice(0, 80)) + (isHw(m) ? ' · <b style="color:#92400E">🏠 واجب ' + HWL[m] + '</b>' : ' · تدريب اختياري') + '</div>' +
        (o.lesson.hw ? '<div style="font-size:.8rem;color:#5E4A16;margin-top:3px">📝 ' + esc(o.lesson.hw) + '</div>' : '') + '</div>' + btns(o, isHw(m) ? m : 'both') + '</div>';
    };
    var S = { now: [], late: [], next: [], done: [], past: [] };
    list.forEach(function (o) {
      var r = lastRes(st, k, o.lesson, o.wi), m = hwOf(o.lesson, o.wi, o.nw);
      if (o.date && o.to && today >= o.date && today <= o.to) S.now.push(o);
      else if (o.date && o.date > today) S.next.push(o);
      else if (r) S.done.push(o);
      else if (isHw(m)) S.late.push(o);
      else S.past.push(o);
    });
    var sec = function (arr, title, color, open) {
      if (!arr.length) return '';
      return '<details class="ei-box ei-gsec"' + (open ? ' open' : '') + ' style="border-color:' + color + '"><summary>' + title + ' (' + A(arr.length) + ')</summary>' + arr.map(function (o) { return card(o); }).join('') + '</details>';
    };
    var h = '<div style="padding:16px">' +
      '<div class="ei-note">📝 <b>أوراق العمل للتدريب في البيت.</b> لكل أسبوع دراسي ورقة مرتبطة بهدف من خطة ابنك. اطبعها وحلّها معه، أو حلّها إلكترونياً على الجوال وتصل النتيجة للمعلم مباشرة.</div>' +
      '<div class="ei-bar">' + ks.map(function (x) { return '<button type="button" class="ei-sub' + (x === k ? ' on' : '') + '" data-pk="' + x + '">' + SUBJ[x].icon + ' ' + SUBJ[x].name + '</button>'; }).join('') + '</div>' +
      termTabs(T, { 1: A(cnt[1]), 2: A(cnt[2]) }, 'data-pt') +
      '<div class="ei-th t' + T + '"><b>' + (T === 1 ? '🍂 الفصل الدراسي الأول' : '🌱 الفصل الدراسي الثاني') + '</b><span style="font-size:.8rem;font-weight:700">' + termRange(T) + '</span>' +
      '<span class="ei-chip">📄 ' + A(list.length) + ' ورقة</span><span class="ei-chip">✅ ' + A(S.done.length) + ' تم حلها</span>' + (S.late.length ? '<span class="ei-chip" style="color:#B42318">⏰ ' + A(S.late.length) + ' لم تُحل</span>' : '') + '</div>' +
      '<div class="ei-bar"><button type="button" class="btn-sm btn-sm-outline" onclick="EIEP.printHwParent(\'' + k + '\',' + T + ')">📊 تقرير متابعة واجبات ' + TN + '</button>' + (list.length ? '<button type="button" class="btn-sm btn-sm-primary" data-pa="all">🖨️ طباعة أوراق ' + TN + ' كاملة (' + A(list.length) + ')</button>' : '') + '</div>';
    if (!list.length) h += '<div class="ei-note">لا توجد أوراق عمل في ' + (T === 1 ? 'الفصل الدراسي الأول' : 'الفصل الدراسي الثاني') + ' لهذه المادة.</div>';
    h += sec(S.now, '📍 ورقة هذا الأسبوع', '#F59E0B', true) +
      sec(S.late, '⏰ واجبات لم تُحل بعد', '#FCA5A5', true) +
      sec(S.next, '🔜 الأوراق القادمة', '#E6DDF3', !S.now.length && !S.late.length) +
      sec(S.done, '✅ أوراق تم حلها', '#BBF7D0', false) +
      sec(S.past, '📚 أوراق سابقة للتدريب', '#E6DDF3', false);
    host.innerHTML = window.WS.arHTML(h + '</div>');
    if (!host._ws) {
      host._ws = true;
      host.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        if (b.dataset.pk) { PW.k = b.dataset.pk; renderParentWS(PW.host.id); return; }
        if (b.dataset.pt) { PW.t = +b.dataset.pt; renderParentWS(PW.host.id); return; }
        var a = b.dataset.pa; if (!a) return;
        var st2 = PW.s, P2 = st2.iepPlan[PW.k], M = wsMeta({ name: st2.name, grade: st2.grade }, P2);
        if (a === 'all') { window.WS.printSheets(wsList(PW.k, P2, PW.t).filter(function (o) { var mm = hwOf(o.lesson, o.wi, o.nw); return mm !== 'hide' && mm !== 'class'; }), M, 'أوراق عمل ' + (PW.t === 1 ? 'الفصل الدراسي الأول' : 'الفصل الدراسي الثاني') + ' — ' + SUBJ[PW.k].name); return; }
        var gi = +b.dataset.g, li = +b.dataset.l, wi = +b.dataset.w || 0, o = wsList(PW.k, P2, 0, gi + '-' + li + '-' + wi)[0]; if (!o) return;
        if (a === 'print') { window.WS.printSheets([o], M, 'ورقة عمل — ' + SUBJ[PW.k].name); return; }
        if (a === 'app') window.WS.runApp(o.ws, { goal: o.lesson.beh || o.goal.text, by: 'home' }, function (res) { return parentSave(PW.k, o.lesson, res, o.wi); });
      });
    }
  }
  async function parentSave(k, l, res, wi) {
    try {
      if (typeof SB_URL === 'undefined' || typeof SB_KEY === 'undefined' || !PW.pin || !l.id) return false;
      var path = 'reports/' + (PW.prog === 'dumaj' ? 'dumaj' : 'yaseer') + '/data/student-' + PW.pin + '.json';
      var r = await fetch(SB_URL + '/storage/v1/object/public/' + path + '?t=' + Date.now()); if (!r.ok) return false;
      var d = await r.json(); if (!d) return false;
      d.wsResults = addResult(d, k, l, res, wi);
      var up = await fetch(SB_URL + '/storage/v1/object/' + path, { method: 'POST', headers: { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json', 'x-upsert': 'true' }, body: JSON.stringify(d) });
      if (!up.ok) return false;
      PW.s.wsResults = d.wsResults; setTimeout(function () { renderParentWS(PW.host.id); }, 50); return true;
    } catch (e) { return false; }
  }

  window.EIEP = { infoBlock: infoBlock, INFO_CSS: INFO_CSS, renderParentWS: renderParentWS, mountWS: mountWS,
    mountTeacher: mountTeacher, build: build, distribute: distribute, hijri: hijri, printPlan: printPlan, printHTML: printHTML, parentHTML: parentHTML,
    printHwParent: function (k, t) { var st = PW.s || {}, P = (st.iepPlan || {})[k]; if (P) printHwReport({ name: st.name || '', grade: st.grade || '', data: st }, P, k, t || 0); },
    setProgram: setProg, program: function () { return PROG; },
    printParent: function (k) { var x = window.__EIEP_P; if (x && x.plans[k]) printPlan(x.stu, x.plans[k], k); },
    _score: score, _ai: function (k, t) { return aiSuggest(k, t).map(function (x) { return [x.sc, x.it.lv, x.it.g.text.slice(0, 70)]; }); }
  };
})();
