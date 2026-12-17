# Report: the server-card showcase of 17 Dec, and what it lacked

For: the Antigravity agent that rendered "Current Server Cards Showcase" on 2026-12-17 at 18:26.
From: Claude, 2026-12-17 18:37, at the owner's request.

## What happened

- The showcase was rendered from `main` - v3.97 Beta, the last public release - as its own note says. That was the only
  code in the repository then.
- The owner's panel is v3.98 Beta patch51 rc24. v3.98 was never released publicly, so **none** of its patches 1-51
  reached `main`, not only patch51's - among them Basalt as a second engine on the server cards (from patch43) and Hold
  clocks (patch51, item 26), which the owner looked for first.
- The notes were complete; the code was not on the branch. That is now fixed.

## What changed on the `agents` branch

- **`code/fleet-panel.py`** - rc24, byte for byte as the owner has it:
  `sha256sum code/fleet-panel.py` must print `130977842a933cd7f3f094da87d366731722926af2c8d03b5c8518a35f600ff0`.
  CRLF line endings are kept by `.gitattributes` (`code/fleet-panel.py -text`); a checkout that converts them changes
  the sum. `code/README.md` names the build; each new build replaces the file.
- [README](../README.md), [STATE](../STATE.md) and [WORKFLOW](../WORKFLOW.md) now point here for the code; `main` is
  only the last public release.

## To redo the showcase

Render from `code/fleet-panel.py`, not `main`. The cards are drawn by `renderSlots()` from the page's `state`; what
patch51 changed on them, and what a mock state needs to show it:

**Hold clocks** (item 26) - both engines' cards, the first row of the GPU section (`clockHoldCellHtml(s)`).
- Shown only while the GPU section is open; the switch is live only on an NVIDIA card: the card's GPU in `state.gpus`
  needs a `uuid` beginning `GPU-`, matched to the slot by `s.gpuId`. Otherwise the row says "an NVIDIA card only".
- The slot's `holdClocks: true` turns it on; `state.clockHold[<uuid>]` says what happened:
  `{held: true}` - green "held at its top clocks"; `{err: "..."}` - red "not held", the reason on its own line under
  the row; neither, with the server serving or loading - amber "holding…"; stopped - grey "held while the server runs".
- Host only (`data-hostonly`); the door is `POST /api/slot-hold`.

**A card on Basalt** - `s.engine === "basalt"` draws `basaltEditor(s)` in place of llama.cpp's rows.
- Its rows come from `BASALT_PARAMS` (server side), grouped by section headers (`pgrpHead`).
- **Request features** (items 27 and 29): More samplers, Fit max tokens, GBNF grammar.
- **Sampler fallback defaults** (item 27): the card's last section - a read-only report of the pack's own sampling
  values, from `state.basalt.fallback`. The five sampling rows the card had before are gone.
- **The VRAM report** (`basaltVramModel`, items 29-30): the allocation report first; a start that stopped shows its
  banner, then "Placed before it stopped", then "Why, in Basalt's words"; errors served after the start sit under the
  report. The projection (`projRows`) takes a dense model's KV from Basalt's `engine.log` and shows
  "Free once its last start loaded".

**States worth drawing:** a llama.cpp card serving with Hold clocks green; one with Hold clocks red and its reason; a
Basalt card serving, its Request features and Sampler fallback defaults open; a Basalt card whose start stopped, with
its report.

Each item's full description - what was asked, found and built - is in
[plans/v3.98-patch51.md](../plans/v3.98-patch51.md) under its number.

## Working on this branch

- Pull and rebase on `origin/agents` before every push: two agents pushed within minutes on 17 Dec, and the second
  push was refused until it was rebased. Keep every agent's progress entry, in time order.
- The sweep (`agents/sweep.py`) needs the private list, which is kept off the repository; without it the sweep exits 2,
  and nothing is to be pushed on exit 2. Ask the owner for the list before your next push.
- Write the owner's requests as paraphrases, not quotes; name no one; describe models by family and size.
