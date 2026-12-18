// Round 2: the Speech Speed section - Speech Rate (the TTS's own speed steps) and Audio Speed (the panel's stretch) - and
// TTS Samplers folded by default. Drawn with the panel's own components, on top of proto.js.
(function () {
  const P = window.__P;
  const STEP = { higgs_audio_tts: ["token", "<|prosody:speed_fast|> at the start of every sentence - Higgs's own speed token"],
                 dramabox: ["direction", "\"quickly\" in its stage direction - DramaBox's own words"],
                 breeze_tts: ["instruction", "\"Speak quickly.\" as its instruction - BreezeTTS 2's own"],
                 voxcpm2: ["prefix", "(quickly) at the start of its text - VoxCPM2's own style prefix"] };
  const NATIVE = { omnivoice: "speed", cosyvoice3: "speed", reverb: "speed", index_tts2: "duration", dramabox: "duration",
                   zonos3: "rate", zonos2: "rate" };
  const LAB = f => ((window.__SD.fams.find(x => x.fam === f) || {}).label) || f;
  P.rate = P.rate || {}; P.speed = P.speed || 100;
  window.tsySpeedDraw = function () {
    const fam = String(state.settings.ttsAcppFamily || "higgs_audio_tts"), lab = LAB(fam);
    const step = STEP[fam], nat = NATIVE[fam];
    const cur = P.rate[fam] || "normal";
    const why = step ? "" : nat ? lab + " has a speed control of its own: TTS Samplers › Speech › " + nat
                         : lab + " has no speed control of its own - Audio Speed works on any TTS";
    const opts = step ? [["very_slow", "Very slow"], ["slow", "Slow"], ["normal", "Normal - nothing added"], ["fast", "Fast"], ["very_fast", "Very fast"]]
      .map(o => '<option value="' + o[0] + '"' + (o[0] === cur ? " selected" : "") + ">" + o[1] + "</option>").join("")
      : '<option>' + (nat ? "Its own: TTS Samplers › " + nat : "Not available for " + lab) + '</option>';
    const rateTip = "Makes " + lab + " itself speak faster or slower, through its own speed control - no stretching, the voice stays natural. "
      + (step ? "Sent as " + step[1].replace("speed_fast", "speed_" + (cur === "normal" ? "fast" : cur)) + ". A sentence the dialogue model gave a speed of its own keeps it. Kept for each TTS on its own."
              : "Greyed: " + why + ".");
    const spTip = "Plays every TTS's lines faster or slower by stretching the finished audio, pitch kept - any TTS, after Speech Rate. "
      + "100% is off. Done in the panel before a line goes to SkyrimNet, lip sync and the kept takes; the calibration measures the line before it.";
    const v = P.speed;
    let h = '<div class="tsect tfoldhead"><svg class="pgrparrow" viewBox="0 0 10 10" width="13" height="13" aria-hidden="true" style="transform:rotate(90deg)"><path d="M2.5 1.5 L8 5 L2.5 8.5 Z" fill="currentColor"></path></svg>Speech Speed</div>'
      + '<div class="tfold"><div class="calrow" style="gap:28px;align-items:flex-start;margin-bottom:8px">'
      + '<div class="calcell" style="flex:0 0 300px">' + ttsTitle("Speech Rate", rateTip)
      + '<select class="txt" id="tsy-rate"' + (step ? "" : ' disabled title="' + esc(why) + '"') + '>' + opts + '</select>'
      + '</div>'
      + '<div class="calcell" style="flex:1 1 0">' + ttsTitle("Audio Speed", spTip)
      + '<div class="row" style="gap:10px;align-items:center;flex-wrap:nowrap;margin-top:6px">'
      + '<input type="range" id="tsy-speed" min="50" max="200" step="5" value="' + v + '" style="flex:0 1 260px;min-width:90px">'
      + '<span class="hint" style="width:auto;white-space:nowrap"><b' + (v !== 100 ? ' style="color:var(--acc)"' : "") + '>' + v + '%</b>'
      + (v === 100 ? " - off" : " - " + (v > 100 ? "faster" : "slower")) + '</span>'
      + '<button class="stop" data-tsyreset="1" title="put back 100% - no stretching">\u21BA 100%</button></div></div>'
      + '</div></div>';
    let hold = document.getElementById("tsy-sect");
    if (!hold) { hold = document.createElement("div"); hold.id = "tsy-sect"; const t = document.getElementById("tsx-sect"); t.parentNode.insertBefore(hold, t); }
    hold.innerHTML = h;
    enhanceSelects(hold);
    const r = document.getElementById("tsy-speed");
    r.addEventListener("input", () => { P.speed = +r.value; tsySpeedDraw(); document.getElementById("tsy-speed").focus(); });
    hold.querySelector("[data-tsyreset]").addEventListener("click", () => { P.speed = 100; tsySpeedDraw(); });
    const s = document.getElementById("tsy-rate");
    s.addEventListener("change", e => { P.rate[fam] = e.target.value; tsySpeedDraw(); });
  };
  // TTS Samplers folded by default: its band alone, the arrow pointing right
  window.tsxFold = function (open) {
    const sect = document.getElementById("tsx-sect");
    const fold = sect.querySelector(".tsx-fold"), arrow = sect.querySelector(".pgrparrow");
    if (fold) fold.style.display = open ? "" : "none";
    if (arrow) arrow.style.transform = open ? "rotate(90deg)" : "none";
  };
})();
