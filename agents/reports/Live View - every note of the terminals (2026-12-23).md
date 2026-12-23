# Live View - every note of the terminals

23 December 2026, on v3.99 Beta patch8 (`fleet-panel.py` `892a131f…`). The owner, 14:49: "a lot of launch/shutdown notes from the terminal are not in live view format. run every possible terminal notes and find what terminal notes are affected."

## How it was found

- Every place in the panel that writes a line to a terminal was read out of its code: the Audio terminal's writers (speech, song, lip sync), the server notices, the proxy's own, the scripts', the start sequence's. 241 of them.
- Each was written once, for real, into a scratch panel, with sample values in place of names and figures; then looked for in every terminal's own reading and in the Live View's records, and its record drawn.
- Against his session of 23 Dec 14:17 - 14:49 (counted, not quoted): 259 records, 132 of them plain text. 42 are Lip Sync's counts, 25 the length estimate of a take, 23 removed takes, 11 the arrival of a thought's line, 8 connections, 23 starts and other notes.

## What the Live View does with them

| Notes | Kinds | In patch8 | Proposed |
|---|---|---|---|
| Launch All, Terminate, this PC slept | 15 | never arrives | One box for Launch All, one for Terminate, every server on it as it comes or goes; its lines in the details. |
| TTS server and Proxy TTS | 37 | plain text | One row a start and one a stop: loading in percent, then ready with the seconds it took, device, clock, warm-up and RAM behind it. |
| SG server | 10 | plain text | As the TTS server's. |
| Songs | 24 | plain text | One box a song: asked for, style, voice, ready or failed, its seconds under Time. |
| Lip Sync: its server, connections, counts | 18 | plain text | A start and a stop as above. The counts of a stretch of speech go on in one box. |
| Other audio notes | 27 | plain text | One box a note. The same note again counts on its box. What is said while a thought is voiced goes to the reply that has the thought. |
| Proxy | 3 | plain text | A red box. |
| Scene Reactions, On Their Mind: what a script did | 2 | plain text | A box in its colour, a click opens the request it is about. |
| LLM servers | 57 | in a box, not under the columns | The same columns as a request; a start and a stop as the TTS server's. |
| A spoken line's own notes and figures, Repeat Watch | 48 | in the box of its line or request | Stays. |

**121 of 241 are plain text, 15 never arrive, 57 are in a box that does not follow the columns, 48 are right.**

## Why

- The records of a request hold each figure under its name. For everything the audio side, the proxy and the scripts say, the record holds the line's text alone (`live_put("audio", tx=...)`), and the page draws it as text (`.lv-note`).
- `stack_event("", ...)`, the stack's own lines, writes the start log and nothing else.
- What a thread says while it makes a spoken line goes to that line. A thought is made by another function, which names no line: its estimate and its arrival stand alone.

## The other three

- **The arrows over a Full window:** the terminals' Full window hides them (`body.tmaxon #navfly`), the Live View's does not set that class. Seen in patch8.
- **Figures too close:** the columns are set in pixels and the text is not, so a larger text fills them; and a reply's thinking stands in the Reply column, beside the reply. Now: widths that follow the text size, and a column of its own, Thinking.
- **Titles beside their figures:** title and value end at the same right edge, so a short title stands right of a long value's middle, and a note has no columns at all. Now: each value in the middle under its title. Measured in the drawing at 14 and 20 px, 950 to 1890 px wide: 0.01 px off at most, no two figures nearer than 8 px.

The drawing: `showcases/live-view/`, its page "Every note" with today's text and the box for each group.

## One row each, and which has a Time (15:08)

The owner: "I suggest we identify what types for logs don't need values such as time and then just make them a single row." A Time is worth its place where it says how long one waits: 66 kinds, in five rows. 125 kinds, in twelve rows, have none. The other 50 stay with their spoken line or their reply.

| Becomes the row of | Kinds | Time |
|---|---|---|
| TTS server's start | 27 | until its model is loaded |
| A song made | 22 | from SkyrimNet's request to the file |
| An LLM server's start | 8 | until its model is loaded |
| SG server's start | 6 | until its model is loaded |
| Lip Sync's start | 3 | until it answers |
| An LLM server's warning, setting or file | 31 | none |
| Audio: a note | 26 | none |
| A server that failed or was not started | 18 | none |
| A server's stop | 12 | none |
| Launch All | 12 | none |
| Lip Sync: connection, counts, files | 12 | none |
| Proxy TTS | 4 | none |
| Proxy: a failure | 3 | none |
| Terminate | 2 | none |
| Song: lyrics and voices added | 2 | none |
| Scene Reactions, On Their Mind | 2 | none |
| This PC slept | 1 | none |

Every one is a single row; a second is only for a warning while a server starts.

## Separators (his question, 15:00)

Not among the 241: they are marks, not notes. In patch8 the Live View's own separator shows its time and its reference but not its date, the end of the last session shows no time, and a new day shows no line. A terminal's separators stay in that terminal. Proposed as item 7 of `plans/v3.99-patch9.md`, drawn in the showcase.

## The list

Sample values stand where a name or a figure goes. "(at run time)": the words are only known when it happens; its function is named.

### Launch All, Terminate, this PC slept (15, never arrives)

- 💤 this PC slept from sample to sample - its servers are read again; one that does not answer in the next 12 minutes is said then
- 🛑 Terminate - every server stopping
- === sample sample - launch stack, sample sample ===
- PROXY embedded listeners: sample
- ✅ all servers running (12/12) - fleet ready
- ✖ sample not started - the reason
- WAIT RAM - sample needs ~1.2 GiB, Windows has sample - read again in 12 s (12 of 12)
- STOP Server 1: GPU A - sample starts on its card first; it starts again once sample serves or fails
- START Server 1: GPU A again - sample sample
- WAIT sample - for sample: the reason
- (at run time) `api_terminate`
- sample - the wait is over
- sample sample
- (at run time) `_api_launch_stack.rest`
- (at run time) `api_action`

### TTS server and Proxy TTS (37, plain text)

- 🧹 RAM freed after load: 1.2 GiB → 1.2 GiB held by the TTS server
- (at run time) `tts_fit_take`
- 🛑 Stopping the TTS serverthe reason...
- ▶ TTS server starting on :12 - Server 1: GPU A (sample, pid 12)
- 🔧 Using device: Server 1: GPU A
- ⏳ Loading the model - its progress follows
- ⏳ Waiting for the model to load - the first line is always the slowest
- 🔥 TTS warm-up: 1.2 s for sample of audio - ready
- ⚠️ RAM after load not freed - Windows did not trim the TTS server's memory
- ❌ TTS server: sample
- ⚠ GPU Clock Hold is on, but locking clocks needs the panel run as administrator - skipped
- 🔓 GPU clock releasedthe reason
- ▶ sample on the CPU - a server of its own on :12 (pid sample)
- ✅ TTS server stopped (pid sample)
- (at run time) `_api_tts_server` ×3
- ✖ TTS server exited at once (code sample)sample
- ⚠ the TTS made its last 12 lines slower than they play (sample realtime) - the game waits for each
- ℹ️ TTS warm-up skipped - no voice sample is held yet: the first line warms it
- ⚠️ TTS warm-up did not finish: sample - the server serves; its first line may be slower
- ⚠️ first-start fit skipped: sample
- ⏳ Loading the model - 12%sample
- ⚠ could not read the card's maximum clock - not held
- 🔒 GPU clock held at sample MHz for speech - released when the server stops
- ⚠ clock hold refused: the reason
- ⚠ clock hold failed: the reason
- ⚠️ exited at once - retrying without the prepared-voice cache options (this build refused one; voices are prepared again as NPCs take turns until audi
- ⚠️ exited at once - retrying without the cleaners and the voice check (this build exited with one loaded; samples and lines are not cleaned until audi
- ⚠️ still exiting - retrying without the transcription model (this build does not know sample; transcripts are off until the engine is updated)
- ✅ TTS server serving on http://127.0.0.1:1240 - Server 1: GPU A ready for voice synthesis
- ✅ sample's CPU server serving on http://127.0.0.1:1240
- 🔌 Proxy TTS listener closed on :12
- ✅ Proxy TTS ready for voice synthesis
- * Listening on http://127.0.0.1:1240 (point SkyrimNet here)
- * Forwarding to http://127.0.0.1:1240
- ✖ FAILED to bind :12 (the reason)

### SG server (10, plain text)

- ▶ SG server starting on :12 - Server 1: GPU A, loading the sample (pid 12)
- 🛑 Stopping an SG server a previous panel run left on :12the reason
- 🛑 Stopping the SG serverthe reason
- ❌ SG server:
- (at run time) `start_song_server` ×2
- ⏹ SG server stopped
- ⚠ Server 1: GPU A sample - Server 1: GPU A is used in its place
- ✅ SG server serving on http://127.0.0.1:1240http://127.0.0.1:1240
- ⏳ still loading - 12 s so farsample

### Songs (24, plain text)

- 📜 SkyrimNet's style: samplesample
- 🎻 SkyrimNet asked for a song: samplesample
- ✅ SkyrimNet's song is ready: sample (samples) - sent as Server 1: GPU A, sample
- ✍ lyrics from Server 1 for: sample (12 linessample)
- ⬆ sample is in the Voice Vault (sample)
- 🎤 sample made - taking the vocals out to sing them as sample
- ⚠ the extractor gave no instrumental - converting the whole mix instead
- 🎼 Panel song control: no description of the panel's for Server 1: GPU A - SkyrimNet's style stands
- ❌ SkyrimNet's song failed: the reasonthe reason
- 🎶 wrote samplesample in 1.2s
- sample in 1.2s
- 🎤 sung as sample - sample
- ♫ asking Server 1: GPU A for sample - sample
- 🎤 sample made, now in the voice of sample
- ❌ samplesample
- (at run time) `song_tool_worker`
- ⚠ sample is singing, but the TTS server has learned no voice sample for them yet
- ⚠ the singer could not be told from the lyrics - sung unvoiced
- 🎼 Panel song control: sample, mood "sample"sample
- 🎼 Panel song control: every instrument's weight is 0 - SkyrimNet's style stands
- ⚠ the song could not be sung as sample (sample) - sent as made
- ⚠ ACE-Step's voice reference instead of the converter: the reason
- ⚠ sample's voice cannot be used: the reason
- ⚠ Server 1: GPU A does not take sample - asking again without it

### Lip Sync: its server, connections, counts (18, plain text)

- ▶ Lip sync starting on :12 - samplesample, ONNX Runtime from sample - sample UTC (pid 12)
- 🛑 Stopping the lip-sync serverthe reason
- ⏹ the lip-sync server stopped
- (at run time) `a2f_reader`
- ✅ Lip sync listening on http://127.0.0.1:1240 - sample, ONNX Runtime sample - FIND answered on UDP http://127.0.0.1:1240, for the Remote IP
- ✅ Lip sync listening on http://127.0.0.1:1240 - sample, ONNX Runtime sample
- 🧪 self-test: sample
- … and 12 more like it ×2
- (at run time) `a2f_event` ×4
- ⬇ imported sample - sample
- 🗑 removed sample from Models\LipSync
- ONNX Runtime sample: sample
- ⛔ left out sample from sample: sample
- 🔏 sample from sample: signed by Microsoft Corporation, as Windows finds it

### Other audio notes (27, plain text)

- vault scan: 12 wav, 12 broken headersample, 12 unreadablesample
- 🧹 calibration data cleared: 12 measured line(s) and 12 cap-hit(s) forgotten. The estimator starts from its seed headroom and learns again as lines are
- (at run time) `tts_opt_log`
- vault repair: 12 fixed, 12 failed - originals in _header-backup
- vault repair: nothing to repair - every header is honest
- ⚠️ identity: sample
- 🧭 Scene read: sample
- 🧭 not a feeling this engine has, so dropped: sample
- Meta named sample - not in this scene; the strip rule stands
- take cap: 12 oldest removed for sample (keep 12)
- sample Voice check: sample 1.2sample (Server 1: GPU A)
- (at run time) `_hi_log` ×2
- ⚠️ runaway-prone sample: sample ran past the end of 12 of its 12 lines this run (1.2%) - every other voice 1.2%. The sample is the likely cause: check
- (at run time) `api_term_mark`
- ✂️ no Higgs equivalent, removed: sample
- ⚠️ sample's voice sample was not cleaned (sample) - its plain copy is used until the TTS server starts again
- 🧹 12 voice transcriptsample held what was left of the recogniser's punctuation (like "perio>") - dropped; each is learned again the next time its voic
- sample sample
- 🔌 Ping answered locally (no GPU)
- 🔌 SkyrimNet's probe answered locally (no GPU) - sample with a silent voice sample
- ⏭ sample: narration skipped - answered with silence (Skip Narration, TTS page)
- 🎭 sample (sample)
- ✂️ 12 performance tagsample removed - Audio Tags is set to strip them (TTS page)
- 🔇 sample: 12 sentencesample never requested by SkyrimNet - samplesample
- 💭 sample's thought-only reply in their spoken voice - SkyrimNet has sent no thought sample of theirs yet
- (at run time) `tts_thought_make`

### Proxy (3, plain text)

- ✖ sample - sample refused the request (12): sample
- ✖ FAILED to bind :12 (the reason)
- ✖ sample - upstream down, the request failed with 502

### Scene Reactions, On Their Mind: what a script did (2, plain text)

- sample: the hint named sample in SkyrimNet's speaker decision - sample
- (at run time) `scene_done`

### LLM servers (57, in a box, not under the columns)

- (at run time) `oom_note`
- (at run time) `basalt_note` ×4
- (at run time) `server_resolve`
- 🛑 Server 1: GPU A stopping - sample
- ▶ Server 1: GPU A starting - sample
- ✖ Server 1: GPU A could not be launched: sample
- 🔥 Server 1: GPU A warm-up: sample tokens read in 1.2 s (sample tokens/s) - ready
- ⚠ Server 1: GPU A: page-locked RAM sample
- ✖ sample not started - sample stopped the start ×2
- (at run time) `fleet_seq_run`
- (at run time) `_api_launch_stack.say`
- the next start is projected at sample of the card's sample free - sample takes it past; it sample. A warning, not a lock: Start stays live (sample)
- the card follows its launcher sample: 12 settingsample changed in the file
- ✖ Server 1: GPU A - the reason
- (at run time) `mc_say` ×2
- ⛔ Server 1: GPU A stopped - sample
- (at run time) `server_state_sync`
- the Stop left it running -
- ✖ Server 1: GPU A not started - sample ×3
- ⚠ Server 1: GPU A warm-up: Basalt answered 12sample
- ⚠ Server 1: GPU A warm-up did not finish: the reason
- 📏 Server 1: GPU A read sample tokens in 1.2 s (sample tokens/s) - once for this model on this card, for its speed label
- ✅ Server 1: GPU A serving on http://127.0.0.1:1240sample
- ✖ sample not started - sample
- ✖ Server 1: GPU A not started - stopping sample on its card was not confirmed
- Basalt would refuse the next start with these settings: sample Start stays live.
- its launcher sample: llama.cpp no longer takes sample - mended in the file
- sample chosen: sample - sample
- settings sample ×3
- sample chosen: sample
- ✖ Server 1: GPU A - sample
- (at run time) `scan_slot_errors` ×4
- 💤 Server 1: GPU A is not answering on :http://127.0.0.1:1240 yet - this PC slept from sample to sample
- (at run time) `basalt_start_said`
- the sample kept for this model is not put back - the reason
- (at run time) `card_set_said` ×2
- (at run time) `verify_at_start`
- sample sample sample
- ⏹ Server 1: GPU A stopped - sample
- ✖ Server 1: GPU A http://127.0.0.1:1240
- HOLD Server 1: GPU A - the reason
- launch did not finish: sample
- HOLD Server 1: GPU A - sample
- the proxy found it down - sample's request answered 502sample

### A spoken line's own notes and figures, Repeat Watch (48, in the box of its line or request)

- (at run time) `tts_line_clean`
- (at run time) `_tts_acpp_once`
- ❌ the line is refused: no trustworthy sample for sample (sample)
- ↺ the model ran past the end of the line - 1.2s lost (cap 12 tokens, server limit sample) - trying again
- ↺ the model ran past the end of the line - audio.cpp took it again itself, 1.2s lost (cap 12 tokens)
- ⚠️ runaway take: 1.2s of audio for a 1.2s line - asking once more
- (at run time) `TtsWrapper._run_inner`
- sample
- Banned Tags: sample
- Tag Limits: sample
- sample1.2 used / 1.2 estimated = 1.2 (worst 1.2 over 12 lines)
- ⚠ the line was handed to SkyrimNet; its report or saving failed: sample
- ❌ TTS failed: sample
- ↺ the reason
- note: the server returns no generate/codec split, so the figure above is the whole request as the panel sees it
- sample server says 1.2s, the file holds 1.2s - the difference is padding, not speech
- → sample
- ↺ the retry speaks: 1.2s
- ↺ the retry was no better (1.2s) - keeping the first
- ↺ retry failed (sample) - keeping the first take ×2
- ⚠️ short take VERIFIED: 1.2s and the words are not in it - asking once more
- ✓ short take verified: brief, but the words are all there (1.2s)
- ⚠️ short take: 1.2s of audio for a 1.2s line - words may have been dropped
- ↺ the retry speaks the words: 1.2s
- ↺ the retry did not either - keeping the first
- 💾 Saved: sample (1.2 KiB) voice: samplesample
- sample sample: 〰️ sample 〰️samplesamplesamplesample
- (at run time) `tts_arrival_note`
- ⚡ 1.2x realtime (1.2s → 1.2s audio) ×2
- sample1.2 ms (http + wav)
- 💭 sample (thought): 〰 sample 〰
- sample1.2 ms (synthesis)
- sample12 samples @ 12 Hz ×2
- 💾 Saved: sample (1.2 KiB) voice: sample
- 💭🔊 Thought voiced: 💭 sample: 〰 sample 〰
- ⏳ waited 1.2s for the engine (arrival #sample)
- ⏸ held 1.2s - sample was still playingsample
- sample1.2 ms (sample)
- sample1.2 ms 1.2 audio tok 1.2 tps ×2
- sample1.2 ms 12 samples 1.2 tps
- sample1.2 ms waiting for the engine - another line held it
- sample1.2 ms 12 attempt(s) thrown away before this one
- sample1.2 ms (sample was still playing)
- (at run time) `ProxyManager.report`
