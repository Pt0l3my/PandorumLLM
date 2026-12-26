// the drawing's own part: made-up records, handed over as the panel hands its own, and the switches
window.__EXT = "new"; window.__LANES = [];
const now = () => Date.now() / 1000, tabs = (e) => { e.tb = ["proxy", "audio"]; return e; }, REC = new Map(); let ID = 0;
const put = (id, o) => { const e = Object.assign(REC.get(id) || { id }, o); REC.set(id, e); Q.push(tabs(Object.assign({ id }, o))); lvFetch(); return id; };
const S = { 1: { sv: "1236", sn: "Server 1: GPU A", np: 1 }, 2: { sv: "1237", sn: "Server 2: GPU B", np: 1 }, 3: { sv: "1238", sn: "Server 3: GPU C", np: 1 } };
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), rnd = (a, b) => a + Math.random() * (b - a), int = (a, b) => Math.round(rnd(a, b));
async function ask(o) {                  // a request's whole life: arrives, may wait, reads, writes, done
  const id = ++ID, t = now(), rd = o.rd, wr = o.wr, ex = o.ex, late = o.direct && window.__EXT === "now";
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
// the kinds of request, each with what its Time is made of
const F = [["Dialogue", "💬", 2, "Mira Vell", 9120, 74, 1530, 495, 45, { ca: 3260, xt: [["way", 1.1], ["prep", 27.6], ["gap", 9.8], ["end", 6.5]] }], ["OTM", "💭", 3, "", 3100, 212, 872, 485, 2640, { xw: ["SRE", "Meta"], xt: [["way", 1.2], ["turn", 2574], ["srv", 64.1], ["end", 0.7]] }], ["Direct Server 1", "⇄", 1, "", 1166, 73, 151, 634, 45, { xt: [["way", .4], ["prep", 26.2], ["gap", 11.1], ["end", 7.3]] }], ["Dialogue", "💬", 2, "Joric", 7866, 512, 1477, 4210, 63, { wt: 3535, think: "…", t1: 1.6, t2: 4.4, tn: 341, tx: true, xw: ["Memory"], xt: [["way", 1.1], ["turn", 3535], ["prep", 38.4], ["gap", 14.2], ["end", 9.3]] }], ["Director", "🎬", 3, "", 2960, 1689, 308, 11623, 62, { think: "…", tn: 1637, tx: true, xt: [["way", 1], ["srv", 60.4], ["end", .8]] }], ["Vision", "🖼️", 3, "", 1188, 128, 402, 1199, 331, { pics: [], xt: [["way", 3.2], ["srv", 327.1], ["end", .7]] }]];
function still(host) {
  const f = { el: host, m: new Map(), stick: true, first: true, g: 0, sh: 0 }, t = now() - 60;
  f.el.innerHTML = document.querySelector("#lvf0 .lv-gh").outerHTML;
  const L = F.map((x, i) => { const T = t + i * 3, m = x[9] || {}; return Object.assign({ id: 9001 + i, k: "req", t: T, te: T + (x[6] + x[7] + x[8] + (m.wt || 0)) / 1000, st: "done", p: x[0], e: x[1], pr: x[0], who: x[3] }, S[x[2]], { inp: x[4], out: x[5], pf: x[4] / x[6] * 1000, dc: x[5] / x[7] * 1000, ms: x[6] + x[7] + x[8] + (m.wt || 0), rd: x[6], wr: x[7], bl: [["The road north is closed, so we take the ferry.", "nothing", EXT[0], "Then we leave before dawn.", "The gate opens, and the cart is late.", "A stone bridge over a river, a cart on it."][i]], _n: 1 }, m, m.t1 ? { t1: T + m.t1, t2: T + m.t2 } : {}); });
  L.push({ id: 9008, k: "req", t: t + 19, te: t + 19.4, st: "done", p: "ActionEval", e: "⚡", pr: "ActionEval", ...S[3], inp: 7244, ms: 415, pas: 2, dec: [["action", "Follow"]], _n: 1 });
  L.push({ id: 9009, k: "req", t: t + 20, te: t + 21.1, st: "done", p: "Dialogue", e: "💬", pr: "Dialogue", who: "Hesta", ...S[2], ms: 1129, cn: "while it was written", _n: 1 });
  lvPaint(f, L, "all", now());
  host.addEventListener("click", (v) => { const c = v.target.closest(".lv-tm[data-act]"); if (c) { v.stopPropagation(); const e = L.find((x) => String(x.id) === c.closest(".lv-rec").dataset.id); LV.recs.set(e.id, e); lvSumPop(c, true); LV.recs.delete(e.id); } });
  return L;
}
const NOW = { sm: () => window.__SM || "first", ext: () => window.__EXT, lanes: () => window.__LANES.length ? "on" : "off", many: () => RUN.ext, sn: () => RUN.sn ? "on" : "off", keep: () => RUN.keep, big: () => "", s2: () => state.slots[1].status.state === "serving" ? "on" : "off" };
function look() { document.querySelectorAll(".ctl button").forEach((b) => b.classList.toggle("on", String(NOW[b.dataset.k]()) === b.dataset.v)); }
document.querySelector(".ctl").addEventListener("click", (v) => { const b = v.target.closest("button"); if (!b) return; const k = b.dataset.k, x = b.dataset.v;
  if (k === "sm") window.__SM = x; else if (k === "ext") window.__EXT = x; else if (k === "lanes") window.__LANES = x === "on" ? ["tts", "ls"] : []; else if (k === "many") RUN.ext = Number(x); else if (k === "keep") RUN.keep = Number(x); else if (k === "big") ask({ p: "Diary", e: "📔", s: 2, inp: 21480, out: 84, rd: 2600, wr: 700, ex: 60, r: "A long day on the road, and a longer night at the inn." }); else if (k === "sn") RUN.sn = x === "on"; else state.slots[1].status.state = x === "on" ? "serving" : "down";
  look(); LV.tlat = 0; lvAll(); });
document.addEventListener("click", (v) => { const n = v.target.closest("[data-act]"); if (n && n.closest("#dpane-live, #lvacard") && lvAct(n.dataset, n)) { v.stopPropagation(); return; } if (!v.target.closest("#qm-pop")) qmTipClose(); });
document.addEventListener("mouseover", uiTipOver); document.addEventListener("mousemove", uiTipMove, { passive: true }); document.addEventListener("mouseout", uiTipOut);
new MutationObserver((L) => { L.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) tipHarvest(n); })); }).observe(document.body, { childList: true, subtree: true });
lvOpen(); look(); const LS = still(document.getElementById("tb"));
{ const at = lvNow(), P = (s) => '<div class="lv-db"><h3>' + s[0] + "</h3>" + lvSum(s[1], at) + "</div>"; document.getElementById("sums").innerHTML = [["A reply of Dialogue's", LS[0]], ["One that came while its server was busy", LS[1]], ["With thinking, after a wait of its own", LS[3]], ["Thinking, in a reply of one piece", LS[4]], ["A picture's reply, in one piece", LS[5]], ["A typed decision", LS[6]], ["A cancelled one", LS[7]]].map(P).join(""); }
{ const q = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;"), P = [["Behind a title's \u201C?\u201D", "The TTS model on the CPU, in audio.cpp's CPU build. The other models stay where they are. Slower than a card, and every line waits for it.", 1],
    ["A label", "Verified: every file of this install is the one its publisher released. Differs: a file changed, is missing or was added since; the start goes on and says so. Not verified - its release was never published, so there is nothing to match it against.", 1],
    ["A button", "Where each part of every model sits - on a card, in RAM or on the SSD - and where it can go", 0]];
  const row = (n, h, c, s) => '<div class="tipx"><span>' + n + '</span><div data-h="Hover today">' + h + '</div><div data-h="Click today">' + c + '</div><div data-h="The standard"><div class="tip">' + s + "</div></div></div>", none = '<span class="none">the button does its work</span>', act = '<span class="btn">Remove Manual Separators</span>';
  document.getElementById("tips").innerHTML = '<div class="tipx hd"><span></span><span>Hover today</span><span>Click today</span><span>The standard, hover and click</span></div>'
    + P.map((x) => row(x[0], '<div class="under"><div class="o-h">' + q(x[1]) + "</div></div>", x[2] ? '<div class="o-c">' + q(x[1]) + "</div>" : none, tipHtml(x[1]))).join("")
    + row("An address", '<div class="o-c"><span class="lnk" style="color:#7fd1ff;text-decoration:underline">D:\\AI\\llama.cpp\\llama-server.exe</span><div style="margin-top:6px;color:var(--dim)">click the address to open its folder in Windows Explorer</div></div>', '<span class="none">the same box, kept open</span>', '<p><span class="lnk">D:\\AI\\llama.cpp\\llama-server.exe</span></p><p>Click the address to open its folder in Windows Explorer.</p>')
    + row("A terminal's mark button", '<div class="o-m"><span>A line across this terminal with the date and time, and a reference if you give one - kept in its log.</span>' + act + "</div>", none, tipHtml("A line across this terminal with the date and time, and a reference if you give one. It is kept in its log.") + '<p style="margin-top:9px">' + act + "</p>")
    + row("A place that refuses a box", '<div class="o-n">The voice runs on a card: the CPU has no build for this model.</div>', '<span class="none">shown while it is dragged</span>', '<div class="tip-r" style="--u:var(--err)"><i></i><b>Not here</b><p>The voice runs on a card: the CPU has no build for this model.</p></div>'); }
document.querySelector(".tryt").addEventListener("click", (v) => { const n = v.target.closest("[data-tip]"); if (n && !v.target.closest(TIP_CTL)) { v.stopPropagation(); qmShowTip(n); } });
tipHarvest(document.body);
document.fonts.ready.then(() => { lvSnap(); }); jobs(1); jobs(3); play();
document.querySelector("#lvacard").innerHTML = '<div class="hd">Live View Animation</div>' + lvaHtml(); tipHarvest(document.querySelector("#lvacard"));
document.querySelector("#lvacard").addEventListener("input", () => lvaSlide()); document.querySelector("#lvacard").addEventListener("change", () => lvaSlide());
lvaSlide(); new IntersectionObserver((L) => { const on = L[L.length - 1].isIntersecting; if (on !== !!window.__card) { window.__card = on; lvaTick(); } }).observe(document.querySelector("#lvacard"));          // as in the panel, where they run while Settings is open
