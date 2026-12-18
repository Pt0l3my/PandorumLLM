# Upstream check: Basalt 0.9.0, llama.cpp b13487, audio.cpp and new TTS (2026-12-18)

The owner, 18 Dec 22:38: "there has been an update for Basalt (9.0.0) and I want you to check llama.cpp and audio.cpp as
well for recent changes/features. also check audio.cpp repo anything new could be added, and also if any new TTS has been
released outside audio.cpp that could run on audio.cpp and is something useful."

**References.**

| Upstream | Last check | This check |
| --- | --- | --- |
| Basalt | v0.8.0 | **release v0.9.0** (18 Dec, e013a79b3); main is 45 commits past it |
| llama.cpp | b13190 | **b13487** (18 Dec, 297 commits); version tag **v1.2.0** (16 Dec) |
| audio.cpp | v0.9.8, main 196f6ecc | release **v0.9.8-mr3-acemusic** (13 Dec, d6b1e19f); **main read to b33f06ae** (18 Dec, 110 commits past 196f6ecc) |

The panel compared against is patch53. Sources read:
- Basalt: the tags and git logs, `docs/changelog/0.9.0.md`, the config schema, `docs/platforms.md`, the converter
  (`tools/convert`), `serve/prometheus.py` and `serve/engine`. The engine log phrases were counted in `src`.
- llama.cpp: `common/arg.cpp`, `common/common.h`, `src/llama-arch.cpp`, `tools/quantize`, `tools/server/README.md` and
  `.github/workflows/release.yml`.
- audio.cpp: `model_specs/*.json` and `docs/models/*.md`.
- A list of TTS models (wildminder/awesome-ai-voice, at 13 Dec), and the model cards it links.

Nothing was run. GitHub's API is not reachable from this session, so the release asset lists were not read. The 13 Dec
audio.cpp release was read from GitHub's release page, as stored on 15 Dec.

## Basalt 0.8.0 -> 0.9.0

**Nothing the panel uses broke:**
- **Windows archive:** the name pattern is unchanged; `bin/` now also holds `basalt-device`.
- **Build and Python:** built with CUDA 13.0.2, as before. `uv.lock` and `pyproject.toml` are unchanged.
- **Formats:** the config stays at version 2, and no key was removed. The pack format is unchanged: version 2, or 3
  for a pack in parts.
- **What the panel reads:** these are all unchanged.
  - Every engine log phrase the allocator report reads, including `KV pool:`, `weights: projections and head`,
    `checkpoint pool:` and `MiB of VRAM free with everything loaded`. The patch54 KV pool fix stands as planned.
  - The console lines: `loaded`, `ram floor`, `kv`, `engine log:`, errors.
  - The `/metrics` names. Three were only added: conversation parking and lock figures.
- **The start line** now prints `verify-window=` where it printed `spec=`, and adds `requested-spec=`. The panel reads
  only ctx, temp, top_p, top_k and min_p from that line.

**Changes the panel may want (the owner's word):**
1. **New settings.**
   - `reasoning-wrap-up` (`model` by default, or `bare`): how a thinking budget closes. It belongs in the card's
     Reasoning group, beside `answer-room`.
   - `conversation-idle-seconds`: moves a conversation with no turn for S seconds out of VRAM.
   - `no-prompt-split` and `server.pool-spread`, plus a list for `peer-reserve-mib`, are for peers and pools, which the
     card does not offer.
2. **Mistral 5 Nano Preview** (95B, about 7B active, MXFP4). It runs on one RTX 5090 with the experts the card cannot
   hold in page-locked RAM. Basalt's table gives 283 tok/s in conversation with its MTP drafter.
   - **Converting it:** it is converted from Mistral's release checkpoint, a folder with `params.json` and
     `tekken.json` and no `config.json`. The panel's Converter lists only folders with a `config.json`, so the folder
     would not appear.
   - **A ready pack:** `jesdga/Mistral-5-Nano-Basalt` is published on Hugging Face (59.2 GB).
   - **Licence:** the Mistral 5 Ecosystem licence.
3. **A note to correct.** `BASALT_PACK_VERSIONS`' comment quotes 0.8.0 ("every pack written now is version 3").
   - 0.9.0 writes a one-file pack as version 2 again.
   - A one-file pack the Converter built with 0.8.0 is stamped version 3. 0.9.0 runs it, but engines before 0.8 refuse
     it.
4. **Performance Test.** Basalt's new `timings.read_per_second` is the net prompt read, without the conversation
   restore. The panel reads `prompt_per_second`.

**Behaviour the owner may notice:**
- **Trailing assistant turns:** with thinking off, a conversation ending in the assistant's own text is now continued
  as a prefill, as llama.cpp does.
- **Idle conversations** park after their 15 s grace even on a quiet server.
- **Windows:**
  - the first conversation switch no longer stalls for about 8 s;
  - host memory follows the WDDM budget;
  - the engine leaves a scheduled task's below-normal priority.
- **New refusals:**
  - a GBNF grammar nested more than 100 groups deep is refused with a 400;
  - the Kobold, template and token-count routes answer 403 to a page from another origin. The panel calls Basalt
    from Python and sends no page origin.
- **Gemma 4 fixes:** tool values may be JSON-quoted strings, and a first-prompt failure from two readings of free
  memory is fixed.

## llama.cpp b13190 -> b13487

**Nothing the panel writes broke:**
- No llama-server or common option was removed or renamed.
- The ready line ("all slots are idle") is unchanged.
- The Windows CUDA lines are still 12.4 and 13.5, and the archive names are unchanged.
- The version line and the converter's layout are unchanged.

**New options:**
- **The disk prompt cache (experimental).** `-cdisk/--cache-disk PATH`, `--cache-disk-max-size N` (MiB) and
  `--cache-disk-min-tokens N` (1024 by default).
  - Prompts dropped from the RAM cache are kept on disk and survive a restart. It needs `--cache-ram`.
  - The files hold the prompts' tokens as they are, so anyone who can read the folder can read the prompts.
- **`--kv-unified-preempt`, on by default.** When the unified KV cache is full, the newest request is paused and
  recomputed instead of failing. This is a change of behaviour.
- **`--moe-cache-fit`:** picks the MoE cache arguments not given, from free memory and the CPUs.
- **`--chat-input-special / --no-chat-input-special`:** on by default, as before.
- **For the converter:**
  - llama-imatrix `--dkl-probe` and `--probe-chunks`;
  - llama-quantize `--target-scoring auto|estimated|measured`, for `--target-bpw` and `--target-size`;
  - a new type, `PTQ1_0`: ternary, 1.75 bpw, group 128, ftype 143.

**New models:**
- `nemochonk`: Mistral NemoChonk Nano and Flash, which is Basalt's Mistral 5 Nano. MoE, vision, and built-in MTP
  through `draft-mtp`.
- `aion`: Aion Instruct.
- `clef2`: clef-2.
- A new decision type, `nvidia-nemotron-decision` (Nemotron 3.5 Decision 8B).
- `/v1/systemone` gains `number`, `box`, `boxes` and `multiple` for lfm3-d1 and lfm3-d1-omni. The proxy passes decision
  bodies untouched.

**Gains with no panel change:**
- A prompt's shared prefix is now reused across slots, automatically, when it saves at least 256 tokens. SkyrimNet's
  providers share long system prompts.
- Qwen4-35B-A3B's DFlash2 is fixed (#33695).
- PLE metadata is checked for Qwen4 (#29286, #34916).

**What may need a panel change (the owner's word):**
1. `DECISION_TYPES`: add `nvidia-nemotron-decision`, which takes option logits at a final mask of a bidirectional read.
2. `MODEL_ARCH_NAMES`: add `nemochonk`, `aion` and `clef2`. This is cosmetic: a missing name is shown as it stands.
3. The Converter: add `PTQ1_0` to its types, and `--target-scoring` to its target mode.
4. Server card candidates: the disk prompt cache (three settings, with the privacy note), `--moe-cache-fit`, and the
   preemption switch.

## audio.cpp

**The release of 13 Dec.** `v0.9.8-mr3-acemusic` is marked Latest, with 38 assets.
- **The updater:** the panel's `acpp_ver_key` places it after v0.9.8, checked by running the panel's own function. Its
  asset pattern takes any version in the name. The asset names themselves were not read.
- **Fault found: two packs gated on a release that will never come.** The panel holds them for `v0.9.9`, "the first
  release after v0.9.8":
  - LongCat-AudioDiT2 (`"since": "v0.9.9", "next": "v0.9.8"`);
  - YuE2 RS-FTW 4.6B Q8_0 and BF16 (`"since": "v0.9.9", "after": "v0.9.8"`).

  The first release after v0.9.8 is `v0.9.8-mr3-acemusic`, and it carries both: its `model_specs` hold
  `longcat_audiodit2.json` and the RS-FTW files. But `acpp_ver_key` places it before v0.9.9.

  So on that release, the panel refuses LongCat when the TTS starts ("needs audio.cpp's first release after
  v0.9.8 ..."), and greys the RS-FTW variants. To fix: `since` becomes `v0.9.8-mr3-acemusic`, and the "next"/"after"
  wording goes.
- **The LongCat caveat is lifted in that same release.** From 12 Dec (6d912904), `text_normalization` defaults to
  true: "TN is enabled by default with automatic language selection". The pack's caveat "Numbers read as written" stops
  holding from `v0.9.8-mr3-acemusic` (an `until` on the caveat). Its comment and tooltip quote "TN is opt-in".

**On main only, for the next release:**
- **Higgs TTS 3, the main TTS.**
  - `retry_on_token_limit` (request option, off by default) retries an offline chunk once, with full prefill and a
    fresh seed (`seed + 1` when one was given), when it reaches `max_tokens` before EOC. This is the open
    "max_tokens before EOC" defect. The panel today retries the whole line itself.
  - `reference_prefill_mode` gains `full`, which recomputes prompt KV for each chunk, for repetition or long silence
    that `exact` does not cure.
- **`GET /v1/models` now exposes each model's session options and model spec.** The panel reads the spec files from
  the build's folder, so the running server could now be asked instead.
- **Invalid options are answered with 400, not 500.** The words are unchanged, and the panel's dropping of an unknown
  option reads the words, not the status, so it is unaffected.
- **Options added to the panel's families:**
  - IndexTTS-2.5: `trim_tail_noise`, and the fade of the last 20 ms. Unlike the rest of this list, these are already
    in the 13 Dec release.
  - VoxCPM2: `reference_text`, for `ultimate_clone`.
  - Audio8 TTS: `audio8_tts.incremental_streaming`.
  - Drama 3: `duration_sec` and `postprocess_output`, and LoRA voice adapters (`fish_drama3.lora`, `lora_root`).

**The standing caveats review:** the caveats doc of 22 Nov, against both the release and main. None was lifted except
LongCat's (above), and none was added. Each one the panel shows was found still in audio.cpp's docs: ZONOS2, Ming 3.0,
Kitten TTS 2, M5-TTS, XTTS v2, IndexTTS-2.5, Drama 3 and MOSS-TTS-Nano.

**New in audio.cpp, for the panel:**
- **ACE Music V1 Flash** (in the 13 Dec release; experimental): songs from a description and optional lyrics.
  - Packages: F16, Q8_0 (the default) and Q4_0 at `audio-cpp/ACE-Music-V1-Flash-GGUF`.
  - A candidate for the Song Generator.
  - On main, YuE2 adds RS-FTW 4.6B **v2** packages.
- **DialogueSidon2** (main): speaker separation, a candidate for the Voice Sample Cleaner, for samples with more than
  one voice.
- **ReDimNet2+ and WeSpeaker** (main): speaker embeddings. They could compare a take's voice with its sample, which bears
  on the open wrong-voice defect.

**Not for the panel:**
- Chotu-TTS v0.3: English, CPU, no cloning.
- Irodori-TTS v5: Japanese.
- Overtone: restores compressed audio to 48 kHz.
- Haru, Fish Realtime and Fish ATD: speech-to-speech.
- Magenta RealTime 3, and the DBS and DialogueSidon separations as music tools.
- More Gradium Phonon languages and Supertonic Q8_0: preset voices.

## New TTS outside audio.cpp

None of these runs on audio.cpp as published.

| Model (released) | What it is | On audio.cpp |
| --- | --- | --- |
| MakoraTTS 18M Small (7 Dec) | Based on Kyutai's Pocket-TTS. English, cloning from a WAV, 33 inline tags (21 emotions, 9 vocal events, 3 styles), CC BY 4.0. Its card gives no layer details, and its parameter count is said as 18M, 18.2M and 26.4M. | **The closest fit.** audio.cpp's PocketTTS Small family runs Kyutai's 18m. Whether its converter takes Makora's checkpoint and its larger tokenizer is not shown, and no GGUF is published. To watch. |
| VoXtream3 (6 Dec) | KTH. 80 languages, cloning from 3-15 s, full-stream, CC BY-NC 4.0. Has its own GGUF and a llama.cpp CPU path. | Not in audio.cpp. |
| TontaubeV1.1 Turbo (30 Nov) | Cloning, 7 European languages, VibeVoice-1.5B decoder, Tontaube Community licence. | Not in audio.cpp: its predictors are its own. |
| VelvetVoice (28 Nov) | Looked at on 11 Dec. | Still not in audio.cpp. |
| QwenAudio4-TTS-Preview, Seed TTS 3.0, Fish Audio S3 Pro (Dec) | Top of the cloning leaderboards. | API only, no weights. |

Also seen, with preset voices only: Libra-TTS, Quack TTS, Spero-1, tiny-voca-english, Tiny Vanya, TontaubeV1.1 Flash.

## For the owner

Which of these go into patch54's plan:
- **The fault:** LongCat-AudioDiT2 and YuE2 RS-FTW gated on v0.9.9, and LongCat's lifted caveat.
- **Basalt:** the new settings, the Mistral 5 Nano source, and the pack-version note.
- **llama.cpp:** the decision type, the model names, PTQ1_0 and `--target-scoring`, and the server card candidates.
- **audio.cpp, for the next release:** Higgs's `retry_on_token_limit`, and model options read from `/v1/models`.
- **Candidates:** ACE Music V1 Flash for the Song Generator, DialogueSidon2 for the cleaner, and a speaker-embedding
  voice check.

New UI is shown as a showcase first.

## Addendum (23:20): Higgs's `retry_on_token_limit` against the panel's EOC handling

The owner asked: "does this finally solve the EOC handling issues we get? can we remove our TTS calibration and EOC
handling?"

**What audio.cpp's option does** (main, 28f42105, 14 Dec; not in `v0.9.8-mr3-acemusic`, the 13 Dec release):
- An offline chunk that reaches `max_tokens` before EOC is generated once more, inside the server.
- The retry uses the same `max_tokens`, `seed + 1` (or a new random seed), and a full prefill: the cached reference
  KV is not reused.
- A second failure still returns the error. Streaming gets no retry.
- Its test checks that the retry gives the same PCM as a direct full-prefill run. It measures no failure rate.
- The retry changes nothing about why the model runs past its end.

**The field, 16-18 Dec (Higgs 4B Q8_0, audio.cpp's log and the panel's):**
- 1,963 speech requests; 62 reached `max_tokens` before EOC (3.2%).
- The panel's retry saved 60 of them; 2 lines were lost after three attempts.
- 108 s were lost in all, a median of 1.7 s each.
- The panel's longer record (`tts-timing.csv`, 47,979 lines) agrees: 1.1% needed a second take, 55 a third, and 2.5%
  of synthesis time was spent on failed takes.
- Lines under 20 characters were retried at 1.3%, which no longer matches the open defect's "~50% of short inputs"
  from September.

**What can go, and what cannot:**
- **The per-line token cap and its calibration stay.** audio.cpp's retry fires only when the cap is reached. With no
  cap sent, Higgs runs to its default of 2048 tokens, about 80 s of audio, before it fails. The cap keeps a runaway
  at about 2 s.
- **The cps and lead-in calibration stays.** It times the proxy's speech, not EOC.
- **The retry loop could shrink.** audio.cpp would make the second attempt itself, saving a round trip and the
  panel's 0.2 s pause, with a full prefill. The panel would keep:
  - one outer retry with its escalated cap, since audio.cpp keeps the same cap;
  - its allocation waits, which have nothing to do with EOC.
- **The cost:** a runaway that audio.cpp rescues no longer reaches the panel, so the EOC record would undercount.
  It would have to read audio.cpp's `higgs_audio_tts.generator.retry_on_token_limit` trace from the server log.
  Whether that trace appears at the log level the panel runs with is not checked.
- **The EOC record and the chunk-size calibration stay.** They are how a change is measured.

**What may lower the rate itself:** audio.cpp ties repetition or long, mostly silent output on repeated cloning
requests to its cached reference prefill. `higgs_audio_tts.reference_prefill_mode=full`, a session option in the
server config, recomputes that prefill for every chunk, at more prefill time. A session with `full` against one with
`auto`, comparing runaway rates, would show whether it helps. Both options need a build from main or the next
release.
