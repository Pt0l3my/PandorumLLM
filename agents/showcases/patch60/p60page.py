import json, re, sys
# Builds the patch60 showcase page from what p60drive.js drew in the patch59 panel, with the panel's own CSS,
# header and nav. python3 -I p60page.py IN_JSON OUT_HTML
d = json.load(open(sys.argv[1], encoding="utf-8"))


def inert(h):
    h = re.sub(r'\s(on[a-z]+)="[^"]*"', "", h)
    return re.sub(r'\sdata-act="[^"]*"', "", h)


header = re.sub(r"<img[^>]*>", "", inert(d["header"]))
header = re.sub(r'(<span class="ver[^"]*" id="ver")[^>]*>', r"\1>", header)
nav = inert(d["nav"]).replace('class="on"', 'class=""')
VIEWS = [("runtimes", "Runtimes (items 6, 7, 8)"), ("notice", "Basalt start stopped (item 4, with 1-3 and 5)"), ("serverlist", "Server list (item 9)"), ("receipts", "Install receipts (item 10)"), ("labels", "Label backgrounds (item 11)")]
NOTES = {
    "runtimes": "Settings &rsaquo; Backend Engines &rsaquo; Runtimes. <b>Item 7:</b> the panel's Python shows only the Python it runs on - the older "
                "python.org Pythons and their Uninstall go. <b>Item 6:</b> llama.cpp's Python's update shows Hub &rsaquo; Converter's progress bar with Stop, "
                "repaints as installed at its end, and says what it runs on while it is still made from python.org's Python. <b>Item 8:</b> an environment "
                "on an older line than the lock's newest is offered Update.",
    "notice": "<b>Item 4:</b> a Basalt start stopped by Windows' cap on the RAM the GPUs page-lock - the card's notice, the Server Terminal line and the "
              "backup row's &ldquo;?&rdquo; say what capped it and what caps the copy. With it, the fleet terminal lines items 1, 2 and 3 change, and "
              "item 5's re-reads of a short RAM check.",
    "serverlist": "<b>Item 9:</b> a read-only list of the servers for a program on another PC - LLM Jobrunner - at /fleet.json on the panel's port. "
                  "A switch on Settings &rsaquo; Permissions &rsaquo; Remote Access, off by default; with it on, the PCs Remote Access lets in can read it.",
    "receipts": "<b>Item 10:</b> the panel keeps a receipt of each install it runs - where it came from, the checksum it matched, each file it put in place - "
                "and its logs say when an engine, a runtime or a Python changed since, or was not installed by it: a line per install in each session's "
                "panel.log, and a content check in every Log &rsaquo; Save archive. No buttons; no paths, names or addresses in what it writes.",
    "labels": "<b>Item 11:</b> a label that wraps keeps its box as before, and its background stops at the end of its text instead of running on "
              "to the end of the row - everywhere in the panel. Two ways to draw it, A and B. Drawn in a narrow card so the labels wrap.",
}
strip = '<div class="subtabs" style="margin:8px 0 0;flex-wrap:wrap">' + "".join(
    '<button class="p60tab" data-v="' + v + '">' + n + '</button>' for v, n in VIEWS) + '</div>'
note = ('<div class="card" style="margin:0 0 16px;box-shadow:0 0 0 1px var(--warn);max-width:920px">'
        '<b style="font-size:1.05em;color:var(--warn)">Showcase - patch60, not built</b>'
        '<div class="hint" style="margin-top:6px;line-height:1.7">Drawn by the patch59 panel\'s own helpers and styles. '
        '<b>Every figure is an example.</b> The controls are copies and do nothing.'
        + "".join('<div class="p60n" data-v="' + v + '"' + ("" if i == 0 else " hidden") + '>&bull; ' + NOTES[v] + '</div>' for i, (v, _n) in enumerate(VIEWS))
        + '</div>' + strip + '</div>')
views = ('<div class="p60v" data-v="runtimes">' + inert(d["__p1"]) + inert(d["__p2"]) + '</div>'
         + '<div class="p60v" data-v="notice" hidden>' + inert(d["__n1"]) + inert(d["__n2"]) + inert(d["__n3"]) + inert(d["__n4"]) + '</div>'
         + '<div class="p60v" data-v="serverlist" hidden>' + inert(d["__s1"]) + '</div>'
         + '<div class="p60v" data-v="receipts" hidden>' + inert(d["__q1"]) + '</div>'
         + '<div class="p60v" data-v="labels" hidden>' + inert(d["__f1"]) + '</div>')
script = """<script>
{
  const ids = ["runtimes", "notice", "serverlist", "receipts", "labels"];
  const show = function (v) {
    if (ids.indexOf(v) < 0) v = "runtimes";
    document.querySelectorAll(".p60v,.p60n").forEach(function (e) { e.hidden = e.getAttribute("data-v") !== v; });
    document.querySelectorAll(".p60tab").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-v") === v); });
    try { if (location.hash !== "#" + v) history.replaceState(null, "", "#" + v); } catch (e) {}
  };
  document.querySelectorAll(".p60tab").forEach(function (b) { b.addEventListener("click", function () { show(b.getAttribute("data-v")); }); });
  addEventListener("hashchange", function () { show(location.hash.slice(1)); });
  show(location.hash.slice(1));
}
</script>"""
extra = (":root{color-scheme:dark}\nbody{overflow-x:clip}\n.p60v > *{max-width:1100px}\n"
         ".p60pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;max-width:1100px!important}\n"
         ""
         ".p60term{white-space:pre-wrap!important;word-break:break-word}\n.srvtermbox{min-height:0!important;height:auto!important}\n"
         "@media (max-width:900px){.p60pair{grid-template-columns:1fr}}\n"
         "@media (max-width:700px){header,nav{display:none}.wrap{display:block}main{box-sizing:border-box;max-width:100vw;padding-left:max(12px,env(safe-area-inset-left,0px))!important;padding-right:max(12px,env(safe-area-inset-right,0px))!important}.p60pair{grid-template-columns:minmax(0,1fr)!important}.p60pair>div,.card{min-width:0}.hint code{word-break:break-all}.hft-row>.hft-lead+*{white-space:nowrap;position:static}main .row{flex-wrap:wrap!important}"
         ".p60term,.srvtermbox{white-space:pre-wrap!important;word-break:break-word}.instrow{flex-wrap:wrap}}\n"
         "@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n")
html = ("<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
        "<title>Patch60 showcase</title>\n"
        "<meta name=\"claude:search\" content=\"A showcase of proposed screens for a local AI control panel: the Python runtime fields with an install progress bar, "
        "a server start failure's notices and terminal lines, a read-only server list setting, install receipts and label backgrounds. Five tabs of dark panel mock-ups drawn with the panel's own styles.\">\n"
        "<style>\n" + d["css"] + "\n" + extra + "</style></head>\n<body>\n" + header + "\n<div class=\"wrap\">\n" + nav + "\n<main>\n" + note
        + '<div style="max-width:1100px">' + views + "</div>\n</main>\n</div>\n" + script + "\n</body></html>\n")
open(sys.argv[2], "w", encoding="utf-8").write(html)
print(len(html))
