"""names.py name...: exactly these top-level definitions of the page, in its order"""
import re, sys
L = open("panel.js", encoding="utf-8").read().split("\n"); out = []
for n in sys.argv[1:]:
    i = next((k for k, l in enumerate(L) if re.match(r"(?:async )?function %s\(|(?:const|let|var) %s\s*=" % (n, n), l)), None)
    if i is None: sys.stderr.write("no %s\n" % n); continue
    j = i
    if "function" in L[i][:15]:
        if not (L[i].rstrip().endswith("}") and L[i].count("{") == L[i].count("}")):
            while L[j] != "}": j += 1
    else:
        while True:
            t = re.sub(r"//[^\n]*$", "", "\n".join(L[i:j + 1]), flags=re.M).rstrip()
            if t.endswith(";") and t.count("{") == t.count("}") and t.count("[") == t.count("]"): break
            j += 1
    out.append((i, "\n".join(L[i:j + 1])))
print("\n".join(t for _i, t in sorted(out)))
