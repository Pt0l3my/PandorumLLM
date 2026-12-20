// Draws the patch60 showcase in a running patch59 panel; saves each part's HTML, the panel's CSS, header and nav.
// node p60drive.js OUT_DIR   (the panel at http://127.0.0.1:50607/)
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
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, "p60show.js"), "utf8") });
  const parts = ["__p1", "__p2", "__n1", "__n2", "__n3", "__n4", "__s1", "__q1", "__f1", "__g1", "__c1", "__x1"];
  for (const k of parts) out[k] = await p.evaluate(k => window[k] || "", k);
  fs.writeFileSync(path.join(outDir, "p60.json"), JSON.stringify(out));
  console.log("parts:", parts.map(k => k + ":" + (out[k] || "").length).join(" "));
  console.log("errors:", errs.slice(0, 5));
  await b.close();
})();
