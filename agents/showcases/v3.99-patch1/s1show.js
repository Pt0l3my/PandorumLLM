// v3.99 patch1 showcase: the Start-up checks on the start-up screen, before the panel opens (items 1-5), and v3.97 Beta's
// settings brought over by the update (item 6). Drawn in a scratch v3.99 panel with its own classes and builders (the
// start-up screen's bootcard and bootrows, instEngineField, instField, instHead, instPill, installProgressHtml,
// pwshFieldHtml, startNoticeShow, maybeWelcome). The cards are the ones the patch62 showcase drew for your PC; every other
// figure, path and name is an example. Nothing here is wired.
(function () {
  const css = '<style id="s1css">'
    + '.s1cap{margin:22px 0 8px;color:var(--dim);font-size:12.5px;line-height:1.6;max-width:860px}.s1cap b{color:var(--txt)}'
    + '.s1was{opacity:.6}'
    + '.s1screen{background:var(--bg);border-radius:14px;padding:28px 16px;display:flex;justify-content:center;max-width:980px;box-sizing:border-box}'
    + '.s1screen .bootcard{min-width:0;width:100%;box-sizing:border-box}'
    + '.s1screen .bootcard.s1narrow{max-width:560px}.s1screen .bootcard.s1wide{max-width:860px}'
    + '.s1need{font-weight:600;color:var(--txt);margin:16px 0 4px;padding-top:12px;border-top:1px solid rgba(255,255,255,.06)}'
    + '.s1rep{margin:4px 0 8px 22px}.s1rep .s1fold{margin:2px 0}.s1rep .s1fh{padding:2px 0;color:var(--txt)}'
    + '.s1screen .hint{overflow-wrap:anywhere}'
    + '.s1pair{display:flex;gap:18px;flex-wrap:wrap;align-items:flex-start}.s1pair>*{min-width:0}'
    + '</style>';
  const keep = { state: state, rcptPill: window.rcptPill };
  const cap = function (t) { return '<div class="s1cap">' + t + '</div>'; };
  const mark = function (st) { return st === "ready" ? "\u2713" : st === "failed" ? "\u2715" : st === "working" ? "\u2022" : "\u00b7"; };
  const steps = function (rows) {
    return rows.map(function (r) {
      return '<div class="bootrow ' + r[0] + '"><span class="bootmark">' + mark(r[0]) + '</span><span class="bootlab">' + esc(r[1])
        + '</span><span class="bootnote">' + esc(r[2] || "") + '</span></div>';
    }).join("");
  };
  const screen = function (rows, checks, hint, wide) {
    return '<div class="s1screen"><div class="bootcard ' + (wide ? "s1wide" : "s1narrow") + '"><div class="boothead">Starting PandorumLLM</div>'
      + '<div class="bootlist">' + steps(rows) + '</div>' + (checks || "") + '<div class="boothint">' + hint + '</div></div></div>';
  };
  // the start's steps (READY_STEPS) as a fresh install on your PC would finish them - notes are examples
  const freshSteps = function (first) {
    return (first || []).concat([["ready", "Settings and folders", "a new install 0.1s"], ["ready", "PowerShell 7", "7.7.1 0.4s"],
      ["ready", "Checking the ports", "all free 0.2s"], ["ready", "Checking this install", "0.3s"],
      ["ready", "Finding graphics cards", "3 cards 1.2s"], ["ready", "Reading the models folder", "empty 0.1s"],
      ["ready", "SkyrimNet proxy", "0.0s"], ["ready", "Server status", "no servers yet 0.0s"]]);
  };
  window.rcptPill = function () { return ""; };
  const cards = '<div class="hint" style="width:auto;line-height:1.7;margin:2px 0 8px">Found: NVIDIA GeForce RTX 5090, NVIDIA GeForce RTX 3090 \u00d7 2 - CUDA'
    + ' \u00b7 <span style="color:var(--dim)">Intel UHD Graphics 770: integrated, beside a discrete card - not counted</span></div>';
  const llS = function (extra) {
    return Object.assign({ lineDefs: [{ id: "cu13", label: "CUDA 13", short: "" }], lines: { cu13: "b13559" }, latest: { cu13: "b13559" }, installedLine: "",
      version: "", need: "Your NVIDIA cards run it - the newest release of the line Backend Engines picks for them, checked against GitHub\u2019s sha256" }, extra || {});
  };
  const llField = function (btn, fault, extra) {
    return '<div class="tsect">llama.cpp for your graphics cards</div>' + cards + instEngineField("llama.cpp CUDA", llS(extra), "llama", btn, fault || null, llDrop(llS(extra), "cuda"));   // its square and Link, as Backend Engines draws them
  };
  const goBtn = '<button class="go">Install</button>';
  const foot = function (say, btn) {
    return '<div class="row" style="gap:10px;align-items:center;margin-top:14px;flex-wrap:wrap"><span class="hint" style="width:auto;line-height:1.6">' + say
      + '</span><span style="margin-left:auto"></span>' + (btn || "") + '</div>';
  };
  const without = '<button class="stop" title="The panel opens now; a server cannot start until llama.cpp is installed - Settings \u203a Backend Engines \u203a llama.cpp installs it too">Open the panel without it</button>';

  // ---------------------------------------------------------------- today: the start-up screen, then the pop-up after launch
  const welcomeOf = function () {
    const s0 = state;
    state = Object.assign({}, s0, { settings: Object.assign({}, (s0 && s0.settings) || {}, { welcomeSeen: false }) });
    maybeWelcome();
    const m = document.getElementById("pl-modal");
    const h = m && m.firstElementChild ? m.firstElementChild.outerHTML : "";
    closeModal();
    state = s0;
    return h;
  };
  const startOf = function (f) {
    startNoticeShow(f, true);
    const box = document.getElementById("pl-start");
    const h = box ? box.firstElementChild.outerHTML : "";
    startNoticeClose();
    return h;
  };
  const todayScreen = screen(freshSteps(), "", "8 of 8 ready", false);
  const todayPop = startOf({ ps: null, ports: [], llama: ["cuda"], transfer: null });
  const todayWelcome = welcomeOf();

  // ---------------------------------------------------------------- proposed (items 1-5)
  const propFresh = screen(freshSteps(), '<div class="s1need">Before the panel opens</div>' + llField(goBtn)
    + foot("The panel opens once llama.cpp is installed.", without),
    "8 of 8 ready \u00b7 1 thing needs you", true);
  // the bar spans the field: instField lays its rows side by side, so the bar's own row is given the field's width
  const barRow = function (g, label) { return '<div style="flex:1 1 100%;width:100%;min-width:0">' + installProgressHtml(g, label, "x") + '</div>'; };
  const run = instField([instHead("llama.cpp CUDA", ""), barRow({ what: "llama", running: true, pct: 46,
    step: "Downloading llama-b13559-bin-win-cuda-13.1-x64.zip - 212 of 461 MB", at: Date.now() / 1000 }, "Installing llama.cpp CUDA 13 b13559")], llDrop(llS(), "cuda"));
  const propRun = screen(freshSteps(), '<div class="s1need">Before the panel opens</div><div class="tsect">llama.cpp for your graphics cards</div>' + cards + run
    + foot("The panel opens once llama.cpp is installed."), "8 of 8 ready \u00b7 installing llama.cpp", true);
  const done = llField(instPill("verified \u00b7 b13559", INST.ok), null, { installedLine: "cu13", version: "b13559",
    need: "Your NVIDIA cards run it" });
  const propDone = screen(freshSteps(), '<div class="s1need">Before the panel opens</div>' + done
    + foot('<span style="color:var(--ok)">\u2705 Everything this install needs is here - opening the panel.</span>'), "8 of 8 ready", true);
  const gone = llField(goBtn, [INST.err, "not found - llama-server.exe is not in its folder"], { installedLine: "", version: "",
    need: "Your NVIDIA cards run it - it was here at the last start" });
  const laterSteps = [["ready", "Settings and folders", "0.1s"], ["ready", "PowerShell 7", "7.7.1 0.4s"], ["ready", "Checking the ports", "all free 0.2s"],
    ["ready", "Checking this install", "0.3s"], ["ready", "Finding graphics cards", "3 cards 0.9s"], ["ready", "Reading the models folder", "14 models 2.1s"],
    ["ready", "SkyrimNet proxy", "0.0s"], ["ready", "Server status", "3 servers, none running 0.2s"]];
  const propGone = screen(laterSteps, '<div class="s1need">Before the panel opens</div>' + gone
    + foot("The panel opens once llama.cpp is installed.", without), "8 of 8 ready \u00b7 1 thing needs you", true);
  // PowerShell 7 missing, and a port taken - the port's card is today's, drawn by startNoticeShow, moved onto the screen
  const s0 = state;
  state = Object.assign({}, s0, { runtimes: Object.assign({}, (s0 && s0.runtimes) || {}, { win: true,
    ps: { ok: false, own: false, latest: { ver: "7.7.1" }, releases: "https://github.com/PowerShell/PowerShell/releases" } }) });
  const psField = '<div class="tsect">PowerShell 7</div><div>' + pwshFieldHtml() + '</div>';
  const kIF = window.installFor;
  window.installFor = function (w) { return w === "pwsh" ? { what: "pwsh", running: true, pct: 63, model: "PowerShell 7.7.1",
    step: "Downloading PowerShell-7.7.1-win-x64.zip - 68 of 108 MB", at: Date.now() / 1000 } : kIF(w); };
  const psRunField = '<div class="tsect">PowerShell 7</div><div>' + pwshFieldHtml() + '</div>';
  window.installFor = kIF;
  state = s0;
  const portPop = (function () {
    startNoticeShow({ ports: [{ port: 1236, what: "Server 1 (Dialogue)", held: "AsusUpdateCheck.exe (PID 6316)",
      path: "C:\\Program Files (x86)\\ASUS\\ArmouryDevice\\AsusUpdateCheck.exe", stop: "Stop-Process -Id 6316", warn: "", route: "x",
      follow: "its launcher and the providers on it follow" }] }, true);
    const c = document.querySelector("#pl-start .card .card");
    const h = c ? c.outerHTML : "";
    startNoticeClose();
    return h;
  })();
  const portSect = '<div class="tsect">A port is taken</div><div class="hint" style="width:auto;line-height:1.6;margin-bottom:6px">What uses it cannot start '
    + 'until it is free. The panel stops nothing and changes no port by itself - stop what holds it, or give the panel another port.</div>' + portPop;
  const psSteps = [["ready", "Settings and folders", "0.1s"], ["failed", "PowerShell 7", "not found"], ["failed", "Checking the ports", "1 taken 0.2s"],
    ["ready", "Checking this install", "0.3s"], ["ready", "Finding graphics cards", "3 cards 0.9s"], ["ready", "Reading the models folder", "14 models 2.1s"],
    ["ready", "SkyrimNet proxy", "0.0s"], ["ready", "Server status", "3 servers, none running 0.2s"]];
  const propPs = screen(psSteps, '<div class="s1need">Before the panel opens</div>' + psField + portSect
    + foot("The panel opens once these are settled.", '<button class="stop">Check again</button><button class="stop" title="The panel opens now; a server cannot start until PowerShell 7 is installed and its port is free">Open the panel without them</button>'),
    "8 of 8 ready \u00b7 2 things need you", true);
  const propPsRun = screen(psSteps, '<div class="s1need">Before the panel opens</div>' + psRunField + portSect
    + foot("The panel opens once these are settled.", '<button class="stop">Check again</button>'), "8 of 8 ready \u00b7 installing PowerShell 7", true);
  window.__a1 = css
    + cap("<b>Today, a fresh install</b> - the start-up screen shows its steps and goes; nothing on it needs you")
    + '<div class="s1was">' + todayScreen + '</div>'
    + cap("<b>Today, after launch</b> - the Start-up checks open over the panel, and the welcome over them (your screenshot of 10:51); "
      + "their Install opens Backend Engines\u2019 installer behind both")
    + '<div class="s1was s1pair">' + todayPop + todayWelcome + '</div>'
    + cap("<b>Proposed</b> (items 1-2) - the same screen holds what this install lacks, before the panel opens: llama.cpp for the cards found. "
      + "Its Install installs here; nothing opens behind it, and no pop-up comes after launch (item 4)")
    + propFresh
    + cap("<b>Installing</b> - its bar and Stop in its field, on the start-up screen")
    + propRun
    + cap("<b>Installed</b> - the panel opens by itself, and then the welcome (item 5)")
    + propDone
    + cap("<b>A later start</b> (item 3) - llama.cpp deleted since: caught here, before the panel opens. "
      + "Open the panel without it lets you in, a server waiting until it is installed")
    + propGone
    + cap("<b>PowerShell 7 missing and a port taken</b> - PowerShell 7\u2019s field as Runtimes draws it; the taken port\u2019s card as today\u2019s, on this screen. "
      + "A server\u2019s own start that finds its port taken still opens today\u2019s window - that start\u2019s answer, not the panel\u2019s start")
    + propPs
    + cap("<b>Installing PowerShell 7</b> - its bar under its field, as on Runtimes; the port waits for you")
    + propPsRun;

  // ---------------------------------------------------------------- item 6: v3.97 Beta's settings, brought by the update
  const todayOffer = startOf({ ps: null, ports: [], llama: [], transfer: { from: "C:\\Tools\\PandorumLLM", version: "v3.97 Beta", others: [] } });
  // each part a heading that unfolds - the panel's own tree (hftHtml) under a fold head drawn as pyFoldHead draws one;
  // the showcase page swaps the folded and unfolded drawing on a click
  const pill = function (t) { return instPill(t, INST.dim, ""); };
  const part = function (title, sum, items, open) {
    const head = function (o) { return '<button class="mandybtn s1fh" aria-expanded="' + o + '">' + (o ? "\u25BE " : "\u25B8 ") + esc(title)
      + " (" + items.length + ")</button>"; };
    const said = '<span class="hint" style="width:auto">' + sum + '</span>';
    return '<div class="s1fold"><div' + (open ? " hidden" : "") + '>' + hftHtml([[0, head(false), said]]) + '</div><div' + (open ? "" : " hidden") + '>'
      + hftHtml([[0, head(true), said]].concat(items.map(function (x) { return [1, x[0], x[1] ? '<span class="hint" style="width:auto">' + x[1] + '</span>' : ""]; })))
      + '</div></div>';
  };
  const report = '<div class="s1rep">'
    + part("Came over", "into this install", [[pill("Server 1"), "its model, parameters and 5 providers"], [pill("Server 2"), "its model, parameters and 4 providers"],
        [pill("Server 3"), "its model, parameters and 3 providers"], [pill("Providers of your own"), "2, with their sampler values"],
        [pill("GPUs"), "RTX 5090, RTX 3090 \u00d7 2, by their ids"], [pill("Settings"), "118 - network 9 \u00b7 terminals 24 \u00b7 TTS 58 \u00b7 Song Generator 19 \u00b7 other 8"]], true)
    + part("Used where they are", "its folders, as folders you set", [[pill("Models folder"), "D:\\Models"], [pill("TTS models folder"), "D:\\Models\\TTS"]], false)
    + part("Copied in", "their files, into this install", [[pill("Sample Vault"), "412 files, 1.8 GB"], [pill("Voice Vault"), "36 files, 210 MB"]], false)
    + part("Not carried", "and why", [[pill("Its engines"), "llama.cpp, audio.cpp - this install installs its own"],
        [pill("Measurements and caches"), "the TTS calibration\u2019s figures and diagnostics - measured again"],
        [pill("Its launchers"), "written again for this install"], [pill("Its logs"), "stay in its folder"],
        [pill("Its outputs"), "TTS audio and the Song Vault - left in its folder"]], false)
    + part("Left behind", "settings v3.99 no longer has", ["decisionAutoScan", "modelAutoSort", "outputDir", "songBridge_heartmula",
        "songBridge_minimax_music3", "ttsCalTemp", "ttsCalTopK"].map(function (k) { return [pill(k), ""]; }), true)
    + '</div>';
  const upSteps = freshSteps([["ready", "Settings from v3.97 Beta", "brought by the update 2.4s"]]);
  const propUp = screen(upSteps.slice(0, 1), report + '<div class="bootlist" style="margin-top:6px">' + steps(upSteps.slice(1)) + '</div>'
    + '<div class="s1need">Before the panel opens</div>' + llField(goBtn) + foot("The panel opens once llama.cpp is installed.", without),
    "9 of 9 ready \u00b7 1 thing needs you", true);
  const copyBar = '<div style="margin:2px 0 6px 22px"><div class="hint" style="width:auto;line-height:1.7">Copying its Sample Vault - 1,204 of 3,310 files</div>'
    + '<div style="height:6px;border-radius:3px;background:rgba(255,255,255,.07);margin-top:6px;overflow:hidden">' + higgsBarHtml({ pct: 36 }) + '</div></div>';
  const copySteps = [["working", "Settings from v3.97 Beta", "brought by the update"]];
  const propCopy = screen(copySteps, copyBar + '<div class="bootlist" style="margin-top:6px">'
    + steps(freshSteps().map(function (r) { return ["waiting", r[1], ""]; })) + '</div>', "0 of 9 ready \u00b7 bringing your settings", true);
  window.__b1 = css
    + cap("<b>Today</b> - after v3.97\u2019s Update puts v3.99 in a new folder, the new panel offers your settings in the Start-up checks pop-up: Transfer, or Not now")
    + '<div class="s1was">' + todayOffer + '</div>'
    + cap("<b>Proposed</b> (item 6) - the update brings them: v3.97\u2019s own Update window shows its own steps as today (it cannot show a new one); "
      + "the new panel then carries the settings over at its first start, before anything reads its config - a step of its start-up screen, "
      + "its report under it. No question and no offer; the old folder is only read. A v3.99 unzipped by hand starts fresh. "
      + "The new folder has no llama.cpp yet, so the same screen asks for it (item 1)")
    + cap("<b>While they come over</b> - the step\u2019s bar, its vaults\u2019 files being copied; the other steps wait for it")
    + propCopy
    + cap("<b>Done</b> - each part a heading; a click unfolds what it holds (Came over and Left behind shown unfolded)")
    + propUp;
  window.rcptPill = keep.rcptPill;
  state = keep.state;
})();
