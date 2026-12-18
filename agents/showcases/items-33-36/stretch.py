"""A WAV's speech made faster or slower, its pitch kept - WSOLA in the standard library alone (the panel's own constraint).

wsola(samples, rate, sr): rate 1.2 = 20% faster. Frames of ~25 ms, Hann-weighted, overlapped by half; each next frame is
the input segment, within +-10 ms of where the rate puts it, that best continues the last one taken (cross-correlation on
a 1-in-4 decimation, then refined at full resolution) - so the waveform stays in phase and no pitch is changed.
"""
import array, math, operator, sys, time, wave


def wsola(x, rate, sr):
    if abs(rate - 1.0) < 1e-3 or len(x) < sr // 10:
        return list(x)
    n = int(sr * 0.025) // 2 * 2          # frame
    hs = n // 2                           # synthesis hop
    ha = hs * rate                        # analysis hop
    tol = int(sr * 0.010)                 # search +-10 ms
    win = [0.5 - 0.5 * math.cos(2 * math.pi * i / n) for i in range(n)]
    pad = [0.0] * (tol + n)
    xs = pad + [float(v) for v in x] + pad + [0.0] * (2 * n)
    off = len(pad)
    frames = int((len(x) - n) / ha) + 2
    out = [0.0] * (frames * hs + n)
    norm = [0.0] * len(out)
    mul = operator.mul
    prev = off                            # where the last frame taken began, in xs
    dec = 4
    for k in range(frames):
        nom = off + int(round(k * ha))
        if k == 0:
            best = nom
        else:
            nat = xs[prev + hs: prev + hs + n: dec]        # what would naturally follow the last frame
            lo, hi = nom - tol, nom + tol
            bestv, best = -1e300, nom
            for p in range(lo, hi + 1, 2):
                c = sum(map(mul, xs[p: p + n: dec], nat))
                if c > bestv:
                    bestv, best = c, p
            natf = xs[prev + hs: prev + hs + n]
            for p in range(best - 1, best + 2):
                if lo <= p <= hi:
                    c = sum(map(mul, xs[p: p + n], natf))
                    if c > bestv:
                        bestv, best = c, p
        seg = xs[best: best + n]
        o = k * hs
        out[o: o + n] = list(map(operator.add, out[o: o + n], map(mul, seg, win)))
        norm[o: o + n] = list(map(operator.add, norm[o: o + n], win))
        prev = best
    want = int(round(len(x) / rate))
    res = [v / w if w > 1e-3 else v for v, w in zip(out[:want], norm[:want])]
    return res


def read_wav(path):
    w = wave.open(path, "rb")
    ch, sw, sr, nf = w.getnchannels(), w.getsampwidth(), w.getframerate(), w.getnframes()
    raw = w.readframes(nf)
    w.close()
    a = array.array("h", raw)
    if ch > 1:
        a = array.array("h", a[::ch])
    return a, sr


def write_wav(path, samples, sr):
    a = array.array("h", (max(-32768, min(32767, int(round(v)))) for v in samples))
    w = wave.open(path, "wb")
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes(a.tobytes())
    w.close()


if __name__ == "__main__":
    src, outdir = sys.argv[1], sys.argv[2]
    x, sr = read_wav(src)
    for pct in (110, 120, 130):
        t = time.perf_counter()
        y = wsola(x, pct / 100.0, sr)
        dt = time.perf_counter() - t
        write_wav("%s/stretch-%d.wav" % (outdir, pct), y, sr)
        print("%d%%: %.2f s in -> %.2f s out, %.2f s to compute (%.3f s per second of input)" % (pct, len(x) / sr, len(y) / sr, dt, dt / (len(x) / sr)))
