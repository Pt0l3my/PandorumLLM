# State

Updated 2026-12-17 21:18.

## Versions

- **Public:** v3.97 Beta (`main`, tag `v3.97-beta`). v3.98 Beta was never released publicly.
- **In development:** v3.98 Beta patch51 - `APP_PATCH = 51`, `APP_RELEASE_TAG = "v3.98-beta-patch51"`.
- **How it is being built:** `.py`-only builds without the gate, each delivered as `PandorumLLM-patch51-rcN.zip`
  holding `fleet-panel.py`. The full patch protocol (gate, documentation, guides) runs when the patch closes.
- **Latest build:** rc25 (17 Dec) - `fleet-panel.py` sha256
  `97c8ebb495d8eb6ed7433a424d4ea005009ee58dcc322405e4066f0ad9929487`, on this branch as
  [`code/fleet-panel.py`](../code/fleet-panel.py).

## The open plan

[plans/v3.98-patch51.md](plans/v3.98-patch51.md) - items 1-37.

- Built (rc1-rc25): items 1-11, 13, 14, 16-24, 26, 27, 29-32, 37; item 28 in part.
- Showcased, waiting on the owner's approval to build as rc26: items 33 (TTS Samplers, per TTS, folded by default),
  34 (Audio Speed - the panel's pitch-kept stretch, 50-200%), 35 (Speech Rate - the TTS's own speed steps, Auto first),
  36 (a TTS tab in the Sampler Guide).
- Waiting on the owner's choice:
  - item 28: GitHub's unauthenticated limit (60 calls an hour per public IP, shared by both PCs) - a token, a
    release-page fallback, or asking the AI PC's panel;
  - item 12: which of llama.cpp's Converter features Basalt's converter takes.
- Recorded, not built: item 15 (Basalt's name boxes fit the name), item 25 (the Performance Test's live rounds and
  prompt choice), and llama.cpp's converter's own Python (from item 23).

## When patch51 closes

The Antigravity agent is to close it; what that takes, the gate's state on rc25 and three faults to fix first:
[reports/2026-12-17-patch50-tree-and-closing-patch51.md](reports/2026-12-17-patch50-tree-and-closing-patch51.md).


- `gate.py`: drop its references to what item 23 removed (`basalt_wheel`, `BASALT_PYPI_HOSTS`), cover every item, with
  planted faults.
- `CHANGELOG.md` (LF), `README.txt` (CRLF), `DEVELOPMENT.md` (LF; gotchas continue from 1289).
- The User Guide's guides, the Sampler Guide and the Permission Tree checked against what changed.
- Every item's "Checks for the full patch" run.

## Upstream

Last versions checked: [notes/upstream-checks.md](notes/upstream-checks.md).
