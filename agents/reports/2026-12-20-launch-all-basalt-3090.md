# Launch All on patch59: why the 3090's Basalt server stopped, and three faults in the start sequence

Written 2026-12-20 by Claude, from the owner's two log sets of 20 Dec (sessions 11:21 and 11:48, read masked). Follows
[the patch59 plan](../plans/v3.98-patch59.md).

## The report (the owner, 20 Dec 11:51)

"I tried starting every servers with Launch All button and the 3090 server 3 basalt server running qwen 4 35B A3B could
not start with current launch logic. I launched that server again a minute later when everything else was running and
then it launched fine. maybe we shoiuld also add a RAM watch that would know when the free RAM is not sufficient for the
server to launch, so wait another 10 sec (repeat this 5 times then give up and produce error for it)?"

## What the logs show

### Server 3 did not stop for lack of RAM

- **11:47:03, Launch All:** the sequence started Server 3 (Basalt-Ampere 0.7.2, Qwen4 35B A3B) after Server 1 (Basalt,
  Gemma 4 31B on the 5090) served. The panel's RAM check passed.
- **11:47:25, Basalt's engine log:**
  - "checkpoint pool: 9 checkpoints of 63.2 MiB and one for a save, 632 MiB page-locked";
  - "deferred checkpoint copy off: cannot create the deferred checkpoint stream: out of memory";
  - "error: startup: the GPU reported out of memory after the checkpoint pool (631 MiB page-locked, 5046 MiB of host RAM
    free)".
- `cudaStreamCreateWithFlags` failed, then `cudaDeviceSynchronize` reported the same error
  (`checkpoint_transfer.cpp`, `session_engine.cpp` at v0.7.2-ampere.1). 5 GiB of RAM was free.

### The VRAM was the same in both runs; the page-locked copy was not

Both the failed start (11:47) and the one that served (11:49) had:
- the same expert cache plan: 20.96 GiB free, 10240 slots, 16.88 GiB;
- the same KV;
- the same prompt path.

The working run ended with "3902 MiB of VRAM free with everything loaded". The one difference is Basalt's page-locked
backup copy of the experts ("cache complement"; every expert lives on the card):

| Start | Basalt's auto `ram-experts` | Page-locked copy | Lendable slots backed in RAM | Result |
|---|---|---|---|---|
| 19 Dec 22:32 | - | 6.75 GiB | - | stopped: "no pinned memory for the file read staging" |
| 19 Dec 22:33 (reserve 2048) | - | 4.57 GiB | 2716 of 4036 | served |
| 20 Dec 11:47 (Launch All) | 6.5 GB | 5.98 GiB | 3568 of 4036 | stopped: CUDA out of memory |
| 20 Dec 11:49 (card's Start) | 2.8 GB | 2.29 GiB | 1334 of 4036 | served |

- **How Basalt sizes the copy:** from the RAM free at its start. At 11:47 only Server 1 was up. At 11:49 Server 2, the TTS,
  song and lip-sync servers were up too.
- **Most likely limit:** Windows caps the page-locked RAM that GPUs map. Basalt's own notes name it:
  - changelog 0.7.0: "the WDDM host-VMM pin cap";
  - a community run's note: `SystemPartitionCommitLimitPercentage` "at the default 50% cap".
- **The two servers' page-locked RAM together:**
  - The 5090's server holds about 6.6 GiB: its 4000 MiB checkpoint pool and 2.62 GiB embedding in RAM. On 19 Dec,
    Windows' GPU counters gave 6.61 GiB "In shared memory".
  - The 3090's holds about 8.2 GiB: the copy, the image encoder (864 MiB), the draft codebooks (242.5 MiB), the token
    embedding (515 MiB) and the checkpoint pool.
  - Together: about 14.8 GiB in the failed start, against ~11.1 GiB (11:49) and ~13.9 GiB (19 Dec 22:33) in the ones that
    served. Half of the PC's 31.7 GiB is 15.85 GiB.
- **So a RAM watch would not have helped:** more free RAM makes Basalt pin more.
- **And it will repeat:** patch59 starts Basalt servers first and alone, so in Launch All the 3090's start always meets the
  most free RAM and makes the largest copy.

### The workaround

**Resident budget (GiB)** on Server 3's card (Experts and memory; Basalt's `--resident-budget-gib`, "At most N GiB of
experts in RAM, hottest first") caps the copy. A given value replaces Basalt's auto pick (`cache_fill.cpp`).

- **The value:** 4 brings the two servers to about 12.3 GiB, under the 13.9 GiB that served on 19 Dec.
- **The cost:** fewer of the cache slots lent to a long prompt read or an image keep their experts in RAM. The rest are
  read from the SSD while lent. Replies run from the card either way.

## Faults in patch59's start sequence

### A. "did not serve - its process ended" for servers that went on to serve

- **Seen:**
  - 11:21:42 WAIT for Server 1 → 11:21:45 "did not serve - its process ended". It served at 11:21:54.
  - 11:49:43 → 11:49:44 the same for Server 3. It served at 11:50:06.
  - At 11:21:46 the sequence went on and started Server 2, llama.cpp on the same 5090, while Server 1's Basalt server was
    still loading. Item 6 exists to prevent exactly this.
- **Cause:**
  - Basalt prints `[server] ready    http://...` when its port opens, before it loads ("the server listens before the
    models are checked"). This holds for 0.7.2-ampere.1, 0.7.3, 0.8.0, 0.9.0 and 0.10.0.
  - Its end of a load is `[server] weights  loaded, ctx=... images=...`.
  - The panel's `BASALT_READY_MARK` (patch47 item 8) takes the first line as the end. So `slot_start_in_flight` stops
    counting the start ~1 s after the spawn.
  - A "down" port reading is cached for 3 s (`_ST_TTL_DOWN`). Inside that window `seq_slot_loading` finds the server
    neither loading nor in flight, and the wait ends.
- **Also:**
  - `basalt_start_lines` files an error after that line as a refused request (`servedErrors`), not as the start's error.
  - `slot_vram_report` calls the load final from the first line.

### B. "✅ serving - loaded in 28 s" for a server that had failed

- **Seen:**
  - 11:47:29: "Server 3 serves" in the sequence, and "✅ Server 3 serving on :1238 - loaded in 28 s".
  - Basalt's start had failed at 11:47:25.
  - The warm-up met a closed port at 11:47:31, and the process exited at 11:47:33.
  - The sequence had already started Server 2 at 11:47:30.
- **Cause:**
  - After a failed start, Basalt's `/health` answers 200 with `"loaded": false, "loading": false` until its process exits
    (`handler.py`; `loaded()` is the engine process alive).
  - `_probe_slot` reads any answer but a 503 as serving.
  - An idle-unloaded Basalt also answers `"loaded": false`, so the body alone cannot tell a failed start. The log's
    weights line can.

### C. "loaded in 46 s" for Server 2

- **Seen:** Server 2 spawned at 11:47:30 and served at 11:47:36, about 6 s.
- **Cause:** `_la` counts from `FLEET_RUN["at"]`, the Launch All press, so the figure included the 40 s it waited behind the
  Basalt servers.

## Proposed (not recorded as items: waiting for the owner)

1. **Basalt's end of load is its weights line.**
   - `BASALT_READY_MARK` becomes `[server] weights  loaded`. Every reader of it follows: the start in flight, the report's
     final and ready, and the start lines' error against served errors.
   - The gate gets fixtures in Basalt's real line order.
2. **A Basalt server serves once its port answers and its run's log has the weights line.** The sequence's wait and the ✅
   line both read this one judgment. A start error or exit before that line is a failed start.
3. **"loaded in"** for a server the sequence started after the Basalt servers counts from its own spawn.
4. **The start-failure notice for this error.** When Basalt stops with an out-of-memory error after page-locking RAM, the
   notice says:
   - how much the backup copy took, from its engine log;
   - that Windows caps the page-locked RAM the GPUs map;
   - that Resident budget (GiB) on the card caps the copy, and what its last good start pinned.

   The "Experts (backup) in RAM" row's "?" mentions the cap too.
5. **The owner's RAM watch.** When the RAM check before a Basalt start falls short, it is read again every 10 s, five
   times, then the start is refused with the error.
   - It does not touch this failure.
   - It covers RAM still being given back by a server that just stopped, such as the llama.cpp server item 6 stops on the
     card first.
