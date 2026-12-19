# Caching Guide showcase (patch55 item 11)

Published as the artifact "Caching Guide showcase" (an artifact in the owner's Claude account).

- `cacheguide.js`: the guide's four tabs, built with the panel's own guide blocks (`ugIntro`, `hgStep`, `ugList`). Proposed
  settings carry an amber `pill loading` mark.
- `shot55.js`: draws the guide inside a running patch53 panel (User Guide, a new "Caching Guide" button after the
  Performance Test Guide) and takes the pictures. Arguments: the pictures' folder, then `cacheguide.js`.
  - Before taking the tab's HTML it empties the other guides' panes, which hold this PC's paths.
- `cards55.js`: draws the Servers page in the same running panel, with three servers in its scratch config (Dialogue and
  GM on llama.cpp, Utility on Basalt). Before each draw it adds the proposed rows to the page's own tables
  (`state.paramDefs`, `state.basalt.defs`, `BASALT_NUM`, `PG_BA`), so `paramEditor` and `basaltEditor` draw them as
  they draw every row; an amber bar marks each. It removes what the scratch panel says about itself (no engine
  installed, no model, its folders) before the picture and from the saved HTML. Argument: the pictures' folder.
- `build_art.py`: makes the page from both drawings, inert, with the panel's CSS. Two views: the guide (`#how`,
  `#llama`, `#basalt`, `#sn`) and the server cards (`#cards`), switched by the nav's User Guide and Server buttons or
  the notes' links.

Version 2 (19 Dec 00:03) puts the panel's blue reference text on every setting, and grey text on a flag with no
Sampler Guide entry. The engine tables gain a Reference column.

Version 3 (19 Dec 00:14), approved by the owner:
- no grey reference is left: each flag the panel does not set opens the entry that covers it (patch55 item 11);
- the Save idle slots row is gone; its line is under the RAM cache table;
- llama.cpp's step 1 says what `--kv-unified-preempt` does.

Version 5 (19 Dec 00:26), the owner: "can you add updated server cards to showcase as well?":
- the server cards view (patch55 items 7, 11 and 13);
- the guide's "No cache" row is replaced by the Prompt cache row: patch53's card has no No cache switch, only a hidden
  `noCache` that makes every launcher write `--cache-ram 0`.

## The pictures (not kept in the repo)

The pictures were taken at 1920 and 1280 wide. Each shows the panel's header, the side navigation with User Guide on,
and the guide bar with Caching Guide lit.
- **How it works:**
  - the intro card, saying what the blue reference text opens;
  - "What can be reused";
  - "The provider card's Cache switch": the card's own switch, the slot chip and the amber "no slot free" chip;
  - "Where a prompt is kept": a four-row table (slot, system RAM, disk, another slot);
  - "Check it works".
- **llama.cpp:** six step cards.
  1. The Cache switch and slots.
  2. The system RAM table: Prompt cache (MiB), proposed, at the panel's 0; the idle-slot line under it.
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
- **Server cards** (version 5), 1920 and 1280 wide: the Servers page with Server lit in the nav, and three cards.
  - Dialogue (llama.cpp): Prompt cache 0, the three disk rows dimmed, the green prompt-sharing line.
  - GM (llama.cpp): Prompt cache 8192, a disk cache folder and size, MoE cache fit on, the amber line ("... is disabled:
    it needs --kv-unified").
  - Utility (Basalt): Idle conversations 120 s, Conversation cache 4096 MiB, Conversation disk cache off, Reasoning
    wrap-up at Basalt's default.
