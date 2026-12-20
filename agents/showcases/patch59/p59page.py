import json, re, sys
# Builds the patch59 showcase page from what p59drive.js drew in the patch58 hotfix1 panel, with the panel's own CSS,
# header and nav. python3 -I p59page.py IN_JSON OUT_HTML
d = json.load(open(sys.argv[1], encoding="utf-8"))


def inert(h):
    h = re.sub(r'\s(on[a-z]+)="[^"]*"', "", h)
    return re.sub(r'\sdata-act="[^"]*"', "", h)


header = re.sub(r"<img[^>]*>", "", inert(d["header"]))
header = re.sub(r'(<span class="ver[^"]*" id="ver")[^>]*>', r"\1>", header)
nav = inert(d["nav"]).replace('class="on"', 'class=""')
VIEWS = [("build", "Basalt Build (items 1-3)"), ("runtimes", "Runtimes and Uninstall (items 4, 18)"),
         ("allocator", "Allocator rows (item 8)"), ("launch", "Launching Basalt (items 6, 14-17)"),
         ("terminal", "Terminal lines (items 10, 11, 13)")]
NOTES = {
    "build": "Hub &rsaquo; Converter &rsaquo; Basalt &rsaquo; Build, for a Qwen4 35B A3B checkpoint. <b>Item 1:</b> the rows start as Basalt's "
             "published pack - the n-gram table IQ4_NL, the dense projections as int8 rows (a new choice in one Dense projections menu), the head as "
             "int8 rows - and the &ldquo;?&rdquo; beside 1 &middot; Quant says so. <b>Item 2:</b> the n-gram table's sizes come from the checkpoint "
             "(~9.6 GiB here, not 24). <b>Item 3:</b> Basalt's published layout, on by default, runs two more convert.py passes after the Build.",
    "runtimes": "Settings &rsaquo; Backend Engines &rsaquo; Runtimes. <b>Item 4:</b> the panel's Python and llama.cpp's Python as two fields - "
                "the converter's packages under llama.cpp's own Python, none under the panel's. <b>Item 18:</b> Uninstall beside Install / Update for "
                "llama.cpp, audio.cpp, llama.cpp's Python, the CUDA 13 runtime and a panel Python line no longer in use - never the one the panel runs on.",
    "allocator": "A Basalt server's allocator report on its card. <b>Item 8:</b> today's rows, then proposed - &ldquo;Experts (backup) in RAM&rdquo; "
                 "with what the copy is for, the image encoder's pinned RAM as a row, and &ldquo;In shared memory &middot; page-locked RAM&rdquo;. "
                 "Hover a row's name for its tip.",
    "launch": "<b>Item 15:</b> the card's warning under Per-layer embeddings set to RAM. <b>Item 16:</b> the one question before a start stops a "
              "llama.cpp server on the Basalt server's card. <b>Items 6, 14 and 17:</b> the fleet terminal of a Launch All - Basalt first and alone, "
              "the RAM check before each Basalt start, and a wait that ends on the server's own state, with no timer.",
    "terminal": "<b>Item 10:</b> a queued row's own time in the Proxy terminal. <b>Item 11:</b> a pack switch says what it changed. "
                "<b>Item 13:</b> a server's notices leave its card once it serves; the Server Terminal keeps them.",
}
strip = '<div class="subtabs" style="margin:8px 0 0;flex-wrap:wrap">' + "".join(
    '<button class="p59tab" data-v="' + v + '">' + n + '</button>' for v, n in VIEWS) + '</div>'
note = ('<div class="card" style="margin:0 0 16px;box-shadow:0 0 0 1px var(--warn);max-width:920px">'
        '<b style="font-size:1.05em;color:var(--warn)">Showcase - patch59, not built</b>'
        '<div class="hint" style="margin-top:6px;line-height:1.7">Drawn by the patch58 hotfix1 panel\'s own helpers and styles. '
        '<b>Every figure is an example.</b> The controls are copies and do nothing.'
        + "".join('<div class="p59n" data-v="' + v + '"' + ("" if i == 0 else " hidden") + '>&bull; ' + NOTES[v] + '</div>' for i, (v, _n) in enumerate(VIEWS))
        + '</div>' + strip + '</div>')
cap = lambda t: '<div class="p59cap"><b>' + t + '</b></div>'
card = lambda h: '<div class="card set">' + inert(h) + '</div>'
views = ('<div class="p59v" data-v="build">' + card(d["__b1"] + d["__b2"]) + cap("Build pack pressed - step 2 of 3") + card(d["__b3"]) + '</div>'
         + '<div class="p59v" data-v="runtimes" hidden>' + inert(d["__r1"]) + cap("Uninstall on the other engine fields - the same button") + inert(d["__r2"])
         + cap("Uninstall pressed - one question, with what goes and its size") + inert(d["__r3"]) + '</div>'
         + '<div class="p59v" data-v="allocator" hidden><div class="p59pair"><div>' + cap("Today") + '<div class="p59was">' + inert(d["__a1"]) + '</div></div>'
         + '<div>' + cap("Proposed") + inert(d["__a2"]) + '</div></div></div>'
         + '<div class="p59v" data-v="launch" hidden>' + cap("Item 15 - a Basalt card, Per-layer embeddings set to RAM") + card(d["__l1"])
         + cap("Item 16 - a Basalt card's Start with a llama.cpp server running on its card") + inert(d["__l2"])
         + cap("Items 6, 14 and 17 - the fleet terminal of a Launch All on the 32 GB PC") + inert(d["__l3"]) + '</div>'
         + '<div class="p59v" data-v="terminal" hidden>' + inert(d["__t1"]) + '</div>')
script = """<script>
{
  const ids = ["build", "runtimes", "allocator", "launch", "terminal"];
  const show = function (v) {
    if (ids.indexOf(v) < 0) v = "build";
    document.querySelectorAll(".p59v,.p59n").forEach(function (e) { e.hidden = e.getAttribute("data-v") !== v; });
    document.querySelectorAll(".p59tab").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-v") === v); });
    try { if (location.hash !== "#" + v) history.replaceState(null, "", "#" + v); } catch (e) {}
  };
  document.querySelectorAll(".p59tab").forEach(function (b) { b.addEventListener("click", function () { show(b.getAttribute("data-v")); }); });
  addEventListener("hashchange", function () { show(location.hash.slice(1)); });
  show(location.hash.slice(1));
}
</script>"""
extra = (":root{color-scheme:dark}\nbody{overflow-x:clip}\n.p59v > *{max-width:920px}\n"
         ".p59pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;max-width:1100px!important}\n"
         ".p59pair .vramline{max-width:none}\n"
         ".bcvmap{overflow-x:auto;max-width:100%}\n.p59term{white-space:pre-wrap!important;word-break:break-word}\n"
         "@media (max-width:900px){.p59pair{grid-template-columns:1fr}}\n"
         "@media (max-width:700px){header,nav{display:none}.wrap{display:block}main .row{flex-wrap:wrap!important}"
         ".p59term{white-space:pre-wrap!important;word-break:break-word}.instrow{flex-wrap:wrap}}\n"
         "@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n")
html = ("<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
        "<title>Patch59 showcase</title>\n"
        "<meta name=\"claude:search\" content=\"A showcase of proposed screens for a local AI control panel: a model converter's build settings, "
        "runtime and uninstall fields, a GPU memory report, launch-order messages and terminal lines. Five tabs, each a set of dark panel mock-ups "
        "drawn with the panel's own styles.\">\n"
        "<style>\n" + d["css"] + "\n" + extra + "</style></head>\n<body>\n" + header + "\n<div class=\"wrap\">\n" + nav + "\n<main>\n" + note
        + '<div style="max-width:1100px">' + views + "</div>\n</main>\n</div>\n" + script + "\n</body></html>\n")
open(sys.argv[2], "w", encoding="utf-8").write(html)
print(len(html))
