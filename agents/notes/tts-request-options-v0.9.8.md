# TTS request options, by TTS (audio.cpp v0.9.8)

What each TTS the panel ships takes, read from audio.cpp's `model_specs/<family>.json` at v0.9.8 (LongCat-AudioDiT 2
from main, in no release yet). Items 33-36 of patch51 build on it; the panel itself reads the installed build's
specs, so this table is a reference, not the source. Defaults are audio.cpp's; "-" is none in the spec.

Marks: *unused* - accepted, not used (the spec says so); ⟳ - taken when a voice is first prepared, a later change
refused for that voice.

| TTS | family | options it takes (chip - request field = its default) |
|---|---|---|
| Higgs TTS 3 | `higgs_audio_tts` | temp `temperature` = 0.8; top_k `top_k` = 30; top_p `top_p` = 0.8; rep_pen `repetition_penalty` = 1.1 *unused*; seed `seed` = - |
| Fish S2 Pro | `fish_audio` | temp `temperature` = 0.8; top_k `top_k` = 30; top_p `top_p` = 0.8; seed `seed` = - |
| MOSS-TTS Local | `moss_tts_local` | temp `temperature` = 1.7; top_k `top_k` = 25; top_p `top_p` = 0.8; rep_pen `repetition_penalty` = 1; sampling `do_sample` = on; temp `text_temperature` = 1; top_k `text_top_k` = 50; top_p `text_top_p` = 1; seed `seed` = - |
| DramaBox | `dramabox` | duration `duration_scale` = 1.1; steps `num_inference_steps` = 30; cfg `guidance_scale` = 2.5; st_cfg `spatio_temporal_guidance_scale` = 1.5; seed `seed` = 42 |
| DotTTS | `dots_tts` | steps `num_inference_steps` = 10; cfg `guidance_scale` = 1.2; speaker_cfg `speaker_scale` = 1.5; solver `sampler_mode` = euler; seed `seed` = 42 |
| OmniVoice | `omnivoice` | speed `speed` = 1; steps `num_inference_steps` = 32; cfg `guidance_scale` = 2; shift `shift` = 0.1; pos_temp `position_temperature` = 5; class_temp `class_temperature` = 0; layer_pen `layer_penalty_factor` = 5; seed `seed` = - |
| Chatterbox | `chatterbox` | temp `temperature` = 0.8 ⟳; top_p `top_p` = 1 ⟳; min_p `min_p` = 0.05 ⟳; rep_pen `repetition_penalty` = 1.2 ⟳; sampling `do_sample` = on ⟳; expression `exaggeration` = 0.5 ⟳; steps `num_inference_steps` = 10; cfg `guidance_scale` = 0.5 ⟳; flow_cfg `flow_guidance_scale` = 0.7 ⟳; seed `seed` = - ⟳ |
| Pocket TTS | `pocket_tts` | temp `temperature` = - ⟳; noise_clamp `noise_clamp` = -1 ⟳; eos_threshold `eos_threshold` = -4 ⟳; seed `seed` = - ⟳ |
| BreezeTTS 2 | `breeze_tts` | temp `temperature` = 0.9; top_k `top_k` = 50; top_p `top_p` = 1; temp `depth_temperature` = 0.9; cfg `guidance_scale` = 1.0; seed `seed` = 0 |
| IndexTTS-2 | `index_tts2` | temp `temperature` = 0.8; top_k `top_k` = 30; top_p `top_p` = 0.8; rep_pen `repetition_penalty` = 10; length_pen `length_penalty` = 0; beams `num_beams` = 3; sampling `do_sample` = on; duration `duration_scale` = 1; emotion `emotion_alpha` = 1; seed `seed` = - |
| Qwen3-TTS | `qwen3_tts` | temp `temperature` = 0.9; top_k `top_k` = 50; top_p `top_p` = 1; rep_pen `repetition_penalty` = 1.05; sampling `do_sample` = on; temp `subtalker_temperature` = 0.9; top_k `subtalker_top_k` = 50; top_p `subtalker_top_p` = 1; sampling `subtalker_do_sample` = on; seed `seed` = - |
| MioTTS | `miotts` | temp `temperature` = -; top_k `top_k` = -; top_p `top_p` = -; rep_pen `repetition_penalty` = -; presence `presence_penalty` = -; frequency `frequency_penalty` = -; sampling `do_sample` = -; seed `seed` = - |
| VoxCPM2 | `voxcpm2` | steps `num_inference_steps` = 10; cfg `guidance_scale` = 2; seed `seed` = 1234 |
| KittenTTS 2 | `kitten_tts2` | temp `temperature` = -; top_k `top_k` = -; top_p `top_p` = -; min_p `min_p` = -; rep_pen `repetition_penalty` = 1.1; seed `seed` = - |
| CosyVoice3 | `cosyvoice3` | top_k `top_k` = 25; speed `speed` = 1.0; steps `num_inference_steps` = 10; seed `seed` = 1986 |
| MOSS-TTS-Nano | `moss_tts_nano` | temp `temperature` = 1.7; top_k `top_k` = 25; top_p `top_p` = 0.8; rep_pen `repetition_penalty` = 1; sampling `do_sample` = on; temp `text_temperature` = 1.5; top_k `text_top_k` = 50; top_p `text_top_p` = 1; seed `seed` = - |
| Drama 3 | `fish_drama3` | temp `temperature` = 1.0; top_k `top_k` = 4097; top_p `top_p` = 0.9; seed `seed` = - |
| XTTS v2 | `xtts_v2` | temp `temperature` = 0.75; top_k `top_k` = 50; top_p `top_p` = 0.85; rep_pen `repetition_penalty` = 10.0; seed `seed` = - |
| Ming 3.0 TTS | `ming3_tts` | temp `temperature` = 0; cfg `guidance_scale` = 2; sigma `sigma` = 0.25; seed `seed` = 1895 |
| ZONOS3-Mini | `zonos3` | temp `temperature` = 0.75; top_k `top_k` = 80; top_p `top_p` = 0.69; min_p `min_p` = 0.0; rep_pen `repetition_penalty` = 2.4; rep_window `repetition_window` = 96; rep_codebooks `repetition_codebooks` = 6; rate `speaking_rate_bps` = -; cfg `guidance_scale` = 1.0; seed `seed` = - |
| ZONOS2 | `zonos2` | temp `temperature` = 1.15; top_k `top_k` = 106; top_p `top_p` = 0.0; min_p `min_p` = 0.18; rep_pen `repetition_penalty` = 1.2; rep_window `repetition_window` = 50; rep_codebooks `repetition_codebooks` = 8; rate `speaking_rate_bucket` = -; seed `seed` = - |
| Audio8 TTS | `audio8_tts` | temp `temperature` = 0.8; top_k `top_k` = 30; top_p `top_p` = 0.8; seed `seed` = - |
| M5-TTS | `m5_tts` | temp `temperature` = 0.9; top_k `top_k` = 10; seed `seed` = 2026 |
| VoxMel | `voxmel_tts` | steps `num_inference_steps` = 32; res_steps `residual_num_inference_steps` = -; cfg `guidance_scale` = 3.5; speaker_cfg `speaker_guidance_scale` = 3.0; seed `seed` = - |
| Reverb | `reverb` | speed `speed` = 1.0; pace `pace` = speech; steps `num_inference_steps` = 8; shift `shift` = 0.1; pos_temp `position_temperature` = 5.0; codebook_pen `codebook_penalty` = 5.0; remask `remasking` = on; remask_ratio `remask_ratio` = 0.25; polish_bias `polish_bias` = 1.0; polish_cfg `polish_guidance` = 0.5; seed `seed` = - |
| LongCat AudioDiT 2 | `longcat_audiodit2` | seed `seed` = 1024 |

## Chip groups

- **Sampling:** temp (`temperature`); top_k (`top_k`); top_p (`top_p`); min_p (`min_p`); rep_pen (`repetition_penalty`); rep_window (`repetition_window`); rep_codebooks (`repetition_codebooks`); presence (`presence_penalty`); frequency (`frequency_penalty`); length_pen (`length_penalty`); beams (`num_beams`); sampling (`do_sample`)
- **Second stage:** temp (`subtalker_temperature` / `text_temperature` / `depth_temperature`); top_k (`subtalker_top_k` / `text_top_k`); top_p (`subtalker_top_p` / `text_top_p`); sampling (`subtalker_do_sample`)
- **Speech:** speed (`speed`); duration (`duration_scale`); rate (`speaking_rate_bps` / `speaking_rate_bucket`); pace (`pace`); expression (`exaggeration`); emotion (`emotion_alpha`)
- **Diffusion & guidance:** steps (`num_inference_steps`); res_steps (`residual_num_inference_steps`); cfg (`guidance_scale`); flow_cfg (`flow_guidance_scale`); speaker_cfg (`speaker_scale` / `speaker_guidance_scale`); st_cfg (`spatio_temporal_guidance_scale`); shift (`shift`); sigma (`sigma`); solver (`sampler_mode`); pos_temp (`position_temperature`); class_temp (`class_temperature`); layer_pen (`layer_penalty_factor`); codebook_pen (`codebook_penalty`); remask (`remasking`); remask_ratio (`remask_ratio`); polish_bias (`polish_bias`); polish_cfg (`polish_guidance`); noise_clamp (`noise_clamp`); eos_threshold (`eos_threshold`)
- **Seed:** seed (`seed`)
