import re, os
D = os.path.dirname(os.path.abspath(__file__)); rd = lambda n: open(os.path.join(D, n), encoding="utf-8").read()
P = rd("page.html").replace("\r\n", "\n"); cut = lambda a, z, i=0: P[P.index(a, i):P.index(z, P.index(a, i))]
lv = cut("  /* THE LIVE VIEW (v3.99 patch8, item 8)", "\n  @media (max-width:700px) { .lv-ln")
base = cut("  :root { --bg:#0d0e10;", "  @font-face { font-family:\"Plus Jakarta Sans\""); emoji = cut("  @font-face {\n    font-family: \"EmojiMatched\";", "  :root { color-scheme: dark;")
i = P.index("  /* ONE TOOLTIP FOR THE WHOLE PANEL"); tip = P[i:P.index("\n", P.index("  .tip .tip-r {", i))]
snug = cut("  :root { --tipbg:", "\n") + "\n"
# the card's own rules: every one of the page's that names a part of it
def rules(t, keys):
    out, i = [], 0
    t = re.sub(r"/\*.*?\*/", "", t, flags=re.S)
    while True:
        a = t.find("{", i)
        if a < 0: return "\n".join(out)
        d, z = 1, a + 1
        while d and z < len(t): d += {"{": 1, "}": -1}.get(t[z], 0); z += 1
        sel = t[i:a].strip()
        if (sel == ".lvp" or any(k in sel for k in keys)) and "html." not in sel: out.append("  " + sel + " " + t[a:z])
        i = z
card = rules(P[P.index("<style"):P.index("</style>")].split(">", 1)[1], (".tanim", ".sw", ".qmtip", "tanimDue", ".lvagrid", ".lvasl", ".lvp ", ".lvp:", ".lvp>", "#lvanim"))          # lvacard
css = rd("font.css") + emoji + base + snug + tip + "\n" + lv + "\n" + card + "\n" + rd("extra.css")
js = rd("stubs.js") + rd("core.js").replace('curTab !== "settings" || curSetSub !== "custom"', "!window.__card") + rd("feed.js")
out = rd("page.head.html") + css + rd("body.html") + "<script>\n{\n" + js.replace("</script", "<\\/script") + "\n}\n</script></body></html>\n"
open(os.path.join(D, "index.html"), "w", encoding="utf-8", newline="\n").write(out); print(len(out), "left:", sorted(set(re.findall(r"/ho[m]e/[a-z]+[^\"'\\ <]*|19[2]\.168\.[0-9.]+|10\.[0-9]+\.[0-9]+\.[0-9]+", out)))[:5])
