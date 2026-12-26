# v3.99 patch16 showcase

Item 3 of the plan: Live View at half of patch14's cost. One page with a switch between patch15's view and the prototype's, both running on made-up requests, what looks different, and what each costs. Private artifact, 26 Dec.

Built as the patch15 showcase was: `shake.js` (in `../v3.99-patch15`) takes the functions the view needs out of the page of each version (`page15.html`, `page16.html`), `stubs.js` and `stubs.txt` (there too) stand in for the rest, `feed16.js` has the records and the switches.
`host.js` starts one version at a time and ends what the other had begun: its clocks, listeners and watchers. `build.py` puts it together with the panel's font as data (`font.css`). The pages, the font and what `shake.js` writes are not kept here.
