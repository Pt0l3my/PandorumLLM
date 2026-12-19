import json, re
# Builds the showcase page from what shot55.js (the Caching Guide) and cards55.js (the server cards) drew in the patch53
# panel: its header and nav, the User Guide tab and the Servers tab, made inert, with the panel's own CSS. Two views,
# picked by the nav's Server and User Guide buttons or the notes' links: #how, #llama, #basalt, #sn and #cards.
g = json.load(open("shots/drawn.json", encoding="utf-8"))
c = json.load(open("shots/cards.json", encoding="utf-8"))
css = open("panel53.css", encoding="utf-8").read()


def inert(h):
    h = re.sub(r'\s(on[a-z]+)="(?!showCacheGuide)[^"]*"', "", h)
    return re.sub(r'\sdata-act="(?!paramGuide)[^"]*"', "", h)


header = re.sub(r"<img[^>]*>", "", inert(g["header"]))
nav = inert(g["nav"]).replace('class="on"', 'class=""')
nav = nav.replace('id="nav-servers"', 'id="nav-servers" data-view="cards"').replace('id="nav-helper"', 'id="nav-helper" data-view="how"')
guide, cards = inert(g["tab"]), inert(c["tab"])

SWITCH = ('<div style="margin-top:10px;display:flex;gap:18px;flex-wrap:wrap">'
          '<a class="alloclink pagelink" href="#how">Caching Guide</a><a class="alloclink pagelink" href="#cards">Server cards</a></div>')
note_g = ('<div class="card" style="margin-bottom:14px;box-shadow:0 0 0 1px var(--warn)">'
          '<b style="font-size:1.05em;color:var(--warn)">Showcase - patch55 candidate, not built</b>'
          '<div class="hint" style="margin-top:6px;line-height:1.7">The User Guide\'s new <b>Caching Guide</b> sub-tab, drawn in the '
          'patch53 panel\'s own styles and guide blocks. Amber <span class="pill loading">proposed</span> marks name settings that are '
          'not on the cards yet. The figures quoted are llama.cpp\'s and Basalt\'s own defaults (llama.cpp b13487, Basalt 0.9.0); '
          'the example readouts are marked as examples. Blue [references] open the Sampler Guide in the panel; on this page only the '
          'guide\'s four tabs and the two links below respond.</div>' + SWITCH + '</div>')
note_c = ('<div class="card" style="margin:0 0 14px;box-shadow:0 0 0 1px var(--warn)">'
          '<b style="font-size:1.05em;color:var(--warn)">Showcase - the server cards with patch55\'s rows, not built</b>'
          '<div class="hint" style="margin-top:6px;line-height:1.7">The Servers page, drawn by the patch53 panel\'s own card code with '
          'the proposed rows added to its tables. An <b style="color:var(--warn)">amber bar</b> marks each new row:'
          '<br>&bull; <b>llama.cpp</b> - Prompt cache (MiB), Disk cache folder, size and minimum, and the server\'s Prompt sharing line '
          '(item 11); MoE cache fit (item 13).'
          '<br>&bull; <b>Basalt</b> - Idle conversations (s), Conversation cache (MiB), Conversation disk cache (MiB) (items 7 and 11); '
          'Reasoning wrap-up (item 7).'
          '<br><b>Dialogue</b> stands on the panel\'s default, Prompt cache 0: the disk rows are dimmed and say why on hover. '
          '<b>GM</b> has the RAM and disk caches on, and Unified KV cache at the engine\'s default, so its server says prompt sharing is off. '
          'The cards were drawn with no model chosen; the prompt-sharing lines (the server\'s own words at its start) and the folder '
          'are examples. Hover a Basalt row for its tip.</div>' + SWITCH + '</div>')

guide = guide.replace('<div id="ugpane-cache">', '<div id="ugpane-cache">' + note_g, 1).replace('<div id="tab-helper" style="display:none">', '<div id="tab-helper">')
assert note_g in guide
cards = re.sub(r'<div id="tab-servers"[^>]*>', '<div id="tab-servers" style="display:none">', cards, count=1)
cards = cards.replace('<div id="slots">', note_c + '<div id="slots">', 1)
assert note_c in cards

script = """<script>
{
  const tabs = ["how", "llama", "basalt", "sn"];
  const grid = function () {                       // the panel's own slotGridFit: 430 px cards, 14 px apart
    const host = document.getElementById("slots"), g = host && host.firstElementChild;
    if (!g) return;
    const n = g.children.length, w = host.clientWidth;
    if (w < 430) { g.style.gridTemplateColumns = "minmax(0, 1fr)"; return; }
    const cols = Math.max(1, Math.min(n, Math.floor((w + 14) / (430 + 14))));
    g.style.gridTemplateColumns = "repeat(" + cols + ", minmax(430px, 860px))";
  };
  window.showCacheGuide = function (s) {
    const cards = s === "cards";
    if (!cards && tabs.indexOf(s) < 0) s = "how";
    document.getElementById("tab-helper").style.display = cards ? "none" : "";
    document.getElementById("tab-servers").style.display = cards ? "" : "none";
    document.getElementById("nav-servers").classList.toggle("on", cards);
    document.getElementById("nav-helper").classList.toggle("on", !cards);
    if (cards) grid();
    else tabs.forEach(function (x) {
      const b = document.getElementById("cag-" + x), p = document.getElementById("cagpane-" + x);
      if (b) b.classList.toggle("on", x === s);
      if (p) p.style.display = x === s ? "" : "none";
    });
    try { if (location.hash !== "#" + s) history.replaceState(null, "", "#" + s); } catch (e) {}
  };
  document.querySelectorAll("nav [data-view]").forEach(function (b) {
    b.addEventListener("click", function () { showCacheGuide(b.getAttribute("data-view")); scrollTo(0, 0); });
  });
  const start = function () { showCacheGuide((location.hash || "#how").slice(1)); };
  addEventListener("hashchange", start);
  addEventListener("resize", grid);
  start();
}
</script>"""

html = ("<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
        "<title>Caching Guide showcase</title>\n"
        "<meta name=\"claude:search\" content=\"A showcase of a proposed Caching Guide page and updated server cards for a local AI control panel, "
        "drawn in the panel's dark style. It explains how llama.cpp and Basalt servers keep and reuse prompts - slots, RAM and disk caches, "
        "checkpoints and prompt sharing between slots - and shows the server cards with their new cache rows. Also called a prompt caching setup guide.\">\n"
        "<style>\n" + css +
        "\n:root{color-scheme:dark}\nbody{overflow-x:clip}\n"
         ".plab{overflow:clip;overflow-clip-margin:16px}.songlist{padding:6px 10px}\n"
        "#tab-servers .slotgrid{display:grid}\n"
        "@media (max-width:700px){header,nav{display:none}.wrap{display:block}#ugpane-cache table{display:block;overflow-x:auto}}\n"
        "@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n</style></head>\n<body>\n"
        + header + "\n<div class=\"wrap\">\n" + nav + "\n<main>\n" + guide + "\n" + cards + "\n</main>\n</div>\n" + script + "\n</body></html>\n")
open("art/index.html", "w", encoding="utf-8").write(html)
print(len(html), html.count("onclick="))
