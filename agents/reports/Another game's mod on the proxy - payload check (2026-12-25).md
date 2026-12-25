# Another game's mod on the proxy - payload check (25 Dec 2026)

The owner, 25 Dec 02:06 UTC, with a session's log: check the requests of another game's AI dialogue mod that uses the panel's servers, and find why Live View stopped showing payloads in the middle of a talk. Read from the log; nothing built.

## 1. Live View did not stop: nothing was sent

- The last request before the gap is a Dialogue one at 01:56:20. Its reply went out whole at 01:56:21 (79 tokens, ended by the model). The next request of any kind is a Combat one at 02:01:55, 5 min 34 s later.
- In that time no file of the session holds a request: the payload log, the Proxy terminal, Live View's own feed, and the two engines' own logs, which the panel does not write. Live View drew every request that came, before and after, and its frames went on.
- **Could the panel have kept one back?** The record of a reply is written after its connection has ended, and that record is there. A request held inside the panel before it is shown would have to wait on a lock; the Combat request at 02:01:55 passed the same code, and
  a held one would have been let go with it and recorded. A refused one is logged; none is. What a log cannot show is Dialogue's own port having died while Combat's lived: nothing says so, and it had not died in any session before.
- **Played again here** on a scratch panel (patch13, stand-in servers): the same ten requests in the same order, that one among them. All ten answered to the end, drawn in Live View, the port answering after it.
- **A pattern in the mod's requests.** Twice a line was said to a character within seconds of the mod's two journal jobs for that same character (6 s and 10 s after the second one). Both times it was the last line said to that character that reached the panel, and no journal followed that talk. Two
  cases are a hint, no proof: he may have walked away the first time. Its own log at 01:56:21 would tell.
- A quick test when it happens again: the mod's own connection test uses the same four ports.

## 2. The test of 01:20 to 01:35

2,500 requests straight to the ports of Servers 1 and 3, about 80 a minute on each: 50 questions, five versions of the prompt, five seeds, two models. All answered; every reply has its "Recall:" line and an answer after it; 6 of 2,500 answers are over their word limit; median 0.59 s (31B) and 0.57 s (26B).

- **The longer "Recall:" instruction works** - it also asks what is written for the character that answers the question. Replies whose Recall says the character holds nothing on it: 31B 100 to 124 of 250 with the short one, 48 to 50 with the longer; 26B 42 to 59 against 27 to 30. Counted by a word pattern, and looked over by eye on eight
  questions. The spoken answers differ much less: "I don't know" in 7 to 13 of 250 with either. The other change (what is known, heard and believed, in place of what is known and hearsay past it) moved little.
- **In the play after it the mod still sent the short instruction and the old sentence.**
- **The test's prompts are not the game's.** All 2,500 ask about "your memory of the Tarnished above" and none has that block; 1,550 say it "is set out below". Every prompt of the play has it. Part of the "I have no memory of this person" in the test comes from that.
- 470 of the 2,500 were the same prompt with the same seed as another, and gave the same reply: a fifth of the run told nothing new.

## 3. The play of 01:36 to 02:02

35 requests: 19 Dialogue, 12 Combat, 4 Memory. Nothing failed; two Combat ones were dropped by the mod itself. Word limits held in every Dialogue reply; JSON valid in every finished Combat and Memory reply; nothing of the panel's was added to a prompt.

- **The provider cards' samplers go over the mod's own.** Memory asks for temperature 0.3 and gets 0.8; UT asks for 0 for a choice between options and gets 0.8 with top-p 0.95; Combat asks for 1 and gets 0.85; Dialogue gets top-k 40. They are the owner's settings for SkyrimNet, applied as they should be. For
  journals and choices they are wrong. The way round it today: providers of its own for the mod (Provider page), with no samplers set. The test went past the cards and did not have them.
- **Fight lines written ahead stood in front of a greeting.** Nine Combat jobs came within 17 s for one character as the player reached another; that one's greeting waited 1.5 s behind them, on a server with one place. They want a provider of a lower priority.
- The same greeting was asked for twice, 4 s apart; only the second was used.
- In one of ten lists of fight lines 6 of 16 greet, which the prompt forbids.

## 4. The panel's own faults seen on the way

- A Combat reply that is JSON is drawn as speech: split at its sentences, 10 to 17 rows of brackets and quotes, "someone" as the speaker - in Live View and the Proxy terminal. Patch14, item 3.
- panel.log says "SkyrimNet dropped the connection" of any client. In the same item.
- Nothing in Live View says that it is quiet because nothing comes. Patch14, item 4.

**Live View under the load of external jobs**, open since 24 Dec: 504 to 603 changes a minute, 475 boxes: 59 of about 6,250 sampled frames later than 50 ms (0.9 %), the longest 147 ms, its own work about 0.6 s a minute. The same share as in a quiet session.
