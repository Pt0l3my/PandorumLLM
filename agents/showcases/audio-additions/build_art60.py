import json, re
# Builds the items 4-6 showcase from what drive60.js drew in the patch53 panel, with the panel's header and nav.
d = json.load(open("shots/i456.json", encoding="utf-8"))
t = json.load(open("shots/ttsp.json", encoding="utf-8"))
css = open("panel53.css", encoding="utf-8").read()


def inert(h):
    h = re.sub(r'\s(on[a-z]+)="[^"]*"', "", h)
    return re.sub(r'\sdata-act="[^"]*"', "", h)


header = re.sub(r"<img[^>]*>", "", inert(t["header"]))
header = re.sub(r'(<span class="ver[^"]*" id="ver")[^>]*>', r"\1>", header)
nav = inert(t["nav"]).replace('class="on"', 'class=""').replace('id="nav-audio"', 'id="nav-audio" class="on"')
VIEWS = [("ace", "Item 4 - ACE Music"), ("sidon", "Item 5 - Two voices"), ("check", "Item 6 - Voice check")]
strip = '<div class="subtabs" style="margin:8px 0 0">' + "".join(
    '<button class="i456tab" data-v="' + v + '">' + n + '</button>' for v, n in VIEWS) + '</div>'
note = ('<div class="card" style="margin:0 0 16px;box-shadow:0 0 0 1px var(--warn);max-width:900px">'
        '<b style="font-size:1.05em;color:var(--warn)">Showcase - patch55 items 4, 5 and 6, not built</b>'
        '<div class="hint" style="margin-top:6px;line-height:1.7">Drawn by the patch53 panel\'s own helpers; an <b style="color:var(--warn)">amber bar</b> '
        'marks what is new. <b>Every figure is an example: nothing was measured.</b>'
        '<div class="i456n" data-v="ace">&bull; <b>ACE Music V1 Flash</b> joins the Song Generator\'s SG Model list. Its model field lists its three packages, '
        'its licence as a label and audio.cpp\'s "experimental". <b>Memory saver</b> is its session switch (CPU text encoding, smaller decoder tiles). '
        'The Song Creator draws only what it takes: a <b>Description</b> in prose, Lyrics (empty: instrumental), Seconds (its default 30), Steps (15), '
        'Seed - and its own <b>Vocal language</b>, <b>Sampler</b>, <b>Loop depth</b> and <b>Score first</b>. Its download dialog uses item 18\'s rows. '
        'Gated on v0.9.8-mr3-acemusic.</div>'
        '<div class="i456n" data-v="sidon" hidden>&bull; <b>DialogueSidon2</b> sits in the Voice Sample Cleaner\'s field as <b>Two voices</b>, its licence '
        '(CC-BY-NC-4.0) a label. Every Sample Vault clip gains a <b>&#9986;</b>: it splits a sample holding two voices into two tracks, and the dialog '
        'below plays the recording and both tracks. The voice check (item 6) marks the track closer to the whole recording - the character speaks '
        'most of it - and you keep one. Gated on the first release that carries the family.</div>'
        '<div class="i456n" data-v="check" hidden>&bull; <b>Voice check</b>: ReDimNet2+, prepared here from its upstream source with audio.cpp\'s own '
        'converter (WeSpeaker waits for audio.cpp\'s package). With <b>Check each take</b> on, each take is measured against its sample; the score '
        'goes into the line\'s record and the Audio Terminal, and a take under <b>Mark below</b> is marked in amber. It re-rolls nothing. The '
        'threshold is kept per encoder. Gated on the first release that carries the speaker encoders.</div></div>' + strip + '</div>')
views = ('<div class="i456v" data-v="ace">' + inert(d["__i4"]) + '<div class="hint" style="margin:18px 0 8px">Its download dialog:</div>' + inert(d["__i4dl"]) + '</div>'
         + '<div class="i456v" data-v="sidon" hidden>' + inert(d["__i5"]) + '<div class="hint" style="margin:18px 0 8px">What &#9986; on femalecommander.wav opens:</div>'
         + inert(d["__i5dlg"]) + '</div>'
         + '<div class="i456v" data-v="check" hidden>' + inert(d["__i6"]) + '</div>')
script = """<script>
{
  const show = function (v) {
    if (["ace", "sidon", "check"].indexOf(v) < 0) v = "ace";
    document.querySelectorAll(".i456v,.i456n").forEach(function (e) { e.hidden = e.getAttribute("data-v") !== v; });
    document.querySelectorAll(".i456tab").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-v") === v); });
    try { if (location.hash !== "#" + v) history.replaceState(null, "", "#" + v); } catch (e) {}
  };
  document.querySelectorAll(".i456tab").forEach(function (b) { b.addEventListener("click", function () { show(b.getAttribute("data-v")); }); });
  document.querySelectorAll(".dlbox .dlrow").forEach(function (r) { r.addEventListener("click", function () { r.classList.toggle("sel"); }); });
  addEventListener("hashchange", function () { show(location.hash.slice(1)); });
  show(location.hash.slice(1));
}
</script>"""
extra = (d["css"] + "\n:root{color-scheme:dark}\nbody{overflow-x:clip}\n.i456v .card,.i456v > div{max-width:900px}"
         "@media (max-width:700px){header,nav{display:none}.wrap{display:block}main .row{flex-wrap:wrap!important}main .selwrap,main select{max-width:100%!important;width:100%!important;min-width:0!important}.i5trk{grid-template-columns:auto minmax(0,1fr) auto}.i5sim{grid-column:1/-1}}\n"
         "@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n")
html = ("<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
        "<title>Audio additions showcase</title>\n"
        "<meta name=\"claude:search\" content=\"A showcase of three proposed audio additions to a local AI control panel: ACE Music V1 Flash in its song "
        "generator, DialogueSidon2 splitting a two-voice sample in its voice sample cleaner, and a speaker-embedding voice check on each spoken take.\">\n"
        "<style>\n" + css + "\n" + extra + "</style></head>\n<body>\n" + header + "\n<div class=\"wrap\">\n" + nav + "\n<main>\n" + note
        + '<div class="card set" style="max-width:900px">' + views + "</div>\n</main>\n</div>\n" + script + "\n</body></html>\n")
open("art60/index.html", "w", encoding="utf-8").write(html)
print(len(html))
