// patch59 showcase: items 1-3, 4, 8, 10, 11, 13-18, drawn with the patch58 hotfix1 panel's own helpers and classes.
// Every figure is an example. Nothing here is wired: the controls are inert copies of the panel's.
(function () {
  const Q = function (t) { return qmTip("", t); };
  const css = '<style id="p59css">'
    + '.p59cap{margin:20px 0 8px;color:var(--dim);font-size:12.5px}.p59cap b{color:var(--txt)}'
    + '.p59was{opacity:.55}'
    + '.p59term{font:12px Consolas,monospace;background:#0a0c10;border-radius:8px;padding:10px 12px;color:#c9ced6;overflow-x:auto;white-space:pre-wrap;word-break:break-word;line-height:1.7;'
    + 'box-shadow:0 0 0 1px #1d2026}'
    + '.p59term .ok{color:var(--ok)}.p59term .wa{color:var(--warn)}.p59term .er{color:#ff5d5d}.p59term .dm{color:#7d8592}'
    + '.p59dlg{max-width:560px;padding:16px 18px;border-radius:10px;background:#14171d;box-shadow:0 0 0 1px #2b2f37,0 12px 40px rgba(0,0,0,.5)}'
    + '.p59dlg p{margin:0 0 10px;line-height:1.6}.p59dlg ul{margin:0 0 12px 18px;padding:0;line-height:1.7}'
    + '.p59warn{color:var(--warn);line-height:1.55;margin-top:6px;font-size:12.5px}'
    + '.p59grid{display:grid;grid-template-columns:repeat(2,minmax(300px,1fr));gap:14px 28px;margin-top:6px}'
    + '@media (max-width:760px){.p59grid{grid-template-columns:1fr}}'
    + '</style>';
  const sel = function (opts, cur) {
    return '<select>' + opts.map(function (o) { return '<option' + (o[0] === cur ? " selected" : "") + (o[2] || "") + '>' + esc(o[1]) + '</option>'; }).join("") + '</select>';
  };
  const sw = function (on) { return swToggle(on, ""); };

  // ---------------------------------------------------------------- items 1-3: Hub › Converter › Basalt › Build
  const startTip = "These rows start as Basalt’s published pack, Qwen4-35B-A3B-NVFP4.basalt (32.0 GiB): routed experts NVFP4, "
    + "the dense projections and the output head as int8 rows, the n-gram table IQ4_NL, vision and both drafters inside. "
    + "Two things one convert.py run cannot do - the hyper-connections as FP8 rows and one copy of each tensor - are separate passes: "
    + "Basalt’s published layout below runs them after the Build. Basalt computes its expert statistics with vLLM; here they come from the Imatrix row.";
  window.__b1 = css
    + '<div class="hint" style="width:auto;margin-top:4px">Qwen4-35B-A3B · qwen4 · 66.9 GB · 40 layers · 256 experts</div>'
    + '<h4 class="hubh3" style="margin-top:14px">1 &middot; Quant ' + Q(startTip) + '</h4><div class="p59grid">'
    + bconvRow("Experts in MXFP8 at layers", "experts-mxfp8", '<input class="edit" style="width:160px" placeholder="e.g. 0,5,10-12">',
               "The layers whose routed experts are MXFP8, rounded once from BF16 - the others NVFP4")
    + bconvRow("Dense projections", "dense-q8-0 / dense-i8", sel([["q6", "Q6_K - convert.py’s default"], ["q8", "Q8_0"], ["i8", "int8 rows - Basalt’s published pack"]], "i8"),
               "The attention, GDN and shared-expert projections: Q6_K (convert.py’s default), Q8_0 (--dense-q8-0), or int8 rows with one FP32 scale each "
               + "(--dense-i8 only) - the form Basalt’s published pack holds, read by the GPU’s int8 units")
    + bconvRow("N-gram table", "ple-q", sel([["iq4", "IQ4_NL - Basalt’s published pack"], ["q8", "Q8_0 - ~9.6 GiB larger"]], "iq4"),
               "The PLE n-gram table’s rows: IQ4_NL, 90 B a row (10.7 GiB for this checkpoint), or Q8_0, 170 B a row (20.3 GiB). Basalt reads the table "
               + "from the SSD as tokens need it, so its size costs disk space - RAM only with Per-layer embeddings set to RAM on the server card. "
               + "Basalt measured the IQ4_NL table at +0.0040 ± 0.0013 KLD against Q8_0 (docs/precision/qwen4-35b-a3b.md)")
    + bconvRow("Head as int8 rows", "head-i8", sw(true), "The output head as int8 rows, one FP32 scale per row, rounded once from the BF16 lm_head - as Basalt’s published pack")
    + bconvRow("Basalt’s published layout", "hc-fp8 / one-copy", sw(true),
               "Two more convert.py passes after the Build, as Basalt builds its own pack: --splice --hc-fp8 writes the hyper-connections as FP8 rows, then "
               + "--one-copy keeps each tensor once - the head only as int8 rows, the dense pool out of the gguf section. About 1-2 GiB smaller; the "
               + "Build needs free space for two packs while it runs. Off: one convert.py run, as before")
    + bconvRow("Vision", "no-vision", sel([["on", "kept - the checkpoint’s vision tower"], ["off", "left out"]], "on"), "The vision tower the checkpoint holds, packed in or left out")
    + bconvRow("Drafter", "drafter", '<select class="msel"><option style="color:var(--ok)">Qwen4-35B-A3B-DFlash2</option></select>',
               "A drafter checkpoint packed in beside the model - Qwen4’s DFlash 2")
    + '</div>';
  const cell = function (ty) { return '<span class="convcell ' + convTier(ty) + '">' + esc(ty) + '</span>'; };
  const idx = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  window.__b2 = '<h4 class="hubh3" style="margin-top:6px">2 &middot; Tensors</h4><div class="bcvmap"><div class="bcvrow">'
    + '<span class="bcvlab" style="width:auto;margin-right:6px">N-gram table</span>' + cell("IQ4_NL") + '<span style="width:18px"></span>'
    + '<span class="bcvlab" style="width:auto;margin-right:6px">Output head</span>' + cell("INT8") + '</div>'
    + '<div class="bcvband"><div class="bcvrow"><span class="bcvlab">layer</span>' + idx.map(function (i) { return '<span class="bcvnum">' + i + '</span>'; }).join("") + '</div>'
    + '<div class="bcvrow"><span class="bcvlab">Attention, GDN, shared</span>' + idx.map(function () { return cell("INT8"); }).join("") + '</div>'
    + '<div class="bcvrow"><span class="bcvlab">Experts</span>' + idx.map(function () { return cell("NVFP4"); }).join("") + '</div></div>'
    + '<div class="convkey" style="margin-top:8px"><span><i class="convcell c8"></i>FP8, MXFP8, Q8_0, INT8</span><span><i class="convcell c6"></i>Q6_K</span>'
    + '<span><i class="convcell c4"></i>NVFP4, IQ4_NL</span></div></div>';
  window.__b3 = installProgressHtml({ running: true, pct: 61, step: "step 2 of 3 - the hyper-connections as FP8 rows: convert.py --splice … --hc-fp8 - 412 of 676 sections", eta: 95 },
                                    "Building Qwen4-35B-A3B.i1-NVFP4-DI8-hi8.basalt", "")
    + '<div class="hint" style="width:auto;margin-top:12px">Check only shows the three runs; only the first takes --dry-run:</div>'
    + '<div class="p59term">1  convert.py --checkpoint …\\Qwen4-35B-A3B --drafter …\\Qwen4-35B-A3B-DFlash2 --expert-stats …\\imatrix.npz\n'
    + '      --ple-q iq4_nl --dense-i8 only --head-i8 --out …\\Qwen4-35B-A3B.i1-NVFP4-DI8-hi8.step1.basalt\n'
    + '2  convert.py --splice ….step1.basalt --checkpoint …\\Qwen4-35B-A3B --hc-fp8 --out ….step2.basalt\n'
    + '3  convert.py --one-copy --splice ….step2.basalt --out …\\Qwen4-35B-A3B.i1-NVFP4-DI8-hi8.basalt</div>'
    + '<div class="hint" style="width:auto;margin-top:8px;line-height:1.6">Each step’s input is deleted once the next has written its pack. '
    + 'Free space for two packs is checked before step 1 (~66 GiB here).</div>';

  // ---------------------------------------------------------------- items 4 and 18: Settings › Backend Engines › Runtimes
  const base = pyEngine();
  const panelPy = Object.assign({}, base, {
    engName: "The panel’s Python",
    lineDefs: [{ id: "3.15", label: "Python 3.15", set: {}, short: "python.org, by winget", who: "python.org’s Python, installed and updated by winget" }],
    lines: { "3.15": "3.15.3" }, tree: {}, installedLine: "3.15", version: "3.15.3", behind: false, next: "", kind: "64-bit", err: "",
    need: "The panel runs on it - Python’s standard library alone", use: null,
    headTip: "The Python the panel runs on. It needs Python’s standard library alone: no package is installed on it. Its updates are winget’s - Windows’ own "
      + "installer - and a newer line installs beside it." });
  const panelBtn = '<button class="mandybtn" disabled title="installed and current">Update</button>';
  const oldLine = '<div class="instfield" style="margin-top:-6px"><div class="instrow">' + instPill("Python 3.14.9", INST.dim, "")
    + ' <span class="hint" style="width:auto">also installed - the panel no longer runs on it</span> '
    + '<button class="mandybtn mandyfix" title="winget uninstall --id Python.Python.3.14 --exact - never the Python in use">Uninstall</button></div></div>';
  const llPkgs = [[1, '<button class="mandybtn" aria-expanded="false">\u25B8 Converter’s packages (40)</button>',
                   instPill("as the panel’s lock names them", INST.ok, "")]];
  const llPy = Object.assign({}, base, {
    engName: "llama.cpp’s Python",
    lineDefs: [{ id: "3.14", label: "Python 3.14", set: {}, short: "python-build-standalone, from github.com",
                 who: "llama.cpp’s converter’s own Python: python-build-standalone’s CPython build, from github.com, checked against its release’s SHA256SUMS" }],
    lines: { "3.14": "3.14.11" }, tree: { "3.14": llPkgs }, installedLine: "3.14", version: "3.14.11", behind: false, next: "", kind: "64-bit", err: "", use: null,
    need: "llama.cpp’s converter runs on it - a Python of its own (3.14.11), apart from the panel’s",
    headTip: "Hub › Converter’s Python: an environment in llama.cpp-convert-py, made from its own python-build-standalone CPython - not the panel’s. "
      + "Its 40 packages are the panel’s lock for its minor, each wheel checked against PyPI’s sha256. Install and Update are Hub › Converter’s own." });
  const llBtn = '<button class="mandybtn" disabled title="installed and current">Update</button> '
    + '<button class="mandybtn mandyfix" title="its own Python and its environment are deleted; the Converter cannot convert a safetensors checkpoint until it is installed again">Uninstall</button>';
  window.__r1 = '<div class="card set" style="max-width:860px">'
    + tsectTip("Runtimes", "What the panel and its launches run on.", '<button class="stop">Check Now</button>')
    + instEngineField("The panel’s Python", panelPy, "rt", panelBtn, null) + oldLine
    + instEngineField("llama.cpp’s Python", llPy, "rt", llBtn, null)
    + '<div class="hint" style="width:auto;margin:6px 0 0">Basalt’s, Basalt-Ada’s and Basalt-Ampere’s Python follow, as today (each with its Uninstall, since hotfix1).</div></div>';
  const uRow = function (name, pills, tip) {
    return '<div class="instfield"><div class="instrow">' + instHead(name, tip) + ' <button class="mandybtn" disabled>Update</button> '
      + '<button class="mandybtn mandyfix">Uninstall</button> ' + pills + '</div></div>';
  };
  window.__r2 = '<div class="card set" style="max-width:860px">'
    + uRow("llama.cpp", instPill("Installed b13518 · CUDA 13.4", INST.ok, ""), "Each llama.cpp build the panel installed - one Uninstall for each line")
    + uRow("audio.cpp", instPill("Installed v0.9.8-mr3 · CUDA 13", INST.ok, ""), "Each audio.cpp build the panel installed")
    + uRow("CUDA 13 runtime", instPill("Installed 13.4 · shared by every Basalt build", INST.ok, ""), "The CUDA 13 runtime Basalt’s builds share")
    + '<div class="hint" style="width:auto;margin-top:8px;line-height:1.6">Each is refused, with its reason, while an install, an update, a Build or the Performance Test '
    + 'runs, or while a server it runs is up.</div></div>';
  window.__r3 = '<div class="p59dlg"><p><b>Uninstall llama.cpp b13518 (CUDA 13.4)?</b></p>'
    + '<p>Its folder, llama.cpp-cuda-13.4, is deleted (~412 MB). No llama.cpp server can start on this line until it is installed again; '
    + 'its launchers and the cards’ settings stay.</p><div class="row" style="gap:10px"><button class="stop" style="color:#ff5d5d">Uninstall</button>'
    + '<button class="stop">Cancel</button></div></div>'
    + '<div class="p59cap"><b>Refused</b> - said as a cornerNote and in the panel log, no pop-up:</div>'
    + '<div class="p59term"><span class="wa">Not uninstalled.</span> llama.cpp CUDA 13.4 runs Server 2 - stop it first: its files are in use</div>';

  // ---------------------------------------------------------------- item 8: the allocator's Basalt rows
  const R = { engine: "basalt" };
  const rowsOf = function (list) {
    return list.map(function (x) {
      return { k: x[0], lab: x[1], val: x[2] || "", cls: x[3] || "", dest: x[4] || "", dcls: vramDestCls(x[4] || "", R), tip: x[5] || "",
               dtip: x[4] === "VRAM" ? "On the GPU, as Basalt reports it." : x[4] === "RAM" ? "In system memory, as Basalt reports it."
                 : x[4] ? "Read from the pack on the disk as it is needed." : "" };
    });
  };
  const head = [["hdr", "Qwen4-35B-A3B.i1-NVFP4-DI8-hi8.basalt", "", "vhdr"], ["hdrAt", "2026-12-19 22:33:05  ·  Basalt", "", "vhdrat"],
                ["b-experts", "Experts", "16.9 GiB", "", "VRAM"], ["b-weights", "Weights", "1.71 GiB", "", "VRAM"],
                ["b-draft", "Draft head", "112 MiB", "", "VRAM"], ["b-kv", "KV cache", "170 MiB", "", "VRAM"], ["b-compute", "Compute", "61 MiB", "", "VRAM"],
                ["total", "Total", "18.9 GiB", "vt", "VRAM"], ["b-loaded", "Loaded", "19.4 GiB in 12.6 s", "vmeas"], ["b-freeLoaded", "Free once it loaded", "3.81 GiB", "vmeas"]];
  const was = head.concat([["b-ramExperts", "Experts in RAM", "4.57 GiB", "voff", "RAM"], ["b-checkpoints", "Checkpoints", "632 MiB", "vd", "RAM"],
                ["b-embRam", "Token embedding", "515 MiB", "vd", "RAM"], ["b-codebooks", "Draft codebooks", "243 MiB", "vd", "RAM"],
                ["b-ple", "Per-layer embeddings", "10.7 GiB", "voff", "Disk \u00b7 on demand"], ["held", "Held on the card", "20.0 GiB", "vmeas"],
                ["shared", "In shared memory", "7.30 GiB", "vheld"]]);
  const backupTip = "Replies read every expert from the card - Basalt: \u201cexperts live in VRAM 16.9 GiB (100%) … RAM 0.0 GiB (0%)\u201d. This is a "
    + "page-locked copy for the cache slots Basalt lends: a long prompt read borrows up to 3.45 GiB of them, an image up to 3.53 GiB. While lent, "
    + "those experts come from this copy over the card’s PCIe link (6.7 GB/s here), or from the SSD for the 1,320 slots the copy does not cover.";
  const now = head.concat([["b-ramExperts", "Experts (backup) in RAM", "4.57 GiB", "voff", "RAM", backupTip],
                ["b-checkpoints", "Checkpoints", "632 MiB", "vd", "RAM"], ["b-embRam", "Token embedding", "515 MiB", "vd", "RAM"],
                ["b-codebooks", "Draft codebooks", "243 MiB", "vd", "RAM"],
                ["b-imgEnc", "Image encoder (pinned)", "864 MiB", "vd", "RAM", "Basalt: \u201cimage encoder staged: 864 MiB of weights in pinned memory, an image borrows up to "
                 + "3.53 GiB of expert-cache slots while it is read\u201d"],
                ["b-ple", "Per-layer embeddings", "10.7 GiB", "voff", "Disk \u00b7 on demand"], ["held", "Held on the card", "20.0 GiB", "vmeas"],
                ["shared", "In shared memory \u00b7 page-locked RAM", "7.30 GiB", "vheld", "", "Basalt’s own page-locked RAM - the RAM rows above, mapped for the card. "
                 + "Not the card’s memory spilling into RAM: the card holds every row above it."]]);
  const vcard = function (model) {
    const el = document.createElement("div");
    el.className = "vramline vramcard";
    vramPatch(el, rowsOf(model));
    el.querySelectorAll(".vnew").forEach(function (v) { v.classList.remove("vnew"); });
    return '<div class="vramline vramcard" style="display:block">' + el.innerHTML + '</div>';
  };
  window.__a1 = vcard(was);
  window.__a2 = vcard(now);

  // ---------------------------------------------------------------- items 14-17: launching Basalt
  window.__l1 = '<div class="pcell stack" style="max-width:520px"><span class="plab hint">Per-layer embeddings '
    + '<span class="pnolink">[ple-io]</span> ' + Q("How Basalt reads the n-gram table: direct reads its rows from the pack on the SSD as tokens need "
    + "them; RAM reads the whole table into RAM at the start and keeps it locked there for the server’s life.") + '</span>'
    + '<span class="pctl">' + sel([["direct", "direct"], ["ram", "ram"]], "ram") + '</span></div>'
    + '<div class="p59warn">The n-gram table takes 10.7 GiB of RAM, locked while the server runs - 9.3 GiB is free now. Direct reads it from the SSD.</div>';
  window.__l2 = '<div class="p59dlg"><p><b>Start Server 1 (Basalt) on the GIGABYTE RTX 5090?</b></p>'
    + '<p>Basalt loads alone on its card. These stop first, and start again once Server 1 serves - or if its start fails:</p>'
    + '<ul><li>Server 2 - h2o-lightning-4b-Q4_K_M.gguf (llama.cpp)</li></ul>'
    + '<div class="row" style="gap:10px"><button class="stop" style="color:var(--acc)">Stop and start</button><button class="stop">Cancel</button></div></div>';
  window.__l3 = '<div class="p59term">'
    + '[23:07:09] ▶ Launch All - Basalt first, one at a time: Server 1 (GIGABYTE RTX 5090), then Server 3 (ASUS RTX 3090)\n'
    + '[23:07:09] <span class="dm">WAIT</span>  Server 1: for the song server to finish loading first\n'
    + '[23:07:31] <span class="dm">RAM</span>   Server 1: needs ~9.6 GiB (its last run 6.6 GiB, Basalt’s floor 1.0, its reserve 2.0) - 14.2 GiB available\n'
    + '[23:07:31] SPAWN Server 1: GIGABYTE RTX 5090\n'
    + '[23:07:44] <span class="ok">✅ Server 1: GIGABYTE RTX 5090 serving on :1236 - loaded in 13 s</span>\n'
    + '[23:07:44] <span class="dm">RAM</span>   Server 3: needs ~16.1 GiB (n-gram table in RAM 10.7, image encoder 0.8, checkpoints 0.6, the rest 1.0, '
    + 'floor 1.0, reserve 2.0) - 7.2 GiB available, nothing else loading\n'
    + '[23:07:44] <span class="wa">✖ Server 3: ASUS RTX 3090 not started - ~16.1 GiB of RAM needed, 7.2 GiB available. '
    + 'Frees most: Per-layer embeddings direct (10.7 GiB), Vision off (0.8 GiB)</span>\n'
    + '[23:07:44] SPAWN Server 2: GIGABYTE RTX 5090\n'
    + '[23:07:45] ▶ TTS, then lip sync\n'
    + '\n'
    + '<span class="dm">Every wait ends on the server’s own state - no timer. The song server, started before Launch All:</span>\n'
    + '[23:21:09] <span class="dm">WAIT</span>  Server 1: for the song server to finish loading first\n'
    + '[23:23:40] <span class="dm">WAIT</span>  Server 1: the song server serves - starting Server 1 (Basalt)\n'
    + '<span class="dm">or, had it failed:</span>\n'
    + '[23:23:40] <span class="wa">WAIT  Server 1: the song server stopped before serving - starting Server 1 (Basalt)</span>\n'
    + '<span class="dm">The RAM check is read once, after those waits: nothing else is loading then.</span></div>';

  // ---------------------------------------------------------------- items 10, 11 and 13: terminal lines and the card
  window.__t1 = '<div class="p59cap"><b>Item 10 - the Proxy terminal.</b> Today, then proposed: a queued row shows its own time; the wait stays.</div>'
    + '<div class="p59term"><span class="dm">today     </span>[23:39:20.87] 🧪 Meta            [1238]    3263 /    97          tok   4175 / 174 tps     6.284 sec  (⏳ 4.9 s)\n'
    + '<span class="ok">proposed  </span>[23:39:20.87] 🧪 Meta            [1238]    3263 /    97          tok   4175 / 174 tps     1.384 sec  (⏳ 4.9 s)\n'
    + '<span class="ok">proposed  </span>[23:39:22.86] 🏃 ActionEval      [1238]   11341 /     4          tok   5840 / 124 tps     1.997 sec  (⏳ 6.3 s)\n'
    + '<span class="dm">as today  </span>[23:39:24.57] 😲 SRE             [1238]    3780 /   154          tok   5060 / 162 tps     4.620 sec</div>'
    + '<div class="p59cap"><b>Item 11 - the Server Terminal.</b> A pack switch says what it changed:</div>'
    + '<div class="p59term">[23:16:56] Server 1: GIGABYTE RTX 5090 - settings taken from Gemma-4-31B-A.basalt, the last model of its type on this card:\n'
    + '           RAM reserve (MiB) 2048 → Basalt’s default, Context size 24576 → 32768</div>'
    + '<div class="p59cap"><b>Item 13 - the card once it serves.</b> The two notices are gone from its top; the Server Terminal keeps them, with:</div>'
    + '<div class="p59term"><span class="er">[23:10:02] Server 1: stopped before serving - model …basalt: …</span>\n'
    + '<span class="er">[23:10:02] Server 1: stopped before serving - no model passed its checks: …</span>\n'
    + '<span class="ok">[23:17:42] Server 1: resolved: Basalt: stopped before serving - model …basalt: …</span>\n'
    + '<span class="ok">[23:17:42] Server 1: resolved: Basalt: stopped before serving - no model passed its checks: …</span>\n'
    + '[23:17:42] ✅ Server 1: GIGABYTE RTX 5090 serving on :1236 - loaded in 13 s</div>'
    + '<div class="hint" style="width:auto;margin-top:6px">The Server Terminal’s red or amber dot stays lit until the terminal is opened.</div>';
})();
