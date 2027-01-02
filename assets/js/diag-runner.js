/* مشغّل اختبارات تحديد المستوى الإلكترونية — التصميم الجديد
   DIAGX.run({ test, subject, level, student, onDone(scores, attempt) })
   كل سؤال مرتبط بمهارة من نموذج النتيجة، ودرجة المهارة = (ما حصل عليه ÷ مجموع أسئلتها) × درجتها في النموذج */
(function () {
  var css = `
  #dgx{position:fixed;inset:0;z-index:20000;background:#F6F4FA;direction:rtl;font-family:Cairo,Tahoma,sans-serif;color:#1F1A2E;display:flex;flex-direction:column}
  #dgx *{box-sizing:border-box}
  #dgx .tp{background:#fff;border-bottom:1px solid #E7E2F0;display:flex;align-items:center;gap:12px;padding:10px 20px;flex-wrap:wrap}
  #dgx .tp .t{display:flex;align-items:center;gap:12px;flex:1;min-width:220px}
  #dgx .tp .ic{width:42px;height:42px;border-radius:12px;background:linear-gradient(135deg,#4C3A78,#7B62B8);display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.2rem;flex:none}
  #dgx .tp h1{font-size:1rem;margin:0;font-weight:800;line-height:1.5}#dgx .tp .sub{font-size:.76rem;color:#6B6480;font-weight:600}
  #dgx .chp{display:inline-flex;align-items:center;gap:6px;border:1px solid #E7E2F0;border-radius:30px;padding:5px 12px;font-size:.78rem;font-weight:700;color:#6B6480;background:#fff;white-space:nowrap}
  #dgx .chp b{color:#1F1A2E}
  #dgx .xb{border:1px solid #E7E2F0;background:#fff;border-radius:10px;padding:7px 14px;font:700 .85rem Cairo,Tahoma,sans-serif;color:#6B6480;cursor:pointer}
  #dgx .xb:hover{border-color:#DC2626;color:#DC2626}
  #dgx .pgb{height:4px;background:#E7E2F0;flex:none}#dgx .pgb i{display:block;height:100%;background:linear-gradient(90deg,#7B62B8,#4C3A78);transition:width .3s}
  #dgx .body{flex:1;overflow:auto}
  #dgx .wrap{display:grid;grid-template-columns:260px minmax(0,1fr);gap:20px;max-width:1240px;margin:20px auto;padding:0 20px 40px}
  #dgx .side{background:#fff;border:1px solid #E7E2F0;border-radius:18px;padding:14px;height:fit-content;position:sticky;top:12px;max-height:calc(100vh - 120px);overflow:auto}
  #dgx .side h3{font-size:.78rem;color:#6B6480;margin:2px 4px 10px;font-weight:800}
  #dgx .sk{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:11px;font-size:.82rem;font-weight:700;color:#6B6480;cursor:pointer;line-height:1.5}
  #dgx .sk:hover{background:#F8F6FC}
  #dgx .sk .d{width:22px;height:22px;border-radius:50%;border:2px solid #E7E2F0;display:flex;align-items:center;justify-content:center;font-size:.68rem;flex:none;color:#fff;background:#fff}
  #dgx .sk.done{color:#1F1A2E}#dgx .sk.done .d{background:#16A34A;border-color:#16A34A}
  #dgx .sk.cur{background:#EFEAF8;color:#4C3A78}#dgx .sk.cur .d{border-color:#4C3A78;color:#4C3A78}
  #dgx .side .sum{margin-top:10px;border-top:1px dashed #E7E2F0;padding-top:10px;font-size:.76rem;color:#6B6480;display:flex;justify-content:space-between;font-weight:700}
  #dgx .card{background:#fff;border:1px solid #E7E2F0;border-radius:22px;overflow:hidden}
  #dgx .card.in{animation:dgxIn .3s ease-out}
  @keyframes dgxIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
  #dgx .qh{padding:22px 26px 0;display:flex;align-items:flex-start;gap:14px}
  #dgx .qn{width:46px;height:46px;border-radius:14px;background:#EFEAF8;color:#4C3A78;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:1.15rem;flex:none}
  #dgx .skl{font-size:.78rem;color:#7B62B8;font-weight:800}
  #dgx .q{margin:2px 0 0;font-size:1.3rem;font-weight:800;line-height:1.7}
  #dgx .who{margin:16px 26px 0;display:flex;align-items:center;gap:10px;border-radius:12px;padding:10px 14px;font-size:.84rem;font-weight:600;line-height:1.8}
  #dgx .who.t{background:#FEF5E7;color:#7A4A06}#dgx .who.s{background:#EAF3FE;color:#1E4E8C}#dgx .who b{font-weight:800}
  #dgx .qb{padding:22px 26px 26px}
  #dgx .vis{font-size:2.2rem;line-height:1.5;text-align:center;margin:0 0 18px;letter-spacing:2px}
  #dgx .sheet{display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:#F8F7FC;border:1px solid #E7E2F0;border-radius:14px;padding:12px 16px;margin-bottom:18px;font-size:.84rem;line-height:1.7}
  #dgx .sheet .ico{font-size:1.4rem}#dgx .sheet b{display:block;font-size:.9rem}
  #dgx .btn{font:800 .85rem Cairo,Tahoma,sans-serif;border-radius:11px;padding:9px 16px;cursor:pointer;border:1.5px solid #E7E2F0;background:#fff;color:#1F1A2E;display:inline-flex;align-items:center;gap:7px;text-decoration:none}
  #dgx .btn:hover{border-color:#7B62B8}
  #dgx .btn.p{background:linear-gradient(135deg,#4C3A78,#7B62B8);border:0;color:#fff}
  #dgx .btn.g{color:#16A34A;border-color:#BFE5CD}#dgx .btn.gh{color:#6B6480}
  #dgx .btn[disabled]{opacity:.4;cursor:default}
  #dgx .tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:12px}
  #dgx .tiles.w{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
  #dgx .tile{position:relative;min-height:84px;border:1.5px solid #E7E2F0;border-radius:16px;background:#fff;display:flex;align-items:center;justify-content:center;font-size:2.1rem;font-weight:700;cursor:pointer;transition:.15s;user-select:none;padding:8px;font-family:inherit;color:inherit;line-height:1.5}
  #dgx .tiles.w .tile{font-size:1.45rem}
  #dgx .tile:hover{border-color:#7B62B8;transform:translateY(-2px);box-shadow:0 6px 16px rgba(76,58,120,.08)}
  #dgx .tile .m{position:absolute;top:6px;left:6px;width:20px;height:20px;border-radius:50%;font-size:.7rem;display:none;align-items:center;justify-content:center;color:#fff;font-family:Cairo}
  #dgx .tile.ok{background:#E8F7EE;border-color:#86D3A3;color:#11612F}#dgx .tile.ok .m{display:flex;background:#16A34A}
  #dgx .tile.no{background:#FDECEC;border-color:#F3A5A5;color:#8E1B1B}#dgx .tile.no .m{display:flex;background:#DC2626}
  #dgx .tools{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:18px;padding-top:16px;border-top:1px solid #E7E2F0}
  #dgx .score{display:flex;align-items:center;gap:10px;margin-inline-start:auto;font-weight:800}
  #dgx .score .big{font-size:1.4rem;color:#16A34A}#dgx .score .of{color:#6B6480;font-size:.9rem}#dgx .score small{display:block;font-size:.72rem;color:#6B6480}
  #dgx .opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:12px}
  #dgx .opt{border:1.5px solid #E7E2F0;border-radius:16px;background:#fff;min-height:84px;font-size:2rem;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;padding:10px;font-family:inherit;color:inherit;transition:.15s}
  #dgx .opt:hover{border-color:#7B62B8;transform:translateY(-2px)}
  #dgx .opt.txt{font-size:1.2rem;font-weight:800}
  #dgx .opt.sel{border-color:#4C3A78;background:#EFEAF8;box-shadow:0 0 0 3px #D9CFF0 inset}
  #dgx .rows{display:grid;gap:10px}
  #dgx .row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:#FBFAFD;border:1px solid #E7E2F0;border-radius:14px;padding:10px 14px;font-size:1.25rem;font-weight:700}
  #dgx .row .lab{flex:1;min-width:150px}
  #dgx input.ans,#dgx select.ans{font:800 1.35rem Cairo,Tahoma,sans-serif;width:120px;padding:8px;border:1.5px solid #D9CFF0;border-radius:12px;text-align:center;background:#fff;color:#1F1A2E}
  #dgx input.ans:focus,#dgx select.ans:focus{outline:none;border-color:#4C3A78;box-shadow:0 0 0 3px #EFEAF8}
  #dgx select.ans{width:auto;min-width:110px}
  #dgx .slots{display:flex;justify-content:center;gap:12px;margin:8px 0 10px;flex-wrap:wrap}
  #dgx .slot{min-width:86px;min-height:92px;padding:0 10px;border:2px dashed #CFC6E3;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:2.2rem;font-weight:700;color:#4C3A78;background:#FCFBFE;position:relative;cursor:pointer}
  #dgx .slot.f{border-style:solid;border-color:#7B62B8;background:#EFEAF8}
  #dgx .slot small{position:absolute;top:4px;right:8px;font-size:.65rem;color:#B4AAC9}
  #dgx .bank{display:flex;justify-content:center;gap:12px;margin-top:16px;flex-wrap:wrap}
  #dgx .bk{min-width:78px;min-height:78px;padding:0 12px;border-radius:16px;background:#fff;border:1.5px solid #E7E2F0;box-shadow:0 3px 0 #E3DDEE;display:flex;align-items:center;justify-content:center;font-size:2rem;font-weight:700;cursor:pointer;font-family:inherit;color:inherit}
  #dgx .bk[disabled]{opacity:.25;box-shadow:none;cursor:default}
  #dgx .hint{text-align:center;color:#6B6480;font-size:.82rem;margin-top:14px}
  #dgx .txtbox{font-size:1.35rem;line-height:2.3;background:#FBFAFD;border:1px solid #E7E2F0;border-radius:14px;padding:14px 18px;margin-bottom:14px;white-space:pre-line}
  #dgx .nav{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:16px}
  #dgx .nav .btn{padding:11px 22px;font-size:.95rem}#dgx .nav .btn.p{min-width:180px;justify-content:center}
  #dgx .dots{display:flex;gap:4px;flex-wrap:wrap;justify-content:center;max-width:60%}
  #dgx .dots i{width:7px;height:7px;border-radius:50%;background:#E7E2F0}#dgx .dots i.dn{background:#9EDAB4}#dgx .dots i.on{background:#4C3A78;width:20px;border-radius:8px}
  #dgx svg{max-width:100%}
  /* النتيجة */
  #dgx .res{max-width:1060px;margin:20px auto;padding:0 20px 40px}
  #dgx .res-h{display:grid;grid-template-columns:auto 1fr auto;gap:24px;align-items:center;padding:26px}
  #dgx .donut{width:150px;height:150px;position:relative}#dgx .donut svg{transform:rotate(-90deg)}
  #dgx .donut .v{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
  #dgx .donut .v b{font-size:2rem;font-weight:900}#dgx .donut .v span{font-size:.75rem;color:#6B6480;font-weight:700}
  #dgx .res-h h2{margin:0;font-size:1.35rem}#dgx .res-h p{margin:6px 0 0;color:#6B6480;font-size:.9rem;line-height:1.8}
  #dgx .place{background:linear-gradient(135deg,#2F2350,#5B4596);color:#fff;border-radius:18px;padding:18px 22px;min-width:220px;text-align:center}
  #dgx .place small{opacity:.8;font-size:.78rem;font-weight:700}#dgx .place b{display:block;font-size:1.45rem;margin:4px 0}#dgx .place span{font-size:.76rem;opacity:.85}
  #dgx .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;padding:0 26px 22px}
  #dgx .kpi{border:1px solid #E7E2F0;border-radius:14px;padding:12px 14px}#dgx .kpi small{color:#6B6480;font-weight:700;font-size:.75rem}#dgx .kpi b{display:block;font-size:1.3rem;font-weight:900;margin-top:2px}
  #dgx table.rt{width:100%;border-collapse:collapse}
  #dgx .rt th{font-size:.75rem;color:#6B6480;text-align:right;padding:10px 26px;border-top:1px solid #E7E2F0;border-bottom:1px solid #E7E2F0;background:#FBFAFD;font-weight:800}
  #dgx .rt td{padding:11px 26px;border-bottom:1px solid #E7E2F0;font-size:.88rem;font-weight:700}
  #dgx .br{height:9px;background:#F0EDF6;border-radius:9px;overflow:hidden;min-width:120px}#dgx .br i{display:block;height:100%;border-radius:9px}
  #dgx .lv{font-size:.74rem;font-weight:800;padding:3px 10px;border-radius:20px;white-space:nowrap}
  #dgx .lv.m{background:#E8F7EE;color:#11612F}#dgx .lv.e{background:#FEF5E7;color:#7A4A06}#dgx .lv.n{background:#FDECEC;color:#8E1B1B}#dgx .lv.x{background:#F0EDF6;color:#6B6480}
  #dgx .res-f{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;padding:16px 26px;background:#FBFAFD}
  #dgx .note{font-size:.8rem;color:#6B6480;padding:0 26px 16px}
  @media (prefers-reduced-motion: reduce){#dgx *{animation:none!important;transition:none!important}}
  @media(max-width:900px){#dgx .wrap{grid-template-columns:1fr;padding:0 12px 30px;margin-top:12px}#dgx .side{position:static;order:2;max-height:none}#dgx .kpis{grid-template-columns:1fr 1fr}
    #dgx .res-h{grid-template-columns:1fr;text-align:center}#dgx .donut{margin:auto}#dgx .rt th,#dgx .rt td{padding:10px 12px}#dgx .tp .chp.hm{display:none}}
  @media(max-width:600px){#dgx .q{font-size:1.1rem}#dgx .qh{padding:16px 16px 0}#dgx .qb{padding:16px}#dgx .who{margin:12px 16px 0}#dgx .vis{font-size:1.7rem}
    #dgx .opt{font-size:1.6rem;min-height:70px}#dgx .tiles{grid-template-columns:repeat(auto-fill,minmax(64px,1fr))}#dgx .tile{min-height:64px;font-size:1.7rem}#dgx .dots{display:none}}
  `;
  function el(h) { var d = document.createElement('div'); d.innerHTML = h; return d.firstElementChild; }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function AR(v) { return String(v).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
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
  // أوراق الكتابة (الإملاء والنسخ) من النماذج الورقية: يطبعها المعلم ويعطيها للطالب
  // لكل سؤال ورقته الخاصة (writing/q/{مادة-مستوى}-{رقم السؤال}.pdf)، وملف كامل لكل مستوى (writing/{مادة-مستوى}-all.pdf)
  var WRITING = { 'arabic-1': 'assets/diagnostic/writing/arabic-1-all.pdf', 'arabic-2': 'assets/diagnostic/writing/arabic-2-all.pdf', 'arabic-3': 'assets/diagnostic/writing/arabic-3-all.pdf' };
  var QSHEETS = { 'arabic-1': [1, 14, 15, 16, 17, 18, 19, 20], 'arabic-2': [5, 6, 7, 8, 9, 10], 'arabic-3': [3, 4] };
  function sheetOf(key, idx) { return (QSHEETS[key] || []).indexOf(idx) >= 0 ? 'assets/diagnostic/writing/q/' + key + '-' + idx + '.pdf' : ''; }
  function writingBox(key, idx) {
    var f = sheetOf(key, idx); if (!f) return '';
    return '<div class="sheet"><span class="ico">🖨️</span><div style="flex:1;min-width:180px"><b>ورقة هذا السؤال</b>اطبعها وأعطها للطالب ليكتب عليها، ثم قيّم كتابته هنا.</div>' +
      '<a class="btn" href="' + f + '" target="_blank">🖨️ طباعة ورقة السؤال</a></div>';
  }
  var NAMES = { 1: 'المستوى الأول', 2: 'المستوى الثاني', 3: 'المستوى الثالث', 4: 'المستوى الرابع', 5: 'المستوى الخامس', 6: 'المستوى السادس' };
  var SUBJ = { arabic: 'لغتي', math: 'الرياضيات' };
  var S = null; // حالة الاختبار الجاري
  function skillsOf() { return S.o.skills || (window.DIAG && DIAG[S.o.subject] && DIAG[S.o.subject].levels[S.o.level].skills) || []; }
  function LV() { return { skills: skillsOf() }; }
  function answered(i) { var a = S.ans[i]; if ((S.bad[i] || []).length) return true; return a != null && a !== '' && !(Array.isArray(a) && !a.filter(function (x) { return x != null && x !== ''; }).length); }
  function isTeacherQ(it) { return it.type === 'teacher' || it.type === 'count'; }
  function mmss(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return AR(String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')); }
  function close() { var o = document.getElementById('dgx'); if (o) o.remove(); document.body.style.overflow = ''; if (S && S.tm) clearInterval(S.tm); S = null; }
  function run(opts) {
    if (!document.getElementById('dgx-css')) { var st = document.createElement('style'); st.id = 'dgx-css'; st.textContent = css; document.head.appendChild(st); }
    else document.getElementById('dgx-css').textContent = css;
    var r = opts.resume || {};
    S = { o: opts, i: 0, fresh: true, ans: r.answers || {}, bad: r.wrong || {}, t0: Date.now() };
    var t = opts.test, lvName = opts.levelName || NAMES[opts.level] || ('المستوى ' + opts.level);
    var o = el('<div id="dgx"><div class="tp"><div class="t"><div class="ic">🧪</div><div><h1>' + (opts.curriculum ? 'تقييم الأداء الحالي' : 'اختبار تحديد مستوى الأداء الحالي') + ' — ' + esc(opts.subjName || SUBJ[opts.subject] || '') + '</h1><div class="sub">قسم ذوي الإعاقة · العام الدراسي ' + MK_YEAR_AR + 'هـ</div></div></div>' +
      '<span class="chp">👤 <b>' + esc(opts.student || 'معاينة') + '</b></span><span class="chp hm">📘 اختبار <b>' + esc(lvName) + '</b></span><span class="chp hm">⏱️ <b id="dgx-tm">٠٠:٠٠</b></span>' +
      '<span class="chp" id="dgx-cnt"></span><button class="xb" id="dgx-x">✕ إغلاق</button></div><div class="pgb"><i id="dgx-bar"></i></div><div class="body" id="dgx-body"></div></div>');
    document.body.appendChild(o); document.body.style.overflow = 'hidden';
    o.querySelector('#dgx-x').onclick = function () { if (confirm('إغلاق الاختبار؟ لن تُحفظ الإجابات.')) close(); };
    S.tm = setInterval(function () { var e = document.getElementById('dgx-tm'); if (e && S) e.textContent = mmss(Date.now() - S.t0); }, 1000);
    draw();
  }
  function sideHTML(n) {
    var sk = skillsOf(), items = S.o.test.items, cur = items[S.i] ? items[S.i].skill : -1, done = 0;
    for (var i = 0; i < n; i++) if (answered(i)) done++;
    var rows = sk.map(function (s, k) {
      var idx = []; items.forEach(function (it, i) { if (it.skill === k) idx.push(i); });
      if (!idx.length) return '';
      var all = idx.every(answered), c = k === cur;
      return '<div class="sk' + (all ? ' done' : '') + (c ? ' cur' : '') + '" data-go="' + idx[0] + '"><span class="d">' + (all && !c ? '✓' : AR(k + 1)) + '</span>' + esc(s[0]) + '</div>';
    }).join('');
    return '<aside class="side"><h3>مهارات الاختبار</h3>' + rows + '<div class="sum"><span>' + (S.i < n ? 'السؤال ' + AR(S.i + 1) + ' من ' + AR(n) : 'انتهت الأسئلة') + '</span><span>أُنجز ' + AR(Math.round(done * 100 / n)) + '٪</span></div></aside>';
  }
  function draw() {
    var t = S.o.test, n = t.items.length, body = document.getElementById('dgx-body');
    var done = 0; for (var z = 0; z < n; z++) if (answered(z)) done++;
    document.getElementById('dgx-bar').style.width = (S.i >= n ? 100 : Math.round(done * 100 / n)) + '%';
    document.getElementById('dgx-cnt').textContent = S.i < n ? ('سؤال ' + AR(S.i + 1) + ' من ' + AR(n)) : 'النتيجة';
    if (S.i >= n) return drawResult(body);
    var it = t.items[S.i], a = S.ans[S.i], sk = skillsOf(), key = S.o.subject + '-' + S.o.level;
    var h = '<div class="wrap">' + sideHTML(n) + '<main><div class="card' + (S.fresh ? ' in' : '') + '"><div class="qh"><div class="qn">' + AR(S.i + 1) + '</div><div><div class="skl">المهارة: ' + esc((sk[it.skill] || [''])[0]) + '</div><div class="q">' + it.q + '</div></div></div>';
    var sheet = writingBox(key, S.i);
    if (isTeacherQ(it) || sheet) {
      var tip = it.hint || (it.type === 'count' ? 'اطلب من الطالب قراءة النص بصوت واضح، ثم اكتب عدد الكلمات التي قرأها قراءة صحيحة.'
        : sheet ? 'بعد أن يكتب الطالب في الورقة، اضغط على كل عنصر: مرة = صحيح، مرتين = خطأ.' : 'اطلب من الطالب قراءة ما يظهر، واضغط على كل عنصر: مرة = صحيح، مرتين = خطأ.');
      h += '<div class="who t">👨‍🏫 <span><b>للمعلم:</b> ' + tip + '</span></div>';
    } else {
      var stip = it.type === 'order' ? 'اضغط على القطع بالترتيب الصحيح، ويمكن التراجع بالضغط على الخانة.' : it.type === 'inputs' ? 'اكتب الإجابة أو اخترها في كل خانة.' : (it.multi ? 'اختر كل الإجابات الصحيحة.' : 'اختر الإجابة الصحيحة.');
      h += '<div class="who s">🧒 <span><b>للطالب:</b> ' + stip + '</span></div>';
    }
    h += '<div class="qb">' + sheet + (it.vis ? '<div class="vis">' + it.vis + '</div>' : '');
    if (it.type === 'choice') {
      h += '<div class="opts"' + (it.row ? ' style="display:flex;gap:8px;overflow-x:auto;padding-bottom:6px"' : '') + '>' + it.options.map(function (op, k) {
        var sel = it.multi ? (a || []).indexOf(k) >= 0 : a === k;
        return '<button' + (it.row ? ' style="min-width:56px;flex:1;font-size:1.7rem"' : '') + ' class="opt ' + (/^[\u0600-\u06FF\s\d()،\-–]+$/.test(op) ? 'txt' : '') + (sel ? ' sel' : '') + '" data-k="' + k + '">' + op + '</button>';
      }).join('') + '</div>';
    } else if (it.type === 'inputs') {
      h += '<div class="rows">' + it.blanks.map(function (b, k) {
        var v = (a || [])[k] == null ? '' : a[k];
        var ctl = b.choices ? '<select class="ans" data-k="' + k + '"><option value="">—</option>' + b.choices.map(function (c) { return '<option ' + (String(v) === String(c) ? 'selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select>'
          : '<input class="ans" data-k="' + k + '" value="' + esc(v) + '" ' + (b.text ? '' : 'inputmode="numeric"') + ' autocomplete="off">';
        return '<div class="row"><span class="lab">' + b.label + '</span>' + ctl + '</div>';
      }).join('') + '</div>';
    } else if (it.type === 'order') {
      var cur = a || [];
      h += '<div class="slots">' + it.tokens.map(function (_, k) { return '<div class="slot' + (cur[k] != null ? ' f' : '') + '" data-s="' + k + '"><small>' + AR(k + 1) + '</small>' + (cur[k] != null ? it.tokens[cur[k]] : '') + '</div>'; }).join('') + '</div>' +
        '<div class="bank">' + it.tokens.map(function (tk, k) { return '<button class="bk" data-k="' + k + '" ' + (cur.indexOf(k) >= 0 ? 'disabled' : '') + '>' + tk + '</button>'; }).join('') + '</div>' +
        '<div class="hint"><button class="btn gh" id="dgx-reset">↺ إعادة الترتيب</button></div>';
    } else if (it.type === 'teacher') {
      var ok = a || [], bad = S.bad[S.i] || [], N = it.items.length, wide = it.items.some(function (x) { return String(x).replace(/<[^>]+>/g, '').length > 4; });
      h += '<div class="tiles' + (wide ? ' w' : '') + '">' + it.items.map(function (x, k) {
        var c = ok.indexOf(k) >= 0 ? 'ok' : bad.indexOf(k) >= 0 ? 'no' : '';
        return '<button class="tile ' + c + '" data-t="' + k + '">' + x + '<span class="m">' + (c === 'ok' ? '✓' : '✕') + '</span></button>';
      }).join('') + '</div>';
      var nOk = ok.length, rated = nOk + bad.length, C = 2 * Math.PI * 15;
      h += '<div class="tools"><button class="btn g" id="dgx-all">✓ الكل صحيح</button><button class="btn gh" id="dgx-clr">↺ مسح</button>' +
        '<div class="score"><svg width="44" height="44" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" fill="none" stroke="#EDF7F1" stroke-width="4"/><circle cx="18" cy="18" r="15" fill="none" stroke="#16A34A" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + (nOk / N * C) + ' ' + C + '" transform="rotate(-90 18 18)"/></svg>' +
        '<div><span class="big">' + AR(nOk) + '</span> <span class="of">من ' + AR(N) + ' صحيح</span><small>' + (rated ? 'قُيّم ' + AR(rated) + ' من ' + AR(N) + ' · ' + AR(Math.round(nOk / N * 100)) + '٪' : 'لم يُقيَّم بعد') + '</small></div></div></div>';
    } else if (it.type === 'count') {
      h += (it.text ? '<div class="txtbox">' + it.text + '</div>' : '') +
        '<div class="row"><span class="lab">' + (it.label || 'عدد الكلمات الصحيحة') + ' (من ' + AR(it.max) + ')</span><input class="ans cnt" inputmode="numeric" value="' + esc(a == null ? '' : a) + '" autocomplete="off"></div>';
    }
    var dots = n <= 40 ? '<div class="dots">' + t.items.map(function (_, k) { return '<i class="' + (k === S.i ? 'on' : answered(k) ? 'dn' : '') + '"></i>'; }).join('') + '</div>' : '<span></span>';
    h += '</div></div><div class="nav"><button class="btn pv" id="dgx-pv" ' + (S.i ? '' : 'disabled') + '>→ السابق</button>' + dots + '<button class="btn p nx" id="dgx-nx">' + (S.i === n - 1 ? 'إنهاء الاختبار ✓' : 'التالي ←') + '</button></div></main></div>';
    var keep = body.scrollTop; body.innerHTML = h; body.scrollTop = S.fresh ? 0 : keep; S.fresh = false;
    body.querySelectorAll('.sk[data-go]').forEach(function (e) { e.onclick = function () { S.i = +e.dataset.go; S.fresh = true; draw(); }; });
    body.querySelectorAll('.opt[data-k]').forEach(function (b) {
      b.onclick = function () {
        var k = +b.dataset.k;
        if (it.multi) { var arr = (S.ans[S.i] || []).slice(); var p = arr.indexOf(k); if (p >= 0) arr.splice(p, 1); else arr.push(k); S.ans[S.i] = arr; }
        else S.ans[S.i] = k;
        draw();
      };
    });
    var cnt = body.querySelector('.ans.cnt'); if (cnt) { cnt.oninput = function () { S.ans[S.i] = cnt.value; }; }
    body.querySelectorAll('.ans:not(.cnt)').forEach(function (inp) {
      var f = function () { var arr = (S.ans[S.i] || []).slice(); arr[+inp.dataset.k] = inp.value; S.ans[S.i] = arr; };
      inp.oninput = f; inp.onchange = f;
    });
    body.querySelectorAll('.bk').forEach(function (b) {
      b.onclick = function () { var arr = (S.ans[S.i] || []).slice(), k = +b.dataset.k; if (arr.indexOf(k) >= 0) return; var e = arr.indexOf(null); if (e >= 0) arr[e] = k; else if (arr.length < it.tokens.length) arr.push(k); S.ans[S.i] = arr; draw(); };
    });
    body.querySelectorAll('.slot[data-s]').forEach(function (sl) {
      sl.onclick = function () { var arr = (S.ans[S.i] || []).slice(), k = +sl.dataset.s; if (arr[k] == null) return; arr[k] = null; while (arr.length && arr[arr.length - 1] == null) arr.pop(); S.ans[S.i] = arr; draw(); };
    });
    var rs = body.querySelector('#dgx-reset'); if (rs) rs.onclick = function () { S.ans[S.i] = []; draw(); };
    body.querySelectorAll('.tile[data-t]').forEach(function (b) {
      b.onclick = function () {
        var k = +b.dataset.t, ok = (S.ans[S.i] || []).slice(), bad = (S.bad[S.i] || []).slice(), p = ok.indexOf(k), q = bad.indexOf(k);
        if (p >= 0) { ok.splice(p, 1); bad.push(k); } else if (q >= 0) { bad.splice(q, 1); } else ok.push(k);
        S.ans[S.i] = ok; S.bad[S.i] = bad; draw();
      };
    });
    var all = body.querySelector('#dgx-all'); if (all) all.onclick = function () { S.ans[S.i] = it.items.map(function (_, k) { return k; }); S.bad[S.i] = []; draw(); };
    var clr = body.querySelector('#dgx-clr'); if (clr) clr.onclick = function () { S.ans[S.i] = []; S.bad[S.i] = []; draw(); };
    body.querySelector('#dgx-nx').onclick = function () { S.i++; S.fresh = true; draw(); };
    body.querySelector('#dgx-pv').onclick = function () { if (S.i) { S.i--; S.fresh = true; draw(); } };
  }
  function compute() {
    var t = S.o.test, L = LV();
    var got = L.skills.map(function () { return 0; }), pos = L.skills.map(function () { return 0; });
    t.items.forEach(function (it, i) { pos[it.skill] += itemPoints(it); got[it.skill] += score(it, S.ans[i]); });
    return L.skills.map(function (sk, k) { return pos[k] ? Math.round(got[k] / pos[k] * sk[1]) : ''; });
  }
  function hijriToday() { try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }).format(new Date()); } catch (e) { return ''; } }
  function drawResult(body) {
    var L = LV(), sc = compute(), ok = 0, tot = 0, max = 0, rated = 0, lv = +S.o.level, DJ = !!S.o.curriculum;
    var rows = L.skills.map(function (sk, k) {
      var v = sc[k];
      if (v === '') return '<tr><td>' + esc(sk[0]) + '</td><td><div class="br"><i style="width:0"></i></div></td><td>—</td><td><span class="lv x">لا توجد أسئلة</span></td></tr>';
      rated++; tot += v; max += sk[1];
      var pass = v >= sk[2], pct = sk[1] ? Math.round(v / sk[1] * 100) : 0; if (pass) ok++;
      var col = pass ? '#16A34A' : pct >= 50 ? '#D97706' : '#DC2626', tag = pass ? '<span class="lv m">متقن</span>' : pct >= 50 ? '<span class="lv e">' + (DJ ? 'جزئياً' : 'يحتاج دعماً') + '</span>' : '<span class="lv n">غير متقن</span>';
      return '<tr><td>' + esc(sk[0]) + '</td><td><div class="br"><i style="width:' + pct + '%;background:' + col + '"></i></div></td><td>' + AR(v) + ' من ' + AR(sk[1]) + ' <span style="color:#6B6480;font-weight:600;font-size:.76rem">(المحك ' + AR(sk[2]) + ')</span></td><td>' + tag + '</td></tr>';
    }).join('');
    var pct = max ? Math.round(tot / max * 100) : 0, nSk = L.skills.length, mastered = ok / nSk >= 0.8;
    var place = Math.min(mastered ? lv + 1 : lv, 3), lvName = S.o.levelName || NAMES[lv] || ('المستوى ' + lv);
    var weak = L.skills.filter(function (sk, k) { return sc[k] !== '' && sc[k] < sk[2]; }).map(function (s) { return '«' + s[0] + '»'; });
    var C = 2 * Math.PI * 62, mins = Math.max(1, Math.round((Date.now() - S.t0) / 60000));
    body.innerHTML = '<div class="res"><div class="card in"><div class="res-h">' +
      '<div class="donut"><svg width="150" height="150" viewBox="0 0 150 150"><circle cx="75" cy="75" r="62" fill="none" stroke="#F0EDF6" stroke-width="14"/><circle cx="75" cy="75" r="62" fill="none" stroke="' + (mastered ? '#4C3A78' : '#D97706') + '" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + (pct / 100 * C) + ' ' + C + '"/></svg><div class="v"><b>' + AR(pct) + '٪</b><span>الدرجة الكلية</span></div></div>' +
      '<div><h2>' + (DJ ? 'أتقن الطالب ' + AR(ok) + ' من ' + AR(nSk) + ' دروس في منهج ' + lvName : mastered ? 'أتقن الطالب ' + lvName + ' 🎉' : 'لم يتقن الطالب ' + lvName + ' بعد') + '</h2><p>' + (DJ ? 'الدرس متقن عند ٨٠٪ فأكثر، وجزئي من ٥٠٪.' : 'أتقن ' + AR(ok) + ' من ' + AR(nSk) + ' مهارات (المطلوب ٨٠٪ من المهارات).') + (weak.length ? ' يحتاج دعماً في: ' + weak.slice(0, 3).join('، ') + (weak.length > 3 ? ' وغيرها' : '') + '.' : '') + '</p></div>' +
      (DJ ? '<div class="place"><small>الأهداف غير المتقنة</small><b>' + AR(nSk - ok) + ' درس</b><span>تصير أهدافاً في الخطة التربوية الفردية</span></div></div>' : '<div class="place"><small>المستوى المقترح في البرنامج</small><b>' + NAMES[place] + '</b><span>عند اختلاف المادتين يُعتمد الأدنى</span></div></div>') +
      '<div class="kpis"><div class="kpi"><small>المهارات المتقنة</small><b style="color:' + (mastered ? '#16A34A' : '#D97706') + '">' + AR(ok) + ' من ' + AR(nSk) + '</b></div><div class="kpi"><small>الدرجة</small><b>' + AR(tot) + ' من ' + AR(max) + '</b></div>' +
      '<div class="kpi"><small>مدة الاختبار</small><b>' + AR(mins) + ' دقيقة</b></div><div class="kpi"><small>تاريخ التطبيق</small><b>' + hijriToday() + '</b></div></div>' +
      '<div style="overflow-x:auto"><table class="rt"><tr><th>المهارة</th><th style="width:30%">نسبة الإتقان</th><th>الدرجة</th><th>النتيجة</th></tr>' + rows + '</table></div>' +
      '<div class="note" style="padding-top:12px">يمكنك مراجعة الإجابات قبل الاعتماد، وتعديل الدرجات لاحقاً في نموذج النتيجة.</div>' +
      '<div class="res-f"><button class="btn" id="dgx-back">→ مراجعة الإجابات</button>' + (WRITING[S.o.subject + '-' + S.o.level] ? '<a class="btn" href="' + WRITING[S.o.subject + '-' + S.o.level] + '" target="_blank">📚 جميع أوراق الكتابة</a>' : '') +
      '<button class="btn p" id="dgx-ok">' + (S.o.onDone ? '✓ اعتماد النتيجة وحفظها' : 'إغلاق المعاينة') + '</button></div></div></div>';
    body.scrollTop = 0;
    body.querySelector('#dgx-back').onclick = function () { S.i = 0; S.fresh = true; draw(); };
    body.querySelector('#dgx-ok').onclick = function () {
      var cb = S.o.onDone, attempt = { answers: S.ans, wrong: S.bad, at: new Date().toISOString(), minutes: mins, electronic: true };
      close(); if (cb) cb(sc, attempt);
    };
  }
  window.DIAGX = { writing: function (k) { return WRITING[k] || ''; }, run: run, close: close, _score: score, _norm: norm };
})();
