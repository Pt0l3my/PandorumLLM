const { chromium } = require("/opt/npm-tools/node_modules/playwright"); const fs=require("fs");
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});const er=[];p.on("pageerror",e=>er.push(String(e)));
await p.goto("http://127.0.0.1:50607/");await p.waitForTimeout(4000);
const out=await p.evaluate(()=>{const S=String.fromCodePoint,W=S(0x3030,0xFE0F),HG=S(0x23F3),BO=S(0x26A1),FF=S(0x23E9),L=S(0x27E6),R=S(0x27E7),A=S(0x251C)+S(0x2500),E=S(0x2514)+S(0x2500),SP=S(0x1F5E3,0xFE0F);
 const T=["[20:14:05.10] "+S(0x1F4AC)+" Dialogue        [1236]   13825 /   111          tok   6204 /  94 tps     3.411 sec  ("+HG+" 1.2 s)  "+L+"101"+R,
 "[20:14:05.80]    "+A+" "+SP+" Lydia: "+W+" The road is quiet tonight. "+W+"  ("+BO+" 3.20x "+FF+" +25%)",
 "[20:14:06.90]    "+E+" "+SP+" Lydia: "+W+" We should make camp before the snow starts. "+W+"  ("+BO+" 4.42x "+FF+" +25%)",
 "[20:14:09.01] "+S(0x1F441,0xFE0F)+" Vision          [1238]    1652 /   107          tok   3082 / 400 tps     0.803 sec  ("+HG+" 2.0 s)  "+L+"102"+R,
 "[20:14:12.44] "+S(0x1F9EA)+" Meta            [1238]    3579 /    54          tok   5562 /  81 tps     1.310 sec  ("+HG+" 2.1 s) ("+S(0x1F422)+" 81 tok/s)  "+L+"103"+R];
 const d=document.createElement("pre");d.className=(document.querySelector("pre.term, .term")||{}).className||"";document.body.appendChild(d);d.id="shot";
 let h="",e="";let au="";try{paintProxy(d,T.join("\n"),"","");h=d.innerHTML;au="[20:14:05.80] "+BO+" 3.20x realtime (0.85s "+S(0x2192)+" 2.7s audio)";d.dataset.au=paintTtsMeta(au,"tts");}catch(x){e=String(x&&x.stack||x).slice(0,400);}
 return {h,e,au:d.dataset.au||"",marks:(state&&state.watchMarks||[]).length,cls:d.className,ids:Array.from(document.querySelectorAll("[id*=term]")).slice(0,12).map(x=>x.id+"."+x.className)};});
fs.writeFileSync("out.json",JSON.stringify(out));console.log(out.e,out.marks,out.cls,out.h.length,out.ids.join(" | "),er.slice(0,3));await b.close();})();
