import json, re, os, sys
# build.py <folder with page.html, seen.json, font.css, names.json> <the scratch panel's folder, as a pattern>
SRC = os.path.dirname(os.path.abspath(__file__)); D = sys.argv[1]; HERE = sys.argv[2]
NAMES = json.load(open(os.path.join(D, "names.json"), encoding="utf-8"))
rd = lambda n: open(os.path.join(SRC if n.startswith("src/") else D, n), encoding="utf-8", newline="").read()
page = rd("page.html").replace("\r\n", "\n"); d = json.loads(rd("seen.json"))
def clean(t):
    t = re.sub(HERE, "D:/PandorumLLM", t)
    for a, b in NAMES: t = t.replace(a, b)
    return t
s = json.loads(clean(d["GET /api/state"]["body"]))
s["cpu"] = {"name": "Sample 16-core CPU", "cores": 16, "threads": 32, "sig": "", "on": True, "ram": 65536}
for t in s["asr"]["tools"]:
    if t["fam"] == "sense_asr": t["files"] = [{"name": "sensevoice-small-q8_0.gguf", "bytes": 0, "sha": "", "here": True}]
s["elevated"] = True
s["settings"]["cornerNotices"] = False
rec = {}
for k, v in d.items():
    if k in ("GET /api/state", "GET /api/voice-line", "GET /api/logs", "POST /api/slot-logs"): continue
    try: rec[k] = json.loads(clean(v["body"]))
    except ValueError: pass
b = rec.get("GET /api/boot", {}); b["done"] = True; b.pop("needs", None); b["checks"] = []; b["ready"] = b.get("total", 8); rec["GET /api/boot"] = b; s["ready"] = b
for m in (rec.get("POST /api/tts-models") or {}).get("models", []): pass
print("boot:", {k: (v if not isinstance(v, (list, dict)) else "...") for k, v in b.items()})
scene = {}                                    # item 15's two pages: what a scratch panel answered them, by tool and act
for k, v in json.loads(rd("seen2.json")).items():
    q = json.loads(k[k.index("{"):]); scene[q["tool"] + " " + q["act"]] = json.loads(clean(v))
for v in scene.values(): v["cards"] = [c for c in v.get("cards") or [] if not c.get("error")]
rec["scene"] = scene
rec["GET /api/voice-lines"] = {"ver": "", "folder": True, "lines": []}
js = lambda o: json.dumps(o, ensure_ascii=False).replace("</", "<\\/")
mock = rd("src/mock.js").replace("__STATE__", js(s)).replace("__REC__", js(rec))
mark = "data:image/svg+xml;utf8," + "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 26 26'><rect width='26' height='26' rx='6' fill='%23b6ff1a'/></svg>"
page = re.sub(r"/icon\.ico(\?v=\d+)?", lambda m: mark, page)
page = page.replace('class="pmark" src="' + mark + '"', 'class="pmark" src="' + mark.replace("'", "%27") + '"')
page = re.sub(r"<title>[^<]*</title>", "<title>PandorumLLM patch9 drawing</title>", page, count=1)
a = page.index("/* THE LIVE VIEW (v3.99 patch8"); z = page.index("</style></head><body>")
page = page[:a] + re.sub(r"#lv(?=[ .{])", ":is(#lv, .lvp)", page[a:z]) + page[z:]
page = re.sub(r'  @font-face \{ font-family:"Plus Jakarta Sans";[^\n]*\n', "", page); page = page.replace("<style>", "<style>\n" + rd("font.css"), 1)
i = page.index("</style></head><body>"); page = page[:i] + rd("src/extra.css") + page[i:]
i = page.index("\n<script>\n"); page = page[:i] + "\n<script>\n" + mock + "\n</script>" + page[i:]
i = page.rindex("</body></html>"); page = page[:i] + "<script>\n" + rd("src/cpu.js") + rd("src/anim.js") + "</script>" + page[i:]
# item 13: the layout reckons with the area's own padding, 16 px a side in place of 10
for a, b, n in (('wide("prov") + 20', 'wide("prov") + 32', 1), ("w - 20", "w - 32", 2), ("(c - 1) * NET_STACK + 20)", "(c - 1) * NET_STACK + 32)", 1), ("(rows - 1) * NET_STACK + 16;", "(rows - 1) * NET_STACK + 32;", 1)):
    assert page.count(a) == n, a
    page = page.replace(a, b)
# item 14: a link's sphere stands on the border of what it links, the line of the border through its middle; a server's own ends on the edge of its providers' area
for a, b in (("ty: q.t - q.rim - NET_DOT, w: q.w, ink: ink[g] || own", "ty: q.t - q.rim + .5, w: q.w, ink: ink[g] || own"),
             ('if (d && (s.providers || []).length) drops.push({ from: to, end: "drop:" + s.id, ink: own, pts: [[q.x, q.b + q.rim], [q.x, d.t - NET_DOT]] });', rd("src/drops.js").rstrip("\n"))):
    assert page.count(a) == 1, a[:60]
    page = page.replace(a, b)
os.makedirs(os.path.join(D, "out"), exist_ok=True)
open(os.path.join(D, "out", "index.html"), "w", encoding="utf-8", newline="").write(page)
left = sorted(set(re.findall(r"/ho[m]e/[a-z]+[^\"'\\ <]*|192\.168\.[0-9.]+|10\.[0-9]+\.[0-9]+\.[0-9]+", page))); print(len(page), "left:", left[:10])
