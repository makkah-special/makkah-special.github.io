import json, os, re, urllib.request, urllib.parse
U = "https://pyrxwqgapwjwhiskowhk.supabase.co"; K = os.environ["KEY"]
H = {"apikey": K, "Authorization": "Bearer " + K}
def get(p):
    try: return json.loads(urllib.request.urlopen(urllib.request.Request(U + p, headers=H), timeout=60).read())
    except Exception as e: return {"_err": str(e)}
def norm(s): return re.sub(r"[أإآ]", "ا", re.sub(r"\s+", " ", s or "")).strip()
out = {"matches": []}
for prog in ["yaseer", "dumaj"]:
    c = get(f"/storage/v1/object/reports/admin-{prog}-config.json")
    st = c.get("students") or [] if isinstance(c, dict) else []
    out[prog + "_n"] = len(st)
    for s in st:
        if "خليل" in norm(s.get("name")) or "اياد" in norm(s.get("name")):
            out["matches"].append({"prog": prog, "cfg": s, "data": get(f"/storage/v1/object/reports/{prog}/data/student-{s['pin']}.json")})
k = "yaseer_" + urllib.parse.quote("سعد سالم الزهراني", safe="")
rows = get(f"/rest/v1/teacher_portfolios?teacher_key=eq.{k}&select=data")
if isinstance(rows, list) and rows:
    d = rows[0]["data"] or {}
    out["portfolio"] = {"keys": list(d), "entries": [{x: e.get(x) for x in e if x != "attachments"} | {"att": [a.get("name") for a in e.get("attachments") or []]} for e in d.get("entries") or []]}
else: out["portfolio"] = rows
json.dump(out, open("out.json", "w"), ensure_ascii=False)
print("ok", len(out["matches"]))
