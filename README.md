# PandorumLLM

**A browser control panel for a local llama.cpp and Basalt fleet, built for SkyrimNet.**

One Python file, no dependencies, no cloud. It starts your servers, routes SkyrimNet's
providers to them, and shows you what the models are actually doing while you play.

---

## What it does

SkyrimNet needs a dozen or so providers — dialogue, combat, memory, vision and the rest —
and each one has to reach a running llama.cpp server. Doing that by hand means juggling
PowerShell launchers, ports, GPU assignments and a `Providers.yaml` you have to keep in
sync. PandorumLLM does the juggling.

- **Run several servers across several GPUs.** Cards are pinned by UUID, so a driver update
  or a reboot can't quietly swap which model lands on which card.
- **Build launchers without writing PowerShell.** Pick a model, set context and batch sizes,
  and the launcher is generated for you — or bring your own `.ps1` and the panel reads it,
  including model paths held in variables.
- **Route providers by dragging them.** A live network graph shows GPU → server → provider,
  and drops take effect immediately.
- **Watch it work.** Live View shows each request, thought, spoken line and server event as a box,
  over a timeline of what every server is doing. The terminals beside it have the same as text,
  colour-coded per provider, scalable, in whichever font you like.
- **Give NPCs their voices.** audio.cpp runs the text-to-speech and the Song Generator, on a card or on
  the CPU, with voice samples cleaned and checked, and the time of each line shown.
- **See where the time goes.** Per-provider generation, prefill and decode timings with
  tokens/second, input and output token counts, cache hits, queue time, and MTP acceptance
  rates if you're running speculative decoding.
- **Tune samplers per provider.** Read what SkyrimNet is actually sending, override any
  parameter for one provider, and clear it again in a click.
- **Generate `Providers.yaml`.** Built from your live setup - one file for every PC in the
  fleet - and written straight into your Mod Organizer modlist, the old one kept as a backup.
  On a two-PC setup the gaming PC downloads it from the panel's page.
- **Run BFA's lip sync off the gaming PC.** Better Facial Animations' Audio2Face-3D models
  run on this PC for the BFA Remote Bridge plugin on the game PC - import your own BFA download
  (its archive, folder or files) once, and the panel unpacks and labels what it needs.
- **Follow the guide if you'd rather not think about it.** An eight-step setup flow that
  checks its own work and tells you what's left.

---

## Requirements

- **Windows** with PowerShell 7 (`pwsh`) - the panel installs its own copy of the latest release when there is none
- **Python 3.10+** — stdlib only, nothing to install for the panel itself (Hub › Converter installs its own Python
  packages, into an environment of its own, when you ask it to)
- **llama.cpp** - the panel installs it: the CUDA build for NVIDIA cards; ROCm for AMD cards (with AMD's ROCm
  libraries, installed from AMD) or SYCL for Intel cards, and Vulkan for either otherwise
- **A GPU** - NVIDIA with `nvidia-smi` on PATH, or AMD or Intel with a current graphics driver (Vulkan, ROCm or SYCL;
  Intel is best effort). The TTS can also run on the CPU
- **Microsoft Visual C++ Redistributable (x64)** - every llama.cpp build needs it; the panel says so if it is missing
- **SkyrimNet**, if you want the reason this exists

---

## Install

1. Download the latest release zip and extract it — anywhere works; `C:\` is the usual
   spot, giving `C:\PandorumLLM\`.
2. **Verify it first** (see below).
3. Run `PandorumLLM.exe`, or `python fleet-panel.py` if you'd rather see the console. The exe checks that Python and
   PowerShell 7 are here first: if one is missing it says so in a window, with a button to install Python (winget) and,
   once the panel is up, an Install for PowerShell 7 - the panel's own copy of the latest release, in its folder.
4. Open the panel, set your three folders in **Folder Settings**, and follow the **Main Guide**.

---

## Verify what you downloaded

Every release ships a SHA-256. Check it before you run anything:

```
certutil -hashfile PandorumLLM-v4_00-Beta.zip SHA256
```

Compare it against the `.sha256.txt` attached to the same release. If they don't match,
don't run it — and tell me where you got it from.

---

## Is it safe?

Read the source. That's the honest answer, and it's why the source is here.

**There's no code signing**, so Windows SmartScreen will warn you the first time. That
warning means "we don't know who wrote this", not "we found something wrong" — and it will
appear for any unsigned tool from an individual.

What the app does and doesn't do:

- **No telemetry, and nothing about your setup ever leaves the machine.** It reaches the internet for these alone,
  host-only and with nothing about your setup sent: the update checks for PandorumLLM, llama.cpp and audio.cpp
  (github.com, release numbers only); the installs and downloads you start (github.com, huggingface.co), each checked
  against its published checksum and none fetched without one; the converter's Python packages when you install
  them on Hub › Converter (files.pythonhosted.org, PyPI's file host, each checked against the sha256 the panel carries);
  the Hub when you search or open a model (huggingface.co); and the TTS models' sizes when the TTS page shows one whose
  download list it has not read (huggingface.co, each list once a run). Nothing at start.
- **It runs PowerShell** — that's the whole job. It launches the `.ps1` files in your
  launcher folder. **A launcher is a script, and running one runs whatever is in it.** There's
  a **Sweep launcher folder** button in Folder Settings that reads every `.ps1` there and
  flags anything that doesn't belong in a file whose only job is to start llama-server.
  A clean sweep means nothing alarming was found — not that a file is safe. Only run
  launchers you wrote or trust.
- **It only touches folders you point it at.** Path containment is enforced server-side. Hub › Converter's **Clean**
  deletes only the large files in its work folder's hf, bf16, imatrix and quality folders, after one confirmation naming
  the count and the size; never the Models folder, and never a file a stopped job can still Resume with.
- **Its Hub log keeps nothing of yours.** Hub › Models' and Hub › Converter's own log, and a Converter job's, name the
  panel's folders by their role, your home folder, user name and PC name by `%USERPROFILE%`, `%USERNAME%` and
  `%COMPUTERNAME%`, any other path by its last name, and no address's query or login, no search you typed - so it can
  go with a bug report.

### Remote access

Off by default. If you turn it on, another PC on the same network can open the panel
**read-only** — it can watch the terminals and the network graph, browse the Hub (no
downloads), and play or save the Song and Sample Vaults' files, but changes nothing - the
gaming PC named as the Remote PC can also download providers.yaml. IPs,
file paths, model filenames and GPU serial numbers are stripped before they leave the
machine. **User Guide › Network Guide** walks through one-PC, two-PC and host-and-client setups.

**There's no password.** The read-only wall is the boundary. Worth knowing: a viewer can
read the live terminals, which include generated NPC dialogue. If you share a network with
people you'd rather not show that to, leave remote access off.

---

## Licence

**Use it, modify it for yourself. Don't republish it, and don't build other apps from it.**
See [LICENSE](LICENSE).

The source is here so you can read it before you run it. Being able to read it isn't permission to
repost it, port it or rebuild its features somewhere else. PandorumLLM's ideas, features and designs
are original work, and I don't consent to them being copied into or integrated with other
applications, with or without its code, and with or without credit. See [AUTHORSHIP.md](AUTHORSHIP.md).

## Also here

- **[CHANGELOG.md](CHANGELOG.md)** — every released version, back to v0.8
- **[DEVELOPMENT.md](DEVELOPMENT.md)** — architecture, traps, and how a release is cut
- **README.txt** — the user-facing readme that ships in the zip

---

## Reporting something

Open an issue with the version number, what you did, and what happened. If the panel is
misbehaving in the browser, the **Log → Observer** tab records what the page did and what it
declined to do — start recording, reproduce it, and attach the export. It names no folders,
IP addresses or model files.
