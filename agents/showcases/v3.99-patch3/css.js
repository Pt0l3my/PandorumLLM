const { chromium } = require("/opt/npm-tools/node_modules/playwright"); const fs=require("fs");
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
await p.goto("http://127.0.0.1:50607/");await p.waitForTimeout(3500);
const o=await p.evaluate(()=>{const c=Array.from(document.querySelectorAll("#dpane-term pre, #dpane-term .tail, #dpane-term [id*=dash]")).slice(0,9).map(x=>x.tagName+"#"+x.id+"."+x.className+" < "+x.parentElement.className+"#"+x.parentElement.id);
 const css=Array.from(document.querySelectorAll("style")).map(s=>s.textContent).join("\n");return {c,css};});
console.log(o.c.join("\n"),o.css.length);fs.writeFileSync("panel.css",o.css);await b.close();})();
