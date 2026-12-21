// ================================================================
//  launcher-selftest.cpp - the launcher's window drawn off screen, for the
//  gate (v3.98 Beta patch29). Built from the same launcher-win.cpp and
//  launcher-core.hpp as PandorumLLM.exe, as a second program that is never
//  shipped: PandorumLLM.exe itself has no such mode.
//      launcher-selftest.exe <stand-in> <folder> [<dpi>]
//  shows no window. It lays the stand-in's report out with Windows' own
//  text measure, draws it into a bitmap with the window's own Paint and
//  PaintButton, and writes <folder>\<stand-in>-<dpi>.bmp and .txt (the rows
//  and the layout, as gate-tools/launcher-check.cpp prints them).
//  Runs on Windows, and under Wine in the build container.
//  Built as BUILD.md says ("The self-test build"): the same flags as the exe, with
//  -mconsole in place of -mwindows, and this file in place of launcher.cpp.
// ================================================================
#include "../launcher-src/launcher-win.hpp"
#include <cstdio>
#include <cstdlib>
#include <string>
#include "launcher-standins.hpp"

int wmain(int argc, wchar_t** argv) {
    if (argc < 3) { fputs("launcher-selftest.exe <stand-in> <folder> [<dpi>]\n", stderr); return 2; }
    std::string name;
    for (const wchar_t* p = argv[1]; *p; p++) name += char(*p);
    bool known = false;
    for (const std::string& n : standin::Names()) if (n == name) known = true;
    if (!known) { fputs("no such stand-in\n", stderr); return 2; }
    const int dpi = argc > 3 ? _wtoi(argv[3]) : 96;
    const std::wstring base = std::wstring(argv[2]) + L"\\" + argv[1] + L"-" + std::to_wstring(dpi);

    plc::Report rep = plc::Judge(standin::Make(name));
    HDC dc = CreateCompatibleDC(NULL);
    plw::Fonts fonts = {};
    plw::MakeFonts(fonts, dpi);
    plc::Layout L = plc::MakeLayout(rep, dpi, plw::Measure(dc, fonts));

    BITMAPINFO bi; ZeroMemory(&bi, sizeof(bi));
    bi.bmiHeader.biSize = sizeof(BITMAPINFOHEADER);
    bi.bmiHeader.biWidth = L.w; bi.bmiHeader.biHeight = -L.h;      // top row first
    bi.bmiHeader.biPlanes = 1; bi.bmiHeader.biBitCount = 32; bi.bmiHeader.biCompression = BI_RGB;
    void* bits = NULL;
    HBITMAP bmp = CreateDIBSection(dc, &bi, DIB_RGB_COLORS, &bits, NULL, 0);
    if (!bmp || !bits) { fputs("no bitmap\n", stderr); return 1; }
    HGDIOBJ old = SelectObject(dc, bmp);
    RECT all = {0, 0, L.w, L.h};
    HBRUSH bg = CreateSolidBrush(RGB((plc::C_BG >> 16) & 255, (plc::C_BG >> 8) & 255, plc::C_BG & 255));
    FillRect(dc, &all, bg);
    DeleteObject(bg);
    plw::Paint(dc, L, fonts, 0);
    for (const plc::Item& it : L.items) {
        if (it.kind != plc::K_BUTTON) continue;
        RECT rc = {it.x, it.y, it.x + it.w, it.y + it.h};
        plw::PaintButton(dc, rc, it, L.btns[size_t(it.btn)], fonts, false, false);
    }
    GdiFlush();

    FILE* f = _wfopen((base + L".bmp").c_str(), L"wb");
    if (!f) { fputs("cannot write the bitmap\n", stderr); return 1; }
    BITMAPFILEHEADER fh; ZeroMemory(&fh, sizeof(fh));
    const DWORD size = DWORD(L.w) * DWORD(L.h) * 4;
    fh.bfType = 0x4D42; fh.bfOffBits = sizeof(fh) + sizeof(BITMAPINFOHEADER); fh.bfSize = fh.bfOffBits + size;
    fwrite(&fh, sizeof(fh), 1, f);
    fwrite(&bi.bmiHeader, sizeof(BITMAPINFOHEADER), 1, f);
    fwrite(bits, 1, size, f);
    fclose(f);

    wchar_t face[64] = L"";
    HGDIOBJ of = SelectObject(dc, fonts.f[plc::F_TEXT]);
    GetTextFaceW(dc, 64, face);
    SelectObject(dc, of);
    f = _wfopen((base + L".txt").c_str(), L"wb");
    if (!f) { fputs("cannot write the layout\n", stderr); return 1; }
    const std::string dump = standin::Dump(name, rep, L) + "face\t" + standin::Utf8(face) + "\n";
    fwrite(dump.data(), 1, dump.size(), f);
    fclose(f);

    SelectObject(dc, old);
    DeleteObject(bmp);
    plw::FreeFonts(fonts);
    DeleteDC(dc);
    return 0;
}
