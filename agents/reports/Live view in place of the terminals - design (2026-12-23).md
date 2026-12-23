# Live view in place of the terminals - design

23 December 2026, 06:02-06:20 UTC. The owner's question: "would it be better if we rendered images/UI elements as terminals instead of having to deal with adding/managing actual terminal window with it's
visual limitations?" - with "a comprehensive solution that covers all the features the terminal currently have", in the dark style of the component showcase, free hand given. Drawn as a working page
(`showcases/live-view/index.html`, artifact "Live view showcase"). A design: its first stage is planned as patch8 item 8, nothing is built.

## Answer

- **Yes.** The limits come from the text, not from the window. The panel has no real terminal windows: a terminal is a part of the page that reads a log file.
- **Today:** the proxy has each figure of a request on its own (`report`), pads them into one line (`proxy_line_text`), and the page finds them again by patterns (`ELEM`, `LINE`, `MARK`), colours them, draws boxes round the
  lines (`segGroups`) and scales the text until the columns fit (`segFit`, `autoFitTail`).
- **Instead:** the writers keep a record with each figure under its name, and the page draws it. The text logs are written as now: the Log page, a bug report and "Copy raw tail" go on using them.

## The design

- **One box a request**, in its provider's colour. Real columns under one heading: provider, server, time of day, prompt, reply (its thinking beside it), read and write speed, time. The free width holds what the reply amounts to: the
  target, the action, the mood, a decision's answers, a memory's first words.
- **What belongs to a request is in its box:** thought, spoken lines with their voice's state and speed, the action, a repeat, a picture. Today that is four terminals and the links between them.
- **Tabs are ways to look at the same records:** Everything, Proxy, Thinking Content, Vision, Audio, PandorumLLM, Server, Split View (any two). A tab opens what it is about: Audio each line's steps, Thinking the whole thought.
- **Timeline** over the feed: a row for each server and one for the voices, the last 40 seconds. Reading, writing, speaking, and waiting in yellow stripes. A click opens the request. It can be switched off, and starts off on a low window.
- **Details beside the feed** in place of the Payload window over it: Overview (where the time went, model, samplers sent and changed), Request, Reply, Thinking, Audio, Decision, Raw text. The window of its own stays.
- **Menus keep their names and order:** Providers, Servers, Options, Adjust, Separator, Clear, Full window. New: Find, Timeline, Compact spacing, and a feed that waits while it is read ("4 new below").
- **The owner, 23 Dec 06:53 and 06:54** ("I like it, but"): the emojis of the content and the indicators are in it, with a switch of their own under Options (**Emojis**, on to begin with); a provider's emoji at the start of its box always stays. The emoji stands **in place of** the words (07:26: "✔️2.6 s · ⚡3.40x · ⏩ +25%"
  for "played · 2.6 s · 3.40x realtime · speed +25%"), the words show on hover; switched off, the words stand alone.
- **For the build, from his 07:26-07:29:** no element that glows may sit in one that cuts what goes past it (a title's column did, and shortened "Scene Reactions"); an emoji has a slot of its own width with its picture in the middle, for Windows' emojis carry empty sides; a label's
  content is centred both ways. The gate measures these.
- **The owner, 23 Dec 07:34:** new things appear gradually and values go over into each other, nothing grows ("it's enough if they gradually appear and cycle smoothly"); the units are in colours (tok blue, t/s green, s orange), their titles too; the drawing's font becomes the default; and
  the labels that were still off the middle: at a scaling like Windows' 125% a box and its text were each rounded their own way. Each emoji is now set by its measured picture, each label on a whole pixel of the screen. Measured with real scaling at 100, 125, 150 and 175%: text within 0.25 px of
  the middle, emojis within 0.55 px, every label the same height. Windows' own emoji font is not here to test with; emoji fonts with their pictures moved up, down and aside gave the same result.
- **The owner, 23 Dec 08:04:** an emoji alone gets no label; it stands in front of its text. 08:23: nor does a number alone ("×3"). 08:12: he saw no fades, most likely because they followed Windows' "Animation effects"; now a switch under Options (**Animations**, on to begin with) decides alone.
- The columns are Prompt, Reply, **Prefill**, **Decode**, Time, and each value has its unit: tok, t/s, s. Reply is the tokens the model wrote, the purple number how many of them were thinking.
- Every feature found in the code has its place in the list on the drawing's second page (same, better or new). None is dropped.

## What the panel can and cannot know

- Waits, reads, thinks, writes **while it runs**: for a reply that streams. One that comes in one piece shows how long it has run; its split comes with its timings at the end.
- **Playing:** worked out from a line's length and when it was handed over, as the hold for the line before already does. SkyrimNet does not say when it plays.

## Building it

1. **Records, and the live view as a tab beside the terminals.** Proxy, audio and server notices write a record next to their text line. A record is updated as the reply grows (opened, finished, a line's voice made). The page asks for what is new
   since the last number it has, on the same signals as now.
2. **Everywhere a terminal is used:** Split View, a client's page, Remote Access (read-only), a session opened from Log, the Server Terminal, the fleet start log, calibration, converter and helper logs. Older sessions have no records: one
   reader makes them from the text, once, in one place.
3. **The terminals go when the owner says so.** With them the padding, the patterns, the measuring and scaling.

## What it costs

- **A large change.** The page's part from the ink tables to the animation preview is about 4,000 lines, most of it for terminals, and many gate checks read the terminals. Both views stand side by side until stage 3.
- **Copying:** text cannot be dragged across boxes as in one text. Copy in the details, Raw text and Copy raw tail stand in.
- **A second file for each feed.** Same facts as the text log, so the same rules on what is kept, packed, swept and removed.
- **Rules to carry over:** a row's text comes from outside and is drawn as text alone (`row_safe`); a viewer on another PC gets what it gets now; every setting of today's terminals (hidden providers, options, sizes, fonts, background) is taken over.

## Checked on the drawing

Every menu, tab, option, separator, clear and its undo, find, raw text, full window, the details of six kinds of request, following and not following the feed; no page error. 1500x1000, 1890x560, 2540x1900 and a phone. 57 boxes are drawn again
in about 4 ms here. Names, lines and figures are invented; "Save to file" and the details' own window are not in the drawing.

## Open

- Stage 1 is planned: item 8 of `plans/v3.99-patch8.md` (the owner, 23 Dec 07:35), the font item 9. Stages 2 and 3 are not planned.
- The name: "Live view" is a working title.
