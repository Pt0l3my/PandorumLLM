# The panel's own processes and its ports - three reports from the owner (2026-12-19 03:48)

Written by Claude, read on patch54's `fleet-panel.py`. The line numbers below are patch54's. Approved by the owner on
19 Dec 03:55, with option a for the waiting screen. They are patch55 items 21, 22 and 23, ready and not yet built.

## 1. "A port is taken" for the Basalt server the panel kept through its update

**Seen:** the owner updated from patch53 to patch54 with a Basalt server running on Server 1 (port 1236). After the
restart, the Start-up checks notice said 1236 was held by `python (PID 8256)`, `C:\PandorumLLM\basalt\.python\python.exe`,
and offered `Stop-Process`.

**Cause:**
- **The check names the panel's own servers by their program's name alone.** `PORT_OWN_EXE` (`L12330`) lists
  `llama-server` and `audiocpp_server`, and nothing for Basalt. A Basalt server is Basalt's own `python.exe`. Its
  port is therefore read as another program's.
- **The check runs before the kept servers are taken back.**
  - The update leaves the servers running and writes their process ids and start times to `panel-kept.json`
    (`job_release`).
  - The new panel takes them back with `job_adopt_kept()` (`L112363`). That comes after the "ports" step
    (`L112336`).
  - So when the ports are checked, the panel does not yet know the processes are its own. It has the record that
    says so; it reads it too late.
- **Since patch36, every update leaves its servers running,** so every update with a Basalt server up shows this
  notice.

**Fix proposed:**
- Take the kept processes back first, then check the ports.
- Decide "the panel's own" by process id: the kept ones and the ones its job holds, each matched by start time.
- Where no job is possible, match by path: a program inside the panel's own llama.cpp, audio.cpp or Basalt folders.
  A name alone is not enough; `llama-server` from anywhere passes today.
- Such a port is no conflict. The card shows its server as running, taken over from the session before.

## 2. A fast restart moves the panel off 50607

**Cause:** `choose_port` (`L112145`) knows its previous session only by an HTTP answer.
- It asks `/` with a 0.9 s limit, then `/api/state` with 0.7 s.
- A panel that is closing - stopping the TTS server, the fleet's `-Stop`, the launcher shells - still holds its port
  but may not answer in time. It is then taken for another program ("something answers connections but not as
  PandorumLLM"), and the panel goes to 50617.
- When it is recognised, the new panel waits 2.2 s. It then force-ends the old one in the middle of its shutdown
  (`_kill_port_owner(cand)`, `L112182`), waits 3 s more, and otherwise falls back too.
- The whole choice has a 6.5 s budget.

**Fix proposed:**
- **The panel writes `panel-run.json`** (its pid, start time, port and version) once it has bound its port, and
  removes it as the last step of its exit.
- **At start, a live pid with the same start time is the previous session.** The panel never moves to another port
  because of it.
  - If it is not closing, it is handed off as now.
  - Either way, the new panel waits for it to end, and does not force-end it on a timer.
- **Shown when the wait is longer than a few seconds** (most exits end sooner), on the start-up screen: "Detected the
  previous session at 50607 (PID n) - waiting for it to close", with **End it now**.
  - End it now ends that process by its pid, after checking the start time again.
  - It never ends whatever happens to hold the port.
- **Where the screen is - the owner's choice:**
  - **a. The panel's own page.** While it waits, the new panel serves a small waiting page on 127.0.0.1 at the next
    port.
    - `panel-port.txt` names that port, so the launcher and the .bat open it.
    - Once 50607 is free, the panel binds it, rewrites `panel-port.txt`, and the waiting page moves the browser to
      50607.
    - The exe and the .bat are unchanged.
  - **b. The launcher's window.**
    - The panel writes its wait to a file, and the exe draws it beside its checks.
    - End it now asks the panel to end the process; the exe ends nothing itself.
    - This means a new exe, which Windows SmartScreen meets as a new program, and the .bat gets no screen.
  - **Recommended: a.**

## 3. Remote Access when the panel is on a fallback port

**Why it fails:** a remote viewer is a plain browser. With the panel on 50617, nothing answers at `<AI PC>:50607`, or
another program does.

**What can be done without installing anything on the remote PC:**
- **Fallback becomes rare:** point 2 removes the commonest cause, the panel's own previous session.
- **The panel takes 50607 back once it is free:**
  - When it started elsewhere because 50607 was held, it tries 50607 again every few seconds.
  - Once 50607 binds, it serves the same page and API there and rewrites `panel-port.txt`.
  - An open page on the fallback port moves itself to 50607, and the fallback listener closes. A bookmark of 50607
    works again with no restart.
- **An open remote page follows the panel:**
  - When it loses the panel, it asks the same PC's other panel ports (50617, 50627, 50637, 50647) in turn and
    moves to the one that answers as this PandorumLLM.
  - That needs one header: `/api/peer-hello` answers those same-host ports' pages (CORS for those origins only).
- **A client panel on the gaming PC** knows the host's address. It can find the host's port the same way and update
  its own link to it.
- **What is not possible:** a browser opened fresh at :50607 while another program holds 50607 cannot be sent
  anywhere, because nothing of the panel's answers there. The panel says the address to use: its Remote Access card
  and the start-up notice name the port it is on, and why.
