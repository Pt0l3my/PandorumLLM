// Draws the TTS Parameters draft in the running patch53 panel for three TTS, and the Sampler Guide's new section;
// saves pictures and the HTML for the showcase page.
const { chromium } = require("playwright");
const fs = require("fs");
const FAMS = ["fish_drama3", "higgs_audio_tts", "qwen3_tts"];
(async () => {
  const SESS = JSON.parse(fs.readFileSync("ttssess.json", "utf8"));
  const INJ = fs.readFileSync("ttsparams56.js", "utf8");
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on("pageerror", e => errs.push(String(e)));
  await p.goto("http://127.0.0.1:50607/"); await p.waitForTimeout(3000);
  await p.evaluate(() => { ["pl-modal", "soundbar"].forEach(function (i) { const m = document.getElementById(i); if (m) m.remove(); }); });
  await p.addScriptTag({ content: INJ });
  await p.evaluate((S) => { __ttspInject(S); showTab("audio"); showAsub("tts"); }, SESS);
  await p.waitForTimeout(2500);
  const out = { blocks: {}, nav: "", header: "" };
  for (const fam of FAMS) {
    await p.evaluate((f) => { window.__ttsSampFam = f; window.__menuOpen = false; renderTts(true); }, fam);
    await p.waitForTimeout(900);
    const html = await p.evaluate(() => {
      const fold = document.getElementById("tts-samp-fam").closest(".tfold");
      fold.classList.remove("shut");
      const head = fold.previousElementSibling;
      if (head) { head.classList.remove("shut"); const ar = head.querySelector("svg"); if (ar && typeof foldArrow === "function") ar.outerHTML = foldArrow(false); }
      window.__menuOpen = true;                            // holds the next redraw while the picture is taken
      const card = fold.closest(".card");
      return { head: head ? head.outerHTML : "", fold: fold.outerHTML, cardOpen: card.outerHTML.slice(0, card.outerHTML.indexOf(">") + 1) };
    });
    out.blocks[fam] = html;
    const el = await p.evaluateHandle(() => document.getElementById("tts-samp-fam").closest(".tfold"));
    const box = await el.boundingBox();
    await p.screenshot({ path: "shots/ttsp-" + fam + ".png", clip: { x: box.x - 20, y: box.y - 60, width: box.width + 40, height: box.height + 80 }, fullPage: true });
  }
  out.nav = await p.evaluate(() => document.querySelector("nav").outerHTML);
  out.header = await p.evaluate(() => document.querySelector("header").outerHTML);
  // the Sampler Guide's TTS tab, with the new section before the sampler cards
  await p.evaluate(() => { window.__menuOpen = false; showTab("helper"); showUgSub("params"); showPgSub("tts"); });
  await p.waitForTimeout(1500);
  await p.evaluate(() => {
    const pane = document.getElementById("ugpane-params");
    const secs = Array.from(pane.querySelectorAll(".pg-sec"));
    const at = secs.filter(function (s) { return /TTS sampler guide/.test(s.textContent); })[0];
    at.insertAdjacentHTML("beforebegin", __ttspGuide());
    pgEven(pane);
  });
  await p.waitForTimeout(800);
  out.guide = await p.evaluate(() => {
    const pane = document.getElementById("ugpane-params");
    const sec = Array.from(pane.querySelectorAll(".pg-sec")).filter(function (x) { return /TTS runtime parameters/.test(x.textContent); })[0];
    const tabs = pane.querySelector(".subtabs");
    return '<div id="ugpane-params">' + (tabs ? tabs.outerHTML : "") + sec.outerHTML + sec.nextElementSibling.outerHTML + '</div>';
  });
  out.navGuide = await p.evaluate(() => document.querySelector("nav").outerHTML);
  const g = await p.evaluateHandle(() => Array.from(document.querySelectorAll("#ugpane-params .pg-sec")).filter(function (s) { return /TTS runtime parameters/.test(s.textContent); })[0]);
  const gb = await g.boundingBox();
  await p.screenshot({ path: "shots/ttsp-guide.png", clip: { x: gb.x - 10, y: gb.y - 10, width: 1500, height: 1500 }, fullPage: true });
  fs.writeFileSync("shots/ttsp.json", JSON.stringify(out));
  console.log("errors:", errs.slice(0, 5), Object.keys(out.blocks));
  await b.close();
})();
