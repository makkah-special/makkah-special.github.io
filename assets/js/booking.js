/* منصة مَعَاك — حجز موعد بين ولي الأمر والمعلم
   المعلم يحدد أوقاته المتاحة مرة واحدة، وولي الأمر يختار الوقت المناسب حضورياً أو اتصالاً. */
(function () {
  if (window.MKBook) return;
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function AR(v) { return String(v).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function hDay(iso) { try { var d = new Date(iso + 'T12:00:00'); return d.toLocaleDateString('ar-SA-u-ca-islamic-umalqura-nu-arab', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return iso; } }
  function hTime(t) { var p = String(t).split(':'), h = +p[0], m = p[1]; var s = (h % 12 || 12) + ':' + m + (h < 12 ? ' ص' : ' م'); return AR(s); }
  function toast(m) { var t = document.createElement('div'); t.className = 'mkb-toast'; t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 3200); }
  function iso(d) { var z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); }
  var css = document.createElement('style');
  css.textContent = '.mkb{font-family:Cairo,Tajawal,sans-serif;direction:rtl}.mkb .bx{background:#fff;border:1px solid #E7E0F3;border-radius:16px;padding:14px;margin:10px 14px}' +
    '.mkb h4{margin:0 0 8px;color:#2E2148;font-size:1rem}.mkb .mu{color:#6E5F82;font-size:.84rem;line-height:1.8}.mkb .day{font-weight:800;color:#3F2E63;font-size:.88rem;margin:10px 0 4px}' +
    '.mkb .sl{display:inline-block;border:1.5px solid #DCD2EE;border-radius:10px;padding:6px 11px;margin:3px;font-weight:800;font-size:.85rem;background:#fff;cursor:pointer;font-family:inherit;color:#2E2148}.mkb .sl.on{background:#3F2E63;color:#fff;border-color:#3F2E63}.mkb .sl.bk{background:#FFF5DB;border-color:#F2D58C;color:#7A5410;cursor:default}' +
    '.mkb .btn{border:0;border-radius:12px;padding:9px 16px;font-family:inherit;font-weight:900;font-size:.9rem;cursor:pointer;background:linear-gradient(135deg,#3F2E63,#8B6ABF);color:#fff}.mkb .btn.o{background:#F1ECF9;color:#4C2F7A}.mkb .btn.gd{background:linear-gradient(135deg,#D7A24A,#F0C46A);color:#2E2148}.mkb .btn.r{background:#FDECEC;color:#B91C1C}.mkb .btn:disabled{opacity:.5}' +
    '.mkb .in{width:100%;box-sizing:border-box;border:1.5px solid #DCD2EE;border-radius:10px;padding:9px 11px;font-family:inherit;font-size:.9rem;margin-top:6px}.mkb .ok{background:#EEF9F1;border-color:#BFE6CB}.mkb .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between}' +
    '.mkb table{width:100%;border-collapse:collapse;font-size:.82rem}.mkb td,.mkb th{border-bottom:1px solid #F1ECF9;padding:6px;text-align:center}.mkb th{color:#6E5F82}.mkb td:first-child{text-align:right;font-weight:800;white-space:nowrap}' +
    '.mkb .tg{width:34px;height:28px;border-radius:8px;border:1.5px solid #E4DAF3;background:#fff;cursor:pointer}.mkb .tg.on{background:#16A34A;border-color:#16A34A}.mkb .tg.bk{background:#F0C46A;border-color:#D7A24A;cursor:not-allowed}' +
    '.mkb-toast{position:fixed;bottom:22px;left:50%;transform:translateX(-50%);background:#2E2148;color:#fff;padding:10px 18px;border-radius:12px;font-family:Cairo,sans-serif;font-weight:700;z-index:2147483001}@media print{.mkb{display:none}}';
  document.head.appendChild(css);

  // ================================================== ولي الأمر
  async function parent(hostId) {
    var h = document.getElementById(hostId); if (!h || !window.MAAK) return;
    var s = MAAK.session(); if (!s || s.kind !== 'student') return;
    h.className = 'mkb'; h.innerHTML = '<div class="bx mu">⏳ جارٍ تحميل المواعيد…</div>';
    var r; try { r = await MAAK.json('bk_parent'); } catch (e) { h.innerHTML = ''; return; }
    if (!r.teacher) { h.innerHTML = '<div class="bx"><h4>📅 حجز لقاء مع المعلم</h4><div class="mu">لم يُسند معلم لطالبك بعد.</div></div>'; return; }
    var up = (r.mine || []).filter(function (x) { return !x.past; })[0];
    var html = '<div class="bx' + (up ? ' ok' : '') + '"><h4>📅 حجز لقاء مع ' + E(r.teacher.name || 'المعلم') + '</h4>';
    if (up) {
      html += '<div class="mu" style="color:#11612F;font-size:.95rem"><b>✅ موعدك:</b> ' + E(hDay(up.date)) + ' — ' + E(hTime(up.time)) + ' · ' + E(up.mode) + (up.topic ? '<br>الموضوع: ' + E(up.topic) : '') + '</div><div style="margin-top:8px"><button class="btn r" data-cancel="' + E(up.id) + '">إلغاء الموعد</button></div></div>';
      h.innerHTML = html; bindP(h, hostId); return;
    }
    if (!r.slots.length) { h.innerHTML = html + '<div class="mu">لا توجد أوقات متاحة حالياً. يحدد المعلم أوقاته قريباً — أو تواصل مع المدرسة.</div></div>'; return; }
    var byDay = {}; r.slots.forEach(function (x) { (byDay[x.date] = byDay[x.date] || []).push(x); });
    html += '<div class="mu">اختر الوقت المناسب لك:</div>' + Object.keys(byDay).map(function (d) { return '<div class="day">' + E(hDay(d)) + '</div>' + byDay[d].map(function (x) { return '<button class="sl" data-slot="' + E(x.id) + '" data-modes="' + E((x.modes || []).join('|')) + '">' + E(hTime(x.time)) + '</button>'; }).join(''); }).join('') +
      '<div id="mkb-form" style="display:none;margin-top:10px"><div class="day">نوع اللقاء</div><div id="mkb-modes"></div><input class="in" id="mkb-topic" maxlength="200" placeholder="موضوع اللقاء (اختياري): مثال مناقشة الخطة الفردية"><div style="margin-top:10px;text-align:center"><button class="btn gd" data-book>✅ تأكيد الحجز</button></div></div></div>';
    h.innerHTML = html; bindP(h, hostId);
  }
  function bindP(h, hostId) {
    if (h.dataset.mkb) return; h.dataset.mkb = '1';
    var sel = null, mode = '';
    h.addEventListener('click', async function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.slot) {
        sel = b.dataset.slot; h.querySelectorAll('[data-slot]').forEach(function (x) { x.classList.toggle('on', x === b); });
        var modes = (b.dataset.modes || 'حضوري|اتصال').split('|'); mode = modes[0];
        h.querySelector('#mkb-modes').innerHTML = modes.map(function (m, i) { return '<button class="sl' + (i ? '' : ' on') + '" data-mode="' + E(m) + '">' + (m === 'اتصال' ? '📞 ' : '🏫 ') + E(m) + '</button>'; }).join('');
        h.querySelector('#mkb-form').style.display = ''; return;
      }
      if (b.dataset.mode) { mode = b.dataset.mode; h.querySelectorAll('[data-mode]').forEach(function (x) { x.classList.toggle('on', x === b); }); return; }
      if (b.dataset.book != null) {
        if (!sel) return; b.disabled = true;
        try { await MAAK.json('bk_book', { id: sel, mode: mode, topic: (h.querySelector('#mkb-topic') || {}).value || '' }); toast('✅ تم الحجز، وبيوصل للمعلم'); h.dataset.mkb = ''; parent(hostId); }
        catch (x) { b.disabled = false; toast('⚠️ ' + (x && x.message || 'تعذر الحجز')); h.dataset.mkb = ''; parent(hostId); }
        return;
      }
      if (b.dataset.cancel) { if (!confirm('إلغاء الموعد؟')) return; try { await MAAK.json('bk_cancel', { id: b.dataset.cancel }); toast('تم إلغاء الموعد'); } catch (x) { toast('⚠️ تعذر الإلغاء'); } h.dataset.mkb = ''; parent(hostId); }
    });
  }

  // ================================================== المعلم
  var TIMES = ['07:00', '07:45', '08:30', '09:15', '10:00', '10:45', '11:30', '12:15'];
  function schoolDays(n) { var out = [], d = new Date(); d.setHours(12); while (out.length < n) { d.setDate(d.getDate() + 1); var w = d.getDay(); if (w >= 0 && w <= 4) out.push(iso(d)); } return out; }
  async function teacher(hostId) {
    var h = document.getElementById(hostId); if (!h || !window.MAAK) return;
    h.className = 'mkb'; h.innerHTML = '<div class="bx mu">⏳ جارٍ التحميل…</div>';
    var r; try { r = await MAAK.json('bk_mine'); } catch (e) { h.innerHTML = '<div class="bx mu">⚠️ تعذر تحميل المواعيد</div>'; return; }
    var slots = r.slots || [], booked = slots.filter(function (x) { return x.booked; }), on = {}, bk = {};
    slots.forEach(function (x) { var k = x.date + ' ' + x.time; if (x.booked) bk[k] = 1; else on[k] = 1; });
    var days = schoolDays(10), modes = (slots.filter(function (x) { return !x.booked; })[0] || {}).modes || ['حضوري', 'اتصال'];
    var html = '<div class="bx"><h4>📋 المواعيد المحجوزة</h4>' + (booked.length ? booked.map(function (x) { return '<div class="row" style="border-top:1px solid #F1ECF9;padding:8px 0"><div><b>' + E(x.booked.name || 'ولي أمر') + '</b><div class="mu">' + E(hDay(x.date)) + ' — ' + E(hTime(x.time)) + ' · ' + E(x.booked.mode) + (x.booked.topic ? ' · ' + E(x.booked.topic) : '') + '</div></div><button class="btn r" data-tcancel="' + E(x.id) + '">إلغاء</button></div>'; }).join('') : '<div class="mu">لا توجد مواعيد محجوزة.</div>') + '</div>' +
      '<div class="bx"><h4>🗓️ أوقاتي المتاحة لأولياء الأمور</h4><div class="mu">اضغط على المربعات لتحديد الأوقات المتاحة في الأسبوعين القادمين، ثم «حفظ». الأخضر متاح، والأصفر محجوز.</div>' +
      '<div style="overflow-x:auto;margin-top:8px"><table><tr><th>اليوم</th>' + TIMES.map(function (t) { return '<th>' + E(hTime(t)) + '</th>'; }).join('') + '</tr>' +
      days.map(function (d) { return '<tr><td>' + E(hDay(d)) + '</td>' + TIMES.map(function (t) { var k = d + ' ' + t; return '<td><button class="tg' + (bk[k] ? ' bk' : on[k] ? ' on' : '') + '" data-k="' + k + '"' + (bk[k] ? ' disabled title="محجوز"' : '') + '></button></td>'; }).join('') + '</tr>'; }).join('') + '</table></div>' +
      '<div class="row" style="margin-top:10px"><div><label class="mu"><input type="checkbox" id="mkb-m1"' + (modes.indexOf('حضوري') >= 0 ? ' checked' : '') + '> 🏫 حضوري</label> &nbsp; <label class="mu"><input type="checkbox" id="mkb-m2"' + (modes.indexOf('اتصال') >= 0 ? ' checked' : '') + '> 📞 اتصال</label></div><div><button class="btn o" data-rowall>تحديد الكل</button> <button class="btn" data-save>💾 حفظ الأوقات</button></div></div></div>';
    h.innerHTML = html;
    if (h.dataset.mkb) return; h.dataset.mkb = '1';
    h.addEventListener('click', async function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.k && !b.disabled) { b.classList.toggle('on'); return; }
      if (b.dataset.rowall != null) { var all = h.querySelectorAll('.tg:not(.bk)'), anyOff = [].some.call(all, function (x) { return !x.classList.contains('on'); }); all.forEach(function (x) { x.classList.toggle('on', anyOff); }); return; }
      if (b.dataset.save != null) {
        var md = []; if (h.querySelector('#mkb-m1').checked) md.push('حضوري'); if (h.querySelector('#mkb-m2').checked) md.push('اتصال'); if (!md.length) { toast('اختر نوع لقاء واحداً على الأقل'); return; }
        var list = [].map.call(h.querySelectorAll('.tg.on'), function (x) { var p = x.dataset.k.split(' '); return { date: p[0], time: p[1], modes: md }; });
        b.disabled = true; try { var rr = await MAAK.json('bk_set', { slots: list }); toast('✅ حُفظت ' + AR(rr.count) + ' أوقات متاحة'); } catch (x) { toast('⚠️ تعذر الحفظ'); } b.disabled = false; return;
      }
      if (b.dataset.tcancel) { if (!confirm('إلغاء هذا الموعد؟ سيظهر لولي الأمر أنه أُلغي.')) return; try { await MAAK.json('bk_cancel', { id: b.dataset.tcancel }); toast('تم الإلغاء'); } catch (x) { toast('⚠️ تعذر الإلغاء'); } h.dataset.mkb = ''; teacher(hostId); }
    });
  }
  window.MKBook = { parent: parent, teacher: teacher };
})();
