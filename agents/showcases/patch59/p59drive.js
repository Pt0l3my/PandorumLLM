// Draws the patch59 showcase in a running patch58 hotfix1 panel; saves each part's HTML, the panel's CSS, header and nav.
// node p59drive.js OUT_DIR   (the panel at http://127.0.0.1:50607/)
const { chromium } = require("/opt/npm-tools/node_modules/playwright");
const fs = require("fs"), path = require("path");
(async () => {
  const outDir = process.argv[2];
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1500, height: 1000 } });
  p.on("pageerror", e => errs.push(String(e)));
  await p.goto("http://127.0.0.1:50607/"); await p.waitForTimeout(3500);
  await p.evaluate(() => { ["pl-modal", "soundbar", "pl-start"].forEach(function (i) { const m = document.getElementById(i); if (m) m.remove(); }); });
  const out = {};
  out.nav = await p.evaluate(() => document.querySelector("nav").outerHTML);
  out.header = await p.evaluate(() => document.querySelector("header").outerHTML);
  out.css = await p.evaluate(() => Array.from(document.querySelectorAll("style")).map(s => s.textContent).join("\n"));
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, "p59show.js"), "utf8") });
  const parts = ["__b1", "__b2", "__b3", "__r1", "__r2", "__r3", "__a1", "__a2", "__l1", "__l2", "__l3", "__t1"];
  for (const k of parts) out[k] = await p.evaluate(k => window[k] || "", k);
  fs.writeFileSync(path.join(outDir, "p59.json"), JSON.stringify(out));
  console.log("parts:", parts.map(k => k + ":" + (out[k] || "").length).join(" "));
  console.log("errors:", errs.slice(0, 5));
  await b.close();
})();
