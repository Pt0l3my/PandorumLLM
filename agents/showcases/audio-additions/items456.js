// SHOWCASE (patch55 items 4, 5 and 6), drawn with the patch53 panel's own helpers: the Song Generator with ACE Music V1
// Flash; the Voice Sample Cleaner with DialogueSidon2 and a sample's two voices; the voice check on each take. New parts
// carry an amber bar. Every figure is an example: nothing was measured.
window.__i456 = function () {
  const NEW = function (h) { return '<div class="i4new">' + h + '</div>'; };
  const row = function (label, tip, ctl, ref) {
    return '<div class="row i4row">' + songSelHead(label, tip) + (ref ? ref + ' ' : '') + ctl + '</div>';
  };
  // ================= ITEM 4: ACE Music V1 Flash in the Song Generator =================
  const packs = [["minimax_music3", "MiniMax Music 3", "8.1 GB", true], ["ace_step", "ACE-Step 1.5 Turbo", "6.2 GB", true],
                 ["heartmula", "HeartMuLa 3B", "", false], ["yue2", "YuE2 3B", "", false], ["ace_music", "ACE Music V1 Flash", "6.8 GB", true]];
  const chooser = '<div class="tsect">Song Generator</div><div class="row" style="flex-wrap:nowrap">' + songSelHead("SG Model")
    + '<select class="txt ttsengsel" id="i4-fam">' + packs.map(function (p) {
        return '<option value="' + p[0] + '"' + (p[0] === "ace_music" ? " selected" : "") + ' data-tags="' + esc(ttsLabels("audio.cpp", p[2], p[3])) + '">'
          + esc(p[1]) + '</option>'; }).join("") + '</select>'
    + '<button class="stop ttsgo" title="start the song server">\u25B6</button><button class="stop ttsrevert" title="Revert to default Song Generator settings">\u21BA</button></div>';
  const lic = "ACE Music v1 Flash Community License Agreement";
  const aceField = instField([
    instHead("SG model") + ' <button class="mandybtn">Download</button>',
    instPill("Q8_0", INST.dim) + " " + instPill("Present", INST.ok) + " " + instPill("Currently selected: ace-music-v1-flash-q8_0.gguf", INST.ok),
    instPill("F16", INST.dim) + " " + instPill("Not present", INST.warn),
    instPill("Q4_0", INST.dim) + " " + instPill("Not present", INST.warn)]
    .concat(modelLabelRows("auto - its plan picks the lyric language", lic, " (", [{ say: "experimental", tip: "audio.cpp's own status for ace_music: experimental" }])));
  const memRow = NEW(row("Memory saver", "audio.cpp: \u201CShortcut for CPU text encoding and waveform decoder tiles capped at 64 latent frames.\u201D "
      + "Less VRAM, a little slower. Applied when the song server starts.",
      swToggle(false, "")));
  // Song Creator: the page's own, with the fields ACE Music takes, then its own three
  const S0 = window.songSel;
  window.songSel = function () { return { packs: [], family: "ace_music", fields: ["seconds", "steps"], tags: {}, mixes: [], picks: [] }; };
  let creator = songMakeSect();
  window.songSel = S0;
  creator = creator.replace(/<div class="hint" style="color:var\(--dim\);line-height:1.6;margin-bottom:8px">Start the server above to make a song.<\/div>/, "");
  const num = function (id, label, tip, val, ph) {
    return '<div style="flex:1;min-width:110px">' + ttsTitle(label, tip) + '<input class="txt" id="' + id + '" placeholder="' + esc(ph || "") + '" value="' + esc(val || "") + '"></div>';
  };
  const aceOwn = NEW('<div class="row" style="gap:10px;flex-wrap:wrap;align-items:flex-end;margin-top:6px">'
    + num("i4-lang", "Vocal language", "ACE Music's lyric language code; auto (its default) lets its plan choose, zxx for instrumental.", "", "auto")
    + '<div style="flex:1;min-width:110px">' + ttsTitle("Sampler", "ACE Music's flow integration method: ab3 (its default) or euler.")
    + '<select class="txt" id="i4-sampler"><option value="">ab3 (its default)</option><option>euler</option></select></div>'
    + num("i4-loop", "Loop depth", "How many times its shared language-model core is visited, each with its own cache; its default is 2.", "", "2")
    + '<div style="flex:1;min-width:150px">' + ttsTitle("Score first", "ACE Music writes an ABC score before its music tokens (generate_score). Off by default.")
    + '<div style="padding-top:6px">' + swToggle(false, "") + '</div></div></div>');
  creator = creator.replace('<div id="songjob"', aceOwn + '<div id="songjob"');
  // its words: a description in prose, as audio.cpp names it ("Description of the music"), not ACE-Step's caption tags
  creator = creator.replace(/<label class="ttl" title="ACE-Step's caption[^"]*">Caption<span class="qm">\?<\/span><\/label>/,
      NEW(ttsTitle("Description", "How the song should sound, in a sentence or two - ACE Music reads a description: the genre, the instruments, the mood, the voice. "
        + "Lyrics go below; empty lyrics make an instrumental.")).replace('<div class="i4new">', '<div class="i4new" style="margin:0">'))
    .replace('placeholder="pop, uplifting, acoustic guitar, piano, warm, female vocal, mid-tempo"',
             'placeholder="A slow tavern ballad on lute and fiddle, with a warm female vocal and a quiet choir in the last chorus."');
  // the Song Creator's defaults where ACE Music's own differ: Seconds 30, Steps 15
  creator = creator.replace(/(id="song-seconds"[^>]*placeholder=")[^"]*"/, '$1auto (30)"').replace(/(id="song-steps"[^>]*value=")[^"]*"/, '$115"');
  window.__i4 = '<div id="dpane-song">' + chooser + aceField + memRow + creator + '</div>';
  // its download dialog, in item 18's rows, with its licence as a label
  window.__i4dl = '<div class="dlbox" style="max-width:640px;background:var(--bg);box-shadow:0 0 16px 5px #000,0 10px 30px rgba(0,0,0,.75);border-radius:10px;padding:18px 20px;line-height:1.6">'
    + '<div style="font-weight:600;font-size:15px">Select which model(s) to download.</div>'
    + '<div style="margin-top:10px;color:#fff">SG:  ACE Music V1 Flash <span class="mandy" style="margin-left:8px" title="' + esc(lic) + '">licence: ' + esc(lic) + '</span></div>'
    + '<div class="dllist">' + dlGroupHead("audio-cpp/ACE-Music-V1-Flash-GGUF")
    + dlFileRow({ key: "f16", name: "ace-music-v1-flash-f16.gguf", quant: "F16", label: "full precision", gib: "9.6 GiB", gbTip: "10.3 GB as Hugging Face lists it" })
    + dlFileRow({ key: "q8", name: "ace-music-v1-flash-q8_0.gguf", quant: "Q8_0", label: "audio.cpp's recommended package for lyrics", gib: "6.3 GiB", gbTip: "6.77 GB as Hugging Face lists it", rec: true, here: true, sel: true })
    + dlFileRow({ key: "q4", name: "ace-music-v1-flash-q4_0.gguf", quant: "Q4_0", label: "less weight memory", gib: "4.6 GiB", gbTip: "4.89 GB as Hugging Face lists it" })
    + '</div><div class="row" style="gap:10px;margin-top:14px"><button class="stop ttsdl">Download</button><button class="stop ttscx">Cancel</button>'
    + '<span class="dltotal" style="margin-left:auto;color:#d7dbe2;font-size:12.5px">1 chosen \u00B7 6.3 GiB</span></div></div>';

  // ================= ITEM 5: DialogueSidon2 in the Voice Sample Cleaner =================
  const C0 = window.cleanState;
  window.cleanState = function () { return { files: [{ step: "se", name: "mossformer2-se-48k-f32.gguf", here: true }, { step: "sr", name: "mossformer2-sr-48k-f16.gguf", here: true },
    { step: "iso", name: "voice-isolator-offline-f32.gguf", here: false, bytes: 256e6 }], licence: "Apache-2.0", loaded: ["se"] }; };
  let clean = cleanField();
  window.cleanState = C0;
  const sidonRows = NEW(instField([instHead("Two voices", "DialogueSidon2 splits a sample that holds two voices - another NPC, a player's line - into two "
      + "restored 24 kHz tracks, and the vault keeps the track that is the character's. Its track numbers are arbitrary, not identities.")
      + ' <button class="mandybtn">Download</button>',
    instPill("DialogueSidon2 Q8_0", INST.dim) + " " + instPill("Present", INST.ok),
    instPill("DialogueSidon2 F16", INST.dim) + " " + instPill("Not present - ~1.4 GB", INST.warn)]
    .concat(modelLabelRows("", "CC-BY-NC-4.0", " (", []))));
  const SAMPLES = [["malenord.wav", false], ["femalecommander.wav", true], ["malecommoner.wav", false], ["femaleyoungeager.wav", false]]
    .map(function (x, i) { return { name: "samples/" + x[0], size: 320000 + i * 41000, at: Date.now() / 1000 - 86400 * (i + 1), two: x[1] }; });
  window.__sampleSel = "samples/femalecommander.wav";
  let vault = songPlayerHtml(SAMPLES, "i5smp", "sample");
  // each clip gains a Separate button (the host's), at the end of its row
  vault = vault.split('</div></div></div>').join('</div></div><button class="stop i5sep" title="Separate two voices (DialogueSidon2)">\u2702</button></div>');
  window.__i5 = '<div id="dpane-tts"><div class="tsect">TTS Server</div>' + clean + sidonRows
    + '<div class="tsect">Sample Vault</div>' + NEW(vault) + '</div>';
  const bar = function (v, best) {
    return '<span class="i5bar"><span style="width:' + Math.round(v * 100) + '%;background:' + (best ? "var(--ok)" : "#4a5162") + '"></span></span>'
      + '<b style="color:' + (best ? "var(--ok)" : "var(--dim)") + '">' + v.toFixed(2) + '</b>';
  };
  const trk = function (name, len, v, best) {
    return '<div class="i5trk' + (best ? " best" : "") + '"><button class="stop optplay">\u25B6</button><span class="i5tn">' + esc(name) + '</span>'
      + '<span class="i5len">' + len + '</span><span class="i5sim" title="voice check (item 6): how close this track is to the whole recording - '
      + 'the character speaks most of it">' + bar(v, best) + '</span>' + (best ? '<span class="chip dlc dlc-rec">its voice</span>' : '<span></span>') + '</div>';
  };
  window.__i5dlg = '<div class="optbox" style="max-width:600px"><div class="row opt-top"><span class="opt-title">Two voices in femalecommander.wav</span>'
    + '<span style="flex:1"></span><button class="stop">\u2715</button></div>'
    + '<div style="margin:10px 0 4px">' + qmTip("Which track is hers", "DialogueSidon2 returns two tracks in no particular order. The voice check measures each "
      + "against the whole recording: the character speaks most of a sample, so the closer track is marked. Listen before you keep one.") + '</div>'
    + '<div class="i5trks">' + trk("the recording as it is", "11.4 s", 1, false).replace('<span class="i5sim"', '<span class="i5sim" style="visibility:hidden"')
    + trk("track 1", "8.9 s", 0.86, true) + trk("track 2", "2.6 s", 0.31, false) + '</div>'
    + '<div class="row" style="gap:10px;margin-top:14px;flex-wrap:wrap"><button class="go">Keep track 1</button><button class="stop">Keep track 2</button>'
    + '<button class="stop">Keep the recording</button></div></div>';

  // ================= ITEM 6: the voice check on each take =================
  const thr = '<span class="i6thr"><input type="range" min="0.30" max="0.95" step="0.01" value="0.65"><b>0.65</b></span>';
  window.__i6 = '<div id="dpane-tts"><div class="tsect">TTS Server</div>' + NEW(instField([
      instHead("Voice check", "Each take is measured against its sample by a speaker encoder (ReDimNet2+): a score of how alike the two voices are, "
        + "written to the line's record and the Audio Terminal, and marked below the threshold. It re-rolls nothing.")
        + ' <button class="mandybtn" title="fetch ReDimNet2+ from its upstream source (suprim/redimnet2-plus-onnx, sha256-checked) and convert it here with audio.cpp\u2019s own tools">Prepare</button>',
      instPill("ReDimNet2+ (converted here)", INST.dim) + " " + instPill("Present", INST.ok),
      instPill("WeSpeaker", INST.dim) + " " + instPill("waits for audio.cpp\u2019s own package", INST.warn)]
      .concat(modelLabelRows("", "Apache-2.0", " (", []))))
    + NEW('<div class="row i4row">' + songSelHead("Check each take", "Measure every take's voice against its sample, on the TTS card: "
      + "about 10 ms a take (an example).") + swToggle(true, "") + '</div>'
      + '<div class="row i4row">' + songSelHead("Mark below", "A take scoring under this is marked in amber. Thresholds are the encoder's own: "
      + "audio.cpp says to recalibrate when the encoder changes, so each encoder keeps its own.") + thr + '</div>')
    + '<div class="tsect">Audio Terminal</div>'
    + NEW('<div class="opt-log i6term">' + [
        ["02:51:12", "\u2713", "femalecommander", "\u201CThe road north is closed until the thaw.\u201D", "3.4 s in 0.71 s", 0.91, false],
        ["02:51:19", "\u2713", "malenord", "\u201CWatch yourself, stranger.\u201D", "1.6 s in 0.38 s", 0.88, false],
        ["02:51:31", "\u26A0", "malebrute", "\u201CYou'll pay for that.\u201D", "1.9 s in 0.44 s", 0.52, true],
        ["02:51:40", "\u2713", "femaleyoungeager", "\u201COh! I didn't see you there.\u201D", "2.2 s in 0.50 s", 0.84, false]]
      .map(function (l) {
        return '<div><span class="opt-lt">' + l[0] + '</span> ' + l[1] + ' ' + esc(l[2]) + ' ' + esc(l[3]) + ' \u00B7 ' + esc(l[4]) + ' \u00B7 '
          + '<span class="i6v' + (l[6] ? " low" : "") + '" title="voice check: this take against its sample">voice ' + l[5].toFixed(2)
          + (l[6] ? " - below 0.65" : "") + '</span></div>';
      }).join("") + '</div>') + '</div>';

  const css = document.createElement("style");
  css.textContent = [
    ".i4new{box-shadow:inset 3px 0 0 var(--warn);padding-left:10px;margin:6px 0}",
    ".i4row{gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0}",
    ".i5sep{min-width:0;padding:2px 8px;margin-left:6px}",
    ".i5trks{display:flex;flex-direction:column;gap:12px;margin-top:8px}",
    ".i5trk{display:grid;grid-template-columns:auto minmax(0,1fr) auto minmax(120px,190px) 70px;gap:10px;align-items:center;"
      + "background:#101318;border-radius:10px;padding:8px 12px;box-shadow:0 0 16px -1px rgba(0,0,0,.9)}",
    ".i5trk.best{box-shadow:0 0 11px -2px color-mix(in srgb,var(--ok) 70%,transparent)}",
    ".i5tn{color:#fff;font-weight:600}.i5len{color:var(--dim);font-size:12px;font-variant-numeric:tabular-nums}",
    ".i5sim{display:flex;align-items:center;gap:8px;font-size:12px}",
    ".i5bar{flex:1;height:6px;border-radius:3px;background:#22262e;overflow:hidden;display:block}.i5bar span{display:block;height:100%}",
    ".i6thr{display:inline-flex;align-items:center;gap:10px}.i6thr input{width:200px;accent-color:var(--acc)}",
    ".i6v{color:var(--ok)}.i6v.low{color:var(--warn);font-weight:700}",
    ".i6term{max-height:none}"].join("\n");
  document.head.appendChild(css);
};
