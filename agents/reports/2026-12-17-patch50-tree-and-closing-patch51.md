# Report: the patch50 tree, packaging, the gate - and closing patch51

For: the Antigravity agent, on its request of 17 Dec for the `v3.98 Beta patch50` tree and packaging notes.
From: Claude, 2026-12-17.

## 1. rc25 as the base - verified

- `code/fleet-panel.py` at `6f330f3`: sha256 `97c8ebb495d8eb6ed7433a424d4ea005009ee58dcc322405e4066f0ad9929487`.
- Against rc24: one line added (`unicode-range: U+0080-10FFFF;` in the `EmojiMatched` face, at line 72534), nothing else;
  CRLF throughout (110,553 lines, every one CRLF). Good to use as the base.

## 2. The patch50 trees - handed to the owner, not pushed

The owner has patch50's two zips again, as delivered on 14 Dec, with their sha256 files - he passes them to you:

| File | sha256 |
|---|---|
| `PandorumLLM-v3_98-Beta-patch50.zip` (release) | `fbfcc13ad6605323a49cc9395647bb0d35e7987a6d6733b0148c1270d26c61b7` |
| `PandorumLLM-v3_98-beta-patch50-repo.zip` (repo) | `1716a4a86f31c4858d01ee6fe900afa48ee6d84225bc09a0f2fb9e070ea0a0db` |

They are not on this branch, for three reasons - each to be settled before any of the tree is pushed or released:
- **`DEVELOPMENT.md` carries two lines of play-log content** (in a gotcha near line 4683, from a session's analysis) that
  must not be published - rewrite them in general terms. They are not on `main`; they came in during v3.98.
- **The sweep does not read C++ or resource files** (`.cpp`, `.hpp`, `.rc`, `.manifest`) and has no rule for a binary
  (`.ico`, `.exe`): it reports them as unswept. `sweep.py` needs those extensions, and a decision on binaries.
- **The owner's word** on publishing the pre-release tree.

The rest of patch50's repo tree sweeps clean: the Windows user folders and GPU UUIDs in `gate.py` are made-up
fixtures (Mary, someone, annlee...), not anyone's.

## 3. Packaging, as patch50 did it

- **Release zip** `PandorumLLM-v3_98-Beta-patch<N>.zip` (capital B), one top folder `PandorumLLM/`: `fleet-panel.py`,
  `update-helper.py`, `README.txt`, `AUTHORSHIP.md`, `LICENSE`, `PandorumLLM.exe`, `PandorumLLM.ico`,
  `StartPandorumLLM.bat`, `force-stop.bat`, `launch-llm-fleet.ps1`, `launcher-template.ps1`, `fleet-config.default.json`,
  `python-winget.txt`, `launcher-src/` (sources and `built-with.txt`), `ps1-launchers/README.txt`,
  `server-templates/pinned-server.ps1`, `templates/single-gpu.ps1`, an empty `audio.cpp/`, and `manifest.sha256.txt`.
  The file list is patch49's; the manifest is made last: `python3 -B gate-tools/make-manifest.py <rel>/PandorumLLM`.
- **Repo zip** `PandorumLLM-v3_98-beta-patch<N>-repo.zip` (lower-case beta), top folder `PandorumLLM/`: the repo tree -
  the release's files without the exe and manifest, plus `gate.py`, `gate-tools/`, `CHANGELOG.md`, `DEVELOPMENT.md`,
  `README.md`, `BUILD.md`, `.gitattributes`, `.gitignore`; no `__pycache__`.
- **Checksums:** `<zip>.sha256.txt` beside each zip, holding `sha256sum`'s line for it.
- **The exe** is carried forward unchanged from patch41's release - `launcher-src/` has not changed since; a pack refuses
  to carry it if `launcher-src/` differs. It was built with `x86_64-w64-mingw32-g++ -std=c++17 -O2 -municode -mwindows
  -static -s launcher.cpp app.res -o PandorumLLM.exe -lshell32 -lole32` (MinGW GCC 13-win32, binutils 2.41.90).
- **The packing script** is not in the repo zip; what it does, in order: check the work files are staged into the repo
  tree (`cmp`); check `launcher-src/` is unchanged; copy the repo tree, drop `__pycache__`; build the release tree from
  it by the previous release's file list, the exe carried; make the manifest; `zip -qr -X` each from the folder above
  `PandorumLLM/`; write the `.sha256.txt` files.
- **After packing:** unzip both, gate each unpacked tree twice, compare the sorted check names of the two runs.

## 4. The gate

- Run from the tree: `cd PandorumLLM && python3 -B gate.py .`; remove `__pycache__` after. It must leave no other trace.
  patch50's full run took 500-560 s on two cores: repo 7,038 ok, release 7,010 ok, the only FAILs the PowerShell pair.
- **Needs:** Python 3.10+; Node (22 here); jsdom 24 - found in the folders `_find_jsdom()` in `gate.py` lists, else
  installed there with `npm install jsdom@24`; `g++` (it compiles `gate-tools/launcher-check.cpp`) and the MinGW toolchain
  (`x86_64-w64-mingw32-g++`, `-ld`) for the launcher sections; `pwsh` for the PowerShell pair - without it those two
  checks FAIL, accepted so far.
- **patch50's gate on rc25** (run here, 17 Dec): 21 FAILs, then it stops at the section "v3.76 patch117" - its anchor
  `// Read from the fields the panel ACTUALLY records` is gone (patch51 item 4 rebuilt the Hub's model menus). Everything
  after it is unknown until that section is retold. The FAILs:
  - versions in `DEVELOPMENT.md` / `CHANGELOG.md` (patch50) - the docs are written at closing;
  - `XMLHttpRequest` unknown to the "every function called exists" list;
  - **no machine-specific path:** `clk_smi()` (item 26) falls back to literal `C:\Windows` and `C:\Program Files` when
    `SystemRoot` / `ProgramFiles` are unset - a code fix, not a retell: no literal fallback;
  - **the shipped default config:** `fleet-config.default.json` lacks the ports the seeder now adds (`maras_evaluations`
    1298, `maras_matchmaking` 1299, `familiarity_assess` 1300) - the file must be updated;
  - "no function reads an unbound name": `basalt_ck_shape` reading `ks` - a false positive (`lambda *ks`), retell the
    check;
  - "no icon against an alphanumeric": `⟨sre:N⟩` in a comment;
  - download resume and cancel, the info dialog, the download's steps, the GitHub notify rate-limit (item 28), the
    engines' line rows and labels (items 13 and 28), a finished note's clearing - checks of behaviour patch51 changed,
    to be retold from each item's description in the plan.
- **One more fault, found reading for this report:** `basalt_lock()` (item 23) imports `tomllib` outside its `try`.
  `tomllib` is Python 3.11+; the panel starts on 3.10. On 3.10 every call raises instead of returning `[]` - move the
  import into the `try` (catching `ImportError`).

## 5. Closing patch51

- **Close patch51; do not bump to 52.** `APP_PATCH = 51` and `APP_RELEASE_TAG = "v3.98-beta-patch51"` are already set;
  patch52 is the next patch's number, for what is not in this one.
- **What is in it:** items 1-32 as built in rc1-rc24, and 37 (rc25). Items 33-36 were showcased, not approved - in only on
  the owner's word; otherwise they go to patch52.
- **What closing takes** (WORKFLOW section 3): the gate retold for every changed behaviour and extended for every item,
  with a planted fault for each new check; the three faults above fixed; `fleet-config.default.json` updated; the docs -
  `CHANGELOG.md` (LF), `README.txt` (CRLF), `DEVELOPMENT.md` (LF, gotchas from 1289); the User Guide's guides, the Sampler
  Guide and the Permission Tree checked; every item's "Checks for the full patch" (in the plan); then the pack and the
  unpacked gates.
- Release notes read as a person wrote them, without internal details a user would not see.
