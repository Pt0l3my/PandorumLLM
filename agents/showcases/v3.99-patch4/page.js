// ---- the proposal, in the panel's own shape: one list of what the audio servers hold and where, one function that draws it
let VIEW = "new";
const UP = { tts: true, sg: true, ls: true };
const PLACE = { ttsGpuId: "g1", asrGpuId: "", lineCleanGpuId: "g2", cleanGpuId: "", checkGpuId: "cpu", splitGpuId: "g2", songGpuId: "g1", songSepGpuId: "", songVcGpuId: "g2", a2fGpuId: "g0" };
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
const partAt = (p) => PLACE[p.set] || (p.of ? PLACE[partOf(p.of).set] : "");
const CPU_OWN = ["asr", "line", "clean", "check"];            // on the CPU these share one small server of their own, the TTS's port + 1
function partPort(p) {
  if (p.alone) return "";
  if (partAt(p) === "cpu" && CPU_OWN.includes(p.id)) return String(Number(partOf("tts").ports[1]) + 1);
  return partOf(p.of || p.id).ports.slice(-1)[0];
}
const GCOL = { g0: "#4da3ff", g1: "#3fd68f", g2: "#ff5dc8", cpu: "#c9d1dc" };        // each card's colour, as its box in Live Network has it
const AUD_TAG = "#5eead4";
function partTip(p) {
  if (!p.of) return "";
  const cpu = partAt(p) === "cpu", run = UP[p.of];
  return p.what + "\n" + (p.alone ? "Lit while it runs." : (cpu ? "On the CPU, in the small server beside the TTS's (:" + partPort(p) + "). " : "Loaded in " + HOST[p.of] + ". ")
    + (run ? "Loaded now." : "Not running: this is where it goes at the next start."));
}
function runBy(p) {
  const at = partAt(p), g = G.find((x) => x.id === at);
  return '<div class="nbrun" data-goto="m-' + p.id + '" style="--g:' + GCOL[at] + '" title="' + esc("What runs it. A press opens its menu: Audio \u203a " + (p.key === "sg" ? "Song Generator" : p.key === "ls" ? "Lip Sync" : "TTS"))
    + '">' + (at === "cpu" ? "CPU" : esc(gpuText(g, " "))) + "</div>";
}
function audBox(p) {
  const c = "var(--lc-" + p.key + ")", run = p.alone ? false : UP[p.of || p.id];
  const port = p.of ? (p.alone ? '<span class="nbp">on demand</span>' : '<span class="nbp">:' + partPort(p) + "</span>")
    : p.ports.map((x, i) => '<span class="nbp' + (i ? "" : " ans") + '">:' + x + "</span>").join(" ");
  return '<div class="netbox aud two' + (p.of ? " part in" : "") + (run ? " run" : "") + '" title="' + esc(partTip(p)) + '" style="--nbc:' + c + ";box-shadow:0 0 0 1px color-mix(in srgb, " + c + " "
    + (p.of ? 16 : 24) + '%, transparent), 0 0 14px -3px ' + c + '"><span class="nborig" style="color:' + AUD_TAG + ";text-shadow:0 0 4px " + AUD_TAG + '8c">audio</span>'
    + '<div class="nbaud"><span class="nbaud-t">' + p.title + '</span><span class="nbports">' + port + "</span></div>" + runBy(p) + "</div>";
}
// the cluster: a column a server, its models set in under it whatever runs them
function netAudCluster() {
  return '<div class="netband netaudband"><div class="netaudc">' + PARTS.filter((p) => !p.of).map((s) =>
    '<div class="netcol netaud">' + audBox(s) + PARTS.filter((p) => p.of === s.id).map(audBox).join("") + "</div>").join("") + "</div></div>";
}
function netAudBox(gid) {                 // as the panel draws them today: under their card
  const here = PARTS.filter((p) => !p.of && partAt(p) === gid);
  if (VIEW !== "now" || !here.length) return "";
  return '<div class="netcol netaud" data-nb="aud:' + esc(gid) + '">' + here.map(function (p) {
    const c = "var(--lc-" + p.key + ")";
    return '<div class="netbox aud' + (UP[p.id] ? " run" : "") + '" style="--nbc:' + c + ";box-shadow:0 0 0 1px color-mix(in srgb, " + c + " 24%, transparent), 0 0 14px -3px " + c
      + '"><div class="nbaud"><span class="nbaud-t">' + p.title + '</span><span class="nbports">' + p.ports.map((x, i) => '<span class="nbp' + (i ? "" : " ans") + '">:' + x + "</span>").join(" ") + "</span></div></div>";
  }).join("") + "</div>";
}
const G = [{ id: "g0", name: "RTX 5090", index: 0, mem: "32607 MiB" }, { id: "g1", name: "RTX 3090", index: 1, mem: "24576 MiB" }, { id: "g2", name: "RTX 3090", index: 2, mem: "24576 MiB" }];
const P = (id, title, port, emoji) => ({ id: id, title: title, port: port, emoji: emoji, origin: "core" });
var state = { settings: PLACE, slots: [], unallocated: [], panelProviders: [], gpus: G, routing: [
  { id: "s1", label: "Server 1: RTX 5090", port: 1236, gpuId: "g0", providers: [P("d", "Dialogue", 1251, "\uD83D\uDCAC"), P("c", "Combat", 1253, "\u2694\uFE0F")] },
  { id: "s2", label: "Server 2: RTX 5090", port: 1237, gpuId: "g0", providers: [P("x", "Decisions", 1269, "\uD83E\uDDED")] },
  { id: "s3", label: "Server 3: RTX 3090", port: 1238, gpuId: "g2", providers: [P("m", "Memory", 1254, "\uD83E\uDDE0"), P("a", "Actions", 1252, "\uD83C\uDFAF")] }] };
var netBusy = false, MARK = {};
function draw() {
  const el = document.getElementById("netgraph"), keep = el.scrollLeft;
  el.innerHTML = buildNet().replace(/<div class="netband netpark"[^]*?<\/div><\/div>$/, (VIEW === "new" ? netAudCluster() : "") + "</div>");
  const w = el;
  netEqualize(); drawNetLines(); w.scrollLeft = keep;
  document.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("on", b.dataset.view === VIEW));
  document.querySelectorAll("[data-up]").forEach((b) => { b.classList.toggle("on", UP[b.dataset.up]); b.textContent = b.dataset.name + (UP[b.dataset.up] ? " running" : " stopped"); });
}
function menuRow(p) {
  const main = !p.of, fresh = p.of && !p.has;
  const same = p.of === "sg" ? "Same as the Song Generator" : "Same as the TTS";
  const opts = (main ? "" : '<option value="">' + same + "</option>") + G.map((g) => '<option value="' + g.id + '">' + esc(gpuText(g)) + "</option>").join("")
    + (p.of === "tts" ? '<option value="cpu">CPU' + (p.alone ? "" : " - in the small server beside the TTS") + "</option>" : p.id === "ls" ? '<option value="cpu">CPU</option>' : "");
  return '<div class="mrow"><label for="m-' + p.id + '">' + esc(main ? (p.id === "sg" ? "GPU for the song server" : p.id === "ls" ? "GPU" : "GPU for TTS") : p.menu) + (fresh ? '<span class="fresh">new</span>' : "") + "</label>"
    + '<select id="m-' + p.id + '" data-set="' + p.set + '">' + opts + "</select></div>";
}
document.getElementById("mt").innerHTML = PARTS.filter((p) => p.key === "tts").map(menuRow).join("");
document.getElementById("ms").innerHTML = PARTS.filter((p) => p.key === "sg").map(menuRow).join("");
document.getElementById("ml").innerHTML = menuRow(partOf("ls"));
document.querySelectorAll("select[data-set]").forEach((s) => { s.value = PLACE[s.dataset.set]; });
document.addEventListener("change", (e) => { const k = e.target.dataset.set; if (k) { PLACE[k] = e.target.value; VIEW = "new"; draw(); } });
document.addEventListener("click", (e) => {
  const r = e.target.closest("[data-goto]");
  if (r) { const m = document.getElementById(r.dataset.goto); m.scrollIntoView({ block: "center" }); m.focus(); return; }
  const b = e.target.closest("[data-view],[data-up]"); if (!b) return;
  if (b.dataset.view) VIEW = b.dataset.view; else UP[b.dataset.up] = !UP[b.dataset.up];
  draw();
});
addEventListener("resize", draw); draw(); document.fonts && document.fonts.ready.then(draw);
