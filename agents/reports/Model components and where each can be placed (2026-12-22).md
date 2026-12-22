# Model components and where each can be placed (22 Dec 2026)

The owner, 22 Dec 20:19: "I was thinking about implementing micro boxes for model component that can load on various hardware, for example the LLM itself
loads on the GPU its allocated to but other things such as KV cache perhaps could be loaded on RAM or CPU or SDD? can you look into all types of model and
their subcomponents that can be allocated separately on different hardware?" - the boxes clickable, with a list of hardware showing capacity and free space, in
step with the server card both ways. 20:20: "also allow them to be dragged and dropped to link to different hardware (but they will still stay inside server's
LLM box)".

Read in source, not run: llama.cpp main `107750a` (22 Dec), Basalt main `4927d6f` (22 Dec) and Basalt-Ampere v0.10.0-ampere.1, audio.cpp main `488cdc6f` (21 Dec).
Working drawing: "Model components showcase" (`showcases/model-components/`). Nothing is built and nothing is recorded as an item.

## Words

- **Component**: a part of a loaded model that takes memory of its own. **Placement**: where it sits; **offloading**: moving it off the graphics card (llama.cpp uses
  the word the other way round: onto the card).
- **RAM and CPU are one place**: what sits in RAM is computed by the CPU, or copied to the card when needed. **SSD** is storage alone: nothing is computed there.

## llama.cpp

| Component | Server's card | Another card | CPU + RAM | SSD | Setting | On the server card today |
| --- | --- | --- | --- | --- | --- | --- |
| Layers | default | Tensor Parallelism | by layer | no | `--n-gpu-layers` | yes |
| Experts (MoE) | default | with Tensor Parallelism | by layer, with a cache on the card | no | `--cpu-moe`, `--n-cpu-moe`, `--moe-cache-mib` | yes |
| KV cache | default, beside its layers | with Tensor Parallelism | all or nothing | Linux and macOS only, sparse-attention models | `--no-kv-offload`, `--kv-offload-dir` | no |
| Vision projector | default | yes | yes | no | `--mmproj-device` (merged 20 Aug), `--no-mmproj-offload` | no |
| Draft model in a file of its own | default | yes | yes | no | `--spec-draft-device`, `--spec-draft-ngl` | no: it follows GPU layers |
| Prompt cache | no | no | default | behind the RAM one | `--cache-ram`, `--cache-disk` | yes |
| Context checkpoints | no | no | always | no | none for the place | amount only |
| Token embedding | no | no | always ("very little benefit" on the card, `llama-model.cpp`) | no | none | - |

- `--no-kv-offload` makes the CPU do the attention ("all nodes between the KV store and the attention output are run on the CPU", `llama-graph.cpp`).
- `--kv-offload-dir` stops with an error on Windows, so the panel cannot offer it.
- A drafter built into the model (MTP) has no placement of its own.
- A part on another card needs both cards in the server's pin and the model held to its own with `--device`. Tensor Parallelism already pins several.

## Basalt

| Component | Server's card | Another card | CPU + RAM | SSD | Setting | On the server card today |
| --- | --- | --- | --- | --- | --- | --- |
| Shared weights, drafter | always | `gpu-mode` | no | no | `gpu`, `gpu-mode` | no |
| Experts (MoE) | as many as fit | `gpu-mode peer`, by model | what does not fit | what fits in neither | `expert-cache`, `resident-experts`, `resident-budget-gib` | yes |
| KV cache | default | `gpu-mode` | some Qwen models: `kv-resident` | in main, not in 0.10.0: `kv-disk` (Flash-Next, Qwen4-35B-A3B) | as named | no |
| Image encoder | for each picture | Flash-Next alone | waits there; runs there on Flash-Next alone | no | `vision` | off / dynamic / cpu |
| N-gram table (Qwen4-35B-A3B, DeepSeek, Hy4-flash) | no | no | yes | default | `ple-io` | yes |
| Parked conversations | no | no | yes | yes | `conversation-cache-mib`, `conversation-cache-disk-mib` | yes |
| Checkpoints, token embedding | no | no | always | no | `checkpoint-pool-mib` | amount only |

- **Gemma 4 on Basalt:** its KV cache cannot leave the card and it refuses several cards in peer mode. Movable: experts (26B), parked conversations. The image
  encoder already holds no VRAM between pictures.
- **What a KV cache in RAM costs** (Basalt's own test, Qwen3.8-27B, RTX 5090, no drafts): 45.4 tok/s with none in RAM, 14.6 with 32K positions, 8.6 with 64K,
  4.7 with 128K. Prompt reading stays close (4,345 against 4,183 tok/s at 128K).
- With `kv-resident`, only the positions past N go to RAM, so a short conversation costs nothing.

## audio.cpp and lip sync

| Component | Server's hardware | Another card | CPU + RAM | SSD | On the panel today |
| --- | --- | --- | --- | --- | --- |
| A whole model | default | yes | most | no | yes (Live Network's menus) |
| Experts: Drama 3, ZONOS 2 and 3, Ming3, others | yes | no | by layer | yes | TTS Parameters |
| Codec: Drama 3, Irodori | default | no | yes | no | TTS Parameters |
| Voice encoder: ZONOS 2 and 3 | yes | no | default | no | TTS Parameters |
| Higgs; the lip-sync model | moves whole | moves whole | moves whole | no | yes |

## Which moves are worth making

- **Worth it:** vision projector to another card; parked prompts and conversations to RAM and SSD; experts partly to RAM when a model does not fit; a voice
  encoder on the CPU.
- **Only to make something fit:** draft model on another card; codec on the CPU; layers in RAM.
- **Costly:** KV cache in RAM. The menu should say so at the choice.

These are judgements from what each engine does, except the KV figures above. None was measured on the owner's PC.

## Proposed design

1. A server box holds its model's box; the box holds a row for each component: name, place in the hardware's colour, size. A model box folds to its title.
2. A row's click opens the hardware menu: each place with capacity, free space, what the move costs, and the reason where it cannot go. Dragging a row onto a hardware box
   does the same; a wrong place turns red with the same reason. The row stays in its model's box.
3. Components that can be divided (experts, layers) also get a slider: how many layers sit in RAM.
4. An SSD box joins the hardware row.
5. **One place holds each setting: the server card's.** A menu, a drop and the card write the same field, so there is nothing to keep in step. What each component may do
   comes from one table by engine, architecture and build, read by page and server alike, as `NET_WHY` is today.
6. A change waits for the server's next start: marked on the row, with Restart and Undo.
7. New settings on the llama.cpp card: KV cache in, Vision projector on, Draft model on. On Basalt's: `kv-resident`, shown for the models that take it.
8. Sizes: measured at the last start where there is one (the allocation report), else from the file's header and marked as an estimate.
9. On Remote Access the boxes are shown, not changed.

## To settle when it is planned

- Which cards one llama.cpp server can span when they need different builds; Tensor Parallelism's own check applies.
- Several cards in one Basalt server (`gpu-mode`) is a larger piece and is left out here.
- Updates from the released v3.99 Beta: new fields start at today's behaviour, so nothing changes until one is set.
