// two versions of the same view, one at a time: what one began - its clocks, its listeners, its watchers - ends with it
const VERS = {}, REAL = { add: EventTarget.prototype.addEventListener, mut: window.MutationObserver };
let ALIVE = null;
function unmount() { if (!ALIVE) return; const a = ALIVE; ALIVE = null; a.on = false; a.off.forEach((f) => f()); document.querySelectorAll(".tip, #qm-pop").forEach((n) => n.remove()); }
function mount(v) {
  unmount(); const a = ALIVE = { on: true, off: [] };
  ["15", "16"].forEach((x) => { document.getElementById("css" + x).media = String(v) === x ? "all" : "not all"; });
  document.getElementById("stage").innerHTML = '<div id="dpane-live"></div>';
  document.querySelectorAll('.ctl [data-k="ver"]').forEach((b) => { b.classList.toggle("on", b.dataset.v === String(v)); b.setAttribute("aria-pressed", b.dataset.v === String(v)); });
  const go = (f) => function (x) { if (a.on) f(x); };
  EventTarget.prototype.addEventListener = function (t, f, o) { if (a.on) a.off.push(() => this.removeEventListener(t, f, o)); return REAL.add.call(this, t, f, o); };
  window.MutationObserver = function (f) { const m = new REAL.mut(f); a.off.push(() => m.disconnect()); return m; };
  try { VERS[v]((f, ms) => setTimeout(go(f), ms), (f, ms) => { const i = setInterval(go(f), ms); a.off.push(() => clearInterval(i)); return i; }, (f) => requestAnimationFrame(go(f))); }
  finally { EventTarget.prototype.addEventListener = REAL.add; window.MutationObserver = REAL.mut; }
}
document.addEventListener("click", (e) => { const b = e.target.closest('.ctl [data-k="ver"]'); if (b) mount(Number(b.dataset.v)); });
