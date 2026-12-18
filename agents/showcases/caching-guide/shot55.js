// Draws the Caching Guide showcase in the running patch53 panel, takes pictures, and saves the drawn tab's HTML.
const { chromium } = require("playwright");
const fs = require("fs");
(async () => {
  const out = process.argv[2];
  const guide = fs.readFileSync(process.argv[3], "utf8");
  const b = await chromium.launch();
  for (const [w, h, tag] of [[1920, 1080, "1920"], [1280, 900, "1280"]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto("http://127.0.0.1:50607/"); await p.waitForTimeout(3000);
    await p.evaluate(() => { ["pl-modal","soundbar"].forEach(function (i) { const m = document.getElementById(i); if (m) m.style.display = "none"; }); showTab("helper"); });
    await p.addScriptTag({ content: guide });
    await p.evaluate(() => {
      const bar = document.querySelector("#tab-helper > .subtabs");
      const after = document.getElementById("ugsub-ptest");
      const btn = document.createElement("button"); btn.id = "ugsub-cache"; btn.textContent = "Caching Guide";
      btn.style.boxShadow = "0 0 0 1px var(--warn)";
      after.insertAdjacentElement("afterend", btn);
      const pane = document.createElement("div"); pane.id = "ugpane-cache";
      pane.innerHTML = '<div class="subtabs">' + CACHE_GUIDE.map(function (x, i) {
        return '<button id="cag-' + x[0] + '"' + (i ? "" : ' class="on"') + ' onclick="showCacheGuide(\'' + x[0] + '\')">' + x[1] + "</button>"; }).join("")
        + "</div>" + CACHE_GUIDE.map(function (x, i) {
        return '<div id="cagpane-' + x[0] + '"' + (i ? ' style="display:none"' : "") + ">" + x[2] + "</div>"; }).join("");
      document.getElementById("ugpane-ptest").insertAdjacentElement("afterend", pane);
      window.showCacheGuide = function (s) {
        CACHE_GUIDE.forEach(function (x) {
          document.getElementById("cag-" + x[0]).classList.toggle("on", x[0] === s);
          document.getElementById("cagpane-" + x[0]).style.display = x[0] === s ? "" : "none";
        });
      };
      // the outer bar: this tab on, the others' panes hidden
      document.querySelectorAll("#tab-helper > .subtabs > button").forEach(function (x) { x.classList.toggle("on", x.id === "ugsub-cache"); });
      document.querySelectorAll("#tab-helper > div[id^='ugpane-']").forEach(function (x) { x.style.display = x.id === "ugpane-cache" ? "" : "none"; });
    });
    for (const t of ["how", "llama", "basalt", "sn"]) {
      await p.evaluate(() => { const m = document.getElementById("soundbar"); if (m) m.remove(); });
      await p.evaluate((t) => showCacheGuide(t), t); await p.waitForTimeout(300);
      await p.screenshot({ path: out + "/cache-" + t + "-" + tag + ".png", fullPage: true });
    }
    if (tag === "1920") {
      await p.evaluate(() => showCacheGuide("how"));
      await p.evaluate(() => document.querySelectorAll("#tab-helper > div[id^='ugpane-']").forEach(function (x) { if (x.id !== "ugpane-cache") x.innerHTML = ""; }));
      const html = await p.evaluate(() => ({
        header: document.querySelector("header").outerHTML, nav: document.querySelector("nav").outerHTML,
        tab: document.getElementById("tab-helper").outerHTML }));
      fs.writeFileSync(out + "/drawn.json", JSON.stringify(html));
    }
    await p.close();
  }
  await b.close();
})();
