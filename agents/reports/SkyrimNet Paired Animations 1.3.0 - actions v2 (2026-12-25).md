# SkyrimNet Paired Animations: its three actions in the Actions v2 form

A side job, 25 Dec 2026 00:41, after [SkyrimNet Hunger](<SkyrimNet Hunger 1.6.0 - made for SkyrimNet 1.5.0 (2026-12-25).md>): the owner sent the release `beta-release-0.5` - "let's take a look at that as well then". It is the author's newest,
bundle version 1.2.1, the same as his repository. Delivered as 1.3.0, a local number: the author's own next release may carry the same.

## The actions

| Action | Label | Category | Risk | Offered |
| --- | --- | --- | --- | --- |
| `HugTarget` | give a hug | expression | normal | not in a fight, not seated, not riding |
| `VampireBiteTarget` | drink blood | intimacy | medium | vampires, not in a fight, not riding |
| `ExecuteTarget` | execute someone | combat | high | not in a fight, not riding |

- The names stay, so settings in the dashboard carry over. The speaker acts, the other is picked after the reply. Before, both were picked, so someone who agreed to be bitten could start the vampire's bite; now the vampire bites on their own turn.
- **The old files' checks never ran.** They name an `eligibilityFunctionName`; SkyrimNet's reference and its loader know no such field. Every character was offered the bite and could carry it out. Now `eligibilityRules` decide, and the script looks once more.

## Found in the script and mended

1. Bite and kills share two aliases; a second one beginning while the first walked up left the first without its actors.
2. An execution of someone essential, protected or 11 levels above played its scene and then did nothing.
3. A vampire's killing blow never told SkyrimNet of the feeding: the script stopped listening 0.3 s after the blow began, and knew only the event of Vampire Animations before 4.0.
4. The feeding line for recent events used `{{#if}}`, which SkyrimNet's templates do not know.
5. Feeding in a fight was kept for 120 ms in place of 120 s.
6. Every hug showed "SkyrimNet_Paired Main loaded..." on screen.
7. No bite or execution of a child, by one, or of oneself.

The plugin file is unchanged. Left as it was: an NPC may execute the player (risk high, so a clear announcement is needed); the owner is asked.

## How it was checked

- The same small compiler as for Hunger: it turns all seven shipped sources into the shipped `.pex`. Two were changed.
- The compiled files run old beside new in the stand-in for the script machine: 19 cases, scenes and their ends included.
- The action files against SkyrimNet's reference: fields, kinds, labels, decorators in its DLL, and each parameter against the compiled function. SkyrimNet's own `content-validate` was not run.
- **Not seen in the game.**
