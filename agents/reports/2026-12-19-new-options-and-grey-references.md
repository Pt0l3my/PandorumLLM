# New llama.cpp and Basalt options, and the Caching Guide's grey references (2026-12-19)

Asked by the owner at 00:09: why some reference text in the Caching Guide is grey, what the server cards should gain,
and how many options llama.cpp and Basalt added.

Approved by the owner at 00:13 ("alright I approve your recommendations, update the showcase"): recorded in
patch55 items 11 and 13, and the Caching Guide showcase is at version 3.

## How many are new

- **llama.cpp b13190 -> b13487** (`common/arg.cpp`, every spelling): 536 -> 547, 11 new, none removed. That is
  8 options:
  - llama-server: `--cache-disk` (`-cdisk`), `--cache-disk-max-size`, `--cache-disk-min-tokens`, `--kv-unified-preempt`
    (and `--no-`), `--chat-input-special` (and `--no-`);
  - every tool: `--moe-cache-fit`;
  - llama-imatrix: `--dkl-probe`, `--probe-chunks`.
  - Outside the common options: llama-quantize `--target-scoring`, and the type `PTQ1_0`.
- **Basalt 0.8.0 -> 0.9.0** (`docs/configuration/basalt_config.schema.json`): 211 -> 215 keys, 4 new, none removed:
  `conversation-idle-seconds`, `reasoning-wrap-up`, `no-prompt-split`, `server.pool-spread`. `peer-reserve-mib` also
  takes a list.
- **Basalt's cache keys, old and new:** 15. The card has 1 of them (`checkpoint-pool-mib`).

## What the cards should gain (proposal)

| Card | Row | Flag or key | Proposal |
|---|---|---|---|
| llama.cpp | Prompt cache (MiB) | `--cache-ram N` | Add; shown when No cache is off |
| llama.cpp | Disk cache folder, size, minimum | `--cache-disk`, `--cache-disk-max-size`, `--cache-disk-min-tokens` | Add, off by default; needs No cache off; experimental; prompts stored as plain tokens (tooltip) |
| llama.cpp | MoE cache fit | `--moe-cache-fit` | Add beside the MoE cache rows; picks only what the card leaves blank; check against Auto fit to VRAM on a build |
| llama.cpp | Save idle slots | `--cache-idle-slots` | Withdrawn from item 11: on by default, which is right; said in the Prompt cache entry |
| llama.cpp | Preemption | `--kv-unified-preempt` | No row: on by default, and pausing beats failing; said in the Unified KV cache entry |
| llama.cpp | Special tokens in chat | `--chat-input-special` | No row: the default is unchanged |
| Converter | probes, scoring, PTQ1_0 | `--dkl-probe`, `--probe-chunks`, `--target-scoring`, `PTQ1_0` | Item 9 |
| Basalt | Reasoning wrap-up | `reasoning-wrap-up` | Add (item 7) |
| Basalt | Idle conversations (s) | `conversation-idle-seconds` | Add (item 7) |
| Basalt | Conversation cache (MiB) | `conversation-cache-mib` | Add (item 11) |
| Basalt | Conversation disk cache (MiB) | `conversation-cache-disk-mib` | Add (item 11) |
| Basalt | peers and pools | `no-prompt-split`, `server.pool-spread`, `peer-reserve-mib` list | No: the card offers no peers or pools |

## The grey references

Grey is patch33's mark for a flag with no Sampler Guide entry. They are not missing rows: the panel does not set these
flags. Ten are grey in the guide; the eleventh grey span is the legend's own example. Proposal: no new card rows;
each flag goes into an entry that already covers it, so all ten turn blue.

| Flag or key | Entry it goes into | Why no row |
|---|---|---|
| `--cache-reuse`, `--context-shift` | Prompt sharing ("what turns it off") | Either one turns prompt sharing off |
| `--slot-save-path` | Disk prompt cache | The manual save and restore the panel never calls |
| `conversation-cache-slots`, `-min-free-mib`, `-eviction` | Basalt: conversation cache | Basalt's defaults suit one player |
| `prompt-cache`, `prompt-cache-root` | Basalt: checkpoint pool | Basalt's defaults (6 and 2048) |
