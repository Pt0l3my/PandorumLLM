"""A row of fleet-panel.py's BASALT_REQ_LOCKS, from a Basalt release's requirements.txt (a release before Basalt 0.8.0 pins
its Python's packages there, with no sha256): each pin's 64-bit Windows wheels for CPython 3.12 to 3.15 and its
pure-Python ones, with the sha256 PyPI publishes for each. Run by the developer, on a machine that reaches pypi.org -
never by the panel. Usage: python3 basalt-req-lock.py requirements.txt  (v3.98 patch58, item 26)"""
import hashlib, json, re, sys, urllib.request

HOST = "https://files.pythonhosted.org/packages/"


def wheels(name, ver):
    d = json.load(urllib.request.urlopen("https://pypi.org/pypi/%s/%s/json" % (name, ver), timeout=30))
    out = []
    for u in d["urls"]:
        f = u["filename"]
        m = re.match(r"^.+-([A-Za-z0-9_.]+)-([A-Za-z0-9_.]+)-([A-Za-z0-9_.]+)\.whl$", f)
        if not m or not u["url"].startswith(HOST):
            continue
        _py, abi, plat = m.groups()
        if (plat == "any" and abi == "none") or (plat == "win_amd64" and (re.fullmatch(r"cp31[2-5]", abi) or abi == "abi3")):
            out.append((u["url"][len(HOST):], u["digests"]["sha256"], int(u["size"])))
    return sorted(out, key=lambda w: w[0].rsplit("/", 1)[-1])     # by file name, as the panel holds them


def main(path):
    raw = open(path, "rb").read()
    print('    "%s": (' % hashlib.sha256(raw).hexdigest())
    for name, ver in re.findall(r"(?m)^([A-Za-z0-9_.-]+)==([^\s#;]+)", raw.decode("utf-8")):
        print('        ("%s", "%s", (' % (name, ver))
        for p, sha, size in wheels(name, ver):
            print('            ("%s",' % p)
            print('             "%s", %d),' % (sha, size))
        print('        )),')
    print('    ),')


if __name__ == "__main__":
    main(sys.argv[1])
