// SHOWCASE (patch55 items 7, 11 and 13): the server cards with their proposed rows, drawn by the patch53 panel's own card
// code (paramEditor, basaltEditor). The proposed rows are added to the page's own tables before each draw, so every row is
// drawn as the card draws its rows; each carries an amber "proposed" mark. Saves pictures and the Servers tab's HTML.
const { chromium } = require("playwright");
const fs = require("fs");

const inject = function () {
  // llama.cpp card: four rows in Context and cache, one in Experts and memory
  const LLAMA_NEW = [
    ["kvperslot", { key: "pcache", label: "Prompt cache (MiB)", kind: "int", def: "0", opt: { min: -1, max: 262144, step: 256, ph: "0" },
                    flag: "--cache-ram", ref: "KV cache (offload)", group: "Context and cache", caution: {} }],
    ["pcache", { key: "cdisk", label: "Disk cache folder", kind: "text", def: "", opt: { max: 260, ph: "off" },
                 flag: "--cache-disk", ref: "Disk prompt cache", group: "Context and cache", caution: {} }],
    ["cdisk", { key: "cdiskmax", label: "Disk cache size (MiB)", kind: "int", def: "", opt: { min: -1, max: 1048576, step: 1024, ph: "no limit" },
                flag: "--cache-disk-max-size", ref: "Disk prompt cache", group: "Context and cache", caution: {} }],
    ["cdiskmax", { key: "cdiskmin", label: "Disk cache minimum (tokens)", kind: "int", def: "", opt: { min: 0, max: 262144, step: 256, ph: "1024" },
                   flag: "--cache-disk-min-tokens", ref: "Disk prompt cache", group: "Context and cache", caution: {} }],
    ["moeshare", { key: "moefit", label: "MoE cache fit", kind: "sel", def: "off", opt: { opts: ["off", "on"] },
                   flag: "--moe-cache-fit", ref: "MoE cache", group: "Experts and memory", caution: {} }]];
  // Basalt card: three rows in Context and cache, one in Reasoning - Basalt's own words for their tips
  const BASALT_NEW = [
    ["idle-unload", { key: "conversation-idle-seconds", where: "entry", kind: "int", opts: [], lim: [0, 604800], def: "never", group: "Context and cache",
      label: "Idle conversations (s)", tip: "An idle conversation leaves VRAM once it has had no turn for this long: to RAM or the disk tier when one takes it, else it is dropped. Its cells go back to the KV pool and the expert cache.", panel: false }],
    ["conversation-idle-seconds", { key: "conversation-cache-mib", where: "entry", kind: "int", opts: [], lim: [0, 1048576], def: "off", group: "Context and cache",
      label: "Conversation cache (MiB)", tip: "RAM budget for parked conversations, including the idle slots' own, held page-locked while they stay parked.", panel: false }],
    ["conversation-cache-mib", { key: "conversation-cache-disk-mib", where: "entry", kind: "int", opts: [], lim: [0, 4194304], def: "off", group: "Context and cache",
      label: "Conversation disk cache (MiB)", tip: "Disk budget for parked conversations. Conversations of at least 8192 tokens are kept in the model's cache folder and read back after a restart; the files hold the conversations.", panel: false }],
    ["answer-room", { key: "reasoning-wrap-up", where: "entry", kind: "sel", opts: ["model", "bare"], lim: [], def: "model", group: "Reasoning",
      label: "Reasoning wrap-up", tip: "At the thinking budget, bare writes only the closing marker. model adds the model's wrap-up sentence if available and it fits.", panel: false }]];
  Object.assign(BASALT_NUM, { "conversation-idle-seconds": [5, 0, 3600], "conversation-cache-mib": [256, 0, 65536], "conversation-cache-disk-mib": [1024, 0, 262144] });
  [["Basalt: idle conversations", ["conversation-idle-seconds"]], ["Basalt: conversation cache", ["conversation-cache-mib"]],
   ["Basalt: conversation disk cache", ["conversation-cache-disk-mib"]], ["Basalt: reasoning wrap-up", ["reasoning-wrap-up"]]]
    .forEach(function (e) { PG_BA.push({ name: e[0], flag: e[1][0], keys: e[1], range: "", how: "" }); });
  const NEW_KEYS = LLAMA_NEW.map(function (x) { return x[1].key; }).concat(BASALT_NEW.map(function (x) { return x[1].key; }));
  const splice = function (list, adds) {
    adds.forEach(function (a) {
      if (list.some(function (d) { return d.key === a[1].key; })) return;
      const i = list.findIndex(function (d) { return d.key === a[0]; });
      list.splice(i < 0 ? list.length : i + 1, 0, a[1]);
    });
  };
  const ensure = function () {
    if (state && state.paramDefs) splice(state.paramDefs, LLAMA_NEW);
    if (state && state.basalt && state.basalt.defs) splice(state.basalt.defs, BASALT_NEW);
  };
  const mark = function (root, s) {
    root.querySelectorAll(".pcell").forEach(function (c) {
      const k = c.querySelector("[data-key]"), key = k && k.getAttribute("data-key");
      if (NEW_KEYS.indexOf(key) < 0) return;
      c.style.boxShadow = "inset 3px 0 0 var(--warn)"; c.style.paddingLeft = "8px";
    });
    if (s.engine === "basalt") return;
    const p = s.params || {}, pc = String(p.pcache == null || p.pcache === "" ? "0" : p.pcache);
    // the disk rows need the RAM cache: dimmed, saying why, as every overruled row is (patch35's rule - never disabled)
    if (pc === "0") ["cdisk", "cdiskmax", "cdiskmin"].forEach(function (k) {
      const c = root.querySelector('[data-key="' + k + '"]'); const cell = c && c.closest(".pcell");
      if (cell) { cell.classList.add("pdim"); cell.title = "Needs a Prompt cache above 0: llama.cpp's disk cache keeps what the RAM cache drops"; }
    });
    // the server's own prompt-sharing line, under the Context and cache rows (an example of what its log said at its last start)
    const last = root.querySelector('[data-key="cdiskmin"]'); const cell = last && last.closest(".pcell");
    if (cell) {
      const np = parseInt(p.parallel || "1", 10), uni = String(p.kvunified || "") === "on";
      const ok = np >= 2 && uni;
      const said = ok ? "prompt sharing between slots is enabled" : np < 2 ? "prompt sharing between slots is disabled: single slot"
        : "prompt sharing between slots is disabled: it needs --kv-unified";
      cell.insertAdjacentHTML("afterend", '<div class="pcell stack" style="box-shadow:inset 3px 0 0 var(--warn);padding-left:8px" '
        + 'title="The server\u2019s own line at its last start - an example here, as no server ran">'
        + '<span class="plab hint">Prompt sharing ' + pgRefSpan("Prompt sharing", "prompt sharing") + '</span>'
        + '<span class="pctl" style="color:' + (ok ? "var(--ok)" : "var(--warn)") + ';font-size:12px">'
        + (ok ? "\u2713 " : "\u26A0 ") + esc(said) + '</span></div>');
    }
  };
  const orig = window.paramEditor;
  window.paramEditor = function (s) {
    ensure();
    const box = document.createElement("div"); box.innerHTML = orig(s);
    mark(box, s);
    return box.innerHTML;
  };
};

(async () => {
  const out = process.argv[2];
  const b = await chromium.launch();
  for (const [w, h, tag] of [[1920, 1080, "1920"], [1280, 900, "1280"]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const errs = []; p.on("pageerror", e => errs.push(String(e)));
    await p.goto("http://127.0.0.1:50607/"); await p.waitForTimeout(3000);
    await p.evaluate(() => { ["pl-modal", "soundbar"].forEach(function (i) { const m = document.getElementById(i); if (m) m.remove(); }); });
    await p.evaluate(inject);
    await p.evaluate(() => { showTab("servers"); renderSlots(true); });
    await p.waitForTimeout(1500);
    await p.evaluate(() => renderSlots(true)); await p.waitForTimeout(500);
    // what this scratch panel says about itself - no engine installed, no model, its own folders - is not the showcase's.
    // Cleaned in one step with the picture and again on a copy for the HTML: the panel puts its control rows back on a poll.
    const clean = function () {
      window.__cleanCards = function (t) {
        t.querySelectorAll(".slotwhy, .vramline").forEach(function (x) { x.remove(); });
        t.querySelectorAll(".chkmsg").forEach(function (x) { if (/model list is empty|No \.basalt pack/.test(x.textContent)) x.remove(); });
        t.querySelectorAll("option, .tslname").forEach(function (x) {
          if (/^Basalt - Basalt is not installed/.test(x.textContent)) { x.textContent = "Basalt"; x.removeAttribute("data-tip"); x.removeAttribute("aria-description"); }
        });
        const h2 = Array.from(t.querySelectorAll("h2")).filter(function (x) { return /Launch History/.test(x.textContent); })[0];
        if (h2) { while (h2.nextSibling) h2.nextSibling.remove(); h2.remove(); }
        return t;
      };
    };
    await p.evaluate(clean);
    await p.evaluate(() => { window.__menuOpen = true; __cleanCards(document.getElementById("tab-servers")); });   // holds redraws
    await p.screenshot({ path: out + "/cards-" + tag + ".png", fullPage: true });
    if (tag === "1920") {
      const html = await p.evaluate(() => ({ nav: document.querySelector("nav").outerHTML,
        tab: __cleanCards(document.getElementById("tab-servers").cloneNode(true)).outerHTML }));
      fs.writeFileSync(out + "/cards.json", JSON.stringify(html));
    }
    console.log(tag, "errors:", errs.slice(0, 3));
    await p.close();
  }
  await b.close();
})();
