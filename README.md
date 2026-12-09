# V7.0.0 — After Hours

Six chapters, fifty connected career events, new Aya and Sora portrait dialogue,
and a **Career Progress** menu showing chapters, events and driver level.
Continue your Chapter 1 save from Ren's next contact.

Engines and Street/Drift hardware now require **driver levels plus story milestones**.
All solo modes share permanent XP; fitting eligible parts is free. Split-screen
remains unlocked and separate. Older unrestricted saves are reconciled safely;
original old storage keys remain as recovery copies. Ultimate parts require the
complete career and level 20. [Campaign, levels and migration](docs/story/AFTER_HOURS.md).

Linux adds opt-in safe graphics and copyable crash diagnostics. This supports
troubleshooting; the reported device-specific crash is not yet reproduced.
See [Linux notes](DESKTOP.md#linux-notes).

The following sections describe earlier releases.

## Linux desktop

Linux x64 AppImage and Debian/Ubuntu installers join the Mac and Windows builds, including the V6.9.2 drift-points fix. See [DESKTOP.md](DESKTOP.md) for installation. Build with `npm run desktop:linux`.

## V6.9.2 · Keep earned drift points

Drift interruptions bank the live combo instead of deleting points. Earned totals stay intact through spins, impacts, road departures and recoveries. A new event attempt still starts fresh.

## V6.9.1 · Drift flow

More generous drift points, twice-as-fast multiplier steps, high-angle/360 recovery, optional free-roam scoring, automatic race return, and generated anime navigation artwork. Event targets and progression are preserved. [Details and scoring comparison](docs/DRIFT_FLOW.md).

# V6.9.0 — An evolving world and your soundtrack

Time and weather now change automatically: a 30-minute driving day, gradual
sunsets/nights/dawn, and smooth clear/overcast/rain transitions. The old weather
selectors and hub radio are removed. Open the compact music player with **I**
(or controller D-pad Down): previous, pause/play, next, seeking and volume.
Driving and race time pause safely while you use it; music keeps playing.

Seven supplied songs replace every procedural station: five eligible driving
tracks and four race tracks, including two shared songs. Mixes switch with races
and remember their positions; manual pause is preserved. Original local MP3s
stream one at a time, with no full-playlist decode or online service.
See [controls, playlists, world behavior and validation](docs/SOUNDTRACK_ATMOSPHERE.md).

The following sections describe earlier releases.

# V6.8.0 — Follow the road

Chapter 1 now unfolds through world contacts and a drive-in Valley Works garage.
Follow the gold road GPS to meet Aki and Hana; their portrait dialogue teaches
Street and Drift through real garage selections. Nine road events and three
workshop lessons replace the five-event chapter flow. Only the next contact is
shown. The event board instead offers rotating, XP-unlocked optional local jobs.
Later chapters and the roughly three-hour full campaign remain future work.

Time trials now have enforced deadlines, a visible clock and an audible final-ten
countdown. Pause freezes the clock. Drift events require 12,000 / 24,000 points;
a live combo follows the car, with the total at the top and large feedback text.
Flat icon menus reduce repeated instructions and framed cards. The world garage
retains your position and supports live customization; either split-screen driver
can park there and enter with F. Advanced tuning stays separate from setups.

The live Engine Simulator follows physical ignition cuts and RPM recovery at
redline instead of sustaining one high note. Its audio worker preserves short
limiter events through buffering. Backfire and BOV remain; the qualified rival's
physics, matched engine power and camera behavior are preserved.

First clears award 1,225 permanent Driver XP; unlocked parts are free to fit.
Valid V6.7 chapter results, owned hardware and earned XP migrate safely.
See [behavior, controls and validation](docs/story/WORLD_CAREER.md).

The following sections describe earlier releases.

# V6.7.0 — First Keys, Chapter 1

A new story begins with your first Silvia and a room above Valley Works. Meet Aki,
Hana and Ren through illustrated dialogue with original AI-generated anime
portraits. Five connected events introduce Street driving, scored drifting,
rolling-start rivalry and a full-valley duel. This release contains **Chapter 1
only**; the six-chapter, roughly three-hour career remains a future goal.

Driver XP is permanent reputation: fitting or swapping earned parts never spends
it. Story milestones unlock Starter Street, Starter Drift and Street engine
hardware. Advanced tuning stays separate and respects the installed parts.
All solo modes share progression; split-screen keeps all hardware unlocked.
Existing earned XP and valid owned parts migrate, with pre-story builds archived.

Drift events reward moving slides, clean transitions and clipping zones through
points, not seconds. Portraits load offline, dialogue pauses driving and live
audio, and keyboard/controller controls support advance, skip and cancel.
The existing matched-power rival, driving physics, cameras and live Engine
Simulator audio are preserved. See [chapter details and validation](docs/story/FIRST_KEYS.md).

The following sections describe earlier releases; their spendable-XP economy and
old career have been replaced by First Keys.

# V6.6.2 — driving and smoothness fixes

Automatic gears downshift for hills, braking and throttle demand without engaging
an unsafe gear. Exhaust pops now depend on recent load/heat and real cut events,
with brief smaller flames and quieter closed-throttle coasting. Lower adaptive
pixel/shadow budgets and fewer stationary-car uploads reduce rendering work while
retaining the existing driving physics. See [changes and verification](docs/V662_DRIVING.md).

# V6.6.1 — Night Workshop garage

A full-screen 3D workshop puts your car at the center. Five clear sections separate
My Cars, Driving Setups, Upgrades, Customize and Advanced tuning. Street/Drift
selection and buying parts no longer mix with live tuning sliders. Paint, wheels,
body parts and smoke have their own live-preview categories. Quick Race retains
its route builder, and controller B / Escape backs out one panel at a time.

The workshop reuses one renderer, adds no graphics work while driving, and keeps
all V6.6.0 hardware limits, XP progression and separate setup saves. See
[garage behavior and verification](docs/V661_GARAGE.md).

# V6.6.0 — hardware workshop prototype

Earn shared XP across every solo mode, buy engine parts and independent Street /
Drift setup tiers, then fine-tune within the fitted hardware's limits. Six tiers
per track change real power, grip, braking, steering and weight transfer. Separate
Street/Drift tunes are remembered per engine and car. Split-screen unlocks all
hardware in its own saved session without spending solo XP.

Ultimate engine + one Pro setup costs 6,300 XP (63 standard race wins before
career bonuses). Older tunes are archived; existing career wins receive migration
credit. See [tiers, rewards, saves and qualification](docs/V660_WORKSHOP.md).

# V6.5.6 — matched-power rival control

The high-power rival now has engine-RPM-aware racing shifts, physical low-speed
traction control, earlier corner previews and calibrated continuous lines.
Street and Drift use separate road policies. Complete career/preset races also
receive a validated whole-route choice so faster isolated corners do not make
the complete race slower. Player and rival keep the same mechanical tune.

The matched 600 hp map tests measure 3.6–4.6% less elapsed time; whole-race
calibration is about 0.6–0.7% quicker overall. **The 10% target was not reached.**
Qualification retains all checkpoints and normal wall/tyre/drivetrain losses.
See [method, conditions and evidence](docs/V656_RIVAL_QUALIFICATION.md).

# V6.5.5 — Corner attack

The Supra has been retired. Existing Supra selections migrate to the Silvia
(Player 1) or Skyline (Player 2), preserving paint and body options without
replacing an existing destination build. Engine tuning, names and career saves
remain; the old stock Supra mass changes to the Silvia mass for Player 1.

The solo rival uses wider lines, earlier steering anticipation and a more
assertive braking profile through the same tyre, drivetrain and barrier physics
as the player. Light contact is permitted; walls still scrub speed. Qualification
measures actual checkpoint-complete runs, with resets and physics exploits
rejected. See [rival qualification](docs/V655_RIVAL_QUALIFICATION.md).

# V6.5.4 — Night Workshop

The main menu now displays an interactive 3D Silvia beside the navigation. The
pre-drive garage previews all three current game models and updates paint, wheels,
spoilers, bumpers and smoke colour as you customize them. Drag or use arrow keys
to orbit, scroll to zoom, and use Front / Side / Rear / Reset for fixed views.
The Smoke button previews your colour; split-screen players keep separate builds.

A full-screen AI drift cinemagraph fills the loading screen, with real stage
progress, retry handling and reduced-motion support. Its local WebM and poster
are about 300 KB combined. The film stops decoding when the menu opens.
The 3D studio reuses the game renderer, caps animation at 30 Hz and stops drawing
when driving starts. Vehicle/engine/race behavior is retained.

Asset locations, generation prompt and animation details are in
[loading artwork provenance](design/loading-art/README.md).

# V6.5.3 — approved RX-7 / R32 and three live engine voices

The owner-approved RX-7 FD and Skyline R32 V2 are now playable alongside the
approved Silvia and existing Supra. Both new cars keep their approved bodywork,
with shared geometry, stationary brake calipers and concentric rotating tyres.
Solo detail uses about 93k / 104k triangles; split screen and laptop quality use
about 42k / 47k. The old Skyline save-slot ID remains compatible but its visible
name and mesh are now R32 GT-R.

**Engine & fine tuning → Live engine** offers the original 2JZ, a deeper 3.4 L
stroker-six and a low-revving 4.5 L touring-six. All three run the live combustion,
gas-flow and exhaust-pressure simulator. No recording fallback is used. The two
new profiles are custom simulated builds, not claimed factory calibrations.
Each has its own saved tune; split screen shares the selected engine and tune.
BOV, backfire and synchronized flames remain enabled for all three.

V4 cameras, driving/race behavior, controller support and native game metadata
are retained. See [controls and platform details](docs/CONTROLLERS_AND_GAME_IDENTITY.md)
and [model/audio integration notes](docs/V653_APPROVED_CARS_AND_ENGINES.md).

# Drift Drive V6.4 — Flow Driver

A Three.js / Web Audio driving game with free roam, local split-screen, engine
swaps, drift tuning, and custom road races. Locations are fictional and inspired
by Japanese landscapes.

## Current game

Choose **Solo Career**, **Solo**, **Split Screen**, or **Quick Race** before entering the world,
then choose your cars and tune them. Press **4** for Career, **1/2/3** to select other modes and
**Enter** to launch; the mode cards also work with a mouse.

The garage keeps three JDM car bodies: Nissan Silvia S14, Skyline GT-R R32
and Mazda RX-7 FD. The engine selector retains the original 2JZ
and adds the two deeper custom live profiles. Car body selection retains its own
appearance and approximate weight. Engine/handling tuning is shared by the
split-screen session. Removed-engine saves migrate to the player's 2JZ tune or
baseline while retaining handling, appearance and camera settings.

Before driving, choose player names, paint, wheels, spoilers, bumper options,
smoke colour, Street/Drift handling and factory/drift/highway 2JZ power builds.
Each split-screen half has its own gauge overlay and car-centred minimap.
Player names remain in the HUD; overhead name labels stay disabled. Shared map imagery and 10 Hz minimap updates limit overhead.

Quick Race supports solo time trials or split-screen. Pick highway, mountain,
coast or tunnel routes, or open the race builder before starting. All route
gates exist before the countdown. Checkpoints use roughly 100 m spacing plus
sharp-turn gates; directional swept checks handle multiple crossings in a long
frame. Recovery leaves the next gate ahead (+5 s), teleports earn no gate credit,
and fractional crossing times settle same-frame finishes. Route progress,
next-gate arrows and minimap targets are independent for each player.

The camera remains verbatim V4. Engine sound comes exclusively from the live
Engine Simulator core. A pressure-dependent BOV whoosh accompanies boosted
throttle release. Existing backfire sounds, limiter pops and synchronized solo
flames remain. See `docs/V653_APPROVED_CARS_AND_ENGINES.md`.

Radio starts automatically on the first user-initiated mode entry. **J → Cruise
radio** changes station or turns it off. An explicit Off choice is respected
when pausing/resuming that session. Browsers require a user gesture, so the
initial unclicked loading/menu screen stays silent.

## Desktop app for Mac and Windows

The desktop edition bundles the complete game for offline play with a custom
icon, native menus, fullscreen controls, photo-save dialogs and automatic local
saves. Intel Mac, Apple Silicon Mac and Windows x64 installers are configured.
See [DESKTOP.md](DESKTOP.md) for downloads, installation, controls and building.

Developers: `npm ci`, then `npm run desktop:start`.
Native installers: `npm run desktop:mac` or `npm run desktop:win`.
The GitHub **Desktop installers** workflow builds all three architectures.

## Play

Extract the entire folder and open `Drift Drive/index.html`. The game needs an
internet connection to load Three.js. Physics, profiles and navigation helpers
are embedded in the HTML, preserving direct-file startup compatibility.

For reliable loading of the optional Street recording, serve the folder:

```sh
python3 -m http.server 8080
```

Open http://localhost:8080/Drift%20Drive/ and choose **Solo Run** or **Split Screen**. Startup now reports
its current stage and terrain percentage while building the larger world.

## V4.1 — Solo Style

The new additions are available in **Solo Run**:

- **Grass dust and clippings:** grounded rear tyres kick up muted brown dust and
  small green clippings on unpaved, grassy ground when moving or spinning.
  Emission follows tyre position, speed and wheelspin; it stops on asphalt,
  in water, in the air and on the snowy highlands. It shares the existing
  900-particle pool and reduces emission in the lower solo graphics tier.
- **Redline backfires:** held throttle at the rev limiter produces repeated
  restrained exhaust pops/flames, capped at roughly four per second. Limiter
  hits are latched by physics so a short cut between rendered frames is not
  missed. Audio and flame share the same event timestamp; gear shifts retain
  their existing drivetrain behavior.
- **Spoilers:** clean trunk, factory wing, painted ducktail or GT wing.
- **Separate bumpers:** factory, street lip/spats or deeper drift front bumper
  and rear diffuser. Choose the front and rear independently.
- **Tyre-smoke colour:** choose any colour with a live colour picker. Grass
  dust/clippings keep their natural colours.

Open **J → Your build** (or **P → Wheels, paint & personal build**) for these
appearance options. Changes preview immediately and save with the existing
V4 build on this device. Old builds load with sensible defaults; other saved
V4 settings and exploration progress are preserved. Bodywork choices are
cosmetic and do not alter grip, power or collision dimensions.

Split-screen uses the factory wing/bumpers and neutral tyre smoke; the new
grass particles and redline flames/pops are disabled. Returning to solo
restores the saved appearance. All body variants are built once and switched
by visibility, with no model downloads or per-change geometry rebuilding.

## V4 — Cruise Life

Press **J** while driving to open the Cruise Life hub. Driving pauses while
browsing, including in split-screen. Core features are available from the start.

| Addition | What to try |
| --- | --- |
| Time and weather | Day, golden sunset or night, plus optional light rain. Solo headlights illuminate the road; split-screen uses cheaper beam effects. Rain changes appearance and ambience, preserving tyre grip. |
| Scenic stops | Sakura Konbini, Aoi Fuel & Rest, Shiosai Sunset Meet, Fujimi Lookout and Valley Works Garage. Each has a paved pull-off connected to the road. Discover them while driving, use Tab for navigation, or travel through J. |
| Optional runs | A clean mountain route, five accumulated seconds of controlled drifting, and a coastal cruise. No countdown or time limit. Player 1 leads; Player 2 can cruise along. K cancels and U retries the last completed run. |
| Small car meets | Parked, solid JDM-inspired coupes at the seaside and garage, quiet nearby music and occasional slow arrivals. A shared fleet of at most nine uses six instanced draws; split-screen displays at most six nearby cars. |
| Personal builds | Per-player paint, three wheel styles, three visual ride heights, body kits, exhaust character, interior trim and windshield banners. Live build preview; C cycles through chase and cockpit cameras. Builds save locally. |
| Cruise radio | Three original instrumental stations: lo-fi, ambient and jazz-inspired. Radio starts off. Import a local audio file for your own music; imports stay on your device and must be selected again after reloading. Independent engine, music and ambience sliders. |
| Photo mode | O pauses the world and hides the HUD. Drag to orbit, right-drag or WASD to pan, Q/E to lift, wheel to zoom and arrows to orbit. Choose a lens and filter, then Space or Save PNG to download a photo. Esc returns to driving. |
| Relaxed progression | Collect five location postcards, three optional-run postcards and explored distance. Discovering three stops unlocks a club banner; five kilometres and run postcards add quick paint swatches. Custom paint and the main build options remain free. No currency, streaks or daily tasks. |

**F** opens the hub when stopped near a destination. Traditional timed races
remain available through B/G; finish or leave one before opening the hub or
photo mode. Resetting or travelling cancels an optional run without removing
earned postcards. Exploration distance counts driving, not fast travel.

Parking areas use the same authoritative asphalt and terrain contact system as
the roads, with boolean cutouts to avoid overlapping road surfaces and unbounded
loading work. Parked vehicles and destination props have solid horizontal
contacts. These remain simplified, inexpensive representations, not pedestrian
or full vehicle-body simulation.

Progress, builds and weather save in this browser on this device. Clearing site
data can remove them. Split-screen shares the environment and exploration
journal, while each player has a separate visual build. Ride height changes the
body visually and preserves tyre/contact physics. Exhaust character filters
the existing engine bank rather than claiming to be a new recording.

Radio music is original procedural synthesis, embedded for direct-file playback.
Those stations were retired in V6.9; see `Drift Drive/audio/music/CREDITS.md`.
V6.9 uses the supplied originals and their recorded SHA-256 hashes.
Night/rain use bounded particle pools, no rain physics and no headlight shadows.
The existing automatic graphics and traffic fallbacks remain active.

## V3.1 adjustments

The garage now starts with two large setup buttons and collapsible groups for
grip/drift, engine power, gearbox, engine response and camera/audio. Controls
have units and short explanations. **Drift spin prevention** adds bounded yaw
torque to catch an increasing drift angle; it fades during strong steering,
handbrake use and clutch kicks. It never sets the car's position or sideways
velocity. This is an original assist inspired by drift-game behavior, not
CarX's proprietary physics. **T** still disables assists.

Solo smoke is denser, lasts longer and has a larger pool. After roughly eight
seconds of sustained high tyre heat/wheelspin, up to three brief stylized tyre
flame bursts can appear. Cooling resets the effect; there is no fire/damage
simulation. Split-screen retains lighter smoke and omits heat flames.

The chase camera uses a damped spring, velocity look-ahead, drift-aware framing,
faster yaw response and a gentle acceleration/shift FOV effect. Adjust
**Camera intensity**; reduced-motion/minimal-motion settings suppress extra
roll and jolts. Tunnel camera height and lateral travel are constrained.

Solo detail adds a subtle JDM aero/side-skirt package, bonnet vents, tow strap,
windshield banner, wheel lug details and a refined paint response. These details
are merged into a small number of meshes and hidden in split-screen or the
reduced solo graphics tier.

Two new **real recorded** sound options are listed first in Engine swap & sound:
**Nissan 350Z** and **Mustang recorded blend**. New installs start with the
recorded Nissan option; existing saved engine choices are preserved. These are
edited real-car excerpts with approximate playback RPM references, not a full
dyno capture or verified S14/SR20 recordings. The Mustang bank combines two
Mustang recordings. Source identities, licenses, edit windows and hashes are
in `Drift Drive/audio/CREDITS.md` and `audio/recorded/manifest.json`.

Approximately **4.5 km of new roads** open the west side of the existing world:
a wider coastal road, an industrial link and **Shiosai Covered Tunnel**. The
covered tunnel has an arched concrete roof, solid side boundaries, batched
ceiling fixtures, portal signs and a darker engine filter. It is a constructed
covered tunnel/gallery, not an excavated subterranean terrain layer. Use
**Tab → Shiosai Coastal Loop / Minato Industrial Link / Shiosai Covered Tunnel
→ Travel**. Roads use the same clipped pavement, graded verges and climbable
height limits as the rest of the map.

## V3 modes and instruments

The retro arcade menu opens after loading. Choose **1** for solo or **2** for
split-screen, or use the mode buttons. **Esc** ends an active race; otherwise
it returns to the menu and pauses the run. **Enter / Resume Run** resumes the
selected mode. Both players have analog speedometers and RPM dials, a gear
indicator and a digital speed readout. Gauge faces are cached and needles
redraw at up to 30 Hz.

Under **P → Base handling setup**, choose:

| Setup | Handling |
| --- | --- |
| Street Racing | More rear grip, 42° steering lock, stronger anti-spin support and milder clutch kicks for stable corner exits. |
| Drifting | 58° lock, balanced grip, spin prevention, slide support and stronger clutch kicks for controllable drift angle. |

These presets change chassis/assist settings and preserve the selected engine,
power and gearing. Individual sliders remain editable. Applying a preset
re-enables driving assists; **T** still toggles them. Tuning is shared between
players in split-screen.

Solo mode adds a small exhaust flame with each backfire sound. Lift-off after
high-RPM throttle, loaded upshifts and limiter transitions can trigger a pop;
a cooldown limits repeated bursts. Sound and flame use the same AudioContext
timestamp. The visual is disabled in split-screen. Subtle speed streaks, a
corner vignette, impact pulses and a small shift FOV response add motion cues.
Choose **P → Solo micro effects → Minimal motion** to suppress those cues;
the operating system's reduced-motion preference is also respected.

Solo lighting uses a more neutral sky, warm directional light, atmospheric
haze, existing PBR car materials and a small procedural asphalt normal map.
Split-screen omits realtime shadows, road normal detail and solo micro effects.
The renderer caps its drawing buffer at 2.8 million pixels. Sustained solo
frame times above 35 ms reduce resolution and disable realtime shadows,
road normal detail and speed streaks; sustained faster frames restore them.
This is an automatic safeguard, not a measured browser FPS guarantee.

Traffic has solid oriented collision boxes. Contacts separate overlapping
cars and stop inward motion each physics tick without vertical impulses.
Traffic brakes and waits briefly after a collision. Its population still
reduces automatically on slow frames and stays off during races.

## Explore

The map is **14 × 14 km**. The **Aoi Skyline Expressway** is approximately **13.2 km**, with sweeping
curves, foothill climbs, coastal views, four lanes, guardrails and connected
exits. Its route rises from roughly 15 m to 150 m. Driving time is approximately
3–4 minutes at motorway speeds; acceleration, climbs and driving style change
the actual time.

| Place | Landscape |
| --- | --- |
| Sakura Town | Original valley roads, village houses, pink blossom trees and torii |
| Aoi Coast | Western expressway terminus and coastal plain |
| Hikari Harbour | Eastern terminus, harbour inlet, approach road, quays and cranes |
| Kiso Rice Terraces | Farming basin with patterned rice paddies and raised earth banks |
| Take Bamboo Village | Bamboo groves, blossom trees and country roads |
| Akane Autumn Pass | Orange/red woodland and hillside roads |
| Fujimi Snow Ridge | Snow-covered high ground and mountain passes |
| Mizuki Lake | Inland lake and highland roads |
| Expressway Service Area | Central foothill highway exit and parking area |

Press **Tab** for the map. Use the wheel or ＋/− to zoom and **Shift-drag** to pan.
Select a named location and press **Travel** to reach it. Travel is disabled
while racing; **Esc** ends the race.

## Road and drivetrain corrections

Road rendering and ground contact now use the same clipped pavement polygons.
Overlapping ribbons and folded hairpins are trimmed into a single surface;
junctions and road ends are included in that surface rather than drawn on top.
Soil is cut out of the paved footprint and stitched to the asphalt edges,
removing the raised platforms and vertical retaining strips. Rendered soil
triangles also supply ground contact. Suspension travel and body tilt are
bounded at road edges so a wheel leaving the asphalt cannot stand the car up.
Shared verge vertices are cached during loading, and soil contact uses a finer
10 m lookup grid to avoid scanning large terrain buckets each physics step.

Road profiles are constrained across their full width to at most **14% grade**
on mountain passes, **12%** on other roads and **6.5%** on the expressway. Steep
approaches use longer switchbacks. Factory baseline engines are tested against
a 14% uphill launch load; deliberately underpowered custom gearing/power tunes
can still make climbing harder.

Automatic shifting now checks road-coupled RPM, wheel slip and available
next-gear force. It holds the current gear during a burnout instead of hunting
between 1st and 2nd. A shift has a cooldown and hysteresis, synchronizes RPM to
the new gear, clears the old limiter cut, and restores torque smoothly. Low-speed
clutch slip keeps the engine in a useful launch range. There is no traction-control
power cut based on wheelspin. The actual rev limiter still operates at redline.
Use **M** for manual gears and **E/Q** to select a gear yourself during a burnout.

Saved routes retain their waypoints. Use **B → Highway sprint** to load the new
scenic highway route. Personal-best keys include this road-layout revision so
records from the previous geometry are not mixed with new-route times.

## Driving and drifting

| Action | Player 1 | Player 2 (split-screen) |
| --- | --- | --- |
| Accelerate / brake | W / S | Up / Down |
| Steer | A / D | Left / Right |
| Handbrake | Space | Enter / Right Shift |
| Clutch | Left Shift | / |
| Shift up / down | E / Q | . / , |
| Reset / race recovery | R | Backslash |
| Camera | C | ' |

**2** toggles split-screen. **M** toggles automatic/manual gears. **T** toggles
assists. **P** opens tuning. **L** toggles the racing line.

For a clutch kick, hold the clutch briefly while applying throttle, let the
engine rev above the current driveline RPM, then release it. The burst now
increases rear-wheel speed and applies a short engagement torque pulse. It does
not add a sideways impulse or force a drift angle. Handbrake release does not
trigger a clutch kick.

In **P**, adjust **Clutch-kick strength**, **Kick slip window**, **Slide support**,
**Countersteer assistance**, and **High-angle anti-spin**. Slide support reduces
rear grip and lateral resistance while applying throttle in an existing slide.
It fades at low speed and excessive spin angles. Automatic countersteering is
reduced during a kick and when you steer manually. Setting strength/support to
zero disables that effect; **T** disables the slide and steering assists.

## Engine configurations

Engine selection now changes the physical engine and transmission as well as
its sound. Each bank has a torque curve, power/torque limits, rev limit, idle,
boost onset/response, inertia, engine braking, gear ratios and final drive.

| Engine | Baseline character | Gearbox |
| --- | --- | --- |
| RB25DET | 2.5 L turbo inline-six; medium-range boost delivery | 5-speed |
| 2JZ-GTE | 3.0 L twin-turbo inline-six; broad torque | 6-speed |
| 13B-REW / Rotary | 1.3 L twin-rotor; lighter flywheel and higher rev range | 5-speed |
| LS9 | 6.2 L supercharged V8; strong low/midrange and immediate delivery | 6-speed |
| ZB | Custom turbo build; fictional, not a claimed factory engine specification | 6-speed |
| Street | Generic naturally aspirated build; recording vehicle is unidentified | 5-speed |

The configuration selector provides **Your saved tune**, **Factory-inspired
baseline**, **Street drift build**, and **Highway build**. Every engine retains
its own edits when switched away and back. Gear ratios and engine parameters
remain adjustable. The car chassis and weight remain separately tunable.
Changing physics settings during a race ends that run, preserving timing
consistency. Personal bests distinguish engine/tune and tire configurations.

Factory-inspired output and displacement use manufacturer references in
`ENGINE_REFERENCES.md`. Torque-curve shapes, boost pressure, inertia, response,
rev limits and modified-build settings are approximations for gameplay; this is
not a manufacturer-validated vehicle simulator. Audio sources and licensing are
listed in `Drift Drive/audio/CREDITS.md`.

## Race builder

Press **B** to edit a course:

1. Click roads to place ordered waypoints; routing follows the road network.
2. Use right-click, **Backspace**, or **Undo** to remove the last waypoint.
3. Choose **Sprint** or **Circuit**, set laps, or **Reverse route**.
4. Try **Highway sprint** or **Mountain circuit** for a ready-made course.
5. Name and **Save course**; up to 12 courses can be loaded or deleted.
6. Press **G** or **Race** for a three-second countdown.

The course inserts directional checkpoint arches along the chosen roads. Pass
through them in order, within their width and height, in the correct direction.
Swept crossing detection handles high speeds. The next gate is highlighted for
each player's camera. The route-specific racing line forecasts braking through
corners and junctions and adjusts for front-tire grip.

The HUD shows the next gate, distance, race time, wrong-way indication, laps,
penalties and best lap; split-screen also shows live position. **R** / player two's
reset key returns to the last checkpoint with a **5-second penalty**. Finish
results show a personal best. Open the builder to end the current race and edit.

## Performance and validation

Terrain, trees, roads, guardrails and regional props use bounded chunks for
camera culling. Terrain grid size remains bounded despite the larger world.
The camera excludes fully fogged distant scenery. Split-screen retains its
pixel-ratio cap of 1 and disabled dynamic shadow maps, with soft car contact
shadows. Tire physics remains fixed at 240 Hz with surface updates at 60 Hz and
bounded catch-up; map updates remain 10 Hz.

```sh
npm ci
npm test
```

Tests run the actual startup stages, generated road network, physics, engine
switching/persistence, clutch release and slide support, route planning,
directional gate crossing, countdown, penalties, circuit laps, full-width road
coverage, polygon overlap, flush road verges, bounded edge poses, support-plane grades, uphill
launches for every baseline engine, burnout gear holding, limiter recovery, culling bounds
audio lifecycle, lift-off flutter, clutch-energy bounds, traffic fallback and solid contacts, arcade menu transitions,
handling presets, synchronized solo backfire, adaptive solo graphics and analog
instrument updates. V4 checks also cover stop/driveway connectivity, weather budgets,
per-player build persistence, meet collisions/arrivals, optional-run completion,
exploration unlocks, embedded radio lifecycle, personal music and photo-mode
freezing/export. V4.1 additionally checks surface-aware grass emission,
particle limits/colours, sustained limiter backfires, body-option persistence
and solo/split restoration. Three.js geometry/math are real; DOM, Canvas, GPU and Web
Audio nodes are stubbed. Tests do not establish actual browser FPS, rendered
appearance or subjective handling/audio quality. Check those on the target
computer, especially split-screen and mountain approaches.

## S14 body, burnouts, turbo and traffic

The player coupe now has S14 facelift inspired proportions, separate glass,
projector lamps, horizontal rear lights, mirrors, plates and a smaller spoiler.
It remains a lightweight procedural model rather than an OEM vehicle asset.

Clutch kicks transfer a bounded amount of stored flywheel energy. Launch wheel
inertia and RPM response are smoother, rear grip loss is milder, and smoke
builds with tyre heat at a time-based emission rate. The continuous turbo
whistle is muted; loaded throttle release produces a short, decaying flutter.
Use **P → Turbo / flutter volume** to adjust it.

**P → Traffic** offers Auto light traffic or Off. Auto uses up to six vehicles
solo or four in split-screen, with shared 10 Hz decisions and five instanced
draws, no traffic shadows or audio. Traffic brakes for nearby/predicted player
positions and yields at junctions. It avoids tight touge roads and is disabled
during races. Sustained slow frame times reduce it to three/two vehicles and
then zero; it recovers after sustained faster frames. Actual FPS depends on
the device; this budget is a safeguard, not a measured FPS guarantee.

Bundled road-cutout geometry code and its licenses: THIRD_PARTY_LICENSES.txt.

## V5.1 camera, bodies and audio

Chase views use bounded car-relative offsets (5.2 m / 6.5 m) and higher mounts, with restrained FOV changes. They no longer fall farther behind at speed. Mounted cameras use chassis heading and filtered road grade rather than suspension roll; switching views resets their state.

R34, A80 Supra and FD bodies now have separate dimension and silhouette profiles, curved roof/glass, sculpted fenders and wheel lips, revised lighting, bumper surrounds and aerofoil wings. These remain original procedural interpretations, not scanned or manufacturer-provided models.

Default audio uses steady crank-angle pulse synthesis plus Ange Yaghi's MIT-licensed Engine Simulator exhaust response/audio approach. This is not the full simulator or a recording of it. See `Drift Drive/audio/jdm/CREDITS.md`. All layers retain phase through RPM changes; a single filter path handles load and overrun.

## V5.1.1 camera rollback

Supersedes V5/V5.1 camera changes. `cameraSpring` and `updCam` match V4 commit `5ab4783` byte for byte; `tests/fixtures/v4-camera.js` preserves that reference. Camera defaults and existing-save migration restore 75% intensity.

## V5.2 recorded engine audio

42 full-simulator captures plus four real RX-7 recording excerpts; independent load takes for the six-cylinder voices, denser RPM coverage and bounded simultaneous mixing. The earlier V5.1 pulse generator is retained only as a historical tool. Camera code remains verbatim V4.

## V5.3 — 2JZ, split-screen HUD and race checkpoints

Supersedes previous engine-roster/audio descriptions: only the 2JZ engine and its 14 full-simulator capture loops are shipped. All four car bodies remain available as 2JZ swaps. Street/Drift handling and editable factory/drift/highway power configurations remain. Old non-2JZ engine saves migrate to the 2JZ baseline (or the player's stored 2JZ tune), retaining handling, paint and the V4 camera settings. Removed engine banks/presets no longer load.

The 2JZ voice plays about one semitone lower (0.94 rate factor), with +3.5 dB low shelving at 240 Hz and -3 dB high shelving at 2.4 kHz. A smooth pressure-dependent BOV whoosh triggers once on a boosted throttle lift, with a cooldown and volume control. The existing backfire samples, triggers, limiter pops and synchronized solo flames are retained. The BOV is filtered-noise sound design, not a microphone recording.

Each split-screen half owns its gauge overlay and car-centred minimap; minimaps share the static road image and update at 10 Hz. Names can be edited before driving, persist with the garage and appear as depth-tested billboards over each car in split-screen. The driver's own tag hides in hood/cockpit views. UI bounds update on window resize.

Race gates cover the full route at roughly 100 m spacing, with extra gates around sharp turns. Exact out-and-back waypoints get a usable approach gate. Swept crossing checks process multiple gates in chronological order during a long frame, preserve direction/width/height checks and ignore teleports. Recovery returns after the last credited gate while leaving the next gate ahead (+5 s). Sub-frame finish times decide simultaneous finishes fairly, and route-distance progress ranks cars through bends. Per-player next gates/minimap targets, finish/lap labels and confirmation cues remain independent. The record key changes to V5.3 because checkpoint/timing rules changed.

V4 camera functions are unchanged. No live engine simulation runs in-game.


## V5.4 — cleaner racing and subtle speed effects

- No overhead player-name sprites in split screen; names remain in the garage.
- Checkpoints follow fixed-step car trajectories, including curved movement between rendered frames. Sharp reversal gates move onto the approach and actual gate distances are sorted/deduplicated afterwards. Missed gates explicitly prompt a return or recovery (+5 s); ordered, directional and height checks remain enforced. Records use a new V5.4 rules key.
- **How to Play** in the menu, the **Controls · H** button, or **H** opens a readable Driving / Drifting / Racing guide with separate player controls. The guide pauses driving and race/countdown clocks. H or Esc closes it.
- Split-screen drafting smoothly reduces aerodynamic drag by up to 14% in a narrow wake, 6–38 m behind an aligned moving car. Same-road, speed, height and wall-contact checks prevent most separated-road/sideways exploits. There is no boost, steering change or extra visual overlay.
- Short, fading red taillight trails start above **150 km/h**. Both cars share one bounded line buffer/draw. Minimal Motion and system reduced-motion preferences disable trails; resets and pauses clear their history.
- Guardrails and tunnel walls dissipate tangential speed continuously while scraping, independent of impact force or frame rate, so riding a barrier costs speed. Existing impact response remains.

### V5.4 hands-on checks

Open How to Play from the menu and during a countdown, then verify that time resumes where it stopped. Run all four Quick Race presets and a custom out-and-back course; try a missed arch, reverse crossing and recovery. In split screen, follow another car smoothly at highway speed, then move alongside it to compare the small drag benefit. Verify each viewport, trails around 150 km/h, and reset without a long red streak. Compare a clean corner against sustained guardrail/tunnel-wall scraping. Check real frame rates on the target Mac and Windows machines; automated checks do not establish native performance or subjective driving feel.


## V5.5 — stronger drafting and continuous junction routes

Split-screen drafting now reaches **60 metres**, builds more promptly, and reduces aerodynamic drag by up to **30%** (previously 14%). The wake remains narrow and directional. Road-height-relative checks allow hills while rejecting vertically separated cars; quarter/midpoint road checks reject wakes across scenery. Four faint edge streaks fade with the actual wake strength in the following player's viewport. Minimal Motion / system reduced-motion preferences disable the visual cue.

Race waypoints inside a junction snap to its shared graph node, rather than briefly routing down a side arm and back. Other waypoints retain their selected road and precise position along its segment. Route legs sample only between those exact positions, avoiding rounded-sample reversals at their ends. Intermediate checkpoint arches near branching intersections move forward along the chosen route onto the exit road. The map, line, gates and navigation arrow all use that same route. Deliberately placed out-and-back courses away from junctions remain supported; existing saved courses are normalized when loaded. Records use the new V5.5 rules key.

In a two-player race, the trailing unfinished racer gets up to **7% extra positive engine torque** while accelerating forward. Eligibility uses ordered course progress, including lap/checkpoint count, rather than straight-line car separation. The assistance builds smoothly, tapers as the gap closes, and stops when the car leads, brakes, clutches, scrapes a wall, drives backwards, or either player finishes. It changes neither steering/grip nor the limiter; it is not a fixed 7% speed increase. Free driving and solo races do not receive this catch-up assistance.

Manual checks: build a route through a three-way junction with a waypoint near the centre, then repeat in reverse and load an older saved course. Confirm arches follow the chosen exit without a side-road U-turn. On a highway, follow at 20, 50 and 60 metres and move out of the wake; verify only the following viewport has faint streaks. In a split-screen race, swap positions and compare acceleration, then brake, finish or leave the race to confirm catch-up withdraws. Native performance and handling still require play-testing on the target machines.


## V5.6 — visible speed assists

Slipstreaming now builds a **speed target up to 30 km/h above the leading car**, within the existing 6–60 m aligned wake. The bonus builds at no more than 7.2 km/h per second and the car accelerates smoothly toward the target. This replaces the former drag-only benefit. Faint edge streaks remain, and each player's speedometer now shows the active assist's target speed.

Split-screen race catch-up now targets **140% of the leading car's forward speed**, replacing the 7% torque multiplier. A 100 km/h leader therefore gives a full catch-up target of 140 km/h. The target multiplier builds over 1.6 seconds and eligibility follows ordered race progress, switching after an overtake. The larger of the draft/catch-up targets applies when both are active; they do not multiply together. Assisted targets have a 400 km/h ceiling to prevent repeated overtakes from multiplying speed indefinitely; normal engine acceleration is not capped by this ceiling.

Both assists use bounded forward acceleration, with compensation for drag, so they can reach the target even when a small engine would otherwise run out of power. There is no velocity jump or forced slowdown. Releasing the accelerator, braking, handbraking, clutching, shifting, going airborne, scraping a wall or sliding strongly sideways stops added acceleration. Leaving the wake, resetting, overtaking or ending the race clears the relevant target. Momentum is retained naturally. Cameras, route fixes, 2JZ audio, BOV and backfire remain unchanged. V5.6 uses a new race-record rules key.

Manual checks: hold the lead car at 100 km/h and follow on a highway, first in free driving and then in a race. Confirm the target readout builds toward 130 km/h in the wake and 140 km/h for the trailing racer, and compare against the actual speedometer. Brake, shift, leave the wake, swap positions and reset; check that acceleration assistance withdraws without a velocity snap. Native feel and frame rate still require play-testing on the target machines.


## V5.7 — drift-friendly, reliable two-player assists

Sideways body angle no longer disables added acceleration. Drafting uses travel direction for its wake and following check, so aligned cars can draft while their bodies are sideways. Extra acceleration follows the existing velocity vector, preserving the drift direction rather than pulling the car toward its nose. The +30 km/h slipstream and 140% race catch-up targets, gradual build-up and 400 km/h assist ceiling remain.

Fixed two causes of intermittent catch-up: smoothed brake input used to remain slightly positive after release, while eligibility required an exact zero; the shared 5% brake deadzone now permits normal release and minor controller noise. Catch-up now compares movement with the local route segment, instead of a distant checkpoint's heading, and measures the leader's actual travel speed instead of projecting it onto a sideways body. The physics tick prepares both cars and computes both targets from the same pre-movement state before moving either car.

Drafting can cross connected road edges at a junction when the wake stays over pavement. Non-connected roads and paths through scenery remain rejected. The readout identifies the race leader and shows temporary blockers such as BRAKING, SHIFTING, CLUTCH or ACCELERATE instead of silently disappearing. Genuine braking, handbrake/clutch input, shifts, wall contact, water and airborne motion still pause acceleration. Tests cover both player slots, swapped positions, long drift angles, brake release through real input smoothing, bends, connected road seams, lap progress, HUD ownership and actual vehicle speed. Cameras, checkpoint rules and audio remain unchanged; race records use V5.7 rules.

Manual checks: race with both keyboard control sets or two controllers, swap the leader several times, brake and release on each player, then repeat while drifting and approaching a junction. Verify both players get the same assistance when behind, the readout explains genuine pauses, and the car keeps its slide angle while receiving acceleration. Confirm the assists return after release, recovery and overtakes, and compare native frame rate on the target machines.


## V6.0 — Valley / After Hours

The complete solo career adds twelve sequential events across three chapters: Local Reputation, After Hours and Highland Invitation. Choose **Solo Career** (or press **4** in the menu), drive to the marked garage/meet, stop and press **F** for the career board. Set an event destination, follow the road navigation and press **F** at its start. The board includes route medals, rematches, sponsor packages, discovered-hub travel and race options. Progress saves after completed events; failed or aborted objectives award nothing. Replays improve medals and times without reputation farming.

Six opponent events use one medium rival with the player's car and exact current physics tune. Human player slots, cameras, input, HUDs and minimaps remain separate from AI participants. The rival brakes and shifts through ordinary car physics at the same simulation timestep, plans inputs at 20 Hz, adapts speed/throttle to the build, and uses the same +5 s recovery rule if stuck. It has no engine voice, smoke, active lights, detailed interior or real-time shadows. Solo races allow drafting between the player and rival; the 40% race catch-up remains split-only. Quick Race offers Medium Rival or Time Trial / Ghost. Opening tuning ends an active race, keeping tune snapshots and records consistent.

Kurohana opens the north-east of the existing world with nine connected road edges, a caldera lake, an open ridge loop, a tighter descent, a small hot-spring village, a garage hub and an overlook. The 196-tile terrain footprint is unchanged. Sparse rocks/pines are instanced, village pieces are batched and the district scenery is hidden when distant. The parked-car pool remains capped at nine. A **Laptop** graphics preset is available directly in the main menu and career options; it uses a 1.1-million-pixel budget, no real-time shadows and reduced detail while keeping physics identical. Four-thread devices default to this preset; Auto remains available.

Earn three persistent sponsor packages with body stripes, banner text, wheel finish and spoiler presets; chapter trophies appear at Valley Works. Existing free-roam cosmetics stay available. Each route has permanent bronze/silver/gold mastery and personal bests. Time-trial ghosts use a single merged draw, no physics/audio/lights, and bounded five-Hz recordings: the latest four matching best runs, up to ten minutes each. Route, car, engine and handling tune must match; recovery runs are not saved. Malformed saves and ghosts are rejected, and storage failures are surfaced in the career board.

Validation covers sequential completion of all twelve events, failed/aborted objectives, saved reward restoration, destination navigation, ghost ownership/invalidation, one-human/two-racer separation, split-screen isolation and laptop graphics settings. Physics qualification drives the rival through all six opponent routes and all four Quick Race presets (including the two-lap mountain marathon) with a street setup, plus two city/highland routes with a 600 hp drift setup. Existing V4 camera, split-screen assist, checkpoint, audio and offline desktop checks remain. Native frame rate and subjective handling still need a hands-on check on the target Mac/Windows hardware; the career options show a recent frame-rate estimate.

See [CAREER.md](CAREER.md) for the player guide and hardware play-test checklist.


## V6.1 — Competitive nights

- Faster matched-tune rival: removes the 144 km/h planning cap and fixed horsepower-based throttle restriction, uses tyre-slip traction control and a higher corner-speed envelope, and gently adapts driving pace to the race gap.
- All twelve career starts on solo maps with numbered ready/complete/locked diamonds, click/list selection, GPS and stop/press-F instructions.
- A simpler black/olive/yellow street-racing home menu, separate setup/garage/settings screens and folded appearance controls.
- Actual-stage loading progress, a lightweight car graphic, a career tip, reduced-motion support and a CSP-compatible retry button.

See CAREER.md for controls and target-machine play tests. Existing career saves carry forward.


## V6.1.1 — Junction waypoint repair

A short side-arm waypoint near a branching junction is normalized to the junction when both neighbouring route legs would enter and immediately leave that same arm. This prevents accidental checkpoint detours and U-turns. Same-road, repeated-destination, distant and explicitly marked turnaround routes are preserved. This patch does not change the AI controller; its next redesign is planned separately.


## V6.2 — Pro Rival

The solo rival builds its own grip-aware corner line, separate from the optional displayed racing line. It computes one braking envelope and chooses live attack, chase, tow, pass, pressure and rejoin actions at 30 Hz. Nearby traffic and rendered parked cars feed the same avoidance planner. Passing uses a committed side; tyre-slip control, short shifting, yaw feedback, high-angle countersteering and a road-edge margin adapt the driver to the current tune. There is no holding-back multiplier when it leads. Drafting uses the existing 60 m wake and acceleration system. Pressure can produce ordinary physical contact with a bounded approach speed and cooldown. Sharp junction turns use a committed physical hairpin flick and a chosen exit; low-speed obstructions trigger a short reverse/rejoin manoeuvre before a penalized recovery. Local corner margins are calibrated from offline overrun/barrier incidents, rather than slowing the whole map.

Development qualification runs the actual physics offline. `npm run ai:qualify` drives every road both ways and every ordered junction approach/exit pair; it does not run during play. This is a physics-calibrated planner, not a neural model trained inside the app. The normal automated suite also drives all career rival routes, Quick Race presets, the two-lap mountain course and two 600 hp drift cases. Native competitive feel still needs hands-on play testing.

V6.1.1's junction waypoint repair is included. Alt-click in the builder explicitly retains an intended near-junction turnaround.


## V6.3 — Earlier corners and solo catch-up

The rival previews farther ahead at speed, starts steering for corners earlier, uses slide-aware preview and front-tyre-flow countersteering against growing rotation, and suppresses new pressure nudges while already sliding hard. During spin recovery it briefly eases the front brake and throttle, allowing lateral tyre grip to catch the rotation before resuming acceleration. The 40% race catch-up now uses the actual race participant list in solo as well as split screen, so either trailing human or bot receives it and the role switches after an overtake. A 100 km/h leader yields a 140 km/h target after the existing 1.6-second ramp. The bot's extra acceleration is limited by its planned corner/stability speed; the controller does not brake against the straight-line boost. Human assists and the 400 km/h assist ceiling remain unchanged.

## V6.4 — Flow Driver

The rival tracks a continuous racing line through the full checkpoint opening instead of repeatedly snapping back to gate centres. Very sharp joins retain a short exit-gate guide so the full turn is completed. Its steering controller requests the yaw rate needed for that line, estimates rear tyre force and weight transfer, then inverts the same tyre curve used by the vehicle to choose front steering. Force requests saturate below the tyre peak instead of routinely demanding full steering lock. A bounded slide may keep its normal corner throttle while angle growth, yaw tracking and road clearance show a useful exit; growing spin still triggers recovery. Obsolete map-local speed caps have been removed; the grip-aware braking envelope remains. Existing recovery countersteer, hairpin/rejoin handling and the shared 40% catch-up remain active.

`npm run ai:qualify` evaluates every road in both directions and every ordered junction route using the actual physics. It now also reports average sampled bend speed, accumulated steering movement and high-angle spin time per route. `npm test` checks V6.3-relative pace and steering smoothness on city, coast and highland reference races, plus the existing high-power, multi-lap and boosted-rival cases. These offline checks do not add runtime work; live planning stays at 30 Hz with one opponent.


## V6.5 — Live engine and approved Silvia

The approved blueprint Silvia is now the playable Silvia, with separate steering/wheelspin pivots, stationary calipers, per-car paint, lights, factory spoiler and existing appearance options. Detail (119,034 triangles) and laptop/split-screen (53,117 triangles) meshes are derived from the approved editable model; the immutable source archive remains in `design/silvia-approved/`. Shared geometry avoids allocating another full mesh for every garage change. Other JDM cars retain their existing models.

The 2JZ now runs Engine Simulator combustion, intake/exhaust gas flow and pressure-derived audio live in a dedicated WebAssembly worker. The game supplies crank speed and control state; the original simulator renderer, script compiler and duplicate vehicle solver are excluded. An AudioWorklet plays bounded per-player PCM queues, with the existing EQ, BOV, backfire and synchronized flames. V6.5.1 removes that initial recording fallback: the simulator is now the only engine source, with live retries on errors.

All required runtime assets are bundled for offline Mac Intel, Apple Silicon and Windows builds. Build the core with Emscripten 4.0.20 using `npm run engine:build`; the compiled portable core is checked in, so ordinary desktop packaging does not need a C++ compiler. See `tools/engine-runtime/README.md` for provenance, scope and profiling. Run `npm test` and, on Linux, `npm run desktop:smoke` for the offline Electron integration check.


## V6.5.1 — Recovering live audio and stable tyres

Live audio now uses an explicit 44.1 kHz output, adapts physical simulation cost to older laptops, grows its bounded queue after underruns and retries startup/runtime failures. All engine recording banks, loop playback and fallback code are removed; a brief audio stall adapts the live core, and failures retry it. The status exposes the actual failure and offers a retry. Existing BOV/backfire remain.

The approved Silvia's tyre meshes are centred on their actual axle (removing a 15 mm eccentric offset), wheel spin retains circular geometry, and visual suspension samples the correct side without applying road tilt twice. Travel is damped, with bounded spin angles. These changes do not alter tyre/contact physics or the V4 camera.

Desktop CI tests live audio directly from each packaged app archive on Windows, Intel Mac and Apple Silicon, including a failed-start recovery and low-power profile.


## V7.0.1 — Clearer garage and longer challenges

The solo rival now appears on both maps without requiring story GPS. The garage uses icon tabs and paged tuning controls, with visible acknowledgements and live build statistics. Time/drift courses are longer, drift targets are higher, and time limits are tighter and account for every lap. Existing career progress and earned drift points are preserved. See [implementation notes](docs/V701_GARAGE_AND_CHALLENGES.md).


## V7.0.2 — Shorter first drift run

Finding the Balance keeps its 30,000-point target on a shorter 46-checkpoint route. Sakura Links keeps 86 checkpoints and 60,000 points. Other career targets, time attacks and drift scoring remain unchanged. See [route notes](docs/V702_FIRST_DRIFT.md).
