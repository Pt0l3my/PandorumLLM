# Session of 21 Dec, 17:38-21:06 (v3.99 Beta patch2) - evaluation

Status: findings, 21 Dec 22:52-22:58. Nothing recorded as an item or built. The logs read as counts and shapes only.

## The size and the file count the Log page shows (the owner, 22:52)

- **"file 20100 of 22995" is the install check, not the session.** Save re-hashes every file the panel's installs list
  (patch60 item 10): 287 (Basalt-Ada) + 171 (llama.cpp's converter) + 56 (llama.cpp) + 20,703 (llama.cpp's Python
  environment) + 1,778 (its Python) = 22,995. The archive holds 54 files.
- **87 MiB = 17 MiB of logs + 70 MiB of pictures.** 127 different pictures were sent this session (94 location, 17
  character, 16 scene); each kind is capped (Settings, 25 by default, 100 at most). Save leaves the pictures out.
- **The archive:** 90 MiB unpacked, 3.2 MiB packed. The payload log is 69 MiB of it unpacked (2,565 requests); on disk it is
  sealed in xz.
- **What grows without use:** `tts-server.log` 3.6 MiB, 2.9 of it audio.cpp's TIMING lines; `panel.log` 615 KiB, 586 of it the
  TTS request's fields and text (spoken lines, already in the audio log); `tts-timing.csv` 3.6 MiB, 49,859 rows kept across
  sessions with a time and no date.

## Patch2's features

- **Free RAM after Load works:** Higgs 3.5 GiB -> 0.0 GiB at 17:41:07; the largest sample since is 180 MiB. Voice: 1,145
  takes, median 679 ms, p95 1,413 ms, 12 retried. No server request was stopped for RAM (two waits of 0.0 s).
- **The Resident budget does not do its job.** 17:39: Basalt's auto (Server 2 not seen yet, as designed). 18:25: 10.0 GiB
  written - above the 6.75 GiB copy this pack makes, so nothing changed (6.75 GiB at both starts). Two causes:
  - it keeps nothing for growth in play: 5.6 GiB was free after the 18:25 load, about 2 GiB at 20:00 and 1,627 MiB at
    21:00:59;
  - at a Launch All it would count the TTS at its size after the trim (180 MiB), not the 4.75 GiB file it maps while
    loading: RAM fell to 1,043 MiB free while the TTS loaded (17:40:45).
  A Launch All with 16.5 GiB available would get about 8 GiB as built, about 3.5 GiB with the TTS's load counted. The cost
  of a smaller copy: it backs the cache slots a long prompt borrows (186 of 1,692 reads this session); those not in RAM are
  read back from the SSD.
- **Page-lock check:** no warning, and no start stopped.
- **The panel's Python still reads "54 files added"** - from the record kept before patch2; a start matches against that, so the
  new reading has not run (Verify All runs it). A hole found by reading: msiexec copies the .msi itself into the image, so a
  package that laid out nothing else still counts as laid out.
- **Budget line said twice** at a card's Start (18:25:22, x 2).

## Fit max tokens (patch3 item 1)

- 9 Diary and 4 Charbio requests refused 18:12-18:24; none after it was switched on at 18:25 (Server 3's caps 11,825-14,132).
- 20:58:41: changing the model on Server 1 set it back to Basalt's default (off) - settings are kept per model. Item 1 covers it.

## Server 3's queue

- 1,349 requests from 21 providers in 3.2 h through 1 slot. The engine worked 3,198 s (27% of the time), the requests took
  9,523 s together: about two thirds is waiting for others.
- ActionEval: median 4.1 s, p95 16.8 s, worst 125 s, for 4 tokens of reply. 210 requests over 10 s, 14 over 60 s; the worst
  at 18:26-18:30, when 4 Diary and 4 Charbio requests (up to 3,000+ tokens each) came at once.
- The prompt cache cannot help: 3 of 1,354 prompts reused anything; about 9% of the text repeats a recent request's start.
- Corrected 22 Dec: the second 3090 (gpu1) held the TTS server, 12,135 to 12,193 MiB, in the allocator's later records; only those written before the TTS had started say 0 MiB.

## Other faults

- **Server warnings wait for an open page.** "RAM critical" was written 21:00:59 and reached the Server Terminal at 21:05:50:
  `scan_slot_errors` runs only when the page asks for the state.
- **/api/state is slow in play:** 385 slow reads, median 631 ms, worst 2,253 ms, 62 ms of it its own CPU - it waits for the
  panel's other threads. Cause not traced.
- **Checkpoint pool off on Server 1 at all three starts** (2,048 MiB fits fewer than two 800 MiB checkpoints with the load's
  headroom). Corrected 23:27: it did have an effect - with the pool off each prompt read took about 80 ms longer
  (plans/v3.99-patch3.md, item 6).
- **"llama.cpp's work on it was stopped"** is written for requests Basalt served (two lines, fixed text).
