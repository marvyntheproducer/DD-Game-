# V6.9.2 — keep all earned drift points

Drift interruptions now bank pending points rather than deleting them. Every valid run total is non-decreasing, including through collisions, resets, off-road and airborne states. Invalid movement still earns nothing and a new attempt starts fresh. Regression tests cover all interruption paths and repeated banking.

# V6.9.1 — forgiving drift scoring, generated navigation art and race return

See [DRIFT_FLOW.md](DRIFT_FLOW.md). Event targets remain unchanged. Scoring gains are roughly 2–2.5× on the documented fixtures; moving 360s/high angles preserve combos and corrections get 2.5 seconds. Free-roam drift HUD is opt-in. Finished races return automatically after both participants finish; Escape exits immediately. Do not change matched-power rival tuning or previous soundtrack/atmosphere integration while reviewing this patch.

# Current handover — V6.9.0 / 3 December 2026

Read [Soundtrack and automatic atmosphere](SOUNDTRACK_ATMOSPHERE.md). Canonical new
modules are `world-atmosphere.js`, `music-player.js`, `soundtrack.js`, `ui/music.css`.
No player weather/time selection remains. One native media element streams the
seven original supplied MP3s; never decode/cache the whole playlist. The old
procedural station assets, script and generator are removed. Native byte ranges
in `desktop/assets.cjs` must keep seeking bounded and CSP/offline rules intact.

I / controller D-pad Down opens the small player. It freezes driving and the
actual race clock via the shared pause reasons while music continues. Preserve
manual pause across context/overlay changes, shared-track continuity, independent
mix positions and proper shutdown/visibility behavior. Atmosphere runs only while
driving; never advance it through a long background/garage interval. Rendering
uses the existing sky/rain buffers, no environment rebake and unchanged grip.

Engine Simulator, redline ignition/cut recovery, recycled-slot reset, backfire,
BOV, qualified rival physics, cameras and approved car models stay intact.
Run `npm run game:bundle` after canonical bundled-module edits. Keep historical
AI qualification fixtures and thresholds. Only Chapter 1 currently ships.

Verify final-source tests and packaged Mac Intel / ARM64 / Windows apps before
sharing matching artifacts. Leave merging to Marvyn. Earlier handovers follow.

---

# Current handover — V6.8.0 / 3 December 2026

Read [World Career](story/WORLD_CAREER.md) for current behavior. V6.7 notes below
are historical: nine road events, three garage lessons and six optional local
jobs supersede the old five-event/list-based flow. Later chapters and the full
three-hour campaign have not shipped. Chapter first clears now total 1,225
permanent XP. XP is never spent. Preserve legitimate migrated completions,
historical lower drift scores, parts and earned XP.

Canonical new modules: `Drift Drive/drive-overlay.js`, `rev-limiter.js`,
`ui/drive.css`; expanded story data in `career-core.js`. World garage, contact GPS,
shared pause clock, enforced race deadlines and HUD projection live in index.html.
The existing workshop/showroom is reused, including the single renderer. Always
run `npm run game:bundle` after bundled-module edits. Do not manually edit the
bundled copies in HTML.

The player's rev limiter uses physical ignition cuts with hysteresis. Audio
worker edge serials prevent cuts disappearing between state snapshots / buffered
PCM. The actual live simulator remains the only engine source; backfire/BOV stay
intact. No C++ / WASM core change. Preserve the AI-specific original limiter and
`updateRivalCruiseShift`: these protect previously qualified matched-power pace.

Desktop CI now drives all 15 current chapter/job routes in Street/Drift at tiers
0/1, checks time deadlines, and gates all three native installers. Historical
1,624 map cases and 60 composed races retain fixtures and prior thresholds.
New node tests include actual world lessons, pause/deadline failures, saved
progression and both split-screen garage entrants. Electron smoke also holds
physical throttle+clutch until several real limiter cycles occur; allow its
bounded wall-time wait on software renderers instead of changing driving physics.
It also checks live audio for both players and all three voices.

Check native artifacts against the exact PR head before sharing downloads.
Leave merging to Marvyn. Headless tests do not prove FPS on his Mac, physical
controller compatibility or human drift-score difficulty. Review score feel on
the actual hardware after installing.

---

# Current handover — V6.7.0 / 2 December 2026

This release is Chapter 1 only, by Marvyn's explicit choice. Do not imply that
later chapters or a three-hour campaign have shipped. The old career is removed
from production. Read [First Keys](story/FIRST_KEYS.md) and
[character art provenance](story/character-art.md) before extending it.

Canonical story/scoring: `Drift Drive/career-core.js`; dialogue component:
`Drift Drive/story-dialogue.js`; permanent XP, milestone hardware and atomic
story/profile persistence: `upgrade-core.js` and `upgrade-garage.js`. HTML contains
world integration. Run `npm run game:bundle` after changing bundled modules.

Five first clears award 700 permanent XP total. Fitting is free. Only tier 1 is
newly earnable here; tiers 2+ await later story chapters. Preserve legitimately
owned migrated hardware. Chapter 1 begins with a factory Silvia, archives the
previous solo profile and never deletes the old save. Split-screen remains a
separate fully unlocked sandbox. Save failures must not grant progress/rewards;
the result can be retried from the board.

The existing matched-power rival driver is unchanged. `updateRivalCruiseShift`
keeps its qualified shift behavior separate from human automatic kickdown.
Historical AI courses now live in `tests/fixtures/rival-courses.json`; keep this
coverage even though those events are no longer playable career content.
The desktop workflow also drives all five new routes in both setup modes with
installed tiers 0 and 1. Do not weaken benchmarks or increase rival power.

Original generated portraits are shipped as three compressed local WebPs. No
runtime generation, online image fetching, video or SVG character substitutes.
Use the recorded prompts to retain visual consistency.

Source is 6.7.0. Confirm native artifacts against the exact PR head SHA before
sharing downloads. A queued macOS runner is not a passed build. Leave merging to
Marvyn unless he explicitly authorizes it. Historical handovers follow below.

---

# Latest handover — V6.5.2 / 29 November 2026

Controller integration lives in `Drift Drive/controller-input.js` (canonical,
bundled via `npm run game:bundle`) and the controller UI/readInput/frame hooks in
index.html. Preserve stable slot assignment by hardware index and neutral gates
after menu/focus/reconnect. Standard-mapped devices are supported; no raw HID
button guessing. Input/menu unit tests and packaged virtual-pad smoke cover the
actual car inputs, disconnect and menu launch. Physical pads still need a hardware
compatibility check. User instructions are in docs/CONTROLLERS_AND_GAME_IDENTITY.md.

Mac Racing Games + LSSupportsGameMode metadata are verified from built Info.plist.
Windows keeps the existing app/save identity and adds a Games shortcut category.
Do not claim this forces Windows Game Mode recognition.

The new RX-7 FD and Skyline R32 from the user's 29 November blueprints require
explicit approval before integration. Review work is on `design/rx7-r32-approval`,
under design/vehicle-review-2026-11-29. The second blueprint is R32, while the
current game's Skyline is R34: do not replace or rename the playable slot before
approval. Preview GLBs/renders must match their recorded hashes. Engine Simulator,
Silvia and V4 cameras are unchanged in this update. Merging is left to Marvyn.

---

# DD Game V6.5.1 development handover

Owner: Marvyn De Sousa. Updated 27 November 2026.

## Implemented

The approved Silvia blueprint model is the playable Silvia in the s14 garage slot. Runtime detail and laptop/split-screen LODs derive from the approved Blender source, with separate wheel steering/spin, stationary calipers, shared geometry, independent paint, working lights, factory spoiler and appearance options. Physics, camera and other JDM car models retain their existing behavior.

Live 2JZ sound runs Engine Simulator combustion, fuel burning, gas flow and pressure-derived audio in WebAssembly inside a dedicated Worker. An AudioWorklet plays bounded per-player PCM queues through the existing EQ/pan/reverb buses. Game RPM, throttle, load, boost and ignition cuts control the simulation. BOV, backfire and synchronized solo flames remain. There are no engine recordings, sample loops or alternate engine playback paths. Errors are reported and the live system retries.

Only one engine configuration is enabled. The original simulator UI, graphics dependencies, parser, duplicate vehicle/transmission/constraint solver, dyno/starter interface, Discord and video are excluded. The MIT core is used because Community Edition provides documentation/distribution binaries rather than source.

## Continue from these files

- `Drift Drive/index.html`: game integration, bundled runtime adapters and asynchronous model preload.
- `Drift Drive/silvia-model.js`: canonical model factory, wheel/material mapping and detail switching.
- `Drift Drive/models/`: detail/laptop GLBs and direct-file compatibility data.
- `design/silvia-approved/`: immutable approved source archive, checksum and previews. No reapproval is required.
- `tools/export-silvia-runtime.py`: reproducible Blender derivation of runtime LODs.
- `tools/engine-runtime/README.md`: full source provenance, scope, build and performance notes.
- `tools/engine-runtime/runtime.cpp`, `vendor/`, `upstream-adaptation.patch`: live core and documented adaptations.
- `Drift Drive/engine-sim/`: compiled core, dedicated Worker and PCM AudioWorklet.
- `Drift Drive/live-engine-audio.js`: game-side lifecycle, channel routing and live recovery.
- `scripts/bundle-game-modules.mjs`: keeps canonical adapters bundled in HTML for the existing direct-file launch path. Run `npm run game:bundle` after adapter edits.

Original source: https://github.com/ange-yaghi/engine-sim . Portable checkpoint: Talhasarac/engine-sim-sound-exporter `a548360a33c6ddcc28265ac08b71b8a5f514ed3c`. Minimal solver interfaces: `e009f4ff1c9c4c5874e865e893cdb62e208fb2b3`. Preserve all MIT notices.

## Verification and packaging

Build with Emscripten 4.0.20 using `npm run engine:build`. The source/binary manifest and CI rebuild comparison detect stale outputs. Run `npm test`, `npm run desktop:prepare`, and the real offline Electron integration check `npm run desktop:smoke` on Linux.

Version is 6.5.1. The desktop workflow packages Windows x64, Mac Intel and Apple Silicon using the portable checked-in WASM. Installer availability must be confirmed from successful workflow artifacts, not inferred from source updates. Headless Linux tests do not establish target Mac/Windows runtime performance.

Keep V4 camera behavior, the V6.4 physics-aware AI, 40% trailing-racer catch-up, slipstream up to +30 km/h within 60 m, checkpoint route behavior, careers/traffic, per-player gauges and maps, and no overhead player labels. Do not remove BOV/backfire when improving engine audio.

Before future edits, fetch latest main and current integration PR, inspect repository instructions and preserve Marvyn's local saves. Leave merging to Marvyn unless he explicitly authorizes it.

## V6.5.1 follow-up

The owner reported the generic live-audio fallback on a Mac and shaking tyres. The old controller permanently reverted to captures after a few underruns and hid the actual error. The new controller uses explicit 44.1 kHz output, adaptive 16/12/8 kHz physical rates, a bounded queue that can grow from three to six blocks, transient-stall recovery, automatic retries (without any recorded-engine fallback) and a manual retry/error message. Low-power profiles start lighter. The exact Mac failure cannot be identified from the old generic message alone.

Tyres were 15 mm above their spin pivot and the approved wheel order did not match the old per-side height array. Geometry is now centred at the source axle, wheel-local geometry keeps a circular scale, and damped visual travel follows each wheel's own surface without counting chassis road tilt twice.

The shared desktop/session.cjs policy is used by the real app and smoke tests. Each platform's package job tests app.asar contents with an injected worker failure and four-thread profile before uploading installers.

Marvyn explicitly required the simulator to be the sole engine source with no fallbacks. All recorded engine banks, loop crossfading/caching code, capture audio files and previews have been removed from the runtime. jdm-audio.js now contains only a live-engine selection descriptor. BOV and backfire remain separate effects.

# Current work: V7.0.0 full career and driver levels

See [After Hours](story/AFTER_HOURS.md) for the current six-chapter, 50-event campaign, unlock tables, migration rules and validation limits. `career-campaign.js` extends `career-core.js` and must load before it. Keep the story schema/root compatible with Chapter 1 saves; workshop progression uses schema 3 and separate solo/split storage keys. Original old keys remain untouched. New generated Aya/Sora portraits are offline WebP assets.

The menu's Career Progress page is event-driven and hides future event details. Top hardware requires level 20 plus the whole story; XP never spends. Do not restore the old `legacyUnlocks` bypass or allow saved tuning to exceed current installed hardware. All solo modes share progress; split-screen is an explicit isolated sandbox.

Linux safe graphics is opt-in (`--safe-graphics`); Help offers crash diagnostics and switching graphics modes. The actual reported user-device crash still needs distribution, package type, crash stage and terminal/diagnostic output. Do not describe it as reproduced or fixed based only on headless checks. Retain the native sandbox.

The established rival core, matched engine power, V4 cameras, drift retention and live Engine Simulator are preserved. The campaign route benchmark supports `--story --chapter=0..5 --installed-tier=N --tune=street|drift`. Inventory mode writes route metres/par seconds for pacing estimates. Human completion duration remains unmeasured.
