// SHOWCASE (patch55 item 18): the download dialogs' file rows, tidied. One row builder for the TTS and SG dialogs
// (ttsFilePick, songPickDialog): a check column, the file's name with its size at the right, and under it its quant as
// a chip, its label as plain text, and its state as chips. The chosen row is outlined - the box, not the text, is lit.
// Rows sit under their source, whose link heads them; the footer's Source lines and "Recommended model" go.
window.__dlInject = function () {
  window.dlFileRow = function (o) {
    // o: {key, name, quant, label, gib, gbTip, rec, here, obsolete, update, withTxt, sel}
    const st = o.here ? '<span class="chip dlc dlc-ok">downloaded</span>'
      : o.obsolete ? '<span class="chip dlc dlc-warn">obsolete</span>'
      : o.update ? '<span class="chip dlc dlc-warn">update available</span>' : "";
    const again = o.here ? "\u21BB downloads again" : (o.obsolete || o.update) ? "\u21BB replaces it" : "";
    return '<div class="dlrow' + (o.sel ? " sel" : "") + '" data-f="' + esc(o.key) + '" role="checkbox" aria-checked="' + (o.sel ? "true" : "false") + '" tabindex="0">'
      + '<span class="dlck" aria-hidden="true"></span>'
      + '<span class="dlname" title="' + esc(o.name) + '">' + esc(o.name) + '</span>'
      + '<span class="dlsize" title="' + esc(o.gbTip || "") + '">' + esc(o.gib || "") + '</span>'
      + '<span class="dlmeta">' + (o.quant ? '<span class="chip dlc dlc-q">' + esc(o.quant) + '</span>' : "")
      + (o.rec ? '<span class="chip dlc dlc-rec">recommended</span>' : "")
      + (o.label ? '<span class="dllab">' + esc(o.label) + '</span>' : "")
      + (o.withTxt ? '<span class="dllab dldim">' + esc(o.withTxt) + '</span>' : "") + '</span>'
      + '<span class="dlstate">' + st + (again ? '<span class="dlagain">' + again + '</span>' : "") + '</span>'
      + '</div>';
  };
  window.dlGroupHead = function (repo) {
    const url = "https://huggingface.co/" + repo;
    return '<div class="dlgrp"><a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(repo) + ' \u2197</a></div>';
  };
  const css = document.createElement("style");
  css.textContent = [
    ".dllist{margin-top:6px;max-height:52vh;overflow:auto;display:flex;flex-direction:column;gap:16px;padding:12px 12px 14px}",
    ".dlgrp{margin:4px 0 -6px;font-size:12px;letter-spacing:.02em}.dlgrp:first-child{margin-top:0}",
    ".dlgrp a{color:#5aa8ff;text-decoration:none}.dlgrp a:hover{text-decoration:underline}",
    ".dlrow{display:grid;grid-template-columns:22px minmax(0,1fr) auto;grid-template-areas:'ck name size' '. meta state';"
      + "column-gap:10px;row-gap:3px;align-items:center;padding:9px 13px;border-radius:10px;cursor:pointer;"
      // no border: a black glow sets the box off, as the provider rows' does (.prov)
      + "background:#101318;border:none;box-shadow:0 0 16px -1px rgba(0,0,0,.9);transition:box-shadow .18s,background .18s}",
    ".dlrow:hover{background:#141820}",
    ".dlrow:focus-visible{outline:2px solid var(--acc);outline-offset:2px}",
    // chosen: the black glow gives way to the accent's, around the whole box
    ".dlrow.sel{box-shadow:0 0 11px -2px color-mix(in srgb,var(--acc) 75%,transparent),0 0 3px 0 color-mix(in srgb,var(--acc) 55%,transparent);background:#12160f}",
    ".dlck{grid-area:ck;width:16px;height:16px;border-radius:50%;border:1.5px solid #4a5162;box-sizing:border-box;"
      + "display:flex;align-items:center;justify-content:center;font-size:11px;line-height:1;color:#0b0d10}",
    ".dlrow.sel .dlck{background:var(--acc);border-color:var(--acc)}.dlrow.sel .dlck::after{content:'\\2713';font-weight:900}",
    ".dlname{grid-area:name;color:#fff;font-size:13.5px;font-weight:600;min-width:0;overflow-wrap:anywhere;line-height:1.35}",
    ".dlsize{grid-area:size;color:#d7dbe2;font-size:12.5px;font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}",
    ".dlmeta{grid-area:meta;display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0;font-size:12px}",
    ".dlstate{grid-area:state;display:flex;align-items:center;gap:8px;justify-content:flex-end;white-space:nowrap;font-size:11.5px}",
    ".dllab{color:#aeb4bf;flex:1 1 200px;min-width:0;line-height:1.45}.dldim{color:var(--dim)}",
    ".chip.dlc{font-size:10.5px;padding:1px 8px;line-height:1.5}",
    ".dlc-q{color:var(--acc);font-weight:700}.dlc-rec{color:var(--ok);border:1px solid color-mix(in srgb,var(--ok) 55%,transparent)}",
    ".dlc-ok{color:var(--ok)}.dlc-warn{color:var(--warn)}",
    ".dlagain{display:none;color:var(--dim)}.dlrow.sel .dlagain{display:inline}"].join("\n");
  document.head.appendChild(css);
  // the TTS dialog's box, as ttsFilePick draws it, with the new rows
  window.__dlProposed = function (data) {
    const files = data.files, pick = data.pick;
    const gib = function (b) { return b ? (b / 1073741824).toFixed(1) + " GiB" : ""; };
    const gb = function (b) { return b ? (b / 1e9).toFixed(1) + " GB as Hugging Face lists it" : ""; };
    const repos = []; files.forEach(function (f) { if (repos.indexOf(f.repo) < 0) repos.push(f.repo); });
    const body = repos.map(function (r) {
      return dlGroupHead(r) + files.filter(function (f) { return f.repo === r; }).sort(function (a, b) { return b.bytes - a.bytes; })
        .map(function (f) {
          return dlFileRow({ key: f.name, name: f.name, quant: f.quant, label: f.label, gib: gib(f.bytes), gbTip: gb(f.bytes),
                             rec: f.name === pick, here: f.here, sel: f.name === pick });
        }).join("");
    }).join("");
    return '<div class="dlbox" style="max-width:640px;width:100%;background:var(--bg);box-shadow:0 0 16px 5px #000, 0 10px 30px rgba(0,0,0,.75);'
      + 'border-radius:10px;padding:18px 20px;line-height:1.6;box-sizing:border-box">'
      + '<div style="font-weight:600;font-size:15px">Select which model(s) to download.</div>'
      + '<div style="margin-top:10px;color:#ffffff">TTS:  ' + esc(data.pack) + '</div>'
      + '<div class="dllist">' + body + '</div>'
      + '<div class="row" style="gap:10px;margin-top:14px;flex-wrap:wrap"><button class="stop ttsdl">Download</button><button class="stop ttscx">Cancel</button>'
      + '<span class="dltotal" style="margin-left:auto;color:#d7dbe2;font-size:12.5px">1 chosen \u00B7 22.9 GiB</span></div></div>';
  };
};
