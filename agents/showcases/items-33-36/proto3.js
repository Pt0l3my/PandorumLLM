// Round 3: Speech Rate with "Auto - handled by TTS" first and default, Normal forced; Audio Speed as the terminals'
// animation-speed slider (Settings > Customization): its track fill, the grey sphere left where the setting stands while
// the slider is away from it, its % beside it, OK pulsing until it takes the new place, Reset to 100%. On proto.js/proto2.js.
(function () {
  const P = window.__P;
  const STEP = { higgs_audio_tts: "token", dramabox: "direction", breeze_tts: "instruction", voxcpm2: "prefix" };
  const HOW = { token: s => "<|prosody:speed_" + s + "|> at the start of every sentence", direction: s => "\"" + ({ very_slow: "very slowly", slow: "slowly", fast: "quickly", very_fast: "very quickly" })[s] + "\" in its stage direction",
                instruction: s => "\"Speak " + ({ very_slow: "very slowly", slow: "slowly", fast: "quickly", very_fast: "very quickly" })[s] + ".\" as its instruction",
                prefix: s => "(" + ({ very_slow: "very slowly", slow: "slowly", fast: "quickly", very_fast: "very quickly" })[s] + ") at the start of its text" };
  const NATIVE = { omnivoice: "speed", cosyvoice3: "speed", reverb: "speed", index_tts2: "duration", zonos3: "rate", zonos2: "rate" };
  const LAB = f => ((window.__SD.fams.find(x => x.fam === f) || {}).label) || f;
  P.rate = P.rate || {}; P.spSet = P.spSet || 100; P.spNow = P.spNow || P.spSet;
  const at = v => (v - 50) / 150;
  window.tszDraw = function () {
    const fam = String(state.settings.ttsAcppFamily || "higgs_audio_tts"), lab = LAB(fam);
    const step = STEP[fam], nat = NATIVE[fam], cur = P.rate[fam] || "auto";
    const why = step ? "" : nat ? lab + " has a numeric speed of its own: TTS Samplers › Speech › " + nat : lab + " has no speed control of its own - Audio Speed works on any TTS";
    const opts = step ? [["auto", "Auto - handled by TTS"], ["very_slow", "Very slow"], ["slow", "Slow"], ["normal", "Normal"], ["fast", "Fast"], ["very_fast", "Very fast"]]
        .map(o => '<option value="' + o[0] + '"' + (o[0] === cur ? " selected" : "") + ">" + o[1] + "</option>").join("")
      : '<option>' + (nat ? "Its own: TTS Samplers › " + nat : "Not available for " + lab) + "</option>";
    const said = !step ? "Greyed: " + why + "."
      : cur === "auto" ? "Auto: nothing added - " + lab + " speaks at its own pace, and a speed the dialogue model wrote in a line reaches it as Audio Tags says."
      : cur === "normal" ? "Normal, forced: every speed tag the dialogue model wrote is taken out and none is added - " + lab + "'s own natural pace on every sentence."
      : "Forced on every sentence: " + HOW[step](cur) + "; a speed tag the dialogue model wrote is replaced by it.";
    const rateTip = "How fast " + lab + " itself speaks, through its own speed control - the voice stays natural. Kept for each TTS on its own; it shows the TTS chosen at the top.\n\n" + said;
    const spTip = "Plays every TTS's lines faster or slower by stretching the finished audio, its pitch kept - any TTS, after Speech Rate. 100% is off; 50% is half the speed, 200% twice it. "
      + "Done in the panel before a line goes to SkyrimNet, lip sync and the kept takes; the calibration measures the line before it. Move the slider, then OK.";
    const v = P.spNow, set = P.spSet, away = v !== set;
    const h = '<div class="tsect tfoldhead"><svg class="pgrparrow" viewBox="0 0 10 10" width="13" height="13" aria-hidden="true" style="transform:rotate(90deg)"><path d="M2.5 1.5 L8 5 L2.5 8.5 Z" fill="currentColor"></path></svg>Speech Speed</div>'
      + '<div class="tfold"><div class="calrow" style="gap:30px;align-items:flex-start;margin-bottom:8px">'
      + '<div class="calcell" style="flex:0 0 300px">' + ttsTitle("Speech Rate", rateTip)
      + '<select class="txt" id="tsz-rate"' + (step ? ' title="' + esc(said) + '"' : ' disabled title="' + esc(why) + '"') + '>' + opts + '</select></div>'
      + '<div class="calcell" style="flex:1 1 0">' + ttsTitle("Audio Speed", spTip)
      + '<div class="row tanimrow" style="margin-top:4px;min-height:34px">'
      + '<span class="tanimrng"><input type="range" id="tsz-sp" min="50" max="200" step="5" value="' + v + '" title="50 % is half the speed, 200 % twice it" style="--f:calc(8px + (100% - 16px) * ' + at(v) + ')">'
      + '<span class="tanimghost" style="--g:' + at(set) + '"' + (away ? "" : " hidden") + '></span></span>'
      + '<b class="tanimval">' + v + '%</b>'
      + '<span class="row" style="gap:8px"><button class="stop' + (away ? " tanimdue" : "") + '" id="tsz-ok"' + (away ? "" : " disabled") + ' title="take the slider&#39;s speed for every line">OK</button>'
      + '<button class="stop" id="tsz-reset"' + (v === 100 ? " disabled" : "") + ' title="back to 100 %, the default - OK sets it">Reset</button></span></div></div>'
      + '</div></div>';
    let hold = document.getElementById("tsy-sect");
    if (!hold) { hold = document.createElement("div"); hold.id = "tsy-sect"; const t = document.getElementById("tsx-sect"); t.parentNode.insertBefore(hold, t); }
    hold.innerHTML = h;
    enhanceSelects(hold);
    const r = document.getElementById("tsz-sp");
    r.addEventListener("input", () => { P.spNow = +r.value; tszDraw(); document.getElementById("tsz-sp").focus(); });
    document.getElementById("tsz-ok").addEventListener("click", () => { P.spSet = P.spNow; tszDraw(); });
    document.getElementById("tsz-reset").addEventListener("click", () => { P.spNow = 100; tszDraw(); });
    const s = document.getElementById("tsz-rate");
    s.addEventListener("change", e => { P.rate[fam] = e.target.value; tszDraw(); });
  };
  // the OK's pulse is the terminals' one, keyed to its id there: the same rule for this button
  if (!document.getElementById("tsz-css")) {
    const st = document.createElement("style"); st.id = "tsz-css";
    st.textContent = "#tsz-ok.tanimdue{color:var(--warn);animation:tanimDue 1.2s ease-in-out infinite}";
    document.head.appendChild(st);
  }
})();
