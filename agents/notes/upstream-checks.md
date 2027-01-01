# Upstream checks

The versions last checked - the reference for the next check (routine: [WORKFLOW.md](../WORKFLOW.md), section 6).

| Upstream | Last checked | Version read | Previous reference |
|---|---|---|---|
| llama.cpp | 2026-12-28 | b13760 (`5f739719`): `--moe-cache-host-mib`, `--act-type bf16`, the prompt cache saves the conversation going out - nothing to change | b13708 (25 Dec) |
| audio.cpp | 2026-12-28 | release v0.9.9, no newer; main read to `193b02f4` (NeuTTS Mini, VoXtream3, ZONOS3-Small, MesM-TTS, MusicGen, TinyASR for a later release; RE-USE's F16 and Q8_0 and Chatterbox Turbo's F16 packages taken down - the panel offers none of them) | v0.9.9 (21 Dec) |
| Basalt (jesdga95/basalt) | 2026-12-28 | release v0.11.0, no newer; main read to `18fa5d9d` | v0.11.0 (25 Dec) |
| Basalt-Ada | 2026-12-28 | v0.11.0-ada.4 (27 Dec): every key the panel writes is taken, `uv.lock` unchanged | 0.11.0 (25 Dec) |
| Basalt-Ampere | 2026-12-28 | v0.11.0-ampere.4 (27 Dec): the same; since .3 a yes or no where a value is asked for is refused - the panel writes none | 0.11.0 (25 Dec) |

What each check covers:
- **llama.cpp:** flags and defaults the server cards and launchers use; model support with per-model runtimes (which
  architectures have a per-layer embedding table, which load lazily, MoE cache and expert placement, other per-model
  flags); Windows release assets and CUDA lines.
- **audio.cpp:** request options and refusals of the panel's TTS and song families; new TTS fit for SkyrimNet (cloning
  from a sample, English, fast, a package on Hugging Face with sha256); the known caveats of the panel's models against
  the release notes; release assets (`model_specs/` ships in every Windows zip - checked in v0.9.8's CPU zip).
- **Basalt:** config keys and flags, request fields it takes or refuses, pack format, the Windows archive, its CUDA
  runtime, its Python requirements (`uv.lock` - `basalt serve` refuses a venv off the lock), model support; its converter
  (`tools/convert`, `convert.py`): the GGUF and checkpoint readers, their flags, and every file outside `tools/convert` it
  reads (at v0.8.0: `data/draft-vocab/` for Qwen4's MTP head; at v0.9.0 also Mistral 5's release checkpoint, a
  folder with `params.json` and `tekken.json`).

Deferred: llama.cpp as a TTS engine on the panel's TTS page (decided 2026-12-14, revisit later).

Last report: [the one of 25 Dec](<../reports/Upstream check - Basalt's forks on 0.11.0 and llama.cpp b13708 (2026-12-25).md>). The 28 Dec check, before v4.00 Beta, found nothing to change; it stands in the table above and in
[plans/v4.00.md](../plans/v4.00.md). One thing to know: llama.cpp's `--moe-cache-fit` may now keep a part of its cache in RAM by itself (`--moe-cache-host-mib`), which the panel's projection does not count.

**Basalt v0.12.0** (`09a63c28`, 28 Dec), looked at 29 Dec, not a full review: all 26 keys the panel writes are in its `data/flags.toml`; its server's nine Python packages are 0.11.0's (jsonschema is in the test group alone), so the environment stays. Gone: `control-vector*`, `cvec-*`, which the panel does not write. New for Gemma 4: `kv nvfp4`, and the VRAM reserve is kept while the cache grows, so a full card reaches less context than with 0.11.0. Read for patch1 (1 Jan): only Gemma 4 among the packs without experts holds the reserve (`gemma4/session_state.cpp` `kv_back`), the dense families still grow into it, packs with experts lend expert slots. Still to be read: its converter, its page, what the allocator's fit check answers.
