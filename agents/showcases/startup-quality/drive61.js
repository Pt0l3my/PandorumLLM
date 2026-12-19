// Draws patch55 items 22 and 26 in the running patch54 panel and saves pictures and HTML.
const { chromium } = require("/opt/npm-tools/node_modules/playwright");
const fs = require("fs");
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
  p.on("pageerror", e => errs.push(String(e)));
  await p.goto("http://127.0.0.1:50607/"); await p.waitForTimeout(3000);
  await p.evaluate(() => { ["pl-modal", "soundbar", "pl-start"].forEach(function (i) { const m = document.getElementById(i); if (m) m.remove(); }); });
  const out = {};
  out.nav = await p.evaluate(() => document.querySelector("nav").outerHTML);
  out.header = await p.evaluate(() => document.querySelector("header").outerHTML);
  await p.addScriptTag({ content: fs.readFileSync("items2226.js", "utf8") });
  const parts = ["__i22w", "__i22c", "__i22d", "__i26n", "__i26r", "__i26q"];
  await p.evaluate((P) => {
    window.__menuOpen = true;
    document.body.innerHTML = '<div id="i2226" style="padding:24px;background:#04060a;display:flex;flex-direction:column;gap:28px;max-width:900px">'
      + P.map(function (k) { return '<div class="i2226c' + (k.indexOf("__i26") === 0 ? " card set" : "") + '" data-k="' + k + '">' + window[k] + '</div>'; }).join("") + '</div>';
  }, parts);
  await p.waitForTimeout(600);
  for (const k of parts) {
    const el = await p.$('.i2226c[data-k="' + k + '"]');
    out[k] = await el.evaluate(e => e.innerHTML);
    await el.screenshot({ path: "shots/" + k.replace(/_/g, "") + ".png" });
  }
  fs.writeFileSync("shots/i2226.json", JSON.stringify(out));
  console.log("errors:", errs.slice(0, 5));
  await b.close();
})();
