# patch59 showcase (items 1-4, 8, 10, 11, 13-18)

Created as the artifact "Patch59 showcase" (in the owner's Claude account) on 20 Dec 00:26. It has five views:

- `#build` - Hub › Converter › Basalt › Build for a Qwen4 35B A3B checkpoint:
  - item 1: the start values of Basalt's published pack, the Dense projections menu, the "?" beside 1 · Quant;
  - item 2: the n-gram table's sizes;
  - item 3: the Basalt's published layout switch, Build pack at step 2 of 3, and Check only's three runs.
- `#runtimes` - item 4's two Python fields (the panel's; llama.cpp's own, with the converter's packages under it) and
  item 18's Uninstall: an old panel Python line, llama.cpp's Python, llama.cpp, audio.cpp and the CUDA 13 runtime, its
  question and a refusal.
- `#allocator` - item 8: today's Basalt rows beside the proposed ones ("Experts (backup) in RAM", "Image encoder
  (pinned)", "In shared memory · page-locked RAM").
- `#launch` - item 15's card warning, item 16's question, and items 6, 14 and 17 as fleet terminal lines.
- `#terminal` - item 10's Proxy rows, item 11's recall line, and item 13's Server Terminal lines.

The files:

- `p59show.js` draws every part with the patch58 hotfix1 panel's own helpers: `bconvRow`, `swToggle`, `qmTip`,
  `convTier`, `installProgressHtml`, `instEngineField`, `instPill`, `instHead`, `tsectTip`, `pyEngine`, `vramPatch`,
  `vramDestCls`. Every figure is an example.
- `p59drive.js OUT_DIR` draws them in a running panel at 127.0.0.1:50607 and saves the HTML, the panel's CSS, header
  and nav.
- `p59page.py IN_JSON OUT_HTML` makes the page.
- Checked at 1440 and 400 px: no overflow, no page errors.
