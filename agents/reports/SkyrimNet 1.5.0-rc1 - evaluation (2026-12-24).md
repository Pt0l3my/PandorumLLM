# SkyrimNet 1.5.0-rc1: evaluation for PandorumLLM

Written 24 Dec 2026 by Claude, at the owner's request. What is built from it: [../plans/v3.99-patch12.md](../plans/v3.99-patch12.md).
The alpha of the same system was read on 18 Dec ("SkyrimNet Actions v2 alpha - evaluation and notes for v1 and v2 support", kept in the owner's Project).

## Read from

- Both archives of the release (the mod, the dev tools) and the public repository at its tags v1.4.2-rc1 and v1.5.0-rc1, with its notes per change
  (`changelog.d`). **The release page itself could not be opened**: the fetch service refused it twice. Notes that stand only there are not covered.
- The guides `ACTIONS_V2_REFERENCE.md`, `MIGRATING_ACTIONS_V1_TO_V2.md`, `prompts-and-decorators.md`, and the texts inside SkyrimNet's DLL.
- **Its prompts rendered**: the templates of both versions filled with made-up people and given to the panel's own readers, side by side. Nothing of SkyrimNet was run.
- The owner's v2 alpha session of 17 Dec, replayed through the new record, counts only.

## What changed for whoever reads its requests

1. **The prompt is built from folders in a fixed order** (its author: to stop prompts growing with every plugin, and to simplify the format): system message (who
   you are, how to play, the reply format), the history, then **two** closing messages: the scene, and `# Your Reply` / `# Your Line` / `# Your Thought`.
   Until 1.4.2 there was one. A heading with nothing under it is left out, so `# What Is Happening Now` is often missing.
2. **Every reply ends in `<game_action>`**: a label from a menu in the last message, a label with specifics, or `none`.
3. **After the reply** the decision model is asked which action is meant (`action`), for whom or how much (slots), and whether it is meant now (`commit`). The bars: 0.50 for
   normal risk (the alpha: none), 0.60 medium, 0.70 high, all shifted by **Action Confidence Bias**. `minConfidence: 0` on an action means that it is taken by its tag alone. At most one action a reply.
4. **SkyrimNet shortens the list first** with its own embedding model (setting "Semantic Action Resolver Retrieval"); without that model it falls back to other matching.
5. **ActionEval is the fallback**: without a decision model, while decisions fail in a row, for actions that want free text, and for old actions that need prose.
6. **A failed action** leaves a private note in its character's own history.
7. **NPCs leave the player the turn**: after a line to the player one other may speak if that line gives them one; from the second line on nobody who was not spoken to.
8. **The history starts at an anchor** that moves in steps, so that a server can reuse the prompt up to it.
9. Old actions of other mods still load. Files at old prompt paths still work; copies of four split files and whole prompts without `{# layout: 2 #}` are not used.

## What that did to the panel

| Part | On patch11 with 1.5.0 | Patch12 |
|---|---|---|
| Scene Reactions, On Their Mind | no place, no people, no events, no state; the scene taken for the newest turn, cut at 600 characters | read as before |
| Repeat Watch | the scene counted as a line heard, so "nothing said since" never came | as before |
| Fresh Lines' version line | reached the model when it stood in the first of the two messages | taken out of either |
| The spoken line, Repeat Watch's words, "never requested" | the action tag read as speech | one cleaner |
| Decisions about an action | a number with a description cut in the middle | in words |
| ActionEval | no row, or "someone" | who, what, its values |
| JEV Diagnostics | a silence that SkyrimNet asked for counted as a doubt, a line it did not want as a judgement call | four forms, four new cases |
| Who is spoken to | named as the player when two NPCs talk and nothing better is known (an old fault) | mended |
| Providers, ports, providers.yaml | nothing to change | - |

Unchanged and checked: whose reply it is, the player's name, where a block is written (`## Task` stands in the last message), GM's actions, the target selectors.

## The alpha session through the new record (check of the record, not of 1.5.0)

104 replies with actions on: 13 named one, 88 `none`, 3 without a tag; all 13 labels on offer; 167 actions in 9 categories. 9 were meant now, 1 was not, for 3 none
was found on offer. The same figures as counted by hand on 18 Dec.

## The first session on it, with patch12 (24 Dec 10:45 - 11:33; logs sent 11:38)

77 requests of the game beside 1,717 external jobs. **No action was tried in it:** 13 requests of Dialogue, 9 of them replies with actions asked for: 8 finished, all with `none`, one cancelled by SkyrimNet. Nobody was asked for anything in those
talks, so `none` is right as far as words show. No decision about an action, no ActionEval, no refusal.

- **patch12 reads it as meant:** all 11 speech prompts told as 1.5.0's order, the tag found and taken out of every finished reply, a menu of 167 actions in 9 categories. Scene Reactions and On Their Mind found place and people in 9 of 9; neither gave a
  line (three reactions were not taken up before their talk ended; On Their Mind kept its four). Who speaks next: 4 ordinary questions, 4 of the player's turn (3 times nobody, once somebody joined in), 1 with the player owing lines.
- **SkyrimNet's own look at a `none` did not run:** none was looked at, so its Sample Rate most likely stood at 0.
- **World Chat's first requests from the game:** 7 on World-Chat (4 for the player, 2 ads, 1 follow-up), 0.6 to 1.8 s, every line in the form the chatbox reads. One turn at 10:46 went to Dialogue: its row was not placed yet.
- **Reuse of the prompt** is no better so far: the middle reply keeps nothing, 13 % of all its tokens were kept (1.4.2 on 23 Dec: 1 %). 11 replies are too few to say more.
- **A fault of the panel's found with it:** Save Session's privacy filter takes a quote behind three backslashes for a network path and cuts it: 3 requests of 77 are no longer valid JSON in the archive (64 of 437 on 23 Dec, most of them ActionEval's). The files on
  the PC are whole. Patch13 item 6.

## The second session on it, with patch13 (24 Dec 23:16 - 25 Dec 00:36; logs sent 00:56)

13 replies of Dialogue with actions asked for: 12 finished, all with `none`, one cancelled by SkyrimNet. **Again no action.**

- **SkyrimNet's own look at a `none` ran for all 12** and claimed no action in any: `none` was right. The closest was 0.53 for none against 0.43. It asks about the menu in two halves and took 0.47 s at the median; the panel's report counted the halves (patch14 item 2).
- The menu: 164 to 171 actions in 8 or 9 categories, none packed. 10 of the 12 replies held something in asterisks.
- Prompts of 15,600 to 18,900 tokens, nothing reused in any, though one reply opened with the same 27,500 characters as the one before it, of the same speaker.
- Scene Reactions and On Their Mind found place and people in 13 of 13; neither gave a line.

## Open until it is played

The action record of patch12 answers these from one play session. SkyrimNet's setting **Explicit-None Shadow Audit Sample Rate** at 1.0 for that session adds the one thing the
requests alone do not show: how often a reply said `none` and yet promised an action.

- How often the owner's models end a reply with the tag, and whether naming a packed category works.
- How long an action takes from the reply's end, with the decision model beside a dialogue model.
- How many actions stand near a bar; whether the bias wants moving.
- Whether the prompt's reuse gets better with the anchored history.
- Which mods still send old actions.

## For the mod's side (the MO2 agent)

- A Fresh Lines file in `user_final_instructions/` stays valid, and now prints **before** the whole `# Your Reply` message, no longer near the end. To stand near the end: `task/`, numbered 0800 to
  9899, with `{% if default(ask, "") == "reply" %}` (or the thoughts' values). Header `##` or lower.
- `speech_cached`, `task_at_end` and `combat_at_end` are gone; a check of `stable_split` outside `character_bio/` can go.
- Text about `ACTION:` or `PARAMS` in any plugin works against the tag and should go.
