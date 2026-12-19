import json, re
# Builds the TTS Parameters showcase from what drive56.js drew in the patch53 panel: its header and nav, the TTS page's
# new TTS Parameters section for three TTS, and the Sampler Guide's new TTS section - inert, with the panel's own CSS.
# Three views: #params (switch TTS with the strip in the note), #optimizer (item 17's popup) and #guide.
d = json.load(open("shots/ttsp.json", encoding="utf-8"))
o = json.load(open("shots/opt.json", encoding="utf-8"))
css = open("panel53.css", encoding="utf-8").read()
FAMS = [("fish_drama3", "Drama 3 (in use)"), ("higgs_audio_tts", "Higgs TTS 3"), ("qwen3_tts", "Qwen3-TTS Base")]


def inert(h):
    h = re.sub(r'\s(on[a-z]+)="[^"]*"', "", h)
    return re.sub(r'\sdata-act="(?!paramGuide)[^"]*"', "", h)


header = re.sub(r"<img[^>]*>", "", inert(d["header"]))
header = re.sub(r'(<span class="ver[^"]*" id="ver")[^>]*>', r"\1>", header)          # its tooltip names this PC's path
nav = inert(d["nav"]).replace('class="on"', 'class=""')
nav = nav.replace('id="nav-audio"', 'id="nav-audio" data-view="params"').replace('id="nav-helper"', 'id="nav-helper" data-view="guide"')

blocks = ""
for fam, _ in FAMS:
    b = d["blocks"][fam]
    blocks += ('<div class="ttspv" data-fam="' + fam + '"' + ('' if fam == "fish_drama3" else ' hidden') + '>'
               + inert(b["head"]) + inert(b["fold"]) + '</div>')
strip = "".join('<button class="ttspfam' + (' on' if i == 0 else '') + '" data-fam="' + f + '">' + n + '</button>'
                for i, (f, n) in enumerate(FAMS))
SWITCH = ('<div style="margin-top:10px;display:flex;gap:18px;flex-wrap:wrap">'
          '<a class="alloclink pagelink" href="#params">TTS Parameters</a><a class="alloclink pagelink" href="#optimizer">TTS Optimizer</a>'
          '<a class="alloclink pagelink" href="#guide">Sampler Guide entries</a></div>')
note_p = ('<div class="card" style="margin-bottom:14px;box-shadow:0 0 0 1px var(--warn)">'
          '<b style="font-size:1.05em;color:var(--warn)">Showcase - patch55 item 15, not built</b>'
          '<div class="hint" style="margin-top:6px;line-height:1.7">The TTS page\'s <b>TTS Samplers</b> section becomes <b>TTS Parameters</b>: '
          'runtime rows laid out as a server card\'s, above the sampler chips, which are unchanged. Drawn by the patch53 panel\'s own code '
          'with audio.cpp v0.9.8-mr3-acemusic\'s model specs. An <b style="color:var(--warn)">amber bar</b> marks the new rows.'
          '<br>&bull; <b>Each row is read from the TTS\'s own spec.</b> A row its TTS does not name is dimmed - hover it for why; hover any '
          'other row for audio.cpp\'s own words. Its blue name opens its Sampler Guide card (the second view).'
          '<br>&bull; <b>Values:</b> "(panel)" or a grey number is the panel\'s own, "(audio.cpp)" audio.cpp\'s default. Drama 3\'s '
          'Prepared voices 24 is an example set by hand: the TTS is in use, so it is marked &#10227; restart.'
          '<br>&bull; <b>Each TTS keeps its own settings</b> - choosing another TTS, restarting or updating the panel keeps them; the '
          '&#8634; button resets that TTS\'s alone. <b>Optimize</b>, the Converter\'s Build button, opens the TTS Optimizer (the second view).'
          '<br>Show the section for:</div>'
          '<div class="subtabs" style="margin:6px 0 0">' + strip + '</div>' + SWITCH + '</div>')
note_g = ('<div class="card" style="margin-bottom:14px;box-shadow:0 0 0 1px var(--warn)">'
          '<b style="font-size:1.05em;color:var(--warn)">Showcase - the Sampler Guide\'s new TTS cards, not built</b>'
          '<div class="hint" style="margin-top:6px;line-height:1.7">User Guide &rsaquo; Sampler Guide &rsaquo; TTS gains a section before '
          'its sampler cards: one card for each row family of TTS Parameters, in audio.cpp\'s own words where it gives them. In the panel '
          'each card also gets the "Taken by" note the sampler cards have, listing each TTS\'s default.</div>' + SWITCH + '</div>')

note_o = ('<div class="card" style="margin-bottom:14px;box-shadow:0 0 0 1px var(--warn)">'
          '<b style="font-size:1.05em;color:var(--warn)">Showcase - patch55 item 17, the TTS Optimizer, not built</b>'
          '<div class="hint" style="margin-top:6px;line-height:1.7">What Optimize on TTS Parameters opens, drawn with the patch53 panel\'s own '
          'styles and helpers. <b>Every figure is an example: nothing was measured.</b>'
          '<br>&bull; <b>This PC</b>: the card, RAM, drive and CPU the TTS runs on - what each holds, and how fast each part ran, Current &rarr; Test.'
          '<br>&bull; <b>Current</b> (what runs now, each value saying who set it) beside <b>Test</b> (editable; a changed row is green and says what '
          'it was). A settings file dropped on Test, or a model\'s answer, loads into it.'
          '<br>&bull; <b>Test lines</b>: five of different lengths, each with its own voice from the Sample Vault (the picker is drawn under the '
          'popup); add, remove or rewrite any. <b>Optimize</b> runs Current, then Test, on the same lines.'
          '<br>&bull; <b>Results</b> with a &#9654; for every take, where the time went, Apply / Keep / Save run (.zip); the <b>Run log</b>.'
          '<br>&bull; <b>Ask a model</b>: the <b>Request</b> (the prompt, editable; Reset prompt builds it again from the current run) beside the '
          '<b>Response</b> (the reading; Save as .zip; the proposed rows, Test&#39;s value &rarr; the model&#39;s, with Apply proposed settings). '
          'A plateau notice is shown as it would read.'
          '<br>The voices are Skyrim voice-type names, as a Sample Vault names its clips.</div>' + SWITCH + '</div>')
optv = ('<div id="tab-optimizer" hidden>' + note_o + inert(o["optHtml"]) + '<div style="height:18px"></div>'
        + '<div class="hint" style="margin:0 0 8px">The voice picker a line\'s &#127897; button opens - the Sample Vault\'s own list:</div>'
        + inert(o["pickHtml"]) + '</div>')
params = ('<div id="tab-params">' + d["blocks"]["fish_drama3"]["cardOpen"] + '<div id="dpane-tts">' + blocks
          + '</div></div></div>')                                      # the TTS page's own card and pane, for its styles
params = params.replace('<div id="tab-params">', '<div id="tab-params">' + note_p, 1)
guide = '<div id="tab-guide" hidden>' + note_g + inert(d["guide"]) + '</div>'

script = """<script>
{
  const show = function (v) {
    if (v !== "guide" && v !== "optimizer") v = "params";
    document.getElementById("tab-params").hidden = v !== "params";
    document.getElementById("tab-optimizer").hidden = v !== "optimizer";
    document.getElementById("tab-guide").hidden = v !== "guide";
    document.getElementById("nav-audio").classList.toggle("on", v !== "guide");
    document.getElementById("nav-helper").classList.toggle("on", v === "guide");
    try { if (location.hash !== "#" + v) history.replaceState(null, "", "#" + v); } catch (e) {}
  };
  document.querySelectorAll("nav [data-view]").forEach(function (b) {
    b.addEventListener("click", function () { show(b.getAttribute("data-view")); scrollTo(0, 0); });
  });
  document.querySelectorAll(".ttspfam").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll(".ttspfam").forEach(function (x) { x.classList.toggle("on", x === b); });
      document.querySelectorAll(".ttspv").forEach(function (x) { x.hidden = x.getAttribute("data-fam") !== b.getAttribute("data-fam"); });
    });
  });
  addEventListener("hashchange", function () { show(location.hash.slice(1)); });
  show(location.hash.slice(1));
}
</script>"""

extra = ("\n:root{color-scheme:dark}\nbody{overflow-x:clip}\n"
         ".plab{overflow:clip;overflow-clip-margin:16px}.songlist{padding:6px 10px}\n"
         ".ttsprm .pgrid{gap:0;margin-top:0}.ttsprm .pcell{margin-bottom:12px;box-shadow:inset 3px 0 0 var(--warn);padding-left:8px}"
         ".ttsprm .pgrp{margin:14px 0 10px;padding-top:12px}.ttsprm .pctl select,.ttsprm .pctl .selwrap{width:190px}"
         ".ttsprm .pctl input.ptext{width:190px}.ttsprm .pgrp:first-child{margin-top:4px;padding-top:0;border-top:0}"
         ".ttsprm-h{font-size:12.5px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;margin:16px 0 4px;"
         "padding-bottom:5px;border-bottom:1px solid var(--line, rgba(255,255,255,.12))}.ttsprm-h .qmtip{text-transform:uppercase}\n"
         ".tfold.shut{display:block!important}\n"
         "#tab-guide .pg-grid{position:static!important;height:auto!important;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,360px),1fr));gap:12px}"
         "#tab-guide .pg-card{position:static!important;left:auto!important;top:auto!important;height:auto!important;width:auto!important}\n"
         "@media (max-width:700px){header,nav{display:none}.wrap{display:block}.ttsprm .pctl select,.ttsprm .pctl .selwrap,.ttsprm .pctl input.ptext{width:130px}}\n"
         "@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n")
extra = o["css"] + "\n" + extra             # the drawings' own styles first: the page's phone rules must come after them
html = ("<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
        "<title>TTS Parameters showcase</title>\n"
        "<meta name=\"claude:search\" content=\"A showcase of a proposed TTS Parameters section for a local AI control panel's text-to-speech page: "
        "per-TTS runtime settings (speed preset, attention, weight type, MoE expert placement, voice cache, codec, context) laid out like "
        "server card rows above the sampler chips, greyed out per TTS from audio.cpp's model specs, with new Sampler Guide entries, and a TTS Optimizer "
        "popup that tests current against proposed settings on sample lines and voices.\">\n"
        "<style>\n" + css + extra + "</style></head>\n<body>\n"
        + header + "\n<div class=\"wrap\">\n" + nav + "\n<main>\n" + params + "\n" + optv + "\n" + guide + "\n</main>\n</div>\n" + script + "\n</body></html>\n")
open("art/index.html", "w", encoding="utf-8").write(html)
print(len(html))
