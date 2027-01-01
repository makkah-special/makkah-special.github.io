/* مَعَاك — إضافات الاستخدام: التثبيت على الجوال، جرس التنبيهات، الجولة التعريفية،
   الملخص الأسبوعي لولي الأمر، وزر التقرير الشهري للإدارة. يعتمد على maak-secure.js */
(function () {
  if (!window.MAAK || /[?&]embed=1/.test(location.search)) return;
  var PAGE = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  function ses() { try { return MAAK.session(); } catch (e) { return null; } }
  function uid() { var s = ses(); return s ? (s.kind === 'student' ? 'p:' + s.prog + ':' + s.p : 's:' + (s.u || '')) : ''; }
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function AR(v) { return String(v).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  // تواريخ الإشعارات بالهجري (مثل 2026-12-28 أو 2027-01-20 09:00)
  function hSub(t) {
    var H = function (d, o) { try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', o).format(new Date(d + 'T12:00:00')); } catch (e) { return d; } };
    return AR(String(t || '').replace(/(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})/g, function (m, d, hh, mm) { var h = +hh; return H(d, { weekday: 'long', day: 'numeric', month: 'long' }) + ' — ' + ((h % 12) || 12) + ':' + mm + (h < 12 ? ' ص' : ' م'); })
      .replace(/(\d{4}-\d{2}-\d{2})/g, function (m, d) { return H(d, { day: 'numeric', month: 'long' }) + ' هـ'; }));
  }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function css(id, t) { if (document.getElementById(id)) return; var s = document.createElement('style'); s.id = id; s.textContent = t; document.head.appendChild(s); }
  function ready(fn) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn); else fn(); }
  function ago(iso) {
    var t = Date.parse(iso); if (!t) return ''; var m = Math.round((Date.now() - t) / 60000);
    if (m < 0) { try { return new Intl.DateTimeFormat('ar-SA-u-nu-arab', { weekday: 'long', hour: 'numeric', minute: '2-digit' }).format(new Date(t)); } catch (e) { return ''; } }
    function n(v, one, two, few, many) { return v === 1 ? one : v === 2 ? two : AR(v) + (v <= 10 ? ' ' + few : ' ' + many); }
    if (m < 2) return 'الآن'; if (m < 60) return 'قبل ' + n(m, 'دقيقة', 'دقيقتين', 'دقائق', 'دقيقة'); var h = Math.round(m / 60); if (h < 24) return 'قبل ' + n(h, 'ساعة', 'ساعتين', 'ساعات', 'ساعة');
    var d = Math.round(h / 24); return d === 1 ? 'أمس' : 'قبل ' + n(d, 'يوم', 'يومين', 'أيام', 'يوماً');
  }
  var FONT = "Tajawal,Cairo,'Segoe UI',Tahoma,sans-serif";

  css('mkx-css', '' +
    '.mkx-bell{position:relative;width:40px;height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.1);color:#fff;display:inline-grid;place-items:center;cursor:pointer;font-size:18px;flex:none;padding:0}' +
    '.mkx-bell.lt{background:#fff;border-color:#E6DEF2;color:#3F2E63}' +
    '@media(max-width:900px){#lh .mkx-tpw .mkx-bell.lt{display:none}}' + // على الجوال يكفي جرس الشريط العلوي
    '.mkx-bell .n{position:absolute;top:-6px;left:-6px;min-width:19px;height:19px;border-radius:99px;background:#C0392B;color:#fff;font:900 11px/19px ' + FONT + ';padding:0 5px;border:2px solid #fff;text-align:center}' +
    '.mkx-bell.fab{position:fixed;left:14px;bottom:14px;z-index:2147482990;width:50px;height:50px;border-radius:16px;background:linear-gradient(135deg,#3F2E63,#8B6ABF);box-shadow:0 10px 26px rgba(28,16,51,.35)}' +
    '.mkx-dd{position:fixed;z-index:2147483100;width:min(360px,calc(100vw - 20px));max-height:min(70vh,520px);overflow:auto;background:#fff;border:1px solid #E6DEF2;border-radius:16px;box-shadow:0 18px 50px rgba(28,16,51,.3);font-family:' + FONT + ';direction:rtl;text-align:right;color:#1E1430}' +
    '.mkx-dd .h{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid #EEE8F7;position:sticky;top:0;background:#fff}' +
    '.mkx-dd .h b{color:#3F2E63;font-size:15px}.mkx-dd .h button{border:0;background:none;color:#8B6ABF;font:700 12px ' + FONT + ';cursor:pointer}' +
    '.mkx-dd .it{display:flex;gap:10px;padding:11px 14px;border-bottom:1px solid #F3EFF9;cursor:default}.mkx-dd .it.u{background:#FBF8FF}' +
    '.mkx-dd .it .ic{flex:none;width:34px;height:34px;border-radius:10px;background:#F1EBFA;display:grid;place-items:center;font-size:16px}' +
    '.mkx-dd .it b{display:block;font-size:13px;line-height:1.5}.mkx-dd .it small{display:block;color:#6E5F82;font-size:11.5px;line-height:1.5}' +
    '.mkx-dd .it a{display:inline-block;margin-top:4px;font-size:12px;font-weight:800;color:#5B3F8C}' +
    '.mkx-dd .it.click{cursor:pointer}.mkx-dd .it.click:hover{background:#F7F3FD}' +
    '.mkx-dd .em{padding:26px 14px;text-align:center;color:#6E5F82;font-size:13px}' +
    '.mkx-dd .f{padding:10px 14px;text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center}.mkx-dd .f .pushb{background:linear-gradient(135deg,#3F2E63,#8B6ABF)!important;color:#fff!important}.mkx-dd .pushh{font-size:11.5px;color:#6E5F82;line-height:1.8;font-weight:700}.mkx-dd .f button{border:0;background:#F1EBFA;color:#5B3F8C;border-radius:10px;padding:8px 14px;font:800 12px ' + FONT + ';cursor:pointer}' +
    '.mkx-sheet{position:fixed;left:10px;right:10px;bottom:10px;z-index:2147483050;max-width:460px;margin:0 auto;background:#fff;border:1px solid #E6DEF2;border-radius:18px;box-shadow:0 14px 40px rgba(28,16,51,.3);padding:14px;display:flex;gap:12px;align-items:center;font-family:' + FONT + ';direction:rtl;color:#1E1430;animation:mkxUp .35s ease}' +
    '@keyframes mkxUp{from{transform:translateY(30px);opacity:0}to{transform:none;opacity:1}}' +
    '.mkx-sheet img{width:48px;height:48px;border-radius:13px;flex:none;background:#1C1033}' +
    '.mkx-sheet b{display:block;font-size:14.5px}.mkx-sheet p{margin:2px 0 0;font-size:12px;color:#6E5F82;line-height:1.6}' +
    '.mkx-btn{border:0;border-radius:11px;padding:9px 16px;font:800 13px ' + FONT + ';cursor:pointer;white-space:nowrap}' +
    '.mkx-btn.g{background:linear-gradient(135deg,#D7A24A,#F1C470);color:#2A1A4A}.mkx-btn.p{background:linear-gradient(135deg,#3F2E63,#8B6ABF);color:#fff}.mkx-btn.l{background:#F1EBFA;color:#5B3F8C}' +
    '.mkx-x{border:0;background:none;color:#9b8fb0;font-size:18px;cursor:pointer;padding:4px;flex:none}' +
    '.mkx-ios{position:fixed;inset:0;z-index:2147483060;background:rgba(28,16,51,.55);display:flex;align-items:flex-end;justify-content:center;font-family:' + FONT + ';direction:rtl}' +
    '.mkx-ios .bx{background:#fff;border-radius:20px 20px 0 0;padding:20px 18px 26px;width:100%;max-width:480px}.mkx-ios h3{margin:0 0 12px;color:#3F2E63;font-size:17px}' +
    '.mkx-ios ol{margin:0 0 14px;padding:0 18px 0 0;font-size:14px;line-height:2}.mkx-ios .ico{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:7px;background:#F1EBFA;vertical-align:middle;margin:0 3px}' +
    '.mkx-tour-hl{position:fixed;z-index:2147483070;border-radius:12px;box-shadow:0 0 0 3px #F1C470,0 0 0 9999px rgba(28,16,51,.58);pointer-events:none;transition:all .25s}' +
    '.mkx-tour{position:fixed;z-index:2147483080;width:min(330px,calc(100vw - 24px));background:#fff;border-radius:16px;padding:14px;box-shadow:0 14px 36px rgba(0,0,0,.3);font-family:' + FONT + ';direction:rtl;color:#1E1430}' +
    '.mkx-tour b{display:block;color:#3F2E63;font-size:15px;margin-bottom:4px}.mkx-tour p{margin:0;font-size:13px;line-height:1.7;color:#43365a}' +
    '.mkx-tour .r{display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:8px}' +
    '.mkx-tour .d i{display:inline-block;width:7px;height:7px;border-radius:9px;background:#DDD2EE;margin-left:4px}.mkx-tour .d i.on{width:18px;background:#3F2E63}' +
    '.mkx-wk{background:#fff;border:1px solid #E6DEF2;border-radius:18px;padding:16px;margin:0 0 16px;font-family:' + FONT + ';box-shadow:0 6px 22px rgba(63,46,99,.07)}' +
    '.mkx-wk .hd{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap}.mkx-wk .hd b{color:#3F2E63;font-size:16px}.mkx-wk .hd small{display:block;color:#6E5F82;font-size:12px;font-weight:600}' +
    '.mkx-wk .pill{font-size:11.5px;font-weight:800;border-radius:99px;padding:3px 11px}' +
    '.mkx-wk .st{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 10px}@media(max-width:520px){.mkx-wk .st{grid-template-columns:repeat(3,1fr)}}' +
    '.mkx-wk .st div{background:#F7F3FD;border-radius:13px;padding:10px 6px;text-align:center}.mkx-wk .st b{display:block;font-size:20px;color:#3F2E63;line-height:1.3}.mkx-wk .st span{font-size:11.5px;color:#6E5F82;font-weight:700}' +
    '.mkx-wk .pr{margin:9px 0}.mkx-wk .pr .l{display:flex;justify-content:space-between;gap:8px;font-size:13px;font-weight:700}.mkx-wk .pr .l span:last-child{color:#5B3F8C;white-space:nowrap}' +
    '.mkx-wk .pr small{display:block;color:#6E5F82;font-size:11.5px;margin-top:1px}' +
    '.mkx-wk .tr{height:9px;border-radius:99px;background:#EEE8F7;overflow:hidden;margin-top:4px}.mkx-wk .tr i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#8B6ABF,#3F2E63)}.mkx-wk .tr i.g{background:linear-gradient(90deg,#F1C470,#D7A24A)}' +
    '.mkx-wk .nt{background:#FFF8EC;border:1px solid #F3DDB0;border-radius:12px;padding:9px 11px;font-size:12.5px;margin-top:10px;line-height:1.7}' +
    '.mkx-rep{display:inline-flex;align-items:center;gap:6px;border:1px solid #E6DEF2;background:#fff;color:#3F2E63;border-radius:12px;padding:8px 13px;font:800 13px ' + FONT + ';cursor:pointer;text-decoration:none;white-space:nowrap}' +
    '@media print{#home-fixed-btn,.mkx-bell,.mkx-dd,.mkx-sheet,.mkx-ios,.mkx-tour,.mkx-tour-hl,.mkx-rep{display:none!important}}' +
    '.mkx-rep.dk{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.22);color:#fff}');

  // ============================================================ ١) التثبيت على الجوال
  function setupInstall() {
    var s = ses(); if (!s || !(s.kind === 'student' || s.kind === 'teacher' || s.kind === 'lead')) return;
    var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
    if (standalone) return;
    var ua = navigator.userAgent || '', mobile = /Android|iPhone|iPad|iPod/i.test(ua);
    if (!mobile) return;
    var last = +ls('mkx_inst_x') || 0; if (Date.now() - last < 14 * 864e5) return;
    var ios = /iPhone|iPad|iPod/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);
    var deferred = null;
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; });
    if ('serviceWorker' in navigator) { try { navigator.serviceWorker.register('sw.js').catch(function () {}); } catch (e) {} }
    setTimeout(function () {
      if (!ios && !deferred) return; // أندرويد: لا نعرضه إلا إذا كان التثبيت متاحاً فعلاً
      if (document.querySelector('.mkx-sheet')) return;
      var who = s.kind === 'student' ? 'افتح ملف ابنك بضغطة من الشاشة الرئيسية' : 'افتح مَعَاك بضغطة من الشاشة الرئيسية';
      var d = document.createElement('div'); d.className = 'mkx-sheet';
      d.innerHTML = '<img src="icon-192.png" alt=""><div style="flex:1;min-width:0"><b>ثبّت مَعَاك على جوالك</b><p>' + who + '</p></div><button class="mkx-btn g" data-a="i">تثبيت</button><button class="mkx-x" data-a="x" aria-label="إغلاق">✕</button>';
      document.body.appendChild(d);
      d.addEventListener('click', function (e) {
        var a = e.target.closest('[data-a]'); if (!a) return;
        if (a.dataset.a === 'x') { ls('mkx_inst_x', String(Date.now())); d.remove(); return; }
        if (deferred) { deferred.prompt(); deferred.userChoice.then(function () { ls('mkx_inst_x', String(Date.now())); d.remove(); }); return; }
        d.remove(); ls('mkx_inst_x', String(Date.now()));
        var m = document.createElement('div'); m.className = 'mkx-ios';
        m.innerHTML = '<div class="bx"><h3>إضافة مَعَاك للشاشة الرئيسية</h3><ol><li>اضغط زر المشاركة <span class="ico">⬆️</span> أسفل الشاشة في سفاري</li><li>اختر «إضافة إلى الشاشة الرئيسية» <span class="ico">➕</span></li><li>اضغط «إضافة» — وتظهر أيقونة مَعَاك مع تطبيقاتك</li></ol><button class="mkx-btn p" style="width:100%">تمام</button></div>';
        m.addEventListener('click', function (ev) { if (ev.target === m || ev.target.closest('button')) m.remove(); });
        document.body.appendChild(m);
      });
    }, 4000);
  }

  // ============================================================ ٢) جرس التنبيهات
  var NOTIF = { items: [], loaded: false, bells: [] };
  function readSet() { try { return JSON.parse(ls('mkx_read_' + uid()) || '[]'); } catch (e) { return []; } }
  function saveRead(a) { ls('mkx_read_' + uid(), JSON.stringify(a.slice(-300))); }
  function unread() { var r = readSet(); return NOTIF.items.filter(function (x) { return r.indexOf(x.id) < 0; }); }
  function paintBells() {
    var n = unread().length;
    NOTIF.bells.forEach(function (b) { var c = b.querySelector('.n'); if (n) { if (!c) { c = document.createElement('span'); c.className = 'n'; b.appendChild(c); } c.textContent = AR(n > 9 ? '9+' : n); } else if (c) c.remove(); b.setAttribute('aria-label', 'التنبيهات' + (n ? ' (' + n + ' جديد)' : '')); });
  }
  function loadEdits(cb) {
    if (window.MKEdits) return cb();
    var me = document.querySelector('script[src*="maak-extras.js"]'), base = me ? me.getAttribute('src').replace(/maak-extras\.js.*$/, '') : 'assets/js/';
    var sc = document.createElement('script'); sc.src = base + 'student-edits.js'; sc.onload = cb; document.head.appendChild(sc);
  }
  window.MKX = window.MKX || {}; window.MKX.refreshNotifs = function () { return loadNotifs(); };
  function loadNotifs() {
    var ss = (window.MAAK && MAAK.session()) || {}, as = null;
    if (ss.support) as = ss.kind === 'student' ? { kind: 'student', prog: ss.prog, pin: ss.p } : { u: ss.u || (ss.user && ss.user.username) };
    return MAAK.json('notifs', as ? { as: as } : {}).then(function (r) { NOTIF.items = (r && r.items) || []; NOTIF.loaded = true; paintBells(); }).catch(function () { NOTIF.loaded = true; });
  }
  function openTab(tab) {
    var btn = Array.prototype.find.call(document.querySelectorAll('.tab-btn'), function (b) { return (b.getAttribute('onclick') || '').indexOf("'" + tab + "'") >= 0; });
    if (btn) { btn.click(); btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }
  // ============================================================ إشعارات الجوال (Web Push)
  var PUSH = { st: '' };
  function b64ToU8(b) { b = b.replace(/-/g, '+').replace(/_/g, '/'); b += '==='.slice((b.length + 3) % 4); var r = atob(b), u = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); return u; }
  function isIOS() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function standalone() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
  function pushSupported() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  function pushRow() {
    if (isIOS() && !standalone()) return '<div class="pushh">📲 لتصلك الإشعارات على الآيفون: اضغط زر المشاركة <b>⬆️</b> ثم «إضافة إلى الشاشة الرئيسية»، وافتح المنصة من الأيقونة ثم فعّل الإشعارات من هنا.</div>';
    if (!pushSupported()) return '';
    if (Notification.permission === 'denied') return '<div class="pushh">🔕 الإشعارات موقوفة من إعدادات المتصفح لهذا الموقع.</div>';
    return PUSH.st === 'on' ? '<button data-a="pushoff">🔕 إيقاف إشعارات هذا الجهاز</button>' : '<button data-a="push" class="pushb">📲 فعّل الإشعارات على هذا الجهاز</button>';
  }
  function swReg() { return navigator.serviceWorker.getRegistration('/').then(function (r) { return r || navigator.serviceWorker.register('/sw.js'); }).then(function () { return navigator.serviceWorker.ready; }); }
  function pushCheck() { if (!pushSupported() || !window.MAAK) return; swReg().then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) { PUSH.st = sub ? 'on' : ''; var f = 'mk_push_' + ((MAAK.session() || {}).kind || ''); if (sub && !sessionStorage.getItem(f)) MAAK.json('push_sub', { sub: sub.toJSON() }).then(function () { try { sessionStorage.setItem(f, '1'); } catch (e) {} }).catch(function () {}); }).catch(function () {}); }
  function pushEnable(btn) {
    btn.disabled = true; btn.textContent = '⏳ جارٍ التفعيل…';
    Notification.requestPermission().then(function (p) {
      if (p !== 'granted') throw new Error('perm');
      return Promise.all([swReg(), MAAK.json('push_key')]);
    }).then(function (x) {
      return x[0].pushManager.getSubscription().then(function (old) { return old || x[0].pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(x[1].key) }); });
    }).then(function (sub) { return MAAK.json('push_sub', { sub: sub.toJSON() }).then(function () { return MAAK.json('push_test', { sub: sub.toJSON() }); }); })
      .then(function () { PUSH.st = 'on'; btn.outerHTML = '<div class="pushh" style="color:#11612F">✅ فُعّلت الإشعارات — بيوصلك إشعار تجريبي الحين</div>'; })
      .catch(function (e) { btn.disabled = false; btn.textContent = e && e.message === 'perm' ? '🔕 لم تسمح بالإشعارات' : '⚠️ تعذّر التفعيل — حاول مرة ثانية'; });
  }
  function pushDisable(btn) {
    swReg().then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) { if (!sub) return; var j = sub.toJSON(); return sub.unsubscribe().then(function () { return MAAK.json('push_unsub', { sub: j }); }); })
      .then(function () { PUSH.st = ''; btn.outerHTML = '<div class="pushh">تم إيقاف الإشعارات على هذا الجهاز</div>'; }).catch(function () {});
  }
  function openDD(bell) {
    var old = document.querySelector('.mkx-dd'); if (old) { old.remove(); if (old._b === bell) return; }
    var r = readSet(), dd = document.createElement('div'); dd.className = 'mkx-dd'; dd._b = bell;
    var rows = NOTIF.items.map(function (x, i) {
      var u = r.indexOf(x.id) < 0, click = (x.tab || x.edits || x.go) ? ' click' : '';
      return '<div class="it' + (u ? ' u' : '') + click + '" data-i="' + i + '"><div class="ic">' + E(x.icon || '🔔') + '</div><div style="min-width:0"><b>' + E(x.title) + '</b><small>' + E(hSub(x.sub || '')) + (x.at && Date.parse(x.at) > 0 ? ' · ' + E(ago(x.at)) : '') + '</small>' + (x.link ? '<a href="' + E(x.link) + '" target="_blank" rel="noopener">🔗 الانضمام للاجتماع</a>' : '') + '</div></div>';
    }).join('');
    dd.innerHTML = '<div class="h"><b>🔔 التنبيهات</b>' + (NOTIF.items.length ? '<button data-a="all">تعليم الكل كمقروء</button>' : '') + '</div>' +
      (NOTIF.loaded ? (rows || '<div class="em">✨ لا توجد تنبيهات جديدة</div>') : '<div class="em">جارٍ التحميل…</div>') +
      '<div class="f">' + pushRow() + (TOUR_STEPS().length ? '<button data-a="tour">🧭 الجولة التعريفية</button>' : '') + '</div>';
    document.body.appendChild(dd);
    var br = bell.getBoundingClientRect(), w = dd.offsetWidth, left = Math.min(Math.max(10, br.left), innerWidth - w - 10);
    if (bell.classList.contains('fab')) { dd.style.left = '10px'; dd.style.bottom = '74px'; }
    else { dd.style.left = left + 'px'; dd.style.top = Math.min(br.bottom + 8, innerHeight - 120) + 'px'; }
    dd.addEventListener('click', function (e) {
      var a = e.target.closest('[data-a]');
      if (a && a.dataset.a === 'all') { var s = readSet(); NOTIF.items.forEach(function (x) { if (s.indexOf(x.id) < 0) s.push(x.id); }); saveRead(s); paintBells(); dd.remove(); return; }
      if (a && a.dataset.a === 'tour') { dd.remove(); startTour(true); return; }
      if (a && a.dataset.a === 'push') { pushEnable(a); return; }
      if (a && a.dataset.a === 'pushoff') { pushDisable(a); return; }
      var it = e.target.closest('.it'); if (!it) return;
      var x = NOTIF.items[+it.dataset.i]; var s2 = readSet(); if (s2.indexOf(x.id) < 0) { s2.push(x.id); saveRead(s2); paintBells(); it.classList.remove('u'); }
      if (x.tab) { dd.remove(); openTab(x.tab); }
      if (x.edits) { dd.remove(); loadEdits(function () { MKEdits.openInbox(); }); }
      if (x.go) { dd.remove(); location.href = x.go; }
    });
    setTimeout(function () { document.addEventListener('click', function off(e) { if (!dd.contains(e.target) && !bell.contains(e.target)) { dd.remove(); document.removeEventListener('click', off, true); } }, true); }, 0);
  }
  function makeBell(light, fab) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'mkx-bell' + (light ? ' lt' : '') + (fab ? ' fab' : ''); b.innerHTML = '🔔';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); openDD(b); });
    NOTIF.bells.push(b); paintBells(); return b;
  }
  function mountBells() {
    var s = ses(); if (!s || s.kind === 'pending') return false;
    NOTIF.bells = NOTIF.bells.filter(function (b) { return document.body.contains(b); });
    var did = false;
    var acts = document.querySelector('header .mk-hacts');
    if (acts && !acts.querySelector('.mkx-bell')) { acts.insertBefore(makeBell(false), acts.firstChild); did = true; }
    var mh = document.querySelector('#lh .mh');
    if (mh && !mh.querySelector('.mkx-bell')) { var mb = mh.querySelector('.mhb'); mh.insertBefore(makeBell(false), mb || null); did = true; }
    var tp = document.querySelector('#lh .tp');
    if (tp && !tp.querySelector('.mkx-bell')) { var who = tp.querySelector('.who'); var wrap = document.createElement('div'); wrap.style.cssText = 'display:flex;gap:8px;align-items:center'; wrap.className = 'mkx-tpw'; wrap.appendChild(makeBell(true)); if (who) { who.parentNode.insertBefore(wrap, who); wrap.appendChild(who); } else tp.appendChild(wrap); did = true; }
    return did || !!document.querySelector('.mkx-bell');
  }
  function setupBell() {
    var s = ses(); if (!s || s.kind === 'pending' || /^(index|login|contact|intellectualdisability|slowlearning|support)\.html$/.test(PAGE)) return;
    var tries = 0, fabTimer = null;
    var ok = mountBells(); try { pushCheck(); } catch (e) {}
    var mo = new MutationObserver(function () { if (mountBells()) { var f = document.querySelector('.mkx-bell.fab'); if (f && document.querySelectorAll('.mkx-bell:not(.fab)').length) { f.remove(); } } });
    mo.observe(document.body, { childList: true, subtree: true });
    if (!ok) fabTimer = setTimeout(function () { if (!document.querySelector('.mkx-bell')) document.body.appendChild(makeBell(false, true)); }, 3500);
    loadNotifs(); setInterval(loadNotifs, 5 * 60 * 1000);
  }

  // ============================================================ ٣) الجولة التعريفية
  function byText(sel, txt) { return Array.prototype.find.call(document.querySelectorAll(sel), function (el) { return el.offsetParent !== null && (el.textContent || '').indexOf(txt) >= 0; }) || null; }
  function vis(el) { return el && el.offsetParent !== null && el.getBoundingClientRect().width > 0; }
  function TOUR_STEPS() {
    var s = ses(); if (!s) return [];
    var bell = function () { return Array.prototype.find.call(document.querySelectorAll('.mkx-bell'), vis) || null; };
    if (s.kind === 'student' && /^(students|dumaj-students)\.html$/.test(PAGE)) return [
      { el: function () { return document.querySelector('.mkx-wk'); }, t: '📅 ملخص الأسبوع', p: 'أول ما تدخل تشوف هنا وش أنجز ابنك هذا الأسبوع: أوراق العمل، والخطة.' },
      { el: function () { return byText('.tab-btn', 'الخطة الفردية'); }, t: '📋 الخطة الفردية', p: 'أهداف ابنك في كل مادة، والهدف الحالي، وموعد كل هدف.' },
      { el: function () { return byText('.tab-btn', 'أوراق العمل'); }, t: '📝 أوراق العمل', p: 'ورقة كل أسبوع يحلّها ابنك من الجوال، وتوصل نتيجتها للمعلم مباشرة.' },
      { el: function () { return byText('.tab-btn', 'النماذج'); }, t: '🧾 النماذج والإقرار', p: 'هنا النماذج والموافقات، وإقرار الاطلاع على الخطة توقّعه بإصبعك بدون ورق.' },
      { el: bell, t: '🔔 التنبيهات', p: 'أي شهادة شكر أو نتيجة ورقة جديدة توصلك هنا.' }
    ];
    if (s.kind === 'teacher' && PAGE === 'teachers-portal.html') return [
      { el: function () { return byText('#main-tabs .tab-btn', 'طلابي'); }, t: '👥 طلابي', p: 'طلابك المسندون لك. اضغط على أي طالب لفتح ملفه وخطته وتقاريره.' },
      { el: function () { var b = document.getElementById('att-tab-btn'); return vis(b) ? b : null; }, t: '🗓️ التحضير', p: 'من هنا تحضّر طلابك كل يوم بضغطة، ويوصل للإدارة مباشرة.' },
      { el: function () { return byText('#main-tabs .tab-btn', 'ملف الإنجاز'); }, t: '📁 ملف الإنجاز', p: 'ملف إنجازك الإلكتروني، ومنه تفتح «مولّد الشواهد» لتجهيز شواهدك.' },
      { el: function () { return document.querySelector('.mk-ts'); }, t: '📆 وين وصلنا', p: 'اضغط على الشريط يفتح لك التقويم الدراسي كامل.' },
      { el: function () { return document.getElementById('acct-btn'); }, t: '🔐 حسابي', p: 'غيّر كلمة المرور أو توقيعك متى ما بغيت.' },
      { el: bell, t: '🔔 التنبيهات', p: 'دعوات الاجتماعات وطلبات تعديل الخطط توصلك هنا.' }
    ];
    if (s.kind === 'lead' && /^(principal-dashboard|supervisor|section-head)\.html$/.test(PAGE)) return [
      { el: function () { return document.querySelector('#lh .kp'); }, t: '📊 نظرة عامة', p: 'أرقام البرنامجين في لمحة: الطلاب، الخطط، وموافقات أولياء الأمور.' },
      { el: function () { return Array.prototype.find.call(document.querySelectorAll('#lh .td, #lh .em'), vis) || null; }, t: '⚡ يحتاج إجراءك', p: 'الخطط اللي تنتظر اعتمادك وطلبات التعديل، بضغطة تفتحها.' },
      { el: function () { return Array.prototype.find.call(document.querySelectorAll('.mkx-rep'), vis) || null; }, t: '📄 التقرير الشهري', p: 'تقرير جاهز للطباعة أو الحفظ PDF لأي شهر.' },
      { el: bell, t: '🔔 التنبيهات', p: 'كل جديد يخصك يظهر هنا برقم أحمر.' }
    ];
    return [];
  }
  function startTour(force) {
    var key = 'mkx_tour_' + PAGE + '_' + uid();
    if (!force && ls(key)) return;
    var steps = TOUR_STEPS().filter(function (x) { return vis(x.el()); });
    if (!steps.length) return;
    ls(key, '1');
    var i = 0, hl = document.createElement('div'), tip = document.createElement('div'); hl.className = 'mkx-tour-hl'; tip.className = 'mkx-tour';
    document.body.appendChild(hl); document.body.appendChild(tip);
    function end() { hl.remove(); tip.remove(); window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true); }
    function place() {
      var st = steps[i], el = st && st.el(); if (!vis(el)) return;
      var r = el.getBoundingClientRect(), pad = 5;
      hl.style.top = (r.top - pad) + 'px'; hl.style.left = (r.left - pad) + 'px'; hl.style.width = (r.width + pad * 2) + 'px'; hl.style.height = (r.height + pad * 2) + 'px';
      var tw = tip.offsetWidth, th = tip.offsetHeight;
      var top = r.bottom + 12; if (top + th > innerHeight - 10) top = Math.max(10, r.top - th - 12);
      var left = Math.min(Math.max(12, r.left + r.width / 2 - tw / 2), innerWidth - tw - 12);
      tip.style.top = top + 'px'; tip.style.left = left + 'px';
    }
    function show() {
      var st = steps[i], el = st.el(); if (!vis(el)) { if (i < steps.length - 1) { i++; return show(); } return end(); }
      var r0 = el.getBoundingClientRect();
      if (r0.top < 90 || r0.bottom > innerHeight - 200) window.scrollBy(0, r0.top - Math.max(110, innerHeight * 0.3));
      tip.innerHTML = '<b>' + E(st.t) + '</b><p>' + E(st.p) + '</p><div class="r"><span class="d">' + steps.map(function (_, j) { return '<i' + (j === i ? ' class="on"' : '') + '></i>'; }).join('') + '</span><span style="display:flex;gap:6px"><button class="mkx-btn l" data-a="s">' + (i === steps.length - 1 ? 'إغلاق' : 'تخطّي') + '</button>' + (i < steps.length - 1 ? '<button class="mkx-btn p" data-a="n">التالي</button>' : '<button class="mkx-btn p" data-a="s">تمام 👍</button>') + '</span></div>';
      place(); setTimeout(place, 120); setTimeout(place, 450);
    }
    tip.addEventListener('click', function (e) { var a = e.target.closest('[data-a]'); if (!a) return; if (a.dataset.a === 'n') { i++; show(); } else end(); });
    window.addEventListener('resize', place); window.addEventListener('scroll', place, true);
    show();
  }
  function setupTour() {
    var s = ses(); if (!s || s.support) return;
    var n = 0, t = setInterval(function () {
      n++; var steps = TOUR_STEPS(); var okN = steps.filter(function (x) { return vis(x.el()); }).length;
      if ((okN >= 2 && n > 3) || n > 20) { clearInterval(t); if (okN >= 2) startTour(false); }
    }, 700);
  }

  // ============================================================ ٤) الملخص الأسبوعي لولي الأمر
  function iso(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()).toLocaleDateString('en-CA'); }
  function weekStart(d) { var s = new Date(d); s.setHours(0, 0, 0, 0); s.setDate(s.getDate() - s.getDay()); return s; }
  function setupWeekly() {
    var s = ses(); if (!s || s.kind !== 'student' || !/^(students|dumaj-students)\.html$/.test(PAGE)) return;
    var prog = s.prog || (PAGE === 'dumaj-students.html' ? 'dumaj' : 'yaseer'), key = s.p;
    if (!key) return;
    var n = 0, t = setInterval(function () {
      n++; var portal = document.getElementById('student-portal'), body = portal && portal.querySelector('.portal-body'), tabs = body && body.querySelector('.tabs');
      if (portal && getComputedStyle(portal).display !== 'none' && tabs) { clearInterval(t); buildWeekly(body, tabs, prog, key); }
      if (n > 60) clearInterval(t);
    }, 500);
  }
  function buildWeekly(body, tabs, prog, key) {
    if (body.querySelector('.mkx-wk')) return;
    var box = document.createElement('div'); box.className = 'mkx-wk'; box.innerHTML = '<div class="hd"><b>📅 ملخص هذا الأسبوع</b></div><div style="color:#6E5F82;font-size:13px">جارٍ التجهيز…</div>';
    body.insertBefore(box, tabs);
    var ws = weekStart(new Date()), we = new Date(ws); we.setDate(we.getDate() + 7);
    var wk = iso(ws), today = new Date(); today.setHours(23, 59, 59, 0);
    Promise.all([
      MAAK.json('get', { path: prog + '/data/student-' + key + '.json' }).catch(function () { return null; }),
      null // التحضير موقوف في المنصة
    ]).then(function (res) {
      var d = res[0] || {}, att = res[1];
      // الحضور
      var attTxt = '—', attSub = 'لم يُرصد بعد', present = 0, counted = 0;
      var row = att && att.data && att.data[key];
      if (row) {
        for (var i = 0; i < 5; i++) { var day = new Date(ws); day.setDate(day.getDate() + i); if (day > today) break; var v = row['d' + i] || 'p'; if (v === 'h') continue; counted++; if (v === 'p' || v === 'l' || v === 'n') present++; }
        if (counted) { attTxt = AR(present) + '/' + AR(counted); attSub = 'أيام حضور'; }
      }
      // أوراق العمل هذا الأسبوع
      var W = d.wsResults || {}, wsN = 0, wsSum = 0;
      Object.keys(W).forEach(function (k) { Object.keys(W[k] || {}).forEach(function (kk) { (W[k][kk] || []).forEach(function (x) { var tt = Date.parse(x && x.date || ''); if (tt >= ws.getTime() && tt < we.getTime()) { wsN++; wsSum += (+x.pct || 0); } }); }); });
      // شهادات الشكر
      var R = d.reinforcements || [], rW = R.filter(function (x) { var tt = Date.parse(x.date || ''); return tt >= ws.getTime() && tt < we.getTime(); });
      // الخطة: نسبة الأهداف المنتهية والهدف الحالي لكل مادة
      var P = d.iepPlan || {}, todayISO = iso(new Date()), bars = '', goalsDone = 0, goalsAll = 0;
      var SUBJ = { arabic: 'لغتي', math: 'الرياضيات', islamic: 'التربية الإسلامية', science: 'العلوم', life: 'المهارات الحياتية', english: 'الإنجليزي', social: 'الاجتماعيات' };
      Object.keys(P).forEach(function (k, idx) {
        var G = (P[k] && P[k].goals) || []; if (!G.length) return;
        var done = G.filter(function (g) { return g.to && todayISO > g.to; }).length, cur = G.filter(function (g) { return g.from && g.to && todayISO >= g.from && todayISO <= g.to; })[0];
        goalsDone += done; goalsAll += G.length;
        var nm = (P[k].name || P[k].title || (window.DUMAJ && DUMAJ.SUBJ && DUMAJ.SUBJ[k] && DUMAJ.SUBJ[k].name) || SUBJ[k] || k), pc = Math.round(done * 100 / G.length);
        if (idx < 4) bars += '<div class="pr"><div class="l"><span>' + E(nm) + '</span><span>' + AR(done) + ' من ' + AR(G.length) + ' أهداف</span></div><div class="tr"><i class="' + (idx % 2 ? 'g' : '') + '" style="width:' + Math.max(pc, 3) + '%"></i></div>' + (cur ? '<small>📍 الهدف الحالي: ' + E(String(cur.text || '').slice(0, 90)) + '</small>' : '') + '</div>';
      });
      var score = (counted ? present / counted : 1) * 0.5 + (wsN ? Math.min(wsSum / wsN, 100) / 100 : 0.6) * 0.5;
      var pill = !counted && !wsN ? ['أسبوع جديد', '#EEF2FF', '#3730A3'] : score >= 0.8 ? ['تقدّم ممتاز', '#E8F7F1', '#0F7A62'] : score >= 0.55 ? ['تقدّم جيد', '#FEF3C7', '#92400E'] : ['يحتاج متابعة', '#FDECEA', '#B42318'];
      var range = ''; try { var f = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab', { day: 'numeric', month: 'long' }); var th = new Date(ws); th.setDate(th.getDate() + 4); range = f.format(ws) + ' – ' + f.format(th); } catch (e) {}
      var last = R.length ? R[R.length - 1] : null, note = '';
      if (rW.length) { var lr = rW[rW.length - 1]; note = '<div class="nt">🏆 <b>شهادة شكر:</b> ' + E(lr.title) + (lr.message ? ' — ' + E(lr.message) : '') + (lr.teacher ? ' <span style="color:#6E5F82">(' + E(lr.teacher) + ')</span>' : '') + '</div>'; }
      box.innerHTML = '<div class="hd"><div><b>📅 ملخص هذا الأسبوع</b><small>' + E(range) + '</small></div><span class="pill" style="background:' + pill[1] + ';color:' + pill[2] + '">' + pill[0] + '</span></div>' +
        '<div class="st"><div><b>' + AR(wsN) + '</b><span>أوراق عمل هذا الأسبوع</span></div><div><b>' + (wsN ? AR(Math.round(wsSum / wsN)) + '٪' : '—') + '</b><span>متوسط النتائج</span></div><div><b>' + AR(R.length) + '</b><span>شهادات الشكر' + (rW.length ? ' (+' + AR(rW.length) + ')' : '') + '</span></div></div>' +
        (bars ? '<div style="font-weight:800;color:#3F2E63;font-size:13.5px;margin-top:4px">🎯 تقدّم الخطة الفردية — ' + AR(goalsDone) + ' من ' + AR(goalsAll) + ' أهداف أُنجزت</div>' + bars : '<div style="color:#6E5F82;font-size:12.5px">🎯 تظهر هنا أهداف الخطة الفردية عند إضافتها من المعلم.</div>') + note;
    });
  }

  // ============================================================ ٥) زر التقرير الشهري للإدارة
  function setupReportBtn() {
    var s = ses(); if (!s || s.kind !== 'lead' || !/^(principal-dashboard|supervisor|section-head)\.html$/.test(PAGE)) return;
    function mount() {
      var tp = document.querySelector('#lh .tp'); if (!tp || tp.querySelector('.mkx-rep')) return;
      var a = document.createElement('a'); a.className = 'mkx-rep'; a.href = 'report.html'; a.innerHTML = '📄 التقرير الشهري';
      var w = tp.querySelector('.mkx-tpw'); if (w) w.insertBefore(a, w.firstChild); else tp.appendChild(a);
    }
    mount(); new MutationObserver(mount).observe(document.body, { childList: true, subtree: true });
  }

  ready(function () { setupBell(); setupInstall(); setupWeekly(); setupReportBtn(); setupTour(); });
  window.MAAKX = { tour: function () { startTour(true); }, notifs: loadNotifs };
})();
