// SHOWCASE (patch55 item 15): the TTS page's "TTS Samplers" section becomes "TTS Parameters" - a list of runtime rows,
// laid out as a server card's rows (group heads, label, blue reference, control), above the sampler chips, which are
// unchanged. Each row is read from the installed audio.cpp's model spec: a TTS whose spec does not name a row's option
// sees it dimmed, saying why (patch35's rule: never disabled). Drawn by the patch53 panel's own helpers (pgrpHead,
// pgRefSpan, numCtlHtml, swToggle, ttsSampChips) with the session options of audio.cpp v0.9.8-mr3-acemusic's specs.
window.__ttspInject = function (SESS) {
  // [group, label, options a TTS may name (the first it names is sent), Sampler Guide entry, control]
  const ROWS = [
    ["Speed", "Speed preset", ["perf_mode"], "TTS: Speed preset", "sel"],
    ["Speed", "Attention", ["attention"], "TTS: Attention", "sel"],
    ["Speed", "Free graphs after each line", ["mem_saver"], "TTS: Graph memory", "bool"],
    ["Weights", "Weight type", ["weight_type"], "TTS: Weight type", "sel"],
    ["Weights", "Codec weight type", ["codec_weight_type"], "TTS: Weight type", "sel"],
    ["Experts", "Expert placement", ["disk_experts"], "TTS: Expert placement", "place"],
    ["Experts", "CPU expert layers", ["cpu_expert_layers"], "TTS: Expert placement", "int"],
    ["Experts", "Expert cache size", ["expert_cache_size"], "TTS: Expert placement", "int"],
    ["Experts", "Pin experts in RAM", ["pin_experts"], "TTS: Expert placement", "auto3"],
    ["Voices", "Prepared voices", ["*cache"], "TTS: Voice cache", "int"],
    ["Voices", "Voice cache folder", ["reference_cache_dir"], "TTS: Voice cache", "text"],
    ["Voices", "Reuse voice prefill", ["reuse_reference_prefill"], "TTS: Reference prefill", "bool"],
    ["Voices", "Reference prefill mode", ["reference_prefill_mode"], "TTS: Reference prefill", "sel"],
    ["Voices", "Speaker encoder runs on", ["encoder_backend"], "TTS: Codec and encoder", "sel"],
    ["Codec", "Codec runs on", ["codec_backend"], "TTS: Codec and encoder", "sel"],
    ["Codec", "Codec window (frames)", ["codec_window_frames"], "TTS: Codec and encoder", "int"],
    ["Codec", "Codec overlap", ["codec_overlap"], "TTS: Codec and encoder", "bool"],
    ["Context", "Context length", ["context_length"], "TTS: Context and KV cache", "int"],
    ["Context", "KV cache type", ["kv_cache_type"], "TTS: Context and KV cache", "sel"]];
  // what the panel itself sends today, or under item 14 (Drama 3's speed); a row a user sets overrides it
  const PANEL = { fish_drama3: { perf_mode: "cuda_perf", disk_experts: "auto", cpu_expert_layers: "4", expert_cache_size: "8",
                                 pin_experts: "auto", codec_backend: "same", context_length: "4096" } };
  const VALS = { perf_mode: { omnivoice: ["off", "flash_attention"] } };   // a spec that names the option but not its values
  // the showcase's examples: one row set by hand on the TTS in use (so marked for a restart), and auto's reading
  const USER = { fish_drama3: { reference_cache_slots: "24" } };
  const PLACED = { fish_drama3: "VRAM" };
  const PLACED_WHY = "auto, the panel's: in VRAM - the TTS card's free memory holds the file with room to spare (an example: 22.9 GiB file, 23.6 GiB free)";

  const tipFor = function (fam, name, o) {
    const d = (o && o.description) || "";
    return (d ? "audio.cpp: " + d + "  " : "") + "Applied when the TTS server starts.";
  };
  // um: the values set by hand for this TTS (the TTS page's own, or the Optimizer's right side); placedAs: auto's reading
  const rowHtml = function (fam, r, inUse, um, placedAs) {
    const pk = SESS[fam] || { session: {}, cache: [] }, spec = pk.session || {};
    const name = r[2][0] === "*cache" ? (pk.cache || [])[0] : r[2].find(function (o) { return !!spec[o]; });
    const o = name ? spec[name] || {} : null;
    const UM = um || USER[fam] || {};
    const user = UM[name], pd = r[2][0] === "*cache" ? (name ? "16" : "") : (PANEL[fam] || {})[name];
    const flagShown = name ? name + ((pk.cache || []).length > 1 && r[2][0] === "*cache" ? " \u2026" : "") : r[2][0].replace("*cache", "reference_cache_slots");
    let dim = "", ctl;
    if (!name) dim = "Not taken by " + ttsPackShort(fam) + ".";
    const placed = UM.disk_experts === "vram" ? "VRAM" : UM.disk_experts === "disk" ? "disk" : (placedAs || PLACED[fam] || "disk");
    if (!dim && (name === "expert_cache_size" || name === "pin_experts") && placed === "VRAM")
      dim = "Ignored while the experts are in VRAM - audio.cpp: \"ignored in resident mode\".";
    if (!dim && name === "codec_overlap" && !Number(UM.codec_window_frames || 0))
      dim = "Needs a Codec window above 0 - audio.cpp: \"needs codec_window_frames > 0\".";
    if (!dim && name === "reuse_reference_prefill" && placed !== "VRAM")
      dim = "Needs the experts in VRAM - audio.cpp: \"in an offline session with resident experts\".";
    const def = o && o.default !== undefined ? String(o.default) : "";
    // a spec that names an option but lists no values gets a text box, as a chip's editor does (ttsSampEdit)
    const k = r[4] === "sel" && !((o && o.values) || ((VALS[name] || {})[fam])) ? "text" : r[4];
    const attrs = 'data-act="ttsParam" data-fam="' + esc(fam) + '" data-key="' + esc(name || r[2][0]) + '"';
    if (k === "sel") {
      const vals = (o && o.values) || ((VALS[name] || {})[fam]) || [];
      const first = !name ? "\u2014" : pd ? pd + " (panel)" : (def ? def + " (audio.cpp)" : "audio.cpp\u2019s");
      ctl = '<select ' + attrs + '><option value="">' + esc(first) + '</option>' + vals.map(function (v) {
        return '<option value="' + esc(v) + '"' + (user === v ? " selected" : "") + '>' + esc(v) + '</option>'; }).join("") + '</select>';
    } else if (k === "place") {
      ctl = '<select ' + attrs + '><option value="">' + (name ? "auto: " + esc(placed) + " (panel)" : "\u2014") + '</option>'
        + ["vram", "disk"].map(function (v) { return '<option value="' + v + '"' + (user === v ? " selected" : "") + '>' + (v === "vram" ? "VRAM" : "disk") + '</option>'; }).join("") + '</select>';
    } else if (k === "auto3") {
      ctl = '<select ' + attrs + '><option value="">' + (name ? "auto (panel)" : "\u2014") + '</option>'
        + ["true", "false"].map(function (v) { return '<option value="' + v + '"' + (user === v ? " selected" : "") + '>' + (v === "true" ? "on" : "off") + '</option>'; }).join("") + '</select>';
    } else if (k === "bool") {
      const on = String(user !== undefined ? user : (pd !== undefined ? pd : def)) === "true";
      ctl = swToggle(on, attrs);
    } else if (k === "text") {
      ctl = '<input class="edit ptext" type="text" value="' + esc(user || "") + '" placeholder="' + esc(!name ? "" : r[4] === "text" ? "off" : (pd || def || "audio.cpp\u2019s")) + '" ' + attrs + '>';
    } else {
      const lo = o && o.min !== undefined ? o.min : 0, hi = o && o.max !== undefined ? o.max : 65536;
      ctl = numCtlHtml({ id: "tts-" + fam, key: name || r[2][0], v: user || "", ph: name ? (pd || def) : "", lo: lo, hi: hi, step: 1,
                         act: "ttsParam", ract: "ttsParamRange", smin: lo, smax: Math.min(hi, 256), sv: user || pd || def || 0 });
    }
    const rst = inUse && user !== undefined ? '<span class="ttssamp-rst">(\u27F3 restart)</span>' : "";
    const why = dim || tipFor(fam, name, o) + (r[4] === "place" ? "  " + PLACED_WHY : "");
    return '<div class="pcell ptight' + (dim ? " pdim" : "") + '" data-opt="' + esc(name || "") + '" data-taken="' + (name ? "1" : "0") + '" title="' + esc(why) + '">'
      + '<span class="plab hint">' + esc(r[1]) + ' ' + pgRefSpan(r[3], flagShown) + rst + '</span>'
      + '<span class="pctl">' + ctl + '</span></div>';
  };
  window.__ttspRow = rowHtml; window.__ttspRows = ROWS; window.__ttspPanel = PANEL;
  window.ttsParamRows = function (fam) {
    const inUse = fam === ttsPick();
    let g = "", h = "";
    ROWS.forEach(function (r) {
      if (r[0] !== g) { g = r[0]; h += pgrpHead("ttsprm", g); }
      h += rowHtml(fam, r, inUse);
    });
    return '<div class="ttsprm"><div class="pgrid">' + h + '</div></div>';
  };
  window.ttsSampBlock = function (st) {
    const fam = ttsSampViewFam(), act = ttsPick(), inUse = fam === act, shortNm = ttsPackShort(fam);
    return '<div class="tsect">TTS Parameters</div>'
      + '<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;margin:2px 0 6px">'
      + '<span id="tts-samp-lbl" style="font-weight:600;font-size:13px;color:var(--dim);white-space:nowrap">'
      + qmTip("Parameters for", "Each TTS's own runtime rows and samplers, read from the installed audio.cpp's model_specs. "
        + "A row or chip its spec does not name is dimmed, and says why. Hover a row for audio.cpp's own words; "
        + "its bracketed name opens its Sampler Guide card.") + '</span>'
      + '<select class="txt ttsengsel" id="tts-samp-fam" data-act="ttsSampFamSel" style="max-width:250px;min-width:160px;flex:0 1 250px">'
      + ttsEngOpts(fam) + '</select>'
      + '<span class="ttssamp-pill' + (inUse ? ' on' : '') + '">' + (inUse ? 'IN USE' : 'NOT IN USE') + '</span>'
      + '<button class="stop ttsprm-reset" data-act="ttsSampReset" data-fam="' + esc(fam) + '" title="Reset: clear the rows and chips set here, back to '
      + esc(shortNm) + '&#39;s defaults" aria-label="Reset to ' + esc(shortNm) + ' defaults">\u21BA</button>'
      + '<span class="cbgo"><button class="cbbuild" data-act="ttsOptOpen" data-fam="' + esc(fam) + '" title="Optimize: test '
      + esc(shortNm) + '&#39;s settings on this PC, current against proposed">Optimize</button></span></div>'
      + '<div class="ttsprm-h">' + qmTip("Runtime", "How the TTS loads and runs: speed, weights, experts, voice cache, codec "
        + "and context. Sent as the model's session options when the TTS server starts, so a change to the TTS in use is "
        + "marked \u27F3 restart. Empty rows take the panel's value, or audio.cpp's.") + '</div>'
      + ttsParamRows(fam)
      + '<div class="ttsprm-h">' + qmTip("Samplers", "Sent with every line: a change applies to the next one. Right-click "
        + "a chip for its Sampler Guide card.") + '</div>'
      + '<div id="tts-samp-chips" style="margin-bottom:8px">' + ttsSampChips(window.__ttsDiag || window.__ttsSpecs || {}) + '</div>';
  };
  // the row spacing of a server card (.slotgrid .pgrid / .pcell / .pgrp), for these rows too
  const css = document.createElement("style");
  css.textContent = ".ttsprm .pgrid{gap:0;margin-top:0}.ttsprm .pcell{margin-bottom:12px;box-shadow:inset 3px 0 0 var(--warn);padding-left:8px}"
    + ".ttsprm .pgrp{margin:14px 0 10px;padding-top:12px}.ttsprm .pctl select,.ttsprm .pctl .selwrap{width:190px}.ttsprm .pctl input.ptext{width:190px}.ttsprm .pgrp:first-child{margin-top:4px;padding-top:0;border-top:0}"
    + ".ttsprm-h{font-size:12.5px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;margin:16px 0 4px;"
    + "padding-bottom:5px;border-bottom:1px solid var(--line, rgba(255,255,255,.12))}"
    + ".ttsprm-h .qmtip{text-transform:uppercase}"
    + "button.ttsprm-reset{font-size:19px;line-height:1;padding:4px 10px;min-width:0}"
    + ".ttsprm .pcell.optchg{box-shadow:inset 3px 0 0 var(--acc)}";
  document.head.appendChild(css);

  // THE SAMPLER GUIDE: a section of its own on the TTS tab, before the sampler cards
  const E = [
    { tts: true, name: "TTS: Speed preset", flag: "perf_mode", range: "off \u00B7 cuda_perf \u00B7 flash_attention, by TTS",
      how: "<p>audio.cpp's own speed preset for a TTS. <b>off</b> keeps the model's normal path. What the other values turn on is the model's own:</p>"
        + "<p><b>Drama 3</b>, cuda_perf: fused MoE, 256-row attention buckets and device sampling. <b>Qwen3-TTS</b>, cuda_perf: packed projections, "
        + "optimized cache writes, f16 KV and convolution weights, stateful streaming decoding and KV alignment 256; flash_attention: flash attention. "
        + "<b>BreezeTTS 2</b>, cuda_perf: batched CFG on CUDA. <b>VoxCPM2</b>, cuda_perf: packed attention and MLP projections. <b>DramaBox</b> and "
        + "<b>OmniVoice</b>, flash_attention: the optimized attention path (on OmniVoice, not with Free graphs after each line).</p>"
        + "<p>audio.cpp: these \"may change audio\" - a take differs from one made with off. The panel sends cuda_perf to Drama 3 on CUDA. "
        + "Applied when the TTS server starts.</p>" },
    { tts: true, name: "TTS: Attention", flag: "attention", range: "auto \u00B7 flash \u00B7 eager \u00B7 mixed, by TTS",
      how: "<p>How the model computes attention. <b>auto</b> probes the backend and falls back to eager on GPUs without a flash kernel "
        + "(audio.cpp's example: sm70). <b>flash</b> asks for flash attention; <b>eager</b> turns it off. Qwen3-TTS's default <b>mixed</b> "
        + "uses flash attention for cached decoding, and a value set here overrides its speed preset's.</p>"
        + "<p>Taken by Higgs TTS 3, BreezeTTS 2, Qwen3-TTS, M5-TTS and VoxMel. Applied when the TTS server starts.</p>" },
    { tts: true, name: "TTS: Graph memory", flag: "mem_saver", range: "on \u00B7 off",
      how: "<p>Releases the model's cached runtime graphs after each request - on some TTS its staged weights too - to lower its "
        + "peak VRAM. Off keeps them for the next line, which is faster. audio.cpp's default is off, except on VoxCPM2. "
        + "On OmniVoice it cannot be combined with flash_attention.</p><p>Applied when the TTS server starts.</p>" },
    { tts: true, name: "TTS: Weight type", flag: "weight_type / codec_weight_type", range: "native \u00B7 f16 \u00B7 bf16 \u00B7 q8_0 \u2026, by TTS",
      how: "<p>The storage type of the model's matmul weights (codec_weight_type: its codec's), converted as the TTS server loads the "
        + "file. <b>native</b> keeps the file's own. A smaller type takes less VRAM and can run faster, at some cost in quality; a larger "
        + "one cannot add quality the file does not hold.</p><p>Taken by 20 of the panel's TTS. Drama 3 is not among them: its "
        + "packages set their own types. Applied when the TTS server starts.</p>" },
    { tts: true, name: "TTS: Expert placement", flag: "disk_experts / cpu_expert_layers / expert_cache_size / pin_experts", range: "auto \u00B7 VRAM \u00B7 disk",
      how: "<p>For a mixture-of-experts TTS (Drama 3, ZONOS2, ZONOS3): where its routed experts live. Drama 3 picks 8 of its 256 experts "
        + "a layer for every frame of audio.</p><p><b>VRAM</b> keeps them all on the GPU - the fast way. <b>disk</b> reads them from the "
        + "file as they are needed into a cache of <b>Expert cache size</b> slots a layer (8 to 256): it trades speed for memory, and a "
        + "small cache misses on nearly every frame. <b>Pin experts in RAM</b> keeps the file in page-locked RAM, so a miss is a copy "
        + "rather than a disk read. <b>auto</b>, the panel's: VRAM when the TTS card's free memory holds the file with room to spare; "
        + "otherwise disk, pinned when the free RAM holds the file.</p><p><b>CPU expert layers</b> (Drama 3): how many of its 40 expert "
        + "banks are kept and run on the CPU. audio.cpp's starting settings for a 24 GB card: 4 with Q4_K experts, 0 with its other "
        + "packages - measured on a 96 GB card, in its words. Applied when the TTS server starts.</p>" },
    { tts: true, name: "TTS: Voice cache", flag: "reference_cache_slots (each TTS its own) / reference_cache_dir", range: "slots \u00B7 0 = off",
      how: "<p><b>Prepared voices</b>: how many NPC voices a TTS keeps encoded and ready, the least recently used dropped first; a hit "
        + "needs the very same sample. Each TTS names its own option - reference_cache_slots, voice_cache_slots, conditionals_cache_slots, "
        + "voice_prompt_cache_slots and others - and the row sends the one it names. The panel sends 16.</p><p><b>Voice cache folder</b> "
        + "(Fish Audio S2, Drama 3): keeps the encoded voices on disk across restarts, keyed by the build, the codec, the options, the "
        + "device and the sample. Empty keeps them in memory only. Applied when the TTS server starts.</p>" },
    { tts: true, name: "TTS: Reference prefill", flag: "reuse_reference_prefill / reference_prefill_mode", range: "by TTS",
      how: "<p><b>Reuse voice prefill</b> (Drama 3): prefills a voice's sample once and reuses that state for the next line in the same "
        + "voice - with the experts in VRAM. audio.cpp: it \"changes sampled output relative to monolithic prefill\".</p><p><b>Reference "
        + "prefill mode</b> (Higgs TTS 3): auto keeps the existing behaviour; audio.cpp advises exact \"if repeated voice-cloning requests "
        + "produce excessive repetition or unexpectedly long, mostly silent output\", at some cost in prefill time. Applied when the TTS "
        + "server starts.</p>" },
    { tts: true, name: "TTS: Codec and encoder", flag: "codec_backend / codec_window_frames / codec_overlap / encoder_backend", range: "by TTS",
      how: "<p><b>Codec runs on</b> (Drama 3): the selected backend (same) or the CPU. <b>Codec window</b> (Fish Audio S2, Drama 3): "
        + "decodes the finished audio in windows of this many frames, bounding the codec's memory; 0 decodes the whole line in one graph, "
        + "about 5 MiB of device memory a frame. audio.cpp: \"Try 32 where the whole decode does not fit on the device.\" <b>Codec "
        + "overlap</b> decodes those windows while the model is still generating, and needs a window above 0.</p><p><b>Speaker encoder "
        + "runs on</b> (ZONOS2, ZONOS3): the CPU, its default, or the session's backend. It only speeds a voice's first line: the voice "
        + "cache skips the encoder after that. Applied when the TTS server starts.</p>" },
    { tts: true, name: "TTS: Context and KV cache", flag: "context_length / kv_cache_type", range: "by TTS",
      how: "<p><b>Context length</b> (Drama 3): the cache's room for the prompt and the generated frames, the voice sample included. "
        + "audio.cpp's default is 2048; the panel sends 4096. <b>KV cache type</b> (Drama 3, Qwen3-TTS): the storage precision of the "
        + "attention cache, f16 or f32 - not the weights'. Applied when the TTS server starts.</p>" }];
  E.forEach(function (e) { PG_TTS.push(e); });
  window.__ttspGuide = function () {
    const sec = function (a, b) { return '<div class="pg-sec">' + a + '<span class="pg-sub">' + b + '</span></div>'; };
    return sec("TTS runtime parameters", "how each TTS loads and runs - the rows of TTS Parameters")
      + pgFams(E, [["Runtime", E.map(function (e) { return e.name; })]]);
  };
};
