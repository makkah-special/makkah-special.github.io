// =====================================================================
// منصة مَعَاك — بوابة الحماية (Supabase Edge Function)
// كل قراءة أو كتابة لبيانات الطلاب تمر من هنا بعد التحقق من الهوية والصلاحية.
//
// المتغيرات المطلوبة (Supabase → Edge Functions → Secrets):
//   MAAK_SECRET          نص عشوائي طويل (٤٠ حرف أو أكثر) لتوقيع الجلسات
//   MAAK_BOOTSTRAP       رمز الإعداد لأول مرة (تحذفه بعد إنشاء حساب المدير)
// متوفرة تلقائياً: SUPABASE_URL , SUPABASE_SERVICE_ROLE_KEY
// اختياري: MAAK_BUCKET (افتراضي reports) , MAAK_ORIGINS (افتراضي موقع المنصة)
// =====================================================================

const SB_URL = (Deno.env.get("SUPABASE_URL") || "").replace(/\/$/, "");
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const SECRET = Deno.env.get("MAAK_SECRET") || "";
const BOOTSTRAP = Deno.env.get("MAAK_BOOTSTRAP") || "";
const BOOTSTRAP_HASH = (Deno.env.get("MAAK_BOOTSTRAP_HASH") || "").trim().toLowerCase();
const BUCKET = Deno.env.get("MAAK_BUCKET") || "reports";
const ORIGINS = (Deno.env.get("MAAK_ORIGINS") || "https://makkah-special.github.io").split(",").map((s) => s.trim());

const ACCOUNTS = "_secure/accounts.json";
const PROGRAMS = ["dumaj", "yaseer"] as const;
const STAFF_ROLES = ["admin", "principal", "section_head", "general_supervisor", "supervisor_dumaj", "supervisor_yaseer", "teacher", "counselor", "deputy"];
const LEADERS = ["admin", "principal", "section_head", "general_supervisor"];
const TABLES = ["signatures", "teacher_portfolios", "dumaj_students", "yaseer_students", "classes"];
// ملفات يقرأها أي زائر بدون دخول
const PUBLIC_READ = [/^site-announcement\.json$/, /^curriculum\/(dumaj|yaseer)\/[\w.-]+\.json$/];

const PARENT_TTL = 12 * 3600, STAFF_TTL = 10 * 3600;
// الحقول التي يحق لولي الأمر تعديلها في ملف ابنه
const PARENT_FIELDS = ["wsResults", "parentNotes"];
// بيانات يقترح ولي الأمر تحديثها، ولا تُعتمد إلا بعد موافقة المعلم أو مشرف البرنامج
const EDIT_FIELDS = ["phone", "birthdate", "nationality", "address", "status_health", "sibling_order", "economic_level", "father_edu", "mother_edu"];
// حقول بيانات الطالب التي يُسجَّل كل تعديل عليها (من عدّل ومتى وماذا تغيّر)
const LOG_FIELDS = [...EDIT_FIELDS, "name", "id_full", "grade", "age", "iq", "diagnosis", "program_place", "status_psych", "status_social", "level"];
const EDIT_LABEL: Record<string, string> = { phone: "جوال ولي الأمر", birthdate: "تاريخ الميلاد", nationality: "الجنسية", address: "العنوان", status_health: "الحالة الصحية", sibling_order: "ترتيب الطالب بين إخوته", economic_level: "المستوى الاقتصادي", father_edu: "تعليم الأب", mother_edu: "تعليم الأم" };

// ---------------- حجز مواعيد أولياء الأمور مع المعلمين
const bkPath = (u: string) => `_secure/booking/${String(u).replace(/[^\w.-]/g, "")}.json`;
const bkNow = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 16).replace("T", " ");
const slotKey = (x: any) => String(x.date || "") + " " + String(x.time || "");
async function bkLoad(u: string) { const d: any = (await sGetJSON(bkPath(u))) || {}; d.slots = Array.isArray(d.slots) ? d.slots : []; return d; }
async function teacherOf(prog: string, pin: string) { const a = await assignments(); return String((a[prog] || {})[pin] || ""); }

// ---------------- إشعارات الجوال (Web Push) — المفاتيح تُولَّد مرة وتُحفظ في المنطقة المحمية
async function vapidKeys() {
  let v: any = await sGetJSON("_secure/push/vapid.json");
  if (!v || !v.priv || !v.pub) {
    const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]) as CryptoKeyPair;
    v = { priv: await crypto.subtle.exportKey("jwk", kp.privateKey), pub: b64u(new Uint8Array(await crypto.subtle.exportKey("raw", kp.publicKey))) };
    await sPutJSON("_secure/push/vapid.json", v);
  }
  return v;
}
function catBytes(...a: Uint8Array[]) { const n = a.reduce((x, y) => x + y.length, 0), o = new Uint8Array(n); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; }
async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, len: number) {
  const B = (u: Uint8Array) => u as unknown as BufferSource;
  const k = await crypto.subtle.importKey("raw", B(ikm), "HKDF", false, ["deriveBits"]);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: B(salt), info: B(info) }, k, len * 8));
}
async function pushSend(sub: any, payload: unknown): Promise<number> {
  const v = await vapidKeys(), ep = String(sub.endpoint || ""); if (!/^https:\/\/[a-z0-9.-]+(:[0-9]+)?\//i.test(ep) || /^https:\/\/(localhost|127\.|10\.|192\.168\.|169\.254\.)/i.test(ep)) return 400;
  const aud = new URL(ep).origin;
  const hd = b64u(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" }))), pl = b64u(enc.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "mailto:maak@makkah-special.github.io" })));
  const sk = await crypto.subtle.importKey("jwk", v.priv, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, sk, enc.encode(hd + "." + pl)));
  const ua = fromB64u(sub.keys.p256dh), auth = fromB64u(sub.keys.auth);
  const eph = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]) as CryptoKeyPair;
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", eph.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", ua, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, eph.privateKey, 256));
  const ikm = await hkdf(auth, shared, catBytes(enc.encode("WebPush: info\0"), ua, asPub), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode("Content-Encoding: aes128gcm\0"), 16), nonce = await hkdf(salt, ikm, enc.encode("Content-Encoding: nonce\0"), 12);
  const ck = await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]);
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, ck, catBytes(enc.encode(JSON.stringify(payload)), new Uint8Array([2]))));
  const body = catBytes(salt, new Uint8Array([0, 0, 16, 0]), new Uint8Array([asPub.length]), asPub, ct);
  const r = await fetch(ep, { method: "POST", headers: { TTL: "86400", Urgency: "normal", "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream", Authorization: `vapid t=${hd}.${pl}.${b64u(sig)}, k=${v.pub}` }, body });
  return r.status;
}
// ---------------- اعتماد نماذج الموافقات: ولي الأمر يوقّع ← المعلم يعتمد كل نموذج ← المشرف يؤكد ← المدير يعتمد نهائياً
const CFORMS = ["enroll", "assess", "iep", "homework", "activities", "photo"];
const CFORM_T: Record<string, string> = { enroll: "الإلحاق بالبرنامج", assess: "التقييم والتشخيص", iep: "الخطة التربوية الفردية", homework: "المتابعة المنزلية", activities: "الأنشطة والرحلات", photo: "التصوير لأغراض التوثيق" };
const caprPath = (p: string, pin: string) => `_secure/consent-appr/${p}/${pin}.json`;
const CAPR_IDX = "_secure/consent-appr/index.json";
const CS_IDX = "_secure/counsel/index.json";
async function caprState(p: string, pin: string) {
  const C: any = (await sGetJSON(`${p}/consents/consent-${pin}.json`)) || {}; const F = C.forms || {};
  const A: any = (await sGetJSON(caprPath(p, pin))) || { forms: {} }; A.forms = A.forms || {};
  const signed = CFORMS.filter((k) => F[k]);
  const tPending = signed.filter((k) => !A.forms[k] || A.forms[k].sigAt !== F[k].at);
  let changed = false;
  if (tPending.length && (A.sup || A.principal || A.ack)) { delete A.sup; delete A.principal; delete A.ack; changed = true; }
  // السلسلة مثل الخطط: المعلم يعتمد ← الاعتماد النهائي (الوكيل، أو المدير إذا فوّض لنفسه) ← اطلاع المدير اختيارياً
  const stage = !signed.length ? "" : tPending.length ? "teacher" : signed.length < CFORMS.length ? "parent" : !A.principal ? "final" : "done";
  const ackDue = stage === "done" && !!A.principal && A.principal.role === "deputy" && !A.ack;
  return { C, F, A, signed, tPending, stage, changed, ackDue };
}
async function caprSync(p: string, pin: string) {
  const st = await caprState(p, pin);
  if (st.changed) await sPutJSON(caprPath(p, pin), st.A);
  const I: any = (await sGetJSON(CAPR_IDX)) || {}; const key = p + ":" + pin, old = I[key];
  if (!st.stage) { if (old) { delete I[key]; await sPutJSON(CAPR_IDX, I); } return st; }
  // تبقى النماذج المعتمدة في الفهرس (stage = done) ليظهر سجل الاعتمادات واطلاع المدير
  const chs = Array.isArray(st.C.changes) ? st.C.changes : [], lc = chs.length ? chs[chs.length - 1] : null;
  if (!old || old.stage !== st.stage || old.n !== st.tPending.length || !!old.ackDue !== st.ackDue || ((old.chg && old.chg.at) || "") !== ((lc && lc.at) || "")) {
    let name = old && old.name; if (!name) { const cfg: any = await sGetJSON(`admin-${p}-config.json`); const s = ((cfg && cfg.students) || []).find((x: any) => x && String(x.pin) === pin); name = (s && s.name) || ""; }
    I[key] = { stage: st.stage, n: st.tPending.length, name, at: new Date().toISOString(), ackDue: st.ackDue, chg: lc ? { form: lc.form, from: lc.from, to: lc.to, at: lc.at } : null }; await sPutJSON(CAPR_IDX, I);
  }
  return st;
}
const SUPPORT_TAG = " (الدعم الفني)";
function caprName(tok: Tok, own: boolean) { return (tok.n || tok.u || "") + (own ? "" : SUPPORT_TAG); }
// ---------------- التوقيع الإلكتروني المحفوظ + مسار اعتماد الخطط
const sigPath = (u: string) => `_secure/sig/${String(u).replace(/[^\w.-]/g, "_")}.json`;
async function mySig(tok: Tok) { const x: any = await sGetJSON(sigPath(tok.u || "")); return x && typeof x.img === "string" ? x.img : ""; }
const SETTINGS = "school-settings.json";
// ---------------- التقارير الدورية: لا تظهر لولي الأمر قبل اعتماد وكيل الشؤون التعليمية (الدليل التنظيمي)
const REP_KEYS = ["report1", "report2", "report3"], REP_IDX = "_secure/rep-idx.json";
async function repIdxSet(p: string, pin: string, key: string, v: any) { const I: any = (await sGetJSON(REP_IDX)) || {}; if (v) I[p + ":" + pin + ":" + key] = v; else delete I[p + ":" + pin + ":" + key]; await sPutJSON(REP_IDX, I); }
const TEAM = "_secure/team/minutes.json";
async function finalRole() { const x: any = await sGetJSON(SETTINGS); return x && x.finalApprover === "principal" ? "principal" : "deputy"; }
async function planHash(plan: any) { const h = await crypto.subtle.digest("SHA-256", enc.encode(JSON.stringify((plan && plan.goals) || []))); return Array.from(new Uint8Array(h)).slice(0, 10).map((x) => x.toString(16).padStart(2, "0")).join(""); }
// الاعتماد النهائي للوكيل حسب الدليل التنظيمي، إلا إذا فوّض المدير الاعتماد لنفسه
function canFinal(tok: Tok, fr: string) { return fr === "principal" ? has(tok, "principal") : has(tok, "deputy"); }
function stamp(tok: Tok, sig: string, own: boolean, extra: Record<string, unknown> = {}) { return { by: tok.u, name: caprName(tok, own), at: new Date().toISOString(), sig: own ? sig : "", ...extra }; }
function caprPublic(st: any) {
  return { stage: st.stage, signed: st.signed, pending: st.tPending, forms: Object.fromEntries(Object.entries(st.A.forms || {}).map(([k, v]: [string, any]) => [k, { name: v.name, at: v.at, sig: v.sig || "", valid: !!(st.F[k] && st.F[k].at === v.sigAt) }])), principal: st.A.principal || null, ack: st.A.ack || null };
}
// جوال سعودي بصيغة دولية (9665xxxxxxxx) لروابط واتساب
function normPhone(v: unknown): string {
  let d = String(v || "").replace(/[٠-٩]/g, (c) => String("٠١٢٣٤٥٦٧٨٩".indexOf(c))).replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("05") && d.length === 10) d = "966" + d.slice(1);
  if (d.startsWith("5") && d.length === 9) d = "966" + d;
  return /^9665\d{8}$/.test(d) ? d : "";
}
const HELP_F = "_secure/help/requests.json";
async function notifItems(tok: Tok): Promise<any[]> {
  const out: any[] = []; const nowMs = Date.now(), day = 86400e3;
  const add = (id: string, icon: string, title: string, sub: string, at: string, extra: Record<string, unknown> = {}) => out.push({ id, icon, title, sub, at, ...extra });
  const ann: any = await sGetJSON("site-announcement.json");
  if (ann && ann.enabled && (ann.text || ann.message || ann.title)) add("ann:" + (ann.updatedAt || ann.id || String(ann.text || ann.message || "").slice(0, 20)), "📢", String(ann.title || "إعلان من الإدارة"), String(ann.text || ann.message || "").slice(0, 140), String(ann.updatedAt || ann.date || new Date(0).toISOString()));
  if (tok.t === "s" && tok.r.includes("admin")) {
    const HL: any[] = ((await sGetJSON(HELP_F)) || { items: [] }).items || [];
    const nw = HL.filter((x) => x.status === "new");
    if (nw.length) { const last = nw[nw.length - 1]; add("help:" + nw.length + ":" + last.at, "🆘", "طلبات استعادة بيانات الدخول", nw.length + " طلب جديد — آخرها: " + String(last.name || ""), last.at, { go: "support.html#help" }); }
  }
  if (tok.t === "p") {
    const d: any = (await sGetJSON(`${tok.pg}/data/student-${tok.k}.json`)) || {};
    for (const r of (d.reinforcements || [])) { const t = Date.parse(r.date || ""); if (t && nowMs - t < 30 * day) add("cert:" + (r.id || r.date), "🏆", "شهادة شكر جديدة: " + String(r.title || ""), "من " + String(r.teacher || "المعلم"), r.date, { tab: "reinforce" }); }
    const EL: any = (await sGetJSON(editLog(tok.pg || "", tok.k || ""))) || { items: [] };
    for (const x of (EL.items || []).slice(-40)) {
      if (x.src !== "parent" || !x.decidedAt) continue; const t = Date.parse(x.decidedAt); if (!t || nowMs - t > 14 * day) continue;
      add("edit:" + x.field + ":" + x.decidedAt, x.status === "approved" ? "✅" : "❌", (x.status === "approved" ? "اعتمد المعلم تحديث بيانات الطالب" : "لم يُعتمد تحديث البيانات") + " — " + String(EDIT_LABEL[x.field] || x.field), x.status === "approved" ? "القيمة الجديدة: " + String(x.new || "") : "تواصل مع المعلم للتوضيح", x.decidedAt, { tab: "info" });
    }
    const W = d.wsResults || {};
    for (const k of Object.keys(W)) for (const key of Object.keys(W[k] || {})) for (const x of (W[k][key] || [])) {
      const t = Date.parse((x && x.date) || ""); if (t && nowMs - t < 10 * day && x.by === "teacher") add("ws:" + k + ":" + key + ":" + x.date, "📝", "صحّح المعلم ورقة عمل" + (x.pct != null ? " — النتيجة " + x.pct + "٪" : ""), "أوراق العمل", x.date, { tab: "ws" });
    }
  } else {
    const lead = tok.r.includes("admin") || tok.r.some((r) => ["principal", "section_head", "general_supervisor", "counselor", "deputy"].includes(r));
    const progs = lead ? [...PROGRAMS] : PROGRAMS.filter((p) => (tok.pr || []).includes(p));
    const isTeacher = tok.r.includes("teacher"), mine = isTeacher ? await teacherKeys(tok.u || "") : null;
    for (const p of progs) {
      const inv: any = await sGetJSON(`${p}/meeting-invites.json`);
      for (const m of (Array.isArray(inv) ? inv : [])) { const t = Date.parse(m.datetime || ""); if (t && t > nowMs - day / 2 && t < nowMs + 30 * day) add("meet:" + p + ":" + (m.id || m.datetime), "📹", "دعوة اجتماع: " + String(m.subject || ""), (m.supervisorName ? "من " + m.supervisorName + " · " : "") + String(m.datetime).replace("T", " "), m.sentAt || m.datetime, { link: m.link || "" }); }
    }
    const frN = await finalRole();
    const approver = (tok.r.includes("principal") && frN === "principal") || (tok.r.includes("deputy") && frN === "deputy") ? "final" : tok.r.includes("principal") ? "ack" : "";
    if (isTeacher || approver) {
      const appr: any = (await sGetJSON("approvals.json")) || {};
      for (const p of progs) {
        const cfg: any = (await sGetJSON(`admin-${p}-config.json`)) || {};
        const studs = (cfg.students || []).filter((st: any) => st && st.pin && !isArchivedStudent(st, cfg));
        const pick = studs.filter((st: any) => approver === "final" || approver === "ack" || (mine && mine[p].has(String(st.pin))));
        await Promise.all(pick.map(async (st: any) => {
          const pin = String(st.pin);
          const rv: any = await sGetJSON(`${p}/revisions/revision-${pin}.json`);
          const pend = rv && rv.status === "pending";
          if (pend && mine && mine[p].has(pin)) add("rev:" + p + ":" + pin + ":" + (rv.requestedAt || ""), "🔁", "طلب تعديل خطة — " + String(st.name || ""), String(rv.notes || "").slice(0, 100), rv.requestedAt || new Date().toISOString());
          if (pend) return;
          const myStu = !!(mine && mine[p].has(pin));
          if (!(approver === "final" || approver === "ack" || myStu)) return;
          const d: any = await sGetJSON(`${p}/data/student-${pin}.json`); const P = (d && d.iepPlan) || {};
          for (const k of Object.keys(P)) {
            if (!(P[k] && P[k].goals && P[k].goals.length)) continue;
            const a = appr[p + ":" + pin + ":" + k] || {};
            if (myStu && !a.teacher && !a.principal) add("appr:" + p + ":" + pin + ":" + k + ":t", "✍️", "خطة جاهزة — اعتمدها ووقّعها: " + String(st.name || ""), p === "dumaj" ? "الدمج الفكري" : "يسير التعليمي", (d && d.updatedAt) || new Date().toISOString(), { tab: "plan" });
            else if (approver === "final" && a.teacher && !a.principal) add("appr:" + p + ":" + pin + ":" + k + ":f", "🖋️", "خطة بانتظار اعتمادك النهائي — " + String(st.name || ""), p === "dumaj" ? "الدمج الفكري" : "يسير التعليمي", a.teacher.at || new Date().toISOString());
            else if (approver === "ack" && a.principal && a.principal.role === "deputy" && !a.ack) add("appr:" + p + ":" + pin + ":" + k + ":a", "👁️", "خطة معتمدة بانتظار اطلاعك — " + String(st.name || ""), p === "dumaj" ? "الدمج الفكري" : "يسير التعليمي", a.principal.at || new Date().toISOString());
          }
        }));
      }
    }
  }
  try {
    if (tok.t === "s") {
      const RI: any = (await sGetJSON(REP_IDX)) || {}, asgR = await assignments();
      if (tok.r.includes("deputy") || tok.r.includes("principal")) { const L = Object.entries(RI).filter(([, v]: [string, any]) => v.status === "pending"); if (L.length) add("rep:pend:" + L.length + ":" + (L.map(([, v]: [string, any]) => v.at).sort().pop() || ""), "📄", "تقارير دورية بانتظار اعتمادك (" + L.length + ")", "تظهر لولي الأمر بعد اعتمادها", L.map(([, v]: [string, any]) => v.at).sort().pop() || new Date().toISOString(), { go: tok.r.includes("deputy") ? "deputy.html#reps" : "principal-dashboard.html" }); }
      if (tok.r.includes("teacher")) for (const [k, v] of Object.entries(RI) as [string, any][]) { const [p, pin] = k.split(":"); if ((v.status === "approved" || v.status === "returned") && (asgR[p] || {})[pin] === tok.u && v.decidedAt && Date.now() - Date.parse(v.decidedAt) < 10 * 86400e3) add("rep:" + k + ":" + v.decidedAt, v.status === "approved" ? "✅" : "↩️", (v.status === "approved" ? "اعتُمد التقرير الدوري — " : "أُعيد التقرير الدوري للتعديل — ") + String(v.name || ""), v.note ? String(v.note).slice(0, 100) : (v.decidedBy ? "بواسطة " + v.decidedBy : ""), v.decidedAt); }
      const TM: any[] = (await sGetJSON(TEAM)) || [];
      for (const m of TM) { const a = (m.attendees || []).find((x: any) => x.u === tok.u); if (a && !a.sig && !a.signedAt) add("tm:" + m.id, "📝", "محضر اجتماع فريق عمل ذوي الإعاقة بانتظار توقيعك", String(m.date || "") + " — " + String(m.title || ""), m.at || new Date().toISOString(), { go: "team.html" }); }
      const CI: any = (await sGetJSON(CAPR_IDX)) || {}; const asgC = await assignments(); let prN = 0, prAt = "", ackN = 0, ackAt = "";
      const frC = await finalRole(), capFin = frC === "principal" ? tok.r.includes("principal") : tok.r.includes("deputy"), capAck = frC === "deputy" && tok.r.includes("principal");
      for (const [k, v] of Object.entries(CI) as [string, any][]) {
        const [p, pin] = k.split(":");
        if (v.stage === "teacher" && has(tok, "teacher") && ((asgC[p] || {})[pin] === tok.u || (!(asgC[p] || {})[pin] && await canWrite(tok, `${p}/data/student-${pin}.json`))))
          add("capr:t:" + k + ":" + v.at, v.chg ? "✏️" : "✍️", v.chg ? "عدّل ولي أمر " + String(v.name || "") + " قراره في «" + (CFORM_T[v.chg.form] || "نموذج") + "»" : "وقّع ولي أمر " + String(v.name || "") + " نماذج الموافقات", (v.chg ? (v.chg.from ? "موافق" : "غير موافق") + " ← " + (v.chg.to ? "موافق" : "غير موافق") + " · " : "") + String(v.n || "") + " نموذج بانتظار اعتمادك", v.at, { tab: "consents" });
        else if ((v.stage === "final" || v.stage === "sup" || v.stage === "principal") && capFin) { prN++; if (String(v.at) > prAt) prAt = v.at; }
        else if (v.stage === "done" && v.ackDue && capAck) { ackN++; if (String(v.at) > ackAt) ackAt = v.at; }
      }
      if (prN) add("capr:p:" + prN + ":" + prAt, "🖋️", "نماذج موافقات بانتظار اعتمادك النهائي", prN + " طالب اعتمد المعلم نماذجهم", prAt, { tab: "consents" });
      if (ackN) add("capr:a:" + ackN + ":" + ackAt, "👁️", "نماذج موافقات معتمدة بانتظار اطلاعك", ackN + " طالب اعتمد الوكيل نماذجهم", ackAt, { tab: "consents" });
    }
  } catch (_) { /* */ }
  try {
    if (tok.t === "s") {
      const bd = await bkLoad(tok.u || ""), nw = bkNow();
      for (const x of bd.slots) if (x.booked && slotKey(x) > nw) add("bk:" + x.id + ":" + x.booked.at, "📅", "موعد مع ولي أمر " + String(x.booked.name || ""), String(x.date) + " — " + String(x.time) + " · " + String(x.booked.mode || "") + (x.booked.topic ? " · " + String(x.booked.topic).slice(0, 60) : ""), x.booked.at, { tab: "booking" });
    } else if (tok.t === "p") {
      const u = await teacherOf(tok.pg || "", tok.k || "");
      if (u) { const bd = await bkLoad(u), nw = bkNow(); for (const x of bd.slots) if (x.booked && x.booked.prog === tok.pg && x.booked.pin === tok.k && slotKey(x) > nw) add("bk:" + x.id + ":" + x.booked.at, "📅", "موعدك مع المعلم", String(x.date) + " — " + String(x.time) + " · " + String(x.booked.mode || ""), x.booked.at, { tab: "meetings" }); }
    }
  } catch (_) { /* */ }
  if (tok.t === "s" && !(has(tok, "section_head") && !tok.r.some((r) => r !== "section_head"))) {
    try {
      for (const p of PROGRAMS) {
        const r = await fetch(`${SB_URL}/storage/v1/object/list/${BUCKET}`, { method: "POST", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ limit: 1000, offset: 0, prefix: `_secure/edits/${p}/` }) });
        const arr: any[] = await r.json().catch(() => []);
        for (const x of (Array.isArray(arr) ? arr : [])) {
          const m = /^req-([\w-]+)\.json$/.exec(String(x && x.name || "")); if (!m) continue;
          if (!(await canWrite(tok, `${p}/data/student-${m[1]}.json`))) continue;
          const R: any = await sGetJSON(editReq(p, m[1])); const n = R && R.items ? Object.keys(R.items).length : 0; if (!n) continue;
          add("edit:" + p + ":" + m[1] + ":" + (R.at || ""), "✏️", "طلب تحديث بيانات من ولي الأمر — " + String(R.name || ""), n + " حقل بانتظار اعتمادك", R.at || new Date().toISOString(), { edits: 1 });
        }
      }
    } catch (_) { /* */ }
  }
  out.sort((x, y) => String(y.at).localeCompare(String(x.at)));
  return out.slice(0, 40);
}

// ------------------------------------------------------------------ جلب جوالات المنسوبين من بوابة المدرسة (نفس التخزين: school-portal/staff.json)
function nameKey(v: unknown): string {
  return String(v || "").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
    .replace(/^(أ|ا)\.\s*/, "").replace(/عبد\s+/g, "عبد").replace(/\s+/g, " ").trim();
}
function nameParts(v: unknown) { const w = nameKey(v).split(" ").filter(Boolean); return { f: w[0] || "", l: (w[w.length - 1] || "").replace(/^ال/, ""), n: w.length }; }
async function schoolPhones() {
  const raw: any = await sGetJSON("school-portal/staff.json");
  const L: any[] = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.staff) ? raw.staff : []);
  return L.filter((x) => x && x.name && normPhone(x.phone)).map((x) => ({ name: String(x.name), phone: normPhone(x.phone), k: nameKey(x.name), p: nameParts(x.name) }));
}
// ------------------------------------------------------------------ «مهامي اليوم»: كل ما ينتظر المستخدم في مكان واحد
// sign: عناصر تُعتمد بالتوقيع (جماعياً) · todo: مهام أخرى بزر مباشر · due: طلاب المعلم وتقاريرهم الدورية المرفوعة (يحسب العميل موعدها)
async function myTasks(tok: Tok) {
  const fr = await finalRole(), R = tok.r;
  const isF = fr === "principal" ? R.includes("principal") : R.includes("deputy");
  const isAck = R.includes("principal") && fr === "deputy";
  const isT = R.includes("teacher") || R.some((r) => r.startsWith("supervisor_"));
  const mine = isT ? await teacherKeys(tok.u || "") : null, asg = await assignments();
  const PN: Record<string, string> = { dumaj: "الدمج الفكري", yaseer: "يسير التعليمي" };
  const names: Record<string, any> = {}, sign: any[] = [], due: any[] = [];
  const accN: Record<string, string> = {}; Object.entries((await loadAccounts())?.staff || {}).forEach(([u, s]: [string, any]) => { accN[u] = s.name; });
  const appr: any = (await sGetJSON("approvals.json")) || {};
  for (const p of PROGRAMS) {
    const cfg: any = (await sGetJSON(`admin-${p}-config.json`)) || {};
    const studs = (cfg.students || []).filter((st: any) => st && st.pin && !isArchivedStudent(st, cfg));
    for (const st of studs) names[p + ":" + st.pin] = st;
    const pick = studs.filter((st: any) => isF || isAck || (mine && mine[p].has(String(st.pin))));
    await Promise.all(pick.map(async (st: any) => {
      const pin = String(st.pin), my = !!(mine && mine[p].has(pin));
      const [d, rv]: any[] = await Promise.all([sGetJSON(`${p}/data/student-${pin}.json`), sGetJSON(`${p}/revisions/revision-${pin}.json`)]);
      if (!d || d.status === "archived" || d.graduated) return;
      const tch = accN[(asg[p] || {})[pin]] || "";
      if (my) due.push({ prog: p, pin, name: String(st.name || ""), has: Object.keys(d.reportFiles || {}).filter((k) => REP_KEYS.includes(k)) });
      if (rv && rv.status === "pending") return;
      const P = d.iepPlan || {};
      for (const k of Object.keys(P)) {
        if (!(P[k] && P[k].goals && P[k].goals.length)) continue;
        const a = appr[p + ":" + pin + ":" + k] || {}, base = { t: "plan", prog: p, pin, subj: k, name: String(st.name || ""), progName: PN[p], goals: P[k].goals.length, teacher: tch };
        if (my && !a.teacher && !a.principal) sign.push({ ...base, step: "teacher", at: d.updatedAt || "" });
        else if (isF && a.teacher && !a.principal) sign.push({ ...base, step: "final", at: a.teacher.at || "", teacher: a.teacher.name || tch });
        else if (isAck && a.principal && a.principal.role === "deputy" && !a.ack) sign.push({ ...base, step: "ack", at: a.principal.at || "", by: a.principal.name || "" });
      }
    }));
  }
  if (R.includes("deputy") || (R.includes("principal") && fr === "principal")) {
    const RI: any = (await sGetJSON(REP_IDX)) || {};
    for (const [k, v] of Object.entries(RI) as [string, any][]) {
      if (v.status !== "pending") continue; const [p, pin, key] = k.split(":"); if (!names[p + ":" + pin]) continue;
      const d: any = await sGetJSON(`${p}/data/student-${pin}.json`), r = ((d || {}).reportFiles || {})[key] || {};
      sign.push({ t: "rep", step: "final", prog: p, pin, key, ext: r.ext || "pdf", name: String(v.name || names[p + ":" + pin].name || ""), progName: PN[p], teacher: v.by || "", at: v.at || "" });
    }
  }
  if (isF || isAck) {
    const CI: any = (await sGetJSON(CAPR_IDX)) || {};
    for (const [k, v] of Object.entries(CI) as [string, any][]) {
      const [p, pin] = k.split(":"); if (!names[k]) continue; const stg = v.stage === "sup" || v.stage === "principal" ? "final" : v.stage;
      if (isF && stg === "final") sign.push({ t: "capr", step: "final", prog: p, pin, name: String(v.name || names[k].name || ""), progName: PN[p], n: v.n || 0, at: v.at || "" });
      else if (isAck && stg === "done" && v.ackDue) sign.push({ t: "capr", step: "ack", prog: p, pin, name: String(v.name || names[k].name || ""), progName: PN[p], n: v.n || 0, at: v.at || "" });
    }
  }
  // باقي المهام من التنبيهات (بدون المكرر مع قائمة التوقيع والتنبيهات المعلوماتية)
  const todo: any[] = [];
  for (const x of await notifItems(tok)) {
    const id = String(x.id), seg = id.split(":");
    if (/^(ann|cert|appr|ws):/.test(id) || /^capr:(p|a):/.test(id) || /^rep:pend:/.test(id)) continue;
    if (id.startsWith("rep:") && x.icon !== "↩️") continue;
    const it: any = { ...x, kind: seg[0] === "capr" ? "capr_t" : seg[0] };
    if (["rev", "edit"].includes(seg[0])) { it.prog = seg[1]; it.pin = seg[2]; }
    if (seg[0] === "capr") { it.prog = seg[2]; it.pin = seg[3]; }
    if (seg[0] === "rep") { it.prog = seg[1]; it.pin = seg[2]; it.tab = "reports"; }
    todo.push(it);
  }
  // الحضور: لم يُحفظ تحضير اليوم (يُخفيه العميل في الإجازات وقبل بداية الدوام)
  const today = new Date(Date.now() + 3 * 3600e3), wd = today.getUTCDay(), iso = today.toISOString().slice(0, 10);
  if (R.includes("teacher") && wd <= 4) {
    const ws = new Date(today.getTime() - wd * 86400e3).toISOString().slice(0, 10);
    for (const p of PROGRAMS) {
      if (!(tok.pr || []).includes(p)) continue;
      if (p === "yaseer" ? !mine || !mine.yaseer.size : false) continue;
      const A: any = await sGetJSON(`${p}/attendance/attendance-${ws}.json`);
      const saved = A && A.savedAt ? new Date(Date.parse(A.savedAt) + 3 * 3600e3).toISOString().slice(0, 10) : "";
      if (saved !== iso) todo.unshift({ id: "att:" + p + ":" + iso, kind: "att", icon: "🗓️", title: "تحضير اليوم — " + PN[p], sub: "لم يُرصد حضور اليوم بعد", at: today.toISOString(), prog: p, date: iso });
    }
  }
  sign.sort((a, b) => String(a.at).localeCompare(String(b.at)));
  return { sign, todo, due, today: iso, fr, roles: { final: isF, ack: isAck, teacher: isT } };
}

const editReq = (p: string, pin: string) => `_secure/edits/${p}/req-${pin}.json`;
const editLog = (p: string, pin: string) => `_secure/edits/${p}/log-${pin}.json`;
const sv = (v: unknown) => (v === undefined || v === null) ? "" : String(v).trim();
async function appendEditLog(p: string, pin: string, items: any[]) {
  if (!items.length) return;
  const L: any = (await sGetJSON(editLog(p, pin))) || { items: [] };
  L.items = [...(L.items || []), ...items].slice(-300);
  await sPutJSON(editLog(p, pin), L);
}
function isArchivedStudent(s: any, cfg: any) {
  if (!s) return true;
  if (s.status === "archived" || s.status === "graduated" || s.graduated) return true;
  if (s.status === "active") return false;
  if (s.archived_at) return true;
  return Array.isArray(cfg?.archived) && cfg.archived.some((a: any) => a && String(a.pin) === String(s.pin));
}
const MAX_FAILS = 5, LOCK_MIN = 15;

// ------------------------------------------------------------------ أدوات
const enc = new TextEncoder();
const b64u = (buf: ArrayBuffer | Uint8Array) => {
  const b = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = ""; for (const x of b) s += String.fromCharCode(x);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromB64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const fromB64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
let hmacKey: CryptoKey | null = null;
async function hmac(data: string) {
  if (!hmacKey) hmacKey = await crypto.subtle.importKey("raw", enc.encode(SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", hmacKey, enc.encode(data)));
}
async function pbkdf2(password: string, salt: string) {
  const k = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  return b64u(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 120000 }, k, 256));
}
const safeEq = (a: string, b: string) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };
const rand = (n: number) => b64u(crypto.getRandomValues(new Uint8Array(n)));
function digits(n: number) { const a = crypto.getRandomValues(new Uint32Array(n)); return Array.from(a, (x) => String(x % 10)).join(""); }
function tempPassword() {
  const chars = "abcdefghjkmnpqrstuvwxyz23456789"; const a = crypto.getRandomValues(new Uint32Array(10));
  return Array.from(a, (x) => chars[x % chars.length]).join("").replace(/(.{5})/, "$1-");
}
const now = () => Math.floor(Date.now() / 1000);

// ------------------------------------------------------------------ HTTP
function cors(req: Request) {
  const o = req.headers.get("origin") || "";
  const allow = ORIGINS.includes("*") || ORIGINS.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o) ? (o || "*") : ORIGINS[0];
  return { "Access-Control-Allow-Origin": allow, "Vary": "Origin", "Access-Control-Allow-Headers": "content-type, x-maak-token, apikey, authorization, x-client-info", "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Max-Age": "86400" };
}
const J = (req: Request, body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
class HttpError extends Error { constructor(public status: number, msg: string) { super(msg); } }

// ------------------------------------------------------------------ Storage / DB (service role)
const SH = () => ({ apikey: SERVICE, Authorization: "Bearer " + SERVICE });
function cleanPath(p: unknown) {
  let s = String(p || "").trim().replace(/^\/+/, "").split("?")[0];
  try { s = decodeURIComponent(s); } catch (_) { /* keep */ }
  if (s.startsWith(BUCKET + "/")) s = s.slice(BUCKET.length + 1);
  if (!s || s.includes("..") || s.includes("\\") || s.length > 300) throw new HttpError(400, "مسار غير صالح");
  return s;
}
const encPath = (p: string) => p.split("/").map(encodeURIComponent).join("/");
async function sGet(path: string) { return await fetch(`${SB_URL}/storage/v1/object/${BUCKET}/${encPath(path)}`, { headers: SH() }); }
async function sGetJSON(path: string) { const r = await sGet(path); if (!r.ok) return null; try { return await r.json(); } catch (_) { return null; } }
async function sPut(path: string, body: BodyInit, type: string) {
  const r = await fetch(`${SB_URL}/storage/v1/object/${BUCKET}/${encPath(path)}`, { method: "POST", headers: { ...SH(), "Content-Type": type || "application/octet-stream", "x-upsert": "true", "Cache-Control": "no-cache" }, body });
  if (!r.ok) throw new HttpError(502, "تعذر الحفظ: " + (await r.text()).slice(0, 160));
}
const sPutJSON = (path: string, obj: unknown) => sPut(path, JSON.stringify(obj), "application/json");

// ------------------------------------------------------------------ إحصائية الدخول
const STATS = "_secure/stats/";
const riyadhNow = (d = new Date()) => new Date(d.getTime() + 3 * 3600e3);
function weekKey(d = new Date()) { const r = riyadhNow(d); return new Date(Date.UTC(r.getUTCFullYear(), r.getUTCMonth(), r.getUTCDate() - r.getUTCDay())).toISOString().slice(0, 10); }
const statId = (tok: Tok) => tok.t === "s" ? "s:" + tok.u : "p:" + tok.pg + ":" + tok.k;
async function touch(tok: Tok, page: string, isLogin = false) {
  try {
    const id = statId(tok), ts = new Date().toISOString();
    const seen: any = (await sGetJSON(STATS + "seen.json")) || {};
    const e = seen[id] || { first: ts, n: 0, logins: 0 }; e.last = ts; e.n++; if (isLogin) e.logins++; seen[id] = e;
    await sPutJSON(STATS + "seen.json", seen);
    const wk = weekKey(), wf = STATS + "week-" + wk + ".json";
    const w: any = (await sGetJSON(wf)) || { week: wk, users: {}, pages: {}, days: {} };
    const u = w.users[id] || { n: 0, logins: 0 }; u.n++; if (isLogin) u.logins++; w.users[id] = u;
    const pg = String(page || "").replace(/[^a-zA-Z0-9_.-]/g, "").slice(0, 40) || "?"; w.pages[pg] = (w.pages[pg] || 0) + 1;
    const dk = riyadhNow().toISOString().slice(0, 10); w.days[dk] = (w.days[dk] || 0) + 1;
    await sPutJSON(wf, w);
  } catch (e) { console.error("stats", e); }
}

// ------------------------------------------------------------------ سجل الدخول
const LOG = "_secure/log/";
const dayKey = (d = new Date()) => riyadhNow(d).toISOString().slice(0, 10);
function deviceOf(req: Request) { const ua = req.headers.get("user-agent") || ""; return /iPad|Tablet/i.test(ua) ? "t" : /Mobi|Android|iPhone/i.test(ua) ? "m" : "d"; }
async function logEvent(req: Request, e: Record<string, unknown>) {
  try {
    const f = LOG + dayKey() + ".json";
    const arr: any[] = (await sGetJSON(f)) || [];
    arr.push({ at: new Date().toISOString(), dev: deviceOf(req), ...e });
    await sPutJSON(f, arr.slice(-3000));
  } catch (err) { console.error("log", err); }
}

// ------------------------------------------------------------------ الحسابات
type Staff = { name: string; roles: string[]; programs: string[]; portfolioKeys?: string[]; phone?: string; waAt?: string; salt: string; hash: string; mustChange?: boolean; disabled?: boolean; changedAt?: number; ver?: number };
type Accounts = { version: number; staff: Record<string, Staff>; parents: Record<string, { program: string; key: string; waAt?: string }>; updatedAt?: string };
let accCache: { at: number; data: Accounts | null } = { at: 0, data: null };
// الطلبات اللي توصل مع بعض تشترك في قراءة وحدة لملف الحسابات
let accInflight: Promise<Accounts | null> | null = null;
async function loadAccounts(force = false): Promise<Accounts | null> {
  if (!force && accCache.data && Date.now() - accCache.at < 20000) return accCache.data;
  if (accInflight) return accInflight;
  accInflight = (async () => { try { const d = await sGetJSON(ACCOUNTS); accCache = { at: Date.now(), data: d }; return d; } finally { accInflight = null; } })();
  return accInflight;
}
async function saveAccounts(a: Accounts) { a.updatedAt = new Date().toISOString(); await sPutJSON(ACCOUNTS, a); accCache = { at: Date.now(), data: a }; }
const parentHash = (program: string, code: string) => hmac("parent:" + program + ":" + code);

// ------------------------------------------------------------------ الجلسات
type Tok = { t: "p" | "s"; u?: string; n?: string; r: string[]; pr: string[]; pg?: string; k?: string; exp: number; v?: number };
async function sign(p: Tok) { const body = b64u(enc.encode(JSON.stringify(p))); return body + "." + await hmac(body); }
async function verify(token: string | null): Promise<Tok | null> {
  if (!token || !SECRET) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig || !safeEq(sig, await hmac(body))) return null;
  try { const p = JSON.parse(new TextDecoder().decode(fromB64u(body))) as Tok; return p.exp > now() ? p : null; } catch (_) { return null; }
}
async function staffStillValid(tok: Tok) {
  if (tok.t !== "s") return true;
  const a = await loadAccounts(); const s = a?.staff[tok.u || ""];
  return !!s && !s.disabled && (s.ver || 0) === (tok.v || 0);
}

// ------------------------------------------------------------------ حد المحاولات
function clientIp(req: Request) { return (req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for") || "0").split(",")[0].trim(); }
async function attemptFile(kind: string, id: string) { return `_secure/attempts/${(await hmac(kind + ":" + id)).slice(0, 32)}.json`; }
// وضع الدعم الفني: مدير المنصة يفتح صفحة الطالب نيابة عن ولي الأمر
function parentAs(tok: Tok | null, b: any): Tok | null {
  if (!tok) return null;
  if (tok.t === "p") return tok;
  const as: any = b && b.as;
  if (tok.t === "s" && tok.r.includes("admin") && as && typeof as === "object" && as.kind === "student" && (PROGRAMS as readonly string[]).includes(String(as.prog)) && as.pin)
    return { t: "p", r: ["parent"], pr: [String(as.prog)], pg: String(as.prog), k: String(as.pin), exp: tok.exp, u: tok.u };
  return null;
}
// شغل بعد الرد (سجل/إحصائيات) — ما يأخّر المستخدم
function bg(p: Promise<unknown>) {
  const q = p.catch((e) => console.error("bg", e));
  try { const er = (globalThis as any).EdgeRuntime; if (er && er.waitUntil) er.waitUntil(q); } catch (_) { /* */ }
}
// يقرأ ملفات المحاولات مع بعض، ويرجع الملفات اللي فيها محاولات خاطئة (عشان ما نصفّر إلا اللازم)
async function checkLock(files: string[]): Promise<string[]> {
  const ds = await Promise.all(files.map((f) => sGetJSON(f)));
  const dirty: string[] = [];
  for (let i = 0; i < files.length; i++) { const d = ds[i]; if (d && (d.fails || d.until)) dirty.push(files[i]); if (d && d.until && d.until > now()) throw new HttpError(429, `تم إيقاف المحاولة مؤقتاً بسبب محاولات خاطئة كثيرة. حاول بعد ${Math.ceil((d.until - now()) / 60)} دقيقة.`); }
  return dirty;
}
async function recordFail(files: string[]) {
  for (const f of files) {
    const d = (await sGetJSON(f)) || { fails: 0, until: 0 };
    if (d.until && d.until <= now()) { d.fails = 0; d.until = 0; }
    d.fails = (d.fails || 0) + 1;
    if (d.fails >= MAX_FAILS) { d.until = now() + LOCK_MIN * 60; d.fails = 0; }
    await sPutJSON(f, d);
  }
}
async function clearFails(files: string[]) { for (const f of files) await sPutJSON(f, { fails: 0, until: 0 }); }

// ------------------------------------------------------------------ الصلاحيات
let asgCache = { at: 0, data: {} as Record<string, Record<string, string>> };
let asgInflight: Promise<Record<string, Record<string, string>>> | null = null;
async function assignments() {
  if (Date.now() - asgCache.at < 30000) return asgCache.data;
  if (asgInflight) return asgInflight;
  asgInflight = (async () => { try { const d = (await sGetJSON("teacher-assignments.json")) || {}; asgCache = { at: Date.now(), data: d }; return d; } finally { asgInflight = null; } })();
  return asgInflight;
}
async function teacherKeys(username: string) {
  const a = await assignments(); const out: Record<string, Set<string>> = { dumaj: new Set(), yaseer: new Set() };
  for (const p of PROGRAMS) for (const [k, u] of Object.entries(a[p] || {})) if (u === username) out[p].add(k);
  return out;
}
// مدير المنصة (الدعم الفني) يملك كل الصلاحيات
const has = (tok: Tok, ...roles: string[]) => tok.t === "s" && (tok.r.includes("admin") || tok.r.some((r) => roles.includes(r)));
const keyIn = (path: string, key: string) => new RegExp(`(^|[/_-])${key}(\\.|[/_-]|$)`).test(path.split("/").pop() || "") || path.split("/").includes(key);

const PRIVATE = [/^(principal|section-head)-account\.json$/];
async function canRead(tok: Tok | null, path: string): Promise<boolean> {
  if (path.startsWith("_secure/") || PRIVATE.some((r) => r.test(path))) return false;
  if (PUBLIC_READ.some((r) => r.test(path))) return true;
  if (!tok) return false;
  if (tok.t === "s") return true; // كل الموظفين يقرؤون (عدا الملفات السرية)
  if (!parentPath(tok, path, false)) return false;
  const m = /^(?:dumaj\/)?(report[123])-([\w-]+)\.[a-z0-9]+$/i.exec(path);
  if (m) { const d: any = (await sGetJSON(`${tok.pg}/data/student-${tok.k}.json`)) || {}; const r = (d.reportFiles || {})[m[1]]; if (r && r.status && r.status !== "approved") return false; }
  return true;
}
function parentPath(tok: Tok, path: string, write: boolean) {
  const P = tok.pg || "", K = tok.k || "";
  if (!P || !K) return false;
  if (path === `${P}/data/student-${K}.json`) return true; // الكتابة تمر بالدمج المحدود (parentMerge)
  if (path === `${P}/consents/consent-${K}.json`) return true;
  if (!write && path === `admin-${P}-config.json`) return true; // تُصفّى في get: طالبه فقط
  if (!write && ["teacher-assignments.json", "supervisor-config.json", `${P}/meeting-invites.json`, `${P}/meeting-invite.json`, `${P}/level-plans/index.json`].includes(path)) return true;
  if (!write && path.startsWith(`${P}/level-plans/`)) return true;
  if (!write && new RegExp(`^${P}/attendance/attendance-\\d{4}-\\d{2}-\\d{2}\\.json$`).test(path)) return true; // تُصفّى في get: طالبه فقط
  if (path === `photos/photo-${K}.jpg` || path === `photos/photo-${K}.png` || path === `photos/photo-${K}.jpeg` || path === `photos/photo-${K}.webp`) return true;
  if (new RegExp(`^${P}/photos/photo-${K}\\.(jpe?g|png|webp)$`).test(path)) return true;
  if (write) return false;
  // ملفات الطالب: yaseer في الجذر <نوع>-<الرمز>.<امتداد> ، والدمج داخل dumaj/
  if (P === "yaseer" && new RegExp(`^[a-z0-9]+-${K}\\.[a-z0-9]+$`, "i").test(path)) return true;
  if (path.startsWith(P + "/") && !path.startsWith(P + "/data/") && !path.includes("/attendance/") && keyIn(path, K)) return true;
  return false;
}
async function canWrite(tok: Tok | null, path: string): Promise<boolean> {
  if (!tok || path.startsWith("_secure/")) return false;
  if (tok.t === "p") return parentPath(tok, path, true);
  if (has(tok, "admin")) return true;
  if (/^admin-(dumaj|yaseer)-config\.json$/.test(path)) return has(tok, "supervisor_" + path.split("-")[1]);
  // المدير ومشرف ذوي الإعاقة: لا يعدّلان ملفات الطلاب والحضور والاعتمادات مباشرة (الاعتماد عبر مسار الاعتماد فقط)
  if (has(tok, "principal", "general_supervisor") && !/^(dumaj|yaseer)\/(data|attendance)\//.test(path) && path !== "approvals.json" && path !== SETTINGS) return true;
  if (has(tok, "section_head") && !tok.r.some((r) => r !== "section_head")) return false; // رئيس القسم اطلاع فقط
  const sup = PROGRAMS.filter((p) => has(tok, "supervisor_" + p));
  if (sup.length) {
    if (["teacher-assignments.json", "site-announcement.json"].includes(path) || path.startsWith("audit/") || path.startsWith("photos/") || path.startsWith("curriculum/")) return true;
    if (sup.some((p) => path.startsWith(p + "/"))) return true;
    if (sup.includes("yaseer") && /^[a-z0-9]+-\d+\.[a-z0-9]+$/i.test(path)) return true;
  }
  // الموجه الطلابي: يرفع التقارير النفسية والطبية لطلاب البرنامجين (الفهرس يُحدَّث عبر cs_repidx)
  if (has(tok, "counselor") && /^(dumaj\/)?(psych|medical)-[\w-]+\.(pdf|docx|doc|jpg|jpeg|png)$/i.test(path)) return true;
  // وكيل الشؤون التعليمية: طلب تعديل على الخطط التربوية (يعود للمعلم)
  if (has(tok, "deputy") && /^(dumaj|yaseer)\/revisions\/revision-[\w-]+\.json$/.test(path)) return true;
  // اضطرابات النطق واللغة: معلم البرنامج يعمل على مجلد speech/ كاملاً
  if (has(tok, "teacher") && (tok.pr || []).includes("speech") && path.startsWith("speech/")) return true;
  if (has(tok, "teacher")) {
    if (new RegExp(`^curriculum/(dumaj|yaseer)/${tok.u}\\.json$`).test(path)) return true;
    if (/^(dumaj|yaseer)\/meeting-invites?\.json$/.test(path)) return true;
    if (PROGRAMS.some((p) => tok.pr.includes(p) && path.startsWith(p + "/attendance/"))) return true;
    // الدمج الفكري: معلمو الفصول والمتجولون يعملون على طلاب البرنامج كلهم (المواد موزعة بينهم)
    if (tok.pr.includes("dumaj") && path.startsWith("dumaj/") && !path.startsWith("dumaj/level-plans/")) return true;
    const ks = await teacherKeys(tok.u || "");
    for (const p of PROGRAMS) for (const k of ks[p]) {
      if (path === `${p}/data/student-${k}.json`) return true;
      // تقارير طلاب يسير الرسمية في جذر المخزن: <نوع>-<الرمز>.<امتداد>
      if (p === "yaseer" && new RegExp(`^(psych|medical|report[123])-${k}\\.(pdf|docx|doc|jpg|jpeg|png)$`, "i").test(path)) return true;
      if (path.startsWith(p + "/") && keyIn(path, k)) return true;
    }
  }
  return false;
}
async function canDb(tok: Tok | null, method: string, table: string, query: string, body: any): Promise<boolean> {
  if (!TABLES.includes(table)) return false;
  const read = method === "GET" || method === "HEAD";
  const q = new URLSearchParams(query);
  if (table === "classes") return read || (!!tok && tok.t === "s" && has(tok, "admin", "supervisor_yaseer", "principal", "section_head", "general_supervisor"));
  if (!tok) return false;
  if (tok.t === "p") {
    const K = tok.k || "", P = tok.pg || "";
    if (table === "teacher_portfolios" && read) { const k = (q.get("teacher_key") || "").replace(/^eq\./, ""); return /_timetable_main$/.test(k) || k === `student_${P}_${K}`; }
    if (table === "signatures" && method === "POST") { const rows = Array.isArray(body) ? body : [body]; return rows.every((r) => r && String(r.student_pin) === K && (!r.program || r.program === P)); }
    return false;
  }
  if (read) return true;
  if (has(tok, "admin", "principal", "section_head", "general_supervisor")) return true;
  const progOf = (t: string) => t.startsWith("dumaj") ? "dumaj" : t.startsWith("yaseer") ? "yaseer" : "";
  if (table.endsWith("_students")) return has(tok, "supervisor_" + progOf(table));
  if (table === "signatures") return has(tok, "supervisor_dumaj", "supervisor_yaseer") || method === "POST";
  if (table === "teacher_portfolios") {
    if (has(tok, "supervisor_dumaj", "supervisor_yaseer")) return true;
    const dec = (x: string) => { try { return decodeURIComponent(x); } catch (_) { return x; } };
    const me = (await loadAccounts())?.staff[tok.u || ""];
    const keys = new Set([tok.u, ...((me?.portfolioKeys) || []), ...(me?.name ? PROGRAMS.map((p) => p + "_" + me.name) : [])].filter(Boolean).map((x) => dec(String(x))));
    const k = dec((q.get("teacher_key") || "").replace(/^eq\./, "") || (body && !Array.isArray(body) ? body.teacher_key : Array.isArray(body) ? body[0]?.teacher_key : "") || "");
    if (k && [...keys].some((x) => k === x || k.startsWith(x + "_"))) return true;
    const m = /^student_(dumaj|yaseer)_(\w+)$/.exec(k || "");
    if (m) return (await teacherKeys(tok.u || ""))[m[1]].has(m[2]);
    return false;
  }
  return false;
}

// ------------------------------------------------------------------ تنظيف ملفات الإعداد من الرموز القديمة
function stripLegacy(path: string, data: any) {
  if (/^(admin-(dumaj|yaseer)|supervisor)-config\.json$/.test(path) && data && typeof data === "object") { const c = { ...data }; delete c.pin; delete c.adminPin; delete c.password; return c; }
  return data;
}

// قائمة كل الملفات في مخزن (مع تاريخ آخر تعديل)
async function listTree(bucket: string, root: string) {
  const files: { path: string; updated: string }[] = [], queue = [root];
  while (queue.length) {
    const pre = queue.shift() as string;
    for (let off = 0; ; off += 1000) {
      const r = await fetch(`${SB_URL}/storage/v1/object/list/${bucket}`, { method: "POST", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ prefix: pre, limit: 1000, offset: off, sortBy: { column: "name", order: "asc" } }) });
      if (!r.ok) return files;
      const items: any[] = await r.json();
      for (const e of items) { const full = pre ? pre + "/" + e.name : e.name; if (e.id === null || e.id === undefined) queue.push(full); else files.push({ path: full, updated: e.updated_at || e.created_at || "" }); }
      if (items.length < 1000) break;
    }
  }
  return files;
}

// ------------------------------------------------------------------ الإجراءات
async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  if (!SECRET || SECRET.length < 32 || !SERVICE) return J(req, { error: "الخادم غير مهيأ: أضف MAAK_SECRET" }, 500);

  // قراءة عامة سريعة: GET ?public=site-announcement.json
  const url = new URL(req.url);
  if (req.method === "GET") {
    const p = url.searchParams.get("public");
    if (p) { const path = cleanPath(p); if (!PUBLIC_READ.some((r) => r.test(path))) return J(req, { error: "غير متاح" }, 403); const r = await sGet(path); return new Response(r.ok ? r.body : "{}", { status: r.ok ? 200 : 404, headers: { ...cors(req), "Content-Type": r.headers.get("content-type") || "application/json", "Cache-Control": "no-store" } }); }
    return J(req, { ok: true, service: "maak" });
  }
  if (req.method !== "POST") return J(req, { error: "طريقة غير مدعومة" }, 405);
  let b: any; try { b = await req.json(); } catch (_) { return J(req, { error: "طلب غير صالح" }, 400); }
  const tok = await verify(req.headers.get("x-maak-token"));
  if (tok && !(await staffStillValid(tok))) return J(req, { error: "انتهت الجلسة، سجّل الدخول من جديد", relogin: true }, 401);
  const a = String(b.action || "");

  switch (a) {
    // ---------------- الدخول
    case "parent_login": {
      // البرنامج يُعرف من الرمز نفسه: نجرب البرنامج المختار أولاً ثم بقية البرامج
      const asked = String(b.program || ""), code = String(b.code || "").replace(/\D/g, "");
      if (code.length !== 6) return J(req, { error: "أدخل رمز الدخول المكوّن من ٦ أرقام" }, 400);
      const ip = clientIp(req); const files = [await attemptFile("pip", ip)];
      const [dirty, acc] = await Promise.all([checkLock(files), loadAccounts()]);
      const order = (PROGRAMS as readonly string[]).filter((p) => p === asked).concat((PROGRAMS as readonly string[]).filter((p) => p !== asked));
      const found: { p: string; h: any }[] = [];
      for (const p of order) { const h = acc?.parents[await parentHash(p, code)]; if (h && h.program === p) found.push({ p, h }); }
      if (!found.length) { await recordFail(files); bg(logEvent(req, { k: "p", prog: asked || "-", ok: false })); return J(req, { error: "رمز الدخول غير صحيح" }, 401); }
      if (found.length > 1 && found[0].p !== asked) return J(req, { error: "هذا الرمز يحتاج تحديد البرنامج: اختر برنامج ابنك ثم أعد المحاولة", choose: found.map((x) => x.p) }, 409);
      const program = found[0].p, hit = found[0].h;
      // ولي أمر طالب منقول للأرشيف (تخرّج أو لم يعد في الكشف) لا يدخل
      const pcfg: any = await sGetJSON(`admin-${program}-config.json`);
      if (pcfg) {
        const st = (Array.isArray(pcfg.students) ? pcfg.students : []).find((x: any) => x && String(x.pin) === String(hit.key));
        const inArch = (Array.isArray(pcfg.archived) ? pcfg.archived : []).some((x: any) => x && String(x.pin) === String(hit.key));
        const pd: any = await sGetJSON(`${program}/data/student-${hit.key}.json`);
        const dArch = !!(pd && (pd.status === "archived" || pd.status === "graduated" || pd.graduated || pd.archived_at));
        if (inArch || dArch || (st && isArchivedStudent(st, pcfg))) { await logEvent(req, { k: "p", prog: program, key: hit.key, ok: false, why: "archived" }); return J(req, { error: "ملف الطالب منقول للأرشيف، ولم يعد الدخول به متاحاً. للاستفسار تواصل مع المدرسة." }, 403); }
      }
      if (dirty.length) await clearFails(dirty); bg(logEvent(req, { k: "p", prog: program, key: hit.key, ok: true }));
      const token = await sign({ t: "p", r: ["parent"], pr: [program], pg: program, k: hit.key, exp: now() + PARENT_TTL });
      bg(touch({ t: "p", r: ["parent"], pr: [program], pg: program, k: hit.key, exp: 0 }, "login", true));
      return J(req, { token, key: hit.key, program, exp: now() + PARENT_TTL });
    }
    case "staff_login": {
      const username = String(b.username || "").trim().toLowerCase(), password = String(b.password || "");
      if (!username || !password) return J(req, { error: "أدخل اسم المستخدم وكلمة المرور" }, 400);
      const files = [await attemptFile("sip", clientIp(req)), await attemptFile("su", username)];
      const [dirty, acc] = await Promise.all([checkLock(files), loadAccounts(true)]); const s = acc?.staff[username];
      if (!s || s.disabled || !safeEq(await pbkdf2(password, s.salt), s.hash)) { await recordFail(files); bg(logEvent(req, { k: "s", u: username.slice(0, 40), ok: false, why: !s ? "nouser" : s.disabled ? "disabled" : "pass" })); return J(req, { error: "اسم المستخدم أو كلمة المرور غير صحيحة" }, 401); }
      if (dirty.length) await clearFails(dirty); bg(logEvent(req, { k: "s", u: username, ok: true }));
      const token = await sign({ t: "s", u: username, n: s.name, r: s.roles, pr: s.programs || [], v: s.ver || 0, exp: now() + STAFF_TTL });
      bg(touch({ t: "s", u: username, r: s.roles, pr: s.programs || [], exp: 0 }, "login", true));
      return J(req, { token, user: { username, name: s.name, roles: s.roles, programs: s.programs || [], portfolioKeys: s.portfolioKeys || [], mustChange: !!s.mustChange }, exp: now() + STAFF_TTL });
    }
    case "ping": {
      if (!tok) return J(req, { error: "غير مسجّل" }, 401);
      bg(touch(tok, String(b.page || ""))); return J(req, { ok: true });
    }
    case "stats": {
      if (!tok || tok.t !== "s" || !has(tok, "principal", "section_head", "general_supervisor", "supervisor_dumaj", "supervisor_yaseer")) return J(req, { error: "غير مصرح" }, 403);
      const leader = has(tok, "principal", "section_head", "general_supervisor");
      const progs = PROGRAMS.filter((p) => leader || has(tok, "supervisor_" + p)) as string[];
      const acc = await loadAccounts(); if (!acc) return J(req, { error: "لم يتم الإعداد بعد" }, 400);
      const seen: any = (await sGetJSON(STATS + "seen.json")) || {};
      const coded = new Set(Object.values(acc.parents).map((v) => v.program + ":" + v.key));
      const students: any[] = [];
      for (const p of progs) {
        const cfg: any = (await sGetJSON(`admin-${p}-config.json`)) || {};
        for (const st of (cfg.students || [])) {
          if (!st || !st.pin || isArchivedStudent(st, cfg)) continue;
          const e = seen["p:" + p + ":" + st.pin] || {};
          students.push({ program: p, key: String(st.pin), name: st.name || "", grade: st.grade || "", hasCode: coded.has(p + ":" + st.pin), first: e.first || null, last: e.last || null, n: e.n || 0, logins: e.logins || 0 });
        }
      }
      const staff = Object.entries(acc.staff).filter(([_, x]) => leader || (x.programs || []).some((p) => progs.includes(p)))
        .map(([u, x]) => { const e = seen["s:" + u] || {}; return { username: u, name: x.name, roles: x.roles, programs: x.programs || [], disabled: !!x.disabled, first: e.first || null, last: e.last || null, n: e.n || 0, logins: e.logins || 0 }; });
      const staffIds = new Set(staff.map((x) => "s:" + x.username));
      const weeks: any[] = [];
      for (let i = 0; i < 8; i++) {
        const wk = weekKey(new Date(Date.now() - i * 7 * 86400e3));
        const w: any = (await sGetJSON(STATS + "week-" + wk + ".json")) || { users: {}, pages: {}, days: {} };
        const ids = Object.keys(w.users || {});
        const par = ids.filter((id) => id.startsWith("p:") && progs.includes(id.split(":")[1]));
        const stf = ids.filter((id) => staffIds.has(id));
        const sum = (l: string[], k: string) => l.reduce((t, id) => t + (w.users[id][k] || 0), 0);
        weeks.push({ week: wk, parents: par.length, staff: stf.length, parentVisits: sum(par, "n"), staffVisits: sum(stf, "n"), logins: sum(par, "logins") + sum(stf, "logins"),
          pages: leader ? Object.entries(w.pages || {}).sort((x: any, y: any) => y[1] - x[1]).slice(0, 6) : [], days: w.days || {} });
      }
      return J(req, { generatedAt: new Date().toISOString(), programs: progs, students, staff: leader ? staff : staff, weeks });
    }
    case "me": {
      if (!tok) return J(req, { error: "غير مسجّل" }, 401);
      if (tok.t === "p") return J(req, { type: "parent", program: tok.pg, key: tok.k });
      const s = (await loadAccounts())?.staff[tok.u || ""];
      return J(req, { type: "staff", user: { username: tok.u, name: s?.name, roles: s?.roles, programs: s?.programs || [], portfolioKeys: s?.portfolioKeys || [], mustChange: !!s?.mustChange } });
    }
    case "change_password": {
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      const acc = await loadAccounts(true); const s = acc?.staff[tok.u || ""]; if (!acc || !s) return J(req, { error: "الحساب غير موجود" }, 404);
      if (!safeEq(await pbkdf2(String(b.old || ""), s.salt), s.hash)) return J(req, { error: "كلمة المرور الحالية غير صحيحة" }, 400);
      const nw = String(b.new || ""); if (nw.length < 8) return J(req, { error: "كلمة المرور الجديدة لازم تكون ٨ أحرف على الأقل" }, 400);
      s.salt = rand(16); s.hash = await pbkdf2(nw, s.salt); s.mustChange = false; s.changedAt = now(); s.ver = (s.ver || 0) + 1; await saveAccounts(acc);
      const token = await sign({ t: "s", u: tok.u, n: s.name, r: s.roles, pr: s.programs || [], v: s.ver, exp: now() + STAFF_TTL });
      return J(req, { ok: true, token });
    }

    // ---------------- الملفات
    case "head": {
      const path = cleanPath(b.path);
      if (!(await canRead(tok, path))) return J(req, { error: "غير مصرح" }, tok ? 403 : 401);
      const r = await sGet(path); await r.body?.cancel();
      return J(req, { exists: r.ok }, r.ok ? 200 : 404);
    }
    case "counts": {
      // عدد الطلاب الحاليين لكل برنامج (بدون أسماء) لصفحة خدمة المستفيد
      const out: Record<string, number> = {};
      for (const p of PROGRAMS) { const c: any = (await sGetJSON(`admin-${p}-config.json`)) || {}; out[p] = (c.students || []).filter((x: any) => x && x.pin && !isArchivedStudent(x, c)).length; }
      return J(req, out);
    }
    case "get": {
      const path = cleanPath(b.path);
      if (!(await canRead(tok, path))) return J(req, { error: "غير مصرح" }, tok ? 403 : 401);
      if (tok && tok.t === "p" && path === `admin-${tok.pg}-config.json`) {
        const c: any = (await sGetJSON(path)) || {};
        const mine = (c.students || []).filter((x: any) => x && String(x.pin) === tok.k);
        const safe = stripLegacy(path, { ...c, students: mine, archived: [] });
        return J(req, safe);
      }
      if (tok && tok.t === "p" && path.startsWith(`${tok.pg}/attendance/`)) {
        const a: any = await sGetJSON(path); if (!a) return J(req, { error: "غير موجود" }, 404);
        const kk = String(tok.k || ""); const one = a.data && a.data[kk] ? { [kk]: a.data[kk] } : {};
        return J(req, { ...a, data: one });
      }
      // ولي الأمر: التقرير الدوري الإلكتروني لا يُسلَّم قبل اعتماد الوكيل
      if (tok && tok.t === "p" && path === `${tok.pg}/data/student-${tok.k}.json`) {
        const d: any = await sGetJSON(path); if (!d) return J(req, { error: "غير موجود" }, 404);
        if (d.periodic) { const RF = d.reportFiles || {}; for (const k of Object.keys(d.periodic)) { const r = RF[k]; if (!r || r.ext !== "gen" || (r.status && r.status !== "approved")) delete d.periodic[k]; } }
        return J(req, stripLegacy(path, d));
      }
      const r = await sGet(path);
      if (!r.ok) return J(req, { error: "غير موجود" }, 404);
      const type = r.headers.get("content-type") || "application/octet-stream";
      if (/json/.test(type) || path.endsWith(".json")) { const txt = await r.text(); let out = txt; try { out = JSON.stringify(stripLegacy(path, JSON.parse(txt))); } catch (_) { /* نص */ } return new Response(out, { status: 200, headers: { ...cors(req), "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } }); }
      return new Response(r.body, { status: 200, headers: { ...cors(req), "Content-Type": type, "Cache-Control": "no-store" } });
    }
    case "put": {
      const path = cleanPath(b.path);
      if (!(await canWrite(tok, path))) return J(req, { error: "غير مصرح بالحفظ في هذا المكان" }, tok ? 403 : 401);
      let body: BodyInit; const type = String(b.contentType || (path.endsWith(".json") ? "application/json" : "application/octet-stream"));
      if (typeof b.text === "string") {
        let t = b.text;
        if (tok && tok.t === "p" && path === `${tok.pg}/data/student-${tok.k}.json`) {
          // ولي الأمر يعدّل حقولاً محددة فقط، ويبقى باقي الملف (الخطة والتقييم...) كما هو
          let inc: any = {}; try { inc = JSON.parse(t); } catch (_) { return J(req, { error: "محتوى غير صالح" }, 400); }
          const cur: any = (await sGetJSON(path)) || {};
          for (const k of PARENT_FIELDS) if (k in inc) cur[k] = inc[k];
          t = JSON.stringify(cur);
        } else if (tok && tok.t === "s" && /^(dumaj|yaseer)\/data\/student-[\w-]+\.json$/.test(path)) {
          // تعديل الموظف على ملف الطالب: نسجّل من عدّل وماذا تغيّر، ونمنع نسخة قديمة من إلغاء تحديث اعتُمد حديثاً
          let inc: any = null; try { inc = stripLegacy(path, JSON.parse(t)); } catch (_) { inc = null; }
          if (inc && typeof inc === "object") {
            const cur: any = (await sGetJSON(path)) || {};
            const meta: any = { ...(cur.fieldMeta || {}) }, logs: any[] = [], at = new Date().toISOString();
            const pp = path.split("/")[0], pin = path.replace(/^.*student-|\.json$/g, "");
            for (const k of LOG_FIELDS) {
              if (!(k in inc)) continue;
              const nv = sv(inc[k]), ov = sv(cur[k]);
              if (nv === ov) continue;
              const m = meta[k];
              if (m && m.src === "parent" && nv === sv(m.old) && Date.now() - Date.parse(m.at || "") < 7 * 86400e3) { inc[k] = cur[k]; continue; }
              meta[k] = { by: tok.n || tok.u, src: "staff", at, old: ov };
              logs.push({ field: k, old: ov, new: nv, by: tok.n || tok.u, src: "staff", status: "direct", at });
            }
            inc.fieldMeta = meta;
            // تقرير دوري جديد أو مستبدل من المعلم ← بانتظار اعتماد الوكيل قبل ظهوره لولي الأمر
            try {
              const RF = inc.reportFiles || {}, CR = cur.reportFiles || {}, apr = has(tok, "deputy", "principal") && tok.r.some((r) => r === "deputy" || r === "principal");
              for (const k of REP_KEYS) {
                const n = RF[k], o = CR[k];
                if (!n) { if (o) await repIdxSet(pp, pin, k, null); continue; }
                const same = o && o.ext === n.ext && o.name === n.name && o.date === n.date && (n.ext !== "gen" || JSON.stringify((inc.periodic || {})[k] || null) === JSON.stringify((cur.periodic || {})[k] || null));
                if (same) { for (const f of ["status", "appr", "note"]) { if (o[f] !== undefined) n[f] = o[f]; else delete n[f]; } continue; }
                if (!apr) { n.status = "pending"; delete n.appr; delete n.note; await repIdxSet(pp, pin, k, { status: "pending", name: String(inc.name || cur.name || ""), by: n.by || tok.n || "", at: new Date().toISOString() }); }
              }
            } catch (_) { /* */ }
            t = JSON.stringify(inc);
            if (logs.length) await appendEditLog(pp, pin, logs);
            // تعديل الخطة بعد اعتمادها يُلغي اعتمادها ويعيدها للمعلم
            try { const IP = inc.iepPlan || {}, AP: any = (await sGetJSON("approvals.json")) || {}; let ch = false;
              for (const k of Object.keys(IP)) { const a = AP[pp + ":" + pin + ":" + k]; if (a && a.teacher && a.teacher.stamp && a.teacher.stamp !== await planHash(IP[k])) { delete AP[pp + ":" + pin + ":" + k]; ch = true; } }
              if (ch) await sPutJSON("approvals.json", AP); } catch (_) { /* */ }
          }
        } else if (tok && /^(dumaj|yaseer)\/consents\/consent-[\w-]+\.json$/.test(path)) {
          // نماذج الموافقات: ولي الأمر يعدّل قراره ولا يحذفه، ويُحفظ القرار السابق في سجل لا يمكن تعديله من المتصفح
          try {
            const inc: any = JSON.parse(t), cur: any = (await sGetJSON(path)) || {};
            const F: any = (inc && inc.forms) || {}, CF: any = (cur && cur.forms) || {}, H: any = { ...(cur.history || {}) }, ch: any[] = [], now = new Date().toISOString();
            for (const k of Object.keys(CF)) if (CF[k] && !F[k]) F[k] = CF[k]; // لا حذف للتوقيع
            for (const k of Object.keys(F)) {
              if (!F[k]) continue;
              // توقيع من حساب موظف (وضع الدعم الفني) يُعلَّم بذلك حتى لا يُحسب توقيعاً لولي الأمر
              if (tok.t === "s" && (!CF[k] || CF[k].at !== F[k].at)) F[k].viaSupport = tok.n || tok.u;
              if (CF[k] && CF[k].at !== F[k].at) {
                H[k] = (H[k] || []).concat([{ agree: !!CF[k].agree, at: CF[k].at, by: CF[k].by || "", viaSupport: CF[k].viaSupport || undefined }]).slice(-20);
                ch.push({ form: k, from: !!CF[k].agree, to: !!F[k].agree, at: now, via: tok.t === "s" ? (tok.n || tok.u) : undefined });
              }
            }
            inc.forms = F; inc.history = H; inc.changes = (Array.isArray(cur.changes) ? cur.changes : []).concat(ch).slice(-30);
            t = JSON.stringify(inc);
          } catch (_) { /* keep */ }
        } else if (path.endsWith(".json")) { try { t = JSON.stringify(stripLegacy(path, JSON.parse(t))); } catch (_) { /* keep */ } }
        body = t;
      }
      else if (typeof b.base64 === "string") body = fromB64(b.base64);
      else return J(req, { error: "لا يوجد محتوى" }, 400);
      await sPut(path, body, type);
      if (path === "teacher-assignments.json") asgCache.at = 0;
      { const m = /^(dumaj|yaseer)\/consents\/consent-([\w-]+)\.json$/.exec(path); if (m) { try { await caprSync(m[1], m[2]); } catch (_) { /* */ } } }
      return J(req, { Key: BUCKET + "/" + path });
    }
    case "upload_url": {
      const path = cleanPath(b.path);
      if (!(await canWrite(tok, path)) || (tok?.t === "p" && !path.includes("photos/"))) return J(req, { error: "غير مصرح بالرفع في هذا المكان" }, tok ? 403 : 401);
      const r = await fetch(`${SB_URL}/storage/v1/object/upload/sign/${BUCKET}/${encPath(path)}`, { method: "POST", headers: { ...SH(), "x-upsert": "true" } });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.url) return J(req, { error: "تعذر تجهيز الرفع" }, 502);
      return J(req, { url: SB_URL + "/storage/v1" + d.url });
    }
    case "delete": {
      const paths = (Array.isArray(b.paths) ? b.paths : [b.path]).map(cleanPath);
      for (const p of paths) if (!(await canWrite(tok, p)) || (tok?.t === "p" && !p.includes("photos/"))) return J(req, { error: "غير مصرح بالحذف" }, tok ? 403 : 401);
      const r = await fetch(`${SB_URL}/storage/v1/object/${BUCKET}`, { method: "DELETE", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: paths }) });
      return new Response(await r.text(), { status: r.status, headers: { ...cors(req), "Content-Type": "application/json" } });
    }
    case "list": {
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      const prefix = String(b.prefix || "").replace(/^\/+/, "");
      if (prefix.startsWith("_secure")) return J(req, [], 200);
      const r = await fetch(`${SB_URL}/storage/v1/object/list/${BUCKET}`, { method: "POST", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ limit: 1000, offset: 0, sortBy: { column: "name", order: "asc" }, ...(b.options || {}), prefix }) });
      const arr = await r.json().catch(() => []);
      return J(req, Array.isArray(arr) ? arr.filter((x: any) => x && x.name !== "_secure") : arr, r.status);
    }
    case "sign": {
      const path = cleanPath(b.path);
      if (!(await canRead(tok, path))) return J(req, { error: "غير مصرح" }, tok ? 403 : 401);
      const r = await fetch(`${SB_URL}/storage/v1/object/sign/${BUCKET}/${encPath(path)}`, { method: "POST", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ expiresIn: 600 }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.signedURL) return J(req, { error: "الملف غير موجود" }, 404);
      return J(req, { url: SB_URL + "/storage/v1" + d.signedURL });
    }

    // ---------------- الجداول
    case "db": {
      const table = String(b.table || ""), method = String(b.method || "GET").toUpperCase(), query = String(b.query || "");
      if (!(await canDb(tok, method, table, query, b.body))) return J(req, { error: "غير مصرح" }, tok ? 403 : 401);
      const h: Record<string, string> = { ...SH(), "Content-Type": "application/json" };
      if (b.prefer) h["Prefer"] = String(b.prefer);
      const r = await fetch(`${SB_URL}/rest/v1/${table}${query ? "?" + query : ""}`, { method, headers: h, body: ["GET", "HEAD", "DELETE"].includes(method) ? undefined : JSON.stringify(b.body ?? null) });
      return new Response(await r.text(), { status: r.status, headers: { ...cors(req), "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
    }

    // ---------------- إدارة الحسابات
    case "bootstrap": {
      const code = String(b.code || "").trim();
      const codeHash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(code)))).map((x) => x.toString(16).padStart(2, "0")).join("");
      const okCode = code && ((BOOTSTRAP && safeEq(code, BOOTSTRAP)) || (BOOTSTRAP_HASH && safeEq(codeHash, BOOTSTRAP_HASH)));
      if (!okCode) return J(req, { error: "رمز الإعداد غير صحيح" }, 403);
      if (await loadAccounts(true)) return J(req, { error: "الإعداد تم سابقاً" }, 409);
      const username = String(b.username || "").trim().toLowerCase(), password = String(b.password || "");
      if (!/^[a-z0-9._-]{3,30}$/.test(username) || password.length < 8) return J(req, { error: "اسم مستخدم بالإنجليزي، وكلمة مرور ٨ أحرف على الأقل" }, 400);
      const salt = rand(16);
      await saveAccounts({ version: 1, staff: { [username]: { name: String(b.name || username), roles: ["admin"], programs: ["dumaj", "yaseer"], salt, hash: await pbkdf2(password, salt), changedAt: now() } }, parents: {} });
      return J(req, { ok: true });
    }
    case "staff_names": {
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      const acc = await loadAccounts(); const out: Record<string, string> = {};
      Object.entries(acc?.staff || {}).forEach(([u, s]) => { if (!s.disabled) out[u] = s.name; });
      return J(req, { names: out });
    }
    case "accounts_list": {
      if (!tok || !has(tok, "admin", "supervisor_dumaj", "supervisor_yaseer")) return J(req, { error: "غير مصرح" }, 403);
      const acc = await loadAccounts(true); if (!acc) return J(req, { error: "لم يتم الإعداد" }, 404);
      const staff = Object.entries(acc.staff).map(([u, s]) => ({ username: u, name: s.name, roles: s.roles, programs: s.programs, portfolioKeys: s.portfolioKeys || [], mustChange: !!s.mustChange, disabled: !!s.disabled, phone: tok.r.includes("admin") ? (s.phone || "") : undefined, waAt: tok.r.includes("admin") ? (s.waAt || "") : undefined }));
      const counts: Record<string, number> = { dumaj: 0, yaseer: 0 }; Object.values(acc.parents).forEach((p) => counts[p.program] = (counts[p.program] || 0) + 1);
      const parentWa: Record<string, string> = {}; if (tok.r.includes("admin")) Object.values(acc.parents).forEach((p) => { if (p.waAt) parentWa[p.program + ":" + p.key] = p.waAt; });
      return J(req, { staff, parentCodes: counts, parentWa });
    }
    // «نسيت بيانات الدخول؟» من صفحة الدخول: طلب يصل لمدير المنصة (بدون دخول، بحد للمحاولات)
    case "help_request": {
      const kind = b.kind === "parent" ? "parent" : "staff";
      const name = String(b.name || "").trim().slice(0, 80), phone = normPhone(b.phone);
      const username = String(b.username || "").trim().toLowerCase().slice(0, 40), student = String(b.student || "").trim().slice(0, 80);
      const program = (PROGRAMS as readonly string[]).includes(String(b.program)) ? String(b.program) : "";
      if (name.length < 3) return J(req, { error: "اكتب الاسم كاملاً" }, 400);
      if (!phone) return J(req, { error: "رقم الجوال غير صحيح (مثال: 05xxxxxxxx)" }, 400);
      if (kind === "parent" && student.length < 3) return J(req, { error: "اكتب اسم الطالب" }, 400);
      // حد: ٣ طلبات في الساعة لكل جهاز، وطلبان في اليوم لكل جوال
      const ipF = await attemptFile("help-ip", clientIp(req)), phF = await attemptFile("help-ph", phone);
      const ipD: any = (await sGetJSON(ipF)) || {}, phD: any = (await sGetJSON(phF)) || {};
      const hr = now() - 3600, dy = now() - 86400;
      const ipL = (ipD.t || []).filter((t: number) => t > hr), phL = (phD.t || []).filter((t: number) => t > dy);
      if (ipL.length >= 3 || phL.length >= 2) return J(req, { error: "وصل طلبك سابقاً، وسيتواصل معك الدعم الفني قريباً" }, 429);
      await sPutJSON(ipF, { t: ipL.concat([now()]) }); await sPutJSON(phF, { t: phL.concat([now()]) });
      const H: any = (await sGetJSON(HELP_F)) || { items: [] };
      const items = (H.items || []).filter((x: any) => x.status === "new" || Date.parse(x.at) > Date.now() - 60 * 86400e3);
      items.push({ id: rand(8), at: new Date().toISOString(), kind, name, phone, username, student, program, note: String(b.note || "").slice(0, 200), status: "new" });
      H.items = items.slice(-300); await sPutJSON(HELP_F, H);
      return J(req, { ok: true });
    }
    case "help_list": case "help_set": {
      if (!tok || tok.t !== "s" || !tok.r.includes("admin")) return J(req, { error: "لمدير المنصة فقط" }, 403);
      const H: any = (await sGetJSON(HELP_F)) || { items: [] };
      if (a === "help_set") {
        const x = (H.items || []).find((i: any) => i.id === String(b.id || ""));
        if (!x) return J(req, { error: "الطلب غير موجود" }, 404);
        if (b.status === "deleted") H.items = H.items.filter((i: any) => i !== x);
        else { x.status = b.status === "new" ? "new" : "done"; x.doneAt = new Date().toISOString(); x.doneBy = tok.n; if (b.how) x.how = String(b.how).slice(0, 80); }
        await sPutJSON(HELP_F, H);
      }
      return J(req, { items: (H.items || []).slice().reverse() });
    }
    case "staff_upsert": {
      if (!tok || !has(tok, "admin")) return J(req, { error: "هذا الإجراء لمدير المنصة فقط" }, 403);
      const acc = await loadAccounts(true); if (!acc) return J(req, { error: "لم يتم الإعداد" }, 404);
      const list = Array.isArray(b.staff) ? b.staff : [b];
      const out: any[] = [];
      for (const x of list) {
        const u = String(x.username || "").trim().toLowerCase();
        if (!/^[a-z0-9._-]{3,30}$/.test(u)) { out.push({ username: u, error: "اسم مستخدم غير صالح" }); continue; }
        const roles = (Array.isArray(x.roles) ? x.roles : []).filter((r: string) => STAFF_ROLES.includes(r));
        if (!roles.length) { out.push({ username: u, error: "حدد صلاحية واحدة على الأقل" }); continue; }
        const cur = acc.staff[u];
        const rec: Staff = cur ? { ...cur } : { name: "", roles: [], programs: [], salt: "", hash: "" } as Staff;
        rec.name = String(x.name || rec.name || u);
        rec.roles = x.mergeRoles && cur ? Array.from(new Set([...(cur.roles || []), ...roles])) : roles;
        const progs = (Array.isArray(x.programs) ? x.programs : rec.programs || []).filter((p: string) => [...PROGRAMS, "speech"].includes(p));
        rec.programs = x.mergeRoles && cur ? Array.from(new Set([...(cur.programs || []), ...progs])) : progs;
        if (Array.isArray(x.portfolioKeys)) rec.portfolioKeys = x.portfolioKeys.map(String);
        if (typeof x.disabled === "boolean") rec.disabled = x.disabled;
        if (typeof x.phone === "string") { const ph = normPhone(x.phone); if (ph) rec.phone = ph; else delete rec.phone; }
        if (cur && (JSON.stringify(cur.roles) !== JSON.stringify(rec.roles) || JSON.stringify(cur.programs || []) !== JSON.stringify(rec.programs) || (!!cur.disabled) !== (!!rec.disabled))) rec.ver = (rec.ver || 0) + 1;
        let temp: string | undefined;
        if (!cur || x.resetPassword) { temp = tempPassword(); rec.salt = rand(16); rec.hash = await pbkdf2(temp, rec.salt); rec.mustChange = true; delete rec.waAt; rec.changedAt = now(); rec.ver = (rec.ver || 0) + 1; }
        acc.staff[u] = rec; out.push({ username: u, name: rec.name, roles: rec.roles, tempPassword: temp, existed: !!cur });
      }
      await saveAccounts(acc);
      // لو المدير عدّل حسابه نفسه نعطيه جلسة جديدة بدل ما تنتهي جلسته
      const me = acc.staff[tok.u || ""];
      let self: any = undefined;
      if (me && (me.ver || 0) !== (tok.v || 0) && !me.disabled) {
        self = { token: await sign({ t: "s", u: tok.u, n: me.name, r: me.roles, pr: me.programs || [], v: me.ver || 0, exp: now() + STAFF_TTL }), exp: now() + STAFF_TTL,
          user: { username: tok.u, name: me.name, roles: me.roles, programs: me.programs || [], portfolioKeys: me.portfolioKeys || [], mustChange: !!me.mustChange } };
      }
      return J(req, { results: out, self });
    }
    case "staff_delete": {
      if (!tok || !has(tok, "admin")) return J(req, { error: "غير مصرح" }, 403);
      const acc = await loadAccounts(true); if (!acc) return J(req, { error: "لم يتم الإعداد" }, 404);
      const u = String(b.username || "").toLowerCase(); if (u === tok.u) return J(req, { error: "ما تقدر تحذف حسابك" }, 400);
      delete acc.staff[u]; await saveAccounts(acc); return J(req, { ok: true });
    }
    case "parent_codes": {
      // يولّد رموزاً جديدة من ٦ أرقام. تُعرض مرة واحدة فقط ولا تُحفظ إلا مشفّرة.
      const program = String(b.program || "");
      if (!PROGRAMS.includes(program as any)) return J(req, { error: "برنامج غير صالح" }, 400);
      if (!tok || !has(tok, "admin", "supervisor_" + program)) return J(req, { error: "غير مصرح" }, 403);
      const acc = await loadAccounts(true); if (!acc) return J(req, { error: "لم يتم الإعداد" }, 404);
      const cfg = (await sGetJSON(`admin-${program}-config.json`)) || {};
      const students: { pin: string; name: string; grade?: string }[] = (Array.isArray(cfg.students) ? cfg.students : []).filter((s: any) => s && s.pin && !isArchivedStudent(s, cfg));
      const only: string[] | null = Array.isArray(b.keys) && b.keys.length ? b.keys.map(String) : null;
      const target = students.filter((s) => !only || only.includes(String(s.pin)));
      if (!target.length) return J(req, { error: "ما فيه طلاب في ملف إعداد البرنامج" }, 404);
      // نحذف الرموز القديمة لنفس الطلاب
      const targetKeys = new Set(target.map((s) => String(s.pin)));
      for (const [h, v] of Object.entries(acc.parents)) if (v.program === program && targetKeys.has(v.key)) delete acc.parents[h];
      const used = new Set(Object.keys(acc.parents)); const out: any[] = [];
      for (const s of target) {
        let code = "", h = "";
        do { code = digits(6); h = await parentHash(program, code); } while (used.has(h) || /^(\d)\1{5}$/.test(code) || code === "123456");
        used.add(h); acc.parents[h] = { program, key: String(s.pin) };
        out.push({ key: String(s.pin), name: s.name || "", grade: s.grade || "", code });
      }
      await saveAccounts(acc);
      return J(req, { program, codes: out });
    }
    case "migrate_legacy": {
      // يشيل الرموز القديمة من ملفات الإعداد المكشوفة (مرة وحدة بعد الإعداد)
      if (!tok || !has(tok, "admin")) return J(req, { error: "غير مصرح" }, 403);
      const done: string[] = [];
      for (const f of ["admin-dumaj-config.json", "admin-yaseer-config.json", "supervisor-config.json"]) {
        const d = await sGetJSON(f); if (d && typeof d === "object" && ("pin" in d || "adminPin" in d || "password" in d)) {
          // نسخة احتياطية خاصة للرجوع للنظام القديم لو احتجنا
          if (!(await sGetJSON("_secure/legacy-backup/" + f))) await sPutJSON("_secure/legacy-backup/" + f, d);
          await sPutJSON(f, stripLegacy(f, d)); done.push(f);
        }
      }
      for (const f of ["principal-account.json", "section-head-account.json"]) {
        const d = await sGetJSON(f); if (d) { await sPutJSON("_secure/legacy-backup/" + f, d); done.push(f); }
      }
      return J(req, { cleaned: done });
    }
    case "copy_school": {
      // نقل بيانات بوابة المدرسة (school-portal) من مخزن مَعَاك إلى مخزن مستقل عام اسمه school
      if (!tok || !has(tok)) return J(req, { error: "هذا الإجراء لمدير المنصة فقط" }, 403);
      const SRC = "school-portal", DEST = "school";
      const listAll = async (bucket: string, root: string) => {
        const files: string[] = [], queue = [root];
        while (queue.length) {
          const pre = queue.shift() as string;
          for (let off = 0; ; off += 1000) {
            const r = await fetch(`${SB_URL}/storage/v1/object/list/${bucket}`, { method: "POST", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ prefix: pre, limit: 1000, offset: off, sortBy: { column: "name", order: "asc" } }) });
            if (!r.ok) { if (bucket === DEST) return files; throw new HttpError(502, "تعذر قراءة الملفات: " + (await r.text()).slice(0, 120)); }
            const items: any[] = await r.json();
            for (const e of items) { const full = pre + "/" + e.name; if (e.id === null || e.id === undefined) queue.push(full); else files.push(full); }
            if (items.length < 1000) break;
          }
        }
        return files;
      };
      const src = await listAll(BUCKET, SRC), have = new Set(await listAll(DEST, SRC));
      const todo = src.filter((p) => !have.has(p)), batch = todo.slice(0, 120), failed: string[] = [];
      for (let i = 0; i < batch.length; i += 8) {
        await Promise.all(batch.slice(i, i + 8).map(async (p) => {
          const r = await fetch(`${SB_URL}/storage/v1/object/copy`, { method: "POST", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ bucketId: BUCKET, sourceKey: p, destinationBucket: DEST, destinationKey: p }) });
          if (!r.ok && r.status !== 409) failed.push(p + " (" + r.status + ")");
        }));
      }
      return J(req, { total: src.length, done: src.length - todo.length + batch.length - failed.length, remaining: todo.length - batch.length, failed: failed.slice(0, 10), failedCount: failed.length });
    }
    case "bucket_migrate": {
      // نقل بيانات مَعَاك إلى مخزن خاص مستقل (maak) مع ترك بوابة المدرسة في المخزن العام كما هي
      if (!tok || !has(tok)) return J(req, { error: "هذا الإجراء لمدير المنصة فقط" }, 403);
      const SRC = "reports", DEST = String(b.dest || "maak"), SKIP = /^school-portal\//;
      if (DEST === SRC) return J(req, { error: "المخزن الهدف لازم يختلف" }, 400);
      await fetch(`${SB_URL}/storage/v1/bucket`, { method: "POST", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ id: DEST, name: DEST, public: false }) });
      const src = (await listTree(SRC, "")).filter((x) => !SKIP.test(x.path));
      const dst = new Map((await listTree(DEST, "")).map((x) => [x.path, x.updated] as [string, string]));
      const todo = src.filter((x) => !dst.has(x.path) || (b.refresh && x.updated > (dst.get(x.path) || "")));
      const batch = todo.slice(0, 150), failed: string[] = [];
      for (let i = 0; i < batch.length; i += 8) {
        await Promise.all(batch.slice(i, i + 8).map(async (x) => {
          if (dst.has(x.path)) await fetch(`${SB_URL}/storage/v1/object/${DEST}`, { method: "DELETE", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: [x.path] }) });
          const r = await fetch(`${SB_URL}/storage/v1/object/copy`, { method: "POST", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ bucketId: SRC, sourceKey: x.path, destinationBucket: DEST, destinationKey: x.path }) });
          if (!r.ok && r.status !== 409) failed.push(x.path + " (" + r.status + ")");
        }));
      }
      return J(req, { bucket: BUCKET, total: src.length, remaining: todo.length - batch.length + failed.length, copied: batch.length - failed.length, failed: failed.slice(0, 10) });
    }
    case "bucket_purge_public": {
      // بعد التحويل للمخزن الخاص: حذف نسخ ملفات مَعَاك من المخزن العام (عدا بوابة المدرسة). يتأكد أولاً أن كل ملف موجود في المخزن الخاص.
      if (!tok || !has(tok)) return J(req, { error: "هذا الإجراء لمدير المنصة فقط" }, 403);
      if (BUCKET === "reports") return J(req, { error: "حوّل الدالة للمخزن الخاص أولاً" }, 400);
      const SRC = "reports", SKIP = /^school-portal\//;
      const src = (await listTree(SRC, "")).filter((x) => !SKIP.test(x.path));
      const have = new Set((await listTree(BUCKET, "")).map((x) => x.path));
      const ready = src.filter((x) => have.has(x.path)).map((x) => x.path), missing = src.filter((x) => !have.has(x.path)).map((x) => x.path);
      const batch = ready.slice(0, 300);
      if (batch.length) await fetch(`${SB_URL}/storage/v1/object/${SRC}`, { method: "DELETE", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: batch }) });
      return J(req, { deleted: batch.length, remaining: ready.length - batch.length, missingInPrivate: missing.slice(0, 20), missingCount: missing.length });
    }
    case "login_log": {
      if (!tok || !has(tok)) return J(req, { error: "هذا الإجراء لمدير المنصة فقط" }, 403);
      const days = Math.min(Math.max(Number(b.days) || 7, 1), 30);
      const acc = await loadAccounts(); const names: Record<string, string> = {};
      for (const p of PROGRAMS) { const c: any = (await sGetJSON(`admin-${p}-config.json`)) || {}; for (const st of (c.students || [])) if (st && st.pin && !isArchivedStudent(st, c)) names[p + ":" + st.pin] = st.name || ""; }
      let all: any[] = [];
      for (let i = 0; i < days; i++) { const a: any[] = (await sGetJSON(LOG + dayKey(new Date(Date.now() - i * 86400e3)) + ".json")) || []; all = all.concat(a); }
      all.sort((x, y) => String(y.at).localeCompare(String(x.at)));
      const rows = all.slice(0, 600).map((e) => ({ ...e, name: e.k === "s" ? (acc?.staff[e.u]?.name || "") : (e.key ? names[e.prog + ":" + e.key] || "" : "") }));
      const today = dayKey(), todays = all.filter((e) => dayKey(new Date(e.at)) === today);
      const recent = all.filter((e) => !e.ok && Date.now() - Date.parse(e.at) < LOCK_MIN * 60e3);
      const failsBy: Record<string, number> = {}; recent.forEach((e) => { const id = e.k === "s" ? e.u : "ولي أمر (" + (e.prog === "dumaj" ? "الدمج" : "يسير") + ")"; failsBy[id] = (failsBy[id] || 0) + 1; });
      const seen: any = (await sGetJSON(STATS + "seen.json")) || {};
      const coded = acc ? Object.values(acc.parents) : [];
      const never = coded.filter((v) => !seen["p:" + v.program + ":" + v.key] && names[v.program + ":" + v.key] !== undefined).map((v) => ({ program: v.program, name: names[v.program + ":" + v.key] || v.key }));
      const staffNever = acc ? Object.entries(acc.staff).filter(([u, x]) => !x.disabled && !seen["s:" + u]).map(([u, x]) => ({ username: u, name: x.name })) : [];
      return J(req, { rows, today: { ok: todays.filter((e) => e.ok).length, fail: todays.filter((e) => !e.ok).length }, locked: Object.entries(failsBy).filter(([_, n]) => n >= MAX_FAILS).map(([id]) => id), never, staffNever });
    }
    // ---------------- تحديث بيانات الطالب من ولي الأمر (بعد اعتماد المعلم)
    case "edit_request": {
      const ptok = parentAs(tok, b);
      if (!ptok) return J(req, { error: "غير مصرح" }, 401);
      const P = ptok.pg || "", K = ptok.k || ""; const path = `${P}/data/student-${K}.json`;
      const cur: any = (await sGetJSON(path)) || {};
      const R: any = (await sGetJSON(editReq(P, K))) || { items: {} };
      const f = (b.fields && typeof b.fields === "object") ? b.fields : {}; const at = new Date().toISOString(); let n = 0;
      for (const k of EDIT_FIELDS) {
        if (!(k in f)) continue;
        const nv = sv(f[k]).slice(0, 200), ov = sv(cur[k]);
        if (nv === ov) { delete R.items[k]; continue; }
        R.items[k] = { old: ov, new: nv, at }; n++;
      }
      R.pin = K; R.prog = P; R.name = cur.name || R.name || ""; R.at = at;
      await sPutJSON(editReq(P, K), R);
      if (n) bg(logEvent(req, { k: "edit_req", p: P, s: K, n, ...(tok && tok.t === "s" ? { by: tok.u } : {}) }));
      return J(req, { ok: true, pending: R.items });
    }
    case "edit_mine": {
      const ptok = parentAs(tok, b);
      if (!ptok) return J(req, { error: "غير مصرح" }, 401);
      const R: any = (await sGetJSON(editReq(ptok.pg || "", ptok.k || ""))) || { items: {} };
      const L: any = (await sGetJSON(editLog(ptok.pg || "", ptok.k || ""))) || { items: [] };
      return J(req, { pending: R.items || {}, history: (L.items || []).slice(-30).reverse() });
    }
    case "edit_list": {
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      const out: any[] = [];
      for (const p of PROGRAMS) {
        const r = await fetch(`${SB_URL}/storage/v1/object/list/${BUCKET}`, { method: "POST", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ limit: 1000, offset: 0, prefix: `_secure/edits/${p}/` }) });
        const arr: any[] = await r.json().catch(() => []);
        for (const x of (Array.isArray(arr) ? arr : [])) {
          const m = /^req-([\w-]+)\.json$/.exec(String(x && x.name || "")); if (!m) continue;
          const pin = m[1];
          const R: any = await sGetJSON(editReq(p, pin)); if (!R || !R.items || !Object.keys(R.items).length) continue;
          const mayDecide = await canWrite(tok, `${p}/data/student-${pin}.json`);
          if (!mayDecide && !has(tok, "section_head")) continue;
          out.push({ prog: p, pin, name: R.name || "", at: R.at, items: R.items, canDecide: mayDecide });
        }
      }
      out.sort((x, y) => String(y.at).localeCompare(String(x.at)));
      return J(req, { items: out });
    }
    case "edit_decide": {
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      const p = String(b.prog || ""), pin = String(b.pin || "").replace(/[^\w-]/g, "");
      if (!(PROGRAMS as readonly string[]).includes(p) || !pin) return J(req, { error: "طلب غير صالح" }, 400);
      const path = `${p}/data/student-${pin}.json`;
      if (!(await canWrite(tok, path))) return J(req, { error: "هذا الطالب ليس من طلابك" }, 403);
      const R: any = (await sGetJSON(editReq(p, pin))) || { items: {} };
      const ok = new Set((Array.isArray(b.approve) ? b.approve : []).map(String)), no = new Set((Array.isArray(b.reject) ? b.reject : []).map(String));
      const cur: any = (await sGetJSON(path)) || {}; const meta: any = { ...(cur.fieldMeta || {}) };
      const at = new Date().toISOString(), logs: any[] = []; let changed = false;
      for (const k of Object.keys(R.items || {})) {
        if (!EDIT_FIELDS.includes(k) || (!ok.has(k) && !no.has(k))) continue;
        const it = R.items[k];
        if (ok.has(k)) { const ov = sv(cur[k]); cur[k] = it.new; meta[k] = { by: "ولي الأمر", src: "parent", at: it.at, old: ov, approvedBy: tok.n || tok.u, approvedAt: at }; changed = true; }
        logs.push({ field: k, old: sv(it.old), new: sv(it.new), by: "ولي الأمر", src: "parent", status: ok.has(k) ? "approved" : "rejected", at: it.at, decidedBy: tok.n || tok.u, decidedAt: at, note: sv(b.note).slice(0, 200) });
        delete R.items[k];
      }
      if (changed) { cur.fieldMeta = meta; await sPutJSON(path, cur); }
      await sPutJSON(editReq(p, pin), R);
      await appendEditLog(p, pin, logs);
      return J(req, { ok: true, applied: logs.filter((x) => x.status === "approved").length, rejected: logs.filter((x) => x.status === "rejected").length, remaining: Object.keys(R.items || {}).length, data: changed ? cur : null });
    }
    case "edit_log": {
      if (!tok) return J(req, { error: "غير مسجّل" }, 401);
      const p = tok.t === "p" ? (tok.pg || "") : String(b.prog || ""), pin = tok.t === "p" ? (tok.k || "") : String(b.pin || "").replace(/[^\w-]/g, "");
      if (!(PROGRAMS as readonly string[]).includes(p) || !pin) return J(req, { error: "طلب غير صالح" }, 400);
      const L: any = (await sGetJSON(editLog(p, pin))) || { items: [] };
      const R: any = (await sGetJSON(editReq(p, pin))) || { items: {} };
      return J(req, { history: (L.items || []).slice().reverse(), pending: R.items || {}, canDecide: tok.t === "s" && await canWrite(tok, `${p}/data/student-${pin}.json`) });
    }
    case "bk_parent": {
      if (!tok || tok.t !== "p") return J(req, { error: "غير مصرح" }, 401);
      const u = await teacherOf(tok.pg || "", tok.k || ""); if (!u) return J(req, { teacher: null, slots: [], mine: [] });
      const acc = await loadAccounts(); const nm = acc?.staff[u]?.name || "";
      const d = await bkLoad(u), nw = bkNow();
      const free = d.slots.filter((x: any) => !x.booked && slotKey(x) > nw).sort((a: any, b: any) => slotKey(a).localeCompare(slotKey(b))).map((x: any) => ({ id: x.id, date: x.date, time: x.time, modes: x.modes || ["حضوري", "اتصال"] }));
      const mine = d.slots.filter((x: any) => x.booked && x.booked.prog === tok.pg && x.booked.pin === tok.k).map((x: any) => ({ id: x.id, date: x.date, time: x.time, mode: x.booked.mode, topic: x.booked.topic, past: slotKey(x) < nw }));
      return J(req, { teacher: { u, name: nm }, slots: free.slice(0, 60), mine });
    }
    case "bk_book": {
      if (!tok || tok.t !== "p") return J(req, { error: "غير مصرح" }, 401);
      const u = await teacherOf(tok.pg || "", tok.k || ""); if (!u) return J(req, { error: "لا يوجد معلم مسند لهذا الطالب" }, 400);
      const d = await bkLoad(u), nw = bkNow();
      if (d.slots.some((x: any) => x.booked && x.booked.prog === tok.pg && x.booked.pin === tok.k && slotKey(x) > nw)) return J(req, { error: "لديك موعد قادم محجوز. ألغِه أولاً إن أردت تغييره." }, 409);
      const sl = d.slots.find((x: any) => x.id === String(b.id || ""));
      if (!sl || sl.booked || slotKey(sl) <= nw) return J(req, { error: "هذا الموعد لم يعد متاحاً، اختر موعداً آخر" }, 409);
      const cfg: any = await sGetJSON(`admin-${tok.pg}-config.json`); const st = ((cfg && cfg.students) || []).find((x: any) => x && String(x.pin) === String(tok.k));
      sl.booked = { prog: tok.pg, pin: tok.k, name: (st && st.name) || "", mode: String(b.mode || "حضوري").slice(0, 20), topic: String(b.topic || "").slice(0, 200), at: new Date().toISOString() };
      await sPutJSON(bkPath(u), d); await logEvent(req, { k: "bk", p: tok.pg, s: tok.k, u });
      return J(req, { ok: true, slot: { id: sl.id, date: sl.date, time: sl.time, mode: sl.booked.mode } });
    }
    case "bk_cancel": {
      if (!tok) return J(req, { error: "غير مصرح" }, 401);
      const u = tok.t === "p" ? await teacherOf(tok.pg || "", tok.k || "") : String(tok.u || "");
      const d = await bkLoad(u); const sl = d.slots.find((x: any) => x.id === String(b.id || ""));
      if (!sl || !sl.booked) return J(req, { error: "الموعد غير موجود" }, 404);
      if (tok.t === "p" && !(sl.booked.prog === tok.pg && sl.booked.pin === tok.k)) return J(req, { error: "غير مصرح" }, 403);
      d.cancels = [...(d.cancels || []), { ...sl.booked, date: sl.date, time: sl.time, by: tok.t === "p" ? "ولي الأمر" : (tok.n || tok.u), cancelledAt: new Date().toISOString() }].slice(-50);
      sl.booked = null; await sPutJSON(bkPath(u), d);
      return J(req, { ok: true });
    }
    case "bk_mine": {
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      const d = await bkLoad(tok.u || ""); const nw = bkNow();
      d.slots.sort((a: any, b: any) => slotKey(a).localeCompare(slotKey(b)));
      return J(req, { slots: d.slots.filter((x: any) => slotKey(x) >= nw.slice(0, 10)), cancels: (d.cancels || []).slice(-10).reverse() });
    }
    case "bk_set": {
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      const d = await bkLoad(tok.u || ""), nw = bkNow();
      const keep = d.slots.filter((x: any) => x.booked);
      const want = (Array.isArray(b.slots) ? b.slots : []).slice(0, 200).map((x: any) => ({ date: String(x.date || "").slice(0, 10), time: String(x.time || "").slice(0, 5), modes: Array.isArray(x.modes) && x.modes.length ? x.modes.map(String).slice(0, 2) : ["حضوري", "اتصال"] }))
        .filter((x: any) => /^\d{4}-\d{2}-\d{2}$/.test(x.date) && /^\d{2}:\d{2}$/.test(x.time) && slotKey(x) > nw && !keep.some((k: any) => slotKey(k) === slotKey(x)));
      const seen = new Set<string>(); const fresh: any[] = [];
      for (const x of want) { const k = slotKey(x); if (seen.has(k)) continue; seen.add(k); const old = d.slots.find((y: any) => !y.booked && slotKey(y) === k); fresh.push({ id: old ? old.id : crypto.randomUUID().slice(0, 8), ...x, booked: null }); }
      d.slots = [...keep, ...fresh]; await sPutJSON(bkPath(tok.u || ""), d);
      return J(req, { ok: true, count: fresh.length });
    }
    case "push_key": { return J(req, { key: (await vapidKeys()).pub }); }
    case "push_sub": {
      if (!tok) return J(req, { error: "غير مسجّل" }, 401);
      const sub = b.sub; if (!sub || !sub.endpoint || !sub.keys || !sub.keys.p256dh || !sub.keys.auth) return J(req, { error: "اشتراك غير صالح" }, 400);
      const id = (await hmac("push:" + sub.endpoint)).slice(0, 24), path = `_secure/push/s-${id}.json`;
      const who = tok.t === "p" ? { t: "p", pg: tok.pg, k: tok.k } : { t: "s", u: tok.u, n: tok.n, r: tok.r, pr: tok.pr, v: tok.v };
      const old: any = await sGetJSON(path);
      if (old && JSON.stringify(old.who) === JSON.stringify(who) && old.sub && old.sub.keys && old.sub.keys.auth === sub.keys.auth && old.sub.keys.p256dh === sub.keys.p256dh) return J(req, { ok: true });
      const seen: string[] = [];
      try { (await notifItems(tok)).forEach((x) => seen.push(x.id)); } catch (_) { /* */ } // لا نرسل القديم عند الاشتراك
      await sPutJSON(path, { sub: { endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth } }, who, at: new Date().toISOString(), sent: seen.slice(-300) });
      return J(req, { ok: true });
    }
    case "push_unsub": {
      const ep = String((b.sub && b.sub.endpoint) || b.endpoint || ""); if (!ep) return J(req, { ok: true });
      const id = (await hmac("push:" + ep)).slice(0, 24);
      await fetch(`${SB_URL}/storage/v1/object/${BUCKET}`, { method: "DELETE", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: [`_secure/push/s-${id}.json`] }) });
      return J(req, { ok: true });
    }
    case "push_test": {
      if (!tok) return J(req, { error: "غير مسجّل" }, 401);
      const ep = String((b.sub && b.sub.endpoint) || ""); const id = (await hmac("push:" + ep)).slice(0, 24); const e: any = await sGetJSON(`_secure/push/s-${id}.json`);
      if (!e) return J(req, { error: "الجهاز غير مشترك" }, 404);
      const st = await pushSend(e.sub, { title: "مَعَاك", body: "✅ الإشعارات تعمل على هذا الجهاز", url: "/" });
      return J(req, { status: st });
    }
    case "push_run": {
      // يستدعيه GitHub كل نصف ساعة بمفتاح الخدمة: يرسل لكل جهاز مشترك التنبيهات الجديدة فقط
      const svc = req.headers.get("x-maak-service") || "";
      let bySvc = !!svc && !!SERVICE && safeEq(svc, SERVICE);
      if (!bySvc && svc.length > 30) { const chk = await fetch(`${SB_URL}/storage/v1/bucket/${BUCKET}`, { headers: { apikey: svc, Authorization: "Bearer " + svc } }); bySvc = chk.ok; }
      if (!bySvc && !(tok && has(tok))) return J(req, { error: "غير مصرح" }, 403);
      const lr = await fetch(`${SB_URL}/storage/v1/object/list/${BUCKET}`, { method: "POST", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ limit: 1000, offset: 0, prefix: "_secure/push/" }) });
      const files: string[] = ((await lr.json().catch(() => [])) || []).map((x: any) => String(x && x.name || "")).filter((n: string) => /^s-[\w-]+\.json$/.test(n));
      let sent = 0, dropped = 0;
      const drop = (p: string) => fetch(`${SB_URL}/storage/v1/object/${BUCKET}`, { method: "DELETE", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: [p] }) });
      for (const fn of files) {
        const path = "_secure/push/" + fn, e: any = await sGetJSON(path); if (!e || !e.sub) continue; const w = e.who || {};
        const t: Tok = w.t === "p" ? { t: "p", pg: w.pg, k: w.k, r: [], pr: [], exp: now() + 60 } : { t: "s", u: w.u, n: w.n, r: w.r || [], pr: w.pr || [], v: w.v, exp: now() + 60 };
        if (t.t === "s" && !(await staffStillValid(t))) { await drop(path); dropped++; continue; }
        if (t.t === "p") { const pc: any = await sGetJSON(`admin-${t.pg}-config.json`); if (pc && (pc.archived || []).some((x: any) => x && String(x.pin) === String(t.k))) { await drop(path); dropped++; continue; } }
        let items: any[] = []; try { items = await notifItems(t); } catch (_) { continue; }
        const fresh = items.filter((x) => !(e.sent || []).includes(x.id)).slice(0, 3); let gone = false;
        for (const x of fresh) {
          const url = t.t === "p" ? `/${t.pg === "dumaj" ? "dumaj-students" : "students"}.html` : "/login.html";
          const st = await pushSend(e.sub, { title: (x.icon ? x.icon + " " : "") + String(x.title || "مَعَاك").slice(0, 80), body: String(x.sub || "").slice(0, 140), url, tag: String(x.id).slice(0, 60) }).catch(() => 0);
          if (st === 404 || st === 410) { gone = true; break; }
          if (st >= 200 && st < 300) sent++;
        }
        if (gone) { await drop(path); dropped++; continue; }
        const ids = items.map((x) => x.id);
        if (ids.some((x) => !(e.sent || []).includes(x))) { e.sent = [...(e.sent || []), ...ids].filter((v: string, i: number, a: string[]) => a.indexOf(v) === i).slice(-300); await sPutJSON(path, e); }
      }
      return J(req, { ok: true, devices: files.length - dropped, sent, dropped });
    }
    case "capr_get": {
      if (!tok) return J(req, { error: "غير مسجّل" }, 401);
      const p = tok.t === "p" ? (tok.pg || "") : String(b.prog || ""), pin = tok.t === "p" ? (tok.k || "") : String(b.pin || "").replace(/[^\w-]/g, "");
      if (!(PROGRAMS as readonly string[]).includes(p) || !pin) return J(req, { error: "طلب غير صالح" }, 400);
      const st = tok.t === "s" ? await caprSync(p, pin) : await caprState(p, pin); const out: any = caprPublic(st);
      if (tok.t === "s") { const dp = `${p}/data/student-${pin}.json`; const fr = await finalRole(); out.finalRole = fr; out.admin = tok.r.includes("admin"); out.can = { teacher: await canWrite(tok, dp), final: canFinal(tok, fr), ack: has(tok, "principal") && fr === "deputy" }; }
      return J(req, out);
    }
    case "capr_teacher": {
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      const p = String(b.prog || ""), pin = String(b.pin || "").replace(/[^\w-]/g, "");
      if (!(PROGRAMS as readonly string[]).includes(p) || !pin) return J(req, { error: "طلب غير صالح" }, 400);
      if (!(await canWrite(tok, `${p}/data/student-${pin}.json`))) return J(req, { error: "هذا الطالب ليس من طلابك" }, 403);
      const st = await caprState(p, pin); const ids = (Array.isArray(b.forms) ? b.forms : st.tPending).map(String).filter((k: string) => st.F[k]);
      const at = new Date().toISOString();
      const ownT = has(tok, "teacher") || has(tok, "supervisor_" + p);
      const sgT = ownT ? await mySig(tok) : "";
      ids.forEach((k: string) => { st.A.forms[k] = { by: tok.u, name: caprName(tok, ownT), at, sigAt: st.F[k].at, sig: sgT }; });
      if (ids.length) { delete st.A.sup; delete st.A.principal; delete st.A.ack; }
      await sPutJSON(caprPath(p, pin), st.A); const ns = await caprSync(p, pin);
      await logEvent(req, { k: "capr_t", p, s: pin, n: ids.length });
      return J(req, { ok: true, ...caprPublic(ns) });
    }
    case "capr_sup": return J(req, { error: "لم يعد تأكيد مشرف البرنامج مطلوباً — تُعتمد النماذج نهائياً من وكيل الشؤون التعليمية" }, 410);
    // مدير المنصة فقط (للتجارب): إلغاء الاعتماد النهائي، أو تصفير النماذج كاملة مع توقيع ولي الأمر
    case "capr_reset": {
      if (!tok || tok.t !== "s" || !tok.r.includes("admin")) return J(req, { error: "لمدير المنصة فقط" }, 403);
      const p = String(b.prog || ""), pin = String(b.pin || "").replace(/[^\w-]/g, "");
      if (!(PROGRAMS as readonly string[]).includes(p) || !pin) return J(req, { error: "بيانات ناقصة" }, 400);
      const st = await caprState(p, pin);
      if (b.mode === "all") {
        const C: any = (await sGetJSON(`${p}/consents/consent-${pin}.json`)) || {};
        C.forms = {}; C.history = {}; C.changes = []; C.resetAt = new Date().toISOString(); C.resetBy = tok.n;
        await sPutJSON(`${p}/consents/consent-${pin}.json`, C);
        await sPutJSON(caprPath(p, pin), {});
      } else {
        delete st.A.principal; delete st.A.ack; delete st.A.sup;
        await sPutJSON(caprPath(p, pin), st.A);
      }
      const ns = await caprSync(p, pin);
      return J(req, { ok: true, stage: ns.stage });
    }
    case "capr_principal": case "capr_final": case "capr_ack": {
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      const fr = await finalRole(), isAck = a === "capr_ack";
      if (isAck ? !(has(tok, "principal") && fr === "deputy") : !canFinal(tok, fr)) return J(req, { error: isAck ? "اطلاع مدير المدرسة فقط" : fr === "deputy" ? "الاعتماد النهائي لوكيل الشؤون التعليمية" : "الاعتماد النهائي لمدير المدرسة" }, 403);
      const roleT = isAck ? "principal" : fr, own = tok.r.includes(roleT), sg = own ? await mySig(tok) : "";
      if (own && !sg) return J(req, { error: "احفظ توقيعك أولاً من «✍️ توقيعي»", needSig: true }, 412);
      const items = (Array.isArray(b.items) ? b.items : [{ prog: b.prog, pin: b.pin }]).slice(0, 200); let done = 0; const skipped: string[] = [];
      for (const it of items) {
        const p = String(it && it.prog || ""), pin = String(it && it.pin || "").replace(/[^\w-]/g, "");
        if (!(PROGRAMS as readonly string[]).includes(p) || !pin) continue;
        const st = await caprState(p, pin);
        if (isAck ? !st.ackDue : st.stage !== "final") { skipped.push(p + ":" + pin); continue; }
        if (isAck) st.A.ack = stamp(tok, sg, own); else st.A.principal = stamp(tok, sg, own, { role: fr });
        await sPutJSON(caprPath(p, pin), st.A); await caprSync(p, pin); done++;
      }
      if (!done && items.length === 1) return J(req, { error: isAck ? "لا يوجد ما يحتاج اطلاعك" : "النماذج ليست بانتظار الاعتماد النهائي" }, 409);
      return J(req, { ok: true, done, skipped });
    }
    // ---------------- الموجه الطلابي: سجل الإرشاد والإحالات (سري: الموجه والمدير ومدير المنصة)
    case "cs_list": case "cs_get": case "cs_save": case "cs_del": case "cs_repidx": {
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      const canR = has(tok, "counselor", "principal"), canW = has(tok, "counselor");
      if (!canR) return J(req, { error: "هذا السجل خاص بالموجه الطلابي ومدير المدرسة" }, 403);
      if (a === "cs_list") return J(req, { items: (await sGetJSON(CS_IDX)) || {}, can: { write: canW } });
      const p = String(b.prog || ""), pin = String(b.pin || "").replace(/[^\w-]/g, "");
      if (!(PROGRAMS as readonly string[]).includes(p) || !pin) return J(req, { error: "بيانات غير مكتملة" }, 400);
      if (a === "cs_repidx") {
        if (!canW) return J(req, { error: "غير مصرح" }, 403);
        const key = String(b.key || ""); if (!["psych", "medical"].includes(key)) return J(req, { error: "نوع غير مسموح" }, 400);
        const dp = `${p}/data/student-${pin}.json`, d: any = (await sGetJSON(dp)) || {}; if (!d.pin && !d.name) return J(req, { error: "الطالب غير موجود" }, 404);
        d.reportFiles = { ...(d.reportFiles || {}) };
        if (b.val && typeof b.val === "object") d.reportFiles[key] = { ext: String(b.val.ext || "pdf").slice(0, 5), name: String(b.val.name || "").slice(0, 160), date: String(b.val.date || "").slice(0, 40), by: tok.n || tok.u }; else delete d.reportFiles[key];
        await sPutJSON(dp, d); return J(req, { ok: true, reportFiles: d.reportFiles });
      }
      const cp = `_secure/counsel/${p}-${pin}.json`, C: any = (await sGetJSON(cp)) || { sessions: [], refs: [] };
      if (a === "cs_get") return J(req, { ...C, can: { write: canW } });
      if (!canW) return J(req, { error: "التعديل للموجه الطلابي فقط" }, 403);
      const kind = b.kind === "ref" ? "refs" : "sessions", L: any[] = Array.isArray(C[kind]) ? C[kind] : (C[kind] = []);
      if (a === "cs_del") { C[kind] = L.filter((x) => x.id !== b.id); }
      else {
        const it: any = b.item && typeof b.item === "object" ? b.item : {}, clean: any = {};
        const F = kind === "refs" ? ["date", "to", "reason", "status", "note"] : ["date", "type", "topic", "notes", "rec", "follow", "attend"];
        for (const k of F) if (it[k] != null) clean[k] = String(it[k]).slice(0, 4000);
        const at = new Date().toISOString(), i = L.findIndex((x) => x.id === it.id);
        if (i >= 0) L[i] = { ...L[i], ...clean, editedAt: at, editedBy: tok.n || tok.u };
        else L.unshift({ id: rand(6), ...clean, by: tok.n || tok.u, at });
      }
      C.name = String(b.name || C.name || ""); C.updatedAt = new Date().toISOString();
      await sPutJSON(cp, C);
      const I: any = (await sGetJSON(CS_IDX)) || {}, today = new Date().toISOString().slice(0, 10);
      const S = C.sessions || [], RF = C.refs || [];
      I[p + ":" + pin] = { name: C.name, s: S.length, r: RF.length, open: RF.filter((x: any) => x.status !== "report").length, last: S[0] ? S[0].date || "" : "", follow: S.map((x: any) => x.follow || "").filter((x: string) => x && x >= today).sort()[0] || "" };
      if (!S.length && !RF.length) delete I[p + ":" + pin];
      await sPutJSON(CS_IDX, I);
      return J(req, { ok: true, ...C, can: { write: true } });
    }
    case "staff_dir": {
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      const acc = await loadAccounts(); const out: any[] = [];
      Object.entries(acc?.staff || {}).forEach(([u, st]) => { if (!st.disabled) out.push({ u, name: st.name, roles: (st.roles || []).filter((r) => r !== "admin"), programs: st.programs || [] }); });
      return J(req, { staff: out });
    }
    case "rep_list": case "rep_appr": {
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      if (!has(tok, "deputy", "principal")) return J(req, { error: "اعتماد التقارير الدورية لوكيل الشؤون التعليمية" }, 403);
      if (a === "rep_list") return J(req, { items: (await sGetJSON(REP_IDX)) || {} });
      const p = String(b.prog || ""), pin = String(b.pin || "").replace(/[^\w-]/g, ""), key = String(b.key || "");
      if (!(PROGRAMS as readonly string[]).includes(p) || !pin || !REP_KEYS.includes(key)) return J(req, { error: "طلب غير صالح" }, 400);
      const dp = `${p}/data/student-${pin}.json`, d: any = (await sGetJSON(dp)) || {}, r = (d.reportFiles || {})[key];
      if (!r) return J(req, { error: "التقرير غير موجود" }, 404);
      const own = tok.r.includes("deputy") || tok.r.includes("principal"), sig = own ? await mySig(tok) : "";
      const ok = b.decision !== "return";
      if (ok && own && !sig) return J(req, { error: "احفظ توقيعك أولاً من «✍️ توقيعي»", needSig: true }, 412);
      const at = new Date().toISOString();
      r.status = ok ? "approved" : "returned"; r.note = ok ? "" : String(b.note || "").slice(0, 500); r.appr = ok ? { by: tok.u, name: caprName(tok, own), at, sig } : null;
      d.reportFiles[key] = r; await sPutJSON(dp, d);
      await repIdxSet(p, pin, key, { status: r.status, name: String(d.name || ""), by: r.by || "", at: r.date || at, decidedAt: at, decidedBy: tok.n || tok.u, note: r.note });
      return J(req, { ok: true, report: r });
    }
    case "tm_list": case "tm_save": case "tm_sign": case "tm_del": {
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      const L: any[] = (await sGetJSON(TEAM)) || [];
      const canEdit = has(tok, "deputy", "counselor", "principal", "supervisor_dumaj", "supervisor_yaseer");
      if (a === "tm_list") return J(req, { items: L, can: { edit: canEdit }, me: tok.u });
      if (a === "tm_sign") {
        const m = L.find((x) => x.id === b.id); if (!m) return J(req, { error: "المحضر غير موجود" }, 404);
        const at = (m.attendees || []).find((x: any) => x.u === tok.u); if (!at) return J(req, { error: "لست من حضور هذا الاجتماع" }, 403);
        const sig = await mySig(tok); if (!sig) return J(req, { error: "احفظ توقيعك أولاً من «✍️ توقيعي»", needSig: true }, 412);
        at.sig = sig; at.signedAt = new Date().toISOString(); await sPutJSON(TEAM, L); return J(req, { ok: true, item: m });
      }
      if (!canEdit) return J(req, { error: "إعداد المحاضر لأعضاء فريق عمل ذوي الإعاقة" }, 403);
      if (a === "tm_del") { const i = L.findIndex((x) => x.id === b.id); if (i >= 0 && (L[i].by === tok.u || tok.r.includes("admin") || tok.r.includes("principal"))) L.splice(i, 1); else return J(req, { error: "غير مصرح" }, 403); await sPutJSON(TEAM, L); return J(req, { ok: true }); }
      const it: any = b.item || {}, clean: any = {};
      for (const k of ["title", "date", "type", "place", "agenda", "notes"]) if (it[k] != null) clean[k] = String(it[k]).slice(0, 4000);
      clean.decisions = (Array.isArray(it.decisions) ? it.decisions : []).slice(0, 30).map((x: any) => ({ text: String(x.text || "").slice(0, 500), who: String(x.who || "").slice(0, 120), due: String(x.due || "").slice(0, 20) })).filter((x: any) => x.text);
      const acc = await loadAccounts();
      const prev = L.find((x) => x.id === it.id);
      clean.attendees = (Array.isArray(it.attendees) ? it.attendees : []).slice(0, 20).map((x: any) => { const st = acc?.staff[String(x.u || "")]; const old = prev && (prev.attendees || []).find((y: any) => y.u === x.u); return st ? { u: String(x.u), name: st.name, role: String(x.role || "").slice(0, 60), sig: old ? old.sig || "" : "", signedAt: old ? old.signedAt || "" : "" } : null; }).filter(Boolean);
      if (prev) { const ch = JSON.stringify([prev.agenda, prev.decisions, prev.notes]) !== JSON.stringify([clean.agenda, clean.decisions, clean.notes]); Object.assign(prev, clean, { editedAt: new Date().toISOString() }); if (ch) prev.attendees.forEach((x: any) => { x.sig = ""; x.signedAt = ""; }); }
      else L.unshift({ id: rand(6), ...clean, by: tok.u, byName: tok.n || tok.u, at: new Date().toISOString() });
      await sPutJSON(TEAM, L); return J(req, { ok: true, items: L });
    }
    case "appr_log": {
      if (!tok || tok.t !== "s" || !has(tok, "deputy", "principal", "general_supervisor", "section_head", "supervisor_dumaj", "supervisor_yaseer", "counselor")) return J(req, { error: "غير مصرح" }, 403);
      const out: any[] = [], AP: any = (await sGetJSON("approvals.json")) || {}, names: Record<string, string> = {};
      for (const p of PROGRAMS) { const c: any = (await sGetJSON(`admin-${p}-config.json`)) || {}; (c.students || []).forEach((st: any) => { if (st && st.pin) names[p + ":" + st.pin] = st.name; }); }
      const strip = (x: any) => x ? { name: x.name || "", at: x.at || "", sig: x.sig || "", role: x.role || "", skip: !!x.skip } : null;
      for (const [k, x] of Object.entries(AP) as [string, any][]) { const [p, pin, subj] = k.split(":"); if (!names[p + ":" + pin]) continue; out.push({ kind: "plan", prog: p, pin, student: names[p + ":" + pin], subj, steps: { teacher: strip(x.teacher), final: strip(x.principal), ack: strip(x.ack) } }); }
      const CI: any = (await sGetJSON(CAPR_IDX)) || {};
      for (const k of Object.keys(CI)) { const [p, pin] = k.split(":"); const A: any = await sGetJSON(caprPath(p, pin)); if (!A || !names[k]) continue; const fs = Object.values(A.forms || {}) as any[]; const lastT = fs.sort((a: any, b: any) => String(a.at).localeCompare(String(b.at))).pop(); out.push({ kind: "consent", prog: p, pin, student: names[k], steps: { teacher: strip(lastT), final: strip(A.principal), ack: strip(A.ack) } }); }
      const RI: any = (await sGetJSON(REP_IDX)) || {};
      for (const [k, v] of Object.entries(RI) as [string, any][]) { const [p, pin, key] = k.split(":"); if (!names[p + ":" + pin]) continue; let sig = ""; if (v.status === "approved") { const d: any = await sGetJSON(`${p}/data/student-${pin}.json`); sig = (((d || {}).reportFiles || {})[key] || {}).appr?.sig || ""; } out.push({ kind: "report", prog: p, pin, student: names[p + ":" + pin], subj: key, status: v.status, steps: { teacher: { name: v.by || "", at: v.at || "" }, final: v.status === "approved" ? { name: v.decidedBy || "", at: v.decidedAt || "", sig } : null } }); }
      return J(req, { items: out });
    }
    case "sig_get": { if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401); const x: any = (await sGetJSON(sigPath(tok.u || ""))) || {}; return J(req, { img: x.img || "", at: x.at || "" }); }
    case "sig_set": {
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      const img = String(b.img || "");
      if (img && (!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(img) || img.length > 250000)) return J(req, { error: "صيغة التوقيع غير صالحة" }, 400);
      await sPutJSON(sigPath(tok.u || ""), { img, at: new Date().toISOString(), name: tok.n || tok.u });
      return J(req, { ok: true, img });
    }
    case "settings_get": { if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401); return J(req, { finalApprover: await finalRole() }); }
    case "settings_set": {
      if (!tok || tok.t !== "s" || !has(tok, "principal")) return J(req, { error: "التفويض لمدير المدرسة" }, 403);
      const cur: any = (await sGetJSON(SETTINGS)) || {}; cur.finalApprover = b.finalApprover === "principal" ? "principal" : "deputy"; cur.by = tok.n || tok.u; cur.at = new Date().toISOString();
      await sPutJSON(SETTINGS, cur); return J(req, { ok: true, finalApprover: cur.finalApprover });
    }
    case "iep_state": case "iep_appr": case "iep_revise": case "iep_ack": case "iep_reset": {
      if (tok && tok.t === "p" && a === "iep_state" && tok.pg === b.prog && tok.k === String(b.pin || "")) {
        const AP: any = (await sGetJSON("approvals.json")) || {}, plans: any = {}, pre = tok.pg + ":" + tok.k + ":";
        for (const k of Object.keys(AP)) if (k.startsWith(pre)) { const x = AP[k]; plans[k.slice(pre.length)] = { teacher: x.teacher || null, final: x.principal || null, ack: x.ack || null }; }
        return J(req, { plans, finalRole: await finalRole() });
      }
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      const p = String(b.prog || ""), pin = String(b.pin || "").replace(/[^\w-]/g, ""), subj = String(b.subj || "").replace(/[^\w-]/g, "");
      if (!(PROGRAMS as readonly string[]).includes(p) || !pin) return J(req, { error: "طلب غير صالح" }, 400);
      const dp = `${p}/data/student-${pin}.json`, d: any = (await sGetJSON(dp)) || {}, P = d.iepPlan || {}, fr = await finalRole();
      const AP: any = (await sGetJSON("approvals.json")) || {}, rv: any = await sGetJSON(`${p}/revisions/revision-${pin}.json`);
      const isT = await canWrite(tok, dp) && (has(tok, "teacher") || has(tok, "supervisor_" + p)), isF = canFinal(tok, fr);
      const can = { teacher: isT, final: isF, ack: has(tok, "principal") && fr === "deputy", revise: has(tok, "supervisor_" + p, "deputy", "principal", "general_supervisor") };
      // السلسلة: المعلم ← الاعتماد النهائي (الوكيل، أو المدير إذا فوّض لنفسه)، ثم اطلاع المدير اختيارياً
      const stageOf = (a: any) => a && a.principal ? "done" : !a || !a.teacher ? "teacher" : "final";
      if (a === "iep_state") {
        const plans: any = {};
        for (const k of Object.keys(P)) { if (!(P[k] && P[k].goals && P[k].goals.length)) continue; const x = AP[p + ":" + pin + ":" + k] || {}; plans[k] = { teacher: x.teacher || null, final: x.principal || null, ack: x.ack || null, stage: stageOf(x) }; }
        return J(req, { plans, can, admin: tok.r.includes("admin"), finalRole: fr, revision: rv && rv.status === "pending" ? rv : null, hasSig: !!(await mySig(tok)) });
      }
      if (!P[subj] || !(P[subj].goals || []).length) return J(req, { error: "لا توجد خطة لهذه المادة" }, 404);
      const key = p + ":" + pin + ":" + subj, x: any = AP[key] || {};
      if (a === "iep_revise") {
        if (!can.revise) return J(req, { error: "غير مصرح" }, 403);
        const notes = String(b.notes || "").trim().slice(0, 1000); if (!notes) return J(req, { error: "اكتب ملاحظات التعديل" }, 400);
        await sPutJSON(`${p}/revisions/revision-${pin}.json`, { pin, status: "pending", notes, subject: subj, requestedAt: new Date().toISOString(), by: (tok.n || tok.u) + (has(tok, "deputy") && !tok.r.includes("admin") ? " — وكيل الشؤون التعليمية" : has(tok, "principal") && !tok.r.includes("admin") ? " — مدير المدرسة" : "") });
        delete AP[key]; await sPutJSON("approvals.json", AP); return J(req, { ok: true });
      }
      if (a === "iep_reset") {
        // مدير المنصة فقط (للتجارب): يمسح اعتمادات الخطة فترجع بانتظار اعتماد المعلم
        if (!tok.r.includes("admin")) return J(req, { error: "لمدير المنصة فقط" }, 403);
        delete AP[key]; await sPutJSON("approvals.json", AP);
        return J(req, { ok: true, stage: "teacher" });
      }
      if (a === "iep_ack") {
        if (!can.ack) return J(req, { error: "اطلاع مدير المدرسة فقط" }, 403);
        if (stageOf(x) !== "done") return J(req, { error: "الاطلاع بعد الاعتماد النهائي" }, 409);
        if (x.ack) return J(req, { error: "تم الاطلاع مسبقاً" }, 409);
        const ownA = tok.r.includes("principal"), sigA = ownA ? await mySig(tok) : "";
        if (ownA && !sigA) return J(req, { error: "احفظ توقيعك أولاً من «✍️ توقيعي»", needSig: true }, 412);
        x.ack = stamp(tok, sigA, ownA); AP[key] = x; await sPutJSON("approvals.json", AP);
        return J(req, { ok: true, stage: "done", plan: { teacher: x.teacher || null, final: x.principal || null, ack: x.ack } });
      }
      const stg = stageOf(x); if (stg === "done") return J(req, { error: "الخطة معتمدة نهائياً" }, 409);
      if (b.expect && b.expect !== stg) return J(req, { error: "تغيّرت حالة الخطة — حدّث الصفحة" }, 409);
      if (rv && rv.status === "pending" && stg !== "teacher") return J(req, { error: "على الخطة طلب تعديل — يعتمدها المعلم بعد التعديل أولاً" }, 409);
      const ok = stg === "teacher" ? isT : isF;
      if (!ok) return J(req, { error: stg === "teacher" ? "اعتماد المعلم أولاً" : (fr === "deputy" ? "الاعتماد النهائي لوكيل الشؤون التعليمية" : "الاعتماد النهائي لمدير المدرسة") }, 403);
      const own = stg === "teacher" ? (has(tok, "teacher") || has(tok, "supervisor_" + p)) : (has(tok, "principal") || has(tok, "deputy"));
      const ownReal = own && !(tok.r.includes("admin") && !tok.r.some((r) => (stg === "teacher" ? ["teacher", "supervisor_" + p] : ["principal", "deputy"]).includes(r)));
      const sig = ownReal ? await mySig(tok) : "";
      if (ownReal && !sig) return J(req, { error: "احفظ توقيعك أولاً من «✍️ توقيعي»", needSig: true }, 412);
      if (stg === "teacher") { x.teacher = stamp(tok, sig, ownReal, { stamp: await planHash(P[subj]) });
        delete x.supervisor; delete x.ack; if (rv && rv.status === "pending") await sPutJSON(`${p}/revisions/revision-${pin}.json`, { ...rv, status: "resolved", resolvedAt: new Date().toISOString() }); }
      else x.principal = stamp(tok, sig, ownReal, { role: fr });
      AP[key] = x; await sPutJSON("approvals.json", AP);
      return J(req, { ok: true, stage: stageOf(x), plan: { teacher: x.teacher || null, final: x.principal || null, ack: x.ack || null } });
    }
    case "capr_list": {
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      const I: any = (await sGetJSON(CAPR_IDX)) || {};
      return J(req, { items: Object.entries(I).map(([k, v]: [string, any]) => ({ prog: k.split(":")[0], pin: k.split(":")[1], ...v, stage: v.stage === "sup" || v.stage === "principal" ? "final" : v.stage })) });
    }
    // علامة «✅ أُرسل واتساب» بعد فتح رسالة بيانات الدخول (تُمسح تلقائياً عند إصدار كلمة/رمز جديد)
    case "wa_mark": {
      if (!tok || tok.t !== "s" || !tok.r.includes("admin")) return J(req, { error: "للدعم الفني فقط" }, 403);
      const acc = await loadAccounts(true); if (!acc) return J(req, { error: "لم يتم الإعداد" }, 404);
      const at = b.clear ? "" : new Date().toISOString(); let hit = 0;
      if (b.kind === "parent") { const pr = String(b.prog || ""), key = String(b.pin || ""); for (const v of Object.values(acc.parents)) if (v.program === pr && v.key === key) { if (at) v.waAt = at; else delete v.waAt; hit++; } }
      else { const st = acc.staff[String(b.u || "")]; if (st) { if (at) st.waAt = at; else delete st.waAt; hit++; } }
      if (!hit) return J(req, { error: "الحساب غير موجود" }, 404);
      await saveAccounts(acc); return J(req, { ok: true, at });
    }
    case "phones_from_school": {
      if (!tok || tok.t !== "s" || !tok.r.includes("admin")) return J(req, { error: "للدعم الفني فقط" }, 403);
      const acc = await loadAccounts(true); if (!acc) return J(req, { error: "تعذّر تحميل الحسابات" }, 500);
      const SP = await schoolPhones();
      const mask = (ph: string) => "•••••" + ph.slice(-4);
      const items: any[] = [];
      for (const [u, st] of Object.entries(acc.staff) as [string, any][]) {
        if (st.disabled) continue;
        const k = nameKey(st.name), pp = nameParts(st.name);
        let hit = SP.filter((x) => x.k === k), how = "exact";
        if (!hit.length) { hit = SP.filter((x) => x.p.f === pp.f && x.p.l === pp.l && pp.l); how = "first-last"; }
        const phones = Array.from(new Set(hit.map((x) => x.phone)));
        const cur = normPhone(st.phone);
        let status = !phones.length ? "none" : phones.length > 1 ? "ambiguous" : cur === phones[0] ? "same" : cur ? "differs" : "new";
        items.push({ u, name: st.name, school: hit[0] ? hit[0].name : "", how: phones.length ? how : "", masked: phones.length === 1 ? mask(phones[0]) : "", cur: cur ? mask(cur) : "", status, _ph: phones.length === 1 ? phones[0] : "" });
      }
      if (b.apply) {
        const pick = new Set((Array.isArray(b.pick) ? b.pick : []).map(String)); let n = 0;
        for (const it of items) if (it.status === "new" && pick.has(it.u)) { (acc.staff[it.u] as any).phone = it._ph; n++; }
        if (n) { await saveAccounts(acc); await logEvent(req, { k: "phones", u: tok.u, n }); }
        return J(req, { ok: true, saved: n });
      }
      return J(req, { found: SP.length, items: items.map(({ _ph, ...x }) => x) });
    }
    case "my_tasks": {
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      if (b.as && typeof b.as === "object" && tok.r.includes("admin")) {
        const acc = await loadAccounts(); const st = acc?.staff[String((b.as as any).u || "")];
        if (st) return J(req, await myTasks({ t: "s", u: String((b.as as any).u), n: st.name, r: (st.roles || []).filter((x: string) => x !== "admin"), pr: st.programs || [], exp: tok.exp }));
      }
      return J(req, await myTasks(tok));
    }
    // اعتماد جماعي بتوقيع واحد: كل عنصر يمر بنفس مسار الاعتماد الفردي وشروطه
    case "bulk_sign": {
      if (!tok || tok.t !== "s") return J(req, { error: "غير مصرح" }, 401);
      const items = (Array.isArray(b.items) ? b.items : []).slice(0, 150);
      if (!items.length) return J(req, { error: "اختر عنصراً واحداً على الأقل" }, 400);
      const real = tok.r.some((r) => ["teacher", "deputy", "principal"].includes(r) || r.startsWith("supervisor_"));
      if (real && !(await mySig(tok))) return J(req, { error: "احفظ توقيعك أولاً من «✍️ توقيعي»", needSig: true }, 412);
      const hd = new Headers({ "Content-Type": "application/json", "x-maak-token": req.headers.get("x-maak-token") || "" });
      const og = req.headers.get("origin"); if (og) hd.set("origin", og);
      const sub = async (body: any) => { const r = await handle(new Request(req.url, { method: "POST", headers: hd, body: JSON.stringify(body) })); let j: any = {}; try { j = await r.json(); } catch (_) { /* */ } return { ok: r.ok && !j.error, error: String(j.error || ""), j }; };
      const res: any[] = [], capF: any[] = [], capA: any[] = [];
      for (const it of items) {
        const t = String(it && it.t || ""), step = String(it && it.step || ""), prog = String(it && it.prog || ""), pin = String(it && it.pin || "");
        if (!(PROGRAMS as readonly string[]).includes(prog) || !pin) { res.push({ ...it, ok: false, error: "عنصر غير صالح" }); continue; }
        if (t === "capr") { (step === "ack" ? capA : capF).push({ prog, pin }); continue; }
        let r;
        if (t === "plan") r = await sub({ action: step === "ack" ? "iep_ack" : "iep_appr", prog, pin, subj: String(it.subj || ""), expect: step === "ack" ? undefined : step });
        else if (t === "rep") r = await sub({ action: "rep_appr", prog, pin, key: String(it.key || ""), decision: "approve" });
        else { res.push({ ...it, ok: false, error: "نوع غير معروف" }); continue; }
        res.push({ t, step, prog, pin, subj: it.subj, key: it.key, ok: r.ok, error: r.error });
      }
      for (const [L, act, step] of [[capF, "capr_final", "final"], [capA, "capr_ack", "ack"]] as [any[], string, string][]) {
        if (!L.length) continue;
        const r = await sub({ action: act, items: L }); const sk = new Set((r.j.skipped || []) as string[]);
        for (const x of L) res.push({ t: "capr", step, prog: x.prog, pin: x.pin, ok: r.ok && !sk.has(x.prog + ":" + x.pin), error: r.ok ? (sk.has(x.prog + ":" + x.pin) ? "تغيّرت حالة النماذج" : "") : r.error });
      }
      return J(req, { ok: true, done: res.filter((x) => x.ok).length, failed: res.filter((x) => !x.ok), results: res });
    }
    case "notifs": {
      if (!tok) return J(req, { error: "غير مسجّل" }, 401);
      // وضع الدعم الفني: تظهر تنبيهات الحساب المعروض لا تنبيهات مدير المنصة
      if (b.as && typeof b.as === "object" && tok.t === "s" && tok.r.includes("admin")) {
        const as: any = b.as;
        if (as.kind === "student" && (PROGRAMS as readonly string[]).includes(String(as.prog)) && as.pin) return J(req, { items: await notifItems({ t: "p", r: [], pr: [], pg: String(as.prog), k: String(as.pin), exp: tok.exp }) });
        const acc = await loadAccounts(); const st = acc?.staff[String(as.u || "")];
        if (st) return J(req, { items: await notifItems({ t: "s", u: String(as.u), n: st.name, r: (st.roles || []).filter((x: string) => x !== "admin"), pr: st.programs || [], exp: tok.exp }) });
      }
      return J(req, { items: await notifItems(tok) });
    }
    case "backup": {
      // نسخة احتياطية: يستدعيها GitHub أسبوعياً بمفتاح الخدمة، أو مدير المنصة من لوحة الدعم. تُكرَّر حتى remaining = 0
      const svc = req.headers.get("x-maak-service") || "";
      let bySvc = !!svc && !!SERVICE && safeEq(svc, SERVICE);
      if (!bySvc && svc.length > 30) { // مفتاح خدمة بصيغة أخرى: نتحقق منه عند Supabase نفسه (تفاصيل المخزن لا تُعطى إلا لمفتاح الخدمة)
        const chk = await fetch(`${SB_URL}/storage/v1/bucket/${BUCKET}`, { headers: { apikey: svc, Authorization: "Bearer " + svc } });
        bySvc = chk.ok;
      }
      if (!bySvc && !(tok && has(tok))) return J(req, { error: "غير مصرح" }, 403);
      const BK = "backups";
      await fetch(`${SB_URL}/storage/v1/bucket`, { method: "POST", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ id: BK, name: BK, public: false }) });
      const id = /^\d{4}-\d{2}-\d{2}_\d{4}$/.test(String(b.id || "")) ? String(b.id) : riyadhNow().toISOString().slice(0, 16).replace("T", "_").replace(":", "");
      const kind = bySvc ? "auto" : "manual";
      const src = (await listTree(BUCKET, "")).filter((x) => !x.path.startsWith("_secure/attempts/") && !x.path.startsWith("_secure/log/"));
      const have = new Set((await listTree(BK, id)).map((x) => x.path.slice(id.length + 1)));
      const todo = src.filter((x) => !have.has(x.path)), batch = todo.slice(0, 120), failed: string[] = [];
      for (let i = 0; i < batch.length; i += 8) await Promise.all(batch.slice(i, i + 8).map(async (x) => {
        const r = await fetch(`${SB_URL}/storage/v1/object/copy`, { method: "POST", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ bucketId: BUCKET, sourceKey: x.path, destinationBucket: BK, destinationKey: id + "/" + x.path }) });
        if (!r.ok && r.status !== 409) failed.push(x.path);
      }));
      const remaining = todo.length - batch.length + failed.length;
      if (!remaining) {
        const tables: Record<string, unknown> = {};
        for (const t of TABLES) { const r = await fetch(`${SB_URL}/rest/v1/${t}?select=*`, { headers: SH() }); if (r.ok) tables[t] = await r.json(); }
        const putBk = (p: string, o: unknown) => fetch(`${SB_URL}/storage/v1/object/${BK}/${id}/${p}`, { method: "POST", headers: { ...SH(), "Content-Type": "application/json", "x-upsert": "true" }, body: JSON.stringify(o) });
        await putBk("_tables.json", tables);
        await putBk("_info.json", { id, kind, files: src.length, at: new Date().toISOString(), by: bySvc ? "github" : tok?.u });
        const r = await fetch(`${SB_URL}/storage/v1/object/list/${BK}`, { method: "POST", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ prefix: "", limit: 1000, sortBy: { column: "name", order: "desc" } }) });
        const dirs: string[] = r.ok ? (await r.json()).filter((e: any) => e.id == null).map((e: any) => e.name).sort().reverse() : [];
        for (const old of dirs.slice(8)) { const fl = (await listTree(BK, old)).map((x) => x.path); for (let i = 0; i < fl.length; i += 500) await fetch(`${SB_URL}/storage/v1/object/${BK}`, { method: "DELETE", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: fl.slice(i, i + 500) }) }); }
      }
      return J(req, { id, kind, total: src.length, copied: batch.length - failed.length, remaining, failed: failed.slice(0, 5) });
    }
    case "backup_list": {
      if (!tok || !has(tok)) return J(req, { error: "هذا الإجراء لمدير المنصة فقط" }, 403);
      const r = await fetch(`${SB_URL}/storage/v1/object/list/backups`, { method: "POST", headers: { ...SH(), "Content-Type": "application/json" }, body: JSON.stringify({ prefix: "", limit: 100, sortBy: { column: "name", order: "desc" } }) });
      const dirs: string[] = r.ok ? (await r.json()).filter((e: any) => e.id == null).map((e: any) => e.name).sort().reverse() : [];
      const list = await Promise.all(dirs.map(async (d) => { const x = await fetch(`${SB_URL}/storage/v1/object/backups/${d}/_info.json`, { headers: SH() }); return x.ok ? await x.json() : { id: d, partial: true }; }));
      return J(req, { list });
    }
    case "backup_files": {
      if (!tok || !has(tok)) return J(req, { error: "هذا الإجراء لمدير المنصة فقط" }, 403);
      const id = String(b.id || ""); if (!/^\d{4}-\d{2}-\d{2}_\d{4}$/.test(id)) return J(req, { error: "نسخة غير صحيحة" }, 400);
      const q = String(b.q || "").trim();
      const files = (await listTree("backups", id)).map((x) => x.path.slice(id.length + 1)).filter((p) => !p.startsWith("_") && (!q || p.includes(q)));
      return J(req, { files: files.slice(0, 300), total: files.length });
    }
    case "backup_restore": {
      if (!tok || !has(tok)) return J(req, { error: "هذا الإجراء لمدير المنصة فقط" }, 403);
      const id = String(b.id || ""), path = cleanPath(b.path);
      if (!/^\d{4}-\d{2}-\d{2}_\d{4}$/.test(id) || path.startsWith("_secure/")) return J(req, { error: "طلب غير صحيح" }, 400);
      const g = await fetch(`${SB_URL}/storage/v1/object/backups/${id}/${encPath(path)}`, { headers: SH() });
      if (!g.ok) return J(req, { error: "الملف غير موجود في هذه النسخة" }, 404);
      const cur = await sGet(path);
      if (cur.ok) { const keep = await cur.arrayBuffer(); await sPut(`_secure/restored/${Date.now()}-${path.replace(/\//g, "__")}`, keep, cur.headers.get("content-type") || "application/octet-stream"); }
      await sPut(path, await g.arrayBuffer(), g.headers.get("content-type") || "application/octet-stream");
      await logEvent(req, { k: "s", u: tok.u, ok: true, why: "restore:" + path.slice(0, 80) });
      return J(req, { ok: true });
    }
    case "restore_legacy": {
      // للرجوع للنظام القديم فقط: يرجّع الرموز القديمة لملفات الإعداد مع الإبقاء على قائمة الطلاب الحالية
      if (!tok || !has(tok, "admin")) return J(req, { error: "غير مصرح" }, 403);
      const done: string[] = [];
      for (const f of ["admin-dumaj-config.json", "admin-yaseer-config.json", "supervisor-config.json"]) {
        const bk = await sGetJSON("_secure/legacy-backup/" + f); if (!bk) continue;
        const cur = (await sGetJSON(f)) || {};
        const merged: any = { ...cur };
        for (const k of ["pin", "adminPin", "password"]) if (k in bk) merged[k] = bk[k];
        await sPutJSON(f, merged); done.push(f);
      }
      return J(req, { restored: done });
    }
  }
  return J(req, { error: "إجراء غير معروف" }, 400);
}

Deno.serve(async (req) => {
  try { return await handle(req); }
  catch (e) {
    if (e instanceof HttpError) return J(req, { error: e.message }, e.status);
    console.error(e); return J(req, { error: "خطأ في الخادم" }, 500);
  }
});
