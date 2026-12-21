# audio.cpp v0.9.9 - release review (2026-12-21)

Asked by the owner at 23:55 on 21 Dec with the release's link. The review he set for every audio.cpp release: what the panel must
change, whether the known audio.cpp faults of the panel's models are fixed, and new TTS for SkyrimNet. Read from the release page and
the source (`488cdc6f` against `d6b1e19`, v0.9.8-mr3-acemusic); nothing of it was run.

## Result

- **The panel needs no change to run it.** The updater's file patterns match the Windows CUDA 13.3 pair, the version sorts above
  v0.9.8-mr3-acemusic, and every option the panel sends is still in the specs. The refusal text for an unknown option is unchanged and
  still read right (tested on both forms); such refusals now come back as HTTP 400, which the panel handles like any other code.
- **Files:** `audio-v0.9.9-bin-windows-x64-cuda13.3.zip` (276 MB, sha256 `fa125a53…2cd3f0`) and
  `audio-v0.9.9-cudart-windows-x64-cuda13.3.zip` (549 MB, `a93baa4b…375c89`). Architectures 75 to 120: both cards.

## Known faults of the panel's models

| Fault | v0.9.9 |
|---|---|
| Higgs: a runaway line fails at the token limit | Retried once inside audio.cpp with a full prefill (`retry_on_token_limit`). The panel already sends it where the build's spec names it (v3.98 patch55, item 1), so it starts with this build. |
| The model file kept in RAM on Windows | Not fixed. `binary.cpp` is unchanged and no family gained a `release_storage()`. "Free RAM after Load" stays needed. |
| MOSS-TTS Nano | A data race fixed (#1701). The Q8_0 drift note still stands. |
| The other caveats the panel shows (IndexTTS2, KittenTTS 2, Drama 3, XTTS v2, Ming3, ZONOS2, M5, Reverb) | Their documents say the same. No caveat is taken off. |

## What else changes for the panel's voices

- **Higgs:** `reference_prefill_mode` gains `full`. audio.cpp's advice is `exact` first, then `full` if repeats or silent output go on.
  The panel's menu takes its values from the spec, so it shows by itself; its guide text names only auto and exact.
- **Drama 3:** a speaker tag is carried over to the next chunk of a long line; with the experts staged and pinned in RAM, a prefill
  now uploads one group while the last one computes (`moe_overlap_prefill`, on by default, CUDA). LoRA voices and an exact duration
  are new options.
- **Qwen3-TTS:** voice cloning brought in line with the Python original (#1592): the voices may sound different.
- **ACE Music:** `mem_saver` still works and is deprecated for `mem_saver_level`: 1 is the old switch, 2 also releases the language
  model before rendering.

## Waiting items it opens

- **DialogueSidon2 in the Voice Sample Cleaner** (v3.98 patch56, item 2; approved 19 Dec): the release has `dialogue_sidon2`, with
  packages Q8_0 (625 MB) and F16 (800 MB). CC BY-NC 4.0.
- **A take's voice checked against its sample** (v3.98 patch56, item 3; approved 19 Dec): the release has `redimnet` and `wespeaker`,
  now with audio.cpp's own packages (50.5 MB, Apache-2.0; 26.5 MB, CC BY 4.0). The conversion on the PC and its Python environment
  are no longer needed, and WeSpeaker no longer waits.

## New models

- **For SkyrimNet: none.** Irodori-TTS v5 speaks Japanese. Chotu-TTS v0.3 is CPU only, without voice cloning. Phonon's ten new
  packages are for other languages and are CC BY-NC.
- **For the Song Generator:** YuE2 RS-FTW 4.6B v2, Q8_0 (5.60 GB) and BF16 (9.54 GB), in the repo the panel already downloads from.
- **Not for the panel:** Fish Realtime (speech in, text out), Overtone, DeFormer (gated, non-commercial), Beat This!, GigaAM VAD.

## Proposed, not recorded

1. DialogueSidon2 and the voice check, as approved, on audio.cpp's own packages.
2. YuE2 RS-FTW 4.6B v2 in the Song Generator's list.
3. ACE Music's Memory saver as Off, 1 and 2 where the build's spec names `mem_saver_level`.
4. The Reference prefill guide text: `full` added.
