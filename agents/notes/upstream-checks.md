# Upstream checks

The versions last checked - the reference for the next check (routine: [WORKFLOW.md](../WORKFLOW.md), section 6).

| Upstream | Last checked | Version read | Previous reference |
|---|---|---|---|
| llama.cpp | 2027-01-02 | b13895 (`af9545a5`): `--spec-type draft-dfly` for Hy4 Flash; nothing to change | b13760 (28 Dec) |
| audio.cpp | 2027-01-02 | release v0.9.10-preview (`0e4a6bba`, 28 Dec, marked Latest); main read to `c9cdba29` | v0.9.9 (28 Dec) |
| Basalt (jesdga95/basalt) | 2027-01-02 | release v0.12.0 (`09a63c28`) in full; main looked through to `14d8c97c` | v0.11.0 (28 Dec) |
| Basalt-Ada | 2027-01-02 | v0.12.0-ada.3 (`f0a841c9`, 31 Dec): every key the panel writes is taken, `uv.lock` is upstream's | v0.11.0-ada.4 (28 Dec) |
| Basalt-Ampere | 2027-01-02 | v0.12.0-ampere.4 (`223fe496`, 31 Dec): the same | v0.11.0-ampere.4 (28 Dec) |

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

Last report: [the one of 2 Jan 2027](<../reports/Upstream check - Basalt 0.12.0 and its forks, audio.cpp v0.9.10-preview, llama.cpp b13895 (2027-01-02).md>), with six things that do not fit v4.00 Beta patch1.

Read at every Basalt release, beside `tools/basalt-caps-scan.py`: its `docs/changelog/<version>.md` (Upgrading), `cmake/models.cmake` (`BASALT_DEPRECATED_MODELS`), the models and the doc of each key the panel writes in `data/flags.toml` (a key may take other values for a new model), `qwen4exp/serve/loan_moves.hpp` (`own_headroom`), and what each fork has of upstream's main.

One thing to know: llama.cpp's `--moe-cache-fit` may keep a part of its cache in RAM by itself (`--moe-cache-host-mib`), which the panel's projection does not count.
