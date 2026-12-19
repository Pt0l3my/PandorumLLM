// SHOWCASE (patch55 item 11): the User Guide's Caching Guide, drawn with the panel's own guide blocks (ugIntro, hgStep,
// ugList), its blue reference text (pgRefSpan: a setting's [flag], opening its Sampler Guide entry; v3 puts every flag the
// guide names into an entry, so none is grey), and the provider card's own Cache switch and chips (swToggle). Proposed parts
// carry an amber mark.
(function () {
  const Bd = function (x) { return "<b>" + x + "</b>"; };
  const C = function (x) { return "<code>" + x + "</code>"; };
  const P = '<span class="pill loading" style="margin-left:6px">proposed</span>';
  const P0 = P.replace("margin-left:6px", "margin-left:0");
  const N = function (x) { return '<span style="color:var(--acc)">' + x + "</span>"; };
  const W = function (x) { return '<span style="color:var(--warn)">' + x + "</span>"; };
  const R = function (entry, flag) { return pgRefSpan(entry, flag); };                 // blue: opens its Sampler Guide entry
  const S = function (label, entry, flag) { return Bd(label) + " " + R(entry, flag); }; // a card row, as the card names it
  const table = function (head, rows) {
    return '<table style="width:100%;border-collapse:collapse;margin-top:8px;font-size:13px">'
      + "<tr>" + head.map(function (h) { return '<th style="text-align:left;color:var(--dim);font-weight:600;padding:4px 10px 4px 0;border-bottom:1px solid var(--line)">' + h + "</th>"; }).join("") + "</tr>"
      + rows.map(function (r) { return "<tr>" + r.map(function (c) { return '<td style="padding:5px 10px 5px 0;border-bottom:1px solid var(--line);vertical-align:top">' + c + "</td>"; }).join("") + "</tr>"; }).join("")
      + "</table>";
  };
  // the provider card's own row, as patch53 draws it: the Cache switch and the chip beside it
  const provRow = function (on, chip) {
    return '<div class="row" style="gap:10px;align-items:center;flex-wrap:wrap;margin:8px 0 4px;padding:8px 12px;'
      + 'border-radius:10px;background:var(--bg)">'
      + '<span class="hint" style="margin:0">Dialogue</span>'
      + swToggle(on, 'title="Keep this prompt in a KV slot of its own"', "Cache") + R("Provider cache", "id_slot")
      + (chip || "") + "</div>";
  };
  const chipOk = '<span class="chip" title="its own KV slot on this server - nothing else can evict it">slot 2 · 7680 tok/slot</span>';
  const chipNo = '<span class="chip" style="color:var(--warn)">no slot free · Parallel slots is 2</span>';

  const how = ugIntro("Caching Guide",
      "Every SkyrimNet request is one long prompt - the provider's instructions, the characters' bios, the scene, the memories "
      + "and the latest turns - and the engine reads all of it before it writes the first word. That reading is the "
      + Bd("prompt processing") + " in the speed figures, and on a long prompt it is most of the wait. Most of a prompt starts "
      + "exactly as the same provider's last one did. An engine that kept what it read reads only the new end.<br>"
      + "This guide shows where llama.cpp and Basalt keep a prompt, what each place costs, and how to set them on this panel. "
      + "Blue " + R("Context size", "--ctx-size") + " text opens that setting in the Sampler Guide.")
    + hgStep(1, "What can be reused",
      ugList([
        Bd("The start of a prompt, token for token.") + " Reuse stops at the first token that differs; everything after it is read again. "
          + "A prompt that changes near its top - a time, a reordered list - gains little.",
        Bd("On the same server only.") + " A prompt kept by one server does nothing for another, and a kept prompt is dropped "
          + "when the model or its settings change.",
        Bd("Both engines already keep the slot's last prompt.") + " Everything below is about keeping more of them, for longer, "
          + "or sharing one between requests."]))
    + hgStep(2, "The provider card's Cache switch",
      "One switch on each provider card, next to Thinking. With it on, the provider's prompt gets a slot of its own on its "
      + "server, so no other provider's prompt can push it out; its fixed start is read once and reused on every call."
      + provRow(true, chipOk)
      + ugList([
        Bd("slot 2 · 7680 tok/slot") + " (an example) - the slot it holds, and the context each slot of that server gets. Slot 0 is "
          + "left for every provider without Cache.",
        "On a server with too few slots the chip turns amber:" + provRow(true, chipNo)
          + "raise that server's " + S("Parallel slots", "Concurrency (parallel slots)", "--parallel")
          + " to the cached providers plus one, and its " + S("Context size", "Context size", "--ctx-size")
          + " with it - the context is divided between the slots.",
        "How each engine keeps the slot: llama.cpp by " + C("id_slot") + " (its tab, step 1); Basalt by a session id "
          + P0 + " (its tab, step 1).",
        "The switch's own " + R("Provider cache", "id_slot") + " reference opens a new Sampler Guide entry " + P0 + "."]))
    + hgStep(3, "Where a prompt is kept",
      table(["Place", "What it holds", "What it costs"], [
        [Bd("The slot (VRAM)"), "The last prompt each slot read.", "Nothing more - until another prompt takes the slot."],
        [Bd("System RAM"), "Prompts a slot gave up, brought back when they return.", "RAM; bringing one back is a copy, far faster than reading it."],
        [Bd("Disk"), "The same, kept after the server stops.", "Disk space; slower than RAM. " + W("The files hold the prompts' text.")],
        [Bd("Another slot"), "The start of a prompt another slot is reading at the same moment.", "Nothing; llama.cpp only, under conditions."]]))
    + hgStep(4, "Check it works",
      ugList([
        "The Proxy terminal marks each request with its cache figures - for example " + C("cache 258/270 96%") + ": of its 270 prompt tokens, 258 came from the cache.",
        "Servers › Performance Test, stage " + Bd("Prompt cache") + ": the same text sent twice, the second request's first token.",
        "The server's own log, quoted in each engine's tab of this guide."]));

  const llama = ugIntro("llama.cpp",
      "A llama.cpp server keeps prompts in four places: its slots, system RAM, disk, and - for two requests at once - another "
      + "slot. Its settings are the server card's " + Bd("Batching and concurrency") + " and " + Bd("Context and cache")
      + " rows; rows marked " + P0 + " are not on the card yet.")
    + hgStep(1, "Slots, and the provider's Cache switch",
      ugList([
        "Each slot keeps its last prompt in VRAM. Providers that share a server also share its slots, and evict each other's prompts.",
        "A provider with " + Bd("Cache") + " " + R("Provider cache", "id_slot") + " on gets a slot of its own, pinned with "
          + C("id_slot") + " in each request, and its prompt stays read between calls. Slot 0 is left for every other provider.",
        S("Parallel slots", "Concurrency (parallel slots)", "--parallel") + " must be the providers with Cache on " + Bd("plus one") + ".",
        S("Unified KV cache", "Unified KV cache", "--kv-unified") + " puts every slot in one buffer the size of "
          + S("Context size", "Context size", "--ctx-size") + "; without it each slot gets an equal share. "
          + S("KV limit per slot", "KV limit per slot", "--kv-unified-per-slot") + " caps one slot.",
        "When that one buffer is full, llama.cpp pauses the newest request and reads it again later instead of failing it "
          + R("Unified KV cache", "--kv-unified-preempt") + " - on by default, so it has no row."]))
    + hgStep(2, "System RAM: the prompt cache",
      table(["Row", "Reference", "llama.cpp's default", "On this panel"], [
        [Bd("Prompt cache (MiB)") + P, R("KV cache (offload)", "--cache-ram"), "8192 MiB",
          "0, the panel's default - nothing goes to RAM (every launcher writes " + C("--cache-ram 0") + " today, with no row to change it); -1 has no limit"]])
      + ugList([
        "Above 0, a prompt a slot gives up is kept in RAM and brought back when a request starts the same way again.",
        "It helps most where providers outnumber slots, or take turns in slot 0.",
        "An idle slot's prompt is saved to RAM when a new request takes the slot " + R("KV cache (offload)", "--cache-idle-slots")
          + " - on by default, so it has no row."]))
    + hgStep(3, "Disk: kept after a restart " + P,
      table(["Row", "Reference", "llama.cpp's default", "What it does"], [
        [Bd("Disk cache folder"), R("Disk prompt cache", "--cache-disk"), "off", "prompts the RAM cache drops are written here, and read back - also after a restart"],
        [Bd("Disk cache size (MiB)"), R("Disk prompt cache", "--cache-disk-max-size"), "no limit", "the oldest files go first"],
        [Bd("Disk cache minimum (tokens)"), R("Disk prompt cache", "--cache-disk-min-tokens"), "1024", "shorter prompts are read again rather than loaded"]])
      + ugList([
        "It needs the RAM cache: a " + Bd("Prompt cache") + " above 0. At 0 the three rows are dimmed and say why.",
        "A file is used only with the same model, vision projector, draft model, KV cache types, Full-size SWA cache and RoPE settings.",
        W("Anyone who can read the folder can read the prompts.") + " llama.cpp calls the disk cache experimental."]))
    + hgStep(4, "Models with a sliding window or recurrent layers",
      ugList([
        "Gemma 3 and 4 read through a " + Bd("sliding window") + "; the Qwen 3.5 family and other hybrids carry " + Bd("recurrent state") + ". "
          + "Neither cache can be cut back to an earlier token, so a prompt that differs before its end is read again from the "
          + "last " + Bd("checkpoint") + " - or from the start, with none.",
        S("Context checkpoints", "Context checkpoints", "--ctx-checkpoints") + " (llama.cpp's default 32, this panel's 0) keep copies in system RAM; "
          + S("Checkpoint spacing", "Context checkpoints", "--checkpoint-min-step") + " (8192 tokens) sets how far apart.",
        "On a sliding-window model, " + S("Full-size SWA cache", "Sliding window attention", "--swa-full") + " keeps the whole context in VRAM "
          + "instead: more VRAM, any start reusable, and it is what prompt sharing needs (step 5)."]))
    + hgStep(5, "Two requests at once: prompt sharing (automatic)",
      ugList([
        "New in llama.cpp this month. When a request starts as another slot's running request does, it waits for that slot to "
          + "read the shared start, then takes those tokens instead of reading them. Several NPCs answering in one scene, or "
          + "a decision's passes, often start with the same instructions.",
        "Nothing to switch on: llama.cpp shares when " + Bd("all") + " of these hold -" + ugList([
          S("Parallel slots", "Concurrency (parallel slots)", "--parallel") + " 2 or more, and "
            + S("Unified KV cache", "Unified KV cache", "--kv-unified") + " on;",
          "no " + R("Prompt sharing", "--context-shift") + " and no " + R("Prompt sharing", "--cache-reuse") + ";",
          "a sliding-window model has " + S("Full-size SWA cache", "Sliding window attention", "--swa-full") + " on;",
          "the model's cache allows it (recurrent hybrids do not);",
          "the shared start is at least " + Bd("256 tokens") + "."]),
        "The server says which at its start: " + N("\u201cprompt sharing between slots is enabled\u201d") + " or "
          + W("\u201cprompt sharing between slots is disabled: it needs --kv-unified\u201d") + " (the reason varies); and for each "
          + "request it served this way: " + N("\u201ccopying the first N tokens of the prompt from slot M\u201d") + ".",
        Bd("On the card") + P + ": the server's own sentence under its Context and cache rows, green or amber, with its "
          + R("Prompt sharing", "prompt sharing") + " reference."]))
    + hgStep(6, "Left off on purpose",
      ugList([
        R("Prompt sharing", "--cache-reuse") + " reuses pieces of a prompt that moved, by shifting them; it turns prompt sharing off.",
        R("Prompt sharing", "--context-shift") + " drops the oldest tokens when the context is full; it turns prompt sharing off, and a SkyrimNet "
          + "prompt that does not fit is better refused than cut.",
        R("Disk prompt cache", "--slot-save-path") + " saves and restores a slot by hand, through " + C("/slots") + "; the RAM and disk caches do it for you."]));

  const basalt = ugIntro("Basalt",
      "Basalt keeps a conversation as a whole: its slot, its checkpoints, and - when given room - a tier in RAM and one on disk. "
      + "Its settings are on the Basalt card; rows marked " + P0 + " are not on it yet.")
    + hgStep(1, "Slots, sessions, and the provider's Cache switch",
      ugList([
        "Basalt makes its slots from its KV pool, up to " + S("Parallel requests", "Basalt: parallel requests", "max-running") + ". A request that names its "
          + Bd("session") + " - a " + C("session_id") + " in its body, or a header such as " + C("x-session-id") + " - goes to the slot its conversation is in.",
        "SkyrimNet names none, so Basalt picks the slot with the longest shared start, then the one least recently used.",
        Bd("Cache") + " " + R("Provider cache", "session_id") + " " + Bd("on a Basalt server") + P + ": the provider card's Cache switch sends "
          + C("session_id") + " - the provider's name - as it pins a llama.cpp slot by " + C("id_slot") + ". Each cached provider "
          + "then keeps its own slot, and Parallel requests must be the cached providers plus one, as on llama.cpp."]))
    + hgStep(2, "Checkpoints - on by default",
      table(["Setting", "Reference", "Basalt's default", "What it does"], [
        [Bd("Checkpoints a conversation keeps"), R("Basalt: checkpoint pool", "prompt-cache"), "6", "0 reads every prompt from the start"],
        [Bd("Checkpoint pool (MiB)"), R("Basalt: checkpoint pool", "checkpoint-pool-mib"), "4096", "page-locked RAM all slots' checkpoints share; the oldest leaves first"],
        [Bd("System prompt checkpoint (tokens)"), R("Basalt: checkpoint pool", "prompt-cache-root"), "2048", "a checkpoint at the end of a system prompt at least this long"]])
      + ugList(["A prompt that differs before its end goes back to the nearest checkpoint, not to the start."]))
    + hgStep(3, "Parked conversations in RAM " + P,
      table(["Setting", "Reference", "Basalt's default", "What it does"], [
        [Bd("Conversation cache (MiB)"), R("Basalt: conversation cache", "conversation-cache-mib"), "0 (off)", "a conversation that leaves its slot is parked in page-locked RAM and brought back at its next turn"],
        ["", R("Basalt: conversation cache", "conversation-cache-slots"), "4", "the most parked conversations"],
        ["", R("Basalt: conversation cache", "conversation-cache-min-free-mib"), "2560", "RAM always left free"],
        ["", R("Basalt: conversation cache", "conversation-cache-eviction"), "lru", C("value") + " evicts the one whose reuse saves least per MiB"]]))
    + hgStep(4, "On disk: kept after a restart " + P,
      ugList([
        S("Conversation disk cache (MiB)", "Basalt: conversation disk cache", "conversation-cache-disk-mib") + " (off): conversations of at least 8,192 tokens are "
          + "written to the model's cache folder when they leave RAM, and read back after a restart.",
        "Only the system prompt's and the last three turns' states are stored, bound to the model and its settings and checked by hash. "
          + "A write always leaves 4 GiB of the disk free.",
        W("The files hold the conversations.")]))
    + hgStep(5, "Idle conversations (Basalt 0.9.0) " + P,
      ugList([
        S("Idle conversations (s)", "Basalt: idle conversations", "conversation-idle-seconds") + " (0 = never): a conversation with no turn for this long leaves VRAM - "
          + "to RAM or disk when a tier takes it, otherwise dropped - and its cells go back to the KV pool and the expert cache.",
        "Without it, Basalt 0.9.0 parks an idle conversation once its 15-second grace ends."]));

  const sn = ugIntro("For SkyrimNet",
      "Which of these pays depends on how a server is shared. Each line below names the settings of the tabs before it.")
    + hgStep(1, "Where each helps",
      table(["The server", "What pays", "Settings"], [
        [Bd("Several providers, one llama.cpp server") + " (GM, Memory, Combat)", "A slot per provider with a long, fixed start",
          "Cache " + R("Provider cache", "id_slot") + " on for those providers; Parallel slots " + R("Concurrency (parallel slots)", "--parallel") + " = them + 1"],
        [Bd("More providers than slots"), "Prompts brought back from RAM", "Prompt cache (MiB) " + R("KV cache (offload)", "--cache-ram") + " above 0"],
        [Bd("Many NPCs in one scene") + " (Dialogue)", "Prompt sharing",
          "Parallel slots 2+, Unified KV cache " + R("Unified KV cache", "--kv-unified") + " on; Full-size SWA cache " + R("Sliding window attention", "--swa-full") + " on Gemma"],
        [Bd("A server restarted often"), "The disk caches",
          "Disk cache folder " + R("Disk prompt cache", "--cache-disk") + " (llama.cpp); Conversation disk cache " + R("Basalt: conversation disk cache", "conversation-cache-disk-mib") + " (Basalt)"],
        [Bd("A Basalt server for several providers"), "A slot per provider; parked conversations",
          "Cache " + R("Provider cache", "session_id") + " on; Conversation cache (MiB) " + R("Basalt: conversation cache", "conversation-cache-mib")]]))
    + hgStep(2, "What to watch",
      ugList([
        "The provider card's chip: " + chipNo + " means a cached provider has no slot of its own yet.",
        "The Proxy terminal's " + C("cache n/m") + " mark: a provider that should be cached and reads " + W("0%") + " is losing its slot.",
        "System RAM and disk: the caches fill to their limits and stay there - set the limits from what the PC can spare.",
        "VRAM: more slots, Full-size SWA cache and a larger KV pool all take the card's memory - the server card's allocation report shows each."]));

  window.CACHE_GUIDE = [["how", "How it works", how], ["llama", "llama.cpp", llama], ["basalt", "Basalt", basalt], ["sn", "For SkyrimNet", sn]];
})();
