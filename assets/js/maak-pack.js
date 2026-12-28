/* حزمة تحديث مَعَاك (maak-pack): ملف خاص يُرسَل لمدير النظام، يُفتح من الدعم الفني ← «📥 استيراد الطلاب».
   يعرض ما سيتغير ثم يطبّقه بصلاحية المدير: رفع تقارير الطلاب، تصحيح بياناتهم، نقل طالب للأرشيف، وإضافة شهادات لملف الإنجاز.
   لا يحتوي هذا الملف أي بيانات طلاب — البيانات داخل الحزمة نفسها فقط. */
(function () {
  var PN = { dumaj: 'الدمج الفكري', yaseer: 'يسير التعليمي' };
  var EXTS = ['pdf', 'PDF', 'docx', 'doc', 'jpg', 'png'];
  var RT = { psych: 'التقرير النفسي الموحد', medical: 'التقرير الطبي', report1: 'التقرير الدوري ١', report2: 'التقرير الدوري ٢', report3: 'التقرير الدوري ٣' };
  var LBL = { name: 'الاسم', nationality: 'الجنسية', birthdate: 'تاريخ الميلاد', age: 'العمر', address: 'العنوان', iq: 'نسبة الذكاء', sibling_order: 'الترتيب بين إخوته', economic_level: 'المستوى الاقتصادي', father_edu: 'تعليم الأب', mother_edu: 'تعليم الأم', status_health: 'الوضع الصحي', status_psych: 'الوضع النفسي', status_social: 'الوضع الاجتماعي', diagnosis: 'التشخيص', program_place: 'المكان التربوي', grade: 'الصف', lives_with: 'يعيش مع' };
  function E(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(n) { return String(n || '').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/(^|\s)ال/g, '$1').replace(/\s+/g, ' ').trim(); }
  function same(a, b) { a = norm(a).split(' '); b = norm(b).split(' '); if (a.join(' ') === b.join(' ')) return true; var n = Math.min(a.length, b.length); return n >= 3 && a.slice(0, 3).join(' ') === b.slice(0, 3).join(' '); }
  async function getJ(path) { try { return await MAAK.json('get', { path: path }); } catch (e) { return null; } }
  async function putJ(path, obj) { return MAAK.json('put', { path: path, text: JSON.stringify(obj), contentType: 'application/json' }); }
  function active(cfg) { var arch = Array.isArray(cfg.archived) ? cfg.archived : []; return (cfg.students || []).filter(function (s) { return s && s.pin && s.status !== 'archived' && !arch.some(function (a) { return String(a.pin) === String(s.pin); }); }); }
  function findStu(cfg, m) {
    var list = active(cfg);
    if (m.pin) { var p = list.find(function (s) { return String(s.pin) === String(m.pin) && same(s.name, m.name); }); if (p) return [p]; }
    return list.filter(function (s) { return same(s.name, m.name); });
  }
  function folder(p) { return p === 'dumaj' ? 'dumaj/' : ''; }

  async function plan(R) {
    var cfgs = {}, out = [];
    async function cfg(p) { if (!cfgs[p]) { cfgs[p] = (await getJ('admin-' + p + '-config.json')) || {}; cfgs[p].students = cfgs[p].students || []; } return cfgs[p]; }
    for (var i = 0; i < R.ops.length; i++) {
      var o = R.ops[i], it = { o: o };
      if (o.op === 'student' || o.op === 'archive') {
        var c = await cfg(o.program), f = findStu(c, o.match || {});
        var dep = o.op === 'archive' && out.find(function (x) { return x.o.op === 'student' && x.skip && same(x.o.match.name, o.match.name); });
        if (dep) { it.err = 'لم يُنقل للأرشيف لأن ملفه في البرنامج الجديد غير موجود بعد'; it.skip = true; out.push(it); continue; }
        if (f.length !== 1) { it.err = f.length ? 'وُجد أكثر من طالب بنفس الاسم — لم يُطبَّق' : (o.op === 'archive' ? 'غير موجود في القائمة (لا يلزم شيء)' : 'الطالب غير موجود في قائمة البرنامج — استورد الكشف أولاً'); it.skip = true; }
        else { it.s = f[0]; it.path = o.program + '/data/student-' + f[0].pin + '.json'; it.d = (await getJ(it.path)) || { pin: f[0].pin }; }
      } else if (o.op === 'portfolio') {
        try {
          var r = await MAAK.json('db', { method: 'GET', table: 'teacher_portfolios', query: 'teacher_key=eq.' + encodeURIComponent(o.key) + '&select=data' });
          it.pd = (Array.isArray(r) && r[0] && r[0].data) || null;
        } catch (e) { it.err = 'تعذر قراءة ملف الإنجاز: ' + e.message; it.skip = true; }
        if (!it.skip) { var have = {}; ((it.pd && it.pd.entries) || []).forEach(function (e) { have[e.title] = 1; }); it.add = (o.add || []).filter(function (e) { return !have[e.title]; }); if (!it.add.length) { it.skip = true; it.err = 'الشهادات مضافة مسبقاً'; } }
      }
      out.push(it);
    }
    return { cfgs: cfgs, items: out };
  }

  function row(it) {
    var o = it.o, h = '';
    if (o.op === 'student') {
      h = '<b>👤 ' + E(o.match.name) + '</b> — ' + E(PN[o.program]) + (it.s ? ' <span class="chip ok">موجود</span>' : '');
      if (!it.skip) {
        var ch = Object.keys(o.set || {}).filter(function (k) { return String(it.d[k] == null ? '' : it.d[k]) !== String(o.set[k]); });
        h += '<div style="margin-top:6px;font-size:.85rem">' + (ch.length ? '<table><thead><tr><th>الحقل</th><th>الحالي</th><th>الجديد</th></tr></thead><tbody>' + ch.map(function (k) { return '<tr><td>' + E(LBL[k] || k) + '</td><td style="color:#B91C1C">' + E(it.d[k] || '—') + '</td><td style="color:#047857">' + E(o.set[k]) + '</td></tr>'; }).join('') + '</tbody></table>' : 'البيانات مطابقة') + '</div>';
        if (o.report) h += '<div style="margin-top:4px">📎 رفع «' + E(RT[o.report.key] || o.report.key) + '» (' + Math.round(o.report.b64.length * 0.75 / 1024) + ' ك.ب)' + (it.d.reportFiles && it.d.reportFiles[o.report.key] ? ' — يستبدل الموجود' : '') + '</div>';
        if (o.note) h += '<div style="margin-top:4px;color:var(--mut)">📝 ' + E(o.note) + '</div>';
      }
    } else if (o.op === 'archive') {
      h = '<b>🗄️ نقل ' + E(o.match.name) + ' للأرشيف</b> — ' + E(PN[o.program]) + ' <span style="color:var(--mut)">(' + E(o.reason) + ')</span>';
    } else if (o.op === 'portfolio') {
      h = '<b>📁 ملف الإنجاز — ' + E(o.owner || '') + '</b>' + (it.add ? '<ul style="margin:6px 0 0">' + it.add.map(function (e) { return '<li>' + E(e.title) + ' <span style="color:var(--mut)">(' + E(e.date) + ')</span></li>'; }).join('') + '</ul>' : '');
    }
    if (it.err) h += '<div class="note ' + (/لا يلزم|مسبقاً/.test(it.err) ? '' : 'r') + '" style="margin-top:6px">' + E(it.err) + '</div>';
    return '<div class="card" style="padding:12px;margin:8px 0;border:1px solid var(--line,#e5e7eb);border-radius:12px">' + h + '</div>';
  }

  async function apply(X, msg) {
    var now = new Date().toISOString(), asg = null, done = [];
    msg.textContent = '⏳ نسخة احتياطية…';
    var id = ''; for (var i = 0; i < 60; i++) { var b = await MAAK.json('backup', id ? { id: id } : {}); id = b.id; if (!b.remaining) break; }
    for (var j = 0; j < X.items.length; j++) {
      var it = X.items[j], o = it.o; if (it.skip) continue;
      msg.textContent = '⏳ ' + (j + 1) + ' / ' + X.items.length;
      if (o.op === 'student') {
        var pin = String(it.s.pin);
        if (o.report) {
          var key = o.report.key, base = folder(o.program) + key + '-' + pin + '.';
          await MAAK.json('delete', { paths: EXTS.filter(function (e) { return e !== 'pdf'; }).map(function (e) { return base + e; }) }).catch(function () {});
          await MAAK.json('put', { path: base + 'pdf', base64: o.report.b64, contentType: o.report.mime || 'application/pdf' });
        }
        var d = (await getJ(it.path)) || it.d;
        Object.assign(d, o.set || {});
        if (o.report) { d.reportFiles = Object.assign({}, d.reportFiles || {}); d.reportFiles[o.report.key] = { ext: 'pdf', name: o.report.name, date: o.report.date || '', by: o.report.by || '' }; }
        if (o.note) { d.followup = Array.isArray(d.followup) ? d.followup : []; d.followup.unshift({ date: now.slice(0, 10), text: o.note, by: o.report && o.report.by || '' }); }
        await putJ(it.path, d);
        if (o.set && o.set.name) { var c = (await getJ('admin-' + o.program + '-config.json')) || X.cfgs[o.program]; (c.students || []).forEach(function (s) { if (String(s.pin) === pin) s.name = o.set.name; }); await putJ('admin-' + o.program + '-config.json', c); }
        done.push('👤 ' + (o.set && o.set.name || o.match.name));
      } else if (o.op === 'archive') {
        var p2 = String(it.s.pin), od = (await getJ(it.path)) || it.d;
        Object.assign(od, { status: 'archived', archived_at: now, archive_note: o.reason });
        await putJ(it.path, od);
        var c2 = (await getJ('admin-' + o.program + '-config.json')) || X.cfgs[o.program];
        c2.archived = (Array.isArray(c2.archived) ? c2.archived : []).concat([{ pin: p2, name: it.s.name, grade: it.s.grade, archived_at: now, reason: o.reason }]);
        (c2.students || []).forEach(function (s) { if (String(s.pin) === p2) s.status = 'archived'; });
        await putJ('admin-' + o.program + '-config.json', c2);
        asg = asg || (await getJ('teacher-assignments.json')) || {}; if (asg[o.program]) delete asg[o.program][p2];
        done.push('🗄️ ' + it.s.name);
      } else if (o.op === 'portfolio') {
        var r = await MAAK.json('db', { method: 'GET', table: 'teacher_portfolios', query: 'teacher_key=eq.' + encodeURIComponent(o.key) + '&select=data' });
        var pd = (Array.isArray(r) && r[0] && r[0].data) || {}, ents = Array.isArray(pd.entries) ? pd.entries : [];
        var have = {}; ents.forEach(function (e) { have[e.title] = 1; });
        var nid = ents.reduce(function (m, e) { return typeof e.id === 'number' && e.id > m ? e.id : m; }, 0) + 1;
        var add = (o.add || []).filter(function (e) { return !have[e.title]; }).map(function (e, k) { return Object.assign({ id: nid + k, dateHijri: '', dateMode: 'greg' }, e); });
        pd.entries = add.concat(ents); if (!Array.isArray(pd.witnesses)) pd.witnesses = [];
        await MAAK.json('db', { method: 'POST', table: 'teacher_portfolios', query: 'on_conflict=teacher_key', prefer: 'resolution=merge-duplicates,return=minimal', body: { teacher_key: o.key, data: pd, updated_at: now } });
        done.push('📁 ' + add.length + ' شهادة في ملف الإنجاز');
      }
    }
    if (asg) await putJ('teacher-assignments.json', asg);
    return done;
  }

  async function show(R, out) {
    if (!Array.isArray(R.ops) || !R.ops.length) { out.innerHTML = '<div class="note r">❌ الحزمة فارغة</div>'; return; }
    out.innerHTML = '⏳ جارٍ مقارنة الحزمة بالبيانات الحالية…';
    var X = await plan(R), n = X.items.filter(function (i) { return !i.skip; }).length;
    out.innerHTML = '<div class="note">📦 <b>' + E(R.title || 'حزمة تحديث') + '</b> — ' + n + ' عملية جاهزة للتطبيق. راجعها ثم اعتمد.</div>' + X.items.map(row).join('') +
      (n ? '<div class="row" style="margin-top:12px"><button class="btn g" id="pkGo">✅ اعتماد وتطبيق</button><span id="pkMsg" style="color:var(--mut)"></span></div>' : '');
    var go = document.getElementById('pkGo'); if (!go) return;
    go.onclick = async function () {
      if (!confirm('تطبيق ' + n + ' عملية؟ تُؤخذ نسخة احتياطية قبل الحفظ.')) return;
      var msg = document.getElementById('pkMsg'); go.disabled = true;
      try { var done = await apply(X, msg); msg.textContent = ''; go.remove(); out.insertAdjacentHTML('afterbegin', '<div class="note">✅ تم التطبيق:<br>' + done.map(E).join('<br>') + '<br><br>احذف ملف الحزمة من جهازك الآن لأنه يحتوي بيانات خاصة.</div>'); }
      catch (e) { msg.textContent = '❌ ' + (e && e.message || 'تعذر التطبيق'); go.disabled = false; }
    };
  }
  window.MKPack = { show: show, _same: same };
})();
