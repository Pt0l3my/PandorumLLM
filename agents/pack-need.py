"""Is fleet-panel.py alone enough for this patch, or does it need the full pack?

python3 -I agents/pack-need.py <staged tree> <the last full pack: a folder, or a git ref such as origin/main>

Compares what an install holds (line endings aside). Exit 0: the .py alone; 1: a full pack, the files named; 2: could not compare."""
import os, subprocess, sys

# the panel itself, texts that nothing runs on, and what an install does not hold; launcher-src/ counts: PandorumLLM.exe is built from it
# fleet-config.default.json is read by a first start with no config alone, and the panel adds what it lacks: an update has no use for it
ASIDE = {"fleet-panel.py", "fleet-config.default.json", "HISTORY.txt", "README.txt", "README.md", "CHANGELOG.md", "DEVELOPMENT.md", "AUTHORSHIP.md", "BUILD.md", "LICENSE",
         "gate.py", ".gitattributes", ".gitignore"}
ASIDE_IN = ("gate-tools/",)


def folder(root):
    out = {}
    for d, _s, names in os.walk(root):
        for n in names:
            p = os.path.join(d, n)
            with open(p, "rb") as f:
                out[os.path.relpath(p, root).replace(os.sep, "/")] = f.read()
    return out


def ref(name):
    git = lambda *a: subprocess.run(("git",) + a, capture_output=True, check=True).stdout
    return {n: git("show", "%s:%s" % (name, n)) for n in git("ls-tree", "-r", "--name-only", "-z", name).decode("utf-8").split("\0") if n}


def main(new, old):
    a, b = folder(new), folder(old) if os.path.isdir(old) else ref(old)
    if "fleet-panel.py" not in a or "fleet-panel.py" not in b:
        print("no fleet-panel.py in one of the two - nothing compared")
        return 2
    plain = lambda x: None if x is None else x.replace(b"\r\n", b"\n")
    need = sorted(n for n in set(a) | set(b) if n not in ASIDE and not n.startswith(ASIDE_IN) and "__pycache__" not in n and not n.endswith(".exe")
                  and plain(a.get(n)) != plain(b.get(n)))
    print("full pack - changed: " + ", ".join(need) if need else "fleet-panel.py alone is enough")
    return 1 if need else 0


if __name__ == "__main__":
    try:
        sys.exit(main(*sys.argv[1:3]))
    except (OSError, subprocess.CalledProcessError, TypeError) as x:
        print("could not compare: %s" % x)
        sys.exit(2)
