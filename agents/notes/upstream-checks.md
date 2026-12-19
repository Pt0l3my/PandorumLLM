# Upstream checks

The versions last checked - the reference for the next check (routine: [WORKFLOW.md](../WORKFLOW.md), section 6).

| Upstream | Last checked | Version read | Previous reference |
|---|---|---|---|
| llama.cpp | 2026-12-19 | b13499 (Glimmer 1.5 vision via mmproj - nothing to change) | b13487 (18 Dec) |
| audio.cpp | 2026-12-19 | release v0.9.8-mr3-acemusic (13 Dec, d6b1e19f), no newer; main read to eb242c10 (quote normalisation, Japanese frontend, Beat This - nothing to change) | main b33f06ae (18 Dec) |
| Basalt (jesdga95/basalt) | 2026-12-19 | release v0.9.0 (18 Dec, e013a79b3), no newer; main read to 58307a5e (Gemma 4 converter files, mistral5 `--gpu-mode peer` on six cards - nothing to change) | v0.9.0 (18 Dec) |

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

Last report: [reports/2026-12-18-upstream-check.md](../reports/2026-12-18-upstream-check.md). The 19 Dec check, at
patch55's build, found nothing to change; it is noted in the patch55 plan's build section.
