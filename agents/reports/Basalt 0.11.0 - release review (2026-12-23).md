# Basalt 0.11.0 - release review

23 December 2026, 04:49-04:57 UTC. Asked for by the owner. Read from the tag's source (`14a54d72`, 22 Dec 15:19 -0500), its own notes
(`docs/changelog/0.11.0.md`) and v0.10.0's source beside it; nothing of Basalt was run. The release page itself could not be read (the fetch service's
limit, twice), so the archive's name and sha256 are not confirmed here: the release workflow still packs `basalt-v0.11.0-windows-x64.zip`, the name the
panel looks for. The panel compared against is v3.99 Beta patch7.

## Verdict

- **It can be installed with patch7.** No setting the panel writes was removed or renamed; every line, metric and file the panel reads is there in the same words.
- **Three things do not fit yet**, each with its case below: a draft window over 32 on a Qwen4 pack stops the start; the panel's RAM figures leave out what Basalt
  now counts; Basalt's own web page can write the server's config file, and the panel's LAN ports pass such a request on.
- **Going back:** the panel installs the newest release over the last one. A copy of Basalt's folder made before the update, with its server stopped, is the way back.

## What he gets on an RTX 5090 (Basalt's own figures, 400 W, one request)

| | 0.10.0 | 0.11.0 |
|---|---:|---:|
| Qwen4 35B-A3B, conversation | 654 tok/s | 669 |
| Qwen4 35B-A3B, structured | 1,384 | 1,456 (2,336 at a draft window of 32) |
| Qwen4 35B-A3B, 16K prompt | 33,758 | 34,598 |
| Mistral 5 Nano, conversation | 270 | 377 |
| Mistral 5 Nano, 16K prompt | 12,073 | 14,543 |
| Muse Glimmer 1.5, ten chat questions | 242 | 265 |

- Qwen4: a short prompt is warmed before the server is ready; its author measured the first token of a chat after 46 ms in place of 106.
- Several requests at once with experts off the card no longer change each other's text.
- Gemma 4 26B A4B: its dense and expert parts run side by side; no figure is given for it.
- Greedy replies of Muse Glimmer 1.5 and Mistral 5 Nano can differ in wording from 0.10.0.

## Compared, and unchanged

- The panel's own readers were run on both versions' files: the settings list (`data/flags.toml`, 151 engine and 81 server entries), the Python lock, the CUDA version
  of the build (13.0.2), the model list, the drafters' speed table. All read alike. All of the card's settings are taken, with every choice.
- The start, load, KV, draft-head, end-of-engine and checkpoint lines; the engine log's parts; `/metrics` names; `/health` while loading; the request fields it refuses;
  the Quality check's flags and figures; the VRAM reserve's rule during a prompt; the processor's line on AVX-512.
- **Python:** one package moves, Pillow 12.3.0 to 13.0.0, with a wheel for the Python in use. The panel updates it with the engine.
- **Converter:** fetched for the installed version as before; every file it imports is among those the panel takes.

## What does not fit yet

### 1. The config editor, and the panel's LAN ports

- Basalt's web page can now change its `--config` file, which is the card's file the panel writes. Basalt allows it from its own page on this PC, or from the
  private network when no API key is set.
- The panel starts Basalt for this PC alone and writes the file again at each start, so a change made there never holds. The page does not say so.
- **The gap:** a provider port, and a server port opened to the other PC, pass on any path. Tried with a stand-in in Basalt's place: the request arrives from this PC's own
  address with the server's own Host and nothing that says it was passed on. Another PC on the LAN with a hand-made request would count as this PC: it could read
  that file (it names the pack's folder), write it, or unload the model (the last already so in 0.10.0). What it writes is gone at the panel's next start.
- **Proposed:** requests from another PC are marked as passed on, which Basalt's own rule honours, and to a Basalt server the LAN ports take changes on `/v1/` alone.
  Pages can still be opened. The guide says that a card's settings are changed on the card.

### 2. RAM: Basalt now counts what Windows can still commit

- Up to 0.10.0 a start sized its copy of the experts by the free RAM. From 0.11.0 it takes the smaller of the free RAM and the free commit charge (RAM plus page
  file; the GPUs' memory counts against it).
- The panel's RAM check before a start and its automatic Resident budget look at the free RAM alone. With a small page file and several cards in use, Basalt would
  keep fewer experts in RAM than the panel says, and read the rest from the SSD.
- **Proposed:** both take the smaller of the two from 0.11.0 on, and say "page file" when that is what is short. The forks follow when they reach 0.11.

### 3. Draft window

- On a Qwen4 pack 0.10.0 used 8 at most, whatever was set. 0.11.0 uses up to 32, on one card with one request at a time and only while every expert fits on the card, and
  **refuses a start with more than 32**. The panel allows 64.
- A wider window also asks more of a KV cache kept partly in RAM: 2,056 tokens a row from ten rows on, so 65,792 on the card at 32.
- The card says "8" as the default for every pack but Gemma 4's. Basalt's own list: 16 on Qwen3.8 27B and Muse Glimmer 1.5, 4 on Mistral 5 Nano. That was so before 0.11.0.
- **Proposed:** a number over 32 is written as 32 for such a pack and said; the default shown is the pack's own; the tooltip names what 32 is good for (series, tables, JSON - not
  dialogue).

### 4. Muse Glimmer 1.5: two new kinds of pack

- 8-bit packs (MXFP8) and STQ packs run from 0.11.0 and are refused by older engines. The panel would offer them on 0.10.0 too.
- The converter makes the 8-bit pack from Meta's BF16 weights, its vision part taken from the NVFP4 release. Closer to the original than the NVFP4 pack (KLD 0.0084
  against 0.0493), at about half the speed.
- **Proposed:** both marked "runs from Basalt 0.11.0"; the Build takes the BF16 checkpoint, with a field for the NVFP4 release.

## Offered

Points 1-4 above were approved on 23 Dec 05:07, and Basalt's own plan is wanted: `plans/v3.99-patch8.md`.

- **Conversation cache page lock** (`conversation-cache-page-lock off`): with the Conversation cache on, Basalt holds the conversations it parks in RAM so that Windows
  cannot move them to the page file. Off leaves that to Windows. Basalt's own reason for the switch is "for Windows PCs where the lock is slow". *Corrected 23 Dec: this first said the lock counts against the RAM the cards may page-lock. It does not - it is
  Windows' `VirtualLock`, held against the process's working set.* Not recommended: it changes nothing without the Conversation cache, and with it a returning conversation could have to come back from the SSD.
- **Basalt's own plan** (`--gpu-plan`, its memory part there since 0.8.0, now for Mistral 5 Nano too): it answers in one go whether a pack fits, how many experts stay on the card and the
  largest context for each KV type, without reading the weights. The panel works these out itself from earlier starts; for a pack that has never started here it has little to go on.

## Not worth it here

- **KV cache on the SSD** (`kv-disk`): Qwen4 alone, one conversation, 20,480 tokens on the card at least, slower past them. At the contexts in use there is nothing left to move.
- **Two cards for every layer** (`gpu-mode tensor`): both have to be RTX 50 cards.
- **Qwen4's own EXL3 n-gram table:** the converter takes it now, at 19.4 GiB beside the 10.7 GiB of the base pack's.

## Seen on the way: Basalt-Ampere v0.10.0-ampere.2

- Released 22 Dec (`c555eda5`), still on Basalt 0.10.0. **Mistral 5 Nano now runs on RTX 30 cards:** its MXFP4 experts have a path of their own in a prompt
  (`src/prefill/moe_mxfp8.cu`). The panel's "not supported" row holds up to ampere.1 alone, so it ends by itself.
- The VRAM reserve's rule is ampere.1's; the panel writes the right number already. Its new wording on AVX-512 is still read as a note, not a warning.
- Basalt-Ada: nothing newer than v0.10.0-ada.2.
