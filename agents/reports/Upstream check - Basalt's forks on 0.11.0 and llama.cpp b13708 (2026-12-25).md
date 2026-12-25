# Upstream check - Basalt's forks on 0.11.0 and llama.cpp b13708

25 December 2026, 03:23-03:32 UTC. Asked for by the owner. Read from the repositories' tags and commits; nothing of them was run. The release pages could only be had as old stored copies, so what stands on them alone is not in here. Compared against v3.99 Beta patch13.

| | Checked | Before |
|---|---|---|
| Basalt | v0.11.0 (`14a54d72`, 22 Dec); main to `d7f166a2` (25 Dec) | v0.11.0 ([review](<Basalt 0.11.0 - release review (2026-12-23).md>)) |
| Basalt-Ada | v0.11.0-ada.1 (`d432326f`, 24 Dec) | v0.10.0-ada.2 |
| Basalt-Ampere | v0.11.0-ampere.2 (`3c7a824a`, 24 Dec); .1 came the same day | v0.10.0-ampere.2 |
| llama.cpp | b13708 (24 Dec), 149 commits | b13559 |

## Verdict

- **Nothing in them breaks the panel.** Both forks can be installed with patch13.
- **Two things to do in the panel**, both small and both llama.cpp's: patch14 items 7 and 8.

## Basalt 0.11.0, in short

- Mistral 5 Nano writes about 40 % faster on one card; Qwen4 about 2 %, its fixed-form text up to 2,336 tok/s with a draft window of 32; Muse Glimmer 1.5 about 10 % on greedy chat, and runs 8-bit and STQ packs.
- Gemma 4: its dense and expert parts run side by side, and `logit_bias` works with several requests at once. No figure is given.
- Two cards can split every layer (RTX 50 alone); KV on the SSD (Qwen4); Basalt's web page can change its config file.
- Windows: free RAM and what Windows can still commit are checked apart. No setting was removed.
- What of it did not fit the panel was mended in patch8.

## Basalt-Ada v0.11.0-ada.1 (RTX 40)

- Everything of 0.11.0 on its own kernels. Prompts: NVFP4 weights are unpacked in fewer steps, the 8-bit products take larger pieces in an order the card's cache likes; no figure given.
- **New over upstream:** Looped-Qwen4 adapters (`loop`, `loop-depth`), a direction bank taken out of the stream (`ablate`), `release-vram-commit` on Windows for Qwen4 packs - its own help says the engine can hang if another program then pushes it out of the card. None is needed on a card of the panel.
- **Fixes:** Muse Glimmer frees cached matrices when the KV cache runs short; old packs with a `dflash2/data` section load again.

## Basalt-Ampere v0.11.0-ampere.2 (RTX 30)

- Built on ada.1. **Take .2, not .1:** in .1 some models end at the first draft window of 9 rows or more, and four Qwen4 requests at once crash it.
- **Prompts on RTX 30:** a shorter way to unpack NVFP4 experts and a better order of the work; 8-bit floats converted without a loop. Both are the kernels a Gemma 4 pack with 8-bit parts and NVFP4 experts reads its prompts with. Same results bit for bit; no figure for Gemma 4.
- Mistral 5 Nano has kernels of its own for short and long prompts; Muse Glimmer 1.5 runs as NVFP4 and STQ, and from Q2_0 GGUF.
- **Fixes:** `\d`, `\w` and `\s` in a JSON schema's pattern are understood; `--profile` counts single requests; only a trim asked for empties Windows' working set.
- One setting of its own, `pool-balance` (several cards). RTX 3090 figures of its own: Qwen4 NVFP4 250 tok/s in conversation, 4,012 on a 16K prompt; Muse Glimmer 1.5 NVFP4 127 and 1,122.

**The panel on both forks:**
- Its reader takes both settings files whole, as a TOML reader does (158 engine; 81 and 82 server entries). All 25 settings of the card are there and the same as upstream's.
- The 48 lines and names it reads: 45 the same on Ada and 44 on Ampere; the rest only gained lines, but for Ampere's AVX-512 note, whose wording was read already.
- Python: Pillow 12.3.0 to 13.0.0 and one test package, as upstream. CUDA 13.0.2 as before.
- No row more in `BASALT_BUILD_REFUSES`: the products with MXFP8 and MXFP4 experts have their path from sm_80 on.

## Coming in Basalt's next release (main, 406 commits after 0.11.0)

- LoRA and control vectors by name (`adapter`) in place of the `control-vector` flags, which go; the panel sets none of them.
- `kv-resident` takes `auto` and `host` beside a number, for Muse Glimmer too. The card's field takes a number alone.
- The AVX-512 line gets new words. Checkpoints for texts edited late; one prompt read shared by several conversations; long documents read before the first question.
- Gemma 4: conversations copy the start they share; with experts in RAM and on the SSD the processor could read another expert's bytes - **a fault in 0.11.0 too**, not met where every expert is on the card.

## llama.cpp b13559 to b13708

**Added**
- **MoE cache warm-up** (b13563), on by default: the cache is filled at the start, so the first prompt does not meet it empty. The start takes that much longer; `LLAMA_MOE_CACHE_WARMUP=0` turns it off.
- GLM-5.4 text (b13688). `--prompt-hints` (on by default): a hint in the last message when a tool is asked for by name; requests without tools are as before. `--kv-offload-dir` for more models, not on Windows.
- Llama Chat keeps its settings in a file of the PC (b13630).

**Fixed**
- `--moe-cache-fit`: leaves room for the vision projector (b13564); works with a DFlash drafter, with which it did nothing (b13608).
- A crash on older NVIDIA drivers (b13566). Muse Glimmer's tool calls (b13580, b13691). The converter refuses a checkpoint with a tensor name twice (b13654).

**Changed**
- CUDA speed: several products of one input done together (b13633), small matrices, quantized products on old cards without tensor cores (b13605), the MoE cache filled while the shared expert runs (b13667), DFlash features gathered on the drafter's card (b13681). No figures in the notes.
- `config.ini` moves by itself from `%APPDATA%\llama.cpp` to `%APPDATA%\llama` (b13588). The panel writes none; one made by hand goes on being read.
- The rest is mostly for other cards: 22 OpenCL and 20 Vulkan commits.

**The panel:** no flag it sets was removed, no line it reads changed, the Windows archives are packed as before.

### To do 1: the settings file and the LAN ports (patch14 item 7)

- From b13630 llama-server answers `/storage/settings`: a GET gives Llama Chat's settings and the file's full path, which names the Windows user; a POST writes the file. It does so when it listens on this PC alone and web pages are kept to this PC - which is how the panel starts it.
- The panel's LAN ports pass any path on, and llama-server then sees a request from this PC. So the PC set as Remote PC could read and write it. Nobody else reaches these ports. No key and no prompt is in the file.
- The same gap as Basalt's config editor, closed in patch8 for Basalt alone.

### To do 2: what llama-quantize leaves as stored (patch14 item 8)

- Two rules are new since the panel's table was read (b13518): Quark's `attn_value_res_` and GLM-5.4's `loop_gate_`. The Converter would plan those tensors as quantized; llama-quantize leaves them.
