# Showcase: items 33-36 (TTS Samplers, Audio Speed, Speech Rate, TTS Sampler Guide)

Shown to the owner on 16 Dec in four rounds and approved for patch52. Each prototype is page code injected into a
running rc24 panel (Audio > TTS, or User Guide > Sampler Guide), drawn with the panel's own components.

| File | Round | What it draws |
| --- | --- | --- |
| `proto.js` | 1 | TTS Samplers: "Samplers for" (the panel's label badge), IN USE pill, "↺ Reset to <TTS> defaults"; chips in five groups, each group name in a left column with its own "?" tooltip; accent set, green SkyrimNet's, grey its default, faint not taken; an unset seed reads "seed random" |
| `proto2.js` | 2 | Speech Speed above TTS Samplers (folded): Speech Rate and Audio Speed side by side; on a TTS with its own numeric speed, the disabled menu itself reads "Its own: TTS Samplers › speed" (no grey line) |
| `proto3.js` | 3 | Speech Rate with "Auto - handled by TTS" first; Audio Speed as the terminals' animation-speed slider (fill, grey sphere, %, OK pulsing, Reset) |
| `proto4.js` | 4 | Sampler Guide > TTS: the table "Which chips each TTS takes", then the cards, each with "For NPC voices" advice and a Note generated from the specs |
| `tts-samp-data.json` | - | the chips and each TTS's options, read from audio.cpp v0.9.8's `model_specs/` (LongCat-AudioDiT 2 from main) |
| `stretch.py` | - | the WSOLA prototype item 34 was measured with |

The pictures themselves are not on this branch (no sweep rule for images yet); the owner has them.
