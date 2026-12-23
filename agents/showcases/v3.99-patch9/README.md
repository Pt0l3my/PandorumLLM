# v3.99 patch9 showcase

Items 8 (a CPU switch beside each audio model), 9 (Live View Animation) and 10 (a line's words stay as it starts and stops playing). The panel's own page of patch8 without a panel:
`src/mock.js` answers its questions from a sample state, `src/cpu.js` has item 8, `src/anim.js` items 9 and 10 and the strip at the top, `src/extra.css` their styles. Private artifact, 23 Dec 15:26.

`build.py <folder> <pattern>` puts them together. The folder has what a scratch panel gave: `page.html` (its page), `seen.json` (its answers on the pages shown), `font.css` (the panel's font as data),
`names.json` (words to replace); the pattern is that panel's own folder, turned into a neutral one. The page itself is not kept here (3.7 MB).

Tried in it: the switches on both pages and drops in Live Network, each read back on the other side; five window widths; a line's opacity every 40 ms as it starts and stops playing.

Since 15:51: 25 to 500 %, the smoke (`lvSmoke` and `lvSmokeKit` in `src/anim.js`), Instant animation on the right alone until OK. Tried: the fade held at eight moments, which side moves in each state, the time a frame takes, every filter given back.
