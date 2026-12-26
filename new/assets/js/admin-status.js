/* حالة الطلاب للمشرف: ما الناقص لكل طالب في مكان واحد */
(function () {
  var SB = 'https://pyrxwqgapwjwhiskowhk.supabase.co';
  var KEY = 'sb_publishable_bfe-B4f-Rag1SR0-PoIb9w_nMfA1Ere';
  var onlyMissing = false;
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function getFile(prog, pin) {
    return fetch(SB + '/storage/v1/object/public/reports/' + prog + '/data/student-' + pin + '.json?t=' + Date.now())
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function getSigned(prog) {
    return fetch(SB + '/rest/v1/signatures?select=student_pin&program=eq.' + prog, { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (rows) { if (!Array.isArray(rows)) return null; var s = {}; rows.forEach(function (x) { s[String(x.student_pin)] = 1; }); return s; })
      .catch(function () { return null; });
  }
  function goalsCount(iep) {
    var n = 0; if (!iep) return 0;
    Object.keys(iep).forEach(function (k) { if (k.charAt(0) !== '_' && iep[k] && Array.isArray(iep[k].goals)) n += iep[k].goals.length; });
    return n;
  }
  function hasStrengths(d) {
    var st = d && d.strengths; if (!st) return false;
    return Object.keys(st).some(function (k) { return k.charAt(0) !== '_' && st[k] && ((st[k].strengths || []).length || (st[k].needs || []).length); });
  }
  function render(prog, boxId) {
    var box = document.getElementById(boxId); if (!box) return;
    var ST = (typeof STUDENTS !== 'undefined') ? STUDENTS : (window.STUDENTS || {});
    var studs = Object.keys(ST).filter(function (p) { return ST[p] && ST[p].status !== 'archived'; });
    box.innerHTML = '<div style="padding:20px;text-align:center;color:#6E5F82">⏳ جاري فحص ملفات الطلاب…</div>';
    Promise.all([Promise.all(studs.map(function (p) { return getFile(prog, p); })), getSigned(prog)]).then(function (res) {
      var files = res[0], signed = res[1];
      var cols = [
        { k: 'level', t: 'مستوى الخطة', f: function (d) { return d.level ? ['ok', 'المستوى ' + ['', 'الأول', 'الثاني', 'الثالث'][+d.level]] : ['no', 'غير محدد']; } },
        { k: 'iep', t: 'أهداف الخطة الفردية', f: function (d) { var n = goalsCount(d.iep); return n ? ['ok', n + ' هدف'] : ['no', 'لا توجد']; } },
        { k: 'sw', t: 'جوانب القوة والاحتياج', f: function (d) { return hasStrengths(d) ? ['ok', 'أدخلها المعلم'] : ['no', 'لم تُدخل']; } },
        { k: 'sig', t: 'إقرار ولي الأمر', f: function (d, pin) { if (!signed) return ['na', 'تعذّر الفحص']; return signed[pin] ? ['ok', 'وقّع'] : ['no', 'لم يوقّع']; } },
        { k: 'phone', t: 'جوال ولي الأمر', f: function (d) { return (d.phone && String(d.phone).replace(/\D/g, '').length >= 9) ? ['ok', 'مسجّل'] : ['no', 'غير مسجّل']; } }
      ];
      cols.splice(3, 0, { k: 'dg', t: 'اختبار تحديد المستوى', f: function (d) {
        var g = d.diagnostic || {}; var a = g.arabic && g.arabic.result, m = g.math && g.math.result;
        if (a && m) return ['ok', 'لغتي ✓ رياضيات ✓']; if (a || m) return ['half', a ? 'ناقص الرياضيات' : 'ناقص لغتي']; return ['no', 'لم يُطبّق']; } });
      var rows = studs.map(function (pin, i) {
        var d = Object.assign({}, ST[pin] || {}, files[i] || {});
        var cells = cols.map(function (c) { return c.f(d, pin); });
        return { pin: pin, name: d.name || pin, grade: d.grade || '', cells: cells, miss: cells.filter(function (x) { return x[0] === 'no' || x[0] === 'half'; }).length };
      }).sort(function (a, b) { return b.miss - a.miss || String(a.name).localeCompare(String(b.name), 'ar'); });
      var totals = cols.map(function (c, ci) { return rows.filter(function (r) { return r.cells[ci][0] === 'no' || r.cells[ci][0] === 'half'; }).length; });
      var complete = rows.filter(function (r) { return !r.miss; }).length;
      var color = { ok: '#065f46;background:#d1fae5', no: '#b91c1c;background:#fee2e2', half: '#92400e;background:#FEF3C7', na: '#6b7280;background:#f3f4f6' };
      var shown = onlyMissing ? rows.filter(function (r) { return r.miss; }) : rows;
      box.innerHTML =
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px">' +
          '<div style="background:#3F2E63;color:#fff;border-radius:14px;padding:12px 14px"><div style="font-size:1.6rem;font-weight:900">' + complete + ' / ' + rows.length + '</div><div style="font-size:.8rem;opacity:.8">ملف مكتمل</div></div>' +
          cols.map(function (c, ci) { return '<div style="background:#fff;border:1px solid #E4DAF3;border-radius:14px;padding:12px 14px"><div style="font-size:1.4rem;font-weight:900;color:' + (totals[ci] ? '#b91c1c' : '#065f46') + '">' + totals[ci] + '</div><div style="font-size:.78rem;color:#6E5F82">ناقص: ' + esc(c.t) + '</div></div>'; }).join('') +
        '</div>' +
        '<label style="display:inline-flex;gap:8px;align-items:center;font-weight:700;font-size:.85rem;margin-bottom:10px;cursor:pointer"><input type="checkbox" id="st-only-missing" ' + (onlyMissing ? 'checked' : '') + '> عرض الطلاب الناقصة ملفاتهم فقط</label>' +
        '<div style="overflow-x:auto;background:#fff;border:1px solid #E4DAF3;border-radius:14px"><table style="width:100%;border-collapse:collapse;font-size:.84rem;min-width:640px">' +
        '<thead><tr style="background:#F7F5FC"><th style="text-align:right;padding:10px">الطالب</th>' + cols.map(function (c) { return '<th style="padding:10px;white-space:nowrap">' + esc(c.t) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        (shown.length ? shown.map(function (r) {
          return '<tr><td style="padding:9px 10px;border-top:1px solid #EAE1F7"><b>' + esc(r.name) + '</b><div style="font-size:.72rem;color:#9a8fb0">' + esc(r.grade) + ' · ' + esc(r.pin) + '</div></td>' +
            r.cells.map(function (x) { return '<td style="padding:8px;border-top:1px solid #EAE1F7;text-align:center"><span style="display:inline-block;padding:3px 9px;border-radius:8px;font-weight:700;font-size:.74rem;color:' + color[x[0]] + '">' + esc(x[1]) + '</span></td>'; }).join('') + '</tr>';
        }).join('') : '<tr><td colspan="' + (cols.length + 1) + '" style="padding:18px;text-align:center;color:#065f46;font-weight:800">✅ كل الملفات مكتملة</td></tr>') +
        '</tbody></table></div>';
      var cb = document.getElementById('st-only-missing'); if (cb) cb.onchange = function () { onlyMissing = cb.checked; render(prog, boxId); };
    });
  }
  window.AdminStatus = { render: render };
})();
