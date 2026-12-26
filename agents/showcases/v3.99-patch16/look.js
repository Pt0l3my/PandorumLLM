const { chromium } = require("playwright");
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1500, height: 1500 } }), er = []; p.on("pageerror", (e) => er.push(String(e).slice(0, 300))); p.on("console", (m) => { if (m.type() === "error") er.push(m.text().slice(0, 200)); });
  await p.goto("file://" + __dirname + "/index.html"); await p.waitForTimeout(6000); const st = () => p.evaluate(() => [document.querySelectorAll("#lv .lv-in > .lv-rec").length, document.querySelector(".ctl .on").textContent, document.querySelectorAll("#lvtl .lv-ln:not(.gone)").length, !!document.querySelector("#lv .lv-fog")]);
  console.log(await st()); await p.screenshot({ path: "s16.png" });
  await p.click('.ctl [data-v="15"]'); await p.waitForTimeout(6000); console.log(await st()); await p.screenshot({ path: "s15.png" });
  await p.click('.ctl [data-v="16"]'); await p.waitForTimeout(3000); await p.click('.ctl [data-k="many"][data-v="0"]'); await p.waitForTimeout(1500); console.log(await st(), await p.evaluate(() => [...document.querySelectorAll(".ctl .on")].map((n) => n.textContent)));
  for (let i = 0; i < 6; i++) { await p.click('.ctl [data-v="' + (i % 2 ? 16 : 15) + '"]'); await p.waitForTimeout(500); } await p.waitForTimeout(2500); console.log("after six changes", await st());
  await p.setViewportSize({ width: 420, height: 900 }); await p.waitForTimeout(800); console.log("420 wide, page overflows by", await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); console.log("errors", er); await b.close(); })();
