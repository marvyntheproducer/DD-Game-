# V6.6.0 — hardware workshop prototype

Progression is shared by Solo Career, free roam and solo Quick Race. Split-screen
has every part unlocked and a separate saved session build; it cannot earn or
spend solo XP. Both split-screen players use the same mechanical session tune,
matching the existing shared tuning model; their cars and appearance stay separate.

## Tiers and prices

Prices below are **incremental full-kit costs**, including all three components.
Buying parts separately costs exactly the same; jumping tiers pays the intervening
costs. Owned parts can be fitted again free, including lower tiers. No refunds.

| Tier | Engine | Engine XP | Street / Drift | Setup XP | Lifetime XP gate |
| --- | --- | ---: | --- | ---: | ---: |
| 0 | Base | 0 | Base | 0 | 0 |
| 1 | Street | 200 | Starter | 100 | 100 |
| 2 | Sport | 400 | Sport | 200 | 400 |
| 3 | Touge | 700 | Advanced | 350 | 1,000 |
| 4 | Competition | 1,200 | Competition | 550 | 2,200 |
| 5 | Ultimate | 1,800 | Pro | 800 | 4,000 |

Each track has three components. The first receives half the kit price; the
other two divide the remainder with exact integer rounding.

| Track | Component 1 | Component 2 | Component 3 |
| --- | --- | --- | --- |
| Engine | Induction & ECU | Fuel system & cooling | Internals & valvetrain |
| Street | Road tyres | Suspension & steering | Differential & brakes |
| Drift | Drift tyres | Suspension & steering | Differential & handbrake |

An Ultimate engine costs 4,300 XP per engine family; a Pro setup costs 2,000 XP.
Ultimate plus one Pro setup costs **6,300 XP**, equivalent to 63 standard race
wins before discovery and career bonuses. Both setups with one Ultimate engine
cost 8,300 XP. Engine-family ownership is separate; handling-part ownership is
shared across cars, while fine tunes are stored per engine, car and driving style.

## Rewards

| Activity | XP | Completion conditions |
| --- | ---: | --- |
| Solo Quick Race win | 100 | Full finish, at least 20 s, 500 m and 3 checkpoints; no reset penalty |
| Solo Quick Race loss | 40 | Same valid-finish conditions |
| Successful career event | 200 | Existing career objectives and validation |
| First career clear bonus | 150 | Once per event |
| New free-roam destination | 25 | Once per destination |
| Clean mountain / coastal challenge | 60 | Complete existing challenge cleanly, at least 20 s driving time |
| Drift challenge | 25 | Complete cleanly, at least 5 s actual drifting |

Each completion has a receipt; repeated result updates cannot award it twice.
Challenge duration uses simulation time so time in a paused garage does not count.
XP saves that fail are kept pending for Retry Save, blocking purchases until saved.
A failed purchase save grants no hardware and spends no XP.

## Hardware limits and actual behavior

| Engine voice | Base | Street | Sport | Touge | Competition | Ultimate |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| JZ2Tour | 276 | 350 | 450 | 575 | 750 | 1,000 |
| JZStroker | 320 | 400 | 510 | 650 | 850 | 1,000 |
| BigSix | 300 | 375 | 480 | 600 | 780 | 1,000 |

Numbers are installed hp ceilings, not a guarantee at every RPM. The deeper
engines retain their lower-RPM torque curves. Actual output depends on the tune,
boost, torque and rev limit. Fuel/cooling and internals can bottleneck an oversized
induction upgrade; the parts UI identifies the limiting component. The physics
engine enforces installed torque and power ceilings independently of slider values.

Tyres change the actual front/rear friction limits. Chassis upgrades widen
steering lock, accelerate steering and load response, lower the allowed center of
gravity and permit lighter builds. Differential/brake upgrades change braking,
corner torque coupling, handbrake and clutch-kick range. Street favors stable grip
and braking; Drift favors angle, transitions and countersteer range. Assists remain
freely adjustable. Fitting applies recommended values only for selected parts.

The existing physics uses one aggregate rear-wheel rotation rather than two
independent driven wheel speeds. Differential locking therefore models corner
power coupling in that aggregate model; this is not a separate full LSD simulator.
No new free yaw impulses or speed multipliers are used for hardware tiers.

The solo rival uses the exact player tune, including installed grip, weight
transfer, brakes and steering response. Existing catch-up/slipstream rules remain.
No new engine advantage is granted to the rival.

## Saves and controls

Open **Parts & tuning** from the garage; when driving, stop and press **P**.
Fitting requires leaving the race and stopping below 11 km/h. The open tuning
panel pauses driving. Engine / Street / Drift tabs show tier previews, individual
parts, ownership, cost, XP gates and complete-kit purchase buttons. Fine-tuning
ranges come from installed hardware. Street and Drift buttons restore independent
saved settings rather than discarding the previous setup.

`dd-workshop-v1` is the authoritative solo save; `dd-workshop-split-v1` is separate.
Pre-workshop tunes are archived in `dd-workshop-legacy-v1` and in the primary save.
Restore Archived Tune reapplies them within installed limits. Existing career wins
receive a one-time migration credit of 100 XP each. New players start at Base / 0 XP.
Legacy engine and tune keys remain compatibility copies, never split-screen writes.

## Qualification

- `npm test`: pure upgrade rules plus real-game XP, failure/retry, car/style tune
  isolation, split isolation, torque ceilings, race rewards and physics regressions.
- `npm run workshop:benchmark -- --out=workshop.json`: actual torque/RPM sweeps
  for all 18 engine/tier combinations; 12 setup stopping/steering/turn probes;
  full-map matched-tune rival races at Base and Pro in Street and Drift.
- `npm run desktop:smoke`: actual Electron DOM purchases and slider bounds,
  split-screen separation, approved models, live WASM audio and controllers.

Recorded evidence is in [v660-upgrades.json](benchmarks/v660-upgrades.json).
All 18 engine/tier sweeps remain within installed ceilings. At identical 575 hp,
Street stopping distance falls from 36.33 m to 28.28 m (22.2%); Drift falls from
39.87 m to 32.22 m (19.2%). The first 100 ms of keyboard steering increases from
0.340 to 0.476 radians (40%). Street Pro peaks at 1.16° body slip in the repeatable
turn; Drift Pro reaches 53.52°, with zero measured time above the spin threshold.
These are controlled probes, not promised behavior for every driver or corner.

All eight Base/Pro Street/Drift Ren/Sora races finish without resets, teleportation,
large-angle spin time or added assistance acceleration. Hardware and tune remain
identical between player and rival. Their times range from 57.47 to 112.95 seconds.

The flat proving ground replaces terrain/collisions only, using the actual 240 Hz
engine, tyres, rigid body and input functions. It is repeatable qualification, not
a Mac frame-rate claim. Upgrades add no graphics assets or per-frame storage/UI
work. A 480-step integration check verifies no hardware recomputation, parts-UI
rebuilds or save writes in steady physics.

Legacy rival driver comparisons can opt into `--match-hardware`: both releases
then receive the same current 1,000 hp / 1,382.4 Nm JZ hard ceilings. The patch and
resulting source hash are recorded. This compares driving under matched hardware;
it does not relabel the unmodified previous release's performance.

The capped high-output Street build retains the quicker existing control policy
on the complete 31.27 km mountain circuit: 1,448.287 s versus 1,448.704 s for
the initial candidate, with the same hardware ceilings and all 83 corner zones.
It finishes with zero resets, teleportation or measured spin time. The change is
limited to that route/build class; other policies remain. See
[v660-mountain-retained.json](benchmarks/v660-mountain-retained.json).
