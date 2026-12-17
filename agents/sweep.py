#!/usr/bin/env python3
"""The privacy and security sweep every push of this branch passes first.

    python agents/sweep.py [--private FILE] [ROOT]

Reads every text file under ROOT (default: this branch's top folder) and reports each line that holds:
  - a secret: an API key or token (Hugging Face, GitHub, OpenAI, Anthropic, AWS, Slack), a private key, a password;
  - a personal path or address: a Windows user folder, a Linux home or temp folder, a LAN address, a MAC address,
    an e-mail address, a GPU's UUID;
  - an account link: claude.ai or claude.com chat, project and artifact links, any UUID (account and document ids),
    Discord invites and user tags;
  - words that only a verbatim chat quote would bring;
  - and every term of the private list (--private): names, PC names and other words that must never appear, kept
    off this repository. Its terms are reported by number, never printed.

Exit 0: clean. 1: findings - nothing is pushed until they are gone. 2: the private list was not given or not found -
a sweep without it is not a sweep (--no-private runs without it, for a look only, and still exits 2).
"""
import argparse
import os
import re
import sys

PATTERNS = [
    # secrets
    ("hugging face token", r"\bhf_[A-Za-z0-9]{20,}"),
    ("github token", r"\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})"),
    ("openai / anthropic key", r"\bsk-(?:ant-)?[A-Za-z0-9_\-]{20,}"),
    ("aws key", r"\bAKIA[0-9A-Z]{16}\b"),
    ("slack token", r"\bxox[abprs]-[A-Za-z0-9\-]{10,}"),
    ("private key", r"-----BEGIN [A-Z ]*PRIVATE KEY-----"),
    ("bearer token", r"\bBearer\s+[A-Za-z0-9._\-]{20,}"),
    ("password", r"(?i)\b(?:password|passwd|pwd)\s*[:=]\s*\S+"),
    # personal paths and addresses
    ("windows user folder", r"(?i)\b[A-Z]:\\+Users\\+(?![<%{])[^\\\s\"'`]+"),
    ("linux home or temp", r"(?:/home/(?!user\b)[A-Za-z0-9_.\-]+|/root/|/tmp/claude)"),
    ("lan address", r"\b(?:10\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01])|192\.168)\.\d{1,3}\.\d{1,3}\b"),
    ("lan subnet", r"\b192\.168\.\d{1,3}(?!\.\d)"),
    ("mac address", r"\b[0-9A-Fa-f]{2}([:-])[0-9A-Fa-f]{2}(?:\1[0-9A-Fa-f]{2}){4}\b"),
    ("e-mail address", r"\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b"),
    ("gpu uuid", r"\bGPU-[0-9a-fA-F]{8}-"),
    # account links and ids
    ("claude link", r"(?i)\bclaude\.(?:ai|com)/(?:chat|project|projects|artifact|code|share|new)\b"),
    ("uuid", r"\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b"),
    ("discord", r"(?i)\bdiscord(?:app)?\.(?:gg|com)/|\b\w{2,32}#\d{4}\b"),
    # what only a verbatim chat quote brings
    ("chat words", r"(?i)\b(?:fuck\w*|shit\w*|wtf)\b"),
]

# addresses that are no one's: the panel's own placeholders and the socket trick it uses to find its LAN address
EXAMPLES = {"192.168.1.10", "192.168.1.20", "10.255.255.255"}

TEXT_EXT = {".md", ".txt", ".py", ".json", ".yml", ".yaml", ".toml", ".js", ".html", ".css", ".csv", ".ps1", ".bat", ""}


def load_private(path):
    terms = []
    with open(path, encoding="utf-8") as f:
        for ln in f:
            ln = ln.strip()
            if not ln or ln.startswith("#"):
                continue
            if ln.startswith("re:"):
                terms.append(re.compile(ln[3:], re.I))
            else:
                terms.append(re.compile(r"(?<![A-Za-z0-9])" + re.escape(ln) + r"(?![A-Za-z0-9])", re.I))
    return terms


def mask(s):
    s = s.strip()
    return s[:3] + "***" if len(s) > 6 else "***"


def sweep(root, private):
    found = 0
    pats = [(n, re.compile(p)) for n, p in PATTERNS]
    for d, dirs, files in os.walk(root):
        dirs[:] = [x for x in dirs if x != ".git"]
        for fn in sorted(files):
            p = os.path.join(d, fn)
            if os.path.splitext(fn)[1].lower() not in TEXT_EXT:
                print("%s: not a text file - not swept, not to be pushed" % os.path.relpath(p, root))
                found += 1
                continue
            rel = os.path.relpath(p, root)
            with open(p, encoding="utf-8", errors="replace") as f:
                for i, line in enumerate(f, 1):
                    if rel == os.path.join("agents", "sweep.py") and line.lstrip().startswith("("):
                        continue                    # this file's own pattern table
                    for n, rx in pats:
                        for m in rx.finditer(line):
                            if m.group(0) in EXAMPLES:
                                continue
                            print("%s:%d: %s - %s" % (rel, i, n, mask(m.group(0))))
                            found += 1
                    for k, rx in enumerate(private, 1):
                        if rx.search(line):
                            print("%s:%d: private term #%d" % (rel, i, k))
                            found += 1
    return found


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("root", nargs="?", default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument("--private", help="the private list - one term a line, re: for a regex; never committed")
    ap.add_argument("--no-private", action="store_true", help="look without the private list (exits 2 anyway)")
    a = ap.parse_args()
    private = []
    if a.private and os.path.isfile(a.private):
        private = load_private(a.private)
    elif not a.no_private:
        print("the private list was not given or not found - not swept")
        return 2
    n = sweep(a.root, private)
    print("%d finding(s)%s" % (n, "" if private else " - without the private list"))
    if not private:
        return 2
    return 1 if n else 0


if __name__ == "__main__":
    sys.exit(main())
