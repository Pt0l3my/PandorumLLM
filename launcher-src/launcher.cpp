// ================================================================
//  PandorumLLM.exe - native launcher
//  Checks what the panel needs - Python, PowerShell 7, its files, a folder
//  it can write - and with all four found starts fleet-panel.py, waits for
//  the port it writes, and opens the browser there. With one missing it
//  shows them first, each in its own field (v3.98 Beta patch29).
//    launcher-core.hpp   the rules and the window's layout; no Windows in it
//    launcher-win.cpp    asks the PC, draws the window, does what a button says
//    launcher.cpp        this file: the entry
//  Port logic lives in fleet-panel.py; this exe just starts it and finds
//  where it landed. No elevation: the panel binds high ports and writes
//  only inside its own folder. --serve starts it without the browser.
// ================================================================
#include "launcher-win.hpp"
#include <shellapi.h>
#include <string>
#include <cstdio>

// The panel writes the port it settled on into panel-port.txt. Reading that file is
// how the .bat finds it too. This used to open sockets and probe five candidate ports
// instead - which works, but a small unsigned launcher doing port scans reads to an
// antivirus classifier as network reconnaissance. There is nothing here a text editor
// could not do now: read a file, start a program, open a browser.
static int ReadPortFile(const std::wstring& dir) {
    std::wstring path = dir + L"\\panel-port.txt";
    FILE* f = _wfopen(path.c_str(), L"rb");
    if (!f) return 0;
    char buf[32]; ZeroMemory(buf, sizeof(buf));
    size_t n = fread(buf, 1, sizeof(buf) - 1, f);
    fclose(f);
    if (!n) return 0;
    int port = atoi(buf);
    return (port > 0 && port < 65536) ? port : 0;
}

static std::wstring ExeDir() {
    wchar_t p[MAX_PATH]; GetModuleFileNameW(NULL, p, MAX_PATH);
    std::wstring s(p);
    size_t k = s.find_last_of(L"\\/");
    return (k == std::wstring::npos) ? s : s.substr(0, k);
}

int WINAPI wWinMain(HINSTANCE inst, HINSTANCE, PWSTR cmdline, int) {
    const std::wstring dir = ExeDir();

    // The four checks, by reading: the registry, PATH and the folder. All found: no
    // window, the panel starts at once. Otherwise the window - and nothing starts
    // unless its Start is pressed.
    const plc::Facts facts = plw::ReadPc(dir);
    plc::Report rep = plc::Judge(facts);
    if (rep.need) {
        const int pressed = plw::ShowChecks(inst, dir, rep, facts.writable);
        if (pressed < 0)                    // Windows did not make the window: the same list, in its own box
            MessageBoxW(NULL, plc::AsText(rep).c_str(), L"PandorumLLM", rep.canStart ? MB_ICONWARNING : MB_ICONERROR);
        else if (!pressed) return 0;
    }
    if (!rep.canStart) return 1;

    // Start the panel directly. This used to relaunch the exe as administrator with
    // ShellExecuteExW("runas") and SW_HIDE - but the panel needs no administrator
    // rights (it binds high ports and writes only inside its own folder, and the
    // manifest has always said asInvoker), so the elevation was a leftover from an
    // older design. It also happened to be the most malware-shaped thing in this
    // binary: a program that silently relaunches itself elevated and hidden is what
    // droppers do, and Defender's ML classifier read it that way. One less UAC prompt
    // as well.
    if (!plw::StartPanel(dir, rep.run, rep.runConsole)) {
        MessageBoxW(NULL, L"Failed to start the panel process.", L"PandorumLLM", MB_ICONERROR);
        return 1;
    }
    if (cmdline && wcsstr(cmdline, L"--serve")) return 0;

    Sleep(300);                             // python is usually up within a second
    int found = 0;
    for (int i = 0; i < 80 && !found; i++) {   // ~24 s ceiling, same as before
        found = ReadPortFile(dir);
        if (!found) Sleep(i < 12 ? 200 : 400);
    }
    if (found) {
        Sleep(250);
        wchar_t url[64];
        wsprintfW(url, L"http://localhost:%d/", found);
        ShellExecuteW(NULL, L"open", url, NULL, NULL, SW_SHOWNORMAL);
    } else {
        MessageBoxW(NULL,
            L"The panel did not report a port within 24 seconds -\n"
            L"it likely failed to start.\n\n"
            L"A stuck previous PandorumLLM is detected and closed automatically\n"
            L"at startup, so check for a crash instead:\n"
            L"  logs\\STARTUP-CRASH.log  (any startup failure lands here)\n"
            L"  logs\\PORTERROR.log      (only if ports were the problem)\n"
            L"  logs\\panel.log          (normal startup log)\n"
            L"  panel-port.txt          (the port actually chosen)",
            L"PandorumLLM", MB_ICONWARNING);
    }
    return 0;
}
