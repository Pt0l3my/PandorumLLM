# Upstream check - Basalt 0.12.0 and its forks, audio.cpp v0.9.10-preview, llama.cpp b13895

1 January 2027, 23:49 to 23:58 UTC. Asked for by the owner. Read from the repositories' tags and commits; nothing of them was run. Compared against v4.00 Beta patch1. GitHub's release pages could be had for audio.cpp alone; Basalt's own changelog for 0.12.0 stands in its repository.

| | Checked | Before |
|---|---|---|
| Basalt | v0.12.0 (`09a63c28`, 28 Dec), no newer release; main to `14d8c97c` (1 Jan), 674 commits on | v0.11.0, main to `18fa5d9d`; 0.12.0 looked at in part on 29 Dec |
| Basalt-Ada | v0.12.0-ada.3 (`f0a841c9`, 31 Dec) | v0.11.0-ada.4 |
| Basalt-Ampere | v0.12.0-ampere.4 (`223fe496`, 31 Dec) | v0.11.0-ampere.4 |
| audio.cpp | v0.9.10-preview (`0e4a6bba`, 28 Dec), marked Latest; main to `c9cdba29` (1 Jan), 70 commits on | v0.9.9, main to `193b02f4` |
| llama.cpp | b13895 (`af9545a5`, 1 Jan), 135 commits; the tag v1.3.0 is its version number alone | b13760 |

## Verdict

- **All of them run with patch1, but for the two packs of item 1 and Qwen3.6's (item 3).** Every key the panel writes is still taken by all three Basalts, the nine packages of their environment are 0.11.0's, the lines the panel reads are printed as before, the converter needs no file the panel does not fetch.
- **Five things of Basalt 0.12.0 and one of audio.cpp do not fit the panel**, below. None was in the part of 0.12.0 read on 29 Dec.
- **llama.cpp: nothing to change.**

## What does not fit

1. **A start refused: Mistral 5 Nano and Muse Glimmer 1.5 with a number for the KV cache kept on the card.** 0.12.0 takes `kv-resident` for them, as `host` (and `auto` for Muse Glimmer), and refuses a number ("mistral5 supports 0 or host"). The panel goes by the list of models in Basalt's own `flags.toml`, which names them now, so a card that had a part of a Qwen pack's cache in RAM and is given one of these packs is written the number. Shown with the panel's own code: left out on 0.11.0, written on 0.12.0.
2. **The VRAM reserve means less on a Qwen4 pack.** With one request at a time and a prompt of one chunk, 0.12.0 takes the prompt's buffers out of the card's free memory down to the reserve and 128 MiB, and keeps them; 0.11.0 left the reserve and 1 GiB (`own_headroom`, 7824d29b, 17b1cd3c). So up to 896 MiB less is left for a voice server, a game or the desktop on that card. All three builds do it from 0.12.0. The panel's own rule for this (v3.99 patch3, item 22) knows Basalt-Ampere alone, by what 0.10.0 did; on 0.12.0-ampere it adds 1 GiB to what the longer prompts keep anyway.
3. **Qwen3.6-35B-A3B is not in the archives any more** (`BASALT_DEPRECATED_MODELS`), upstream's and both forks'. Its packs are refused at the start. The panel offers them in the Hub and its converter builds them, and nothing says so before.
4. **"Context that fits now" says too little on the next releases.** Gemma 4 counted Windows' share and its reserve twice; d935f5da mends it. It is in v0.12.0-ada.3 and v0.12.0-ampere.4 and on upstream's main, not in v0.12.0. There the card can take up to 768 MiB more than patch1 says, about 19,000 tokens of the 31B in fp16. The figure rights itself once the cache has grown past it. On Basalt 0.12.0 itself it is right.
5. **audio.cpp: a preview counts as newer than its release.** `acpp_ver_key` puts every suffix after the plain number (made for v0.9.2-drama3-base-small), so with v0.9.10-preview installed v0.9.10 would not be offered.
6. **Small figures.** Hy4-flash keeps 512 MiB by itself (256 on the forks; the panel counts 1,536), DeepSeek 384 on the forks. Mistral 5 Nano takes `k8v4` and `nvfp4` on v0.12.0-ampere.4, both experimental. On the forks a `k8v4` cache may be partly in RAM; the panel keeps it on the card.

## Basalt 0.12.0, in short

- Qwen4-35B-A3B writes about 7 % faster on one card (its own figures, RTX 5090); a long prompt stops the other replies for about 27 ms in place of 215.
- Mistral 5 Nano: a race that could end the engine on long prompts is mended.
- Gemma 4: `kv nvfp4`; the 26B with `kv fp8` needs up to 1 GiB less for prompts.
- Muse Glimmer 1.5 reads prompts about 10 % faster and writes about 2 % slower.
- LoRA adapters and control vectors beside the base model (`adapter`). KV cache in host RAM for Mistral 5 Nano and Muse Glimmer 1.5.
- Gone: the five `control-vector*` and `cvec-*` flags; the panel writes none.
- A known fault on Windows with several models in one config (#4961): the panel gives each server a config of one model.

## The forks

- **Basalt-Ada v0.12.0-ada.3:** 0.12.0 and fixes of upstream's main, Gemma 4's among them. Nothing new is refused on RTX 40.
- **Basalt-Ampere v0.12.0-ampere.4:** ada.3 and its own RTX 30 kernels; ampere.2 mended slow Qwen4 prompts that came with ampere.1 (its figure: 21 % on a 3090). No pack the panel lets through is refused. Gemma 4 holds its reserve from here on, as on upstream's 0.12.0: a full card takes shorter prompts than with v0.11.0-ampere.4.

## audio.cpp v0.9.10-preview

- `response_format=pcm` gives raw samples now, where a WAV came before. The panel asks for no format and gets its WAV.
- Mended for voices the panel has: a changed sample in Qwen3-TTS, less RAM while a model loads on Windows. Requests can be given up when their client leaves (`cancel_on_disconnect`, off by default).
- No option of a family the panel offers is gone. None of the caveats the panel shows is lifted.
- Package list: RE-USE's F16 and Q8_0 and Chatterbox Turbo's F16 are gone; the panel offers none.
- **New voices that clone from a sample:**
  - NeuTTS Mini 1: nine languages, one Q8_0 file, needs the sample's transcript. Commercial use is bound to a yearly revenue. No speed published.
  - VoXtream3: no transcript, 12 languages, experimental. CC BY-NC 4.0, which kept it out in patch55.
  - ZONOS3-Small: 39 to 68 GB. mesm-tts: no cloning.
- On main for the next one: decimal points no longer end a sentence, CosyVoice3 no longer stops right after its start, Pokka Mini (built-in voices).

## llama.cpp b13895

- No flag gone, none of the lines the panel reads changed, the Windows archives and their CUDA lines the same.
- New: `--spec-type draft-dfly`, for Hy4 Flash with its DFly2 drafter file alone. The panel does not know it.
- CUDA: faster prompts for Q4_K and Q5_K experts, an overflow in flash attention's sums mended.
- Pictures over 64 megapixels and sound over an hour are refused.

## Proposed for patch2

Items 1 to 6 above, 1 and 2 first. To choose apart: `host` and `auto` as places of the KV cache in Component Placement, and NeuTTS Mini 1 as a voice.
