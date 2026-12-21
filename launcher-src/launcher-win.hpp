// ================================================================
//  launcher-win.hpp - what launcher-win.cpp gives launcher.cpp, and the
//  drawing the gate's off-screen build shares with the window
//  (v3.98 Beta patch29).
// ================================================================
#ifndef PANDORUM_LAUNCHER_WIN_HPP
#define PANDORUM_LAUNCHER_WIN_HPP
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <string>
#include "launcher-core.hpp"

namespace plw {

// What this PC says, for the four checks: the registry and the folders read, nothing run. writable: the write test's
// answer when it is already known (1 or 0); -1 asks it.
plc::Facts ReadPc(const std::wstring& dir, int writable = -1);

// The window. 1 when Start was pressed - rep is then the last reading; 0 when it was closed; -1 when Windows did not
// make it. writable: the write test's answer the first reading gave.
int ShowChecks(HINSTANCE inst, const std::wstring& dir, plc::Report& rep, bool writable);

// Starts the panel with this Python. False when Windows did not start it.
bool StartPanel(const std::wstring& dir, const std::wstring& python, bool console);

// ---- the drawing: the window's, and the gate's off-screen bitmap's (gate-tools/launcher-selftest.cpp)
struct Fonts { HFONT f[plc::F_COUNT]; };
void MakeFonts(Fonts& fonts, int dpi);
void FreeFonts(Fonts& fonts);
plc::Meas Measure(HDC dc, const Fonts& fonts);
void Paint(HDC dc, const plc::Layout& layout, const Fonts& fonts, int scrollY);              // its boxes and its texts
void PaintButton(HDC dc, const RECT& rc, const plc::Item& item, const plc::Btn& btn, const Fonts& fonts, bool focus, bool down);

}  // namespace plw
#endif
