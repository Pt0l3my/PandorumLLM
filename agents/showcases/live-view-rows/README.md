# Live View row heights

The rows of Live View as patch12 draws them, now and 20, 25, 30, 35 and 40 % lower, under each other or one at a time in the same place; the gaps as they are or lower too; and the column title bar with round
corners, the rows fading out under it. Asked for 24 Dec 10:25 and 10:29 (patch13 items 2 and 3). Private artifact "Live View row heights".

The markup and the styles are the panel's own; `heights.css` and `title.css` are what a build would add. `build.py` puts them together with a scratch panel's page, its Live View drawn with neutral records, and the
panel's font. Measured in it: every bar at its height at four window widths, no emoji and no label past its row's edge.

Built 24 Dec with v3.99 Beta patch13 at 20 % lower with the lower gaps, the title bar as drawn; Compact stands at 35 % with gaps a third under those.
