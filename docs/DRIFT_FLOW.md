# V6.9.2 — retained drift points and drift flow

Event targets, medal thresholds, saved clears and permanent Driver XP are unchanged.

## Scoring

- Base distance rate: 4.5 instead of 2.5 points per new route metre.
- Multiplier: +0.25 per 35 metres instead of 70; capped at ×3.
- Transitions and clipping zones: 200 instead of 150 base points, multiplied by the current combo. Each clipping zone still pays once.
- Correction/link allowance: 2.5 seconds instead of 0.9. No extra points accumulate while straight, stationary or reusing already-covered route metres.
- High-angle slides no longer trigger an automatic spin rejection. The scorer uses the real signed longitudinal velocity, allowing moving 360s to pass through backward-facing phases without losing the chain. The fully backward-facing phase preserves the combo but does not generate points. A short actual stop (0.45 seconds below 7.2 km/h) banks the existing points and ends the live counter.
- Earned points never decrease within a run. Hard impacts, resets, leaving the road and airborne states now bank the pending combo instead of deleting it. The multiplier resets when the combo banks. Invalid movement earns no extra points, and clipping zones still pay once. Starting or retrying an event begins a new score.

### Deterministic comparison

Identical 72 km/h, 29.8° uninterrupted slides sampled at 60 Hz, compared with V6.9.0. These are scoring fixtures, not claims about a human player's full event result.

| New route metres | V6.9.0 points | V6.9.1 points | Gain |
| --- | ---: | ---: | ---: |
| 140 | 607 | 1,336 | 2.20× |
| 350 | 2,023 | 5,100 | 2.52× |
| 700 | 5,664 | 12,380 | 2.19× |
| 1,400 | 13,753 | 26,940 | 1.96× |

## HUD

Career and local drift events show the live counter automatically. Normal racing hides it. Free-roam scoring defaults off; Settings → Driving HUD → Free-roam drift score enables it for both local player slots. This preference saves separately from progression, including while split-screen is unlocked. A failed preference save leaves the previous choice intact.

## Race exit

Quick races wait for every racer, then display a six-second return countdown before removing the race and returning to free driving. Escape or controller Back exits a finished race immediately. Solo story rival events also wait for both finishers before resolving the result. Solo event results return automatically after six seconds, with the next story conversation still handled at its contact. Pending progression saves keep their recovery screen open. Hidden-app time does not consume the result countdown.

## Illustrated navigation

The pause menu, jobs, map controls, setup choices and garage categories use one cached 3×3 raster atlas: `Drift Drive/ui/touge-navigation.png`. This adds no render pass, animated texture or per-frame image processing. Text and accessible button names remain alongside the pictures.

Artwork generated with the built-in image generator. Prompt: a precisely aligned 3×3 atlas of consistent premium anime automotive illustrations at warm amber/teal dusk: silver S14 drifting; S14 on a scenic road; Japanese workshop; adult female racing mentor; aerial winding road; finish flag; inline-six engine; paint spray gun and body panel; cassette stereo. No UI, labels, watermarks or overlaid symbols. CSS selects the nine scenes without producing separate image copies.

## Verification

Regression cases cover 70°/100°/140° slides, a travelling 360, a 360 with temporary lost forward progress, a stopped rotation, two-second corrections, long straight banking, stationary/backward/repeated-ground scoring prevention, both racer slots finishing, automatic return and saved HUD preferences. Existing career threshold, progression, vehicle physics and native desktop smoke checks remain in the verification suite.
