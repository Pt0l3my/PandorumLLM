import json, re, sys
# Builds the patch62 showcase page from what p62drive.js drew in the patch61 panel, with the panel's own CSS, header and
# nav. python3 -I p62page.py IN_JSON OUT_HTML
d = json.load(open(sys.argv[1], encoding="utf-8"))


def inert(h):
    h = re.sub(r'\s(on[a-z]+)="[^"]*"', "", h)
    return re.sub(r'\sdata-act="[^"]*"', "", h)


header = re.sub(r"<img[^>]*>", "", inert(d["header"]))
header = re.sub(r'(<span class="ver[^"]*" id="ver")[^>]*>', r"\1>", header)
nav = inert(d["nav"]).replace('class="on"', 'class=""')
VIEWS = [("runtimes", "Verified and Install ID (items 1, 3, 4)"), ("verify", "Verify All, and when it runs (items 2-3)"),
         ("starts", "A start that finds a difference (item 2)"), ("basaltpy", "A Basalt's Python follows it (item 8)"),
         ("llpy", "llama.cpp's Python and its converter (items 9-10)"), ("remote", "Remote Access switches (item 11)"),
         ("errors", "Repeated faults in the Proxy Terminal (items 12-13)"),
         ("livenet", "Live Network before linking (item 14)"),
         ("termopts", "Audio Speed in Options; the menus (items 15-16)"),
         ("provoff", "Switched-off providers (item 17)"),
         ("release", "The release: fresh install, Start-up checks, Verify (items 18-21)")]
strip = '<div class="subtabs" style="margin:10px 0 0;flex-wrap:wrap">' + "".join(
    '<button class="p62tab" data-v="' + v + '">' + n + '</button>' for v, n in VIEWS) + '</div>'
note = ('<div class="card" style="margin:0 0 16px;border:1px solid var(--warn);max-width:920px">'
        '<b style="font-size:1.05em;color:var(--warn)">Showcase - patch62, not built</b>'
        '<div class="hint" style="margin-top:6px;line-height:1.7">Drawn by the patch61 panel\'s own field builders and styles. The Runtimes values are '
        'yours (your screenshots of 20:54 and 21:09); <b>every other figure is an example</b>. The controls are copies and do nothing; hover or click a label for its tooltip.'
        '<div style="margin-top:4px">&bull; <b>Item 1 - verified:</b> every file of an engine, Python or tool byte for byte the release the panel would '
        'install, that release checked against its publisher\'s SHA-256 - GitHub\'s for the engines, the CUDA runtime and PowerShell; python-build-standalone\'s '
        'for the engines\' Pythons; the panel\'s lock for their packages; python.org\'s installer, as winget installs it, for the panel\'s Python.</div>'
        '<div style="margin-top:4px">&bull; <b>Item 2 - automatic:</b> at every install or update, at every panel start, and at every server or tool start for '
        'what it runs. A difference is warned, and the start goes on.</div>'
        '<div style="margin-top:4px">&bull; <b>Item 3 - Verify All</b> beside each Backend Engines subtab\'s title, next to Check for updates (item 7: Check Now renamed).</div>'
        '<div style="margin-top:4px">&bull; <b>Item 4 - Install ID:</b> &#9989; or N/A, beside the verified label, as extra information - &#9989; once an install or '
        'update through the panel gives one; an update or reinstall of llama.cpp\'s and Basalt\'s Python fetches the Python again too, so the whole install has it.</div>'
        '<div style="margin-top:4px">&bull; <b>Item 6 - no "?" inside a label</b>, anywhere in the panel: a label with an explanation shows it on '
        'hover, and a click keeps it open.</div>'
        '<div style="margin-top:4px">&bull; <b>Item 8 - a Basalt build\'s Python follows it:</b> installed with the build, and at each update of the build the '
        'newest Python that works with its pins, and its packages, updated in the same run.</div>'
        '<div style="margin-top:4px">&bull; <b>Items 9-10 - llama.cpp\'s Python</b> on the Converter page alone, and brought by its converter: '
        'installed with it, and at each converter update checked against llama.cpp\'s own requirements and the newest Python, in the same run.</div>'
        '<div style="margin-top:4px">&bull; <b>Item 11 - Permissions › Remote Access:</b> one switch beside each title in place of On and Off, its state in one word: On (green) or Off (grey).</div>'
        '<div style="margin-top:4px">&bull; <b>Items 12-13 - the Proxy Terminal:</b> another program\'s empty probe keeps its card, not in the fault\'s red; '
        'the same answer from the same server again is folded into the first, with its count and last time.</div>'
        '<div style="margin-top:4px">&bull; <b>Item 14 - Live Network before anything is linked:</b> each kind in its own row, centred, one '
        'under the other - the GPUs, the servers, the providers.</div>'
        '<div style="margin-top:4px">&bull; <b>Items 15-16 - the terminals\' menus:</b> Audio Speed: On/Off in Options, on by default, its tag in the realtime '
        'figure\'s ink; Options in two rows, never past the menu\'s edge; Providers in four columns.</div>'
        '<div style="margin-top:4px">&bull; <b>Item 17 - switched-off providers:</b> the test providers arrive off; on Live Network an off provider on '
        'no server is not drawn, and one on a server stays on it, greyed.</div>'
        '<div style="margin-top:4px">&bull; <b>Items 18-22 - the public release, v3.99 Beta:</b> a fresh install that brings v3.97 Beta\'s settings; the Start-up checks '
        'installing llama.cpp for the cards found; Verify the last stage of every updater; the README for newcomers.</div></div>'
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
  const ids = ["runtimes", "verify", "starts", "basaltpy", "llpy", "remote", "errors", "livenet", "termopts", "provoff", "release"];
  const show = function (v) {
    if (ids.indexOf(v) < 0) v = "runtimes";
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
extra = (":root{color-scheme:dark}\nbody{overflow-x:clip}\n.p62v > *{max-width:1240px}\n.p62v .mandy[data-tip],.p62tip{cursor:help}\n"
         ".p62fit{max-width:100%;overflow:hidden}\n#qm-pop{position:absolute;z-index:50;padding:8px 11px;line-height:1.5}\n"
         "@media (max-width:700px){header,nav{display:none}.wrap{display:block}main{box-sizing:border-box;max-width:100vw;"
         "padding-left:max(12px,env(safe-area-inset-left,0px))!important;padding-right:max(12px,env(safe-area-inset-right,0px))!important}"
         ".card{min-width:0}}\n"
         "@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n")
html = ("<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
        "<title>Patch62 showcase</title>\n"
        "<meta name=\"claude:search\" content=\"A showcase of a proposed verifier for a local AI control panel: each engine, Python and tool matched byte "
        "for byte against the release the panel would install, verified and install ID labels, a Verify button on each settings page, and "
        "start-up warnings. Dark panel mock-ups drawn with the panel's own styles.\">\n"
        "<style>\n" + d["css"] + "\n" + extra + "</style></head>\n<body>\n" + header + "\n<div class=\"wrap\">\n" + nav + "\n<main>\n" + note
        + '<div class="p62v" data-v="runtimes" style="max-width:1240px">' + inert(d["__r1"]) + "</div>"
        + '<div class="p62v" data-v="verify" style="max-width:1240px" hidden>' + inert(d["__v1"]) + "</div>"
        + '<div class="p62v" data-v="starts" style="max-width:1240px" hidden>' + inert(d["__s1"]) + "</div>"
        + '<div class="p62v" data-v="basaltpy" style="max-width:1240px" hidden>' + inert(d["__b1"]) + "</div>"
        + '<div class="p62v" data-v="llpy" style="max-width:1240px" hidden>' + inert(d["__c1"]) + "</div>"
        + '<div class="p62v" data-v="remote" style="max-width:1240px" hidden>' + inert(d["__m1"]) + "</div>"
        + '<div class="p62v" data-v="errors" style="max-width:1240px" hidden>' + inert(d["__e1"]) + "</div>"
        + '<div class="p62v" data-v="livenet" style="max-width:1240px" hidden>' + inert(d["__n1"]) + "</div>"
        + '<div class="p62v" data-v="termopts" style="max-width:1240px" hidden>' + inert(d["__o1"]) + "</div>"
        + '<div class="p62v" data-v="provoff" style="max-width:1240px" hidden>' + inert(d["__p1"]) + "</div>"
        + '<div class="p62v" data-v="release" style="max-width:1240px" hidden>' + inert(d["__q1"]) + "</div>\n</main>\n</div>\n" + script + "\n</body></html>\n")
open(sys.argv[2], "w", encoding="utf-8").write(html)
print(len(html))
