@echo off
REM PandorumLLM - starts the panel without the .exe.
REM Kept so an antivirus false positive on the launcher can never leave you with no
REM way in: this file is plain text and does exactly what you can read here.
REM
REM It checks the same four things PandorumLLM.exe checks - Python 3.10 or later,
REM PowerShell 7, the panel's files, a folder it can write - and says them as a list
REM when one needs you (v3.98 Beta patch29). This file installs nothing: it names the
REM command and the address, for you to run or open.
REM The folder is entered before delayed expansion is on: with it on, a "!" in the folder's name is taken out of it.
cd /d "%~dp0"
setlocal EnableDelayedExpansion

set "FLOOR=3.10"
set "WINGET_ID=Python.Python.3.15"
REM python-winget.txt names the package; a line of it is taken only in the shape Python.Python.3.<digits>
if exist "python-winget.txt" for /f "usebackq delims=" %%L in (`findstr /r /x /c:"Python\.Python\.3\.[0-9]" /c:"Python\.Python\.3\.[0-9][0-9]" "python-winget.txt"`) do set "WINGET_ID=%%L"

REM ---- Python: its own registry entries first (found without being on PATH), then PATH.
REM      Of several: a finished one first, then 64-bit, then the newest; an unfinished Python
REM      only when there is no finished one
set "PY="
set /a BEST=0
set "PYOLD="
set "PYSTORE="
for %%K in (HKCU HKLM) do (
  for /f "tokens=2,*" %%a in ('reg query "%%K\Software\Python\PythonCore" /s /v WindowedExecutablePath 2^>nul ^| findstr /c:"REG_SZ"') do (
    if exist "%%b" call :pytry "%%b"
  )
)
if not defined PY for %%N in (pythonw.exe py.exe python.exe) do call :pypath "%%~$PATH:N"

REM ---- PowerShell 7: every server launch runs it; the panel itself starts without it.
REM      The panel's own copy first (powershell\<version>\pwsh.exe), then one installed in Windows
set "PS="
for /d %%D in ("powershell\*") do if exist "%%D\pwsh.exe" set "PS=%%D\pwsh.exe"
if not defined PS for %%N in (pwsh.exe) do set "PS=%%~$PATH:N"
if not defined PS if exist "%ProgramFiles%\PowerShell\7\pwsh.exe" set "PS=%ProgramFiles%\PowerShell\7\pwsh.exe"

REM ---- the panel's files: the scripts and settings the release's manifest lists
set /a NEED=0
set /a HAVE=0
set "GONE="
if exist "manifest.sha256.txt" for /f "usebackq tokens=1,*" %%a in ("manifest.sha256.txt") do call :file "%%b"
if "!NEED!"=="0" call :panelonly

REM ---- this folder: the panel keeps its settings and logs here
set "CANWRITE="
(echo.>"pandorum-write-test.tmp") 2>nul
if exist "pandorum-write-test.tmp" set "CANWRITE=1"
del /q "pandorum-write-test.tmp" >nul 2>&1

set "STOP="
if not defined PY set "STOP=1"
if not exist "fleet-panel.py" set "STOP=1"
if not defined CANWRITE set "STOP=1"
set "SHOW=!STOP!"
if not defined PS set "SHOW=1"
if not "!HAVE!"=="!NEED!" set "SHOW=1"
if defined SHOW call :list
if defined STOP goto stopped

del /q "panel-port.txt" >nul 2>&1
echo Starting the panel with !PY! ...
start "" /b "!PY!" "fleet-panel.py"

REM the panel writes panel-port.txt once it has bound a port
for /l %%i in (1,1,60) do (
  if exist "panel-port.txt" goto opened
  >nul ping -n 2 127.0.0.1
)
echo.
echo [X] The panel did not answer within a minute. Look in:
echo       logs\STARTUP-CRASH.log   any startup failure lands here
echo       logs\panel.log           the normal startup log
pause & exit /b 1

:opened
set /p PORT=<"panel-port.txt"
echo Panel is up on port !PORT! - opening your browser.
start "" "http://localhost:!PORT!/"
exit /b 0

:stopped
echo.
echo The panel was not started. Nothing was installed or changed.
pause
exit /b 1

REM ---- a Python by its path, asked for its version by the number it ends with: 3 - older than 3.10, named;
REM      else its minor, + 100 for 64-bit, + 1000 for a finished release - the highest is taken
:pytry
"%~1" -c "import sys; v = sys.version_info; raise SystemExit(3 if v < (3, 10) else (1000 if v.releaselevel == 'final' else 0) + (100 if sys.maxsize > 2 ** 32 else 0) + v[1])" >nul 2>&1
set /a RC=!errorlevel!
if !RC! EQU 3 set "PYOLD=%~1"
if !RC! GEQ 10 if !RC! LSS 1200 if !RC! GTR !BEST! set /a BEST=!RC! & set "PY=%~1"
goto :eof

REM ---- a name found on PATH: Windows' Store shortcut, in WindowsApps, is not Python
:pypath
if defined PY goto :eof
if "%~1"=="" goto :eof
set "C=%~1"
if not "!C:WindowsApps=!"=="!C!" set "PYSTORE=1" & goto :eof
call :pytry "%~1"
goto :eof

REM ---- one path of the manifest: counted when the panel runs on it, looked for here
:file
set "F=%~1"
if "!F:~0,1!"=="*" set "F=!F:~1!"
if /i "!F:~0,13!"=="launcher-src/" goto :eof
set "USE="
if /i "%~x1"==".py" set "USE=1"
if /i "%~x1"==".ps1" set "USE=1"
if /i "%~x1"==".json" set "USE=1"
if not defined USE goto :eof
set /a NEED+=1
if exist "!F:/=\!" set /a HAVE+=1 & goto :eof
set "GONE=!GONE! !F!"
goto :eof

REM ---- no manifest here - a source copy: the panel's own file alone
:panelonly
set /a NEED=1
if exist "fleet-panel.py" set /a HAVE=1 & goto :eof
set "GONE= fleet-panel.py"
goto :eof

:list
echo.
echo PandorumLLM - start-up checks
echo.
if defined PY echo  [OK] Python             found     !PY!
if defined PY goto listps
if defined PYOLD echo  [X]  Python             too old   !PYOLD! - the panel needs %FLOOR% or later
if not defined PYOLD echo  [X]  Python             missing   needs %FLOOR% or later
if defined PYSTORE echo                          found only Windows' Store shortcut, which is not Python
where winget >nul 2>&1
if not errorlevel 1 echo                          install:  winget install -e --id !WINGET_ID! --source winget --scope user
echo                          or:       https://www.python.org/downloads/windows/
:listps
if defined PS echo  [OK] PowerShell 7       found     !PS!
if defined PS goto listfiles
echo  [X]  PowerShell 7       missing   every server launch runs pwsh.exe
if defined PY echo                          install:  the panel installs its own copy - its Start-up checks open with Install
if not defined PY echo                          install:  the panel installs it once Python is here
echo                          or:       https://github.com/PowerShell/PowerShell/releases/latest
:listfiles
if "!HAVE!"=="!NEED!" echo  [OK] The panel's files  !HAVE! of !NEED!
if "!HAVE!"=="!NEED!" goto listfolder
echo  [X]  The panel's files  !HAVE! of !NEED! - missing:!GONE!
echo                          restore them, or unzip the release again over this folder
echo                          release:  https://github.com/Pt0l3my/PandorumLLM/releases
:listfolder
if defined CANWRITE echo  [OK] This folder        writable
if not defined CANWRITE echo  [X]  This folder        not writable - move the folder somewhere you can write
echo.
goto :eof
