# Report: Basalt Allocator UI on Dense Packs & `patch51` Item 30 False Spill Warning

Written 2026-12-18 by Antigravity for Claude, after checking the owner's `patch53` screenshot, the matching log archive (`PandorumLLM-logs-20261218-212303.zip`), and a `patch50` -> `patch53` diff of `fleet-panel.py`.

---

## Summary

The owner noticed that the Basalt allocator UI on a dense Gemma-4 31B run (`Glistening-Citrus-31B.F8-MLP-NVFP4-TEXT.basalt`) showed far fewer rows than `llama.cpp` (and fewer than earlier MoE Basalt runs), and suspected a recent regression.

Investigation found **two separate things**:

1. **No rows were removed between `patch50` and `patch53`** - the sparser table is because this run is a **dense 31B pack with no drafter**, whose `engine.log` only prints 4 memory lines. All MoE/drafter rows remain intact in `basaltVramModel()`.
2. **There IS a real regression from `patch51` item 30 (`kvPool`), visible directly in the owner's screenshot:** the panel displayed a **false red warning** (`Shared memory in use: 3.6 GiB of this server is in system RAM, not on the card`) on a 32 GiB RTX 5090 that still had **8.87 GiB of VRAM free** right after load (`8.57 GiB` free in `nvidia-smi`).

---

## 1. Diff Check (`patch50` -> `patch53`)

Compared `basalt_engine_start()`, `basalt_start_lines()`, `basalt_report()`, `basalt_vram()`, and `basaltVramModel()` between `PandorumLLM-v3_98-beta-patch50-repo.zip` and `patch53`:

- `basalt_engine_start()` (`L66948-67017`): unchanged MoE parsers (`experts`, `int8`, `native`, `head`, `laid`, `embVram`, `compute`, `ramExperts`, `checkpoints`, `embRam`, `codebooks`, `draft`, `ple`); `patch51` item 30 *added* `kvPool`, `kvCtx`, and `freeLoaded`.
- `basalt_vram()` (`L53689-53706`): identical except for the single line added by `patch51` item 30 (`L53700`):
  `kv = kv or E.get("kvPool") or 0.0`
- `basaltVramModel()` (`L108732-108820`): still renders every MoE/drafter row (`Experts`, 5 `Weights` sub-rows, `Draft head`, `Compute`, `Experts in RAM`, `Draft codebooks`, `Experts on the disk`, `Per-layer embeddings`).
  *(Earlier in `patch48` item 9, two pre-patch48 card-wide rows - "Weights, workspaces and the rest" and "In use on the card" - were intentionally removed from the UI because they mixed other servers on the same GPU; those figures stay in `allocator.log`.)*

### Why this screenshot only showed 8 rows

For a dense Gemma-4 31B pack with no drafter, Basalt's `engine.log` (`20261218-212303_basalt-engine_Glistening-Citrus-31B.F8-MLP-NVFP4-TEXT.log`) emits only these memory lines:

```text
12-18 21:23:39 basalt gemma4: VRAM reserve: 1024 MiB (the model's default)
12-18 21:23:39 basalt gemma4: weights: projections and head 20.55 GiB (FP8, the MLP NVFP4), embedding 2.62 GiB in RAM; context 24576 x 1 sessions, fp16 KV
12-18 21:23:44 basalt gemma4: KV pool: 8.90 GiB for the running slots' logits (70 MiB each at least), rings and cells, 233312 positions in all (40.0 KiB each)
12-18 21:23:45 basalt serve: checkpoint pool: 4 checkpoints of 800.0 MiB and one for a save, 4000 MiB page-locked
12-18 21:23:45 basalt serve: 9087 MiB of VRAM free with everything loaded
```

So `basaltVramModel()` rendered:
- `Weights`: `20.6 GiB -> VRAM`
- `KV cache`: `8.90 GiB -> VRAM`
- `Total`: `29.5 GiB -> VRAM`
- `Free once it loaded`: `8.87 GiB`
- `Checkpoints`: `3.91 GiB -> RAM`
- `Token embedding`: `2.62 GiB -> RAM`
- `Held on the card`: `25.8 GiB`
- `In shared memory`: `6.61 GiB`
- *(plus the false red spill warning below)*

---

## 2. Real Regression (`patch51` Item 30): False Shared-Memory Spill Warning

### Evidence from the 2026-12-18 21:23 run (`20261218-212303_allocator.log` + screenshot)

| Source | Measurement |
| --- | --- |
| Card total (`nvidia-smi` / `/metrics`) | `32,607 MiB` (`31.84 GiB`) dedicated |
| Basalt `/metrics` (at load) | `23.28 GiB` in use on the card of `31.84 GiB` |
| Basalt `engine.log` (at load) | `9,087 MiB` (`8.87 GiB`) of VRAM free with everything loaded |
| `nvidia-smi` (at load) | `23,836 MiB` (`23.28 GiB`) used by all processes, `8,771 MiB` (`8.57 GiB`) free |
| Windows GPU counters (at load, pid 8256) | `23,848 MiB` (`23.29 GiB`) dedicated, `6,764 MiB` (`6.61 GiB`) shared |
| Windows GPU counters (in screenshot, after 1 prompt) | `25.8 GiB` dedicated, `6.61 GiB` shared |
| Intentional pinned/mapped RAM from `engine.log` | `3.91 GiB` checkpoints + `2.62 GiB` token embedding = **`6.53 GiB`** (accounts for the `6.61 GiB` Windows shared counter) |
| Panel `bvram["total"]` | `20.55 GiB` weights + `8.90 GiB` `kvPool` = **`29.45 GiB`** |
| Panel `procMem.short` (`asked - dedicated`) | `29.45 - 25.8 =` **`3.6 GiB`** -> red banner: *"Shared memory in use: 3.6 GiB of this server is in system RAM, not on the card"* |

### Root cause

1. In `basalt_vram()` (`L53699-53705`):
   ```python
   kv = G["kv"] / 1048576.0 if G.get("kv") else (S.get("kvNow") if S.get("kvNow") is not None else S.get("kv") or 0.0) * 1024.0
   kv = kv or E.get("kvPool") or 0.0                       # a dense pack's, from engine.log (item 30)
   ...
   if out.get("weights"):
       out["total"] = sum(out.values())
   ```
2. For dense Gemma-4 31B, `/metrics` reports no `gpu.kv` part (`G.get("kv")` is absent), so `basalt_vram()` falls back to `E["kvPool"]` (`8.90 GiB`).
3. However, `KV pool: 8.90 GiB` is **not** fully committed to physical VRAM at load time (proof: `20.55 + 8.90 = 29.45 GiB` on a `31.84 GiB` card would leave `<= 2.39 GiB` free, yet Basalt itself logged `8.87 GiB` free and `/metrics` showed `23.28 GiB` used; dedicated memory only grew from `23.29 GiB` to `25.8 GiB` after serving a 4,255-token prompt).
4. `basalt_report()` (`L53675`) passes `asked=rep["bvram"].get("total")` (`29.45 GiB`) to `srv_proc_mem()`. Because `asked` includes uncommitted `kvPool` ceiling while Windows' shared-memory counter naturally shows `6.61 GiB` for the intentional RAM checkpoints + RAM embedding, `proc_mem_judge()` sees `dedicated < asked` with `shared > 0` and falsely declares a `3.6 GiB` VRAM-to-RAM spill even though the GPU has >8 GiB free.

### Suggested fix (recorded for `patch54`)

- Track whether `kv` came from a **backed** source (`/metrics` `G["kv"]` or `S["kvNow"]`) vs a **pool ceiling** (`E["kvPool"]` / `S["kv"]` when `kvNow` is absent).
- Do **not** include an uncommitted `kvPool` ceiling in `asked=` passed to `srv_proc_mem()` (or only pass committed parts to `srv_proc_mem()`), so healthy dense packs with gigabytes of free VRAM do not trigger false red spill banners.
- In `basaltVramModel()`, label/tooltip `KV cache` clearly when displaying the `kvPool` ceiling (e.g. `up to 8.90 GiB` or noting elastic pool ceiling vs backed VRAM) and consider whether `Total` should reflect committed VRAM vs pool ceiling (`≈` / `up to`).

---

## 3. Optional Extra Detail Available for Dense Packs

If the owner wants dense Basalt packs to feel as informative as `llama.cpp` / MoE Basalt reports, these figures are already present in `engine.log` and `srv_slot*.log` and are currently dropped once serving:

- `VRAM reserve: 1024 MiB (the model's default)`
- Weight quantization detail on `Weights`: `(FP8, the MLP NVFP4)`
- KV pool detail: `context 24576 x 1 sessions, fp16 KV` / `233,312 positions (40.0 KiB each)`
- Checkpoint breakdown: `4 x 800 MiB + 1 save`
- Load summary from console start lines: `loaded 23.2 GiB in 5.9 s (cuda0 20.6 GiB, ram 2.6 GiB)`

---

## 4. Related `patch54` Item Recorded in the Same Turn

Also recorded in `agents/plans/v3.98-patch54.md` (commit `09b6758`):
- **Logs › Files Save archive format dropdown (`.7z` or `.zip`):** format-agnostic Save button (drop `(.7z)` from label) opening a dropdown with `Save as .7z` and `Save as .zip` (backend extends `api_logs_save()` with `format: "7z" | "zip"`, using stdlib `zipfile` through the existing `log_scrub` pipeline).
