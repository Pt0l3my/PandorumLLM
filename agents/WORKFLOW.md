# Workflow

How PandorumLLM's work is done, for any agent taking part. The owner decides; where these notes and the owner differ,
the owner wins - and the notes are corrected.

## 1. From a request to a build

- **Items reach a patch by its plan.** Each request becomes a numbered item in the open plan (`plans/`), with what was
  asked (paraphrased), what was found, what is proposed, and later what was built and what the full patch must check.
- **"Save as item" means record only.** Otherwise a requested fix or feature is expected built.
- **"Yes" means patch items** (the owner, 19 Dec 07:36: "from now on yes means patch items"). A yes to a question about
  a fix, a hotfix or a build records it as items in the open plan. Nothing is built until the owner says to build.
- **New features and new UI: a showcase first** - drawn in the panel itself with its own components (run the panel, add
  the proposal to the page, take pictures), published for the owner, built only on his word. Not when he says to just
  build. The prototype's code goes in `showcases/<item>/` with a short description of each picture, so whichever agent
  builds it builds what was approved (pictures themselves wait for a sweep rule for images).
- **Requests made while a patch is under test** go to the next patch's items; the next patch starts only when he says.
- **When in doubt, ask.** Verify assumptions against his real setup and config (his logs, his folders) before shipping:
  imprecise, over-engineered or broken deliveries cost him time and money.

## 2. Every exchange ends here

1. Update the open plan, [STATE.md](STATE.md) and any note the exchange changed.
2. Add a progress entry to `progress/YYYY-MM.md`:
   ```
   ## YYYY-MM-DD HH:MM - <one line: what the exchange was about>
   - Asked: <the owner's request, paraphrased>
   - Done: <what was found, decided, built; build name and sha256 if one was delivered>
   - Open: <what waits on whom>
   ```
3. Sweep: `python agents/sweep.py --private <list>` - exit 0 or nothing is pushed ([SWEEP.md](SWEEP.md)).
4. Commit one commit for the exchange and push to the `agents` branch. Other agents push here too: fetch and rebase
   on `origin/agents` first, keep every agent's entries (progress in time order), sweep again after the merge.
   Commit under the agent's own name (`Claude`, `Antigravity`) with a no-reply address, never the owner's account.

## 3. Building

- **The file.** `fleet-panel.py` is CRLF. The page's JavaScript lives inside the non-raw Python string `PAGE = """...`:
  a JS `\s` is written `\\s` in the file; use raw strings in edit scripts for regexes.
- **Edits** go through a helper that asserts each old text occurs exactly once and keeps CRLF; a multi-edit that aborts
  is re-checked change by change. Big blocks are cut between unique markers, never by adjacency.
- **Checks, every build:**
  - compile with warnings as errors: `python -W error -c "compile(open('fleet-panel.py',encoding='utf-8').read(),'f','exec')"`;
  - import the module with importlib under `python -I` in a scratch folder - compiling does not catch a NameError in
    a default argument - and test the changed server functions there;
  - extract the page's JS and `node --check` it;
  - render what changed (Playwright on the page) and look at it - "it parses" does not prove what reaches the screen.
- **Delivering a build:** `.py`-only builds are `PandorumLLM-patch51-rcN.zip` with `fleet-panel.py` inside; compute
  the sha256 before quoting it. The same file, swept, replaces `code/fleet-panel.py` on this branch in the same
  exchange, and `code/README.md`'s row is updated - other agents work from it.
- **The .py alone, or a full pack** (the owner, 22 Dec 04:38: "so you minimize tokens used ... you will be able to decide if a fleet-panel.py is enough or it needs
  a full patch pack"): the agent decides at each build, without asking.
  - Once the tree is staged and gated: `python3 -I agents/pack-need.py <staged tree> <the last full pack>` - `origin/main` while the public release is the last one,
    else that pack's own tree.
  - It says the .py alone: hand it over as its named zip (the owner, 04:42), no release or repo zip, no second gate run on a release tree:
    `python3 -I agents/pack-py.py <fleet-panel.py> <folder>` makes `PandorumLLM-v3_99-Beta-patch3-update.zip` - the name from the file's own release tag,
    `fleet-panel.py` alone inside, under that name - and prints both sha256. Update shows the inner file's. A full pack is the same name without `-update`.
  - It names files (update helper, launchers, templates, the launcher's source): the full pack, as below, and tell him which files made it one.
  - A public release is always the full pack. The gate, the planted faults, the changelog, the history and the notes are done for every patch either way.
- **The full patch** (a full pack or a public release; its checks for every patch): work on copies of `fleet-panel.py` and `gate.py`; the gate run twice with
  identical sorted output; a planted fault for every new gate section, each failing at exactly its own check; stale gate
  checks retold, not deleted; `APP_PATCH` and `APP_RELEASE_TAG` bumped; `CHANGELOG.md` (LF), `README.txt` (CRLF),
  `DEVELOPMENT.md` (LF, numbered gotchas); the guides, the Sampler Guide and the Permission Tree checked; release zip,
  repo zip and a sha256 file for each. The owner uploads releases himself.

## 4. Editing traps

- After any Python rewrite, normalise line endings: `re.sub(rb'(?<!\r)\n', b'\r\n', data)`.
- The page holds real characters: a tab in SET_FIELDS is `chr(9)`, not `\\t`.
- `seg()` anchors in the gate by name, never by adjacency; a missing anchor aborts the whole run.
- A planted fault changes a condition, never deletes a landmark.
- A gate run must leave no trace in the tree.
- `const` inside one `eval()` is invisible to the next: concatenate slices into one eval.
- Changing data without changing its reader is a regression, not a partial fix: wire both halves and render the whole.

## 5. Standing rules

**The proxy**
- It is only a proxy. No band-aids for faults in SkyrimNet, other mods or the model - their developers fix those, and a
  user sees a bad model's output and switches. Exceptions: Scene Reactions, and stripping Fresh Lines' version line.
- No reply is edited, held or re-rolled. The proxy never touches `max_tokens`.
- Lines ship as SkyrimNet ships them - the same lines, the same audio chunks.

**The panel**
- Remote Access is read-only. Host and client run the same version and have the same features, checked each patch.
- When the panel closes, it stops every process it started; stop only processes you started, by id.
- Each backend engine has its own environment and its own Python: the panel's, llama.cpp's and Basalt's apart.
- Stay compatible with the latest llama.cpp, audio.cpp and Basalt: what upstream removes or replaces is corrected.
- Downloads only from github.com and huggingface.co, over https, checked against a published sha256; nothing installed
  without one, nothing installed without the user's click.
- Repositories read for research are read, never run. The panel runs Basalt's converter as shipped, never modified.
- Error advice says only what the engine's own words settle.
- The panel never countermands a setting the user chose.

**The page**
- Descriptions go in "?" tooltips beside a setting; warnings, errors and status stay visible; no grey explanatory
  clutter. Reports are neat - bullets, colour-coded, an error said once.
- Errors never pop up by themselves: the log, and a small notice in the bottom-left corner (a setting, on by default).
- A warning glow sits snug around the thing it names, never the whole row.
- A new page or row of an existing kind uses that kind's exact layout. The panel draws its own dialogs.
- Number fields are limited only where the engine itself limits them.
- Never remove or cut down a main feature unasked. Before anything is deleted, explain in detail what it is.

**The code**
- No duplicate code; deprecated code removed; notes describing a file's content kept true or removed.
- **Selector menus: each value once** (the owner, restated 16 Dec, 19 Dec 08:36 and 09:54). The value a row runs
  when nothing is set - the panel's, an engine's, a model's or the automatic card - is marked on that value's own
  option, never added as a second entry. A separate first entry only where that value is not one of the menu's
  values. New menus use the panel's one helper and pass the gate's menu check (patch56 item 12).
- Choose the design that is more stable in the long run.
- Measure before concluding; render before saying it is fixed; never argue theory against the owner's hardware
  observations.

**Privacy**
- Play logs are read only through `python -I`, in their own scratch folder, printing masked shapes - never names,
  dialogue, addresses or user names. Nothing from them is ever written here.
- Before anything is uploaded, it is swept: nothing personal about the owner or his accounts.

**Live View's limit** (the owner, 26 Dec 2026: "reduce what patch 14 cost by half, and set that as limit/budget")
- A patch that touches the Live View is measured against a patch14 panel with [tools/live-cost.js](tools/live-cost.js), in
  turns on one quiet machine, before it is delivered. Over half of patch14's work, it is not delivered.
- Both ways: with no server up, and with servers up (a stand-in on their ports is enough). With one up its launch
  button's gear turns, and who looks at the Live View has servers up. Not seen until patch17.
- The share depends on the machine: patch14 cost half as much on 28 Dec as on 26 Dec, patch16 and patch17 did not. So
  the patch before is measured in turns too, and the owner is told where the limit is passed. patch17 was delivered with
  jobs at 55 %, no dearer than patch16 in the same hour, and said so.

## 6. Upstream checks

Before a public release, and once a week while a patch is open: llama.cpp, audio.cpp and Basalt - their releases, notes
and code - for anything the panel must change (flags, request fields, model support, packaging, runtimes), audio.cpp for
new TTS fit for SkyrimNet and its caveats for the panel's models, and Basalt's converter (`tools/convert`) for its
readers and flags. The versions last checked are in [notes/upstream-checks.md](notes/upstream-checks.md) - the
reference for the next check.
