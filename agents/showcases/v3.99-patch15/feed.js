// the drawing's own part: made-up records, handed over as the panel hands its own, and the switches
window.__TM = "b"; window.__EXT = "new"; window.__LANES = [];
const now = () => Date.now() / 1000, tabs = (e) => { e.tb = ["proxy", "audio"]; return e; }, REC = new Map(); let ID = 0;
const put = (id, o) => { const e = Object.assign(REC.get(id) || { id }, o); REC.set(id, e); Q.push(tabs(Object.assign({ id }, o))); lvFetch(); return id; };
const S = { 1: { sv: "1236", sn: "Server 1: GPU A", np: 1 }, 2: { sv: "1237", sn: "Server 2: GPU B", np: 1 }, 3: { sv: "1238", sn: "Server 3: GPU C", np: 1 } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), rnd = (a, b) => a + Math.random() * (b - a), int = (a, b) => Math.round(rnd(a, b));
async function ask(o) {                  // a request's whole life: arrives, may wait, reads, writes, done
  const id = ++ID, t = now(), rd = o.rd, wr = o.wr, ex = o.ex, late = o.direct && window.__EXT === "now";
  const base = Object.assign({ k: "req", t, st: "sent", stm: true, p: o.p, e: o.e, pr: o.p, who: o.who || "", direct: o.direct || false, ln: o.ln }, S[o.s]);
  if (!late) put(id, base);
  await wait(ex * .7 + rd); if (!late) put(id, { st: "write", t2: now() });
  await wait(wr + ex * .3);
  const end = Object.assign({ st: "done", te: now(), inp: o.inp, out: o.out, tn: o.tn, tx: 1, pf: o.inp / rd * 1000, dc: o.out / wr * 1000, ms: rd + wr + ex, rd, wr, pid: id, bl: o.say ? undefined : [o.r], say: o.say }, o.more || {});
  put(id, late ? Object.assign(base, end) : end); return id;
}
const EXT = ["The three nearest inns are listed, the cheapest first.", "The road north is closed until the thaw.", "A ferry leaves twice a day, at dawn and at dusk.", "The smith asks for iron, not for coin.", "Two of the four letters were never delivered.", "The guard remembers a cart, but not who drove it.", "The mill has stood empty since the spring flood.", "Nobody at the market sells rope this week."];
async function jobs(s) {                 // external jobs, one after another on a server
  await wait(s * 220); let n = 0;
  for (;;) {
    if (!RUN.ext) { await wait(200); continue; }
    const small = ++n % 2, out = int(60, 90);
    await ask({ p: "Direct Server " + s, e: "⇄", s, direct: true, inp: small ? 7 : int(1150, 1180), out, rd: small ? int(50, 62) : int(150, 250), wr: out / rnd(108, 140) * 1000, ex: int(20, 105), r: EXT[int(0, EXT.length - 1)] });
    await wait(RUN.ext === 2 ? int(10, 90) : int(2300, 4200));
  }
}
const TALK = [["Mira Vell", ["The ferry leaves at dawn, not before.", "Bring the lantern, and keep it low."]], ["Joric", ["You picked the wrong road, stranger."]], ["Hesta", ["The road north is snowed in.", "Take the ferry, and bring rope."]]];
async function play() {
  let n = 0;
  for (;;) {
    await wait(1500); if (!RUN.sn) continue;
    const T = TALK[n++ % TALK.length], w = T[1].map((x) => x.split(" ").length), say = T[1].map((x, i) => [x, w.slice(0, i).reduce((a, b) => a + b, 0), w.slice(0, i + 1).reduce((a, b) => a + b, 0)]);
    const id = await ask({ p: "Dialogue", e: "💬", s: 2, who: T[0], inp: int(5200, 14400), out: int(40, 110), rd: int(900, 1900), wr: int(500, 1600), ex: int(48, 160), say });
    ask({ p: "Meta", e: "🧪", s: 3, inp: 3100, out: 12, rd: 760, wr: 130, ex: int(60, 2300), r: "Mira Vell speaks next." });
    let at = now(); const ln = {};
    for (let i = 0; i < T[1].length; i++) {
      const L = ln["v" + id + "_" + i] = { at: now(), who: T[0], tx: T[1][i], st: "make", o: i + 1, w: [say[i][1], say[i][2]], ic: "🗣️", nt: [] }; put(id, { ln: Object.assign({}, ln) });
      const syn = rnd(.55, .95), dur = rnd(2, 3.4), a = now(); await wait(syn * 1000);
      const g0 = Math.max(now() + .05, at); at = g0 + dur;
      Object.assign(L, { st: "play", dur, raw: dur, rt: dur / syn, syn, prep: .02, gen: 0, dec: 0, over: .02, q: 0, hold: 0, disc: 0, sp: 100, g0, g1: at, vc: rnd(.62, .88), vl: .65, jb: [{ k: "tts", a, b: now(), ms: syn * 1000, m: "Higgs TTS 3", h: "GPU B" }, { k: "check", a: now() + .05, b: now() + .1, ms: 41, m: "ReDimNet2+", h: "GPU B" }, { k: "lip", a: now() + .1, b: now() + .5, ms: 46, n: 12, m: "V3, Sentiment", h: "GPU C" }] });
      put(id, { ln: JSON.parse(JSON.stringify(ln)) });
    }
    await wait(1800);
    await ask({ p: "Memory", e: "🧠", s: 2, inp: int(6000, 9000), out: int(150, 300), rd: int(1400, 2100), wr: int(1300, 2400), ex: int(60, 200), r: T[0] + " agreed to go before dawn." });
  }
}
const RUN = { ext: 2, sn: true };
setInterval(() => { const L = [...REC.keys()]; while (L.length > 90) { const id = L.shift(); REC.delete(id); GONE.push(id); } }, 1500);
// the same rows, drawn once for each version
const F = [["Dialogue", "💬", 2, "Mira Vell", 9120, 74, 1530, 540, 22], ["Meta", "🧪", 3, "", 3100, 12, 872, 485, 2640], ["Direct Server 1", "⇄", 1, "", 1166, 73, 151, 634, 45], ["Direct Server 3", "⇄", 3, "", 7, 85, 47, 578, 153], ["Memory", "🧠", 2, "", 7866, 512, 1477, 24470, 1]];
function still(host, tm) {
  const f = { el: host.querySelector(".lv-feed"), m: new Map(), stick: true, first: true, g: 0, sh: 0 }, t = now() - 60, keep = window.__TM;
  window.__TM = tm; f.el.innerHTML = document.querySelector("#lvf0 .lv-gh").outerHTML;
  const L = F.map((x, i) => ({ id: "s" + i, k: "req", t: t + i * 3, te: t + i * 3 + 2, st: "done", p: x[0], e: x[1], pr: x[0], who: x[3], ...S[x[2]], inp: x[4], out: x[5], pf: x[4] / x[6] * 1000, dc: x[5] / x[7] * 1000, ms: x[6] + x[7] + x[8], rd: x[6], wr: x[7], bl: [["", "Mira Vell speaks next.", EXT[0], EXT[2], "She agreed to guide the carter to the ferry before dawn."][i]], _n: 1 }));
  L.push({ id: "s9", k: "nt", n: "tts", t: t + 20, te: t + 28, tm: true, go: "", end: "ready", port: 1240, say: ["", "Higgs TTS 3", ", audio.cpp"], fx: [["🔧", "CUDA"]], _n: 1 });
  lvPaint(f, L, "all", now()); window.__TM = keep;
}
const NOW = { tm: () => window.__TM, ext: () => window.__EXT, lanes: () => window.__LANES.length ? "on" : "off", many: () => RUN.ext, sn: () => RUN.sn ? "on" : "off", s2: () => state.slots[1].status.state === "serving" ? "on" : "off" };
function look() { document.querySelectorAll(".ctl button").forEach((b) => b.classList.toggle("on", String(NOW[b.dataset.k]()) === b.dataset.v)); const lv = document.getElementById("lv"); if (lv) lv.classList.toggle("tmb", window.__TM === "b"); }
document.querySelector(".ctl").addEventListener("click", (v) => { const b = v.target.closest("button"); if (!b) return; const k = b.dataset.k, x = b.dataset.v;
  if (k === "tm") { window.__TM = x; lvForget(); } else if (k === "ext") window.__EXT = x; else if (k === "lanes") window.__LANES = x === "on" ? ["tts", "ls"] : []; else if (k === "many") RUN.ext = Number(x); else if (k === "sn") RUN.sn = x === "on"; else state.slots[1].status.state = x === "on" ? "serving" : "down";
  look(); LV.tlat = 0; lvAll(); });
document.addEventListener("click", (v) => { const n = v.target.closest("[data-act]"); if (n && n.closest("#dpane-live") && lvAct(n.dataset, n)) { v.stopPropagation(); return; } if (!v.target.closest("#qm-pop")) qmTipClose(); });
document.addEventListener("mouseover", uiTipOver); document.addEventListener("mousemove", uiTipMove, { passive: true }); document.addEventListener("mouseout", uiTipOut);
new MutationObserver((L) => { L.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) tipHarvest(n); })); }).observe(document.body, { childList: true, subtree: true });
lvOpen(); look(); still(document.getElementById("ta"), "a"); still(document.getElementById("tb"), "b"); tipHarvest(document.body);
document.fonts.ready.then(() => { lvSnap(); }); jobs(1); jobs(3); play();
