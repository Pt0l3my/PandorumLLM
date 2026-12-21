"""The converter's own Python's lock (Hub > Converter, v3.98 patch12): for each Python 3.10-3.15 on Windows x64, every
package's wheel from PyPI - its file, URL, sha256, size, Requires-Python, and what it puts on disk.

1. Resolve each Python with uv for Windows, wheels only (pip's --platform keeps the host's markers - gotcha 915):
     uv pip compile conv-env-lock.in --python-platform x86_64-pc-windows-msvc --python-version 3.X \\
        --only-binary :all: --no-header --no-annotate -o res3.X.txt
2. python3 conv-env-lock.py [folder of the res files] -> lock.json there: for each pinned package and Python, the
   wheel that fits that interpreter best (its own cpXY, then abi3, then py3-none), with PyPI's sha256 and size and its
   Requires-Python, and its installed bytes read from the wheel's zip directory (HTTP ranges, no whole download): every
   member's size, and each .py's again for the .pyc pip compiles beside it.
fleet-panel.py's CONV_ENV_LOCK is lock.json's rows as (name, version, path under files.pythonhosted.org/packages/,
sha256, bytes, "310 311 ...", Requires-Python, installed bytes); CONV_ENV_LOCK_ID is the day it was made."""
import json
import os
import re
import struct
import sys
import urllib.request

VERS = ("3.10", "3.11", "3.12", "3.13", "3.14", "3.15")      # 3.15 (v3.98 patch29)
D = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else ".")


def pins(v):
    out = []
    for ln in open(os.path.join(D, "res%s.txt" % v), encoding="utf-8"):
        ln = ln.strip()
        if "==" in ln and not ln.startswith("#"):
            n, ver = ln.split("==", 1)
            out.append((n.strip(), ver.split(";")[0].strip()))
    return out


_JS = {}


def files(name, ver):
    k = (name, ver)
    if k not in _JS:
        with urllib.request.urlopen("https://pypi.org/pypi/%s/%s/json" % (name, ver), timeout=60) as r:
            _JS[k] = json.load(r)["urls"]
    return _JS[k]


def score(fn, xy):
    """How well a wheel fits CPython xy on Windows x64: higher is more specific, None when it does not."""
    if not fn.endswith(".whl"):
        return None
    parts = fn[:-4].split("-")
    py, abi, plat = parts[-3], parts[-2], parts[-1]
    plats, pys, abis = plat.split("."), py.split("."), abi.split(".")
    if not any(p in ("win_amd64", "any") for p in plats):
        return None
    cp = "cp" + xy
    if cp in abis and cp in pys:
        return 3
    if "abi3" in abis:
        ok = [p for p in pys if re.fullmatch(r"cp3\d+", p) and 30 <= int(p[2:]) <= int(xy)]
        return 2 if ok else None
    if "none" in abis:
        if cp in pys or "py3" in pys or ("py" + xy) in pys:
            return 1 if "any" not in plats else 0
    return None


def _range(url, a, b):
    req = urllib.request.Request(url, headers={"Range": "bytes=%d-%d" % (a, b), "User-Agent": "PandorumLLM-lock"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def installed(url, size):
    """A wheel's bytes on disk once pip has installed it: its members, and a .pyc beside each .py, as large again."""
    t = _range(url, max(0, size - (4 << 20)), size - 1)
    base = size - len(t)
    i = t.rfind(b"PK\x05\x06")
    if i < 0:
        sys.exit("no zip directory at the end of " + url)
    cdo = struct.unpack("<I", t[i + 16:i + 20])[0]
    if cdo < base:
        t = _range(url, cdo, size - 1)
        base = cdo
    p, n = cdo - base, 0
    while t[p:p + 4] == b"PK\x01\x02":
        usz = struct.unpack("<I", t[p + 24:p + 28])[0]
        nl, el, cl = struct.unpack("<HHH", t[p + 28:p + 34])
        name = t[p + 46:p + 46 + nl].decode("utf-8", "replace")
        n += usz * (2 if name.endswith(".py") else 1)
        p += 46 + nl + el + cl
    return n


rows = {}
per = {}
for v in VERS:
    xy = v.replace(".", "")
    per[xy] = []
    for name, ver in pins(v):
        best = None
        for f in files(name, ver):
            s = score(f["filename"], xy)
            if s is not None and (best is None or s > best[0]):
                best = (s, f)
        if not best:
            sys.exit("no wheel for %s %s on cp%s" % (name, ver, xy))
        f = best[1]
        fn = f["filename"]
        if fn not in rows:
            rows[fn] = {"name": name, "version": ver, "file": fn, "url": f["url"], "sha256": f["digests"]["sha256"],
                        "size": int(f["size"]), "requires": (f.get("requires_python") or "").replace(" ", ""),
                        "installed": installed(f["url"], int(f["size"])), "py": []}
        rows[fn]["py"].append(xy)
        per[xy].append(fn)
out = {"rows": sorted(rows.values(), key=lambda r: (r["name"].lower(), r["file"])), "per": per}
json.dump(out, open(os.path.join(D, "lock.json"), "w"), indent=1)
for xy in sorted(per):
    tot = sum(rows[fn]["size"] for fn in per[xy])
    ins = sum(rows[fn]["installed"] for fn in per[xy])
    print("cp%s: %d wheels, %.1f MiB, %.0f MiB installed" % (xy, len(per[xy]), tot / 1048576, ins / 1048576))
print(len(rows), "distinct wheels")
print("hosts:", set(re.match(r"https://([^/]+)/", r["url"]).group(1) for r in rows.values()))
