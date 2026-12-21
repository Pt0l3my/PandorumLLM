# Building PandorumLLM.exe

The exe is a small C++ launcher: it checks what the panel needs - Python, PowerShell 7, the
panel's files, a folder it can write - starts `fleet-panel.py` and opens the browser; with one
of the four missing it shows them first, in a window it draws itself. It is **not** committed -
it is built and attached to a Release. The panel itself needs no build step; it is plain Python.

## The sources

| file | what it holds |
|---|---|
| `launcher-src/launcher-core.hpp` | the four checks' rules, the rows they give, and the window's layout as a list of things to draw. No Windows in it: the gate compiles it on any PC |
| `launcher-src/launcher-win.cpp`, `launcher-win.hpp` | Windows only: reads the registry, PATH and the folder; draws the list; does what a button says |
| `launcher-src/launcher.cpp` | the entry: all four found - no window, the panel starts |
| `launcher-src/app.rc`, `app.manifest`, `PandorumLLM.ico` | the version details, the manifest (`asInvoker`; aware of each monitor's own scaling), the icon |
| `launcher-src/built-with.txt` | the compiler and the linker the shipped exe was built with |
| `python-winget.txt` | the winget package the window's Install names. Read at run time: changing it needs no rebuild |

## What you need

MinGW-w64 (`x86_64-w64-mingw32-g++` and `x86_64-w64-mingw32-windres`).

- Debian/Ubuntu/WSL: `sudo apt-get install mingw-w64`
- Windows: MSYS2, then `pacman -S mingw-w64-x86_64-gcc`

## Build

`app.rc` names `app.manifest` and `PandorumLLM.ico` by **bare filename**, so all seven
inputs must sit in the working directory windres runs in, or the icon and the manifest
vanish from the binary without an error.

```
S=/path/to/PandorumLLM/launcher-src
mkdir -p /tmp/exebuild && cd /tmp/exebuild
cp "$S/launcher.cpp" "$S/launcher-win.cpp" "$S/launcher-win.hpp" "$S/launcher-core.hpp" \
   "$S/app.rc" "$S/app.manifest" "$S/PandorumLLM.ico" .

x86_64-w64-mingw32-windres app.rc -O coff -o app.res

x86_64-w64-mingw32-g++ -std=c++17 -O2 -municode -mwindows -static -s \
    launcher.cpp launcher-win.cpp app.res -o PandorumLLM.exe -lshell32 -lgdi32 -ladvapi32 -ldwmapi
```

Every flag is load-bearing:

| flag | what breaks without it |
|---|---|
| `-municode` | `wWinMain` is not found; the link fails on `undefined reference to WinMain` |
| `-mwindows` | a console subsystem exe - a black cmd window on every launch |
| `-static` | the exe needs `libstdc++-6.dll`, `libgcc_s_seh-1.dll` and `libwinpthread-1.dll` beside it |
| `-s` | symbols are kept: 843 KB instead of 330 KB, no functional harm |
| `-lshell32` | `ShellExecute`, which opens the browser, a page, a folder and winget's window, fails to link |
| `-lgdi32` | the window's drawing fails to link |
| `-ladvapi32` | the registry reads (Python's entries, PowerShell 7's) fail to link |
| `-ldwmapi` | the title bar's dark colour fails to link |
| `windres -O coff` | wrong object format; the linker rejects the resource |

Verify afterwards - `file PandorumLLM.exe` must say **PE32+ executable (GUI) x86-64**,
which is the check that catches a missing `-mwindows`. The version strings live in the
resource section as UTF-16LE, so searching the binary for plain ASCII `3.75.0.0` finds
nothing and looks like a failure when the build is fine.

Rebuilding is only needed when a file of `launcher-src` changes. A normal patch touches
none of them, so the exe is carried forward unchanged. Apart from the PE build timestamp
and its checksum - eight bytes of the header, of which a rebuild changes a few - the build
reproduces, and the gate holds the shipped exe to it: with the compiler and linker named in
`launcher-src/built-with.txt` on the PC (the first lines of their `--version`) it builds the
exe from `launcher-src` and compares.

Another compiler gives another exe: the gate then says that it did not compare, and does not
pass it. Change `built-with.txt` when the exe is rebuilt with another.

## What the exe may do

An unsigned launcher has only its behaviour to argue with: v3.72 was reported as
`Trojan:Win32/Wacatac.B!ml`, and the exe was redone. Anything added to `launcher-src` is
weighed against how it reads to an antivirus classifier.

- No port scanning or socket probing, no elevation (the manifest is `asInvoker`
  deliberately), no relaunch of itself, and Python or the panel is not embedded in the exe.
- It runs nothing to learn something: Python is found by its own registry entries and by
  name on PATH, never by starting it and reading what it prints. No process is started
  hidden for a check and no output is captured.
- It downloads nothing. The window's Install - Python's, PowerShell 7's - starts winget in
  winget's own window; the other buttons open a page, a folder or a text file - all through
  the call that opens the browser.
- It watches no process. winget is opened as a page is: no handle is kept, nothing is waited
  for and no exit code is read. That an Install was pressed is remembered, and when the
  window next reads the PC and the row is still missing, its line says so and offers winget's
  own log folder. (`ShellExecuteEx` stays out of the exe: v3.72's false alarm used it.)
- No clipboard, no network library.
- **Its imports are a list the gate holds** (`LAUNCHER_IMPORTS` in `gate.py`, read from the
  exe's own import table): one more DLL or function fails the gate until it is added there
  on purpose. v3.98 Beta patch31 added two, both user32's: `MonitorFromWindow` and
  `GetMonitorInfoW`, for the work area of the monitor the window is on.
- **Before a release with a new exe**, scan it with Windows Defender on a Windows PC with
  current definitions - local, nothing is uploaded:

  ```
  Update-MpSignature
  & "$env:ProgramFiles\Windows Defender\MpCmdRun.exe" -Scan -ScanType 3 -File "<folder>\PandorumLLM.exe"
  ```

  A new exe is a new file to every antivirus. `StartPandorumLLM.bat` stays the way in if one
  blocks it, and says the same checks as text.

## The self-test build

The window's own drawing code is checked off screen by a second program built from the same
sources - **never shipped**; `PandorumLLM.exe` has no such mode:

```
cd /path/to/PandorumLLM
x86_64-w64-mingw32-g++ -std=c++17 -O2 -municode -mconsole -static -s \
    gate-tools/launcher-selftest.cpp launcher-src/launcher-win.cpp \
    -o launcher-selftest.exe -lshell32 -lgdi32 -ladvapi32 -ldwmapi
launcher-selftest.exe <stand-in> <folder> [<dpi>]
```

It draws a stand-in PC's window into `<folder>\<stand-in>-<dpi>.bmp` with the window's own
`Paint` and `PaintButton`, and writes the layout beside it; `gate-tools/launcher-bmp.py` reads
both. The gate builds and runs it under Wine when MinGW and Wine are on the PC. Wine has
other fonts than Windows: how the window looks is seen on Windows before a release.
`gate-tools/launcher-check.cpp` is the same rules and layout on stand-in PCs with no Windows
at all (`g++`), at 100, 125, 150 and 200 %.

## Version numbers

Three files must agree before building:

| file | field |
|---|---|
| `fleet-panel.py` | `APP_VERSION`, `APP_PATCH`, `APP_RELEASE_TAG` |
| `launcher-src/app.rc` | `FILEVERSION`, `PRODUCTVERSION`, and the two string values |
| `launcher-src/app.manifest` | `assemblyIdentity version=` |

`app.rc` and `app.manifest` are **LF-only, no BOM**. `APP_RELEASE_TAG` must equal the tag you
publish on GitHub, or the in-app update check reports the build as out of date.

Verify afterwards:

```
strings -a -el PandorumLLM.exe | grep 3.75.0.0
```

## Cutting a release

Run the gate on the staging copy first - it **blocks packaging**, and the packaging step
must check its exit code rather than merely run it:

```
python3 gate.py <staging-tree>
```

See `DEVELOPMENT.md` §7 for the full recipe and §8 for what the gate covers.
