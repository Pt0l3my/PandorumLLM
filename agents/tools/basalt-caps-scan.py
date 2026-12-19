"""What a Basalt release (upstream's or a fork's tag) offers of what PandorumLLM uses - read from its git objects, never
run. For the upstream check: a new tag's row says what to add to fleet-panel.py's BASALT_CAPS, BASALT_KEY_SINCE,
BASALT_ARCH_SINCE, BASALT_BUILD_EXTRA and BASALT_REQ_LOCKS (v3.98 patch58, items 25-26).
Usage: python3 basalt-caps-scan.py PANEL.py REPO TAG [REPO TAG ...]"""
import hashlib, json, re, subprocess, sys, tomllib


def panel_keys(panel):
    src = open(panel, encoding="utf-8").read()
    i = src.index("BASALT_PARAMS = (")
    return re.findall(r'^\s*\("([a-z0-9-]+)", "(?:engine|entry|server)"', src[i:src.index("\n)\n", i)], re.M)


def git(repo, *a):
    r = subprocess.run(["git", "-C", repo] + list(a), capture_output=True)
    return r.stdout.decode("utf-8", "replace") if r.returncode == 0 else None


def has(repo, tag, pat, paths):
    out = git(repo, "grep", "-l", "-F", "-e", pat, tag, "--", *paths) or ""
    return any("test" not in l for l in out.splitlines())


def scan(repo, tag, keys):
    res = {"tag": tag}
    ft = git(repo, "show", tag + ":data/flags.toml")
    if ft:
        d = tomllib.loads(ft)
        known, res["keysFrom"] = set(d.get("engine", {})) | set(d.get("server", {})), "flags.toml"
    else:
        known = {k for k in keys if has(repo, tag, '"--%s"' % k, ["serve", "src", "include"]) or has(repo, tag, "'--%s'" % k, ["serve"])}
        res["keysFrom"] = "source"
    res["panelKeysMissing"] = [k for k in keys if k not in known]
    res["healthLoading"] = has(repo, tag, "health_loading", ["serve"])
    res["flagsFile"] = bool(ft)
    res["uvLock"] = git(repo, "cat-file", "-e", tag + ":uv.lock") is not None
    req = git(repo, "show", tag + ":requirements.txt")
    res["requirementsSha"] = hashlib.sha256(req.encode()).hexdigest() if req else ""
    res["packV3"] = "kModelVersionV2" in (git(repo, "show", tag + ":src/core/model_file.cpp") or "")
    res["dmtp"] = has(repo, tag, "dmtp", ["src", "serve"])
    res["readPerSecond"] = has(repo, tag, "read_per_second", ["serve"])
    res["wddmBudget"] = "paged_free_after_reserve" in (git(repo, "show", tag + ":include/basalt/core/gpu_mem_info.hpp") or "")
    res["archs"] = sorted(x.split("/")[-1] for x in (git(repo, "ls-tree", "--name-only", tag, "src/models/") or "").split() if not x.endswith(".cpp"))
    return res


if __name__ == "__main__":
    keys = panel_keys(sys.argv[1])
    a = sys.argv[2:]
    for i in range(0, len(a), 2):
        print(json.dumps(scan(a[i], a[i + 1], keys)))
