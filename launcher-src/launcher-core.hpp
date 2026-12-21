// ================================================================
//  launcher-core.hpp - PandorumLLM.exe's rules and its window's layout
//  (v3.98 Beta patch29; patch31). No Windows in this file: what the PC said comes
//  in as Facts, and what goes out is a Report - four rows, each with its
//  state, its words and its buttons - and a Layout, the window as a list
//  of things to draw. launcher-win.cpp asks the PC and draws the list;
//  the gate compiles this file on any PC and checks both
//  (gate-tools/launcher-check.cpp).
//
//  Nothing here runs a program to learn something: Python is found by
//  its own registry entries (PEP 514) and by name on PATH, PowerShell 7
//  as the panel's own copy, by its folder, its registry entry and PATH,
//  the panel's files by the release's manifest.
// ================================================================
#ifndef PANDORUM_LAUNCHER_CORE_HPP
#define PANDORUM_LAUNCHER_CORE_HPP
#include <functional>
#include <string>
#include <vector>

namespace plc {

typedef std::wstring W;

// ---------------------------------------------------------------- the rules
// The same four are StartPandorumLLM.bat's and the panel's; the gate holds them equal.
const int PY_FLOOR_MINOR = 10;                                  // Python 3.10 or later
const wchar_t* const WINGET_DEFAULT = L"Python.Python.3.15";    // when python-winget.txt is absent or not in shape: the newest finished line at the release
const wchar_t* const WINGET_FILE = L"python-winget.txt";
const wchar_t* const MANIFEST_FILE = L"manifest.sha256.txt";
const wchar_t* const PANEL_FILE = L"fleet-panel.py";
const wchar_t* const PWSH_OWN_DIR = L"powershell";              // <folder>\powershell\<version>\pwsh.exe: the panel's own copies
const wchar_t* const URL_PYTHON = L"https://www.python.org/downloads/windows/";
const wchar_t* const URL_PWSH = L"https://github.com/PowerShell/PowerShell/releases/latest";
const wchar_t* const URL_PANEL = L"https://github.com/Pt0l3my/PandorumLLM/releases";
// v3.98 Beta patch31. PowerShell 7 by winget, as Python is (the owner: "can we not pull safely powershell as well in
// terminal like python?"): Microsoft's own package, in winget's own window. And with no winget on the PC, links alone
// (the owner: "just link for winget then") - Microsoft's two pages: App Installer, which winget is part of, and its
// page for a PC without the Store. Both read on 23 Nov 2026; this exe asks the network nothing and runs no command.
const wchar_t* const WINGET_PWSH = L"install -e --id Microsoft.PowerShell --source winget";
const wchar_t* const URL_APPINSTALLER = L"https://apps.microsoft.com/detail/9nblggh4nns1";
const wchar_t* const URL_WINGET = L"https://learn.microsoft.com/windows/package-manager/winget";
// where winget keeps its own logs, as Microsoft's troubleshooting page gives it: offered when an Install pressed in
// this window has left its row missing - winget's window closes as it ends, and what it said is there
const wchar_t* const WINGET_LOGS = L"%LOCALAPPDATA%\\Packages\\Microsoft.DesktopAppInstaller_8wekyb3d8bbwe\\LocalState\\DiagOutputDir";

// The panel's look, named once (the owner: "try to preserve the panels UI ... button are usually just text with glow
// effect (no borders), and the like"): the page's --bg, --card, --edge, --txt, --dim, --ok, --warn, --err and --acc;
// its buttons - text alone, lit with a glow under the pointer or the focus: the accent for the one that goes on, white
// for the others, the page's blue for a link (a.deplink), which glows at rest too; a section's strip with its stripe
// (.tsect); a pill's letters on a tint of their colour (.mandy); a path in the accent (.path).
const unsigned C_BG = 0x0d0e10, C_CARD = 0x151619, C_EDGE = 0x26282d, C_TXT = 0xececf1, C_DIM = 0x9aa0a8;
const unsigned C_OK = 0x3fdd78, C_WARN = 0xeab308, C_ERR = 0xef4444, C_ACC = 0xb5f320;
const unsigned C_LIT = 0xffffff, C_LINK = 0x79b8ff, C_LINK_LIT = 0xa9d1ff;
const unsigned C_STRIP = 0x1f2023;                              // the card with the page's 4.5 % of white over it
const unsigned C_ERR_TXT = 0xff5d5d;                            // the page's red for a pill's letters
const unsigned C_OK_BG = 0x1a2e24, C_WARN_BG = 0x2f2917, C_ERR_BG = 0x311f21;      // each colour at 12 % over the card
const int OFF_PERCENT = 40;                                     // a button that cannot be pressed: its letters at 40 %
const unsigned C_NONE = 0xffffffff;                             // no edge

// ---------------------------------------------------------------- what the PC said
struct PyReg {                       // one of Python's own registry entries (PEP 514, Software\Python\PythonCore\<tag>)
    W tag, version, sysVersion, arch;     // "3.13", "3.13.9", "3.13", "64bit"
    W windowed, exe;                      // pythonw.exe's and python.exe's paths, as the entry gives them
    bool windowedThere = false, exeThere = false;   // is each file there
};

struct Facts {
    std::vector<PyReg> pyReg;
    W pathPythonw, pathPy, pathPython;    // each name's full path on PATH; "" when not found
    W pwshOwn, pwshOwnVersion;            // the newest of the panel's own copies: its pwsh.exe, and its folder's version
    W pwshUsual;                          // Program Files\PowerShell\7\pwsh.exe when it is there
    W pwshApp;                            // its App Paths registry entry, when its file is there
    W pwshPath;                           // pwsh.exe on PATH
    W pwshVersion;                        // its registry's version; "" when the registry gives none
    bool manifestThere = false;
    std::vector<W> files;                 // the manifest's paths
    std::vector<bool> fileThere;          // each one beside the exe
    bool panelThere = false;              // fleet-panel.py itself
    W folder;                             // the exe's folder
    bool writable = false;
    bool winget = false;                  // winget.exe, where Windows keeps it
    W wingetPath;
    W wingetText;                         // python-winget.txt's first line
    int wingetRan = 0;                    // the rows whose Install was pressed in this window: bit 0 Python's, bit 1 PowerShell 7's
    W wingetLogs;                         // winget's own log folder, when it is there
    W profile;                            // the user's own folder, written out of every path shown
};

// ---------------------------------------------------------------- the report
enum State { ST_OK, ST_WARN, ST_BAD };
enum Act { A_NONE, A_CHECK, A_TEXT, A_START, A_WINGET, A_URL, A_FOLDER };

struct Btn {
    W label;
    Act act = A_NONE;
    W arg;                // A_WINGET: winget's arguments; A_URL: the address; A_FOLDER: the folder
    W file;               // A_WINGET: winget.exe's own path
    bool on = true;
    bool go = false;      // the one that goes on: in the accent
    bool link = false;    // it opens an address: in the page's blue
    int row = -1;         // A_WINGET: the row it installs for - 0 Python's, 1 PowerShell 7's
};

struct Row {
    W title;
    State st = ST_OK;
    bool stops = false;   // Start waits for this one
    W pill, side, path;
    bool sideMono = false;
    std::vector<W> lines, dim;
    std::vector<Btn> btns;
    W note;
};

struct Report {
    std::vector<Row> rows;        // Python, PowerShell 7, the panel's files, this folder
    int need = 0;                 // rows that need the user; 0: no window, the panel starts
    bool canStart = false;
    W head, sub, startWhy;
    W run;                        // the Python that starts the panel
    bool runConsole = false;      // it is python.exe or py.exe, not pythonw.exe
    W profile;                    // the user's own folder, written out of what "Open as text" says
};

// ---------------------------------------------------------------- small helpers
inline W Lower(W s) { for (auto& c : s) if (c >= L'A' && c <= L'Z') c = wchar_t(c - L'A' + L'a'); return s; }
inline bool EndsWith(const W& s, const W& e) { return s.size() >= e.size() && s.compare(s.size() - e.size(), e.size(), e) == 0; }
inline W Upper(W s) { for (auto& c : s) if (c >= L'a' && c <= L'z') c = wchar_t(c - L'a' + L'A'); return s; }
inline W Num(int n) { return std::to_wstring(n); }
inline W DirOf(const W& p) { size_t k = p.find_last_of(L"\\/"); return k == W::npos ? W() : p.substr(0, k); }

// "3.13.9" -> 3, 13, 9. Digits and dots from the start; what follows a number's end is not read, and more says
// whether anything does - "3.15.0a2" is no finished release.
inline bool ParseVer(const W& s, int& maj, int& min, int& pat, bool* more = nullptr) {
    int v[3] = {-1, -1, -1}, k = 0;
    size_t i = 0;
    while (k < 3 && i < s.size() && s[i] >= L'0' && s[i] <= L'9') {
        int n = 0, d = 0;
        while (i < s.size() && s[i] >= L'0' && s[i] <= L'9' && d < 6) { n = n * 10 + (s[i] - L'0'); i++; d++; }
        v[k++] = n;
        if (i < s.size() && s[i] == L'.') i++; else break;
    }
    if (k < 2) return false;
    maj = v[0]; min = v[1]; pat = v[2];
    if (more) *more = i < s.size();
    return true;
}

// Windows' Store shortcuts live here: python.exe in it, with no Python registered, is the shortcut and not Python.
inline bool InWindowsApps(const W& p) { return Lower(p).find(L"\\microsoft\\windowsapps\\") != W::npos; }

// The user's own folder out of a path: nothing shown or written names the user.
inline W Scrub(const W& p, const W& profile) {
    if (profile.empty() || p.size() < profile.size()) return p;
    if (Lower(p.substr(0, profile.size())) != Lower(profile)) return p;
    if (p.size() > profile.size() && p[profile.size()] != L'\\' && p[profile.size()] != L'/') return p;
    return L"%USERPROFILE%" + p.substr(profile.size());
}

// python-winget.txt names the package: taken only in the shape Python.Python.3.<digits>, else the default.
inline W WingetId(const W& text) {
    W t = text;
    while (!t.empty() && (t.back() == L' ' || t.back() == L'\t' || t.back() == L'\r' || t.back() == L'\n')) t.pop_back();
    const W head = L"Python.Python.3.";
    if (t.size() <= head.size() || t.size() > head.size() + 2 || t.compare(0, head.size(), head) != 0) return WINGET_DEFAULT;
    for (size_t i = head.size(); i < t.size(); i++) if (t[i] < L'0' || t[i] > L'9') return WINGET_DEFAULT;
    return t;
}
inline W WingetArgs(const W& id) { return L"install -e --id " + id + L" --source winget --scope user"; }

// A manifest path the panel runs on: its scripts and its default settings - not the documents, not the launcher's sources.
inline bool FileNeeded(const W& rel) {
    W s = Lower(rel);
    if (s.compare(0, 13, L"launcher-src/") == 0 || s.compare(0, 13, L"launcher-src\\") == 0) return false;
    return EndsWith(s, L".py") || EndsWith(s, L".ps1") || EndsWith(s, L".json");
}

// ---------------------------------------------------------------- Python
struct PyPick {
    bool found = false, tooOld = false, store = false, console = false, byRegistry = false;
    W run, version, oldVersion, oldPath;
    int bits = 0;
};

inline PyPick PickPython(const Facts& f) {
    PyPick p;
    int bestKey = -1, oldKey = -1;
    std::vector<W> oldDirs;
    for (const PyReg& r : f.pyReg) {
        int maj = 0, min = 0, pat = -1;
        bool pre = false;
        if (ParseVer(r.version, maj, min, pat, &pre)) {} else { pre = false; if (!ParseVer(r.sysVersion, maj, min, pat) && !ParseVer(r.tag, maj, min, pat)) continue; }
        W path = r.windowedThere ? r.windowed : (r.exeThere ? r.exe : W());
        if (path.empty()) continue;                       // an entry whose files are gone
        int bits = Lower(r.arch).find(L"32") != W::npos || EndsWith(r.tag, L"-32") ? 32 : 64;
        W ver = !r.version.empty() ? r.version : (!r.sysVersion.empty() ? r.sysVersion : r.tag);
        // of several: a finished release first, then 64-bit, then the newest (v3.98 Beta patch59, item 5: no top minor -
        // the panel's Python is no longer the converter's, which runs on its own). One not finished starts the panel and
        // is taken only when there is no finished one (patch31's review kept: a 32-bit 3.14 never above a 64-bit 3.16).
        int key = (pre ? 0 : 2000000) + (bits == 64 ? 1000000 : 0) + min * 1000 + (pat < 0 ? 0 : pat);
        if (maj == 3 && min >= PY_FLOOR_MINOR) {
            if (key > bestKey) { bestKey = key; p.found = true; p.byRegistry = true; p.run = path; p.console = !r.windowedThere; p.version = ver; p.bits = bits; }
        } else {
            oldDirs.push_back(Lower(DirOf(path)));
            int ok = maj * 1000000 + min * 1000 + (pat < 0 ? 0 : pat);
            if (ok > oldKey) { oldKey = ok; p.oldVersion = ver; p.oldPath = path; p.bits = p.found ? p.bits : bits; }
        }
    }
    if (p.found) return p;
    // On PATH, with its version not read: the panel itself says when it is too old. Not the Store's shortcut; not a
    // name that only starts one of the registered Pythons found too old above.
    const W* names[3] = {&f.pathPythonw, &f.pathPy, &f.pathPython};
    for (int i = 0; i < 3; i++) {
        const W& c = *names[i];
        if (c.empty()) continue;
        if (InWindowsApps(c)) { p.store = true; continue; }
        if (!oldDirs.empty() && i == 1) continue;                               // py.exe starts the registered ones
        bool old = false;
        for (const W& d : oldDirs) if (d == Lower(DirOf(c))) old = true;
        if (old) continue;
        p.found = true; p.run = c; p.console = i != 0; p.bits = 0;
        return p;
    }
    p.tooOld = oldKey >= 0;
    return p;
}

// An Install pressed in this window, and its row still missing: said on the row, with winget's own log folder - its
// window closes as it ends, so a failure's words were not read (patch29's review). THE EXE WATCHES NO PROCESS for it
// (v3.98 Beta patch31): winget is opened as a page is, and what became of it is read from the PC as everything else
// is - the row found, or not. A row that reads Found says nothing.
inline void WingetPressed(const Facts& f, int row, const W& what, Row& r) {
    if (!((f.wingetRan >> row) & 1)) return;
    r.lines.push_back(L"Install was pressed here and " + what + L" is still not found. If winget's window has closed, it did not install it"
                      + (f.wingetLogs.empty() ? W(L".") : W(L": what it said is in winget's own log.")));
    if (!f.wingetLogs.empty()) { Btn o; o.label = L"Open winget's logs"; o.act = A_FOLDER; o.arg = f.wingetLogs; r.btns.push_back(o); }
}

// ---------------------------------------------------------------- the four checks
inline Report Judge(const Facts& f) {
    Report rep;
    const W id = WingetId(f.wingetText);
    const W pyName = L"Python " + id.substr(14);                // "Python 3.13"
    const W floor = L"3." + Num(PY_FLOOR_MINOR);

    // ---- Python
    PyPick py = PickPython(f);
    Row a;
    a.title = L"Python";
    if (py.found) {
        a.pill = L"Found";
        a.side = py.byRegistry ? py.version + (py.bits ? L" · " + Num(py.bits) + L"-bit" : W()) : W(L"on PATH");
        a.path = Scrub(py.run, f.profile);
        a.dim.push_back(py.byRegistry ? L"Found by its registry entry: it does not need to be on PATH."
                                      : L"Found on PATH. Its version is not read here: the panel says so itself when it is older than " + floor + L".");
        rep.run = py.run; rep.runConsole = py.console;
    } else {
        a.stops = true;
        if (py.tooOld) {
            a.st = ST_WARN; a.pill = L"Too old";
            a.side = py.oldVersion + (py.bits ? L" · " + Num(py.bits) + L"-bit" : W());
            a.path = Scrub(py.oldPath, f.profile);
            a.lines.push_back(L"The panel needs Python " + floor + L" or later. Your Python " + py.oldVersion
                              + L" stays as it is: a newer one installs beside it, and the panel uses the newest it finds.");
        } else {
            a.st = ST_BAD; a.pill = L"Missing";
            a.side = L"needs " + floor + L" or later";
            a.lines.push_back(L"The panel is a Python program: nothing starts without it.");
            a.dim.push_back(W(L"Looked in Python's own registry entries, and on PATH for pythonw, py and python. ")
                            + (py.store ? L"Found only Windows' Store shortcut, which is not Python." : L"Found none."));
        }
        if (f.winget) {
            Btn b; b.label = L"Install " + pyName; b.act = A_WINGET; b.arg = WingetArgs(id); b.file = f.wingetPath; b.go = true; b.row = 0;
            a.btns.push_back(b);
        }
        Btn u; u.label = L"Open python.org"; u.act = A_URL; u.arg = URL_PYTHON; u.link = true;
        a.btns.push_back(u);
        if (!f.winget) {                 // no winget: Microsoft's two pages for it, beside python.org's - links, and nothing run
            Btn s; s.label = L"App Installer in the Microsoft Store"; s.act = A_URL; s.arg = URL_APPINSTALLER; s.link = true;
            Btn w; w.label = L"Microsoft: install winget"; w.act = A_URL; w.arg = URL_WINGET; w.link = true;
            a.btns.push_back(s); a.btns.push_back(w);
        }
        WingetPressed(f, 0, L"Python", a);
        a.note = f.winget
            ? L"Install starts winget, Windows' own installer, in its own window. It fetches Python from python.org and checks the file "
              L"against the SHA-256 in its package record. For this user alone: no administrator rights. When it has finished, press Check again."
            : L"This PC has no winget, so python.org's installer is the way. Or get winget, Windows' own installer: it is part of App "
              L"Installer, in the Microsoft Store, and Microsoft's page says how on a PC without the Store. Then press Check again: "
              L"Install is offered here once winget is found.";
    }
    rep.rows.push_back(a);

    // ---- PowerShell 7: it stops no start, only the servers
    Row b;
    b.title = L"PowerShell 7";
    // the panel's own copy is the one the panel runs, so it is the one shown; then one installed in Windows
    const bool own = !f.pwshOwn.empty();
    W pw = own ? f.pwshOwn : (!f.pwshUsual.empty() ? f.pwshUsual : (!f.pwshApp.empty() ? f.pwshApp : f.pwshPath));
    if (!pw.empty()) {
        int maj = 0, min = 0, pat = -1;
        const W ver = own ? f.pwshOwnVersion : f.pwshVersion;
        b.pill = L"Found";
        b.side = ParseVer(ver, maj, min, pat) && maj >= 7 ? ver : W();
        if (own) b.side += (b.side.empty() ? L"" : L" · ") + W(L"the panel's own copy");
        b.path = Scrub(pw, f.profile);
    } else {
        b.st = ST_BAD; b.pill = L"Missing"; b.side = L"pwsh.exe";
        b.lines.push_back(L"Every server launch runs it. Windows PowerShell 5.1, which Windows comes with, is not PowerShell 7.");
        if (f.winget) {                  // by winget, as Python is: Microsoft's own package, in winget's own window
            Btn i; i.label = L"Install PowerShell 7"; i.act = A_WINGET; i.arg = WINGET_PWSH; i.file = f.wingetPath; i.go = true; i.row = 1;
            b.btns.push_back(i);
        }
        Btn u; u.label = L"Latest release on GitHub"; u.act = A_URL; u.arg = URL_PWSH; u.link = true;
        b.btns.push_back(u);
        WingetPressed(f, 1, L"PowerShell 7", b);
        const W own = py.found
            ? L"the panel installs its own copy: when the panel starts, its Start-up checks open with Install - Microsoft's own zip from "
              L"GitHub, checked against its published SHA-256, unpacked into this folder. No administrator rights."
            : L"the panel installs its own copy once Python is here: Microsoft's own zip from GitHub, checked against its published "
              L"SHA-256, unpacked into this folder. No administrator rights.";
        b.note = f.winget
            ? L"Install starts winget, Windows' own installer, in its own window: Microsoft's package, for this user. When it has "
              L"finished, press Check again. Or leave it - " + own
            : W(1, wchar_t(own[0] - L'a' + L'A')) + own.substr(1);
    }
    rep.rows.push_back(b);

    // ---- the panel's files
    Row c;
    c.title = L"The panel's files";
    int needed = 0, there = 0;
    std::vector<W> gone;
    if (f.manifestThere) {
        for (size_t i = 0; i < f.files.size(); i++) {
            if (!FileNeeded(f.files[i])) continue;
            needed++;
            if (i < f.fileThere.size() && f.fileThere[i]) there++; else gone.push_back(f.files[i]);
        }
    }
    if (!f.manifestThere || !needed) {                          // a source copy: the panel's own file alone
        needed = 1; there = f.panelThere ? 1 : 0; gone.clear();
        if (!f.panelThere) gone.push_back(PANEL_FILE);
    }
    c.side = Num(there) + L" of " + Num(needed) + L" beside PandorumLLM.exe";
    if (gone.empty()) {
        c.pill = L"Found";
    } else {
        c.st = ST_BAD; c.pill = Num(int(gone.size())) + L" missing";
        c.stops = !f.panelThere;
        W names;
        for (size_t i = 0; i < gone.size() && i < 4; i++) names += (i ? (i + 1 == gone.size() ? L" and " : L", ") : L"") + gone[i];
        if (gone.size() > 4) names += L" and " + Num(int(gone.size()) - 4) + L" more";
        c.lines.push_back(names + (gone.size() == 1 ? L" is not here. " : L" are not here. ")
                          + L"An antivirus may have moved " + (gone.size() == 1 ? L"it: restore it" : L"them: restore them")
                          + L", or unzip the release again over this folder. Your settings are kept.");
        Btn o; o.label = L"Open this folder"; o.act = A_FOLDER; o.arg = f.folder;
        Btn u; u.label = L"PandorumLLM's release page"; u.act = A_URL; u.arg = URL_PANEL; u.link = true;
        c.btns.push_back(o); c.btns.push_back(u);
    }
    rep.rows.push_back(c);

    // ---- this folder
    Row d;
    d.title = L"This folder";
    d.side = Scrub(f.folder, f.profile); d.sideMono = true;
    if (f.writable) {
        d.pill = L"Writable";
    } else {
        // it warns and stops no start: Windows judges each program, and what it refuses this exe - Controlled folder
        // access - it may allow Python. The panel says so itself when it cannot write.
        d.st = ST_WARN; d.pill = L"Not writable";
        d.lines.push_back(L"Windows did not let this check write here: a folder under Program Files, a read-only folder, or Windows "
                          L"Security's Controlled folder access. The panel keeps its settings and logs in this folder; if it cannot "
                          L"write here either, move the folder somewhere you can write.");
        Btn o; o.label = L"Open this folder"; o.act = A_FOLDER; o.arg = f.folder;
        d.btns.push_back(o);
    }
    rep.rows.push_back(d);

    // ---- the words over and under them
    rep.profile = f.profile;
    int stops = 0;
    std::vector<W> stopNames;
    const wchar_t* const names[4] = {L"Python", L"PowerShell 7", L"the panel's files", L"this folder"};
    for (size_t i = 0; i < rep.rows.size(); i++) {
        if (rep.rows[i].st != ST_OK) rep.need++;
        if (rep.rows[i].stops) { stops++; stopNames.push_back(names[i]); }
    }
    rep.canStart = stops == 0;
    const W count = Num(rep.need) + L" of 4 checks " + (rep.need == 1 ? L"needs" : L"need") + L" you. ";
    if (stops) {
        rep.head = L"PandorumLLM cannot start yet";
        rep.sub = count + L"Nothing is downloaded or installed until you press its button.";
        rep.startWhy = L"Start needs ";
        for (size_t i = 0; i < stopNames.size(); i++)
            rep.startWhy += (i ? (i + 1 == stopNames.size() ? L" and " : L", ") : L"") + stopNames[i];
    } else if (rep.need == 1 && rep.rows[1].st != ST_OK) {
        rep.head = L"Ready to start. The servers still need PowerShell 7";
        rep.sub = count + L"The panel starts without it; no server can launch until it is installed.";
    } else if (rep.need) {
        rep.head = L"Ready to start, with something to look at";
        rep.sub = count + L"The panel starts, and says at its start what it finds missing itself.";
    } else {
        rep.head = L"Ready to start";
        rep.sub = L"All four checks are found.";
    }
    return rep;
}

// The same list as text - "Open as text", and what the gate reads. Plain characters only.
inline W AsText(const Report& rep) {
    W t = L"PandorumLLM - start-up checks\r\n\r\n";
    for (const Row& r : rep.rows) {
        W title = r.title;
        while (title.size() < 18) title += L' ';
        W side = r.side;
        for (auto& ch : side) if (ch == 0x00b7) ch = L',';
        t += W(r.st == ST_OK ? L" [OK] " : (r.st == ST_WARN ? L" [!]  " : L" [X]  ")) + title + L" " + Lower(r.pill)
             + (side.empty() ? W() : L"   " + side) + L"\r\n";
        if (!r.path.empty()) t += L"        " + r.path + L"\r\n";
        for (const W& l : r.lines) t += L"        " + l + L"\r\n";
        for (const Btn& b : r.btns)
            t += L"        " + b.label + L":  " + (b.act == A_WINGET ? L"winget " + b.arg : (b.act == A_FOLDER ? Scrub(b.arg, rep.profile) : b.arg)) + L"\r\n";
    }
    t += L"\r\n" + rep.head + L". " + (rep.startWhy.empty() ? W() : rep.startWhy + L". ") + L"Nothing was installed or changed.\r\n";
    return t;
}

// ---------------------------------------------------------------- the window, as a list of things to draw
enum Font { F_HEAD, F_TITLE, F_TEXT, F_DIM, F_PILL, F_MONO, F_BTN, F_COUNT };
const int FONT_PX[F_COUNT] = {20, 14, 14, 13, 11, 12, 14};          // at 100 %: the page's h1, .tsect, body, .hint, .mandy, .path, button
const int FONT_WEIGHT[F_COUNT] = {700, 700, 400, 400, 700, 400, 600};
const bool FONT_MONO[F_COUNT] = {false, false, false, false, false, true, false};

const int WIN_W = 780, PAD = 24, CARD_PAD = 16, BTN_H = 32, BTN_MIN_W = 64, BTN_PAD = 10;   // at 100 %

struct Meas {                                   // Windows' own measure in the exe; a stand-in in the gate's harness
    std::function<int(int font, const W& text)> width;
    std::function<int(int font)> height;
};

enum Kind { K_BOX, K_TEXT, K_BUTTON };
struct Item {
    Kind kind = K_BOX;
    int x = 0, y = 0, w = 0, h = 0;
    unsigned fill = C_NONE, edge = C_NONE, color = C_TXT;
    int radius = 0, font = F_TEXT;
    W text;
    int btn = -1;        // K_BUTTON: which of Layout::btns
    int tw = 0;          // K_BUTTON: its label's width
    int parent = -1;     // the box it lies in; -1: the window
};
struct Layout {
    int w = 0, h = 0, dpi = 96;
    std::vector<Item> items;
    std::vector<Btn> btns;
};

inline int Px(int n, int dpi) { return (n * dpi + 48) / 96; }

// One colour over another, so many percent of the first.
inline unsigned Mix(unsigned a, unsigned b, int percent) {
    unsigned out = 0;
    for (int sh = 16; sh >= 0; sh -= 8) {
        const int x = int((a >> sh) & 255), y = int((b >> sh) & 255);
        out |= unsigned((x * percent + y * (100 - percent) + 50) / 100) << sh;
    }
    return out;
}

// A button is its words alone, as the page's are. What it lies on; its words' colour, at rest and lit - under the
// pointer or with the focus; and how strong its glow is, in percent: a link's shows at rest too.
inline unsigned BtnUnder(const Item& it) { return it.parent < 0 ? C_BG : C_CARD; }
inline unsigned BtnColor(const Btn& b, bool lit, unsigned under) {
    if (!b.on) return Mix(C_TXT, under, OFF_PERCENT);
    if (b.link) return lit ? C_LINK_LIT : C_LINK;
    if (b.go) return C_ACC;
    return lit ? C_LIT : C_TXT;
}
inline int BtnGlow(const Btn& b, bool lit) { return !b.on ? 0 : (lit ? 100 : (b.link ? 45 : 0)); }

// Words wrapped to a width; a word wider than the line - a long path - is cut where it fills it.
inline std::vector<W> Wrap(const W& text, int font, int maxw, const Meas& m) {
    std::vector<W> out;
    W line;
    size_t i = 0;
    while (i <= text.size()) {
        size_t j = text.find(L' ', i);
        if (j == W::npos) j = text.size();
        W word = text.substr(i, j - i);
        i = j + 1;
        if (word.empty()) continue;
        W tryLine = line.empty() ? word : line + L" " + word;
        if (m.width(font, tryLine) <= maxw) { line = tryLine; continue; }
        if (!line.empty()) { out.push_back(line); line.clear(); }
        while (m.width(font, word) > maxw && word.size() > 1) {
            size_t n = word.size() - 1;
            while (n > 1 && m.width(font, word.substr(0, n)) > maxw) n--;
            out.push_back(word.substr(0, n));
            word = word.substr(n);
        }
        line = word;
    }
    if (!line.empty()) out.push_back(line);
    return out;
}

inline Layout MakeLayout(const Report& rep, int dpi, const Meas& m) {
    Layout L;
    L.dpi = dpi;
    L.w = Px(WIN_W, dpi);
    auto px = [dpi](int n) { return Px(n, dpi); };
    auto box = [&L](int parent, int x, int y, int w, int h, unsigned fill, unsigned edge, int radius) {
        Item it; it.kind = K_BOX; it.parent = parent; it.x = x; it.y = y; it.w = w; it.h = h; it.fill = fill; it.edge = edge; it.radius = radius;
        L.items.push_back(it);
        return int(L.items.size()) - 1;
    };
    auto text = [&L, &m](int parent, int x, int y, int font, unsigned color, const W& s) {
        Item it; it.kind = K_TEXT; it.parent = parent; it.x = x; it.y = y; it.w = m.width(font, s); it.h = m.height(font);
        it.font = font; it.color = color; it.text = s;
        L.items.push_back(it);
        return int(L.items.size()) - 1;
    };
    auto para = [&](int parent, int x, int y, int maxw, int font, unsigned color, const W& s) {      // returns the y under it
        for (const W& ln : Wrap(s, font, maxw, m)) { text(parent, x, y, font, color, ln); y += m.height(font) + px(2); }
        return y;
    };
    auto btnW = [&](const Btn& b) { int w = m.width(F_BTN, b.label) + 2 * px(BTN_PAD); return w < px(BTN_MIN_W) ? px(BTN_MIN_W) : w; };
    auto button = [&](int parent, int x, int y, const Btn& b) {
        Item it; it.kind = K_BUTTON; it.parent = parent; it.x = x; it.y = y; it.w = btnW(b); it.h = px(BTN_H);
        it.font = F_BTN; it.text = b.label; it.tw = m.width(F_BTN, b.label); it.btn = int(L.btns.size());
        it.color = BtnColor(b, false, BtnUnder(it));
        L.btns.push_back(b);
        L.items.push_back(it);
        return it.w;
    };

    const int left = px(PAD), wide = L.w - 2 * px(PAD);
    int y = px(22);
    y = para(-1, left, y, wide, F_HEAD, C_TXT, rep.head) + px(4);
    y = para(-1, left, y, wide, F_TEXT, C_DIM, rep.sub) + px(14);

    for (const Row& r : rep.rows) {
        const int card = box(-1, left, y, wide, 0, C_CARD, C_NONE, px(12));
        const int ix = left + px(CARD_PAD), iw = wide - 2 * px(CARD_PAD);
        int yy = y + px(14);
        // its strip, as a section's on the page: a stripe in its state's colour, its name in capitals, its state as a
        // pill, and what was found at the strip's right where it fits
        const W title = Upper(r.title), pillText = Upper(r.pill);
        const int th = m.height(F_TITLE), ph = m.height(F_PILL) + px(4);
        const int lineH = th > ph ? th : ph, stripH = lineH + 2 * px(9);
        const int strip = box(card, ix, yy, iw, stripH, C_STRIP, C_NONE, px(4));
        box(strip, ix, yy, px(3), stripH, r.st == ST_OK ? C_ACC : (r.st == ST_WARN ? C_WARN : C_ERR), C_NONE, 0);
        const int tx = ix + px(3) + px(13), ty = yy + px(9);
        const int tw = m.width(F_TITLE, title);
        text(strip, tx, ty + (lineH - th) / 2, F_TITLE, C_TXT, title);
        const int pw = m.width(F_PILL, pillText) + px(14);
        const int pill = box(strip, tx + tw + px(10), ty + (lineH - ph) / 2, pw, ph,
                             r.st == ST_OK ? C_OK_BG : (r.st == ST_WARN ? C_WARN_BG : C_ERR_BG), C_NONE, px(5));
        text(pill, tx + tw + px(10) + px(7), ty + (lineH - ph) / 2 + px(2), F_PILL,
             r.st == ST_OK ? C_OK : (r.st == ST_WARN ? C_WARN : C_ERR_TXT), pillText);
        const int sideFont = r.sideMono ? F_MONO : F_DIM;
        const int used = px(3) + px(13) + tw + px(10) + pw + px(14) + px(13);
        bool sideUnder = false;
        if (!r.side.empty()) {
            const int sw = m.width(sideFont, r.side);
            if (used + sw <= iw) text(strip, ix + iw - px(13) - sw, ty + (lineH - m.height(sideFont)) / 2, sideFont, C_DIM, r.side);
            else sideUnder = true;
        }
        yy += stripH + px(8);
        if (sideUnder) yy = para(card, ix, yy, iw, sideFont, C_DIM, r.side) + px(4);
        if (!r.path.empty()) yy = para(card, ix, yy, iw, F_MONO, C_ACC, r.path) + px(4);
        for (const W& ln : r.lines) yy = para(card, ix, yy, iw, F_TEXT, C_TXT, ln) + px(4);
        for (const W& ln : r.dim) yy = para(card, ix, yy, iw, F_DIM, C_DIM, ln) + px(4);
        if (!r.btns.empty()) {
            int x = ix;
            yy += px(4);
            for (const Btn& b : r.btns) {
                const int w = btnW(b);
                if (x > ix && x + w > ix + iw) { x = ix; yy += px(BTN_H) + px(8); }
                button(card, x, yy, b);
                x += w + px(10);
            }
            yy += px(BTN_H) + px(8);
        }
        if (!r.note.empty()) yy = para(card, ix, yy, iw, F_DIM, C_DIM, r.note) + px(4);
        yy += px(10);
        L.items[card].h = yy - y;
        y = yy + px(12);
    }

    // under them: Check again, Open as text - and Start, with why it waits
    y += px(2);
    box(-1, 0, y, L.w, px(1), C_EDGE, C_NONE, 0);
    y += px(15);
    Btn again; again.label = L"Check again"; again.act = A_CHECK;
    Btn astext; astext.label = L"Open as text"; astext.act = A_TEXT;
    Btn start; start.label = L"Start PandorumLLM"; start.act = A_START; start.on = rep.canStart; start.go = rep.canStart;
    int x = left;
    x += button(-1, x, y, again) + px(10);
    x += button(-1, x, y, astext) + px(10);
    const int sw = btnW(start), sx = left + wide - sw;
    if (!rep.startWhy.empty()) {
        const int ww = m.width(F_DIM, rep.startWhy);
        if (x + ww + px(12) <= sx) {
            text(-1, sx - px(12) - ww, y + (px(BTN_H) - m.height(F_DIM)) / 2, F_DIM, C_WARN, rep.startWhy);
            button(-1, sx, y, start);
        } else {                                               // no room beside the buttons: on its own line, Start under it
            y += px(BTN_H) + px(10);
            y = para(-1, left, y, wide, F_DIM, C_WARN, rep.startWhy) + px(6);
            button(-1, sx, y, start);
        }
    } else {
        button(-1, sx, y, start);
    }
    L.h = y + px(BTN_H) + px(18);
    return L;
}

}  // namespace plc
#endif
