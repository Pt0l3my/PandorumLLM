// ---- ITEM 8: A CPU SWITCH BESIDE EACH AUDIO MODEL. One setting a model, which its switch here and its box in Live Network both read and write
const AUD_CPU = { tts: "ttsAcppCpu", asr: "asrCpu", line: "lineCleanCpu", clean: "cleanCpu", check: "checkCpu", split: "splitCpu", song: "songCpu", sep: "songSepCpu", vc: "songVcCpu", ls: "a2fCpu" };
const AUD_CPU_TIP = {
  tts: "The TTS model on the CPU, in audio.cpp's CPU build. The other models stay where they are. Slower than a card: every line waits for it.",
  asr: "The transcription model on the CPU. A sample is transcribed once, so its speed costs little.",
  line: "The Voice Cleaner on the CPU. Every line waits for it.",
  clean: "Sample cleaning on the CPU, once a sample. No line waits for it.",
  check: "The speaker encoder on the CPU, once a take, after the line has gone out. No line waits for it.",
  split: "Two Voices on the CPU: a run of its own, each time you ask.",
  song: "The song model on the CPU, in audio.cpp's CPU build. audio.cpp gives no speed for a song on the CPU: expect a song to take many times as long.",
  sep: "The Voice Extractor on the CPU, once a song.",
  vc: "The Voice Converter on the CPU, once a song." };
function audOnCpu(key) { return String(((state && state.settings) || {})[AUD_CPU[key]] || "off") === "on"; }
function audCpuSw(key, why) {
  const b = audBox(key), on = audOnCpu(key), no = why || (on ? "" : ((b && b.no) || {}).cpu || "");
  return '<span class="audcpu' + (on ? " on" : "") + '">' + swToggle(on, 'data-act="audCpu" data-k="' + key + '" data-hostonly' + (no ? ' disabled title="' + esc(no) + '"' : ' title="' + esc(AUD_CPU_TIP[key]) + '"'), "CPU") + "</span>";
}
// one row of the field: the menu, room for its return arrow, and the switch, which stands in one column down the field
function audRow(sel, back, key, why) { return '<div class="audrow">' + sel + '<span class="audback">' + (back || "") + "</span>" + (key ? audCpuSw(key, why) : "") + "</div>"; }
const CARD_BACK = "It runs on the CPU. This is its card when the switch is off.";
audGpuOpts = function (key, srv, cur) {
  const b = audBox(key), s = audBox(srv), no = (b && b.no) || {}, g = ((state && state.gpus) || []).filter(x => x.enabled !== false || x.id === cur), own = s ? s.card : (g[0] || {}).id || "";
  return menuOpts(g.filter(x => x.id === own).concat(g.filter(x => x.id !== own)).map(x => [x.id, gpuText(x), x.id !== cur && no[x.id] ? ' disabled title="' + esc(no[x.id]) + '"' : ""]),
                  cur || "", own ? { value: own, by: "same as " + (srv === "song" ? "the Song Generator" : "the TTS") } : { label: "Same as its server" });
};
audGpuRow = function (key, set, title, tip, bare) {
  const st = (state && state.settings) || {}, song = set.indexOf("song") === 0, cur = String(st[set] || ""), why = ((state && state.audioWhy) || {})[key] || "", cpu = audOnCpu(key);
  const sel = '<select class="txt" id="' + (song ? "song-" : "tts-") + set + '" data-act="audGpu" data-k="' + set + '" data-hostonly'
    + (why || cpu ? ' disabled title="' + esc(why || CARD_BACK) + '"' : "") + ">" + audGpuOpts(key, song ? "song" : "tts", cur) + "</select>";
  return ttsTitle(title, String(tip || "").replace(/ ?(CPU: |The CPU does well|Not the CPU)[^]*$/, "").replace(/, or the CPU\.$/, "."))
    + audRow(sel, cur && !why && !cpu ? '<span class="punset" data-act="gpuAuto" data-k="' + set + '" title="back to the ' + (song ? "Song Generator" : "TTS") + '\u2019s card">\u21ba</span>' : "", bare ? "" : key, why);
};
// a model with a selector of its own in the field has its switch beside that, one without beside its card's menu
const asrModelRow0 = asrModelRow, lineCleanRows0 = lineCleanRows;
function audSwIn(h, key) {                                    // the row a selector stands in, made one of these
  return h.replace(/<div class="row" style="flex-wrap:nowrap">\s*(<select[^]*?<\/select>)<\/div>/, function (_m, sel) { return audRow(sel, "", key); });
}
asrModelRow = function (st) { return audSwIn(asrModelRow0(st), "asr"); };
lineCleanRows = function (st) {
  const g = audGpuRow; let h;
  audGpuRow = function (k, s, t, tip) { return "\u0001" + g(k, s, t, tip, true); };
  try { h = lineCleanRows0(st); } finally { audGpuRow = g; }
  const i = h.indexOf("\u0001");
  return audSwIn(h.slice(0, i), "line") + h.slice(i + 1);
};
// what stands on the CPU, beside the start button: its name, what is on it, and the RAM it takes against what is free
function audCpuLine() {
  const c = (state && state.audioCpu) || { names: [] }, free = c.free + " GiB of RAM free";
  return '<div class="row ttscpu"><span class="ttscpu-name">' + esc((state.cpu || {}).name || "") + '</span><span class="ttscpu-build">' + instPill("CPU v0.9.9", "var(--cpu)", "the audio.cpp build that runs them") + '</span><span class="ttsram">'
    + (c.names.length ? '<span class="ok">' + esc(c.names.join(", ")) + ": about " + c.need.toFixed(1) + " GiB, " + free + "</span>" : '<span class="ttsram-free">no model on the CPU \u00b7 ' + free + "</span>") + "</span></div>";
}
let AUD_TTS_NOW = null;                                       // the TTS model's own switch, while the page draws
const renderTts0 = renderTts;
renderTts = function () {
  const st = (state && state.settings) || {}, was = st.ttsAcppCpu, g = audGpuRow;
  audGpuRow = function (k, s, t, tip, bare) { return g(k, s, t, tip, bare || k === "asr"); };
  AUD_TTS_NOW = audOnCpu("tts");
  st.ttsAcppCpu = "off";                                      // the page's own rule for one switch is out of the way while it draws
  try { renderTts0.apply(null, arguments); } finally { st.ttsAcppCpu = was; AUD_TTS_NOW = null; audGpuRow = g; }
  const pane = $("dpane-tts"); if (!pane) return;
  const wrap = function (id) { const s = $(id); return s ? s.closest(".row") : null; }, cpu = audOnCpu("tts");
  const m = wrap("tts-ttsAcppModel"), hint = $("tts-mdl");
  if (m && !m.dataset.done) {
    m.dataset.done = 1;
    const b = Array.from(m.querySelectorAll("button.stop")), s = m.querySelector(".selwrap") || $("tts-ttsAcppModel");
    m.className = "audrow"; m.removeAttribute("style");
    s.after(document.createElement("span")); s.nextSibling.className = "audback"; s.nextSibling.insertAdjacentHTML("afterend", audCpuSw("tts"));
    if (hint) { const l = document.createElement("div"); l.className = "audunder"; hint.before(l); hint.style.margin = "0"; l.append(hint); b.forEach(function (x) { l.append(x); }); }
  }
  const gp = wrap("tts-ttsGpuId");
  if (gp && !gp.dataset.done) { gp.dataset.done = 1; const s = $("tts-ttsGpuId"); gp.className = "audrow"; gp.removeAttribute("style"); if (cpu) { s.disabled = true; s.title = CARD_BACK; } const b = gp.querySelector(".punset"); const sp = document.createElement("span"); sp.className = "audback"; if (b) sp.append(b); gp.append(sp); }
  ["tts-ttsGpuClockHold", "tts-ttsFreeRam"].forEach(function (id) { const s = $(id); if (s && cpu) { s.disabled = true; s.title = "The TTS model runs on the CPU"; } });
  const c = pane.querySelector(".row.ttscpu"); if (c) c.outerHTML = audCpuLine();
  if (window.enhanceSelects) enhanceSelects();
};
ttsRamPaint = function () {};
const songServerSect0 = songServerSect;
songServerSect = function () {
  let h = songServerSect0();
  h = h.replace(/<label>Model<\/label><div class="row" style="flex-wrap:nowrap">(<select[^]*?<\/select>)<\/div>/, function (_m, s) { return "<label>Model</label>" + audRow(s, "", "song"); });
  h = h.replace(/<div class="row" style="flex-wrap:nowrap">(<select class="txt" id="song-songGpuId"[^]*?<\/select>)([^]*?)<\/div>/, function (_m, s, back) { return audRow(audOnCpu("song") ? s.replace("<select ", '<select disabled title="' + CARD_BACK + '" ') : s, audOnCpu("song") ? "" : back, ""); });
  return h.replace('<div class="path" style="margin:8px 0 4px">', audCpuLine().replace('class="row ttscpu"', 'class="row ttscpu" style="margin:12px 0 0"') + '<div class="path" style="margin:8px 0 4px">');
};
audioUse = (function (f) { return function (w) { return audOnCpu(w === "song" ? "song" : w) ? "cpu" : f(w); }; })(audioUse);
ttsAllocLine = function () { return audioAllocLine(((state && state.settings) || {}).ttsGpuId, AUD_TTS_NOW === null ? audOnCpu("tts") : AUD_TTS_NOW); };
songAllocLine = function () { return audioAllocLine(((state && state.settings) || {}).songGpuId, audOnCpu("song")); };
const songPaneSig0 = songPaneSig; songPaneSig = function () { return songPaneSig0() + JSON.stringify(state.audioCpu); };
document.addEventListener("change", function (e) {
  const d = e.target && e.target.dataset; if (!d || d.act !== "audCpu") return;
  e.stopImmediatePropagation();
  const b = {}; b[AUD_CPU[d.k]] = e.target.checked ? "on" : "off";
  post("/api/settings", b).then(load).then(function () { if (curTab === "audio") { if (curAsub === "tts") renderTts(); else renderSong(true); } });
}, true);
// ---- LIVE NETWORK, the same settings: a box dropped on the CPU turns its switch on, on a card turns it off and names the card. One box moves alone;
// the models that go with their server ("same as") follow its card, not its switch
audTip = (function (f) { return function (b) { return f(b).replace("Drag it onto a card to change", "Drag it onto a card or the CPU to change").replace("onto its server's, and it goes with the server again", "onto its server's card, and it goes with that again")
  .replace(": its models go with it, but for those with hardware of their own.", ". On another card, the models with no card of their own go with it; on the CPU it goes alone."); }; })(audTip);
netMoveLocal = (function (f) { return function (kind, id, to) {
  if (kind !== "aud") return f(kind, id, to);
  (state.audioBoxes || []).forEach(function (b) { if (b.key === id) { b.at = to; b.on = false; } else if (b.srv === id && !b.own && to !== "cpu") { b.at = to; b.on = false; } });
}; })(netMoveLocal);
audDrop = function (b, hw) {
  const srv = audBox(b.srv) || {}, part = b.key !== b.srv, back = part && hw === srv.card, cpu = hw === "cpu";
  if (!hw || (hw === b.at && !(back && b.own))) { renderNetwork(); return; }
  const body = {}; body[AUD_CPU[b.key]] = cpu ? "on" : "off";
  if (!cpu) body[b.set] = back ? "" : hw;
  netMoveLocal("aud", b.key, hw);
  netBusy = true; renderNetwork();
  post("/api/settings", body).then(async function () { netBusy = false; await load(); renderNetwork(); requestAnimationFrame(function () { netTrace("aud", b.key); }); });
};
// ---- ITEM 15: PandorumLLM on a provider's box goes to that provider's own page, on Server > Host. The page's own table says which (the panel's list, at the build)
const OWN_PAGE = { pti: ["ptm", 0, "Player Tags & Mood"], pme: ["ptm", 1, "Player Tags & Mood"], sre: ["sre", -1, "Scene Reactions"], otm: ["otm", -1, "On Their Mind"] };
provOriginHtml = (function (f) { return function (p) {
  const h = f(p), g = p && p.origin === "pandorum" && !FRAMED && !pageIsRemote() && OWN_PAGE[p.id];
  return g ? h.replace('class="nborig"', 'class="nborig nbown" role="button" tabindex="0" data-own="' + p.id + '"').replace(/title="[^"]*"/, 'title="' + esc("PandorumLLM's own provider. Click for its page: Server \u203a Host \u203a " + g[2]) + '"') : h;
}; })(provOriginHtml);
function ownOpen(id) {
  const g = OWN_PAGE[id]; if (!g) return;
  uiTipHide(); showTab("servers"); showSsub(g[0]);
  let n = 0; const go = function () {                       // PTI and PME share a page: to its own card, once the page is drawn
    const c = g[1] >= 0 ? document.querySelectorAll("#ptmpane > .card")[g[1]] : null;
    window.scrollTo(0, c && g[1] > 0 ? Math.max(0, c.getBoundingClientRect().top + window.scrollY - 110) : 0);
    if (++n < 4) setTimeout(go, 120);
  }; requestAnimationFrame(go);
}
document.addEventListener("click", function (e) { const l = e.target.closest && e.target.closest(".nbown"); if (l) { e.stopPropagation(); ownOpen(l.dataset.own); } });
document.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(".nbown")) { e.preventDefault(); ownOpen(e.target.dataset.own); } });
// a press on it is no press on the box: nothing is picked up, nothing lit
document.addEventListener("pointerdown", function (e) { if (e.target.closest && e.target.closest(".nbown")) e.stopImmediatePropagation(); }, true);
