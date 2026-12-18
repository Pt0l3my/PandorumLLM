# Basalt allocator rows: was there a version with more? (Claude, 2026-12-18 21:50)

The owner, 21:42, on the Antigravity agent's report
([2026-12-18-basalt-allocator-dense-kvpool.md](2026-12-18-basalt-allocator-dense-kvpool.md)): "AG agent claim there is
no regression in allocator UI resources in basalt, but I am pretty sure we had a version where it was properly showing
many different types of rows neatly like it does for llama.cpp."

## Answer

Both are right, about different packs.

- **The many-row report exists, and it is still there.** It is patch48 item 9, built on the owner's request of 13 Dec
  16:07 ("I want consistent allocator UI that says: KV 170 MiB→VRAM just like our llama.cpp version does"), first seen
  on the **Qwen4-35B-A3B MoE pack** (13 Dec 19:25 record). `basaltVramModel()` from patch48 and from patch53, fed the
  same 13 Dec figures in Node, draw the same rows; patch53 adds one ("Free once it loaded"):

  | Row | 13 Dec figure | patch48 | patch53 |
  | --- | --- | --- | --- |
  | Experts | 16.88 GiB VRAM | yes | yes |
  | Weights | 1.94 GiB VRAM | yes | yes |
  | ↳ int8 projections / output head / the rest laid out / token embedding, first rows | 1.32 / 0.47 / 0.12 / 0.02 | yes | yes |
  | Draft head | 0.31 GiB VRAM | yes | yes |
  | KV cache | 0.09 GiB VRAM (/metrics) | yes | yes |
  | Compute | 0.11 GiB VRAM | yes | yes |
  | Total | 19.32 GiB | yes | yes |
  | Free once it loaded | 5.96 GiB | - | yes |
  | Experts in RAM / Checkpoints / Token embedding / Draft codebooks | 3.83 / 0.62 / 0.50 / 0.24 GiB RAM | yes | yes |

  14 rows in patch48, 15 in patch53. Rows were removed only in patch48 itself: "Weights, workspaces and the rest" and
  "In use on the card" (Basalt's /metrics figures for the whole card, other servers included), as item 9 asked.

- **A dense pack never had more rows in any version.** Basalt's start log for the Gemma 4 31B dense packs (11, 16, 17
  and 18 Dec runs) states six figures and no others: VRAM reserve, weights (and the embedding in RAM, the context),
  KV pool, checkpoint pool, VRAM free once loaded. Its /metrics has no memory parts for these packs (only the card's
  use), and its console no `kv` line. Patch53 shows every stated figure except the reserve. Patch44-47 drew /metrics
  parts, which a dense pack does not have: at most "In use on the card", or the start lines when /metrics gave nothing.

  | Figure Basalt states (engine.log) | 13 Dec MoE | 18 Dec dense |
  | --- | --- | --- |
  | expert cache, int8, head, laid out, embedding first rows | yes | - |
  | weights: projections and head | - | 20.55 GiB |
  | dflash2 lanes (draft head), verify window (compute) | yes | - |
  | resident RAM experts, codebooks | yes | - |
  | checkpoint pool, embedding in RAM | yes | yes |
  | KV pool | - | 8.90 GiB |
  | VRAM free with everything loaded | yes | yes |

  A llama.cpp-style compute or output row cannot be drawn for the dense pack from Basalt's words: its start log has
  none.

## The regression: confirmed, and older than the 18 Dec run

The agent's diagnosis holds: patch51 item 30 (`basalt_vram`, `kv = kv or E.get("kvPool")`) shows the KV pool's
ceiling as the KV on the card and adds it to the Total that the spill judge compares with the process's memory. More
evidence:

- **The pool is room, not memory held.** Basalt's process held **23,848 MiB** on the card in all three dense runs
  (16 Dec 18:04, 17 Dec 23:50, 18 Dec 21:23), while the KV row read 4.22, 4.22 and 8.90 GiB. The pool follows the
  card's free VRAM at the start: 4,367 MiB free → 4.15 GiB (11 Dec), 4,295 → 4.22 (16-17 Dec, Server 2 sharing the
  5090), 9,087 → 8.90 (18 Dec, the card alone).
- **The false warning began with patch51, not patch53.** The 16-18 Dec session ran patch51 (its panel log names
  v3.98-p51). Its servers.log has "Shared memory in use: 1.4 GiB" at 17 Dec 21:57 (asked 25,303 MiB, held 23,848).
  The 18 Dec 21:23 one: asked 30,157 MiB, held 26,436 → 3.6 GiB.
- **The 6.61 GiB "in shared memory" is Basalt's page-locked host memory**, as designed: checkpoint pool 4,000 MiB +
  token embedding 2.62 GiB = 6,683 MiB, against 6,764 MiB counted. The same in every run.

## For the patch54 item (the agent's entry stands; to add)

- The KV pool row: Basalt's words, as a ceiling ("up to 8.90 GiB for 233,312 positions"), out of the Total and out of
  the spill judge's figure. With the weights alone asked (21,043 MiB against 23,848 held), no warning.
- Gate: the 16 and 18 Dec engine-log lines; the KV pool never in `asked`; a planted fault puts it back.
- Optional, the owner's choice, as new UI shown first: the reserve (1,024 MiB, "the model's default") as a row; the
  context and KV precision in the KV row's tip; the load time from the start lines.
