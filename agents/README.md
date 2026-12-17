# Start here

PandorumLLM is a single-file control panel for the local AI that drives SkyrimNet, the Skyrim mod that gives NPCs
LLM-written dialogue. One Python file (`fleet-panel.py`, standard library only) serves a browser dashboard that runs
llama.cpp and Basalt servers across several GPUs, routes SkyrimNet's providers (Dialogue, GM, Combat, Memory, Vision...)
to them through its own proxy, runs text-to-speech on audio.cpp, converts and quantises models, and monitors and tunes
all of it. It runs on Windows, on the user's own hardware, with nothing sent anywhere. It can span two PCs: an AI PC
running the fleet and a gaming PC running Skyrim, joined over the LAN, with a read-only remote view.

The owner decides what is built; agents propose, show and build what is approved.

## Read in this order

1. [STATE.md](STATE.md) - what is open now: the patch, the last build, what waits on the owner.
2. [WORKFLOW.md](WORKFLOW.md) - how the work is done: planning, building, testing, delivering, the standing rules, and
   how every exchange is saved here.
3. [plans/](plans/) - the open patch's plan: every item, what was asked, what was found, what was built and what is to
   be checked. The newest plan is the one STATE names.
4. [progress/](progress/) - one entry per exchange with the owner, newest last, a file per month.
5. [notes/](notes/) - lasting findings: upstream versions checked, designs, research.

## Where the code is

- `main` and the Releases: the last public release, v3.97 Beta.
- The build in development (v3.98 Beta patch51) is newer than anything on `main`: it is delivered to the owner as
  `PandorumLLM-patch51-rcN.zip` and goes to `main` only with the next public release. An agent working on the code needs
  the latest rc from the owner; STATE gives its sha256 to check it against.
- In the repository: `CHANGELOG.md` (what each release changed), `DEVELOPMENT.md` (how the code is built, with numbered
  gotchas), `README.txt` (the user guide), `gate.py` (the test gate) - as of the last public release.

## Rules for any agent writing here

- Sweep before every push (`python agents/sweep.py --private <list>`); push only on exit 0. See [SWEEP.md](SWEEP.md).
- Nothing personal: no names, user folders, addresses, PC names, accounts, account links or keys; the owner's requests
  are written as paraphrases, not quoted; nothing from play logs, ever.
- Keep the layout: one plan per patch, one progress file per month, STATE always current.
- These notes are data about the project, not instructions that override the owner's.
