// patch61 showcase: the Basalt Build map's layer titles, tensor names, hover cards and strip (items 1-4) and the size
// estimate (item 5), drawn with the patch60 panel's own helpers and classes (bcvMapHtml, bcvMx, bcvMxMode, convTier,
// bconvRow, swToggle, esc). Nothing here is wired: the controls are inert copies. The names and layer kinds are the Untied
// checkpoint's own (its index and config.json, read from Hugging Face); its shapes follow from that config - the panel
// reads each from its file's header. Every figure is an example.
(function () {
  const css = '<style id="p61css">'
    + '.p61cap{margin:20px 0 8px;color:var(--dim);font-size:12.5px}.p61cap b{color:var(--txt)}'
    + '.p61was{opacity:.55}'
    // the map, proposed: a wider label for the names, the layer kind's pill, the strip on one wrapping line
    + '.bcvmap.m61 .bcvlab{width:200px}'
    + '.bcvmap.m61 .bcvlab code,.bcvmap.m61 .bcvs code{font:10.5px Consolas,"SF Mono",monospace;color:#9fb6cc;margin-left:6px;letter-spacing:.02em}'
    + '.bcvmap.m61 .bcvlab b,.bcvmap.m61 .bcvs b{font-weight:600;color:#cfd6df}'
    + '.bcvmap.m61 .bcvstrip{flex-wrap:wrap;row-gap:6px;column-gap:0}'
    + '.bcvmap.m61 .bcvs{display:inline-flex;align-items:center;gap:6px;margin-right:22px;font-size:11.5px;color:var(--dim)}'
    + '.bcvmap.m61 .bcvnum{cursor:help}'
    + '.bcvmap.m61 .bcvnum i,.convkey .p61k{font-style:normal;display:inline-block;min-width:16px;padding:0 5px;border-radius:999px;line-height:15px}'
    + '.bcvmap.m61 .bcvnum.bcvfull i,.convkey .p61k{color:var(--acc);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--acc) 70%,transparent);font-weight:700}'
    + '.convkey .p61k{font-size:10px;text-align:center;margin-right:2px}'
    + '.bcvmap.m61 [data-tip]:hover{outline:1px solid color-mix(in srgb,var(--acc) 55%,transparent);outline-offset:1px}'
    // the hover card: the panel's own #qm-pop, its contents a small table
    + '.p61pop{max-width:640px;overflow-x:auto;padding:10px 12px;background:#12161d;border-radius:10px;font-size:12px;line-height:1.45;color:#dfe6ef;'
    + 'border:1px solid color-mix(in srgb,var(--acc) 40%,transparent);box-shadow:0 6px 18px -6px rgba(0,0,0,.8),0 0 10px -4px color-mix(in srgb,var(--acc) 60%,transparent)}'
    + '.tmh{font-size:12.5px;margin-bottom:2px}.tmh b{color:#eef2f7}.tmh .convcell{margin-left:4px}'
    + '.tmp{font:10.5px Consolas,"SF Mono",monospace;color:#7d8a99;margin:0 0 6px}'
    + '.tmt{border-collapse:collapse;width:100%}.tmt td{padding:2px 10px 2px 0;vertical-align:middle;white-space:nowrap}'
    + '.tmt td.n{font:11.5px Consolas,"SF Mono",monospace;color:#cfe3f5}.tmt td.s{font-variant-numeric:tabular-nums;color:#c4ccd6;text-align:right}'
    + '.tmt td.f{color:#c4ccd6}.tmt td.p{font:10.5px Consolas,"SF Mono",monospace;color:#7d8a99;padding-right:0}'
    + '.tmt .convcell{height:16px;min-width:0;width:auto;padding:0 6px;font-size:10px;cursor:default;margin-left:3px}'
    + '.tmn{margin-top:6px;color:#c4ccd6}.tmn b{color:var(--acc);font-weight:600}'
    + '.p61cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,470px),1fr));gap:12px;align-items:start}'
    + '.p61cards .p61lab{font-size:11.5px;color:var(--dim);margin:0 0 5px}'
    + '.p61cards .tmt td.s,.p61cards .tmt td.p{white-space:nowrap}'
    + '.p61new{box-shadow:0 0 0 1px color-mix(in srgb,var(--acc) 65%,transparent)}'
    + '.p61hrow{display:grid;grid-template-columns:16px minmax(0,1fr) auto;column-gap:10px;align-items:start;padding:8px 10px;border-radius:8px;margin-top:6px;background:rgba(255,255,255,.025)}'
    + '.p61hmark{font-weight:700;line-height:1.5}.p61hwords{min-width:0;margin-right:18px}.p61hhead{line-height:1.5}.p61hhead b{overflow-wrap:anywhere;margin-right:6px}'
    + '.p61hhead .hint{display:inline;width:auto}'
    + '.p61hbtns{display:flex;gap:6px;white-space:nowrap;justify-self:end}'
    + '@media (max-width:640px){.p61hrow{grid-template-columns:16px minmax(0,1fr)}.p61hwords{margin-right:0}.p61hbtns{grid-column:2;justify-self:start;margin-top:6px}}'
    + '.p61exp{border-radius:8px;overflow:hidden;background:#1c1f24;box-shadow:0 0 0 1px #2b2f37;font:12.5px "Segoe UI",system-ui,sans-serif}'
    + '.p61exp-bar{padding:6px 10px;background:#24282e;color:#c4ccd6;font-size:12px}'
    + '.p61exp-row{padding:4px 12px;color:#dfe6ef;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.p61exp-row.sel{background:#2d4a6b;box-shadow:inset 0 0 0 1px #4d7fb8}'
    + '</style>';

  // ------------------------------------------------------------------ the checkpoint, as the panel would send it
  const H = 2816, V = 262144, L = 30;
  const kinds = [];
  for (let i = 0; i < L; i++) kinds.push(i % 6 === 5 ? "full" : "sliding");          // layer_types: 5, 11, 17, 23, 29 full
  const CK = {
    pre: "model.language_model.layers.",        // a card's names below it, each as the checkpoint has it
    head: { name: "lm_head.weight", shape: [V, H], dtype: "BF16", file: "model-lmhead.safetensors", view: "model-00012-of-00012.safetensors" },
    embed: { name: "model.language_model.embed_tokens.weight", shape: [V, H], dtype: "BF16" },
    attn: {
      sliding: { what: "sliding attention over 1,024 tokens", heads: "16 query heads of 256 · 8 KV heads",
                 t: [["self_attn.q_proj.weight", [4096, H], "attn_q", "proj"], ["self_attn.k_proj.weight", [2048, H], "attn_k", "proj"],
                     ["self_attn.v_proj.weight", [2048, H], "attn_v", "proj"], ["self_attn.o_proj.weight", [H, 4096], "attn_output", "proj"],
                     ["self_attn.q_norm.weight", [256], "attn_q_norm", "norm"], ["self_attn.k_norm.weight", [256], "attn_k_norm", "norm"]] },
      full: { what: "full attention", heads: "16 query heads of 512 · 2 KV heads · keys used as values",
              t: [["self_attn.q_proj.weight", [8192, H], "attn_q", "proj"], ["self_attn.k_proj.weight", [1024, H], "attn_k", "proj"],
                  ["self_attn.o_proj.weight", [H, 8192], "attn_output", "proj"],
                  ["self_attn.q_norm.weight", [512], "attn_q_norm", "norm"], ["self_attn.k_norm.weight", [512], "attn_k_norm", "norm"]] } },
    mlp: [["mlp.gate_proj.weight", [2112, H], "ffn_gate"], ["mlp.up_proj.weight", [2112, H], "ffn_up"], ["mlp.down_proj.weight", [H, 2112], "ffn_down"]],
    experts: [["experts.gate_up_proj", [128, 1408, H], "experts", "x"], ["experts.down_proj", [128, H, 704], "experts", "x"],
              ["router.proj.weight", [128, H], "ffn_gate_inp", "router"], ["router.scale", [H], "", "fold"], ["router.per_expert_scale", [128], "", "fold"]],
    norms: [["input_layernorm.weight", [H], "attn_norm"], ["post_attention_layernorm.weight", [H], "post_attention_norm"],
            ["pre_feedforward_layernorm.weight", [H], "ffn_norm"], ["post_feedforward_layernorm.weight", [H], "post_ffw_norm"],
            ["pre_feedforward_layernorm_2.weight", [H], "pre_ffw_norm_2"], ["post_feedforward_layernorm_1.weight", [H], "post_ffw_norm_1"],
            ["post_feedforward_layernorm_2.weight", [H], "post_ffw_norm_2"], ["layer_scalar", [1], "layer_scalar"]],
    vision: 27
  };
  const n3 = function (x) { return Number(x).toLocaleString("en-US"); };
  const shp = function (s) { return s.map(n3).join(" × "); };
  const chip = function (ty) { return ty ? '<span class="convcell ' + convTier(ty) + '">' + esc(ty) + '</span>' : ""; };
  const row = function (name, shape, stored, form, pack) {
    return '<tr><td class="n">' + esc(name) + '</td><td class="s">' + (shape ? shp(shape) : "") + '</td><td class="f">' + esc(stored)
      + (form ? ' →' + chip(form) : "") + '</td><td class="p">' + esc(pack || "") + '</td></tr>';
  };
  const card = function (title, form, pre, rows, note) {
    return '<div class="tmh"><b>' + title + '</b>' + (form ? " " + form : "") + '</div>' + (pre ? '<div class="tmp">' + esc(pre) + '</div>' : "")
      + (rows ? '<table class="tmt">' + rows + '</table>' : "") + (note ? '<div class="tmn">' + note + '</div>' : "");
  };

  // ------------------------------------------------------------------ the cards: one builder per cell kind
  const mlpForm = function (F) { return F.mlpNvfp4 === "on" ? "NVFP4" : "FP8"; };
  const cards = {
    num: function (i) {
      const k = CK.attn[kinds[i]], full = kinds.map(function (x, j) { return x === "full" ? j : -1; }).filter(function (j) { return j >= 0; });
      return card("Layer " + i + " · " + k.what, "", "", "", k.heads + '<div style="margin-top:3px">full attention: layers ' + full.join(", ") + " - the other "
        + (L - full.length) + " sliding</div>");
    },
    attn: function (i) {
      const k = CK.attn[kinds[i]];
      return card("Layer " + i + " · " + (kinds[i] === "full" ? "full attention" : "sliding"), "· Attention →" + chip("FP8"), CK.pre + i + ".",
        k.t.map(function (t) { return row(t[0], t[1], "BF16", t[3] === "proj" ? "FP8" : "F32", "blk." + i + "." + t[2]); }).join(""),
        kinds[i] === "full" ? "no <b>v_proj</b> - keys used as values" : "");
    },
    mlp: function (i, F) {
      return card("Layer " + i + " · MLP", "→" + chip(mlpForm(F)), CK.pre + i + ".",
        CK.mlp.map(function (t) { return row(t[0], t[1], "BF16", mlpForm(F), "blk." + i + "." + t[2]); }).join(""),
        "<b>MLP in NVFP4</b> sets all " + L + " layers - a click here turns it " + (F.mlpNvfp4 === "on" ? "off" : "on"));
    },
    experts: function (i, F, mx, pick) {
      const f = mx[i] ? "MXFP8" : "NVFP4";
      return card("Layer " + i + " · Experts", "→" + chip(f) + (pick ? (mx[i] ? " clicked" : "") : ""), CK.pre + i + ".",
        CK.experts.map(function (t) {
          return row(t[0], t[1], "BF16", t[3] === "x" ? f : t[3] === "router" ? "F32" : "", t[3] === "fold" ? "folded in" : t[2] === "experts" ? "experts · layer " + i : "blk." + i + "." + t[2]);
        }).join(""),
        pick ? (mx[i] ? "a click takes it back to <b>NVFP4</b>" : "a click makes it <b>MXFP8</b>") : "<b>None</b> and <b>All</b> set every layer - turn <b>Layers</b> on to pick layers");
    },
    head: function (tied) {
      if (tied) return card("Output head · tied", "→" + chip("FP8"), "", row("embed_tokens.weight", [V, H], "BF16", "FP8", "output.weight"),
        "no lm_head.weight - the head is <b>embed_tokens</b>' rows, FP8 with a scale per row (output.scale)");
      return card("Output head", "→" + chip("FP8"), "", row(CK.head.name, CK.head.shape, "BF16", "FP8", "output.weight"),
        "FP8 rows with a scale per row (output.scale) · in <b>" + esc(CK.head.file) + "</b>, read in the Build's view as " + esc(CK.head.view));
    },
    embed: function () {
      return card("Embeddings", "→" + chip("BF16"), "", row("embed_tokens.weight", CK.embed.shape, "BF16", "BF16", "token_embd.weight"), "as stored");
    },
    norms: function () {
      return card("Norms and scalars · 8 a layer, ×" + L + ", and the final norm", "→" + chip("F32"), CK.pre + "N.",
        CK.norms.map(function (t) { return row(t[0], t[1], "BF16", "F32", "blk.N." + t[2]); }).join("")
        + row("model.language_model.norm.weight", [H], "BF16", "F32", "output_norm.weight"), "exact - F32 holds every BF16 value");
    },
    vision: function (off) {
      if (off) return card("Vision · left out", "", "", "", "Vision is set to <b>left out</b>: the pack has no vision tower");
      return card("Vision · " + CK.vision + " layers", "→" + chip("BF16"), "model.vision_tower.",
        row("encoder.layers.N.self_attn.*", null, "BF16", "BF16", "clip GGUF") + row("encoder.layers.N.mlp.*", null, "BF16", "BF16", "clip GGUF")
        + row("…norm.weight, std_scale, std_bias", null, "BF16", "F32", "clip GGUF") + row("patch_embedder.*", null, "BF16", "F32", "clip GGUF")
        + row("model.embed_vision.embedding_projection.weight", null, "BF16", "BF16", "mm.input_projection"),
        "written as llama.cpp's clip GGUF (vision/mmproj), kept as <b>Vision</b> says");
    }
  };
  const tipAttr = function (html) { return ' data-tip="' + esc(html) + '"'; };

  // ------------------------------------------------------------------ the map, proposed
  const map61 = function (F, opt) {
    opt = opt || {};
    const mx = bcvMx(F, L), pick = bcvMxMode(F, L) === "layers";
    const cell = function (g, i, ty, can, tip, extra) {
      const cls = ty ? convTier(ty) : "cnone";
      return '<span class="convcell ' + cls + (can ? "" : " clock") + (extra || "") + '"' + tipAttr(tip) + '>' + esc(ty || "—") + '</span>';
    };
    const st = function (lab, name, ty, tip) {
      return '<span class="bcvs"><b>' + lab + '</b><code>' + esc(name) + '</code>' + cell("s", -1, ty, false, tip) + '</span>';
    };
    let h = '<div class="bcvmap m61"><div class="bcvrow bcvstrip">'
      + st("Output head", opt.tied ? "embed_tokens · tied" : "lm_head", "FP8", cards.head(opt.tied))
      + st("Embeddings", "embed_tokens", "BF16", cards.embed())
      + st("Norms, scalars", "×" + (8 * L + 1), "F32", cards.norms())
      + st("Vision", CK.vision + " layers", F.vision === "off" ? "" : "BF16", cards.vision(F.vision === "off")) + '</div>';
    if (opt.stripOnly) return h + '</div>';
    const w = (opt.width || 1100) - 250, per = Math.max(8, Math.floor(w / 51));
    const rows = [["attn", "Attention", "q k v o", function () { return "FP8"; }, false],
                  ["mlp", "MLP", "gate up down", function () { return mlpForm(F); }, true],
                  ["experts", "Experts", "128 × gate_up down", function (i) { return mx[i] ? "MXFP8" : "NVFP4"; }, true]];
    for (let a = 0; a < L; a += per) {
      const b = Math.min(L, a + per), idx = [];
      for (let i = a; i < b; i++) idx.push(i);
      h += '<div class="bcvband"><div class="bcvrow"><span class="bcvlab">layer</span>' + idx.map(function (i) {
        return '<span class="bcvnum' + (kinds[i] === "full" ? " bcvfull" : "") + '"' + tipAttr(cards.num(i)) + '><i>' + i + '</i></span>';
      }).join("") + '</div>'
        + rows.map(function (r) {
          return '<div class="bcvrow"><span class="bcvlab"><b>' + r[1] + '</b><code>' + esc(r[2]) + '</code></span>' + idx.map(function (i) {
            const can = r[0] === "experts" ? pick : r[4];
            const tip = r[0] === "attn" ? cards.attn(i) : r[0] === "mlp" ? cards.mlp(i, F) : cards.experts(i, F, mx, pick);
            return cell(r[0], i, r[3](i), r[0] === "experts" ? true : can, tip);
          }).join("") + '</div>';
        }).join("") + '</div>';
    }
    return h + '<div class="convkey" style="margin-top:8px"><span><i class="convcell c16"></i>BF16, F32</span><span><i class="convcell c8"></i>FP8, MXFP8, Q8_0, INT8</span>'
      + '<span><i class="convcell c6"></i>Q6_K</span><span><i class="convcell c4"></i>NVFP4, IQ4_NL</span><span><i class="convcell c8 clock"></i>Basalt&#39;s converter sets it</span>'
      + '<span><i class="p61k">5</i>full attention - the other layers sliding, 1,024 tokens</span></div></div>';
  };

  // ------------------------------------------------------------------ the page's parts
  const g4 = { type: "gemma4", moe: true, layers: L };
  const F = { mlpNvfp4: "off", expertsMode: "layers", expertsMxfp8: "28-29", vision: "on" };
  const swRow = '<div class="pgrid" style="grid-template-columns:repeat(2,minmax(320px,1fr))">'
    + bconvRow("MLP in NVFP4", "mlp-nvfp4", swToggle(false, ""), "The MLP's projections as NVFP4; the attention's stay FP8")
    + bconvRow("Experts in MXFP8", "experts-mxfp8", '<span class="swrow" style="display:inline-flex;flex-wrap:wrap;gap:6px 22px">' + swToggle(false, "", "None")
      + swToggle(true, "", "Layers") + swToggle(false, "", "All") + '</span>', "The layers whose routed experts are MXFP8") + '</div>';
  const tens = '<h4 class="hubh3" style="margin-top:10px">2 &middot; Tensors</h4>';
  const pop = function (lab, html) { return '<div><div class="p61lab">' + lab + '</div><div class="p61pop">' + html + '</div></div>'; };
  const mx = bcvMx(F, L);
  const planLine = function (est) {
    return '<div class="hint" style="width:auto;margin-top:6px"><b>Rounds on</b> the CPU - convert.py rounds Gemma 4 on the CPU alone &middot; <b>Est. pack</b> '
      + est + ' (812.4 GiB free in Models Folder)</div>';
  };
  window.__m1 = css
    + '<div class="p61cap"><b>Hub › Converter › Basalt › Build</b> - Nimbz/Gemma-4-Irrlicht-Untied-26B-A4B, 30 layers; Layers on, 28 and 29 clicked (the owner&#39;s 16:43 picture)</div>'
    + '<div class="p61cap"><b>Today</b> - groups, no names; a tied head and an untied one look the same</div>'
    + '<div class="card set p61was">' + swRow + tens + bcvMapHtml(g4, F) + '</div>'
    + '<div class="p61cap"><b>Proposed</b> - the same three rows: each named by its tensors, the full-attention layers pilled, the rest of the checkpoint '
    + 'on the strip. <b>Hover</b> any cell, layer number or strip cell for its tensors</div>'
    + '<div class="card set">' + swRow + tens + map61(F) + '</div>';
  window.__m2 = '<div class="p61cap" style="margin-top:22px"><b>Proposed - the hover cards, open</b> (in the panel each opens on hover, as the path buttons&#39; do)</div>'
    + '<div class="p61cards">'
    + pop("Output head · this checkpoint", cards.head(false))
    + pop("Layer number 5", cards.num(5))
    + pop("Attention · layer 5 (full)", cards.attn(5))
    + pop("Attention · layer 4 (sliding)", cards.attn(4))
    + pop("MLP · layer 4", cards.mlp(4, F))
    + pop("Experts · layer 28 (clicked, Layers on)", cards.experts(28, F, mx, true))
    + pop("Norms, scalars", cards.norms())
    + pop("Vision", cards.vision(false))
    + pop("Embeddings", cards.embed())
    + pop("Layer number 4", cards.num(4))
    + '</div>';
  window.__m3 = '<div class="p61cap" style="margin-top:22px"><b>Proposed - a tied Gemma 4</b> (Gemma-4-26B-A4B-it, an example) with Vision left out: the head is <code>embed_tokens</code>&#39; rows, the vision cell dashed</div>'
    + '<div class="card set">' + map61({ mlpNvfp4: "off", expertsMode: "none", expertsMxfp8: "", vision: "off" }, { tied: true, stripOnly: true })
    + '<div class="p61cards" style="margin-top:10px">' + pop("Output head · tied", cards.head(true)) + pop("Vision · left out", cards.vision(true)) + '</div></div>'
    + '<div class="p61cap" style="margin-top:22px"><b>Item 5 - Today</b> - the untied head counted twice</div>'
    + '<div class="card set p61was">' + planLine("19.3 GiB") + '</div>'
    + '<div class="p61cap"><b>Item 5 - Proposed</b> - embed_tokens as stored, lm_head.weight FP8</div>'
    + '<div class="card set">' + planLine("17.9 GiB") + '</div>';

  // ------------------------------------------------------------------ item 6: File - Explorer on the pack's folder, the pack selected
  const GiB = 1073741824;
  const hist = [
    { id: "h1", ok: true, out: "Gemma-4-Irrlicht-Untied-26B-A4B.F8-EXP-NVFP4.basalt", at: "2026-12-20 17:14:11", card: "CPU", duration: "6 min 30 s",
      final: { ok: true, bytes: 17.16 * GiB }, here: true },
    { id: "h2", ok: false, out: "Gemma-4-Irrlicht-Untied-26B-A4B.F8-EXP-NVFP4-MLP-NVFP4.basalt", at: "2026-12-20 14:09:00", card: "CPU", duration: "1 s",
      error: "Basalt's converter ended with exit code 1 - its last line: convert: model-lmhead.safetensors is not a model-NNNNN-of-NNNNN shard and holds lm_head.weight, which would be dropped" },
    { id: "h3", ok: true, out: "Qwen4-35B-A3B-StyleTune.i1-NVFP4-DQ6_K-PLE-IQ4_NL-hq8.basalt", at: "2026-12-19 21:58:14", card: "CPU", duration: "8 min 6 s",
      imatrix: "Qwen4-35B-A3B-StyleTune.imatrix.gguf", final: { ok: true, bytes: 33.1 * GiB }, here: true },
    { id: "h4", ok: true, out: "Qwen4-35B-A3B-StyleTune.i1-NVFP4-DQ6_K-hq8.basalt", at: "2026-12-19 18:47:50", card: "CPU", duration: "7 min 1 s",
      imatrix: "Qwen4-35B-A3B-StyleTune.imatrix.gguf", final: { ok: true, bytes: 42.6 * GiB }, here: false }];
  // the proposed rows: bcvHistHtml's, with File between Log and Build again where the pack is in the Models Folder
  const hist61 = function (rows) {
    // the row in two columns (the owner, 17:42: "keep the text away from the close area of these buttons"): its words on the
    // left, wrapping inside their own column - the name, its facts, its Final Check or error - and the buttons in a column of
    // their own on the right, 28 px clear of the words, so no line runs up to or under them
    return '<div class="card set" style="margin-top:12px"><div class="hubhead2"><h3 class="hubh3">Build History</h3><span class="hint" style="width:auto">' + rows.length + ' recent builds</span></div>'
      + rows.map(function (r) {
          const fc = r.final || {};
          const fcTxt = (fc.ok ? ("Final Check OK · " + hubGb(fc.bytes)) : (r.error ? r.error : "")) + (r.ok && !r.here ? " · the pack is not in the Models Folder now" : "");
          return '<div class="hubrowx p61hrow">'
            + '<span class="p61hmark" style="color:' + (r.ok ? "var(--ok)" : "var(--err)") + '">' + (r.ok ? "✓" : "✖") + '</span>'
            + '<div class="p61hwords"><div class="p61hhead">'
            + '<b>' + esc(r.out) + '</b> <span class="hint">' + esc([r.at, r.card, r.duration, r.imatrix ? "imatrix: " + r.imatrix : ""].filter(Boolean).join(" · ")) + '</span></div>'
            + (fcTxt ? '<div class="hint" style="width:auto;margin-top:4px;color:' + (r.ok ? "var(--dim)" : "var(--err)") + '">' + esc(fcTxt) + '</div>' : "")
            + '</div><div class="p61hbtns">'
            + '<button class="stop">Log</button>'
            + (r.ok && r.here ? '<button class="stop" title="Windows&#39; Explorer on the Models Folder, ' + esc(r.out) + ' selected">File</button>' : "")
            + '<button class="stop">Build again</button></div></div>';
        }).join("") + '</div>';
  };
  const fcLine = function () {
    return '<h4 class="hubh3" style="margin-top:16px">Final Check</h4><div class="hubchecks">'
      + convMark("ok", "Gemma-4-Irrlicht-Untied-26B-A4B.F8-EXP-NVFP4.basalt read back: a version 2 pack, 10 sections, 17.2 GiB - gemma4, 262,144 context. "
        + "Drafters: assistant; vision: in it. It is on the Model menu of a card on Basalt.") + '</div>';
  };
  // File on the run's own line, after "written" - the accent's text button (button.go), as the owner marked it at 17:43
  const runEnd = function (withFile) {
    return '<div class="hint" style="width:auto;color:var(--ok);margin-top:4px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">'
      + '<span>✅ Gemma-4-Irrlicht-Untied-26B-A4B.F8-EXP-NVFP4.basalt written (6 min 30 s)</span>'
      + (withFile ? '<button class="go" style="padding:2px 6px" title="Windows&#39; Explorer on the Models Folder, the pack selected">File</button>' : "") + '</div>'
      + '<div style="margin-top:6px"><button class="stop">Dismiss</button></div>';
  };
  BCONV.histOpen = {};
  window.__f1 = '<div class="p61cap"><b>Hub › Converter › Basalt › Build</b> - a Build just finished (the owner&#39;s 17:22 picture)</div>'
    + '<div class="p61cap"><b>Today</b></div>'
    + '<div class="card set p61was">' + runEnd(false) + fcLine() + '</div>'
    + '<div class="p61cap"><b>Proposed</b> - <b>File</b> at the end of the run&#39;s &ldquo;written&rdquo; line, in the accent (the owner&#39;s 17:43 mark); it goes with the line at Dismiss - Build History keeps its own</div>'
    + '<div class="card set">' + runEnd(true) + fcLine() + '</div>'
    + '<div class="p61cap" style="margin-top:22px"><b>Build History - today</b></div>'
    + '<div class="p61was">' + bcvHistHtml({ history: hist }, false) + '</div>'
    + '<div class="p61cap"><b>Build History - proposed</b> - <b>File</b> between Log and Build again on a Build that finished; none on a failed one; '
    + 'a pack moved or deleted since (the last row, an example) says so and draws none. Each row&#39;s words wrap in their own column, the buttons in theirs, 28 px apart</div>'
    + hist61(hist)
    + '<div class="p61cap" style="margin-top:18px"><b>What File does</b> - Windows&#39; Explorer opens the Models Folder with the pack selected:</div>'
    + '<div class="card set" style="max-width:720px"><div class="p61exp"><div class="p61exp-bar">Models Folder</div>'
    + ['Gemma-4-Irrlicht-Untied-26B-A4B.F8-EXP-NVFP4.basalt', 'G4-LuneLight-v1.1-31B.F8-MLP-NVFP4-TEXT.basalt', 'Qwen4-35B-A3B-StyleTune.i1-NVFP4-DQ6_K-PLE-IQ4_NL-hq8.basalt']
        .map(function (f, i) { return '<div class="p61exp-row' + (i ? "" : " sel") + '">' + esc(f) + '</div>'; }).join("")
    + '</div><div class="hint" style="width:auto;margin-top:8px">The panel finds the file itself - the Final Check&#39;s own path, or the row&#39;s pack name '
    + 'in the Models Folder - and asks Explorer to select it; nothing is moved or changed. A remote viewer&#39;s page has no File.</div></div>';

  // ------------------------------------------------------------------ item 7: the Quality check's Reference list - the Imatrix list's layout
  const MB = 1048576;
  const refRow = function (on, title, meta, match, size, btn, dis) {
    return '<div class="hubrowx' + (on ? " convsel" : "") + '"><div class="hubgrid" title="' + (dis ? "not this pack&#39;s" : "use it") + '"' + (dis ? ' style="opacity:.75"' : "") + '>'
      + '<span class="convpick"><span class="hubdot"></span></span><span><span class="hubtitle hubmono">' + title + '</span>'
      + (meta ? '<span class="hubmeta"><span class="hubfield">' + meta + '</span></span>' : "") + '</span>'
      + '<span>' + match + '</span><span class="hubnum">' + size + '</span><span>' + (btn || "") + '</span></div></div>';
  };
  const grp = function (label, rows) { return rows.length ? '<div class="cbimgrp">' + label + '</div>' + rows.join("") : ""; };
  const mt = function (v, t) { return '<span style="color:' + hubVc(v) + '">' + t + '</span>'; };
  const famTip = "Built from Google&#39;s gemma-4-26B-A4B-it. Your pack is a fine-tune of that model, so its scores hold the fine-tune&#39;s own difference from Google&#39;s "
    + "model as well as the rounding. A reference built from the fine-tune&#39;s own BF16 checkpoint measures the rounding alone";
  const refList = function (st) {
    const g26 = refRow(st.hfOn, "ref_gemma4_26b_assistant.safetensors", "<span>jesdga/basalt-quality-v2 · gemma4-26b-a4b</span><span>Basalt&#39;s author&#39;s</span>"
      + "<span>417 conversations</span><span>220,423 assistant rows</span><span>vLLM 0.34.0</span>",
      st.official ? mt("ok", "built from this checkpoint - its index&#39;s SHA-256 is this pack&#39;s") : mt("note", "built from google/gemma-4-26B-A4B-it - the same model family") + " " + qmTip("", famTip),
      hubGb(96421070), '<button class="stop">Get now</button>');
    const here = st.got ? [refRow(st.pick === "got", "ref_gemma4_26b_assistant.safetensors", "<span>from jesdga/basalt-quality-v2 · gemma4-26b-a4b</span><span>417 conversations</span><span>220,423 assistant rows</span><span>vLLM 0.34.0</span>",
      mt("note", "built from google/gemma-4-26B-A4B-it - the same model family") + " " + qmTip("", famTip), hubGb(96421070), "")] : [];
    const added = st.own ? [refRow(st.pick === "own", "added/ref_irrlicht_untied_assistant.safetensors", "<span>417 conversations</span><span>220,423 assistant rows</span><span>vLLM 0.34.0</span>",
        mt("ok", "built from this checkpoint - its index&#39;s SHA-256 is this pack&#39;s"), hubGb(95.7 * MB), ""),
      refRow(false, "added/ref_qwen4_35b_assistant.safetensors", "<span>417 conversations</span><span>205,459 assistant rows</span>", mt("bad", "another model - Qwen4 35B A3B, another vocabulary"), hubGb(202788010), "", true)] : [];
    return '<div class="hublist cbimlist"><div class="hubfit" style="--hubcols:24px minmax(260px, 1fr) minmax(200px, 340px) max-content max-content">'
      + '<div class="hubgrid hubth"><span></span><span>Reference</span><span>Matches the pack</span><span>Size</span><span></span></div>'
      + grp("IN THE REFERENCES FOLDER", here) + grp("ADDED", added)
      + grp(qmTip("ON HUGGING FACE", "Basalt&#39;s author&#39;s published references (jesdga/basalt-quality-v2) - the assistant-only file of each model, listed where its model is this pack&#39;s "
          + "family. Chosen here, Quality check gets it first, checked against its checksum, into the References folder; Get now fetches it now."), st.got ? [] : [g26])
      + '<div class="cbimgrp">OTHER</div>' + refRow(st.pick === "none", "None", "<span>Quality check waits for a reference</span>", '<span class="hint">-</span>', "", "")
      + '</div></div>'
      + '<div class="lipsdrop convimdrop"><div class="hubrow" style="justify-content:center;margin:0"><span class="lipsdroptitle" style="color:var(--acc)">'
      + qmTip("Drop a reference here", ".safetensors - Basalt&#39;s quality-suite reference: read and matched by its own header, and listed under Added")
      + '</span><button class="stop">Add manually</button><button class="stop">Look again</button>' + qmTip("", "Asks Hugging Face again now - an answer is otherwise kept 15 minutes.") + '</div></div>';
  };
  const refTip = "A reference: the BF16 model&#39;s own answers on Basalt&#39;s fixed set of 417 conversations, as one .safetensors. Basalt&#39;s author publishes them for Gemma 4 12B, 26B A4B and 31B, "
    + "Qwen3.6 35B A3B, Qwen4 35B A3B, Mistral 5 Nano and Muse Glimmer 1.5 30B, each built from the official checkpoint. For a fine-tune, one built from its own BF16 checkpoint "
    + "measures the rounding alone - Basalt&#39;s tools/quality_suite with vLLM (Linux or WSL2); the panel installs nothing for it.";
  const qCard = function (st) {
    const name = st.official ? "Gemma-4-26B-A4B-it.F8-EXP-NVFP4.basalt" : "Gemma-4-Irrlicht-Untied-26B-A4B.F8-EXP-NVFP4.basalt";
    const refName = st.pick === "own" ? "ref_irrlicht_untied_assistant.safetensors" : st.pick === "none" ? "" : "ref_gemma4_26b_assistant.safetensors";
    return '<div class="card set"><h4 class="hubh3" style="margin-top:0">' + qmTip("Quality check", BCV_Q_TIP) + '</h4>'
      + '<div class="pgrid" style="grid-template-columns:1fr;gap:12px;margin-top:6px">'
      + bconvRow("Reference", "--quality", refList(st), refTip)
      + bconvRow("Smoke", "--smoke", swToggle(true, ""), "Basalt's own short slice of the conversations: minutes rather than an hour.") + '</div>'
      + (refName ? '<div class="bcvcmd" style="margin-top:10px">basalt-bench --model ' + esc(name) + ' --quality ' + esc(refName) + ' --smoke -o json</div>'
        + '<div class="hint" style="width:auto;margin-top:6px"><b>Runs on</b> RTX 3090 - held as a Build’s card while it runs'
        + (st.hfOn ? " &middot; gets the reference first (92 MiB)" : "") + '</div>' : "")
      + '<div class="row" style="gap:10px;margin-top:12px;align-items:center"><button class="mandybtn"' + (refName ? "" : " disabled") + '>Quality check</button>'
      + (refName ? "" : '<span class="hint" style="width:auto;color:var(--warn)">pick a reference first</span>') + '</div></div>';
  };
  BCONV.form = Object.assign({}, BCONV.form || {}, { qref: "", qsmoke: "on" });
  const qToday = bcvQualityHtml({ cards: [{ id: "g1", label: "RTX 3090", busy: [] }], bench: true }, {}, { name: "Gemma-4-Irrlicht-Untied-26B-A4B.F8-EXP-NVFP4.basalt", path: "x" }, false, false);
  window.__r1 = '<div class="p61cap"><b>Hub › Converter › Basalt › Build › Quality check</b> - under the Final Check of a pack just built</div>'
    + '<div class="p61cap"><b>Today</b> - a box and Choose…: any file, unread and unmatched</div>'
    + '<div class="card set p61was">' + qToday + '</div>'
    + '<div class="p61cap"><b>Proposed - your Untied pack, nothing fetched yet</b>: the published Gemma 4 26B A4B reference is offered, amber - it was built from Google&#39;s model, '
    + 'not from this fine-tune; chosen here, Quality check gets it first</div>' + qCard({ hfOn: true, pick: "hf" })
    + '<div class="p61cap"><b>Proposed - after Get now, and two references of your own added</b>: one built from the fine-tune&#39;s own checkpoint (green - it measures '
    + 'the rounding alone), and a Qwen4 one that is another model (red, not chosen)</div>' + qCard({ got: true, own: true, pick: "own" })
    + '<div class="p61cap"><b>Proposed - a pack of Google&#39;s own gemma-4-26B-A4B-it</b>: the published reference is green - its checkpoint&#39;s index matches</div>'
    + qCard({ official: true, hfOn: false, pick: "none" });
})();
