# Upstream check: Basalt 0.10.0 and llama.cpp b13488-b13518 (2026-12-19)

The owner, 19 Dec 15:23: "Basalt 0.10: yes look into what the update adds. llama.cpp: same, take a look."

**References.**

| Upstream | Last check (18 Dec) | This check |
| --- | --- | --- |
| Basalt | release v0.9.0 | **release v0.10.0** (19 Dec 13:20 UTC); main read to `4d7beb5d0` |
| llama.cpp | b13487 | **b13518** (19 Dec, 31 commits) |
| audio.cpp | v0.9.8-mr3-acemusic | no new release; main at `87edf555` |

The panel compared against is patch56. Read only, never run.

## Basalt 0.10.0

**Nothing the panel uses changed.**
- Every key the panel writes to a card's config (24) is in 0.10.0's `basalt_config.schema.json`. The schema changed
  four lines: the descriptions of `kv` and `no-prompt-split` (now "Qwen4-35B-A3B peer mode").
- The lines the panel reads from Basalt's start (`loaded`, `ram floor`, `kv`, `engine log`, `ready`, `error:` and the
  warnings) are unchanged. The `slots` line may now end with "(requested --max-running N, check KV capacity with
  --kv-pool ...)"; the panel does not read that line.
- New warnings the panel shows as Basalt's notes, as it shows any: a repetition penalty in the server's defaults with
  top-k, top-p and min-p all off; an elastic KV that cannot back one full context; idle sleep unloading for lack of RAM.
  With Fit max tokens on, Basalt logs "max_tokens N shortened to M".
- Multi-card changes (`--gpu-mode peer` up to six cards on Mistral 5 Nano; refused on Muse Glimmer) do not touch the
  panel, whose card is one server on its card. The Responses API change does not either: the panel serves chat
  completions.

**What it adds:** Muse Glimmer 1.5 30B (dense, 17.98 GiB NVFP4 pack with Meta's DFlash 2 drafter, `--vision dynamic`
only; 292 tok/s in conversation on one RTX 5090 with the drafter, 91 without) - patch57 items 17, 18 and 20.

## llama.cpp b13488-b13518

**Nothing the panel uses changed.** No server flag was added or removed (`common/arg.cpp` has no option change).
- **b13489** (with b13509 and b13514): Muse Glimmer 1.5's pictures and video - the `muse-glimmer-1.5` projector, an
  mmproj GGUF of that type. Its text ran already (`MuseGlimmerForConditionalGeneration`). For patch57 item 19.
- **b13502:** CUDA MXFP4 matrix products for a few rows (speed).
- **b13516:** the KV cache is re-created when flash attention resolves to disabled (a layout and speed bug).
- **b13515, b13517:** the router's `/v1/models` context length, and its paths without `u8path()`. The panel runs no
  router: each card is one `llama-server`.
- **b13518:** NemoChonk (Mistral 5 Nano) recurrent rollback.
- The rest: OpenCL, SYCL, Vulkan and WebGPU kernels, and a new pre-tokenizer regex engine (b13495, b13501).
