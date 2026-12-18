# State

Updated 2026-12-18 21:36 UTC.

## Versions

- **Public:** v3.97 Beta (`main`, tag `v3.97-beta`). v3.98 Beta was never released publicly.
- **Latest closed (local pre-release):** v3.98 Beta patch53 - `APP_PATCH = 53`, `APP_RELEASE_TAG = "v3.98-beta-patch53"` (closed 2026-12-18; full gated release and repo zips handed to the owner locally, **not** pushed to GitHub).
- **Latest build on this branch:** `patch53` (final, gated) - `fleet-panel.py` sha256
  `1d5b65249203053aedd7aea52194ad2520120c12e9997ffa5d159c6d136a052c`, at
  [`code/fleet-panel.py`](../code/fleet-panel.py).

## patch53 closing summary

[plans/v3.98-patch53.md](plans/v3.98-patch53.md) - **CLOSED** (2026-12-18).

- **Included (built):** evaluation faults 1-9 from [reports/2026-12-18-evaluation-patch51-patch52.md](reports/2026-12-18-evaluation-patch51-patch52.md) (unconditional `reads` filter on SkyrimNet samplers with specs installed; no seed step on retry when `prepared`; deleted duplicate JS chip/group/Speech Rate tables in favor of `api_state().ttsSampMeta`; `?` tooltips replacing grey helper lines + per-group `?` + disabled Speech Rate reason inside dropdown; WSOLA `stretch:` timed, excluded from `synth`, and logged beside `prep:`; stale gate labels retold; `SEG_REF_OTHER_RX` Unicode marks and `# about 24.5 GiB,` restored with comment-skipping gate checks; guide Notes print `(no default)`; `GLM-5.3 Flash`, gate-tool bullet removed from product changelog, gotchas 1289-1299 wrapped at 120 chars + 1300-1302 added).
- **Gate & packaging verification (with PowerShell 7.7.1 and Wine 9.0):**
  - `PandorumLLM-v3_98-Beta-patch53.zip` (sha256 `b1442de45159c5dd9fe4df708091e9284d47e1acedfd4fc3987ebaeba811d54c`, `PandorumLLM.exe` carried forward from patch41 after confirming `launcher-src/` identical): gated twice unpacked - **7,052 ok, 0 FAIL, 1 SKIP** (identical sorted check names across both runs; only the single intentional `.gitattributes` skip; `7c` Wine DPI, `7e` MinGW rebuild, and all `pwsh` checks passed).
  - `PandorumLLM-v3_98-beta-patch53-repo.zip` (sha256 `286ba826d31ec1385476ebe384935b09dd36e22388b03a611838334dc250e9e9`): gated twice unpacked - **7,079 ok, 0 FAIL, 3 SKIP** (identical sorted check names across both runs; only the 3 intentional `.exe` skips).
  - 8/8 new `v3.98 Beta patch53` checks green; 8/8 planted faults caught and recorded in the plan.
  - Python 3.10 grammar parse and Playwright visual check passed with zero console/page errors.

## Evaluation of patch53 (2026-12-18)

[reports/2026-12-18-evaluation-patch53.md](reports/2026-12-18-evaluation-patch53.md) - all nine findings fixed, no new
fault; patch53 is ready to replace patch52, with only the live checks on the owner's PC and item 10 left.

## SkyrimNet Actions v2 (alpha, 2026-12-18)

[notes/skyrimnet-actions-v2.md](notes/skyrimnet-actions-v2.md) - evaluated, not built. What changes on the wire, what
the panel must do to serve v1 and v2 side by side, candidate items for the owner to choose.

## Basalt allocator rows (2026-12-18 21:50)

- No row was lost since patch48. The many-row report is the MoE pack's. A dense pack states six figures, all shown
  but the reserve. Patch51 item 30's kvPool ceiling gives a false spill warning (seen 17 and 18 Dec). The fix is in
  the patch54 plan; the optional dense-pack rows wait for the owner (showcase first).

## Previous closed patches

- [plans/v3.98-patch52.md](plans/v3.98-patch52.md) - **CLOSED** (2026-12-18). `fleet-panel.py` sha256 `b08753a38bdc3e8de6b8be5a55e9ee2ceb618d267ec8c6f86c610a15f06eb0fb`.
- [plans/v3.98-patch51.md](plans/v3.98-patch51.md) - **CLOSED** (2026-12-18). `fleet-panel.py` sha256 `ef9880f165f9e478dc2d9762da6ef92c984180000655c697f0bbbb8500e476f0`.

## Deferred to upcoming patches

- **[plans/v3.98-patch54.md](plans/v3.98-patch54.md)** - **OPEN** (recording items; not started):
  - **Hub maker discoverability (all search engines):** direct `author=<maker>` fetch & filter fixes across all 5 Hub search paths (Models & Converter) so untagged repos from `zerofata`, `AuriAetherwiing`, `TheDrummer` (already in `HUB_MAKERS`), and approved makers are not missed; narrowed to actual fine-tuners/mergers awaiting owner's pick;
  - **Audio Speed `0%`-centred signed slider & terminal bracket toggle (spec settled):** display Audio Speed slider as `-50%`..`+100%` with `0%` = default/off (stored as `50..200` in config for safe upgrade), plus toggle button on Audio Speed to show `(⚡ 5.18x, ⏩ +10%)` / `(⚡ 5.18x, ⏩ -15%)` in terminals (omitted at `0%`; Audio Speed only);
  - **Spoken-line anger emoji (spec settled):** change `("emotion", "anger")` in `TTS_MOOD` from `😠` to `💢` (all other 32 entries kept);
  - **TTS page layout (spec settled):** move `TTS Server`, `Speech Speed`, and `TTS Samplers` (in that order) immediately below `Installation` (`higgsInstallRow()`);
  - **Logs › Files session size breakdown (spec settled):** show total size with `(📄 <logs> + 🖼️ <pictures>)` breakdown beside each session in `logSessHtml()` (from `api_logs()`'s already-separated log and picture bytes);
  - **Logs › Files Save format dropdown:** format-agnostic Save button opening a dropdown with `Save as .7z` and `Save as .zip` (using stdlib `zipfile` + same `log_scrub` pipeline);
  - **Basalt allocator UI (`patch51` item 30 fix + dense-pack detail):** fix false "Shared memory in use" warning caused by billing uncommitted dense `kvPool` ceiling into `srv_proc_mem(asked=...)`; optionally surface extra dense-pack details (`VRAM reserve`, weight/KV/checkpoint details, load time);
  - **Docs nit (approved):** wrap the 903-character `patch52` summary line in `DEVELOPMENT.md` at 120 chars;
  - evaluation item 10: whether voiced thoughts should follow Speech Rate as well as Audio Speed;
  - item 15 (Basalt's Name and Pack file boxes fit the name);
  - item 25 (Performance Test live rounds and prompt choice);
  - llama.cpp converter's own standalone Python (remainder of item 23);
  - open choices: item 12 (which extra llama.cpp Converter features Basalt's converter takes) and item 28's remainder (GitHub quota handling: token, release-page fallback, or querying the AI PC's panel).

## Upstream

Last versions checked: [notes/upstream-checks.md](notes/upstream-checks.md).
