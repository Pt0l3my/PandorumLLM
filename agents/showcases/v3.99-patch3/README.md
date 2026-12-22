# v3.99 patch3 showcase (items 6, 8, 9 and 10)

Created as the artifact "v3.99 patch3 showcase" on 21 Dec 23:18. `build.py <fleet-panel.py> [names.json]` writes the page from the panel's own styles; the artifact was built with
the models' names from a file that is not kept here. Item 9's speed labels added 23:34, the drafter's badge and the terminals' labels 23:45: `drive.js` paints
invented rows with a running panel's own painter (out.json), `css.js` takes its styles (panel.css), `termparts.py` turns the row
endings into labels; build.py takes both files as its third and fourth arguments. Four
parts: the speed labels in the model menus; the terminals' row endings; the session viewer's window (Before, Compiling, Done; folds and ticks work) and the Checkpoint pool menu for two cards.
Text sizes are measured from the 21 Dec evening session; the picture kinds' split is an example.
Audio Speed added 22 Dec (item 15, proposed): `audio-speed/stretch.py` is the sketch of the proposed method, `measure.py` its measures. The
samples (audio.cpp's demo voices through both methods) are the artifact's own files under `snd/` and are not kept here.
