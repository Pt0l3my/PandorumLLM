# Gemma 4 26B A4B on Basalt - which expert layers in MXFP8

22 December 2026, 18:41-18:43 UTC. Asked by the owner: "is there still no way to make the lm_head tensor higher quant? which expert tensors would be best to make MXFP8 for my use case? I suppose
if we only select those tensors that matter then it would still fit on 3090." Read from sources and his pictures; nothing was built here.

## The outcome (added 19:21): which ten layers makes no difference that can be seen

The owner built both and scored them on the same slice (his pictures and logs of 19:21):

| Experts in MXFP8 | Size | KLD | Same top token | PPL ratio | Of the whole gain in KLD |
|---|---|---|---|---|---|
| none | 17.2 GiB | 0.0991 ± 0.0134 | 93.0 % | 1.143 | - |
| layers 0-8 and 29 | 20.7 GiB | 0.0957 ± 0.0128 | 93.0 % | 1.139 | 33 % |
| layers 20-29 | 20.7 GiB | 0.0959 ± 0.0128 | 93.1 % | 1.139 | 31 % |
| all 30 | 27.8 GiB | 0.0888 ± 0.0118 | 93.2 % | 1.130 | 100 % |

- **The recommendation below did not hold.** 0-8 and 29 should have beaten 20-29; they came out the same, and each gave the third of the gain that a third of the layers gives anyway. In NVFP4 against MXFP8 the number of layers counts, not which.
- So for an RTX 3090: as many layers as fit, any of them. By a straight line 12 layers give about 0.0950 and 14 about 0.0943.
- It rests on 21 conversations against Google's model, not on game dialogue; the whole set might still tell the two apart.
- Both were built in 281 to 285 s, their experts 15.5 GiB: 0.354 GiB a layer, as estimated.

## The two packs, scored alike

Gemma-4-Irrlicht-Untied-26B-A4B, the smoke slice (21 conversations, 11,864 rows), against Google's own 26B in BF16:

| Pack | Size | Build | KLD | Same top token | PPL ratio |
|---|---|---|---|---|---|
| NVFP4 experts | 17.2 GiB | 394 s | 0.0991 ± 0.0134 | 93.0 % ± 0.9 | 1.143 ± 0.021 |
| MXFP8 experts, all 30 layers | 27.8 GiB | 81 s | 0.0888 ± 0.0118 | 93.2 % ± 0.8 | 1.130 ± 0.019 |

- All three figures lean to MXFP8, by about a tenth in KLD. The difference is within the error bars; those are for each pack alone, and the two ran over the same rows, so the paired error would be smaller. The panel shows none.
- Most of either score is the fine-tune's distance from Google's model, which rounding does not touch. 0.0103 is about all that MXFP8 experts can give on this slice.

## The output head

- FP8 alone, still: Basalt's main of 22 Dec 18:17 UTC (`4927d6f`), `src/models/gemma4/model.cpp` loads `output` as F8_E4M3 or stops; `--head` is for Qwen 3.5 and 3.6. No issue or pull request asks for more.
- An untied model's own `lm_head` is what gets rounded (his log names its shard).
- What FP8 costs at most: Basalt's 12B pack has everything in FP8, the head with it, and scores 0.0126 against its BF16 model.

## Which layers

`--experts-mxfp8` takes whole layers: all 128 experts of a layer, gate, up and down together. No single tensor or expert can be chosen.

| Source | What it did | Expert layers it puts at the higher precision |
|---|---|---|
| mlx-community/gemma-4-26B-A4B-it-OptiQ-4bit, `config.json` | KL per layer against BF16, six kinds of text, prose among them; bits given by gain | 0-4, 29 (at 5.0 bits a weight) |
| mlx-community/gemma-4-26B-A4B-it-qat-OptiQ-4bit, `config.json` | the same on Google's QAT model | 0-12, 29 (at 6.0 bits) |
| APEX (localai.io), a 40-layer MoE | first and last five highest, the next five a step lower | both ends |

- They agree on the first five layers and the last one. After those, OptiQ goes on from the front, not from the back.
- OptiQ put the routers, the shared MLP and nearly all attention at 8 bits before most experts. Basalt has those in F32 and FP8 already.
- **For the RTX 3090** (as thought before the test): `0-8,29` (10 layers, about 3.5 GiB more, 3.8 left free) or `0-10,29` (12 layers, 4.3 more, 3.1 left).
- **Not known:** all of it was measured on Google's model, in MLX's own 4 and 8 bits, not on this fine-tune, not in NVFP4 and MXFP8, not on game dialogue. MXFP8 experts have not been seen running on his RTX 3090.
- **How to settle it:** the same slice over `0-8,29` and, against it, over `20-29`. A pack that gets well over a third of the 0.0103 with a third of the layers has the right ones.
- Unsloth's own spread over the layers could not be read: Hugging Face's file host is closed to this session.
