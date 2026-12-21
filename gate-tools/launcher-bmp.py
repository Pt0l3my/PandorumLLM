#!/usr/bin/env python3
"""The launcher's window, checked from what its code says and draws (v3.98 Beta patch29).

Reads the text gate-tools/launcher-check.cpp and launcher-selftest.exe write - a stand-in PC's four rows and
the window as a list of boxes, texts and buttons - and, with a bitmap, what launcher-selftest.exe drew.

    python3 launcher-bmp.py <dump.txt> [<bitmap.bmp> <launcher-core.hpp>]

prints each fault, one a line, and ends 1 when there is one. The gate loads it as a module:
    parse(text) -> [dump]; layout_faults(dump) -> [str]; bmp_faults(dump, bmp bytes, colours) -> [str]

The layout's rule: every thing lies inside the box it belongs to (the window, a card, a pill), and no two
things in the same box lie over each other; a button is no smaller than a finger needs and holds its words.
The bitmap's: its size is the layout's; each box and edge has its colour where the layout puts it; each text
left ink of its own colour inside its box; a button is its words alone, as the panel's are - no box drawn
around them - in the accent when it goes on, the page's blue for a link, 40 % when it cannot be pressed.
Standard library only.
"""
import re
import struct
import sys

BTN_MIN_H, BTN_MIN_W, BTN_WORD_PAD = 32, 64, 8      # at 100 %


def _mix(a, b, percent):
    """One colour over another, so many percent of the first - as launcher-core.hpp's Mix."""
    return "".join("%02x" % ((int(a[i:i + 2], 16) * percent + int(b[i:i + 2], 16) * (100 - percent) + 50) // 100) for i in (0, 2, 4))


def px(n, dpi):
    return (n * dpi + 48) // 96


def parse(text):
    """Every "== name dpi=N" block as a dict: its fields, its rows (each with lines, dims, btns, note) and its items."""
    out, d = [], None
    for ln in text.splitlines():
        p = ln.split("\t")
        if p[0].startswith("== "):
            d = {"name": p[0][3:], "dpi": int(p[1].split("=")[1]), "rows": [], "items": [], "face": ""}
            out.append(d)
        elif d is None:
            continue
        elif p[0] in ("need", "canStart", "console"):
            d[p[0]] = int(p[1])
        elif p[0] in ("run", "head", "sub", "why", "face"):
            d[p[0]] = p[1] if len(p) > 1 else ""
        elif p[0] == "text":
            d["text"] = (p[1] if len(p) > 1 else "").replace("\\n", "\n")
        elif p[0] == "row":
            d["rows"].append({"title": p[1], "st": int(p[2]), "stops": int(p[3]), "pill": p[4], "side": p[5], "path": p[6] if len(p) > 6 else "",
                              "lines": [], "dim": [], "btns": [], "note": ""})
        elif p[0] in ("line", "dim"):
            d["rows"][-1]["lines" if p[0] == "line" else "dim"].append(p[1])
        elif p[0] == "note":
            d["rows"][-1]["note"] = p[1]
        elif p[0] == "btn":
            d["rows"][-1]["btns"].append({"label": p[1], "act": int(p[2]), "arg": p[3], "on": int(p[4]), "go": int(p[5]), "link": int(p[6])})
        elif p[0] == "layout":
            d["w"], d["h"] = int(p[1]), int(p[2])
        elif p[0] == "item":
            d["items"].append({"i": int(p[1]), "kind": p[2], "x": int(p[3]), "y": int(p[4]), "w": int(p[5]), "h": int(p[6]),
                               "fill": p[7], "edge": p[8], "color": p[9], "radius": int(p[10]), "font": int(p[11]), "parent": int(p[12]),
                               "btn": int(p[13]), "tw": int(p[14]), "state": p[15], "text": p[16] if len(p) > 16 else ""})
    return out


def _what(it):
    return "%s %d %r" % (it["kind"], it["i"], it["text"][:30])


def layout_faults(d):
    f, dpi, items = [], d["dpi"], d["items"]
    if d.get("w") != px(780, dpi):
        f.append("the window is %s wide, not %d" % (d.get("w"), px(780, dpi)))
    win = {"x": 0, "y": 0, "w": d.get("w", 0), "h": d.get("h", 0)}
    kids = {}
    for it in items:
        par = win if it["parent"] < 0 else items[it["parent"]]
        if it["parent"] >= 0 and par["kind"] != "box":
            f.append("%s belongs to a thing that is no box" % _what(it))
        if it["w"] <= 0 or it["h"] <= 0:
            f.append("%s has no size" % _what(it))
        if it["x"] < par["x"] or it["y"] < par["y"] or it["x"] + it["w"] > par["x"] + par["w"] or it["y"] + it["h"] > par["y"] + par["h"]:
            f.append("%s lies outside %s" % (_what(it), "the window" if it["parent"] < 0 else _what(par)))
        kids.setdefault(it["parent"], []).append(it)
        if it["kind"] == "button":
            if it["h"] < px(BTN_MIN_H, dpi) or it["w"] < px(BTN_MIN_W, dpi):
                f.append("%s is smaller than a button may be (%dx%d)" % (_what(it), it["w"], it["h"]))
            if it["tw"] + 2 * px(BTN_WORD_PAD, dpi) > it["w"]:
                f.append("%s does not hold its words (%d wide in %d)" % (_what(it), it["tw"], it["w"]))
    for group in kids.values():
        for i, a in enumerate(group):
            for b in group[i + 1:]:
                if a["x"] < b["x"] + b["w"] and b["x"] < a["x"] + a["w"] and a["y"] < b["y"] + b["h"] and b["y"] < a["y"] + a["h"]:
                    f.append("%s lies over %s" % (_what(a), _what(b)))
    return f


def core_colours(hpp):
    """launcher-core.hpp's named colours: {"C_BG": "0d0e10", ...}."""
    out = {k: v.lower() for k, v in re.findall(r"\b(C_[A-Z_]+) = 0x([0-9a-fA-F]{6})\b", hpp)}
    m = re.search(r"\bOFF_PERCENT = (\d+);", hpp)
    out["OFF_PERCENT"] = m.group(1) if m else "40"
    return out


def bmp_read(blob):
    """(width, height, pixel(x, y) -> "rrggbb") of a 32-bit BMP, top row first or last."""
    if blob[:2] != b"BM":
        raise ValueError("not a BMP")
    off = struct.unpack_from("<I", blob, 10)[0]
    w, h = struct.unpack_from("<ii", blob, 18)
    bits = struct.unpack_from("<H", blob, 28)[0]
    if bits != 32:
        raise ValueError("a %d-bit BMP" % bits)
    top = h < 0
    h = abs(h)

    def pixel(x, y):
        o = off + ((y if top else h - 1 - y) * w + x) * 4
        return "%02x%02x%02x" % (blob[o + 2], blob[o + 1], blob[o])
    return w, h, pixel


def _near(a, b, tol):
    return all(abs(int(a[i:i + 2], 16) - int(b[i:i + 2], 16)) <= tol for i in (0, 2, 4))


def bmp_faults(d, blob, colours):
    f = []
    try:
        w, h, pixel = bmp_read(blob)
    except Exception as ex:
        return ["the bitmap does not read: %s" % ex]
    if (w, h) != (d.get("w"), d.get("h")):
        return ["the bitmap is %dx%d, the layout %sx%s" % (w, h, d.get("w"), d.get("h"))]
    items = d["items"]
    if pixel(1, 1) != colours["C_BG"]:
        f.append("the window's ground is %s, not %s" % (pixel(1, 1), colours["C_BG"]))
    for it in items:
        mid = it["x"] + it["w"] // 2
        if it["kind"] == "box":
            # its fill: just inside its left edge for a card (its things begin a padding in), just under its top for a pill or a rule
            at = (it["x"] + 3, it["y"] + it["h"] // 2) if it["h"] > px(40, d["dpi"]) else (mid, it["y"] + (1 if it["h"] > 2 else 0))
            if pixel(*at) != it["fill"]:
                f.append("%s is %s at %s, not %s" % (_what(it), pixel(*at), at, it["fill"]))
            if it["edge"] != "-" and pixel(mid, it["y"]) != it["edge"]:
                f.append("%s has the edge %s, not %s" % (_what(it), pixel(mid, it["y"]), it["edge"]))
        elif it["kind"] == "button":
            on, go, link = (it["state"] + "000")[0] == "1", (it["state"] + "000")[1] == "1", (it["state"] + "000")[2] == "1"
            under = colours["C_BG"] if it["parent"] < 0 else colours["C_CARD"]
            want = (_mix(colours["C_TXT"], under, int(colours.get("OFF_PERCENT", 40))) if not on
                    else colours["C_LINK"] if link else colours["C_ACC"] if go else colours["C_TXT"])
            if it["color"] != want:
                f.append("%s is laid out in %s, not %s" % (_what(it), it["color"], want))
            # no box: its corners and its edges' middles are what it lies on (a link glows at rest: its corners alone)
            spots = [(it["x"] + 1, it["y"] + 1), (it["x"] + it["w"] - 2, it["y"] + it["h"] - 2)] + ([] if link else [(mid, it["y"]), (mid, it["y"] + it["h"] - 1)])
            for at in spots:
                if not _near(pixel(*at), under, 6 if link else 0):
                    f.append("%s has a box drawn round it: %s at %s, not %s" % (_what(it), pixel(*at), at, under))
            ink = sum(1 for y in range(it["y"] + 3, it["y"] + it["h"] - 3) for x in range(it["x"] + 4, it["x"] + it["w"] - 4) if _near(pixel(x, y), want, 40))
            if ink < 8:
                f.append("%s shows no words in %s" % (_what(it), want))
        elif it["kind"] == "text":
            ink = sum(1 for y in range(it["y"], it["y"] + it["h"]) for x in range(it["x"], it["x"] + it["w"]) if _near(pixel(x, y), it["color"], 40))
            if ink < 4:
                f.append("%s left no ink of %s in its box" % (_what(it), it["color"]))
    return f


def main(argv):
    if len(argv) not in (2, 4):
        print(__doc__)
        return 2
    dumps = parse(open(argv[1], encoding="utf-8").read())
    faults = []
    for d in dumps:
        faults += ["%s at %d dpi: %s" % (d["name"], d["dpi"], x) for x in layout_faults(d)]
        if len(argv) == 4:
            faults += ["%s at %d dpi: %s" % (d["name"], d["dpi"], x)
                       for x in bmp_faults(d, open(argv[2], "rb").read(), core_colours(open(argv[3], encoding="utf-8").read()))]
    for x in faults:
        print(x)
    print("%d layout(s), %d fault(s)" % (len(dumps), len(faults)))
    return 1 if faults else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
