# Drama 3's speed: the owner's "tuning files", and why the panel runs it slowly (2026-12-19)

Asked by the owner at 01:39: "I have been told that TTS can be tuned to perform drastically better. for example Drama 3
apparently can run as fast as Higgs 3 if tuned, it just seems it runs bad on audio.cpp. I have been provided tuning
files." The files: `drama3-tts-test.zip` (sha256 `2d2c8aec...61621e499cd1`). It was read only; nothing from it was run.

## What the zip is

These are not tuning files for audio.cpp. The zip is a test kit for **another engine**, drama-rs, and it holds three files:
- `drama3_tts.py` loads `drama_engine.dll` in-process with ctypes. The DLL is timoncool/drama-rs `engine-0.1.3`,
  Apache-2.0, a fork of apiplant/drama-rs. The script then speaks the lines of `lines.json` in each reference voice.
  It is standard-library Python only. It calls whisper.cpp and ffmpeg only when a clip has no transcript.
- `lines.json` holds six test lines, and `README.md` gives the setup.
- **What the kit needs:**
  - the DLL from the GitHub release;
  - cuBLAS 13 from PyPI (`nvidia-cublas==13.8.0.4`), or the two DLLs from an existing install;
  - the model `apiplant/drama-q4`: about 22 GB, in drama-rs's own layout. It is not GGUF and not loadable by audio.cpp.
    Its routed experts are int4 (group 64); attention, DeltaNet and shared-expert linears are int8.
- **Its claims:**
  - the kit's: RTX 3090, 36 of 36 lines, about 5x real time (a 6 s line in about 1.2 s), 22.5 GB peak VRAM;
  - drama-rs's README: RTX 4090 with the whole model in VRAM, about 8.9x (5.2 ms a frame).

## Why Drama 3 is slow on the panel today

The panel starts audio.cpp's Drama 3 in its slowest placement. `TTS_PACKS["fish_drama3"]["session"]` in patch53 sends
these options; they are what audio.cpp's WebUI starts it with:
- `fish_drama3.disk_experts=true`: routed experts are read from the GGUF on demand;
- `fish_drama3.expert_cache_size=8`: 8 cached experts per layer, the minimum (8 to 256);
- `fish_drama3.cpu_expert_layers=0`;
- pinned in RAM only when the free RAM holds the file.

Drama 3 picks 8 of 256 experts per layer per frame, so a cache of 8 per layer holds one step's experts and little more.
Nearly every frame copies its experts over PCIe, or reads them from disk when they are not pinned. drama-rs measured the
same effect on its own engine (RTX 4090, `--vram-gb` as a smaller card):

| VRAM limit | Experts cached | Cache hits | Speed |
|---|---|---|---|
| whole model | - | - | 7.9x |
| 8 GiB | 3.4 GiB | 61% | 2.95x |
| 5 GiB | 0.4 GiB | 0% | 1.6x |

audio.cpp also has a CUDA speed preset, `fish_drama3.perf_mode=cuda_perf` (from v0.9.6), which the panel does not send.
It turns on fused MoE routing, 256-row attention buckets and device sampling.

For comparison, the owner's timing log of 16-18 Dec (47,979 lines, mostly Higgs, on the TTS 3090) shows a median of
3.6x real time, and 3.44x over all of the lines.

## Two ways to make it fast

### A. Within audio.cpp (proposed first)

On the 24 GB TTS card, keep the experts in VRAM and turn on audio.cpp's CUDA preset:
- `disk_experts=false`, under the family's prefix as the panel sends it today (`fish_drama3.disk_experts`). The spec
  lists these legacy names; audio.cpp's docs also accept the canonical `moe_*` names from v0.9.6. Corrected 19 Dec
  02:05: this line proposed moving to the `moe_*` names, but the panel goes by the names the spec lists.
- `cpu_expert_layers`, audio.cpp's own 24 GB starting settings: 4 for Q4_K experts with a Q8_0 backbone
  (22.91 GiB), 0 for the other packages (Q3_K_S 18.93, Q2_K 15.88, Q4_K backbone 21.77). audio.cpp says these "were
  measured on a 96 GB GPU; physical 16 GB and 24 GB cards have not been tested".
- `fish_drama3.perf_mode=cuda_perf`. Fused arithmetic can change the sampled audio.
- Optional: `fish_drama3.reuse_reference_prefill=true`, which reuses a voice's prefix. It is offline and needs resident
  experts; it changes the output against a monolithic prefill. drama-rs's equivalent cut its first audio from 170 to
  65 ms.
- **When:** the panel chooses resident placement when the TTS GPU's free VRAM holds the file plus headroom. Otherwise
  it keeps today's disk placement, as `pinram` chooses for RAM today.
- **VRAM:** a recogniser co-hosted on the same card (ASR "on") shares the 24 GB. Q3_K_S or Q2_K leave room for it;
  Q4_K experts do not.
- **Unknown:** the speed. audio.cpp publishes no Drama 3 figures, so it must be measured on the owner's 3090.

### B. drama-rs as a second TTS engine (only if A falls short)

A second engine, as Basalt is for LLMs, would need:
- **A server written by the panel:** the C ABI runs in-process, one caller at a time, with `drama_speak`,
  `drama_speak_stream` and `drama_cancel`. The panel talks to TTS over HTTP.
- **Its own Python:** the rule is one environment per engine.
- **Its own model copy:** 22 GB from Hugging Face, besides any GGUF already downloaded.
- **The whole card:** about 22.5 GB; a co-hosted recogniser would move elsewhere.

**What weighs against it:**
- **No CI build for Windows.** drama-rs's release workflow builds Linux only, and only on `v*` tags. The Windows
  `drama_engine.dll` of `engine-0.1.3` was uploaded by hand, so the only sha256 for it is the kit author's
  (`677133F6...041793F`).
- **The kit fetches cuBLAS from PyPI,** outside the github.com / huggingface.co rule. audio.cpp's CUDA 13.3 zip ships
  `cublas64_*.dll` and `cublasLt64_*.dll` (its release workflow copies them), which would serve instead.
- **A single-maintainer fork:** the last engine commit is 15 Oct, engine 0.1.3, CUDA 13 (driver 580 or newer).
- **Panel features would have to be rebuilt:** runaway handling, the voice cache and the reference transcripts.
  drama-rs has its own sentence-level runaway cut and a cached voice reference.

### Licences (labels only)

- **drama-rs:** Apache-2.0.
- **Drama 3 weights:** Fish Audio Community License v1.0, the same for Jmica's GGUF and apiplant/drama-q4.

## A test that settles it (on the owner's PC)

- **The lines:** the same six lines of `lines.json`, the same reference clips and transcripts, on the TTS 3090.
- **The three runs:**
  1. audio.cpp as the panel runs Drama 3 today;
  2. audio.cpp with option A;
  3. the kit, if the owner chooses to run it by hand.
- **Record:** audio seconds and wall time per line, first audio, peak VRAM, and runaways.

## Not read

- The GitHub release page of `engine-0.1.3`: the fetch service's rate limit, twice. Its asset list and any hash it
  states were not seen.

## The owner's choice (19 Dec 01:52)

Option A, recorded as patch55 item 14. The settings also become rows of a new TTS Parameters section, one set per TTS
(item 15).
