# TTS Parameters showcase (patch55 item 15)

Published as the artifact "TTS Parameters showcase" (an artifact in the owner's Claude account).

- `ttsparams56.js` is run inside a running patch53 panel. It defines:
  - the 19 runtime rows;
  - the panel's own values for Drama 3 (item 14);
  - a `ttsSampBlock` drawing "TTS Parameters" with the panel's helpers (`pgrpHead`, `pgRefSpan`, `numCtlHtml`,
    `swToggle`, `ttsSampChips`);
  - the Sampler Guide's 9 new cards.
- `drive56.js` draws it for Drama 3 (in use), Higgs TTS 3 and Qwen3-TTS Base, and the guide's new section. It saves
  the pictures and the HTML.
  - Its input `ttssess.json` holds each family's session options. It is read from audio.cpp v0.9.8-mr3-acemusic's
    `model_specs` and the panel's `TTS_PACKS`, and kept outside the repo.
- `build_art56.py` makes the page, with two views: `#params` (a strip in the note picks the TTS) and `#guide`.

The examples on the page:
- Drama 3's Prepared voices 24 is set by hand, and marked ⟳ restart.
- Drama 3's auto placement reads "VRAM".

Version 2 (19 Dec 02:29, patch55 items 16 and 17):
- TTS Parameters' "Reset to <TTS> defaults" is a ↺, with Optimize beside it (the Converter's Build button).
- A third view, `#optimizer`, shows the TTS Optimizer popup and the Sample Vault picker a line's 🎙 opens.
- `optimizer56.js` draws them with the panel's own helpers (`hbox`, `songPlayerHtml`, `swToggle`, `qmTip`, the
  `.tst-tbl` table) and item 15's rows. Every figure in it is an example.
- `drive57.js` draws them in the running panel.
