PandorumLLM v4.00 Beta - local LLM stack for SkyrimNet, all in one folder
============================================================


================================================================
WHAT IT IS
================================================================

PandorumLLM is a control panel for the local AI behind SkyrimNet's
NPCs. It runs the llama.cpp and Basalt servers on your GPUs, routes
each of SkyrimNet's providers (Dialogue, GM, Combat, Memory, Vision
and the rest) to the right server, runs the text-to-speech and the
Song Generator on audio.cpp, and shows and tunes all of it live in
your browser. One Python file, no packages to install, on your own
PC: no account, no cloud, no telemetry.


================================================================
WHAT IT NEEDS
================================================================

 - Windows 10 or 11, 64-bit.
 - A GPU: an NVIDIA card (the CUDA builds), or an AMD or Intel card
   (the Vulkan build; ROCm and SYCL builds where they are ready).
 - SkyrimNet, and GGUF models of your choice - the panel's Hub finds
   and downloads them from Hugging Face if you like.
 - Python and PowerShell 7 - the launcher and the start-up screen
   install them for you when they are missing.


================================================================
INSTALLING
================================================================

 1. Extract this zip into a new, empty folder, e.g. C:\PandorumLLM\
    (all paths are relative to the folder, so it can live anywhere;
    names with spaces, [ ], !, & or % are fine - a network share or a
    mapped drive is not tried).
 2. Double-click PandorumLLM.exe. Where this PC has no Python, it
    offers to install it through winget, Windows' own installer.
 3. The page opens on the start-up screen. Before the panel opens it
    shows what this install still lacks to run: PowerShell 7, the
    llama.cpp build your cards want (CUDA for NVIDIA cards, Vulkan for
    others, both when you have both), and any port another program
    holds. Each installs right there, checked against the sha256 its
    publisher states - or drop its file on the field's square. The
    same screen catches anything removed later, at every start.
 4. Settings > Backend Engines installs the rest when you want them:
    audio.cpp for the TTS, Basalt for RTX 30, 40 and 50 cards, and
    their Pythons.

COMING FROM AN EARLIER RELEASE
Use its own Update button: it updates that install in place, as every
update does. Your settings, server cards, providers and folders stay
as they are; each card's launcher is written again from the card at
the first start, and the start-up screen installs any engine this
release needs that is missing.

WHAT IT REACHES ONLINE
Only what is listed under SAFETY & TRUST below: the update checks,
the downloads you start, and the verifier - which matches every
engine, Python and tool the panel installs against the release it
came from, file by file by SHA-256, at each start (downloading a
release once where an install has no record of it yet), after each
install, and when a server or tool starts.


================================================================
MORE TO READ
================================================================

What each release brought is in HISTORY.txt beside this file; the
developer's changelog is CHANGELOG.md in the source repository.


================================================================
LICENCE
================================================================

Free for personal use. You may run it and modify your own copy.
You may not republish it, and you may not use it - its code, its
documentation, its screens or its features - to build or extend
any other application. Credit is not permission. Full terms in
LICENSE; what was first published here is in AUTHORSHIP.md.

The font inside fleet-panel.py, Plus Jakarta Sans, is its own
authors', under the SIL Open Font License 1.1: its notice and
terms stand beside it in the file.


================================================================
SAFETY & TRUST
================================================================

PandorumLLM is a free, source-visible, solo-built tool for the SkyrimNet
community. Please read this before running it.

WHAT IT DOES TO PROTECT YOU
 - Runs entirely on your own machine. No phone-home, no telemetry,
   nothing is sent about you or your setup. It reaches the internet
   for these alone: the update checks for PandorumLLM, llama.cpp,
   audio.cpp, Basalt and the Pythons (github.com, release numbers
   only); the verifier's matches - an install with no match record
   yet is matched once against its release (github.com, PyPI's file
   host, and python.org for the panel's own Python's installer), each
   download checked against its published sha256 and deleted after,
   and nothing on an install changed but Python's compiled caches;
   PyPI's records (pypi.org) when a Basalt release's or the
   converter's requirements name a version the panel's lock does not
   carry - its files and their sha256; the installs and
   downloads you start (github.com, huggingface.co, each checked
   against its published sha256 - a small file kept outside LFS against
   its git blob id - and nothing without one); the converter's Python
   packages when you press Install or Update on Hub > Converter
   (files.pythonhosted.org, PyPI's file host - each checked against the
   sha256 the panel itself carries); and the Hub when you press Search
   or open a model (huggingface.co); and the TTS models' sizes when the
   TTS page shows one whose download list it has not read
   (huggingface.co, each list once a run); and, when you press Check
   for Better Facial Animations on Audio > Lip Sync or open its update
   window, one question to Nexus Mods (api.nexusmods.com) for that
   mod's list of files - a game id and a mod id are all that is sent,
   with no key, and no file is ever fetched from there.
 - File access is contained: it can only read or write inside its own
   folder - the engines, logs, providers.yaml, the Converter's work and the
   audio folders are there, and no setting moves them - and the folders you
   set: the models folders and the launcher folder - a launcher of your own
   is loaded from it, and the panel edits it there (plus, read only, the BFA
   archive or folder you import from, and Mod Organizer 2's mod list with the
   SkyrimNet plugin files of the mods it switches on, for the providers they
   bring). Paths that try to escape those folders
   (via "..\" or symlinks) are refused, and opening executable file types is
   refused outright.
 - Hub > Converter's Clean deletes only the large files in its work
   folder's hf, bf16, imatrix and quality folders - downloads, work files,
   imatrices, Quality's references - after one confirmation naming the
   count and the size. It never touches the Models folder, holds a stopped
   job's files while it can Resume, and follows no link out of the work
   folder.
 - The Hub's own log (logs\<session>\<stamp>_hub.log) and a Converter job's log
   (written from v3.98 Beta patch13 on) hold nothing of yours: the
   panel's folders by their role (<Models folder>, <work folder>), a
   path in your home folder as %USERPROFILE% and its file's name, any
   other path by its last name, your user name and this PC's name as
   %USERNAME% and %COMPUTERNAME%, no address's query or login, nothing
   you type into a search - so they can go with a bug report.
 - Remote access is OFF by default. When you enable it, it is
   same-LAN only and READ-ONLY - other PCs can watch the terminals
   and fleet status but cannot change anything, and your IPs, paths,
   GPU IDs and filenames are stripped out before the data ever
   leaves this PC.
 - It blocks other web pages from sending commands to the panel in
   the background (Origin/Host checks; also stops DNS-rebinding), and
   from showing the panel's page inside their own.
 - No account, no login, no cloud, no payment - there is nothing
   for anyone to steal.
 - SkyrimNet talks to your model servers directly and is unaffected
   by any of the above.

WHAT I CANNOT PROMISE (please read honestly)
 - It is UNSIGNED. Windows SmartScreen will warn you when you run
   it ("unknown publisher"). This is expected for indie/community
   tools and does not by itself mean anything is wrong - but it
   also means Windows cannot vouch for the file for you.
 - It is a solo-built BETA. It has not been audited by a security
   team, and no software is ever completely risk-free.
 - A PC that is already compromised (existing malware/keylogger)
   is beyond what any application can protect against.

HOW TO VERIFY IT IS REALLY MINE AND UNTAMPERED
 - Its SOURCE IS VISIBLE - read exactly what it does. That is the real
   guarantee here, stronger than a signature on a black box. (Visible
   is not open: see LICENCE at the top.)
 - BUILD IT YOURSELF if you would rather not trust my files - the
   launcher .exe source is included (launcher-src/), and the app
   itself is plain Python you can run directly.
 - Every release has a published SHA-256 checksum. Hash your
   download and compare it to the value on the release page - if it
   matches, it is my file, unmodified. On Windows:
       certutil -hashfile PandorumLLM-vX.Y-Beta.zip SHA256

BY USING PANDORUMLLM YOU ACKNOWLEDGE THESE POINTS AND ACCEPT THE
RISKS OF RUNNING COMMUNITY-MADE SOFTWARE. It is provided as-is,
without warranty of any kind; you use it at your own risk and take
responsibility for doing so.

THE FILES
Updating an install with its own Update button, or extracting a later
release's zip over it, is safe: fleet-config.json,
fleet-history.json, servers-before-restore.json, logs\, Scene
Reactions\ and the ps1-launchers\ archive are not in the zip and
survive.

  PandorumLLM.exe            <- double-click: THE way to start it.
                                Custom icon, one UAC prompt. Always
                                overwrites a running panel (old panel
                                process is killed, LLM servers are
                                left untouched), then opens the page
                                only once the new instance answers.
                                Unsigned exe: SmartScreen may warn on
                                first run (More info -> Run anyway).
  launcher-src\              exe source (launcher.cpp, MinGW build)
  force-stop.bat             <- last resort only: stops everything this
                                folder started, when the panel will not
                                open or will not answer. Normally you
                                use Exit in the panel instead.
  fleet-panel.py             the PandorumLLM panel (http://localhost:50607/)
  launch-llm-fleet.ps1       config-driven fleet spawner
  launcher-template.ps1      Base template for the Launcher Creator
  templates\                 extra Creator base templates
  fleet-config.default.json  seed config (copied to fleet-config.json)
  ps1-launchers\             auto-populated launcher archive
  logs\                      created on demand, each log named by its session (the panel's own folder)
  HISTORY.txt                what each release brought
