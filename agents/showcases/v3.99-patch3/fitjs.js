// fit.py's planned cuts in JavaScript, sample for sample (checked in node), for the showcase alone
const CT={HZ:4000,G:16,W:48,L0:.0025,L1:.030,ST:3,GRID:.010,BEAM:.6,SLACK:.120};
function ctPlan(x,sr,pct){const r=pct/100,dec=Math.max(1,rhe(sr/CT.HZ)),m=Math.floor(x.length/dec),G=CT.G,W=CT.W,nb=Math.floor(m/G),sg=r>1?1:-1,N=nb-Math.floor(W/G);if(N<8)return [[],dec];
 const low=new Float64Array(m);for(let i=0;i<m;i++){let s=0;for(let j=0;j<dec;j++)s+=x[i*dec+j];low[i]=s;}
 const ce=new Float64Array(m+1);for(let i=0;i<m;i++)ce[i+1]=ce[i]+low[i]*low[i];const nE=m+1-W,E=new Float64Array(nE);for(let i=0;i<nE;i++)E[i]=ce[i+W]-ce[i];
 const EP=[];for(let i=0;i<N;i++)EP.push(E[i*G]);const loud=EP.slice().sort((a,b)=>a-b)[Math.trunc(N*.98)]+1,h=G*dec,L=[];
 for(let q=0;q<2;q++){const l=[];for(let b=0;b<nb;b++){let s=0,c=0;for(let i=b*h;i<(b+1)*h;i++){if(q&&i+1>=x.length)break;const v=q?x[i+1]-x[i]:x[i];s+=v*v;c++;}l.push(10*Math.log10(s/h+1));}
  const top=l.slice().sort((a,b)=>a-b)[Math.trunc(nb*.95)]-45,o=l.map(v=>v>top?v:top);for(let i=0;i<12;i++)o.push(top);L.push(o);}
 const t0=Math.trunc(CT.L0*sr/dec),t1=Math.trunc(CT.L1*sr/dec),n4=Math.floor((t1-t0+4)/4),opts=[];for(let i=0;i<N;i++)opts.push([]);
 for(let q=0;q<4;q++){const bf=new Float64Array(N).fill(-9),bt=new Int32Array(N);
  for(let t=t0+q*n4;t<Math.min(t1+1,t0+(q+1)*n4);t+=CT.ST){let k,off=0;if(sg>0)k=Math.min(N,Math.floor((m-W-t)/G));else{off=Math.ceil(t/G);k=N-off;}if(k<1)break;
   const at=sg>0?0:off*G,bs=[];for(let b=0;b<k+2;b++){let s=0;for(let i=at+b*G;i<at+(b+1)*G;i++)s+=low[i]*low[i+sg*t];bs.push(s);}
   for(let i=0;i<k;i++){const num=bs[i]+bs[i+1]+bs[i+2],f=(num+num)/(EP[off+i]+E[(off+i)*G+sg*t]+1);if(f>bf[off+i]||(f===bf[off+i]&&t>bt[off+i])){bf[off+i]=f;bt[off+i]=t;}}}
  for(let i=0;i<N;i++){const t=bt[i],f=bf[i];if(!t)continue;const b=i*G+sg*t;if(b<0||b+W>m)continue;const ea=EP[i],eb=E[b],lv=Math.max(ea,eb)/loud,j=Math.floor(b/G),lo=Math.min(i,j),up=Math.max(i,j);let pen=0;
   for(const l of L){let a=l[i+1],y=l[j+1];if(a>y){const z=a;a=y;y=z;}let mx=-Infinity,mn=Infinity;for(let z=lo;z<up+4&&z<l.length;z++){mx=Math.max(mx,l[z]);mn=Math.min(mn,l[z]);}const p=mx-y-3,c=a-mn-6;if(p>0)pen+=p;if(c>0)pen+=.5*c;}
   opts[i].push([Math.pow(Math.max(0,1-f),.6)*(Math.sqrt(lv)+.002)+.35*Math.abs(Math.sqrt(ea/loud)-Math.sqrt(eb/loud))+.02*pen+.004,t]);}}
 const due=Math.abs(1-1/r);for(const beam of [CT.BEAM,6*CT.BEAM,1e9]){const c=ctWay(opts,N,m,sr/dec,due,sg,beam);if(c)return [c.map(z=>[z[0]*h,z[1]*dec]),dec];}return [[],dec];}
function ctWay(opts,N,m,hz,due,sg,beam){const G=CT.G,W=CT.W,slack=CT.SLACK*hz,Q=CT.GRID*hz,at=new Array(N+1).fill(null);at[0]=new Map([[0,[0,0,null,null]]]);
 for(let i=0;i<N;i++){const cur=at[i];at[i]=null;if(!cur||!cur.size)continue;let mn=Infinity;cur.forEach(v=>{if(v[0]<mn)mn=v[0];});const lim=mn+beam,w1=(i+1)*G*due;if(!at[i+1])at[i+1]=new Map();const nx=at[i+1];
  const op=opts[i].filter(o=>o[0]<.75*beam).map(o=>[o[0],o[1],Math.min(N,Math.ceil((i*G+(sg>0?o[1]:0)+W)/G))]);
  cur.forEach(function(v,k){const co=v[0],R=v[1];if(co>lim)return;const d1=R-w1;if(d1>=-slack&&d1<=slack){const o=nx.get(k);if(!o||co<o[0])nx.set(k,[co,R,v,null]);}
   for(const c of op){const R2=R+c[1],d=R2-c[2]*G*due;if(d>slack||d<-slack)continue;const c2=co+c[0];if(!at[c[2]])at[c[2]]=new Map();const tb=at[c[2]],k2=Math.trunc(R2/Q),o=tb.get(k2);if(!o||c2<o[0])tb.set(k2,[c2,R2,v,[i,c[1]]]);}});}
 const end=at[N];if(!end||!end.size)return null;let v=null,bv=Infinity;end.forEach(e=>{const s=e[0]+Math.abs(e[1]-m*due)/hz*4;if(s<bv){bv=s;v=e;}});const cuts=[];while(v[2]){if(v[3])cuts.push(v[3]);v=v[2];}return cuts.reverse();}
function ctFit(x,sr,pct,map){const n=x.length,pl=ctPlan(x,sr,pct),cuts=pl[0],dec=pl[1],w=CT.W*dec,sg=pct>100?1:-1,fs=new Float64Array(n+1);for(let i=0;i<n;i++)fs[i+1]=fs[i]+x[i]*x[i];const o=[];let pos=0;map.push([0,0]);
 for(const cu of cuts){const a=Math.max(cu[0],pos),t=cu[1];if(a+w>n)break;const ea=fs[a+w]-fs[a];let rho=-2,b=-1;for(let tt=Math.max(1,t-CT.ST*dec);tt<=t+CT.ST*dec;tt++){const p=a+sg*tt;if(p<0||p+w>n)continue;const eb=fs[p+w]-fs[p];let s=1;if(ea&&eb){s=0;for(let i=0;i<w;i++)s+=x[a+i]*x[p+i];s/=Math.sqrt(ea*eb);}if(s>rho){rho=s;b=p;}}
  if(b<0)continue;rho=Math.max(0,Math.min(1,rho));spCopy(x,pos,a,o);map.push([a,o.length]);spJoin(x,a,b,w,rho,o);pos=b+w;if(sg>0)map.push([pos,o.length]);}
 spCopy(x,pos,n,o);map.push([n,o.length]);return Int16Array.from(o);}
