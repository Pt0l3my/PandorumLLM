// ================================================================
//  launcher-standins.hpp - stand-in PCs for the launcher's checks, and
//  the text the gate reads of a report and its layout (v3.98 Beta
//  patch29). Used by launcher-check.cpp (any PC, g++) and by
//  launcher-selftest.cpp (the window's own drawing code, off screen).
//  Never part of PandorumLLM.exe.
// ================================================================
#ifndef PANDORUM_LAUNCHER_STANDINS_HPP
#define PANDORUM_LAUNCHER_STANDINS_HPP
#include <string>
#include <vector>
#include "../launcher-src/launcher-core.hpp"

namespace standin {

using plc::W;

inline const std::vector<std::string>& Names() {
    static const std::vector<std::string> n = {"ok", "both-missing", "no-pwsh", "faults", "store-only", "path-only", "old-and-py",
                                               "panel-gone", "source-copy", "profile", "winget-odd", "winget-312", "bits", "own-pwsh", "profile-fault", "newer-python",
                                               "winget-failed", "bits-set", "no-winget-pwsh", "newest-python"};
    return n;
}

inline plc::PyReg Reg(const W& ver, const W& arch, const W& dir, bool windowed = true, bool exe = true) {
    plc::PyReg r;
    r.tag = ver.substr(0, ver.find(L'.', 2)); r.version = ver; r.sysVersion = r.tag; r.arch = arch;
    r.windowed = dir + L"\\pythonw.exe"; r.exe = dir + L"\\python.exe"; r.windowedThere = windowed; r.exeThere = exe;
    return r;
}

// A PC where all four are found; each stand-in changes what it is about.
inline plc::Facts Ok() {
    plc::Facts f;
    f.pyReg.push_back(Reg(L"3.13.9", L"64bit", L"Z:\\Program Files\\Python313"));
    f.pathPythonw = L"Z:\\Program Files\\Python313\\pythonw.exe";
    f.pathPy = L"Z:\\Windows\\py.exe";
    f.pathPython = L"Z:\\Program Files\\Python313\\python.exe";
    f.pwshUsual = L"Z:\\Program Files\\PowerShell\\7\\pwsh.exe"; f.pwshPath = f.pwshUsual; f.pwshVersion = L"7.6.10";
    f.manifestThere = true;
    const wchar_t* files[] = {L"AUTHORSHIP.md", L"LICENSE", L"PandorumLLM.exe", L"README.txt", L"StartPandorumLLM.bat", L"fleet-config.default.json",
                              L"fleet-panel.py", L"launch-llm-fleet.ps1", L"launcher-src/launcher.cpp", L"launcher-template.ps1",
                              L"python-winget.txt", L"server-templates/pinned-server.ps1", L"templates/single-gpu.ps1", L"update-helper.py"};
    for (const wchar_t* x : files) { f.files.push_back(x); f.fileThere.push_back(true); }
    f.panelThere = true;
    f.folder = L"Z:\\PandorumLLM"; f.writable = true;
    f.winget = true; f.wingetPath = L"Z:\\Users\\someone\\AppData\\Local\\Microsoft\\WindowsApps\\winget.exe"; f.wingetText = L"Python.Python.3.15";
    f.profile = L"Z:\\Users\\someone";
    return f;
}

inline void NoPython(plc::Facts& f) { f.pyReg.clear(); f.pathPythonw.clear(); f.pathPy.clear(); f.pathPython.clear(); }
inline void NoPwsh(plc::Facts& f) { f.pwshOwn.clear(); f.pwshOwnVersion.clear(); f.pwshUsual.clear(); f.pwshApp.clear(); f.pwshPath.clear(); f.pwshVersion.clear(); }
inline void Gone(plc::Facts& f, const W& name) { for (size_t i = 0; i < f.files.size(); i++) if (f.files[i] == name) f.fileThere[i] = false; }

inline plc::Facts Make(const std::string& name) {
    plc::Facts f = Ok();
    const W store = L"Z:\\Users\\someone\\AppData\\Local\\Microsoft\\WindowsApps\\python.exe";
    if (name == "both-missing") { NoPython(f); f.pathPython = store; NoPwsh(f); }
    else if (name == "no-pwsh") { f.pathPythonw.clear(); f.pathPy.clear(); f.pathPython.clear(); NoPwsh(f); }      // Python in the registry alone
    else if (name == "faults") {
        NoPython(f); f.pyReg.push_back(Reg(L"3.8.10", L"64bit", L"Z:\\Python38")); f.pathPython = L"Z:\\Python38\\python.exe";
        f.pwshVersion = L"7.4.6";
        Gone(f, L"launch-llm-fleet.ps1"); Gone(f, L"update-helper.py");
        f.folder = L"Z:\\Program Files\\PandorumLLM"; f.writable = false;
    }
    else if (name == "store-only") { NoPython(f); f.pathPython = store; f.winget = false; }
    else if (name == "path-only") { NoPython(f); f.pathPythonw = L"Z:\\tools\\python-portable\\pythonw.exe"; f.pathPython = L"Z:\\tools\\python-portable\\python.exe"; }
    else if (name == "old-and-py") {
        NoPython(f); f.pyReg.push_back(Reg(L"3.9.13", L"64bit", L"Z:\\Python39"));
        f.pathPy = L"Z:\\Windows\\py.exe"; f.pathPython = L"Z:\\Python39\\python.exe"; f.pathPythonw = L"Z:\\Python39\\pythonw.exe";
    }
    else if (name == "panel-gone") { Gone(f, L"fleet-panel.py"); f.panelThere = false; }
    else if (name == "source-copy") { f.manifestThere = false; f.files.clear(); f.fileThere.clear(); }
    else if (name == "profile") {
        NoPython(f); f.pyReg.push_back(Reg(L"3.12.4", L"64bit", L"Z:\\Users\\someone\\AppData\\Local\\Programs\\Python\\Python312"));
        f.folder = L"Z:\\Users\\someone\\Documents\\Games\\Skyrim tools\\a long folder name for the panel\\PandorumLLM-v3_98-Beta";
        NoPwsh(f); f.pwshPath = L"Z:\\Users\\someone\\AppData\\Local\\Microsoft\\WindowsApps\\pwsh.exe";
    }
    else if (name == "winget-odd") { NoPython(f); f.wingetText = L"Some.Other.Package & start"; }
    else if (name == "winget-312") { NoPython(f); f.wingetText = L"Python.Python.3.12\r\n"; }
    else if (name == "own-pwsh") {            // the panel's own copy beside one installed in Windows: the panel's is the one shown
        f.pwshOwn = L"Z:\\PandorumLLM\\powershell\\7.7.0\\pwsh.exe"; f.pwshOwnVersion = L"7.7.0";
    }
    else if (name == "profile-fault") {       // the panel under the user's own folder, a file gone, the write test refused
        f.folder = L"Z:\\Users\\someone\\Documents\\PandorumLLM"; Gone(f, L"update-helper.py"); f.writable = false;
    }
    else if (name == "newer-python") {        // a newer Python not finished beside a finished 3.15 and 3.13: the finished 3.15 (v3.98 Beta patch59, item 5)
        NoPython(f);
        f.pyReg.push_back(Reg(L"3.16.0rc1", L"64bit", L"Z:\\Python316"));
        f.pyReg.push_back(Reg(L"3.15.4", L"64bit", L"Z:\\Python315"));
        f.pyReg.push_back(Reg(L"3.13.9", L"64bit", L"Z:\\Python313"));
    }
    else if (name == "newest-python") {       // a finished 3.16 beside a finished 3.15: the newest - no top minor (v3.98 Beta patch59, item 5)
        NoPython(f);
        f.pyReg.push_back(Reg(L"3.15.4", L"64bit", L"Z:\\Python315"));
        f.pyReg.push_back(Reg(L"3.16.1", L"64bit", L"Z:\\Python316"));
        f.pyReg.push_back(Reg(L"3.13.9", L"64bit", L"Z:\\Python313"));
    }
    else if (name == "winget-failed") {       // Python's Install pressed here, and Python still missing: said on its row, with winget's own logs (v3.98 Beta patch31)
        NoPython(f); f.wingetRan = 1;
        f.wingetLogs = L"Z:\\Users\\someone\\AppData\\Local\\Packages\\Microsoft.DesktopAppInstaller_8wekyb3d8bbwe\\LocalState\\DiagOutputDir";
    }
    else if (name == "bits-set") {            // a 32-bit Python beside a newer 64-bit one, both finished: 64-bit first
        NoPython(f);
        f.pyReg.push_back(Reg(L"3.14.2", L"32bit", L"Z:\\Python314-32"));
        f.pyReg.push_back(Reg(L"3.16.1", L"64bit", L"Z:\\Python316"));
    }
    else if (name == "no-winget-pwsh") {      // PowerShell 7 missing on a PC with no winget: the link and the panel's own copy, as before
        NoPwsh(f); f.winget = false; f.wingetPath.clear();
    }
    else if (name == "bits") {
        NoPython(f);
        f.pyReg.push_back(Reg(L"3.12.1", L"32bit", L"Z:\\Python312-32"));
        f.pyReg.push_back(Reg(L"3.11.9", L"64bit", L"Z:\\Python311", false, true));      // no pythonw beside it
        f.pyReg.push_back(Reg(L"3.14.0", L"64bit", L"Z:\\Gone314", false, false));       // an entry whose files are gone
    }
    return f;
}

// ---------------------------------------------------------------- what the gate reads
inline std::string Utf8(const W& s) {
    std::string o;
    for (wchar_t wc : s) {
        unsigned c = unsigned(wc);
        if (c < 0x80) o += char(c);
        else if (c < 0x800) { o += char(0xC0 | (c >> 6)); o += char(0x80 | (c & 0x3F)); }
        else { o += char(0xE0 | (c >> 12)); o += char(0x80 | ((c >> 6) & 0x3F)); o += char(0x80 | (c & 0x3F)); }
    }
    return o;
}
inline std::string Hex(unsigned c) {
    if (c == plc::C_NONE) return "-";
    char b[16];
    snprintf(b, sizeof(b), "%06x", c);
    return b;
}

inline std::string Dump(const std::string& name, const plc::Report& rep, const plc::Layout& L) {
    std::string o = "== " + name + "\tdpi=" + std::to_string(L.dpi) + "\n";
    o += "need\t" + std::to_string(rep.need) + "\ncanStart\t" + std::to_string(int(rep.canStart)) + "\nrun\t" + Utf8(rep.run)
         + "\nconsole\t" + std::to_string(int(rep.runConsole)) + "\nhead\t" + Utf8(rep.head) + "\nsub\t" + Utf8(rep.sub) + "\nwhy\t" + Utf8(rep.startWhy) + "\n";
    for (const plc::Row& r : rep.rows) {
        o += "row\t" + Utf8(r.title) + "\t" + std::to_string(int(r.st)) + "\t" + std::to_string(int(r.stops)) + "\t" + Utf8(r.pill) + "\t"
             + Utf8(r.side) + "\t" + Utf8(r.path) + "\n";
        for (const W& l : r.lines) o += "line\t" + Utf8(l) + "\n";
        for (const W& l : r.dim) o += "dim\t" + Utf8(l) + "\n";
        for (const plc::Btn& b : r.btns)
            o += "btn\t" + Utf8(b.label) + "\t" + std::to_string(int(b.act)) + "\t" + Utf8(b.arg) + "\t" + std::to_string(int(b.on)) + "\t" + std::to_string(int(b.go)) + "\t" + std::to_string(int(b.link)) + "\n";
        if (!r.note.empty()) o += "note\t" + Utf8(r.note) + "\n";
    }
    std::string t = Utf8(plc::AsText(rep));
    std::string flat;
    for (char c : t) { if (c == '\r') continue; if (c == '\n') flat += "\\n"; else flat += c; }
    o += "text\t" + flat + "\n";
    o += "layout\t" + std::to_string(L.w) + "\t" + std::to_string(L.h) + "\n";
    for (size_t i = 0; i < L.items.size(); i++) {
        const plc::Item& it = L.items[i];
        o += "item\t" + std::to_string(i) + "\t" + (it.kind == plc::K_BOX ? "box" : (it.kind == plc::K_TEXT ? "text" : "button")) + "\t"
             + std::to_string(it.x) + "\t" + std::to_string(it.y) + "\t" + std::to_string(it.w) + "\t" + std::to_string(it.h) + "\t"
             + Hex(it.fill) + "\t" + Hex(it.edge) + "\t" + Hex(it.color) + "\t" + std::to_string(it.radius) + "\t" + std::to_string(it.font) + "\t"
             + std::to_string(it.parent) + "\t" + std::to_string(it.btn) + "\t" + std::to_string(it.tw) + "\t"
             + (it.kind == plc::K_BUTTON ? std::to_string(int(L.btns[it.btn].on)) + std::to_string(int(L.btns[it.btn].go)) + std::to_string(int(L.btns[it.btn].link)) : std::string("-")) + "\t" + Utf8(it.text) + "\n";
    }
    return o;
}

}  // namespace standin
#endif
