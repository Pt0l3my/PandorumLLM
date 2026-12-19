# Evaluation: patch54 (the Antigravity agent's build of 16 items)

Written 2026-12-19 by Claude, after checking the patch54 zips and handover the owner passed on. Follows
[2026-12-18-evaluation-patch53.md](2026-12-18-evaluation-patch53.md). Patch55 is built on this tree.

## Verdict

Patch54 is a sound base, and patch55 is built on it. The packaging, privacy, gate and line endings are all as they
should be. Twelve of the sixteen items work as specified. Four have faults that a user would meet:

1. Hub maker search ignores the base switches and can label a model with the wrong base.
2. A Basalt Build's held card shows the Start pop-up saying "the run has ended" while the Build still runs.
3. Basalt's Quality check cannot run at all.
4. A second PC can keep a GitHub answer from the AI PC however old it is.

There are also smaller points: duplicated code, and guides and the Permission Tree not updated.

## What happens to these findings (the owner, 19 Dec 03:55)

The owner approved every fix here, and they are part of patch55, built by Claude:
- **Faults A-D:** patch55 items 24-27.
- **The smaller points:** item 28 (point 14 is noted, with no change).
- **Three reports of the owner's from the same morning**, also on the code this patch carries:
  - Basalt's kept server read as another program's port: item 21.
  - A fast restart moving the panel off 50607: item 22.
  - Remote Access on a fallback port: item 23.
  - Their causes: [2026-12-19-own-processes-and-ports.md](2026-12-19-own-processes-and-ports.md).

For the Antigravity agent:
- These are not to be fixed in another patch beside patch55: the same lines change in both.
- Patch55's plan, [../plans/v3.98-patch55.md](../plans/v3.98-patch55.md), holds each fix and its gate. Patch55
  starts on the owner's word.
- A patch after it starts from patch55's tree once it closes.
- Two habits from this patch, for the next one:
  - Read an upstream tool before wiring it. Item 14g ran a script Basalt does not have.
  - Test a new wire format against the real thing, not a fixture written to match the parser. Item 15b's HTML, and
    item 25's payload fields.

## Packaging, gate, privacy

- **Hashes:**
  - Both zips match the handover.
  - `fleet-panel.py` is `39d1d947…` in both trees and in the agents branch's `code/`.
  - The release manifest checks 24 of 24.
  - The handover gives the file's size as 6,958,817 B; it is 6,959,020 B. The hash is right.
- **File set:** unchanged.
  - Release: 25 files, of which `fleet-panel.py`, `README.txt` and the manifest changed.
  - Repo: 49 files, of which `fleet-panel.py`, `gate.py` and the three docs changed.
  - The exe is still patch41's. Line endings are unchanged: CRLF for the panel, gate and README.txt; LF for the
    other docs.
- **Python 3.10 grammar:** OK. The heuristic hits are the same as patch53's.
- **Gate, Claude's run on the unpacked repo tree:** 7,093 ok, 2 FAIL, 8 SKIP, of 7,103 checks.
  - The agent's count is 7,100 / 0 / 3, of the same 7,103.
  - The difference is pwsh and Wine, which this sandbox lacks. It is the same pair of fails as patch53's run.
- **Patch54's gate section:** 14 checks.
  - The 9 retold assertions are honest (counts +1, labels, the GitHub call filter).
  - The gate puts back `STACK`, `CONFIG` and the rest at its end.
- **Private list:** 0 hits in either tree.
  - The general sweep finds 105, against patch53's 102.
  - The 3 new ones are a made-up token in GitHub's personal-token form, in the gate's test. It is not a real token, but it should
    not look like one (point 11).

## The 16 items

| # | Item | Result |
| --- | --- | --- |
| 1 | Hub makers, all five search engines | **Fault A** (below); the 4 makers added, author= lists cached, non-LLM filter, remote viewer's makers forwarded |
| 2 | Basalt dense-pack allocator | OK: KV pool out of Total and `asked`; KV pool, VRAM reserve and Loaded rows |
| 3 | Audio Speed, signed, ⏩ Terminals | OK; stored 50-200, shown -50..+100; old unsigned log lines still read |
| 4 | Voiced thoughts follow Speech Rate | OK; `stretch:` logged for thoughts |
| 5 | 💢 for anger | OK |
| 6 | TTS page order | OK: TTS Server, Speech Speed, TTS Samplers below Installation |
| 7 | Ming 3.0 speed enum, DramaBox note | OK; also fixes "string" options that were cast to float |
| 8 | Providers.yaml base | OK: the five built-ins, byte for byte |
| 9 | Logs size breakdown | OK; omitted at 0 B |
| 10 | Save as .7z / .zip | OK: same cleaning as the .7z; see points 9 and 10 |
| 11 | Basalt name boxes fit; model menus' drag-peek | OK |
| 12 | Perf Test live rounds, prompt picker | OK; see point 8 |
| 13 | llama.cpp Converter's own Python | OK; see point 12 |
| 14 | Basalt Converter a-g | a-d and f OK; **e: Fault B**; **g: Fault C** |
| 15 | GitHub token, fallback, AI PC cache | Token masked in state and remote state; **Fault D**; points 5 and 6 |
| 16 | Docs | OK; gotchas 1303-1306 |

## Faults (to fix)

### A. Maker search ignores the base switches and can give the wrong base (item 1)

- **Where:** `hub_search`'s author block (`L36014`) and `conv_hf_search`'s `add(..., "maker")` (`L42010`).
- **What goes wrong:**
  1. A maker's repo that names a base the user has switched off is not dropped.
  2. If its size is within 15% of a switched-on base, it is filed under that base. The match is on size alone
     (`_hub_fits(..., tagged=False)`), with no architecture check.
  3. If no switched-on base is that size, it shows under "Other / Unmatched".
- **Reproduced:** with only Qwen 3.6 27B switched on, TheDrummer's Mistral Small 24B finetune (23.6B,
  `MistralForCausalLM`) is listed as built on `Qwen/Qwen3.6-27B`.
- **Fix:**
  - A repo that names a base known to the panel which is switched off is dropped.
  - The size fit is used only for a repo that names no known base, and only with its architecture or `model_type`
    matching the base's.
  - Everything else goes to Other / Unmatched, as the owner settled: upscaled models and repos with no
    `base_model`.

### B. The Start pop-up for a card a Basalt Build holds (item 14e)

- **Where:** `conv_hold()` (`L44263`) now holds the card. The pop-up was written for the llama.cpp Converter only.
- **What goes wrong:**
  - Its refresh (`L111437`) reads `installFor("converter")`. Within a second it says "the run has ended - its cards
    are free" and enables "Launch Servers on Free GPUs", while the Build still runs.
  - The server's own refusal still holds, so nothing starts on the card.
  - "Show the run" (`convShowRun`, `L111452`) opens the llama.cpp Converter, with no model.
- **Fix:** the pop-up reads the record of the run that holds the card. "Show the run" opens Hub › Converter ›
  Basalt's Build for a Basalt run.

### C. Quality check cannot run (item 14g)

- **Where:** `basalt_quality_script` (`L37856`).
- **What goes wrong:**
  - It looks for files that Basalt does not have: `tools/quality_suite/run.py`, `__main__.py` and
    `quality_suite.py`.
  - Basalt's `tools/quality_suite/` holds `gen.py`, `extract.py`, `slim_ref.py`, `basalt_score.py`, `score.py` and
    the rest. Reproduced: the function returns "" for that folder.
  - The button is still drawn, and always fails.
- **What the suite needs** (Basalt's `docs/precision/quality-suite.md`):
  - A reference `.safetensors`, built with vLLM from the BF16 checkpoint. Basalt ships none.
  - Then `basalt-bench --model PACK.basalt --quality ref.safetensors [--smoke]`.
  - Running `python <script> <pack>` is not how it runs.
- **Fix:** rebuild it on `basalt-bench --quality`, with a field to pick a reference file, and say plainly what one
  takes to make. Or withdraw the button until that is done.

### D. The AI PC's GitHub answers are taken as new however old (item 15c)

- **Where:** `gh_peer_fetch` / `gh_json` (`L35019`, `L35040`).
- **What goes wrong:**
  - The AI PC's answer comes with the time it was asked (`at`), and that time is ignored. The answer is kept with
    the time it arrived.
  - So a second PC can keep "the newest release" from days back, for as long as the AI PC does not ask again
    itself.
  - Reproduced: an answer 9 days old was kept as 0 s old.
- **Fix:** take a peer's answer only when it is younger than `keep_s`, and keep it with the peer's `at`.

## Smaller points

5. **The GitHub token on redirects:**
   - urllib's redirect handler copies the `Authorization` header to the new address.
   - The panel follows redirects to every listed host (github.com, githubusercontent.com, Hugging Face).
   - Fix: drop the token when a redirect leaves api.github.com. The risk is low, since only listed hosts are
     followed.
6. **The releases.atom / expanded_assets fallback:**
   - Each file comes with size 0. That reaches the download dialogs' sizes and the room checks.
   - It gives 6 releases where the API gives 30.
   - The feed's first entry may be a pre-release, which is then marked as not one.
   - Its HTML reading is tested only on a hand-written fixture, and the live page could not be fetched from this
     sandbox. It needs one check on the owner's PC while the limit is used up.
7. **Guides and the Permission Tree** (the owner's standing check):
   - The Sampler Guide's "TTS: Audio Speed" card (`L107654`) still says "50% - 200% (100% = off)".
   - The Permission Tree still says the Converter's Python is made from the panel's own (`L77677`).
   - The Permission Tree does not name:
     - the GitHub token;
     - the second PC asking the AI PC's panel;
     - the releases.atom / expanded_assets fallback;
     - `/api/github-cache` being readable by viewers;
     - the Basalt Converter's `bconv-state.json` and `bconv-history.json` in the Converter Work Folder.
8. **The Perf Test picker:**
   - It estimates a request's tokens from its characters (/4), though each payload record has its real count
     (`in`).
   - The gate's fixture uses a `ts` field the records do not have.
9. **Duplicated or dead code:**
   - **Written twice:**
     - `gh_json`'s fallback block;
     - the Build history record;
     - `savezip_write`, which repeats `save7z_write`'s read loop;
     - `ttsSpokenLines`, which builds the ⚡/⏩ bracket by hand beside the new `ttsRtBracket`;
     - the delta regex, in two places;
     - the `bcvFitWidth` / `bcvInputFit` formula.
   - **Dead:**
     - `BCONV.autoBuild.form` and `ab`;
     - `_gh_parse_expanded_assets`'s `repo` and `tag` parameters.
10. **The .zip writer:** an entry over 2 GiB fails, because `force_zip64` is not set. This is rare.
11. **The gate's fake token:** use a placeholder that is not token-shaped, so the sweep stays clean.
12. **The converter's Python on Windows:**
    - Every existing environment now shows "Update available! - the panel's packages of 2026-11-06", though the lock
      has not changed. The real reason is the new standalone Python.
    - The pill should say so. Updating downloads the lock's packages again, which is several GB.
13. **Hub row wording:** a maker's unmatched repo reads "built on Other / Unmatched; ...". It should say it names
    no base the panel lists.
14. **Hugging Face requests:** each search with Untagged RP models on (the default) asks Hugging Face for 43 more
    lists (64 with a full Makers list). On Models and the Converter, each list holds 40 repos with their files and
    config. They are cached for `HUB_TTL`, but a first search is much heavier than before.
15. **CHANGELOG:** it names internal functions (`srv_proc_mem(asked=...)` and others).

## Left for the owner's PC

The handover's five live checks, plus a check of the expanded_assets reading while GitHub's limit is used up (point 6).
