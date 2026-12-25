# Tooltips - every one in the panel and the standard (25 Dec 2026)

The owner, 25 Dec 18:49: "make this appearance of tooltip the standard for every tooltips (both hoover and click). there are many tooltips on the panel currently that have varying look, some have different look for hoover and click tooltip for the same element. make a comprehensive research to find every tooltip in the panel and make them standard." And 18:54, on his picture: "what you showed me with that color, is what I want as standard."

Read in the source of patch14 with patch15's prototype, and walked through on a scratch panel: 57 pages and subpages, every element with a tooltip on each.

## What there is

| | |
|---|---|
| Places in the source that give a tooltip | 711 |
| Tooltips on the 57 pages as they opened | 3,833, with 688 different texts |
| On a control (button, link, menu, field, switch) | 2,821: a hover shows it, a click does the control's work |
| On a value or a word that is no control | 640: a hover shows it, a click does nothing |
| Behind a "?" beside a title | 260: hover and click, **two looks** |
| On a label | 92: hover and click, **two looks** |
| Built ones: an address, an audio server's ports, a cell of Basalt Build's map, the Live View's | 20 |

What only shows in some state (a download, a failure, a client's page) was not on the scratch panel; it goes through the same functions and is in the 711.

## Five looks for one thing

| Look | Where | Ground | Edge | Text | Widest |
|---|---|---|---|---|---|
| The hover's | every `title` of the page | black at 55 %, what is behind it shows through blurred | none | 12 px, white | 400 px |
| The click's | "?", labels; addresses, ports and the map with a hover too | dark blue | a green line and glow | 12 px, light blue | 420 to 780 px |
| The mark buttons' | Separator, Clear and the others above the terminals | the cards' | a grey line | 12.5 px, white | 330 px |
| The refusal's | a box dragged on Live Network over a place that will not take it | dark red | red glow | 12.5 px, pink | 340 px |
| The browser's own | the points of a chart; five elements that were drawn after the page had taken its titles | Windows' | Windows' | Windows' | |

They wait differently as well: 1.5 s for the first, one second for a long name in a menu, none for an address, ports and the map. They stand differently: the hover's at the element's left edge, the click's 12 px further left, so the same words jump as one clicks.

## Found with it: in a window, a tooltip opens behind the window

The hover's box lies at level 200 and the click's at 60. A window of the panel is at 9999, a repo's window on Hub at 390, a Sampler Guide card at 10002. Tried in each: the tooltip opens behind it and cannot be read, by hover or by click. So whatever explains itself inside a window has explained nothing until now.

## The standard

As drawn under "What a Time is made of" in the showcase, in its exact colours.

- **One box, one function that draws it,** for hover and click: ground `#0b0c0e`, corners 10 px, a dark glow and no line round it, text 13 px in the panel's grey, names and figures lit. At most 450 px wide; the map's table 780.
- **A click keeps the hover's box.** It is the same box: it does not close, move or change.
- **In front of everything,** windows included. Under its element, above it where there is no room, always inside the window; a long one scrolls.
- **What a tooltip says is laid out by one rule, no word changed:** the first sentence, then the rest under it. Two or more sentences that begin with a name ("Verified: ...", "Off: ...") become rows, each with its mark and the name in its colour; On is green, Off grey. Figures with their units, switches of a command line and the way to a page ("Settings › Backend Engines") stand out. A sentence begins with a capital and ends with a stop: 235 begin small today and 381 end without one.
- **Hover:** half a second on words and values, 1.5 s as today on a control, which is on the way to a click. **Click:** keeps it open on everything that is no control, the 640 included; a control does its work. A click elsewhere or Escape closes it. No "?" is added.
- **The two that hold something to press,** the mark buttons' and an address's, keep it: the pointer can go into the box.

## Tried

The prototype has it for the whole panel: all 688 texts drawn, none with a word changed, none outside the window or longer than it (the tallest 422 px); a title, a label, an address and ports by hover and by click: the same box to the pixel; in a window, in Hub's and over a Sampler Guide card: in front.

## What is no tooltip, and stays as it is

Small windows that open on a click beside what was clicked: References, the GPUs' identifiers, Profiles, the terminals' colour, Hub's "+N" list and its dates, a Sampler Guide card, a plugin's card, the Tag Limits stepper. Menus, dialogs and the notices in the corner. The slider under a value and the Setup Guide's side note.
