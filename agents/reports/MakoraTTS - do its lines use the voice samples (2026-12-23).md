# MakoraTTS - do its lines use the voice samples

23 December 2026, on v3.99 Beta patch8 and audio.cpp v0.9.9. The owner, 17:13: "MakoraTTS doesn't seem to be using any of the voice samples, they all sound different, none of the NPCs sounds like their original voice. if you find a bug, check other TTS and audio models may have such bugs."

## Result

**No fault found in the panel, and none in the way audio.cpp takes the sample. MakoraTTS itself clones poorly:** the owner's own Voice Check scored 15 takes of 5 voices at 0.05 to 0.40, where 0.65 is the mark for the same voice. The weights could not be run here: Hugging Face serves them from a host this workspace may not reach.

## The panel (his session of 14:49 - 17:09, counted, not quoted)

- 20 requests to the TTS server: 17 for lines and thoughts, 3 for the warm-up, which was asked again twice without a field the engine does not know (`max_tokens`, `reference_text`). The sample's field was never among those dropped.
- Every request carried the path of a sample, and the size of each says whose. A request less its text is 72 characters and the length of its speaker's sample path; the four speakers' paths are 45, 47, 49 and 50 long. 15 of the 20 fit to the character, one of them after counting an accented letter as JSON writes it. The warm-up's first two carried the two refused fields besides. Three are 1, 2 and 5 characters longer than their speaker's: as much as a quotation mark or an apostrophe takes in JSON; their text as it was sent is not in the logs.
- No sampler, tag or language field was sent with it.
- The samples themselves are 5.6 to 10 s long, 24 kHz, whole.

## audio.cpp, read

- `/v1/audio/speech` reads the sample of the request and prepares the session with it before each line. A request with no voice would be refused: the model's folder has no default voice.
- The voice prepared is stored under a hash of all of its samples, so two voices cannot be mixed up.
- Its encoder, the projection and the generator's memory of the voice were compared with Kyutai's own `pocket-tts` 4.0.1: the same layers, strides, paddings and positions. One difference: Kyutai's ends a sample on 80 ms of silence, audio.cpp does not. That can cost a burst or a wrong first word at a line's start, not the voice.

## The model

- A fine-tune of Kyutai's 18M Pocket TTS by one person, published 7 December, to give it 33 tags. Its page says it clones; it gives no figure for how alike the voices are, and its four samples all use the default voice.
- Kyutai's own small models are said to clone well (0.91 similarity for the smallest).

## The other models

Read the same way in audio.cpp v0.9.9, for each TTS the panel offers (27) and the song side's three:

- Each takes the sample of the request itself, whichever of the two tasks (`tts`, `clon`) it is started with.
- Each that keeps prepared voices knows them by all of the sample's audio, never by its length or name alone.
- Those that need the sample's words clone from its sound alone without them (Qwen3-TTS, CosyVoice3), or refuse the line, and the panel says so. None falls back to another voice unsaid.
- Seed-VC, Vevo2 and ACE-Step's voice reference get the singer's sample under the name each reads.

This is read, not listened to.

## "It seems to match every several lines only" (the owner, 17:34)

- **Not the kept voice going bad.** The first line of a voice prepares it, the next ones take it from audio.cpp's store. Read closely: it is copied out by value for each line, so one line cannot change it for the next.
- **Each line is a new throw.** The panel sends no seed, and audio.cpp picks one at random for each line; the model's own script fixes it at 42. With a model that holds a voice loosely, one line lands near it and the next does not.
- **His figures** (Voice Check on, in the logs he sent at 17:37): 15 takes, 5 voices, 0.05 to 0.40. None reached 0.65, so a fixed seed would at best make every line of a voice alike, not like its sample.
- No other TTS has been measured on his PC yet. The same few lines on Higgs give the figure to hold it against.

## What would settle it

1. **Voice Check** with another TTS: MakoraTTS's side is measured (above); the same few lines with Higgs are not.
2. The model's `model.safetensors` (101 MB) attached here: its voices can then be measured with Kyutai's own library.
3. Kyutai's own 18M small model on the same audio.cpp family: if its voices are right, it is MakoraTTS's weights.

## Offered, not decided

- PocketTTS 18M Small (Kyutai's own, audio.cpp's package) in the Hub beside MakoraTTS.
- If MakoraTTS turns out not to clone: its text in the Hub says so.
