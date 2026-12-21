// ================================================================
//  launcher-win.cpp - the Windows side of PandorumLLM.exe's start-up
//  checks (v3.98 Beta patch29; patch31): asks the PC, draws launcher-core.hpp's
//  list, and does what a button says.
//
//  Weighed against how it reads to an antivirus classifier, as everything
//  in this exe is (BUILD.md):
//   - it reads the registry and looks for files; it runs nothing to learn
//     a version, so no process is started hidden and no output is captured;
//   - it downloads nothing. A button starts winget in winget's own window,
//     opens a page in the browser, or opens a folder - all through the one
//     call that opens the browser;
//   - it watches no process: an Install that left its row missing is said
//     from the row itself, with winget's own log folder (v3.98 Beta patch31);
//   - no clipboard, no network, no elevation, no relaunch of itself.
// ================================================================
#include "launcher-win.hpp"
#include <shellapi.h>
#include <dwmapi.h>
#include <cstdio>
#include <vector>

namespace plw {

using plc::W;

// ---------------------------------------------------------------- asking the PC
static bool FileThere(const W& p) {
    if (p.empty()) return false;
    DWORD a = GetFileAttributesW(p.c_str());
    return a != INVALID_FILE_ATTRIBUTES && !(a & FILE_ATTRIBUTE_DIRECTORY);
}

// On PATH, and only there (v3.98 Beta patch31, patch30's review): with no path given Windows looks beside this exe and
// in the current folder first, so "found on PATH" could be a python.exe in the folder the exe was started from.
static W OnPath(const wchar_t* name) {
    std::vector<wchar_t> path(32768);
    const DWORD pn = GetEnvironmentVariableW(L"PATH", path.data(), DWORD(path.size()));
    if (!pn || pn >= path.size()) return W();
    wchar_t buf[MAX_PATH];
    const DWORD n = SearchPathW(path.data(), name, NULL, MAX_PATH, buf, NULL);
    return n > 0 && n < MAX_PATH ? W(buf) : W();          // longer than the buffer: not written, so not read
}

static W RegText(HKEY root, const W& key, const wchar_t* name, REGSAM view) {
    HKEY h;
    if (RegOpenKeyExW(root, key.c_str(), 0, KEY_QUERY_VALUE | view, &h) != ERROR_SUCCESS) return W();
    wchar_t buf[1024];
    DWORD n = sizeof(buf) - sizeof(wchar_t), type = 0;
    LONG rc = RegQueryValueExW(h, name, NULL, &type, (LPBYTE)buf, &n);
    RegCloseKey(h);
    if (rc != ERROR_SUCCESS || (type != REG_SZ && type != REG_EXPAND_SZ)) return W();
    buf[n / sizeof(wchar_t)] = 0;
    if (type == REG_EXPAND_SZ) {             // written with a variable in it: read as Windows reads it (v3.98 Beta patch31, patch30's review)
        wchar_t full[2048];
        const DWORD m = ExpandEnvironmentStringsW(buf, full, 2048);
        if (m > 0 && m <= 2048) return W(full);
    }
    return W(buf);
}

static std::vector<W> RegKeys(HKEY root, const W& key, REGSAM view) {
    std::vector<W> out;
    HKEY h;
    if (RegOpenKeyExW(root, key.c_str(), 0, KEY_ENUMERATE_SUB_KEYS | view, &h) != ERROR_SUCCESS) return out;
    for (DWORD i = 0; i < 64; i++) {
        wchar_t name[256];
        DWORD n = 256;
        if (RegEnumKeyExW(h, i, name, &n, NULL, NULL, NULL, NULL) != ERROR_SUCCESS) break;
        out.push_back(name);
    }
    RegCloseKey(h);
    return out;
}

static W Join(W dir, const wchar_t* name) {
    while (!dir.empty() && (dir.back() == L'\\' || dir.back() == L'/')) dir.pop_back();
    return dir.empty() ? W() : dir + L"\\" + name;
}

// Python's own registry entries (PEP 514): this user's, the PC's, and the PC's 32-bit ones.
static void ReadPython(plc::Facts& f) {
    const struct { HKEY root; REGSAM view; bool is32; } where[3] = {
        {HKEY_CURRENT_USER, 0, false}, {HKEY_LOCAL_MACHINE, KEY_WOW64_64KEY, false}, {HKEY_LOCAL_MACHINE, KEY_WOW64_32KEY, true}};
    const W base = L"Software\\Python\\PythonCore";
    for (const auto& w : where) {
        for (const W& tag : RegKeys(w.root, base, w.view)) {
            const W key = base + L"\\" + tag, ip = key + L"\\InstallPath";
            plc::PyReg r;
            r.tag = tag;
            r.version = RegText(w.root, key, L"Version", w.view);
            r.sysVersion = RegText(w.root, key, L"SysVersion", w.view);
            r.arch = RegText(w.root, key, L"SysArchitecture", w.view);
            if (r.arch.empty() && w.is32) r.arch = L"32bit";
            const W dir = RegText(w.root, ip, NULL, w.view);
            r.exe = RegText(w.root, ip, L"ExecutablePath", w.view);
            r.windowed = RegText(w.root, ip, L"WindowedExecutablePath", w.view);
            if (r.exe.empty()) r.exe = Join(dir, L"python.exe");
            if (r.windowed.empty()) r.windowed = Join(dir, L"pythonw.exe");
            r.exeThere = FileThere(r.exe);
            r.windowedThere = FileThere(r.windowed);
            f.pyReg.push_back(r);
        }
    }
    f.pathPythonw = OnPath(L"pythonw.exe");
    f.pathPy = OnPath(L"py.exe");
    f.pathPython = OnPath(L"python.exe");
}

// The panel's own copies: <folder>\powershell\<version>\pwsh.exe. The newest version's is the one the panel runs.
static void ReadOwnPwsh(plc::Facts& f, const W& dir) {
    const W root = dir + L"\\" + plc::PWSH_OWN_DIR;
    WIN32_FIND_DATAW fd;
    HANDLE h = FindFirstFileW((root + L"\\*").c_str(), &fd);
    if (h == INVALID_HANDLE_VALUE) return;
    int best = -1;
    do {
        if (!(fd.dwFileAttributes & FILE_ATTRIBUTE_DIRECTORY)) continue;
        const W name = fd.cFileName;
        int maj = 0, min = 0, pat = -1;
        bool more = false;
        if (!plc::ParseVer(name, maj, min, pat, &more) || more || pat < 0) continue;      // a version, whole: not a staging folder
        const W exe = root + L"\\" + name + L"\\pwsh.exe";
        const int key = maj * 1000000 + min * 1000 + pat;
        if (key > best && FileThere(exe)) { best = key; f.pwshOwn = exe; f.pwshOwnVersion = name; }
    } while (FindNextFileW(h, &fd));
    FindClose(h);
}

static void ReadPwsh(plc::Facts& f) {
    wchar_t buf[MAX_PATH];
    if (ExpandEnvironmentStringsW(L"%ProgramFiles%\\PowerShell\\7\\pwsh.exe", buf, MAX_PATH) && FileThere(buf)) f.pwshUsual = buf;
    const W app = RegText(HKEY_LOCAL_MACHINE, L"SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\App Paths\\pwsh.exe", NULL, KEY_WOW64_64KEY);
    if (FileThere(app)) f.pwshApp = app;
    f.pwshPath = OnPath(L"pwsh.exe");
    // its version, where the registry gives one: the newest finished 7 its installer recorded
    const W base = L"SOFTWARE\\Microsoft\\PowerShellCore\\InstalledVersions";
    int best = -1;
    for (const W& k : RegKeys(HKEY_LOCAL_MACHINE, base, KEY_WOW64_64KEY)) {
        const W v = RegText(HKEY_LOCAL_MACHINE, base + L"\\" + k, L"SemanticVersion", KEY_WOW64_64KEY);
        int maj = 0, min = 0, pat = -1;
        if (v.find(L'-') != W::npos || !plc::ParseVer(v, maj, min, pat) || maj < 7) continue;
        const int key = maj * 1000000 + min * 1000 + (pat < 0 ? 0 : pat);
        if (key > best) { best = key; f.pwshVersion = v; }
    }
}

static std::string ReadSmall(const W& path, size_t most) {
    std::string s;
    FILE* fp = _wfopen(path.c_str(), L"rb");
    if (!fp) return s;
    s.resize(most);
    s.resize(fread(&s[0], 1, most, fp));
    fclose(fp);
    return s;
}

static W Wide(const std::string& s) {
    if (s.empty()) return W();
    int n = MultiByteToWideChar(CP_UTF8, 0, s.c_str(), int(s.size()), NULL, 0);
    W w(n > 0 ? n : 0, L'\0');
    if (n > 0) MultiByteToWideChar(CP_UTF8, 0, s.c_str(), int(s.size()), &w[0], n);
    return w;
}

// The release's manifest: "<64 hex> <path>" a line. Each path is looked for beside the exe; nothing is hashed here -
// the panel checks its files against the manifest at its own start.
static void ReadFiles(plc::Facts& f, const W& dir) {
    f.panelThere = FileThere(dir + L"\\" + plc::PANEL_FILE);
    const std::string text = ReadSmall(dir + L"\\" + plc::MANIFEST_FILE, 256 * 1024);
    size_t i = 0;
    while (i < text.size()) {
        size_t j = text.find('\n', i);
        if (j == std::string::npos) j = text.size();
        std::string line = text.substr(i, j - i);
        i = j + 1;
        while (!line.empty() && (line.back() == '\r' || line.back() == ' ')) line.pop_back();
        if (line.size() < 66 || (line[64] != ' ' && line[64] != '\t')) continue;
        size_t k = 64;
        while (k < line.size() && (line[k] == ' ' || line[k] == '\t' || line[k] == '*')) k++;
        const W rel = Wide(line.substr(k));
        if (rel.empty() || rel.find(L"..") != W::npos || rel.find(L':') != W::npos) continue;
        W local = rel;
        for (auto& c : local) if (c == L'/') c = L'\\';
        f.manifestThere = true;
        f.files.push_back(rel);
        f.fileThere.push_back(FileThere(dir + L"\\" + local));
    }
}

// Can the panel write in its folder: a file made there that Windows removes as it is closed.
static bool CanWrite(const W& dir) {
    HANDLE h = CreateFileW((dir + L"\\pandorum-write-test.tmp").c_str(), GENERIC_WRITE, 0, NULL, CREATE_ALWAYS,
                           FILE_ATTRIBUTE_TEMPORARY | FILE_FLAG_DELETE_ON_CLOSE, NULL);
    if (h == INVALID_HANDLE_VALUE) return false;
    CloseHandle(h);
    return true;
}

plc::Facts ReadPc(const W& dir, int writable) {
    plc::Facts f;
    f.folder = dir;
    ReadPython(f);
    ReadOwnPwsh(f, dir);
    ReadPwsh(f);
    ReadFiles(f, dir);
    f.writable = writable < 0 ? CanWrite(dir) : writable != 0;
    // winget is Windows' own, kept among its app shortcuts: a file of that name anywhere else - beside this exe, where
    // Windows looks first - is not offered and never run
    f.wingetPath = OnPath(L"winget.exe");
    f.winget = plc::InWindowsApps(f.wingetPath);
    const std::string id = ReadSmall(dir + L"\\" + plc::WINGET_FILE, 64);
    f.wingetText = Wide(id.substr(0, id.find('\n')));
    wchar_t logs[MAX_PATH];
    const DWORD ln = ExpandEnvironmentStringsW(plc::WINGET_LOGS, logs, MAX_PATH);
    if (ln > 0 && ln <= MAX_PATH) {
        const DWORD la = GetFileAttributesW(logs);
        if (la != INVALID_FILE_ATTRIBUTES && (la & FILE_ATTRIBUTE_DIRECTORY)) f.wingetLogs = logs;
    }
    wchar_t prof[MAX_PATH];
    DWORD n = GetEnvironmentVariableW(L"USERPROFILE", prof, MAX_PATH);
    if (n > 0 && n < MAX_PATH) f.profile = prof;
    return f;
}

bool StartPanel(const W& dir, const W& python, bool console) {
    DeleteFileW((dir + L"\\panel-port.txt").c_str());   // never trust a stale one
    W cmd = L"\"" + python + L"\" \"" + dir + L"\\" + plc::PANEL_FILE + L"\"";
    STARTUPINFOW si; ZeroMemory(&si, sizeof(si)); si.cb = sizeof(si);
    PROCESS_INFORMATION pi; ZeroMemory(&pi, sizeof(pi));
    // pythonw.exe has no console window at all, so the panel is started with ordinary
    // creation flags. Asking for CREATE_NO_WINDOW means telling Windows to hide a
    // process, which is a thing worth avoiding in an unsigned binary: it is left to
    // a Python that has no pythonw.exe beside it.
    DWORD flags = 0;
    if (console)
        flags = CREATE_NO_WINDOW;      // only the console builds need hiding
    if (!CreateProcessW(NULL, &cmd[0], NULL, NULL, FALSE, flags, NULL, dir.c_str(), &si, &pi)) return false;
    CloseHandle(pi.hThread); CloseHandle(pi.hProcess);
    return true;
}

// ---------------------------------------------------------------- the drawing
static COLORREF Ref(unsigned c) { return RGB((c >> 16) & 255, (c >> 8) & 255, c & 255); }

void MakeFonts(Fonts& fonts, int dpi) {
    for (int i = 0; i < plc::F_COUNT; i++)
        fonts.f[i] = CreateFontW(-plc::Px(plc::FONT_PX[i], dpi), 0, 0, 0, plc::FONT_WEIGHT[i], FALSE, FALSE, FALSE, DEFAULT_CHARSET,
                                 OUT_DEFAULT_PRECIS, CLIP_DEFAULT_PRECIS, CLEARTYPE_QUALITY, DEFAULT_PITCH,
                                 plc::FONT_MONO[i] ? L"Consolas" : L"Segoe UI");
}

void FreeFonts(Fonts& fonts) {
    for (int i = 0; i < plc::F_COUNT; i++) { if (fonts.f[i]) DeleteObject(fonts.f[i]); fonts.f[i] = NULL; }
}

plc::Meas Measure(HDC dc, const Fonts& fonts) {
    plc::Meas m;
    m.width = [dc, &fonts](int font, const W& s) {
        HGDIOBJ old = SelectObject(dc, fonts.f[font]);
        SIZE sz = {0, 0};
        GetTextExtentPoint32W(dc, s.c_str(), int(s.size()), &sz);
        SelectObject(dc, old);
        return int(sz.cx);
    };
    m.height = [dc, &fonts](int font) {
        HGDIOBJ old = SelectObject(dc, fonts.f[font]);
        TEXTMETRICW tm; ZeroMemory(&tm, sizeof(tm));
        GetTextMetricsW(dc, &tm);
        SelectObject(dc, old);
        return int(tm.tmHeight);
    };
    return m;
}

static void Box(HDC dc, int x, int y, int w, int h, unsigned fill, unsigned edge, int radius) {
    HBRUSH br = CreateSolidBrush(Ref(fill));
    if (radius <= 0) {
        RECT rc = {x, y, x + w, y + h};
        FillRect(dc, &rc, br);
    } else {
        HPEN pen = CreatePen(PS_SOLID, 1, Ref(edge == plc::C_NONE ? fill : edge));
        HGDIOBJ ob = SelectObject(dc, br), op = SelectObject(dc, pen);
        RoundRect(dc, x, y, x + w, y + h, 2 * radius, 2 * radius);
        SelectObject(dc, ob); SelectObject(dc, op);
        DeleteObject(pen);
    }
    DeleteObject(br);
}

void Paint(HDC dc, const plc::Layout& layout, const Fonts& fonts, int scrollY) {
    SetBkMode(dc, TRANSPARENT);
    for (const plc::Item& it : layout.items) {
        if (it.kind == plc::K_BOX) {
            Box(dc, it.x, it.y - scrollY, it.w, it.h, it.fill, it.edge, it.radius);
        } else if (it.kind == plc::K_TEXT) {
            HGDIOBJ old = SelectObject(dc, fonts.f[it.font]);
            SetTextColor(dc, Ref(it.color));
            TextOutW(dc, it.x, it.y - scrollY, it.text.c_str(), int(it.text.size()));
            SelectObject(dc, old);
        }
    }
}

// A run of values spread over its neighbours, r to each side, along rows and then columns: twice, a soft edge.
static void Blur(std::vector<int>& a, int w, int h, int r) {
    std::vector<int> t(a.size());
    for (int pass = 0; pass < 2; pass++) {
        for (int y = 0; y < h; y++)
            for (int x = 0; x < w; x++) {
                int sum = 0;
                for (int k = -r; k <= r; k++) { const int xx = x + k; if (xx >= 0 && xx < w) sum += a[size_t(y) * w + xx]; }
                t[size_t(y) * w + x] = sum / (2 * r + 1);
            }
        for (int y = 0; y < h; y++)
            for (int x = 0; x < w; x++) {
                int sum = 0;
                for (int k = -r; k <= r; k++) { const int yy = y + k; if (yy >= 0 && yy < h) sum += t[size_t(yy) * w + x]; }
                a[size_t(y) * w + x] = sum / (2 * r + 1);
            }
    }
}

// A button, as the page draws one: no box - its words on what it lies on, and when it is lit (the pointer over it, or
// the focus on it) a glow of their colour behind them. The glow is the words drawn aside in white on black, blurred,
// and laid over the ground in the glow's colour; the words go on top.
void PaintButton(HDC dc, const RECT& rc, const plc::Item& item, const plc::Btn& btn, const Fonts& fonts, bool lit, bool down) {
    const int w = rc.right - rc.left, h = rc.bottom - rc.top;
    const unsigned under = plc::BtnUnder(item), color = plc::BtnColor(btn, lit || down, under);
    const int glow = plc::BtnGlow(btn, lit || down);
    HGDIOBJ old = SelectObject(dc, fonts.f[plc::F_BTN]);
    TEXTMETRICW tm; ZeroMemory(&tm, sizeof(tm));
    GetTextMetricsW(dc, &tm);
    const int tx = (w - item.tw) / 2, ty = (h - int(tm.tmHeight)) / 2;
    BITMAPINFO bi; ZeroMemory(&bi, sizeof(bi));
    bi.bmiHeader.biSize = sizeof(BITMAPINFOHEADER);
    bi.bmiHeader.biWidth = w; bi.bmiHeader.biHeight = -h;
    bi.bmiHeader.biPlanes = 1; bi.bmiHeader.biBitCount = 32; bi.bmiHeader.biCompression = BI_RGB;
    void* bits = NULL;
    HBITMAP bmp = glow && w > 0 && h > 0 ? CreateDIBSection(dc, &bi, DIB_RGB_COLORS, &bits, NULL, 0) : NULL;
    HDC mem = bmp ? CreateCompatibleDC(dc) : NULL;
    if (bmp && bits && mem) {
        HGDIOBJ ob = SelectObject(mem, bmp), of = SelectObject(mem, fonts.f[plc::F_BTN]);
        RECT all = {0, 0, w, h};
        HBRUSH black = CreateSolidBrush(RGB(0, 0, 0));
        FillRect(mem, &all, black);
        DeleteObject(black);
        SetBkMode(mem, TRANSPARENT);
        SetTextColor(mem, RGB(255, 255, 255));
        TextOutW(mem, tx, ty, btn.label.c_str(), int(btn.label.size()));
        GdiFlush();
        unsigned* px = (unsigned*)bits;
        std::vector<int> a(size_t(w) * size_t(h));
        for (size_t i = 0; i < a.size(); i++) a[i] = int((px[i] >> 8) & 255);
        Blur(a, w, h, h / 6 > 2 ? h / 6 : 2);
        for (size_t i = 0; i < a.size(); i++) {
            int k = a[i] * glow * 3 / 255;                      // percent of the glow's colour over the ground
            if (k > 42) k = 42;                                 // never so bright that the words are lost in it
            px[i] = plc::Mix(color, under, k);
        }
        BitBlt(dc, rc.left, rc.top, w, h, mem, 0, 0, SRCCOPY);
        SelectObject(mem, of); SelectObject(mem, ob);
    } else {
        HBRUSH ground = CreateSolidBrush(Ref(under));
        FillRect(dc, &rc, ground);
        DeleteObject(ground);
    }
    if (mem) DeleteDC(mem);
    if (bmp) DeleteObject(bmp);
    SetBkMode(dc, TRANSPARENT);
    SetTextColor(dc, Ref(color));
    TextOutW(dc, rc.left + tx, rc.top + ty, btn.label.c_str(), int(btn.label.size()));
    SelectObject(dc, old);
}

// ---------------------------------------------------------------- the window
namespace {

const int ID_FIRST = 100;
const UINT WM_RECHECK = WM_APP + 1;      // the four read anew once the press that asked for it is over
#ifndef WM_DPICHANGED
#define WM_DPICHANGED 0x02E0
#endif

struct App {
    HINSTANCE inst = NULL;
    HWND hwnd = NULL;
    W dir;
    plc::Report* rep = NULL;
    plc::Layout layout;
    Fonts fonts = {};
    std::vector<HWND> btns;
    W shown;                 // the report drawn, as text: the window is rebuilt only when a reading differs
    int scrollY = 0, viewH = 0;
    int writable = -1;       // the write test's answer: asked at the start and by Check again, not each time the window wakes
    HWND focus = NULL;       // the button that had the focus when the window was left
    HWND hot = NULL;         // the button under the pointer: it is lit, as on the page
    bool start = false, ready = false, placed = false, failed = false;
    int dpi = 0;             // the scale of the monitor the window is on (v3.98 Beta patch31): the system's until Windows says another
    bool to = false;         // a scale change being laid out: the corner Windows gave for it
    int toX = 0, toY = 0;
    int ran = 0;             // the rows whose Install was pressed here: bit 0 Python's, bit 1 PowerShell 7's
};

App* g = NULL;

const plc::Item* ItemOf(int btn) {
    for (const plc::Item& it : g->layout.items) if (it.kind == plc::K_BUTTON && it.btn == btn) return &it;
    return NULL;
}

void PlaceButtons() {
    for (size_t i = 0; i < g->btns.size(); i++) {
        const plc::Item* it = ItemOf(int(i));
        if (it) SetWindowPos(g->btns[i], NULL, it->x, it->y - g->scrollY, it->w, it->h, SWP_NOZORDER | SWP_NOACTIVATE);
    }
}

void ScrollTo(int y);

// Where the focus starts: on Start when it may be pressed, else on Check again - never on a button that installs or
// opens something, so an Enter held from the double-click starts nothing of the kind.
HWND DefaultButton() {
    HWND again = NULL;
    for (size_t i = 0; i < g->btns.size() && i < g->layout.btns.size(); i++) {
        const plc::Btn& b = g->layout.btns[i];
        if (!b.on) continue;
        if (b.act == plc::A_START) return g->btns[i];
        if (b.act == plc::A_CHECK) again = g->btns[i];
    }
    return again;
}

// A button the focus reached, by Tab, shown whole on a screen the window does not fit.
void Reveal(HWND b) {
    const plc::Item* it = ItemOf(GetDlgCtrlID(b) - ID_FIRST);
    if (!it || g->layout.h <= g->viewH) return;
    const int gap = plc::Px(12, g->layout.dpi);
    if (it->y - gap < g->scrollY) ScrollTo(it->y - gap);
    else if (it->y + it->h + gap > g->scrollY + g->viewH) ScrollTo(it->y + it->h + gap - g->viewH);
}

void ScrollTo(int y) {
    const int most = g->layout.h > g->viewH ? g->layout.h - g->viewH : 0;
    if (y < 0) y = 0;
    if (y > most) y = most;
    if (y == g->scrollY) return;
    g->scrollY = y;
    SetScrollPos(g->hwnd, SB_VERT, y, TRUE);
    PlaceButtons();
    InvalidateRect(g->hwnd, NULL, TRUE);
}

// The report laid out for this screen, its buttons made, the window sized to it - with a scroll bar on a screen it
// does not fit.
void Build() {
    // the focus is kept on the same button across a rebuild - by what it does and says, the buttons being new ones
    plc::Btn had;
    const int hadId = GetFocus() && GetParent(GetFocus()) == g->hwnd ? GetDlgCtrlID(GetFocus()) - ID_FIRST : -1;
    if (hadId >= 0 && size_t(hadId) < g->layout.btns.size()) had = g->layout.btns[size_t(hadId)];
    for (HWND b : g->btns) DestroyWindow(b);
    g->btns.clear();
    g->focus = g->hot = NULL;
    HDC screen = GetDC(NULL);
    // EACH MONITOR'S OWN SCALE (v3.98 Beta patch31): the window starts on the main monitor, at the system's scale; moved
    // to a monitor with another, Windows says so (WM_DPICHANGED) and the window is laid out again at that one - it was
    // system-aware only, and Windows stretched it there.
    if (!g->dpi) g->dpi = GetDeviceCaps(screen, LOGPIXELSY);
    const int dpi = g->dpi;
    FreeFonts(g->fonts);
    MakeFonts(g->fonts, dpi);
    g->layout = plc::MakeLayout(*g->rep, dpi, Measure(screen, g->fonts));
    ReleaseDC(NULL, screen);
    g->shown = plc::AsText(*g->rep);

    RECT work = {0, 0, 0, 0};
    SystemParametersInfoW(SPI_GETWORKAREA, 0, &work, 0);
    if (g->placed) {                         // the monitor it is on now: its own room
        MONITORINFO mi; ZeroMemory(&mi, sizeof(mi)); mi.cbSize = sizeof(mi);
        if (GetMonitorInfoW(MonitorFromWindow(g->hwnd, MONITOR_DEFAULTTONEAREST), &mi)) work = mi.rcWork;
    }
    const DWORD style = DWORD(GetWindowLongPtrW(g->hwnd, GWL_STYLE)), ex = DWORD(GetWindowLongPtrW(g->hwnd, GWL_EXSTYLE));
    RECT frame = {0, 0, 100, 100};
    AdjustWindowRectEx(&frame, style & ~WS_VSCROLL, FALSE, ex);
    const int frameH = (frame.bottom - frame.top) - 100, frameW = (frame.right - frame.left) - 100;
    const int room = (work.bottom - work.top) - frameH - plc::Px(16, dpi);
    const bool scroll = g->layout.h > room;
    g->viewH = scroll ? room : g->layout.h;
    g->scrollY = 0;
    const int winW = g->layout.w + frameW + (scroll ? GetSystemMetrics(SM_CXVSCROLL) : 0), winH = g->viewH + frameH;
    SCROLLINFO si; ZeroMemory(&si, sizeof(si));
    si.cbSize = sizeof(si); si.fMask = SIF_RANGE | SIF_PAGE | SIF_POS;
    si.nMin = 0; si.nMax = scroll ? g->layout.h - 1 : 0; si.nPage = scroll ? UINT(g->viewH) : 0; si.nPos = 0;
    SetScrollInfo(g->hwnd, SB_VERT, &si, TRUE);
    ShowScrollBar(g->hwnd, SB_VERT, scroll);
    // in the middle of the screen the first time; where the user left it after that, as far as its new height fits
    RECT at = {0, 0, 0, 0};
    GetWindowRect(g->hwnd, &at);
    int x = g->to ? g->toX : g->placed ? int(at.left) : int(work.left) + (int(work.right - work.left) - winW) / 2;
    int y = g->to ? g->toY : g->placed ? int(at.top) : int(work.top) + (int(work.bottom - work.top) - winH) / 2;
    if (y + winH > work.bottom) y = int(work.bottom) - winH;
    if (y < work.top) y = int(work.top);
    g->placed = true;
    SetWindowPos(g->hwnd, NULL, x, y, winW, winH, SWP_NOZORDER | SWP_NOACTIVATE);

    HWND same = NULL;
    for (size_t i = 0; i < g->layout.btns.size(); i++) {
        const plc::Btn& b = g->layout.btns[i];
        const plc::Item* it = ItemOf(int(i));
        HWND h = CreateWindowExW(0, L"BUTTON", b.label.c_str(), WS_CHILD | WS_VISIBLE | WS_TABSTOP | BS_OWNERDRAW | BS_NOTIFY | (b.on ? 0 : WS_DISABLED),
                                 it->x, it->y, it->w, it->h, g->hwnd, (HMENU)(INT_PTR)(ID_FIRST + int(i)), g->inst, NULL);
        g->btns.push_back(h);
        if (b.on && hadId >= 0 && b.act == had.act && b.label == had.label) same = h;
    }
    g->focus = same ? same : DefaultButton();
    if (g->focus) SetFocus(g->focus);
    InvalidateRect(g->hwnd, NULL, TRUE);
}

// The four read anew. The window is rebuilt only when a reading differs from what it shows.
void Recheck(bool always) {
    plc::Facts f = ReadPc(g->dir, always ? -1 : g->writable);
    g->writable = f.writable ? 1 : 0;
    f.wingetRan = g->ran;                    // an Install pressed here: its row says so while it is still missing
    *g->rep = plc::Judge(f);
    if (always || plc::AsText(*g->rep) != g->shown) Build();
}

void OpenAsText() {
    wchar_t tmp[MAX_PATH];
    DWORD n = GetTempPathW(MAX_PATH, tmp);
    if (!n || n >= MAX_PATH) return;
    const W path = W(tmp) + L"PandorumLLM-start-checks.txt";
    const W text = plc::AsText(*g->rep);
    int bytes = WideCharToMultiByte(CP_UTF8, 0, text.c_str(), int(text.size()), NULL, 0, NULL, NULL);
    std::string out(bytes > 0 ? size_t(bytes) : 0, '\0');
    if (bytes > 0) WideCharToMultiByte(CP_UTF8, 0, text.c_str(), int(text.size()), &out[0], bytes, NULL, NULL);
    FILE* fp = _wfopen(path.c_str(), L"wb");
    if (!fp) return;
    fwrite(out.data(), 1, out.size(), fp);
    fclose(fp);
    ShellExecuteW(g->hwnd, L"open", path.c_str(), NULL, NULL, SW_SHOWNORMAL);
}

void Press(int i) {
    if (i < 0 || size_t(i) >= g->layout.btns.size()) return;
    const plc::Btn b = g->layout.btns[size_t(i)];
    if (!b.on) return;
    switch (b.act) {
        // posted, not done here: a rebuild destroys the buttons, and this one is still in the middle of its own click
        case plc::A_CHECK: PostMessageW(g->hwnd, WM_RECHECK, 0, 0); break;
        case plc::A_TEXT: OpenAsText(); break;
        case plc::A_START: g->start = true; DestroyWindow(g->hwnd); break;
        case plc::A_WINGET:
            // winget in its own window, opened as a page is - nothing of it is held or waited for. The press is kept
            // (v3.98 Beta patch31): its row says so when the window next reads the PC and finds it still missing.
            ShellExecuteW(g->hwnd, L"open", b.file.c_str(), b.arg.c_str(), NULL, SW_SHOWNORMAL);
            if (b.row >= 0) g->ran |= 1 << b.row;
            break;
        case plc::A_URL: case plc::A_FOLDER: ShellExecuteW(g->hwnd, L"open", b.arg.c_str(), NULL, NULL, SW_SHOWNORMAL); break;
        default: break;
    }
}

LRESULT CALLBACK Proc(HWND hwnd, UINT msg, WPARAM wp, LPARAM lp) {
    switch (msg) {
        case WM_ERASEBKGND:
            return 1;
        case WM_PAINT: {
            PAINTSTRUCT ps;
            HDC dc = BeginPaint(hwnd, &ps);
            RECT rc; GetClientRect(hwnd, &rc);
            HDC mem = CreateCompatibleDC(dc);
            HBITMAP bmp = CreateCompatibleBitmap(dc, rc.right, rc.bottom);
            HGDIOBJ old = SelectObject(mem, bmp);
            HBRUSH bg = CreateSolidBrush(Ref(plc::C_BG));
            FillRect(mem, &rc, bg);
            DeleteObject(bg);
            Paint(mem, g->layout, g->fonts, g->scrollY);
            BitBlt(dc, 0, 0, rc.right, rc.bottom, mem, 0, 0, SRCCOPY);
            SelectObject(mem, old);
            DeleteObject(bmp);
            DeleteDC(mem);
            EndPaint(hwnd, &ps);
            return 0;
        }
        case WM_DRAWITEM: {
            const DRAWITEMSTRUCT* d = (const DRAWITEMSTRUCT*)lp;
            const int i = int(d->CtlID) - ID_FIRST;
            const plc::Item* it = ItemOf(i);
            if (it) PaintButton(d->hDC, d->rcItem, *it, g->layout.btns[size_t(i)], g->fonts,
                                (d->itemState & ODS_FOCUS) != 0 || d->hwndItem == g->hot, (d->itemState & ODS_SELECTED) != 0);
            return TRUE;
        }
        case WM_SETCURSOR: {
            // the pointer over a button lights it, and leaving it puts it out: Windows says which window the pointer is over
            HWND over = (HWND)wp;
            HWND hot = over != hwnd && GetParent(over) == hwnd && IsWindowEnabled(over) ? over : NULL;
            if (hot != g->hot) {
                HWND was = g->hot;
                g->hot = hot;
                if (was && IsWindow(was)) InvalidateRect(was, NULL, FALSE);
                if (hot) InvalidateRect(hot, NULL, FALSE);
            }
            break;
        }
        case WM_COMMAND: {
            const int id = LOWORD(wp);
            if (id == IDCANCEL) { DestroyWindow(hwnd); return 0; }                                 // Esc
            if (id == IDOK) { HWND f = GetFocus(); if (f && GetParent(f) == hwnd) Press(GetDlgCtrlID(f) - ID_FIRST); return 0; }   // Enter
            if (id >= ID_FIRST && HIWORD(wp) == BN_CLICKED) Press(id - ID_FIRST);
            else if (id >= ID_FIRST && HIWORD(wp) == BN_SETFOCUS) Reveal((HWND)lp);
            return 0;
        }
        case WM_ACTIVATE:
            // Left: the button that has the focus is kept. Back - from winget, an installer or the browser: the four
            // read again, and the focus on the button it was on, as a dialog does; Windows' own answer would give it
            // to the frame, where Enter and Space say nothing.
            if (LOWORD(wp) == WA_INACTIVE) {
                HWND f = GetFocus();
                if (f && GetParent(f) == hwnd) g->focus = f;
                if (g->hot && IsWindow(g->hot)) InvalidateRect(g->hot, NULL, FALSE);
                g->hot = NULL;
                break;
            }
            if (!g->ready) break;
            Recheck(false);
            if (!HIWORD(wp)) {              // not while it is minimized
                HWND to = g->focus && IsWindow(g->focus) && IsWindowEnabled(g->focus) ? g->focus : DefaultButton();
                if (to) SetFocus(to);
            }
            return 0;
        case WM_VSCROLL: {
            SCROLLINFO si; ZeroMemory(&si, sizeof(si));
            si.cbSize = sizeof(si); si.fMask = SIF_ALL;
            GetScrollInfo(hwnd, SB_VERT, &si);
            int y = g->scrollY;
            const int step = plc::Px(48, g->layout.dpi);
            switch (LOWORD(wp)) {
                case SB_LINEUP: y -= step; break;
                case SB_LINEDOWN: y += step; break;
                case SB_PAGEUP: y -= g->viewH; break;
                case SB_PAGEDOWN: y += g->viewH; break;
                case SB_THUMBTRACK: case SB_THUMBPOSITION: y = si.nTrackPos; break;
                default: break;
            }
            ScrollTo(y);
            return 0;
        }
        case WM_MOUSEWHEEL:
            ScrollTo(g->scrollY - GET_WHEEL_DELTA_WPARAM(wp) * plc::Px(48, g->layout.dpi) / WHEEL_DELTA);
            return 0;
        case WM_RECHECK:
            Recheck(true);
            return 0;
        case WM_DPICHANGED:
            // laid out again at the new scale, its corner where Windows puts it (lParam's rectangle) - resized from
            // its old corner, a window dragged onto a larger scale grew back over the monitor it came from and the
            // scale flipped again (the review). One at a time: a change the resize itself brings on is not followed.
            if (HIWORD(wp) && int(HIWORD(wp)) != g->dpi && !g->to) {
                const RECT* r = (const RECT*)lp;
                g->dpi = int(HIWORD(wp));
                if (r) { g->toX = int(r->left); g->toY = int(r->top); }
                else { RECT now = {0, 0, 0, 0}; GetWindowRect(hwnd, &now); g->toX = int(now.left); g->toY = int(now.top); }
                g->to = true;
                Build();
                g->to = false;
            }
            return 0;
        case WM_CLOSE:
            DestroyWindow(hwnd);
            return 0;
        case WM_DESTROY:
            PostQuitMessage(0);
            return 0;
        default:
            break;
    }
    return DefWindowProcW(hwnd, msg, wp, lp);
}

}  // namespace

int ShowChecks(HINSTANCE inst, const W& dir, plc::Report& rep, bool writable) {
    App app;
    app.inst = inst; app.dir = dir; app.rep = &rep; app.writable = writable ? 1 : 0;
    g = &app;
    WNDCLASSEXW wc; ZeroMemory(&wc, sizeof(wc));
    wc.cbSize = sizeof(wc);
    wc.lpfnWndProc = Proc;
    wc.hInstance = inst;
    wc.hCursor = LoadCursorW(NULL, IDC_ARROW);
    wc.hIcon = LoadIconW(inst, MAKEINTRESOURCEW(1));
    wc.lpszClassName = L"PandorumLLMStart";
    if (!RegisterClassExW(&wc)) { g = NULL; return -1; }
    app.hwnd = CreateWindowExW(WS_EX_CONTROLPARENT, wc.lpszClassName, L"PandorumLLM",
                               WS_OVERLAPPED | WS_CAPTION | WS_SYSMENU | WS_MINIMIZEBOX | WS_CLIPCHILDREN | WS_VSCROLL,
                               CW_USEDEFAULT, CW_USEDEFAULT, 800, 600, NULL, NULL, inst, NULL);
    if (!app.hwnd) { g = NULL; return -1; }
    BOOL dark = TRUE;
    DwmSetWindowAttribute(app.hwnd, 20, &dark, sizeof(dark));       // the title bar dark, where this Windows can
    Build();
    app.ready = true;
    ShowWindow(app.hwnd, SW_SHOWNORMAL);
    UpdateWindow(app.hwnd);
    MSG msg;
    while (GetMessageW(&msg, NULL, 0, 0) > 0) {
        if (IsDialogMessageW(app.hwnd, &msg)) continue;             // Tab, Enter, Space, Esc
        TranslateMessage(&msg);
        DispatchMessageW(&msg);
    }
    FreeFonts(app.fonts);
    g = NULL;
    return app.start ? 1 : 0;
}

}  // namespace plw
