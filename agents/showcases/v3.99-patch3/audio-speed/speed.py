# The sketch of v3.99 patch3 items 15 and 16: Audio Speed (stretch) and Pause Speed (set_pauses). Standard library only.
import io, sys, wave, array, math
from operator import mul as _mul
from itertools import accumulate as _acc

JOIN_S = 0.008          # a join's length
PAUSE_MIN_S = 0.120     # a quiet stretch from this long on is a pause: a stop inside a word ("p", "t", "k") is shorter
PAUSE_EDGE_S = 0.030    # left as it is at both ends of a pause: the end of one word, the soft start of the next
PAUSE_KEEP_S = 0.060    # a pause is never made shorter than this, skipped or not: its two ends


def wav_in(b):
    with wave.open(io.BytesIO(b), "rb") as w:
        nch, sw, sr, n, ct, _ = w.getparams()
        if sw != 2 or ct != "NONE" or nch not in (1, 2) or sr < 8000 or n <= 0:
            return None
        x = array.array("h"); x.frombytes(w.readframes(n))
    if sys.byteorder != "little": x.byteswap()
    return [x] if nch == 1 else [x[0::2], x[1::2]], sr


def wav_out(ch, sr):
    n = len(ch[0]); x = ch[0]
    if len(ch) > 1:
        x = array.array("h", bytes(4 * n)); x[0::2], x[1::2] = ch
    if sys.byteorder != "little": x = array.array("h", x); x.byteswap()
    b = io.BytesIO()
    with wave.open(b, "wb") as w:
        w.setnchannels(len(ch)); w.setsampwidth(2); w.setframerate(sr); w.writeframes(x.tobytes())
    return b.getvalue()


def mono_of(ch):
    return ch[0] if len(ch) == 1 else array.array("h", [(a + b) >> 1 for a, b in zip(*ch)])


def join(fa, fb, rho):
    """fa fading into fb, the level kept by how alike they are (rho, 0 to 1)."""
    w = len(fa); out = array.array("h", bytes(2 * w))
    for i in range(w):
        g = 0.5 - 0.5 * math.cos(math.pi * (i + 0.5) / w); h = 1.0 - g
        v = math.floor((fa[i] * h + fb[i] * g) / math.sqrt(g * g + h * h + 2 * rho * g * h) + 0.5)
        out[i] = 32767 if v > 32767 else -32768 if v < -32768 else v
    return out


def pauses(mono, sr):
    """[(start, end)] in samples: the stretches near the line's own silence. The limit sits 6 dB over the line's quietest
    tenth, never under 38 dB nor over 28 dB below its loud parts - so a clone of a noisy sample has pauses too. A pause goes
    on through a short rustle up to 8 dB over the limit, while at least half of it is under; it begins and ends under it."""
    h = int(sr * 0.010); lev = []
    for i in range(0, len(mono) - h + 1, h):
        s = mono[i:i + h]; lev.append(sum(map(_mul, s, s)) / h)
    if not lev: return []
    o = sorted(lev); loud, floor = o[int(len(o) * 0.95)], o[int(len(o) * 0.10)]
    thr = max(9.0, loud * 10 ** -3.8, min(loud * 10 ** -2.8, floor * 10 ** 0.6)); hi = max(thr, min(thr * 10 ** 0.8, loud * 10 ** -2.2))
    need = int(round(PAUSE_MIN_S / 0.010)); out = []; a = None; last = under = 0
    for k, v in enumerate(lev + [hi + 1]):
        if v <= thr:
            if a is None: a, under = k, 0
            last = k; under += 1
        elif v > hi and a is not None:
            m = last + 1 - a
            if m >= need and under * 2 >= m: out.append((a * h, len(mono) if last + 1 == len(lev) else (last + 1) * h))
            a = None
    return out


def pause_len(n, v, skip=False):
    """How long a pause of n samples becomes at Pause Speed v: +100 half, +500 a sixth, -50 half as long again, -100 twice."""
    return 0 if skip else n * 100 // (100 + v) if v > 0 else n * (100 - v) // 100


def set_pauses(ch, sr, v, skip=False, seen=None):
    """Each pause at Pause Speed v (-100 to 500), or skipped; every other sample stays as it is. The silence before and after the line is
    shortened too, never lengthened: that would only delay it."""
    mono = mono_of(ch); n = len(mono); e = int(sr * PAUSE_EDGE_S); w = int(sr * JOIN_S); keep = int(sr * PAUSE_KEEP_S)
    out = [array.array("h") for _ in ch]; pos = 0
    for a, b in pauses(mono, sr):
        if seen is not None: seen.append((a / sr, b / sr))
        want = max(keep, pause_len(b - a, v, skip))
        if want == b - a or (want > b - a and (a == 0 or b == n or v >= 0 or skip)): continue
        lo, hi = a + e, b - e; cut = (b - a) - want
        if cut > 0:
            cut = min(cut, hi - lo - w)
            if cut < w: continue
            q = lo + (hi - lo - w - cut) // 2
            for o, c in zip(out, ch): o.extend(c[pos:q]); o.extend(join(c[q:q + w], c[q + cut:q + cut + w], 0.0))
            pos = q + cut + w
        else:
            need = -cut; q = hi - w
            for o, c in zip(out, ch): o.extend(c[pos:q])
            while need > 0:                       # its own quiet once more, joined on
                back = min(need, q - lo)
                if back < w: break
                for o, c in zip(out, ch):
                    o.extend(join(c[q:q + w], c[q - back:q - back + w], 0.0)); o.extend(c[q - back + w:q])
                need -= back
            pos = q
    for o, c in zip(out, ch): o.extend(c[pos:])
    return out


def stretch(ch, sr, pct):
    """The line pct/100 as fast at its own pitch: copied as it is but for short joins, where whole voice periods are left out
    or said twice, at the places that fit best."""
    r = pct / 100.0; n = len(ch[0]); mono = mono_of(ch); sgn = 1 if r > 1 else -1; rate = abs(r - 1.0)
    dec = max(1, int(round(sr / 4000.0)))
    low = list(map(sum, zip(*[mono[i::dec] for i in range(dec)])))
    wd = max(8, int(sr * JOIN_S) // dec); w = wd * dec
    if n < 4 * w: return ch
    es = [0] + list(_acc(map(_mul, low, low))); fs = [0] + list(_acc(map(_mul, mono, mono)))
    loud = max(es[i + wd] - es[i] for i in range(0, len(low) - wd + 1, wd)) or 1
    tmin, tmax = int(sr * 0.0025 / dec), int(sr * 0.022 / dec)
    head = sr * 0.010; lo_d = sr * 0.004; hi_d = sr * 0.026
    end = n - w - dec - (tmax * dec if sgn > 0 else 0)
    out = [array.array("h") for _ in ch]; pos = made = 0
    while True:
        d0 = sgn * (made * r - pos)               # how far the words are from their place, in the line's samples
        q0 = pos + max(0, int((lo_d - d0) / rate)); q1 = pos + max(int(sr * 0.004), int((hi_d - d0) / rate))
        if q0 >= end: break
        q1 = min(q1, end); best = None
        for q in range(q0, q1 + 1, max(dec, (q1 - q0) // 5)):
            a = q // dec; d = d0 + (q - pos) * rate; top = min(tmax, int((d + head) / dec))
            if sgn < 0: top = min(top, a)
            ea = es[a + wd] - es[a]; ref = low[a:a + wd]; la = math.sqrt(ea / loud)
            for t in range(tmin, top + 1):
                b = a + sgn * t; eb = es[b + wd] - es[b]; lb = math.sqrt(eb / loud)
                rho = sum(map(_mul, ref, low[b:b + wd])) / math.sqrt(ea * eb) if ea and eb else 1.0
                cost = (1.0 - rho) * (0.03 + max(la, lb)) + 0.5 * abs(la - lb) + 0.7 * abs(d - t * dec) / sr
                if best is None or cost < best[0]: best = (cost, a * dec, t * dec)
        if best is None:                          # no room for a join yet
            for o, c in zip(out, ch): o.extend(c[pos:q1])
            made += q1 - pos; pos = q1
            continue
        q, t = max(best[1], pos), best[2]; ref = mono[q:q + w]; ea = fs[q + w] - fs[q]; rho, b = -2.0, q + sgn * t
        for tt in range(max(1, t - dec), t + dec + 1):
            p = q + sgn * tt
            if p < 0 or p + w > n: continue
            eb = fs[p + w] - fs[p]; s = sum(map(_mul, ref, mono[p:p + w])) / math.sqrt(ea * eb) if ea and eb else 1.0
            if s > rho: rho, b = s, p
        rho = max(0.0, min(1.0, rho))
        for o, c in zip(out, ch): o.extend(c[pos:q]); o.extend(join(c[q:q + w], c[b:b + w], rho))
        made += q - pos + w; pos = b + w
    for o, c in zip(out, ch): o.extend(c[pos:])
    return out


def wav_speed(wav_bytes, audio_pct, pause_v=0, skip=False, seen=None):
    """A spoken line at Audio Speed and Pause Speed: its pauses first, then the whole. Unchanged when both are off."""
    if audio_pct == 100 and not pause_v and not skip: return wav_bytes
    try: got = wav_in(wav_bytes)
    except (wave.Error, EOFError): got = None
    if not got: return wav_bytes
    ch, sr = got
    if pause_v or skip: ch = set_pauses(ch, sr, pause_v, skip, seen)
    if audio_pct != 100: ch = stretch(ch, sr, audio_pct)
    return wav_out(ch, sr)
