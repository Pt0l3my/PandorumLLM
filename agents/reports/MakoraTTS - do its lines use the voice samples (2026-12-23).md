# MakoraTTS - do its lines use the voice samples

23 December 2026, on v3.99 Beta patch8 and audio.cpp v0.9.9. The owner, 17:13: "MakoraTTS doesn't seem to be using any of the voice samples, they all sound different, none of the NPCs sounds like their original voice. if you find a bug, check other TTS and audio models may have such bugs."

## Result

**No fault found in the panel, and none in the way audio.cpp takes the sample.** What is left is the model's own weights, which could not be tested here: Hugging Face serves them from a host this workspace may not reach.

## The panel (his session of 14:49 - 17:09, counted, not quoted)

- 20 requests to the TTS server: 17 for lines and thoughts, 3 for the warm-up, which was asked again twice without a field the engine does not know (`max_tokens`, `reference_text`). The sample's field was never among those dropped.
- Every request carried the sample of its own speaker. The size of each request less its text is 72 characters and the length of that speaker's sample path: 45, 47, 49 and 50 long, 117, 119, 121 and 122 more. Four voices, four different samples.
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

## What would settle it

1. **Voice Check** on the TTS page: it gives each line's likeness to its sample. The same few lines with MakoraTTS and with another TTS.
2. The model's `model.safetensors` (101 MB) attached here: its voices can then be measured with Kyutai's own library.
3. Kyutai's own 18M small model on the same audio.cpp family: if its voices are right, it is MakoraTTS's weights.

## Offered, not decided

- PocketTTS 18M Small (Kyutai's own, audio.cpp's package) in the Hub beside MakoraTTS.
- If MakoraTTS turns out not to clone: its text in the Hub says so.
