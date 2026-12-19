# Audio additions showcase (patch55 items 4, 5 and 6)

Published as the artifact "Audio additions showcase" (an artifact in the owner's Claude account), with three views:
`#ace`, `#sidon` and `#check`.

- `items456.js` draws, with the panel's own helpers, the parts the three items add:
  - the Song Generator with ACE Music V1 Flash, and its download dialog in item 18's rows;
  - the Voice Sample Cleaner with Two voices, a ✂ on each Sample Vault clip, and the two-track dialog;
  - the Voice check field and Audio Terminal lines.

  The helpers it uses: `songMakeSect`, `cleanField`, `songPlayerHtml`, `instField`, `instPill`, `modelLabelRows`,
  `swToggle`, `ttsTitle`, `songSelHead`. Every figure is an example.
- `drive60.js` draws them in a running patch53 panel, after `dlrows58.js`, `ttsparams56.js` and `optimizer56.js`
  (for their styles). `build_art60.py` makes the page.
