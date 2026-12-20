// patch60 showcase: items 4, 6 and 7 (with the terminal lines items 2, 3 and 5 change), drawn with the patch59 panel's own
// helpers and classes. Every figure is an example. Nothing here is wired: the controls are inert copies of the panel's.
(function () {
  const css = '<style id="p60css">'
    + '.p60cap{margin:20px 0 8px;color:var(--dim);font-size:12.5px}.p60cap b{color:var(--txt)}'
    + '.p60was{opacity:.55}'
    + '.p60term{font:12px Consolas,monospace;background:#0a0c10;border-radius:8px;padding:10px 12px;color:#c9ced6;overflow-x:auto;white-space:pre-wrap;word-break:break-word;line-height:1.7;'
    + 'box-shadow:0 0 0 1px #1d2026}'
    + '.p60term .ok{color:var(--ok)}.p60term .wa{color:var(--warn)}.p60term .er{color:#ff5d5d}.p60term .dm{color:#7d8592}.p60term .nw{background:rgba(242,193,78,.10)}'
    + '.p60tip{max-width:640px;padding:10px 12px;border-radius:8px;background:#14171d;box-shadow:0 0 0 1px #2b2f37;line-height:1.6;font-size:12.5px}'
    + '.p60tip .nw{color:var(--warn)}'
    + '.p60chip{display:inline-flex;gap:8px;align-items:center;flex-wrap:wrap}'
    + '</style>';
  const T = function (cls, s) { return '<span class="' + cls + '">' + esc(s) + '</span>'; };

  // ------------------------------------------------------------------ item 7: the panel's Python, today and proposed
  const base = pyEngine();
  const panelPy = Object.assign({}, base, {
    engName: "The panel’s Python",
    lineDefs: [{ id: "3.15", label: "Python 3.15", set: {}, short: "python.org, by winget", who: "python.org’s Python, installed and updated by winget" }],
    lines: { "3.15": "3.15.3" }, tree: {}, installedLine: "3.15", version: "3.15.3", behind: false, next: "", kind: "64-bit", err: "",
    need: "The panel runs on it", use: { what: "py", path: "%LOCALAPPDATA%\\Programs\\Python\\Python315\\pythonw.exe" },
    headTip: "The Python the panel runs on. Its updates are winget’s - Windows’ own installer." });
  const panelBtn = '<button class="mandybtn" disabled title="installed and current">Update</button>';
  const panelField = instEngineField("The panel’s Python", panelPy, "rt", panelBtn, null);
  const old = pyOldHtml({ old: [
    { minor: "3.13", version: "3.13.14", path: "%LOCALAPPDATA%\\Programs\\Python\\Python313\\" },
    { minor: "3.12", version: "3.12.10", path: "%LOCALAPPDATA%\\Programs\\Python\\Python312\\" },
    { minor: "3.11", version: "3.11.9", path: "%LOCALAPPDATA%\\Programs\\Python\\Python311\\" }], rm: {} });
  window.__p1 = css + '<div class="p60pair"><div><div class="p60cap"><b>Today</b> - every python.org Python in Windows’ registry, each with winget’s Uninstall</div>'
    + '<div class="card set p60was">' + panelField + old + '</div></div>'
    + '<div><div class="p60cap"><b>Proposed</b> - the Python the panel runs on, alone</div><div class="card set">' + panelField + '</div></div></div>';

  // ------------------------------------------------------------------ items 6 and 8: llama.cpp's Python
  const pk = [["annotated-doc", "0.0.5"], ["anyio", "4.16.0"], ["certifi", "2026.10.23"], ["charset-normalizer", "3.5.2"], ["click", "8.5.0"],
    ["filelock", "4.2.9"], ["fsspec", "2026.9.0"], ["huggingface-hub", "1.3.0"], ["numpy", "2.5.5"], ["safetensors", "0.8.0"], ["sentencepiece", "0.2.3"],
    ["tokenizers", "0.22.2"], ["torch", "2.15.0"], ["transformers", "5.4.0"]];
  PY_OPEN.p60a = false; PY_OPEN.p60c = false; PY_OPEN.p60d = false;
  const tree = function (fold, id, n, lockTip, warn) {
    const t = {};
    t[id] = [[1, pyFoldHead(fold, "Converter’s packages", n, "What llama.cpp's converter imports, at the versions the panel's lock names for Python " + id),
      instPill("the panel’s lock 2026-11-06", warn ? INST.warn : INST.ok, lockTip || "")]];
    return t;
  };
  const llField = function (o) {
    const eng = Object.assign({}, pyEngine(), { engName: "llama.cpp’s Python", lineDefs: o.lines, lines: o.vers, tree: o.tree, installedLine: o.inst, version: o.ver,
      behind: false, next: "", err: "", use: null, kind: "64-bit", need: o.need, dir: "C:\\PandorumLLM\\llama.cpp-convert-python",
      headTip: "llama.cpp's converter (Hub › Converter) is a Python program: an environment in the panel's folder, made from its own Python beside it - "
        + "python-build-standalone's CPython, from github.com, checked against its release's SHA256SUMS. Its packages are the panel's lock 2026-11-06, "
        + "each wheel from PyPI checked against its sha256." });
    return instEngineField("llama.cpp’s Python", eng, "rt", o.btn + uninstallBtn("llpy", "", "python", !!o.busy, "delete llama.cpp’s Python - its environment and its own CPython")
      + (o.pill || ""), null);
  };
  const pbs = function (id) { return pbsLine(id, "llama.cpp’s converter’s own Python"); };
  const pyorg = { id: "3.13", label: "Python 3.13", short: "python.org’s - the environment was made from it before the converter had its own",
                  who: "python.org’s Python 3.13.14 - the panel’s Python when the environment was made; the converter has its own now" };
  const upd = function (t) { return '<button class="mandybtn updamb" title="' + esc(t) + '">Update</button>'; };
  // (a) made from python.org's Python - before its update
  const fa = llField({ lines: [pyorg], vers: { "3.13": "3.13.14" }, inst: "3.13", ver: "3.13.14", tree: tree("p60a", "3.13", 40),
    btn: upd("its own Python 3.15.3 and the lock's packages for it"),
    pill: " " + instPill("Update available! - made from python.org’s Python 3.13.14; the converter has its own now (~167 MiB to download)", INST.warn),
    need: "llama.cpp’s converter runs on it - made from python.org’s Python 3.13.14 until Update gives it its own (3.15.3), apart from the panel’s" });
  // (b) installing - the bar, as on Hub › Converter
  const fb = llField({ lines: [pyorg], vers: { "3.13": "3.13.14" }, inst: "3.13", ver: "3.13.14", tree: tree("p60a", "3.13", 40), busy: true,
    btn: '<button class="mandybtn updamb" disabled title="the converter\'s Python install is running - one download per page">Update</button>',
    pill: " " + instPill("Update available! - made from python.org’s Python 3.13.14; the converter has its own now (~167 MiB to download)", INST.warn),
    need: "llama.cpp’s converter runs on it - made from python.org’s Python 3.13.14 until Update gives it its own (3.15.3), apart from the panel’s" })
    + convFieldEnd({ what: "convenv", running: true, pct: 38, step: "downloading torch-2.15.0-cp315-cp315-win_amd64.whl - file 13 of 40", eta: 70 },
                   "Installing llama.cpp’s Python", "Not updated - the environment in place serves on");
  // (c) its end - repainted at once, as installed
  const fc = llField({ lines: [pbs("3.15")], vers: { "3.15": "3.15.3" }, inst: "3.15", ver: "3.15.3", tree: tree("p60c", "3.15", 40),
    btn: '<button class="mandybtn" title="the converter\'s packages, at the versions the panel\'s lock names">Reinstall</button>', pill: "",
    need: "llama.cpp’s converter runs on it - a Python of its own (3.15.3), apart from the panel’s" })
    + convFieldEnd({ what: "convenv", done: true, model: "the converter’s Python - Python 3.15.3, 40 packages, each checked against its sha256" }, "", "");
  // (d) item 8 - an environment on 3.14 (his PC after 12:03), offered 3.15
  const fd = llField({ lines: [pbs("3.15"), pbs("3.14")], vers: { "3.15": "3.15.3", "3.14": "3.14.11" }, inst: "3.14", ver: "3.14.11", tree: tree("p60d", "3.14", 40),
    btn: upd("its own Python 3.15.3 and the lock's packages for it"),
    pill: " " + instPill("Update available! - Python 3.15 is the converter’s newest (~167 MiB to download)", INST.warn),
    need: "llama.cpp’s converter runs on it - a Python of its own (3.14.11), apart from the panel’s" });
  window.__p2 = '<div class="p60cap"><b>Before its update</b> - made from python.org’s Python 3.13.14: its line, its packages under it, and no “line not recorded”</div>'
    + '<div class="card set">' + fa + '</div>'
    + '<div class="p60cap"><b>Update pressed</b> - the progress bar with Stop, as on Hub › Converter, in place of the changing label</div>'
    + '<div class="card set">' + fb + '</div>'
    + '<div class="p60cap"><b>At its end</b> - the field repaints as installed, with no Update</div>'
    + '<div class="card set">' + fc + '</div>'
    + '<div class="p60cap"><b>Item 8</b> - an environment on 3.14 (yours since 12:03) is offered the lock’s newest, 3.15</div>'
    + '<div class="card set">' + fd + '</div>';

  // ------------------------------------------------------------------ item 4 (and the lines items 2, 3 and 5 change)
  const chip = function (txt) { return '<span class="nfshort nf-e">' + esc(txt) + '</span>'; };
  const srv = function (rows) {
    return '<pre class="tail srvtermbox" style="max-height:none;white-space:pre-wrap;word-break:break-word">' + rows.map(function (r) {
      return '<span class="nt nt-' + r[0] + '">[' + r[1] + '] Server 3: ASUS RTX 3090 - ' + esc(r[2]) + '</span>' + (r[3] ? '<span class="nt nt-' + r[0] + '" style="background:rgba(242,193,78,.10)">' + esc(r[3]) + '</span>' : "");
    }).join("\n") + '</pre>';
  };
  const oom = "Basalt: startup: the GPU reported out of memory after the checkpoint pool (631 MiB page-locked, 5046 MiB of host RAM free)";
  const why = " - Basalt page-locked 5.98 GiB of experts as a backup copy, and Windows caps the RAM the GPUs page-lock: half the RAM by default, "
    + "across the cards. Resident budget (GiB) on this card caps the copy - its last start that served here page-locked 2.29 GiB.";
  window.__n1 = '<div class="p60pair"><div><div class="p60cap"><b>Today</b> - the card, beside its port</div>'
    + '<div class="card set p60was"><div class="p60chip"><b>Server 3</b>' + instPill("stopped", INST.err) + chip("stopped before serving - startup: the GPU reported out of memory after the…") + '</div></div></div>'
    + '<div><div class="p60cap"><b>Proposed</b></div>'
    + '<div class="card set"><div class="p60chip"><b>Server 3</b>' + instPill("stopped", INST.err) + chip("stopped before serving - the GPUs’ page-locked RAM is capped") + '</div></div></div></div>'
    + '<div class="p60cap"><b>Today</b> - the Server Terminal of the 11:47 start</div><div class="p60was">'
    + srv([["log", "11:47:29", "✅ serving on :1238 - loaded in 28 s"], ["warn", "11:47:30", "Basalt: deferred checkpoint copy off: cannot create the deferred checkpoint stream: out of memory"],
           ["error", "11:47:30", oom], ["warn", "11:47:31", "⚠ warm-up did not finish: <urlopen error [WinError 10061] No connection could be made because the target machine actively refused it>"],
           ["error", "11:47:33", "✖ exited (exit 1)"]]) + '</div>'
    + '<div class="p60cap"><b>Proposed</b> - no ✅ and no warm-up for a start that did not serve (item 2); the error says what capped it (item 4, highlighted)</div>'
    + srv([["warn", "11:47:30", "Basalt: deferred checkpoint copy off: cannot create the deferred checkpoint stream: out of memory"],
           ["error", "11:47:30", oom, why], ["error", "11:47:33", "✖ exited (exit 1)"]]);
  const tipNow = "Replies read every expert from the card - Basalt: “experts live in VRAM … RAM 0.0 GiB (0%)”. This is a page-locked copy for the cache slots "
    + "Basalt lends to a long prompt's read (up to 3.45 GiB) or to an image (up to 3.53 GiB). While lent, those experts come from this copy over the card's "
    + "PCIe link (6.7 GB/s, its probe), and from the SSD for the 468 of 4036 lendable slots it does not cover.";
  const tipNew = " Basalt sizes the copy from the RAM free as it starts, so a start with more RAM free takes more - and Windows caps what the GPUs page-lock "
    + "together. Resident budget (GiB), under Experts and memory, caps it.";
  window.__n2 = '<div class="p60cap"><b>The “Experts (backup) in RAM” row’s “?”</b> - the sentence added</div>'
    + '<div class="p60tip">' + esc(tipNow) + '<span class="nw">' + esc(tipNew) + '</span></div>';
  window.__n3 = '<div class="p60cap"><b>The fleet terminal of the 11:47 Launch All</b> - the lines items 1, 2 and 3 change, highlighted</div>'
    + '<div class="p60term">'
    + '[11:46:50] ▶ Server 1: GIGABYTE RTX 5090 starting - Launch All\n'
    + '[11:46:52] WAIT  the next start - for Server 1: GIGABYTE RTX 5090: a Basalt server loads alone - the wait ends when it serves, its process ends or it is stopped\n'
    + '[11:47:02]       the next start - the wait is over\n'
    + T("nw", "[11:47:02]       Server 1: GIGABYTE RTX 5090 serves") + T("dm", "      ← once its log says “weights loaded”, not at its “ready” line (item 1)") + "\n"
    + '[11:47:02] ▶ Server 3: ASUS RTX 3090 starting - Launch All\n'
    + '[11:47:04] WAIT  the next start - for Server 3: ASUS RTX 3090: a Basalt server loads alone - the wait ends when it serves, its process ends or it is stopped\n'
    + '[11:47:30]       the next start - the wait is over\n'
    + T("er nw", "[11:47:30]       Server 3: ASUS RTX 3090 did not serve - startup: the GPU reported out of memory after the checkpoint pool") + T("dm", "      ← today: “serves” (item 2)") + "\n"
    + '[11:47:31] SPAWN Server 2: GIGABYTE RTX 5090 -> &lt;panel folder&gt;\\generated-launchers\\slot2.ps1\n'
    + T("er", "[11:47:33] ✖ Server 3: ASUS RTX 3090 exited (exit 1)") + "\n"
    + T("ok nw", "[11:47:37] ✅ Server 2: GIGABYTE RTX 5090 serving on :1237 - loaded in 6 s") + T("dm", "      ← today: “loaded in 46 s” (item 3)") + "\n"
    + '</div>';
  window.__n4 = '<div class="p60cap"><b>Item 5</b> - a Basalt start whose first RAM reading is short (an example)</div>'
    + '<div class="p60term">'
    + '[18:02:10] STOP  Server 4: ASUS RTX 3090 - Server 3: ASUS RTX 3090 starts on its card first; it starts again once Server 3: ASUS RTX 3090 serves or fails\n'
    + '[18:02:10] WAIT  Server 3: ASUS RTX 3090 - for Server 4: ASUS RTX 3090: the stopped servers let go of the card\n'
    + '[18:02:13]       Server 3: ASUS RTX 3090 - the wait is over\n'
    + T("wa nw", "[18:02:13] WAIT RAM  Server 3: ASUS RTX 3090 needs ~6.1 GiB, Windows has 5.2 GiB available - read again in 10 s (1 of 5)") + "\n"
    + T("wa nw", "[18:02:23] WAIT RAM  Server 3: ASUS RTX 3090 needs ~6.1 GiB, Windows has 5.8 GiB available - read again in 10 s (2 of 5)") + "\n"
    + T("nw", "[18:02:33]       RAM enough for Server 3: ASUS RTX 3090 - 6.6 GiB available") + "\n"
    + '[18:02:33] ▶ Server 3: ASUS RTX 3090 starting - its card\'s Start\n'
    + '</div><div class="hint" style="width:auto;margin-top:8px;line-height:1.6">Still short after the fifth reading: “✖ Server 3: ASUS RTX 3090 not started - '
    + 'it needs ~6.1 GiB of RAM and Windows has 5.4 GiB available …”, with the settings that free the most - as today’s single reading says it.</div>';

  // ------------------------------------------------------------------ item 9: the server list, on Settings › Permissions › Remote Access
  const lanUrl = function (u) { return '<b class="hb" style="color:#4da3ff;text-shadow:0 0 7px rgba(77,163,255,.6),0 0 2px rgba(77,163,255,.9)">' + esc(u) + '</b>'; };
  const raCard = '<div class="card"><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap">' + qmTip("<b>Remote Access</b>",
      "By default the panel is reachable only from this PC. Turn this On to also open the read-only view from other PCs on your network.")
    + '<button class="stop on">On</button><button class="stop">Off</button>'
    + '<span class="hint"><span style="color:var(--ok)">ON - other PCs on your LAN can open the read-only view</span></span></div>'
    + '<div class="hint" style="margin-top:8px">Open from another PC at: ' + lanUrl("http://<this PC>:50607/") + '</div></div>';
  const listTip = "A read-only list of the servers, for a program on another PC - LLM Jobrunner, say: each server’s slot id, label, port and state, "
    + "the model file it runs (its name alone) and what the panel read of that model - its name, kind, family and size. GET /fleet.json on the panel’s port; "
    + "reading it changes nothing. The PCs Remote Access lets in can read it, while Remote Access is on. Off, the address answers no one. "
    + "It holds no folders, addresses, command lines or log text.";
  const listCard = function (on, ra) {
    return '<div class="card" style="margin-top:14px"><div class="row" style="gap:10px;align-items:center;flex-wrap:wrap">' + qmTip("<b>Server list</b>", listTip)
      + '<button class="stop' + (on ? " on" : "") + '">On</button><button class="stop' + (on ? "" : " on") + '">Off</button>'
      + '<span class="hint">' + (!on ? "OFF - the server list answers no one"
        : ra ? '<span style="color:var(--ok)">ON - programs on the PCs Remote Access lets in can read the server list</span>'
        : '<span style="color:var(--warn)">ON - readable from this PC only while Remote Access is off</span>') + '</span></div>'
      + (on ? '<div class="hint" style="margin-top:8px">Programs read it at: ' + lanUrl(ra ? "http://<this PC>:50607/fleet.json" : "http://127.0.0.1:50607/fleet.json") + '</div>' : "")
      + '</div>';
  };
  const doc = '{"format": "pandorum-fleet/1", "panel": "v3.98-p60 Beta", "at": 1797770000,\n'
    + ' "servers": [\n'
    + '  {"id": "slot1", "label": "Server 1: example card A", "port": 1236, "state": "running", "engine": "basalt", "forwarded": true,\n'
    + '   "model": "Example-31B.F8-MLP-NVFP4.basalt", "ctx": 24576,\n'
    + '   "model_label": "Example 31B", "model_kind": "main", "family": "Gemma 4", "size": "31B"},\n'
    + '  {"id": "slot2", "label": "Server 2: example card A", "port": 1237, "state": "starting", "engine": "llama.cpp", "forwarded": true,\n'
    + '   "model": "example-12b-it.Q4_K_M.gguf", "ctx": null,\n'
    + '   "model_label": "Example 12B It", "model_kind": "main", "family": "Gemma 3", "size": "12B"},\n'
    + '  {"id": "slot3", "label": "Server 3: example card B", "port": 1238, "state": "stopped", "engine": "llama.cpp", "forwarded": false,\n'
    + '   "model": "", "ctx": null}\n'
    + ' ]}';
  window.__s1 = '<div class="p60cap"><b>Settings › Permissions › Remote Access</b> - the switch under Remote Access’s own (off by default; hover its “?”)</div>'
    + raCard + listCard(true, true)
    + '<div class="p60cap"><b>Off</b>, as it starts</div>' + listCard(false, true)
    + '<div class="p60cap"><b>What a program reads</b> - <code>GET http://&lt;this PC&gt;:50607/fleet.json</code>, every value invented</div>'
    + '<div class="p60term">' + esc(doc) + '</div>'
    + '<div class="hint" style="width:auto;margin-top:8px;line-height:1.6">Headers: <code>Content-Type: application/json; charset=utf-8</code>, '
    + '<code>Cache-Control: no-store</code>, no CORS. Any other method on the path: 405. Off: 404. A LAN PC with Remote Access off is refused at the door, '
    + 'as for every page of the panel.</div>';

  // ------------------------------------------------------------------ item 10: install receipts - no buttons; the verdict in the logs
  const engRec = function (o) {
    return Object.assign({}, pyEngine(), { engName: o.name, lineDefs: [o.line], lines: { [o.line.id]: o.ver }, tree: {}, installedLine: o.line.id, version: o.ver,
      behind: false, next: "", err: "", use: null, kind: o.kind || "", need: o.need, dir: o.dir || "", headTip: o.tip || "" });
  };
  const B = function (t, tip, cls) { return ' <button class="mandybtn' + (cls ? " " + cls : "") + '" title="' + esc(tip || "") + '">' + esc(t) + '</button>'; };
  const ll = { id: "cu124", label: "CUDA 12.4", short: "ggml-org's Windows build, with its CUDA runtime", who: "llama.cpp's own CUDA 12.4 build for 64-bit Windows, from github.com" };
  const llRec = { name: "llama.cpp", line: ll, ver: "b13518", kind: "CUDA 12.4", need: "Every llama.cpp server runs it", dir: "<panel folder>\\llama.cpp" };
  const fieldOk = instEngineField("llama.cpp", engRec(llRec), "rt", B("Update", "installed and current") + uninstallBtn("llama", "cuda", "engine", false, "delete this build's folder")
      + " " + instPill("installed by the panel", INST.ok, "From github.com, ggml-org/llama.cpp release b13518 - its two archives matched the sha256 the release states; "
        + "its 92 files are as the panel put them in place (size and date at this start; by content at the last Log › Save)"), null);
  const fieldChg = instEngineField("llama.cpp", engRec(llRec), "rt", B("Update", "installed and current") + uninstallBtn("llama", "cuda", "engine", false, "delete this build's folder")
      + " " + instPill("changed since the panel installed it", INST.warn, "llama-server.exe: its content differs from what the panel installed; ggml-extra.dll: added - the install did not put it here"), null);
  const ac = { id: "cu124", label: "CUDA 12.4", short: "audio.cpp's Windows build", who: "audio.cpp's own CUDA build for 64-bit Windows, from github.com" };
  const fieldNone = instEngineField("audio.cpp", engRec({ name: "audio.cpp", line: ac, ver: "v0.9.8", kind: "CUDA 12.4", need: "The TTS and song servers run it", dir: "<panel folder>\\audio.cpp" }), "rt",
      B("Update", "installed and current") + " " + instPill("not installed by the panel", INST.dim,
        "No receipt: installed by hand, or before patch60. The panel does not adopt files it finds - an install from here gives one"), null);
  const pyRow = '<div class="card set">' + instEngineField("The panel’s Python", Object.assign({}, pyEngine(), { engName: "The panel’s Python",
      lineDefs: [{ id: "3.15", label: "Python 3.15", short: "python.org, by winget", who: "python.org’s Python, installed and updated by winget" }], lines: { "3.15": "3.15.4" }, tree: {},
      installedLine: "3.15", version: "3.15.4", behind: false, next: "", kind: "64-bit", err: "", need: "The panel runs on it", use: null }), "rt",
      '<button class="mandybtn" disabled>Update</button> ' + instPill("updated outside the panel", INST.dim,
        "winget installed Python.Python.3.15 3.15.3 at the panel's request; 3.15.4 is here now. Windows and winget update it, and other programs share it, so the panel keeps no file hashes for it"), null) + '</div>';
  const plog = '<div class="p60term">'
    + T("dm", "[2026-12-20 13:44:01] [install] all 24 files match this release") + "\n"
    + T("ok", "[2026-12-20 13:44:01] [install] llama.cpp CUDA 12.4 b13518: installed by the panel from github.com, its 92 files as installed") + "\n"
    + T("wa", "[2026-12-20 13:44:01] [install] llama.cpp Vulkan b13518: changed since the panel installed it: llama-server.exe (content), ggml-extra.dll (added)") + "\n"
    + T("dm", "[2026-12-20 13:44:01] [install] audio.cpp CUDA 12.4 v0.9.8: not installed by the panel") + "\n"
    + T("ok", "[2026-12-20 13:44:01] [install] llama.cpp's Python 3.15.3: installed by the panel from github.com and PyPI, its 40 packages as installed") + "\n"
    + T("dm", "[2026-12-20 13:44:01] [install] the panel's Python 3.15.4: updated outside the panel - it installed 3.15.3 by winget") + "\n"
    + '</div>';
  const chk = 'PandorumLLM v3.98-p60 Beta - installs, checked by content 2026-12-20 14:02\n\n'
    + 'the panel\'s own files      24 files, as this release\n'
    + 'llama.cpp CUDA 12.4 b13518  installed by the panel - github.com ggml-org/llama.cpp b13518; 92 files as installed\n'
    + 'llama.cpp Vulkan b13518     CHANGED since the panel installed it - llama-server.exe (content), ggml-extra.dll (added)\n'
    + 'audio.cpp CUDA 12.4 v0.9.8  not installed by the panel\n'
    + 'Basalt 0.10.0               installed by the panel - github.com jesdga95/basalt v0.10.0; 41 files as installed\n'
    + 'Basalt\'s Python 3.14.11     installed by the panel - github.com and PyPI; 9 packages as installed\n'
    + 'llama.cpp\'s Python 3.15.3   installed by the panel - github.com and PyPI; 40 packages as installed\n'
    + 'the panel\'s Python 3.15.4   updated outside the panel - it installed 3.15.3 by winget\n';
  window.__q1 = '<div class="p60cap"><b>On a field</b> - a plain label, no buttons (hover it for its files)</div>'
    + '<div class="card set">' + fieldOk + '</div><div class="card set">' + fieldChg + '</div><div class="card set">' + fieldNone + '</div>' + pyRow
    + '<div class="p60cap"><b>panel.log, at each start</b> - one line per install (the quick check: size and date, no file opened)</div>' + plog
    + '<div class="p60cap"><b>Log › Save</b> - every receipt checked by content first, in Save’s own progress line</div>'
    + '<div class="card set"><div class="row" style="gap:10px;align-items:center"><b>Saving the session’s logs</b>'
    + '<span class="hint">checking the installs - ggml-cuda.dll, file 41 of 92 (llama.cpp CUDA 12.4)</span></div>'
    + '<div style="height:6px;border-radius:3px;background:#2a2f38;margin-top:8px;overflow:hidden"><div style="width:46%;height:100%;background:var(--acc)"></div></div></div>'
    + '<div class="p60cap"><b>install-check.txt</b>, in the archive - what the owner reads first (every value invented)</div>'
    + '<div class="p60term">' + esc(chk) + '</div>'
    + '<div class="p60cap"><b>The Server Terminal</b> - once per change, at a launch on a changed engine; the launch goes ahead</div>'
    + '<pre class="tail srvtermbox" style="max-height:none;white-space:pre-wrap;word-break:break-word"><span class="nt nt-warn">[13:44:02] Server 2: example card A - '
    + 'llama.cpp Vulkan changed since the panel installed it: llama-server.exe (content), ggml-extra.dll (added) - launching it as it is</span></pre>'
    + '<div class="hint" style="width:auto;margin-top:8px;line-height:1.6">No buttons: nothing for a user to press or silence. The receipts are written only by the panel’s '
    + 'own installs, from files whose download matched the publisher’s sha256; files are named inside their install’s folder - no drive, user or machine '
    + 'names. Nothing is watched, nothing runs on a timer, nothing is deleted, moved or blocked, and no network call is made for it.</div>';
  // ------------------------------------------------------------------ item 11: the label as it is; its fill stops where its text ends
  const longs = [["Update available! - made from python.org’s Python 3.13.14; the converter has its own now (~167 MiB to download)", INST.warn],
                 ["Installed by the panel · checked 20 Dec 13:40 - 92 files, each matching its receipt", INST.ok],
                 ["Not installed by the panel - installed by hand, or before patch60", INST.dim]];
  const head = function (pill) {
    return '<div class="instfield"><div class="instrow">' + instHead("llama.cpp’s Python", "") + ' <button class="mandybtn updamb">Update</button>'
      + ' <button class="mandybtn mandyfix">Uninstall</button> ' + pill + '</div></div>';
  };
  const cards = function () { return longs.map(function (l) { return head(instPill(l[0], l[1])); }).join(""); };
  window.__f1 = '<style>.p60narrow{max-width:520px}</style>'
    + '<div class="p60pair"><div><div class="p60cap"><b>Today</b> - after the text, the fill runs on to the end of the row</div>'
    + '<div class="card set p60narrow">' + cards() + '</div></div>'
    + '<div><div class="p60cap"><b>Proposed</b> - the same label, text and spacing; the fill stops where the text ends</div>'
    + '<div class="card set p60narrow p60fit">' + cards() + '</div></div></div>'
    + '<div class="p60cap"><b>A label that fits</b> - untouched</div><div class="card set p60narrow p60fit">'
    + head(instPill("Installed 3.15.3 · 64-bit", INST.ok)) + '</div>'
    + '<div class="hint" style="width:auto;margin-top:8px;line-height:1.6">How: once a label is drawn, the panel reads where its text’s last line ends '
    + '(the text’s own line boxes) and cuts the label’s fill after that point, with the label’s own rounded corners. Nothing else about the label changes. '
    + 'It runs for each label as it appears and again when its width changes - resize the window to see it follow.</div>';

  // ------------------------------------------------------------------ item 12: Live Network with no "no GPU" box
  const keep = { gpus: state.gpus, routing: state.routing, slots: state.slots, unallocated: state.unallocated };
  const allProv = [].concat.apply([], (state.routing || []).map(function (x) { return x.providers || []; })).concat(state.unallocated || []);
  const netAt = function (srvGpu) {
    state.gpus = [{ id: "GPU-ex-0", name: "NVIDIA GeForce RTX 5090", brand: "", mem: "32607 MiB", index: 0, enabled: true }];
    state.routing = [1, 2, 3].map(function (n, i) { return { id: "slot" + n, label: "server " + n, port: 1235 + n, gpuId: srvGpu[i] || "", providers: [] }; });
    state.slots = state.routing.map(function (r) { return { id: r.id, label: r.label, port: r.port, gpuId: r.gpuId, status: { state: "down" } }; });
    state.unallocated = allProv;
    return buildNet().replace(/<svg class="netlines"[^>]*><\/svg>/, "");
  };
  // no box: the cluster's servers set to the line's foot, so they stand in line with the servers under a GPU beside them
  const drop = function (h) { return h.replace('<div class="netclu"><div class="netnogpu">no GPU</div>', '<div class="netclu" style="align-self:flex-end">'); };
  const nNew = netAt(["", "", ""]), nOne = netAt(["GPU-ex-0", "", ""]);
  Object.assign(state, keep);
  window.__g1 = '<div class="p60cap"><b>Today</b> - a new install: the servers have no GPU chosen, so they stand under a dashed “no GPU” box</div>'
    + '<div class="card p60was">' + nNew + '</div>'
    + '<div class="p60cap"><b>Proposed</b> - the servers and the GPU that exist, and no “no GPU” box</div>'
    + '<div class="card">' + drop(nNew) + '</div>'
    + '<div class="p60cap"><b>Proposed</b> - server 1 dragged onto the 5090: it joins the GPU’s cluster; the others stay in the band, in line with it, with no box above them</div>'
    + '<div class="card">' + drop(nOne) + '</div>'
    + '<div class="hint" style="width:auto;margin-top:8px;line-height:1.6">The lines between the boxes are drawn by the live page and are left out here. '
    + 'A client’s graph (Live Network › Client) follows the same rule from its own lists.</div>';

  // ------------------------------------------------------------------ item 13: Basalt's Python on Hub › Converter, with its Runtimes controls
  const rtLink = pageLink("Settings \u203a Backend Engines \u203a Runtimes", "goEng", "rt");
  const bTip = "Basalt's own environment - its packages on Settings › Backend Engines › Runtimes";
  const todayB = instField([instHead("Basalt’s Python", bTip) + " " + instPill("installed \u00b7 Python 3.14.11", INST.ok)]);
  const todayBn = instField([instHead("Basalt’s Python", bTip) + " " + instPill("not installed", INST.err) + ' <span style="color:var(--warn)">install it on ' + rtLink + '</span>']);
  const pyBtns = function (st) {
    return st === "none" ? '<button class="mandybtn" title="make Basalt’s environment: its own Python, then the packages it pins, each checked">Install</button>'
      : st === "stale" ? '<button class="mandybtn updamb" title="its packages differ from what Basalt pins - Update makes it again">Update</button>'
      : '<button class="mandybtn" disabled title="installed and current">Update</button>';
  };
  const propB = function (st) {
    return instField([instHead("Basalt’s Python", bTip) + " " + pyBtns(st) + " "
      + (st === "none" ? instPill("not installed", INST.err) : st === "stale" ? instPill("installed \u00b7 Python 3.14.11 - its packages differ from Basalt’s pins", INST.warn)
         : instPill("installed \u00b7 Python 3.14.11", INST.ok))]);
  };
  const runB = propB("none") + installProgressHtml({ running: true, pct: 35, step: "downloading a wheel Basalt pins - file 3 of 9", eta: 40 }, "Installing Basalt’s Python", "");
  window.__c1 = '<div class="p60cap"><b>Hub › Converter › Basalt</b> - Basalt’s Python on the converter’s card</div>'
    + '<div class="p60pair"><div><div class="p60cap"><b>Today</b> - a label alone; with none, a pointer to Runtimes</div>'
    + '<div class="card set p60was">' + todayB + todayBn + '</div></div>'
    + '<div><div class="p60cap"><b>Proposed</b> - its Runtimes controls: current, stale, and Install pressed</div>'
    + '<div class="card set">' + propB("ok") + propB("stale") + runB + '</div></div></div>'
    + '<div class="hint" style="width:auto;margin-top:8px;line-height:1.6">The buttons come from one builder for both pages, so Runtimes and Hub › Converter '
    + 'show the same. Uninstall stays on Runtimes. llama.cpp’s Converter field already has its own Install / Update.</div>';

  // ------------------------------------------------------------------ item 14: the MXFP8 layers, picked - no typed list
  const g4 = { type: "gemma4", moe: true, layers: 30 };
  const mxTip = "The layers whose routed experts are MXFP8, rounded once from BF16 - the others NVFP4. A click on an expert cell in the map sets its layer";
  const mxTipNew = "The layers whose routed experts are MXFP8, rounded once from BF16 - the others NVFP4. One toggle is on: None, Layers or All. "
    + "With Layers on, a click on a layer's Experts cell in the map below makes it MXFP8, and a second click takes it back to NVFP4; nothing is picked for you";
  const swM = swToggle(true, "");
  const rowsToday = '<div class="pgrid" style="grid-template-columns:repeat(2,minmax(320px,1fr))">'
    + bconvRow("MLP in NVFP4", "mlp-nvfp4", swM, "The MLP's projections as NVFP4; the attention's stay FP8")
    + bconvRow("Experts in MXFP8 at layers", "experts-mxfp8", '<input class="edit" style="width:160px" placeholder="e.g. 0,5,10-12">', mxTip) + '</div>';
  // the row as its neighbours: its label, and three toggles (the shared .swrow switch-and-words row), each turning the other two off
  const mxToggles = function (mode) {
    const tg = function (m, lab, tip) { return swToggle(mode === m, 'title="' + tip + '"', lab); };
    return '<span class="swrow" style="display:inline-flex;flex-wrap:wrap;gap:6px 22px">'
      + tg("none", "None", "every layer&#39;s experts NVFP4")
      + tg("layers", "Layers", "the layers you click in the map below MXFP8, the others NVFP4")
      + tg("all", "All", "every layer&#39;s experts MXFP8") + '</span>';
  };
  const rowsNew = function (mode) {
    return '<div class="pgrid" style="grid-template-columns:repeat(2,minmax(320px,1fr))">'
      + bconvRow("MLP in NVFP4", "mlp-nvfp4", swM, "The MLP's projections as NVFP4; the attention's stay FP8")
      + bconvRow("Experts in MXFP8", "experts-mxfp8", mxToggles(mode), mxTipNew) + '</div>';
  };
  const mapOf = function (mx) { return bcvMapHtml(g4, { mlpNvfp4: "on", expertsMxfp8: mx }); };
  const tens = '<h4 class="hubh3" style="margin-top:10px">2 &middot; Tensors</h4>';
  const ckLine = function (name, verdict) { return '<div class="hubrow" style="gap:10px;margin:4px 0"><b>' + esc(name) + '</b>' + verdict + '</div>'; };
  const ckVerdict = function (v, word, under, tip) {
    // the whole sentence on hover, as convVerdictHtml's title gives it, where a narrow row cuts its line
    return '<span class="convverdict" title="' + esc(String(under).replace(/<[^>]*>/g, "")) + '"><span><b style="color:' + hubVc(v) + '">' + word + '</b> ' + qmTip("", tip) + '</span>'
      + (under ? '<span class="hint convwhy"' + (v === "bad" ? ' style="color:' + hubVc("bad") + '"' : "") + '>' + under + '</span>' : "") + '</span>';
  };
  window.__x1 = '<div class="p60cap"><b>Hub › Converter › Basalt › Build</b> - Gemma 4 26B A4B, 30 layers</div>'
    + '<div class="p60cap"><b>Item 14 - Today</b> - a typed list, passed to convert.py as typed</div>'
    + '<div class="card set p60was">' + rowsToday + tens + mapOf("") + '</div>'
    + '<div class="p60cap"><b>Item 14 - Proposed</b> - None on: every layer&#39;s experts NVFP4; the map&#39;s Experts cells take no clicks</div>'
    + '<div class="card set">' + rowsNew("none") + tens + mapOf("") + '</div>'
    + '<div class="p60cap"><b>Item 14 - Proposed</b> - Layers on, and the user has clicked layers 3, 9, 10 and 22 (any layers - an example); a second click takes one back to NVFP4</div>'
    + '<div class="card set">' + rowsNew("layers") + tens + mapOf("3,9-10,22") + '</div>'
    + '<div class="p60cap"><b>Item 14 - Proposed</b> - All on: every layer&#39;s experts MXFP8; the map&#39;s Experts cells take no clicks</div>'
    + '<div class="card set">' + rowsNew("all") + tens + mapOf("0-29") + '</div>'
    + '<div class="hint" style="width:auto;margin-top:8px;line-height:1.6">Each toggle turns the other two off; one is always on, None by default. '
    + 'With Layers on, no layer is MXFP8 until clicked, and with none clicked the pack builds as None. The panel writes the clicked layers into '
    + 'convert.py&#39;s command itself (here <code>--experts-mxfp8 3,9-10,22</code>, in the Build&#39;s log); the page shows no command line.</div>'
    // item 15: a file the index names beside the shards, linked into the view under a shard's name
    + '<div class="p60cap" style="margin-top:18px"><b>Item 15 - Today</b> - Gemma 4 26B A4B Untied: the Build stops one second in</div>'
    + '<div class="card set p60was"><span class="hint" style="width:auto;color:var(--err)">convert.py: model-lmhead.safetensors is not a model-NNNNN-of-NNNNN '
    + 'shard and holds lm_head.weight, which would be dropped</span></div>'
    + '<div class="p60cap"><b>Item 15 - Proposed</b> - the note under the model; the Build runs</div>'
    + '<div class="card set"><div class="hint" style="width:auto;margin-top:2px">model-lmhead.safetensors holds lm_head.weight beside the shards - convert.py '
    + 'reads it in the view as model-00012-of-00012.safetensors, hard-linked; nothing in the checkpoint renamed or copied.</div></div>'
    // item 16: the model line's verdict from Basalt's own file checks
    + '<div class="p60cap" style="margin-top:18px"><b>Item 16 - Today</b> - the model line&#39;s verdict, read from config.json alone</div>'
    + '<div class="card set p60was">' + ckLine("Gemma-4-Irrlicht-Untied-26B-A4B", '<span style="color:' + hubVc("ok") + '">gemma4 - convert.py&#39;s Gemma 4 checkpoint reader, from its BF16 weights</span>') + '</div>'
    + '<div class="p60cap"><b>Item 16 - Proposed</b> - Basalt&#39;s converter checks the files: while it runs, passed, refused (an example), a reader it cannot check before a Build, and a check that could not run</div>'
    + '<div class="card set">'
    + ckLine("Gemma-4-Irrlicht-Untied-26B-A4B", '<span class="hubwait">checking with Basalt&#39;s converter</span>')
    + ckLine("Gemma-4-Irrlicht-Untied-26B-A4B", ckVerdict("ok", "Converts", "", "Basalt’s converter read its files: 11 shards and 1 side file (in the view as model-00012-of-00012), 1,014 tensors, and Gemma 4’s plan for each"))
    + ckLine("Gemma-4-26B-A4B-finetune (example)", ckVerdict("bad", "Not as it stands", "Basalt’s converter: config.json: tie_word_embeddings is True, but the checkpoint has lm_head.weight", "Basalt’s converter refused the files - the Build waits until it converts"))
    + ckLine("Qwen3.6-35B-A3B", ckVerdict("ok", "Converts", "", "Qwen3.6 35B A3B - convert.py’s reader, from its BF16 weights. Basalt’s converter checks this reader’s files only when a Build starts"))
    + ckLine("Gemma-4-26B-A4B-it", ckVerdict("ok", "Converts", '<span style="color:var(--warn)">Basalt’s converter could not check the files - Basalt’s Python is not installed</span>', "the verdict from config.json; panel.log says why the check did not run"))
    + '</div>';
})();
