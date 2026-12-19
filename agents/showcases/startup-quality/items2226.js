// patch55 items 22 and 26, drawn with the patch54 panel's own helpers and classes. Every figure is an example.
(function () {
  const Q = function (t) { return qmTip("", t); };
  // ---- item 22: the waiting page (served on 127.0.0.1 at the next candidate port while the panel waits)
  const css = '<style id="i2226css">'
    + '.pw-page{background:#0d0e10;border-radius:10px;box-shadow:0 0 0 1px #26282d;overflow:hidden}'
    + '.pw-bar{display:flex;align-items:center;gap:10px;padding:8px 12px;background:#101318;border-bottom:1px solid #26282d;font:12px Consolas,monospace;color:var(--dim)}'
    + '.pw-bar b{color:var(--txt);font-weight:400}'
    + '.pw-dot{width:9px;height:9px;border-radius:50%;background:#2a2d33}'
    + '.pw-body{padding:28px 18px 30px;display:flex;justify-content:center}'
    + '.pw-card{max-width:760px;width:100%;padding:18px 20px}'
    + '.pw-brand{font-size:12px;color:var(--dim);letter-spacing:.06em;margin-bottom:10px}'
    + '.pw-brand b{color:var(--acc);font-weight:600}'
    + '.pw-log{font:12px Consolas,monospace;background:#0a0c10;border-radius:6px;padding:7px 10px;margin-top:6px;color:#c9ced6;overflow-x:auto;white-space:pre}'
    + '.pw-wait{height:6px;border-radius:3px;background:rgba(255,255,255,.07);margin-top:8px;overflow:hidden;position:relative}'
    + '.pw-wait > span{position:absolute;top:0;bottom:0;width:28%;border-radius:3px;background:var(--acc);opacity:.75;animation:pwslide 1.6s ease-in-out infinite}'
    + '@keyframes pwslide{0%{left:-28%}100%{left:100%}}'
    + '.pw-end{color:var(--warn)!important;border-color:color-mix(in srgb,var(--warn) 55%,transparent)!important}'
    + '.pw-ok{color:var(--ok)}'
    + '.qc-figs{display:flex;flex-wrap:wrap;gap:12px;margin-top:10px}'
    + '.qc-figs .hbox{background:#12161d;border-radius:9px;padding:5px 11px;min-width:170px;text-align:center;box-sizing:border-box;'
    + 'border:1px solid color-mix(in srgb,var(--acc) 45%,transparent);box-shadow:0 0 12px -3px color-mix(in srgb,var(--acc) 70%,transparent)}'
    + '.qc-figs .hbox .hb-v{color:#fff;font-size:14px;font-weight:600;line-height:1.25;text-shadow:0 0 7px rgba(255,255,255,.5),0 0 15px rgba(255,255,255,.2)}'
    + '.qc-figs .hbox .hb-l{color:var(--dim);font-size:10.5px;line-height:1.3;margin-top:1px;letter-spacing:.02em}'
    + '.qc-ref .edit{width:min(100%,640px);max-width:none}'
    + '.qc-ref{display:flex;gap:8px;align-items:center;flex-wrap:wrap;width:100%}'
    + '.pcell.stack .pctl:has(.qc-ref){flex:1 1 auto;justify-content:flex-start;width:100%}'
    + '.qc-strip{margin-top:10px;padding:10px 12px;border-radius:8px;background:rgba(255,255,255,.03)}'
    + '.qc-strip .pw-wait > span{animation:none;left:0;width:56%}'
    + '</style>';
  const brand = '<div class="pw-brand"><b>PandorumLLM</b> v3.98-p55 Beta - starting</div>';
  const port = function (inner) {
    return '<div class="card" style="margin:8px 0;padding:10px 12px"><div class="row" style="gap:10px;align-items:baseline;flex-wrap:wrap">'
      + '<b style="font-size:1.1em">50607</b><span>the panel’s page</span>'
      + '<span class="hint" style="width:auto;color:var(--warn)">held by the previous session - PandorumLLM v3.98-p54 Beta (PID 8124)</span></div>'
      + '<div class="hint" style="width:auto">pythonw.exe - C:\\PandorumLLM\\fleet-panel.py</div>'
      + '<div class="hint" style="width:auto;margin-top:4px">Started 03:41:07 · closing since 04:12:30 - Exit was pressed, and it is stopping its servers (2 of 4 stopped)</div>'
      + '<div class="hint" style="width:auto;margin-top:6px">Its log, the last line:</div>'
      + '<div class="pw-log">04:12:41 [panel] the fleet’s -Stop: Server 2 stopped (PID 9312)</div>'
      + inner + '</div>';
  };
  const head = brand + '<div class="sect" style="margin-bottom:10px">Start-up checks</div>';
  const foot = '<div class="hint" style="width:auto;margin-top:12px;line-height:1.6">This page answers on 127.0.0.1:50617 only while the panel waits. '
    + 'Once 50607 is free it moves to <b>http://localhost:50607/</b> by itself.</div>';
  const waitRow = '<div class="row" style="gap:10px;align-items:center;margin-top:10px">'
    + '<span class="hint" style="width:auto">Waited <b>0:14</b></span></div><div class="pw-wait"><span></span></div>';
  const endTip = "Ends PID 8124 - the previous PandorumLLM, checked again by its start time - and nothing else, whatever holds the port. "
    + "Its exit is cut short: a server it has not stopped yet ends with it, as its own processes do. Servers it left running for this start "
    + "(an update, a handover) stay, and this session takes them over.";
  window.__i22w = css + '<div class="pw-page"><div class="pw-bar"><span class="pw-dot"></span><span class="pw-dot"></span><span class="pw-dot"></span>'
    + '<b>localhost:50617</b></div><div class="pw-body"><div class="card pw-card">' + head
    + '<div class="tsect">The previous session is closing</div>'
    + '<div class="hint" style="width:auto;line-height:1.6;margin-bottom:6px">The panel starts on 50607 once the session before it has closed. '
    + 'It waits rather than moving to another port, so your bookmarks and Remote Access stay on 50607.</div>'
    + port(waitRow + '<div class="row" style="gap:10px;align-items:center;margin-top:10px">'
      + '<button class="stop pw-end">End it now</button>' + Q(endTip)
      + '<span class="hint" style="width:auto">a session usually closes by itself within a few seconds</span></div>')
    + foot + '</div></div></div>';
  window.__i22c = '<div class="pw-page"><div class="pw-bar"><span class="pw-dot"></span><span class="pw-dot"></span><span class="pw-dot"></span>'
    + '<b>localhost:50617</b></div><div class="pw-body"><div class="card pw-card">' + head
    + '<div class="tsect">The previous session is closing</div>'
    + port(waitRow.replace("0:14", "0:38") + '<div class="hint" style="width:auto;margin-top:10px;color:var(--warn);line-height:1.6">'
      + 'End PandorumLLM v3.98-p54 Beta (PID 8124, started 03:41:07) now? Its exit is cut short: the 2 servers it has not stopped yet end with it.</div>'
      + '<div class="row" style="gap:10px;align-items:center;margin-top:8px"><button class="stop pw-end">End it</button>'
      + '<button class="stop">Keep waiting</button></div>')
    + foot + '</div></div></div>';
  window.__i22d = '<div class="pw-page"><div class="pw-bar"><span class="pw-dot"></span><span class="pw-dot"></span><span class="pw-dot"></span>'
    + '<b>localhost:50617</b></div><div class="pw-body"><div class="card pw-card">' + head
    + '<div class="tsect">The previous session has closed</div>'
    + '<div class="card" style="margin:8px 0;padding:10px 12px"><div class="row" style="gap:10px;align-items:baseline;flex-wrap:wrap">'
    + '<b style="font-size:1.1em">50607</b><span>the panel’s page</span><span class="hint pw-ok" style="width:auto">free - the session before closed after 0:16</span></div>'
    + '<div class="hint" style="width:auto;margin-top:6px">Starting on 50607 - this page moves to <b>http://localhost:50607/</b> now.</div>'
    + '<div class="pw-wait"><span></span></div></div>'
    + '</div></div></div>';

  // ---- item 26: Quality check in Hub › Converter › Basalt › Build, under the Final Check
  const pack = "gemma-4-31B-it.Q4_K-MLP-NVFP4.basalt", ref = "gemma-4-31B-it.ref_assistant.safetensors";
  const fc = '<h4 class="hubh3" style="margin-top:4px">Final Check</h4><div class="hubchecks">'
    + convMark("ok", esc(pack) + " read back: a version 3 pack, 412 sections, " + hubGb(19218567168) + " - gemma4, 262,144 context. Drafters: none; vision: in it. "
      + "It is on the Model menu of a card on Basalt.") + '</div>';
  const qTip = "basalt-bench, from the Basalt you have, runs the pack over the reference's conversations through the same path that serves requests, "
    + "and compares each answer with the reference's: mean KLD (0 is the same), how often its top token is the reference's, and the ratio of the two "
    + "perplexities (1.000 is the same) - each with an error bar drawn from whole conversations (Basalt's docs/precision/quality-suite.md).";
  const refTip = "A reference: the BF16 model's own answers on Basalt's fixed set of 417 conversations, stored as one .safetensors. Basalt ships none - "
    + "one is built once per model with vLLM from the BF16 checkpoint, by tools/quality_suite's gen.py, extract.py and slim_ref.py "
    + "(docs/precision/quality-suite.md). The panel installs nothing for it: pick the file, from any folder.";
  const smokeTip = "Basalt's own short slice of the conversations: minutes rather than an hour. Off: the whole set, 417 conversations of about 416,000 tokens.";
  const rows = function (val) {
    return '<div class="pgrid" style="grid-template-columns:1fr;gap:12px;margin-top:6px">'
      + bconvRow("Reference", "--quality", '<span class="qc-ref"><input class="edit" readonly value="' + esc(val) + '" placeholder="no reference picked">'
        + '<button class="stop">Choose…</button>' + (val ? '<button class="stop">Clear</button>' : "") + '</span>', refTip)
      + bconvRow("Smoke", "--smoke", swToggle(true, ""), smokeTip)
      + '</div>';
  };
  const head26 = '<h4 class="hubh3" style="margin-top:18px">' + qmTip("Quality check", qTip) + '</h4>';
  const runsOn = '<div class="hint" style="width:auto;margin-top:6px"><b>Runs on</b> RTX 5090 - the card the Build used, held as a Build’s card while it runs</div>';
  window.__i26n = fc + head26 + rows("")
    + '<div class="row" style="gap:10px;margin-top:12px;align-items:center"><button class="mandybtn" disabled>Quality check</button>'
    + '<span class="hint" style="width:auto;color:var(--warn)">pick a reference first</span>'
    + Q("A reference is built with vLLM from the model's BF16 checkpoint - Basalt's docs/precision/quality-suite.md. Basalt ships none, and the panel installs nothing for it.")
    + '</div>';
  window.__i26r = fc + head26 + rows("D:\\models\\references\\" + ref)
    + '<div class="bcvcmd" style="margin-top:10px">basalt-bench --model ' + esc(pack) + ' --quality ' + esc(ref) + ' --smoke -o json</div>' + runsOn
    + '<div class="qc-strip"><div class="row" style="gap:10px;align-items:center"><b>Quality check: ' + esc(pack) + '</b><button class="stop">Stop</button></div>'
    + '<div class="hint" style="margin-top:7px;line-height:1.7">conversation 23 of 41 - 10,288 rows scored · 1 min 32 s</div>'
    + '<div class="pw-wait"><span></span></div></div>';
  const f = function (v, l, t) { return hbox(v, l, t); };
  window.__i26q = fc + head26 + rows("D:\\models\\references\\" + ref)
    + '<div class="bcvcmd" style="margin-top:10px">basalt-bench --model ' + esc(pack) + ' --quality ' + esc(ref) + ' --smoke -o json</div>' + runsOn
    + '<div class="hubchecks" style="margin-top:10px">'
    + convMark("ok", "Scored against " + esc(ref) + " (gemma-4-31B-it, BF16): 41 conversations, 18,322 assistant rows, smoke - 2 min 41 s") + '</div>'
    + '<div class="qc-figs">'
    + f("0.0123 ± 0.0008", "Mean KLD", "Mean KL divergence of the reference's next-token distribution to the pack's, over the assistant rows - lower is closer; 0 is the same. Median 0.0041 · p99 0.214 · max 3.41")
    + f("96.8% ± 0.3", "Same top token", "How often the pack's likeliest next token is the reference's. Mean change in that token's probability 0.6% (RMS 2.9%)")
    + f("1.012 ± 0.004", "PPL ratio", "The pack's perplexity over the reference's on the same tokens: 1.000 is the same; above it, the pack is less sure of the reference's text. PPL 3.912 against 3.866")
    + '</div><div class="hint" style="width:auto;margin-top:8px">Kept with this Build in Build History · the error bars are Basalt’s, drawn from whole conversations</div>'
    + '<div class="row" style="gap:10px;margin-top:12px;align-items:center"><button class="mandybtn">Quality check</button>'
    + '<span class="hint" style="width:auto">again, or with Smoke off for the whole set</span></div>';
})();
