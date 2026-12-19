# State

Updated 2026-12-18 22:31 UTC.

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
the panel must do to serve v1 and v2 side by side, candidate items deferred to be handled later by Claude (owner, 2026-12-18 22:29 UTC).

## Basalt allocator rows (2026-12-18 21:50)

- No row was lost since patch48. The many-row report is the MoE pack's. A dense pack states six figures, all shown
  but the reserve. Patch51 item 30's kvPool ceiling gives a false spill warning (seen 17 and 18 Dec). The fix and
  optional dense-pack rows are settled in the patch54 plan (new UI shown first when building).

## Upstream check (2026-12-18 23:40)

- Basalt v0.9.0, llama.cpp b13487, audio.cpp v0.9.8-mr3-acemusic and main b33f06ae: nothing the panel uses broke.
  One fault: LongCat-AudioDiT2 and YuE2 RS-FTW are gated on v0.9.9, but the 13 Dec release carries them. The items
  wait for the owner's word: [reports/2026-12-18-upstream-check.md](reports/2026-12-18-upstream-check.md).

## patch55 (opened 2026-12-18 23:17)

- Recording only; patch54 is being built by the Antigravity agent. [plans/v3.98-patch55.md](plans/v3.98-patch55.md):
  - item 1: Higgs's EOC retry handed to audio.cpp (`retry_on_token_limit`) once a release carries it;
  - item 2: the LongCat-AudioDiT2 and YuE2 RS-FTW gates moved to the 13 Dec release, and LongCat's caveat lifted;
  - item 3: the rest of the new audio.cpp checked against the panel, with nothing to change.
  - items 4-12 (23:58):
    - ACE Music V1 Flash;
    - DialogueSidon2;
    - a speaker check;
    - Basalt's `reasoning-wrap-up` and `conversation-idle-seconds`;
    - Nemotron 3.5 Decision and llama.cpp's new decision answers;
    - PTQ1_0 and `--target-scoring`;
    - three architecture names;
    - the Caching Guide (showcase published);
    - MakoraTTS, to test. Items 4, 5, 6 and 11 are shown before they are built.
  - 19 Dec 00:13, approved by the owner:
    - item 11: no grey reference left in the Caching Guide (showcase version 3);
    - item 11: Save idle slots withdrawn; the disk cache rows shown with No cache off;
    - item 13: the MoE cache fit switch (`--moe-cache-fit`).
  - 19 Dec 00:26: the showcase gains the server cards view (items 7, 11, 13). Corrected: patch53's card has no No cache
    switch; Prompt cache (MiB) replaces the hidden `noCache` (default 0).
  - 19 Dec 00:28: showcase version 5 approved (items 7, 11, 13 as drawn). Showcases still to make: items 4, 5 and 6.
  - 19 Dec 01:52 and 02:00: item 14 (Drama 3 at speed: experts in VRAM, `cuda_perf`, a speed test on the owner's PC);
    item 15 (TTS Parameters: 19 runtime rows above the samplers, read from each TTS's spec, remembered per TTS, with
    9 Sampler Guide cards). Its showcase "TTS Parameters showcase" waits for the owner's word.

## Previous closed patches

- [plans/v3.98-patch52.md](plans/v3.98-patch52.md) - **CLOSED** (2026-12-18). `fleet-panel.py` sha256 `b08753a38bdc3e8de6b8be5a55e9ee2ceb618d267ec8c6f86c610a15f06eb0fb`.
- [plans/v3.98-patch51.md](plans/v3.98-patch51.md) - **CLOSED** (2026-12-18). `fleet-panel.py` sha256 `ef9880f165f9e478dc2d9762da6ef92c984180000655c697f0bbbb8500e476f0`.

## Deferred to upcoming patches

- **[plans/v3.98-patch54.md](plans/v3.98-patch54.md)** - **OPEN** (all 16 items **spec settled**, 0 open choices; not started):
  - **Hub maker discoverability:** direct `author=<maker>` fetch & filter fixes across all 5 Hub search paths (Models & Converter, incl. Decision mode) when `Untagged RP models` is on; add `Geechan`, `Epiculous`, `RicardoEstep`, `concedo` to `HUB_MAKERS` (39 -> 43); include upscaled/unmatched sizes under `Other` / `Unmatched`;
  - **Audio Speed `0%`-centred signed slider, spacing & terminal bracket toggle:** `-50%`..`+100%` (`0%` = default/off, stored `50..200`), wider Speech Rate / Audio Speed gap, plus toggle button on Audio Speed for `(⚡ 5.18x, ⏩ +10%)` / `(⚡ 5.18x, ⏩ -15%)` in terminals (omitted at `0%`; Audio Speed only);
  - **Voiced thoughts follow Speech Rate (evaluation item 10):** apply `Speech Rate` (in addition to `Audio Speed`) on voiced thoughts too;
  - **TTS speed tweaks (`Ming 3.0 TTS` & `DramaBox`):** handle `Ming 3.0 TTS` 3-value `speed` enum properly (basic-template note + `TTS_SPEECH_RATE_OWN` check) and note `DramaBox`'s dual `Speech Rate` + `duration_scale`;
  - **Spoken-line anger emoji:** change `("emotion", "anger")` in `TTS_MOOD` from `😠` to `💢` (all other 32 entries kept);
  - **TTS page layout:** move `TTS Server`, `Speech Speed`, and `TTS Samplers` (in that order) immediately below `Installation` (`higgsInstallRow()`);
  - **`Providers.yaml` built-in base:** drop the non-builtin `llama-cpp` example block from `DEFAULT_BASE_YAML` to match SkyrimNet Actions v2's seeded file;
  - **Logs › Files session size breakdown:** show total size with `(📄 <logs> + 🖼️ <pictures>)` breakdown beside each session in `logSessHtml()`; omit bracket when `pics == 0`;
  - **Logs › Files Save format dropdown:** format-agnostic buttons opening `Save as .7z` / `Save as .zip` across all three archive actions (`Save sessions`, `Save sessions' pictures`, and the `Viewer` modal);
  - **Basalt allocator UI:** show dense `KV pool` as a ceiling out of `Total` and out of `srv_proc_mem(asked=...)` (fixing the `patch51` item 30 false spill warning) + add optional dense-pack details (`VRAM reserve`, KV context/precision tip, load time - new UI shown first);
  - **Docs nit:** wrap the 903-character `patch52` summary line in `DEVELOPMENT.md` at 120 chars;
  - **Item 15 (+ model selector drag-peek):** Basalt `Name` & `Pack file` boxes fit projected name on Build Plan and GGUF -> Basalt rows; model selector menus let full model titles fit by pushing labels right, with per-row hold-and-drag sideways peek that snaps back to start on release;
  - **Item 25:** Performance Test live per-round speeds while running, picked SkyrimNet prompt info on setup/result, and manual recent-request picker;
  - **Item 23 remainder:** `llama.cpp` Converter's own standalone `python-build-standalone` CPython (isolating panel, `llama.cpp`, and `Basalt`);
  - **Item 12 (all a-g):** Basalt Converter QoL parity (kept between sessions, Build fetches first, Build history + Build again, disk check before Build, card lock/wait, Qwen4 imatrix link, and `tools/quality_suite` check);
  - **Item 28 remainder (all a-c):** GitHub rate-limit handling (optional Settings token for 5,000/hr, release-page Atom/HTML fallback when API exhausted, and second PC querying AI PC's cached panel).
- **Later (for Claude):** SkyrimNet Actions v2 candidate items 1-6 ([notes/skyrimnet-actions-v2.md](notes/skyrimnet-actions-v2.md)).

## Upstream

Last versions checked: [notes/upstream-checks.md](notes/upstream-checks.md).
