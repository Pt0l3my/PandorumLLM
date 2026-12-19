# Caching Guide showcase (patch55 item 11)

Published as the artifact "Caching Guide showcase" (an artifact in the owner's Claude account).

- `cacheguide.js`: the guide's four tabs, built with the panel's own guide blocks (`ugIntro`, `hgStep`, `ugList`). Proposed
  settings carry an amber `pill loading` mark.
- `shot55.js`: draws the guide inside a running patch53 panel (User Guide, a new "Caching Guide" button after the
  Performance Test Guide) and takes the pictures. Arguments: the pictures' folder, then `cacheguide.js`.
  - Before taking the tab's HTML it empties the other guides' panes, which hold this PC's paths.

Version 2 (19 Dec 00:03) puts the panel's blue reference text on every setting, and grey text on a flag with no
Sampler Guide entry. The engine tables gain a Reference column.

Version 3 (19 Dec 00:14), approved by the owner:
- no grey reference is left: each flag the panel does not set opens the entry that covers it (patch55 item 11);
- the Save idle slots row is gone; its line is under the RAM cache table;
- llama.cpp's step 1 says what `--kv-unified-preempt` does.

## The pictures (not kept in the repo)

The pictures were taken at 1920 and 1280 wide. Each shows the panel's header, the side navigation with User Guide on,
and the guide bar with Caching Guide lit.
- **How it works:**
  - the intro card, saying what blue and grey reference text mean;
  - "What can be reused";
  - "The provider card's Cache switch": the card's own switch, the slot chip and the amber "no slot free" chip;
  - "Where a prompt is kept": a four-row table (slot, system RAM, disk, another slot);
  - "Check it works".
- **llama.cpp:** six step cards.
  1. The Cache switch and slots.
  2. The system RAM table: No cache, and Prompt cache (MiB) and Save idle slots, both proposed.
  3. The disk cache, proposed, with three rows.
  4. Sliding-window and recurrent models.
  5. Prompt sharing: its five conditions, and the server's enabled or disabled sentences in green or amber.
  6. Left off on purpose.
- **Basalt:** five step cards.
  1. Slots and sessions, with the proposed `session_id` from the Cache switch.
  2. Checkpoints.
  3. Parked conversations in RAM, proposed.
  4. Disk, proposed.
  5. Idle conversations, proposed.
- **For SkyrimNet:** a five-row "Where each helps" table, and "What to watch".
