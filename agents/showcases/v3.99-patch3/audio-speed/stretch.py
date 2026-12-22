import io,sys,wave,array,math
from operator import mul as _mul
from itertools import accumulate as _acc

def stretch(wav_bytes, speed_pct, W_MS=8.0, NPOS=10, DEC_HZ=6000, stats=None, TMAX=22.0, HEAD=10.0, eq=True):
    pct=int(speed_pct)
    if pct==100 or not wav_bytes: return wav_bytes
    r=max(0.5,min(2.0,pct/100.0))
    with wave.open(io.BytesIO(wav_bytes),"rb") as wr:
        nch,sw,sr,n,ct,_=wr.getparams(); raw=wr.readframes(n)
    x=array.array("h"); x.frombytes(raw)
    ch=[x] if nch==1 else [x[c::nch] for c in range(nch)]
    mono=ch[0] if nch==1 else array.array("l",map(lambda a,b:(a+b)>>1,ch[0],ch[1]))
    dec=max(1,int(round(sr/float(DEC_HZ))))
    low=list(map(sum,zip(*[mono[i::dec] for i in range(dec)])))      # summed, so nothing above the coarse rate folds in
    w=int(sr*W_MS/1000); wd=max(8,w//dec); w=wd*dec
    esum=[0]+list(_acc(map(_mul,low,low)))
    loud=(max((esum[i+wd]-esum[i] for i in range(0,len(low)-wd,wd)),default=0) or 1)
    fsum=[0]+list(_acc(map(_mul,mono,mono)))
    tmin=int(sr*0.0025/dec); tmax=int(sr*TMAX/1000/dec); head=sr*HEAD/1000.0
    out=[array.array("h") for _ in ch]
    pos=0; made=0                                   # next input sample to copy; samples written
    sgn=1 if r>1 else -1
    lo_d=sr*0.004; hi_d=sr*(0.004+TMAX/1000.0)
    while True:
        # how far the words are behind (r>1) or ahead (r<1) at input q: q was reached after made+(q-pos) samples
        d0=sgn*(made*r-pos)                      # drift now, in input samples
        rate=abs(r-1.0)                          # drift grown for a sample copied
        q0=pos+max(0,int((lo_d-d0)/rate)); q1=pos+max(int(sr*0.004),int((hi_d-d0)/rate))
        q0=max(q0,pos); 
        if sgn<0: q0=max(q0,0)
        end=n-w-(tmax*dec if sgn>0 else 0)-dec
        if q0>=end: break
        q1=min(q1,end); step=max(dec,(q1-q0)//NPOS)
        best=None
        for q in range(q0,q1+1,step):
            a=q//dec; d=d0+(q-pos)*rate
            top=min(tmax,int((d+head)/dec)); 
            if sgn<0: top=min(top,a)
            if top<tmin: continue
            ea=esum[a+wd]-esum[a]; ref=low[a:a+wd]
            lev=math.sqrt(ea/loud)
            for t in range(tmin,top+1):
                b=a+sgn*t
                eb=esum[b+wd]-esum[b]
                den=math.sqrt(ea*eb) if ea and eb else 0
                rho=sum(map(_mul,ref,low[b:b+wd]))/den if den else 1.0
                lv=math.sqrt(eb/loud)
                cost=(1.0-rho)*(0.03+max(lev,lv))+0.5*abs(lev-lv)+0.0015*abs(d-t*dec)*1000/sr/ (TMAX/10)
                if best is None or cost<best[0]: best=(cost,a*dec,t)
        if best is None: 
            # no room for a cut here: go on to the window's end
            q=q1; 
            for c in range(nch): out[c].extend(ch[c][pos:q])
            made+=q-pos; pos=q; continue
        _,q,t=best; q=max(q,pos)
        ref=mono[q:q+w]; ea=fsum[q+w]-fsum[q]; bt=t*dec; bs=-2.0
        for tt in range(max(1,t*dec-dec),t*dec+dec+1):
            b=q+sgn*tt
            if b<0 or b+w>n: continue
            eb=fsum[b+w]-fsum[b]; den=math.sqrt(ea*eb) if ea and eb else 0
            rho=sum(map(_mul,ref,mono[b:b+w]))/den if den else 1.0
            if rho>bs: bs,bt=rho,tt
        b=q+sgn*bt; rho=max(0.0,min(1.0,bs))
        for c in range(nch):
            cd=ch[c]; oc=out[c]; oc.extend(cd[pos:q]); fa=cd[q:q+w]; fb=cd[b:b+w]
            mix=[]
            for i in range(w):
                g=0.5-0.5*math.cos(math.pi*(i+0.5)/w); h=1.0-g
                k=1.0/math.sqrt(g*g+h*h+2*rho*g*h) if eq else 1.0
                v=int(round((fa[i]*h+fb[i]*g)*k)); mix.append(32767 if v>32767 else -32768 if v<-32768 else v)
            oc.extend(array.array("h",mix))
        made+=q-pos+w; pos=b+w
        if stats is not None: stats.append((q/sr,bt/sr*1000,rho))
    for c in range(nch): out[c].extend(ch[c][pos:])
    m=len(out[0]); pk=out[0]
    if nch>1:
        pk=array.array("h",bytes(2*m*nch))
        for c in range(nch): pk[c::nch]=out[c]
    buf=io.BytesIO()
    with wave.open(buf,"wb") as ww:
        ww.setnchannels(nch); ww.setsampwidth(2); ww.setframerate(sr); ww.writeframes(pk.tobytes())
    return buf.getvalue()
