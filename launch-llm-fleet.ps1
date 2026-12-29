# ================================================================
#  launch-llm-fleet.ps1 - config-driven fleet spawner.
#  Reads fleet-config.json (seeded from fleet-config.default.json)
#  and launches each slot's assigned launcher in its own elevated
#  pwsh window. Runs elevated itself (via start-llm-stack.bat or
#  fleet-panel.py), so children inherit admin with no extra UAC.
#
#  Modes:
#    (no args)            boot the whole fleet, idempotent (SKIP if healthy)
#    -Slot slot1          only that slot
#    -Slot slot1 -Force   swap: kill whatever holds the port (even healthy),
#                         then launch the currently assigned launcher
#    -Slot slot1 -Stop    just take that slot down (supervisor-aware)
#    -Slot slot1 -Show    bring that slot's window to the front (the card's Terminal)
#    -NoBasalt            the whole fleet but its Basalt servers - the panel starts those itself
#  Slots with no launcher assigned ("Disabled" in the panel) are skipped (OFF).
#
#  Launcher archive (ps1-launchers\ next to this script):
#    - primary present, no archived copy  -> archive one (ARCH)
#    - primary present, archive differs   -> note it, primary wins
#    - primary MISSING, archive present   -> launch the archive (FALLB)
#      (archived copies keep their original self-invoke path, so the
#       crash-restart loop is inactive while running from the archive)
#
#  Pre-flight per slot:
#    - the REAL port is parsed from the launcher .ps1 itself; the
#      slot's port in the config is just the expectation (WARN on
#      mismatch)
#    - port free                          -> SPAWN
#    - /health answers                    -> SKIP (or SWAP with -Force)
#    - port held, no HTTP reply           -> clear the wedge, respawn
#    - every kill takes the supervisor pwsh window down FIRST, so the
#      launcher's trailing self-invoke can't resurrect the old model
#
#  Every SPAWN is appended to fleet-history.json (last 50, newest
#  first) - the PandorumLLM panel reads the same file.
#
#  Server windows spawn MINIMIZED and their full console stream is
#  tee'd into <logDir>\<session>_srv_<id>_<n>.log for the panel's Log /
#  speed displays. The panel itself is never auto-started here -
#  since v0.1 the panel is the entry point.
# ================================================================

param(
    [string]$Slot,
    [switch]$Force,
    [switch]$Stop,
    [switch]$Show,
    [switch]$NoBasalt
)

$staggerSeconds = 3   # gap between spawns; raise if D: thrashes during model load
# A server waits for the one the panel names to serve first (the panel writes "waitFor", and why in "waitWhy"): on a
# Vulkan card whose driver cannot say its free memory, llama.cpp's --fit would count that one's share as free (v3.96
# patch2); on a Basalt server's card, Basalt - started first - sizes its KV before the next server loads (v3.98
# patch57) - a launch from the panel starts its Basalt servers itself since v3.98 patch59 (-NoBasalt), so it writes no
# wait for one. Bounded over the whole run, so the panel's call to this script ends in time; a server that stops while it
# is waited for ends the wait.
$waitBudget = 240

$stackDir    = $PSScriptRoot
$backupDir   = Join-Path $stackDir "ps1-launchers"
$configPath  = Join-Path $stackDir "fleet-config.json"
$defaultPath = Join-Path $stackDir "fleet-config.default.json"
$historyPath = Join-Path $stackDir "fleet-history.json"

# Every path below is taken as it is written (-LiteralPath): PowerShell reads a plain one as a pattern, and from a folder such as
# "[Mods] AI" no server started (v3.99 patch6, item 9). New-Item has no such switch: .NET makes the two folders
[System.IO.Directory]::CreateDirectory($backupDir) | Out-Null

# --- config ------------------------------------------------------
if (-not (Test-Path -LiteralPath $configPath)) {
    if (Test-Path -LiteralPath $defaultPath) {
        Copy-Item -LiteralPath $defaultPath -Destination $configPath
        Write-Host "SEED  fleet-config.json created from fleet-config.default.json"
    } else {
        Write-Host "FATAL fleet-config.json missing and no default present"
        Start-Sleep -Seconds 5; exit 1
    }
}
$config = Get-Content -Raw -LiteralPath $configPath | ConvertFrom-Json
$slots  = @($config.slots)
$logDir = $null
try { $logDir = $config.settings.logDir } catch {}
if ([string]::IsNullOrWhiteSpace($logDir)) { $logDir = Join-Path $stackDir "logs" }
[System.IO.Directory]::CreateDirectory($logDir) | Out-Null
# THIS SESSION'S STAMP (v3.98 patch28, the owner: "let's leave the log files in one folder as before"; "Stamp them"):
# the panel names it in PANDORUM_SESSION_STAMP, and each server's log is <stamp>_srv_<slot>_<n>.log in the logs folder
# itself; run on its own, the launcher's own start is the stamp.
$stamp = $env:PANDORUM_SESSION_STAMP
if ($stamp -notmatch '^\d{8}-\d{6}$') { $stamp = Get-Date -Format 'yyyyMMdd-HHmmss' }
if ($Slot) {
    $slots = @($slots | Where-Object { $_.id -eq $Slot })
    if ($slots.Count -eq 0) {
        Write-Host ("FATAL unknown slot id '{0}'" -f $Slot); exit 1
    }
}
# EVERY BASALT SERVER FIRST (v3.98 patch57): Basalt sizes its KV from what its card has free as it loads, so a fleet
# start starts it before the others - each group in the list's order, as the panel's fleet_start_order - and a server on
# its card waits until it serves (waitFor)
$slots = @($slots | Where-Object { $_.engine -eq "basalt" }) + @($slots | Where-Object { $_.engine -ne "basalt" })
# -NoBasalt: the panel has started the Basalt servers itself, one at a time, each until it served or failed (v3.98 patch59,
# item 6) - this run starts the rest
if ($NoBasalt) { $slots = @($slots | Where-Object { $_.engine -ne "basalt" }) }

# --- helpers -----------------------------------------------------
function Resolve-Launcher([string]$primary) {
    $name   = Split-Path $primary -Leaf
    $backup = Join-Path $backupDir $name
    # A CARD'S DEFAULT LAUNCHER (v3.98 patch32): the panel writes it from the card before every start and knows its
    # bytes - it is not archived, and never started from an archive: one that is missing is the panel's to write
    $gen = (Join-Path $stackDir "generated-launchers") + [System.IO.Path]::DirectorySeparatorChar
    if ($primary.StartsWith($gen, [System.StringComparison]::OrdinalIgnoreCase)) {
        if (Test-Path -LiteralPath $primary) { return $primary }
        Write-Host ("MISS  {0}: the card's default launcher is not written - start it from the panel" -f $name)
        return $null
    }
    if (Test-Path -LiteralPath $primary) {
        if (-not (Test-Path -LiteralPath $backup)) {
            Copy-Item -LiteralPath $primary -Destination $backup
            Write-Host ("ARCH  {0} -> ps1-launchers\" -f $name)
        }
        elseif ((Get-FileHash -LiteralPath $primary).Hash -ne (Get-FileHash -LiteralPath $backup).Hash) {
            Write-Host ("NOTE  {0}: archived copy differs from primary (primary wins; delete the archived file to re-archive)" -f $name)
        }
        return $primary
    }
    if (Test-Path -LiteralPath $backup) {
        Write-Host ("FALLB {0}: primary missing - launching archived copy" -f $name)
        return $backup
    }
    Write-Host ("MISS  {0}: not found in primary folder or archive - skipping" -f $name)
    return $null
}

function Get-LauncherPort([string]$path) {
    if ([string]::IsNullOrWhiteSpace($path) -or -not (Test-Path -LiteralPath $path)) { return $null }
    $text = Get-Content -Raw -LiteralPath $path
    if ($text -match '"--port"\s*,\s*"(\d+)"') { return [int]$Matches[1] }  # quoted args-array style
    if ($text -match '--port\s+(\d+)')         { return [int]$Matches[1] }  # single-string style
    return $null
}

# A SERVER'S OWN LISTENERS: on loopback or every address. With a second PC set, the panel listens on this PC's
# LAN address on each server's port and passes it through (v3.96 patch1) - that listener is the panel, and a
# Stop or a "wedged" port must never kill it.
function Get-SlotListeners([int]$port) {
    Get-TcpListeners $port | Where-Object { $_.LocalAddress -in @('127.0.0.1', '0.0.0.0', '::', '::1') }
}

# EVERY LISTENER ON A PORT (v3.98 patch18, a user's report on v3.97): WMI's read first, then netstat's. A PC whose WMI
# fails answers the first with nothing - on that user's PC it said "No matching objects" while the server listened, so
# Stop and Terminate said "nothing listening" and stopped nothing. netstat reads the same table without WMI. A
# listener's foreign address is 0.0.0.0:0 or [::]:0, so its state word - written in Windows' own language - is not
# read. The panel's own port readers call this one function (fleet_ps_fn).
function Get-TcpListeners([int]$port) {
    $l = @(Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)
    if ($l.Count -gt 0) { return $l }
    @(& netstat.exe -ano -p TCP 2>$null) + @(& netstat.exe -ano -p TCPv6 2>$null) | ForEach-Object {
        if ($_ -match '^\s*TCP\s+(\S+):(\d+)\s+(?:0\.0\.0\.0:0|\[::\]:0)\s+\S+\s+(\d+)\s*$' -and [int]$Matches[2] -eq $port) {
            [pscustomobject]@{ LocalAddress = $Matches[1].Trim('[', ']'); LocalPort = $port; OwningProcess = [int]$Matches[3]; State = 'Listen' }
        }
    }
}

function Get-PortState([int]$port) {
    $conn = Get-SlotListeners $port | Select-Object -First 1
    if (-not $conn) { return @{ State = "free" } }
    try {
        $r = Invoke-WebRequest "http://127.0.0.1:$port/health" -TimeoutSec 3 -SkipHttpErrorCheck
        return @{ State = "alive"; Http = $r.StatusCode; OwnerPid = $conn.OwningProcess }
    } catch {
        return @{ State = "wedged"; OwnerPid = $conn.OwningProcess }
    }
}

function Stop-SlotPort([int]$port) {
    # kills the supervisor pwsh window FIRST (else the launcher's trailing
    # self-invoke respawns the old model), then the port owner itself. What Windows refuses is said, never swallowed:
    # a Stop that cannot stop says so (v3.98 patch18)
    $conns = Get-SlotListeners $port | Select-Object -Unique OwningProcess
    $any = $false
    foreach ($c in $conns) {
        $srv = Get-CimInstance Win32_Process -Filter "ProcessId=$($c.OwningProcess)" -ErrorAction SilentlyContinue
        if ($srv) {
            $parent = Get-CimInstance Win32_Process -Filter "ProcessId=$($srv.ParentProcessId)" -ErrorAction SilentlyContinue
            if ($parent -and $parent.Name -eq 'pwsh.exe') {
                Write-Host ("KILL  supervisor window PID {0}" -f $parent.ProcessId)
                Stop-Process -Id $parent.ProcessId -Force -ErrorAction SilentlyContinue
            }
        }
        $name = if ($srv) { $srv.Name } else { (Get-Process -Id $c.OwningProcess -ErrorAction SilentlyContinue).ProcessName }
        Write-Host ("KILL  port {0} owner PID {1} ({2})" -f $port, $c.OwningProcess, $name)
        if (Get-Process -Id $c.OwningProcess -ErrorAction SilentlyContinue) {
            try {
                Stop-Process -Id $c.OwningProcess -Force -ErrorAction Stop
            } catch {
                Write-Host ("STILL PID {0} ({1}) runs - Windows refused to stop it: {2}" -f $c.OwningProcess, $name, (Get-StopWhy $_))
            }
        }
        Wait-Process -Id $c.OwningProcess -Timeout 5 -ErrorAction SilentlyContinue
        $any = $true
    }
    if ($any) { Start-Sleep -Seconds 2 }   # let the port and VRAM release
    return $any
}

# THE SLOT'S OWN WINDOW (v3.98 patch18). A server that exited - or never bound its port - has no listener for
# Stop-SlotPort to find, and the window the panel opened for it stays: the launcher keeps it open on purpose once
# its server ends ("This window stays open so the lines above can be read"), waiting for a key. That window is the
# PowerShell whose command line writes this slot's log - <stamp>_srv_<id>_N.log in the logs folder (v3.98 patch28), or
# srv_<id>_N.log there or in a session's folder of it, as v3.98 patch19 to patch27 wrote it: a server can outlive the
# session that started it - no other window names it, whatever title its launcher gives it. It is closed with
# everything under it: a server still in it, hung or not bound, goes too.
function Get-SlotWindows([string]$slotId) {
    $root = (ConvertTo-PsLiteral $logDir).Trim("'").TrimEnd('\')   # as the spawn wrote it
    $rx = [regex]::Escape($root) + '(\\[^\\]+)?\\(\d{8}-\d{6}_)?' + [regex]::Escape("srv_{0}_" -f $slotId)
    @(Get-CimInstance Win32_Process -Filter "Name='pwsh.exe'" -ErrorAction SilentlyContinue |
        Where-Object { $_.ProcessId -ne $PID -and $_.CommandLine -and $_.CommandLine -match $rx })
}
function Stop-SlotWindow([string]$slotId) {
    $wins = @(Get-SlotWindows $slotId)
    foreach ($w in $wins) {
        Write-Host ("KILL  {0}'s window PID {1}" -f $slotId, $w.ProcessId)
        & taskkill.exe /PID $w.ProcessId /T /F 2>&1 | Out-Null
    }
    return ($wins.Count -gt 0)
}

# Windows' own words for a refusal, and the one rule they settle said beside them
function Get-StopWhy($err) {
    $m = ($err.Exception.Message -replace '\s+', ' ').Trim()
    if ($m -match 'denied') { $m += " A process started as Administrator can be stopped only by one that is too." }
    $m
}

# THE SLOT'S WINDOW BY ITS PROCESS ID (v3.98 patch18, a user's report on v3.97). Kept when its window is spawned - in
# srv_<id>.pid in the logs folder, its id and when it started - so a Stop reaches the window and the server under it
# with no WMI query: taskkill walks the tree itself. On that PC both of the Stop's WMI queries came back empty: nothing
# was stopped, and a server killed without its window left the window open.
function Get-SlotPidPath([string]$slotId) { Join-Path $logDir ("srv_{0}.pid" -f $slotId) }

function Set-SlotWindowPid([string]$slotId, $proc) {
    if (-not $proc) { return }
    $t = $(try { $proc.StartTime.ToUniversalTime().ToString("o") } catch { "" })
    Set-Content -LiteralPath (Get-SlotPidPath $slotId) -Encoding ASCII -Value ("{0} {1}" -f $proc.Id, $t)
}

function Get-SlotWindowPid([string]$slotId) {
    # the window spawned for the slot while it is still that window: a pwsh that started when it did - an id Windows has
    # given to another process since is not it
    $f = Get-SlotPidPath $slotId
    if (-not (Test-Path -LiteralPath $f)) { return $null }
    $w = @(((Get-Content -LiteralPath $f -Raw -ErrorAction SilentlyContinue) -split '\s+') | Where-Object { $_ })
    $id = 0
    if ($w.Count -lt 1 -or -not [int]::TryParse($w[0], [ref]$id)) { return $null }
    $p = Get-Process -Id $id -ErrorAction SilentlyContinue
    if (-not $p -or $p.ProcessName -ne 'pwsh') { return $null }
    if ($w.Count -gt 1) {
        try {
            $want = [DateTime]::Parse($w[1], [Globalization.CultureInfo]::InvariantCulture, [Globalization.DateTimeStyles]::RoundtripKind)
            if ([Math]::Abs(($p.StartTime.ToUniversalTime() - $want.ToUniversalTime()).TotalSeconds) -gt 2) { return $null }
        } catch {
            # a start time Windows does not show this process - a window running with more rights: taskkill says
        }
    }
    return $id
}

function Stop-SlotTree([string]$slotId) {
    $id = Get-SlotWindowPid $slotId
    if ($null -eq $id) { return $false }
    $out = ((& taskkill.exe /PID $id /T /F 2>&1 | Out-String).Trim() -replace '\s+', ' ')
    if ($LASTEXITCODE -eq 0) {
        Write-Host ("KILL  {0}'s window PID {1} and the server under it" -f $slotId, $id)
        Remove-Item -LiteralPath (Get-SlotPidPath $slotId) -ErrorAction SilentlyContinue
        return $true
    }
    Write-Host ("STILL {0}'s window PID {1} runs - taskkill: {2}" -f $slotId, $id, ($out -replace '^ERROR:\s*', ''))
    return $false
}

# a killed server's listener leaves the table a moment after it: asked again until it has, five seconds at most
function Wait-PortFree([int]$port) {
    for ($k = 0; $k -lt 10 -and @(Get-SlotListeners $port).Count -gt 0; $k++) { Start-Sleep -Milliseconds 500 }
}

# ...and brought to the front, for the card's Terminal button (v3.98 patch18): restored from its taskbar button and
# made the foreground window. A PowerShell that Windows gives no window of its own - one hosted as a tab of another
# terminal - has no handle to raise, and that is said.
function Show-SlotWindow([string]$slotId) {
    $ps = @(Get-SlotWindows $slotId)
    if ($ps.Count -eq 0) { Write-Host ("NOWIN {0}" -f $slotId); return }
    $h = @($ps | ForEach-Object { Get-Process -Id $_.ProcessId -ErrorAction SilentlyContinue } |
        Where-Object { $_.MainWindowHandle -ne [IntPtr]::Zero }) | Select-Object -First 1
    if (-not $h) { Write-Host ("NOHWND {0}" -f $slotId); return }
    Add-Type -Namespace W -Name U -MemberDefinition ('[DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);' +
        '[DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);')
    [W.U]::ShowWindow($h.MainWindowHandle, 9) | Out-Null          # SW_RESTORE
    [W.U]::SetForegroundWindow($h.MainWindowHandle) | Out-Null
    Write-Host ("SHOW  {0}'s window PID {1}" -f $slotId, $h.Id)
}

# A single-quoted PowerShell string of any text: each of PowerShell's single quotes doubled - the curly ones count,
# which a label holding one used to close (v3.98, the review)
function ConvertTo-PsLiteral([string]$s) { "'" + ($s -replace '[''\u2018\u2019\u201A\u201B]', '$0$0') + "'" }

function Add-HistoryEntry($slotObj, [int]$port, [string]$scriptPath) {
    $hist = @()
    if (Test-Path -LiteralPath $historyPath) {
        try { $hist = @((Get-Content -Raw -LiteralPath $historyPath | ConvertFrom-Json)) } catch { $hist = @() }
    }
    $entry = [pscustomobject]@{
        time   = (Get-Date -Format "yyyy-MM-dd HH:mm:ss")
        slotId = $slotObj.id
        slot   = $slotObj.label
        port   = $port
        script = $scriptPath
        model  = $(try { $raw = Get-Content -Raw -LiteralPath $scriptPath; $mm = [regex]::Match($raw, '"(?:-m|--model)",\s*"([^"]+\.gguf)"'); if (-not $mm.Success) { $mm = [regex]::Match($raw, '\$modelPath\s*=\s*"([^"]+)"') }; if ($mm.Success) { Split-Path $mm.Groups[1].Value -Leaf } else { "" } } catch { "" })
    }
    $hist = @($entry) + $hist
    if ($hist.Count -gt 50) { $hist = $hist[0..49] }
    ConvertTo-Json -InputObject @($hist) -Depth 4 | Set-Content -LiteralPath $historyPath -Encoding UTF8
}

# --- main --------------------------------------------------------
for ($i = 0; $i -lt $slots.Count; $i++) {
    $s = $slots[$i]

    if ($Show) { Show-SlotWindow $s.id; continue }     # nothing started, nothing stopped

    if ($Stop) {
        $port = Get-LauncherPort $s.script
        if ($null -eq $port) { $port = [int]$s.port }
        Write-Host ("STOP  {0} (port {1})" -f $s.label, $port)
        $tree = Stop-SlotTree $s.id                  # its window and the server under it, by the id kept at its spawn
        if ($tree) { Wait-PortFree $port }
        $heard = Stop-SlotPort $port                 # a server no window of this panel holds, by its port
        $closed = Stop-SlotWindow $s.id
        if (-not $heard -and -not $tree) { Write-Host ("      nothing listening on {0}{1}" -f $port, $(if ($closed) { " - its window closed" } else { "" })) }
        if ($heard) { Wait-PortFree $port }
        foreach ($c in @(Get-SlotListeners $port)) {  # what holds the port after the Stop is said (v3.98 patch18)
            $nm = (Get-Process -Id $c.OwningProcess -ErrorAction SilentlyContinue).ProcessName
            Write-Host ("STILL port {0} is held by PID {1}{2} after the Stop" -f $port, $c.OwningProcess, $(if ($nm) { " ($nm)" } else { "" }))
        }
        continue
    }

    if ([string]::IsNullOrWhiteSpace($s.script)) {
        Write-Host ("OFF   {0} - disabled" -f $s.label)
        continue
    }

    # held by the panel: a tensor-parallel server whose checks fail is not started (v3.91 patch7)
    if (-not [string]::IsNullOrWhiteSpace($s.hold)) {
        Write-Host ("HOLD  {0} - {1}" -f $s.label, $s.hold)
        continue
    }

    $launchPath = Resolve-Launcher $s.script
    if ($null -eq $launchPath) { continue }

    $actualPort = Get-LauncherPort $launchPath
    if ($null -eq $actualPort) {
        Write-Host ("NOTE  {0}: couldn't read --port from launcher; using slot port {1}" -f $s.label, $s.port)
        $actualPort = [int]$s.port
    }
    elseif ($actualPort -ne [int]$s.port) {
        Write-Host ("WARN  {0}: launcher binds port {1} but slot expects {2}" -f $s.label, $actualPort, $s.port)
    }

    $spawn = $true
    $ps = Get-PortState $actualPort
    if ($ps.State -eq "alive") {
        if ($Force) {
            Write-Host ("SWAP  {0} - replacing PID {1} on port {2}" -f $s.label, $ps.OwnerPid, $actualPort)
            if (Stop-SlotTree $s.id) { Wait-PortFree $actualPort }
            Stop-SlotPort $actualPort | Out-Null
        } else {
            Write-Host ("SKIP  {0} - already serving on {1} (HTTP {2}, PID {3})" -f $s.label, $actualPort, $ps.Http, $ps.OwnerPid)
            $spawn = $false
        }
    }
    elseif ($ps.State -eq "wedged") {
        Write-Host ("CLEAR {0} - port {1} held by unresponsive PID {2}" -f $s.label, $actualPort, $ps.OwnerPid)
        if (Stop-SlotTree $s.id) { Wait-PortFree $actualPort }
        Stop-SlotPort $actualPort | Out-Null
    }

    if ($spawn -and $s.waitFor -and -not $Slot) {      # a fleet start's order; a single Start waits for nothing
        $wp = [int]$s.waitFor; $t0 = Get-Date; $seen = $false
        $why = if ([string]::IsNullOrWhiteSpace($s.waitWhy)) { "its card cannot report its free memory" } else { $s.waitWhy }
        Write-Host ("WAIT  {0} - for :{1} to serve first: {2}" -f $s.label, $wp, $why)
        while ($waitBudget -gt 0) {
            $w = Get-PortState $wp
            if ($w.State -eq "alive" -and $w.Http -eq 200) { break }
            if ($w.State -ne "free") { $seen = $true }
            elseif ($seen) { break }                  # it was up and has stopped: nothing to wait for (v3.98 patch57)
            Start-Sleep -Seconds 2
            $waitBudget -= 2
        }
        $w = Get-PortState $wp
        if (-not ($w.State -eq "alive" -and $w.Http -eq 200)) {
            Write-Host ("WARN  {0}: :{1} was not serving after {2:N0} s - starting anyway" -f $s.label, $wp, ((Get-Date) - $t0).TotalSeconds)
        }
    }

    if ($spawn) {
        Stop-SlotTree $s.id | Out-Null         # the window its last launch left open (v3.98 patch18), by its id
        Stop-SlotWindow $s.id | Out-Null       # or by what it writes
        $stem = (Split-Path $launchPath -Leaf) -replace '\.ps1$',''
        $title = "{0} | {1}" -f $s.label, $stem
        Write-Host ("SPAWN {0} -> {1}" -f $s.label, $launchPath)
        # the server's log in the logs folder, named by the session (v3.98 patch28): <stamp>_srv_<slotid>_<n>.log, n its
        # start in the session - the session's logs go together when "Session logs kept" lets it go
        $pat  = "{0}_srv_{1}_*.log" -f $stamp, $s.id
        $used = @(Get-ChildItem -LiteralPath $logDir -Filter $pat -File -ErrorAction SilentlyContinue |
            ForEach-Object { if ($_.Name -match '_(\d+)\.log$') { [int]$Matches[1] } })
        $n = 1; while ($used -contains $n) { $n++ }
        $srvLog = Join-Path $logDir ("{0}_srv_{1}_{2}.log" -f $stamp, $s.id, $n)
        Set-Content -LiteralPath $srvLog -Encoding UTF8 -Value ("=== {0} | {1} | {2} ===" -f (Get-Date -Format s), $s.label, $stem)
        # a tensor-parallel server's cards, read before it starts (v3.91 patch8): its pool and shares as its
        # launcher names them, and every card's memory in use now. The panel reads the cards again once the
        # server serves; the difference on each card is what the server holds there. Without nvidia-smi the
        # pool and shares are still written, and the report says the cards were not measured.
        if ($s.params -and $s.params.tp -eq "on") {
            $lt  = Get-Content -Raw -LiteralPath $launchPath
            $pin = if ($lt -match '\$env:(?:CUDA_VISIBLE_DEVICES|HIP_VISIBLE_DEVICES|ONEAPI_DEVICE_SELECTOR|GGML_VK_VISIBLE_DEVICES)\s*=\s*"([^"]*)"') { $Matches[1] } else { "" }
            $tsp = if ($lt -match '"--tensor-split"\s*,\s*"([^"]*)"') { $Matches[1] } elseif ($lt -match '--tensor-split\s+([0-9.,]+)') { $Matches[1] } else { "" }
            $mem = if (Get-Command nvidia-smi -ErrorAction SilentlyContinue) {
                @(& nvidia-smi --query-gpu=uuid,memory.used --format=csv,noheader,nounits 2>$null) -join ";" } else { "" }
            Add-Content -LiteralPath $srvLog -Encoding UTF8 -Value ("TP pool {0} | split {1} | used before {2}" -f $pin, $tsp, $mem)
        }
        $cmd = "`$Host.UI.RawUI.WindowTitle = $(ConvertTo-PsLiteral $title); " +
       "`$sw = [IO.StreamWriter]::new($(ConvertTo-PsLiteral $srvLog), `$true, [Text.UTF8Encoding]::new(`$false)); `$sw.AutoFlush = `$true; " +
       "& $(ConvertTo-PsLiteral $launchPath) *>&1 | ForEach-Object { `$r = `$_; " +
       "if (`$r -is [System.Management.Automation.InformationRecord] -and `$r.MessageData -is [System.Management.Automation.HostInformationMessage]) { " +
       "`$m = `$r.MessageData; `$sw.Write(`$m.Message); if (-not `$m.NoNewLine) { `$sw.Write([Environment]::NewLine) }; " +
       "`$h = @{Object = `$m.Message; NoNewline = [bool]`$m.NoNewLine}; " +
       "if (`$null -ne `$m.ForegroundColor) { `$h.ForegroundColor = `$m.ForegroundColor }; " +
       "if (`$null -ne `$m.BackgroundColor) { `$h.BackgroundColor = `$m.BackgroundColor }; " +
       "Write-Host @h } else { `$sw.WriteLine(`$r.ToString()); `$r } }"
        # one argument on the command line: each double quote escaped, with the backslashes before it doubled
        $cmdArg = '"' + ($cmd -replace '(\\*)"', '$1$1\"') + '"'
        $win = Start-Process pwsh -WindowStyle Minimized -ArgumentList "-NoExit","-ExecutionPolicy","Bypass","-Command",$cmdArg -PassThru
        Set-SlotWindowPid $s.id $win             # what a Stop reaches it by (v3.98 patch18)
        Add-HistoryEntry $s $actualPort $launchPath
        if ($i -lt $slots.Count - 1) { Start-Sleep -Seconds $staggerSeconds }
    }
}

if (-not $Slot -and -not $Stop) {
    Write-Host "Fleet pre-flight complete."
    Start-Sleep -Seconds 4   # leave the verdict lines readable before this window closes
}

# Manual full-fleet run:
# & "C:\PandorumLLM\launch-llm-fleet.ps1"
