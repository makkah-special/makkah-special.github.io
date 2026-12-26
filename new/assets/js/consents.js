/* نماذج الموافقات — توقيع إلكتروني لولي الأمر
   الحفظ: reports/{prog}/consents/consent-{pin}.json  →  { forms: { id: { agree, sign, at, by } } } */
(function () {
  var PROGN = { yaseer: 'برنامج يسير التعليمي', dumaj: 'برنامج الدمج الفكري' };
  var FORMS = [
    { id: 'enroll', icon: '🏫', t: 'الموافقة على إلحاق الطالب بالبرنامج',
      x: 'أوافق أنا ولي أمر الطالب / {name} على إلحاق ابني في {prog} بمتوسطة مكة المكرمة بجدة للعام الدراسي 1448هـ، وتلقّيه الخدمات التربوية الخاصة المقدمة فيه وفق الأنظمة المعتمدة من وزارة التعليم.' },
    { id: 'assess', icon: '🧪', t: 'الموافقة على التقييم والتشخيص التربوي',
      x: 'أوافق على إجراء الاختبارات التشخيصية والتقييم التربوي لابني / {name} من قِبل فريق قسم ذوي الإعاقة بالمدرسة، بهدف تحديد مستواه واحتياجاته، مع الحفاظ على سرية النتائج واستخدامها لأغراض تعليمية فقط.' },
    { id: 'iep', icon: '🎯', t: 'الموافقة على الخطة التربوية الفردية',
      x: 'أوافق على الخطة التربوية الفردية المعدّة لابني / {name} للفصلين الدراسيين الأول والثاني من العام الدراسي 1448هـ بما فيها من أهداف ومدد زمنية، وأتعهد بمتابعتها والتعاون مع المعلم في تنفيذها.' },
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
      var r = F[f.id], st = r ? (r.agree ? '<span class="cf-st ok">✅ موافق</span>' : '<span class="cf-st no">✖ غير موافق</span>') : '<span class="cf-st wait">⏳ بانتظار التوقيع</span>';
      var body = r ? '<div class="cf-x">' + text(f) + '</div><div class="cf-done"><span>القرار: <b>' + (r.agree ? 'موافق' : 'غير موافق') + '</b></span><span>التاريخ: <b>' + esc(fmt(r.at)) + '</b></span>' + (r.sign ? '<img src="' + esc(r.sign) + '" alt="التوقيع">' : '') + '</div>' +
        '<div class="cf-a"><button data-re="' + f.id + '">✏️ تعديل التوقيع</button></div>'
        : '<div class="cf-x">' + text(f) + '</div><div class="cf-ch"><label><input type="radio" name="cf-' + f.id + '" value="1" checked> موافق</label><label><input type="radio" name="cf-' + f.id + '" value="0"> غير موافق</label></div>' +
          '<div class="cf-pad" data-pad="' + f.id + '"><canvas></canvas><div class="cf-ph">✍️ ارسم توقيعك هنا</div></div><div class="cf-a"><button class="p" data-sign="' + f.id + '">✅ تأكيد وتوقيع</button><button data-clr="' + f.id + '">🗑️ مسح</button></div>';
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
      var b = e.target.closest('[data-tg],[data-sign],[data-clr],[data-re]'); if (!b) return;
      if (b.dataset.tg) { S.open = S.open === b.dataset.tg ? null : b.dataset.tg; render(); return; }
      if (b.dataset.clr) { var el = host.querySelector('[data-pad="' + b.dataset.clr + '"]'); var c = el.querySelector('canvas'); c.getContext('2d').clearRect(0, 0, c.width, c.height); el._ink = false; el.querySelector('.cf-ph').style.display = 'flex'; return; }
      if (b.dataset.re) { if (!confirm('سيتم إلغاء التوقيع الحالي لهذا النموذج لتوقيعه من جديد. متابعة؟')) return; var old = S.data.forms[b.dataset.re]; delete S.data.forms[b.dataset.re]; if (!(await save(S.data))) { S.data.forms[b.dataset.re] = old; alert('تعذّر الحفظ، حاول مرة أخرى'); } render(); return; }
      if (b.dataset.sign) {
        var id = b.dataset.sign, pd = host.querySelector('[data-pad="' + id + '"]');
        if (!pd._ink) { alert('⚠️ يرجى رسم توقيعك في المربع أولاً'); return; }
        var ag = (host.querySelector('input[name="cf-' + id + '"]:checked') || {}).value !== '0';
        b.disabled = true; b.textContent = '⏳ جاري الحفظ...';
        S.data.forms[id] = { agree: ag, sign: pd.querySelector('canvas').toDataURL('image/png'), at: new Date().toISOString(), by: 'ولي الأمر' };
        S.data.name = S.name; S.data.pin = S.pin; S.data.program = S.prog;
        var ok = false; try { ok = await save(S.data); } catch (er) {}
        if (!ok) { delete S.data.forms[id]; b.disabled = false; b.textContent = '✅ تأكيد وتوقيع'; alert('تعذّر حفظ التوقيع، تأكد من الاتصال وحاول مرة أخرى'); return; }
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
  async function renderStatus(host, prog, pin, url) {
    var h = typeof host === 'string' ? document.getElementById(host) : host; if (!h) return;
    h.innerHTML = '<div style="color:#6E5F82;font-size:.85rem">⏳ جارٍ تحميل النماذج...</div>';
    var d = await loadFor(prog, pin, url); h.innerHTML = statusHTML(d);
  }
  window.CONSENTS = { FORMS: FORMS, mount: mount, loadFor: loadFor, statusHTML: statusHTML, renderStatus: renderStatus };
})();
