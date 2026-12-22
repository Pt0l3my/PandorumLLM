# v3.99 patch3 item 15, the method taken: the cuts of a whole line planned together. Standard library only.
import array, math
from operator import mul as _mul, add as _add, truediv as _div
from itertools import accumulate as _acc, repeat as _rep
from speed import wav_in, wav_out, mono_of, set_pauses

CUT_HZ = 4000            # the rate the search runs at
CUT_STEP = 16            # a cut may start every 16 of those samples (4 ms)
CUT_JOIN = 48            # its join: 12 ms
CUT_LAG = (0.0025, 0.030)   # what one cut leaves out or says twice: one or more voice periods
CUT_LSTEP = 3            # every third lag is tried; the join itself is then placed to the sample
CUT_GRID = 0.010         # places this alike (s) are one in the planning
CUT_BEAM = 0.6           # a way this much dearer than the cheapest is dropped
CUT_SLACK = 0.120        # how far the words may run ahead of or behind their even place


def _db(v): return 10.0 * math.log10(v + 1.0)


def plan_cuts(mono, sr, pct):
    """[(place, lag)] in samples: the cuts that together take out (or say twice) what pct asks for and are heard least."""
    r = pct / 100.0; dec = max(1, int(round(sr / float(CUT_HZ)))); m = len(mono) // dec; G, W = CUT_STEP, CUT_JOIN; nb = m // G
    low = list(map(float, map(sum, zip(*[mono[i:m * dec:dec] for i in range(dec)])))); sg = 1 if r > 1 else -1
    np_ = nb - W // G
    if np_ < 8: return [], dec
    def blocks(p, at=0):                          # sums of G at a time, then of a join's length at every step
        b = [sum(p[i:i + G]) for i in range(0, len(p) - G + 1, G)]
        return list(map(_add, map(_add, b, b[1:]), b[2:]))
    sq = list(map(_mul, low, low)); ce = [0.0] + list(_acc(sq)); E = list(map(float.__sub__, ce[W:], ce))      # a join's energy at every sample
    EP = E[0:np_ * G:G]; loud = sorted(EP)[int(len(EP) * 0.98)] + 1.0
    # what lies inside a cut: the level of everything and of the highs, every 4 ms
    h = G * dec; hi = array.array("i", map(int.__sub__, mono[1:], mono)); L = []
    for s in (mono, hi):
        l = [_db(sum(map(_mul, q, q)) / h) for q in (s[i:i + h] for i in range(0, nb * h, h))]; top = sorted(l)[int(len(l) * 0.95)] - 45.0
        L.append([v if v > top else top for v in l] + [top] * 12)
    t0, t1 = int(CUT_LAG[0] * sr / dec), int(CUT_LAG[1] * sr / dec); n4 = (t1 - t0 + 4) // 4; opts = [[] for _ in range(np_)]
    for q in range(4):                            # the best-fitting lag in each quarter of the range
        best = [(-9.0, 0)] * np_
        for t in range(t0 + q * n4, min(t1 + 1, t0 + (q + 1) * n4), CUT_LSTEP):
            if sg > 0:
                k = min(np_, (m - W - t) // G); 
                if k < 1: break
                num = blocks(list(map(_mul, low[:(k + 3) * G], low[t:]))); eb = E[t:t + k * G:G]; ea = EP[:k]; off = 0
            else:
                off = -(-t // G); k = np_ - off
                if k < 1: break
                num = blocks(list(map(_mul, low[off * G:], low[off * G - t:]))); eb = E[off * G - t::G][:k]; ea = EP[off:]
            fit = map(_div, map(_add, num, num), map(_add, map(_add, ea, eb), _rep(1.0)))
            best[off:off + k] = map(max, best[off:off + k], zip(fit, _rep(t)))
        for i, (f, t) in enumerate(best):
            if not t: continue
            b = i * G + sg * t
            if b < 0 or b + W > m: continue
            ea, eb = EP[i], E[b]; lv = max(ea, eb) / loud; pen = 0.0; j = b // G; lo, up = (i, j) if i < j else (j, i)
            for l in L:
                x, y = l[i + 1], l[j + 1]; z = l[lo:up + 4]
                if x > y: x, y = y, x
                a = max(z) - y - 3.0; c = x - min(z) - 6.0
                if a > 0: pen += a
                if c > 0: pen += 0.5 * c
            opts[i].append((max(0.0, 1.0 - f) ** 0.6 * (math.sqrt(lv) + 0.002) + 0.35 * abs(math.sqrt(ea / loud) - math.sqrt(eb / loud)) + 0.02 * pen + 0.004, t))
    due = abs(1.0 - 1.0 / r)
    for beam in (CUT_BEAM, 6 * CUT_BEAM, 1e9):    # no way through at that price: dearer cuts are let in
        cuts = _way(opts, np_, m, sr / dec, due, sg, beam)
        if cuts is not None: return [(i * h, t * dec) for i, t in cuts], dec
    return [], dec


def _way(opts, last, m, hz, due, sg, beam):
    """The cheapest way through the line, its removed (or added) time kept near what is due: at each place a step on, or a
    cut. None when there is none under this beam."""
    G, W = CUT_STEP, CUT_JOIN; slack = CUT_SLACK * hz; Q = CUT_GRID * hz; at = [None] * (last + 1); at[0] = {0: (0.0, 0, None, None)}
    for i in range(last):
        cur = at[i]; at[i] = None
        if not cur: continue
        lim = min(v[0] for v in cur.values()) + beam; w1 = (i + 1) * G * due; nx = at[i + 1]
        if nx is None: nx = at[i + 1] = {}
        op = [(c, t, min(last, -(-(i * G + (t if sg > 0 else 0) + W) // G))) for c, t in opts[i] if c < 0.75 * beam]
        for k, v in cur.items():
            co, R = v[0], v[1]
            if co > lim: continue
            if -slack <= R - w1 <= slack:
                o = nx.get(k)
                if o is None or co < o[0]: nx[k] = (co, R, v, None)
            for c, t, ii in op:
                R2 = R + t; d = R2 - ii * G * due
                if d > slack or d < -slack: continue
                c2 = co + c; tb = at[ii]
                if tb is None: tb = at[ii] = {}
                k2 = int(R2 / Q); o = tb.get(k2)
                if o is None or c2 < o[0]: tb[k2] = (c2, R2, v, (i, t))
    end = at[last]
    if not end: return None
    v = min(end.values(), key=lambda v: v[0] + abs(v[1] - m * due) / hz * 4.0); cuts = []
    while v[2]:
        if v[3]: cuts.append(v[3])
        v = v[2]
    return cuts[::-1]


def fit(ch, sr, pct):
    """The line pct/100 as fast at its own pitch: copied as it is but for the planned cuts, each joined to the sample."""
    mono = mono_of(ch); n = len(mono); cuts, dec = plan_cuts(mono, sr, pct); w = CUT_JOIN * dec; sg = 1 if pct > 100 else -1
    fs = [0] + list(_acc(map(_mul, mono, mono))); out = [array.array("h") for _ in ch]; pos = 0
    fade = [0.5 - 0.5 * math.cos(math.pi * (i + 0.5) / w) for i in range(w)]
    for a, t in cuts:
        a = max(a, pos)
        if a + w > n: break
        ref = mono[a:a + w]; ea = fs[a + w] - fs[a]; rho, b = -2.0, -1
        for tt in range(max(1, t - CUT_LSTEP * dec), t + CUT_LSTEP * dec + 1):
            p = a + sg * tt
            if p < 0 or p + w > n: continue
            eb = fs[p + w] - fs[p]; s = sum(map(_mul, ref, mono[p:p + w])) / math.sqrt(ea * eb) if ea and eb else 1.0
            if s > rho: rho, b = s, p
        if b < 0: continue
        rho = max(0.0, min(1.0, rho))
        for o, c in zip(out, ch):
            o.extend(c[pos:a])
            for i, g in enumerate(fade):
                q = 1.0 - g; v = math.floor((c[a + i] * q + c[b + i] * g) / math.sqrt(g * g + q * q + 2 * rho * g * q) + 0.5)
                o.append(32767 if v > 32767 else -32768 if v < -32768 else v)
        pos = b + w
    for o, c in zip(out, ch): o.extend(c[pos:])
    return out


def wav_fit(b, audio_pct, pause_v=0, skip=False):
    import wave
    if audio_pct == 100 and not pause_v and not skip: return b
    try: got = wav_in(b)
    except (wave.Error, EOFError): got = None
    if not got: return b
    ch, sr = got
    if pause_v or skip: ch = set_pauses(ch, sr, pause_v, skip)
    if audio_pct != 100: ch = fit(ch, sr, audio_pct)
    return wav_out(ch, sr)
