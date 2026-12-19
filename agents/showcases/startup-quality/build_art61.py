import json, re
# Builds the items 22 and 26 showcase from what drive61.js drew in the patch54 panel, with the panel's header and nav.
d = json.load(open("shots/i2226.json", encoding="utf-8"))
css = open("panel54.css", encoding="utf-8").read()


def inert(h):
    h = re.sub(r'\s(on[a-z]+)="[^"]*"', "", h)
    return re.sub(r'\sdata-act="[^"]*"', "", h)


header = re.sub(r"<img[^>]*>", "", inert(d["header"]))
header = re.sub(r'(<span class="ver[^"]*" id="ver")[^>]*>', r"\1>", header)
nav = inert(d["nav"]).replace('class="on"', 'class=""').replace('id="nav-hub"', 'id="nav-hub" class="on"')
VIEWS = [("wait", "Item 22 - the waiting page"), ("quality", "Item 26 - Quality check")]
strip = '<div class="subtabs" style="margin:8px 0 0">' + "".join(
    '<button class="i2226tab" data-v="' + v + '">' + n + '</button>' for v, n in VIEWS) + '</div>'
note = ('<div class="card" style="margin:0 0 16px;box-shadow:0 0 0 1px var(--warn);max-width:900px">'
        '<b style="font-size:1.05em;color:var(--warn)">Showcase - patch55 items 22 and 26, not built</b>'
        '<div class="hint" style="margin-top:6px;line-height:1.7">Drawn by the patch54 panel\'s own helpers and styles. '
        '<b>Every figure is an example: nothing was measured.</b>'
        '<div class="i2226n" data-v="wait">&bull; <b>The waiting page.</b> At start, a live process named in <b>panel-run.json</b> (the same pid and '
        'start time) is the previous session. The new panel waits for it and never moves to another port because of it. A wait longer than 3 s is '
        'shown on this page: the new panel serves it on 127.0.0.1 at the next candidate port, and names that port in panel-port.txt, so the launcher '
        'and the .bat open it - the exe is unchanged. <b>End it now</b> ends that one process by its pid, after checking its start time again, with '
        'one line to confirm. Once 50607 is free, the panel binds it and this page moves there. Its three states are below.</div>'
        '<div class="i2226n" data-v="quality" hidden>&bull; <b>Quality check</b>, under a Basalt Build\'s Final Check in Hub &rsaquo; Converter &rsaquo; '
        'Basalt, runs <b>basalt-bench --quality</b> from the installed Basalt on a <b>reference</b> you pick - one built with vLLM from the BF16 '
        'checkpoint, as Basalt\'s docs/precision/quality-suite.md says; Basalt ships none and the panel installs nothing for it. <b>Smoke</b> (on) is '
        'Basalt\'s short slice. The result is Basalt\'s own json, as three readouts with their error bars, kept with the Build in Build History. Its '
        'card is held as a Build\'s is. Three states below: no reference, running, the result.</div></div>' + strip + '</div>')
cap = lambda t: '<div class="hint" style="margin:22px 0 8px;width:auto"><b>' + t + '</b></div>'
views = ('<div class="i2226v" data-v="wait">'
         + cap("1. Waiting - shown once the wait passes 3 s") + inert(d["__i22w"])
         + cap("2. End it now pressed - one line to confirm") + inert(d["__i22c"])
         + cap("3. The previous session closed - the page moves to 50607") + inert(d["__i22d"]) + '</div>'
         + '<div class="i2226v" data-v="quality" hidden>'
         + cap("1. No reference picked - the button waits, and says why") + '<div class="card set">' + inert(d["__i26n"]) + '</div>'
         + cap("2. Running") + '<div class="card set">' + inert(d["__i26r"]) + '</div>'
         + cap("3. The result") + '<div class="card set">' + inert(d["__i26q"]) + '</div></div>')
script = """<script>
{
  const show = function (v) {
    if (["wait", "quality"].indexOf(v) < 0) v = "wait";
    document.querySelectorAll(".i2226v,.i2226n").forEach(function (e) { e.hidden = e.getAttribute("data-v") !== v; });
    document.querySelectorAll(".i2226tab").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-v") === v); });
    try { if (location.hash !== "#" + v) history.replaceState(null, "", "#" + v); } catch (e) {}
  };
  document.querySelectorAll(".i2226tab").forEach(function (b) { b.addEventListener("click", function () { show(b.getAttribute("data-v")); }); });
  document.querySelectorAll(".sw input").forEach(function (i) { i.addEventListener("click", function (e) { e.stopPropagation(); }); });
  addEventListener("hashchange", function () { show(location.hash.slice(1)); });
  show(location.hash.slice(1));
}
</script>"""
extra = (":root{color-scheme:dark}\nbody{overflow-x:clip}\n.i2226v > div{max-width:900px}"
         "@media (max-width:700px){header,nav{display:none}.wrap{display:block}main .row{flex-wrap:wrap!important}"
         ".pw-body{padding:16px 8px}.pw-log{white-space:pre-wrap!important;word-break:break-all}.qc-figs .hbox{flex:1 1 100%}}\n"
         "@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n")
html = ("<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
        "<title>Start-up wait and Quality check showcase</title>\n"
        "<meta name=\"claude:search\" content=\"A showcase of two proposed screens for a local AI control panel: a start-up page that waits for the "
        "panel's previous session to close instead of moving to another port, and a quality check that scores a converted model pack against a reference.\">\n"
        "<style>\n" + css + "\n" + extra + "</style></head>\n<body>\n" + header + "\n<div class=\"wrap\">\n" + nav + "\n<main>\n" + note
        + '<div style="max-width:900px">' + views + "</div>\n</main>\n</div>\n" + script + "\n</body></html>\n")
open("art61/index.html", "w", encoding="utf-8").write(html)
print(len(html))
