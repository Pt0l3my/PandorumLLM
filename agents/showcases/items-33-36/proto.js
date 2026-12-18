// The TTS Samplers section, drawn in the panel's own page with its own components - a prototype for the showcase.
// window.__SD: the chips and each TTS's options, read from audio.cpp's model_specs (v0.9.8; LongCat from main).
(function () {
  const SD = window.__SD;
  const P = window.__P = window.__P || { sel: null, vals: {}, sn: {}, edit: null };
  const famOf = f => SD.fams.find(x => x.fam === f);
  const inUse = () => String(((state && state.settings) || {}).ttsAcppFamily || "higgs_audio_tts");
  const PIN = { higgs_audio_tts: { temp: "0.8", top_k: "30" }, zonos3: { temp: "0.75", top_k: "80" }, zonos2: { temp: "1.15", top_k: "106" },
                audio8_tts: { temp: "0.8", top_k: "30" }, m5_tts: { temp: "0.9", top_k: "10" }, qwen3_tts: { temp: "0.9", top_k: "50" },
                chatterbox: { temp: "0.8" } };
  const vals = f => (P.vals[f] = P.vals[f] || Object.assign({}, PIN[f] || {}));
  const num = v => (v === null || v === undefined) ? "" : (typeof v === "boolean" ? (v ? "on" : "off") : String(v));
  function chip(fm, c) {
    const t = fm.take[c.k], lab = fm.label;
    if (!t) return '<span class="chip sampchip tsx-off" title="' + esc(lab + " does not take this - not in its audio.cpp spec") + '">'
      + c.emo + " " + c.lab + " -</span>";
    if (/does not consume|compatibility-only/i.test(t.desc || ""))       // accepted, never used - its spec's own words
      return '<span class="chip sampchip tsx-off" title="' + esc(lab + " accepts " + t.name + " but does not use it - its audio.cpp spec: \"" + t.desc + "\"") + '">'
        + c.emo + " " + c.lab + " -</span>";
    const v = vals(fm.fam)[c.k], sn = P.sn[c.k];
    const set = v !== undefined && v !== "";
    const passing = !set && sn !== undefined && (c.k === "temp" || c.k === "top_k");
    const shown = set ? v : passing ? sn : (num(t.def) || (c.k === "seed" ? "random" : "-"));
    const col = set ? "var(--acc)" : passing ? "var(--ok)" : "var(--dim)";
    const rng = (t.min !== undefined && t.min !== null ? "from " + t.min : "") + (t.max !== undefined && t.max !== null ? (t.min !== undefined && t.min !== null ? " to " : "up to ") + t.max : "");
    const tip = t.name + " - " + (t.desc || "no description in its spec") + "\n"
      + (t.def !== undefined && t.def !== null ? "Its own default: " + num(t.def) : "No default in its spec") + (rng ? " · " + rng : "") + "\n"
      + (set ? "Set here: " + v + " - sent with every line. Click to change; empty puts its own back."
         : passing ? "SkyrimNet's " + sn + " arrives with the line and passes through. Click to set one here."
         : "Not sent - its own default stands. Click to set one.");
    if (P.edit === c.k && fm.fam === P.sel)
      return '<span class="chip sampchip" style="color:var(--acc)">' + c.emo + " " + c.lab + ' <input class="edit tsx-in" value="' + esc(set ? v : "")
        + '" placeholder="' + esc(num(t.def) || "empty = its own") + '"></span>';
    // taken once per voice, when its clone is prepared (Chatterbox, Pocket TTS): a change waits for the TTS's next start
    const held = /captured during/i.test(t.desc || "") && fm.fam === inUse() && P.started && String(P.started[c.k] || "") !== String(v || "");
    return '<span class="chip clickable sampchip" data-tsx="' + c.k + '" style="color:' + col + ";--sgl:" + col + (set ? ";font-weight:700" : "")
      + '" title="' + esc(tip + (held ? "\nTaken when a voice is first prepared: " + (P.started[c.k] || "its own default") + " is sent until the TTS restarts." : "")) + '">'
      + c.emo + " " + c.lab + " " + esc(shown) + (held ? ' <span style="color:var(--warn);font-weight:600">(\u27F3 restart)</span>' : "") + "</span>";
  }
  window.tsxDraw = function () {
    if (!P.sel) P.sel = inUse();
    const fm = famOf(P.sel) || SD.fams[0];
    const groups = [["Sampling", "How the next audio token is picked - the language-model part of a TTS. Greyed chips are ones this TTS does not take."],
                    ["Second stage", "A second sampler some TTS run beside the first: MOSS's text tokens, Qwen3-TTS's code predictor, BreezeTTS 2's depth decoder."],
                    ["Speech", "How fast and how expressively it speaks - only where the TTS itself has the control; a TTS without one has it greyed."],
                    ["Diffusion & guidance", "Steps, guidance and noise of the flow and diffusion TTS."],
                    ["Seed", "Empty: a new seed each line (or the TTS's own fixed seed, where it has one); a retry still asks with another."]];
    const live = fm.fam === inUse();
    const hold = document.getElementById("tsx-sect");
    const optsHtml = ttsEngOpts();
    let h = '<div class="tsect tfoldhead" data-key="ttsSampFold"><svg class="pgrparrow" viewBox="0 0 10 10" width="13" height="13" aria-hidden="true" style="transform:rotate(90deg)"><path d="M2.5 1.5 L8 5 L2.5 8.5 Z" fill="currentColor"></path></svg>TTS Samplers'
      + '<span class="qm" title="' + esc("The values sent to the TTS with every line, kept for each TTS on its own. What each TTS takes, its own defaults and their ranges are read from the installed audio.cpp's own spec (model_specs, beside its server) - greyed is what it does not take. Accent: set here and sent. Green: SkyrimNet's own value passing through (temperature and top-k). Grey: not sent - its own default, shown, stands. Right-click a chip for its TTS Guide entry.") + '">?</span></div>'
      + '<div class="tfold tsx-fold"><div class="row tsx-head" style="flex-wrap:nowrap;align-items:center">' + songSelHead("Samplers for")
      + '<select class="txt ttsengsel" id="tsx-fam" style="min-width:260px">' + optsHtml + '</select>'
      + '<span class="mandy tsx-use ' + (live ? "tsx-live" : "tsx-other") + '" title="' + esc(live ? "the TTS on the selector at the top - these are sent with every line now"
          : "not the TTS at the top: these are kept and sent once " + fm.label + " is chosen there") + '">' + (live ? "in use" : "not in use") + '</span>'
      + '<button class="stop tsx-reset" data-tsxreset="1" title="' + esc("Put back " + fm.label + "'s defaults: every chip here cleared"
          + (PIN[fm.fam] ? ", and " + Object.keys(PIN[fm.fam]).map(k => (k === "temp" ? "temperature " : "top-k ") + PIN[fm.fam][k]).join(" and ") + " pinned as a fresh install has them, so SkyrimNet's sliders do not move them" : "")
          + ". The other TTS keep theirs.") + '">\u21BA Reset to ' + esc(fm.label) + ' defaults</button></div>';
    groups.forEach(g => {
      const cs = SD.chips.filter(c => c.grp === g[0]);
      const any = cs.some(c => fm.take[c.k]);
      h += '<div class="row tsx-grp' + (any ? "" : " tsx-grpoff") + '"><span class="tsx-glab">' + ttsTitle(g[0], g[1]) + '</span><div class="tsx-chips">'
        + cs.map(c => chip(fm, c)).join("") + '</div></div>';
    });
    h += '</div>';
    hold.innerHTML = h;
    const sel = document.getElementById("tsx-fam");
    sel.value = fm.fam;
    enhanceSelects(hold);
    sel.addEventListener("change", e => { P.sel = e.target.value; P.edit = null; tsxDraw(); });
    hold.querySelectorAll("[data-tsx]").forEach(el => el.addEventListener("click", () => { P.edit = el.dataset.tsx; tsxDraw(); const i = hold.querySelector(".tsx-in"); if (i) { i.focus(); i.select(); } }));
    const inp = hold.querySelector(".tsx-in");
    if (inp) inp.addEventListener("keydown", e => { if (e.key === "Enter") { vals(P.sel)[P.edit] = inp.value.trim(); P.edit = null; tsxDraw(); } if (e.key === "Escape") { P.edit = null; tsxDraw(); } });
    hold.querySelector("[data-tsxreset]").addEventListener("click", () => { P.vals[P.sel] = Object.assign({}, PIN[P.sel] || {}); tsxDraw(); });
  };
  window.tsxInstall = function () {
    if (!document.getElementById("tsx-css")) {
      const s = document.createElement("style"); s.id = "tsx-css";
      s.textContent = ".tsx-fold{padding-bottom:6px}.tsx-head{gap:10px;margin:6px 0 14px}.tsx-head .selwrap{flex:0 1 300px}"
        + ".tsx-use{font-size:10.5px;padding:2px 9px;border-radius:999px;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap}"
        + ".tsx-live{color:var(--ok);border:1px solid rgba(63,221,120,.45);background:rgba(63,221,120,.08)}"
        + ".tsx-other{color:var(--warn);border:1px solid rgba(234,179,8,.45);background:rgba(234,179,8,.08)}"
        + ".tsx-reset{margin-left:auto;white-space:nowrap}"
        + ".tsx-grp{align-items:flex-start;gap:8px;margin:0 0 6px;flex-wrap:nowrap}.tsx-glab{flex:0 0 170px}.tsx-glab .ttl{margin:3px 0 0}"
        + ".tsx-chips{display:flex;flex-wrap:wrap;gap:2px 6px;flex:1 1 0;min-width:0}"
        + ".tsx-off{opacity:.28;cursor:not-allowed}.tsx-grpoff .tsx-glab{opacity:.45}"
        + ".tsx-in{width:64px !important;min-width:0 !important;max-width:64px !important;flex:0 0 64px !important;padding:1px 6px;height:22px;font-size:12px}";
      document.head.appendChild(s);
    }
    // the chips leave TTS Calibration - one place for them
    const old = document.getElementById("tts-samp-chips");
    if (old) { let e = old.previousElementSibling; if (e && e.classList.contains("ttl")) e.remove(); old.remove(); }
    const cal = Array.from(document.querySelectorAll(".tsect")).find(e => /TTS Calibration/.test(e.textContent));
    let hold = document.getElementById("tsx-sect");
    if (!hold) { hold = document.createElement("div"); hold.id = "tsx-sect"; cal.parentNode.insertBefore(hold, cal); }
    tsxDraw();
  };
})();
