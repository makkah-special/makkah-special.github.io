/* توقيعي الإلكتروني: يرسمه الموظف مرة واحدة ويُحفظ في حسابه (محمي)، ويُستخدم تلقائياً في كل اعتماد يقوم به.
   MKSign.open() يفتح نافذة الرسم/التغيير · MKSign.get() يرجع التوقيع المحفوظ · MKSign.ensure() يطلب الرسم إن لم يوجد */
(function () {
  'use strict';
  var C = { img: null, loaded: false };
  var CSS = '#mks{position:fixed;inset:0;background:rgba(20,10,40,.55);z-index:10050;display:none;align-items:center;justify-content:center;padding:12px;font-family:Tajawal,Cairo,Tahoma,sans-serif;direction:rtl}#mks.on{display:flex}#mks .bx{background:#fff;border-radius:18px;width:min(520px,96vw);padding:16px 18px;box-shadow:0 20px 50px rgba(0,0,0,.3)}#mks h3{margin:0 0 4px;font-size:17px;color:#2E2148}#mks p{margin:0 0 10px;font-size:12.5px;color:#6E5F82}#mks canvas{width:100%;height:170px;border:2px dashed #CDBDE6;border-radius:14px;background:#FCFBFE;touch-action:none;display:block}#mks .cur{border:1px solid #EEE7F8;border-radius:12px;padding:8px;text-align:center;margin-bottom:10px;background:#FBFAFE}#mks .cur img{max-height:70px;max-width:100%}#mks .rw{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}#mks button{font:800 13px Tajawal,Cairo,sans-serif;border:0;border-radius:10px;padding:9px 14px;cursor:pointer}#mks .p{background:#6B4C9A;color:#fff}#mks .o{background:#fff;color:#6B4C9A;border:1.5px solid #D9CCEE}#mks .g{background:#16A34A;color:#fff}#mks .m{font-size:12px;color:#B91C1C;min-height:16px;margin-top:6px}';
  async function get(force) { if (C.loaded && !force) return C.img; try { var r = await MAAK.json('sig_get'); C.img = r.img || ''; } catch (e) { C.img = ''; } C.loaded = true; return C.img; }
  function ui() {
    if (document.getElementById('mks')) return document.getElementById('mks');
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var d = document.createElement('div'); d.id = 'mks';
    d.innerHTML = '<div class="bx"><h3>✍️ توقيعي الإلكتروني</h3><p>ارسم توقيعك مرة واحدة ويُحفظ في حسابك. يُضاف تلقائياً في خانة توقيعك عند كل اعتماد (الخطط، نماذج الموافقات...). تقدر تغيّره في أي وقت.</p><div class="cur" id="mks-cur"></div><canvas id="mks-c"></canvas><div class="m" id="mks-m"></div><div class="rw"><button class="g" id="mks-save">💾 حفظ التوقيع</button><button class="o" id="mks-clr">↺ مسح الرسم</button><button class="o" id="mks-x">إغلاق</button></div></div>';
    document.body.appendChild(d);
    var cv = d.querySelector('#mks-c'), ctx = null, drawing = false, has = false, last = null;
    function fit() { var r = cv.getBoundingClientRect(), dp = window.devicePixelRatio || 1; cv.width = r.width * dp; cv.height = r.height * dp; ctx = cv.getContext('2d'); ctx.scale(dp, dp); ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#1E2A78'; has = false; }
    function pos(e) { var r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return { x: t.clientX - r.left, y: t.clientY - r.top }; }
    function down(e) { e.preventDefault(); drawing = true; last = pos(e); }
    function move(e) { if (!drawing) return; e.preventDefault(); var p = pos(e); ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p; has = true; }
    function up() { drawing = false; }
    ['mousedown', 'touchstart'].forEach(function (ev) { cv.addEventListener(ev, down, { passive: false }); });
    ['mousemove', 'touchmove'].forEach(function (ev) { cv.addEventListener(ev, move, { passive: false }); });
    ['mouseup', 'mouseleave', 'touchend'].forEach(function (ev) { cv.addEventListener(ev, up); });
    d._fit = fit; d._has = function () { return has; };
    d.querySelector('#mks-clr').onclick = fit;
    d.querySelector('#mks-x').onclick = function () { close(false); };
    d.addEventListener('click', function (e) { if (e.target === d) close(false); });
    d.querySelector('#mks-save').onclick = async function () {
      var m = d.querySelector('#mks-m'); if (!has) { m.textContent = 'ارسم توقيعك داخل المربع أولاً'; return; }
      // قصّ الفراغ حول التوقيع
      var w = cv.width, h = cv.height, data = ctx.getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = 0, y1 = 0;
      for (var y = 0; y < h; y += 2) for (var x = 0; x < w; x += 2) { if (data[(y * w + x) * 4 + 3] > 10) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
      var pad = 8, cw = Math.max(10, x1 - x0 + pad * 2), ch = Math.max(10, y1 - y0 + pad * 2), out = document.createElement('canvas'), sc = Math.min(1, 400 / cw);
      out.width = Math.round(cw * sc); out.height = Math.round(ch * sc); out.getContext('2d').drawImage(cv, x0 - pad, y0 - pad, cw, ch, 0, 0, out.width, out.height);
      var img = out.toDataURL('image/png'); this.disabled = true; m.textContent = '';
      try { await MAAK.json('sig_set', { img: img }); C.img = img; C.loaded = true; close(true); toast('✅ تم حفظ توقيعك'); } catch (e) { m.textContent = e.message || 'تعذر الحفظ'; } this.disabled = false;
    };
    return d;
  }
  var resolver = null;
  function close(ok) { var d = document.getElementById('mks'); if (d) d.classList.remove('on'); if (resolver) { var r = resolver; resolver = null; r(ok ? C.img : null); } }
  function toast(t) { var e = document.getElementById('lh-toast') || document.getElementById('toast'); if (window.showToast) return window.showToast(t); if (e) { e.textContent = t; e.classList.add('on', 'show'); setTimeout(function () { e.classList.remove('on', 'show'); }, 2500); } }
  async function open() {
    var d = ui(); d.classList.add('on'); var img = await get();
    d.querySelector('#mks-cur').innerHTML = img ? '<div style="font-size:12px;color:#6E5F82;margin-bottom:4px">توقيعك المحفوظ حالياً:</div><img src="' + img + '" alt="التوقيع">' : '<div style="font-size:12.5px;color:#92400E">لا يوجد توقيع محفوظ بعد</div>';
    d.querySelector('#mks-m').textContent = ''; setTimeout(d._fit, 30);
    return new Promise(function (res) { resolver = res; });
  }
  async function ensure() { var img = await get(); if (img) return img; return open(); }
  window.MKSign = { get: get, open: open, ensure: ensure };
})();
