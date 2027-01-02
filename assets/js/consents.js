/* نماذج الموافقات — توقيع إلكتروني لولي الأمر
   الحفظ: reports/{prog}/consents/consent-{pin}.json  →  { forms: { id: { agree, sign, at, by } } } */
(function () {
  var PROGN = { yaseer: 'برنامج يسير التعليمي', dumaj: 'برنامج الدمج الفكري' };
  var FORMS = [
    { id: 'enroll', icon: '🏫', t: 'الموافقة على إلحاق الطالب بالبرنامج',
      x: 'أوافق أنا ولي أمر الطالب / {name} على إلحاق ابني في {prog} بمدرسة مكة المكرمة المتوسطة بجدة للعام الدراسي ' + MK_YEAR + 'هـ، وتلقّيه الخدمات التربوية الخاصة المقدمة فيه وفق الأنظمة المعتمدة من وزارة التعليم.' },
    { id: 'assess', icon: '🧪', t: 'الموافقة على التقييم والتشخيص التربوي',
      x: 'أوافق على إجراء الاختبارات التشخيصية والتقييم التربوي لابني / {name} من قِبل فريق قسم ذوي الإعاقة بالمدرسة، بهدف تحديد مستواه واحتياجاته، مع الحفاظ على سرية النتائج واستخدامها لأغراض تعليمية فقط.' },
    { id: 'iep', icon: '🎯', t: 'الموافقة على الخطة التربوية الفردية',
      x: 'أوافق على الخطة التربوية الفردية المعدّة لابني / {name} للفصلين الدراسيين الأول والثاني من العام الدراسي ' + MK_YEAR + 'هـ بما فيها من أهداف ومدد زمنية، وأتعهد بمتابعتها والتعاون مع المعلم في تنفيذها.' },
    { id: 'homework', icon: '🏠', t: 'التعهد بالمتابعة المنزلية',
      x: 'أتعهد بمتابعة أوراق العمل والواجبات الأسبوعية لابني / {name} في المنزل، وتشجيعه على إنجازها، والتواصل مع المعلم عند وجود أي صعوبة.' },
    { id: 'activities', icon: '🚌', t: 'الموافقة على المشاركة في الأنشطة والرحلات',
      x: 'أوافق على مشاركة ابني / {name} في الأنشطة اللاصفية والرحلات المدرسية التي ينظمها البرنامج تحت إشراف المدرسة، على أن يتم إشعاري بمواعيدها مسبقاً.' },
    { id: 'photo', icon: '📷', t: 'الموافقة على التصوير لأغراض التوثيق',
      x: 'أوافق على تصوير ابني / {name} أثناء الأنشطة التعليمية لأغراض التوثيق الداخلي في ملف الطالب وملف إنجاز المعلم فقط، دون نشر الصور خارج المدرسة.' }
  ];
  var CSS = '.cf-list{display:flex;flex-direction:column;gap:14px}.cf{border:1.5px solid #E4DCF2;border-radius:14px;background:#fff;overflow:hidden}' +
    '.cf-h{display:flex;align-items:center;gap:10px;padding:12px 16px;cursor:pointer;background:#FBF9FE}.cf-h b{flex:1;color:#3F2E63;font-size:.95rem}' +
    '.cf-st{font-size:.75rem;font-weight:800;padding:3px 10px;border-radius:20px;white-space:nowrap}.cf-st.ok{background:#DCFCE7;color:#166534}.cf-st.no{background:#FEE2E2;color:#991B1B}.cf-st.wait{background:#FEF3C7;color:#92400E}' +
    '.cf-b{padding:14px 16px;border-top:1px solid #EFEAF7;display:none}.cf.open .cf-b{display:block}.cf-x{line-height:2;font-size:.9rem;color:#333;background:#FAF8FD;border-radius:10px;padding:10px 14px;margin-bottom:12px}' +
    '.cf-ch{display:flex;gap:10px;margin-bottom:12px;flex-wrap:wrap}.cf-ch label{display:flex;align-items:center;gap:6px;border:1.5px solid #E4DCF2;border-radius:10px;padding:7px 14px;cursor:pointer;font-weight:700;font-size:.85rem}' +
    '.cf-ch input{accent-color:#6B4FA8}.cf-pad{position:relative;height:150px;border:2px dashed #C9B8E8;border-radius:12px;background:#fff;touch-action:none}.cf-pad canvas{width:100%;height:100%;display:block}' +
    '.cf-ph{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#A89BC2;font-size:.85rem;pointer-events:none}' +
    '.cf-a{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}.cf-a button{font-family:inherit;font-weight:700;font-size:.85rem;border-radius:9px;padding:8px 16px;cursor:pointer;border:1.5px solid #E4DCF2;background:#fff;color:#3F2E63}' +
    '.cf-a button.p{background:linear-gradient(135deg,#3F2E63,#8B6ABF);color:#fff;border:0}.cf-a button:disabled{opacity:.6}' +
    '.cf-done{display:flex;gap:14px;align-items:center;flex-wrap:wrap;font-size:.85rem;color:#444}.cf-done img{height:70px;border:1px solid #EFEAF7;border-radius:8px;background:#fff;padding:4px}' +
    '.cf-sum{font-size:.85rem;color:#6E5F82;margin-bottom:12px;font-weight:700}';
  var S = {};
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function path() { return 'reports/' + S.prog + '/consents/consent-' + S.pin + '.json'; }
  function fmt(iso) { try { return new Date(iso).toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }); } catch (e) { return ''; } }
  async function load() {
    try { var r = await fetch(S.url + '/storage/v1/object/public/' + path() + '?t=' + Date.now()); if (r.ok) { var d = await r.json(); return d && d.forms ? d : { forms: {} }; } } catch (e) {}
    return { forms: {} };
  }
  async function save(d) {
    var r = await fetch(S.url + '/storage/v1/object/' + path(), { method: 'POST', headers: { apikey: S.key, Authorization: 'Bearer ' + S.key, 'Content-Type': 'application/json', 'x-upsert': 'true' }, body: JSON.stringify(d) });
    return r.ok;
  }
  function text(f) { return esc(f.x).replace('{name}', '<b>' + esc(S.name) + '</b>').replace('{prog}', esc(PROGN[S.prog] || 'البرنامج')); }
  function render() {
    var host = document.getElementById(S.host); if (!host) return;
    var F = S.data.forms, n = FORMS.filter(function (f) { return F[f.id]; }).length;
    host.innerHTML = '<style>' + CSS + '</style><div class="cf-sum">✍️ تم توقيع ' + n + ' من ' + FORMS.length + ' نماذج — اضغط على النموذج لقراءته وتوقيعه إلكترونياً</div><div class="cf-list">' + FORMS.map(function (f) {
      var r = F[f.id], ed = S.editing && S.editing[f.id], hs = (S.data.history || {})[f.id] || [];
      var st = ed ? '<span class="cf-st wait">✏️ تعديل القرار</span>' : r ? (r.agree ? '<span class="cf-st ok">✅ موافق</span>' : '<span class="cf-st no">✖ غير موافق</span>') : '<span class="cf-st wait">⏳ بانتظار التوقيع</span>';
      var hist = hs.length ? '<div style="font-size:.78rem;color:#7A6B93;margin-top:6px">🕘 قرارات سابقة: ' + hs.map(function (x) { return (x.agree ? 'موافق' : 'غير موافق') + ' (' + esc(fmt(x.at)) + ')'; }).join(' ← ') + '</div>' : '';
      var body = r && !ed ? '<div class="cf-x">' + text(f) + '</div><div class="cf-done"><span>القرار: <b>' + (r.agree ? 'موافق' : 'غير موافق') + '</b></span><span>التاريخ: <b>' + esc(fmt(r.at)) + '</b></span>' + (r.sign ? '<img src="' + esc(r.sign) + '" alt="التوقيع">' : '') + '</div>' +
        hist + '<div class="cf-a"><button data-re="' + f.id + '">✏️ تعديل القرار والتوقيع</button></div>'
        : '<div class="cf-x">' + text(f) + '</div>' + (ed ? '<div style="font-size:.82rem;color:#8A5A00;background:#FFF6D9;border-radius:10px;padding:6px 10px;margin-bottom:6px">قرارك الحالي: <b>' + (r.agree ? 'موافق' : 'غير موافق') + '</b> (' + esc(fmt(r.at)) + ') — يبقى محفوظاً في السجل.</div>' : '') + '<div class="cf-ch"><label><input type="radio" name="cf-' + f.id + '" value="1"' + (ed && !r.agree ? '' : ' checked') + '> موافق</label><label><input type="radio" name="cf-' + f.id + '" value="0"' + (ed && !r.agree ? ' checked' : '') + '> غير موافق</label></div>' +
          '<div class="cf-pad" data-pad="' + f.id + '"><canvas></canvas><div class="cf-ph">✍️ ارسم توقيعك هنا</div></div><div class="cf-a"><button class="p" data-sign="' + f.id + '">✅ تأكيد وتوقيع</button><button data-clr="' + f.id + '">🗑️ مسح</button>' + (ed ? '<button data-cancel="' + f.id + '">إلغاء</button>' : '') + '</div>';
      return '<div class="cf' + (S.open === f.id ? ' open' : '') + '" data-f="' + f.id + '"><div class="cf-h" data-tg="' + f.id + '"><span style="font-size:1.3rem">' + f.icon + '</span><b>' + esc(f.t) + '</b>' + st + '</div><div class="cf-b">' + body + '</div></div>';
    }).join('') + '</div>';
    host.querySelectorAll('.cf.open .cf-pad').forEach(pad);
  }
  function pad(el) {
    var c = el.querySelector('canvas'), ph = el.querySelector('.cf-ph'), x = c.getContext('2d'), on = false; el._ink = false;
    function fit() { if (c.width !== el.clientWidth || c.height !== el.clientHeight) { c.width = el.clientWidth; c.height = el.clientHeight; } x.strokeStyle = '#1E1B4B'; x.lineWidth = 2.5; x.lineCap = 'round'; x.lineJoin = 'round'; }
    fit();
    function p(e) { var r = c.getBoundingClientRect(); return { x: (e.clientX - r.left) * c.width / r.width, y: (e.clientY - r.top) * c.height / r.height }; }
    c.addEventListener('pointerdown', function (e) { if (!el._ink) fit(); on = true; c.setPointerCapture(e.pointerId); var q = p(e); x.beginPath(); x.moveTo(q.x, q.y); ph.style.display = 'none'; el._ink = true; });
    c.addEventListener('pointermove', function (e) { if (!on) return; var q = p(e); x.lineTo(q.x, q.y); x.stroke(); });
    ['pointerup', 'pointercancel'].forEach(function (k) { c.addEventListener(k, function () { on = false; }); });
  }
  function bind() {
    var host = document.getElementById(S.host); if (!host || host._cf) return; host._cf = 1;
    host.addEventListener('click', async function (e) {
      var b = e.target.closest('[data-tg],[data-sign],[data-clr],[data-re],[data-cancel]'); if (!b) return;
      if (b.dataset.tg) { S.open = S.open === b.dataset.tg ? null : b.dataset.tg; render(); return; }
      if (b.dataset.clr) { var el = host.querySelector('[data-pad="' + b.dataset.clr + '"]'); var c = el.querySelector('canvas'); c.getContext('2d').clearRect(0, 0, c.width, c.height); el._ink = false; el.querySelector('.cf-ph').style.display = 'flex'; return; }
      if (b.dataset.cancel) { delete S.editing[b.dataset.cancel]; render(); return; }
      if (b.dataset.re) {
        // التعديل لا يحذف التوقيع الحالي: يُحفظ القرار الجديد فقط عند التوقيع، ويبقى السابق في السجل
        var stg = ''; try { if (window.MAAK && MAAK.json) stg = ((await MAAK.json('capr_get', {})) || {}).stage || ''; } catch (x) { stg = ''; }
        if (stg === 'done' && !confirm('النماذج معتمدة من المدرسة، وتعديلك سيعيدها للاعتماد من جديد.\nهل تريد المتابعة؟')) return;
        S.editing = S.editing || {}; S.editing[b.dataset.re] = true; S.open = b.dataset.re; render(); return;
      }
      if (b.dataset.sign) {
        var id = b.dataset.sign, pd = host.querySelector('[data-pad="' + id + '"]');
        if (!pd._ink) { alert('⚠️ يرجى رسم توقيعك في المربع أولاً'); return; }
        var ag = (host.querySelector('input[name="cf-' + id + '"]:checked') || {}).value !== '0';
        b.disabled = true; b.textContent = '⏳ جاري الحفظ...';
        var prev = S.data.forms[id];
        S.data.forms[id] = { agree: ag, sign: pd.querySelector('canvas').toDataURL('image/png'), at: new Date().toISOString(), by: 'ولي الأمر' };
        S.data.name = S.name; S.data.pin = S.pin; S.data.program = S.prog;
        var ok = false; try { ok = await save(S.data); } catch (er) {}
        if (!ok) { if (prev) S.data.forms[id] = prev; else delete S.data.forms[id]; b.disabled = false; b.textContent = '✅ تأكيد وتوقيع'; alert('تعذّر حفظ التوقيع، تأكد من الاتصال وحاول مرة أخرى'); return; }
        if (S.editing) delete S.editing[id];
        try { var fresh = await load(); if (fresh && fresh.forms && fresh.forms[id]) S.data = fresh; } catch (er) {}
        var nx = FORMS.filter(function (f) { return !S.data.forms[f.id]; })[0]; S.open = nx ? nx.id : null; render();
        if (typeof showToast === 'function') showToast('✅ تم حفظ التوقيع');
      }
    });
  }
  async function mount(host, o) {
    S = { host: host, prog: o.prog || 'yaseer', pin: String(o.pin || ''), name: o.name || '', url: o.url, key: o.key, open: null, data: { forms: {} } };
    var h = document.getElementById(host); if (!h) return; h.innerHTML = '<div class="cf-sum">⏳ جاري تحميل النماذج...</div>';
    var pin = S.pin, d = await load(); if (S.pin !== pin) return; S.data = d;
    var first = FORMS.filter(function (f) { return !d.forms[f.id]; })[0]; S.open = first ? first.id : null;
    render(); bind();
  }
  // عرض حالة النماذج للمعلم والمشرف (قراءة فقط)
  async function loadFor(prog, pin, url) {
    if (window.MAAK && MAAK.json) { try { var dd = await MAAK.json('get', { path: prog + '/consents/consent-' + pin + '.json' }); return dd && dd.forms ? dd : { forms: {} }; } catch (e) { return { forms: {} }; } }
    try { var r = await fetch(url + '/storage/v1/object/public/reports/' + prog + '/consents/consent-' + pin + '.json?t=' + Date.now()); if (r.ok) { var d = await r.json(); return d && d.forms ? d : { forms: {} }; } } catch (e) {}
    return { forms: {} };
  }
  function statusHTML(d) {
    var F = (d && d.forms) || {}, n = FORMS.filter(function (f) { return F[f.id]; }).length;
    return '<style>.cfs{width:100%;border-collapse:collapse;font-size:.85rem}.cfs td{border-bottom:1px solid #EFEAF7;padding:7px 6px;vertical-align:middle}.cfs img{height:34px;background:#fff;border:1px solid #EFEAF7;border-radius:6px}' +
      '.cfs .b{font-size:.72rem;font-weight:800;padding:2px 9px;border-radius:20px;white-space:nowrap}.cfs .ok{background:#DCFCE7;color:#166534}.cfs .no{background:#FEE2E2;color:#991B1B}.cfs .w{background:#FEF3C7;color:#92400E}</style>' +
      '<div style="font-size:.82rem;font-weight:700;color:#6E5F82;margin-bottom:6px">وقّع ولي الأمر ' + n + ' من ' + FORMS.length + ' نماذج</div><table class="cfs">' + FORMS.map(function (f) {
        var r = F[f.id];
        return '<tr><td style="width:26px">' + f.icon + '</td><td style="font-weight:700;color:#3F2E63">' + esc(f.t) + '</td><td>' + (r ? (r.agree ? '<span class="b ok">✅ موافق</span>' : '<span class="b no">✖ غير موافق</span>') : '<span class="b w">⏳ لم يوقّع</span>') + '</td>' +
          '<td style="color:#6E5F82;white-space:nowrap">' + (r ? esc(fmt(r.at)) : '') + '</td><td>' + (r && r.sign ? '<img src="' + esc(r.sign) + '" alt="التوقيع">' : '') + '</td></tr>';
      }).join('') + '</table>';
  }
  // ---------- اعتماد النماذج: معلم المادة يعتمد كل نموذج ← وكيل الشؤون التعليمية يعتمد نهائياً ← اطلاع المدير (اختياري) ----------
  var ACSS = '<style>.cap .cfs td{vertical-align:middle}.cap .ab{font-size:.72rem;font-weight:800;padding:2px 9px;border-radius:20px;white-space:nowrap;display:inline-block}.cap .ab.ok{background:#E8F7EE;color:#11612F}.cap .ab.w{background:#FEF3C7;color:#92400E}.cap .ab.r{background:#FDECEC;color:#B91C1C}' +
    '.cap .ch{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}.cap .ch>div{border:1.5px solid #E7E0F3;border-radius:12px;padding:10px;text-align:center;background:#fff}.cap .ch>div.done{border-color:#86D19E;background:#F3FBF5}.cap .ch b{display:block;color:#3F2E63;font-size:.86rem}.cap .ch small{display:block;color:#6E5F82;font-size:.74rem;line-height:1.7;margin-top:3px}' +
    '.cap button{font-family:inherit;font-weight:800;font-size:.78rem;border-radius:9px;padding:6px 12px;cursor:pointer;border:0;background:linear-gradient(135deg,#3F2E63,#8B6ABF);color:#fff;margin-top:6px}.cap button.o{background:#F1ECF9;color:#4C2F7A}.cap button:disabled{opacity:.55}.cap .tl{display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap;margin-top:10px}' +
    '@media(max-width:560px){.cap .ch{grid-template-columns:1fr}}</style>';
  function hdate(iso) { return iso ? fmt(iso) : ''; }
  function capHTML(d, A, can) {
    var F = (d && d.forms) || {}, n = FORMS.filter(function (f) { return F[f.id]; }).length, AF = (A && A.forms) || {};
    var rows = FORMS.map(function (f) {
      var r = F[f.id], a = AF[f.id], col;
      if (!r) col = '';
      else if (a && a.valid) col = '<span class="ab ok">✅ اعتمده: ' + esc(a.name) + '</span>';
      else col = (a && !a.valid ? '<span class="ab r">أعاد ولي الأمر التوقيع</span> ' : '<span class="ab w">بانتظار المعلم</span> ') + (can && can.teacher ? '<button data-capt="' + f.id + '">اعتماد</button>' : '');
      return '<tr><td style="width:26px">' + f.icon + '</td><td style="font-weight:700;color:#3F2E63">' + esc(f.t) + '</td><td>' + (r ? (r.agree ? '<span class="b ok">✅ موافق</span>' : '<span class="b no">✖ غير موافق</span>') : '<span class="b w">⏳ لم يوقّع</span>') + '</td>' +
        '<td style="color:#6E5F82;white-space:nowrap">' + (r ? esc(fmt(r.at)) : '') + (r && (d.history || {})[f.id] && d.history[f.id].length ? '<br><span class="ab w" title="' + esc(d.history[f.id].map(function (x) { return (x.agree ? 'موافق' : 'غير موافق') + ' ' + fmt(x.at); }).join(' ← ')) + '">✏️ عُدّل ' + d.history[f.id].length + '×</span>' : '') + (r && r.viaSupport ? '<br><span class="ab w">عبر الدعم الفني</span>' : '') + '</td><td>' + (r && r.sign ? '<img src="' + esc(r.sign) + '" alt="التوقيع">' : '') + '</td><td>' + col + '</td></tr>';
    }).join('');
    var st = (A && A.stage) || '', pend = (A && A.pending) || [];
    var tDone = n > 0 && !pend.length;
    var box1 = '<div class="' + (tDone && n === FORMS.length ? 'done' : '') + '"><b>١. معلم المادة</b><small>' + (tDone ? 'اعتمد ' + n + ' نموذج' : pend.length ? pend.length + ' نموذج بانتظار الاعتماد' : 'لا توجد نماذج موقّعة') + '</small>' + (can && can.teacher && pend.length ? '<button data-capall>✅ اعتماد كل النماذج</button>' : '') + '</div>';
    var fin = A && A.principal, finByP = fin ? (fin.role || 'principal') === 'principal' : (A && A.finalRole) === 'principal';
    var box2 = '<div class="' + (fin && !finByP ? 'done' : '') + '"><b>٢. وكيل الشؤون التعليمية</b><small>' + (fin && !finByP ? '✅ اعتمده نهائياً: ' + esc(fin.name) + '<br>' + esc(hdate(fin.at)) : fin ? 'اعتمدها المدير' : st === 'final' && !finByP ? 'بانتظار الاعتماد النهائي' : st === 'parent' ? 'بانتظار اكتمال توقيع ولي الأمر' : '—') + '</small>' + (can && can.final && st === 'final' && !finByP ? '<button data-capp>🖋️ اعتماد نهائي</button>' : '') + '</div>';
    var pri = finByP ? fin : (A && A.ack);
    var box3 = '<div class="' + (pri ? 'done' : '') + '"><b>٣. مدير المدرسة · ' + (finByP ? 'اعتماد' : 'اطلاع') + '</b><small>' + (pri ? '✅ ' + (finByP ? 'اعتمده نهائياً: ' : 'اطّلع: ') + esc(pri.name) + '<br>' + esc(hdate(pri.at)) : finByP && st === 'final' ? 'بانتظار الاعتماد النهائي' : st === 'done' ? 'اختياري' : '—') + '</small>' + (can && can.final && st === 'final' && finByP ? '<button data-capp>🖋️ اعتماد نهائي</button>' : '') + (can && can.ack && st === 'done' && fin && !finByP && !(A && A.ack) ? '<button data-capack>👁️ اطلاع وتوقيع</button>' : '') + '</div>';
    return ACSS + '<div class="cap"><div style="font-size:.82rem;font-weight:700;color:#6E5F82;margin-bottom:6px">وقّع ولي الأمر ' + n + ' من ' + FORMS.length + ' نماذج</div>' + statusHTML(d).replace(/^[\s\S]*?<table class="cfs">/, '<table class="cfs">').replace(/<table class="cfs">[\s\S]*<\/table>/, '<table class="cfs">' + rows + '</table>') +
      '<div class="ch">' + box1 + box2 + box3 + '</div><div class="tl"><small style="color:#6E5F82">التسلسل: معلم المادة يعتمد ← وكيل الشؤون التعليمية يعتمد نهائياً ← اطلاع المدير (اختياري)</small>' + (n ? '<button class="o" data-capprint>🖨️ طباعة النماذج</button>' : '') + '</div>' +
      (A && A.admin && (n || A.principal) ? '<div class="tl" style="border-top:1px dashed #E6DFF2;padding-top:8px;margin-top:8px"><small style="color:#B45309">🛠️ أدوات مدير المنصة (للتجارب):</small>' + (A.principal ? '<button class="o" data-capreset="final">↩️ إلغاء الاعتماد النهائي</button>' : '') + (n ? '<button class="o" data-capreset="all" style="color:#B0413E">🗑️ تصفير النماذج والتواقيع</button>' : '') + '</div>' : '') + '</div>';
  }
  function printForms(d, A, name, prog) {
    var F = (d && d.forms) || {}, AF = (A && A.forms) || {}, base = location.href.replace(/[^/]*$/, '');
    var pages = FORMS.filter(function (f) { return F[f.id]; }).map(function (f) {
      var r = F[f.id], a = AF[f.id];
      var tx = esc(f.x).replace('{name}', '<b>' + esc(name || '') + '</b>').replace('{prog}', esc(PROGN[prog] || 'البرنامج'));
      return '<div class="f"><h3>' + f.icon + ' ' + esc(f.t) + '</h3><p>' + tx + '</p><div class="rw"><div><b>قرار ولي الأمر:</b> ' + (r.agree ? '✅ موافق' : '✖ غير موافق') + '<br><b>التاريخ:</b> ' + esc(fmt(r.at)) + (r.viaSupport ? '<br><span style="color:#B45309">⚠️ وُقّع من حساب الدعم الفني (' + esc(r.viaSupport) + ') — ليس توقيع ولي الأمر</span>' : '') + '</div><div class="sg">' + (r.sign ? '<img src="' + esc(r.sign) + '" alt="">' : '') + '<small>توقيع ولي الأمر</small></div></div>' +
        ((d.history || {})[f.id] && d.history[f.id].length ? '<div class="ap" style="color:#7A4A00">🕘 قرارات سابقة: ' + d.history[f.id].map(function (x) { return (x.agree ? 'موافق' : 'غير موافق') + ' (' + esc(fmt(x.at)) + ')'; }).join(' ← ') + '</div>' : '') +
        '<div class="ap">اعتماد المعلم: ' + (a && a.valid ? '<b>' + esc(a.name) + '</b> — ' + esc(fmt(a.at)) : '—') + '</div></div>';
    }).join('');
    var lastT = FORMS.map(function (f) { return AF[f.id]; }).filter(function (a) { return a && a.valid; }).sort(function (a, b) { return String(a.at).localeCompare(String(b.at)); }).pop();
    var sgI = function (x) { return x && x.sig ? '<img src="' + esc(x.sig) + '" alt="التوقيع" style="max-height:38px;max-width:160px;display:block;margin:2px auto">' : ''; };
    var fin = A && A.principal, finByP = fin ? (fin.role || 'principal') === 'principal' : false, dep = finByP ? null : fin, pri = finByP ? fin : (A && A.ack);
    var cellS = function (x, note) { return sgI(x) + '<span>' + (x ? esc(x.name) + '<br>' + (note ? note + ' · ' : '') + esc(fmt(x.at)) : '') + '</span>'; };
    var sig = '<div class="sigs"><div><b>معلم المادة</b>' + cellS(lastT) + '</div>' +
      '<div><b>وكيل الشؤون التعليمية</b>' + cellS(dep, 'اعتماد') + '</div><div><b>مدير المدرسة</b>' + cellS(pri, finByP ? 'اعتماد' : 'اطلاع') + '</div></div>';
    var w = window.open('', '_blank'); if (!w) return;
    w.document.write('<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>نماذج موافقات ولي الأمر — ' + esc(name || '') + '</title><style>@page{size:A4;margin:10mm}body{font-family:Cairo,Tahoma,sans-serif;color:#111;margin:0}' +
      '.hd{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:700;line-height:1.7;border-bottom:3px solid #3F2E63;padding-bottom:8px;margin-bottom:10px}.hd img{height:64px}h1{text-align:center;color:#3F2E63;font-size:20px;margin:6px 0 4px}.sub{text-align:center;color:#444;font-size:13px;margin-bottom:10px}' +
      '.f{border:1px solid #bbb;border-radius:10px;padding:8px 12px;margin-bottom:8px;break-inside:avoid}.f h3{margin:0 0 4px;color:#3F2E63;font-size:14px}.f p{margin:0 0 6px;font-size:12.5px;line-height:1.9}.rw{display:flex;justify-content:space-between;align-items:center;font-size:12px;gap:10px}.sg{text-align:center}.sg img{height:46px;display:block;margin:0 auto}.sg small{color:#666}' +
      '.ap{font-size:11.5px;color:#11612F;border-top:1px dashed #ccc;margin-top:6px;padding-top:4px}.sigs{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:14px;text-align:center;break-inside:avoid}.sigs div{border:1px solid #bbb;border-radius:10px;padding:8px;min-height:64px}.sigs b{display:block;color:#3F2E63;font-size:13px}.sigs span{font-size:12px;line-height:1.7}' +
      '*{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body><div class="hd"><div>المملكة العربية السعودية<br>وزارة التعليم<br>الإدارة العامة للتعليم بمحافظة جدة<br>مدرسة مكة المكرمة المتوسطة — قسم ذوي الإعاقة</div><img src="' + base + 'moe-logo-print.png" alt=""><div style="text-align:left">العام الدراسي ' + MK_YEAR_AR + 'هـ</div></div>' +
      '<h1>نماذج موافقات ولي الأمر</h1><div class="sub">الطالب: <b>' + esc(name || '') + '</b> — ' + esc(PROGN[prog] || '') + '</div>' + pages + sig + '<script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script></body></html>');
    w.document.close();
  }
  async function renderStatus(host, prog, pin, url, name) {
    var h = typeof host === 'string' ? document.getElementById(host) : host; if (!h) return;
    h.innerHTML = '<div style="color:#6E5F82;font-size:.85rem">⏳ جارٍ تحميل النماذج...</div>';
    var d = await loadFor(prog, pin, url), A = null;
    try { if (window.MAAK) A = await MAAK.json('capr_get', { prog: prog, pin: pin }); } catch (e) { A = null; }
    if (!A) { h.innerHTML = statusHTML(d); return; }
    h.innerHTML = capHTML(d, A, A.can);
    h.onclick = async function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.capprint != null) return printForms(d, A, name, prog);
      if (b.dataset.capreset) {
        var all = b.dataset.capreset === 'all';
        if (!confirm(all ? 'تصفير نماذج هذا الطالب؟\nيُمسح توقيع ولي الأمر على كل النماذج وكل الاعتمادات، وترجع النماذج بانتظار توقيع ولي الأمر.' : 'إلغاء الاعتماد النهائي واطلاع المدير؟\nترجع النماذج بانتظار الاعتماد النهائي من وكيل الشؤون التعليمية.')) return;
        b.disabled = true;
        try { await MAAK.json('capr_reset', { prog: prog, pin: pin, mode: all ? 'all' : 'final' }); } catch (x) { alert(x && x.message || 'تعذر التنفيذ'); }
        return renderStatus(h, prog, pin, url, name);
      }
      var act = b.dataset.capt ? ['capr_teacher', { prog: prog, pin: pin, forms: [b.dataset.capt] }] : b.dataset.capall != null ? ['capr_teacher', { prog: prog, pin: pin }] : b.dataset.capp != null ? ['capr_final', { prog: prog, pin: pin }] : b.dataset.capack != null ? ['capr_ack', { prog: prog, pin: pin }] : null;
      if (!act) return;
      if (window.MKSign && !(await MKSign.ensure())) return; // التوقيع المحفوظ يُضاف للاعتماد
      b.disabled = true;
      try { await MAAK.json(act[0], act[1]); } catch (x) { alert(x && x.message || 'تعذر الحفظ'); }
      renderStatus(h, prog, pin, url, name);
    };
  }
  window.CONSENTS = { FORMS: FORMS, mount: mount, loadFor: loadFor, statusHTML: statusHTML, renderStatus: renderStatus, printForms: printForms };
})();
