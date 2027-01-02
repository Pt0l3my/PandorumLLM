# Linux version - plan

Opened 2 Jan 2027 with the owner's word of 02:04: "okay sounds good, complete patch 2 first". One file for both systems (decided 01:56): "unified version sound better option, we just gotta make sure that the windows version does not suffer". The count behind it: the [report of 2 Jan](<../reports/Linux version - size, and one file or two (2027-01-02).md>). Nothing is built; each item is a patch of its own and waits for his word.

## What holds for every item

- **A. Windows' ways are not rewritten.** What Windows does today stays as it is written, and Linux gets its own beside it. The system is asked once, at the start.
  - **Check:** the gate names every function that is Windows' own and holds that none of them calls a Linux one, and that their text is the same as in the version before. Negative control: one line changed in one of them.
- **B. The same out, to the byte.** A set of made-up setups (one card, three cards, two PCs, each engine, each audio server, Tensor Parallelism, names with spaces and umlauts) is run through the version before and the new one as Windows: every launcher, config file, command line and answer of the state is compared. One difference stops the patch.
  - Seven places of the gate stand in for Windows today. They become one stand-in, used by all of them.
- **C. Start time and memory** of the panel, and one state read, measured before and after. No more than now.
- **D. Who tests what** (the owner, 02:01): Windows he tests himself, as before. Linux is tested here by Claude, then by the users' feedback. No run on GitHub's Windows machine. No log of his PC or of a user's is ever uploaded.
- **E. The groundwork is played with first.** Item 1 is a patch of its own, and nothing of Linux follows before he has used it.

## Items

1. **One layer for what differs, and honest checks at the start.** Nothing changes on Windows.
   - Processes, ports, memory, windows, folders and the engines' file names are asked through one layer. About 80 of the panel's functions call something of Windows' with no other way beside it (2,800 lines); they are moved behind it as they are.
   - On Linux: the cards and their memory from `nvidia-smi`, the processes and RAM from `/proc`, ports from `/proc/net`. What has no answer there says so and is not guessed.
   - Model and pack records are kept under lower-cased paths and looked up as files (`_kind_forget_missing`), so on Linux every record of a file with a capital letter is thrown away at each scan. Found while building patch2. Every key of that kind is looked for.
   - The start-up checks ask for what Linux needs: the Python, `nvidia-smi`, glibc for Basalt (2.38 or later).

2. **Starting and stopping the servers.**
   - The panel starts an engine by itself, with the same arguments its PowerShell launcher has, and the Launcher File page shows it as a `.sh`.
   - Launch All, Terminate and a single server's Stop, with everything an engine started. A server that is not the panel's is never stopped.
   - Tried here with a real llama.cpp on the CPU.

3. **Installing the engines and Pythons; the panel's own update and restart.**
   - `.tar.gz` beside `.zip`, each file checked against its sha256 as now, links inside an archive refused.
   - llama.cpp: CUDA, Vulkan, ROCm, SYCL. Basalt and both forks: `linux-x64`. audio.cpp: CPU and Vulkan; its one CUDA build was made for Google Colab and lists RTX 20 to 40. Whether an RTX 50 runs it is not known, and it is said before the download.

4. **The words, and the Permission Tree.**
   - 461 lines name Windows, in guides, tips and errors. Each is read: some are true of both systems, some get Linux' own words.
   - The Permission Tree lists what the panel does on the system it runs on.

5. **Other cards, and a public release.**
   - AMD and Intel under Linux, as far as the engines have builds for them.
   - A start script beside the launcher, one release for both systems. What could not be tried here is said in its notes: no graphics card stands behind these tests.

## Not in it

vLLM. SkyrimNet, the game and the BFA bridge stay on Windows; a Linux AI PC beside a Windows gaming PC is the use this serves.

## Order

1, then his play on Windows. 2 and 3 after it, 4 and 5 last. About five patches, 10 to 20 hours of Claude's work.
