/* ============================================================
   لوحات المسؤولين — تصميم موحّد لـ: مدير المدرسة · مشرف ذوي الإعاقة · رئيس قسم ذوي الإعاقة
   قائمة جانبية منظمة + نظرة عامة + الطلاب (برنامج ← فصل ← طالب) + الخطط والاعتماد + لوحة الدمج + تقرير
   والأقسام الخاصة بكل صفحة (الحضور، الجداول، الزيارات...) تُعرض داخل اللوحة كما هي.
   الصلاحيات:
   - مشرف ذوي الإعاقة: اعتماد المشرف + طلب تعديل.
   - مدير المدرسة: الاعتماد النهائي (بعد اعتماد المشرف) + طلب تعديل.
   - رئيس قسم ذوي الإعاقة (إدارة التعليم): اطلاع فقط.
   ============================================================ */
(function () {
  'use strict';
  var SB = 'https://pyrxwqgapwjwhiskowhk.supabase.co', KEY = 'sb_publishable_bfe-B4f-Rag1SR0-PoIb9w_nMfA1Ere';
  var TEACHERS = { 'h.kubaishi': 'حسين منصور الكبيشي', 'saad.z': 'سعد سالم الزهراني', 'r.malki': 'رامي المالكي', 'm.suhayymi': 'محمد أحمد السهيمي', 'z.qarni': 'زين العابدين القرني', 'a.ghamdi': 'علي سعيد الغامدي', 'a.malki': 'علي محمد المالكي', 'h.ulyani': 'حسن علي العلياني' };
  var PROG = { yaseer: { name: 'برنامج يسير التعليمي', short: 'يسير', icon: '🎯', bg: '#EDE6F8', c: '#6B4C9A' }, dumaj: { name: 'برنامج الدمج الفكري', short: 'الدمج', icon: '🧩', bg: '#DFF5F1', c: '#0F766E' } };
  var GR = { '1': 'الأول المتوسط', '2': 'الثاني المتوسط', '3': 'الثالث المتوسط', '': 'بدون صف' };
  var Y_SUBJ = { arabic: ['لغتي', '📖'], math: ['الرياضيات', '🔢'] };
  var ROLE = {
    principal: { title: 'لوحة مدير المدرسة', who: 'مدير المدرسة', approve: 'final', fin: 'principal', revise: true },
    supervisor: { title: 'لوحة مشرف ذوي الإعاقة', who: 'مشرف ذوي الإعاقة', approve: null, revise: true, badge: '👁️ اطلاع وملاحظات' },
    head: { title: 'لوحة رئيس قسم ذوي الإعاقة', who: 'رئيس قسم ذوي الإعاقة — إدارة التعليم', approve: null, revise: false },
    counselor: { title: 'لوحة الموجه الطلابي', who: 'الموجه الطلابي', approve: null, revise: false, badge: '🧠 التوجيه والإرشاد' },
    deputy: { title: 'لوحة وكيل الشؤون التعليمية', who: 'وكيل الشؤون التعليمية', approve: 'final', fin: 'deputy', revise: true, badge: '📚 الشؤون التعليمية' }
  };
  var H = { cfg: null, R: null, rows: [], approvals: {}, view: 'overview', folder: {}, q: '', pf: 'mine', loaded: false };

  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function AR(v) { return String(v).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function pub(p) { return fetch(SB + '/storage/v1/object/public/' + p + '?t=' + Date.now()).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); }
  function put(p, d) { return fetch(SB + '/storage/v1/object/' + p, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', 'x-upsert': 'true' }, body: JSON.stringify(d) }).then(function (r) { return r.ok; }).catch(function () { return false; }); }
  function gradeOf(s) { s = String(s || '').replace(/\/.*$/, ''); return /ثالث|3|٣/.test(s) ? '3' : /ثاني|2|٢/.test(s) ? '2' : /أول|اول|1|١/.test(s) ? '1' : ''; }
  function subjName(prog, k) { if (prog === 'dumaj' && window.DUMAJ && DUMAJ.SUBJ[k]) return [DUMAJ.SUBJ[k].name, DUMAJ.SUBJ[k].icon]; return Y_SUBJ[k] || [k, '📘']; }
  function hijri(iso) { try { return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(iso ? new Date(iso) : new Date()); } catch (e) { return ''; } }
  function toast(m) { var t = document.getElementById('lh-toast'); if (!t) return; t.textContent = m; t.classList.add('on'); clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('on'); }, 2600); }
  function akey(r, k) { return r.prog + ':' + r.s.pin + ':' + k; }
  function plansOf(r) { var P = (r.d && r.d.iepPlan) || {}; return Object.keys(P).filter(function (k) { return P[k] && P[k].goals && P[k].goals.length; }); }
  function status(r, k) {
    var a = H.approvals[akey(r, k)] || {}, rev = r.rev && r.rev.status === 'pending';
    return { tch: a.teacher || (a.principal ? { name: '' } : null), pri: a.principal, ack: a.ack || null, rev: rev };
  }
  function iFinal() { return H.R.approve === 'final' && (H.R.fin === 'principal' ? H.fr === 'principal' : H.fr === 'deputy'); }
  function needsMe(r, k) {
    var st = status(r, k); if (!iFinal() || st.rev) return false;
    return !!st.tch && !st.pri;
  }
  // اطلاع مدير المدرسة (اختياري) على الخطط التي اعتمدها الوكيل نهائياً
  function iAck() { return H.R.fin === 'principal' && H.fr === 'deputy'; }
  function ackMe(r, k) { var st = status(r, k); return iAck() && !st.rev && !!st.pri && st.pri.role === 'deputy' && !st.ack; }
  function consentN(r) { var F = (r.c && r.c.forms) || {}; return Object.keys(F).length; }

  // ---------- CSS ----------
  var CSS = '' +
    '#lh{display:grid;grid-template-columns:250px 1fr;min-height:calc(100vh - 40px);background:#F5F3FA;font-family:Tajawal,Cairo,Tahoma,sans-serif;direction:rtl;color:#2E2148}' +
    '#lh .sd{background:linear-gradient(180deg,#2B1B4E,#4C2F7A);color:#fff;padding:18px 12px;position:sticky;top:0;height:100vh;overflow:auto}' +
    '#lh .br{display:flex;gap:10px;align-items:center;margin:0 4px 18px}#lh .br .lg{width:44px;height:44px;border-radius:12px;overflow:hidden;background:#160B29;box-shadow:0 6px 16px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;font-size:22px;flex:none}#lh .br b{display:block;font-size:15px;line-height:1.3}#lh .br span{font-size:12px;opacity:.8}' +
    '#lh .gp{font-size:11px;opacity:.55;margin:14px 12px 4px;font-weight:800}' +
    '#lh .nv{display:flex;align-items:center;gap:10px;width:100%;border:0;background:transparent;color:#fff;text-align:right;padding:10px 12px;border-radius:12px;font:700 14px Tajawal,Cairo,sans-serif;cursor:pointer;opacity:.86}' +
    '#lh .nv:hover{background:rgba(255,255,255,.08);opacity:1}#lh .nv.on{background:rgba(255,255,255,.16);opacity:1;box-shadow:inset -3px 0 0 #F4C95D}#lh .nv .c{margin-inline-start:auto;background:#F4C95D;color:#2B1B4E;border-radius:99px;font-size:11px;padding:1px 8px;font-weight:900}' +
    '#lh .out{margin-top:18px;border:1px solid rgba(255,255,255,.25)}' +
    '#lh .mn{padding:22px 26px;min-width:0}.mh{display:none;align-items:center;gap:10px;margin:-14px -14px 14px;padding:10px 14px;position:sticky;top:0;z-index:50;color:#fff;background:var(--maak-night,#1C1033);box-shadow:0 8px 20px rgba(8,3,20,.25)}.mh img{width:40px;height:40px;border-radius:11px}.mh b{display:block;font-family:El Messiri,Tajawal,serif;font-size:16px;line-height:1.3}.mh small{display:block;font-size:11px;opacity:.65}.mhb{margin-right:auto;width:42px;height:42px;border-radius:11px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.08);color:#fff;font-size:20px;cursor:pointer}' +
    '#lh .tp{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:18px}#lh .tp h1{margin:0;font-size:22px}#lh .tp p{margin:3px 0 0;color:#6E5F82;font-size:13px}' +
    '#lh .who{display:flex;gap:10px;align-items:center;background:#fff;border:1px solid #E6DDF3;border-radius:14px;padding:8px 12px}#lh .av{width:36px;height:36px;border-radius:50%;background:#EDE6F8;display:flex;align-items:center;justify-content:center;font-weight:900;color:#6B4C9A;flex:none}' +
    '#lh .ro{display:inline-block;background:#FEF3C7;color:#92400E;border-radius:99px;font-size:11px;font-weight:800;padding:1px 9px;margin-top:2px}' +
    '#lh .kp{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:16px}' +
    '#lh .k{background:#fff;border:1px solid #ECE6F6;border-radius:16px;padding:14px 16px;position:relative}#lh .k small{color:#7A6B93;font-weight:700;font-size:12px}.k>small:first-of-type{display:block;padding-left:34px;line-height:1.5}#lh .k b{display:block;font-size:26px;margin-top:2px}#lh .k i{position:absolute;left:12px;top:12px;font-style:normal;font-size:22px}#lh .k .bar{height:6px;background:#F1EBFA;border-radius:99px;margin-top:8px;overflow:hidden}#lh .k .bar span{display:block;height:100%;border-radius:99px}' +
    '#lh .g2{display:grid;grid-template-columns:1.3fr 1fr;gap:14px}' +
    '#lh .cd{background:#fff;border:1px solid #ECE6F6;border-radius:18px;padding:16px;margin-bottom:14px}#lh .cd h3{margin:0 0 12px;font-size:16px;display:flex;justify-content:space-between;align-items:center;gap:8px}' +
    '#lh .td{display:flex;gap:10px;align-items:center;padding:10px;border-radius:12px;background:#FBFAFE;border:1px solid #F0EAF8;margin-bottom:8px}#lh .td .ic{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;flex:none}#lh .td b{font-size:13.5px}#lh .td small{display:block;color:#7A6B93;font-size:12px}' +
    '#lh .bt{border:0;border-radius:10px;padding:7px 13px;font:800 12.5px Tajawal,Cairo,sans-serif;cursor:pointer;background:#6B4C9A;color:#fff;white-space:nowrap}#lh .bt.o{background:#fff;color:#6B4C9A;border:1.5px solid #D9CCEE}#lh .bt.w{background:#FEF3C7;color:#92400E}#lh .bt.g{background:#16A34A}' +
    '#lh .ms{margin-inline-start:auto;display:flex;gap:6px;flex-wrap:wrap}' +
    '#lh .pg{display:grid;grid-template-columns:1fr 1fr;gap:12px}' +
    '#lh .fd{border-radius:16px;padding:14px;border:1px solid #ECE6F6;background:#fff}#lh .fd .hd{display:flex;align-items:center;gap:10px;margin-bottom:10px}#lh .fd .hd .ic{width:46px;height:46px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:23px}#lh .fd .hd b{font-size:15px}#lh .fd .hd small{display:block;color:#7A6B93;font-size:12px}' +
    '#lh .cls{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#lh .cl{border:1.5px solid #EEE7F8;border-radius:14px;padding:10px 6px;text-align:center;background:#FCFBFE;cursor:pointer;font-family:inherit}#lh .cl .f{font-size:28px;line-height:1.2}#lh .cl b{display:block;font-size:13px;margin-top:2px;color:#2E2148}#lh .cl small{color:#7A6B93;font-size:11.5px}#lh .cl.on{border-color:#8B6ABF;background:#F5F0FD;box-shadow:0 4px 12px rgba(107,76,154,.15)}' +
    '#lh .ss{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px;margin-top:12px}#lh .st{display:flex;gap:8px;align-items:center;border:1px solid #EEE7F8;border-radius:12px;padding:8px 10px;background:#fff;cursor:pointer;text-align:right;font-family:inherit}#lh .st:hover{border-color:#B9A3DD;box-shadow:0 4px 12px rgba(107,76,154,.12)}#lh .st b{font-size:13px;display:block;color:#2E2148}' +
    '#lh .pl,#lh-md .pl{display:inline-block;font-size:10.5px;font-weight:800;border-radius:99px;padding:1px 8px;margin:2px 0 0 3px}#lh .pl.ok,#lh-md .pl.ok{background:#DCFCE7;color:#15803D}#lh .pl.wt,#lh-md .pl.wt{background:#FEF3C7;color:#92400E}#lh .pl.no,#lh-md .pl.no{background:#F1EBFA;color:#6E5F82}#lh .pl.rv,#lh-md .pl.rv{background:#FCE7F3;color:#9D174D}' +
    '#lh-md .em{color:#7A6B93;text-align:center;padding:14px;font-size:14px}#lh-md .ms{display:flex;gap:6px;flex-wrap:wrap}#lh-md .bt.g{background:#16A34A}' +
    '#lh .sr{display:flex;gap:8px;align-items:center;background:#fff;border:1.5px solid #E6DDF3;border-radius:12px;padding:6px 12px;min-width:240px}#lh .sr input{border:0;outline:0;font:600 14px Tajawal,Cairo,sans-serif;flex:1;background:transparent}' +
    '#lh table.tb{width:100%;border-collapse:separate;border-spacing:0 6px;font-size:13px}#lh .tb th{color:#7A6B93;font-weight:800;text-align:right;padding:4px 10px;font-size:12px}#lh .tb td{background:#FBFAFE;padding:9px 10px;border-top:1px solid #F0EAF8;border-bottom:1px solid #F0EAF8}#lh .tb td:first-child{border-right:1px solid #F0EAF8;border-radius:0 12px 12px 0}#lh .tb td:last-child{border-left:1px solid #F0EAF8;border-radius:12px 0 0 12px}' +
    '#lh .ch{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}#lh .ch button{border:1.5px solid #E6DDF3;background:#fff;border-radius:99px;padding:5px 13px;font:800 12.5px Tajawal,Cairo,sans-serif;color:#5B4A7A;cursor:pointer}#lh .ch button.on{background:#6B4C9A;border-color:#6B4C9A;color:#fff}' +
    '#lh .lg-host{background:#fff;border:1px solid #ECE6F6;border-radius:18px;padding:14px;min-height:200px}' +
    '#lh .em{color:#7A6B93;text-align:center;padding:24px;font-size:14px}' +
    '#lh-md{position:fixed;inset:0;background:rgba(30,20,50,.5);z-index:9990;display:none;align-items:center;justify-content:center;padding:12px;font-family:Tajawal,Cairo,sans-serif;direction:rtl}#lh-md.on{display:flex}' +
    '#lh-md .bx{background:#fff;border-radius:20px;width:min(820px,96vw);max-height:92vh;overflow:auto;box-shadow:0 20px 50px rgba(0,0,0,.3)}#lh-md .hd{position:sticky;top:0;background:linear-gradient(135deg,#2B1B4E,#6B4C9A);color:#fff;padding:16px 18px;display:flex;gap:12px;align-items:center;z-index:1}#lh-md .hd .av{width:48px;height:48px;border-radius:50%;background:#fff;color:#6B4C9A;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:20px}#lh-md .hd b{font-size:18px;display:block}#lh-md .hd small{opacity:.85}#lh-md .x{margin-inline-start:auto;border:0;background:rgba(255,255,255,.18);color:#fff;border-radius:10px;width:36px;height:36px;font-size:16px;cursor:pointer}' +
    '#lh-md .bd{padding:16px 18px}#lh-md h4{margin:14px 0 8px;font-size:15px;color:#3F2E63}#lh-md .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 12px;border:1px solid #EEE7F8;border-radius:14px;margin-bottom:8px;background:#FCFBFE}#lh-md .row b{font-size:14px}' +
    '#lh-md .bt{border:0;border-radius:10px;padding:7px 12px;font:800 12.5px Tajawal,Cairo,sans-serif;cursor:pointer;background:#6B4C9A;color:#fff}#lh-md .bt.o{background:#fff;color:#6B4C9A;border:1.5px solid #D9CCEE}#lh-md .bt.w{background:#FEF3C7;color:#92400E}' +
    '#lh-md .info{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#lh-md .info div{background:#F7F3FD;border-radius:12px;padding:8px 10px}#lh-md .info small{display:block;color:#7A6B93;font-size:11.5px;font-weight:700}#lh-md .info b{font-size:13.5px}' +
    '#lh-toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%) translateY(80px);background:#2B1B4E;color:#fff;padding:10px 18px;border-radius:12px;font:800 14px Tajawal,Cairo,sans-serif;z-index:9999;transition:.3s;opacity:0}#lh-toast.on{transform:translateX(-50%);opacity:1}' +
    '#lh .mtg{display:none;border:0;background:#fff;border:1px solid #E6DDF3;border-radius:12px;padding:8px 12px;font:800 14px Tajawal,Cairo,sans-serif;color:#4C2F7A}' +
    '#lh .g2>*,#lh .pg>*,#lh .kp>*{min-width:0}#lh .mn{overflow-x:hidden}#lh .cd{max-width:100%}' +
    '@media(max-width:900px){#lh .sr{min-width:0;width:100%}#lh .cd h3{flex-wrap:wrap}#lh{grid-template-columns:1fr}#lh .sd{position:fixed;inset:0 0 0 auto;width:260px;z-index:9980;transform:translateX(105%);transition:.25s;height:100%}#lh.nav-on .sd{transform:none;box-shadow:-10px 0 30px rgba(0,0,0,.3)}#lh .mtg{display:none}#lh .mh{display:flex}#lh .kp{grid-template-columns:1fr 1fr}#lh .g2,#lh .pg{grid-template-columns:1fr}#lh .mn{padding:14px}#lh .tp h1{font-size:18px}#lh-md .info{grid-template-columns:1fr 1fr}}';

  // ---------- البيانات ----------
  async function load() {
    var cfgs = await Promise.all([pub('reports/admin-yaseer-config.json'), pub('reports/admin-dumaj-config.json'), pub('reports/approvals.json'), pub('reports/teacher-assignments.json')]);
    H.approvals = cfgs[2] || {}; H.assign = cfgs[3] || {};
    try { H.fr = (await MAAK.json('settings_get')).finalApprover || 'deputy'; } catch (e) { H.fr = 'deputy'; }
    try { ((await MAAK.json('staff_dir')).staff || []).forEach(function (x) { TEACHERS[x.u] = x.name; }); } catch (e) {}
    var list = [];
    [['yaseer', cfgs[0]], ['dumaj', cfgs[1]]].forEach(function (x) { (window.Roster ? Roster.active(x[1]) : ((x[1] && x[1].students) || []).filter(function (s) { return s && s.status !== 'archived'; })).forEach(function (s) { list.push({ prog: x[0], s: s }); }); });
    await Promise.all(list.map(async function (r) {
      var a = await Promise.all([pub('reports/' + r.prog + '/data/student-' + r.s.pin + '.json'), pub('reports/' + r.prog + '/revisions/revision-' + r.s.pin + '.json'), pub('reports/' + r.prog + '/consents/consent-' + r.s.pin + '.json')]);
      r.d = a[0] || {}; r.rev = a[1]; r.c = a[2] || { forms: {} }; r.g = gradeOf(r.d.grade || r.s.grade);
      var u = ((H.assign || {})[r.prog] || {})[r.s.pin]; r.teacher = u ? (TEACHERS[u] || u) : '';
      if (r.prog === 'dumaj' && window.DUMAJ) { var ct = DUMAJ.classTeacher(r.g); if (ct && !r.teacher) r.teacher = ct.name; }
    }));
    list = list.filter(function (r) { return !(r.d && (r.d.status === 'archived' || r.d.graduated)); });
    list.sort(function (a, b) { return a.prog.localeCompare(b.prog) || (a.g || '9').localeCompare(b.g || '9') || String(a.s.name).localeCompare(String(b.s.name), 'ar'); });
    H.rows = list; H.loaded = true;
  }

  // ---------- الهيكل ----------
  function mount(cfg) {
    if (document.getElementById('lh')) return;
    H.cfg = cfg; H.R = ROLE[cfg.role];
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    if (!document.querySelector('link[href*="Tajawal"]')) { var lk = document.createElement('link'); lk.rel = 'stylesheet'; lk.href = 'https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800;900&display=swap'; document.head.appendChild(lk); }
    (cfg.hide || []).forEach(function (s) { document.querySelectorAll(s).forEach(function (e) { e.style.display = 'none'; }); });
    var root = document.createElement('div'); root.id = 'lh';
    var nav = '<aside class="sd"><div class="br"><div class="lg">' + '<img src="mark.png" alt="مَعَاك" style="width:100%;height:100%;display:block;border-radius:inherit">' + '</div><div><b>' + E(H.R.title) + '</b><span>متوسطة مكة المكرمة</span></div></div>';
    cfg.nav.forEach(function (g) { nav += '<div class="gp">' + E(g.group) + '</div>' + g.items.map(function (it) { if (it.href) return '<a class="nv" href="' + it.href + '" style="text-decoration:none">' + it.icon + ' ' + E(it.label) + '</a>'; return '<button class="nv" data-v="' + it.id + '">' + it.icon + ' ' + E(it.label) + (it.badge ? '<span class="c" data-badge="' + it.badge + '" hidden></span>' : '') + '</button>'; }).join(''); });
    nav += (cfg.logout ? '<button class="nv out" data-out="1">🚪 تسجيل الخروج</button>' : '') + '</aside>';
    root.innerHTML = nav + '<main class="mn"><div class="mh"><img src="mark.png" alt=""><span><b>' + E(H.R.title) + '</b><small>مَعَاك · متوسطة مكة المكرمة</small></span><button class="mhb" data-mtg="1" aria-label="القائمة">☰</button></div><div class="tp"><div style="display:flex;gap:10px;align-items:center"><button class="mtg" data-mtg="1">☰ القائمة</button><div><h1 id="lh-h1"></h1><p id="lh-sub"></p></div></div><div class="who"><div class="av">' + E((cfg.userName() || '؟').trim().charAt(0)) + '</div><div><b style="font-size:13px">' + E(cfg.userName() || '') + '</b><div style="font-size:11px;color:#7A6B93">' + E(H.R.who) + '</div>' + (H.R.badge ? '<span class="ro" style="background:#EDE6F8;color:#4C2F7A">' + E(H.R.badge) + '</span>' : H.R.approve ? '' : '<span class="ro">👁️ صلاحية اطلاع</span>') + ' <button class="ro" data-mysig="1" style="border:0;cursor:pointer;background:#F1EBFA;color:#4C2F7A;font-family:inherit">✍️ توقيعي</button></div></div></div><div id="lh-v"></div><div id="lh-legacy"></div></main>';
    var host = document.querySelector(cfg.after) || document.body.firstChild;
    host.parentNode.insertBefore(root, host.nextSibling);
    // الأقسام الخاصة بالصفحة تنتقل داخل اللوحة
    var leg = root.querySelector('#lh-legacy');
    document.querySelectorAll(cfg.paneSel).forEach(function (p) { if (!root.contains(p)) leg.appendChild(p); });
    if (!document.getElementById('lh-md')) { var md = document.createElement('div'); md.id = 'lh-md'; md.innerHTML = '<div class="bx" id="lh-mdb"></div>'; document.body.appendChild(md); md.addEventListener('click', function (e) { if (e.target === md) closeMd(); }); }
    if (!document.getElementById('lh-toast')) { var t = document.createElement('div'); t.id = 'lh-toast'; document.body.appendChild(t); }
    root.addEventListener('click', onClick);
    document.getElementById('lh-md').addEventListener('click', onClick);
    go('overview');
    load().then(function () { go(H.view); badges(); });
  }
  function badges() {
    var n = 0; H.rows.forEach(function (r) { plansOf(r).forEach(function (k) { if (needsMe(r, k) || ackMe(r, k)) n++; }); });
    document.querySelectorAll('#lh [data-badge="mine"]').forEach(function (b) { b.textContent = AR(n); b.hidden = !n; });
  }
  function navItem(id) { var it = null; H.cfg.nav.forEach(function (g) { g.items.forEach(function (x) { if (x.id === id) it = x; }); }); return it; }
  function go(id) {
    H.view = id; var it = navItem(id) || { id: id, label: '' };
    document.querySelectorAll('#lh .nv').forEach(function (b) { b.classList.toggle('on', b.dataset.v === id); });
    document.getElementById('lh').classList.remove('nav-on');
    var v = document.getElementById('lh-v'), leg = document.getElementById('lh-legacy');
    document.getElementById('lh-h1').textContent = id === 'overview' ? greet() : (it.icon || '') + ' ' + it.label;
    document.getElementById('lh-sub').textContent = hijri() + (window.SCHOOL_CAL && SCHOOL_CAL.termOf ? ' · ' + termText() : '');
    if (it.legacy) { v.innerHTML = ''; leg.style.display = ''; document.querySelectorAll(H.cfg.paneSel).forEach(function (p) { p.classList.remove('active'); }); try { H.cfg.openLegacy(it.legacy); } catch (e) { var p = document.getElementById(H.cfg.panePrefix + it.legacy); if (p) p.classList.add('active'); } return; }
    leg.style.display = 'none';
    if (!H.loaded && id !== 'djdash') { v.innerHTML = '<div class="cd em">⏳ جارٍ تجميع بيانات الطلاب والخطط...</div>'; return; }
    if (H.cfg.views && H.cfg.views[id]) { v.innerHTML = ''; try { H.cfg.views[id](v, API); } catch (e) { v.innerHTML = '<div class="cd em">تعذر عرض القسم</div>'; } return; }
    if (id === 'overview') { v.innerHTML = overview(); capPanel(v); frPanel(v); }
    else if (id === 'students') v.innerHTML = students();
    else if (id === 'plans') v.innerHTML = plans();
    else if (id === 'report') v.innerHTML = report();
    else if (id === 'djdash') { v.innerHTML = '<div id="lh-dj"></div><div class="cd" style="margin-top:14px"><h3>📚 المنهج الدراسي — التربية الفكرية للمرحلة المتوسطة</h3><div id="lh-djc"></div></div>'; if (window.DJT) { DJT.renderDashboard('lh-dj', { students: H.rows.filter(function (r) { return r.prog === 'dumaj'; }).map(function (r) { return { pin: r.s.pin, name: r.s.name, grade: r.s.grade }; }), load: function (pin) { return pub('reports/dumaj/data/student-' + pin + '.json'); } }); DJT.renderCurriculum('lh-djc', { all: true }); } }
  }
  function greet() { var h = new Date().getHours(); return (h < 12 ? 'صباح الخير' : 'مساء الخير') + '، ' + (H.cfg.userName() || '') + ' 👋'; }
  function termText() { try { var t = SCHOOL_CAL.termOf(new Date().toISOString().slice(0, 10)); return t ? (t.n === 1 ? 'الفصل الدراسي الأول' : 'الفصل الدراسي الثاني') : ''; } catch (e) { return ''; } }

  // ---------- نظرة عامة ----------
  function overview() {
    var R = H.rows, y = R.filter(function (r) { return r.prog === 'yaseer'; }), d = R.filter(function (r) { return r.prog === 'dumaj'; });
    var tot = 0, appr = 0, mine = [], revs = [], noPlan = 0, cons = 0;
    R.forEach(function (r) {
      var ks = plansOf(r); if (!ks.length) noPlan++;
      ks.forEach(function (k) { tot++; var st = status(r, k); if (st.pri) appr++; if (needsMe(r, k)) mine.push([r, k]); });
      if (r.rev && r.rev.status === 'pending') revs.push(r);
      if (consentN(r) >= 6) cons++;
    });
    var pc = function (a, b) { return b ? Math.round(a * 100 / b) : 0; };
    var k = function (ic, l, v, sub, col, bar) { return '<div class="k"><i>' + ic + '</i><small>' + l + '</small><b style="color:' + (col || '#2E2148') + '">' + v + '</b>' + (bar != null ? '<div class="bar"><span style="width:' + bar + '%;background:' + col + '"></span></div>' : '<small>' + sub + '</small>') + '</div>'; };
    var h = '<div class="kp">' + k('🎓', 'إجمالي الطلاب', AR(R.length), 'يسير ' + AR(y.length) + ' · الدمج ' + AR(d.length)) +
      (iFinal() ? k('📘', 'خطط بانتظار اعتمادك النهائي', AR(mine.length), '', '#B45309', pc(mine.length, tot || 1)) : k('📘', 'خطط معتمدة نهائياً', AR(appr) + ' / ' + AR(tot), '', '#6B4C9A', pc(appr, tot))) +
      k('🗂️', 'خطط تربوية مبنية', AR(tot), AR(R.length - noPlan) + ' طالب لديهم خطة') +
      k('✍️', 'موافقات أولياء الأمور مكتملة', AR(pc(cons, R.length)) + '٪', '', '#7B5BB5', pc(cons, R.length)) + '</div>';
    var todo = '';
    mine.slice(0, 6).forEach(function (x) { var r = x[0], sn = subjName(r.prog, x[1]); todo += '<div class="td"><div class="ic" style="background:#FEF3C7">📘</div><div><b>' + 'الاعتماد النهائي — خطة ' + E(sn[0]) + ' — ' + E(r.s.name) + '</b><small>' + PROG[r.prog].short + ' · ' + GR[r.g] + (r.teacher ? ' · ' + E(r.teacher) : '') + '</small></div><div class="ms"><button class="bt" data-stu="' + r.prog + ':' + r.s.pin + '">مراجعة واعتماد</button></div></div>'; });
    revs.slice(0, 4).forEach(function (r) { todo += '<div class="td"><div class="ic" style="background:#FCE7F3">🔁</div><div><b>طلب تعديل بانتظار المعلم — ' + E(r.s.name) + '</b><small>' + E(String(r.rev.notes || '').slice(0, 70)) + '</small></div><div class="ms"><button class="bt o" data-stu="' + r.prog + ':' + r.s.pin + '">عرض</button></div></div>'; });
    if (!todo) todo = '<div class="em">' + (iFinal() ? '✅ لا توجد إجراءات معلّقة عليك الآن' : H.R.approve === 'final' ? '👁️ الاعتماد النهائي للخطط مفوَّض حالياً لـ' + (H.fr === 'principal' ? 'مدير المدرسة' : 'وكيل الشؤون التعليمية') : '👁️ صلاحيتك اطلاع وملاحظات: تابع البرنامجين والخطط والتقارير من القائمة') + '</div>';
    var prog = ['yaseer', 'dumaj'].map(function (p) {
      var L = R.filter(function (r) { return r.prog === p; }), n = 0; L.forEach(function (r) { n += plansOf(r).length; });
      return '<div class="td"><div class="ic" style="background:' + PROG[p].bg + '">' + PROG[p].icon + '</div><div><b>' + PROG[p].name + '</b><small>' + AR(L.length) + ' طالب · ' + AR(n) + ' خطة تربوية</small></div><div class="ms"><button class="bt o" data-folder="' + p + '">الطلاب</button></div></div>';
    }).join('') + '<div class="td"><div class="ic" style="background:#FFF7E6">✍️</div><div><b>موافقات أولياء الأمور</b><small>' + AR(cons) + ' من ' + AR(R.length) + ' طالب وقّع ولي أمره جميع النماذج</small></div></div>';
    return h + '<div class="g2"><div class="cd"><h3>⚡ ' + (iFinal() ? 'يحتاج إجراءك' : 'آخر المستجدات') + '</h3>' + todo + '</div><div class="cd"><h3>📊 البرنامجان</h3>' + prog + '</div></div>' + '<div class="cd"><h3>🎓 الطلاب حسب البرنامج والفصل <button class="bt o" data-v2="students">فتح الطلاب ←</button></h3>' + folders(true) + '</div>';
  }
  // ---------- الطلاب ----------
  function pillFor(r) {
    var ks = plansOf(r); if (r.rev && r.rev.status === 'pending') return '<span class="pl rv">طلب تعديل</span>';
    if (!ks.length) return '<span class="pl no">لم تُبنَ خطة</span>';
    var all = ks.every(function (k) { return status(r, k).pri; }), anyMine = ks.some(function (k) { return needsMe(r, k); });
    return all ? '<span class="pl ok">معتمدة ✓</span>' : anyMine ? '<span class="pl wt">بانتظار اعتمادك</span>' : '<span class="pl wt">' + AR(ks.length) + ' خطة · قيد الاعتماد</span>';
  }
  function stuCard(r) { return '<button class="st" data-stu="' + r.prog + ':' + r.s.pin + '"><div class="av">' + E(String(r.s.name || '؟').trim().charAt(0)) + '</div><div><b>' + E(r.s.name) + '</b>' + pillFor(r) + '</div></button>'; }
  function folders(compact) {
    return '<div class="pg">' + ['yaseer', 'dumaj'].map(function (p) {
      var L = H.rows.filter(function (r) { return r.prog === p; }), open = H.folder[p];
      var grades = ['1', '2', '3'].concat(L.some(function (r) { return !r.g; }) ? [''] : []);
      return '<div class="fd"><div class="hd"><div class="ic" style="background:' + PROG[p].bg + '">' + PROG[p].icon + '</div><div><b>' + PROG[p].name + '</b><small>' + AR(L.length) + ' طالب</small></div></div>' +
        '<div class="cls">' + grades.map(function (g) { var n = L.filter(function (r) { return r.g === g; }).length; return '<button class="cl' + (open === g ? ' on' : '') + '" data-cls="' + p + ':' + g + '"><div class="f">' + (open === g ? '📂' : '📁') + '</div><b>' + GR[g] + '</b><small>' + AR(n) + ' طالب</small></button>'; }).join('') + '</div>' +
        (open != null ? '<div class="ss">' + (L.filter(function (r) { return r.g === open; }).map(stuCard).join('') || '<div class="em">لا يوجد طلاب في هذا الفصل</div>') + '</div>' : '<div class="em" style="padding:12px">اضغط على الفصل لعرض طلابه</div>') + '</div>';
    }).join('') + '</div>';
  }
  function students() {
    var q = H.q.trim(), res = q ? H.rows.filter(function (r) { return String(r.s.name || '').indexOf(q) >= 0; }) : null;
    return '<div class="cd"><h3><span>🎓 الطلاب</span><span class="sr">🔍<input id="lh-q" placeholder="ابحث باسم الطالب..." value="' + E(H.q) + '"></span></h3>' +
      (res ? '<div class="ss">' + (res.map(stuCard).join('') || '<div class="em">لا توجد نتائج</div>') + '</div>' : folders()) + '</div>';
  }
  // ---------- الخطط والاعتماد ----------
  function plans() {
    var rows = []; H.rows.forEach(function (r) { plansOf(r).forEach(function (k) { rows.push([r, k]); }); });
    var f = H.pf, L = rows.filter(function (x) { var st = status(x[0], x[1]); return f === 'all' ? true : f === 'mine' ? needsMe(x[0], x[1]) : f === 'ack' ? ackMe(x[0], x[1]) : f === 'done' ? !!st.pri : f === 'rev' ? st.rev : true; });
    var chips = [['mine', iFinal() ? '⏳ بانتظار اعتمادي' : null], ['ack', iAck() ? '👁️ بانتظار اطلاعي' : null], ['all', '📋 جميع الخطط'], ['done', '✅ معتمدة نهائياً'], ['rev', '🔁 طلبات تعديل']].filter(function (c) { return c[1]; });
    if (!iFinal() && f === 'mine') { H.pf = iAck() ? 'ack' : 'all'; return plans(); }
    if (!iAck() && f === 'ack') { H.pf = 'all'; return plans(); }
    var finL = H.fr === 'principal' ? 'المدير' : 'الوكيل';
    var chip = function (st, who) { return st ? '<span class="pl ok" title="' + E(st.name || '') + '">✓ ' + who + '</span>' : '<span class="pl no">⏳ ' + who + '</span>'; };
    return '<div class="cd"><h3>📘 الخطط التربوية الفردية والاعتماد</h3><div class="dj" style="font-size:12.5px;color:#6E5F82;margin:-4px 0 10px">مسار الاعتماد (حسب الدليل التنظيمي): <b>معلم المادة</b> يعتمد ويوقّع ← <b>' + (H.fr === 'principal' ? 'مدير المدرسة' : 'وكيل الشؤون التعليمية') + '</b> يعتمد نهائياً' + (H.fr === 'principal' ? '' : ' ← <b>مدير المدرسة</b> يضيف توقيعه «اطلاع» (اختياري)') + '. كل اعتماد بتوقيع صاحبه، وطلب التعديل يعيد الخطة للمعلم. مشرفو البرامج ورئيس القسم: اطلاع وملاحظات.</div>' +
      '<div class="ch">' + chips.map(function (c) { return '<button class="' + (f === c[0] ? 'on' : '') + '" data-pf="' + c[0] + '">' + c[1] + '</button>'; }).join('') + '</div>' +
      (L.length ? '<div style="overflow-x:auto"><table class="tb"><tr><th>الطالب</th><th>البرنامج / الصف</th><th>المادة</th><th>الأهداف</th><th>الاعتماد</th><th></th></tr>' + L.map(function (x) {
        var r = x[0], k = x[1], P = r.d.iepPlan[k], st = status(r, k), sn = subjName(r.prog, k);
        return '<tr><td><b>' + E(r.s.name) + '</b></td><td>' + PROG[r.prog].short + ' · ' + GR[r.g] + '</td><td>' + sn[1] + ' ' + E(sn[0]) + '</td><td>' + AR((P.goals || []).length) + '</td><td>' + (st.rev ? '<span class="pl rv">طلب تعديل</span>' : chip(st.tch, 'المعلم') + chip(st.pri, st.pri && st.pri.role !== 'deputy' ? 'المدير' : finL) + (st.pri && st.pri.role === 'deputy' ? chip(st.ack, 'اطلاع المدير') : '')) + '</td><td style="white-space:nowrap">' + actions(r, k) + '</td></tr>';
      }).join('') + '</table></div>' : '<div class="em">لا توجد خطط في هذا التصنيف</div>') + '</div>';
  }
  function actions(r, k) {
    var id = r.prog + ':' + r.s.pin + ':' + k, h = '<button class="bt o" data-view="' + id + '">👁️ عرض</button> ';
    if (needsMe(r, k)) h += '<button class="bt" data-appr="' + id + '">✅ اعتماد</button> ';
    if (ackMe(r, k)) h += '<button class="bt" data-ack="' + id + '">👁️ اطلاع وتوقيع</button> ';
    if (H.R.revise && !status(r, k).rev) h += '<button class="bt w" data-rev="' + id + '">🔁 طلب تعديل</button>';
    return h;
  }
  // ---------- ملف الطالب ----------
  function find(id) { var p = id.split(':'); return { r: H.rows.filter(function (r) { return r.prog === p[0] && r.s.pin === p[1]; })[0], k: p[2] }; }
  function openStu(id) {
    var r = find(id).r; if (!r) return;
    var ks = plansOf(r), d = r.d, a = '';
    var info = '<div class="info"><div><small>البرنامج</small><b>' + PROG[r.prog].name + '</b></div><div><small>الصف</small><b>' + E(r.s.grade || GR[r.g]) + '</b></div><div><small>المعلم</small><b>' + E(r.teacher || '—') + '</b></div></div>';
    var pl = ks.length ? ks.map(function (k) {
      var P = d.iepPlan[k], st = status(r, k), sn = subjName(r.prog, k);
      return '<div class="row"><span style="font-size:20px">' + sn[1] + '</span><div><b>' + E(sn[0]) + '</b><div style="font-size:12px;color:#7A6B93">' + AR((P.goals || []).length) + ' أهداف' + (P.builtAt ? ' · بُنيت ' + hijri(P.builtAt) : '') + '</div><div>' + (st.rev ? '<span class="pl rv">طلب تعديل بانتظار المعلم</span>' : (st.tch ? '<span class="pl ok">✓ المعلم</span>' : '<span class="pl no">⏳ المعلم</span>') + (st.pri ? '<span class="pl ok">✓ ' + (st.pri.role !== 'deputy' ? 'المدير' : 'الوكيل') + '</span>' : '<span class="pl no">⏳ ' + (H.fr === 'principal' ? 'المدير' : 'الوكيل') + '</span>')) + '</div></div><div class="ms" style="margin-inline-start:auto">' + actions(r, k) + '</div></div>';
    }).join('') : '<div class="em">لم يبنِ المعلم خطة تربوية فردية إلكترونية بعد</div>';
    if (r.prog === 'dumaj' && window.DUMAJ) {
      a = DUMAJ.ORDER.map(function (k) { var s = DUMAJ.stats(d, r.g || '1', k); return s.done ? '<span class="pl ' + (s.pct >= 80 ? 'ok' : 'wt') + '">' + DUMAJ.SUBJ[k].icon + ' ' + E(DUMAJ.SUBJ[k].name) + ' ' + AR(s.pct) + '٪</span>' : ''; }).join('') || '<span class="pl no">لم يُطبّق تقييم الأداء الحالي بعد</span>';
    } else {
      var dg = d.diagnostic || {}; a = ['arabic', 'math'].map(function (k) { var x = dg[k]; return x ? '<span class="pl ok">' + Y_SUBJ[k][1] + ' ' + Y_SUBJ[k][0] + ': ' + E(x.levelLabel || x.result || '') + '</span>' : ''; }).join('') + (d.level ? '<span class="pl wt">المستوى في البرنامج: ' + AR(d.level) + '</span>' : '') || '<span class="pl no">لم يُطبّق اختبار تحديد المستوى بعد</span>';
    }
    var rev = r.rev && r.rev.status === 'pending' ? '<div class="row" style="background:#FDF2F8;border-color:#FBCFE8"><b>🔁 طلب تعديل:</b> ' + E(r.rev.notes || '') + (r.rev.by ? ' <small style="color:#9D174D">— ' + E(r.rev.by) + '</small>' : '') + '</div>' : '';
    document.getElementById('lh-mdb').innerHTML = '<div class="hd"><div class="av">' + E(String(r.s.name || '؟').charAt(0)) + '</div><div><b>' + E(r.s.name) + '</b><small>' + PROG[r.prog].name + ' · ' + E(r.s.grade || GR[r.g]) + '</small></div><button class="x" data-close="1">✕</button></div><div class="bd">' + info + rev +
      '<h4>📘 الخطط التربوية الفردية</h4>' + pl + (ks.length && window.MKAppr ? '<h4>✍️ الاعتماد والتوقيع</h4><div id="lh-appr"></div>' : '') + '<h4>🧪 ' + (r.prog === 'dumaj' ? 'تقييم الأداء الحالي (نسبة الإتقان)' : 'تحديد المستوى') + '</h4><div>' + a + '</div><h4>✍️ موافقات ولي الأمر</h4><div id="lh-cons">' + (window.CONSENTS ? CONSENTS.statusHTML(r.c) : AR(consentN(r)) + ' من ٦ نماذج') + '</div></div>';
    document.getElementById('lh-md').classList.add('on'); H.cur = r.prog + ':' + r.s.pin;
    if (window.CONSENTS && CONSENTS.renderStatus) CONSENTS.renderStatus('lh-cons', r.prog, r.s.pin, null, r.s.name);
    if (ks.length && window.MKAppr) MKAppr.render('lh-appr', r.prog, r.s.pin, { onChange: reloadAppr });
    if (H.cfg.stuExtra) { var bd = document.querySelector('#lh-mdb .bd'), ex = document.createElement('div'); ex.id = 'lh-stx'; bd.insertBefore(ex, bd.children[1] || null); try { H.cfg.stuExtra(r, ex, API); } catch (e) {} }
  }
  // نماذج موافقات أولياء الأمور — جماعي: الاعتماد النهائي (الوكيل أو المدير حسب التفويض) واطلاع المدير
  async function capPanel(v) {
    if (window.MKTasks) { MKTasks.mount(v); return; } // «مهامي اليوم» تشمل الخطط والتقارير والنماذج مع الاعتماد الجماعي
    var ss = (window.MAAK && MAAK.session()) || {}, rl = (ss.user && ss.user.roles) || [];
    var isP = rl.indexOf('principal') >= 0, isD = rl.indexOf('deputy') >= 0, fr = H.fr || 'deputy';
    var fin = (fr === 'principal' ? isP : isD) || rl.indexOf('admin') >= 0, ackR = isP && fr === 'deputy';
    if (!fin && !ackR) return;
    var r; try { r = await MAAK.json('capr_list'); } catch (e) { return; }
    var mode = fin ? 'final' : 'ack';
    var L = (r.items || []).filter(function (x) { return mode === 'final' ? x.stage === 'final' : x.stage === 'done' && x.ackDue; });
    var others = (r.items || []).filter(function (x) { return x.stage === 'teacher'; });
    if (!L.length && !others.length) return;
    var box = document.createElement('div'); box.className = 'cd'; box.style.marginBottom = '14px';
    box.innerHTML = '<h3>' + (mode === 'final' ? '🖋️' : '👁️') + ' نماذج موافقات أولياء الأمور</h3>' + (L.length ? '<div style="font-size:13px;color:#6E5F82;margin-bottom:8px">' + (mode === 'final' ? 'اعتمد معلم المادة نماذج هؤلاء الطلاب، وبانتظار اعتمادك النهائي:' : 'اعتمد وكيل الشؤون التعليمية نماذج هؤلاء الطلاب نهائياً، ويمكنك إضافة توقيعك «اطلاع» (اختياري):') + '</div>' +
      L.map(function (x) { return '<label style="display:flex;gap:8px;align-items:center;padding:8px 10px;border:1px solid #EEE8F7;border-radius:10px;margin-bottom:6px;cursor:pointer"><input type="checkbox" checked data-cp="' + E(x.prog) + ':' + E(x.pin) + '"> <b>' + E(x.name || x.pin) + '</b> <small style="color:#7A6B93">' + (PROG[x.prog] ? PROG[x.prog].name : x.prog) + '</small></label>'; }).join('') +
      '<button class="btn" data-cpgo style="margin-top:6px;font-family:inherit;font-weight:800;border:0;border-radius:10px;padding:9px 16px;background:linear-gradient(135deg,#3F2E63,#8B6ABF);color:#fff;cursor:pointer">' + (mode === 'final' ? '🖋️ اعتماد المحدد نهائياً' : '👁️ اطلاع وتوقيع المحدد') + '</button>' : '') +
      (others.length ? '<div style="font-size:12px;color:#7A6B93;margin-top:10px">في الطريق: ' + AR(others.length) + ' بانتظار اعتماد المعلم</div>' : '');
    v.insertBefore(box, v.firstChild);
    var go = box.querySelector('[data-cpgo]'); if (go) go.onclick = async function () {
      var items = [].map.call(box.querySelectorAll('[data-cp]:checked'), function (c) { var p = c.dataset.cp.split(':'); return { prog: p[0], pin: p[1] }; });
      if (!items.length) return;
      if (window.MKSign && !(await MKSign.ensure())) return;
      go.disabled = true;
      try { var rr = await MAAK.json(mode === 'final' ? 'capr_final' : 'capr_ack', { items: items }); box.innerHTML = '<h3>' + (mode === 'final' ? '🖋️' : '👁️') + ' نماذج موافقات أولياء الأمور</h3><div style="color:#11612F;font-weight:800">✅ ' + (mode === 'final' ? 'اعتُمدت نماذج ' : 'تم الاطلاع على نماذج ') + AR(rr.done) + ' طالب</div>'; }
      catch (e) { go.disabled = false; if (/توقيعك/.test(e.message) && window.MKSign) MKSign.open(); else alert('تعذر الحفظ: ' + e.message); }
    };
  }
  // تفويض الاعتماد النهائي للخطط (مدير المدرسة)
  function frPanel(v) {
    if (H.R.fin !== 'principal') return;
    var box = document.createElement('div'); box.className = 'cd';
    box.innerHTML = '<h3>🖋️ الاعتماد النهائي للخطط التربوية</h3><div style="font-size:13px;color:#6E5F82;margin-bottom:8px">حسب الدليل التنظيمي يرأس مدير المدرسة لجنة الخطط وينوب عنه وكيل الشؤون التعليمية. اختر من يعتمد الخطط نهائياً:</div><div class="ch"><button class="' + (H.fr === 'deputy' ? 'on' : '') + '" data-frset="deputy">📚 وكيل الشؤون التعليمية (تفويض)</button><button class="' + (H.fr === 'principal' ? 'on' : '') + '" data-frset="principal">🏫 مدير المدرسة</button></div>';
    v.appendChild(box);
  }
  async function setFinal(w) {
    if (w === H.fr) return; if (!confirm(w === 'deputy' ? 'تفويض الاعتماد النهائي للخطط لوكيل الشؤون التعليمية؟' : 'إرجاع الاعتماد النهائي للخطط لمدير المدرسة؟')) return;
    try { var r = await MAAK.json('settings_set', { finalApprover: w }); H.fr = r.finalApprover; toast('✅ تم'); badges(); go(H.view); } catch (e) { toast('⚠️ ' + e.message); }
  }
  function closeMd() { document.getElementById('lh-md').classList.remove('on'); H.cur = null; }
  function refresh() { badges(); if (H.cur) openStu(H.cur); go(H.view); }
  // ---------- الإجراءات ----------
  async function reloadAppr() { var all = await pub('reports/approvals.json'); if (all) H.approvals = all; badges(); go(H.view); if (H.cur) openStu(H.cur); }
  async function approve(id) {
    var x = find(id), r = x.r, k = x.k; if (!r || !needsMe(r, k)) return;
    var sn = subjName(r.prog, k);
    if (window.MKSign && !(await MKSign.ensure())) return;
    if (!confirm('الاعتماد النهائي لخطة ' + sn[0] + ' للطالب ' + r.s.name + ' ووضع توقيعك عليها؟')) return;
    try { await MAAK.json('iep_appr', { prog: r.prog, pin: r.s.pin, subj: k }); toast('✅ تم الاعتماد والتوقيع'); await reloadAppr(); }
    catch (e) { if (/توقيعك/.test(e.message) && window.MKSign) MKSign.open(); else toast('⚠️ ' + e.message); }
  }
  async function ack(id) {
    var x = find(id), r = x.r, k = x.k; if (!r || !ackMe(r, k)) return;
    var sn = subjName(r.prog, k);
    if (window.MKSign && !(await MKSign.ensure())) return;
    if (!confirm('إضافة توقيعك «اطلاع» على خطة ' + sn[0] + ' للطالب ' + r.s.name + '؟')) return;
    try { await MAAK.json('iep_ack', { prog: r.prog, pin: r.s.pin, subj: k }); toast('✅ تم الاطلاع والتوقيع'); await reloadAppr(); }
    catch (e) { if (/توقيعك/.test(e.message) && window.MKSign) MKSign.open(); else toast('⚠️ ' + e.message); }
  }
  async function revise(id) {
    var x = find(id), r = x.r, k = x.k; if (!r || !H.R.revise) return;
    var sn = subjName(r.prog, k), n = prompt('ملاحظات طلب التعديل على خطة ' + sn[0] + ' (تصل للمعلم):'); if (!n || !n.trim()) return;
    try { await MAAK.json('iep_revise', { prog: r.prog, pin: r.s.pin, subj: k, notes: n.trim() }); r.rev = { status: 'pending', notes: sn[0] + ': ' + n.trim() }; toast('🔁 أُرسل طلب التعديل للمعلم'); await reloadAppr(); }
    catch (e) { toast('⚠️ ' + e.message); }
  }
  function viewPlan(id) {
    var x = find(id), r = x.r, k = x.k; if (!r || !window.EIEP) return;
    try { EIEP.setProgram(r.prog); EIEP.printPlan({ name: r.s.name, grade: r.s.grade || '', rows: [], pin: r.s.pin }, Object.assign({ prog: r.prog }, r.d.iepPlan[k]), k); } catch (e) { toast('تعذر فتح الخطة'); }
  }
  // ---------- التقرير ----------
  function report() {
    var R = H.rows, t = function (p) { var L = R.filter(function (r) { return r.prog === p; }), pl = 0, ap = 0, cs = 0; L.forEach(function (r) { plansOf(r).forEach(function (k) { pl++; if (status(r, k).pri) ap++; }); if (consentN(r) >= 6) cs++; }); return { n: L.length, pl: pl, ap: ap, cs: cs }; };
    var y = t('yaseer'), d = t('dumaj');
    var row = function (l, a, b) { return '<tr><td><b>' + l + '</b></td><td>' + a + '</td><td>' + b + '</td></tr>'; };
    return '<div class="cd"><h3>📊 تقرير البرنامجين <button class="bt" data-print="1">🖨️ طباعة التقرير</button></h3><div style="overflow-x:auto"><table class="tb"><tr><th></th><th>🎯 برنامج يسير</th><th>🧩 برنامج الدمج</th></tr>' +
      row('عدد الطلاب', AR(y.n), AR(d.n)) + row('الخطط التربوية المبنية', AR(y.pl), AR(d.pl)) + row('الخطط المعتمدة نهائياً', AR(y.ap), AR(d.ap)) + row('موافقات أولياء الأمور المكتملة', AR(y.cs) + ' طالب', AR(d.cs) + ' طالب') + '</table></div></div>';
  }
  function printReport() {
    var w = window.open('', '_blank'); if (!w) return;
    var base = location.href.replace(/[^/]*$/, ''), body = document.querySelector('#lh-v .tb').outerHTML;
    var list = '<table class="t"><tr><th>الطالب</th><th>البرنامج</th><th>الصف</th><th>الخطط</th><th>الاعتماد النهائي</th><th>الموافقات</th></tr>' + H.rows.map(function (r) { var ks = plansOf(r), ap = ks.filter(function (k) { return status(r, k).pri; }).length; return '<tr><td>' + E(r.s.name) + '</td><td>' + PROG[r.prog].short + '</td><td>' + GR[r.g] + '</td><td>' + AR(ks.length) + '</td><td>' + AR(ap) + '</td><td>' + AR(consentN(r)) + '/٦</td></tr>'; }).join('') + '</table>';
    w.document.write('<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>تقرير البرنامجين</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;700;800&display=swap"><style>@page{size:A4;margin:12mm}body{font-family:Tajawal,Tahoma,sans-serif;direction:rtl;margin:0;padding:10px 14px}table{width:100%;border-collapse:collapse;margin:8px 0}td,th{border:1px solid #888;padding:6px 8px;font-size:12.5px;text-align:center}th{background:#EDE6F8}.hd td{border:0;font-weight:700;font-size:12px}h2{text-align:center;color:#4C2F7A}.tools{background:#4C2F7A;color:#fff;padding:8px;display:flex;justify-content:space-between}.tools button{font-family:inherit;border:0;border-radius:8px;padding:5px 12px;font-weight:800}@media print{.tools{display:none}}</style></head><body><div class="tools"><span>تقرير البرنامجين</span><button onclick="print()">🖨️ طباعة</button></div>' +
      '<table class="hd"><tr><td style="text-align:right">المملكة العربية السعودية<br>وزارة التعليم<br>الإدارة العامة للتعليم بمحافظة جدة<br>متوسطة مكة المكرمة</td><td><img src="' + base + 'assets/plans/img/moe.jpg" style="height:80px"></td><td>' + E(H.R.title) + '<br>' + hijri() + '</td></tr></table><h2>تقرير برنامجي يسير والدمج الفكري</h2>' + body.replace(/class="tb"/, 'class="t"') + '<h2 style="font-size:16px">الطلاب</h2>' + list + '</body></html>');
    w.document.close();
  }
  // ---------- الأحداث ----------
  function onClick(e) {
    var b = e.target.closest('button,[data-close]'); if (!b) return;
    var ds = b.dataset;
    if (ds.v) return go(ds.v);
    if (ds.v2) return go(ds.v2);
    if (ds.out) return H.cfg.logout();
    if (ds.mysig) return window.MKSign && MKSign.open();
    if (ds.frset) return setFinal(ds.frset);
    if (ds.mtg) return document.getElementById('lh').classList.toggle('nav-on');
    if (ds.close) return closeMd();
    if (ds.folder) { H.folder[ds.folder] = H.folder[ds.folder] != null ? H.folder[ds.folder] : '1'; return go('students'); }
    if (ds.cls) { var p = ds.cls.split(':'); H.folder[p[0]] = H.folder[p[0]] === p[1] ? null : p[1]; return go(H.view); }
    if (ds.stu) return openStu(ds.stu);
    if (ds.pf) { H.pf = ds.pf; return go('plans'); }
    if (ds.appr) return approve(ds.appr);
    if (ds.ack) return ack(ds.ack);
    if (ds.rev) return revise(ds.rev);
    if (ds.view) return viewPlan(ds.view);
    if (ds.print) return printReport();
  }
  document.addEventListener('input', function (e) { if (e.target && e.target.id === 'lh-q') { H.q = e.target.value; var pos = e.target.selectionStart; go('students'); var i = document.getElementById('lh-q'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (x) {} } } });
  // يُركّب اللوحة بعد تسجيل الدخول (عند ظهور حاوية الصفحة)
  function auto(cfg) { var iv = setInterval(function () { var c = document.querySelector(cfg.when); if (c && c.offsetParent !== null) { clearInterval(iv); mount(cfg); } }, 400); }
  var API = { capPanel: function (v) { return capPanel(v); }, H: H, E: E, AR: AR, PROG: PROG, GR: GR, hijri: hijri, toast: toast, openStu: openStu, go: go, closeMd: closeMd, plansOf: plansOf, status: status, subjName: subjName, pub: pub, folders: folders,
    md: function (html) { document.getElementById('lh-mdb').innerHTML = html; document.getElementById('lh-md').classList.add('on'); H.cur = null; } };
  window.LeaderHub = { mount: mount, auto: auto, api: API };
})();
