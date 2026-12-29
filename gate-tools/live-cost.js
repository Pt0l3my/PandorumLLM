// What the Live View costs, against patch14's (v3.99 patch16, item 3; the owner, 26 Dec: "reduce what patch 14 cost by half, and set that as limit/budget").
// THE LIMIT: half of what patch14 cost, in all of it and in the page's own thread, under each of the three loads. Every patch that touches the Live View is measured so.
//
//   node live-cost.js <address of a patch14 panel> <address of the panel to test> [rounds, 3] [seconds a run, 8]
//
// Both panels run on this PC, with nothing else at work: a machine's speed changes from minute to minute, so the two are measured in turns and the middle of the
// rounds counts. Needs Playwright with Chromium (NODE_PATH). The Live View is fed here, no model runs:
//   jobs  a request every 345 ms on two servers, 260 boxes held      talk  a conversation: replies in two spoken lines, small requests between them      rest  nothing comes in
// Milliseconds of work in each second, without a graphics card, 26 Dec 2026. By this file, all of it and the page's own thread:
//            patch14        limit         patch16
//   jobs    1072   374      536   187      447   125
//   talk    1080   339      540   170      429   119
//   rest     234    40      117    20       71    19
// By the test the limit was set with, on a page drawn to a window: patch14 876 and 260, 1006 and 315, 357 and 44; patch15 1548 and 791, 1453 and 666, 387 and 70;
// patch16 430 and 119, 461 and 142, 121 and 23. At rest the page's thread has little left but the browser's own work, and moves by a few milliseconds: it may come to 55 %.
// Measured with no server up in either panel. A server that runs turns a gear on its launch button, and what moves in the header beside a box at the foot has the whole
// page drawn. Two gears, 28 Dec 2026, jobs, all of it: patch14 656, patch16 404, patch17 385 (its gears keep the Live View's thirty steps), and 291 with them held still.
const { chromium } = require("playwright"), fs = require("fs");
const [OLD, NEW, ROUNDS = "3", SECS = "8"] = process.argv.slice(2), LOADS = ["jobs", "talk", "rest"];

function work(root) {                    // CPU milliseconds of a browser's processes, its pages' and its drawing one's
  const all = [];
  for (const d of fs.readdirSync("/proc")) if (/^\d+$/.test(d)) try {
    const s = fs.readFileSync("/proc/" + d + "/stat", "utf8"), m = s.slice(s.lastIndexOf(")") + 2).split(" ");
    all.push({ pid: Number(d), up: Number(m[1]), ms: (Number(m[11]) + Number(m[12])) * 10, kind: (/--type=([\w-]+)/.exec(fs.readFileSync("/proc/" + d + "/cmdline", "utf8")) || [])[1] || "" });
  } catch (e) { /* ended meanwhile */ }
  const mine = new Set([root]);
  for (let n = 0; n !== mine.size;) { n = mine.size; all.forEach((p) => { if (mine.has(p.up)) mine.add(p.pid); }); }
  return all.filter((p) => mine.has(p.pid) && /renderer|gpu-process/.test(p.kind)).reduce((a, p) => a + p.ms, 0);
}

async function feed(page, load) {        // the panel's answers to its Live View, made in the page
  await page.evaluate((load) => {
    const real = post, now = () => Date.now() / 1000;
    let Q = [], n = 0, id = 5000;
    post = async (u, b) => { if (u !== "/api/live") return u === "/api/settings" && b.liveView ? { ok: true } : real(u, b); const r = Q; Q = []; return { boot: 1, n: ++n, now: now(), marks: { clear: 0, sep: 0 }, recs: r, all: false, gone: [], session: "x" }; };
    state.settings.liveView = {}; showTab("dashboard"); showDsub("live");
    const give = (r) => { r.tb = ["proxy"]; Q.push(r); lvFetch(); }, later = (f, ms) => setTimeout(f, ms);
    const job = (k, t, i) => ({ id: k, k: "req", t: t, p: "Direct Server " + (i + 1), e: "\u21AA", pr: "", sv: i ? "1238" : "1236", sn: "Server " + (i + 1), np: 2, stm: true, direct: true });
    const done = (k, t) => ({ id: k, st: "done", te: t + .54, inp: 3, out: 59, pf: 180, dc: 140, ms: 540, rd: 43, wr: 440, pid: k, bl: ["The three nearest inns are listed, with their keepers, and which of them has a bed left."] });
    for (let i = 0; i < 260; i++) { const t = now() - 520 + i, k = 100 + i; Q.push(Object.assign(job(k, t, i % 2), done(k, t), { tb: ["proxy"] })); }
    lvFetch();
    window.__load = () => {
      if (load === "jobs") [0, 1].forEach((i) => later(() => {
        const one = () => { const k = ++id, t = now(); give(Object.assign(job(k, t, i), { st: "sent" })); later(() => give({ id: k, st: "write", t2: now() }), 90); later(() => give(done(k, t)), 540); };
        one(); setInterval(one, 690); }, i * 345));
      if (load !== "talk") return;
      const ln = (o) => Object.assign({ at: now(), who: "Mira Vell", st: "make", o: 1, dur: 2.4, raw: 2.4, prep: .05, gen: .6, dec: .1, over: .04, q: 0, hold: 0, disc: 0, nt: [], f: "M.wav" }, o);
      const A = { tx: "The ferry leaves at dawn, not before.", w: [0, 7] }, B = { tx: "Bring the lantern, and keep it low.", w: [7, 14], o: 2 };
      const talk = () => {
        const k = ++id, a = "a" + k, b = "b" + k;
        give({ id: k, k: "req", t: now(), p: "Dialogue", e: "\u{1F4AC}", pr: "prov1", sv: "1236", sn: "Server 1", np: 1, st: "sent", stm: true, who: "Mira Vell" });
        later(() => give({ id: k, st: "think", t1: now() }), 300); later(() => give({ id: k, st: "write", t2: now(), th: ["The lantern will give us away if the wind turns."] }), 700);
        later(() => give({ id: k, st: "done", te: now(), inp: 13594, out: 117, tn: 38, tx: 1, pf: 3259, dc: 42, ms: 1500, rd: 300, wr: 1150, pid: k, think: "deep", say: [[A.tx, 0, 7], [B.tx, 7, 14]], ln: { [a]: ln(A) } }), 1500);
        later(() => { const t = now(); give({ id: k, ln: { [a]: ln(Object.assign({ st: "play", rt: 3.2, syn: .7, g0: t, g1: t + 2.4, vc: .76, vl: .65 }, A)), [b]: ln(B) } }); }, 1700);
        later(() => { const t = now(); give({ id: k, ln: { [a]: ln(Object.assign({ st: "play", rt: 3.2, syn: .7, g0: t - .7, g1: t + 1.7, vc: .76, vl: .65 }, A)), [b]: ln(Object.assign({ st: "play", rt: 2.9, syn: .8, g0: t + 1.9, g1: t + 4.3 }, B)) } }); }, 2400);
      };
      const small = () => { const k = ++id; give({ id: k, k: "req", t: now(), p: "ActionEval", e: "\u{1F3C3}", pr: "prov7", sv: "1238", sn: "Server 2", np: 1, st: "sent" }); later(() => give({ id: k, st: "done", te: now(), inp: 999, out: 4, pf: 3896, dc: 51, ms: 400, rd: 260, wr: 80, pid: k, act: { who: "Aldric", n: "Follow", p: [["target", "Mira Vell"]], why: "" } }), 400); };
      talk(); setInterval(talk, 3000); setInterval(small, 1000);
    };
  }, load);
}

async function run(url, load) {
  const s = await chromium.launchServer(), b = await chromium.connect(s.wsEndpoint()), page = await (await b.newContext({ viewport: { width: 1300, height: 850 } })).newPage(), bad = [];
  page.on("pageerror", (e) => bad.push(String(e.stack || e).slice(0, 300)));
  try {
    await page.goto(url); await page.waitForTimeout(3300);
    await page.addStyleTag({ content: "#bootpane, #cornernotes, #navfly { display:none !important }" });
    await feed(page, load);
    await page.waitForTimeout(4500);
    await page.evaluate(async () => { const t = Date.now(); while (typeof LVS !== "undefined" && "air" in LVS && !LVS.air && Date.now() - t < 9000) await new Promise((r) => setTimeout(r, 50)); });          // the smoke's pictures are made once
    await page.evaluate(() => window.__load());
    await page.waitForTimeout(1500);
    const cdp = await page.context().newCDPSession(page), task = async () => (await cdp.send("Performance.getMetrics")).metrics.find((m) => m.name === "TaskDuration").value * 1000;
    await cdp.send("Performance.enable");
    const pid = s.process().pid, t = Date.now(), m = await task(), c = work(pid);
    await page.waitForTimeout(Number(SECS) * 1000);
    const secs = (Date.now() - t) / 1000, own = (await task() - m) / secs, all = (work(pid) - c) / secs;
    if (bad.length) throw new Error("the page has an error: " + bad[0]);
    return [all, own];
  } finally { await b.close(); await s.close(); }
}

(async () => {
  if (!NEW) { console.log("node live-cost.js <a patch14 panel> <the panel to test> [rounds] [seconds]"); process.exit(2); }
  const got = {}, mid = (L) => L.slice().sort((a, b) => a - b)[Math.floor(L.length / 2)];
  for (let r = 0; r < Number(ROUNDS); r++) for (const load of LOADS) for (const [who, url] of [["old", OLD], ["new", NEW]]) (got[load + who] = got[load + who] || []).push(await run(url, load));
  let over = 0;
  for (const load of LOADS) {
    const of = (who, i) => mid(got[load + who].map((x) => x[i]));
    const say = [0, 1].map((i) => { const a = of("old", i), b = of("new", i), q = b / a; if (q > (i && load === "rest" ? .55 : .5)) over++; return (i ? "the page's thread " : "all of it ") + a.toFixed(0) + " -> " + b.toFixed(0) + " ms/s, " + (q * 100).toFixed(0) + " %"; });
    console.log(load.padEnd(5), say.join(" | "));
  }
  console.log(over ? "OVER THE LIMIT in " + over + " of 6" : "within the limit: half of patch14");
  process.exit(over ? 1 : 0);
})();
