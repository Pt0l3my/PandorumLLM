import re, sys
src=open(sys.argv[1]   # fleet-panel.py
         ,encoding="utf-8").read().replace("\r\n","\n").split("\n")
def rng(a,b): return "\n".join(src[a-1:b]).replace("\\\\","\\")
import json, os
from termparts import parts
TB,TN,AB,AN=parts(sys.argv[3])
PCSS=open(sys.argv[4],encoding="utf-8").read()     # the running panel's own styles
t=next(n for n,l in enumerate(src,1) if l.startswith("  .tsl { flex:0 0 auto"))
tag=rng(t,t+45)
tag=tag[:tag.rindex("}")+1]
# the models' names as the owner's menu has them: a JSON file, argv[2]; without it, neutral ones
NM=json.load(open(sys.argv[2],encoding="utf-8")) if len(sys.argv)>2 else {"a":"Gemma-4-31B-pack-A","b":"Gemma-4-31B-pack-B","c":"Gemma-4-31B-pack-C","d":"Gemma-4-31B-pack-D","q":"Qwen4-35B-A3B-pack"}
hft=rng(82967,82986)
root=rng(*[next(n for n,l in enumerate(src,1) if l.startswith("  :root { --bg:#0d0e10")),]*2) if False else ""
css=r'''
:root{--bg:#0d0e10;--card:#151619;--edge:#26282d;--txt:#ececf1;--dim:#9aa0a8;--acc:#b5f320;--ok:#3fdd78;--warn:#eab308;--err:#ef4444;--line:#2a2d34;--restglow:0 0 12px -2px rgba(0,0,0,.85);color-scheme:dark}
*{box-sizing:border-box}
body{background:var(--bg);color:var(--txt);margin:0;font:500 14px/1.55 "Plus Jakarta Sans",Inter,"Segoe UI Variable Text","Segoe UI",system-ui,sans-serif;font-feature-settings:"tnum";padding-block:22px 60px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
button{font-family:inherit;font-weight:600;word-spacing:3px}
main{max-width:960px;margin:0 auto}
.lead{max-width:65ch}
h1{font-size:20px;margin:0 0 4px}h2{font-size:16px;margin:38px 0 4px}
.lead{color:var(--dim);max-width:65ch;margin:0 0 14px}
.states{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 14px}
.states button{background:none;border:0;color:var(--dim);padding:6px 10px;cursor:pointer;font-size:13px}
.states button.on{color:var(--acc);text-shadow:0 0 10px var(--acc),0 0 22px var(--acc)}
.win{background:var(--bg);border-radius:10px;padding:18px 20px;box-shadow:0 0 16px 5px #000,0 10px 30px rgba(0,0,0,.75);max-width:680px}
.win .t{font-weight:600;font-size:15px;margin-bottom:10px}
.box{background:#0b0c0e;border-radius:10px;box-shadow:0 0 12px 2px #000;padding:10px 14px}
.hft-row{height:32px}
.hft{overflow-x:auto;padding:6px;margin:-6px}
.fold{background:none;border:0;color:var(--acc);width:20px;height:28px;padding:0;margin-left:-4px;cursor:pointer;font-size:13px;line-height:1;text-shadow:0 0 6px var(--acc);flex:0 0 auto}
.fold:focus-visible,.go:focus-visible,.states button:focus-visible{outline:2px solid var(--acc);outline-offset:2px;border-radius:4px}
.nofold{width:16px;flex:0 0 auto}
.hft-row input{accent-color:#4da3ff;width:15px;height:15px;margin:0;flex:0 0 auto}
.hft-row label{display:inline-flex;align-items:center;gap:8px;cursor:pointer}
.hft-row.sub .hft-k{font-weight:600;color:#c9d1dc}
.hft-row.offp .hft-k,.hft-row.offp .hft-v,.hft-row.offp .cnt{opacity:.45}
.cnt{color:var(--dim);font-size:12px;white-space:nowrap}
.hft .hft-row>.hft-lead+*{background:#0b0c0e}
.hft-v{min-width:74px;font-variant-numeric:tabular-nums}
.hft-v.big{color:var(--warn)}
.sum{display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin:14px 2px 0}
.sum .l{color:var(--dim)}
.warnl{color:var(--warn);margin:10px 2px 0;text-decoration:none;cursor:help}
.act{display:flex;align-items:center;gap:16px;margin-top:16px;flex-wrap:wrap}
.go{background:none;border:0;color:var(--acc);font-size:15px;padding:8px 4px;cursor:pointer;text-shadow:0 0 8px var(--acc),0 0 18px var(--acc)}
.go:hover{text-shadow:0 0 6px var(--acc),0 0 16px var(--acc),0 0 30px var(--acc)}
.go:disabled{color:var(--dim);text-shadow:none;cursor:default}
.cl{background:none;border:0;color:var(--txt);margin-left:auto;padding:8px 4px;cursor:pointer}
.seg{display:inline-flex;gap:2px}.seg button{background:none;border:0;color:var(--dim);cursor:pointer;padding:5px 8px;font-size:13px}
.seg button.on{color:var(--acc);text-shadow:0 0 10px var(--acc)}
.prog{height:6px;border-radius:3px;background:var(--edge);overflow:hidden;margin-top:12px}
.prog>span{display:block;height:100%;background:var(--acc);box-shadow:0 0 8px var(--acc)}
.said{margin-top:8px;color:var(--dim);min-height:1.5em}.said b{color:var(--ok);font-weight:600}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:18px}
.scard{background:var(--card);border-radius:12px;padding:16px;min-width:0;box-shadow:0 0 12px 1px #000}
.scard .t{font-weight:700;margin-bottom:2px}.scard .m{color:var(--dim);font-size:12px;overflow-wrap:anywhere;margin-bottom:12px}
.set{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.menu{position:relative;margin-top:8px;border-radius:10px;background:#0b0c0e;box-shadow:0 0 12px 2px #000;padding:6px}
.opt{display:flex;width:100%;gap:10px;align-items:baseline;background:none;border:0;color:var(--txt);text-align:left;padding:7px 10px;cursor:pointer;font-size:13px;border-radius:6px}
.opt .r{margin-left:auto;color:var(--dim);white-space:nowrap}
.opt .mk{color:var(--ok);font-size:12px;white-space:nowrap}.opt .df{color:var(--dim);font-size:12px;white-space:nowrap}
.opt.on{color:var(--acc);text-shadow:0 0 8px var(--acc)}.opt.on .r,.opt.on .mk,.opt.on .df{text-shadow:none}
.opt:hover:not(.on){color:#fff;text-shadow:0 0 8px rgba(255,255,255,.55)}
.opt:focus-visible{outline:2px solid var(--acc)}
.cur{color:var(--acc);font-weight:600;font-size:13px}
.mm{background:#0b0c0e;border-radius:10px;box-shadow:0 0 12px 2px #000;padding:8px;overflow-x:auto;margin:0 0 6px}
.mm .r{display:flex;align-items:baseline;white-space:nowrap;padding:6px 10px;color:var(--ok);font-size:13px;width:max-content;min-width:100%}
.mm .r.on{text-shadow:0 0 8px rgba(63,221,120,.55)}
.mm .n{font-weight:700}.mt{font-weight:600;margin:20px 0 6px}
.tsl .dr{display:inline-flex;align-items:center;height:11px;margin-left:5px;padding:0 4px;border-radius:4px;font-size:8px;line-height:1;letter-spacing:.03em;background:rgba(224,95,216,.16);color:#f08be9;text-shadow:0 0 5px rgba(224,95,216,.5)}
.ab{background:#0b0c0e;border-radius:10px;box-shadow:0 0 12px 2px #000;padding:14px 16px;display:grid;gap:10px}
.ab .row{display:flex;align-items:center;gap:6px 14px;flex-wrap:wrap}.ab .l{color:var(--dim);min-width:58px}.ab .go{padding:4px 0;min-width:52px;text-align:left}
.ab .prog{margin-top:2px}.ab .prog>span{transition:none}.ab .note{color:var(--dim);font-size:13px;min-height:1.5em}
.tb{border-radius:10px;box-shadow:0 0 12px 2px #000;overflow:hidden;margin-bottom:6px}
@media (max-width:520px){.win{padding:14px 12px}.box{padding:8px}}
@media (prefers-reduced-motion:no-preference){.prog>span{transition:width .2s linear}}
'''
html='''<title>v3.99 patch3 showcase</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>'''+hft+tag+css+'''</style>
<main>
<h1>v3.99 patch3 showcase</h1>
<p class="lead">Drawn with the panel's own styles. New: Audio Speed, to listen to. Everything below it is approved.</p>

<h2>Audio Speed</h2>
<p class="lead">The same line through today's method, the proposed one, and simply played faster or slower, which moves the pitch. Switch while it plays: the place in the line is kept. Headphones show the difference best, on s, sh and f sounds. The voices are audio.cpp's demo samples.</p>
<div class="ab" id="ab"></div>

<h2>Speed labels</h2>
<p class="lead">Right after the name: average prompt reading, average reply speed, and the drafter as a small badge inside. The Basalt figures are from this PC's logs; the GGUF ones are examples.</p>
<div id="speed"></div>

<h2>Row endings as labels</h2>
<p class="lead">Delays, speeds and the other marks at the end of a row become labels, with the checkpoint delay added. The rows are invented.</p>
<div class="mt">Proxy terminal, today</div><div class="tb" id="t0"></div>
<div class="mt">Proxy terminal, proposed</div><div class="tb" id="t1"></div>
<div class="mt">Audio terminal, today and proposed</div><div class="tb" id="t2"></div>

<h2>Viewer for sessions</h2>
<p class="lead">Every part of the file is a row with its size. Untick a row to leave it out. Text sizes are measured from the 21 Dec evening session; the picture types' split is an example.</p>
<div class="states" id="states" role="group" aria-label="State shown"></div>
<div class="win" id="win"></div>

<h2>Checkpoint pool</h2>
<p class="lead">The free number becomes a menu of the values Basalt can use for the card's model. The green mark is the best one from this PC's logs.</p>
<div class="cards" id="cards"></div>
</main>
<script>
const HFT_ROW=32,HFT_TURN=8,HFT_UNDER=27;
const K=1024,M=1048576;
function sz(b){return b>=10*M?Math.round(b/M)+" MiB":b>=M?(b/M).toFixed(1)+" MiB":b>=K?Math.round(b/K)+" KiB":b+" B";}
const PARTS=[
 {id:"req",name:"Requests and replies",cnt:"2,565",b:2341796,fixed:"always in the file: every page opens them",kids:[["Server 1","468",.37],["Server 2","748",.08],["Server 3","1,349",.55]]},
 {id:"term",name:"Proxy Terminal",cnt:"4 feeds",b:360564,kids:[["Main feed","",.45],["Spoken lines","1,145",.13],["Thinking","",.29],["Vision","",.13]]},
 {id:"jev",name:"JEV Diagnostics",cnt:"748 decisions",b:13916},
 {id:"rep",name:"Repeat Watch",cnt:"10 repeats",b:12384},
 {id:"sre",name:"Scene Reactions",cnt:"99",b:40306},
 {id:"pic",name:"Pictures",cnt:"127",b:70*M,kids:[["Locations","94",.72],["Characters","17",.15],["Scenes","16",.13]]}];
const S={on:{req:1,term:1,jev:1,rep:1,sre:1,pic:1},open:{arc:1,ses:1,pic:1},fmt:"7z",st:"before",p:0};
const HTML_B=703892,KEY="20261221-173850";
let tick=null;
function hft(R){return '<div class="hft"><div class="hft-in">'+R.map(function(x,i){let top="";if(x.lv){let j=i-1;while(j>0&&R[j].lv>x.lv)j--;
 top=";--top:"+((j-i)*HFT_ROW+(R[j].lv===x.lv?HFT_ROW/2-HFT_TURN:HFT_UNDER))+"px";}
 return '<div class="hft-row'+(x.lv?" hft-sub":"")+(x.cls||"")+'" style="--lv:'+x.lv+top+'">'+x.h+'<span class="hft-lead"></span><span class="hft-v'+(x.big?" big":"")+'">'+x.v+'</span></div>';}).join("")+'</div></div>';}
function fold(id,can){return can?'<button class="fold" data-fold="'+id+'" aria-expanded="'+!!S.open[id]+'" aria-label="'+(S.open[id]?"Fold":"Unfold")+'">'+(S.open[id]?"\\u25BE":"\\u25B8")+'</button>':'<span class="nofold"></span>';}
function draw(){
 const busy=S.st==="busy",ab=S.st==="done"?"":"~ ";
 const ses=PARTS.reduce((a,p)=>a+(S.on[p.id]?p.b:0),0),all=ses+HTML_B,R=[];
 R.push({lv:0,h:fold("arc",1)+'<span class="hft-k">PandorumLLM-viewer-'+KEY+'.'+S.fmt+'</span>',v:ab+sz(all)});
 if(S.open.arc){
  R.push({lv:1,h:fold("",0)+'<span class="hft-k">PandorumLLM-viewer.html</span><span class="cnt">the viewer</span>',v:ab+sz(HTML_B)});
  R.push({lv:1,h:fold("ses",1)+'<span class="hft-k">session-'+KEY+'.pls</span>',v:ab+sz(ses)});
  if(S.open.ses)PARTS.forEach(function(p){
   const on=S.on[p.id];
   R.push({lv:2,cls:on?"":" offp",big:p.id==="pic"&&on,h:fold(p.id,!!p.kids)+'<label title="'+(p.fixed||"")+'"><input type="checkbox" data-part="'+p.id+'"'+(on?" checked":"")+(p.fixed||busy?" disabled":"")+'><span class="hft-k">'+p.name+'</span></label><span class="cnt">'+p.cnt+'</span>',v:on?ab+sz(p.b):"left out"});
   if(p.kids&&S.open[p.id])p.kids.forEach(function(k){R.push({lv:3,cls:" sub"+(on?"":" offp"),h:fold("",0)+'<span class="hft-k">'+k[0]+'</span><span class="cnt">'+k[1]+'</span>',v:on?"~ "+sz(p.b*k[2]):""});});
  });
 }
 const said=busy?"packing session 1 of 1 - "+Math.round(2565*S.p/100).toLocaleString("en-GB")+" records":S.st==="done"?"<b>Compiled</b> - PandorumLLM-viewer-"+KEY+"."+S.fmt+", "+sz(all)+", in your browser's downloads":"";
 document.getElementById("win").innerHTML='<div class="t">Viewer for 1 session</div><div class="box">'+hft(R)+'</div>'
  +'<div class="sum"><span><span class="l">Archive</span> <span class="seg">'+["7z","zip"].map(f=>'<button data-fmt="'+f+'" class="'+(S.fmt===f?"on":"")+'" aria-pressed="'+(S.fmt===f)+'"'+(busy?" disabled":"")+'>.'+f+'</button>').join("")+'</span></span></div>'
  +'<div class="warnl" title="Folders, your Windows user name and LAN addresses are removed.">It holds this session\\u2019s prompts and replies in full.</div>'
  +'<div class="act"><button class="go" id="go"'+(busy?" disabled":"")+'>Compile Session</button><button class="cl">Close</button></div>'
  +(busy?'<div class="prog"><span style="width:'+S.p+'%"></span></div>':"")+(said?'<div class="said" role="status">'+said+'</div>':"");
 document.getElementById("states").innerHTML=[["before","Before"],["busy","Compiling"],["done","Done"]].map(s=>'<button data-st="'+s[0]+'" class="'+(S.st===s[0]?"on":"")+'">'+s[1]+'</button>').join("");
}
function run(){clearInterval(tick);S.st="busy";S.p=0;draw();tick=setInterval(function(){S.p+=4;if(S.p>=100){clearInterval(tick);S.st="done";}draw();},120);}
document.addEventListener("click",function(e){const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.fold){S.open[d.fold]=!S.open[d.fold];draw();const f=document.querySelector('[data-fold="'+d.fold+'"]');if(f)f.focus();}
 else if(d.fmt){S.fmt=d.fmt;S.st="before";draw();}
 else if(d.st){clearInterval(tick);S.st=d.st;S.p=d.st==="busy"?46:0;draw();}
 else if(b.id==="go")run();
 else if(d.card){C[d.card].on=+d.n;cards();}});
document.addEventListener("change",function(e){const p=e.target.dataset.part;if(p){S.on[p]=e.target.checked?1:0;S.st="before";draw();}});
const C=[{t:"Server 1: RTX 5090",m:"Gemma 4 31B pack, 800 MiB a checkpoint",one:800,on:2,best:2,def:4,ns:[2,3,4,5,6,7,8,9]},
 {t:"Server 3: RTX 3090",m:"Qwen4 35B-A3B pack, 63.2 MiB a checkpoint",one:63.2,on:3,best:3,def:9,ns:[2,3,4,5,6,7,8,9]}];
function cards(){document.getElementById("cards").innerHTML=C.map(function(c,i){
 return '<div class="scard"><div class="t">'+c.t+'</div><div class="m">'+c.m+'</div><div class="set"><span title="Page-locked RAM for the points a prompt can resume from. One extra block is kept for the save in progress.">Checkpoint pool</span><span class="cur">'+c.on+' checkpoints</span></div><div class="menu">'
 +c.ns.map(n=>'<button class="opt'+(n===c.on?" on":"")+'" data-card="'+i+'" data-n="'+n+'"><span>'+n+' checkpoints</span>'+(n===c.best?'<span class="mk">best here</span>':"")+(n===c.def?'<span class="df">Basalt</span>':"")+'<span class="r">'+Math.round((n+1)*c.one).toLocaleString("en-GB")+' MiB</span></button>').join("")+'</div></div>';}).join("");}
draw();cards();
const SPK={v:"v1",p:125,m:"today",buf:{},ctx:null,src:null,t0:0,off:0,on:false,busy:false};
const ABM=[["orig","Original"],["today","Today"],["new","Proposed"],["raw","Played at speed"]];
function abFile(m){return "snd/"+SPK.v+(m==="orig"||m==="raw"?"-0":"-"+SPK.p+"-"+m)+".wav";}
function abLen(m,b){return b.duration*(m==="raw"?1:abRate(m));}
function abRate(m){return m==="orig"?1:SPK.p/100;}
async function abBuf(f){if(!SPK.buf[f]){const r=await fetch(f);if(!r.ok)throw new Error(f);SPK.buf[f]=await SPK.ctx.decodeAudioData(await r.arrayBuffer());}return SPK.buf[f];}
function abPos(){return SPK.on?SPK.off+(SPK.ctx.currentTime-SPK.t0)*abRate(SPK.m):SPK.off;}
function abStop(){if(SPK.src){SPK.src.onended=null;try{SPK.src.stop();}catch(e){}SPK.src=null;}SPK.on=false;}
async function abPlay(at){const m=SPK.m;try{SPK.ctx=SPK.ctx||new (window.AudioContext||window.webkitAudioContext)();await SPK.ctx.resume();const b=await abBuf(abFile(m));if(m!==SPK.m)return;abStop();
  const o=Math.max(0,m==="raw"?at:at/abRate(m));SPK.src=SPK.ctx.createBufferSource();SPK.src.buffer=b;SPK.src.playbackRate.value=m==="raw"?abRate(m):1;SPK.src.connect(SPK.ctx.destination);SPK.off=at>=abLen(m,b)-.05?0:at;SPK.src.start(0,SPK.off?o:0);SPK.t0=SPK.ctx.currentTime;SPK.on=true;SPK.err="";
  SPK.src.onended=function(){abStop();SPK.off=0;abDraw();};}catch(e){abStop();SPK.err="The sample did not load - reload the page.";}abDraw();abTick();}
function abTick(){const p=document.querySelector("#ab .prog>span");if(p){const b=SPK.buf[abFile(SPK.m)];p.style.width=(b?Math.min(100,100*abPos()/abLen(SPK.m,b)):0)+"%";}if(SPK.on)requestAnimationFrame(abTick);}
function abSeg(k,list,cur){return '<span class="seg">'+list.map(x=>'<button data-ab="'+k+'" data-n="'+x[0]+'" class="'+(String(x[0])===String(cur)?"on":"")+'" aria-pressed="'+(String(x[0])===String(cur))+'">'+x[1]+'</button>').join("")+'</span>';}
function abDraw(){document.getElementById("ab").innerHTML='<div class="row"><span class="l">Voice</span>'+abSeg("v",[["v1","Man"],["v2","Woman"]],SPK.v)+'</div><div class="row"><span class="l">Speed</span>'+abSeg("p",[[90,"-10%"],[110,"+10%"],[125,"+25%"]],SPK.p)+'</div><div class="row"><span class="l">Method</span>'+abSeg("m",ABM,SPK.m)+'</div><div class="row"><button class="go" data-ab="play">'+(SPK.on?"Stop":"Play")+'</button></div><div class="prog"><span></span></div>'+(SPK.err?'<div class="note" role="status">'+SPK.err+'</div>':"");}
document.getElementById("ab").addEventListener("click",function(e){const b=e.target.closest("button");if(!b)return;const k=b.dataset.ab,was=SPK.on,at=abPos();
  if(k==="play"){if(was){abStop();SPK.off=0;abDraw();abTick();}else abPlay(0);return;}
  if(k==="v"){abStop();SPK.off=0;SPK.v=b.dataset.n;}else if(k==="p"){abStop();SPK.off=at;SPK.p=+b.dataset.n;}else{abStop();SPK.off=at;SPK.m=b.dataset.n;}
  abDraw();if(was)abPlay(SPK.off);const f=document.querySelector('#ab [data-ab="'+k+'"][data-n="'+b.dataset.n+'"]');if(f)f.focus();});
abDraw();
const NM=__NM__;
function tag(k,v,t){return '<span class="tsl tsl'+k+'"'+(t?' title="'+t+'"':"")+'>'+v+'</span>';}
const ROCKET=String.fromCodePoint(0x1F680);
function spd(p,d,dr){const n=v=>v.toLocaleString("en-GB")+" t/s";return tag("rt",ROCKET+"&nbsp;"+[p?n(p):"",d?n(d):""].filter(Boolean).join(", ")+(dr?'<span class="dr">'+dr+'</span>':""),"Average of the last prompts and replies on this card: prompt reading"+(d?", then reply speed":"")+(dr?", drafting with "+dr:""));}
const MENUS=[["Server 1: RTX 5090",[[NM.a,7226,94,"Lookup",["Gemma 4","dense"],1],[NM.b,7166,101,"Lookup",["Gemma 4","dense"]],[NM.c,6983,97,"Lookup",["Gemma 4","dense"]],[NM.d,0,0,"",["Gemma 4","dense"]]]],
 ["Server 3: RTX 3090",[[NM.q,5055,171,"DFlash2",["Qwen4","MoE","dflash2"],1]]],
 ["A llama.cpp card (examples)",[["Example-27B-Q4_K_M",3120,62,"MTP",["Gemma 4","dense"],1],["Example-12B-Q6_K",5480,88,"",["Mistral","dense"]],["Example-decision-4B-Q4_K_M",9400,0,"",["decision","dense"]]]]];
document.getElementById("speed").innerHTML=MENUS.map(m=>'<div class="mt">'+m[0]+'</div><div class="mm">'+m[1].map(r=>'<div class="r'+(r[5]?" on":"")+'">'+tag("arch",r[4][0])+'<span class="n" style="margin-left:7px">'+r[0]+'</span>'+(r[1]||r[2]?spd(r[1],r[2],r[3]):"")+tag("role","LLM")+r[4].slice(1).map(x=>tag(x==="MoE"?"moe":x==="dense"?"dense":"feat",x)).join("")+'</div>').join("")+'</div>').join("");
</script>
'''
SH='const PC=__PC__,TB=__TB__,TN=__TN__,AB=__AB__,AN=__AN__;function term(id,rows){const h=document.getElementById(id).attachShadow({mode:"open"});h.innerHTML="<style>"+PC+".tail{margin:0;max-height:none!important;height:auto!important;min-height:0!important;border:none!important;overflow-x:auto}.tseg{animation:none!important}.tend{vertical-align:1px;white-space:nowrap}.tend:first-child{margin-left:12px}.trec .tend{margin-left:9px}</style>"+rows;}\nconst pre=x=>\'<pre class="tail" id="tail-dashboard">\'+x+"</pre>";term("t0",pre(TB));term("t1",pre(TN));term("t2",pre(\'<div class="tl">\'+AB+\'</div><div class="tl">\'+AN+"</div>"));\n'
pc=PCSS.replace(":root",":host"); pc=re.sub(r"/\*.*?\*/","",pc,flags=re.S); pc=re.sub(r"\n\s+","\n",pc)
J=lambda x:json.dumps(x).replace("</","<\\/")
for k,v in (("PC",pc),("TB",TB),("TN",TN),("AB",AB),("AN",AN)): SH=SH.replace("__%s__"%k,J(v))
html=html.replace("</script>\n",SH+"</script>\n").replace("__NM__",json.dumps(NM))
open("index.html","w",encoding="utf-8").write(html)
print(len(html))
