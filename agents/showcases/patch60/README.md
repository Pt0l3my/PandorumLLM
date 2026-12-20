# patch60 showcase (items 4, 6, 7 and 9-16, with the lines items 1-3, 5 and 8 change)

Created as the artifact "Patch60 showcase" (in the owner's Claude account) on 20 Dec 12:19; `#serverlist` added 13:15, `#receipts` 13:30,
`#labels` 13:34, `#network` 13:56, `#convpy` 13:58, `#mxfp8` 14:14 (redrawn 14:26, 14:36 and 14:50). It has eight views:

- `#runtimes` - Settings › Backend Engines › Runtimes:
  - item 7: the panel's Python today (every python.org Python in the registry, each with winget's Uninstall) and proposed
    (the Python it runs on, alone);
  - item 6: llama.cpp's Python before its update (made from python.org's 3.13.14, its line and packages, no "line not
    recorded"), with Update pressed (Hub › Converter's progress bar with Stop), and at its end (repainted as installed);
  - item 8: an environment on 3.14 offered the lock's newest, 3.15.
- `#notice` - the 11:47 start of Server 3:
  - item 4: the card's notice, the Server Terminal line today and proposed, and the "Experts (backup) in RAM" row's "?"
    with its added sentence;
  - items 1-3: the fleet terminal of that Launch All, the lines that change marked;
  - item 5: a start whose first RAM reading is short (an example).
- `#serverlist` - item 9: the "Server list" switch under Remote Access's own, on and off, and the document a program reads
  at `/fleet.json`, every value invented.
- `#receipts` - item 10, with no buttons: the field's plain label (installed by the panel, changed since, not installed by
  the panel), the panel's own Python, panel.log's lines at a start, Log › Save's content check and its `install-check.txt`,
  and the Server Terminal line (redrawn 13:38).
- `#labels` - item 11: three long labels in a narrow card, today (the fill across the row) and proposed (the label as it
  is, its fill cut after its text), and a label that fits. The fitter (`labelFit`, in `p60page.py`'s script) runs in the
  page as the panel would, and follows a resize (redrawn 13:46).
- `#network` - item 12: a new install's Live Network today (the dashed "no GPU" box) and proposed (no box), and a server
  dragged onto the GPU with the others in line beside it. Drawn by the panel's own `buildNet` on invented state; the lines
  between boxes are left out.
- `#convpy` - item 13: Basalt's Python on Hub › Converter's Basalt card, today (a label alone) and with its Runtimes
  controls - current, stale, and Install pressed with its bar.
- `#mxfp8` - items 14, 15 and 16 (redrawn 14:26, 14:36, and 14:50 on the owner's 14:41):
  - item 14: the Basalt Build's "Experts in MXFP8 at layers" today (a typed box) and proposed: the row's three toggles -
    None, Layers, All, each turning the other two off - with the panel's own map (`bcvMapHtml`) for a 30-layer Gemma 4
    under each; with Layers on, the user's clicks set and clear layers (an example: 3, 9, 10 and 22);
  - item 15: convert.py's refusal of the Untied checkpoint today, and the note under the model when its side file goes
    into the view under a shard's name;
  - item 16: the model line's verdict today (config.json alone) and proposed from Basalt's own file checks - checking,
    passed, refused (an example), a reader without the step, and a check that could not run.

The files:

- `p60show.js` draws every part with the patch59 panel's own helpers: `instEngineField`, `instPill`, `pyEngine`,
  `pyOldHtml`, `pyFoldHead`, `pbsLine`, `uninstallBtn`, `convFieldEnd`, `installProgressHtml`, `qmTip`. Every figure is an
  example; paths are neutral (`%LOCALAPPDATA%`).
- `p60drive.js OUT_DIR` draws them in a running patch59 panel at 127.0.0.1:50607 (a scratch copy, its own folder) and
  saves the HTML, the panel's CSS, header and nav.
- `p60page.py IN_JSON OUT_HTML` makes the page.
- Checked at 1440 and 400 px: no overflow, no page errors; swept (0 findings).
