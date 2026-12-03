# V6.9 — Automatic atmosphere and supplied soundtrack

Time and weather are controlled by the game. The hub no longer has time/weather
selectors or its old radio tab. Manual V4 weather preferences are ignored;
existing builds, progression and graphics settings remain intact.

A full day/night cycle takes **30 minutes of active driving**. Daylight fades
through sunset into night and back through dawn. Weather moves between clear,
overcast and light rain every 3–8 driving minutes, with roughly 45-second soft
transitions. Phase, weather, fade values and random state save together, so
resuming continues the same world. Menus, garage, dialogue, pause, photo mode and
the music popup freeze the cycle. Both split-screen players share one world.

The existing sky shader blends into night; sun, fog, road wetness, rain, stars and
automatic headlights follow the same blend. Lighting updates at 5 Hz. Rain reuses
the existing bounded particle buffers and lower split/laptop budgets. Grip and
rival physics are unchanged. No runtime environment-map rebaking, extra scene
render passes, online weather requests or weather selection menu are added.

## Music player

Press **I** while driving or racing. A compact dark player appears with previous,
pause/play, next, a seek bar and volume. **I / Escape** closes it. On a standard
controller, **D-pad Down** opens it; A selects and B / Start returns to driving.
Pause also has a Music entry. Engine/music/ambience volumes live in Settings.

Driving and the race clock pause while the popup is open, including split-screen;
music continues. Dialogue, ordinary pause, menus, garage, photo mode and app focus
loss suspend music without changing the user's pause choice. Explicit pause is
remembered. Pressing next/previous while paused stays paused.

| Supplied file | Free driving | Racing |
| --- | :---: | :---: |
| DRIVE TRACK 1.mp3 | Yes | — |
| DRIVE TRACK 2.mp3 | Yes | — |
| DRIVE TRACK 3.mp3 | Yes | — |
| RACE TRACK 1.mp3 | — | Yes |
| RACE TRACK 2.mp3 | — | Yes |
| RACE & DRIVE.mp3 | Yes | Yes |
| RACE & DRIVE 2.mp3 | Yes | Yes |

Five eligible driving songs and four racing songs shuffle into session orders
and advance automatically. Race entry selects the race mix; finishing, exiting
or cancelling returns to driving. A shared song continues through a context
change. Otherwise each mix remembers its last track/position for the session.
Failed tracks are skipped in a bounded pass, with a manual retry when none load.
There is no fallback to the retired stations.

All seven MP3s are shipped locally **without re-encoding**. SHA-256 hashes in
`Drift Drive/audio/music/manifest.json` match the supplied originals. One native
media element streams one file at a time; the playlist is not decoded into a
multi-song PCM cache. The sandboxed desktop asset handler supports bounded byte
streams and valid range requests for seeking. No Spotify account/service, remote
music, external embeds or additional WebGL renderer is used.

Canonical modules: `world-atmosphere.js`, `music-player.js`, `soundtrack.js`,
`ui/music.css`. Integration and old-test-only visual adapters live in index.html.
Run `npm run game:bundle` after changing bundled modules. Keep the simulator-only
engine audio, backfire/BOV, matched-power rival and approved car models intact.

## Verification

Local suite: **250 tests passed**, zero failures. Offline Electron also passed
all seven supplied tracks, live Engine Simulator audio and the new UI flow.

Pure tests cover every supplied hash, playlist eligibility, shared-song continuity,
separate resume positions, automatic advance/previous, explicit/system pause,
stale play rejection, bounded error recovery, deterministic saves and smooth
world transitions. Desktop asset tests cover byte ranges, suffix seeks and
invalid-range rejection. World integration checks the real race-clock pause.

Electron smoke additionally decodes all seven supplied tracks to measured audible
PCM under the packaged app's offline/CSP rules, exercises I-key player controls,
checks the race timer remains frozen, captures automatic night/rain, and verifies
the old hub pickers are absent. It also retains the existing live engine,
controller, garage and native identity checks. Headless checks do not establish
frame rates or listening balance on every target Mac/PC.

## In-game player

![Compact music player during a race](music-player-race.webp)
