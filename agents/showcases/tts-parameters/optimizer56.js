// SHOWCASE (patch55 item 17): the TTS Optimizer - the popup the TTS Parameters' Optimize button opens. Drawn with the
// patch53 panel's own helpers (showModal's box, swToggle, qmTip, pgRefSpan, hbox, songPlayerHtml, the .tst-tbl table,
// the Converter's Build button) and the TTS Parameters rows of item 15 (__ttspRow). Every figure in it is an EXAMPLE:
// nothing was measured.
window.__optInject = function () {
  const FAM = "fish_drama3";
  const NOW = { disk_experts: "disk", expert_cache_size: "8", pin_experts: "true", cpu_expert_layers: "0",
                perf_mode: "off", reference_cache_slots: "16", context_length: "4096", codec_backend: "same" };
  const SRC = { disk_experts: "you", expert_cache_size: "panel", pin_experts: "panel", cpu_expert_layers: "panel",
                perf_mode: "audio.cpp", reference_cache_slots: "panel", context_length: "panel", codec_backend: "panel",
                reuse_reference_prefill: "audio.cpp", codec_window_frames: "audio.cpp", codec_overlap: "audio.cpp",
                kv_cache_type: "audio.cpp", reference_cache_dir: "audio.cpp" };
  const TEST = { disk_experts: "vram", cpu_expert_layers: "4", perf_mode: "cuda_perf", reuse_reference_prefill: "true" };
  const P = function (t) { return '<button class="stop optplay" title="play this take" aria-label="play">\u25B6</button>' + (t || ""); };
  const sec = function (name, tip, extra) {
    return '<div class="ttsprm-h opt-h">' + qmTip(name, tip) + (extra || "") + '</div>';
  };
  // ---- the hardware this TTS uses, what it loads where, and how fast each part ran ----
  const tile = function (icon, name, what, figs, loads, fast) {
    return '<div class="opt-tile"><div class="opt-tn">' + icon + ' ' + esc(name) + '</div>'
      + '<div class="opt-tw">' + esc(what) + '</div>'
      + '<div class="opt-tf">' + figs + '</div>'
      + '<div class="opt-tl"><span class="opt-k">loads here</span>' + loads + '</div>'
      + '<div class="opt-tl"><span class="opt-k">how fast</span>' + fast + '</div></div>';
  };
  const ab = function (a, b, better) {
    return '<span class="opt-a">' + a + '</span> \u2192 <span class="opt-b' + (better ? " ok" : "") + '">' + b + '</span>';
  };
  const hw = '<div class="opt-hw">'
    + tile("\uD83D\uDFE9", "GPU 2 \u00B7 RTX 3090", "the TTS card, CUDA build", "24.0 GiB \u00B7 " + ab("7.8 GiB used", "22.6 GiB used") + " \u00B7 PCIe 4.0 x16",
        "backbone Q8_0 3.1 GiB, codec 0.6 GiB, KV f16 0.4 GiB" + "<br>" + ab("experts: a cache of 8 a layer", "experts Q4_K 18.6 GiB, 36 of 40 layers"),
        ab("38 frames/s", "171 frames/s", true) + " decode")
    + tile("\uD83E\uDDE0", "RAM", "system memory", "64 GiB \u00B7 DDR5 6000 \u00B7 " + ab("41 GiB free", "38 GiB free"),
        ab("experts pinned, 22.9 GiB", "4 expert layers, 2.1 GiB") + "<br>voice cache, 16 voices",
        ab("misses copied at 18 GB/s", "4 layers run on the CPU", true))
    + tile("\uD83D\uDCBD", "D: \u00B7 NVMe", "where the model file is", "drama-3-backbone-8bit-experts-Q4_K_S.gguf \u00B7 22.9 GiB",
        "read once at the start", ab("load 14.2 s (1.6 GB/s)", "load 11.8 s (1.9 GB/s)", true))
    + tile("\u2699\uFE0F", "CPU", "16 cores, 32 threads", "the TTS server: 8 threads",
        ab("nothing", "4 expert layers"), ab("-", "1.9 ms a frame"))
    + '</div>';
  // ---- the two sides: what runs now, and what Optimize will test ----
  const rows = window.__ttspRows;
  const spec = (window.__ttspSess[FAM] || {}).session || {};
  const taken = function (r) { return r[2][0] === "*cache" || r[2].some(function (o) { return !!spec[o]; }); };
  const optOf = function (r) { return r[2][0] === "*cache" ? "reference_cache_slots" : r[2].find(function (o) { return !!spec[o]; }); };
  const showV = function (o, v) {
    if (o === "disk_experts") return v === "vram" ? "VRAM" : v === "disk" ? "disk" : "auto";
    if (v === "true") return "on"; if (v === "false") return "off"; return v;
  };
  let left = "", right = "", g = "";
  rows.filter(taken).forEach(function (r) {
    const o = optOf(r);
    if (r[0] !== g) { g = r[0]; left += pgrpHead("optnow", g); right += pgrpHead("opttest", g); }
    const def = spec[o] && spec[o].default !== undefined ? String(spec[o].default) : "";
    const nv = NOW[o] !== undefined ? NOW[o] : def;
    const src = SRC[o] || "audio.cpp";
    left += '<div class="pcell ptight"><span class="plab hint">' + esc(r[1]) + ' ' + pgRefSpan(r[3], o) + '</span>'
      + '<span class="pctl opt-v">' + esc(showV(o, nv) || "\u2014") + ' <span class="chip opt-src opt-' + src.replace(".", "") + '">' + esc(src) + '</span></span></div>';
    const um = Object.assign({}, NOW, TEST);
    let cell = window.__ttspRow(FAM, r, true, um, "VRAM");
    if (TEST[o] !== undefined && TEST[o] !== NOW[o])
      cell = cell.replace('<div class="pcell ptight', '<div class="pcell ptight optchg')
        .replace('</span><span class="pctl">', ' <span class="opt-was" title="now: ' + esc(showV(o, nv)) + '">was ' + esc(showV(o, nv)) + '</span></span><span class="pctl">');
    right += cell.replace(/<span class="ttssamp-rst">[^<]*<\/span>/, "");
  });
  const drop = '<div class="dropzone opt-drop" title="A settings file in the TTS Parameters\u2019 own format - saved from a run, '
    + 'or written by an AI from a saved run. Its rows for this TTS load into Test, each checked against the TTS\u2019s spec.">'
    + '<div class="opt-dropin"><span class="opt-dropic">\u2913</span> Drop a settings file here<br>'
    + '<button class="stop opt-add">+ Add file</button></div></div>';
  const cols = '<div class="opt-cols">'
    + '<div class="opt-col">' + sec("Current", "What the TTS server runs with now: set by you, by the panel (its first-start fit "
        + "or its own values), or audio.cpp\u2019s default where nothing is set. Optimize runs these first, on the same lines.")
      + '<div class="ttsprm opt-ro"><div class="pgrid">' + left + '</div></div></div>'
    + '<div class="opt-col">' + sec("Test", "What Optimize runs second. Change any row by hand, drop a settings file, take "
        + "a model\u2019s answer, or press Fit to this PC. A row that differs from Current is marked green, with what it was.",
        '<span class="opt-hbtn"><button class="stop" title="the fastest rows this PC\u2019s free memory allows, from the file\u2019s size and the TTS\u2019s spec - '
        + 'the same rungs the first start climbs down">Fit to this PC</button><button class="stop" title="Test back to Current">Same as current</button></span>')
      + '<div class="ttsprm"><div class="pgrid">' + right + '</div></div>' + drop + '</div>'
    + '</div>';
  // ---- the lines it speaks ----
  const LINES = [
    ["Watch the road.", "malenord"],
    ["[warm] You look like you could use a drink. Sit down, the fire's still going.", "femaleyoungeager"],
    ["[whispering] Keep it down. The jarl's men have been asking about you all morning.", "malecommoner"],
    ["Thirty winters I've walked this road, and never once have I seen the river freeze this early. Something is wrong up north, and nobody in this hold will say it out loud.", "femalecommander"],
    ["[sighs] You want the whole story? Fine. My father kept bees on the hill above the river, and every spring the hives woke a little later than the year before. He said the mountain was holding its breath. When the dragon came, the bees were the first to go silent. I've thought about that every day since.", "maleoldkindly"]];
  const lines = LINES.map(function (l, i) {
    return '<div class="row opt-line"><span class="opt-n">' + (i + 1) + '</span>'
      + '<textarea class="edit srved opt-text" rows="' + (l[0].length > 120 ? 3 : l[0].length > 60 ? 2 : 1) + '">' + esc(l[0]) + '</textarea>'
      + '<div class="opt-lv"><button class="stop opt-voice" title="pick this line\u2019s voice from the Sample Vault">\uD83C\uDF99 ' + esc(l[1]) + '</button>'
      + '<span class="hint opt-len">' + l[0].length + ' chars</span></div>'
      + '<button class="stop opt-x" title="remove this line">\u2715</button></div>';
  }).join("")
    + '<div class="row" style="gap:12px;align-items:center;margin-top:6px;flex-wrap:wrap"><button class="stop">+ Add line</button>'
    + '<span class="row opt-takes" style="gap:8px;align-items:center">' + qmTip("Takes per line", "Each line is spoken this many times on each side, "
        + "and the median is kept: a runaway or a slow first graph does not decide the result. A warm-up line is spoken first on "
        + "each side and not counted.") + '<select class="txt" style="width:70px"><option>1</option><option selected>2</option><option>3</option></select></span>'
    + '<button class="stop" title="the panel\u2019s five lines and five voices from your Sample Vault">Panel\u2019s lines</button></div>';
  const go = '<div class="cbgo-row opt-go"><span class="cbgo"><button class="cbbuild" title="Runs Current, then Test, on these lines: '
    + 'the TTS server restarts for each, so a line SkyrimNet asks for meanwhile waits. After it, the server runs Current again '
    + 'until you press Apply.">Optimize</button></span>'
    + '<span class="opt-prog"><span class="opt-bar"><span style="width:100%"></span></span>done in 3 min 12 s \u00B7 2 sides \u00B7 5 lines \u00B7 2 takes</span></div>';
  // ---- results ----
  const R = [[1, "malenord", 15, "1.1", "1.48", "0.29"], [2, "femaleyoungeager", 79, "4.3", "4.92", "1.02"],
             [3, "malecommoner", 84, "4.6", "5.21", "1.05"], [4, "femalecommander", 168, "9.8", "10.6", "2.07"],
             [5, "maleoldkindly", 297, "17.6", "18.9", "3.71"]];
  // the speed as the terminals write it: the bolt, two decimals, "x" (the Audio Terminal's "\u26A1 3.26x realtime")
  const x = function (a, t) { return "\u26A1 " + (parseFloat(a) / parseFloat(t)).toFixed(2) + "x"; };
  const res = '<div class="headnow opt-boxes">'
    + hbox("\u26A1 0.92x \u2192 4.71x", "speed, median", "seconds of audio a second of work - x realtime, as the terminals write it - the median of every take")
    + hbox("1.48 s \u2192 0.29 s", "shortest line", "line 1's time, start to finish")
    + hbox("7.8 \u2192 22.6 GiB", "VRAM peak", "the TTS card's peak while the lines were spoken")
    + hbox("14.2 \u2192 11.8 s", "load", "start to ready")
    + hbox("0 / 0", "runaways", "takes the panel cut and asked again, Current / Test")
    + hbox("0", "refused rungs", "Test started at once: nothing was stepped down")
    + hbox("0", "runs since a 5% gain", "the panel's own count of this TTS's runs on this PC since the last gain of 5% or more in median speed: at 5 or more, with nothing left to try, the plateau is likely")
    + '</div>'
    + '<div class="opt-tblw"><table class="tst-tbl opt-tbl"><thead><tr><th>#</th><th>Voice</th><th>Chars</th><th>Audio</th>'
    + '<th>Current</th><th></th><th>Test</th><th></th><th>Gain</th></tr></thead><tbody>'
    + R.map(function (r) {
        return '<tr><td>' + r[0] + '</td><td>' + esc(r[1]) + '</td><td>' + r[2] + '</td><td>' + r[3] + ' s</td>'
          + '<td>' + r[4] + ' s<span class="opt-x2">' + x(r[3], r[4]) + '</span></td><td>' + P() + '</td>'
          + '<td class="opt-good">' + r[5] + ' s<span class="opt-x2">' + x(r[3], r[5]) + '</span></td><td>' + P() + '</td>'
          + '<td class="opt-good">' + (parseFloat(r[4]) / parseFloat(r[5])).toFixed(1) + '\u00D7</td></tr>';
      }).join("")
    + '</tbody></table></div>'
    + '<div class="opt-parts">' + qmTip("Where the time went", "audio.cpp's own timing of each take, its median: preparing the voice, "
        + "generating the frames, decoding them to audio") + ' prepare ' + ab("212 ms", "64 ms", true) + ' \u00B7 generate '
        + ab("26 ms a frame", "5.8 ms a frame", true) + ' \u00B7 decode ' + ab("41 ms", "39 ms") + '</div>'
    + '<div class="row opt-after"><button class="go">Apply Test</button><button class="stop">Keep Current</button>'
    + '<button class="stop" title="the run as a .zip: its facts, both settings files, the results, the server\u2019s log and a brief '
    + 'for an AI - to give a model of your choice; its answer is a settings file you can drop above">Save run (.zip)</button></div>';
  // ---- ask a model: the Request (the prompt, editable) and the Response (its reading, its proposals) ----
  const PROMPT = [
    "# Task",
    "You tune the runtime settings of one text-to-speech model that audio.cpp serves on this PC. The goal: the fastest speech that fits",
    "this PC's memory, with no loss of quality. Change only the rows under \"Rows you may set\", within their values or bounds.",
    "",
    "# How audio.cpp speaks a line",
    "- The TTS server loads the model once, with its session options (the rows below). A change needs a restart; the panel does it.",
    "- Each line: prepare the voice (its sample encoded; kept after first use) -> prefill (sample, transcript and text) -> generate",
    "  audio frames one at a time (Drama 3: 21.5 frames = 1 s of audio) -> decode the frames to a waveform (the codec).",
    "- Speed is seconds of audio per second of work (x real time). Generating dominates long lines; preparing and prefill, short ones.",
    "- Mixture-of-experts models (Drama 3, ZONOS2, ZONOS3) use 8 of 256 experts a layer for every frame. In VRAM they are fastest;",
    "  layers on the CPU cost CPU time each frame; read from disk into a small cache, they miss on nearly every frame.",
    "- Options audio.cpp says \"may change audio\" change the sampled take, not its quality on average. A runaway (a take cut and",
    "  asked again) is a failure: a setting that causes runaways is worse, whatever its speed.",
    "",
    "# This PC",
    "| Part   | Facts                                                                                   |",
    "| GPU 2  | RTX 3090, 24.0 GiB, 23.4 GiB free at start, PCIe 4.0 x16, compute 8.6; shared with nothing |",
    "| RAM    | 64 GiB DDR5-6000, 41 GiB free                                                            |",
    "| Drive  | D:, NVMe - the model file                                                                |",
    "| CPU    | 16 cores, 32 threads; the TTS server uses 8                                              |",
    "| Build  | audio.cpp v0.9.8-mr3-acemusic, CUDA 13.3                                                 |",
    "| Model  | Drama 3, drama-3-backbone-8bit-experts-Q4_K_S.gguf, 22.9 GiB: Q4_K experts, Q8_0 backbone |",
    "",
    "# Rows you may set (Drama 3's spec)",
    "| Row               | Option            | Values / bounds | audio.cpp default | Current | Tested    |",
    "| Speed preset      | perf_mode         | off, cuda_perf  | off               | off     | cuda_perf |",
    "| Expert placement  | disk_experts      | true, false     | false             | true    | false     |",
    "| CPU expert layers | cpu_expert_layers | 0 to 40         | 4                 | 0       | 4         |",
    "| ...               |                   |                 |                   |         |           |",
    "Each row's meaning, in audio.cpp's words and the panel's Sampler Guide:",
    "## perf_mode - \"AR decode preset. cuda_perf enables fused MoE, 256-row attention buckets and device sampling ...\"",
    "## ...",
    "",
    "# Results (5 lines, 2 takes each, the same voices and seeds)",
    "| Line | Voice            | Chars | Audio s | Current s (xRT) | Tested s (xRT) | Voice check |",
    "| 1    | malenord         | 15    | 1.1     | 1.48 (0.7)      | 0.29 (3.8)     | 0.90 / 0.91 |",
    "| ...  |                  |       |         |                 |                |             |",
    "Load 14.2 s -> 11.8 s. VRAM peak 7.8 -> 22.6 GiB of 24.0. Runaways 0 / 0. Refused rungs: none.",
    "Where the time went (medians): prepare 212 -> 64 ms; generate 26 -> 5.8 ms a frame; decode 41 -> 39 ms.",
    "",
    "# Earlier runs of this TTS on this PC (newest first)",
    "| Run              | What changed                                          | Median xRT | VRAM peak | Runaways |",
    "| 2026-12-19 02:31 | experts in VRAM, 4 CPU layers, cuda_perf, reuse prefill | 4.7        | 22.6 GiB  | 0        |",
    "Runs since the last gain of 5% or more: 0.",
    "",
    "# Plateau",
    "A gain under 5% in median speed is not substantial. If 5 or more runs have passed without a substantial gain, and you see no",
    "row left that would help, report as usual, then add the line \"Plateau likely reached: <why>\" and set \"plateau\": true.",
    "",
    "# Answer",
    "1. A short reading, at most 150 words: what the results show, and why each change you propose should help.",
    "2. Then exactly one JSON block in this format, with only the rows you change, every value a string:",
    "```json",
    "{\"schema\": \"pandorumllm.tts-parameters\", \"version\": 1, \"plateau\": false,",
    " \"families\": {\"fish_drama3\": {\"rows\": {\"cpu_expert_layers\": \"2\"}, \"note\": \"one line: why\"}}}",
    "```",
    "Never propose a row that is not listed above, or a value outside its values or bounds."].join("\n");
  const req = '<div class="opt-win"><div class="opt-winh"><span class="opt-wint">' + qmTip("Request", "What the model is sent - the default "
      + "instruction, with this PC, both settings, the results and this TTS's earlier runs filled in. Edit it as you like; Reset prompt "
      + "builds it again from the current run.") + '</span><span class="opt-hbtn"><button class="stop" title="the default instruction again, '
      + 'with the current settings, results and hardware - your edits are dropped">Reset prompt</button>'
      + '<button class="stop" title="the prompt as it stands, to paste into another AI">Copy prompt</button></span></div>'
    + '<div class="row opt-ask"><span class="opt-askl">' + qmTip("Model", "A running LLM server, asked as the panel asks its own jobs - "
      + "its call shows in the PandorumLLM terminal.") + '</span>'
    + '<select class="txt" style="width:220px"><option>GM \u00B7 port 1238</option><option>Dialogue \u00B7 port 1236</option></select>'
    + swToggle(true, "", "Thinking") + '<button class="go">Ask</button></div>'
    + '<textarea class="edit srved opt-prompt" rows="14" spellcheck="false">' + esc(PROMPT) + '</textarea></div>';
  const prop = [["CPU expert layers", "TTS: Expert placement", "cpu_expert_layers", "4", "2"],
                ["Codec window (frames)", "TTS: Codec and encoder", "codec_window_frames", "0", "32"],
                ["Codec overlap", "TTS: Codec and encoder", "codec_overlap", "off", "on"]];
  const res2 = '<div class="opt-win"><div class="opt-winh"><span class="opt-wint">' + qmTip("Response", "The model's reading, and the rows it "
      + "proposes - each checked against this TTS's spec before it is shown.") + '</span><span class="opt-hbtn">'
      + '<button class="stop" title="the Request, this Response, its settings file and the run, as one .zip - for a cloud AI if you like">Save as .zip</button></span></div>'
    + '<div class="opt-reply"><div class="opt-rh">GM \u00B7 14:02 \u00B7 thought for 41 s</div>'
    + '<div>Experts in VRAM took generating from 26 to 5.8 ms a frame, and the card has 1.4 GiB left at its peak. The 4 CPU expert '
    + 'layers add about 1.9 ms a frame; 2 should fit the free memory and save most of that. Reuse voice prefill cut preparing from 212 '
    + 'to 64 ms: keep it. On the two long lines the decode waits for the whole take - a codec window of 32 with overlap decodes while '
    + 'it generates. No runaways, and the voice check is unchanged, so quality held.</div></div>'
    + '<div class="opt-propw"><div class="opt-proph">' + qmTip("Proposed", "Each row the model would change: the value Test has now, and the one "
      + "it proposes. Apply loads them into Test; Optimize tests them.") + '</div>'
    + '<div class="opt-props">' + prop.map(function (r) {
        return '<div class="opt-prop"><span class="opt-pl">' + esc(r[0]) + ' ' + pgRefSpan(r[1], r[2]) + '</span>'
          + '<span class="opt-pv">' + esc(r[3]) + ' \u2192 <b>' + esc(r[4]) + '</b></span></div>'; }).join("") + '</div>'
    + '<div class="row" style="margin-top:10px"><button class="go">Apply proposed settings</button></div></div>'
    + '<div class="opt-plat"><b>\u26A0 Plateau likely reached</b> - how it reads when the model says so (another run\u2019s answer, shown as an '
    + 'example): \u201C6 runs since the last gain of 5% or more; every row that could still help has been tried.\u201D The panel also counts '
    + 'the runs itself, and says it under Results.</div></div>';
  const ask = '<div class="opt-asks">' + req + res2 + '</div>';
  // ---- the run's log ----
  const LOG = [
    ["02:31:04", "Optimize Drama 3 \u00B7 5 lines \u00B7 2 takes \u00B7 Current, then Test"],
    ["02:31:04", "Current: experts on disk, a cache of 8, pinned \u00B7 perf_mode off \u00B7 16 voices \u00B7 context 4096"],
    ["02:31:05", "TTS server stopping (pid 4412)"],
    ["02:31:19", "ready in 14.2 s \u00B7 22.9 GiB read at 1.6 GB/s \u00B7 VRAM 7.8 GiB \u00B7 pinned RAM 22.9 GiB"],
    ["02:31:24", "warm-up (not counted) \u00B7 \u26A1 0.78x realtime (4.00s \u2192 3.1s audio)"],
    ["02:31:26", "line 1 take 1 \u00B7 malenord \u00B7 \u26A1 0.74x realtime (1.49s \u2192 1.1s audio) \u00B7 prepare 212 ms \u00B7 generate 26 ms/frame \u00B7 decode 41 ms"],
    ["02:33:40", "Test: experts in VRAM, 4 CPU layers \u00B7 perf_mode cuda_perf \u00B7 reuse voice prefill"],
    ["02:33:52", "ready in 11.8 s \u00B7 VRAM 22.6 GiB \u00B7 1.4 GiB left"],
    ["02:34:16", "done \u00B7 median \u26A1 0.92x \u2192 4.71x realtime \u00B7 the run saved as logs/tts-optimizer/2026-12-19-0231-fish_drama3"]];
  const log = '<div class="opt-log">' + LOG.map(function (l) {
    return '<div><span class="opt-lt">' + l[0] + '</span> ' + esc(l[1]) + '</div>'; }).join("") + '<div class="opt-lt">\u2026 412 lines</div></div>';

  const head = '<div class="row opt-top"><span class="opt-title">TTS Optimizer</span>'
    + '<select class="txt ttsengsel" style="width:220px"><option>Drama 3</option></select>'
    + '<span class="ttssamp-pill on">IN USE</span><span style="flex:1"></span>'
    + '<button class="stop" title="close - nothing changes until Apply">\u2715</button></div>';
  window.__optHtml = '<div class="optbox">' + head
    + sec("This PC", "The parts this TTS runs on, what it loads on each, and how fast each part ran: Current \u2192 To "
        + "test, from the last run. Read from Windows, the NVIDIA driver and audio.cpp\u2019s own timing.") + hw + cols
    + sec("Test lines", "What both sides speak, each line in its own voice from the Sample Vault, through Audio Tags as "
        + "SkyrimNet\u2019s lines are - a TTS that takes no directions gets them removed. Five of different lengths by default; "
        + "add, remove or rewrite any.") + lines + go
    + sec("Results", "Both sides on the same lines, voices and seeds. Play any take; the run is kept in the panel\u2019s logs "
        + "folder until you delete it.") + res
    + sec("Ask a model", "Have one of your running LLM servers read the run and propose rows: the Request is what it is sent, the Response what it answers.") + ask
    + sec("Run log", "Every step, the server\u2019s start and each take with audio.cpp\u2019s own timing - also in the saved run.") + log
    + '</div>';
  // ---- the Sample Vault picker for a line ----
  const SAMPLES = ["malenord.wav", "femaleyoungeager.wav", "malecommoner.wav", "femalecommander.wav", "maleoldkindly.wav",
                   "femalenord.wav", "maleeventoned.wav", "femaleelfhaughty.wav", "malebrute.wav", "femalesultry.wav"]
    .map(function (n, i) { return { name: "samples/" + n, size: 300000 + i * 37000, at: Date.now() / 1000 - 86400 * (i + 2) }; });
  window.__sampleSel = "samples/malecommoner.wav";
  window.__optPick = '<div class="optbox optpick"><div class="row opt-top"><span class="opt-title">Voice for line 3</span><span style="flex:1"></span>'
    + '<button class="stop">\u2715</button></div>'
    + songPlayerHtml(SAMPLES, "optsmp", "sample")
    + '<div class="row" style="gap:10px;margin-top:12px"><button class="go">Use this voice</button><button class="stop">Cancel</button></div></div>';
  const css = document.createElement("style");
  css.textContent = [
    ".optbox{background:var(--card);border-radius:14px;padding:20px 24px;box-shadow:0 18px 60px rgba(0,0,0,.5);max-width:1180px}",
    ".optpick{max-width:560px}",
    ".opt-top{gap:12px;align-items:center;flex-wrap:wrap}.opt-title{font-size:18px;font-weight:800;letter-spacing:.3px}",
    ".opt-h{display:flex;align-items:center;gap:12px;justify-content:space-between}.opt-hbtn{display:flex;gap:8px;text-transform:none;letter-spacing:0;font-weight:600}",
    ".opt-hw{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:10px;margin:8px 0 4px}",
    ".opt-tile{background:#12161d;border-radius:10px;padding:10px 12px;border:1px solid color-mix(in srgb,var(--acc) 30%,transparent)}",
    ".opt-tn{font-weight:800;font-size:13.5px}.opt-tw{color:var(--dim);font-size:11.5px;margin:1px 0 6px}",
    ".opt-tf{font-size:12.5px;margin-bottom:6px}.opt-tl{font-size:12px;line-height:1.5;margin-top:4px}",
    ".opt-k{display:block;color:var(--dim);font-size:10.5px;text-transform:uppercase;letter-spacing:.06em}",
    ".opt-a{color:var(--dim)}.opt-b{color:#fff}.opt-b.ok,.opt-good{color:var(--ok)}",
    ".opt-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:22px}.opt-col{min-width:0}",
    ".optbox .ttsprm .pcell{box-shadow:none;padding-left:0}.optbox .ttsprm .pcell.optchg{box-shadow:inset 3px 0 0 var(--ok);padding-left:8px}",
    ".opt-v{font-size:13px;color:#fff;gap:8px}.opt-takes .selwrap,.opt-takes select,.opt-takes .selbtn{width:84px!important;min-width:0!important}",
    ".opt-src{font-size:10.5px;padding:1px 7px}.opt-src.opt-you{color:var(--acc)}.opt-src.opt-panel{color:var(--ok)}.opt-src.opt-audiocpp{color:var(--dim)}",
    ".opt-was{color:var(--dim);font-size:11px;margin-left:6px}",
    ".opt-drop{border:1.5px dashed color-mix(in srgb,var(--acc) 45%,transparent);border-radius:10px;padding:14px;margin:14px 0 4px;text-align:center}",
    // the two columns' rows at one height, so each row of Current sits level with its row in Test
    ".opt-cols .ttsprm .pcell{min-height:38px;box-sizing:border-box}.opt-h{min-height:34px;box-sizing:border-box}",
    ".opt-dropin{color:var(--dim);font-size:12.5px;line-height:1.9}.opt-dropic{font-size:16px;color:var(--acc)}",
    ".opt-line{gap:10px;align-items:flex-start;margin:12px 0;flex-wrap:nowrap}.opt-n{width:16px;color:var(--dim);padding-top:7px;font-weight:700}",
    ".opt-text{flex:1;min-width:0;resize:vertical;font:inherit;font-size:13px;line-height:1.45;padding:8px 11px!important}",
    ".opt-lv{display:flex;flex-direction:column;gap:3px;width:190px;flex:none}.opt-voice{text-align:left;white-space:nowrap}",
    ".opt-len{font-size:11px;color:var(--dim)}.opt-x{min-width:0;padding:4px 9px}",
    ".opt-go{align-items:center;gap:16px;flex-wrap:wrap;margin:16px 0 6px}.opt-prog{display:flex;align-items:center;gap:10px;color:var(--dim);font-size:12.5px}",
    ".opt-bar{display:inline-block;width:160px;height:6px;border-radius:3px;background:#22262e;overflow:hidden}.opt-bar span{display:block;height:100%;background:var(--acc)}",
    ".opt-boxes{justify-content:flex-start!important}",
    ".optbox .hbox{background:#12161d;border-radius:9px;padding:5px 11px;min-width:74px;text-align:center;box-sizing:border-box;border:1px solid color-mix(in srgb,var(--acc) 45%,transparent);box-shadow:0 0 12px -3px color-mix(in srgb,var(--acc) 70%,transparent)}",
    ".optbox .hbox .hb-v{color:#fff;font-size:14px;font-weight:600;line-height:1.25}.optbox .hbox .hb-l{color:var(--dim);font-size:10.5px;line-height:1.3}",
    ".optbox .headnow{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 10px}",
    ".opt-tblw{overflow-x:auto}.opt-x2{font-size:13px;margin-left:8px;font-variant-numeric:tabular-nums;white-space:nowrap}.optplay{min-width:0;padding:2px 8px}",
    ".opt-parts{font-size:12.5px;margin:8px 0}.opt-after{gap:10px;margin-top:10px;flex-wrap:wrap}",
    ".opt-ask{gap:12px;align-items:center;flex-wrap:wrap}.opt-reply{margin-top:10px;background:#0d0f13;border-radius:10px;padding:10px 12px;font-size:13px;line-height:1.55}",
    ".opt-rh{color:var(--dim);font-size:11.5px;margin-bottom:4px}.opt-rows{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}",
    ".opt-asks{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:22px;align-items:start}",
    ".opt-win{min-width:0}.opt-winh{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:34px;margin-bottom:6px}",
    ".opt-wint{font-size:12.5px;font-weight:800;text-transform:uppercase;letter-spacing:.06em}.opt-wint .qmtip{text-transform:uppercase}",
    ".opt-prompt{width:100%;font-family:Consolas,ui-monospace,monospace!important;font-size:12px!important;line-height:1.5;margin-top:10px;white-space:pre-wrap;min-height:320px}",
    ".opt-propw{margin-top:14px}.opt-proph{font-size:12px;font-weight:700;margin-bottom:6px}",
    ".opt-props{display:flex;flex-direction:column;gap:6px}",
    ".opt-prop{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;background:#101318;border-radius:9px;padding:7px 12px;"
      + "box-shadow:0 0 16px -1px rgba(0,0,0,.9);font-size:13px}",
    ".opt-pl{min-width:0}.opt-pv{font-variant-numeric:tabular-nums;white-space:nowrap;color:var(--dim)}.opt-pv b{color:var(--ok)}",
    ".opt-plat{margin-top:14px;font-size:12.5px;line-height:1.55;color:var(--warn);background:#16130a;border-radius:9px;padding:8px 12px}",
    ".opt-log{background:#0a0c10;border-radius:10px;padding:10px 12px;font-family:ui-monospace,Consolas,monospace;font-size:12px;line-height:1.6;max-height:220px;overflow:auto}",
    ".opt-lt{color:var(--dim)}",
    // THE VAULT LISTS AS BOXES (item 20): each clip a box of its own with a black glow, as item 18's download rows, the
    // ▶ inside it; chosen, the black glow gives way to the accent's around the whole box
    ".vaultfield .songlist{display:flex;flex-direction:column;gap:10px;padding:8px 10px 10px}",
    ".vaultfield .songrow{height:auto!important;min-height:50px;box-sizing:border-box;padding:7px 12px!important;border-bottom:none!important;"
      + "border-radius:10px;background:#101318!important;box-shadow:0 0 16px -1px rgba(0,0,0,.9);transition:box-shadow .18s,background .18s}",
    ".vaultfield .songrow:hover{background:#141820!important}",
    // the page's rule that pulls a row's first button 16 px left (main .row > button:first-child) is not for a boxed row
    ".vaultfield .songrow > button:first-child{margin-left:0!important}",
    ".vaultfield .songrow.sel{background:#12160f!important;box-shadow:0 0 11px -2px color-mix(in srgb,var(--acc) 75%,transparent),"
      + "0 0 3px 0 color-mix(in srgb,var(--acc) 55%,transparent)}"].join("\n");
  document.head.appendChild(css);
};
