// patch62 showcase: the verifier - each engine, Python and tool matched against the release the panel would install
// (items 1-4), drawn with the patch61 panel's own field builders and classes (pwshFieldHtml, pyFieldHtml, llPyFieldHtml,
// instEngineField, instPill, instHead, tsectTip, engCheckHtml, installProgressHtml, srvTermPaint). The Runtimes values are
// the owner's (his screenshots of 20 Dec 20:54 and 21:09); every other figure is an example. Nothing here is wired.
(function () {
  const css = '<style id="p62css">'
    + '.p62cap{margin:22px 0 8px;color:var(--dim);font-size:12.5px;line-height:1.6;max-width:860px}.p62cap b{color:var(--txt)}'
    + '.p62was{opacity:.6}'
    + '.p62ask{margin:2px 0 14px;padding:9px 12px;border-radius:8px;background:rgba(255,255,255,.035);line-height:1.7;font-size:12.5px;max-width:820px}'
    + '.p62ask .row{gap:8px;margin-top:6px}'
    + '.p62term{max-height:none!important;height:auto!important;white-space:pre-wrap;overflow-wrap:anywhere}'
    + '.p62card{display:inline-block;max-width:640px;padding:10px 12px;background:#12161d;border-radius:10px;font-size:12px;line-height:1.55;color:#dfe6ef;'
    + 'border:1px solid color-mix(in srgb,var(--acc) 40%,transparent);margin:6px 0 10px}'
    + '.p62card code{font-size:11px}.p62card .ff{font:11.5px Consolas,"SF Mono",monospace;color:#cfe3f5}'
    + '.p62new .tsect{display:flex;align-items:baseline;flex-wrap:wrap;row-gap:6px}.p62new .tsect .qm{margin-left:6px}'
    + '.p62new .tsect .engchk{margin:0;padding:3px 7px;color:var(--acc)}.p62new .tsect .engchk:first-of-type{margin-left:24px}.p62new .tsect .engchk+.engchk{margin-left:8px}'
    + '.p62new .tsect .engchk[disabled]{opacity:.55}'
    + '</style>';
  const keep = { state: state, rcptPill: window.rcptPill, engCheckHtml: window.engCheckHtml, installFor: window.installFor };
  const cap = function (t) { return '<div class="p62cap">' + t + '</div>'; };
  const card = function (inner, max) { return '<div class="card set" style="max-width:' + (max || 860) + 'px">' + inner + '</div>'; };
  const T = function (s) { return esc(s); };

  // ---------------------------------------------------------------- the owner's Runtimes, as his screenshots show it
  const pk40 = [];
  ["annotated-doc", "anyio", "certifi", "charset-normalizer", "filelock", "fsspec", "gguf", "huggingface-hub", "idna", "jinja2", "markupsafe", "mpmath",
   "networkx", "numpy", "packaging", "protobuf", "pyyaml", "regex", "requests", "safetensors", "sentencepiece", "sympy", "tokenizers", "torch", "tqdm",
   "transformers", "typing-extensions", "urllib3", "mistral-common", "pydantic", "pydantic-core", "annotated-types", "typing-inspection", "jsonschema",
   "jsonschema-specifications", "referencing", "rpds-py", "attrs", "pillow", "tiktoken"].forEach(function (n) { pk40.push([n, "x", "x"]); });
  const owner = Object.assign({}, keep.state || {}, {
    runtimes: { win: true,
      ps: { ok: true, version: "7.7.1", own: true, path: "C:\\…\\powershell\\pwsh.EXE", dir: "powershell", latest: { ver: "7.7.1" }, releases: "https://github.com/PowerShell/PowerShell/releases" },
      py: { version: "3.15.3", minor: "3.15", bits: 64, winget: true, latest: {}, lines: [{ minor: "3.15", latest: "3.15.3" }], path: "C:\\…\\Python315\\pythonw.exe" },
      llpy: { state: "ok", python: "3.15.3", want: "2026-11-06", newest: "3.15", ownPython: { version: "3.15.3", xy: "315" }, pkgs: pk40, hasConv: true,
              dir: "llama.cpp-convert-python" } },
    installs: {} });
  state = owner;
  window.installFor = function () { return {}; };

  const rtCard = function () {
    return card(tsectTip("Runtimes", "What the panel and its launches run on.", engCheckHtml("rt"))
      + '<div>' + pwshFieldHtml() + '</div><div>' + pyFieldHtml() + '</div><div>' + llPyFieldHtml() + '</div>');
  };

  // today: patch61's receipts as his PC has them - none for PowerShell, the panel's Python and llama.cpp's Python (its
  // environment has one since his Reinstall, the row shows the worse)
  owner.receipts = { pwsh: { state: "none", what: "PowerShell 7" }, python: { state: "none", what: "the panel's Python 3.15.3" },
                     "llpy-python": { state: "none", what: "llama.cpp's own Python" }, "llpy-env": { state: "ok", what: "llama.cpp's Python environment", n: 4211 } };
  window.engCheckHtml = function (pg) { return keep.engCheckHtml(pg); };
  window.rcptPill = keep.rcptPill;
  const today = rtCard();

  // proposed: the verified pill first (item 1), the Install ID beside it (item 4); Verify
  // beside Check Now (item 3)
  const V = {
    pwsh: { v: "ok", rel: "7.7.1", tip: "Matched 20 Dec 21:40 against PowerShell 7.7.1 - PowerShell-7.7.1-win-x64.zip from github.com/PowerShell/PowerShell, "
      + "its SHA-256 as GitHub publishes it (9f3a…0c21): 1,163 files, each byte for byte. Checked again at every panel start and every server launch.",
      inst: false, instTip: "installed before the panel gave install IDs - its next update through the panel gives it one" },
    python: { v: "ok", rel: "python.org 3.15.3", tip: "Matched 20 Dec 21:41 against Python 3.15.3 for 64-bit Windows - python.org's installer as winget installs it "
      + "(its SHA-256 in winget's package record), its packages unpacked by Windows into a scratch folder: 3,402 files, each byte for byte; Tcl/Tk and the test "
      + "suite not installed here - not required. Python's compiled caches are in no release: removed, and written again from these files.",
      inst: false, instTip: "not installed or updated through the panel since it gave install IDs - verified all the same, which is what counts" },
    llpy: { v: "ok", rel: "3.15.3 · lock 2026-11-06", tip: "Matched 20 Dec 21:43: its Python against python-build-standalone 20261215's "
      + "cpython-3.15.3+20261215-x86_64-pc-windows-msvc-install_only.tar.gz (the release's SHA256SUMS), 2,946 files; its 40 packages against the panel's lock 2026-11-06, "
      + "each wheel's SHA-256 as the lock pins it, 4,211 files. pip's own records and launchers are its install's, not a release's - named, not compared.",
      inst: true, id: "a41c07e9", instTip: "Install ID a41c07e9 - updated through the panel 20 Dec 21:05: its Python (python-build-standalone 20261215) and its 40 packages (the lock 2026-11-06), both parts - an update fetches the Python again too" } };
  // THE TWO LABELS' TOOLTIPS - on hover, and pinned by a click on the label itself; no "?" marker (the owner, 21:23-21:24):
  // what the label means, then this install's own facts
  const VER_TIP = "Verified: every file of this install is byte for byte the release the panel would install for it - that release "
    + "downloaded from its publisher and checked against the publisher's SHA-256. Matched at every panel start, every install or update, "
    + "and every start of a server or tool that runs it. Differs: a file changed, missing or added since - the start goes on and says so. "
    + "Not verified - no published release: the release this install says it is was never published, so there is nothing to match it "
    + "against. Not verified - not checked yet: it is matched at the panel's next start, or now with Verify All.";
  const NC_TIP = "not matched against its release yet - it is at the panel's next start, or now with Verify All.";
  const ID_TIP = "Install ID: \u2705 - the panel installed or updated this itself and gave it an ID. N/A - installed before the panel "
    + "gave install IDs, by hand, or by another installer; its next install or update through the panel gives it one. Information only - "
    + "what counts is Verified.";
  const vPill = function (k) {
    const x = V[k];
    if (!x) return "";
    const nc = x.v === "nc";
    return " " + instPill(x.v === "ok" ? "verified · " + x.rel : x.v === "diff" ? "differs from " + x.rel : nc ? "not verified - not checked yet" : "not verified - " + x.rel,
                          x.v === "ok" ? INST.ok : INST.warn, VER_TIP + "\n\nThis one: " + (nc ? NC_TIP : x.tip), "p62tip")
      + " " + instPill("Install ID: " + (x.inst ? "\u2705" : "N/A"), x.inst ? INST.ok : INST.dim, ID_TIP + "\n\nThis one: " + x.instTip, "p62tip");   // ✅ green (21:44)
  };
  window.rcptPill = function (key) {
    const k = Array.isArray(key) ? (key[0] === "llpy-python" ? "llpy" : key[0]) : key;
    return vPill(k);
  };
  const verifyBtn = function (pg, busy) {
    return ' <button class="stop engchk" title="Match every install on this page against the release the panel would install - downloads each once, its size said first"'
      + (busy ? " disabled" : "") + '>' + (busy ? "Verifying..." : "Verify All") + '</button>';
  };
  // "Check Now" is "Check for updates" (item 7, the owner 21:30) - its button, its busy word
  const ck0 = keep.engCheckHtml;
  keep.engCheckHtml = function (pg) { return ck0(pg).replace(">Check Now<", ">Check for updates<"); };
  window.engCheckHtml = function (pg) { return keep.engCheckHtml(pg) + verifyBtn(pg); };
  keep.instHead = window.instHead;
  window.instHead = function (text, tip) { return keep.instHead(text, tip).replace('<span class="qm">?</span>', "").replace(" qmtip", ""); };
  const proposed = '<div class="p62new">' + rtCard() + '</div>';

  // ---------------------------------------------------------------- Verify, asked and running (items 2-3)
  window.engCheckHtml = function (pg) { return keep.engCheckHtml(pg) + verifyBtn(pg, true); };
  const lf = function (name, ver, line, pill, extra) {
    return instEngineField(name, { lineDefs: [{ id: line, label: line === "cu13" ? "CUDA 13" : line === "vk" ? "Vulkan" : "CPU", short: "" }], lines: { [line]: ver },
      installedLine: line, version: ver, kind: "", engName: name, need: extra || "", rcpt: pill }, "llama", "", null);
  };
  V["llama:cuda"] = { v: "ok", rel: "b13518", inst: true, tip: "Matched against llama.cpp b13518 - llama-b13518-bin-win-cuda-13.1-x64.zip and cudart-llama-bin-win-cuda-13.1-x64.zip, "
    + "GitHub's SHA-256 for each: 74 files, each byte for byte.", instTip: "Install ID 5d2e8b30 - installed through the panel 18 Dec 14:12, llama.cpp b13518 from github.com" };
  V["llama:vulkan"] = { v: "diff", rel: "b13518", inst: true, tip: "Against llama.cpp b13518 (llama-b13518-bin-win-vulkan-x64.zip): ggml-vulkan.dll - its content differs; "
    + "ggml-vulkan.dll.bak - not in the release. Its servers start, and say so.", instTip: "Install ID 0c94f1d7 - installed through the panel 18 Dec 14:15, llama.cpp b13518 from github.com" };
  V["llama:cpu"] = { v: "nv", rel: "no published release", inst: false, tip: "llama-server.exe reports b13502-dirty - a build from source, which llama.cpp never "
    + "published; nothing to compare it with. It runs as it is.", instTip: "not installed through the panel - put in by hand" };
  // before its first match: each of the three not checked yet (the ask and the run views)
  const vSave = { cuda: V["llama:cuda"].v, vk: V["llama:vulkan"].v, cpu: V["llama:cpu"].v };
  V["llama:cuda"].v = V["llama:vulkan"].v = V["llama:cpu"].v = "nc";
  const ask = '<div class="p62ask">Verify All matches the three llama.cpp installs here against their releases - each downloaded once more, checked against GitHub\'s SHA-256, '
    + 'compared file by file and deleted after: <b>1.9 GB</b> (CUDA 13 b13518 1.48 GB · Vulkan b13518 0.42 GB); the CPU build reports b13502-dirty, which llama.cpp never published - nothing to download for it. Nothing on an install is changed.'
    + '<div class="row"><button class="go">Start</button><button class="stop">Cancel</button></div></div>';
  const run = installProgressHtml({ what: "verify", running: true, pct: 38, step: "matching llama.cpp CUDA 13 b13518 - 1 of 3 · 562 MB of 1.48 GB", at: Date.now() / 1000 },
                                  "Verifying llama.cpp", "verifyCancel");
  window.engCheckHtml = function (pg) { return keep.engCheckHtml(pg) + verifyBtn(pg, false); };
  const llAsk = '<div class="p62new">' + card(tsectTip("llama.cpp", "", engCheckHtml("llama")) + ask
    + lf("llama.cpp CUDA", "b13518", "cu13", "llama:cuda", "Every llama.cpp server on CUDA runs it")
    + lf("llama.cpp Vulkan", "b13518", "vk", "llama:vulkan", "Every llama.cpp server on Vulkan runs it")
    + lf("llama.cpp CPU", "b13502", "cpu", "llama:cpu", "Every llama.cpp server on the CPU runs it")) + '</div>';
  window.engCheckHtml = function (pg) { return keep.engCheckHtml(pg) + verifyBtn(pg, true); };
  V["llama:cuda"].v = "run"; const okCuda = V["llama:cuda"];
  const vPill0 = vPill;
  window.rcptPill = function (key) {
    if (key === "llama:cuda") return " " + instPill("being matched", INST.dim, VER_TIP + "\n\nThis one: downloading its release to match it", "p62tip")
      + " " + instPill("Install ID: \u2705", INST.ok, ID_TIP + "\n\nThis one: " + V["llama:cuda"].instTip, "p62tip");
    return vPill0(key);
  };
  const llRun = '<div class="p62new">' + card(tsectTip("llama.cpp", "", engCheckHtml("llama")) + '<div style="margin:2px 0 14px;max-width:820px">' + run + '</div>'
    + lf("llama.cpp CUDA", "b13518", "cu13", "llama:cuda", "Every llama.cpp server on CUDA runs it")
    + lf("llama.cpp Vulkan", "b13518", "vk", "llama:vulkan", "Every llama.cpp server on Vulkan runs it")
    + lf("llama.cpp CPU", "b13502", "cpu", "llama:cpu", "Every llama.cpp server on the CPU runs it")) + '</div>';
  V["llama:cuda"].v = vSave.cuda; V["llama:vulkan"].v = vSave.vk; V["llama:cpu"].v = vSave.cpu;
  window.rcptPill = function (key) { return vPill0(key); };
  window.engCheckHtml = function (pg) { return keep.engCheckHtml(pg) + verifyBtn(pg, false); };
  const llDone = '<div class="p62new">' + card(tsectTip("llama.cpp", "", engCheckHtml("llama"))
    + lf("llama.cpp CUDA", "b13518", "cu13", "llama:cuda", "Every llama.cpp server on CUDA runs it")
    + lf("llama.cpp Vulkan", "b13518", "vk", "llama:vulkan", "Every llama.cpp server on Vulkan runs it")
    + lf("llama.cpp CPU", "b13502", "cpu", "llama:cpu", "Every llama.cpp server on the CPU runs it")) + '</div>';
  const diffCard = '<div class="p62card"><b>differs from b13518</b> - against llama.cpp b13518, <code>llama-b13518-bin-win-vulkan-x64.zip</code>:'
    + '<br><span class="ff">ggml-vulkan.dll</span> - its content differs'
    + '<br><span class="ff">ggml-vulkan.dll.bak</span> - not in the release'
    + '<br><span style="color:var(--dim)">Its servers start, and say so. Repair installs b13518 again, then matches it.</span></div>';

  // ---------------------------------------------------------------- a start that finds a difference: warned, and goes on
  const st = SRVT;
  const notesWas = st.notes;
  const t0 = Math.floor(new Date(2026, 11, 20, 21, 52, 4).getTime() / 1000);
  st.notes = [
    { id: 1, sid: "slot1", kind: "ok", label: "Server 1", at: t0, text: "llama.cpp CUDA 13 b13518 and PowerShell 7.7.1 - verified" },
    { id: 2, sid: "slot2", kind: "warn", label: "Server 2", at: t0 + 3, text: "\u26A0 llama.cpp Vulkan b13518 differs from its release - ggml-vulkan.dll changed, ggml-vulkan.dll.bak added · the start goes on" },
    { id: 3, sid: "slot3", kind: "ok", label: "Server 3", at: t0 + 9, text: "Basalt 0.10.0, the CUDA 13 runtime, Basalt's Python 3.13.11 and its 14 packages, PowerShell 7.7.1 - verified" },
    { id: 4, sid: "tts", kind: "warn", label: "TTS", at: t0 + 15, text: "audio.cpp CUDA - not verified, not checked yet: it is matched at the panel's start · the start goes on" }];
  const pre = document.createElement("pre");
  pre.id = "srvterm"; pre.className = "tail srvtermbox p62term";
  const wrap = $("srvterm");
  if (wrap) wrap.id = "srvterm-real";
  document.body.appendChild(pre);
  srvTermPaint();
  const term = '<div class="srvterm">' + pre.outerHTML.replace(' id="srvterm"', "") + '</div>';
  pre.remove();
  if (wrap) wrap.id = "srvterm";
  st.notes = notesWas;
  const errs = '<pre class="tail p62term" style="padding:10px 12px">[2026-12-20 21:52:07] WARN  [verify] Server 2: llama.cpp Vulkan b13518 differs from its release - '
    + 'ggml-vulkan.dll (content), ggml-vulkan.dll.bak (added) - the start went on</pre>';

  // ---------------------------------------------------------------- a Basalt build's Python follows the build (item 8)
  const pins9 = [["numpy", "2.5.3"], ["jinja2", "3.1.6"], ["markupsafe", "3.0.3"], ["regex", "2026.9.10"], ["pyyaml", "6.0.3"], ["tqdm", "4.70.1"],
                 ["pillow", "12.3.0"], ["pypdf", "7.0.1"], ["psutil", "7.2.2"]];
  state = Object.assign({}, owner, { basalt: Object.assign({}, (keep.state || {}).basalt || {}, { builds: { ampere: {
    label: "Basalt-Ampere", installed: true, version: "0.7.2",
    env: { ok: true, python: "3.14.2", for: "0.7.2", pkgs: pins9.map(function (r) { return { name: r[0], pinned: r[1], version: r[1] }; }),
           stale: "Python 3.14.5 is the newest that works with Basalt-Ampere 0.7.2's pins - 3.14.2 installed" },
    own: { version: "3.14.2", minor: "3.14" }, reqs: pins9 } } }) });
  const bpy = basaltPyFieldHtml("ampere");
  state = owner;
  const blog = function (lines) {
    return '<pre class="tail p62term" style="padding:10px 12px;line-height:1.75">' + lines.map(function (l) {
      return '<span style="color:' + (l[0] === "ok" ? "var(--ok)" : l[0] === "py" ? "var(--acc)" : "var(--txt)") + '">' + esc(l[1]) + '</span>';
    }).join("\n") + '</pre>';
  };
  const upd = blog([["", "\uD83D\uDCE6 Installing Basalt-Ampere 0.7.4 (an example) in Basalt-Ampere"],
    ["", "\u2B07 basalt-v0.7.4-ampere.1-windows-x64.zip (402 MB)"],
    ["ok", "\u2705 Basalt-Ampere 0.7.4 is in place"],
    ["py", "\uD83D\uDC0D Basalt-Ampere's Python: 0.7.4 pins 9 packages for Python 3.12 to 3.14 - the newest that has every one is 3.14; "
          + "python-build-standalone's newest 3.14 is 3.14.5, newer than the 3.14.2 here"],
    ["", "\u2B07 cpython-3.14.5+20261215-x86_64-pc-windows-msvc-install_only.tar.gz (31 MB) - its SHA256SUMS checked"],
    ["ok", "\u2705 Python 3.14.5 for Basalt-Ampere"],
    ["py", "\uD83D\uDCE6 Basalt-Ampere's environment: 9 packages as 0.7.4 pins them - numpy 2.5.3 \u2192 2.6.0, pillow 12.3.0 \u2192 12.4.0, "
          + "each wheel checked against PyPI's sha256"],
    ["ok", "\u2705 Basalt-Ampere 0.7.4 - its Python 3.14.5 and 9 packages, verified"]]);
  const kept = blog([["ok", "\u2705 Basalt-Ampere 0.7.5 is in place"],
    ["py", "\uD83D\uDC0D Basalt-Ampere's Python 3.14.5 is the newest that works with 0.7.5's pins, and its packages are the ones 0.7.5 pins - kept"]]);
  const first = blog([["ok", "\u2705 Basalt-Ada 0.9.0 is in place"],
    ["py", "\uD83D\uDC0D Basalt-Ada's Python: 0.9.0 pins 9 packages - the newest Python with every one is 3.14 (3.14.5); none here yet"],
    ["ok", "\u2705 Python 3.14.5 for Basalt-Ada"],
    ["ok", "\u2705 Basalt-Ada's environment - 9 packages as 0.9.0 pins them, each checked against PyPI's sha256"]]);
  // ---------------------------------------------------------------- llama.cpp's Python: on the Converter page alone, and following its converter (items 9-10)
  window.engCheckHtml = function (pg) { return keep.engCheckHtml(pg) + verifyBtn(pg); };
  const rtNoLl = '<div class="p62new">' + card(tsectTip("Runtimes", "What the panel and its launches run on.", engCheckHtml("rt"))
    + '<div>' + pwshFieldHtml() + '</div><div>' + pyFieldHtml() + '</div>') + '</div>';
  const cEnv = { state: "ok", python: "3.15.3", pkgs: pk40.map(function (r) { return [r[0], "", ""]; }), want: "2026-11-06", dir: "llama.cpp-convert-python", base: "3.15.3" };
  const cS = { env: cEnv, python: { state: "ok", mods: [], differ: [], weak: [] }, test: { ok: true }, has: true, custom: false };
  // today's Converter field, drawn by today's own functions (its "?" in the name, its receipt pill, no Uninstall)
  const ihNow = window.instHead, rpNow = window.rcptPill;
  window.instHead = keep.instHead; window.rcptPill = keep.rcptPill;
  let cToday = "";
  try { cToday = convPyField(cS); } catch (x) { cToday = '<div class="hint">' + esc(String(x)) + '</div>'; }
  window.instHead = ihNow; window.rcptPill = rpNow;
  window.rcptPill = function (key) { return vPill(Array.isArray(key) ? (key[0] === "llpy-python" ? "llpy" : key[0]) : key); };
  const keepCtl = window.convEnvCtl;
  window.convEnvCtl = function (e, noConv, rt) { return keepCtl(e, noConv, rt) + uninstallBtn("llpy", "", "python", false, "delete llama.cpp's Python - its environment and its own CPython"); };
  let cField = "";
  try { cField = convPyField(cS).replace(" Runtimes shows it too", ""); } catch (x) { cField = '<div class="hint">' + esc(String(x)) + '</div>'; }
  window.convEnvCtl = keepCtl;
  // the Converter page's Python drawn as Runtimes draws it (the owner, 22:12): its line row and its folding package tree,
  // the lock's 40 packages for Python 3.15 at their versions; the check row kept
  const lock40 = [["annotated-doc", "0.0.5"], ["anyio", "4.16.0"], ["certifi", "2026.10.23"], ["charset-normalizer", "3.5.2"], ["click", "8.5.0"],
    ["colorama", "0.4.6"], ["filelock", "4.2.9"], ["fsspec", "2026.9.0"], ["h11", "0.16.0"], ["hf-xet", "1.8.0"], ["httpcore", "1.0.9"], ["httpx", "0.28.1"],
    ["huggingface-hub", "1.33.0"], ["idna", "3.20"], ["jinja2", "3.1.6"], ["markdown-it-py", "4.2.0"], ["markupsafe", "3.0.4"], ["mdurl", "0.1.2"],
    ["mpmath", "1.3.0"], ["networkx", "3.7"], ["numpy", "2.5.5"], ["packaging", "26.3"], ["protobuf", "7.36.2"], ["pygments", "2.21.0"], ["pyyaml", "6.0.4"],
    ["regex", "2026.9.29"], ["requests", "2.34.2"], ["rich", "15.0.0"], ["safetensors", "0.8.0"], ["sentencepiece", "0.2.3"], ["setuptools", "81.0.0"],
    ["shellingham", "1.5.4"], ["sympy", "1.14.0"], ["tokenizers", "0.22.2"], ["torch", "2.15.0"], ["tqdm", "4.70.1"], ["transformers", "5.15.0"],
    ["typer", "0.28.0"], ["typing-extensions", "4.16.0"], ["urllib3", "2.8.0"]];
  owner.runtimes.llpy.pkgs = lock40.map(function (r) { return [r[0], r[1], r[1]]; });
  const llTree = function (open) {
    PY_OPEN.llpy = !!open;
    const ief = window.instEngineField;          // the Converter field's own drop zone kept (wheels the lock names)
    window.instEngineField = function (n, s0, e0, b0, f0, d0) {
      return ief(n, s0, e0, b0, f0, d0 || (n === "llama.cpp’s Python" ? { field: "convenv", what: "the wheels the panel’s lock names, from PyPI" } : d0));
    };
    let h = llPyFieldHtml().replace("llama.cpp’s Python", "Python");
    window.instEngineField = ief;
    const chk = convPyCheckRow(cS, cS.python, cS.test, false);
    const at = h.indexOf('<span class="hint" style="width:auto;line-height:1.5">llama.cpp');
    if (at > 0) h = h.slice(0, at) + '<div style="margin:2px 0 4px">' + chk + '</div>' + h.slice(at);
    PY_OPEN.llpy = false;
    return h;
  };
  const cTreeShut = llTree(false), cTreeOpen = llTree(true);
  const clog = blog([["", "\uD83D\uDCE6 llama.cpp b13530's converter (an example) - its files from GitHub at its commit, each checked against its git id"],
    ["py", "\uD83D\uDC0D llama.cpp's Python: b13530's converter asks for 12 packages (requirements-convert_hf_to_gguf.txt, gguf-py) - the panel's "
          + "lock meets all but one: transformers>=5.16.0,<6 - the lock has 5.15.0"],
    ["", "\u2B07 transformers-5.16.2-py3-none-any.whl (12.1 MB) - the newest inside b13530's range, PyPI's sha256 checked"],
    ["py", "\uD83D\uDC0D Python 3.15.4 (python-build-standalone 20261218) is newer than the 3.15.3 here - the newest the lock covers in full is 3.15"],
    ["", "\u2B07 cpython-3.15.4+20261218-x86_64-pc-windows-msvc-install_only.tar.gz (31 MB) - its SHA256SUMS checked"],
    ["", "\uD83E\uDDEA the new environment, beside the one in place: every package imported, the converter's own model list - passed"],
    ["ok", "\u2705 llama.cpp's converter b13530 - its Python 3.15.4 and 40 packages (transformers 5.16.2 from PyPI, the rest the panel's lock), verified"]]);
  const cfail = blog([["", "\uD83E\uDDEA the new environment, beside the one in place: the converter's own model list - did not pass: ImportError in transformers' tokenizers glue"],
    ["py", "\u26A0 the environment in place kept - the converter runs as before; b13530's models that need transformers 5.16 wait for the panel's lock"]]);
  // ---------------------------------------------------------------- Permissions › Remote Access: one switch each (item 11)
  const rmDraw = function (r) {
    const box = document.createElement("div");
    box.id = "p62rm";
    box.innerHTML = permSettingsHtml();
    document.body.appendChild(box);
    const g = function (id) { return document.getElementById(id); };
    const on = r.mode === "lan";
    g("netmode-on").classList.toggle("on", on); g("netmode-off").classList.toggle("on", !on);
    g("netmode-state").innerHTML = on ? '<span style="color:var(--ok)">ON - other PCs on your LAN can open the read-only view</span>' : "OFF - only this PC can open the panel";
    g("netmode-url").innerHTML = on && r.lanUrl ? ('Open from another PC at: <b class="hb" style="color:#4da3ff;text-shadow:0 0 7px rgba(77,163,255,.6),0 0 2px rgba(77,163,255,.9)">' + esc(r.lanUrl) + '</b>') : "";
    g("netmode-note").innerHTML = on ? "" : '<span style="color:var(--warn)">Remote access is OFF - only this PC can open the panel.</span>';
    try { trustPaint(r); } catch (x) {}
    if (r.trustHostIp) g("trust-ip").setAttribute("value", r.trustHostIp);
    try { fleetListPaint(r); } catch (x) {}
    const today = box.innerHTML;
    // proposed: each pair and its state words become one switch beside the title; the repeated OFF line goes; the
    // addresses and a real warning stay
    [["netmode", on], ["fleetlist", !!r.fleetList], ["trust", r.trustHost === true]].forEach(function (x) {
      const b = g(x[0] + "-on"), st = g(x[0] + "-state");
      const tmp = document.createElement("span");
      tmp.innerHTML = swToggle(x[1], 'data-hostonly title=""', "")       // its state in one word beside it (the owner, 22:25)
        + '<span class="hint" style="font-weight:600;color:' + (x[1] ? "var(--ok)" : "var(--dim)") + '">' + (x[1] ? "On" : "Off") + '</span>';
      while (tmp.firstChild) b.parentNode.insertBefore(tmp.firstChild, b);
      g(x[0] + "-on").remove(); g(x[0] + "-off").remove(); st.remove();
    });
    g("netmode-note").remove();
    if (r.trustHost === true && !on) {
      const w = document.createElement("div");
      w.style.cssText = "margin-top:8px;line-height:1.5";
      w.innerHTML = '<span style="color:var(--warn)">\u26A0 Trust my host is on, but Remote Access is off - nothing reaches this panel</span>';
      const row = g("card-trust").querySelector(".row");
      row.parentNode.insertBefore(w, row.nextSibling);
    }
    const prop = box.innerHTML;
    box.remove();
    return [today, prop];
  };
  const rOff = rmDraw({ mode: "localhost", lanUrl: "", port: 50607, fleetList: false, trustHost: false, trustHostIp: "", hostVer: {}, mine: {} });
  const rOn = rmDraw({ mode: "lan", lanUrl: "http://192.0.2.20:50607/", port: 50607, fleetList: true, trustHost: true, trustHostIp: "192.0.2.10",
                       hostVer: { tag: "v3.98-beta-patch62", build: "62", differs: false }, mine: {} });
  const rWarn = rmDraw({ mode: "localhost", lanUrl: "", port: 50607, fleetList: false, trustHost: true, trustHostIp: "192.0.2.10",
                         hostVer: { tag: "v3.98-beta-patch62", build: "62", differs: false }, mine: {} });
  state = keep.state; window.instHead = keep.instHead; window.rcptPill = keep.rcptPill; window.engCheckHtml = keep.engCheckHtml; window.installFor = keep.installFor;

  window.__r1 = css
    + cap("<b>Settings › Backend Engines › Runtimes, today</b> - patch61, as your screenshots of 20:54 and 21:09 show it: no receipt for PowerShell 7, "
          + "the panel's Python or llama.cpp's Python - its Reinstall gave its packages one, not its Python, and the row shows the worse")
    + '<div class="p62was">' + today + '</div>'
    + cap("<b>Proposed</b> - each install first says whether it is <b>verified</b>: byte for byte the release the panel would install, that release checked "
          + "against its publisher's SHA-256 (item 1). <b>Install ID</b> beside it, as extra information (item 4): "
          + "\u2705 once an install or update through the panel gives one, its ID in its tooltip; N/A until then. llama.cpp's Python shows it as your 21:05 "
          + "update would have left it, with the fix - an update fetches its Python again too. <b>Verify All</b> beside <b>Check for updates</b> - Check Now renamed (items 3 and 7). "
          + "<b>No \"?\" inside a label</b>, anywhere in the panel (item 6): hover a label for its tooltip, click it to keep it open. "
          + "The title's buttons in the accent, centred on its line (item 7).")
    + proposed;
  window.__v1 = css
    + cap("<b>Verify All pressed</b> on Backend Engines › llama.cpp (item 3) - the three never matched yet, each <b>not checked yet</b> (yellow); "
          + "the downloads' size said first, in the page; nothing starts until Start here. <b>Check for updates</b> and <b>Verify All</b> in the accent, "
          + "centred on the title's line (item 7)")
    + llAsk
    + cap("<b>Running</b> - the subtab's own bar and Stop, each pill as it finishes")
    + llRun
    + cap("<b>Done</b> - verified; one that <b>differs</b> (its card: what differs, and Repair); one <b>not verified - no published release</b> (yellow): "
          + "it reports b13502-dirty, a build from source llama.cpp never published, so there is nothing to match it against")
    + llDone + diffCard
    + cap("<b>Automatic</b> (item 2), with no download once an install is matched: at every install, update or reinstall; at every panel start, every install "
          + "by content, in the background; at every server or tool start, the engines and Pythons it runs. An install never matched yet is matched at the panel's "
          + "start - its release downloaded once, in the background.");
  window.__b1 = css
    + cap("<b>A Basalt update brings its Python with it</b> (item 8) - Settings › Backend Engines › Basalt, the install's own log: after the build, "
          + "the newest Python that works with the new release's pins, and its packages; a newer Python, or other pins, are installed in the same run, "
          + "under the same bar and Stop. Versions are examples")
    + card(upd, 980)
    + cap("<b>Nothing newer</b> - kept, and said")
    + card(kept, 980)
    + cap("<b>A first install</b> - the build's Python and its packages come with it; nothing to install by hand on Runtimes")
    + card(first, 980)
    + cap("<b>Check for updates</b> also asks for each build's newest Python - on Runtimes its Update lights, amber, with why "
          + "(drawn by today's own field: Basalt-Ampere's Python, an example)")
    + '<div class="p62new">' + card(bpy) + '</div>';
  window.__c1 = css
    + cap("<b>Runtimes</b> (item 10) - the panel's own runtimes alone: PowerShell 7 and the panel's Python; llama.cpp's Python leaves it "
          + "(Basalt's builds' Pythons stay, as today - not drawn)")
    + rtNoLl
    + cap("<b>Hub › Converter, today</b> - its Python field with the packages as a count")
    + '<div class="p62was">' + card(cToday) + '</div>'
    + cap("<b>Proposed</b> (item 10; the owner, 22:12) - drawn as Runtimes draws a Python: its line row, and the packages as the folding tree "
          + "under it - <b>Uninstall</b> beside Reinstall (it was Runtimes' alone), its verified and Install ID labels, its check kept")
    + '<div class="p62new">' + card(cTreeShut) + '</div>'
    + cap("<b>Unfolded</b> - a click on the tree's head: each package at the panel's lock's version")
    + '<div class="p62new">' + card(cTreeOpen) + '</div>'
    + cap("<b>The converter brings its Python</b> (item 9) - a converter install or update, the same run: llama.cpp's own requirements "
          + "read at its commit, the panel's lock where it meets them, the newest inside llama.cpp's range from PyPI where it does not, "
          + "the newest Python, then the converter's own test before the swap. Versions are examples")
    + card(clog, 980)
    + cap("<b>A new set that fails the converter's test</b> - the one in place is kept, and said")
    + card(cfail, 980);
  window.__m1 = css
    + cap("<b>Settings › Permissions › Remote Access, today</b> - as your screenshot of 22:20: an On and an Off button each, and the state in words beside them")
    + '<div class="p62was">' + rOff[0] + '</div>'
    + cap("<b>Proposed</b> (item 11) - one switch beside each title and its state in one word, On (green) or Off (grey); the orange line that repeats it goes. "
          + "Switching Remote Access on still asks first, and the switch goes back if you decline")
    + '<div class="p62new">' + rOff[1] + '</div>'
    + cap("<b>Switched on</b> - what each one opens stays said: the address other PCs open, the server list's address")
    + '<div class="p62new">' + rOn[1] + '</div>'
    + cap("<b>A real warning stays</b> - Trust my host on while Remote Access is off: nothing reaches this panel")
    + '<div class="p62new">' + rWarn[1] + '</div>';
  window.__s1 = css
    + cap("<b>A start finds a difference</b> (item 2; your answer: warn and start) - the Server Terminal says what each start runs and whether it matched; "
          + "a difference is warned and the start goes on")
    + card(term, 980)
    + cap("<b>Log › Errors</b> - the same, once per start")
    + card(errs, 980);
  // ---------------------------------------------------------------- items 12-13: the Proxy Terminal's repeated faults
  // The rows as report() writes them (proxy_line_text, a row under it, the session seam); drawn by the panel's own
  // paintProxy. The proposed fold and the probe's line are this showcase's stand-ins for what the build adds to paintTail.
  const pad = function (s, n, left) { s = String(s); while (s.length < n) s = left ? s + " " : " " + s; return s; };
  const rec = function (st, title, port, inp, out, pf, dc, secs, id, mark) {
    return ("[" + st + "] " + (mark || "\u21C4") + " " + pad(title, 15, true) + " [" + port + "]  " + pad(inp, 6) + " / " + pad(out, 5) + " "
            + pad("", 8, true) + " tok  " + pad(pf, 5) + " / " + pad(dc, 3) + " tps  " + pad(secs.toFixed(3), 8) + " sec").replace(/ +$/, "")
           + "  \u27E6" + id + "\u27E7";
  };
  const kid = function (st, s) { return "[" + st + "]    \u251C\u2500 " + s; };
  const SEAM = SEAM_MARK + "\u2500".repeat(8) + " previous session ended " + "\u2500".repeat(9);
  const E404 = "\u26A0 HTTP 404: Invalid URL (POST /v1/systemone)";
  const PROBE = "probe: an empty POST to /v1/systemone - 404 Invalid URL";
  const probe = function (st, title, port, secs, id) {
    return rec(st, title, port, "-", "-", "-", "-", secs, id) + "\n" + kid(st, PROBE);
  };
  // his screenshot of 22:34, as the logs hold it
  const shotToday = [
    rec("18:31:51.33", "Direct Server 3", 1238, "-", "-", "-", "-", 0.018, 141697), kid("18:31:51.33", E404),
    rec("18:44:10.33", "Direct Server 3", 1238, "-", "-", "-", "-", 0.695, 141698), kid("18:44:10.33", E404),
    rec("18:44:22.12", "Direct Server 3", 1238, "-", "-", "-", "-", 0.015, 141699), kid("18:44:22.13", E404),
    SEAM,
    rec("22:28:16.82", "Direct Server 1", 1236, "-", "-", "-", "-", 0.701, 141700), kid("22:28:16.82", E404),
    rec("22:28:29.25", "Direct Server 3", 1238, "-", "-", "-", "-", 0.669, 141701), kid("22:28:29.25", E404)].join("\n");
  const shotProp = [
    probe("18:31:51.33", "Direct Server 3", 1238, 0.018, 141697), probe("18:44:10.33", "Direct Server 3", 1238, 0.695, 141698),
    probe("18:44:22.12", "Direct Server 3", 1238, 0.015, 141699), SEAM,
    probe("22:28:16.82", "Direct Server 1", 1236, 0.701, 141700), probe("22:28:29.25", "Direct Server 3", 1238, 0.669, 141701)].join("\n");
  // an example: a fault that is the server's - Direct Server 2 loading, asked three times, GM's replies between; then it serves; then it loads again
  const E503 = "\u26A0 HTTP 503: Loading model";
  const realToday = [
    rec("22:50:04.11", "Direct Server 2", 1237, "-", "-", "-", "-", 0.004, 141710), kid("22:50:04.11", E503),
    rec("22:50:06.20", "GM", 1237, 3013, 36, 21351, 263, 0.510, 141711, "\uD83C\uDFB2"),
    rec("22:50:09.15", "Direct Server 2", 1237, "-", "-", "-", "-", 0.003, 141712), kid("22:50:09.15", E503),
    rec("22:50:14.18", "Direct Server 2", 1237, "-", "-", "-", "-", 0.003, 141713), kid("22:50:14.18", E503),
    rec("22:50:21.40", "Direct Server 2", 1237, 2210, 64, 18904, 241, 0.381, 141714), kid("22:50:21.40", "The road north is clear for now."),
    rec("22:58:30.02", "Direct Server 2", 1237, "-", "-", "-", "-", 0.004, 141715), kid("22:58:30.02", E503)].join("\n");
  // THE FOLD (item 13): a record whose answer - its fault row, or a probe's line - is the one the last record of the same title and port
  // gave, since the session's seam, is folded into that first one: its count and its last time on it. Any other answer ends the fold.
  const foldFaults = function (text) {
    const L = String(text).split("\n"), drop = {}, open = {}, heads = [];
    const isKid = function (l) { const h = l.slice(0, 40); return h.indexOf("\u251C") >= 0 || h.indexOf("\u2514") >= 0; };
    for (let i = 0; i < L.length; i++) {
      const l = L[i];
      if (l.indexOf(SEAM_MARK) === 0) { for (const k in open) delete open[k]; continue; }
      if (isKid(l) || l.indexOf("\u27E6") < 0) continue;
      const m = l.match(/^\[([0-9:.]+)\] \S+ (.+?) +\[([0-9]{4})\]/);
      if (!m) continue;
      const key = m[2] + "|" + m[3];
      let j = i + 1; while (j < L.length && isKid(L[j])) j++;
      let ans = null, at = -1;
      for (let k = i + 1; k < j; k++) {
        const f = L[k].indexOf("\u26A0 "), g = L[k].indexOf("probe: ");
        if (f >= 0 || g >= 0) { ans = L[k].slice(f >= 0 ? f : g); at = k; break; }
      }
      const o = open[key];
      if (ans && o && o.ans === ans) { for (let k = i; k < j; k++) drop[k] = 1; o.n++; o.last = m[1].slice(0, 8); }
      else if (ans) { open[key] = { ans: ans, at: at, n: 1, last: "" }; heads.push(open[key]); }
      else delete open[key];
      i = j - 1;
    }
    heads.forEach(function (o) {
      if (o.n < 2) return;
      const s = L[o.at], tag = "  \u00B7 \u00D7 " + o.n + " \u00B7 last " + o.last;
      const id = s.match(/ +\u27E6[0-9]+\u27E7$/);
      L[o.at] = id ? s.slice(0, id.index) + tag + id[0] : s + tag;
    });
    return L.filter(function (x, i) { return !drop[i]; }).join("\n");
  };
  const tailHtml = function (text, probes) {
    const host = document.createElement("div");
    host.style.cssText = "position:absolute;left:-9999px;top:0;width:1100px";
    host.innerHTML = '<div class="tailbox" style="height:auto;max-height:none;min-height:0"><pre class="tail p62term" id="p62tail"></pre></div>';
    document.body.appendChild(host);
    const el = host.querySelector("pre");
    paintProxy(el, fixTree(text), "dashboard");
    if (probes) el.querySelectorAll(".tseg > *").forEach(function (r) {
      if (r.textContent.indexOf("probe: ") >= 0 && r.textContent.indexOf("\u27E6") < 0) r.classList.add("p62probe");
    });
    el.querySelectorAll(".tsegnew, .tnew").forEach(function (x) { x.classList.remove("tsegnew"); x.classList.remove("tnew"); });
    el.removeAttribute("id");
    const h = host.innerHTML;
    host.remove();
    return h;
  };
  const tcard = function (h) { return '<div class="card" style="max-width:1000px;background:#0d0f13;padding:8px 14px">' + h + '</div>'; };
  const css12 = '<style>.p62probe,.p62probe *{color:var(--dim)!important;text-shadow:none!important}</style>';
  window.__e1 = css + css12
    + cap("<b>Proxy Terminal, today</b> - your screenshot of 22:34 as the logs hold it: each card a new request, each the same one - an empty POST "
          + "to /v1/systemone from the other PC after a server started (Basalt has no /v1/systemone: 404). The three above the line are the last session's")
    + '<div class="p62was">' + tcard(tailHtml(shotToday)) + '</div>'
    + cap("<b>Proposed</b> - <b>item 12</b>: the empty probe keeps its card, as item 13's, but not in the fault's red - it asks what a server "
          + "serves, it is no fault: its answer in dim words, its edge the server's own; its title still opens the request. <b>Item 13</b>: the same "
          + "answer from the same server again is folded into the first, with its count and last time")
    + '<div class="p62new">' + tcard(tailHtml(foldFaults(shotProp), true)) + '</div>'
    + cap("<b>A fault that is the server's, today</b> - an example: Direct Server 2 asked while it loads, three times, GM's reply between; "
          + "then it serves; then it loads again")
    + '<div class="p62was">' + tcard(tailHtml(realToday)) + '</div>'
    + cap("<b>Proposed</b> - one red card with its count and last time; the working reply ends the fold, so the next 503 is a card of its own. "
          + "GM's reply on the same server is another title and does not end it. The payload log and the log files keep every request")
    + '<div class="p62new">' + tcard(tailHtml(foldFaults(realToday))) + '</div>';
  // ---------------------------------------------------------------- item 14: Live Network before anything is linked
  // Drawn by the panel's own netCard / buildNet / netEqualize / drawNetLines on stand-in state: his RTX 5090 and three servers
  // as his screenshot of 23:08, the panel's default providers. The proposed row is this showcase's stand-in for buildNet's.
  const G0 = { id: "GPU-0", brand: "ZOTAC", name: "NVIDIA GeForce RTX 5090", mem: "32607 MiB", index: 0, enabled: true };
  const G1 = { id: "GPU-1", brand: "ASUS", name: "NVIDIA GeForce RTX 3090", mem: "24576 MiB", index: 1, enabled: true };
  const G2 = { id: "GPU-2", brand: "GIGABYTE", name: "NVIDIA GeForce RTX 3090", mem: "24576 MiB", index: 2, enabled: true };
  // in the order his screenshot shows them: SkyrimNet's own, the plugins', the ones with no port, the panel's own - each by port
  const ORD = function (p) { return p.origin === "core" ? 0 : p.origin === "plugin" ? 1 : p.origin === "pandorum" ? 3 : 2; };
  const provs = (keep.state.unallocated || []).slice().sort(function (a, b) {
    return ORD(a) - ORD(b) || (Number(a.port) || 1e9) - (Number(b.port) || 1e9) || (a.title < b.title ? -1 : 1);
  });
  const srv = function (n, gpu, ps) { return { id: "slot" + n, label: "server " + n, port: 1235 + n, gpuId: gpu || "", providers: ps || [] }; };
  const netDraw = function (st, prop, post) {
    state = Object.assign({}, keep.state, { slots: [] }, st);
    const host = document.createElement("div");
    host.style.cssText = "position:absolute;left:-9999px;top:0;width:1600px";
    host.innerHTML = netCard();
    document.body.appendChild(host);
    const wrap = host.querySelector("#netwrap");
    if (prop && wrap && !wrap.querySelector(".netclu:not(.netloose) .netbox.srv")) {
      const loose = wrap.querySelector(".netclu.netloose"), clus = wrap.querySelector(".netband.netclus");
      if (loose && clus) {
        const band = document.createElement("div");
        band.className = "netband";
        loose.querySelector(".netcrow").style.marginTop = "0";
        band.appendChild(loose);
        clus.parentNode.insertBefore(band, clus.nextSibling);
      }
    }
    // the panel's own Live Network page holds #netwrap and #netlines too: set aside while this one is measured and drawn
    const own = ["netwrap", "netlines"].map(function (id) {
      const e = Array.prototype.filter.call(document.querySelectorAll("#" + id), function (x) { return !host.contains(x); })[0];
      if (e) e.id = id + "-p62aside";
      return [e, id];
    });
    if (post && wrap) post(wrap);
    netEqualize(); drawNetLines();
    own.forEach(function (o) { if (o[0]) o[0].id = o[1]; });
    const h = host.innerHTML;
    host.remove();
    state = keep.state;
    return '<div class="p62fit"><div style="width:1600px">' + h + '</div></div>';     // drawn at 1600 px, fitted to the page's width
  };
  const unl = { gpus: [G0], routing: [srv(1), srv(2), srv(3)], unallocated: provs };
  const unl3 = { gpus: [G0, G1, G2], routing: [srv(1), srv(2), srv(3)], unallocated: provs };
  const ON1 = ["Dialogue", "GM"];
  const lnk = { gpus: [G0], routing: [srv(1, "GPU-0", provs.filter(function (p) { return ON1.indexOf(p.title) >= 0; })), srv(2), srv(3)],
                unallocated: provs.filter(function (p) { return ON1.indexOf(p.title) < 0; }) };
  window.__n1 = css
    + cap("<b>Live Network, before anything is linked - today</b> (patch60 item 12): the servers with no GPU stand beside the GPU, "
          + "level with where a GPU's servers would stand; the GPU and the servers share one row, centred as a whole")
    + '<div class="p62was">' + netDraw(unl, false) + '</div>'
    + cap("<b>Proposed</b> (item 14) - each kind in its own row, centred, one under the other: the GPUs, then the servers, then the providers")
    + '<div class="p62new">' + netDraw(unl, true) + '</div>'
    + cap("<b>The same with all three of your cards shown</b> - the GPUs' row centred over the servers' row")
    + '<div class="p62new">' + netDraw(unl3, true) + '</div>'
    + cap("<b>Once a server is linked - as today</b>: its GPU over it, its providers under it; a server not linked yet stands beside, level with it");
  window.__n1b = netDraw(lnk, true);
  window.__n1 += '<div class="p62new">' + window.__n1b + '</div>';
  // ---------------------------------------------------------------- items 15-16: Audio Speed in Options; the menus' layout
  // The Proxy Terminal's own Options and Providers menus, painted by the panel (syncTermToggleUI, paintTermFilter) and
  // copied out open; the spliced line by paintTail; Speech Speed by ttsSpeedSection. The proposed changes are this
  // showcase's stand-ins: the button added, the grid set, the tag's ink, the old button taken out.
  const st0 = keep.state;
  const flat = function (h) { return h.replace(/class="(topanel|tppanel)"/, 'class="$1" style="display:block;position:relative;top:auto;right:auto;left:auto;margin:0;box-sizing:border-box"'); };
  const chrome = document.querySelector("#twrap-dashboard .tchrome");
  state = Object.assign({}, st0, { routing: [srv(1, "GPU-0", provs.filter(function (p) { return p.port; })), srv(2, "", provs.filter(function (p) { return !p.port; })), srv(3)],
                                  settings: Object.assign({}, st0.settings || {}, { termHideProv: "", ttsAudioSpeedTag: true, ttsAudioSpeed: 125 }) });
  syncTermToggleUI();
  const optToday = flat(chrome.querySelector(".topanel").outerHTML);
  chrome.classList.add("provopen");
  termFilterKind = "prov";
  paintTermFilter();
  const pf = chrome.querySelector("#provfilter");
  const provToday = flat(chrome.querySelector(".tppanel").outerHTML);
  pf.style.gridTemplateColumns = "repeat(4, minmax(42px, 1fr))";
  const provProp = flat(chrome.querySelector(".tppanel").outerHTML);
  pf.style.gridTemplateColumns = "";
  chrome.classList.remove("provopen");
  // Options proposed: Audio Speed after Dialogue Text, on; the buttons as a grid of five - two rows
  const optWrap = document.createElement("div");
  optWrap.innerHTML = optToday;
  const row = optWrap.querySelectorAll(".row")[1];
  const ins = row.querySelector('[data-act="termInsTts"]');
  const asb = document.createElement("button");
  asb.className = "stop on";
  asb.title = "show the Audio Speed in each spoken line's realtime bracket, e.g. (\u26a1 1.87x, \u23e9 +25%) - none at 0%";
  asb.innerHTML = onOffLabel("Audio Speed", true);
  ins.parentNode.insertBefore(asb, ins.nextSibling);
  // the most columns, up to five, that fit inside the terminal: the page's own script picks them (__p62fit), as the build will
  row.style.cssText = "display:grid;grid-template-columns:repeat(5,max-content);gap:8px";
  row.classList.add("p62fitgrid");
  const optProp = optWrap.innerHTML;
  // the tag: today (with the old button on) plain; proposed in the realtime ink
  const SAIDs = "\u3030\ufe0f";
  const tail2 = ["[23:16:19.81] \ud83d\udca2 Mira: " + SAIDs + " The road is long and cold. " + SAIDs + " #1 \u27ea229e393f930d43c2ad8dd54e4a28d779\u27eb  \u27e8w:0-6\u27e9  \u27e8dlg:141703\u27e9",
                 "[23:16:21.61] \u26a1 1.87x realtime (1.34s \u2192 2.5s audio)", "[23:16:21.62]    stretch:    365 ms   (+25% audio speed)",
                 "[23:16:21.74] \ud83d\udde3\ufe0f Mira: " + SAIDs + " Keep your blade close. " + SAIDs + " #2 \u27ea1ac24967146c6b66fa201d00198f9\u27eb  \u27e8w:6-10\u27e9  \u27e8dlg:141703\u27e9",
                 "[23:16:23.15] \u26a1 2.09x realtime (1.09s \u2192 2.3s audio)", "[23:16:23.15]    stretch:    285 ms   (+25% audio speed)"].join("\n");
  const dash2 = ["[23:16:20.96] \ud83d\udcac Dialogue        [1236]   11336 /    95          tok   5040 /  61 tps     3.934 sec  \u27e6141703\u27e7",
                 "[23:16:21.00]    \u251c\u2500 \ud83d\udde3\ufe0f Mira: " + SAIDs + " The road is long and cold. " + SAIDs + "  \u27e8w:0-6\u27e9",
                 "[23:16:21.00]    \u251c\u2500 \ud83d\udde3\ufe0f Mira: " + SAIDs + " Keep your blade close. " + SAIDs + "  \u27e8w:6-10\u27e9"].join("\n");
  const spliced = function (ink) {
    const live = lastTtsTail;
    lastTtsTail = tail2;
    const host = document.createElement("div");
    host.style.cssText = "position:absolute;left:-9999px;top:0;width:1100px";
    host.innerHTML = '<div class="tailbox" style="height:auto;max-height:none;min-height:0"><pre class="tail p62term"></pre></div>';
    document.body.appendChild(host);
    const el = host.querySelector("pre");
    paintTail("dashboard", dash2, el);
    lastTtsTail = live;
    el.querySelectorAll(".tsegnew, .tnew").forEach(function (x) { x.classList.remove("tsegnew"); x.classList.remove("tnew"); });
    let h = host.innerHTML;
    host.remove();
    if (ink) h = h.replace(/(\u23e9<\/span>) ([+-][0-9]+%)/g, '$1 <span style="color:' + inkOf("dashboard", "rt") + '">$2</span>');
    return h;
  };
  const tagToday = spliced(false), tagProp = spliced(true);
  // Speech Speed, today and without its button
  const ssToday = ttsSpeedSection(state.settings);
  const ssw = document.createElement("div");
  ssw.innerHTML = ssToday;
  const oldBtn = ssw.querySelector("#tts-speed-tag");
  if (oldBtn) oldBtn.remove();
  const ssProp = ssw.innerHTML;
  state = st0;
  syncTermToggleUI();
  const pcard = function (h, paneW) {
    return '<div class="card" style="max-width:1200px;background:#0d0f13;padding:12px 14px">'
      + '<div class="p62pane" style="' + (paneW ? "width:" + paneW + "px;" : "") + 'max-width:100%">' + h + '</div></div>';
  };
  window.__o1 = css
    + cap("<b>The Proxy Terminal's Options, today</b> - one row of eight")
    + '<div class="p62was">' + pcard(optToday) + '</div>'
    + cap("<b>Proposed</b> (items 15-16) - <b>Audio Speed: On</b> beside Dialogue Text, on by default; the buttons in two rows. Nothing past the menu's edge: "
          + "it takes the most columns, up to five, that fit inside its terminal - resize this page to see it")
    + '<div class="p62new">' + pcard(optProp) + '</div>'
    + cap("<b>In a Split View pane</b> - drawn here at 520 px: the switches take three columns, inside the menu")
    + '<div class="p62new">' + pcard(optProp, 520) + '</div>'
    + cap("<b>The tag, today</b> - with the old \u23e9 Terminals button on: \u23e9 +25% in the plain ink")
    + '<div class="p62was">' + tcard(tagToday) + '</div>'
    + cap("<b>Proposed</b> (item 15) - +25% in the realtime figure's own ink, as 1.87x is")
    + '<div class="p62new">' + tcard(tagProp) + '</div>'
    + cap("<b>Audio \u203a TTS \u203a Speech Speed, today</b> - the \u23e9 Terminals button beside Audio Speed's Reset")
    + '<div class="p62was">' + card(ssToday) + '</div>'
    + cap("<b>Proposed</b> (item 15) - the button gone from here: the Options menu holds it")
    + '<div class="p62new">' + card(ssProp) + '</div>'
    + cap("<b>The Providers menu, today</b> - two columns, as you see it (the panel's default providers placed on servers)")
    + '<div class="p62was">' + pcard(provToday) + '</div>'
    + cap("<b>Proposed</b> (item 16) - four columns (the owner, 23:34); All off and Dialogue Only across the top as today; the Servers menu as today")
    + '<div class="p62new">' + pcard(provProp) + '</div>';
  // ---------------------------------------------------------------- item 17: switched-off providers on Live Network
  // Live Network by the panel's own netCard on stand-in state (GM linked to server 1 and switched off; Test1-3 unallocated);
  // the Provider page by its own renderProviders. The proposed hiding and greying are this showcase's stand-ins for buildNet's.
  const isTest = function (p) { return /^Test[123]$/.test(String(p.title || "")); };
  const GMp = Object.assign({}, provs.filter(function (p) { return p.title === "GM"; })[0], { enabled: false });
  const DLp = provs.filter(function (p) { return p.title === "Dialogue"; })[0];
  const rest = provs.filter(function (p) { return p.title !== "GM" && p.title !== "Dialogue"; });
  const offToday = { gpus: [G0], routing: [srv(1, "GPU-0", [DLp, GMp]), srv(2), srv(3)], unallocated: rest };
  const offProp = { gpus: [G0], routing: [srv(1, "GPU-0", [DLp, GMp]), srv(2), srv(3)],
                    unallocated: rest.map(function (p) { return isTest(p) ? Object.assign({}, p, { enabled: false }) : p; })
                                     .filter(function (p) { return p.enabled !== false; }) };
  const greyOff = function (wrap) {
    wrap.querySelectorAll('.netbox.prov[data-id="' + GMp.id + '"]').forEach(function (b) {
      b.style.opacity = ".38"; b.style.filter = "grayscale(1)";
      b.setAttribute("title", "GM is switched off - it stays on server 1, and serves nothing until it is switched on (Provider page)");
    });
  };
  // the Provider page's Test1 card, on (today) and off (proposed)
  const provPage = function (on) {
    const t1 = provs.filter(function (p) { return p.title === "Test1"; })[0];
    state = Object.assign({}, keep.state, { routing: [], unallocated: [Object.assign({}, t1, { enabled: on })] });
    renderProviders(true);
    const pane = document.getElementById("pmpane-providers");
    const card = pane ? pane.querySelector(".card") : null;
    const h = card ? card.outerHTML : "";
    state = keep.state;
    return h;
  };
  const tOn = provPage(true), tOff = provPage(false);
  renderProviders(true);
  window.__p1 = css
    + cap("<b>Provider page, today</b> - the test providers arrive switched on")
    + '<div class="p62was">' + card(tOn, 1240) + '</div>'
    + cap("<b>Proposed</b> (item 17) - Test1, Test2 and Test3 arrive switched off; the power button turns one on")
    + '<div class="p62new">' + card(tOff, 1240) + '</div>'
    + cap("<b>Live Network, today</b> - GM switched off but drawn as if on, under server 1; Test1, Test2 and Test3 among the providers")
    + '<div class="p62was">' + netDraw(offToday, false) + '</div>'
    + cap("<b>Proposed</b> (item 17) - a switched-off provider on no server is not drawn (Test1-3 gone from the providers); one on a server "
          + "stays on it, greyed - GM under server 1. Switched on again, it is drawn as before")
    + '<div class="p62new">' + netDraw(offProp, false, greyOff) + '</div>';
  // ---------------------------------------------------------------- items 18-21: the release - a fresh install, its Start-up checks
  // The Start-up checks by the panel's own startNoticeShow on a fresh install's stand-in state (no PowerShell 7, nothing
  // installed); the sections added in its own classes and builders (tsect, instEngineField, instPill, installProgressHtml,
  // bootrow). Paths, sizes and counts are examples.
  const fresh = Object.assign({}, owner, { runtimes: Object.assign({}, owner.runtimes, {
    ps: { ok: false, own: false, latest: { ver: "7.7.1" }, releases: "https://github.com/PowerShell/PowerShell/releases" } }) });
  const snap = function (st, f) {
    state = st;
    startNoticeShow(f, true);
    const box = document.getElementById("pl-start");
    const h = box ? box.firstElementChild.outerHTML : "";
    startNoticeClose();
    state = keep.state;
    return h;
  };
  const stToday = snap(fresh, { ps: true, ports: [] });
  const llNew = function (name, id, label, need) {
    return instEngineField(name, { lineDefs: [{ id: id, label: label, short: "" }], lines: {}, latest: { [id]: "b13559" },
      installedLine: "", version: "", need: need }, "llama", '<button class="go">Install</button>', null);
  };
  const xferSect = '<div class="tsect">Bring your settings from v3.97 Beta</div>'
    + '<div class="hint" style="width:auto;line-height:1.7;margin-bottom:8px">A v3.97 Beta install was found beside this one. Its servers, providers, '
    + 'network, terminal, TTS and Song Generator settings come over; its Models, Sample Vault, Song Vault and outputs are used where they are - nothing '
    + 'is downloaded again. Its engines are not: this install puts in its own. The old folder is only read.</div>'
    + '<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap"><input class="txt" style="min-width:320px" value="C:\\Tools\\PandorumLLM" readonly>'
    + '<button class="stop">Choose folder</button><button class="go">Transfer</button><button class="stop">Not now</button></div>';
  const gpuSay = function (found, skip) {
    return '<div class="hint" style="width:auto;line-height:1.7;margin:2px 0 8px">Found: ' + found + (skip ? ' · <span style="color:var(--dim)">' + skip + '</span>' : '') + '</div>';
  };
  const llSect = function (rows, found, skip) { return '<div class="tsect">llama.cpp for your graphics cards</div>' + gpuSay(found, skip) + rows; };
  const startCard = function (inner) {
    return '<div class="card" style="max-width:860px;padding:18px 20px"><div class="sect" style="margin-bottom:10px">Start-up checks</div>' + inner
      + '<div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px"><button class="stop">Close</button></div></div>';
  };
  state = fresh;
  // the proposed views as items 4 and 6 leave them: no "?" inside a label, and nothing installed carries no Install ID
  const kIH = window.instHead, kRP = window.rcptPill;
  window.instHead = function (text, tip) { return kIH(text, tip).replace('<span class="qm">?</span>', "").replace(" qmtip", ""); };
  window.rcptPill = function () { return ""; };
  const psSect = '<div class="tsect">PowerShell 7</div><div>' + pwshFieldHtml() + '</div>';
  const stNv = startCard(xferSect + psSect + llSect(llNew("llama.cpp CUDA", "cu13", "CUDA 13", "Your NVIDIA cards run it"),
    "NVIDIA GeForce RTX 5090, NVIDIA GeForce RTX 3090 × 2 - CUDA", "Intel UHD Graphics 770: integrated, beside a discrete card - not counted"));
  const stMix = startCard(psSect + llSect(llNew("llama.cpp CUDA", "cu13", "CUDA 13", "Your NVIDIA card runs it")
    + llNew("llama.cpp Vulkan", "vk", "Vulkan", "Your AMD card runs it"), "NVIDIA GeForce RTX 4070 - CUDA · AMD Radeon RX 7800 XT - Vulkan"));
  state = keep.state; window.instHead = kIH; window.rcptPill = kRP;
  const report = '<div class="p62card" style="max-width:760px"><b>Settings brought from v3.97 Beta</b> - C:\\Tools\\PandorumLLM, read only'
    + '<br>\u2713 <b>Came over:</b> 3 servers with their models, parameters and providers · 2 providers of your own · the GPUs · 118 settings - network, terminals, TTS, Song Generator · the folder you set: D:\\models'
    + '<br>\u2713 <b>Used where they are:</b> its Models, Sample Vault, Song Vault and outputs'
    + '<br><span style="color:var(--dim)">\u00b7 <b>Not carried over:</b> its engines (installed here) · the TTS calibration\u2019s figures (measured again) · its launchers (written again) · its logs</span>'
    + '<br><span style="color:var(--dim)">\u00b7 <b>Left behind:</b> 4 settings v3.99 no longer has</span></div>';
  const helperCard = '<div class="p62card" style="max-width:760px"><b>Updating from v3.97 Beta\u2019s own Update button</b> - v3.97 checks the release against its '
    + 'sha256 and hands it to v3.99\u2019s update helper, which unpacks it into a new folder beside the old one - <span class="ff">C:\\Tools\\PandorumLLM-v3.99</span> - '
    + 'and opens it there with <b>Bring your settings from v3.97 Beta</b> filled in. The old folder is left as it was.</div>';
  // item 21: Verify as every updater's last stage
  const bootrows = function (rows) {
    return '<div style="max-width:620px">' + rows.map(function (r) {
      return '<div class="bootrow ' + r[0] + '"><span>' + (r[0] === "ready" ? "\u2713" : r[0] === "working" ? "\u2022" : "\u00b7") + '</span><span>'
        + esc(r[1]) + '</span><span>' + esc(r[2] || "") + '</span></div>';
    }).join("") + '</div>';
  };
  const panelUpd = bootrows([["ready", "Downloading the release", "1.4 MB"], ["ready", "Checking the download against the published sha256", "matches"],
    ["ready", "Checking the archive and its file manifest", "read from inside the archive"], ["ready", "Staged", "nothing on disk has been touched"],
    ["ready", "Closing the panel for the swap", "the helper saw it go"], ["ready", "Replacing the files", "24 file(s) written, 0 already current"],
    ["ready", "Panel answering again", "now v3.99-beta"], ["ready", "Clearing the old files", "old files and staging removed"],
    ["ready", "Verify - the panel\u2019s files against the release\u2019s manifest", "24 files, each byte for byte"]]);
  const engRun = installProgressHtml({ what: "llama", running: true, pct: 96, step: "Verify - matching llama.cpp CUDA 13 b13559 against its release: 52 of 74 files", at: Date.now() / 1000 },
                                     "Updating llama.cpp CUDA 13", "higgsCancel");
  const pnlRow = instField([instHead("PandorumLLM", "") + " " + instPill("verified \u00b7 v3.99-beta", INST.ok,
    VER_TIP + "\n\nThis one: v3.99-beta - PandorumLLM-v3_99-Beta.zip, its manifest.sha256.txt: 24 files, each byte for byte, at this start", "p62tip"),
    '<span class="hint" style="width:auto;line-height:1.5">The panel itself - matched against its release\u2019s file list at each start and after each update</span>']);
  window.__q1 = css
    + cap("<b>Start-up checks, today</b> - a fresh install with no PowerShell 7: its field, and the ports")
    + '<div class="p62was">' + stToday + '</div>'
    + cap("<b>Proposed</b> (items 19-20) - on your PC: your v3.97 Beta settings offered first; PowerShell 7 as today; llama.cpp for the cards "
          + "found - all NVIDIA, so CUDA; the integrated GPU beside them is not counted. Each Install checked against GitHub\u2019s sha256, its bar here")
    + '<div class="p62new">' + stNv + '</div>'
    + cap("<b>A PC with an NVIDIA and an AMD card</b> - both lines (item 20); a PC of other cards alone gets Vulkan alone")
    + '<div class="p62new">' + stMix + '</div>'
    + cap("<b>After Transfer</b> (item 19) - the report, kept in the log")
    + '<div class="p62new">' + report + '</div>'
    + cap("<b>Coming by v3.97\u2019s own Update button</b> (item 18)")
    + '<div class="p62new">' + helperCard + '</div>'
    + cap("<b>Verify, the last stage of every updater</b> (item 21) - PandorumLLM\u2019s own update: its stages as today, then its files matched against the release\u2019s manifest")
    + '<div class="p62new">' + card(panelUpd, 760) + '</div>'
    + cap("<b>An engine\u2019s install or update</b> - its bar\u2019s last step is the match")
    + '<div class="p62new">' + card(engRun, 760) + '</div>'
    + cap("<b>The panel itself on Runtimes</b> - its verified label, as every install has")
    + '<div class="p62new">' + card(pnlRow, 760) + '</div>';
})();
