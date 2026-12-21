// ================================================================
//  launcher-check.cpp - the launcher's rules and layout, run on stand-in
//  PCs on any PC (v3.98 Beta patch29). The gate compiles it with g++ and
//  reads what it prints: each stand-in's four rows, its buttons and what
//  each would run, and the window as a list of boxes at 100, 125, 150 and
//  200 %. Widths here are a stand-in's (so many pixels a letter); Windows'
//  own measure is launcher-selftest.cpp's.
//      g++ -std=c++17 -O1 launcher-check.cpp -o launcher-check && ./launcher-check
// ================================================================
#include <cstdio>
#include "launcher-standins.hpp"

int main(int argc, char** argv) {
    const int dpis[] = {96, 120, 144, 192};
    for (const std::string& name : standin::Names()) {
        if (argc > 1 && name != argv[1]) continue;
        plc::Report rep = plc::Judge(standin::Make(name));
        for (int dpi : dpis) {
            plc::Meas m;
            m.width = [dpi](int font, const plc::W& s) {
                const int per = plc::FONT_MONO[font] ? 55 : (plc::FONT_WEIGHT[font] >= 600 ? 58 : 52);      // hundredths of the font's size a letter
                return int((long(s.size()) * per * plc::Px(plc::FONT_PX[font], dpi) + 50) / 100);
            };
            m.height = [dpi](int font) { return plc::Px(plc::FONT_PX[font] * 4 / 3 + 1, dpi); };
            fputs(standin::Dump(name, rep, plc::MakeLayout(rep, dpi, m)).c_str(), stdout);
        }
    }
    return 0;
}
