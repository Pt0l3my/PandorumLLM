# Basalt-Ampere v0.10.0-ampere.1 - release review

22 December 2026, 01:26-01:47 UTC. Asked for by the owner. Read from the release page and the tag's source (`724df566`); nothing of it was
run. The release's list of files could not be read (the fetch service's limit, twice), so the archive's name and sha256 are not confirmed
here; its own workflow packs `basalt-v0.10.0-ampere.1-windows-x64.zip`, the name the panel looks for.

## What it is

- Built on Basalt-Ada v0.10.0-ada.2, so on Basalt 0.10.0. The panel's version before it: v0.7.2-ampere.1. Its settings (`data/flags.toml`,
  270) are Basalt-Ada's of 0.10.0 and one more, `pool-balance`, for several cards.
- The panel knows Basalt 0.10.0 since v3.98 patch57: pack version 3, Conversation idle seconds, Reasoning wrap-up and `/health` while loading
  come with the version by themselves.

## The three refusals (v3.99 patch2, item 9)

| Row of `BASALT_BUILD_REFUSES["ampere"]` | v0.7.2-ampere.1 | v0.10.0-ampere.1 |
|---|---|---|
| Gemma 4 | refused at the first prompt over 16 tokens | runs: `include/basalt/kernels/fp8_mma.cuh` does each FP8 product as FP16 products below sm_89 |
| `hc_fp8` section | refused | runs: `decode/verify/hc8.cpp` turns the rows into BF16 at load, beside the FP8 copy (more VRAM) |
| MXFP8 experts | refused | run: `src/prefill/moe_mxfp8.cu` has an sm_86 path in BF16 |

- All three rows stay as they are: each holds up to v0.7.2-ampere.1 only, so they lapse for the new version without a change.
- Its README still says that `hc_fp8`, `fp8_a8_gemm` and `mxfp8` need sm_89. Those lines are of 11 December, the kernels of 20 and 21 December, and
  the release's own notes name the formats as supported.

## New: Mistral 5 Nano is still refused

- `src/prefill/moe_mxfp8.cu`, `run()`: below sm_89 a product with MXFP4 weights ends the engine - "prefill mxfp8: MXFP4 weights require sm_89 or
  higher". `src/models/mistral5/prompt.cpp`, `expert_products()` sets exactly that.
- So a Mistral 5 Nano pack with MXFP4 experts - the published one, and the panel's own conversion - should load and exit at its first prompt over
  32 tokens (320 with experts off the card). A mixed pack without MXFP4 takes another path.
- v0.7.2 did not know the architecture, so the panel said "runs from Basalt 0.9.0". On v0.10.0-ampere.1 it would now show the pack as fine.
- **Recorded** as patch3 item 21: one row more, for MXFP4 experts, up to ((0, 10, 0), 1).

## New: prompts may use the VRAM reserve

- Read at 01:40, not in the first version of this review. `src/models/qwen4exp/serve/loan_moves.cpp`, `prompt_floor()`: with one session and no
  VRAM reserve set, a prompt read may use the card down to 128 MiB free. v0.7.2-ampere.1, and Basalt and Basalt-Ada 0.10.0, leave the
  model's reserve and 1 GiB more. A reserve that is set as a number is kept to the MiB. Qwen4 (`qwen4exp`) packs only.
- It is there for speed: a long part that had to lend expert slots then reads in memory of its own. In the session of 21 Dec 186 parts lent
  slots: they needed 3.45 GiB, 3.62 GiB was free and 1.68 GiB of it had to stay free.
- Corrected 22 Dec 18:01: the TTS server ran on the other RTX 3090 (gpu1), not beside Server 3 (gpu2). What follows holds for a set-up where they share a card.
- **It matters where something else shares the card.** In that session the TTS server ran on the same RTX 3090 and Server 3's reserve was empty
  ("700 MiB (the model's default)"): the same read would leave the TTS about 170 MiB.
- **Recorded** as patch3 item 22 (the owner, 01:56: a smooth transition whatever a user set in v3.99): the panel writes the number this build needs by itself, so
  that the field means the same on every Basalt, and no expert slot is given up for it. No warning and nothing to set by hand.
- **Until then:** best installed after patch3. Before it, on v3.99 Beta: VRAM reserve 1,700 on the card keeps the room there is today (emptied again after patch3).
- **Going back:** the panel installs a build's newest release alone, over the last one (`basalt_install_worker`), so the way back is a copy of the build's folder made
  before the update, with its server stopped.
- **Defaults** compared between both versions' configuration pages: none that a Qwen4 pack with a DFlash2 drafter meets has changed beside the reserve.
- The engine's log lines the panel reads are the same; its patterns were run on the new wordings.

## On the 24 GB card

- Gemma 4 26B A4B: 14.6 GiB with every expert on the card (its docs): fits.
- Gemma 4 31B: 20.6 GiB before its context (its docs, on 32 GB): no room for a usual context on 24 GB.
- The Qwen4 35B-A3B pack in use needs no new conversion. Of the fixes, a stale pointer in the hyper-connection reads below sm_90 (`2d26a13f8`)
  touches packs with 8-bit copies beside int8 matrices; whether this pack was one of them was not looked into.
- The checkpoint pool's rule is unchanged: it runs with one checkpoint and the block for a save; a pool with no room for both stops the start
  (patch3 item 6 holds as written).

## Order

v3.99 Beta patch3 first, then Basalt-Ampere from the panel's Engines page (corrected 01:58: first said to need no patch).
