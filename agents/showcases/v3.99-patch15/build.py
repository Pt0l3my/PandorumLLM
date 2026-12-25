import re, os
D = os.path.dirname(os.path.abspath(__file__)); rd = lambda n: open(os.path.join(D, n), encoding="utf-8").read()
P = rd("page.html").replace("\r\n", "\n"); cut = lambda a, z, i=0: P[P.index(a, i):P.index(z, P.index(a, i))]
lv = cut("  /* THE LIVE VIEW (v3.99 patch8, item 8)", "\n  @media (max-width:700px) { .lv-ln")
base = cut("  :root { --bg:#0d0e10;", "  @font-face { font-family:\"Plus Jakarta Sans\""); emoji = cut("  @font-face {\n    font-family: \"EmojiMatched\";", "  :root { color-scheme: dark;")
i = P.index("  .uitip { position:fixed;"); tip = P[P.index("  .uitip, #qm-pop { white-space:pre-line; }"):P.index("\n", P.index("  .uitip.on { opacity:1; }"))]
j = P.index("  #qm-pop { position:absolute;"); qm = P[j:P.index("}", j) + 1]
snug = cut("  :root { --ttlgap:10px; --snug:", "\n") + "\n"
css = rd("font.css") + emoji + base + snug + tip + "\n  .uitip { background:#161b24; }\n" + qm + "\n" + lv + "\n" + rd("extra.css")
js = rd("stubs.js") + rd("core.js") + rd("feed.js")
out = rd("page.head.html") + css + rd("body.html") + "<script>\n{\n" + js.replace("</script", "<\\/script") + "\n}\n</script></body></html>\n"
open(os.path.join(D, "index.html"), "w", encoding="utf-8", newline="\n").write(out); print(len(out), "left:", sorted(set(re.findall(r"/ho[m]e/[a-z]+[^\"'\\ <]*|19[2]\.168\.[0-9.]+|10\.[0-9]+\.[0-9]+\.[0-9]+", out)))[:5])
