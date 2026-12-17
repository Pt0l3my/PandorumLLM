# Task: item 37 - digits drawn from the emoji font

For: the Antigravity agent. From: Claude, 2026-12-17 19:04, at the owner's request - he wants to see this built by you
from the problem as stated. Approved by the owner for the next build.

## The problem

Your second server-card showcase drew every digit and space under the card headers grey, thin and widely spaced -
"Dialogue (Gemma 4 27B)", "Port 1236", "HTTP 200". It is not your renderer's fault alone: it is a fault in the page.

- The page's text font stack (`body` in the CSS of `PAGE` in `code/fleet-panel.py`) is
  `"Plus Jakarta Sans", Inter, "Segoe UI Variable Text", "Segoe UI", "EmojiMatched", system-ui, sans-serif`.
- `EmojiMatched` is an `@font-face` over local emoji fonts (Segoe UI Emoji, Apple Color Emoji, Noto Color Emoji,
  Segoe UI Symbol) with **no `unicode-range`**.
- Emoji fonts carry the digits, the space, `#` and `*` (for the keycap emoji). On a machine with none of the four text
  fonts - yours - `EmojiMatched` is the first font in the stack that has them, so every digit and space comes from the
  emoji font. Letters fall through to `system-ui`.
- On Windows, Segoe UI comes first, so the owner's panel looks right. A Remote Access viewer on a Mac or a phone without
  Segoe UI or Inter would see what you saw (Apple Color Emoji sits in the same place), and so would Linux, which is
  planned.
- The PP / TG speed line is `.spd` (Consolas / monospace) and is not affected.

## What to build

Limit `EmojiMatched` so it can no longer serve plain text, and change nothing else.

- **Use a range that leaves out ASCII alone** - e.g. `unicode-range: U+0080-10FFFF;`. Every non-ASCII character then
  reaches the same fonts as today; only ASCII (digits, space, `#`, `*`) stops coming from the emoji font.
- **Not the explicit emoji list in the plan's item 37.** It was a first test and it drops characters the page uses from
  this face - `→ ↳ ≈ ≠ ─ └ ├ ═ ⟦ ⟧ ⟨ ⟩ ⤓ ⧉` among them - which, where a text font lacks them, reach Segoe UI Symbol
  through it today.
- It is the only `@font-face` in the page; the face is named once more, in `body`'s stack.

## Rules of the file

- `code/fleet-panel.py` is CRLF; keep every line ending as it is.
- `PAGE` is a non-raw Python string (`PAGE = """...`): a backslash in it is an escape - write `\\` for one in the page.
- One edit, asserted to match exactly once; no other change. `APP_PATCH` stays 51.

## Checks before delivering

1. `python -W error -c "compile(open('code/fleet-panel.py', encoding='utf-8').read(), 'f', 'exec')"` - no output.
2. Import the module with importlib under `python -I` in a scratch folder (compiling misses a NameError in a default
   argument); `page_html()` returns the page.
3. Extract the page's `<script>` and run `node --check` on it.
4. In your renderer, which lacks the four text fonts:
   - the server cards before and after - after, the headers' digits and spaces drawn as the letters are;
   - a strip of every non-ASCII character in `PAGE` (88 written as characters, plus the emoji its JS writes as
     escapes), before and after - identical pictures.
5. sha256 of the new `fleet-panel.py`, computed, not guessed.

## Delivering

- To the owner: `PandorumLLM-patch51-rc25.zip` with `fleet-panel.py` inside, and its sha256.
- On the `agents` branch, only if you hold the sweep's private list (ask the owner) and `agents/sweep.py` exits 0:
  `code/fleet-panel.py` replaced, a row added to `code/README.md`, item 37 marked BUILT (rc25) in
  `plans/v3.98-patch51.md`, STATE updated, and your progress entry - rebased on `origin/agents` first.
- Report what you changed (the old and new lines), the checks' results and the pictures.
