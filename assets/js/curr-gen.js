/* إعداد توزيع المنهج الفصلي (الفصلان الدراسيان 1448هـ — تعليم جدة) من مناهج المنصة:
   - يسير التعليمي: دروس مكتبة خطط يسير (لغتي والرياضيات) لكل مستوى، بالترتيب، موزعة على أسابيع الدراسة.
   - الدمج الفكري: دروس كتاب الطالب والأنشطة لكل صف ومادة، حسب توزيعها في تقويم 1448هـ.
   أسبوع الاختبارات: مراجعة واختبارات. والناتج بنفس صيغة «توزيع المنهج» في بوابة المعلم، قابل للتعديل. */
(function () {
  'use strict';
  var LV = { 1: 'المستوى الأول', 2: 'المستوى الثاني', 3: 'المستوى الثالث' };
  var YS = { arabic: 'لغتي', math: 'الرياضيات' };
  var GR = { 1: 'الأول المتوسط', 2: 'الثاني المتوسط', 3: 'الثالث المتوسط' };
  var REVIEW = 'مراجعة عامة واختبارات نهاية الفصل';
  function C() { return window.SCHOOL_CAL; }
  function studyWeeks(t) { return C().weeks(t).filter(function (w) { return w.n; }); }
  // يوزّع قائمة دروس [{topic, notes}] على أسابيع الدراسة (عدا أسبوع الاختبارات) ويرجع مصفوفة الأسابيع
  function spread(t, items) {
    var W = studyWeeks(t), out = W.map(function (w) { return { topic: w.exams ? REVIEW : '', notes: '' }; });
    var idx = W.map(function (w, i) { return w.exams ? -1 : i; }).filter(function (i) { return i >= 0; });
    if (!items.length || !idx.length) return out;
    if (items.length >= idx.length) {
      // أكثر من درس في الأسبوع
      idx.forEach(function (wi, j) {
        var a = Math.floor(j * items.length / idx.length), b = Math.floor((j + 1) * items.length / idx.length), L = items.slice(a, b);
        out[wi] = { topic: L.map(function (x) { return x.topic; }).join(' — '), notes: uniq(L.map(function (x) { return x.notes; })).join('، ') };
      });
    } else {
      // الدرس يمتد أكثر من أسبوع، وآخر أسبوع قبل الاختبارات مراجعة إذا زاد وقت
      var spare = idx.length - items.length, useRev = spare >= 1 ? 1 : 0, n = idx.length - useRev;
      items.forEach(function (x, j) {
        var a = Math.floor(j * n / items.length), b = Math.max(a + 1, Math.floor((j + 1) * n / items.length));
        for (var k = a; k < b; k++) out[idx[k]] = { topic: (k === a ? '' : 'تابع: ') + x.topic, notes: x.notes };
      });
      if (useRev) out[idx[idx.length - 1]] = { topic: 'مراجعة وتقويم ما سبق دراسته', notes: 'تطبيق أوراق العمل وقياس الإتقان' };
    }
    return out;
  }
  function uniq(a) { var s = {}; return a.filter(function (x) { if (!x || s[x]) return false; s[x] = 1; return true; }); }

  // يسير: كل (مادة × مستوى) جدول مستقل
  function yaseerSubject(subj, lv) {
    var L = (window.EIEP_LIB || {})[subj + '-' + lv]; if (!L) return null;
    var goals = L.goals || [], all = [];
    goals.forEach(function (g, gi) {
      var seen = {};
      (g.lessons || []).forEach(function (l) { var tp = String(l.topic || '').trim(); if (!tp) return; seen[tp] = (seen[tp] || 0) + 1; all.push({ g: gi, topic: tp + (seen[tp] > 1 ? ' (تطبيق ' + seen[tp] + ')' : ''), notes: 'الهدف ' + (gi + 1) }); });
    });
    // تقسيم الدروس على الفصلين بالتساوي
    var half = Math.ceil(all.length / 2), t1 = all.slice(0, half), t2 = all.slice(half);
    return { name: YS[subj] + ' — ' + LV[lv], weeks1: spread(1, t1), weeks2: spread(2, t2), year: '1448', src: 'مكتبة خطط يسير', long: L.long || '' };
  }
  function yaseer(levels) {
    levels = (levels && levels.length ? levels : [1, 2, 3]).map(String).filter(function (x) { return /^[123]$/.test(x); }).sort();
    var out = { activeSubjects: [], subjects: {} };
    ['arabic', 'math'].forEach(function (s) { levels.forEach(function (lv) { var x = yaseerSubject(s, lv); if (x) { var k = s + '_l' + lv; out.subjects[k] = x; out.activeSubjects.push(k); } }); });
    return out;
  }
  // الدمج: plan = [{g:'1', k:'arabic'}, ...]
  function dumaj(plan) {
    var D = window.DUMAJ, out = { activeSubjects: [], subjects: {} }; if (!D) return out;
    plan.forEach(function (p) {
      var Ls = D.lessons(p.g, p.k); if (!Ls.length) return;
      var subj = { name: D.SUBJ[p.k].name + ' — ' + GR[p.g], year: '1448', src: D.SOURCE };
      [1, 2].forEach(function (t) {
        var W = studyWeeks(t), arr = W.map(function (w) { return { topic: w.exams ? REVIEW : '', notes: '' }; });
        Ls.filter(function (l) { return l.term === t && l.wFrom; }).forEach(function (l) {
          for (var n = l.wFrom; n <= l.wTo; n++) { var c = arr[n - 1]; if (!c) continue; var tp = (n === l.wFrom ? '' : 'تابع: ') + l.title; c.topic = c.topic && c.topic !== REVIEW ? c.topic + ' — ' + tp : tp; c.notes = uniq((c.notes ? c.notes.split('، ') : []).concat(l.page ? ['ص ' + l.page] : [])).join('، '); }
        });
        // أسابيع بلا درس (قبل الاختبارات) = مراجعة
        arr.forEach(function (c, i) { if (!c.topic) arr[i] = { topic: 'مراجعة وتقويم الدروس السابقة', notes: 'أنشطة الكتاب' }; });
        subj['weeks' + t] = arr;
      });
      var key = p.k + '_g' + p.g; out.subjects[key] = subj; out.activeSubjects.push(key);
    });
    return out;
  }
  // هل التوزيع فارغ؟
  function isEmpty(cur) {
    if (!cur || !Array.isArray(cur.activeSubjects) || !cur.activeSubjects.length) return true;
    return !cur.activeSubjects.some(function (k) { var s = (cur.subjects || {})[k] || {}; return ['weeks', 'weeks1', 'weeks2'].some(function (w) { return (s[w] || []).some(function (x) { return x && String(x.topic || '').trim(); }); }); });
  }
  window.CURRGEN = { yaseer: yaseer, dumaj: dumaj, isEmpty: isEmpty, LV: LV, GR: GR };
})();
