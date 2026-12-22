# v3.99 patch3 showcase (items 6, 8, 9 and 10)

Created as the artifact "v3.99 patch3 showcase" on 21 Dec 23:18. `build.py <fleet-panel.py> [names.json]` writes the page from the panel's own styles; the artifact was built with
the models' names from a file that is not kept here. Item 9's speed labels added 23:34, the drafter's badge and the terminals' labels 23:45: `drive.js` paints
invented rows with a running panel's own painter (out.json), `css.js` takes its styles (panel.css), `termparts.py` turns the row
endings into labels; build.py takes both files as its third and fourth arguments. Four
parts: the speed labels in the model menus; the terminals' row endings; the session viewer's window (Before, Compiling, Done; folds and ticks work) and the Checkpoint pool menu for two cards.
Text sizes are measured from the 21 Dec evening session; the picture kinds' split is an example.
Audio Speed and Pause Speed added 22 Dec (items 15 and 16): `audio-speed/speed.py` is the sketch of both methods, `measure.py` its measures,
`speedjs.js` the same methods for the page (sample for sample) and `spdpage.js` the page's part; build.py reads the last two from beside
itself. The two voices (audio.cpp's demo samples) are the artifact's own files under `snd/` and are not kept here.
