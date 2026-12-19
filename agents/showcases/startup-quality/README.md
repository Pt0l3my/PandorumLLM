# Start-up wait and Quality check showcase (patch55 items 22 and 26)

Created as the artifact "Start-up wait and Quality check showcase" (an artifact in the owner's Claude account), with
two views: `#wait` and `#quality`.

- `items2226.js` draws, with the patch54 panel's own helpers and classes, three states of each:
  - **Item 22's waiting page:** waiting; End it now with its one line to confirm; closed, moving to 50607.
  - **Item 26's Quality check** under a Basalt Build's Final Check: no reference; running; the result.

  The helpers it uses: `qmTip`, `bconvRow`, `swToggle`, `convMark`, `hbox`, `hubGb`, `esc`. Every figure is an example.
- `drive61.js` draws them in a running patch54 panel and saves the HTML. `build_art61.py` makes the page from it and
  the panel's own CSS.
