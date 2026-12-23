// ---- ITEM 9: LIVE VIEW ANIMATION, beside Terminal Animation: its own two speeds and its own Instant animation, with its own preview
const LVA_KEYS = [
  ["lvAnimBox", "Text box", "A box arriving in the Live View - its fade in - and the feed's scroll following it"],
  ["lvAnimRows", "Text box contents", "What arrives in a box already drawn, and what changes in one: a spoken line, a speed, a status going over into the next"]];
const LVA = { t: 0, step: 0, at: 0, id: 0, recs: [], f: [], sp: null };
function lvaPct(k) { const v = parseInt(((state && state.settings) || {})[k], 10); return v >= 50 && v <= 200 ? v : 100; }
function lvaInstant() { return !!((state && state.settings) || {}).lvAnimInstant; }
function lvaVal(k) { const r = document.querySelector('#lvanim input[data-k="' + k + '"]'); return r ? parseInt(r.value, 10) : lvaPct(k); }
lvFade = function (n, from, to, box) {
  if (!lvSet().opt.anim) return null;
  const sp = LVA.sp || LVA_KEYS.map(function (x) { return lvaPct(x[0]); });
  return n.animate([{ opacity: from }, { opacity: to }], { duration: LV_FADE * 100 / sp[box ? 0 : 1], easing: "ease-in-out" });
};
lvGlide = function (f) {
  const end = function () { return lvGrid(f.el.scrollHeight - f.el.clientHeight); }, tau = 130 * 100 / (LVA.sp ? LVA.sp[0] : lvaPct("lvAnimBox"));
  if (!lvSet().opt.anim || f.first) { f.el.scrollTop = end(); f.sh = f.el.scrollHeight; return; }
  if (f.gl || f.sh === f.el.scrollHeight || performance.now() < (f.hand || 0)) return;
  f.sh = f.el.scrollHeight;
  let y = f.el.scrollTop, was = performance.now();
  if (end() - y < 1) return;
  f.gl = 1;
  const go = function (n) {
    if (!f.gl || !f.stick) { f.gl = 0; return; }
    const to = end();
    y += (to - y) * (1 - Math.exp(-Math.min(60, n - was) / tau)); was = n;
    if (to - y < .7) { f.el.scrollTop = to; f.gl = 0; return; }
    f.el.scrollTop = y; requestAnimationFrame(go);
  };
  requestAnimationFrame(go);
};
function lvaHtml() {
  return '<div id="lvanim"><div class="tanimctl"><div class="tanimrows">' + LVA_KEYS.map(function (x) {
      return '<div class="row tanimrow"><span class="tanimlab qmtip" title="' + esc(x[2]) + '">' + esc(x[1]) + '<span class="qm">?</span></span>' + pctSliderRngHtml(x[0], lvaPct(x[0]), 10, "lvaSlide()", "50 % is half the speed, 200 % twice it") + "</div>"; }).join("") + "</div>"
    + '<span class="row" style="gap:8px"><button class="stop" id="lva-ok" onclick="lvaOk()" disabled title="take the sliders&#39; speeds for the Live View">OK</button><button class="stop" id="lva-reset" onclick="lvaReset()" title="both sliders back to 100 %, the default - OK sets it">Reset</button></span></div>'
    + '<div class="row" style="gap:10px;align-items:center;margin-top:10px">' + swToggle(lvaInstant(), 'data-act="lvaInstant" title="Boxes and what arrives in them appear at once, with no animation. The same setting as Animations under the Live View&#39;s Options."', 'Instant animation<span class="qm">?</span>') + "</div>"
    + '<div class="tanimprev"><div><div class="tanimhd">Current</div><div class="lvp"><div class="lv-feed" id="lva-a"></div></div></div><div><div class="tanimhd" id="lva-hb"></div><div class="lvp"><div class="lv-feed" id="lva-b"></div></div></div></div></div>';
}
function lvaSlide() {
  const inst = lvaInstant(); let diff = false;
  LVA_KEYS.forEach(function (x) { const v = lvaVal(x[0]), set = lvaPct(x[0]); pctSliderSync("#lvanim", x[0], v, set, inst); if (v !== set) diff = true; });
  const hb = $("lva-hb"), ok = $("lva-ok"), rs = $("lva-reset"), rows = document.querySelector("#lvanim .tanimrows");
  if (hb) hb.innerHTML = inst ? "Projected: <b>Instant animation</b>" : "Projected at Text Box <b>" + lvaVal("lvAnimBox") + "%</b>, Content <b>" + lvaVal("lvAnimRows") + "%</b>";
  if (ok) { ok.disabled = !diff || inst; ok.classList.toggle("tanimdue", diff && !inst); }
  if (rs) rs.disabled = inst || LVA_KEYS.every(function (x) { return lvaVal(x[0]) === 100; });
  if (rows) rows.classList.toggle("tanimoff", inst);
}
function lvaReset() { LVA_KEYS.forEach(function (x) { const r = document.querySelector('#lvanim input[data-k="' + x[0] + '"]'); if (r) r.value = "100"; }); lvaSlide(); }
function lvaOk() { const b = {}; LVA_KEYS.forEach(function (x) { b[x[0]] = lvaVal(x[0]); }); Object.assign(state.settings, b); post("/api/settings", b); lvaSlide(); }
// its invented records: a reply sent, answered, its two lines made and played, then a request each of three others - round and round
function lvaNew(o) { const e = Object.assign({ id: ++LVA.id, k: "req", t: lvNow(), np: 1, st: "sent", stm: true, _n: 1 }, o); LVA.recs.push(e); return e; }
function lvaDone(e, o) { Object.assign(e, { st: "done", te: lvNow() }, o); e._n++; }
const lvaLine = function (o) { return Object.assign({ who: "Mira Vell", st: "make", o: 1, dur: 3.9, raw: 3.9, at: lvNow(), prep: .05, gen: .98, dec: .18, over: .04, q: 0, hold: 0, disc: 0, nt: [] }, o); };
const LVA_STEPS = [
  [300, function () { LVA.e = lvaNew({ p: "Dialogue", e: "\u{1F4AC}", pr: "prov1", sv: "1236", sn: "Server 1: RTX 5090", who: "Mira Vell" }); }],
  [900, function () { LVA.e.st = "write"; LVA.e.t1 = LVA.e.t2 = lvNow(); LVA.e._n++; }],
  [1000, function () { lvaDone(LVA.e, { inp: 13594, out: 117, tn: 38, pf: 3259, dc: 89, ms: 5624, th: ["The lantern will give us away if the wind turns."], say: [["The ferry leaves at dawn, not before.", 0, 7], ["Bring the lantern, and keep it low on the north road.", 7, 18]], ln: { a: lvaLine({ tx: "The ferry leaves at dawn, not before.", w: [0, 7] }) } }); }],
  [1100, function () { Object.assign(LVA.e.ln.a, { st: "play", rt: 3.26, g0: lvNow(), g1: lvNow() + 3 }); LVA.e.ln.b = lvaLine({ tx: "Bring the lantern, and keep it low on the north road.", w: [7, 18], o: 2 }); LVA.e._n++; }],
  [1300, function () { lvaNew({ p: "Meta", e: "\u{1F9EA}", pr: "prov4", sv: "1238", sn: "Server 3: RTX 3090", stm: false }); }],
  [900, function () { lvaDone(LVA.recs[LVA.recs.length - 1], { inp: 4315, out: 65, pf: 3887, dc: 90, ms: 2785, tg: { spk: "Aldric", lis: "Mira Vell", drop: "" } }); }],
  [900, function () { LVA.e.ln.a.st = "done"; Object.assign(LVA.e.ln.b, { st: "play", rt: 2.81, g0: lvNow(), g1: lvNow() + 3.6 }); LVA.e._n++; }],
  [900, function () { const e = lvaNew({ p: "ActionEval", e: "\u{1F3C3}", pr: "prov7", sv: "1238", sn: "Server 3: RTX 3090", stm: false }); lvaDone(e, { inp: 7999, out: 4, pf: 3896, dc: 51, ms: 4889, act: { who: "Aldric", n: "Follow", p: [["target", "Mira Vell"]], why: "" } }); }],
  [1300, function () { const e = lvaNew({ p: "Memory", e: "\u{1F9E0}", pr: "prov10", sv: "1237", sn: "Server 2: RTX 5090", stm: false }); lvaDone(e, { inp: 6120, out: 212, pf: 3710, dc: 120, ms: 2272 }); }],
  [1600, function () { LVA.e.ln.b.st = "done"; LVA.e._n++; LVA.recs = LVA.recs.slice(-9); }]];
function lvaDraw(f, sp, anim, now) {
  const keep = LV.set, base = keep || lvSet();
  LVA.sp = sp; LV.set = Object.assign({}, base, { lens: "all", split: false, raw: false, opt: Object.assign({}, base.opt, { stamps: true, text: true, speed: true, thoughts: true, actions: true, targets: true, anim: anim }) });
  try {
    const ids = new Set(LVA.recs.map(function (e) { return e.id; }));
    f.m.forEach(function (o, id) { if (!ids.has(id)) { f.el.scrollTop -= o.n.offsetHeight + 9; o.n.remove(); f.m.delete(id); f.sh = f.el.scrollHeight; } });
    LVA.recs.forEach(function (e) {
      let o = f.m.get(e.id); const fresh = !o;
      if (fresh) { o = { n: document.createElement("div"), v: -1, nx: 0 }; f.m.set(e.id, o); f.el.append(o.n); }
      if (o.v !== e._n || o.nx && now >= o.nx || e.st !== "done") {
        const b = lvBox(e, "all", now); o.v = e._n; o.nx = b.nx || 0;
        if (o.h !== b.h) { o.h = b.h; lvFill(o.n, b.h); }
        if (b.c) o.n.style.setProperty("--c", b.c);
        if (o.n.className !== b.cls) o.n.className = b.cls;
      }
      if (fresh && !f.first) lvFade(o.n, 0, 1, true);
    });
    lvGlide(f); f.first = false;
  } finally { LV.set = keep || base; LVA.sp = null; }
}
function lvaTick() {
  clearTimeout(LVA.t);
  if (!$("lva-a") || curTab !== "settings" || curSetSub !== "custom") return;
  if (!LVA.f.length || LVA.f[0].el !== $("lva-a")) { LVA.recs = []; LVA.step = 0; LVA.at = performance.now(); LVA.f = ["lva-a", "lva-b"].map(function (x) { $(x).innerHTML = ""; return { el: $(x), m: new Map(), stick: true, first: true }; }); }
  const n = performance.now();
  if (n - LVA.at >= LVA_STEPS[LVA.step][0]) { LVA_STEPS[LVA.step][1](); LVA.at = n; LVA.step = (LVA.step + 1) % LVA_STEPS.length; }
  const inst = lvaInstant(), now = lvNow(), get = function (g) { return LVA_KEYS.map(function (x) { return g(x[0]); }); };
  lvaDraw(LVA.f[0], get(lvaPct), !inst, now); lvaDraw(LVA.f[1], get(lvaVal), !inst, now);
  LVA.t = setTimeout(lvaTick, 100);
}
const renderCustom0 = renderCustom;
renderCustom = function () {
  renderCustom0.apply(null, arguments);
  const pane = $("setpane-custom"); if (!pane || $("lvanim")) return;
  const c = Array.from(pane.querySelectorAll(".card")).filter(function (x) { return /^\s*Terminal Animation/.test(x.textContent); }).pop();
  if (!c) return;
  const d = document.createElement("div"); d.className = "card"; d.id = "lvacard"; d.style.marginTop = "14px"; d.innerHTML = '<div class="row"><b>Live View Animation</b></div>' + lvaHtml(); c.after(d);
  lvaSlide(); lvaTick();
};
document.addEventListener("change", function (e) {
  const d = e.target && e.target.dataset; if (!d || d.act !== "lvaInstant") return;
  state.settings.lvAnimInstant = e.target.checked; post("/api/settings", { lvAnimInstant: e.target.checked }); if (LV.set) LV.set.opt.anim = !e.target.checked; lvaSlide();
}, true);
// ---- the drawing's strip
const DRW = [["TTS", function () { goAudio("tts"); }, function () { return curTab === "audio" && curAsub === "tts"; }, "#dpane-tts #tts-ttsAcppModel"],
             ["Song Generator", function () { goAudio("song"); }, function () { return curTab === "audio" && curAsub === "song"; }, "#dpane-song .audrow"],
             ["Live Network", function () { showTab("network"); }, function () { return curTab === "network"; }, ""],
             ["Live View Animation", function () { goSettings("custom"); }, function () { return curTab === "settings"; }, "#lvacard"]];
(function () {
  const s = document.createElement("div"); s.id = "drw";
  s.innerHTML = "<span>Working drawing</span>" + DRW.map(function (x, i) { return '<button type="button" data-drw="' + i + '">' + x[0] + "</button>"; }).join("") + '<span class="r">sample cards, models and figures</span>';
  document.body.prepend(s);
  const light = function () { s.querySelectorAll("button").forEach(function (b, i) { b.classList.toggle("on", !!DRW[i][2]()); }); };
  s.addEventListener("click", function (e) {
    const b = e.target.closest("button"); if (!b) return; const x = DRW[Number(b.dataset.drw)]; x[1]();
    let n = 0; const go = function () { const t = x[3] ? document.querySelector(x[3]) : null; if (t) { const at = (t.closest(".card.set") ? t.closest(".audrow") || t : t).getBoundingClientRect().top + window.scrollY; window.scrollTo({ top: Math.max(0, at - 150), behavior: "instant" }); } else window.scrollTo(0, 0); if (++n < 3) setTimeout(go, 250); };
    setTimeout(go, 120);
  });
  setInterval(light, 200);
  setTimeout(function () { s.querySelector("button").click(); }, 900);
})();
// ---- ITEM 10: a line's words keep their place as it starts and stops playing: its parts are named, not counted
lvLineHtml = (function (f) { return function () { return f.apply(null, arguments).replace('<span class="lv-s">', '<span class="lv-s" data-k="s">').replace('<span class="lv-a">', '<span class="lv-a" data-k="a">'); }; })(lvLineHtml);
