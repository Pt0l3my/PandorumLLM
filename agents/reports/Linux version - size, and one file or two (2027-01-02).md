# Linux version - size, and one file or two

2 January 2027. The owner, 00:51: "how much would it cost to build linux version? should it be separate or unified with system detection? if we choose separate, we will end up updating two versions." Counted in v4.00 Beta patch1's code; nothing decided, nothing planned.

## One file

- **Recommended: unified, with the system detected at the start.** About 80 of the panel's 3,560 functions call something of Windows' with no other way beside it (2,800 of 76,000 lines of Python). 101 functions ask for the system already. A second file would repeat the rest at every patch.
- **The checks run on Linux already:** the gate, the page tests and the scratch panel. Linux could be tried here with a real llama.cpp on the CPU, which Windows cannot.
- **How:** one layer for what differs (processes, ports, memory, windows, folders, file names of the engines), not a question in each function. It is moved first with nothing changed on Windows, as a step of its own.
- **Price of one file:** a change for Linux can break Windows, and Windows cannot be run here. So each of these patches needs a try on the owner's PC.
- One release for both, with a start script for Linux beside the launcher.

## What is to be built

1. **The layer**, and honest start-up checks on Linux. Memory of the cards from `nvidia-smi` and `/proc`.
2. **Starting and stopping the servers.** The launchers are PowerShell, and `launch-llm-fleet.ps1` uses Windows' own commands (Get-NetTCPConnection, Win32_Process, taskkill, windows). On Linux the panel starts the engine by itself and writes a `.sh` of it for the Launcher File page.
3. **Installing the engines and Pythons**, `.tar.gz` in place of `.zip`, and the panel's own update and restart.
4. **The words:** 461 lines name Windows, in guides, tips and errors. The Permission Tree.
5. **Other cards** (AMD, Intel) and a public release.

About five patches. Patches of the last weeks took 1 to 4 hours each to build, so 10 to 20 hours of Claude's work, without the tries on a real Linux PC with a card.

## The engines on Linux

- **llama.cpp:** CUDA, Vulkan, ROCm and SYCL archives, with the CUDA runtime beside them.
- **Basalt and both forks:** `linux-x64` archives; glibc 2.38 or later, so Ubuntu 24.04 or newer.
- **audio.cpp:** CPU and Vulkan archives. For CUDA one alone, made for Google Colab (server only, RTX 20 to 40 by its list of cards). Whether an RTX 50 runs it is not known. The weakest point: TTS on NVIDIA may have to run on Vulkan.

## What stays on Windows

SkyrimNet, the game and the BFA bridge, on the gaming PC. A Linux AI PC beside a Windows gaming PC is the use this serves.

Not in the estimate: vLLM, which the owner put with the Linux cycle on 13 Oct 2026.
