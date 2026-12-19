// Draws the Optimize button on TTS Parameters, the TTS Optimizer popup and its Sample Vault picker in the running
// patch53 panel (ttsparams56.js + optimizer56.js), saving pictures and the HTML.
const { chromium } = require("playwright");
const fs = require("fs");
(async () => {
  const SESS = JSON.parse(fs.readFileSync("ttssess.json", "utf8"));
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  p.on("pageerror", e => errs.push(String(e)));
  await p.goto("http://127.0.0.1:50607/"); await p.waitForTimeout(3000);
  await p.evaluate(() => { ["pl-modal", "soundbar"].forEach(function (i) { const m = document.getElementById(i); if (m) m.remove(); }); });
  await p.addScriptTag({ content: fs.readFileSync("ttsparams56.js", "utf8") });
  await p.addScriptTag({ content: fs.readFileSync("optimizer56.js", "utf8") });
  await p.evaluate((S) => { window.__ttspSess = S; __ttspInject(S); __optInject(); showTab("audio"); showAsub("tts"); }, SESS);
  await p.waitForTimeout(2500);
  await p.evaluate(() => { window.__ttsSampFam = "fish_drama3"; renderTts(true); });
  await p.waitForTimeout(900);
  const out = {};
  out.top = await p.evaluate(() => {
    const fold = document.getElementById("tts-samp-fam").closest(".tfold"); fold.classList.remove("shut");
    window.__menuOpen = true;
    return fold.querySelector(".row").outerHTML;
  });
  const row = await p.evaluateHandle(() => document.getElementById("tts-samp-fam").closest(".row"));
  await p.evaluate(() => { const r = document.getElementById("tts-samp-fam").closest(".row"); r.scrollIntoView(); });
  await row.asElement().screenshot({ path: "shots/opt-top.png" });
  // the popup and the picker, each drawn in a box of the page so the panel's own styles apply
  await p.evaluate(() => {
    const host = document.createElement("div"); host.id = "opthost"; host.style.cssText = "padding:24px;background:#04060a";
    host.innerHTML = window.__optHtml + '<div style="height:24px"></div>' + window.__optPick;
    document.body.innerHTML = ""; document.body.appendChild(host);
  });
  await p.waitForTimeout(600);
  out.optHtml = await p.evaluate(() => document.querySelector("#opthost .optbox").outerHTML);
  out.pickHtml = await p.evaluate(() => document.querySelector("#opthost .optpick").outerHTML);
  out.css = await p.evaluate(() => Array.from(document.querySelectorAll("style")).slice(-3).map(s => s.textContent).join("\n"));
  const oe = await p.$("#opthost .optbox"); const ob = await oe.boundingBox();
  await oe.screenshot({ path: "shots/opt-popup.png" });
  await (await p.$("#opthost .optpick")).screenshot({ path: "shots/opt-pick.png" });
  fs.writeFileSync("shots/opt.json", JSON.stringify(out));
  console.log("errors:", errs.slice(0, 5), Math.round(ob.height));
  await b.close();
})();
