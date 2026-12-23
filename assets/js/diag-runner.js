/* مشغّل اختبارات تحديد المستوى الإلكترونية
   DIAGX.run({ test, subject, level, student, onDone(scores, attempt) })
   كل سؤال مرتبط بمهارة من نموذج النتيجة، ودرجة المهارة = (ما حصل عليه ÷ مجموع أسئلتها) × درجتها في النموذج */
(function () {
  var css = `
  #dgx{position:fixed;inset:0;z-index:20000;background:#F7F5FC;direction:rtl;font-family:Cairo,Tahoma,sans-serif;color:#221335;display:flex;flex-direction:column}
  #dgx .top{background:linear-gradient(135deg,#2E2148,#6B4C9A);color:#fff;padding:10px 16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
  #dgx .top b{font-size:1.05rem}#dgx .top .sp{flex:1}
  #dgx .top button{background:rgba(255,255,255,.15);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:9px;padding:7px 14px;font:inherit;cursor:pointer}
  #dgx .bar{height:6px;background:#E6DDF3}#dgx .bar i{display:block;height:100%;background:#D7A24A;transition:width .2s}
  #dgx .body{flex:1;overflow:auto;padding:18px 14px 30px}
  #dgx .card{max-width:900px;margin:0 auto;background:#fff;border:1px solid #E6DDF3;border-radius:18px;padding:18px 20px;box-shadow:0 6px 24px rgba(63,46,99,.08)}
  #dgx .skill{font-size:.78rem;color:#6E5F82;margin-bottom:4px}
  #dgx .q{font-size:1.35rem;font-weight:800;line-height:1.7;margin-bottom:14px}
  #dgx .vis{font-size:2.2rem;line-height:1.5;text-align:center;margin:8px 0 16px;letter-spacing:2px}
  #dgx .opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:12px}
  #dgx .opt{border:2.5px solid #E6DDF3;border-radius:16px;background:#fff;min-height:84px;font-size:2rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;padding:8px;font-family:inherit;color:inherit}
  #dgx .opt.txt{font-size:1.2rem;font-weight:800}
  #dgx .opt.sel{border-color:#6B4C9A;background:#EFE8FA;box-shadow:0 0 0 3px #CDBBEA inset}
  #dgx .rows{display:grid;gap:12px}
  #dgx .row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:#FBFAFE;border:1px solid #EAE1F7;border-radius:14px;padding:10px 14px;font-size:1.3rem;font-weight:700}
  #dgx .row .lab{flex:1;min-width:150px}
  #dgx input.ans,#dgx select.ans{font:800 1.4rem Cairo,Tahoma,sans-serif;width:120px;padding:8px;border:2.5px solid #CDBBEA;border-radius:12px;text-align:center;background:#fff;color:#221335}
  #dgx select.ans{width:auto;min-width:110px}
  #dgx .slots{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin:10px 0}
  #dgx .slot{min-width:90px;min-height:80px;border:2.5px dashed #CDBBEA;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:2rem;position:relative;background:#fff}
  #dgx .slot small{position:absolute;top:2px;right:8px;font-size:.7rem;color:#9a8fb0}
  #dgx .tokens{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
  #dgx .tok{min-width:90px;min-height:80px;border:2.5px solid #E6DDF3;border-radius:14px;background:#fff;font-size:2rem;cursor:pointer;font-family:inherit;color:inherit}
  #dgx .tok[disabled]{opacity:.25}
  #dgx .tchr{background:#FFF8E6;border:1px solid #EAD9B0;border-radius:12px;padding:8px 12px;font-size:.85rem;margin-bottom:12px}
  #dgx .chips{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
  #dgx .chip{min-width:74px;padding:12px 14px;border:2.5px solid #E6DDF3;border-radius:14px;background:#fff;font:800 1.6rem Cairo,Tahoma,sans-serif;cursor:pointer;color:#221335}
  #dgx .chip.ok{border-color:#059669;background:#d1fae5;color:#065f46}
  #dgx .nav{display:flex;gap:10px;justify-content:space-between;max-width:900px;margin:16px auto 0}
  #dgx .nav button{font:800 1.05rem Cairo,Tahoma,sans-serif;border-radius:12px;padding:12px 22px;cursor:pointer;border:0}
  #dgx .nav .nx{background:linear-gradient(135deg,#3F2E63,#8B6ABF);color:#fff;flex:1;max-width:320px}
  #dgx .nav .pv{background:#fff;border:1.5px solid #CDBBEA;color:#3F2E63}
  #dgx table{width:100%;border-collapse:collapse;font-size:.9rem}#dgx th{background:#3F2E63;color:#fff;padding:8px}#dgx td{border-bottom:1px solid #EAE1F7;padding:7px 8px}
  #dgx .ok{color:#065f46;font-weight:800}#dgx .no{color:#b91c1c;font-weight:800}
  #dgx svg{max-width:100%}
  /* ===== المظهر الممتع: ثيم لكل اختبار + حركات ===== */
  #dgx .deco{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0}
  #dgx .deco span{position:absolute;opacity:.16;animation:dgxFloat 9s ease-in-out infinite}
  #dgx .body{position:relative}#dgx .card,#dgx .nav{position:relative;z-index:1}
  #dgx .bar{position:relative;height:10px;overflow:visible}#dgx .bar i{border-radius:0 6px 6px 0;background:linear-gradient(90deg,#D7A24A,#F2C66D)}
  #dgx .runner{position:absolute;top:-15px;font-size:1.6rem;transition:right .5s cubic-bezier(.3,1.4,.6,1);filter:drop-shadow(0 2px 2px rgba(0,0,0,.2));z-index:2}
  #dgx .stars{background:rgba(255,255,255,.16);border-radius:20px;padding:3px 12px;font-weight:800}
  #dgx .stars.pop{animation:dgxPop .45s}
  #dgx .hero{display:flex;align-items:center;gap:14px;margin:-4px 0 10px}
  #dgx .mascot{font-size:2.6rem;animation:dgxBob 2.2s ease-in-out infinite;display:inline-block}
  #dgx .topic{font-size:2.1rem;width:62px;height:62px;border-radius:50%;display:flex;align-items:center;justify-content:center;animation:dgxSpinIn .6s ease-out}
  #dgx .bubble{flex:1;position:relative;border-radius:14px;padding:8px 14px;font-size:.9rem;font-weight:700;color:#3F2E63}
  #dgx .card.in{animation:dgxIn .45s ease-out}
  #dgx .card.in .opt,#dgx .card.in .tok,#dgx .card.in .chip,#dgx .card.in .row{animation:dgxPopIn .4s ease-out backwards}
  #dgx .opt.sel,#dgx .chip.ok{animation:dgxPick .35s}
  #dgx .opt:hover,#dgx .tok:hover,#dgx .chip:hover{transform:translateY(-2px)}
  #dgx .opt,#dgx .tok,#dgx .chip{transition:transform .15s}
  #dgx .cheer{position:fixed;left:50%;top:42%;transform:translate(-50%,-50%);z-index:20002;background:#fff;border-radius:22px;padding:14px 26px;font:900 1.5rem Cairo,Tahoma,sans-serif;color:#3F2E63;box-shadow:0 12px 40px rgba(63,46,99,.25);animation:dgxCheer 1s ease-out forwards;pointer-events:none;white-space:nowrap}
  #dgx .fly{position:fixed;z-index:20001;pointer-events:none;font-size:1.6rem;animation:dgxFly 1.4s ease-out forwards}
  #dgx .trophy{font-size:4.5rem;text-align:center;animation:dgxTrophy 1.2s cubic-bezier(.3,1.6,.6,1)}
  @keyframes dgxFloat{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-18px) rotate(8deg)}}
  @keyframes dgxBob{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-6px) rotate(4deg)}}
  @keyframes dgxSpinIn{from{transform:scale(0) rotate(-180deg)}to{transform:scale(1) rotate(0)}}
  @keyframes dgxIn{from{opacity:0;transform:translateX(-30px)}to{opacity:1;transform:none}}
  @keyframes dgxPopIn{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:none}}
  @keyframes dgxPick{0%{transform:scale(1)}40%{transform:scale(1.12)}100%{transform:scale(1)}}
  @keyframes dgxPop{0%{transform:scale(1)}50%{transform:scale(1.35)}100%{transform:scale(1)}}
  @keyframes dgxCheer{0%{opacity:0;transform:translate(-50%,-30%) scale(.5)}25%{opacity:1;transform:translate(-50%,-50%) scale(1.08)}70%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-70%) scale(.9)}}
  @keyframes dgxFly{0%{opacity:1;transform:translate(0,0) scale(.6)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1.2) rotate(var(--r))}}
  @keyframes dgxTrophy{0%{transform:scale(0) rotate(-30deg)}100%{transform:scale(1) rotate(0)}}
  @media (prefers-reduced-motion: reduce){#dgx *{animation:none!important;transition:none!important}}
  @media(max-width:600px){#dgx .mascot{font-size:2rem}#dgx .topic{font-size:1.6rem;width:48px;height:48px}#dgx .bubble{font-size:.8rem}#dgx .cheer{font-size:1.2rem}}
  @media(max-width:600px){#dgx .q{font-size:1.1rem}#dgx .vis{font-size:1.7rem}#dgx .opt{font-size:1.6rem;min-height:70px}}
  `;
  function el(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(v) {
    return String(v == null ? '' : v).replace(/[\u0660-\u0669]/g, function (d) { return d.charCodeAt(0) - 0x0660; })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return d.charCodeAt(0) - 0x06F0; })
      .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064B-\u0652\u0640]/g, '').replace(/\s+/g, ' ').trim();
  }
  function itemPoints(it) {
    if (it.points != null) return it.points;
    if (it.type === 'choice') return it.multi ? [].concat(it.answer).length : 1;
    if (it.type === 'inputs') return it.blanks.length;
    if (it.type === 'order') return it.tokens.length;
    if (it.type === 'teacher') return it.items.length;
    if (it.type === 'count') return it.max;
    return 1;
  }
  function score(it, a) {
    var P = itemPoints(it);
    if (a == null) return 0;
    if (it.type === 'choice') {
      if (!it.multi) return a === it.answer ? P : 0;
      var ans = [].concat(it.answer), sel = a || [], good = sel.filter(function (x) { return ans.indexOf(x) >= 0; }).length, bad = sel.length - good;
      return Math.max(0, good - bad) * P / ans.length;
    }
    if (it.type === 'inputs') {
      var got = 0;
      it.blanks.forEach(function (b, i) {
        var accepted = [].concat(b.answer).map(norm);
        if (accepted.indexOf(norm((a || [])[i])) >= 0) got++;
      });
      return got * P / it.blanks.length;
    }
    if (it.type === 'order') {
      var alts = Array.isArray(it.answer[0]) ? it.answer : [it.answer], best = 0;
      alts.forEach(function (ans) { var ok = 0; (a || []).forEach(function (t, i) { if (t === ans[i]) ok++; }); if (ok > best) best = ok; });
      return best * P / it.tokens.length;
    }
    if (it.type === 'count') { var v = parseInt(norm(a), 10); return isNaN(v) ? 0 : Math.max(0, Math.min(it.max, v)); }
    if (it.type === 'teacher') return (a || []).length * P / it.items.length;
    return 0;
  }
  // ثيم لكل اختبار: شخصية ترافق الطالب، وزخارف خلفية، ولون
  var THEMES = {
    'arabic-1': { mascot: '🐣', runner: '🐣', deco: ['🌷', '🌼', '🦋', '🌿'], color: '#FDE7EF', name: 'رحلة الحديقة' },
    'arabic-2': { mascot: '🐢', runner: '🐢', deco: ['🍃', '🌸', '🐞', '☀️'], color: '#E3F5E1', name: 'رحلة الغابة' },
    'arabic-3': { mascot: '🦉', runner: '🦋', deco: ['📚', '🌙', '⭐', '🍂'], color: '#FFF1D6', name: 'رحلة المكتبة' },
    'arabic-4': { mascot: '🐬', runner: '🐠', deco: ['🫧', '🐚', '🌊', '🐙'], color: '#DDF0FB', name: 'رحلة البحر' },
    'arabic-5': { mascot: '🦅', runner: '🎈', deco: ['☁️', '🌤️', '🪁', '🕊️'], color: '#E6F0FF', name: 'رحلة السماء' },
    'arabic-6': { mascot: '👨‍🚀', runner: '🚀', deco: ['🪐', '⭐', '🌙', '☄️'], color: '#E9E3FA', name: 'رحلة الفضاء' },
    'math-1': { mascot: '🐝', runner: '🐝', deco: ['🌻', '🍯', '🌼', '🍎'], color: '#FFF6CF', name: 'مزرعة الأرقام' },
    'math-2': { mascot: '🦊', runner: '🚗', deco: ['🚦', '🏁', '🌳', '⛽'], color: '#FFE8D9', name: 'سباق الأرقام' },
    'math-3': { mascot: '🤖', runner: '🚀', deco: ['🪐', '⭐', '🛰️', '🌟'], color: '#E4E9FF', name: 'مغامرة الفضاء' }
  };
  var TOPICS = [
    [/تُملى|تملى|إملاء/, '✍️', 'أنصت جيداً ثم اكتب'], [/انسخ/, '📝', 'اكتب بخط جميل'],
    [/اقرأ النص/, '📖', 'اقرأ بصوت واضح'], [/اقرأ/, '👀', 'اقرأ بتمهّل'], [/أجب|الأسئلة/, '💬', 'فكّر ثم أجب'],
    [/الكلمات لبناء جملة|جملة مفيدة/, '🧩', 'رتّب القطع لتكوّن جملة'], [/كوّن الكلمة|حلّل/, '🔤', 'الحروف تصنع الكلمات'],
    [/شكل المناسب للحرف/, '🔠', 'أين يقع الحرف؟'], [/اللام/, '☀️', 'شمسية أم قمرية؟'],
    [/المعنى/, '💡', 'ما معنى الكلمة؟'], [/الأضداد/, '🔄', 'ما عكس الكلمة؟'], [/الفراغ/, '✏️', 'أكمل الفراغ'], [/نستفيد|الفكرة/, '🌟', 'ما الدرس المستفاد؟'],
    [/الساعة|الوقت/, '⏰', 'كم الساعة؟'], [/الكسر/, '🍕', 'قطعة من الكل'], [/مجس|أسطوانة|هرم|تتدحرج|تتراص|تنزلق/, '🎲', 'المجسمات حولنا'],
    [/الشكل|أضلاع|مستطيل/, '🔷', 'تأمّل الأشكال'], [/الضرب/, '✖️', 'هيا نضرب'], [/القسمة/, '➗', 'هيا نقسم'],
    [/الجمع والطرح|الحقائق/, '🧮', 'الحقائق الأساسية'], [/الجمع/, '➕', 'هيا نجمع'], [/الطرح/, '➖', 'هيا نطرح'],
    [/النمط|العدّ القفزي/, '🔁', 'اكتشف النمط'], [/قارن|الإشارة|متساويتان|الأقل/, '⚖️', 'أيهما أكبر؟'],
    [/رتّب الأعداد/, '📶', 'من الأصغر للأكبر'], [/رتّب الأشياء/, '📏', 'رتّب حسب الحجم'], [/منزل|الآحاد|التحليلية/, '🏠', 'لكل رقم منزلة'],
    [/قرّب/, '🎯', 'التقريب'], [/قِسها|الوحدة|طول/, '📏', 'هيا نقيس'], [/احتمال|البالونات/, '🎈', 'ما الاحتمال؟'],
    [/المسائل|العملية/, '🧠', 'فكّر بذكاء'], [/لوحة المئة|عُدّ من/, '💯', 'لوحة المئة'], [/عُدّ|عدد/, '🖐️', 'هيا نعدّ'],
    [/الثالثة|السابع|العاشرة|الأول \(/, '🥇', 'الترتيب'], [/بالأرقام|الأعداد/, '🔢', 'الأعداد'], [/صفة|الكبيرة|الصغيرة/, '🔍', 'لاحظ جيداً']
  ];
  // أوراق الكتابة (الإملاء والنسخ) من النماذج الورقية: يطبعها المعلم ويعطيها للطالب
  // أوراق الكتابة (الإملاء والنسخ) من النماذج الورقية: يطبعها المعلم ويعطيها للطالب
  // لكل سؤال ورقته الخاصة (writing/q/{مادة-مستوى}-{رقم السؤال}.pdf)، وملف كامل لكل مستوى (writing/{مادة-مستوى}-all.pdf)
  var WRITING = { 'arabic-1': 'assets/diagnostic/writing/arabic-1-all.pdf', 'arabic-2': 'assets/diagnostic/writing/arabic-2-all.pdf', 'arabic-3': 'assets/diagnostic/writing/arabic-3-all.pdf' };
  var QSHEETS = { 'arabic-1': [1, 14, 15, 16, 17, 18, 19, 20], 'arabic-2': [5, 6, 7, 8, 9, 10], 'arabic-3': [3, 4] };
  var WRITE_RE = /تُملى|تملى|انسخ|يُملى|يملى/;
  function sheetOf(key, idx) { return (QSHEETS[key] || []).indexOf(idx) >= 0 ? 'assets/diagnostic/writing/q/' + key + '-' + idx + '.pdf' : ''; }
  function writingBox(key, idx) {
    var f = sheetOf(key, idx); if (!f) return '';
    return `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#EEF6FF;border:1.5px dashed #7AA7D9;border-radius:14px;padding:10px 14px;margin-bottom:12px">
      <span style="font-size:1.8rem">🖨️</span><div style="flex:1;min-width:180px;font-size:.86rem;line-height:1.8"><b>ورقة هذا السؤال</b><br>اطبع ورقة هذا السؤال فقط وأعطها للطالب ليكتب عليها، ثم قيّم كتابته هنا.</div>
      <a href="${f}" target="_blank" style="background:#2563eb;color:#fff;text-decoration:none;border-radius:10px;padding:9px 16px;font-weight:800;font-size:.9rem">🖨️ طباعة ورقة السؤال</a></div>`;
  }
  function allBox(key) {
    var f = WRITING[key]; if (!f) return '';
    return `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#F5F3FF;border:1.5px dashed #A78BFA;border-radius:14px;padding:10px 14px;margin:12px 0">
      <span style="font-size:1.6rem">📚</span><div style="flex:1;min-width:180px;font-size:.86rem;line-height:1.8"><b>جميع أوراق الكتابة لهذا المستوى</b><br>كل أوراق الإملاء والنسخ في ملف واحد (${(QSHEETS[key] || []).length} أوراق).</div>
      <a href="${f}" target="_blank" style="background:#6D28D9;color:#fff;text-decoration:none;border-radius:10px;padding:9px 16px;font-weight:800;font-size:.9rem">🖨️ طباعة جميع الأوراق</a></div>`;
  }
  var CHEERS = ['أحسنت! 👏', 'رائع! ⭐', 'ممتاز! 🌟', 'استمر يا بطل! 💪', 'جميل جداً! 🎉', 'أنت مبدع! ✨', 'هيا للتالي! 🚀'];
  function theme() { var t = S.o.test, key = S.o.subject + '-' + S.o.level; return THEMES[key] || { mascot: '🌟', runner: '⭐', deco: ['⭐', '✨'], color: '#EFE8FA', name: '' }; }
  function topicOf(q) { q = String(q || '').replace(/<[^>]+>/g, ''); for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i][0].test(q)) return TOPICS[i]; return [null, '🌟', 'هيا نبدأ']; }
  function decoHTML(th) {
    var h = '<div class="deco">', pos = [[6, 8], [82, 14], [15, 70], [88, 62], [48, 88], [60, 30], [28, 40], [72, 85]];
    pos.forEach(function (p, i) { h += '<span style="left:' + p[0] + '%;top:' + p[1] + '%;font-size:' + (1.8 + (i % 3) * .7) + 'rem;animation-delay:-' + (i * 1.3) + 's">' + th.deco[i % th.deco.length] + '</span>'; });
    return h + '</div>';
  }
  function burst(x, y, emo, n) {
    for (var i = 0; i < (n || 8); i++) {
      var f = document.createElement('span'); f.className = 'fly'; f.textContent = emo[i % emo.length];
      var a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 120;
      f.style.left = x + 'px'; f.style.top = y + 'px';
      f.style.setProperty('--dx', Math.cos(a) * d + 'px'); f.style.setProperty('--dy', (Math.sin(a) * d - 40) + 'px'); f.style.setProperty('--r', (Math.random() * 360 - 180) + 'deg');
      var o = document.getElementById('dgx'); if (!o) return; o.appendChild(f); setTimeout(function (e) { e.remove(); }.bind(null, f), 1500);
    }
  }
  function cheer(txt) {
    var o = document.getElementById('dgx'); if (!o) return;
    var c = document.createElement('div'); c.className = 'cheer'; c.textContent = txt; o.appendChild(c); setTimeout(function () { c.remove(); }, 1050);
  }
  function answered(i) { var a = S.ans[i]; return a != null && a !== '' && !(Array.isArray(a) && !a.filter(function (x) { return x != null && x !== ''; }).length); }
  function starCount() { var n = 0; for (var i = 0; i < S.o.test.items.length; i++) if (answered(i)) n++; return n; }
  var S = null; // حالة الاختبار الجاري
  function close() { var o = document.getElementById('dgx'); if (o) o.remove(); document.body.style.overflow = ''; S = null; }
  function run(opts) {
    if (!document.getElementById('dgx-css')) { var st = document.createElement('style'); st.id = 'dgx-css'; st.textContent = css; document.head.appendChild(st); }
    S = { o: opts, i: 0, fresh: true, ans: (opts.resume && opts.resume.answers) || {} };
    var t = opts.test;
    var o = el(`<div id="dgx"><div class="top"><b>🧪 ${esc(t.title)}</b><span>${esc(opts.student || 'معاينة')}</span><span class="sp"></span><span class="stars" id="dgx-stars">⭐ 0</span><span id="dgx-cnt"></span><button id="dgx-x">✕ إغلاق</button></div><div class="bar"><i id="dgx-bar"></i><span class="runner" id="dgx-run"></span></div><div class="body" id="dgx-body"></div></div>`);
    document.body.appendChild(o); document.body.style.overflow = 'hidden';
    o.querySelector('#dgx-x').onclick = function () { if (confirm('إغلاق الاختبار؟ لن تُحفظ الإجابات.')) close(); };
    draw();
  }
  function draw() {
    var t = S.o.test, n = t.items.length, body = document.getElementById('dgx-body'), th = theme();
    var pct = Math.round(S.i * 100 / n);
    document.getElementById('dgx-bar').style.width = pct + '%';
    var rn = document.getElementById('dgx-run'); rn.textContent = S.i >= n ? '🏆' : th.runner; rn.style.right = 'clamp(2px, calc(' + pct + '% - 14px), calc(100% - 34px))';
    document.getElementById('dgx-stars').textContent = '⭐ ' + starCount();
    document.getElementById('dgx-cnt').textContent = S.i < n ? ('سؤال ' + (S.i + 1) + ' من ' + n) : 'النتيجة';
    if (S.i >= n) return drawResult(body);
    var it = t.items[S.i], a = S.ans[S.i];
    var skills = (window.DIAG && DIAG[S.o.subject].levels[S.o.level].skills) || [];
    var tp = topicOf(it.q);
    var h = decoHTML(th) + `<div class="card${S.fresh ? ' in' : ''}"><div class="hero"><span class="mascot">${th.mascot}</span><span class="topic" style="background:${th.color}">${tp[1]}</span><span class="bubble" style="background:${th.color}">${S.i === 0 ? 'أهلاً بك في ' + esc(th.name) + '! ' : ''}${tp[2]}</span></div><div class="skill">المهارة: ${esc((skills[it.skill] || [''])[0])}</div><div class="q">${it.q}</div>${it.vis ? `<div class="vis">${it.vis}</div>` : ''}`;
    h += writingBox(S.o.subject + '-' + S.o.level, S.i);
    if (it.type === 'choice') {
      h += `<div class="opts" ${it.row ? 'style="display:flex;gap:6px;overflow-x:auto;padding-bottom:6px"' : ''}>${it.options.map(function (op, k) {
        var sel = it.multi ? (a || []).indexOf(k) >= 0 : a === k;
        return `<button ${it.row ? 'style="min-width:56px;flex:1;font-size:1.7rem"' : ''} class="opt ${/^[\u0600-\u06FF\s\d()،\-–]+$/.test(op) ? 'txt' : ''} ${sel ? 'sel' : ''}" data-k="${k}">${op}</button>`;
      }).join('')}</div>`;
    } else if (it.type === 'inputs') {
      h += `<div class="rows">${it.blanks.map(function (b, k) {
        var v = (a || [])[k] == null ? '' : a[k];
        var ctl = b.choices ? `<select class="ans" data-k="${k}"><option value="">—</option>${b.choices.map(function (c) { return `<option ${String(v) === String(c) ? 'selected' : ''}>${esc(c)}</option>`; }).join('')}</select>`
          : `<input class="ans" data-k="${k}" value="${esc(v)}" ${b.text ? '' : 'inputmode="numeric"'} autocomplete="off">`;
        return `<div class="row"><span class="lab">${b.label}</span>${ctl}</div>`;
      }).join('')}</div>`;
    } else if (it.type === 'order') {
      var cur = a || [];
      h += `<div class="slots">${it.tokens.map(function (_, k) { return `<div class="slot"><small>${k + 1}</small>${cur[k] != null ? it.tokens[cur[k]] : ''}</div>`; }).join('')}</div>
        <div class="tokens">${it.tokens.map(function (tk, k) { return `<button class="tok" data-k="${k}" ${cur.indexOf(k) >= 0 ? 'disabled' : ''}>${tk}</button>`; }).join('')}</div>
        <div style="text-align:center;margin-top:10px;"><button class="opt txt" style="min-height:0;display:inline-flex;padding:6px 16px;font-size:.95rem" id="dgx-reset">↺ إعادة الترتيب</button></div>`;
    } else if (it.type === 'teacher') {
      h += `<div class="tchr">👨‍🏫 <b>للمعلم:</b> ${it.hint || 'اطلب من الطالب قراءة ما يظهر، واضغط على كل ما أجابه صحيحاً.'}</div>
        <div class="chips">${it.items.map(function (x, k) { return `<button class="chip ${(a || []).indexOf(k) >= 0 ? 'ok' : ''}" data-k="${k}">${x}</button>`; }).join('')}</div>`;
    }
    if (it.type === 'count') {
      h += `<div class="tchr">👨‍🏫 <b>للمعلم:</b> ${it.hint || 'اطلب من الطالب قراءة النص بصوت واضح، ثم اكتب عدد الكلمات التي قرأها قراءة صحيحة.'}</div>
        ${it.text ? `<div style="font-size:1.35rem;line-height:2.3;background:#FBFAFE;border:1px solid #EAE1F7;border-radius:14px;padding:14px 18px;margin-bottom:12px;white-space:pre-line">${it.text}</div>` : ''}
        <div class="row"><span class="lab">${it.label || 'عدد الكلمات الصحيحة'} (من ${it.max})</span><input class="ans cnt" inputmode="numeric" value="${esc(a == null ? '' : a)}" autocomplete="off"></div>`;
    }
    h += `</div><div class="nav"><button class="pv" id="dgx-pv" ${S.i ? '' : 'disabled style="opacity:.4"'}>→ السابق</button><button class="nx" id="dgx-nx">${S.i === n - 1 ? 'إنهاء الاختبار ✔' : 'التالي ←'}</button></div>`;
    body.innerHTML = h; if (S.fresh) body.scrollTop = 0; S.fresh = false;
    body.querySelectorAll('.card.in .opt,.card.in .tok,.card.in .chip,.card.in .row').forEach(function (e, k) { e.style.animationDelay = (k * 0.05) + 's'; });
    body.querySelectorAll('.opt[data-k]').forEach(function (b) {
      b.onclick = function () {
        var k = +b.dataset.k;
        if (it.multi) { var arr = (S.ans[S.i] || []).slice(); var p = arr.indexOf(k); if (p >= 0) arr.splice(p, 1); else arr.push(k); S.ans[S.i] = arr; }
        else S.ans[S.i] = k;
        var r = b.getBoundingClientRect(); draw(); burst(r.left + r.width / 2, r.top + r.height / 2, ['✨', '⭐'], 4);
      };
    });
    var cnt = body.querySelector('.ans.cnt'); if (cnt) { cnt.oninput = function () { S.ans[S.i] = cnt.value; }; }
    body.querySelectorAll('.ans:not(.cnt)').forEach(function (inp) {
      var f = function () { var arr = (S.ans[S.i] || []).slice(); arr[+inp.dataset.k] = inp.value; S.ans[S.i] = arr; };
      inp.oninput = f; inp.onchange = f;
    });
    body.querySelectorAll('.tok').forEach(function (b) {
      b.onclick = function () { var arr = (S.ans[S.i] || []).slice(); if (arr.length < it.tokens.length) arr.push(+b.dataset.k); S.ans[S.i] = arr; draw(); };
    });
    var rs = body.querySelector('#dgx-reset'); if (rs) rs.onclick = function () { S.ans[S.i] = []; draw(); };
    body.querySelectorAll('.chip').forEach(function (b) {
      b.onclick = function () { var arr = (S.ans[S.i] || []).slice(); var k = +b.dataset.k, p = arr.indexOf(k); if (p >= 0) arr.splice(p, 1); else arr.push(k); S.ans[S.i] = arr; draw(); };
    });
    body.querySelector('#dgx-nx').onclick = function (ev) {
      var was = answered(S.i);
      S.i++; S.fresh = true; draw();
      if (was) {
        var st = document.getElementById('dgx-stars'); if (st) { st.classList.remove('pop'); void st.offsetWidth; st.classList.add('pop'); }
        if (S.i < n) {
          if (S.i === Math.floor(n / 2)) cheer('نصف الطريق! استمر 💪'); else cheer(CHEERS[Math.floor(Math.random() * CHEERS.length)]);
          burst(ev.clientX || innerWidth / 2, ev.clientY || innerHeight / 2, ['⭐', '✨', th.runner], 7);
        }
      }
    };
    body.querySelector('#dgx-pv').onclick = function () { if (S.i) { S.i--; S.fresh = true; draw(); } };
  }
  function compute() {
    var t = S.o.test, L = DIAG[S.o.subject].levels[S.o.level];
    var got = L.skills.map(function () { return 0; }), pos = L.skills.map(function () { return 0; });
    t.items.forEach(function (it, i) { pos[it.skill] += itemPoints(it); got[it.skill] += score(it, S.ans[i]); });
    return L.skills.map(function (sk, k) { return pos[k] ? Math.round(got[k] / pos[k] * sk[1]) : ''; });
  }
  function drawResult(body) {
    var L = DIAG[S.o.subject].levels[S.o.level], sc = compute(), ok = 0;
    var rows = L.skills.map(function (sk, k) { var v = sc[k], pass = v !== '' && v >= sk[2]; if (pass) ok++;
      return `<tr><td>${esc(sk[0])}</td><td style="text-align:center">${sk[1]}</td><td style="text-align:center">${sk[2]}</td><td style="text-align:center;font-weight:800">${v}</td><td style="text-align:center" class="${pass ? 'ok' : 'no'}">${pass ? 'متقن' : 'غير متقن'}</td></tr>`; }).join('');
    var th = theme();
    setTimeout(function () { for (var z = 0; z < 4; z++) setTimeout(function () { burst(innerWidth * (0.2 + Math.random() * 0.6), innerHeight * 0.3, ['🎉', '⭐', '🎊', '✨', th.runner], 10); }, z * 250); cheer('أحسنت! أنهيت الاختبار 🎉'); }, 150);
    body.innerHTML = decoHTML(th) + `<div class="card in"><div class="trophy">🏆</div><div style="text-align:center;font-weight:800;color:#6B4C9A;margin-bottom:10px">${th.mascot} شكراً لك يا بطل! جمعت ⭐ ${starCount()} نجمة</div><div class="q">✔ انتهى الاختبار — أتقن الطالب ${ok} من ${L.skills.length} مهارة</div>
      <div style="overflow-x:auto"><table><tr><th style="text-align:right">المهارة</th><th>الدرجة</th><th>المحك</th><th>درجة الطالب</th><th>النتيجة</th></tr>${rows}</table></div>
      ${allBox(S.o.subject + '-' + S.o.level)}<div style="font-size:.82rem;color:#6E5F82;margin-top:10px">يمكن للمعلم مراجعة الدرجات وتعديلها في نموذج النتيجة قبل الحفظ.</div></div>
      <div class="nav"><button class="pv" id="dgx-back">→ مراجعة الإجابات</button>${S.o.onDone ? '<button class="nx" id="dgx-ok">✅ اعتماد النتيجة في النموذج</button>' : '<button class="nx" id="dgx-ok">إغلاق المعاينة</button>'}</div>`;
    body.querySelector('#dgx-back').onclick = function () { S.i = 0; draw(); };
    body.querySelector('#dgx-ok').onclick = function () {
      var cb = S.o.onDone, attempt = { answers: S.ans, at: new Date().toISOString(), electronic: true };
      close(); if (cb) cb(sc, attempt);
    };
  }
  window.DIAGX = { writing: function (k) { return WRITING[k] || ''; }, run: run, close: close, _score: score, _norm: norm };
})();
