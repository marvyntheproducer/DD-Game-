> V7.0.0 extends this Chapter 1 design into the full six-chapter career. See [After Hours](AFTER_HOURS.md) for current progress, levels and migration.

# V6.8.0 — World-led Chapter 1

Only Chapter 1 is implemented. The eventual six-chapter, roughly three-hour
campaign remains future work. V6.7's five-event chapter is expanded into nine road
events and three garage lessons. Future event names and races are no longer
listed on the map or board. Original local anime portraits remain offline.

## Drive, meet, learn

Choose Story / Continue and follow the gold GPS to the current contact. Stop in
the tall road marker to start their dialogue; F resumes if cancelled. A debrief
happens with the contact at the finish, then the next destination appears.

Valley Works has a persistent cyan G on both maps and a cyan entrance ring. Stop
inside the bay: solo enters automatically, or press F. P sets garage GPS from
elsewhere. Entry keeps your position and pauses driving. The existing 3D workshop
supports live customization, independent Street/Drift setups, earned hardware,
and separate Advanced sliders. Exit returns to the same position. No teleport or
main-menu round trip is required. In split-screen, either parked driver can enter
with F; the driver selector previews each car, shared tuning stays unlocked, and
solo progress is separate. Entering the garage pauses the shared session.

Three story lessons begin with portrait dialogue inside that garage. The player
must explicitly select the requested setup and Exit before the objective clears.
Cancelling or leaving without selecting it keeps that objective. Save failures
keep the garage open for retry. Advanced changes are optional, never required to
understand the lesson. The unlocked crew livery lives in Customize → Paint.

| Order | Road event / garage lesson | Objective | First-clear XP |
| ---: | --- | --- | ---: |
| 1 | The Long Way Home | Untimed arrival | 75 |
| — | Aki's garage lesson | Select Street, then Exit | — |
| 2 | Workshop Delivery | Beat the delivery deadline | 100 |
| 3 | Workshop Shakedown | Beat the valley-loop deadline | 125 |
| — | Hana's garage lesson | Select Drift, then Exit | — |
| 4 | Finding the Balance | 12,000 points before finishing | 125 |
| 5 | Sakura Links | 24,000 points before finishing | 150 |
| — | Return to Valley Works | Select Street for the ridge | — |
| 6 | Ridge Rhythm | Beat the mountain deadline | 150 |
| 7 | Last Light Courier | Beat the coast deadline | 125 |
| 8 | Follow the Lights | Matched Hana, 40 km/h rolling start | 150 |
| 9 | The Invitation | Matched Hana, full-valley duel | 225 |

First clears total **1,225 permanent XP**. Starter Street / Drift hardware and
Street engine access retain their milestones. Parts are free to fit; no XP is
spent. All solo modes share progression, split-screen remains independently
unlocked, and later hardware tiers still await later chapters. Valid V6.7 story
clears, lower historical drift scores, owned hardware and earned XP migrate
without erasing them. Newly added events still need completing. Result, reward
and unlocks commit together; quota failures grant nothing until save succeeds.

## Optional jobs, not story spoilers

J / Events opens a flat board with up to three eligible local jobs. Refresh
rotates offers for free. Selecting one sets its GPS without replacing story
progress. Use Follow Story in pause or Story on the map to resume the contact.
Job results and repeat rewards have separate atomic receipts. There are no
streaks, daily requirements, timers on availability or spendable balances.

| Job | Unlock XP | Objective | Reward XP |
| --- | ---: | --- | ---: |
| Valley Express | 75 | Delivery deadline | 65 |
| Westbound | 200 | Matched local rival | 90 |
| After Hours | 300 | 14,000 drift points | 85 |
| Coast Run | 450 | Coast deadline | 100 |
| Ridge Rival | 700 | Matched mountain rival | 110 |
| Valley Chain | 950 | 28,000 drift points | 120 |

## Clock, score and navigation

Story and job time trials, plus solo Quick Race time trials, enforce a real
finish deadline. The top clock shows m:ss. At ten seconds it adds a large 10–1
countdown and one warning tone per second. Expiry ends the attempt with no event
XP or story progress. A finish before the deadline is accepted even if the
current render frame ends after it. Recoveries consume five seconds. Pause,
dialogue and app focus loss share a pause clock; overlapping pause reasons cannot
subtract time twice. Retry is free. The untimed arrival and drift runs have no
artificial time deadline.

Drift events count distance, angle, speed, transitions and clipping zones. The
scoring safeguards against donuts, backwards farming, teleporting, impacts and
spins remain. Finding the Balance medals are 12k / 18k / 26k; Sakura Links are
24k / 36k / 52k. The total (banked + live) and target sit at the top. The pending
combo projects beside the back of the actual car, updates at most 30 Hz, and
splits into separate player viewports. Straightening banks the combo. Large bare
feedback text replaces the status card; no extra render pass is added.

GPS uses the existing road graph, follows the route on the minimap, reroutes
when sufficiently off course, and draws 24 reused grounded chevrons in one
instanced draw. It updates at 5 Hz with bounded local route searches. Only the
current contact / selected job is marked; future career routes remain hidden.
The entrance G remains visible independently. Flat pause and job rails keep
icons accompanied by short labels and accessible names. Controller menu focus
and keyboard shortcuts remain supported.

## Redline: physical cut and recovery

Human cars now use a hard ignition cut at their installed redline, with 190 RPM
hysteresis and a minimum 45 ms cut. Revs recover through the actual drivetrain;
there is no audio-rate pitch oscillator. Loaded RPM uses wheel and gear ratios;
clutched/neutral free revs drop during the cut and climb again when ignition
returns. Mechanical over-rev stays cut until below the recovery threshold.

The live Engine Simulator still produces all engine audio. A bounded per-player
edge serial queue preserves short physical cuts that occur between 30 Hz control
messages. The worker applies the real simulator ignition state on 256-sample
chunks near the limiter; normal driving retains its 1,024-sample fast path. RPM
smoothing responds faster near redline. Backfire and BOV paths are retained;
limiter pops still depend on exhaust heat/fuel and cooldown, not every cut.
There are no recordings or fallback engines. The compiled core is unchanged.

Reference: [Haltech RPM Limiter documentation](https://support.haltech.com/portal/en/kb/articles/rpm-limiter)
describes ignition/fuel cuts and hard-cut hysteresis. The exact game calibration
is our implementation, not a claim that every real engine uses those numbers.

The qualified AI driver keeps its previous limiter and shift policy, tyre and
wall physics, and matched power. This update does not claim a new rival pace gain.
Historical all-map and whole-race qualifications retain their previous courses
and thresholds.

## Verification and limits

Local final suite: **240 passed, zero failures**. Offline Electron smoke passed,
including six physical limiter cycles (sampled RPM range 140), both world-garage
entrants and all live engine voices. Factory Street qualification completed all
15 chapter/job routes and 507 corner zones without spins or recovery resets; all
six timed routes finished within their deadlines. The earlier factory Drift run
completed all nine chapter routes, 337 corner zones, also without spins/resets.

Automated checks cover the full world progression, explicit garage selections,
failed saves/retry, migration, independent solo/split profiles, harder drift score
failure/success, pressure countdown, pause-safe deadlines, failed-run rewards and
normal race physics. The real WASM worker test measures ignition suppression,
combustion recovery, finite PCM and player isolation. Offline Electron exercises
the actual portrait/garage/HUD DOM, live renderer, all three engine voices,
controller menus, both split-screen garage entrants and sustained live audio.

Chapter CI physically drives all nine routes plus six optional job routes in
Street and Drift with installed tiers 0 and 1: 60 route cases. It checks all gates,
no recovery resets, normal ground contact, no hidden assistance and timed-route
finish before the deadline. This proves route traversal, not human drift-score
completion; those score goals still need player feel testing. Factory route times
are useful length evidence, not a measured human chapter completion time.

Headless rendering does not establish FPS on Marvyn's Mac or every physical pad.
Check native macOS Intel / ARM64 and Windows builds at the exact PR head before
sharing their downloads. Do not call queued, failed or old artifacts ready.

## In-game review captures

![Drive-in workshop lesson](v680-guided-street-setup.webp)

![Optional local event board](v680-local-events.webp)

![Time-trial pressure countdown](v680-time-trial-pressure.webp)

[Pause menu](v680-minimal-pause.webp) ·
[Drift HUD layout preview](v680-live-drift-hud.webp). The drift layout capture
uses a test score over a real rendered road frame; it is not a claimed player run.
