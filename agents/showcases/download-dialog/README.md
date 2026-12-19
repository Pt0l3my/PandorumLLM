# Download dialog showcase (patch55 item 18)

Published as the artifact "Download dialog showcase" (an artifact in the owner's Claude account).

- `dlrows58.js` holds the proposed row builder `dlFileRow`, its group head and its styles, and the TTS dialog's box
  drawn with them.
- `drive58.js` draws, in a running patch53 panel, Drama 3's dialog by the panel's own `ttsFilePick`, then the proposal
  from the same six files. The sixth file's quant is read past the float, and it has its label.
- `build_art58.py` puts the two side by side, with the panel's CSS. The proposal's rows can be chosen.
