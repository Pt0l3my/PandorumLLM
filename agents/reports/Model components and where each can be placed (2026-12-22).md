# Model components and where each can be placed (22 Dec 2026)

The owner, 22 Dec 20:19: "I was thinking about implementing micro boxes for model component that can load on various hardware, for example the LLM itself
loads on the GPU its allocated to but other things such as KV cache perhaps could be loaded on RAM or CPU or SDD? can you look into all types of model and
their subcomponents that can be allocated separately on different hardware?" - the boxes clickable, with a list of hardware showing capacity and free space, in
step with the server card both ways. 20:20: "also allow them to be dragged and dropped to link to different hardware (but they will still stay inside server's
LLM box)".

Read in source, not run: llama.cpp main `107750a` (22 Dec), Basalt main `4927d6f` (22 Dec) and Basalt-Ampere v0.10.0-ampere.1, audio.cpp main `488cdc6f` (21 Dec).
Working drawing: "Model components showcase" (`showcases/model-components/`). Recorded as v3.99 patch6's items 10-17 (22 Dec 22:39); built 23 Dec ([plan](../plans/v3.99-patch6.md), Build).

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

## Audio: audio.cpp and lip sync

| Server | Component | Server's card | Another card | CPU + RAM | SSD | Setting |
| --- | --- | --- | --- | --- | --- | --- |
| TTS | Experts: Drama 3, ZONOS 2 and 3 | yes | no | by layer | yes | `disk_experts`, `cpu_expert_layers` (TTS Parameters) |
| TTS | Codec: Drama 3 | default | no | yes | no | `codec_backend` (TTS Parameters) |
| TTS | Voice encoder: ZONOS 2 and 3 | yes | no | default | no | `encoder_backend` (TTS Parameters) |
| TTS | Every other part: backbone, all of Higgs | default | no | no | no | with the server, in Live Network |
| TTS | Transcription, Voice Cleaner, Sample Cleaner, Voice Check | default | yes, of the same build | in a small server of its own | no | `asrGpuId`, `lineCleanGpuId`, `cleanGpuId`, `checkGpuId` |
| TTS | Voice Splitter | any card | any card | yes | no | `splitGpuId`; a run of its own each time |
| Song | Text encoder: ACE Music | default | no | yes | no | `exec_plan` (`text_encoder`); its token embedding is on the CPU already on a CUDA card |
| Song | Every other part: language model, diffusion model, decoder | default | no | no | no | Memory saver: each loaded only while it is needed |
| Song | Voice Extractor, Voice Converter | default | yes, of the same build | no | no | `songSepGpuId`, `songVcGpuId` |
| Lip sync | Lip model, sentiment model | together | together | together | no | `a2fGpuId`, `a2fCpu` |

- ACE Music's Memory saver at 1 puts its text encoder on the CPU too, but also caps the decoder's tiles at 64 frames; `exec_plan` moves the encoder alone.
- MiniMax Music 3, YuE2, ACE-Step 1.5 and HeartMuLa have parts of their own (a language model, a diffusion or flow model, a decoder) and no option that moves one.

## Which moves are worth making

- **Worth it:** vision projector to another card; parked prompts and conversations to RAM and SSD; experts partly to RAM when a model does not fit; a voice
  encoder on the CPU.
- **Only to make something fit:** draft model on another card; codec on the CPU; layers in RAM.
- **Costly:** KV cache in RAM. The menu should say so at the choice.

These are judgements from what each engine does, except the KV figures above. None was measured on the owner's PC.

## Proposed design

First drawn on Live Network. The owner, 22 Dec 20:51: "it might be a better idea to keep this isolated from live network, and keep live network as server and hardware
allocations and their providers. this way we wouldn't need to limit both sides." - and: "Could create Server Cards and Component Placement subtab within Server > Host >
Servers, however this would be a toggle rather than switching pages", "the slots, and the servers page button and the terminal stay there regardless which on the user is
on." Drawn again so.

1. **Two views of Server > Host > Servers:** Server Cards and Component Placement, switched by the first two buttons of the page's row (the owner, 21:39: "move the new page
   swap buttons to the beginning of the row"). The slot count, the row's buttons and the Server Terminal follow and are there in both; only what is under them changes. The view last used is remembered. Launch History goes with the cards.
2. **Live Network keeps what it is for:** it says which card a server runs on, and in Component Placement that card is shown and not set. It takes the card colours (14) and the way of drawing links (16).
3. **Hardware across the top**, staying in sight as the page scrolls: each card, CPU + RAM, SSD. The name, under it free and total, the bar, who holds what: always one line each and never
   beside each other, so every box is as high as the next (the owner, 21:12: "I would rather keep the boxes stacked"); a longer name is cut and shown whole on hover. The menu the same. Pointing at one lights the components on it.
4. **A box for each model**, with its total, its components as boxes inside: name, quant or type with the size, one fact (layers, context, experts), place in the hardware's colour.
   One that never moves is dim; its details say why.
5. **A click opens the component's details and the hardware menu:** each place with free and total, what the move costs, and why it cannot go there. **A drag onto hardware does the same;** a wrong place turns
   red with the reason. The component stays in its model's box.
6. **Components that can be divided** (experts, layers) also get a slider: how many layers sit in RAM.
7. **Links that cover nothing** (the owner, 21:17: "can you design a solution for the link to be visible without obstructing anything, no covering text or other elements?"): they run as cables in
   ducts, with right-angled turns, only where there is nothing - a strip under the hardware that is part of the row in sight, the gutters between the models' boxes, the gaps between their
   rows, and inside a box the gap over a row of components. Each piece of hardware has a lane of its own in every duct, so two links never lie on each other; they cross at right angles alone.
   - At rest: one from each piece of hardware to every model box it holds a part of, ending in a dot on the box's edge.
   - A component pointed at or open: its own link in full to its box, the rest faint. Hardware pointed at: its links to all its components.
   - During a drag: the link it would have, in that hardware's colour, before it is let go.
   - A box partly scrolled under the hardware keeps its links: they end at the strip's lower edge, over what is still in sight (the owner, 21:55: "the link from SSD isn't shown like the
     others" - a page scrolled by a few pixels had lost every link to the first row). Only a box gone from sight has none.
   - Under 600 px of width the hardware scrolls with the page: stacked, it would fill the window.
   - **One gap wherever links run** (the owner, 21:42: "leave a bit more gaps", "also make sure the gaps are consistent"): under the hardware, between the models' boxes and at both sides, as
     wide as its lanes need - 8 px a lane and 10 at each side, 52 px with five pieces of hardware (6 px a lane under 1,000 px of width, 3.5 under 600). Boxes in a row are equally high.
   - **Hardware boxes stand 14 px apart**, as components do (the owner, 21:54: "gaps betweem the hardware boxes can be minimal. there's nothing going between them"). Where they need a second
     row, the first row's links pass it at its sides, never between its boxes.
   - For the gate: every straight piece of every link compared with every box and word. In the drawing none touches one: at rest, for each component and each piece of hardware, scrolled and
     not, at seven widths from 400 to 2,560 px (2,738 states, 8,806 links); the same check finds them when the links are shifted by 9 px. Two links of different hardware never on one line,
     and never nearer than a lane; every gap measured equal. At every scroll position each box in sight has a link from each piece of hardware it uses (495 positions, 15,641 links, none missing).
   - **No edge compared exactly** (the owner, 21:56: "depenging on resizing/rearranging due to user resizing the browser window, SSD link line can disappear"): under browser zoom two edges that
     meet come out up to 0.00006 px apart, and a rule that hid the links of a box above the strip hid those of every box touching it. The rule is gone; what remains allows 4 px. For the gate: one
     page resized through 74 sizes at five display scalings (370, none missing), and 192 set-ups under zoom (none; the drawing before it lost links in 75).
8. **One place holds each setting.** The placement settings the server cards have today stay on them, and both views write the same field. New ones - KV cache, vision projector
   and draft model on llama.cpp, `kv-resident` on Basalt - are in Component Placement alone. A card gets one line under its allocation: how many components sit where, and the way there.
9. What a component may do comes from one table by engine, architecture and build, read by page and server alike, as `NET_WHY` is today.
10. A change waits for the server's next start: marked on the component, with Restart and Undo.
11. **The whole Audio cluster under the LLM servers** (the owner, 21:12: "I think we could add them all (SG and lip sync and their components)"): TTS, Song Generator and Lip Sync, each with its
    model's components and, under them, the other models in that server - Transcription, the cleaners, Voice Check, Voice Splitter, Voice Extractor, Voice Converter. The components write the
    Audio page's own settings; the other models write the setting their Live Network box has. The servers' own hardware stays Live Network's.
12. Sizes: measured at the last start where there is one (the allocation report), else from the file's header and marked as an estimate.
13. A client's servers, driven from the host, get the same two views. Remote Access does not show the Servers page, so nothing changes there.

14. **Colours that stay apart** (the owner, 21:38: "make sure that hardware boxes and components have more distant coloring", "Also add color coding to server titles (including TTS, SG, LS)"):
    - Server titles wear the panel's own: LLM `#ff5fd7`, TTS `#3ee6ff`, SG `#a259ff`, LS `#ff9f43`; so do their names in the hardware boxes.
    - Hardware: cards `#4da3ff`, `#3fd68f`, `#ffb3b3`, then `#2f9c95`, `#9a8c3c`, `#b06d76`; CPU + RAM the processor's yellow `#f0d429`; SSD `#c3ccd8`. A component's box is tinted in its
      hardware's colour. No hardware is nearer than 21 (CIEDE2000) to a server's colour, or than 21 to other hardware.
    - **The clash is in the panel too:** `CARD_COLS`' third card `#ff5dc8` is 2.6 from the LLM pink and its fourth `#ffa94d` 3.0 from the lip-sync orange - the same to the eye - and its fifth 12.5 from
      SG's violet. One table for both pages: Live Network's third card and on change with it, the first two keep theirs.
    - A component waiting for a restart has a white dashed outline, not amber, which is too near the RAM's yellow.
15. **The guide is part of the view** (the owner, 21:40: "this guide should be part of the Component Placement page, but make it more neat looking, more color coding, blue text reference where
    possible"): What can go where, under the boxes, folding, not in the Server Cards view. One column grid for all its tables; llama.cpp, Basalt, TTS, Song Generator and Lip Sync in their colours; a
    mark and a colour for default, can, on a condition, always and cannot, and for what a move costs. Every setting is a blue reference to its Sampler Guide card, every page (Live Network, Tensor
    Parallelism, Memory saver) a blue link. A component's name lights its box above; a component's menu has a link to its row. Its rows come from the same table as the menus (9), so the two agree.
    New settings need cards of their own in the Sampler Guide.

16. **The same links on Live Network, client pages included** (the owner, 22:05: "can you also apply the link line logic to Live network (including client pages)"). Its layout stays as patch5 left it;
    only the links are drawn differently, and the gap they run in grows where more than three lie over each other.
    - **What is wrong today:** a pool's cards are joined to its server by curves straight across the page. In one group they are fine. Where a card of the pool has servers of its own, so stands in
      another group, the curve runs under other boxes and is lost there, and several lie on each other. Measured on the real page: under boxes in three of five sample set-ups at 1,500 px.
    - **New:** a link leaves its card, runs in the 32 px strip between hardware and servers, passes other groups in the 48 px gaps between them, and arrives on top of its server with a dot. Right-angled,
      rounded, in its card's colour, dashed for a pool as today. A card on a lower row that serves a server above leaves from its top. A server's link to its providers stays the straight drop.
    - **Every link is a line of its own from end to end** (the owner, 22:28: "make sure link lines aren't covering each other" - one card's solid and dashed link had shared their first stretch): those of one card
      leave it side by side, 16 px apart, those of one server arrive so, and none arrives where another leaves above it.
    - The gap under the hardware is 32 px and holds two links 8 px apart, clear of the dots under them. Where a set-up lays more over each other it grows by 8 px for each, alike in every row; so does the 48 px between two rows, from the sixth.
    - **Out of the boxes, on both pages** (the owner, 23:26: "make sure the the link lines don't overlap into the boxes, and that the tree links have no gaps"): a link had begun on its box's outline, and half its dot had stood inside the box it goes to. It leaves from the outline's outer edge now, and the dot
      stands on the outline. The audio servers' trees were a piece on every box, with a gap at each turn; each is one line now. Checked at 100, 125 and 150% scaling: every end of the 3,300 set-ups and of Component Placement's links (3,176 ends), none inside a box, none apart from it.
    - **Elsewhere in the panel:** the Hub's and the terminals' trees and the Setup Helper's lines are joined and stop at the boxes. Four places are not clean: the permission tree (lines on the outlines, a corner chipped where a branch turns down), the Network Guide's pictures (lines begin on the outline, the line's
      blunt end shows through the arrow's tip), JEV Diagnostics' batches (typed signs, a gap at each row), and at 125 and 150% a faint seam between two rows of a terminal's branch. The Setup Helper's arrowheads are white where their line is green or red.
    - **A box pointed at** keeps its links and the others step back; a box in hand the same. A click's glow is as now. A provider on a pooled server now lights every card of the pool, not its first alone.
    - **One function draws all of it:** the host's page, a client's page (its own panel's page in a frame), and Remote Access. A client shows it once it runs the same version, as the host asks already.
    - The audio column has no links to hardware, as decided on 22 Dec 05:21.
    - **One router for both pages** when built: rows of boxes and the pairs to join go in, the ways come out (`ductWays`, `ductPath`). Component Placement's own router in the drawing is replaced by it, not kept beside it. There one piece of hardware's links, all solid and of one colour, branch off a
      common line; different hardware's never touch.
    - For the gate: random set-ups of one to eight cards, one to nine servers and pools of up to four, on the page itself: 3,300 set-ups with 39,485 links at widths from 600 to 2,560 px and browser zooms from 67 to
      150%, none over a box, none on another, none missing, every dot on its server's edge; in 3,222 of them no two nearer than 7.5 px on screen, in one crowded case at 900 px 2 px. In a frame as a client's page is,
      450 more with the links of one card still joined, the same. Resized 33 times while open: none wrong.
17. **Titles** (the owner, 22:27: "the glow effect on server titles don't envelope the text snug, rather appear as a background. can you color code Hardware titles? can you make the provider box emoji and title to
    be vertically centered?"):
    - **The glow follows the letters:** 4 px round them in place of 8, one value for every server title and lit port, TTS, SG and LS included. It looked like a background because the title's line cuts off what
      reaches past it (it shortens long names), and the 8 px glow was cut to that rectangle; the line now has room for it.
    - **A hardware title wears its hardware's colour,** on both pages and in Component Placement's menu. It does not glow: a glow means a server runs.
    - **A provider's emoji and title stand in the middle of its box;** they stood 4.5 px low, to clear the word that says whose it is. That word and the port keep their places at the right.

**What each component says** (the owner, 22 Dec 21:05: "can you add more details to each components? such as what quant, size, etc."):

| Component | On its box | In its details | Read from |
| --- | --- | --- | --- |
| Layers, shared weights, backbone | quant, size, layers | the types in it, parameters and bits each, a layer's size, layers on the card | the file's header |
| Experts | quant, size, how many | layers in a finer format, experts a layer and used a token, one expert's size, how many on the card | the header, the last start |
| KV cache | type, size, context | K and V type, slots, size per 1,000 tokens, tokens in use | the card, the last start, the running server |
| Vision projector, image encoder | quant, size, layers | file, weights and work memory, largest picture | its header, the last start |
| Draft model | quant, size, layers | file, weights, its own KV cache, most tokens drafted | its header, the card, the last start |
| Prompt cache, conversations | type, size, limit | how many full contexts fit, the SSD's limit | the card |
| N-gram table, token embedding | quant, size, rows | shape | the header |
| Checkpoints, work buffers | size | one checkpoint's size; batch and micro-batch | the card, the last start |
| Codec, voice encoder | quant, size | sample rate | the model's files and the TTS Parameters in force |

- A GGUF's header and a pack's `meta` both name each tensor's type, shape and bytes, so a component's quant and size are exact. The panel reads those headers today but keeps the whole
  file's quant alone: the same read has to add them up by component.
- A quant is the type that holds most of that component's weights; others are named beside it.
- **In use now** shows while the server runs: llama.cpp's `/slots`, Basalt's `/metrics` (tokens the running requests hold).
- **Left out:** how many prompts llama.cpp's cache holds. It writes that at trace level alone, so a normal log does not have it.
- A component the model does not have is not shown. A figure that is not known yet is left out, not guessed.

**The title.** Component Placement: it says what the page is for, and pairs with Server Cards. Model Component Network would read as a second Live Network, and "network" on the
panel means servers, providers and ports.

## To settle when it is planned

- Which cards one llama.cpp server can span when they need different builds; Tensor Parallelism's own check applies.
- Several cards in one Basalt server (`gpu-mode`) is a larger piece and is left out here.
- Updates from the released v3.99 Beta: new fields start at today's behaviour, so nothing changes until one is set.

## Corrected at the build (23 Dec)

- The table of audio servers had named Ming3 and others for expert placement and Irodori for the codec's: audio.cpp's specs give those options to neither, and Irodori is not one of the panel's TTS.
- The prompt cache and Basalt's idle conversations are off until they are switched on.
- Too little room is a warning, not a lock.
