# Evaluation: patch53 (the fixes for the patch51/patch52 findings)

Written 2026-12-18 by Claude, after checking the patch53 zips and handover the owner passed on. Follows
[2026-12-18-evaluation-patch51-patch52.md](2026-12-18-evaluation-patch51-patch52.md).

## Verdict

Patch53 fixes all nine findings correctly and adds no new fault; it is ready to replace patch52, with only the live
checks on the owner's PC left. The agent also took up every process point: its own commit name, timed progress
entries, recorded plants.

## The nine fixes

| # | Re-tested how | Result |
| --- | --- | --- |
| 1 | SkyrimNet sending temperature 0.9 / top-k 40, v0.9.8 specs present | Ming 3.0, Reverb, VoxMel, LongCat get nothing; Higgs gets both; a value set on the TTS Samplers page still reaches Ming |
| 2 | seed 7, TTS running, attempts 1-3 | Chatterbox and Pocket TTS 7, 7, 7; Higgs and Qwen3-TTS 7, 8, 9 |
| 3 | page code searched, page run | all four copies gone; chips, groups and Speech Rate lists from `state.ttsSampMeta` (about 6.7 KB per state read, as `ttsPacks`) |
| 4 | page run; Speech Rate drawn for five TTS | no grey note; "?" on "Samplers for" and all 5 groups; greyed Speech Rate names its reason in the menu (OmniVoice speed, IndexTTS-2 duration, Chatterbox Not available) |
| 5 | worker read | timed only when Audio Speed is not 100%, taken out of synth, logged as `stretch:` under `prep:` |
| 6 | gate diff | both labels match their checks |
| 7 | panel and gate diff | real marks and "about 24.5 GiB" back; the two checks skip comment lines only |
| 8 | guide run | "(no default)" 33 times; the only "= -" left are Pocket TTS's real -1 and -4 |
| 9 | docs read | GLM-5.3 Flash; gate tools out of the product changelog; gotchas 1288-1302 within 120 characters |

## Gate, packaging, privacy

- Claude's run on the unpacked repo tree: 7,072 ok / 2 FAIL / 8 SKIP of 7,082 checks - the agent's count; the
  difference is pwsh (10a, 10b, 10s, 1e, patch28 check 12) and Wine (7c), as for patch52.
- Hashes match the handover and `code/`; release zip layout as patch52 (32 entries); manifest 24 files OK; exe still
  patch50's; only the panel, gate and three docs changed; line endings unchanged.
- Private list: 0 in the tree, 0 on this branch; the tree's other findings are the known gate fixtures.
- Python 3.10 grammar: OK.

## Left

- Item 10 (the owner's call): voiced thoughts get Audio Speed but not Speech Rate.
- Nit: the patch52 summary line in DEVELOPMENT.md is still one long line.
- The handover's four live checks on the owner's PC.
