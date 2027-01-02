# Linux version - plan in phases

Opened 2 Jan 2027. One file for both systems (the owner, 01:56): "unified version sound better option, we just gotta make sure that the windows version does not suffer". The go (04:35): "okay go ahead with linux support implementation, take your time and make sure you thoroughly checks everything and have a sophisticated plan for the implementation in phases." The count behind it: the [report of 2 Jan](<../reports/Linux version - size, and one file or two (2027-01-02).md>).

**Where it stands:** all five phases are built: v4.00 Beta patch3 (2 Jan, 04:35 - 06:40), [patch4](v4.00-patch4.md) (07:14 - 09:35) and [patch6](v4.00-patch6.md) (11:12 - 12:45), the third on his "carry on with Linux implementation" of 10:03, and [patch8](v4.00-patch8.md) (15:33 - 17:06) on his "then carry on with Linux phases" of 13:51. Phase 5 is [patch9](v4.00-patch9.md) (17:06 - 18:46). Left of phases 2 and 3: the Converter's own Python (waits for his answer on PyTorch's server) and the lip-sync server's runtime.

## How Windows is kept as it is

- **A. The same program, proven.** `win-same.py` (new, in the gate's tools) reads a version's source as one system runs it: each question of which system it is gets answered, and what is then never reached is cut out. Done for Windows on the version before and on the new one, the two must be equal, function by function. Then Windows does the same as before, and no run is needed to know it.
  - It replaces the plan's first idea, a comparison of what both versions write for made-up setups: that sees only the setups somebody thought of.
  - **So Linux' code may stand in three places only:** in functions of its own (`lx_...`), in a branch that Windows never takes, and in a table of words put in at a start on Linux.
  - The gate holds one rule for good: nothing that Windows runs names an `lx_` function. Negative controls: a line of Windows' changed; a Windows function that calls a Linux one; a branch with the systems exchanged.
- **B. Start time, memory and one state read**, measured before and after. The file grows, and Python compiles all of it at a start.
- **C. Who tests what** (the owner, 02:01): Windows he tests himself. Linux is tested here by Claude, then by the users' feedback. No log of his PC or of a user's is ever uploaded.
- **D. The groundwork is played with first:** phase 2 waits until he has used phase 1.

## What was found in the code

Every function was read for what it asks of Windows: 211 of 3,776 do in some way. 101 ask for the system already. After Windows' branches are cut out, 189 places in 103 functions still name something only Windows has: PowerShell, `.exe`, Windows' own libraries, the registry. After phase 1: 159 in 92, most of them the servers' PowerShell. That list is the measure of the work: each phase makes it shorter, and what is left at the end is there on purpose.

**What is logged** (the owner, 2 Jan 05:08): "also make sure everything (or at least as many that can be) that we log today, can be logged in Linux version and what we also need for testing to be reported for us." Every log and every figure in it was followed to its source: the [inventory](<../reports/Linux version - what is logged (2027-01-02).md>). It holds for every phase: a phase is done when its logs say on Linux what they say on Windows.

Five faults that are not about a missing command:

- **Names and folders are not masked in the logs on Linux.** The masks know a drive's letter and a network share. `/home/<name>/...` is written as it is, in every log and on a remote viewer's page.
- **Records of files with a capital letter in their path are thrown away** at every scan: the key is lower-cased and then looked up as a file (`_kind_forget_missing`).
- **Servers outlive a panel that is killed.** Windows ends them with the panel (a job object); Linux has nothing in its place.
- **The memory that can still be had was read wrong:** Linux' CommitLimit is a figure it does not hold to, and the panel would have warned of starts that fit.
- **The panel does not close on Linux' own signals:** a system that shuts down or a `kill` ends it in the middle of its work.

## Phase 1 - the panel itself at home on Linux (v4.00 Beta patch3)

The panel starts, sees the PC, says what is true and closes cleanly. It starts no server yet.

| Part | What Linux gets | Where it stands now |
| --- | --- | --- |
| 1.1 Ports | Who holds a port, by name, process, program and service, from `/proc/net` and `/proc`; TCP and UDP. The notice's command to free it is Linux' (`kill`, `systemctl stop`). A program of another user is named as that | No answer: "another program" |
| 1.2 Processes | Ending one by its number and its start time, politely first and then for good. What the panel started ends with it, however it ends: a small keeper process notices that the panel is gone. Servers kept on purpose (an update) are taken over by the next panel | Servers outlive a crash |
| 1.3 Closing | Ctrl+C, `kill`, a shutdown and a closed terminal go the way of Exit | Ctrl+C only |
| 1.4 Cards | NVIDIA's own library for the cards' memory, in place of a started `nvidia-smi` every few seconds. What each process holds on a card, so a server's own memory can be measured | `nvidia-smi` alone; no measure of a server |
| 1.5 Files and folders | The system's file manager; the trash; the drives in the folder picker (`/`, the home folder, what is mounted); programs are not opened. A PC without a desktop is told the folder's address | "Windows only", or nothing |
| 1.6 Names kept out of logs | The home folder, the panel's folders, the user's and the PC's name masked as on Windows; any other path cut to its last part | Written in full |
| 1.7 Names of the engines' files | `llama-server`, `audiocpp_server`, `.so`: a copy put in place by hand is found | `.exe` is looked for |
| 1.8 Records | Keys keep their capitals | Records lost at each scan |
| 1.9 Said at the start | The Python, the distribution, glibc, the driver; PowerShell is asked for nowhere. The self-test's rows | PowerShell 7 listed as missing in places |
| 1.10 Memory | What a start leaves in RAM given back (`malloc_trim`) | Nothing |
| 1.11 What is logged | Every figure Windows is asked for has its own source, or stands in the inventory with its reason or phase. A server's end in words, and the kernel's lines beside it | Empty answers that nobody notices |
| 1.12 What a tester's PC reports | The system, driver, memory, limits, disks at every start and in the debug report; the self-test tries this phase's parts on the tester's own PC | "windows: no" |

**Checks:** each part with a real process on this system: a program on a port, one of another user, one that ignores the polite end, a panel killed outright with servers under it, a card library built for the test with made-up cards. Each with a negative control. On Windows: the same program.

**He tests:** that Windows is as it was. There is nothing new to see.

## Phase 2 - servers (patch4, and patch5 if it is too much for one)

- **2.1 The launcher is a `.sh`.** One line per flag as now, runnable by hand in a terminal, its values quoted so that no name of a file can be read as a command. Some 78 functions read flags out of a launcher's text: they keep reading the form they know, and one pair of functions turns a `.sh` into it and back. What goes in comes out the same, tested with names that hold spaces, quotes, `$` and umlauts. A user's own `.sh` is offered as a user's `.ps1` is.
- **2.2 The fleet launcher in the panel itself** in place of `launch-llm-fleet.ps1`: the same order (Basalt first, who waits for whom), the same words in the log (`SPAWN`, `SKIP`, `SWAP`, `STOP`, `KILL`, `STILL`), so everything that reads them stays as it is. The server's log, its history and its number are kept in the same files.
- **2.3 Stop, Terminate, Launch All:** a server with all it started; one that hangs; a port somebody else took is never cleared.
- **2.4 The card's Terminal button:** no window stands behind a server on Linux. It opens the server's log in the panel.
- **2.5 Audio servers, the lip-sync server, the Song Generator, external jobs:** libraries found through `LD_LIBRARY_PATH`, processes in a group of their own.
- **2.6 A server's memory against what it asked for.** CUDA on Linux refuses what does not fit; it does not move it to system RAM as Windows does. The warning about shared memory has no case there, and the fit before a start counts more.
- **2.7 Performance Tests, calibration, Build tools:** started and stopped the same way.
- **2.8 Logs:** `servers.log`, `fleet.log`, each server's own, `allocator.log`, `lipsync.log` and the start history, in the same files and words. A library the loader does not find is said as the cause of a failed start. The lip-sync server's memory by kind.
- **2.9 Hold clocks:** the driver lets only root do it. Said so; no password is ever asked for by the panel.

**Checks:** a real llama.cpp on the CPU here: start, serve, swap, stop, a hang, a crash at the start, a full fleet, a panel killed in the middle. Basalt and audio.cpp need a card or are not run here: their command lines are checked word for word against the engines' own code.

## Phase 3 - installing and updating

- **3.1 Archives:** `.tar.gz` beside `.zip`, sha256 checked as now. An archive of llama.cpp for Linux holds links between its library files; one that points out of its own folder is refused.
- **3.2 Engines:** llama.cpp CUDA and Vulkan first. Basalt and both forks, with glibc 2.38 or later said before the download (Ubuntu 24.04, Debian 13, Fedora 39 and newer). audio.cpp: CPU and Vulkan; its one CUDA build is made for Google Colab and lists RTX 20 to 40, and that is said before the download.
- **3.3 CUDA's runtime** for Basalt, and where it is found.
- **3.4 Pythons:** the Converter's, Basalt's and the verifier's, with wheels for Linux. Each list of files is read again from its source, none is guessed from Windows' names.
- **3.5 The panel's own update and restart,** with the servers kept running.
- **3.6 Verify and receipts:** Windows' signatures of files do not exist on Linux; sha256 and the engines' own attestations do. The row says so.
- **3.7 Small things for Linux' own ways:** `~` in a path field; the Converter's facts of the PC (CPU, disk) from `/sys`.

**Checks:** each install from the real archives, as far as this machine may fetch them; what could not be fetched is named in the notes.

## Phase 4 - the words

- The page's text stays Windows' in the file. A table holds each sentence of it that is not true on Linux, with Linux' own beside it, and is put in at a start on Linux. The gate holds that every sentence of the table still stands in the page, so none is missed when one is rewritten.
- About 460 lines of text name Windows, in the page, its guides and the panel's own messages. Each is read: true of both, Linux' own words, or never said there.
- The Permission Tree lists what the panel does on the system it runs on, each row checked against the code as now.
- Guides, tips, the README and the self-test.
- New model files seen at once (`inotify`), as Windows' folder watch does.

## Phase 5 - other cards, and the public release

- AMD and Intel: Vulkan's own library and `/sys/class/drm` for cards, memory and who uses it; ROCm and SYCL builds where the engines have them.
- A start script, `StartPandorumLLM.sh`; one release for both systems. It starts the panel through its compiled copy, as the lip-sync server is: compiling the file leaves some 260 MB in the panel's RAM, which Linux does not get back. First shown as new and untested on cards, with what feedback is wanted. Users say what they see in their own words; nobody is asked to send a log anywhere public.
- **For testers**, in the notes: what to try, phase by phase, and the debug report and self-test to copy. Both hold no name and no folder of theirs.

## Known beforehand

- **A PC without a screen:** the full panel answers on the PC itself only, and Remote Access is read-only. From another PC, `ssh -L 50607:localhost:50607 <pc>` brings the full page over without opening anything. Goes into the guide in phase 4.
- **No card stands behind the tests here.** What a driver really answers is first seen by users.
- **macOS is not meant.** It is told so at the start.

## Not in it

vLLM. SkyrimNet, the game and the BFA bridge stay on Windows; a Linux AI PC beside a Windows gaming PC is the use this serves.

## Order and size

1, his play on Windows, 2, 3, 4, 5. Five to seven patches.

## Build - phase 1 (v4.00 Beta patch3)

2 January 2027, 04:35 to 06:40. `PandorumLLM-v4_00-Beta-patch3-update.zip` `52db835cc2b6ae3c091f85e4070b84a0c3f718355629386734aecc68fe3536e8`, `fleet-panel.py` `bbe436ddabf3a175edfbc6ec5c5876e1370ac1350ae15f2dc3258d611190f195`. `fleet-panel.py` alone, for an install of v4.00 Beta, patch1 or patch2.

- **Windows runs the same program as in patch2:** `win-same.py` over patch2's file and this one - no function differs, none is missing, nothing new is reached. Loading the file takes 1.3 s and 381 MiB before and after; it is 28 KB longer.
- All twelve parts of phase 1 are in, 1.11 and 1.12 asked for while it was built.
- **The gate reads the panel as Windows runs it** on this system too (`PANDORUM_AS=windows`), so each of its older checks still looks at Windows' side. The section of patch3 loads it as Linux does: ten groups with this system's real processes, ports and disks, and a card library built for it.
- The whole gate: two fails and eight skips, all for want of PowerShell 7 here, as in patch2.
- 48 planted faults, each told.
- **Run as a normal user, not root:** the whole panel, its report and self-test; a port held by root's program is named as that and cannot be ended; no name in the report or the logs.
- Updated from v4.00, patch1 and patch2 by each one's own Update; v3.99 refuses it with the reason.

**Not tried:** a real NVIDIA card and driver; a desktop's file manager (its call was checked, not seen); WSL; a distribution other than Ubuntu 24.04.

**For a next patch that touches Windows** (not done here, so that Windows stays the same program):

- The debug report's "running file" line holds the panel's whole path on Windows.
- `api_yaml_open_native` keeps an old way for systems without Explorer that nothing reaches any more.

## Build - phase 2 (v4.00 Beta patch4)

2 January 2027, 07:14 to 09:35. How each part was built, and how it was tried: [the plan of patch4](v4.00-patch4.md).

- 2.1 to 2.5 and 2.7 to 2.9 are in. Of 2.4 the smaller half: the Terminal button says that the server's output is on Server Terminal, it does not open it yet. 2.6 needed nothing new: the check of a server's memory against what it asked for reads NVIDIA's library since patch3, and a library of CUDA's that is missing is said before the start.
- **Left for phase 3:** installing the engines; until then a build put into its folder by hand runs. The lip-sync server's ONNX Runtime.
- **Left for phase 4:** the Launcher Creator shows its templates in PowerShell's form and writes a `.sh` from them. The table of Linux' own sentences (`LX_WORDS`) has its first seven, those of the launchers.
- The places that still ask for something only Windows has: 143 in 75 functions, from 159 in 92. Most of them are PowerShell 7's own install, the engines' installers and Windows' libraries behind a question of which system it is.

## Build - phase 3 (v4.00 Beta patch6)

2 January 2027, 11:12 to 12:45. What was read from the releases, how each part was built and tried: [the plan of patch6](v4.00-patch6.md).

- 3.1 to 3.3, 3.5 to 3.7 are in. Of 3.4 Basalt's and the verifier's Pythons; the Converter's is left: PyPI has PyTorch for Linux with CUDA alone (2.9 GiB), the small one is on PyTorch's own server.
- 3.6: the releases' sha256 is what the panel checks, on both systems; nothing else was needed.
- **Left from phase 2:** the lip-sync server's runtime on Linux.

## Build - phase 4 (v4.00 Beta patch8)

2 January 2027, 15:33 to 17:06: [the plan of patch8](v4.00-patch8.md). Everything of phase 4 is in, and what phase 2 had left of the Terminal button. The README comes with phase 5.

## Build - phase 5 (v4.00 Beta patch9)

2 January 2027, 17:06 to 18:46: [the plan of patch9](v4.00-patch9.md). AMD's and Intel's cards, the start script, the READMEs with what to try first.

- **In place of 1.10:** giving free memory back did not reach what a start leaves (343 MB before, 334 after): Python keeps what it parsed of the file it was started with. The panel goes on from its compiled copy now, at 70 MB.

**What is left of the Linux version:**

- The lip-sync server. It runs on ONNX Runtime, which has a release for Linux; on Windows it uses DirectML, which Linux has not.
- The Converter's own Python: waits for his answer on PyTorch's server.
- llama.cpp's KV folder (`--kv-offload-dir`).
- What users see on real cards.
