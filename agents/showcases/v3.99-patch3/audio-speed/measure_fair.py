# each frame of the result against the original's best-matching frame near its place: how far its spectrum is (all, highs), how much
# of its clean voicing it lost, weighted by loudness - and the share of clearly spoilt frames
import numpy as np
from scipy.signal import stft
from meas import rd
def spec(a,sr):
    n=int(.032*sr)//2*2; h=int(.008*sr); f,t,Z=stft(a,sr,nperseg=n,noverlap=n-h); return f,20*np.log10(np.abs(Z)+3),h
def voi(a,sr,h,nf):
    w=int(.032*sr); win=np.hanning(w); wn=np.correlate(win,win,"full")[w-1:]; wn/=wn[0]; b=np.concatenate([np.zeros(w//2),a,np.zeros(w)]); lo,hi=int(sr/350),int(sr/75); out=np.zeros(nf)
    for k in range(nf):
        s=b[k*h:k*h+w]
        if len(s)<w: break
        F=np.fft.rfft(s*win,4*w); r=np.fft.irfft(np.abs(F)**2)[:w]
        if r[0]>1: out[k]=max(0,(r[lo:hi]/r[0]/np.maximum(wn[lo:hi],.05)).max())
    return np.clip(out,0,1)
def fair(o,s,sr,f,D=.20,cache={}):
    key=id(o)
    if key not in cache: fo,A,h=spec(o,sr); cache[key]=(o,fo,A,h,voi(o,sr,h,A.shape[1]))
    _,fo,A,h,va=cache[key]; _,B,_=spec(s,sr); vb=voi(s,sr,h,B.shape[1]); mel=np.unique(np.round(np.geomspace(3,len(fo)-1,48)).astype(int)); A2=A[mel];B2=B[mel]; hs=fo[mel]>3000
    lv=(10**(A/10)).sum(0); lo=np.percentile(lv,95); k=int(D*sr/h); W=[];d=[];dh=[];dv=[]
    p=None
    for j in range(B.shape[1]):
        c=int(j*f); a=max(0,c-k); b=min(A.shape[1],c+k+1)
        if a>=b: break
        e=np.sqrt(((A2[:,a:b]-B2[:,j:j+1])**2).mean(0))
        if p is not None: e=e+.02*np.minimum(np.abs(np.arange(a,b)-(p+f)),40)
        q=a+int(e.argmin()); p=q
        if lv[q]<lo*1e-3: continue
        W.append((lv[q]/lo)**.3); d.append(np.sqrt(((A2[:,q]-B2[:,j])**2).mean())); dh.append(np.sqrt(((A2[hs,q]-B2[hs,j])**2).mean())); dv.append(max(0,va[max(0,q-1):q+2].min()-vb[j]) if va[q]>.75 else 0)
    W=np.array(W);W/=W.sum(); d,dh,dv=map(np.array,(d,dh,dv))
    return [float(W@d),float(W@dh),100*float(W@dv),100*float(W@(d>3.5)),100*float(W@(dv>.10))]
NAMES=("spec","highs","voice","spoilt%","rough%","lost","lost%")
def lost(o,s,sr,f,D=.20):
    "the other way round: every moment of the original looked for in the result - what is missing, transients counted most"
    fo,A,h=spec(o,sr); _,B,_=spec(s,sr); mel=np.unique(np.round(np.geomspace(3,len(fo)-1,48)).astype(int)); A2=A[mel];B2=B[mel]; lv=(10**(A/10)).sum(0); lo=np.percentile(lv,95); k=int(D*sr/h); W=[];d=[]
    fl=np.concatenate([[0],np.sqrt((np.diff(A2,axis=1)**2).mean(0))])
    for i in range(A.shape[1]):
        if lv[i]<lo*1e-3: continue
        c=int(i/f); a=max(0,c-k); b=min(B.shape[1],c+k+1)
        if a>=b: continue
        d.append(np.sqrt(((B2[:,a:b]-A2[:,i:i+1])**2).mean(0)).min()); W.append((lv[i]/lo)**.3*(1+fl[i]/3))
    W=np.array(W);W/=W.sum();d=np.array(d); return [float(W@d),100*float(W@(d>4.5))]
if __name__=="__main__":
    import subprocess
    from cut import old; from speed import wav_speed,wav_in,wav_out; from plan import stretch2; from q import ff
    V=[]
    for n in ("in_b","in_woman3","p_man2","q_sp"): b=open(n+".wav","rb").read(); V.append((n,b)+rd(b))
    def sc(fn,pct): return " ".join("%s %5.2f"%z for z in zip(NAMES,np.mean([(lambda s:fair(o,s,sr,pct/100)+lost(o,s,sr,pct/100))(fn(n,b)) for n,b,o,sr in V],0)))
    P=lambda pct,**kw:(lambda n,b:rd(wav_out(stretch2(*wav_in(b),pct,**kw),24000))[0])
    for pct in (125,):
        print(pct,"today     ",sc(lambda n,b:rd(old(b,pct))[0],pct),flush=True); print(pct,"new       ",sc(lambda n,b:rd(wav_speed(b,pct))[0],pct),flush=True)
    for kw in (dict(keep=0),dict(),dict(keep=.05),dict(D=.15),dict(D=.15,TMAX=.04,keep=0),dict(D=.15,TMAX=.04),dict(D=.15,TMAX=.04,keep=.05),dict(D=.15,TMAX=.03,pw=.6),dict(D=.15,TMAX=.03,pw=.6,W=.012),dict(D=.25,TMAX=.03,pw=.6),dict(D=.25,TMAX=.03,pw=.6,keep=.05)): print(125,"plan",kw,sc(P(125,**kw),125),flush=True)
