import re
css = open("panel.css", encoding="utf-8").read().split("\n")
a = next(i for i, l in enumerate(css) if "Live Network: top-down layout" in l); b = next(i for i, l in enumerate(css) if ".netline.trace {" in l)
net = "\n".join(l for l in css[a:b] if not re.match(r"\s*\.(tpgpu|tpnote|tpck|pcell|tpgpus)", l))
root = "\n".join(css[0:8])
own = r'''
*{box-sizing:border-box}
:root{color-scheme:dark;--restglow:0 0 12px -2px rgba(0,0,0,.85)}
body{background:var(--bg);color:var(--txt);margin:0;font:500 14px/1.55 "Plus Jakarta Sans",Inter,"Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;font-feature-settings:"tnum";padding:22px 16px 60px}
main{max-width:1240px;margin:0 auto}h1{font-size:20px;margin:0 0 4px}h2{font-size:16px;margin:36px 0 6px}
p{color:var(--dim);max-width:72ch;margin:0 0 12px}p b,li b{color:var(--txt)}
button{font:inherit;font-weight:600;background:none;border:0;color:var(--dim);padding:10px 10px;cursor:pointer}
button.on{color:var(--acc);text-shadow:0 0 10px var(--acc),0 0 22px var(--acc)}
button:focus-visible,select:focus-visible{outline:2px solid var(--acc);outline-offset:2px;border-radius:6px}
.bar{display:flex;flex-wrap:wrap;gap:2px 10px;margin:6px 0 4px -10px;align-items:center}.bar i{flex:1}
#netgraph{background:#101114;border-radius:12px;box-shadow:0 0 14px 2px #000;padding:14px 10px 22px;overflow-x:auto}
#netgraph .netwrap{min-width:980px;overflow:visible}
/* the proposal's own rules */
.netbox.aud.tag{padding:14px 12px 5px;cursor:grab}
.netbox.aud.tag .nborig{position:absolute;top:3px;right:11px;font-size:9px;line-height:1;font-weight:600}
.netbox.aud.tag .nbaud{line-height:1.2}
.netbox.aud.tag .nbhw{position:absolute;top:3px;left:12px;font-size:9px;line-height:1;font-weight:600;white-space:nowrap}
.netbox.aud.ack .nbhw{text-shadow:0 0 9px currentColor,0 0 3px currentColor}
.netbox.aud.part{min-width:160px}.netbox.aud.part .nbaud-t{font-size:12px}
.netbox.aud.part.in{margin-left:18px;min-width:154px}
.netbox.aud.part.in::before{content:"";position:absolute;left:-11px;top:-9px;width:9px;height:calc(50% + 9px);border-left:1.5px solid var(--nbc);border-bottom:1.5px solid var(--nbc);border-bottom-left-radius:6px;opacity:.55;pointer-events:none}
.netbox.aud.part.in + .netbox.aud.part.in::before{top:calc(-50% - 8px);height:calc(100% + 8px)}
.netbox.aud.dragging::before{display:none}
.netbox.aud.part.run .nbaud-t{color:color-mix(in srgb,var(--nbc) 72%,#fff);text-shadow:0 0 7px color-mix(in srgb,var(--nbc) 60%,transparent)}
.netdock{transition:box-shadow .3s}.litline{filter:drop-shadow(0 0 5px currentColor)}.netlines{z-index:2!important}.netdock.over.yes{box-shadow:0 0 18px 2px var(--acc)!important}.netdock.over.no{box-shadow:0 0 18px 2px var(--err)!important}
#said{min-height:1.6em;margin:10px 2px 0;color:var(--dim);max-width:none}
.fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:18px;align-items:start}
.field{background:var(--card);border-radius:12px;box-shadow:0 0 12px 1px #000;padding:16px 18px}
.field h3{margin:0 0 2px;font-size:14px}.field small{color:var(--dim);display:block;margin-bottom:12px}
.mrow{margin:0 0 12px}.mrow label{display:block;font-weight:700;margin:0 0 4px}
.fresh{color:var(--acc);font-size:11px;font-weight:600;margin-left:8px;text-shadow:0 0 8px var(--acc)}
select{width:100%;font:inherit;font-size:14px;color:var(--txt);background:#0b0c0e;border:0;border-radius:8px;box-shadow:0 0 10px 1px #000;padding:9px 10px;min-height:40px}
.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;min-width:640px;font-size:13.5px}
th{text-align:left;color:var(--dim);font-weight:600;padding:6px 14px 6px 0}td{padding:7px 14px 7px 0;box-shadow:0 -1px 0 #1d2025;vertical-align:top}td:first-child{font-weight:700}
ul{margin:0;padding-left:18px;color:var(--dim);max-width:76ch}li{margin:4px 0}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
'''
html = '''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>v3.99 patch4 showcase</title>
<meta name="claude:search" content="Showcase of a control panel's Live Network page: every audio model as a box under the graphics card it runs on, with menus that move the boxes between cards. Dark interface, working menus, today and proposed side by side.">
<style>
''' + root + "\n" + net + own + '''</style></head><body><main>
<h1>Audio models and the CPU in Live Network</h1>
<p>Two readings of one column, no space of its own in either. The places are made up. Drag an audio box onto a card or the CPU, or change a menu below.</p>
<div class="bar"><button data-view="now">Today</button><button data-view="srv">A: under its server's card</button><button data-view="one">B: one column for all</button><i></i>
<button data-up="tts" data-name="TTS server"></button><button data-up="sg" data-name="Song Generator"></button></div>
<div id="netgraph"></div><p id="said" role="status"></p>
<h2>What differs</h2>
<div class="fields">
<div class="field"><h3>A: under its server's card</h3><p style="margin:6px 0 0">The TTS, Song Generator and Lip Sync hang from the card that runs them, and go to another when dropped there. Their models never leave them: a drop only changes the hardware a model is linked to, named in its box when it is not that card.</p></div>
<div class="field"><h3>B: one column for all</h3><p style="margin:6px 0 0">All audio boxes stay together, beside the cards, whatever runs them. A drop never moves a box, the servers' neither. Each names its hardware.</p></div>
</div>
<h2>The same in both</h2>
<ul>
<li><b>Stacked by type:</b> TTS and its models, Song Generator and its models, Lip Sync.</li>
<li><b>In each box:</b> the title and ports, the "audio" ID, and what runs it, in that card's own colour or the CPU's yellow. A drop or a press shows its line to the hardware for a moment.</li>
<li><b>A server takes its models with it</b>, but for those given hardware of their own. A model dropped on its server's card goes with the server again.</li>
<li><b>Lit title:</b> loaded there now. A change counts from that server's next start.</li>
<li><b>Not on the CPU:</b> the Song Generator, Voice Extractor and Voice Converter. The CPU glows red and says why.</li>
</ul>
<h2>The menus, each on its page</h2>
<div class="fields">
<div class="field"><h3>TTS Server</h3><small>Audio \u203a TTS</small><div id="mt"></div></div>
<div class="field"><h3>Song Generator Server</h3><small>Audio \u203a Song Generator</small><div id="ms"></div><h3 style="margin-top:22px">Lip Sync</h3><small>Audio \u203a Lip Sync</small><div id="ml"></div></div>
</div>
<h2>What each one runs in</h2>
<div class="scroll"><table><thead><tr><th>Model</th><th>Runs in</th><th>GPU menu today</th><th>After</th></tr></thead><tbody>
<tr><td>Audio Transcription</td><td>the TTS server; on the CPU a small server beside it</td><td>yes</td><td>as it is</td></tr>
<tr><td>Voice Cleaner</td><td>the TTS server; on the CPU a small server beside it</td><td>yes</td><td>as it is</td></tr>
<tr><td>Voice Sample Cleaner</td><td>the TTS server</td><td>no, the TTS's card</td><td>any card, or the CPU</td></tr>
<tr><td>Voice Check</td><td>the TTS server</td><td>no, the TTS's card</td><td>any card, or the CPU</td></tr>
<tr><td>Two Voices (splitter)</td><td>a run of its own each time</td><td>no, the TTS's card</td><td>any card, or the CPU</td></tr>
<tr><td>Voice Extractor</td><td>the Song Generator's server</td><td>no, its card</td><td>any card</td></tr>
<tr><td>Voice Converter</td><td>the Song Generator's server</td><td>no, its card</td><td>any card</td></tr>
</tbody></table></div>
<p style="margin-top:12px">"Any card" is any that runs the same audio.cpp build as its server: every NVIDIA card with an NVIDIA one. The song server cannot put one model on the CPU, so its two menus offer cards alone.</p>
</main><script>
''' + open("net.js", encoding="utf-8").read() + "\n" + open("page.js", encoding="utf-8").read() + '''</script></body></html>
'''
open("index.html", "w", encoding="utf-8").write(html); print(len(html))
