"""The Proxy terminal's rows for the showcase: the panel's own painter's markup (out.json of drive2.js), and the same rows with their
endings as labels."""
import json,re,html
def parts(p):
    o=json.load(open(p,encoding="utf-8")); h=o["h"]
    def lab(k,v,t): return '<span class="tsl tsl%s tend" title="%s">%s</span>'%(k,html.escape(t),v)
    WAIT="waited this long at its server beyond the server's own time"; SLOW="alone at the server, under half its usual speed"
    n=h
    n=re.sub(r'<span class="wmarks">.*?</div>',lambda m:"".join([lab("no","+%ss \u23f3"%x,WAIT) for x in re.findall(r'\u23f3</span> ([\d.]+) s',m[0])]
        +([lab("no","+0.080s \U0001F3C1","checkpoint pool off: the prompt waited for its checkpoint - not counted in the reading speed")] if "1.2 s" in m[0] else [])
        +[lab("no","%s t/s \U0001F422"%x,SLOW) for x in re.findall(r'\U0001F422</span> (\d+) tok/s',m[0])])+"</div>",n)
    n=re.sub(r'<span style="white-space:nowrap">  <span class="tg"[^>]*>\(</span>.*?([\d.]+x).*?([+-]\d+%).*?\)</span></span>',
        lambda m:'<span style="white-space:nowrap">'+lab("rt","\u26a1 "+m[1],"spoken this many times faster than it plays")+lab("rt","\u23e9 "+m[2],"the Audio Speed")+"</span>",n)
    a=o["au"]; b=re.sub(r'\u26a1 <span[^>]*>([\d.]+)</span><span[^>]*>x</span> realtime ',lambda m:lab("rt","\u26a1 "+m[1]+"x","spoken this many times faster than it plays")+" realtime ",a)
    assert n.count("tend")==9 and "tend" in b,(n.count("tend"),b[:200])
    return h,n,a,b
