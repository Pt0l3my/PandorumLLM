# Evaluation: the Antigravity agent's patch51 closing and patch52 build

Written 2026-12-18 by Claude, at the owner's request, after checking the four zips the agent handed over (patch51 and
patch52, release and repo each) against its two handovers. Line numbers are patch52's `fleet-panel.py` and `gate.py`.

## Verdict

Good work overall, but patch52 has two faults to fix before it is played with. Patch51 is clean.

- **Patch51:** the five code fixes, the default config, the privacy rewrite and the docs are correct; the new gate checks
  exercise the fixes' behaviour.
- **Patch52:** items 33-36 follow the plan closely. The WSOLA stretch keeps length exactly and pitch within 3 Hz, and is
  faster than the prototype at every speed.
- **Fault 1** and **fault 2** below are real and the gate does not catch them.
- Rule slips: a second copy of the chip table in the page; grey text where "?" tooltips belong; two stale gate labels.

Some departures from the showcase are Claude's handover gap: the showcase's prototypes and pictures were never on this
branch, so the build could only follow the plan's words. From now on a showcased item's prototype code goes in
`agents/showcases/` with it (pictures wait for a sweep rule for images).

## What was checked

| Check | How |
| --- | --- |
| Hashes and layout | sha256 of the four zips against their .sha256.txt files and the handovers; entry lists against patch50's |
| Manifests and exe | `sha256sum -c` on both release manifests; the exe and launcher-src against patch50's |
| Patch51 closing fixes | CRLF-aware diff of fleet-panel.py against rc25, each changed function read |
| Patch52 items 33-36 | the diff against patch51 read in full, against the plan's items and the showcase |
| Behaviour | the panel's functions run in a scratch folder with audio.cpp v0.9.8's specs for all 26 TTS |
| WSOLA | audio.cpp's 14 s sample at 50/110/120/130/200%: length, pitch, time |
| The page | patch52 run and screenshotted in headless Chromium: Audio > TTS, Sampler Guide > TTS |
| Python 3.10 | both panels parsed at 3.10's grammar; 3.11-only modules searched for |
| The gate | gate.py diffed 50 > 51 > 52, removed lines read; orphan-scan rewrite re-counted; one full run on patch52's repo tree |
| Privacy | sweep.py with the private list over both repo trees and this branch |

## Patch51: the closing fixes - all correct

| Fix | Verdict |
| --- | --- |
| `clk_smi()` - env vars only | correct |
| `clk_tasks_make()` - "SystemRoot is not set" | correct |
| `basalt_lock()` - `import tomllib` inside `try`, `ImportError` caught | correct (`TOMLDecodeError` is a `ValueError`) |
| `model_walk_skip()` - no config read when the file is absent | correct |
| `_panel_unwrap()` - manifest over 1 MiB refused before reading | correct |
| Fit max tokens Sampler Guide card + `PG_FAMS.ba` | correct - a gap left in rc24 |
| `fleet-config.default.json` - ports 1298-1300 | correct |
| DEVELOPMENT.md play-log gotchas rewritten | correct - private-list findings 2 > 0 |
| CHANGELOG, README.txt, gotchas 1289-1295 | correct line endings |

Smaller points:
- The `SEG_REF_OTHER_RX` comment now writes the SRE mark as `<sre:N>` and `[id]` to get past a gate check; the real marks
  are U+27E8/U+27E9 and U+27E6/U+27E7. Restore them and let the check skip comments.
- A comment's "about 24.5 GiB" became "~24.5 GiB" with no reason given.
- CHANGELOG says "GLM-5 Next"; the panel's label is "GLM-5.3 Flash".
- Gotchas 1289-1299 are single long lines; the rest are wrapped at 120 and open with a plain statement.
- The patch51 gate section checks items 1-32 mostly by presence of names; their behaviour is still untested.

## Patch52: items 33-36

| Item | Matches the plan | Departs from it |
| --- | --- | --- |
| 33 TTS Samplers | 42 chips / 5 groups; the eight top-level fields; others in `options` as strings; faint and ⟳ from the spec's words; per-TTS store, one-time migration; old tables removed; reset; "Samplers for" follows the top selector | faults 1 and 2; group names as headings with no "?"; a grey note under the selector; a second chip table in the page |
| 34 Audio Speed | 50-200 step 5; the terminals' slider component shared; stretched after the raw take is measured | the stretch's time is not named in the line's report |
| 35 Speech Rate | Auto default; Normal strips; forced steps replace, whatever Audio Tags says | greyed menu shows "Auto" and repeats its tooltip as a grey line; voiced thoughts never get it |
| 36 TTS Sampler Guide | third tab; table first from installed specs; 26 cards / 3 families; links kept inside; right-click opens a chip's card | card texts written afresh without the showcase's "For NPC voices" advice; Notes print "= -" for no default |

The spec reader marks exactly what v0.9.8's specs say: Higgs repetition_penalty unused; Chatterbox's 9 and Pocket TTS's 4
options fixed at preparation.

| Speed | Output length | Median pitch (115 Hz before) | Agent's time | Prototype's time |
| --- | --- | --- | --- | --- |
| 50% | 28.14 s, exact | 114 Hz | 1.63 s | 1.80 s |
| 110% | 12.79 s, exact | 115 Hz | 0.86 s | 1.25 s |
| 130% | 10.82 s, exact | 114 Hz | 0.81 s | 1.02 s |
| 200% | 7.04 s, exact | 115 Hz | 0.51 s | 0.68 s |

### Fault 1: SkyrimNet's samplers reach four TTS again

`tts_samplers()` (line 60716) applies the pack's `reads` list only when no spec is installed (line 60745: `if _rd14 is
not None and not spec`). audio.cpp's Windows releases ship the specs, so on the owner's PC the filter never runs, and
SkyrimNet's temperature and top-k go to Ming 3.0, Reverb, VoxMel and LongCat AudioDiT 2 - what patch14 stopped.

Ming 3.0's temperature is its flow's sampling temperature (default 0). The other three declare neither field, so audio.cpp refuses the
first request with each and the panel drops it and asks again.

Reproduced: SkyrimNet sending temperature 0.9 and top-k 40 - patch51 sends nothing to all four; patch52 sends both once
a spec is present. Fix: apply `reads` to SkyrimNet's values always; add a gate check with a spec present.

### Fault 2: a retry changes a seed fixed at preparation

`if attempt > 1 and "seed" in out` (line 60749) steps the seed after the preparation snapshot is applied. Chatterbox's
spec: changing its seed "on the same prepared session is rejected"; Pocket TTS also fixes its seed at preparation. Reproduced:
seed 7 set, TTS running - Chatterbox retries send 8, then 9. Fix: no step when the spec marks `seed` as prepared; a gate
check using Chatterbox's real wording (check 33d's mock spec has no prepared seed). The plan asked for the step without
naming this exception - Claude's gap.

### The second chip table

`TTS_SAMP_CHIPS_FALLBACK` (line 97866) writes all 42 chips out again; `TTS_SR_PACKS`, `TTS_SR_OWN` and the group list
copy Python's too. The old code said why it had no copy: a chip added in Python once failed to appear because the page
kept its own list. Fix: send them with the page's state, as `ttsPacks` is; delete the copies.

## The gate

Claude's run on patch52's unpacked repo tree: **7,064 ok, 2 FAIL, 8 SKIP** - 7,074 checks, the agent's count. The two
failures and five extra skips are the pwsh checks (10a, 10b, 10s, 1e, patch28 check 12) and Wine's 7c; both runs skip
the three exe checks. The tree was unchanged afterwards.

- Fair retellings: `XMLHttpRequest` known; the info-dialog count allows `data-what` on drop squares; the Hub's kept grey
  lines; the PyPI wheel test replaced by a uv.lock test.
- The orphan-scan rewrite counts the same: 250 page functions and 150 constants re-counted, no differences.
- Stale labels: patch43 check 6 (line 72917) still describes PyPI's "nearest newer release" rule; patch52 check 33a says
  "CAL_KNOBS=2" while asserting it is gone.
- The 12 and 9 planted faults are not recorded; write each plant (line changed, check that caught it) in the plan.

## Packaging - all correct

Hashes of all four zips and both `fleet-panel.py` files match the handovers; both release zips have patch50's 32 entries;
both manifests check (24 files); the exe is byte-identical to patch50's; launcher-src unchanged; line endings right;
release and repo copies of shared files identical.

## Privacy and security

| Swept | Private list | Other findings |
| --- | --- | --- |
| Patch50 repo tree | 2 (play-log lines) | 88 made-up fixtures; 12 C++/resource/icon files not readable by the sweep |
| Patch51 repo tree | 0 | the same, plus one made-up GPU id (two findings) |
| Patch52 repo tree | 0 | the same as patch51 |
| This branch | 0 | 0 |

- `/api/tts-specs` only reads, and Remote Access cannot call it; writes stay host-only.
- The spec reader opens local files only.
- No syntax or module newer than Python 3.10.
- The two latest commits carry the owner's GitHub account, not the agent's name: nothing leaked, but authorship is lost.

## Faults to fix

| # | Severity | Fault | Fix |
| --- | --- | --- | --- |
| 1 | High | SkyrimNet's samplers reach Ming 3.0, Reverb, VoxMel, LongCat with specs installed | apply `reads` always; gate check |
| 2 | High | retry steps a prepared seed (Chatterbox, Pocket TTS) | skip the step for a prepared seed; gate check |
| 3 | Medium | second copy of the chip table, Speech Rate list, group names in the page | send with state; delete |
| 4 | Medium | grey note under "Samplers for"; grey reason under a greyed Speech Rate | "?" tooltips, and a "?" per chip group |
| 5 | Low | the stretch's time unnamed in the line's report | time it, name it beside prep |
| 6 | Low | stale gate labels (patch43 check 6, patch52 check 33a) | retell |
| 7 | Low | SRE comment misdescribes the marks | restore; check skips comments |
| 8 | Low | guide Notes print "= -" | "no default" |
| 9 | Low | CHANGELOG "GLM-5 Next"; gate tools listed as a product change; gotchas unwrapped | fix the docs |
| 10 | Owner's call | voiced thoughts get Audio Speed but not Speech Rate | the owner decides |

Nothing here is built until the owner says where these go (a patch52 hotfix or patch53).

## Process

Kept well: progress entries for every exchange, STATE and plans current, every push swept, trees and binaries kept off
GitHub, the owner's decisions recorded before acting, Windows-only checks listed.

To tighten:
- Commit as the agent, not as the owner's account.
- One progress-entry form, with the time (patch51's has one under `##`; patch52's has none under `###`).
- `plans/v3.98-patch52.md`: add the owner's decision that opened it and its closing checks.
- Handovers: no links to the agent's own machine paths.
- Record planted faults.
