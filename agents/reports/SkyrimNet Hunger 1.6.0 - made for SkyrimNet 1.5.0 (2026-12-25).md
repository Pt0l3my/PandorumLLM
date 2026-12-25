# SkyrimNet Hunger: made for SkyrimNet 1.5.0, and why feeding did not always count

A side job, 25 Dec 2026 00:09, not PandorumLLM's: the owner sent SkyrimNet Hunger 1.5.1 (another author's mod, public on GitHub) - "as a side job, can you make this mod compatible with latest SN and
actions v2? (also some people noticed that feeding doesn't always reduce hunger for Serana, can you take a look?)". Delivered as 1.6.0, a local number: the author's own next release may carry the same.

## SkyrimNet 1.5.0 and Actions v2

- The mod has no actions, so there is nothing to convert. The bite action belongs to SkyrimNet Paired Animations (`VampireBiteTarget`), in the old form until its [1.3.0](<SkyrimNet Paired Animations 1.3.0 - actions v2 (2026-12-25).md>), made the same night.
- Its scripts call three functions of SkyrimNet, all unchanged in 1.5.0-rc1.
- Its prompt was written for the old layout: at full hunger it said to disregard all other instructions, against the action tag every reply must end with; its speech rules went into diaries; and a vampire player was described as a
  satiated NPC, because a character without hunger data counted as 0. Now the state is in `character_bio/`, what it does to speech in `user_final_instructions/`, and who has no data is left out.

## Why feeding did not always count (1.5.1)

1. The animation event is listened for once. Skyrim ends such a registration when the actor's 3D goes: after a door, fast travel or distance nothing was heard, until the effect began anew.
2. Paired Animations' bite was counted only where Vampire Animations' version of the animation, with its event, plays. Its versions before 4.0 send another event, which was not listened for.
3. The hourly update read the hunger, worked for a while and wrote it back: a feeding in between was lost (80, fed to 49, then 82).
4. The victim's 10 to 30 points and more were never counted, because no caller names a victim. From 75 or more one feeding always ended at Thirsty, never at Satiated, so it looked like none.
5. Serana, Harkon and Valerica are empty properties in the plugin: Serana grew hungry at the follower's rate (2.0) or the base rate (5.0), never at the Volkihar rate (1.0) of the settings.
6. In a save from before the mod's internal version 2 the hourly update stopped for good.

All six are mended in two scripts; the plugin file and the settings are as they were. One bite told by several mods counts once (15 s). The README's example for other mods sent an event the mod could not receive; corrected.

## How it was checked

- Compiled with a small Papyrus compiler written for this: it turns all four shipped sources into the shipped `.pex`, instruction for instruction. The two new files are its work; the sources are in the pack.
- The compiled files run in a stand-in for the game's script machine, old beside new: doors, both animation events, Paired Animations' bite, five reports of one bite, a feeding during the update, rates, an old save.
- The prompts rendered in SkyrimNet 1.4.2-rc1's and 1.5.0-rc1's own templates: 8 hunger levels, thoughts, diary, player's line, another NPC, narrator off, actions off.
- **Not seen in the game.** Not known: that Skyrim passes a package's end to a magic effect for each NPC as its documentation says.

One feeding out of combat now: from 75, 5 to 41 left (before 35 to 51); from 100, 0 to 49 (before 40 to 64). "Stealth Feed Base" in the mod's menu lowers it.
