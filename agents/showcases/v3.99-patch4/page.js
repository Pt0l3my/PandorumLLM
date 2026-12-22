// ---- the proposal, in the panel's own shape: one list of what the audio servers hold and where, one function that draws it
let VIEW = "one";              // now: today; one: all audio in one column, linked to no card by a line
const UP = { tts: true, sg: true, ls: true };
const PLACE = { ttsGpuId: "g1", asrGpuId: "", lineCleanGpuId: "g2", cleanGpuId: "", checkGpuId: "cpu", splitGpuId: "", songGpuId: "g1", songSepGpuId: "", songVcGpuId: "g2", a2fGpuId: "g0" };
const PARTS = [
  { id: "tts", key: "tts", title: "TTS", set: "ttsGpuId", ports: ["7860", "1240"] },
  { id: "asr", key: "tts", of: "tts", title: "Transcription", set: "asrGpuId", has: true, menu: "GPU for Audio Transcription", what: "The recogniser that writes each voice sample's transcript." },
  { id: "line", key: "tts", of: "tts", title: "Voice Cleaner", set: "lineCleanGpuId", has: true, menu: "GPU for Voice Cleaner", what: "Cleans each spoken line." },
  { id: "clean", key: "tts", of: "tts", title: "Sample Cleaner", set: "cleanGpuId", menu: "GPU for Voice Sample Cleaner", what: "Cleans a voice sample once, when it is taken into the Sample Vault." },
  { id: "check", key: "tts", of: "tts", title: "Voice Check", set: "checkGpuId", menu: "GPU for Voice Check", what: "Scores each take against its sample." },
  { id: "split", key: "tts", of: "tts", alone: true, title: "Voice Splitter", set: "splitGpuId", menu: "GPU for Two Voices", what: "Splits a sample two people speak in (DialogueSidon2). A run of its own each time, not a server." },
  { id: "sg", key: "sg", title: "Song Generator", set: "songGpuId", ports: ["8002", "7861"] },
  { id: "sep", key: "sg", of: "sg", title: "Voice Extractor", set: "songSepGpuId", menu: "GPU for Voice Extractor", what: "Takes the vocals out of a song." },
  { id: "vc", key: "sg", of: "sg", title: "Voice Converter", set: "songVcGpuId", menu: "GPU for Voice Converter", what: "Sings a song again in a sample's voice." },
  { id: "ls", key: "ls", title: "Lip Sync", set: "a2fGpuId", ports: ["7871"] }];
const HOST = { tts: "the TTS server", sg: "the Song Generator's server" };
const partOf = (id) => PARTS.find((p) => p.id === id);
const partAt = (p) => p.of === "tts" && !p.alone && PLACE.ttsGpuId === "cpu" ? "cpu" : PLACE[p.set] || (p.of ? PLACE[partOf(p.of).set] : "");
let RAN = {};                                                  // where each stood when its server started: a move counts from the next start
const started = (key) => PARTS.filter((p) => (p.of || p.id) === key).forEach((p) => { RAN[p.id] = partAt(p); });
const loaded = (p) => !p.alone && UP[p.of || p.id] && RAN[p.id] === partAt(p);
const CPU_OWN = ["asr", "line", "clean", "check"];            // on the CPU these share one small server of their own, the TTS's port + 1
function partPort(p) {
  if (p.alone) return "";
  if (partAt(p) === "cpu" && CPU_OWN.includes(p.id) && PLACE.ttsGpuId !== "cpu") return String(Number(partOf("tts").ports[1]) + 1);
  return partOf(p.of || p.id).ports.slice(-1)[0];
}
function partTip(p) {
  const run = UP[p.of || p.id], on = loaded(p);
  const how = "Drag it onto a card" + (cpuNo(p) ? "" : " or the CPU") + " to change what runs it" + (p.of ? "; onto its server's, and it goes with the server again." : ": its models go with it, but for those with hardware of their own.");
  return (p.of ? p.what + "\n" : "") + (p.alone ? "Lit while it runs." : on ? "Loaded there now." : run ? "Changed: it runs there from the next start." : "Not running: this is what runs it at the next start.") + "\n" + how;
}
// why a box cannot go to the CPU, or ""
function cpuNo(p) {
  return p.id === "sg" ? "the song server runs on cards alone" : p.of === "sg" ? "the song server cannot put one of its models on the CPU" : "";
}
const LIVE = () => G.filter((g) => g.enabled !== false);
const hwCol = (id) => id === "cpu" ? CPU_COL : ["#4da3ff", "#3fd68f", "#ff5dc8"][LIVE().findIndex((g) => g.id === id)] || "var(--dim)";
function audBox(p) {
  const c = "var(--lc-" + p.key + ")", at = partAt(p), now = VIEW === "now", port = p.of ? '<span class="nbp">' + (p.alone ? "on demand" : ":" + partPort(p)) + "</span>"
    : p.ports.map((x, i) => '<span class="nbp' + (i ? "" : " ans") + '">:' + x + "</span>").join(" ");
  return '<div class="netbox aud' + (now ? "" : " tag") + (p.of ? " part in" : "") + (loaded(p) ? " run" : "") + '" data-kind="aud"' + (now ? "" : ' data-part="' + p.id + '" title="' + esc(partTip(p)) + '"') + ' style="--nbc:' + c
    + ";box-shadow:0 0 0 1px color-mix(in srgb, " + c + " " + (p.of ? 16 : 24) + "%, transparent), 0 0 14px -3px " + c + '">'
    + (now ? "" : '<span class="nborig" style="color:' + AUD_TAG + ";text-shadow:0 0 4px " + AUD_TAG + '8c">audio</span>'
      +  '<span class="nbhw" style="color:' + hwCol(at) + '">' + (at === "cpu" ? "CPU" : esc(gpuText(G.find((g) => g.id === at), " "))) + "</span>")
    + '<div class="nbaud"><span class="nbaud-t">' + p.title + '</span><span class="nbports">' + port + "</span></div></div>";
}
const audStack = (keys) => keys.map((k) => audBox(partOf(k)) + (VIEW === "now" ? "" : PARTS.filter((p) => p.of === k).map(audBox).join(""))).join("");
function netAudBox(gid) {                      // as the panel draws them today, under their card
  const keys = VIEW === "one" ? [] : ["tts", "sg", "ls"].filter((k) => partAt(partOf(k)) === gid);
  return keys.length && gid !== "cpu" ? '<div class="netcol netaud" data-nb="aud:' + esc(gid) + '">' + audStack(keys) + "</div>" : "";
}
// one column of them all, in the cards' own band: no box above it, no line to it, no space of its own
const netAudOne = () => '<div class="netclu netaudone"><div class="netcrow"><div class="netcol netaud">' + audStack(["tts", "sg", "ls"]) + "</div></div></div>";
const AUD_TAG = "#5eead4", CPU_COL = "#f0d429";
const G = [{ id: "g0", name: "RTX 5090", index: 0, mem: "32607 MiB", uuid: "GPU-xxxxxxxx-0" }, { id: "g1", name: "RTX 3090", index: 1, mem: "24576 MiB", uuid: "GPU-xxxxxxxx-1" }, { id: "g2", name: "RTX 3090", index: 2, mem: "24576 MiB", uuid: "GPU-xxxxxxxx-2" }];
const CPUBOX = { id: "cpu", name: "AMD Ryzen 9 9950X", index: "", mem: "16 cores \u00b7 32 threads \u00b7 64 GiB RAM", sig: "Family 26 Model 68 Stepping 0" };
// the button and its list, as gpusCard draws them; the processor is one row more
let OPEN = true;
const GPU_ICO = '<svg viewBox="0 0 24 14" fill="none" stroke="currentColor" stroke-width="1.15"><path d="M0.4 0.7h1.4v12.6" stroke-linecap="round"/><rect x="3.4" y="1.7" width="19" height="9.2" rx="1.2"/><circle cx="8.2" cy="6.3" r="2.4"/><circle cx="13.4" cy="6.3" r="2.4"/><circle cx="18.6" cy="6.3" r="2.4"/><path d="M6.2 10.9v1.7h7.2v-1.7"/></svg>';
function hwRow(g, cpu) {
  const off = g.enabled === false;
  return '<div class="row' + (off ? " off" : "") + '" style="margin:4px 0"><span class="gputog">'
    + swToggle(!off, 'data-hw="' + g.id + '" title="' + (off ? (cpu ? "disabled - audio models cannot be put on it" : "disabled - servers cannot be allocated to it") : "enabled") + '"') + "</span>"
    + '<span class="chip"' + (cpu ? ' style="color:' + CPU_COL + '"' : "") + ">" + (cpu ? "CPU" : "#" + g.index) + "</span><b>" + esc(cpu ? g.name : "NVIDIA GeForce " + g.name) + "</b>"
    + '<span class="hint">' + esc(g.mem) + '</span><span class="hint uuid"' + (cpu ? ' title="the processor\u2019s model ID: the same on every one of its model, no serial number"' : "") + ">" + esc(cpu ? g.sig : g.uuid) + "</span></div>";
}
function hwCard() {
  const now = VIEW === "now";
  return '<span class="gpuwrap"><span class="label hdg gputitle' + (OPEN ? " on" : "") + '" id="hwbtn" role="button" tabindex="0" title="show or hide this PC\u2019s '
    + (now ? "graphics cards" : "graphics cards and processor") + '">' + GPU_ICO + "<span>" + (now ? "PC GPUs" : "Hardware") + "</span></span>"
    + (OPEN ? '<span class="gpupop"><div class="row" style="margin-bottom:8px"><button class="stop" title="reads the cards again; does nothing in this mock-up">Detect GPUs</button></div>'
      + G.map((g) => hwRow(g)).join("") + (now ? "" : hwRow(CPUBOX, true)) + "</span>" : "") + "</span>";
}
const P = (id, title, port, emoji) => ({ id: id, title: title, port: port, emoji: emoji, origin: "core" });
var state = { settings: PLACE, slots: [], unallocated: [], panelProviders: [], gpus: G, routing: [
  { id: "s1", label: "Server 1: RTX 5090", port: 1236, gpuId: "g0", providers: [P("d", "Dialogue", 1251, "\uD83D\uDCAC"), P("c", "Combat", 1253, "\u2694\uFE0F")] },
  { id: "s2", label: "Server 2: RTX 5090", port: 1237, gpuId: "g0", providers: [P("x", "Decisions", 1269, "\uD83E\uDDED")] },
  { id: "s3", label: "Server 3: RTX 3090", port: 1238, gpuId: "g2", providers: [P("m", "Memory", 1254, "\uD83E\uDDE0"), P("a", "Actions", 1252, "\uD83C\uDFAF")] }] };
var netBusy = false, MARK = {};
const COL4 = "#f0d429";                                   // the fourth card's colour today, the CPU's own from now on
function draw() {
  state.gpus = VIEW !== "now" ? G.concat([CPUBOX]) : G;
  document.getElementById("hw").innerHTML = hwCard();
  const el = document.getElementById("netgraph"), keep = el.scrollLeft;
  el.innerHTML = buildNet().replace('<div class="nb-r">#</div>', '<div class="nb-r">CPU</div>').split(COL4).join(CPU_COL).replace(/<\/div><div class="netband netpark"[^]*?<\/div><\/div>$/, (VIEW === "one" ? netAudOne() : "") + "</div></div>");
  const w = el;
  el.classList.toggle("old", VIEW === "now");
  netEqualize(); drawNetLines();
  const L = document.getElementById("netlines"); L.innerHTML = L.innerHTML.split(COL4).join(CPU_COL); w.scrollLeft = keep;
  document.querySelectorAll("select[data-set] option").forEach((o) => {        // a card or the CPU turned off cannot be chosen; what stands on it stays
    const h = o.value === "cpu" ? CPUBOX : G.find((g) => g.id === o.value), off = !!h && h.enabled === false && VIEW !== "now";
    o.dataset.t = o.dataset.t || o.textContent; o.disabled = off && o.parentNode.value !== o.value; o.textContent = o.dataset.t + (off ? " - off in Live Network \u203a Hardware" : "");
  });
  document.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("on", b.dataset.view === VIEW));
  document.querySelectorAll("[data-up]").forEach((b) => { b.classList.toggle("on", UP[b.dataset.up]); b.textContent = b.dataset.name + (UP[b.dataset.up] ? " running" : " stopped"); });
}
function menuRow(p) {
  const main = !p.of, fresh = p.of && !p.has;
  const same = p.of === "sg" ? "Same as the Song Generator" : "Same as the TTS";
  const opts = (main ? "" : '<option value="">' + same + "</option>") + G.map((g) => '<option value="' + g.id + '">' + esc(gpuText(g)) + "</option>").join("")
    + (p.of === "tts" ? '<option value="cpu">CPU' + (p.alone ? "" : " - in the small server beside the TTS") + "</option>" : p.key === "sg" ? "" : '<option value="cpu">CPU' + (p.id === "tts" ? " (Run on CPU)" : "") + "</option>");
  return '<div class="mrow"><label for="m-' + p.id + '">' + esc(main ? (p.id === "sg" ? "GPU for the song server" : p.id === "ls" ? "GPU" : "GPU for TTS") : p.menu) + (fresh ? '<span class="fresh">new</span>' : "") + "</label>"
    + '<select id="m-' + p.id + '" data-set="' + p.set + '">' + opts + "</select></div>";
}
document.getElementById("mt").innerHTML = PARTS.filter((p) => p.key === "tts").map(menuRow).join("");
document.getElementById("ms").innerHTML = PARTS.filter((p) => p.key === "sg").map(menuRow).join("");
document.getElementById("ml").innerHTML = menuRow(partOf("ls"));
document.querySelectorAll("select[data-set]").forEach((s) => { s.value = PLACE[s.dataset.set]; });
document.addEventListener("change", (e) => {
  const id = e.target.dataset.hw; if (!id) return;
  const h = id === "cpu" ? CPUBOX : G.find((g) => g.id === id); h.enabled = e.target.checked;
  const on = PARTS.filter((p) => partAt(p) === id).map((p) => p.title);
  say((id === "cpu" ? "CPU" : gpuText(h, " ")) + "  " + (h.enabled ? "enabled" : "disabled" + (on.length && VIEW !== "now" ? " - " + on.join(", ") + (on.length > 1 ? " stay" : " stays") + " on it until moved" : "")));
  draw();
});
document.addEventListener("click", (e) => { if (e.target.closest("#hwbtn")) { OPEN = !OPEN; draw(); } else if (OPEN && !e.target.closest(".gpuwrap,[data-view],label") && !e.target.matches("input")) { OPEN = false; draw(); } });
document.addEventListener("keydown", (e) => { if (e.target.id === "hwbtn" && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); OPEN = !OPEN; draw(); document.getElementById("hwbtn").focus(); } });
document.addEventListener("change", (e) => { const k = e.target.dataset.set; if (k) { PLACE[k] = e.target.value; VIEW = "one"; draw(); } });
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-view],[data-up]"); if (!b) return;
  if (b.dataset.view) VIEW = b.dataset.view; else { UP[b.dataset.up] = !UP[b.dataset.up]; started(b.dataset.up); }
  draw();
});
// the drag, as Live Network's own boxes have it: the box in the hand, its gap held open, the card under it lit
let D = null;
const say = (t, bad) => { const m = document.getElementById("said"); m.textContent = t; m.style.color = bad ? "var(--warn)" : "var(--dim)"; };
const zoneAt = (x, y) => { const u = document.elementFromPoint(x, y); const c = u && u.closest("#netgraph .netclu"); return c && c.querySelector("[data-drop=gpu]"); };
const hwName = (id) => id === "cpu" ? "the CPU" : gpuText(G.find((g) => g.id === id), " ");
function noGo(p, id) {
  if (id === "cpu" && cpuNo(p)) return cpuNo(p);
  return id !== "cpu" && p.of === "tts" && !p.alone && PLACE.ttsGpuId === "cpu" ? "while the TTS runs on the CPU, the models in its server run there with it" : "";
}
document.addEventListener("pointerdown", (e) => {
  const b = e.target.closest("#netgraph .netbox.aud"); if (!b || VIEW === "now" || e.button) return;
  const q = b.getBoundingClientRect(); e.preventDefault();
  D = { el: b, p: partOf(b.dataset.part), dx: e.clientX - q.left, dy: e.clientY - q.top, w: q.width, h: q.height, x: e.clientX, y: e.clientY, on: false };
});
document.addEventListener("pointermove", (e) => {
  if (!D) return;
  if (!D.on) {
    if (Math.hypot(e.clientX - D.x, e.clientY - D.y) < 4) return;
    D.on = true; OPEN = false; document.querySelectorAll(".gpupop").forEach((x) => x.remove());      // the list out of the way of the drop
    const g = document.createElement("div"); g.className = "netghost"; g.style.cssText = "width:" + D.w + "px;height:" + D.h + "px"; D.el.before(g);
    D.el.classList.add("dragging"); D.el.style.cssText += ";width:" + D.w + "px;position:fixed;z-index:999;pointer-events:none;margin:0";
  }
  D.el.style.left = (e.clientX - D.dx) + "px"; D.el.style.top = (e.clientY - D.dy) + "px";
  document.querySelectorAll("#netgraph .over").forEach((x) => x.classList.remove("over", "no"));
  const z = zoneAt(e.clientX, e.clientY);
  if (z) document.querySelectorAll('#netgraph .netdock[data-id="' + z.dataset.id + '"]').forEach((x) => x.classList.add("over", noGo(D.p, z.dataset.id) ? "no" : "yes"));
});
document.addEventListener("pointerup", (e) => {
  if (!D) return;
  const d = D, z = d.on && zoneAt(e.clientX, e.clientY); D = null;
  if (!d.on) return;
  const id = z && z.dataset.id, p = d.p, no = id && noGo(p, id);
  if (no) say(p.title + " stays: " + no + ".", true);
  else if (id && id !== partAt(p) || id && p.of && PLACE[p.set] && id === partAt(partOf(p.of))) {
    PLACE[p.set] = p.of && id === partAt(partOf(p.of)) ? "" : id;
    document.querySelector('select[data-set="' + p.set + '"]').value = PLACE[p.set];
    say(hwName(id) + "  \u2190  " + p.title + (p.of && !PLACE[p.set] ? ", with its server again" : "") + (p.alone || loaded(p) ? "" : UP[p.of || p.id] ? " - from the next start of " + (p.key === "sg" ? "the song server" : p.key === "ls" ? "Lip Sync" : "the TTS server") : "") + ".");
  }
  draw();
  if (id) flash(id, p, !!no);
});
// the acknowledgement: the hardware and the box's own word for it light up for a moment
let LITT = 0;
function flash(id, p, no) {
  clearTimeout(LITT); draw();
  const h = document.querySelector('#netgraph .netdock[data-id="' + id + '"]'), b = document.querySelector('[data-part="' + p.id + '"]');
  h.classList.add("over", no ? "no" : "yes"); if (!no) b.classList.add("ack");
  LITT = setTimeout(draw, 1800);
}
document.addEventListener("click", (e) => { const b = e.target.closest("#netgraph [data-part]"); if (b) flash(partAt(partOf(b.dataset.part)), partOf(b.dataset.part), false); });
["tts", "sg", "ls"].forEach(started);
addEventListener("resize", draw); draw(); document.fonts && document.fonts.ready.then(draw);
// the start-up lines: the log keeps the local address, the page draws this PC's own beside it; a click copies the one clicked
const AD = (a) => '<span class="ad" role="button" tabindex="0" title="click to copy" data-ad="' + a + '">' + a + "</span>";
const LAN = (p) => " (" + AD("http://192.168.1.20:" + p) + ")", T0 = (t) => '<span class="st">[' + t + "]</span> ";
document.getElementById("addrs").innerHTML = [
  [T0("20:55:01.10") + "\u2705 Proxy TTS ready for voice synthesis", T0("20:55:01.10") + "* Listening on " + AD("http://0.0.0.0:7860") + LAN(7860) + " (point SkyrimNet here)", T0("20:55:01.11") + "* Forwarding to " + AD("http://127.0.0.1:1240")],
  [T0("20:55:09.42") + "\u2705 TTS server serving on " + AD("http://127.0.0.1:1240") + " - Higgs TTS 3 ready for voice synthesis"],
  [T0("20:55:12.08") + "\u2705 Server 1 serving on " + AD("http://127.0.0.1:1236") + LAN(1236) + " - loaded in 9.4 s"],
  [T0("20:55:20.73") + "\u2705 SG server serving on " + AD("http://127.0.0.1:7861") + " - SkyrimNet reaches it at " + AD("http://0.0.0.0:8002") + LAN(8002)],
  [T0("20:55:22.31") + "\u2705 Lip sync listening on " + AD("0.0.0.0:7871") + " (" + AD("192.168.1.20:7871") + ") - DirectML 0"]
].map((x) => '<span class="bx">' + x.join("\n") + "</span>").join("");
function copyAd(a) {
  const done = () => { const t = a.dataset.ad; a.classList.add("ok"); a.textContent = "copied"; a.style.display = "inline-block"; a.style.minWidth = a.dataset.w + "px"; setTimeout(() => { a.classList.remove("ok"); a.textContent = t; a.style.minWidth = ""; }, 900); };
  a.dataset.w = Math.round(a.getBoundingClientRect().width);
  const old = () => { const r = document.createElement("textarea"); r.value = a.dataset.ad; document.body.append(r); r.select(); try { document.execCommand("copy"); done(); } catch (e) {} r.remove(); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(a.dataset.ad).then(done, old); else old();
}
document.addEventListener("click", (e) => { const a = e.target.closest(".ad"); if (a && !a.classList.contains("ok")) copyAd(a); });
document.addEventListener("keydown", (e) => { if (e.target.matches && e.target.matches(".ad") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); copyAd(e.target); } });
