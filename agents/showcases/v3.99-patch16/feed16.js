// the drawing's own part: made-up records, handed over as the panel hands its own, and the switches
const now = () => Date.now() / 1000, tabs = (e) => { e.tb = ["proxy", "audio"]; return e; }, REC = new Map(); let ID = 0;
const put = (id, o) => { const e = Object.assign(REC.get(id) || { id }, o); REC.set(id, e); Q.push(tabs(Object.assign({ id }, o))); lvFetch(); return id; };
const S = { 1: { sv: "1236", sn: "Server 1: GPU A", np: 1 }, 2: { sv: "1237", sn: "Server 2: GPU B", np: 1 }, 3: { sv: "1238", sn: "Server 3: GPU C", np: 1 } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), rnd = (a, b) => a + Math.random() * (b - a), int = (a, b) => Math.round(rnd(a, b));
async function ask(o) {                  // a request's whole life: arrives, may wait, reads, writes, done
  const id = ++ID, t = now(), rd = o.rd, wr = o.wr, ex = o.ex, late = false;
  const base = Object.assign({ k: "req", t, st: "sent", stm: true, p: o.p, e: o.e, pr: o.p, who: o.who || "", direct: o.direct || false, ln: o.ln }, S[o.s]);
  if (!late) put(id, base);
  await wait(ex * .7 + rd); if (o.th) { put(id, { st: "think", t1: now() }); await wait(o.th); } if (!late) put(id, { st: "write", t2: now() });
  await wait(wr - (o.th || 0) + ex * .3);
  const u = (a, b) => ex * rnd(a, b), way = u(.02, .05), fin = u(.1, .2), gap = u(.12, .25), rest = ex - way - fin - gap, tn = o.behind ? rest * rnd(.8, .92) : 0;
  const xt = o.whole ? [["way", way], ["turn", tn], ["srv", ex - way - tn]] : [["way", way], ["turn", tn], ["prep", rest - tn], ["gap", gap], ["end", fin]];
  const end = Object.assign({ st: "done", xt: xt.filter((x) => x[1] >= .05), xw: o.behind, te: now(), inp: o.inp, out: o.out, tn: o.tn, tx: 1, pf: o.inp / rd * 1000, dc: o.out / wr * 1000, ms: rd + wr + ex, rd, wr, pid: id, bl: o.say ? undefined : [o.r], say: o.say }, o.more || {});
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
    const id = await ask({ p: "Dialogue", e: "💬", s: 2, who: T[0], inp: int(5200, 9800), out: int(40, 110), rd: int(900, 1900), wr: int(500, 1600), ex: int(48, 160), say });
    const late = Math.random() < .6; ask({ p: "Meta", e: "🧪", s: 3, inp: 3100, out: 12, rd: 760, wr: 130, ex: late ? int(500, 1900) : int(50, 110), whole: true, behind: late ? ["Direct Server 3"] : undefined, r: "Mira Vell speaks next." });
    let at = now(); const ln = {};
    for (let i = 0; i < T[1].length; i++) {
      const L = ln["v" + id + "_" + i] = { at: now(), who: T[0], tx: T[1][i], st: "make", o: i + 1, w: [say[i][1], say[i][2]], ic: "🗣️", nt: [] }; put(id, { ln: Object.assign({}, ln) });
      const syn = rnd(.55, .95), dur = rnd(2, 3.4), a = now(); await wait(syn * 1000);
      const g0 = Math.max(now() + .05, at); at = g0 + dur;
      Object.assign(L, { st: "play", dur, raw: dur, rt: dur / syn, syn, prep: .02, gen: 0, dec: 0, over: .02, q: 0, hold: 0, disc: 0, sp: 100, g0, g1: at, vc: rnd(.62, .88), vl: .65, jb: [{ k: "tts", a, b: now(), ms: syn * 1000, m: "Higgs TTS 3", h: "GPU B" }, { k: "check", a: now() + .05, b: now() + .1, ms: 41, m: "ReDimNet2+", h: "GPU B" }, { k: "lip", a: now() + .1, b: now() + .5, ms: 46, n: 12, m: "V3, Sentiment", h: "GPU C" }] });
      put(id, { ln: JSON.parse(JSON.stringify(ln)) });
    }
    await wait(1800);
    await ask({ p: "Memory", e: "🧠", s: 2, inp: int(6000, 9000), out: int(150, 300), rd: int(1400, 2100), wr: 3400 + int(300, 900), th: int(2100, 3400), ex: int(60, 200), more: { think: "…", tn: 260, tx: true }, r: T[0] + " agreed to go before dawn." });
  }
}
const RUN = { ext: 2, sn: true, keep: 250 };
setInterval(() => { const L = [...REC.keys()]; while (L.length > RUN.keep) { const id = L.shift(); REC.delete(id); GONE.push(id); } }, 700);
const NOW = { many: () => RUN.ext, sn: () => RUN.sn ? "on" : "off" };
function look() { document.querySelectorAll(".ctl button[data-k=many], .ctl button[data-k=sn]").forEach((b) => b.classList.toggle("on", String(NOW[b.dataset.k]()) === b.dataset.v)); }
document.querySelector(".ctl").addEventListener("click", (v) => { const b = v.target.closest("button"); if (!b || b.dataset.k === "ver") return; if (b.dataset.k === "many") RUN.ext = Number(b.dataset.v); else RUN.sn = b.dataset.v === "on"; look(); });
document.addEventListener("click", (v) => { const n = v.target.closest("[data-act]"); if (n && n.closest("#dpane-live") && lvAct(n.dataset, n)) { v.stopPropagation(); return; } if (!v.target.closest("#qm-pop")) qmTipClose(); });
document.addEventListener("mouseover", uiTipOver); document.addEventListener("mousemove", uiTipMove, { passive: true }); document.addEventListener("mouseout", uiTipOut);
new MutationObserver((L) => { L.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) tipHarvest(n); })); }).observe(document.body, { childList: true, subtree: true });
if (window.__RUN) Object.assign(RUN, window.__RUN); window.__RUN = RUN;
{ const n = now(); for (let i = 0; i < 36; i++) { const q = [["Combat", "⚔️", 1], ["Memory", "🧠", 2], ["ActionEval", "🏃", 3], ["Meta", "🧪", 3]][i % 4]; put(++ID, Object.assign({ k: "req", t: n - 58 + i * 1.5, te: n - 57.3 + i * 1.5, st: "done", p: q[0], e: q[1], pr: q[0], inp: 1100 + i * 37, out: 30 + i % 7 * 9, tx: 1, pf: 3890, dc: 121, ms: 700, rd: 260, wr: 410, pid: 5000 + i }, S[q[2]])); } }
lvOpen(); look(); document.fonts.ready.then(() => { lvSnap(); }); jobs(1); jobs(3); play();
