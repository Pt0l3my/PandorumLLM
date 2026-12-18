# State

Updated 2026-12-18 01:06 UTC.

## Versions

- **Public:** v3.97 Beta (`main`, tag `v3.97-beta`). v3.98 Beta was never released publicly.
- **Latest closed (local pre-release):** v3.98 Beta patch51 - `APP_PATCH = 51`, `APP_RELEASE_TAG = "v3.98-beta-patch51"` (closed 2026-12-18; full gated release and repo zips handed to the owner locally, **not** pushed to GitHub).
- **Latest build on this branch:** `patch51` (final, gated) - `fleet-panel.py` sha256
  `ef9880f165f9e478dc2d9762da6ef92c984180000655c697f0bbbb8500e476f0`, at
  [`code/fleet-panel.py`](../code/fleet-panel.py).

## patch51 closing summary

[plans/v3.98-patch51.md](plans/v3.98-patch51.md) - **CLOSED** (2026-12-18).

- **Included (built):** items 1-11, 13-14, 16-24, 26-27, 29-32, 37; item 28 in part; unnumbered Basalt v0.8.0 compatibility updates.
- **Closing fixes applied over rc25:**
  1. `clk_smi()` / `clk_tasks_make()` (item 26): removed literal Windows drive-letter fallbacks.
  2. `basalt_lock()` (item 23): moved `import tomllib` inside `try`, catching `(ImportError, OSError, ValueError)` for Python 3.10.
  3. `model_walk_skip()` (item 32): avoided calling `load_config_cached()` when `CONFIG` does not exist yet.
  4. `fit-max-tokens` (item 29): added card to `PG_BA` and `"Basalt: fit max tokens"` to `PG_FAMS.ba` (plus `data/draft-vocab` and `basalt-math-check.py` in the Permission Tree).
  5. `_panel_unwrap()` (item 9): added 1 MiB `UPDATE_MANIFEST` size check before `_panel_manifest_of()`.
  6. `fleet-config.default.json`: added `prov41`-`prov43` (`maras_evaluations` 1298, `maras_matchmaking` 1299, `familiarity_assess` 1300).
  7. `DEVELOPMENT.md`: rewrote the two play-log gotchas in general terms (0 sweep hits).
- **Gate & packaging verification:**
  - `PandorumLLM-v3_98-Beta-patch51.zip` (sha256 `69723707beb588dc05e12d03b6e9d8d1870c510cd022987bc3468ed4c91054fe`, `PandorumLLM.exe` carried forward from patch41 after confirming `launcher-src/` identical): gated twice unpacked - **7,026 ok, 2 FAIL, 6 SKIP** (identical sorted check names across both runs; only the accepted PowerShell pair; `7e` MinGW rebuild matched).
  - `PandorumLLM-v3_98-beta-patch51-repo.zip` (sha256 `420ff884eb39d60f729fe0ff9617603bca60434c3e485d29c6da3a747070e15b`): gated twice unpacked - **7,053 ok, 2 FAIL, 8 SKIP** (identical sorted check names across both runs; only the accepted PowerShell pair).
  - 12/12 new `v3.98 Beta patch51` checks green; 12/12 planted faults caught at their exact checks.
  - `CHANGELOG.md` (LF), `README.txt` (CRLF), and `DEVELOPMENT.md` (LF, gotchas 1289-1295) updated.

## Deferred to upcoming patches

- **patch52** (showcased, awaiting owner approval to build): items 33 (TTS Samplers), 34 (Audio Speed), 35 (Speech Rate), 36 (TTS Sampler Guide).
- **patch53** (recorded / awaiting choice):
  - item 15 (Basalt's Name and Pack file boxes fit the name);
  - item 25 (Performance Test live rounds and prompt choice);
  - llama.cpp converter's own standalone Python (remainder of item 23);
  - open choices: item 12 (which extra llama.cpp Converter features Basalt's converter takes) and item 28's remainder (GitHub quota handling: token, release-page fallback, or querying the AI PC's panel).

## Upstream

Last versions checked: [notes/upstream-checks.md](notes/upstream-checks.md).
