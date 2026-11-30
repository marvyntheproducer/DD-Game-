# V6.5.5 — Supra retirement and map-qualified rival

The playable roster is Silvia, RX-7 FD and Skyline R32. Supra saves migrate to
Silvia for Player 1 and R32 for Player 2. A retired car's cosmetics copy only
when there is no existing build for its replacement; the archived old build is
retained. Names, career progress, engine profiles and custom engine tunes stay.
Only the old stock 1490 kg Player 1 mass changes to 1250 kg, persisted for the
next launch. Selecting an unsupported body ID is rejected.

## What the rival learns

The offline benchmark drives the actual game at 240 physics steps per second.
It covers all 58 roads in both directions and all 290 directed junction-arm
combinations: 406 checkpoint-complete routes. Each curved section receives a
separate timing window. Windows include 30 m before and after the detected bend,
can overlap, and repeat a physical corner in different approaches. They are not
claimed to be 1,475 unique corners.

Three controller/line profiles were compared over that entire inventory:

| Profile | Lateral budget at grip 1.2 | Braking budget | Line offset limit | Preview cap | Throttle |
| --- | ---: | ---: | ---: | ---: | --- |
| Previous driver | 8.8 m/s² | 5.0 m/s² | 2.2 m | 22 m | Slip feedback |
| Attack | 10.4 m/s² | 6.3 m/s² | 4.8 m | 32 m | Slip feedback |
| Late brake | 11.5 m/s² | 7.5 m/s² | 4.8 m | 32 m | Rear tyre force budget + slip feedback |

A further five-profile, 46-route mountain/junction sweep checked narrower and
wider lines and the throttle change separately. The final training ledger picks
the fastest clean completion among the three full-map profiles. Improvements
below 0.1 s retain the previous driver to avoid chasing 30 Hz sampling noise.
Failed completions, resets, spins over 0.5 s, excessive ground clearance or speed,
and catch-up-assisted runs are excluded from selection.

The resulting map has 118 previous-driver profiles, 87 Attack profiles and 201
Late-brake profiles. These are driving recipes, not memorized car positions.
The runtime still steers towards a continuous line, reacts to the player and
traffic, passes, drafts, countersteers and uses ordinary pedal/gear inputs.
Lines are recomputed for the chosen course and the player's grip settings.
Junction approach profiles blend over 200–240 m into the road profiles. A changed road-length
inventory or an unqualified deliberate same-road reversal uses the generic planner.

The wider profiles use the car's actual oriented footprint when approaching
barriers. A light scrape no longer causes an additional arbitrary 43 km/h target
cap. Normal penetration correction, collision impulse, barrier drag, obstacles,
terrain, tyre grip and drivetrain losses remain. There is no wall phasing,
position playback, extra AI torque or teleport credit. The existing shared 40%
race catch-up remains in normal races and is excluded from isolated pace tests.

## Measured result

All **406/406** final routes completed, spanning **1,475 corner windows**, with
zero spins, resets or catch-up acceleration. Combined time fell from 10,647.794 s
to 10,203.913 s: **4.169% quicker** over the complete test inventory. 288 routes
improved by more than 0.05 s; none regressed. Physical wall contact totalled
0.867 s and remains included in those times.

Full career runs also improved while retaining the existing steering-smoothness
and spin checks:

| Route | V6.4 | V6.5.5 |
| --- | ---: | ---: |
| Ren | 67.81 s | 63.71 s |
| Aya | 111.57 s | 110.81 s |
| Sora | 114.85 s | 112.04 s |

The local suite passed 170 checks, with the three new traction/calibration unit
checks also passing separately. CI includes all 173 checks together, a physical
corner regression subset, and all three native installer architectures.
The packaged Linux Electron smoke check passed all three cars, both players,
three live engine voices, startup retry, laptop quality and controller input.

## Evidence

- [Training selections and rejected candidates](benchmarks/v655-training.json)
- [Final combined-driver route times](benchmarks/v655-map.json)
- [Individual corner-window timings](benchmarks/v655-map-corners.csv)

The final combined driver is re-run through all 406 routes after selection.
The timing ledger includes regressions as well as improvements. This is the
fastest tested setup for each training route, followed by validation of the
combined driver; it is **not a mathematical proof of the globally fastest line**.
A rolling start, a different tune, traffic or a player's contact can change which
trajectory is fastest. Steering and speed control remain live in those cases.

## Reproduce

From the repository root, with Node 24 and dependencies installed:

```sh
npm run ai:benchmark -- --ref=56a191e2a6a55bb818a74842aeef30a41656d762 --out=/tmp/rival-before.json
npm run ai:benchmark -- --out=/tmp/rival-after.json
node tools/compare-rival-benchmarks.mjs --baseline=/tmp/rival-before.json --candidate=/tmp/rival-after.json --out=/tmp/rival-comparison
```

Use `--shard=0/4` through `--shard=3/4` for independent workers, then pass the
comma-separated shard files to the comparison tool. `--variant='{...}'` disables
map calibration and tests a fixed profile. `--variants=/tmp/profiles.json`
compares an array of `{name, settings}` profiles within one booted world.
`--tune=drift --power=600` stresses a high-power drift tune. `--trace` prints
checkpoint and control diagnostics. `tools/train-rival-map.mjs` takes a JSON
`candidates` array of `{name, settings, files}` and regenerates the marked data
block in `rival-core.js`; candidate files must cover the entire map inventory.

GitHub CI runs the normal game tests, a representative corner/checkpoint subset
with a pace-regression limit, and native packaged-app checks on Mac Intel,
Apple Silicon and Windows x64. World/physics qualification stubs GPU/DOM calls;
the separate Electron smoke test checks the actual packaged renderer, garage,
controllers and live engine audio. Offline training adds no physics rollouts to
an in-game frame.
