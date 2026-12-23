// ---- ITEM 9: LIVE VIEW ANIMATION, beside Terminal Animation: its own two speeds and its own Instant animation, with its own preview
const LVA_KEYS = [
  ["lvAnimBox", "Text box", "A box arriving in the Live View - its fade in - and the feed's scroll following it"],
  ["lvAnimRows", "Text box contents", "What arrives in a box already drawn, and what changes in one: a spoken line, a speed, a status going over into the next"]];
// 25 to 500 % (the owner, 23 Dec 15:46), in stops: closer together where a step is felt more, 100 % near the middle of the track
const LVA_STOPS = [25, 30, 40, 50, 60, 70, 80, 90, 100, 125, 150, 175, 200, 250, 300, 350, 400, 450, 500];
const LVA_RNG = { lo: 0, hi: LVA_STOPS.length - 1, def: LVA_STOPS.indexOf(100), fmt: function (i) { return LVA_STOPS[i] + "%"; } };
function lvaStop(v) { let at = 0; LVA_STOPS.forEach(function (s, i) { if (Math.abs(s - v) < Math.abs(LVA_STOPS[at] - v)) at = i; }); return at; }
const LVA = { t: 0, step: 0, at: 0, id: 0, recs: [], f: [], sp: null };
function lvaPct(k) { const v = parseInt(((state && state.settings) || {})[k], 10); return v >= 25 && v <= 500 ? v : 100; }
function lvaInstant() { return !!((state && state.settings) || {}).lvAnimInstant; }
function lvaVal(k) { const r = document.querySelector('#lvanim input[data-k="' + k + '"]'); return r ? LVA_STOPS[parseInt(r.value, 10)] : lvaPct(k); }
// Instant animation as the card shows it: the preview's right side goes by it, the setting only once OK is pressed
function lvaInstVal() { const c = document.querySelector('#lvanim input[data-act="lvaInstant"]'); return c ? c.checked : lvaInstant(); }
// OUT OF SMOKE (the owner, 23 Dec 15:46 and 16:08): a box that appears stands distorted and blurred in smoke for the first half of its fade, then clear;
// a row that appears in one is distorted and blurred the same way, without smoke. Neither leaves its own area: what stands around it is being read.
// What changes into something else only fades over, as before. One filter each while it lasts, from a small store of
// them; with none left, or in an instant, there is the plain fade
const LVS = { free: [], on: new Set(), n: 0, cost: 0 };
function lvSmokeKit() {
  if (LVS.n) return;
  LVS.n = 8;
  const NS = "http://www.w3.org/2000/svg", s = document.createElementNS(NS, "svg");
  s.setAttribute("width", "0"); s.setAttribute("height", "0"); s.setAttribute("aria-hidden", "true"); s.style.position = "absolute";
  let h = "";
  for (let i = 0; i < LVS.n; i++) h += '<filter id="lvsm' + i + '" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.011 0.034" numOctaves="2" seed="' + (i * 7 + 3)
    + '" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="0" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation="0"/></filter>';
  s.innerHTML = h; document.body.append(s);
  for (let i = 0; i < LVS.n; i++) { const f = s.children[i]; LVS.free.push({ id: "lvsm" + i, t: f.children[0], d: f.children[1], b: f.children[2] }); }
  // the smoke itself: soft noise, drawn once, laid over the box as a mask
  const W = 420, H = 150, c = document.createElement("canvas"), g = c.getContext("2d"), im = g.createImageData(W, H), lat = [];
  c.width = W; c.height = H;
  for (let o = 0; o < 4; o++) { const a = []; for (let i = 0; i < 64 * 64; i++) a.push(Math.random()); lat.push(a); }
  const sm = function (x) { return x * x * (3 - 2 * x); };
  const at = function (o, x, y, px) { const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi), v = function (a, b) { return lat[o][(b % (px / 2)) * 64 + a % px]; }; return (v(xi, yi) * (1 - fx) + v(xi + 1, yi) * fx) * (1 - fy) + (v(xi, yi + 1) * (1 - fx) + v(xi + 1, yi + 1) * fx) * fy; };
  const fbm = function (o0, x, y, px, n) { let v = 0, a = .5; for (let o = 0; o < n; o++) { v += a * at((o0 + o) % 4, x * px, y * px / 2, px); a /= 2; px *= 2; } return v; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {                    // bent by itself, so that it hangs in wisps and not in lumps
    const X = x / W + 1, Y = y / H + 1, wx = fbm(1, X, Y, 4, 3) - .45, wy = fbm(2, X, Y, 4, 3) - .45, v = fbm(0, X + .55 * wx, Y + 1.3 * wy, 6, 4);
    im.data[(y * W + x) * 4 + 3] = Math.round(255 * sm(Math.max(0, Math.min(1, (v - .3) * 2.5))));
  }
  g.putImageData(im, 0, 0);
  document.documentElement.style.setProperty("--lvsmoke", "url(" + c.toDataURL() + ")");
}
function lvSmokeStep(now) {
  LVS.on.forEach(function (x) {
    const p = (now - x.t0) / x.half;                       // 0 to 1 over the fade's first half
    if (p >= 1 || !x.n.isConnected) { LVS.on.delete(x); LVS.free.push(x.f); x.a.cancel(); return; }
    const q = Math.max(0, p), k = Math.pow(1 - q * q, 1.25);      // thick for most of it, then it clears
    x.f.d.setAttribute("scale", x.warp * k); x.f.b.setAttribute("stdDeviation", x.blur * k);
  });
  if (LVS.on.size) requestAnimationFrame(lvSmokeStep);
}
function lvSmoke(n, dur, box) {
  lvSmokeKit();
  const f = LVS.free.pop(); if (!f) return false;
  const go = !LVS.on.size, half = dur / 2, h = n.offsetHeight || 40, warp = Math.min(box ? 74 : 34, h * (box ? 1.1 : .9)), blur = box ? 7 : 4, r = getComputedStyle(n).borderTopLeftRadius;
  LVS.on.add({ n: n, f: f, t0: performance.now(), half: half, warp: warp, blur: blur, a: n.animate([{ filter: "url(#" + f.id + ")" }, { filter: "url(#" + f.id + ")" }], { duration: half + 400 }) });
  f.d.setAttribute("scale", warp); f.b.setAttribute("stdDeviation", blur);
  // cut at its own edge, corners too, until it is clear; then the cut goes out to where its shadow ends
  n.animate([{ clipPath: "inset(0 round " + r + ")" }, { clipPath: "inset(0 round " + r + ")", offset: .5 }, { clipPath: "inset(-18px round " + r + ")" }], { duration: dur });
  if (box) {                                               // the smoke lies in the box and drifts there
    n.dataset.smk = "";
    const sm = n.animate([{ opacity: .6, maskPosition: "0 14px" }, { opacity: 1, offset: .22 }, { opacity: .62, offset: .5 }, { opacity: .16, offset: .74 }, { opacity: 0, maskPosition: "26px -22px" }], { duration: dur * .95, pseudoElement: "::after" });
    sm.onfinish = function () { delete n.dataset.smk; };
  }
  if (go) requestAnimationFrame(lvSmokeStep);
  return true;
}
lvFade = function (n, from, to, box) {
  if (!lvSet().opt.anim) return null;
  const sp = LVA.sp || LVA_KEYS.map(function (x) { return lvaPct(x[0]); }), dur = LV_FADE * 100 / sp[box ? 0 : 1];
  if (to === 1 && !box && n.className === "lv-bod") { [].forEach.call(n.children, function (c) { lvFade(c, 0, 1); }); return null; }      // a box's first rows: each for itself
  if (to === 1 && (box || /^lv-(ch|pic)\b/.test(n.className)) && lvSmoke(n, dur, !!box))
    return n.animate([{ opacity: 0 }, { opacity: .85, offset: .34 }, { opacity: 1 }], { duration: dur });       // up early, so that the smoke is seen
  return n.animate([{ opacity: from }, { opacity: to }], { duration: dur, easing: "ease-in-out" });
};
lvGlide = function (f) {
  const end = function () { return lvGrid(f.el.scrollHeight - f.el.clientHeight); }, tau = 130 * 100 / (LVA.sp ? LVA.sp[0] : lvaPct("lvAnimBox"));
  if (!lvSet().opt.anim || f.first) { f.el.scrollTop = end(); f.sh = f.el.scrollHeight; return; }
  if (f.gl || f.sh === f.el.scrollHeight || performance.now() < (f.hand || 0)) return;
  f.sh = f.el.scrollHeight;
  let was = performance.now(); f.g = f.el.scrollTop;
  if (end() - f.g < 1) return;
  f.gl = 1;
  const go = function (n) {
    if (!f.gl || !f.stick) { f.gl = 0; return; }
    const to = end();
    f.g += (to - f.g) * (1 - Math.exp(-Math.min(60, n - was) / tau)); was = n;
    if (to - f.g < .7) { f.el.scrollTop = to; f.gl = 0; return; }
    f.el.scrollTop = f.g; requestAnimationFrame(go);
  };
  requestAnimationFrame(go);
};
function lvaHtml() {
  return '<div id="lvanim"><div class="tanimctl"><div class="tanimrows">' + LVA_KEYS.map(function (x) {
      return '<div class="row tanimrow"><span class="tanimlab qmtip" title="' + esc(x[2]) + '">' + esc(x[1]) + '<span class="qm">?</span></span>' + pctSliderRngHtml(x[0], lvaStop(lvaPct(x[0])), 1, "lvaSlide()", "25 % is a quarter of the speed, 500 % five times it", false, LVA_RNG) + "</div>"; }).join("") + "</div>"
    + '<span class="row" style="gap:8px"><button class="stop" id="lva-ok" onclick="lvaOk()" disabled title="take these for the Live View">OK</button><button class="stop" id="lva-reset" onclick="lvaReset()" title="both sliders back to 100 % and Instant animation off, the default - OK sets it">Reset</button></span></div>'
    + '<div class="row" style="gap:10px;align-items:center;margin-top:10px">' + swToggle(lvaInstant(), 'data-act="lvaInstant" title="Boxes and what arrives in them appear at once, with no animation. OK sets it. The same setting as Animations under the Live View&#39;s Options."', 'Instant animation<span class="qm">?</span>') + "</div>"
    + '<div class="tanimprev"><div><div class="tanimhd">Current</div><div class="lvp"><div class="lv-feed" id="lva-a"></div></div></div><div><div class="tanimhd" id="lva-hb"></div><div class="lvp"><div class="lv-feed" id="lva-b"></div></div></div></div></div>';
}
function lvaSlide() {
  const inst = lvaInstVal(); let diff = inst !== lvaInstant();
  LVA_KEYS.forEach(function (x) { const v = lvaVal(x[0]), set = lvaPct(x[0]); pctSliderSync("#lvanim", x[0], lvaStop(v), lvaStop(set), inst, false, LVA_RNG); if (v !== set && !inst) diff = true; });
  const hb = $("lva-hb"), ok = $("lva-ok"), rs = $("lva-reset"), rows = document.querySelector("#lvanim .tanimrows");
  if (hb) hb.innerHTML = inst ? "Projected: <b>Instant animation</b>" : "Projected at Text Box <b>" + lvaVal("lvAnimBox") + "%</b>, Content <b>" + lvaVal("lvAnimRows") + "%</b>";
  if (ok) { ok.disabled = !diff; ok.classList.toggle("tanimdue", diff); }
  if (rs) rs.disabled = !inst && LVA_KEYS.every(function (x) { return lvaVal(x[0]) === 100; });
  if (rows) rows.classList.toggle("tanimoff", inst);
}
function lvaReset() {
  LVA_KEYS.forEach(function (x) { const r = document.querySelector('#lvanim input[data-k="' + x[0] + '"]'); if (r) r.value = String(LVA_RNG.def); });
  const c = document.querySelector('#lvanim input[data-act="lvaInstant"]'); if (c) c.checked = false;
  lvaSlide();
}
function lvaOk() {
  const b = { lvAnimInstant: lvaInstVal() }; LVA_KEYS.forEach(function (x) { b[x[0]] = lvaVal(x[0]); });
  Object.assign(state.settings, b); post("/api/settings", b); if (LV.set) LV.set.opt.anim = !b.lvAnimInstant; lvaSlide();
}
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
  [1600, function () { LVA.e.ln.b.st = "done"; LVA.e._n++; LVA.recs = LVA.recs.slice(-8); }]];
function lvaDraw(f, sp, anim, now) {
  const keep = LV.set, base = keep || lvSet();
  LVA.sp = sp; LV.set = Object.assign({}, base, { lens: "all", split: false, raw: false, opt: Object.assign({}, base.opt, { stamps: true, text: true, speed: true, thoughts: true, actions: true, targets: true, anim: anim }) });
  try {
    const ids = new Set(LVA.recs.map(function (e) { return e.id; }));
    // ITEM 11: what falls off above takes its height out of the scroll, so that the newest stays where it stands and the next one still counts as new
    const tall = f.el.scrollHeight;
    f.m.forEach(function (o, id) { if (!ids.has(id)) { o.n.remove(); f.m.delete(id); } });
    const cut = f.first ? 0 : tall - f.el.scrollHeight;
    if (cut) { f.sh -= cut; f.g = (f.g || 0) - cut; f.el.scrollTop -= cut; }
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
  const now = lvNow(), get = function (g) { return LVA_KEYS.map(function (x) { return g(x[0]); }); };
  lvaDraw(LVA.f[0], get(lvaPct), !lvaInstant(), now); lvaDraw(LVA.f[1], get(lvaVal), !lvaInstVal(), now);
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
  lvaSlide();
}, true);
// ---- the drawing's strip
const DRW = [["TTS", function () { goAudio("tts"); }, function () { return curTab === "audio" && curAsub === "tts"; }, "#dpane-tts #tts-ttsAcppModel"],
             ["Song Generator", function () { goAudio("song"); }, function () { return curTab === "audio" && curAsub === "song"; }, "#dpane-song .audrow"],
             ["Live Network", function () { showTab("network"); }, function () { return curTab === "network"; }, ""],
             ["Live View Animation", function () { goSettings("custom"); }, function () { return curTab === "settings"; }, "#lvacard"]];
(function () {
  const s = document.createElement("div"); s.id = "drw";
  s.innerHTML = "<span>Working drawing</span>" + DRW.map(function (x, i) { return '<button type="button" data-drw="' + i + '">' + x[0] + "</button>"; }).join("") + '<label class="dk">Darkness of the areas <input type="range" data-v="--ndk" min="0" max="100" step="5" value="70"><b></b></label><label class="dk">Fade at their edge <input type="range" data-v="--nfd" min="0" max="60" step="5" value="20"><b></b></label><span class="r">sample cards, models and figures</span>';
  document.body.prepend(s);
  const light = function () { s.querySelectorAll("button").forEach(function (b, i) { b.classList.toggle("on", !!DRW[i][2]()); }); };
  s.addEventListener("click", function (e) {
    const b = e.target.closest("button"); if (!b) return; const x = DRW[Number(b.dataset.drw)]; x[1]();
    let n = 0; const go = function () { const t = x[3] ? document.querySelector(x[3]) : null; if (t) { const at = (t.closest(".card.set") ? t.closest(".audrow") || t : t).getBoundingClientRect().top + window.scrollY; window.scrollTo({ top: Math.max(0, at - 150), behavior: "instant" }); } else window.scrollTo(0, 0); if (++n < 3) setTimeout(go, 250); };
    setTimeout(go, 120);
  });
  s.querySelectorAll(".dk input").forEach(function (r) {
    const dark = r.dataset.v === "--ndk", say = function () { document.documentElement.style.setProperty(r.dataset.v, String(dark ? r.value / 100 : r.value)); r.nextSibling.textContent = r.value + (dark ? "%" : " px"); };
    r.addEventListener("input", say); say();
  });
  setInterval(function () { light(); s.classList.toggle("net", curTab === "network"); }, 200);
  setTimeout(function () { s.querySelector("button").click(); }, 900);
})();
// ---- ITEM 10: a line's words keep their place as it starts and stops playing: its parts are named, not counted
lvLineHtml = (function (f) { return function () { return f.apply(null, arguments).replace('<span class="lv-s">', '<span class="lv-s" data-k="s">').replace('<span class="lv-a">', '<span class="lv-a" data-k="a">'); }; })(lvLineHtml);
