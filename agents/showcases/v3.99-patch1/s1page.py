import json, re, sys
# Builds the v3.99 patch1 showcase page from what s1drive.js drew in the v3.99 panel, with the panel's own CSS, header and
# nav. python3 -I s1page.py IN_JSON OUT_HTML
d = json.load(open(sys.argv[1], encoding="utf-8"))


def inert(h):
    h = re.sub(r'\s(on[a-z]+)="[^"]*"', "", h)
    return re.sub(r'\sdata-act="[^"]*"', "", h)


header = re.sub(r"<img[^>]*>", "", inert(d["header"]))
header = re.sub(r'(<span class="ver[^"]*" id="ver")[^>]*>', r"\1>", header)
nav = inert(d["nav"]).replace('class="on"', 'class=""')
VIEWS = [("startup", "The start-up screen (items 1-5)"), ("update", "Your v3.97 settings, by the update (item 6)")]
strip = '<div class="subtabs" style="margin:10px 0 0;flex-wrap:wrap">' + "".join(
    '<button class="p62tab" data-v="' + v + '">' + n + '</button>' for v, n in VIEWS) + '</div>'
note = ('<div class="card" style="margin:0 0 16px;border:1px solid var(--warn);max-width:920px">'
        '<b style="font-size:1.05em;color:var(--warn)">Showcase - v3.99 patch1, not built</b>'
        '<div class="hint" style="margin-top:6px;line-height:1.7">Drawn by the v3.99 panel\'s own builders and styles. The cards are the ones the patch62 '
        'showcase drew for your PC; <b>every other figure, path and name is an example</b>. The controls are copies and do nothing.'
        '<div style="margin-top:4px">&bull; <b>Items 1-2 - the start-up screen holds the Start-up checks:</b> what this install lacks to run - PowerShell 7, '
        'llama.cpp for the cards found, a port taken - each a field under the steps, before the panel opens; an install runs there, its bar in its field.</div>'
        '<div style="margin-top:4px">&bull; <b>The rule:</b> whether the install has what it needs to run, not whether a newer release is out - any llama.cpp '
        'build and any PowerShell 7.x are accepted. Python is the launcher\'s, before the panel; audio.cpp is not checked here.</div>'
        '<div style="margin-top:4px">&bull; <b>Item 3 - every start:</b> a llama.cpp or PowerShell 7 deleted since is caught on the same screen.</div>'
        '<div style="margin-top:4px">&bull; <b>Items 4-5:</b> no Start-up checks pop-up after launch; the welcome after the start-up screen.</div>'
        '<div style="margin-top:4px">&bull; <b>Item 6 - v3.97 Beta\'s settings by the update:</b> carried over at the new panel\'s first start, a step of its '
        'start-up screen with its report; no offer, no question.</div></div>'
        + strip + '</div>')
script = """<script>
// a label's tooltip: the panel's hover card (#qm-pop) on hover, pinned by a click on the label - a click elsewhere closes it
{
  let pop = null, at = null, pinned = false;
  const hide = function () { if (pop) { pop.remove(); pop = null; at = null; pinned = false; } };
  const open = function (el) {
    hide();
    at = el;
    pop = document.createElement("div");
    pop.id = "qm-pop";
    pop.style.whiteSpace = "pre-line";
    pop.textContent = el.getAttribute("data-tip");
    document.body.appendChild(pop);
    pop.style.maxWidth = "560px";
    const r = el.getBoundingClientRect();
    pop.style.left = Math.max(8, Math.min(window.innerWidth - pop.offsetWidth - 8, r.left - 12)) + "px";
    pop.style.top = (r.bottom + 8 + window.scrollY) + "px";
  };
  document.querySelectorAll("[title]").forEach(function (el) { el.setAttribute("data-tip", el.getAttribute("title")); el.removeAttribute("title"); });
  document.addEventListener("mouseover", function (e) {
    const el = e.target.closest ? e.target.closest("[data-tip]") : null;
    if (!el || el === at || pinned) return;
    open(el);
  });
  document.addEventListener("mouseout", function (e) {
    const el = e.target.closest ? e.target.closest("[data-tip]") : null;
    if (!pinned && el && el === at && !(e.relatedTarget && el.contains(e.relatedTarget))) hide();
  });
  document.addEventListener("click", function (e) {
    const el = e.target.closest ? e.target.closest("[data-tip]") : null;
    if (el) { if (at !== el) open(el); pinned = true; e.preventDefault(); return; }
    if (pop && !(e.target.closest && e.target.closest("#qm-pop"))) hide();
  });
  addEventListener("scroll", function () { if (!pinned) hide(); }, { passive: true });
}
// a report part's heading: a click swaps its folded and unfolded drawing
document.addEventListener("click", function (e) {
  const b = e.target.closest ? e.target.closest(".s1fh") : null;
  if (!b) return;
  b.closest(".s1fold").querySelectorAll(":scope > div").forEach(function (d) { d.hidden = !d.hidden; });
});
// a wide drawing fitted to the page's width: drawn at its own width, zoomed down to the space it has
window.__p62fit = function () {
  // a menu's switches: the most columns, up to five, that fit inside the menu's terminal - never past its edge
  document.querySelectorAll(".p62fitgrid").forEach(function (g) {
    const panel = g.closest(".topanel"), room = panel && panel.parentElement;
    if (!room || !room.clientWidth) return;
    const cs = getComputedStyle(panel), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
    for (let n = 5; n >= 2; n--) {
      g.style.gridTemplateColumns = "repeat(" + n + ", max-content)";
      if (g.scrollWidth + pad <= room.clientWidth) break;
    }
  });
  document.querySelectorAll(".p62fit").forEach(function (o) {
    const i = o.firstElementChild;
    if (!i || !o.clientWidth) return;
    i.style.zoom = "";
    i.style.zoom = String(Math.min(1, o.clientWidth / i.scrollWidth));
  });
};
addEventListener("resize", function () { window.__p62fit(); });
{
  const ids = ["startup", "update"];
  const show = function (v) {
    if (ids.indexOf(v) < 0) v = "startup";
    document.querySelectorAll(".p62v").forEach(function (e) { e.hidden = e.getAttribute("data-v") !== v; });
    document.querySelectorAll(".p62tab").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-v") === v); });
    try { if (location.hash !== "#" + v) history.replaceState(null, "", "#" + v); } catch (e) {}
    window.__p62fit();
  };
  document.querySelectorAll(".p62tab").forEach(function (b) { b.addEventListener("click", function () { show(b.getAttribute("data-v")); }); });
  addEventListener("hashchange", function () { show(location.hash.slice(1)); });
  show(location.hash.slice(1));
}
</script>"""
extra = (":root{color-scheme:dark}\nbody{overflow-x:clip}\n.p62v > *{max-width:1240px}\n.p62v .mandy[data-tip]{cursor:help}\n"
         "#qm-pop{position:absolute;z-index:50;padding:8px 11px;line-height:1.5}\n"
         "[hidden]{display:none!important}\n"
         "@media (max-width:700px){header,nav{display:none}.wrap{display:block}main{box-sizing:border-box;max-width:100vw;"
         "padding-left:max(12px,env(safe-area-inset-left,0px))!important;padding-right:max(12px,env(safe-area-inset-right,0px))!important}"
         ".card{min-width:0}.s1screen{padding:16px 8px}}\n"
         "@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n")
html = ("<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
        "<title>v3.99 patch1 showcase</title>\n"
        "<style>\n" + d["css"] + "\n" + extra + "</style></head>\n<body>\n" + header + "\n<div class=\"wrap\">\n" + nav + "\n<main>\n" + note
        + '<div class="p62v" data-v="startup" style="max-width:1240px">' + inert(d["__a1"]) + "</div>"
        + '<div class="p62v" data-v="update" style="max-width:1240px" hidden>' + inert(d["__b1"]) + "</div>\n</main>\n</div>\n" + script + "\n</body></html>\n")
open(sys.argv[2], "w", encoding="utf-8").write(html)
print(len(html))
