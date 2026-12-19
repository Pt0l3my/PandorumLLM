// Draws the TTS download dialog as patch53 draws it (ttsFilePick) and as item 18 proposes, for Drama 3's files.
const { chromium } = require("playwright");
const fs = require("fs");
const J = "Jmica/Drama-3-GGUF", S = "pentacoxian-dev/drama3-small-GGUF";
const NOW = [
  { name: "drama-3-backbone-4bit-experts-Q4_K_S.gguf", quant: "Q4_K", label: "Q4_K experts, Q4_K backbone", bytes: 23386029088, repo: J },
  { name: "drama-3-backbone-8bit-experts-Q4_K_S.gguf", quant: "Q4_K", label: "Q4_K experts, Q8_0 backbone - audio.cpp's default", bytes: 24596497888, repo: J },
  { name: "drama-3-backbone-8bit-experts-Q2_K.gguf", quant: "Q2_K", label: "Q2_K experts, Q8_0 backbone", bytes: 17053639872, repo: J },
  { name: "drama-3-backbone-8bit-experts-Q3_K_S.gguf", quant: "Q3_K", label: "Q3_K experts, Q8_0 backbone", bytes: 20325196992, repo: J },
  { name: "drama3-small-IQ3_XXS.gguf", quant: "IQ3_XXS", label: "Drama3-small", bytes: 10458000000, repo: S, here: true },
  { name: "drama-3-backbone-8bit-F32-routers-BF16-embed-head-experts-Q4_K_S.gguf", quant: "F32", label: "", bytes: 25634020064, repo: J }];
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  p.on("pageerror", e => errs.push(String(e)));
  await p.goto("http://127.0.0.1:50607/"); await p.waitForTimeout(3000);
  await p.evaluate(() => { ["pl-modal", "soundbar"].forEach(function (i) { const m = document.getElementById(i); if (m) m.remove(); }); });
  await p.addScriptTag({ content: fs.readFileSync("dlrows58.js", "utf8") });
  const out = await p.evaluate((A) => {
    __dlInject();
    // as patch53 draws it: its own ttsFilePick, its own list order
    ttsFilePick({ files: A.NOW, pick: "drama-3-backbone-8bit-experts-Q4_K_S.gguf", pack: "Drama 3", kind: "TTS", repo: A.J,
                  sources: ["https://huggingface.co/" + A.J, "https://huggingface.co/" + A.S] });
    const now = document.querySelector("#ttsfiles > div").outerHTML;
    document.getElementById("ttsfiles").remove();
    // as item 18 proposes: the quant read past the float (Q4_K), the missing label given
    const fixed = A.NOW.map(function (f) { return Object.assign({}, f, f.quant === "F32"
      ? { quant: "Q4_K", label: "Q4_K experts, Q8_0 backbone, F32 routers, BF16 embedding and head" } : {},
      f.label.indexOf(" - audio.cpp's default") > 0 ? { label: f.label.replace(" - audio.cpp's default", "") } : {}); });
    const prop = __dlProposed({ files: fixed, pick: "drama-3-backbone-8bit-experts-Q4_K_S.gguf", pack: "Drama 3" });
    return { now: now, prop: prop, css: Array.from(document.querySelectorAll("style")).slice(-1)[0].textContent };
  }, { NOW: NOW, J: J, S: S });
  fs.writeFileSync("shots/dl.json", JSON.stringify(out));
  await p.evaluate((o) => {
    document.body.innerHTML = '<div id="dlhost" style="display:flex;gap:28px;padding:24px;align-items:flex-start;background:#04060a">'
      + '<div style="flex:1">' + o.now + '</div><div style="flex:1">' + o.prop + '</div></div>';
  }, out);
  await p.waitForTimeout(400);
  await (await p.$("#dlhost")).screenshot({ path: "shots/dl-both.png" });
  console.log("errors:", errs.slice(0, 5));
  await b.close();
})();
