# Upstream check before the public release (2026-12-21)

The owner, 21 Dec 00:05: "yeah carry that one out and also for basalt, audio.cpp, and check TTS/SG, etc." Read with git
(blobless clones, nothing run), against patch61.

| Upstream | Last check | This check |
| --- | --- | --- |
| llama.cpp | b13518 (19 Dec) | **b13559** (41 commits) |
| audio.cpp | v0.9.8-mr3-acemusic; main `87edf555` | **no new release**; main `b677fc9b` (19 commits) |
| Basalt | v0.10.0; main `4d7beb5d0` | **no new release**; main `3ed5f168` |
| Basalt-Ada | - | **v0.10.0-ada.1** (main `417b5c4b`) - the panel already reads it (20 Dec) |
| Basalt-Ampere | v0.7.2-ampere.1 | unchanged (`a9e0d930`) |

## llama.cpp b13519-b13559 - nothing for the panel to change

- No change to the server (`tools/server`), its flags (`common/arg.cpp`) or the converter's requirements. The rest is
  backend speed (CUDA MMQ re-quantising IQ2/Q2_K/Q3_K to Q8_0 on load, Vulkan fused MoE kernels and reused command
  buffers, OpenCL and Metal work), new models (`QuarkForCausalLM`; the converter takes Relic-Y2K-20B-Chat), GPT-NeoX's
  activation saved in the GGUF, a pooling type checked on load, and a DFlash draft-device check.
- The converter's `gguf-py` (constants, tensor mapping) moved with the new models; the panel fetches it at the installed
  build's commit, so it follows by itself.

## audio.cpp main - nothing until a release

The panel installs releases only; these arrive with the next one:
- Drama 3: speaker tags kept across text chunks (the owner's TTS); Kokoro and KittenTTS crash fixes with F16 convolution
  weights; Kitten TTS 2 overflow on Vulkan Q4_0; opt-in CUDA graph fusions and a 128x128 flash-attention tile.
- New packages registered: **WeSpeaker** and ReDimNet2+ (speaker embeddings - patch55 item 6 waits for WeSpeaker's
  package in a release), **Overtone** (restores band-limited audio to 48 kHz - not a TTS), Irodori-TTS v5 (Japanese - not
  for SkyrimNet), **DeFormer** (12-stem music separation, CC-BY-NC-4.0 - a candidate beside the Song Generator's separator).
- No new English TTS since the last check.

## Basalt main - nothing until a release

Kernel and Mistral 5 / Muse Glimmer / Qwen4 work; `serve` now names a flag of a model the build left out and says when
`tools/tokenizer.py` is missing. No config key, request field or pack format change. Basalt-Ada 0.10.0-ada.1 carries
Muse Glimmer on Ada (mixed GGUF projections, DFlash, BF16 vision).

## TTS and Song Generator packs

The download dialogs read each pack's files and sha256 from Hugging Face when they open, so a repository's new or
re-uploaded files show without a panel change. Nothing to change.
