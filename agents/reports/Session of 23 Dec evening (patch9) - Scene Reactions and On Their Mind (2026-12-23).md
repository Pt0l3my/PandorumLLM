# Session of 23 Dec, 22:52-23:16 (v3.99 Beta patch9) - evaluation

Status: findings, 23 Dec 23:31-23:37 UTC. Nothing built. The logs read as counts and shapes only, names replaced and words masked.
The owner: "done another short session, look for issues and check how panel source features like OTM and SRE performed."

## Scene Reactions (SRE): judges well, its lines hardly arrive

| | 21 Dec (before patch3) | this session |
|---|---|---|
| Readings | 173 | 26 |
| Nothing special | 6 (3 %) | 21 (81 %) |
| Outstanding | - | 5 (19 %) |
| Reached a reply | 88 | 1 |

- **The verdicts are sound.** The five are a wound, a fallen enemy, a surrender, a death and a gift. Talk, looks and moods were called
  ordinary. The reaction that reached a reply came by Roll A Reaction Out: SkyrimNet chose that speaker, and the reply is about the matter.
- **Three lines fell with a new place.** All three are about people, but the reader wrote `about: place`, as in 19 of the 26. The prompt says
  only "place, person or event", with no word on what each means, and place is the first of the list. Since patch3 a line about a person goes
  along to a new place, so the label decides. No loss this time: none of the three characters spoke again.
- **One came 10 seconds too late.** The gift's reading waited for Server 3 and took 37 s; the character spoke after 27 s.
- **One hint was old.** That same line was put into a speaker decision 3 min 49 s after it was read, after a pause. Neither hint looks whether the
  three minutes are over (read in the code). SkyrimNet did not follow it.

## On Their Mind (OTM): nothing given, in this session or before

18 readings, 0 given. All sessions of 23 Dec with it: 31 readings, 0 given.

| Why, this session | |
|---|---|
| Nothing on their mind | 7 |
| "keep it in" by their nature | 6 |
| Held: a fight | 3 |
| Would only let it show: given at Openness Open | 2 |

- **It is no drama machine, and so far no help either.** At Openness Natural only "say it" passes, and the reader chose that once in 31.
- **The vampire's thirst had no reason to come up:** wherever a dialogue prompt had the hunger part (6 times) it said satiated.
- **The one "say it" was held against its own words.** In a fight the reader is told that only what endangers someone counts, and it answered with a
  fear of death. The rule after it lets only the kind `need` through; this was a `worry`. `worry` is its word for 15 of the 18.
- **What is new about the character drowns in the talk.** Up to 97 lines stand under `Since Last Time`, 86 of them turns and events; what changed
  about the character is 1 to 5.

## Both: readings spent on enemies

6 readings of SRE and 4 of OTM followed someone's first words in a fight, 10 of 44. Most were bandits who never spoke again.

## Issues

1. **A companion's thoughts in another woman's voice (one was played, 23:02:20).** The fault of patch10 item 9, one step further. At 22:58:45 a commoner's line
   came without a name, since her name had gone to a third voice; by time alone it was given to the companion whose reply was waiting. From
   then on the companion's own voice was refused her name: 11 lines as "Narration (<her voice>)". Her sample on record was overwritten with
   the commoner's, and her five thoughts were made with it; four were skipped as the talk went on. With the commoner's own 10 that is 21 of 163 lines under a wrong name.
   Until patch10: a restart of the panel. The names are kept in memory alone, and her first line then takes hers back and puts her sample right.
2. **Server 3 has too much to do.** One slot, 15 kinds of request. 110 of its 229 requests waited; ActionEval 3 s in the middle and 37 s at the worst, Memory up to 41 s,
   13 of 40 readings of SRE and OTM took over 10 s. 65 % of the tokens it writes are thinking (30,900 of 47,200), all of five providers:
   Sever-Assessments 15,300, NE-Director 6,700, Sever-Banter 4,900, AE-Resolve 2,000, Sever-Decisions 2,000. It took 233 of its 623 s of work.
   A limit of 512 tokens would have freed about 168 s (27 %), one of 1,024 about 109 s. The panel has a limit for a whole server and for its own readers, not for one provider.
   Basalt takes one with each request (`reasoning_budget_tokens`, read in 0.11.0). Dialogue is not touched by it: first words after 1.6 s in the middle, 3.1 s at the worst.
3. **The Live View's error again** (patch10 item 7): five thoughts without a length.
4. **The voice check says little about short lines.** 112 of 225 takes are flagged: 83 of the 92 under 3 seconds, 29 of the 133 longer ones. The session before:
   40 of 51 and 53 of 177. So for a short take the warning goes by its length more than by the voice.

## In order

No request failed, none was stopped for RAM. Three were cut off by SkyrimNet. Voice 4.1 times as fast as it plays in the middle, no line waited over half a second for the engine.
Lip sync: 3,567 calls, 4 to 5 ms on average, 95 of 100 under 18.2 ms, no failure.

## Proposed for patch10 (approved by the owner 23 Dec 23:43: items 10 to 14)

- **Item 9 widened:** the companion's case with it; a sample on record is never overwritten by a name given by time alone.
- **10. Scene Reactions:** say what place, person and event mean, event first; a hint only while its line's three minutes last, for On Their Mind too.
- **11. On Their Mind:** in a fight the reader says whether somebody is in danger, and that decides, whatever the kind; what changed about the character
  first, then the last 12 lines of talk at the most.
- **12. Neither reads somebody's first words in a fight.** From their second on they are read as now.
- **13. A thinking limit for one provider,** on Proxy Setup beside its Thinking switch.
- **14. The voice check leaves takes under 3 seconds out,** and says so.

To try without a patch: Openness at Open for a session (it would have given up to 2 of the 18), and Thinking off for Sever-Assessments and Sever-Banter.
