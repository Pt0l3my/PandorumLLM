// speed.py's two methods in JavaScript, sample for sample (checked in node), for the showcase alone
const SPJ={JOIN:.008,MIN:.120,EDGE:.030,KEEP:.060};
const rhe=function(x){const f=Math.floor(x),d=x-f;return d<.5?f:d>.5?f+1:f%2?f+1:f;};          // Python's round()
function spJoin(x,a,b,w,rho,o){for(let i=0;i<w;i++){const g=.5-.5*Math.cos(Math.PI*(i+.5)/w),h=1-g,v=Math.floor((x[a+i]*h+x[b+i]*g)/Math.sqrt(g*g+h*h+2*rho*g*h)+.5);o.push(v>32767?32767:v<-32768?-32768:v);}}
function spCopy(x,a,b,o){for(let i=a;i<b;i++)o.push(x[i]);}
function spPauses(x,sr){const h=Math.trunc(sr*.010),lev=[];for(let i=0;i+h<=x.length;i+=h){let s=0;for(let j=i;j<i+h;j++)s+=x[j]*x[j];lev.push(s/h);}
 if(!lev.length)return [];const o=lev.slice().sort((a,b)=>a-b),loud=o[Math.trunc(o.length*.95)],fl=o[Math.trunc(o.length*.10)];
 const thr=Math.max(9,loud*Math.pow(10,-3.8),Math.min(loud*Math.pow(10,-2.8),fl*Math.pow(10,.6))),hi=Math.max(thr,Math.min(thr*Math.pow(10,.8),loud*Math.pow(10,-2.2))),need=rhe(SPJ.MIN/.010),out=[];let a=null,last=0,un=0;
 lev.concat([hi+1]).forEach(function(v,k){if(v<=thr){if(a===null){a=k;un=0;}last=k;un++;}else if(v>hi&&a!==null){const m=last+1-a;if(m>=need&&un*2>=m)out.push([a*h,last+1===lev.length?x.length:(last+1)*h]);a=null;}});return out;}
function spPauseLen(n,v,skip){return skip?0:v>0?Math.floor(n*100/(100+v)):Math.floor(n*(100-v)/100);}
function spSetPauses(x,sr,v,skip,P,map){const n=x.length,e=Math.trunc(sr*SPJ.EDGE),w=Math.trunc(sr*SPJ.JOIN),keep=Math.trunc(sr*SPJ.KEEP),o=[];let pos=0;map.push([0,0]);
 P.forEach(function(p){const a=p[0],b=p[1],want=Math.max(keep,spPauseLen(b-a,v,skip));
  if(want===b-a||(want>b-a&&(a===0||b===n||v>=0||skip)))return;
  const lo=a+e,hi=b-e;let cut=(b-a)-want,q;
  if(cut>0){cut=Math.min(cut,hi-lo-w);if(cut<w)return;q=lo+Math.floor((hi-lo-w-cut)/2);spCopy(x,pos,q,o);map.push([q,o.length]);spJoin(x,q,q+cut,w,0,o);pos=q+cut+w;map.push([pos,o.length]);}
  else{let need=-cut;q=hi-w;spCopy(x,pos,q,o);map.push([lo,o.length-(q-lo)]);while(need>0){const back=Math.min(need,q-lo);if(back<w)break;spJoin(x,q,q-back,w,0,o);spCopy(x,q-back+w,q,o);need-=back;}pos=q;map.push([q,o.length]);}});
 spCopy(x,pos,n,o);map.push([n,o.length]);return Int16Array.from(o);}
function spStretch(x,sr,pct){const r=pct/100,n=x.length,sgn=r>1?1:-1,rate=Math.abs(r-1),dec=Math.max(1,rhe(sr/4000)),m=Math.floor(n/dec),low=new Float64Array(m);
 for(let i=0;i<m;i++){let s=0;for(let j=0;j<dec;j++)s+=x[i*dec+j];low[i]=s;}
 const wd=Math.max(8,Math.floor(Math.trunc(sr*SPJ.JOIN)/dec)),w=wd*dec;if(n<4*w)return x;
 const es=new Float64Array(m+1),fs=new Float64Array(n+1);for(let i=0;i<m;i++)es[i+1]=es[i]+low[i]*low[i];for(let i=0;i<n;i++)fs[i+1]=fs[i]+x[i]*x[i];
 let loud=0;for(let i=0;i<m-wd+1;i+=wd)loud=Math.max(loud,es[i+wd]-es[i]);loud=loud||1;
 const tmin=Math.trunc(sr*.0025/dec),tmax=Math.trunc(sr*.022/dec),head=sr*.010,lod=sr*.004,hid=sr*.026,end=n-w-dec-(sgn>0?tmax*dec:0),o=[];let pos=0,made=0;
 for(;;){const d0=sgn*(made*r-pos),q0=pos+Math.max(0,Math.trunc((lod-d0)/rate));let q1=pos+Math.max(Math.trunc(sr*.004),Math.trunc((hid-d0)/rate));if(q0>=end)break;q1=Math.min(q1,end);let bc=Infinity,bq=-1,bt=0;
  const st=Math.max(dec,Math.floor((q1-q0)/5));
  for(let q=q0;q<=q1;q+=st){const a=Math.floor(q/dec),d=d0+(q-pos)*rate;let top=Math.min(tmax,Math.trunc((d+head)/dec));if(sgn<0)top=Math.min(top,a);const ea=es[a+wd]-es[a],la=Math.sqrt(ea/loud);
   for(let t=tmin;t<=top;t++){const b=a+sgn*t,eb=es[b+wd]-es[b],lb=Math.sqrt(eb/loud);let rho=1;if(ea&&eb){let s=0;for(let i=0;i<wd;i++)s+=low[a+i]*low[b+i];rho=s/Math.sqrt(ea*eb);}
    const c=(1-rho)*(.03+Math.max(la,lb))+.5*Math.abs(la-lb)+.7*Math.abs(d-t*dec)/sr;if(c<bc){bc=c;bq=a*dec;bt=t*dec;}}}
  if(bq<0){spCopy(x,pos,q1,o);made+=q1-pos;pos=q1;continue;}
  const q=Math.max(bq,pos),ea=fs[q+w]-fs[q];let rho=-2,b=q+sgn*bt;
  for(let tt=Math.max(1,bt-dec);tt<=bt+dec;tt++){const p=q+sgn*tt;if(p<0||p+w>n)continue;const eb=fs[p+w]-fs[p];let s=1;if(ea&&eb){s=0;for(let i=0;i<w;i++)s+=x[q+i]*x[p+i];s/=Math.sqrt(ea*eb);}if(s>rho){rho=s;b=p;}}
  rho=Math.max(0,Math.min(1,rho));spCopy(x,pos,q,o);spJoin(x,q,b,w,rho,o);made+=q-pos+w;pos=b+w;}
 spCopy(x,pos,n,o);return Int16Array.from(o);}
