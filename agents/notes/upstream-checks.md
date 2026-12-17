# Upstream checks

The versions last checked - the reference for the next check (routine: [WORKFLOW.md](../WORKFLOW.md), section 6).

| Upstream | Last checked | Version read | Previous reference |
|---|---|---|---|
| llama.cpp | 2026-12-11 | b13190 (newest version tag v1.1.1, 4 Dec) | b13033 (6 Dec) |
| audio.cpp | 2026-12-11; specs re-read 2026-12-16 | release v0.9.8 (8 Dec, 423d43fc); main read to 196f6ecc (10 Dec) | v0.9.7; main 2d58fb25 (6 Dec) |
| Basalt (jesdga95/basalt) | 2026-12-15 | release v0.8.0 (15 Dec) | 0.7.3; main e93ed1a (11 Dec) |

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
  reads (at v0.8.0: `data/draft-vocab/` for Qwen4's MTP head).

Deferred: llama.cpp as a TTS engine on the panel's TTS page (decided 2026-12-14, revisit later).
