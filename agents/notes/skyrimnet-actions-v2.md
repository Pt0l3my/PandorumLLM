# SkyrimNet Actions v2 (experimental alpha): evaluation and working notes

Written 2026-12-18 by Claude, at the owner's request: evaluate the alpha and keep notes for supporting both the old
(v1) and the new (v2) action systems in PandorumLLM. **Nothing is built from this note.** Items reach a patch only
through its plan, on the owner's word.

## Read from

- The alpha build `actions-v2-experimental-wip` (SkyrimNet.dll built 12 Dec; base content `skyrimnet.base` 0.25.3,
  `action_contract_version: 2`, engine 0.30.0 or newer), its dev kit (docs: `ACTIONS_V2_REFERENCE.md`,
  `MIGRATING_ACTIONS_V1_TO_V2.md`, `MIGRATING_TO_BETA25.md`, `CONTENT_ROOTS.md`), and the base prompts.
- One third-party mod's v2 action layer, as the owner gave it: layout and manifest only.
- The owner's SkyrimNet.log of 18 Dec 00:11-01:11 and the panel session 16 Dec 18:03 - 18 Dec 01:07. That session ran
  v1 until 17 Dec 22:03 and v2 after it. **104 v2 Dialogue and Combat replies.** Read with `python3 -I`, shapes and
  counts only. No dialogue, names or labels from play are kept here.
- PandorumLLM patch53's `fleet-panel.py` (line numbers below are patch53's).

## How v2 works, on the wire

1. **The dialogue model announces the action.** Dialogue and Combat requests end with an action menu
   (`## What you can do right now`, 10 categories). The system message tells the model to end every reply with one
   `<game_action>label</game_action>`, `<game_action>label | specifics</game_action>` or
   `<game_action>none</game_action>`, after any `<internal_thought>`. No JSON, no IDs. Flag: `actions_v2_enabled`.
   - Measured: 101 of 104 replies carried one tag (88 `none`, 5 label, 8 label with specifics). The thought always
     came before the tag. None were unclosed, none were doubled, and no text followed a tag. 3 replies had no tag.
   - SkyrimNet strips the tag before TTS: no TTS log of the session holds one.
2. **SkyrimNet resolves the intent.**
   - **Fast path:** a `risk: normal` action with no dynamic parameters and a unique label fires straight from the
     tag, with no model call.
   - **Otherwise:** a semantic resolver inside SkyrimNet (its own embeddings, about 0.6 s, the best 8 of 40
     candidates), then decision passes on the **Decisions** provider (System One, the same model as speaker
     selection).
3. **The decision passes** (all seen in the session):

   | Question id | What it decides | Options | Seen | Median time |
   | --- | --- | --- | --- | --- |
   | `action` | Stage 0: which candidate, if any, the speaker is performing now | keys `1`..`K` and `none`; each key's text is "label — summary…" | 13 | 293 ms |
   | `commit` | the 4-way commitment gate | `committed_now`, `conditional_prerequisite`, `not_committed`, `threat_hypothetical_or_future` | 10 (5 with slots) | 185 ms alone, 326 ms with slots |
   | `slot_N` | one parameter (recipient, item, number bucket) | numbered keys and `not_stated` | 11 | with `commit` |

   - The answers come back as `{type, choice, confidence, probabilities}`. Confidences seen: `action` 0.48-0.96,
     `commit` 0.57-0.96.
   - SkyrimNet's gates: 0.60 for `risk: medium`, 0.70 for `risk: high`, shifted by the player's **Action Confidence
     Bias**. A `high` action ignores the internal thought.
   - The DLL also names a sampled **explicit-none audit**: extra `action` passes on some `none` replies. Its rate is
     unknown.
   - A missing required slot cancels the action and leaves a speaker-only note.
4. **ActionEval becomes the fallback.** `action_extractor.prompt` runs on `action_evaluation` only:
   - when no decision provider is set, or its circuit breaker is open;
   - for v1 actions that need prose parameters;
   - for v2 `kind: text` or open slots.

   It answers JSON: `{"action": "<key or none>"}` (resolve and shard modes), or the parameter object, with
   `committed` when asked. The old category-then-drilldown prompts ("Eligible Actions", "from a specific action
   category") are gone. In the v2 part of the session: **0 ActionEval requests**.
5. **GM's action selector is unchanged:** `ACTION: Name PARAMS: {...}`.
6. **v1 actions from other mods still load.** Their free-form ones still make an ActionEval call.
7. **Content library.** Loose `prompts/`, `config/triggers/` and `config/actions/` are no longer read.
   - Content comes as plugins: `library/{author}.{slug}/` (Hub or local) or `external/{author}.{slug}/` (inside a
     mod), each with a `manifest.json`, one action per YAML file.
   - The panel already meets this layout: Fresh Lines ships as a plugin since 29.1.
   - `config/Providers.yaml` remains. The DLL seeds it with built-ins on first boot and gives each provider an
     `api_style`: `chat`, `systemone`, or `decisions` (OpenRouter's decisions endpoint).

## What it means for the panel

**No new provider or port.**
- Decisions now carries every action that is not fast-path.
- ActionEval is its fallback, so both stay placed.

| # | Area | Today | Under v2 | To do (when the owner says) |
| --- | --- | --- | --- | --- |
| 1 | Proxy terminal, spoken line | thought and `ACTION:` taken out of speech | tag shown raw: 101 times in the session's terminal log | take the tag out of speech; show it as the embedded-action row (🔗), `none` not shown, on the Action switch |
| 2 | "Never requested by SkyrimNet" (Audio terminal) | sentences of `_speech_body()` (l. 30003) vs TTS requests | the tag read as a sentence: one false report, `<game_action>none</game_action>` | same cleaner |
| 3 | Repeat Guard / Repeat Watch | `_repeat_words()` (l. 2024) drops voice tags and `ACTION:` | "game", "action", "none" counted as spoken words on every line. Reword figure above 0 on 77% of v2 replies against 57% before (not yet attributed) | same cleaner, then measure again |
| 4 | Scene Reactions | the reply is the newest turn (`sre_for`, l. 58845); history from the request | the tag in both; insertion point still found (no warning in the log) | same cleaner for its turns |
| 5 | PandorumLLM terminal (PTI/PME/SRE) | logs reply text | 47 lines carry the tag | same cleaner |
| 6 | Decision rows (`systemone_rows`, l. 828) | a numbered key shows its option's text, cut at 90 | `action:` shows "label — summary…" cut mid-sentence; `commit: committed_now`; `slot_N` fine | `action:` shows the label (text before " — "); `commit` in words; on the decision-answers switch (patch49 item 4) |
| 7 | ActionEval rows | `ACTION:` / `"ACTION":` parsers (l. 136, 184), actor by `ACTOR_RXS` (l. 143) | v2 extractor answers `{"action": "3"}` (lowercase, a key), names the speaker another way: no row, "someone" | add a v2 reading: key to the request's candidate text, speaker from "for {name}'s in-game action"; keep v1's |
| 8 | Recommended setup / provider notes | Decisions priority 2, ActionEval 1 | Decisions on the action path; ActionEval its fallback | keep both placed; Decisions on a native decision model (`prov_decision_miss`, l. 71608); say so on the cards |
| 9 | Providers.yaml | built from the owner's SkyrimNet file (30 Nov) | **checked 18 Dec: compatible, nothing to change** (see below) | none |

**Still holding under v2** (checked against v2 requests or prompts):
- `SPEAKER_RX` (l. 27761), `LISTENER_RX` (l. 27932);
- the target selectors' texts (`_TARGET_PROMPTS`, l. 304);
- the profile and state headings;
- the Scene Reactions anchor;
- Fresh Lines' detection by request text.

**v1 code that stays** while SkyrimNet runs v1 actions and GM answers `ACTION:`. Mark it v1 in the code; remove it
only when SkyrimNet drops v1:
- `action_parse`, `action_row`, `ACTION_RX`, `DRILL_RX`, "Eligible Actions";
- `ACTOR_RXS`, `EMBED_ACTION_RX` / `embedded_action_row`.

**One cleaner, not five.** The speech is cleaned in five places today, each with its own regex:
- l. 1981 (`spoken_lines`);
- l. 2027 (`_repeat_words`);
- l. 2276 (`repeat_stars`);
- l. 30003 (`_speech_body`);
- the Scene Reactions turns.

Adding the tag to each would copy a rule five times. One shared speech cleaner (thought, `ACTION:`, `<game_action>`,
voice tags as each reader needs) is the build.

## Providers.yaml under the alpha (checked 18 Dec, the owner's file)

- **The alpha's seeded file:** the panel's `DEFAULT_BASE_YAML` line for line, without the non-builtin `llama-cpp`
  example at its end. The alpha seeds built-ins only.
- **The fields are the same.** That includes `api_key_from` and `api_style: decisions` on
  `openrouter_decisions`, which the 30 Nov file already had.
- **The panel's entries keep working.** `yaml_compose` writes 13 fields, and Decisions gets `api_style: systemone`
  at `/v1/chat/completions`. The alpha's log shows it accepted:
  - 133 decision calls reached port 1269 on that path;
  - there is no "unknown api_style" warning.
- **Approved 18 Dec 21:21:** drop the `llama-cpp` example from `DEFAULT_BASE_YAML`, to match what SkyrimNet now
  seeds. Recorded in [../plans/v3.98-patch54.md](../plans/v3.98-patch54.md).

## Telling the systems apart, per request

Decide per request, never per session: v1 mods make v1 calls inside a v2 game.

- **v2:**
  - a Dialogue/Combat system message with "In-game actions (`<game_action>`)", or the heading
    `## What you can do right now`;
  - a reply ending in `<game_action>...</game_action>`;
  - decision questions `action`, `commit`, `slot_N`;
  - an ActionEval request saying "You resolve which single eligible game action", "You narrow down which single
    candidate option", or "You extract exact parameter values".
- **v1:**
  - `ACTION:` instructions or a final `ACTION:` line in a dialogue reply;
  - ActionEval with "Eligible Actions" or the drilldown phrases;
  - GM's `ACTION:` line, which is in both.

## Candidate items (record only; the owner chooses)

1. One speech cleaner, the v2 tag included: rows 1-5.
2. The v2 action row under a reply, on the Action switch: row 1.
3. Readable `action` / `commit` / `slot` decision rows: row 6.
4. ActionEval's v2 extractor rows: row 7.
5. Provider notes: Decisions on the action path, ActionEval its fallback: row 8.
6. Later, if wanted: **Action diagnostics**, like Target diagnostics. Per session: resolver close calls, and `commit`
   answers near SkyrimNet's 0.60/0.70 gates.
7. Gate: fixtures from the alpha's own prompt texts and answer shapes, no play content.

## Open questions

- How long the panel must serve v1: as long as SkyrimNet ships v1 compatibility, presumably. The owner's call.
- The explicit-none audit's rate (extra Decisions load).
- What SkyrimNet does with the 3 tagless replies (presumably `none`).
- One `HTTP 502` on a speaker decision in SkyrimNet.log: one case, not read further.
