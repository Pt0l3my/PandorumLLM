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
