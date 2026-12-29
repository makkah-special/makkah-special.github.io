/* مسار اعتماد الخطة التربوية الفردية (حسب الدليل التنظيمي):
   معلم المادة يعتمد ويوقّع ← وكيل الشؤون التعليمية يعتمد نهائياً (أو مدير المدرسة إذا فوّض لنفسه) ← مدير المدرسة يضيف توقيعه «اطلاع» اختيارياً.
   كل اعتماد يُختم بتوقيع صاحبه المحفوظ. وتعديل الخطة بعد اعتمادها يعيدها للمعلم.
   MKAppr.render(host, prog, pin, opts) */
(function () {
  'use strict';
  var CSS = '.mka{border:1px solid #EEE7F8;border-radius:14px;padding:10px 12px;margin:8px 0;background:#FCFBFE;font-family:Tajawal,Cairo,sans-serif}.mka h5{margin:0 0 8px;font-size:14px;color:#3F2E63;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.mka .ch{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.mka .st{border:1px solid #EEE7F8;border-radius:10px;padding:6px 8px;text-align:center;background:#fff;min-width:0}.mka .st b{display:block;font-size:12px;color:#5B4A7A}.mka .st small{display:block;font-size:11px;color:#7A6B93}.mka .st img{max-height:28px;max-width:100%;display:block;margin:2px auto}.mka .st.ok{border-color:#86EFAC;background:#F0FDF4}.mka .st.now{border-color:#FCD34D;background:#FFFBEB}.mka .ac{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.mka button{font:800 12.5px Tajawal,Cairo,sans-serif;border:0;border-radius:10px;padding:7px 12px;cursor:pointer;background:#6B4C9A;color:#fff}.mka button.o{background:#fff;color:#6B4C9A;border:1.5px solid #D9CCEE}.mka button.w{background:#FEF3C7;color:#92400E}.mka .rv{background:#FDF2F8;border:1px solid #FBCFE8;color:#9D174D;border-radius:10px;padding:6px 10px;font-size:12.5px;margin-bottom:8px}.mka .nt{font-size:11.5px;color:#7A6B93;margin-top:6px}@media(max-width:560px){.mka .ch{grid-template-columns:1fr}}';
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function css() { if (document.getElementById('mka-css')) return; var s = document.createElement('style'); s.id = 'mka-css'; s.textContent = CSS; document.head.appendChild(s); }
  function hj(iso) { if (!iso) return ''; try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso)); } catch (e) { return ''; } }
  function subjName(prog, k) { if (prog === 'dumaj' && window.DUMAJ && DUMAJ.SUBJ[k]) return DUMAJ.SUBJ[k].icon + ' ' + DUMAJ.SUBJ[k].name; return { arabic: '📖 لغتي', math: '🔢 الرياضيات' }[k] || k; }
  function toast(t) { if (window.showToast) return window.showToast(t); if (window.LeaderHub && LeaderHub.api) return LeaderHub.api.toast(t); alert(t); }
  function stBox(lbl, x, now) { if (x && x.skip) return '<div class="st ok"><b>' + lbl + '</b><small>⏭️ لا يلزم</small><small>المعلم هو مشرف البرنامج</small></div>'; return '<div class="st' + (x ? ' ok' : now ? ' now' : '') + '"><b>' + lbl + '</b>' + (x ? (x.sig ? '<img src="' + E(x.sig) + '" alt="">' : '') + '<small>✅ ' + E(x.name || '') + '</small><small>' + E(hj(x.at)) + '</small>' : '<small>' + (now ? '⏳ بانتظار الاعتماد' : '—') + '</small>') + '</div>'; }
  async function render(host, prog, pin, opts) {
    if (typeof host === 'string') host = document.getElementById(host); if (!host) return;
    css(); opts = opts || {};
    host.innerHTML = '<div class="mka" style="color:#7A6B93">⏳ جارٍ تحميل حالة اعتماد الخطط...</div>';
    var S; try { S = await MAAK.json('iep_state', { prog: prog, pin: String(pin) }); } catch (e) { host.innerHTML = ''; return; }
    var ks = Object.keys(S.plans || {}); if (opts.only) ks = ks.filter(function (k) { return k === opts.only; });
    if (!ks.length) { host.innerHTML = opts.quiet ? '' : '<div class="mka" style="color:#7A6B93">لا توجد خطة محفوظة للاعتماد بعد — احفظ الخطة أولاً.</div>'; return; }
    var finLbl = S.finalRole === 'principal' ? 'مدير المدرسة' : 'وكيل الشؤون التعليمية';
    host.innerHTML = (S.revision ? '<div class="mka"><div class="rv">🔁 طلب تعديل: ' + E(S.revision.notes || '') + (S.revision.by ? ' — ' + E(S.revision.by) : '') + '<br><small>عدّل الخطة واحفظها ثم اعتمدها من جديد.</small></div></div>' : '') + ks.map(function (k) {
      var x = S.plans[k], st = x.stage, c = S.can || {};
      var finByP = x.final ? (x.final.role || 'principal') === 'principal' : S.finalRole === 'principal';
      var my = (st === 'teacher' && c.teacher) || (st === 'final' && c.final);
      var canAck = st === 'done' && c.ack && !finByP && !x.ack;
      var lbl = st === 'teacher' ? '✍️ اعتماد المعلم وتوقيعه' : '🖋️ الاعتماد النهائي وتوقيعه';
      return '<div class="mka"><h5>📘 ' + E(subjName(prog, k)) + (st === 'done' ? ' <span style="background:#DCFCE7;color:#15803D;border-radius:99px;padding:1px 9px;font-size:11px">معتمدة نهائياً ✓</span>' : '') + '</h5><div class="ch">' +
        stBox('معلم المادة', x.teacher || (st === 'done' ? { name: 'اعتماد سابق', at: '' } : null), st === 'teacher') +
        stBox('وكيل الشؤون التعليمية', finByP ? (st === 'done' ? { name: 'اعتمدها المدير', at: '' } : null) : x.final, st === 'final' && !finByP) +
        stBox(finByP ? 'مدير المدرسة · اعتماد' : 'مدير المدرسة · اطلاع', finByP ? x.final : x.ack, (st === 'final' && finByP) || canAck) + '</div>' +
        '<div class="ac">' + (my ? '<button data-mka="appr" data-k="' + k + '">' + lbl + '</button>' : '') + (canAck ? '<button data-mka="ack" data-k="' + k + '">👁️ اطلاع وتوقيع المدير</button>' : '') + (c.revise && st !== 'teacher' ? '<button class="w" data-mka="rev" data-k="' + k + '">🔁 طلب تعديل</button>' : '') + '<button class="o" data-mka="sig">✍️ توقيعي</button>' + (S.admin && (x.teacher || x.final) ? '<button class="o" data-mka="reset" data-k="' + k + '" style="color:#B45309">↩️ إلغاء الاعتماد (مدير المنصة)</button>' : '') + '</div>' +
        (st !== 'done' && !my ? '<div class="nt">' + (st === 'teacher' ? 'بانتظار اعتماد معلم المادة' : 'بانتظار الاعتماد النهائي من ' + finLbl) + '</div>' : '') +
        (st === 'done' && !finByP && !x.ack && !c.ack ? '<div class="nt">اطلاع مدير المدرسة اختياري، والخطة معتمدة.</div>' : '') + '</div>';
    }).join('');
    host.onclick = async function (e) {
      var b = e.target.closest('[data-mka]'); if (!b) return; var k = b.dataset.k;
      if (b.dataset.mka === 'sig') { if (window.MKSign) await MKSign.open(); return; }
      if (b.dataset.mka === 'rev') { var n = prompt('ملاحظات طلب التعديل على خطة ' + subjName(prog, k) + ' (تصل للمعلم):'); if (!n || !n.trim()) return; try { await MAAK.json('iep_revise', { prog: prog, pin: String(pin), subj: k, notes: n.trim() }); toast('🔁 أُرسل طلب التعديل للمعلم'); render(host, prog, pin, opts); if (opts.onChange) opts.onChange(); } catch (er) { toast('⚠️ ' + er.message); } return; }
      if (b.dataset.mka === 'reset') {
        if (!confirm('إلغاء كل اعتمادات خطة ' + subjName(prog, k) + '؟\nترجع الخطة بانتظار اعتماد معلم المادة من جديد.')) return;
        b.disabled = true;
        try { await MAAK.json('iep_reset', { prog: prog, pin: String(pin), subj: k }); toast('↩️ أُلغي الاعتماد'); render(host, prog, pin, opts); if (opts.onChange) opts.onChange(); }
        catch (er) { b.disabled = false; toast('⚠️ ' + er.message); }
        return;
      }
      if (b.dataset.mka === 'ack') {
        if (!S.hasSig && window.MKSign) { var im = await MKSign.ensure(); if (!im) return; }
        if (!confirm('إضافة توقيعك «اطلاع» على خطة ' + subjName(prog, k) + '؟')) return;
        b.disabled = true;
        try { await MAAK.json('iep_ack', { prog: prog, pin: String(pin), subj: k }); toast('✅ تم الاطلاع والتوقيع'); render(host, prog, pin, opts); if (opts.onChange) opts.onChange(); }
        catch (er) { b.disabled = false; if (/توقيعك/.test(er.message) && window.MKSign) { await MKSign.open(); } else toast('⚠️ ' + er.message); }
        return;
      }
      if (b.dataset.mka === 'appr') {
        if (opts.beforeApprove && (await opts.beforeApprove(k)) === false) return;
        if (!S.hasSig && window.MKSign) { var img = await MKSign.ensure(); if (!img) return; }
        if (!confirm('اعتماد خطة ' + subjName(prog, k) + ' ووضع توقيعك عليها؟')) return;
        b.disabled = true;
        try { await MAAK.json('iep_appr', { prog: prog, pin: String(pin), subj: k }); toast('✅ تم الاعتماد والتوقيع'); render(host, prog, pin, opts); if (opts.onChange) opts.onChange(); }
        catch (er) { b.disabled = false; if (/توقيعك/.test(er.message) && window.MKSign) { await MKSign.open(); } else toast('⚠️ ' + er.message); }
      }
    };
  }
  window.MKAppr = { render: render };
})();
