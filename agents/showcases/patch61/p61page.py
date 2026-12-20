import json, re, sys
# Builds the patch61 showcase page from what p61drive.js drew in the patch60 panel, with the panel's own CSS, header and
# nav. python3 -I p61page.py IN_JSON OUT_HTML
d = json.load(open(sys.argv[1], encoding="utf-8"))


def inert(h):
    h = re.sub(r'\s(on[a-z]+)="[^"]*"', "", h)
    return re.sub(r'\sdata-act="[^"]*"', "", h)


header = re.sub(r"<img[^>]*>", "", inert(d["header"]))
header = re.sub(r'(<span class="ver[^"]*" id="ver")[^>]*>', r"\1>", header)
nav = inert(d["nav"]).replace('class="on"', 'class=""')
note = ('<div class="card" style="margin:0 0 16px;box-shadow:0 0 0 1px var(--warn);max-width:920px">'
        '<b style="font-size:1.05em;color:var(--warn)">Showcase - patch61, not built</b>'
        '<div class="hint" style="margin-top:6px;line-height:1.7">Drawn by the patch60 panel\'s own helpers and styles. '
        '<b>Every figure is an example</b>: the tensor names and layer kinds are the Untied checkpoint\'s own, its shapes follow from its config '
        '(the panel reads them from each file\'s header). The controls are copies and do nothing; the hover cards open.'
        '<div style="margin-top:4px">&bull; <b>Items 1-4:</b> on Basalt Build\'s map, each layer number shows its kind (the full-attention layers pilled), each row '
        'names the tensors it holds, each cell opens a card with its tensors - shape, form and name in the pack - and the strip names the rest of the '
        'checkpoint: the output head (lm_head, or embed_tokens when tied), the embeddings, the norms and the vision tower. No row is added. '
        '<b>Item 5:</b> the size estimate counts an untied head once.</div></div></div>')
script = """<script>
// the panel's hover card (#qm-pop, tipPop): a map cell's tensors on hover
{
  let pop = null, at = null;
  const hide = function () { if (pop) { pop.remove(); pop = null; at = null; } };
  document.addEventListener("mouseover", function (e) {
    const el = e.target.closest ? e.target.closest("[data-tip]") : null;
    if (!el || el === at) return;
    hide();
    at = el;
    pop = document.createElement("div");
    pop.id = "qm-pop";
    pop.innerHTML = el.getAttribute("data-tip");
    document.body.appendChild(pop);
    pop.style.maxWidth = "640px";
    const r = el.getBoundingClientRect();
    pop.style.left = Math.max(8, Math.min(window.innerWidth - pop.offsetWidth - 8, r.left - 12)) + "px";
    pop.style.top = (r.bottom + 8 + window.scrollY) + "px";
  });
  document.addEventListener("mouseout", function (e) {
    const el = e.target.closest ? e.target.closest("[data-tip]") : null;
    if (el && el === at && !(e.relatedTarget && el.contains(e.relatedTarget))) hide();
  });
  addEventListener("scroll", hide, { passive: true });
}
</script>"""
extra = (":root{color-scheme:dark}\nbody{overflow-x:clip}\n.p61v > *{max-width:1240px}\n"
         ".bcvmap{overflow-x:auto;max-width:100%}\n"
         "#qm-pop .tmh{font-size:12.5px;margin-bottom:2px}#qm-pop .tmh b{color:#eef2f7}#qm-pop .tmp{font:10.5px Consolas,'SF Mono',monospace;color:#7d8a99;margin:0 0 6px}"
         "#qm-pop .tmt{border-collapse:collapse}#qm-pop .tmt td{padding:2px 10px 2px 0;white-space:nowrap}\n"
         "@media (max-width:700px){header,nav{display:none}.wrap{display:block}main{box-sizing:border-box;max-width:100vw;"
         "padding-left:max(12px,env(safe-area-inset-left,0px))!important;padding-right:max(12px,env(safe-area-inset-right,0px))!important}"
         ".card{min-width:0}.pgrid{grid-template-columns:minmax(0,1fr)!important}.p61pop{overflow-x:auto}}\n"
         "@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}\n")
html = ("<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
        "<title>Patch61 showcase</title>\n"
        "<meta name=\"claude:search\" content=\"A showcase of a proposed tensor map for a local AI control panel's model converter: layer titles from the "
        "model's attention kinds, rows named by their tensors, hover cards with each tensor's shape, form and pack name, and a strip for the output head, "
        "embeddings, norms and vision tower. Dark panel mock-ups drawn with the panel's own styles.\">\n"
        "<style>\n" + d["css"] + "\n" + extra + "</style></head>\n<body>\n" + header + "\n<div class=\"wrap\">\n" + nav + "\n<main>\n" + note
        + '<div class="p61v" style="max-width:1240px">' + inert(d["__m1"]) + inert(d["__m2"]) + inert(d["__m3"]) + "</div>\n</main>\n</div>\n" + script + "\n</body></html>\n")
open(sys.argv[2], "w", encoding="utf-8").write(html)
print(len(html))
