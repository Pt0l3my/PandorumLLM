// The panel's page without a panel: its questions answered from a sample state, and nothing leaves the page.
(function () {
  const S = __STATE__, REC = __REC__;
  window.__S = S;
  // every audio model: its card's setting, its CPU switch's, its server, and what it takes of RAM on the CPU (sample figures, GiB)
  const M = window.__AUD = {
    tts:   ["ttsGpuId", "ttsAcppCpu", "tts", 5.9], asr: ["asrGpuId", "asrCpu", "tts", .4], line: ["lineCleanGpuId", "lineCleanCpu", "tts", .3], clean: ["cleanGpuId", "cleanCpu", "tts", .5],
    check: ["checkGpuId", "checkCpu", "tts", .1], split: ["splitGpuId", "splitCpu", "tts", .8], song: ["songGpuId", "songCpu", "song", 7.4], sep: ["songSepGpuId", "songSepCpu", "song", .6],
    vc:    ["songVcGpuId", "songVcCpu", "song", 1.3], ls: ["a2fGpuId", "a2fCpu", "ls", .3] };
  const PORT = { tts: 1240, song: 7861, ls: 7871 }, FREE = 41.2;
  const T = S.settings; T.a2fCpu = "on";
  window.__place = function () {
    const on = function (k) { return String(T[M[k][1]] || "off") === "on"; }, first = (S.gpus.filter(function (g) { return g.enabled !== false; })[0] || {}).id || "";
    const srvCard = function (s) { return T[M[s][0]] || first; };
    let need = 0; const names = [];
    S.audioBoxes.forEach(function (b) { if (on(b.key) && b.key !== "ls") { need += M[b.key][3]; names.push(b.name); } });
    if (need) need += 1;                                                       // the working room, once
    S.audioBoxes.forEach(function (b) {
      const m = M[b.key], part = b.key !== b.srv, was = b.at;
      b.set = m[0]; b.card = T[m[0]] || srvCard(m[2]); b.cpu = on(b.key); b.at = b.cpu ? "cpu" : b.card;
      b.own = !!(T[m[0]] || b.cpu);
      b.port = b.alone ? 0 : PORT[b.srv] + (part && b.cpu !== on(b.srv) ? 1 : 0);
      b.no = {};
      if (!b.cpu && S.cpu.on === false) b.no.cpu = "the CPU is switched off in Live Network \u203a Hardware";
      else if (!b.cpu && need + m[3] + (need ? 0 : 1) > FREE) b.no.cpu = "not enough free RAM: " + FREE + " GiB free, " + b.name + " and what is on the CPU already need about " + (need + m[3]).toFixed(1) + " GiB";
      if (was !== b.at) b.on = false;
    });
    S.audioCpu = { names: names, need: need, free: FREE };
    S.ttsCpuRam = { total: 65536, free: FREE * 1024, need: 0, ok: true, model: "" };
    S.audioWhy = {};
  };
  window.__place();
  const say = function (o) { return new Response(typeof o === "string" ? o : JSON.stringify(o), { status: 200, headers: { "Content-Type": "application/json" } }); };
  window.fetch = function (u, o) {
    u = String(u && u.url || u); const p = u.split("?")[0], post = o && String(o.method || "").toUpperCase() === "POST";
    let b = {}; try { b = JSON.parse(o.body); } catch (e) {}
    if (p === "/api/state") return Promise.resolve(say(S));
    if (p === "/api/settings" && post) { Object.assign(T, b); window.__place(); return Promise.resolve(say({ ok: true })); }
    if (p === "/api/edit" && post && b.gpuId !== undefined) { [S.routing, S.slots].forEach(function (L) { L.forEach(function (x) { if (x.id === b.slot) x.gpuId = b.gpuId; }); }); return Promise.resolve(say({ ok: true })); }
    if (p === "/api/provider-move" && post) { let pr = null; S.routing.forEach(function (x) { x.providers = (x.providers || []).filter(function (y) { if (y.id === b.id) { pr = y; return false; } return true; }); }); S.unallocated = (S.unallocated || []).filter(function (y) { if (y.id === b.id) { pr = y; return false; } return true; });
      if (pr) { const s = S.routing.filter(function (x) { return x.id === b.toSlot; })[0]; if (s) s.providers.push(pr); else S.unallocated.push(pr); } return Promise.resolve(say({ ok: true })); }
    if (p === "/api/scene-react") return Promise.resolve(say(REC.scene[b.tool + " " + b.act] || { error: "not in the drawing" }));
    const r = REC[(post ? "POST " : "GET ") + p];
    return Promise.resolve(say(r || {}));
  };
  window.EventSource = function () { this.close = function () {}; };
  window.WebSocket = function () { this.close = function () {}; };
  try { Object.defineProperty(navigator, "sendBeacon", { value: function () { return true; } }); } catch (e) {}
})();
