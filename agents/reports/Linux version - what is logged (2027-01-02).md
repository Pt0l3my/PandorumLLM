# Linux version - what is logged, and what a tester's PC has to report

2 January 2027. The owner, 05:08: "also make sure everything (or at least as many that can be) that we log today, can be logged in Linux version and what we also need for testing to be reported for us."

Read in v4.00 Beta patch3's code: every file the panel writes, and every function whose answer is empty once Windows' branches are cut out. Both readings of the panel were started side by side and their logs compared line by line.

## The logs

| Log | On Linux |
| --- | --- |
| `panel.log`, `error_N.log`, `performance.log`, `STARTUP-CRASH.log`, `PORTERROR.log` | The same, and more at the start (below) |
| `dashboard.log`, `thinking.log`, `vision.log`, `payloads.jsonl`, `live.jsonl` | The same: the proxy's own |
| `audio.log`, `tts-identity.log`, `ttscal.log`, `repeats.jsonl`, `targets-*.jsonl`, `actions.jsonl` and its report, `scene.jsonl`, `mind.jsonl`, `ptipme.log` | The same |
| `hub.log`, `basalt-convert.log`, `launcher-sweep` | The same code. First tried with phase 3 |
| `servers.log`, `fleet.log`, a server's own `srv_..._N.log`, the start history | patch4, in the same files and with the same words. A server's end is written there also where the user's launcher does not say it |
| `allocator.log` | patch4, written at each start. Its figures need a card: first seen by users. What a server holds of it comes from NVIDIA's library since patch3 |
| `tts-server.log`, `song-server.log`, a side server's | patch4 |
| `lipsync.log` | patch4; its server needs the ONNX Runtime, which phase 3 brings |
| Self-test, debug report, Diagnose | The same, with Linux' own rows |

## What Windows is asked for, and where Linux has it

| Figure in the logs | Windows | Linux | State |
| --- | --- | --- | --- |
| Who holds a port | PowerShell | `/proc/net`, `/proc` | patch3 |
| A server's memory on its card | Windows' GPU counters | NVIDIA's library, per process | patch3 |
| The cards' memory | NVIDIA's library | The same library | patch3 |
| What a server holds of RAM, every minute | Working set | The same figure from `/proc` | patch3; it stood still before |
| Memory that can still be had | Commit limit | RAM and swap | patch3; it read a limit Linux does not hold to, and would have warned for nothing |
| How a server ended | 0xC0000005 and the like | `SIGSEGV`, `SIGABRT`, out of memory, a library not found | patch3 |
| A model file still being copied | A lock on the file | Who has it open to write | patch3 |
| How fine the system's clock is | Before and after | Once | patch3 |
| Panel's RAM after the start | Before and after | Before and after | patch3 |
| Memory of the lip-sync server by kind | Windows' memory map | `/proc/self/smaps`, what stands in RAM | patch4 |
| A library that is missing | Read out of the program | Read out of the library before the start; the loader's own line after a failed one | patch4 |
| The Converter's facts of the PC (RAM's and CPU's speed, the drive) | PowerShell | `/sys`, `/proc` | Phase 3 |
| Versions of an engine's libraries | In the files | In their names | Phase 3 |
| A new model file, seen at once | Windows' folder watch | `inotify` | Phase 4; until then seen when a menu or page opens |
| AMD's and Intel's cards | DXGI, Vulkan, Windows' counters | Vulkan, `/sys/class/drm` | Phase 5 |

Windows' alone, with nothing to log on Linux: reserved port ranges, trimming a server's RAM after its load (Linux takes those pages back by itself), the mark on downloaded files, leftover launcher windows, signatures of files.

**The gate keeps this list.** Each function that still answers nothing on Linux is named there with its reason or its phase. A new one fails the gate.

## What a tester's PC has to report

Written to `panel.log` at every start, and in the debug report:

- The distribution, kernel, C library and processor type. Whether it runs on the PC itself, in a container or under WSL.
- The desktop, or that there is none.
- The Python the panel runs on.
- NVIDIA's driver: its version, whether its kernel part is the open one, and what is missing: `nvidia-smi`, the library, `/dev/nvidia-uvm`, the right to use them.
- RAM, swap, how memory is granted, and how many programs the kernel has ended for want of it since the panel started.
- Limits: open files, locked memory.
- What the panel's folder, the Models Folder and the logs stand on: the file system and the kind of disk.
- In the report only: a running firewall, SELinux, and since patch4 for each installed engine the libraries that the system does not find.

**Beside a fault:** when a server ends by itself or a card is lost, the kernel's own lines about the card's driver (`NVRM: Xid ...`), memory that ran out and programs that crashed are written to `panel.log`, each once. Where the user may not read that log, the self-test and the report say which group allows it.

**The self-test** tries on the tester's PC what was built here: who holds a port, whether what the panel started ends with it, NVIDIA's library, the kernel's log; since patch4 a launcher that is written and handed to bash, and the engines' libraries.

## Kept out

No name of the user, of the PC or of a folder: the masks read Linux' paths now, and the whole debug report goes through them. Nobody is asked to put a log anywhere public, and nothing is uploaded: a tester copies the report himself and sees what is in it.

## Found beside it, on Windows

The debug report's line "running file" holds the panel's whole path. Where the panel is installed below the user's folder, that holds the user's name. On Linux it is masked since patch3. Windows is not touched in this patch; proposed as an item for a next one.
