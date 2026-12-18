// SHOWCASE (patch55 candidate): the User Guide's Caching Guide, drawn with the panel's own guide blocks
// (ugIntro, hgStep, ugList) inside the running patch53 page. Proposed parts carry an amber "proposed" mark.
(function () {
  const Bd = function (x) { return "<b>" + x + "</b>"; };
  const C = function (x) { return "<code>" + x + "</code>"; };
  const P = '<span class="pill loading" style="margin-left:6px">proposed</span>';
  const N = function (x) { return '<span style="color:var(--acc)">' + x + "</span>"; };
  const W = function (x) { return '<span style="color:var(--warn)">' + x + "</span>"; };
  const row = function (name, flag, def, panel) {
    return "<tr><td>" + Bd(name) + "</td><td>" + C(flag) + "</td><td>" + def + "</td><td>" + panel + "</td></tr>";
  };
  const table = function (head, rows) {
    return '<table style="width:100%;border-collapse:collapse;margin-top:8px;font-size:13px">'
      + "<tr>" + head.map(function (h) { return '<th style="text-align:left;color:var(--dim);font-weight:600;padding:4px 10px 4px 0;border-bottom:1px solid var(--line)">' + h + "</th>"; }).join("") + "</tr>"
      + rows.join("").replace(/<td>/g, '<td style="padding:5px 10px 5px 0;border-bottom:1px solid var(--line);vertical-align:top">')
      + "</table>";
  };

  const how = ugIntro("Caching Guide",
      "Every SkyrimNet request is one long prompt - the provider's instructions, the characters' bios, the scene, the memories "
      + "and the latest turns - and the engine reads all of it before it writes the first word. That reading is the "
      + Bd("prompt processing") + " in the speed figures, and on a long prompt it is most of the wait. Most of a prompt starts "
      + "exactly as the same provider's last one did. An engine that kept what it read reads only the new end.<br>"
      + "This guide shows where llama.cpp and Basalt keep a prompt, what each place costs, and how to set them on this panel.")
    + hgStep(1, "What can be reused",
      ugList([
        Bd("The start of a prompt, token for token.") + " Reuse stops at the first token that differs; everything after it is read again. "
          + "A prompt that changes near its top - a time, a reordered list - gains little.",
        Bd("On the same server only.") + " A prompt kept by one server does nothing for another, and a kept prompt is dropped "
          + "when the model or its settings change.",
        Bd("Both engines already keep the slot's last prompt.") + " Everything below is about keeping more of them, for longer, "
          + "or sharing one between requests."]))
    + hgStep(2, "Where a prompt is kept",
      table(["Place", "What it holds", "What it costs"], [
        "<tr><td>" + Bd("The slot (VRAM)") + "</td><td>The last prompt each slot read.</td><td>Nothing more - until another prompt takes the slot.</td></tr>",
        "<tr><td>" + Bd("System RAM") + "</td><td>Prompts a slot gave up, brought back when they return.</td><td>RAM; bringing one back is a copy, far faster than reading it.</td></tr>",
        "<tr><td>" + Bd("Disk") + "</td><td>The same, kept after the server stops.</td><td>Disk space; slower than RAM. " + W("The files hold the prompts' text.") + "</td></tr>",
        "<tr><td>" + Bd("Another slot") + "</td><td>The start of a prompt another slot is reading at the same moment.</td><td>Nothing; llama.cpp only, under conditions.</td></tr>"]))
    + hgStep(3, "Check it works",
      ugList([
        "The Proxy terminal marks each request with its cache figures - for example " + C("cache 258/270 96%") + ": of its 270 prompt tokens, 258 came from the cache.",
        "Servers › Performance Test, stage " + Bd("Prompt cache") + ": the same text sent twice, the second request's first token.",
        "The server's own log, quoted in each engine's tab of this guide."]));

  const llama = ugIntro("llama.cpp",
      "A llama.cpp server keeps prompts in four places. The first is the server card's " + Bd("Parallel slots") + "; the others "
      + "are its " + Bd("Context and cache") + " rows. Rows marked " + P.replace('margin-left:6px', 'margin-left:0') + " are not on the card yet.")
    + hgStep(1, "A slot of its own: the provider's Cache switch",
      ugList([
        "Each slot keeps its last prompt in VRAM. Providers that share a server also share its slots, and evict each other's prompts.",
        "A provider with " + Bd("Cache") + " on (its provider card) gets a slot of its own, pinned with " + C("id_slot") + ", and its "
          + "prompt stays read between calls. Slot 0 is left for every other provider.",
        Bd("Parallel slots") + " (" + C("--parallel") + ") must be the providers with Cache on " + Bd("plus one") + ".",
        Bd("Unified KV cache") + " (" + C("--kv-unified") + ") puts every slot in one buffer the size of " + Bd("Context size") + "; "
          + "without it each slot gets an equal share. " + Bd("Context per slot") + " (" + C("--kv-unified-per-slot") + ") caps one slot."]))
    + hgStep(2, "System RAM: the prompt cache",
      table(["Row", "Flag", "llama.cpp's default", "On this panel"], [
        row("No cache", "--cache-ram 0", "8192 MiB", "on - nothing goes to RAM"),
        row("Prompt cache (MiB)" + P, "--cache-ram N", "8192", "the size, with No cache off; -1 has no limit"),
        row("Save idle slots" + P, "--cache-idle-slots", "on", "an idle slot's prompt goes to RAM when a new request takes the slot")])
      + ugList([
        "With it on, a prompt a slot gives up is kept in RAM and brought back when a request starts the same way again.",
        "It helps most where providers outnumber slots, or take turns in slot 0."]))
    + hgStep(3, "Disk: kept after a restart " + P,
      table(["Row", "Flag", "llama.cpp's default", "What it does"], [
        row("Disk cache folder", "--cache-disk PATH", "off", "prompts the RAM cache drops are written here, and read back - also after a restart"),
        row("Disk cache size (MiB)", "--cache-disk-max-size N", "no limit", "the oldest files go first"),
        row("Disk cache minimum (tokens)", "--cache-disk-min-tokens N", "1024", "shorter prompts are read again rather than loaded")])
      + ugList([
        "It needs the RAM cache: No cache off.",
        "A file is used only with the same model, vision projector, draft model, KV cache types, Full-size SWA cache and RoPE settings.",
        W("Anyone who can read the folder can read the prompts.") + " llama.cpp calls the disk cache experimental."]))
    + hgStep(4, "Models with a sliding window or recurrent layers",
      ugList([
        "Gemma 3 and 4 read through a " + Bd("sliding window") + "; the Qwen 3.5 family and other hybrids carry " + Bd("recurrent state") + ". "
          + "Neither cache can be cut back to an earlier token, so a prompt that differs before its end is read again from the "
          + "last " + Bd("checkpoint") + " - or from the start, with none.",
        Bd("Context checkpoints") + " (" + C("--ctx-checkpoints") + "; llama.cpp's default 32, this panel's 0) keep copies in system RAM; "
          + Bd("Checkpoint spacing") + " (" + C("--checkpoint-min-step") + ", 8192 tokens) sets how far apart.",
        "On a sliding-window model, " + Bd("Full-size SWA cache") + " (" + C("--swa-full") + ") keeps the whole context in VRAM instead: "
          + "more VRAM, any start reusable, and it is what prompt sharing needs (step 5)."]))
    + hgStep(5, "Two requests at once: prompt sharing (automatic)",
      ugList([
        "New in llama.cpp this month. When a request starts as another slot's running request does, it waits for that slot to "
          + "read the shared start, then takes those tokens instead of reading them. Several NPCs answering in one scene, or "
          + "a decision's passes, often start with the same instructions.",
        "Nothing to switch on: llama.cpp shares when " + Bd("all") + " of these hold -" + ugList([
          Bd("Parallel slots") + " 2 or more, and " + Bd("Unified KV cache") + " on;",
          "no " + C("--context-shift") + " and no " + C("--cache-reuse") + ";",
          "a sliding-window model has " + Bd("Full-size SWA cache") + " on;",
          "the model's cache allows it (recurrent hybrids do not);",
          "the shared start is at least " + Bd("256 tokens") + "."]),
        "The server says which at its start: " + N("\u201cprompt sharing between slots is enabled\u201d") + " or "
          + W("\u201cprompt sharing between slots is disabled: it needs --kv-unified\u201d") + " (the reason varies); and for each "
          + "request it served this way: " + N("\u201ccopying the first N tokens of the prompt from slot M\u201d") + ".",
        Bd("On the card") + P + ": the server's own sentence under its Context and cache rows, green or amber."]))
    + hgStep(6, "Left off on purpose",
      ugList([
        C("--cache-reuse N") + " reuses pieces of a prompt that moved, by shifting them; it turns prompt sharing off.",
        C("--context-shift") + " drops the oldest tokens when the context is full; it turns prompt sharing off, and a SkyrimNet "
          + "prompt that does not fit is better refused than cut.",
        C("--slot-save-path") + " saves and restores a slot by hand, through " + C("/slots") + "; the RAM and disk caches do it for you."]));

  const basalt = ugIntro("Basalt",
      "Basalt keeps a conversation as a whole: its slot, its checkpoints, and - when given room - a tier in RAM and one on disk. "
      + "Its settings are on the Basalt card; rows marked " + P.replace('margin-left:6px', 'margin-left:0')
      + " are not on it yet.")
    + hgStep(1, "Slots and sessions",
      ugList([
        "Basalt makes its slots from its KV pool, up to " + Bd("Parallel requests") + " (" + C("max-running") + "). A request that names its " + Bd("session") + " - a "
          + C("session_id") + " in its body, or a header such as " + C("x-session-id") + " - goes to the slot its conversation is in.",
        "SkyrimNet names none, so Basalt picks the slot with the longest shared start, then the one least recently used.",
        Bd("Cache, on a Basalt server") + P + ": the provider's Cache switch sends " + C("session_id") + " - the provider's name - "
          + "as it pins a llama.cpp slot by " + C("id_slot") + ". Each cached provider then keeps its own slot."]))
    + hgStep(2, "Checkpoints - on by default",
      table(["Setting", "Basalt's default", "What it does"], [
        "<tr><td>" + Bd("prompt-cache") + "</td><td>6</td><td>checkpoints a conversation keeps; 0 reads every prompt from the start</td></tr>",
        "<tr><td>" + Bd("Checkpoint pool (MiB)") + " " + C("checkpoint-pool-mib") + "</td><td>4096</td><td>page-locked RAM all slots' checkpoints share; the oldest leaves first</td></tr>",
        "<tr><td>" + Bd("prompt-cache-root") + "</td><td>2048</td><td>a checkpoint at the end of a system prompt at least this long</td></tr>"])
      + ugList(["A prompt that differs before its end goes back to the nearest checkpoint, not to the start."]))
    + hgStep(3, "Parked conversations in RAM " + P,
      table(["Setting", "Basalt's default", "What it does"], [
        "<tr><td>" + Bd("Conversation cache (MiB)") + " " + C("conversation-cache-mib") + "</td><td>0 (off)</td><td>a conversation that leaves its slot is parked in page-locked RAM and brought back at its next turn</td></tr>",
        "<tr><td>" + C("conversation-cache-slots") + "</td><td>4</td><td>the most parked conversations</td></tr>",
        "<tr><td>" + C("conversation-cache-min-free-mib") + "</td><td>2560</td><td>RAM always left free</td></tr>",
        "<tr><td>" + C("conversation-cache-eviction") + "</td><td>lru</td><td>" + C("value") + " evicts the one whose reuse saves least per MiB</td></tr>"]))
    + hgStep(4, "On disk: kept after a restart " + P,
      ugList([
        Bd("Conversation disk cache (MiB)") + " (" + C("conversation-cache-disk-mib") + ", off): conversations of at least 8,192 tokens are "
          + "written to the model's cache folder when they leave RAM, and read back after a restart.",
        "Only the system prompt's and the last three turns' states are stored, bound to the model and its settings and checked by hash. "
          + "A write always leaves 4 GiB of the disk free.",
        W("The files hold the conversations.")]))
    + hgStep(5, "Idle conversations (Basalt 0.9.0) " + P,
      ugList([
        Bd("Idle conversations (s)") + " (" + C("conversation-idle-seconds") + ", 0 = never): a conversation with no turn for this long leaves VRAM - "
          + "to RAM or disk when a tier takes it, otherwise dropped - and its cells go back to the KV pool and the expert cache.",
        "Without it, Basalt 0.9.0 parks an idle conversation once its 15-second grace ends."]));

  const sn = ugIntro("For SkyrimNet",
      "Which of these pays depends on how a server is shared. Each line below names the settings of the tabs before it.")
    + hgStep(1, "Where each helps",
      table(["The server", "What pays", "Settings"], [
        "<tr><td>" + Bd("Several providers, one llama.cpp server") + " (GM, Memory, Combat)</td><td>A slot per provider with a long, fixed start</td><td>Cache on for those providers; Parallel slots = them + 1</td></tr>",
        "<tr><td>" + Bd("More providers than slots") + "</td><td>Prompts brought back from RAM</td><td>No cache off; Prompt cache (MiB)</td></tr>",
        "<tr><td>" + Bd("Many NPCs in one scene") + " (Dialogue)</td><td>Prompt sharing</td><td>Parallel slots 2+, Unified KV cache on; Full-size SWA cache on Gemma</td></tr>",
        "<tr><td>" + Bd("A server restarted often") + "</td><td>The disk caches</td><td>Disk cache folder (llama.cpp); Conversation disk cache (Basalt)</td></tr>",
        "<tr><td>" + Bd("A Basalt server for several providers") + "</td><td>A slot per provider; parked conversations</td><td>Cache on (session id); Conversation cache (MiB)</td></tr>"]))
    + hgStep(2, "What to watch",
      ugList([
        "The Proxy terminal's " + C("cache n/m") + " mark: a provider that should be cached and reads " + W("0%") + " is losing its slot.",
        "System RAM and disk: the caches fill to their limits and stay there - set the limits from what the PC can spare.",
        "VRAM: more slots, Full-size SWA cache and a larger KV pool all take the card's memory - the server card's allocation report shows each."]));

  window.CACHE_GUIDE = [["how", "How it works", how], ["llama", "llama.cpp", llama], ["basalt", "Basalt", basalt], ["sn", "For SkyrimNet", sn]];
})();
