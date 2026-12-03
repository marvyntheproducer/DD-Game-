# First Keys — Chapter 1 / V6.7.0

> Historical release notes. Current chapter flow, targets and controls are documented in [V6.8 World Career](WORLD_CAREER.md).

## Scope and story

You arrive in rural Japan with a second-hand Silvia. Aki offers a room above
Valley Works, repairs the car and introduces Hana. She teaches you to control the
car before challenging you to race. Ren notices you at the workshop meet; earning
an invitation closes the chapter and sets up his later rivalry.

This is a polished first chapter, not the full planned six-chapter campaign.
The target is 25–35 minutes with dialogue, travel and garage visits. Automated
factory-setup route runs total about 19–20 minutes of driving; this is evidence
for route length, not a measured human completion time. Subsequent chapters and
the approximately three-hour overall career are not yet implemented.

## Events and progression

| Event | Objective | Opens after | First-clear XP | Unlock |
| --- | --- | --- | ---: | --- |
| The Long Way Home | Follow the arrival route to Valley Works; untimed | Start Story | 75 | Workshop, both lessons |
| Workshop Shakedown | Complete a valley time attack within the bronze target | Arrival | 125 | Starter Street hardware |
| Finding the Balance | Bank 1,800 drift points before the finish | Arrival | 125 | Starter Drift hardware |
| Follow the Lights | Beat Hana from a 40 km/h rolling start | Both lessons | 150 | Workshop meet and Ren introduction |
| The Invitation | Beat Hana on a full-valley loop | Rolling race | 225 | Street engine hardware and crew livery |

The two lessons may be completed in either order. Both rivals use the player's
exact mechanical tune and the qualified existing physical driver. There are no
scripted losses or hidden engine upgrades. Every route retains ordered
checkpoints, start/finish gates and normal surface/barrier losses.

Chapter events use the Silvia. Other approved cars remain available in Free Ride
and Quick Race. The story board shows prerequisites, unlocked starts, records,
conversation replay and the chapter's completion state. Map markers and navigation
lead to event starts; the world interaction prompt explains how to begin.

## Scored drifting

Points require real forward route progress, at least 27 km/h, a controlled slide
of roughly 9–64 degrees, and grounded tyres on pavement. New distance, speed and
angle build a combo. Every 70 metres increases the multiplier by 0.25, up to 3x.
Clean direction changes and one-time clipping zones add bonuses. Amber rings
show route-derived clipping zones; they have no collision geometry.

Straightening for 0.9 seconds banks a combo; finishing also banks it. A hard hit,
spin, off-road excursion or reset loses the current unbanked combo. Previously
banked points remain. Backtracking, stationary donuts and implausible position
jumps cannot repeatedly farm route distance. Bronze/silver/gold are 1,800 / 3,000 /
4,800 points. Drift time is not an objective. The optional Free Ride drift
challenge also uses points (750), with the same movement requirements.

## Dialogue and presentation

Aki, Hana and Ren have separate original AI-generated anime portraits, authored
text, names and roles. See [art provenance and prompts](character-art.md).
Three compressed WebPs load from the app offline. There is no generated voiceover
or per-frame character animation. Dialogue pauses driving and live engine audio.

Enter, Space, clicking Next or controller A advances. Skip finishes that
conversation without bypassing the event. Escape or controller B returns safely
to driving; cancelling does not mark the conversation as seen. The story board
can replay completed conversations. Portraits and controls fit short windows;
text scrolls within its panel when necessary.

## Permanent XP and hardware

XP is lifetime Driver Rank, never a wallet. First clears award 700 total; story
replays improve records but do not repeat first-clear XP. Other solo modes still
contribute shared XP. Parts require their story milestone and rank threshold,
then fitting, removing and swapping them is free. Tier 1 requires at least 100
permanent XP; later tiers are visibly reserved for later chapters. The existing
six-tier physical tuning limits remain, including genuine grip, braking, steering,
weight and engine-capacity differences. Driving Setups remain separate from
Advanced tuning. Split-screen unlocks all hardware in its independent save.

V1 workshop migration preserves total earned XP and validates previously owned
parts using their historical acquisition requirements. Those old owned parts stay
usable. Starting the new story archives the complete prior solo profile, factory
fits the Silvia and creates separate base Street/Drift tunes without erasing
ownership or XP. Archived fine tunes can be restored to the matching car, engine
and style within current hardware limits. Old career records do not complete the
new chapter; the original saved data is left intact.

Story result, first-clear reward and unlocks commit together in the workshop
profile. Storage failure leaves them ungranted, holds the finished result in
memory and offers Retry Story Save. Starting the story also commits before
changing the selected car. No cloud save service is added.

## Verification

Local complete test suite: **226 passed, zero failures**. Offline Electron smoke
also passed with all three portraits, controllers and live simulator audio.

- Pure state/scoring tests cover prerequisites, medals, combos, banking, clipping,
  reset/backtracking rejection and malformed saves.
- World integration completes the chapter, both lesson orders, score failure,
  dialogue pause/cancel/replay, first-clear rewards, reloads and quota-error retry.
- Migration tests preserve XP, ownership, separate setup slots and archived tunes.
- Real offline Electron smoke loads all three portraits and advances/cancels
  dialogue with a controller, including starting from a different selected car.
  It also checks live WASM/AudioWorklet output, split-screen and input disconnects.
- Chapter CI drives all five physical routes with Street and Drift setups at
  installed tiers 0 and 1 (20 route cases). Historical map/corner and whole-race
  AI qualifications keep their previous courses and unchanged thresholds.

Headless verification does not prove frame rates or every physical controller on
all target devices. Native installers and their packaged smoke checks must pass
on their respective macOS/Windows runners before a download is called ready.
