// Draws items 4, 5 and 6 in the running patch53 panel and saves pictures and HTML.
const { chromium } = require("playwright");
const fs = require("fs");
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
  p.on("pageerror", e => errs.push(String(e)));
  await p.goto("http://127.0.0.1:50607/"); await p.waitForTimeout(3000);
  await p.evaluate(() => { ["pl-modal", "soundbar"].forEach(function (i) { const m = document.getElementById(i); if (m) m.remove(); }); });
  for (const f of ["dlrows58.js", "ttsparams56.js", "optimizer56.js", "items456.js"]) await p.addScriptTag({ content: fs.readFileSync(f, "utf8") });
  const SESS = JSON.parse(fs.readFileSync("ttssess.json", "utf8"));
  await p.evaluate((S) => { window.__ttspSess = S; __ttspInject(S); __dlInject(); __optInject(); __i456(); }, SESS);
  const parts = ["__i4", "__i4dl", "__i5", "__i5dlg", "__i6"];
  await p.evaluate((P) => {
    window.__menuOpen = true;
    document.body.innerHTML = '<div id="i456" style="padding:24px;background:#04060a;display:flex;flex-direction:column;gap:28px;max-width:900px">'
      + P.map(function (k) { return '<div class="card set i456c" data-k="' + k + '">' + window[k] + '</div>'; }).join("") + '</div>';
    if (typeof enhanceSelects === "function") enhanceSelects(document.getElementById("i456"));
  }, parts);
  await p.waitForTimeout(600);
  const out = {};
  for (const k of parts) {
    const el = await p.$('.i456c[data-k="' + k + '"]');
    out[k] = await el.evaluate(e => e.innerHTML);
    await el.screenshot({ path: "shots/" + k.replace(/_/g, "") + ".png" });
  }
  out.css = await p.evaluate(() => Array.from(document.querySelectorAll("style")).slice(-4).map(s => s.textContent).join("\n"));
  fs.writeFileSync("shots/i456.json", JSON.stringify(out));
  console.log("errors:", errs.slice(0, 5));
  await b.close();
})();
