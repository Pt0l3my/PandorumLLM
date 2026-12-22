# Scene Reactions - too many, too alike, too many dropped (2026-12-22)

The owner, 01:14: "it looks like a lot of them are dropped and the ones that are kept actually add repetitive subjects more often than not.
What I would like to prioritze is rather to point out special moments first and foremost not to point out something/anything random
possible. If SRE could not identify something really outstanding or special I'd rather not have it fire mostly. For example being hungry is
okay to allow, but then afterwards repeating it every few dialogue lines for the same NPC is not okay." 01:16: "maybe we could add subjects
to SRE, so the LLM would add subject to every SRE content, and this way it could tell if something is being repeated too often (still
consider if it makes sense to repeat given the situation, but try not to repeat when not so important)."

Read: three sessions' scene journals and the readings' requests (21 Dec 17:38, 16 Dec 18:03, 19 Dec 22:43), as counts and word shares only.

## What the logs say

| | 21 Dec 17:38 | 16 Dec 18:03 | 19 Dec 22:43 |
|---|---|---|---|
| Readings | 173 | 159 | 26 |
| Found nothing special | 6 (3%) | 48 (30%) | 0 |
| Lines written | 167 | 111 | 26 |
| Given to a reply | 88 | 59 | 21 |
| Dropped: a new place | 66 | 37 | 1 |
| Dropped: 3 minutes of quiet | 10 | 10 | 2 |
| Dropped: the conversation ended while it was read | 2 | 5 | 0 |

1. **The reader hardly ever says "nothing".** The prompt asks it to find the one thing, then to give up if there is none; the answer's shape
   has no place to say so first. With today's model on Server 3 it finds something in 97 of 100 moments.
2. **Mostly old news.** In the last session 13 of 167 subjects (8%) came from the last two turns and nowhere earlier; 50 (30%) had most of
   their words in older turns already; 49 (29%) came from the scene's standing description. What a character says is in the next reading's turns,
   so a subject once spoken is found again: the loop behind the hunger that comes back.
3. **It is told one line of the past.** `Already shown` holds the character's last line only, as a sentence, and nothing of what the others were
   given. 29 of 167 subjects (17%) shared a third or more of their telling words with one written in the half hour before, half of them with
   another character's. That counts words; the same thing said in other words is not caught, so the true share is higher.
4. **The dropping is mostly a rule of ours.** A new place ends the conversation, and he changed place about once a minute. Of 68 readings whose
   line fell with the place, 50 were of a character who spoke again within 3 minutes, half of them within 9 seconds: companions who came along.
5. **The same rule makes most readings.** Each place starts the turns again and a first turn is always read: 107 of 173 readings, 53 of them of a
   character read less than 3 minutes before.
6. **The intensity pushes it too.** "Pronounced" asks for stronger feelings in the same prompt that decides whether there is anything to feel.

## Proposed (recorded as patch3 item 19, approved 22 Dec 01:19)

**A. A subject and a verdict on every reading** (the owner's idea). The answer's shape makes the reader decide before it writes:
- `subject`: one to three words, an earlier subject's own words when it is the same thing;
- `special`: "ordinary", "worth a remark" or "outstanding";
- `told`: the number of the entry under Already Told it repeats, or none;
- `changed`: for a repeat, whether something about it is new or worse;
- only then the sentence and the reaction, empty for "ordinary".

**B. The panel keeps the subjects and decides.** Each character's subjects are kept with the time and how often, in the SRE session; the reader is
shown the character's last 12 and what others at hand were given in the last 10 minutes.
- **Outstanding** (a death, an attack, a dragon, a betrayal, a discovery): given; the same subject again only if it changed.
- **Worth a remark** (hunger, a wound that hurts, a striking arrival): a subject once an hour for a character, and one such line in ten of
  their turns.
- **Ordinary** (weather, looks, moods, small talk, what is being talked about anyway): never.
- The panel holds to its own list too: a subject sharing its telling words with one told lately counts as the same, whatever the reader says.

**C. Only what is new can be the subject.** The panel compares the scene with the one of the character's last reading and hands the new turns,
events and people over under a heading of their own; the rest is background. Nothing new: no reading.

**D. A line goes along.** A new place no longer ends a character's turns, nor their waiting line when the reader says it is about a person or an
event and not the place. It lapses after 3 minutes, as now.

**E. Intensity says how, not whether.** Its sentence moves to the reaction alone.

**F. The Overview** shows each reading's subject and verdict, and why a line was held back: ordinary, told 12 minutes ago, one in ten.

**Settings:** How special (Outstanding only; Also worth a remark, the default) and Same subject again after (60 minutes). The Reader Prompt stays
the user's to change; one that he changed keeps working, without subjects.

**What to expect:** a rough count by words - the subject in the newest turns, not in older ones, not told to the character in half an hour - leaves
41 of the last session's 167 lines (25%), 22 of 111 and 4 of 26. The reader's own verdict comes on top, so fewer. An estimate: no model was run here.

**Risk:** whether the model on Server 3 judges "outstanding" soundly is not known until it is tried. The page's Read scene shows its answer for any
logged request without touching the game.
