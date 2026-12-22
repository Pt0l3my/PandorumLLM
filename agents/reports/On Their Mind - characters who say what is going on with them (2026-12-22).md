# On Their Mind - characters who say what is going on with them

22 December 2026, 01:26-01:40 UTC. The owner: a vampire companion does not say that she needs to feed until she loses control and bites, though she was
asked to warn him; another tool like Scene Reactions could let characters consider speaking their mind - without making them a drama machine.
Proposal; not recorded as an item, nothing built. Counted over the dialogue prompts of three sessions with names and text masked.

## Why she does not say it

| Session | Prompts with her thirst | Thirsty: replies with a word of thirst, blood or feeding | Starving | Satiated |
|---|---|---|---|---|
| 16 Dec | 135 | 41 of 69 | 4 of 9 | 10 of 57 |
| 19 Dec | 26 | 3 of 6 | - | 4 of 20 |
| 21 Dec | 81 | 8 of 27 | - | 2 of 54 |

The words are counted, not what was meant: a reply with "blood" in it need not be a warning.

1. **The prompt gives a mood, not a reason to speak.** `## Vampire Physiology: Hunger State` holds two lines: the stage, and that she is irritable.
   Nothing in it says to tell anyone.
2. **It is one short part of a very long prompt:** 66-177 characters, with 14,700 to 17,500 characters after it (each session's median).
3. **The request to be warned is forgotten.** By a word search it stands in at most 10 of the 135 prompts of 16 Dec and in none of the 107 of 19 and 21 Dec: it scrolled out of
   the history, and nothing kept it.
4. **There is no stage between thirsty and starving.** The warning has to come while she is thirsty. On 16 Dec that stretch gave 9 replies in 10 minutes.

## The design

Its own tool beside Scene Reactions, with its own switch (off by default) and its own chip in Live Network. It shares item 19's machinery: the reader, the
verdict before the line, the memory of what was told, one block before `## Task`, the hint into SkyrimNet's choice of speaker.

- **When it reads.** Not every turn. The panel compares the character's own parts (body, needs, feelings, goals) with those of their last turn; a
  reading only when one of them changed, when the player asked to be told something, or in a quiet stretch at most every 20 minutes.
- **What the reader decides,** in this order: the matter (one to three words), its kind (need, feeling, worry, wish), whether it is new, worse,
  unchanged or over, and what this person would do by their own nature and bond: say it, let it show, or keep it in. Only then the
  sentence.
- **Asked to Tell.** When the player asks a character to tell, warn or remind them of something, the panel keeps it with the character until it is
  removed. The list stands on the page, and one can be written there by hand. An asked-for matter goes in at its first sign and stays
  until a reply has said it; then again only when it is worse.
- **The block:** `## On Your Mind` - the matter, since when, whether it was asked for, and that they may say it in their own way.
- **Speaking first.** Only an asked-for or worsening matter also gives the hint to SkyrimNet's choice of speaker, so that the character can start
  by themselves.
- **Against drama:**
  - "keep it in" gives nothing; "unchanged" gives nothing;
  - feelings, worries and wishes: one an hour for a character, one in 15 minutes for the whole party, in quiet moments only;
  - in a fight only what endangers someone;
  - never in one reply with a Scene Reactions line; the special moment goes first;
  - a matter that was said counts as told until it changes.
- **Settings:** Openness (Reserved, Natural, Open), Same matter again after, the Asked to Tell list.

## Its limits

- Whether the character then says it is up to the dialogue model. The block stands right before the task, where Scene Reactions' lines stand.
- Whether the reader judges a person's nature well is not tested; no model was run.
- It reads only what SkyrimNet's prompt says. A need that no part names is not seen.
- Readings are few: her stage changed three times in the session of 21 Dec.

## Until then

One sentence in the character's own profile keeps the request in every prompt: that she tells her companion when the thirst returns, before it
grows out of hand.
