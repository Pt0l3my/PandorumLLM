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
VIEWS = [("runtimes", "Runtimes (items 6, 7, 8)"), ("notice", "Basalt start stopped (item 4, with 1-3 and 5)"), ("serverlist", "Server list (item 9)"), ("receipts", "Install receipts (item 10)"), ("labels", "Label backgrounds (item 11)"), ("network", "Live Network (item 12)"), ("convpy", "Basalt's Python on Converter (item 13)"), ("mxfp8", "Basalt Build (items 14, 15)")]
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
    "labels": "<b>Item 11:</b> a label that wraps stays exactly as it is - its text, spacing, colours and box - and its fill stops where its text ends "
              "instead of running on to the end of the row, everywhere in the panel. Drawn in a narrow card so the labels wrap.",
    "network": "<b>Item 12:</b> Live Network draws the servers and GPUs that exist and nothing else - no dashed &ldquo;no GPU&rdquo; box. "
               "A server with no GPU stands in the servers' band with no line to a GPU.",
    "convpy": "<b>Item 13:</b> on Hub &rsaquo; Converter &rsaquo; Basalt, Basalt's Python gets the controls its Runtimes field has - Install, Update, "
              "Rebuild - and its progress bar while it installs.",
    "mxfp8": "<b>Items 14 and 15:</b> the Build's &ldquo;Experts in MXFP8&rdquo; is one card in the Hub's filter-card style with three toggles - None, "
             "Layers, All - each turning the other two off; with Layers on, a click on a layer's Experts cell in the map makes it MXFP8 and a second "
             "click takes it back. Never typed. Below it, item 15: a file the index names beside the shards goes into the Build's view under a shard's name.",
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
         + '<div class="p60v" data-v="labels" hidden>' + inert(d["__f1"]) + '</div>'
         + '<div class="p60v" data-v="network" hidden>' + inert(d["__g1"]) + '</div>'
         + '<div class="p60v" data-v="convpy" hidden>' + inert(d["__c1"]) + '</div>'
         + '<div class="p60v" data-v="mxfp8" hidden>' + inert(d["__x1"]) + '</div>')
script = """<script>
// ITEM 11'S FITTER, as the panel would run it: a wrapped label's fill cut after its text's last line, nothing else changed
function labelFit(el) {
  el.style.clipPath = "";
  const r = el.getBoundingClientRect();
  if (!r.width) return;
  const rg = document.createRange();
  rg.selectNodeContents(el);
  const rs = Array.from(rg.getClientRects()).filter(function (x) { return x.width > 0 && x.height > 0; });
  if (rs.length < 2) return;
  const last = rs[rs.length - 1];
  const prev = rs.filter(function (x) { return x.top < last.top - 2; }).pop();
  if (!prev) return;                                        // one line: as it is
  const cs = getComputedStyle(el);
  const pr = parseFloat(cs.paddingRight) || 0, rad = Math.min(parseFloat(cs.borderTopRightRadius) || 0, 6);
  const W = r.width, H = r.height;
  const x = Math.min(W, last.right - r.left + pr), y = (prev.bottom + last.top) / 2 - r.top;
  if (x >= W - 2 * rad - 1) return;                         // the last line reaches the edge: nothing to cut
  const k = rad, f = function (n) { return n.toFixed(2); };
  el.style.clipPath = "path('M " + f(k) + " 0 H " + f(W - k) + " A " + k + " " + k + " 0 0 1 " + f(W) + " " + f(k)
    + " V " + f(y - k) + " A " + k + " " + k + " 0 0 1 " + f(W - k) + " " + f(y) + " H " + f(x + k)
    + " A " + k + " " + k + " 0 0 0 " + f(x) + " " + f(y + k) + " V " + f(H - k) + " A " + k + " " + k + " 0 0 1 " + f(x - k) + " " + f(H)
    + " H " + f(k) + " A " + k + " " + k + " 0 0 1 0 " + f(H - k) + " V " + f(k) + " A " + k + " " + k + " 0 0 1 " + f(k) + " 0 Z')";
}
{
  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(function (es) { es.forEach(function (e) { labelFit(e.target); }); }) : null;
  document.querySelectorAll(".p60fit .mandy").forEach(function (el) { if (ro) ro.observe(el); labelFit(el); });
}
{
  const ids = ["runtimes", "notice", "serverlist", "receipts", "labels", "network", "convpy", "mxfp8"];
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
         ".p60term{white-space:pre-wrap!important;word-break:break-word}\n.srvtermbox{min-height:0!important;height:auto!important}\n.bcvmap{overflow-x:auto;max-width:100%}\n"
         "@media (max-width:900px){.p60pair{grid-template-columns:1fr}}\n"
         "@media (max-width:700px){header,nav{display:none}.wrap{display:block}main{box-sizing:border-box;max-width:100vw;padding-left:max(12px,env(safe-area-inset-left,0px))!important;padding-right:max(12px,env(safe-area-inset-right,0px))!important}.p60pair{grid-template-columns:minmax(0,1fr)!important}.p60pair>div,.card{min-width:0}.hint code{word-break:break-all}.hft-row>.hft-lead+*{white-space:nowrap;position:static}.pgrid{grid-template-columns:minmax(0,1fr)!important}main .row{flex-wrap:wrap!important}"
         ".p60term,.srvtermbox{white-space:pre-wrap!important;word-break:break-word}.instrow{flex-wrap:wrap}}\n"
         "@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n")
html = ("<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
        "<title>Patch60 showcase</title>\n"
        "<meta name=\"claude:search\" content=\"A showcase of proposed screens for a local AI control panel: the Python runtime fields with an install progress bar, "
        "a server start failure's notices and terminal lines, a read-only server list setting, install receipts, label backgrounds, the Live Network graph and Basalt's Python on the converter page, and the MXFP8 layer picker. Eight tabs of dark panel mock-ups drawn with the panel's own styles.\">\n"
        "<style>\n" + d["css"] + "\n" + extra + "</style></head>\n<body>\n" + header + "\n<div class=\"wrap\">\n" + nav + "\n<main>\n" + note
        + '<div style="max-width:1100px">' + views + "</div>\n</main>\n</div>\n" + script + "\n</body></html>\n")
open(sys.argv[2], "w", encoding="utf-8").write(html)
print(len(html))
