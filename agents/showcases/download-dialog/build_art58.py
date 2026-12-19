import json, re
# Builds the download dialog showcase: patch53's TTS dialog beside item 18's proposal, with the panel's own CSS.
d = json.load(open("shots/dl.json", encoding="utf-8"))
css = open("panel53.css", encoding="utf-8").read()


def inert(h):
    h = re.sub(r'\s(on[a-z]+)="[^"]*"', "", h)
    return re.sub(r'\sdata-act="[^"]*"', "", h)


note = ('<div class="card" style="margin:0 0 18px;box-shadow:0 0 0 1px var(--warn);max-width:1320px">'
        '<b style="font-size:1.05em;color:var(--warn)">Showcase - patch55 item 18, the download dialogs\' file rows, not built</b>'
        '<div class="hint" style="margin-top:6px;line-height:1.7">Drama 3\'s TTS download dialog: on the left as patch53 draws it '
        '(its own <code>ttsFilePick</code>), on the right as proposed. Click the proposed rows to choose them.'
        '<br>&bull; <b>A row</b>: a check, the file\'s name with its size at the right, and under it its quant, a <b>recommended</b> chip '
        'where it is, its description, and its state (downloaded, obsolete, update available). No numbers, no grey sentence.'
        '<br>&bull; <b>The boxes</b> have no border: a black glow sets each off, with room between them. <b>Chosen</b>, the black glow '
        'gives way to the accent\'s around the whole box, and its check fills - the text is not lit. A chosen downloaded file says '
        '&#8635; downloads again.'
        '<br>&bull; <b>Recommended</b> is the pack\'s own pick where the repository lists it - for Drama 3 the file audio.cpp names as its '
        'default package; otherwise the first file in the panel\'s quant order (Q8_0, Q6_K, Q6_0, Q5_K, Q5_1, Q5_0, Q4_K, Q4_1, Q4_0).'
        '<br>&bull; <b>Grouped by source</b>, each group headed by its link, largest file first; the footer\'s Source lines and '
        '"Recommended model" go, as the rows now say both. Under the buttons: how many are chosen, and their size.'
        '<br>&bull; <b>Fixed with it</b>: the sixth file read as F32 - the first type in its name - though it is Q4_K experts; it is read past '
        'the float now, and has its label. The SG dialog takes the same rows.</div></div>')
cols = ('<div class="dlcols"><div><div class="dlh">Now (patch53)</div>' + inert(d["now"]) + '</div>'
        '<div><div class="dlh">Proposed</div>' + inert(d["prop"]) + '</div></div>')
script = """<script>
{
  const rows = Array.from(document.querySelectorAll(".dlbox .dlrow"));
  const tot = document.querySelector(".dltotal");
  const gib = function (r) { return parseFloat((r.querySelector(".dlsize") || {}).textContent || "0") || 0; };
  const sum = function () {
    const on = rows.filter(function (r) { return r.classList.contains("sel"); });
    if (tot) tot.textContent = on.length ? on.length + " chosen \\u00B7 " + on.reduce(function (a, r) { return a + gib(r); }, 0).toFixed(1) + " GiB" : "nothing chosen";
  };
  rows.forEach(function (r) {
    const flip = function () { r.classList.toggle("sel"); r.setAttribute("aria-checked", r.classList.contains("sel") ? "true" : "false"); sum(); };
    r.addEventListener("click", flip);
    r.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); } });
  });
  sum();
}
</script>"""
extra = (d["css"] + "\n:root{color-scheme:dark}\nbody{overflow-x:clip;padding:24px max(16px,env(safe-area-inset-right,0px)) 24px max(16px,env(safe-area-inset-left,0px))}\n"
         ".dlcols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,560px),1fr));gap:28px;max-width:1320px;align-items:start}"
         ".dlcols > div{min-width:0}.dlh{font-size:12.5px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--dim);margin:0 0 8px}"
         "#ttsfiles,.dlcols > div > div:not(.dlh){max-width:640px}"
         "@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important}}\n")
html = ("<!DOCTYPE html>\n<html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
        "<title>Download dialog showcase</title>\n"
        "<meta name=\"claude:search\" content=\"A before-and-after showcase of a local AI control panel's model download dialog: Drama 3's "
        "GGUF files as tidy rows with a check, name, size, quant chip, description and state, grouped by source, the chosen row outlined.\">\n"
        "<style>\n" + css + "\n" + extra + "</style></head>\n<body>\n" + note + cols + "\n" + script + "\n</body></html>\n")
open("art58/index.html", "w", encoding="utf-8").write(html)
print(len(html))
