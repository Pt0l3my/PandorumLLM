# Audio features - what each does and how the panel shows it

25 December 2026, on v3.99 Beta patch14. The owner, 17:18: "now we have a lot more audio features than just TTS or SG, can you make each of those that carry out work/inference to be known by panel and shown in audio terminal and live view? carry out deep
analysis what each audio feature does and how it should be shown by panel."

Read from the panel's code, from audio.cpp v0.9.9's server, and from the owner's logs of 23 to 25 December (counted and measured, not quoted). What is proposed is items 3 and 4 of [the patch15 plan](../plans/v3.99-patch15.md).

## What there is

| Feature | What it does | When | Who waits | Audio terminal now | Live View now |
|---|---|---|---|---|---|
| **Voice (TTS)** | speaks a line | every line SkyrimNet asks for; again for a take that ran away or lost its words | the line | whole report | the line's row and report |
| **Voice, a thought** | speaks a thought, a request a sentence | a reply with a thought | the thought | whole report | on the reply |
| **Voice, warm-up and test takes** | one line after a start; the Optimizer's takes | a start; an Optimizer run | nobody | a line | the start's row; the Optimizer's box |
| **Audio Transcription** | writes down what a voice sample says; checks a take that came out too short | a new voice, twice (below); a short take | the first time the line, the second nobody | nothing; its time inside a line's "prep" | nothing |
| **Sample Cleaner** | cleans a voice sample | a new voice; every voice again after another choice | that voice's next line | nothing but a failure; its time inside "prep", as "sample gate" | nothing |
| **Voice Cleaner** | cleans a finished line or thought | every line, with its switch on | the line | a row "cleaner" | a text in the line's report; its time is in no part of the bar |
| **Audio Speed, Pause Speed** | changes a finished line's speed; the panel's own work, no model | every line, where set | the line | a row "stretch" | the setting on the row; its time as the cleaner's |
| **Voice Check** | measures a take against its sample | lines of 3 s and more, once they have gone out; a sample at its first line | nobody | the score, often inside the next line's box | the score on the line; not how long it took |
| **Two Voices** | splits a sample two people speak in | on request | the dialog | nothing | nothing |
| **Song** | makes a song | on request, or SkyrimNet's | the song | asked, then written | one box with its time |
| **Voice Extractor** | takes the vocals out of a song | a song sung in a voice; on request | the song | asked | nothing as a step |
| **Voice Converter** | sings them again in a voice | the same | the song | asked | "in the voice of", without a time |
| **Lyrics** | Server 1's model writes a song's text | on request | the page | one line when it is done | that line; nothing on Server 1, whose card it uses |
| **Lip Sync** | face and mood for a line (V3, Sentiment) | the moment the game has a line | the game's mouth, not the voice | counts | counts, in a box of their own |

Known as a whole today: the voice, a thought, a song. Known in part: the Voice Cleaner, the Voice Check, the Extractor and the Converter, Lip Sync. Not at all: the transcription, the Sample Cleaner, Two Voices, and the lyrics while they are written.
The calls that go to a language model for audio's sake (player tags, moods, calibration questions) are requests with a box already.

## What the logs show

- **A new voice's first line waits longest, and nothing says for what.** Four new voices on 23 December: 0.63, 0.95, 0.97 and 1.09 s before the engine was asked. It was the Sample Cleaner and the recogniser; the report calls it "sample gate".
- **A new sample is transcribed twice.** Eight transcriptions for those four voices. The first (58 to 81 ms) stands in front of the line and is only kept as a note beside the vault that nothing reads; the second, behind the line, is the one the clone uses.
- **That report adds up to more than it took:** "965 ms" with parts of 1,026 ms, because the recogniser's time is in "sample gate" and once more beside it.
- **audio.cpp says how long it worked, and the panel does not read it.** Every answer has its own time (`X-AudioCPP-Wall-Ms`, or `timing.wall_ms` in JSON), without the wait for a busy model. The rest of the panel's figure is then waiting and transfer.
- **Lip Sync can be told by line.** Of 269 spoken lines, 225 were followed by one short stretch of calls, its last one 0.6 s (median) after the line was ready: about 3.5 calls a second of speech, 2.9 ms each, some 50 ms a line.
- **Not every lip-sync call is for a line of the panel's.** 15 stretches had 133 to 3,724 calls, far more than the line before them could need. The panel calls these "calls for spoken lines" too. The logs do not say what they are for.
- **The Voice Check works while the next line is made,** on the same card. Whether that slows the next line cannot be told from today's logs; with both on one timeline it can.

## How it should be shown

One rule for each question:

1. **Whose work is it?** Work done for a spoken line stands on that line, never in a box of its own. Work that nobody's line asked for, or that readies something for later, has one box, which changes as it goes on.
2. **Did somebody wait?** What the line waited for is a part of its bar and of "prep"; what came after it had gone out stands apart, as "after it went out".
3. **Which hardware?** Each audio server has a lane on the timeline as each LLM server has: its own model above, the models that help it below, so work at the same time is seen as that. The model's name and its card or CPU are in the tooltip and the details.
4. **Did it fail?** Amber and in words where it stands, beside the error log and the corner note, as every fault of the panel's.

| Feature | Live View | Audio terminal |
|---|---|---|
| Voice Cleaner | 🧼 on the line's row, "not cleaned" in amber; a part of the bar | its row, with the model |
| Speed | a part of the bar | as now |
| Voice Check | the score as now; its time under "after it went out" | the score and its time, in its own line's box |
| Lip Sync, a line's | 👄 on the row; calls and time under "after it went out" | a row in its own line's box |
| Lip Sync, other calls | a box: "1,555 calls for speech the panel did not make" | a line that says the same |
| Sample Cleaner, Transcription, the sample's measuring | one box **New voice**: length kept, cleaned, transcript, measured, and the time; the line that waited has it in its bar | a block **New voice**, a row each |
| Two Voices | a box while it runs and after: the sample's length, both scores, the time | a block |
| Song, Extractor, Converter | the song's one box with a figure for each step, and the step it is at | a line a step, with its time |
| Lyrics | a request's box, on Server 1's lane | as now |
| Warm-up, the Optimizer's takes | as now, with their bars in the TTS lane | as now |

**Left out on purpose:** a row for each lip-sync call (thousands an hour; the stretch is the unit); the voice preparation inside a voice request, for which audio.cpp states no time of its own.
