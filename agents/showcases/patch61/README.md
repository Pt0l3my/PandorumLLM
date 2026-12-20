# patch61 showcase (items 1-5: the Basalt Build map's tensor names and layer titles; the size estimate)

Created as the artifact "Patch61 showcase" (in the owner's Claude account) on 20 Dec 16:58; `#file` added 17:24, `#refs` 17:40, `#labels` 18:10, `#starts` 18:25 (redrawn 18:58), `#support` 18:58. Six tabs:

`#map` - items 1-5:

- **Today and proposed** - Hub › Converter › Basalt › Build for Nimbz/Gemma-4-Irrlicht-Untied-26B-A4B, 30 layers, Layers
  on with 28 and 29 clicked (the owner's 16:43 picture). Today: the patch60 panel's own map (`bcvMapHtml`). Proposed:
  - item 1: the full-attention layers' numbers pilled (5, 11, 17, 23, 29), the key naming the pill;
  - item 2: each row named by its tensors - `Attention q k v o`, `MLP gate up down`, `Experts 128 × gate_up down`;
  - item 4: the strip - Output head `lm_head`, Embeddings `embed_tokens`, Norms and scalars `×241`, Vision `27 layers`;
  - item 3: every cell, layer number and strip cell opens its hover card in the page.
- **The hover cards, open:** the Output head, layer numbers 5 and 4, Attention on a full and a sliding layer, the MLP,
  an Experts cell clicked under Layers, the norms, the vision tower and the embeddings.
- **A tied Gemma 4** with Vision left out: the strip and its Output head and Vision cards.
- **Item 5:** the Plan line's estimate today (19.3 GiB) and proposed (17.9 GiB).

`#file` - item 6 (redrawn 17:45): the Build page's run end and Final Check today and with **File**, in the accent, at the
end of the run's "written" line;
Build History today (the panel's own `bcvHistHtml`) and with **File** between Log and Build again, each row's words and
buttons in columns of their own - none on a failed row,
and a row whose pack is no longer in the Models Folder (an example); a sketch of Explorer with the pack selected.

The files:

- `p61show.js` draws every part with the patch60 panel's own helpers and classes (`bcvMapHtml`, `bcvMx`, `bcvMxMode`,
  `convTier`, `bconvRow`, `swToggle`, `esc`); the proposed map is a draft of the new `bcvMapHtml`. The tensor names and
  layer kinds are the Untied checkpoint's own (its index and config.json); its shapes follow from that config, where the
  panel reads each file's header. Every figure is an example; no path of the owner's.
- `p61drive.js OUT_DIR` draws them in a running patch60 panel at 127.0.0.1:50607 (a scratch copy, its own folder) and
  saves the HTML, the panel's CSS, header and nav.
- `p61page.py IN_JSON OUT_HTML` makes the page, with the panel's hover card (`#qm-pop`) on hover.
- Checked at 1440 and 400 px: no overflow, no page errors; swept (0 findings).

`#refs` - item 7: the Quality check today (the panel's own `bcvQualityHtml`) and its Reference as a list in the Imatrix
list's layout - the Untied pack with the published Gemma 4 26B A4B reference offered (amber: built from Google's model);
after Get now with two references of the user's own added (one built from the fine-tune's checkpoint, green; a Qwen4 one,
red); and a pack of Google's own checkpoint (the published reference green). The two added files are examples.

`#labels` - items 8-10: Basalt Build's map with the RP labels (the Untied checkpoint; its row labels, strip and two cards,
and the legend with the two new labels, [streams] and [draft]); Qwen4-35B-A3B's rows on llama.cpp's Converter, each
row's label today and proposed, and its strip today and with labels; the other supported models' gaps in a line each.

`#starts` - items 11-12: Server 3's greyed Per-layer embeddings row, the start's config and Basalt's refusal today, and
proposed (the row left out, the value kept, the start serving); the converter's Final Check today and naming the Basalt
cards whose build starts the pack, with a Muse Glimmer 1.5 example where one card's build is too old. Values are
examples.

`#starts` redrawn 18:58: item 11's example on Server 1 (Basalt 0.10.0), item 12's examples corrected (Server 3 cannot
serve a Gemma 4 pack; a pack of one file is version 2).

`#support` - items 13-15: Server 3's Model menu (RTX 3090, Basalt-Ampere 0.7.2) today and with the packs its build cannot
run in red, a chosen one's red label "Not supported by Basalt-Ampere 0.7.2" and the start's refusal; what each build
refuses; the allocation box and allocator.log today and naming the engine's exit; the card and the Server Terminal today
and with the server stopped. Pack names are examples or stand-ins.
