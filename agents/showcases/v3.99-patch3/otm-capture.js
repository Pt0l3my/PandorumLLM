const { chromium } = require("/opt/npm-tools/node_modules/playwright"); const fs=require("fs");
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:1700}});p.on("pageerror",e=>console.log("ERR",String(e).slice(0,300)));
await p.goto("http://127.0.0.1:50607/");await p.waitForTimeout(3500);await p.getByText("Maybe later").click().catch(()=>{});await p.waitForTimeout(400);
const net=await (async()=>{await p.evaluate(()=>showTab("network"));await p.waitForTimeout(2200);
 return p.evaluate(()=>{const f=t=>{const e=[...document.querySelectorAll("*")].filter(x=>x.children.length===0&&x.textContent.trim()===t&&x.offsetParent)[0];let q=e;const ch=[];while(q&&ch.length<7){ch.push(q.tagName+"."+q.className);q=q.parentElement;}return ch;};
  const d=[...document.querySelectorAll('[data-prov="otm"],[data-pid="otm"],[data-id="otm"]')].map(x=>x.outerHTML.slice(0,900));return {c:f("OTM"),d};});})();
console.log(JSON.stringify(net,null,1).slice(0,3500));
await p.evaluate(()=>{showTab("servers");showSsub("sre");});await p.waitForTimeout(1500);
const out=await p.evaluate(()=>{
 const S=String.fromCodePoint,L=S(0x27E6),R=S(0x27E7),OT=S(0x1F5EF,0xFE0F),HG=S(0x23F3);
 const T=["[14:31:10.92] "+OT+" OTM             [1238]    1480 /    94          tok   5120 / 168 tps     0.861 sec  "+L+"1411"+R,
  "[14:31:20.44] "+S(0x1F4AC)+" Dialogue        [1236]   13820 /   104          tok   6190 /  96 tps     3.240 sec  "+L+"1412"+R];
 const d=document.createElement("pre");d.className="tail";document.body.appendChild(d);let term="";try{paintProxy(d,T.join("\n"),"","");term=d.innerHTML;}catch(x){term="ERR "+x;}d.remove();
 const sl=(id,label,lo,hi,step,val,shown,tip,names)=>ttsTitle(label,tip)+'<div class="row tanimrow" style="gap:10px"><span class="tanimrng"><input id="'+id+'" type="range" min="'+lo+'" max="'+hi+'" step="'+step+'" value="'+val+'" aria-label="'+label+'"></span><b class="tanimval" id="v-'+id+'">'+shown+'</b></div>';
 const sel=(id,o,cur,w)=>'<div class="row" style="flex-wrap:nowrap"><select class="txt" id="'+id+'" style="width:'+w+'px;min-width:0">'+o.map(x=>'<option value="'+x[0]+'"'+(x[0]===cur?" selected":"")+'>'+x[1]+'</option>').join("")+'</select></div>';
 const ed=(t,k,tip)=>ttsTitle(t,tip)+'<div class="row" style="flex-wrap:nowrap"><button class="stop" data-ed="'+k+'">Edit</button></div>';
 const row=(x,mt)=>'<div class="row" style="gap:16px 22px;align-items:flex-start;flex-wrap:wrap;justify-content:flex-start'+(mt?";margin-top:16px":"")+'">'+x+'</div>';
 const chip=(t,on)=>'<button class="chip" data-into="'+t+'" aria-pressed="'+on+'" style="cursor:pointer;background:none;color:'+(on?"var(--ok)":"var(--dim)")+';border:1px solid '+(on?"var(--ok)":"var(--edge)")+'">'+t+'</button>';
 let h='<div class="card">'+row(
   srxCell(ttsTitle("On Their Mind","A model reads what is going on with a character themselves - body, needs, feelings, goals - whenever one of these changes, and decides whether they would speak of it. Their next line is given it, as a block in their Dialogue prompt. Off: every request passes as SkyrimNet wrote it. This is also OTM's power button in Live Network.")+sel("otm-on",[["on","On"],["off","Off"]],"on",200),"0 0 210px")
  +srxCell(ed("Reader Prompt","rp","What the reader is asked. Leave it empty for the built-in wording."),"0 0 150px")
  +srxCell(ed("Mind Block","mb","The block a character's matter is written into before it goes into the prompt. {matter}, {mind} and {asked} are filled in."),"0 0 150px")
  +srxCell(ttsTitle("Given To","Which providers' dialogue prompts carry a character's matter. In Combat only what endangers someone is given.")+'<div class="row" style="flex-wrap:nowrap;gap:8px">'+chip("Dialogue",true)+chip("Combat",true)+'</div>',"0 0 170px")
  +srxCell(ttsTitle("Server","Set by wiring OTM to a server in Live Network - drag its box onto the one you want. Thinking, priority and the sampler values are on its provider card there.")+'<div class="row" style="flex-wrap:nowrap"><span class="chip" style="color:var(--ok)">Server 3 &middot; 1238</span></div>',"0 0 150px"))
  +row(
   srxCell(sl("otm-open","Openness",1,3,1,2,"Natural","How much of themselves a character shares. Reserved: needs, and what you asked them to tell. Natural: also what they would say aloud by their own nature. Open: also what they would only let show."),"0 1 300px")
  +srxCell(sl("otm-again","Same Matter Again After",15,240,15,60,"1 h","How long a matter stays told when nothing about it has changed. One that gets worse comes back at once."),"0 1 300px")
  +srxCell(sl("otm-feel","Feelings At Most Every",15,240,15,60,"1 h","Feelings, worries and wishes, for one character. Needs and what you asked for do not wait."),"0 1 300px")
  +srxCell(sl("otm-quiet","Quiet Reading",0,60,5,20,"20 min","In a quiet stretch a character is read again after this long, though nothing has changed. Off: only a change starts a reading."),"0 1 300px")
  +srxCell(sl("otm-hist","Chat History",0,100,1,15,"15","How many of the latest turns the reader is given beside the character's own parts."),"0 1 300px")
  +srxCell(sl("otm-time","Timeout",0,600,10,0,"auto","Seconds OTM waits for its server before a character goes unread this time. Auto is 60 s, or 300 s while it thinks."),"0 1 300px"),1)
  +'<div class="hint" id="otm-status" style="margin-top:16px;width:auto;display:flex;gap:10px;align-items:center;flex-wrap:wrap"></div></div>';
 h+='<div class="card">'+row(
   srxCell(ttsTitle("Speaks First","When a matter is given, SkyrimNet's next 'who speaks next' decision is told that this character has something to say, so they can begin by themselves. The decision model still chooses. Off: they say it when it is their turn.")+sel("otm-first",[["on","On"],["off","Off"]],"on",200),"0 0 210px")
  +srxCell(ttsTitle("For","Asked For: what you asked them to tell. Worsening Needs: also a need that has become worse since they last spoke of it.")+sel("otm-for",[["both","Asked For, Worsening Needs"],["asked","Asked For"]],"both",250),"0 0 260px")
  +srxCell(ed("The Hint","hint","What the decision is told, added to its own instructions. {matter} and {name} are filled in. Leave it empty for the built-in wording."),"0 0 130px"))
  +'<div class="hint" id="otm-firsts" style="margin-top:14px;width:auto"></div></div>';
 // the Request card: the panel's own, with OTM's words
 SRX.page="settings";
 const TX=["# Setting","A road in the Rift.","## Current Location","The Rift, near Ivarstead","## Current Time","Evening","## Nearby People","1. Serana:","## Vampire Physiology: Hunger State","[STATUS: THIRSTY]","## How You Feel","Restless, short with everyone.","## Relationships","A trusted companion.","## Recent Events","- Thirsty (was Satiated) (28 minutes ago)","","## On Your Mind","Thirst: it came back half an hour ago and is sharper now. Serana says that she has to feed soon.","You were asked to tell of this.","Say it now, in your own way and in few words, then go on with the talk.","","## Task","Write Serana's next line."].join("\n");
 const a=TX.indexOf("## On Your Mind"),e=TX.indexOf("\n\n## Task"),t=TX.indexOf("## Task");
 const H=(k,on,msg)=>({key:k,level:k.match(/^#+/)[0].length,line:1,on:on,msg:msg||"system"});
 SRX.data.list=[{pid:"1412",at:"2026-12-22 14:31:20",title:"Dialogue",who:"Serana",in:13820}];SRX.pid="1412";SRX.data.sessions=[{id:"S",label:"22 Dec 14:02",current:true}];SRX.session="S";SRX.running="";
 SRX.view={text:TX,at:"2026-12-22 14:31:20",who:"Serana",title:"Dialogue",anchor:"## Task",n:1,line:23,side:"before",reader:{tokens:1480,names:1},marks:{block:[a,e],anchor:[t,t+7]},heads:[H("# Setting",false),H("## Current Location",true),H("## Current Time",true),H("## Nearby People",true),H("## Vampire Physiology: Hunger State",true),H("## How You Feel",true),H("## Appearance & Physical State",true),H("## Personality & Psychology",true),H("## Relationships",true),H("## Goals & Aspirations",true),H("## Recent Events",true),H("## Worn Equipment",false),H("## Task",false,"final")]};
 let q=srxRefHtml();
 q=q.split("Scene Reactions").join("On Their Mind").replace(">Read scene<",">Read mind<").replace(/ask the reader about this request&#39;s scene, now/,"ask the reader about this request&#39;s character, now").replace("1 people named","Serana&#39;s own parts").replace("height:560px;overflow","height:520px;overflow").replace("height:560px;max-height:none","height:520px;max-height:none").replace(/ disabled title="ask/,' title="ask');
 const box=document.createElement("div");document.body.appendChild(box);box.id="otmbox";box.innerHTML=h+q;enhanceSelects(box);
 return {term,set:box.innerHTML,err:""};});
await p.waitForTimeout(300);
out.net=await p.evaluate(()=>{showTab("network");return "";});await p.waitForTimeout(1500);
out.boxes=await p.evaluate(()=>["sre","otm"].map(t=>(document.querySelector(".netbox[data-id="+t+"]")||{}).outerHTML||""));
fs.writeFileSync("otm.json",JSON.stringify(out));console.log(out.term.slice(0,500));console.log(out.set.length,out.boxes.map(x=>x.slice(0,600)));
await b.close();})();
