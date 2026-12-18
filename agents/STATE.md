# State

Updated 2026-12-18 18:07 UTC.

## Versions

- **Public:** v3.97 Beta (`main`, tag `v3.97-beta`). v3.98 Beta was never released publicly.
- **Latest closed (local pre-release):** v3.98 Beta patch52 - `APP_PATCH = 52`, `APP_RELEASE_TAG = "v3.98-beta-patch52"` (closed 2026-12-18; full gated release and repo zips handed to the owner locally, **not** pushed to GitHub).
- **Latest build on this branch:** `patch52` (final, gated) - `fleet-panel.py` sha256
  `b08753a38bdc3e8de6b8be5a55e9ee2ceb618d267ec8c6f86c610a15f06eb0fb`, at
  [`code/fleet-panel.py`](../code/fleet-panel.py).

## patch52 closing summary

[plans/v3.98-patch52.md](plans/v3.98-patch52.md) - **CLOSED** (2026-12-18).

- **Included (built):** items 33 (TTS Samplers, per TTS), 34 (Audio Speed - stdlib WSOLA), 35 (Speech Rate - native speed steps), 36 (TTS Sampler Guide).
- **Key implementation notes:**
  1. `TTS_SAMPLER_CHIPS` (42 chips in 5 groups) driven by installed `audio.cpp` `model_specs/<family>.json` (`options.request`), cached by mtime/size, with read-only guard when `CONFIG` does not exist yet. Stored per family in `settings.ttsSamplers`. One-time `load_config` migration (`ttsSamplersV1`) moves `ttsCalTemp`/`ttsCalTopK` into `ttsSamplers[<active>]` and removes them along with `TTS_SAMP_KEYS`, `TTS_SAMP_FIELD`, `CAL_REQUEST_KEYS`, and the now-unused `CAL_KNOBS`. Top-level vs `options` routing; prepared-voice start snapshot (`TTS_PREP_SNAP`) + `(⟳ restart)` badge; retry increments set `seed`; `POST /api/tts-specs` added to `RELAY_AUDIO_READ`.
  2. `wav_wsola_stretch()` in Python stdlib (~25 ms periodic Hann frames, 50% overlap, +/-10 ms search with 1-in-4 decimation + full-res refinement). Runs after raw WAV measurement (`tts_measure_record`, runaway, realtime read unstretched audio) and before writing `out-*.wav` and `aq_line_wait()` (including voiced thoughts). Shared 50-200% slider helpers (`pctSliderRngHtml` / `pctSliderSync`) reused by both `tanimHtml` (step 10) and Audio Speed (step 5).
  3. Per-TTS `ttsSpeechRate` inside open **Speech Speed** section (above folded **TTS Samplers**): `Auto - handled by TTS` default, forced `Very slow`..`Very fast` on `higgs_audio_tts`, `dramabox`, `breeze_tts`, `voxcpm2` regardless of Audio Tags (`Normal` strips speed tags; forced steps replace existing speed tags).
  4. Third **TTS** subtab in `PG_SUBS` (`llama.cpp`, `Basalt`, `TTS`): spec-driven "Which chips each TTS takes" matrix table + 26 `PG_TTS` cards in 3 families (`Sampling`, `Speech`, `Diffusion & guidance`), `PG_TTS_REFS` link isolation, right-click `pgPeek` via `data-guide`.
- **Gate & packaging verification (with PowerShell 7.7.1 and Wine 9.0):**
  - `PandorumLLM-v3_98-Beta-patch52.zip` (sha256 `615faf41242e91ba8f45d5faf51becf8a33342a5a4a96a87eae1944484208f1a`, `PandorumLLM.exe` carried forward from patch41 after confirming `launcher-src/` identical): gated twice unpacked - **7,044 ok, 0 FAIL, 1 SKIP** (identical sorted check names across both runs; only the single intentional `.gitattributes` skip; `7c` Wine DPI, `7e` MinGW rebuild, and all `pwsh` checks passed).
  - `PandorumLLM-v3_98-beta-patch52-repo.zip` (sha256 `55f93380d797d92c196627e0ad251bc01538e91bd6135e73327ae998f9ad0a68`): gated twice unpacked - **7,071 ok, 0 FAIL, 3 SKIP** (identical sorted check names across both runs; only the 3 intentional `.exe` skips).
  - 9/9 new `v3.98 Beta patch52` checks green; 9/9 planted faults caught at their exact checks.
  - Playwright visual check passed with zero console/page errors.
  - `CHANGELOG.md` (LF), `README.txt` (CRLF), and `DEVELOPMENT.md` (LF, gotchas 1296-1299) updated.

## Evaluation of patch51 and patch52 (2026-12-18)

[reports/2026-12-18-evaluation-patch51-patch52.md](reports/2026-12-18-evaluation-patch51-patch52.md) - patch51 clean;
patch52 has two faults in item 33 to fix before it is played with (SkyrimNet's samplers reaching four TTS once specs are
installed; a retry stepping a prepared seed), plus eight smaller findings. Where they go waits on the owner.

## Previous closed patch

- [plans/v3.98-patch51.md](plans/v3.98-patch51.md) - **CLOSED** (2026-12-18). `fleet-panel.py` sha256 `ef9880f165f9e478dc2d9762da6ef92c984180000655c697f0bbbb8500e476f0`.

## Deferred to upcoming patches

- **patch53** (recorded / awaiting choice):
  - item 15 (Basalt's Name and Pack file boxes fit the name);
  - item 25 (Performance Test live rounds and prompt choice);
  - llama.cpp converter's own standalone Python (remainder of item 23);
  - open choices: item 12 (which extra llama.cpp Converter features Basalt's converter takes) and item 28's remainder (GitHub quota handling: token, release-page fallback, or querying the AI PC's panel).

## Upstream

Last versions checked: [notes/upstream-checks.md](notes/upstream-checks.md).
