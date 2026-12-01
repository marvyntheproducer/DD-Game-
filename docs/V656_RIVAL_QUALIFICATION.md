# V6.5.6 — matched-power rival qualification

The reported problem was unnecessary slowing on gentle bends in higher-power Street and Drift builds. The new rival still uses exactly the player's tune and the normal engine, gearbox, tyres, load transfer, barriers and checkpoints.

## Driving changes

- Racing shifts consider engine RPM and available wheel force. At high power, tyre slip can reach the engine limiter before road-speed-based cruise shifting would change gear.
- Low-speed traction control measures wheel slip with the same speed denominator as the physical tyres. Tight turns and reversing obey that traction budget.
- Partial throttle requests are capped by the traction budget instead of being multiplied by it a second time.
- Separate Street and Drift road policies choose earlier corner previews, bounded continuous lines and braking plans using measured finishes. Wall losses count toward time.
- The coloured player racing line is an advisory aid. Its colour does not command the rival.

## Method

Compare against V6.5.5 commit `467fd4c751899a8fc4f1c6d1d245857bf9dc31f2`.
Both versions use the JZ2Tour factory engine with a 600 hp tune setting, 700 Nm torque setting, boost 20 and mass 1250 kg. Street and Drift retain their respective preset tyres and gearing; the before and after tune is checked for equality. These are game settings, not a dyno calibration.

The inventory is 58 roads in both directions plus 290 directed junction transitions (406 routes). Each is tested from rest and from a moving entry up to 100 km/h. Moving entries use an identical curvature-based safe starting speed in both versions. Simulation steps are fixed at 240 Hz. Every checkpoint must be completed using the shared game physics.

The human car is parked away from the route, so all isolated tests require zero catch-up/slipstream acceleration. Existing 40% race catch-up is retained for actual races and is separately covered by gameplay tests.

Reference runs that fail to finish cleanly are listed separately and excluded from timing comparisons. New policies must finish every test without a reset, with less than 0.5 seconds of large-angle spin, under 1.5 m ground separation and no speed above 410 km/h. Legitimate barrier contact is allowed, with ordinary barrier drag.

Selection minimizes 30% standing and 70% moving-entry elapsed time for each route. The selected policies are then installed together and all conditions are run again. Recorded percent improvement is **elapsed time saved**, not a claim that every individual corner improves by that percentage.

Known career and preset routes also receive a whole-route control choice, validated across the tested power ceilings. Route geometry fingerprints prevent a different custom path from inheriting that choice. Very high torque/boost builds switch legacy pedal control to the existing force-based traction controller; this changes pedal/shift requests, not engine output or tyre forces. An independently measured high-output course choice can retain the previous controller when it is quicker; the higher-output Drift Ren reference was 0.134 seconds quicker with those settings.

## Scope and limits

The tuned policies apply above 400 hp. Lower-power builds retain the existing V6.5.5 map calibration. Unexpected maps and unqualified same-road reversals retain the generic bounded planner. A qualified whole-route controller can retain that generic turnaround geometry with its validated control settings. The qualification also includes composed career routes, matching engine signatures, higher-power Street/Drift builds, checkpoint regressions, overtaking, catch-up, traffic and the native engine-audio checks.

This is offline controller calibration, not a neural network training system. Results cover the listed conditions; they do not prove optimal driving on every possible custom tune or race route.

## Results

| Setup | From rest | Moving entry |
|---|---:|---:|
| Street | 3.663% | 4.422% |
| Drift | 3.601% | 4.647% |

These are map-wide elapsed-time reductions at the matched 600 hp setting (700 Nm / 20 psi). The 10% target was not reached. All 1,624 combined map runs finished with zero resets and zero large-angle spin time. Some isolated starts are fractionally slower; all per-route rows are retained in the evidence.

Composed-race calibration tests ten career/preset routes at each power ceiling and selects one policy per setup/route. The initial selection improves aggregate whole-race times by roughly 0.6–0.7%, with valid references allowed at most 0.02 seconds of measurement tolerance. Much of the aggregate is long sections already near full throttle. This figure is distinct from the 3.6–4.6% road/junction test gain. The final high-output check additionally raises the 850 hp build to 1,000 Nm / 30 psi; raising only the horsepower ceiling does not always raise actual output.

The workflows produce strict qualification JSON and raw timing artifacts for the final source revision. See the checks and evidence linked from [PR 25](https://github.com/marvyntheproducer/DD-Game-/pull/25).
