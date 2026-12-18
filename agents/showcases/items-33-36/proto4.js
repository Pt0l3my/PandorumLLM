// Round 4: the Sampler Guide's third tab, TTS - the written guide (the Sampler Guide's own cards) and the table of what each
// TTS takes, drawn from the installed audio.cpp's specs (here: v0.9.8's, window.__SD). On proto.js.
(function () {
  const SD = window.__SD;
  const P_ = (s) => "<p>" + s + "</p>";
  const NPC = (s) => "<p><b>For NPC voices:</b> " + s + "</p>";
  // [name, request field(s), chip keys, range, how]
  window.PG_TTS = [
    { name: "TTS: temperature", flag: "temperature", chips: ["temp"], range: "0 or more · the TTS's own default in the table",
      how: P_("How random each next sound token is. Most TTS here are language models over audio tokens: temperature sharpens the odds (lower) or flattens them (higher) before one is drawn. On a flow TTS the word means its noise: Pocket TTS's flow noise, Ming 3.0's flow (0 there still starts from seeded noise). Zero is greedy decoding where the spec says so - ZONOS, KittenTTS 2, Drama 3's first draws.")
        + NPC("higher gives livelier, more varied delivery and more slips; lower gives steadier, flatter lines. Very low on a token TTS walks it toward greedy decoding - the repeated-frame runaway the panel chased on Higgs (patch23). Start from the TTS's own default and move in small steps. SkyrimNet's own temperature passes through when nothing is set here.") },
    { name: "TTS: top-k", flag: "top_k", chips: ["top_k"], range: "0 or more · 0 off on some",
      how: P_("Only the k likeliest tokens may be drawn. 0 switches it off on BreezeTTS 2 and Qwen3-TTS; ZONOS applies it per codebook. Drama 3's default 4097 keeps every candidate - its spec says 30 can stall in long silences.")
        + NPC("audio.cpp ships Higgs at 30 rather than Boson's 50, saying the narrower one is less prone to ending a line early. SkyrimNet's own top-k passes through when nothing is set here.") },
    { name: "TTS: top-p", flag: "top_p", chips: ["top_p"], range: "0 - 1 · 1 off",
      how: P_("Keeps the smallest set of tokens that together cover p of the probability. 1 switches it off (on BreezeTTS 2, anything from 1); ZONOS2's default 0 switches it off too. Drama 3 applies it before top-k.")
        + NPC("narrowing it pushes a token TTS toward its single likeliest token - on Higgs that was the road to the repeated-frame take. Lower it a little at a time.") },
    { name: "TTS: min-p", flag: "min_p", chips: ["min_p"], range: "0 - 1",
      how: P_("Drops any token less likely than min-p times the likeliest one. Chatterbox, KittenTTS 2 and the two ZONOS take it.") + NPC("as top-p: raising it narrows the draw toward one token.") },
    { name: "TTS: repetition penalty", flag: "repetition_penalty", chips: ["rep"], range: "over 0 · its own scale per TTS",
      how: P_("Makes tokens already generated less likely. How far back it looks differs: KittenTTS 2 the last 50 tokens, silence and endings exempt; ZONOS within its repetition window, ZONOS2 once per distinct code. IndexTTS-2 and XTTS v2 default to 10 - their scale is not llama.cpp's. Higgs accepts it and does not use it, so its chip is faint.")
        + NPC("a guard against a voice stuck on one sound; far from the default it changes timbre and pacing.") },
    { name: "TTS: repetition window and codebooks", flag: "repetition_window / repetition_codebooks", chips: ["rep_win", "rep_cb"], range: "frames · codebooks, -1 all",
      how: P_("ZONOS's penalty looks at this many frames of each codebook's history (ZONOS2: 0 turns it off), over this many leading codebooks (-1: all - ten on ZONOS3, nine on ZONOS2).") },
    { name: "TTS: presence and frequency penalty", flag: "presence_penalty / frequency_penalty", chips: ["pres", "freq"], range: "0 - 1 · 0 off",
      how: P_("MioTTS's, as llama.cpp's: presence lowers a token once it has been used, frequency lowers it more each time it recurs.") },
    { name: "TTS: beam search", flag: "num_beams / length_penalty", chips: ["beams", "len_pen"], range: "beams 1 or more · length penalty",
      how: P_("IndexTTS-2 can keep several candidate continuations and pick the best: num_beams (3) is how many, length_penalty (0) tilts the pick toward longer or shorter ones.") + NPC("more beams cost time on every line.") },
    { name: "TTS: sampling on or off", flag: "do_sample", chips: ["sample"], range: "on | off",
      how: P_("Off is greedy decoding: the likeliest token every time, so the same text and voice give the same take. Qwen3-TTS ignores its temperature while off.") + NPC("greedy speech tends to sound flat and can loop; leave it on.") },
    { name: "TTS: second stage", flag: "text_* / subtalker_* / depth_temperature", chips: ["temp2", "top_k2", "top_p2", "sample2"], range: "as the first stage's",
      how: P_("Some TTS draw in two stages, each sampled: MOSS-TTS Local and MOSS-TTS-Nano sample text tokens beside the audio (text_temperature, text_top_k, text_top_p); Qwen3-TTS's code predictor - its subtalker - draws the rest of each frame's codebooks (subtalker_*); BreezeTTS 2's depth decoder draws the codebooks after the first (depth_temperature). The chips mean what the first stage's do, for that stage alone.") },
    { name: "TTS: Speech Rate", flag: "Speech Speed › Speech Rate", chips: [], range: "Auto · Very slow - Very fast",
      how: P_("The panel's tool for a TTS that has speed steps of its own: Higgs TTS 3 (its <|prosody:speed_...|> token at the start of every sentence), DramaBox (its stage direction), BreezeTTS 2 (its instruction), VoxCPM2 (its style prefix). <b>Auto</b>, the default: nothing added - the TTS's own pace, and a speed the dialogue model wrote reaches it as Audio Tags says. <b>Normal</b>: every speed tag taken out, none added. <b>Very slow</b> to <b>Very fast</b>: that step on every sentence, replacing the line's own.")
        + NPC("the natural way to change pace on these four: the voice itself speaks faster, nothing is stretched.") },
    { name: "TTS: Audio Speed", flag: "Speech Speed › Audio Speed", chips: [], range: "50% - 200% · 100% off",
      how: P_("The panel's tool for every TTS: it stretches the finished line, its pitch kept, after Speech Rate. Done before the line goes to SkyrimNet, lip sync and the kept takes; the calibration measures the line before it.")
        + NPC("small steps sound natural; far from 100% a stretched voice sounds less natural than one spoken at that pace - where a TTS has a speed of its own, use that first.") },
    { name: "TTS: speed", flag: "speed", chips: ["speed"], range: "over 0 · 1 = its own pace",
      how: P_("A TTS's own speed: OmniVoice multiplies its target length estimate by it, CosyVoice3 applies it to its mel frames before the vocoder, Reverb to its estimated length. Above 1 is faster.") },
    { name: "TTS: duration scale", flag: "duration_scale", chips: ["duration"], range: "over 0 · above 1 longer",
      how: P_("A multiplier on a line's length - above 1 is longer, so slower. DramaBox's default is 1.1 (its config), with a 3-second floor; IndexTTS-2 rescales the waveform's duration.") },
    { name: "TTS: speaking rate", flag: "speaking_rate_bps / speaking_rate_bucket", chips: ["rate"], range: "ZONOS3 bytes a second · ZONOS2 0 - 7",
      how: P_("ZONOS3-Mini: a target rate in UTF-8 bytes a second, mapped to one of its condition buckets. ZONOS2: a bucket from 0 to 7 added as a conditioning row; left empty there is none.") },
    { name: "TTS: pace", flag: "pace", chips: ["pace"], range: "speech | recording",
      how: P_("Which length of the voice sample Reverb's length estimate follows: speech, the default, counts only the time the sample spends speaking; recording counts the whole clip, its silences too.") },
    { name: "TTS: expression", flag: "exaggeration", chips: ["expr"], range: "0.5 its own",
      how: P_("How strongly Chatterbox exaggerates emotion. Taken when a voice is first prepared: a change waits for the TTS's next start, marked (⟳ restart) on its chip.") },
    { name: "TTS: emotion strength", flag: "emotion_alpha", chips: ["emo"], range: "0 - 1",
      how: P_("How strongly IndexTTS-2's emotion conditioning blends in. The panel sends 0.6 with the emotion it gives IndexTTS-2 from a line's tags; a value here wins.") },
    { name: "TTS: steps", flag: "num_inference_steps / residual_num_inference_steps", chips: ["steps", "steps2"], range: "1 or more",
      how: P_("How many passes a flow or diffusion TTS makes: per line, per coarse mel frame (VoxMel), or Reverb's main passes, which settle content and timing. VoxMel's residual steps default to its steps.")
        + NPC("more is usually cleaner and always slower - a few more steps on every line adds up over a session.") },
    { name: "TTS: guidance", flag: "guidance_scale", chips: ["cfg"], range: "per TTS · 0, 1 or below off",
      how: P_("Classifier-free guidance: how hard the TTS follows its conditioning over its unconditioned guess. What it guides differs: the text on VoxMel (0 off), the speaker on ZONOS3 (1 off), the flow on Ming 3.0; DramaBox enables it above 1.")
        + NPC("higher follows the voice and text more tightly and can sound strained; lower is looser.") },
    { name: "TTS: flow, speaker and spatio-temporal guidance", flag: "flow_guidance_scale / speaker_scale / speaker_guidance_scale / spatio_temporal_guidance_scale", chips: ["cfg_flow", "cfg_spk", "cfg_st"], range: "per TTS",
      how: P_("Chatterbox's S3Gen flow guidance; DotTTS's multiplier on the sample's speaker embedding and VoxMel's speaker guidance (0 off) - how closely the voice follows the sample; DramaBox's spatio-temporal guidance (above 0 on).") },
    { name: "TTS: schedule, noise and solver", flag: "shift / sigma / sampler_mode", chips: ["shift", "sigma", "solver"], range: "per TTS",
      how: P_("OmniVoice's shift skews its diffusion timesteps; Reverb's warps when it commits tokens - few early, most in the last passes. Ming 3.0's sigma is its flow's noise scale. DotTTS's solver: euler, its default, or midpoint and rk4, which evaluate more per step.") },
    { name: "TTS: masked-token decoding", flag: "position_temperature / class_temperature / layer_penalty_factor / codebook_penalty / remasking / remask_ratio", chips: ["pos_t", "cls_t", "layer_pen", "cb_pen", "remask", "remask_r"], range: "per TTS",
      how: P_("OmniVoice and Reverb fill a line's tokens in over several passes rather than in order. Position temperature: how freely they pick which positions to commit next; OmniVoice's class temperature: how its tokens are drawn there (0 greedy); layer and codebook penalties: which codebooks go first. Reverb's remasking lets later passes withdraw commits the model has come to doubt - remask ratio of them per new commit.") },
    { name: "TTS: polish", flag: "polish_bias / polish_guidance", chips: ["polish_b", "polish_g"], range: "per Reverb",
      how: P_("Reverb's two last passes: polish bias draws their attention to the sample's frames; polish guidance weighs the second against the first for its finer codebooks.") },
    { name: "TTS: noise clamp and end threshold", flag: "noise_clamp / eos_threshold", chips: ["noise", "eos"], range: "per Pocket TTS",
      how: P_("Pocket TTS's: noise clamp limits its flow noise (negative off); the end threshold moves how readily it hears the end of speech, and so where a line stops. Both taken when a voice is prepared.") },
    { name: "TTS: seed", flag: "seed", chips: ["seed"], range: "empty = random",
      how: P_("Empty: a new seed each line - or the TTS's own fixed one where its spec has a default (DramaBox and DotTTS 42, CosyVoice3 1986, VoxCPM2 1234, Ming 3.0 1895, M5-TTS 2026, LongCat 1024, BreezeTTS 2 0); OmniVoice keeps its session's state. A set seed gives the same take for the same text and voice; a retry asks with the next seed, so it is not the same take again.") }
  ];
  const FAMS = [["Sampling", ["TTS: temperature", "TTS: top-k", "TTS: top-p", "TTS: min-p", "TTS: repetition penalty", "TTS: repetition window and codebooks",
                               "TTS: presence and frequency penalty", "TTS: beam search", "TTS: sampling on or off", "TTS: second stage", "TTS: seed"]],
                ["Speech", ["TTS: Speech Rate", "TTS: Audio Speed", "TTS: speed", "TTS: duration scale", "TTS: speaking rate", "TTS: pace", "TTS: expression", "TTS: emotion strength"]],
                ["Diffusion & guidance", ["TTS: steps", "TTS: guidance", "TTS: flow, speaker and spatio-temporal guidance", "TTS: schedule, noise and solver",
                                          "TTS: masked-token decoding", "TTS: polish", "TTS: noise clamp and end threshold"]]];
  const num = v => v === null || v === undefined ? "" : v === true ? "on" : v === false ? "off" : String(v);
  // a card's "Taken by", from the specs: each TTS and its own default
  PG_TTS.forEach(function (p) {
    if (!p.chips.length) return;
    const by = SD.fams.map(fm => {
      const t = p.chips.map(k => fm.take[k]).filter(Boolean);
      if (!t.length || t.every(x => /does not consume|compatibility-only/i.test(x.desc))) return "";
      const d = t.map(x => num(x.def)).filter(Boolean);
      return fm.label + (d.length ? " " + d.join(" / ") : "");
    }).filter(Boolean);
    p.fleet = "Taken by " + (by.length ? by.join(" · ") : "none of the TTS here") + " - their own defaults, from audio.cpp's spec.";
  });
  function table() {
    const PIN = { higgs_audio_tts: { temp: 1, top_k: 1 }, zonos3: { temp: 1, top_k: 1 }, zonos2: { temp: 1, top_k: 1 }, audio8_tts: { temp: 1, top_k: 1 },
                  m5_tts: { temp: 1, top_k: 1 }, qwen3_tts: { temp: 1, top_k: 1 }, chatterbox: { temp: 1 } };
    const rows = SD.fams.map(fm => {
      let n = 0;
      const cells = SD.chips.map(c => {
        const t = fm.take[c.k]; if (!t) return "";
        const unused = /does not consume|compatibility-only/i.test(t.desc);
        if (!unused) n++;
        const v = num(t.def) || (c.k === "seed" ? "random" : "-");
        return '<span class="chip sampchip" style="color:var(--dim)' + (unused ? ";opacity:.4" : "") + '" title="' + esc(t.name + " - " + t.desc) + '">' + c.emo + " " + esc(c.lab)
          + (unused ? " - unused" : ' <b style="color:' + ((PIN[fm.fam] || {})[c.k] ? "var(--acc)" : "var(--txt)") + '">' + esc(v) + "</b>")
          + (/captured during/i.test(t.desc) ? ' <span style="color:var(--warn)">⟳</span>' : "") + "</span>";
      }).join("");
      return '<tr><th>' + esc(fm.label) + (fm.ref === "main" ? ' <span class="mandy" style="font-size:10px">main</span>' : "") + '</th><td class="tsg-n">' + n + '</td><td>' + cells + "</td></tr>";
    }).join("");
    return '<div class="pg-card tsg-tab"><table><thead><tr><th>TTS</th><th>#</th><th>Chips it takes - its own default</th></tr></thead><tbody>' + rows + "</tbody></table></div>";
  }
  window.tsgRender = function () {
    const sec = (a, b) => '<div class="pg-sec">' + a + '<span class="pg-sub">' + b + '</span></div>';
    const tabs = '<div class="subtabs" style="margin-bottom:14px">' + [["llama", "llama.cpp"], ["basalt", "Basalt"], ["tts", "TTS"]].map(x =>
      '<button data-v="' + x[0] + '"' + (x[0] === "tts" ? ' class="on"' : "") + '>' + x[1] + "</button>").join("") + "</div>";
    let h = tabs + sec("TTS samplers", "the voices' own dials, by audio.cpp's names")
      + '<div class="pg-intro">The chips of Audio › TTS › TTS Samplers and the two Speech Speed tools. What each TTS takes, its own defaults and its ranges come from the installed audio.cpp&#39;s spec - its <b>model_specs</b> folder - so the table below is that build&#39;s, and a newer audio.cpp brings its own. '
      + 'Nothing set means nothing sent: the TTS&#39;s own default stands, and SkyrimNet&#39;s temperature and top-k pass through. Right-click a chip there for its card here.</div>'
      + sec("Which chips each TTS takes", "audio.cpp v0.9.8&#39;s specs · ⟳ held until a restart · faint: accepted, unused · accent: pinned by Reset")
      + table();
    h += sec("The dials", "what each one does");
    const link = window.pgLink; window.pgLink = function (t) { return t; };
    try { h += pgFams(PG_TTS, FAMS); } finally { window.pgLink = link; }
    const pane = document.getElementById("ugpane-params");
    pane.innerHTML = h;
    pgEven(pane);
  };
  if (!document.getElementById("tsg-css")) {
    const st = document.createElement("style"); st.id = "tsg-css";
    st.textContent = ".tsg-tab{overflow-x:auto}.tsg-tab table{border-collapse:collapse;width:100%;font-size:12.5px}"
      + ".tsg-tab th,.tsg-tab td{border-bottom:1px solid var(--edge);padding:6px 8px;vertical-align:top;text-align:left}"
      + ".tsg-tab tbody th{white-space:nowrap;font-weight:600}.tsg-n{color:var(--dim);text-align:right}"
      + ".tsg-tab .sampchip{display:inline-block;padding:1px 6px 1px 0;margin-right:6px;cursor:help}";
    document.head.appendChild(st);
  }
})();
