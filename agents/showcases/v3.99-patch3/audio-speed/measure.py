import sys,io,wave,time,numpy as np
from scipy.signal import stft
def rd(b):
    w=wave.open(io.BytesIO(b)); a=np.frombuffer(w.readframes(w.getnframes()),"<i2").astype(float).reshape(-1,w.getnchannels())[:,0]; return a,w.getframerate()
def ltas(a,sr):
    f,t,Z=stft(a,sr,nperseg=1024,noverlap=768); return f,np.abs(Z)**2
BANDS=((100,1000),(1000,3000),(3000,6000),(6000,9000),(9000,12000))
def bands(a,sr):
    f,P=ltas(a,sr); return [10*np.log10(P[(f>=lo)&(f<hi)].sum(0).mean()+1e-9) if hi<=sr/2+1 else None for lo,hi in BANDS]
def lsd(o,s,sr,factor):
    "log-spectral distance against the original's frame at the same place in the words, best of +-15 ms; speech frames only"
    f,A=ltas(o,sr); f,B=ltas(s,sr); hop=256; la=10*np.log10(A+1e2); lb=10*np.log10(B+1e2)
    e=A.sum(0); thr=np.percentile(e,95)*1e-4; k=int(0.015*sr/hop)+1; r=[];hi=[]
    sel=(f>100)&(f<min(sr/2,12000)); hs=(f>3000)&(f<min(sr/2,12000))
    for j in range(lb.shape[1]):
        c=int(round(j*factor)); lo=max(0,c-k); up=min(la.shape[1],c+k+1)
        if lo>=up or e[min(c,len(e)-1)]<thr: continue
        d=np.sqrt(((la[sel,lo:up]-lb[sel,j:j+1])**2).mean(0)); q=int(d.argmin()); r.append(d[q])
        hi.append((lb[hs,j]-la[hs,lo+q]).mean())
    return float(np.mean(r)),float(np.mean(hi))
def exact(o,s):
    "share of the output that is the original's own samples, untouched (runs of 32)"
    idx={o[i:i+32].tobytes() for i in range(0,len(o)-32)}; n=0
    ch=[s[i:i+32].tobytes() in idx for i in range(0,len(s)-32,32)]; return sum(ch)/max(1,len(ch))
