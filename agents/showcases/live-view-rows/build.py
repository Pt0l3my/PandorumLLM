import json, re, sys
# build.py <folder with served.html, a scratch panel's page, and grab.json, its Live View as drawn with neutral records> <font.css>
d = json.load(open(sys.argv[1] + "/grab.json", encoding="utf-8")); f = d["feed"]
f = re.sub(r' (?:data-tip|aria-description|data-id|data-act|data-who|data-aid|data-k|tabindex|role|data-plug|data-pid)="[^"]*"', "", f); f = re.sub(r' id="lvf0" style="[^"]*"', "", f); f = f.replace(' class="spk"', "")
assert 'class="lv-feed' in f
src = open(sys.argv[1] + "/served.html", encoding="utf-8").read().replace("\r\n", "\n"); i = src.index("/* THE LIVE VIEW (v3.99 patch8"); lv = src[i:src.index("</style>", i)]; lv = lv[:lv.index("body.lvfullon #navfly")]
lv = lv.replace(".lv-rec[role=button] { cursor:pointer; }", "")
v = d["css"]; lv = re.sub(r"\.lv-rec\[role=\"?button\"?\] \{[^}]*\}\n?", "", lv)
v = "; ".join("%s:%s" % kv for kv in d["vars"].items())
p = open("page.html", encoding="utf-8").read()
for k, x in (("FONT", open(sys.argv[2], encoding="utf-8").read().strip()), ("VARS", v), ("LV", lv), ("HEIGHTS", open("heights.css", encoding="utf-8").read().strip()), ("TITLE", open("title.css", encoding="utf-8").read().strip()), ("FEED", f)): p = p.replace("@@%s@@" % k, x)
assert "@@" not in p; open("index.html", "w", encoding="utf-8").write(p)
