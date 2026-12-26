import re, os, subprocess, json
D = os.path.dirname(os.path.abspath(__file__)); rd = lambda n: open(os.path.join(D, n), encoding="utf-8").read()
def css(page):
    P = page.replace("\r\n", "\n"); cut = lambda a, z: P[P.index(a):P.index(z, P.index(a))]
    lv = cut("  /* THE LIVE VIEW (v3.99 patch8, item 8)", "\n  @media (max-width:700px) { .lv-ln")
    i = P.index("  /* ONE TOOLTIP FOR THE WHOLE PANEL"); tip = P[i:P.index("\n", P.index("  .tip .tip-r {", i))]
    return (cut("  :root { --bg:#0d0e10;", "  @font-face { font-family:\"Plus Jakarta Sans\""), cut("  @font-face {\n    font-family: \"EmojiMatched\";", "  :root { color-scheme: dark;"), cut("  :root { --tipbg:", "\n") + "\n" + tip + "\n" + lv)
ROOTS = "lvOpen,lvTick,lvAct,tipPop,tipHtml,qmShowTip,qmTipClose,uiTipOver,uiTipMove,uiTipOut,tipHarvest"
B = {}
for v in ("15", "16"):
    subprocess.run(["node", os.path.join(D, "shake.js"), os.path.join(D, "page%s.html" % v), rd("stubs.txt").strip(), ROOTS, os.path.join(D, "core%s.js" % v)], check=True, stderr=subprocess.DEVNULL, env=dict(os.environ, NODE_PATH=os.environ.get("NODE_PATH", "")))
    base, emoji, lv = css(rd("page%s.html" % v)); B[v] = (lv, rd("stubs.js") + rd("core%s.js" % v) + rd("feed16.js"))
esc = lambda s: s.replace("</script", "<\\/script").replace("</style", "<\\/style")
out = rd("head.html") + rd("font.css") + emoji + base + rd("extra.css") + "</style>\n"
for v in B: out += '<style id="css%s" media="not all">' % v + B[v][0] + "</style>\n"
out += "</head><body>\n" + rd("body.html").replace("%%TABLE%%", rd("table.html")) + "<script>\n" + rd("host.js")
for v in B: out += "\nVERS[%s] = function (setTimeout, setInterval, requestAnimationFrame) {\n" % v + esc(B[v][1]) + "\n};"
out += "\nmount(16);\n</script>\n</body></html>\n"
open(os.path.join(D, "index.html"), "w", encoding="utf-8", newline="\n").write(out)
print(len(out), "left:", sorted(set(re.findall(r"/ho[m]e/[a-z]+[^\"'\\ <]*|19[2]\.168\.[0-9.]+|10\.[0-9]+\.[0-9]+\.[0-9]+", out)))[:5])
