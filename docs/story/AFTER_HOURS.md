# V7.0.0 — After Hours

The career now contains six chapters and fifty first-clear events. It follows a first Silvia from Valley Works through Ren's west-road challenge, Aya's harbour crew, Sora's highlands, a reunited crew and the valley finale. The same physical roads, engine limits and matched-power rival are used throughout. There are no scripted wins, extra rival horsepower or new world-generation passes.

| Chapter | Events | Focus |
| --- | ---: | --- |
| First Keys | 9 | First drive, Street and Drift garage lessons, deliveries, Hana and Ren |
| Valley Debts | 8 | Ren, west-road rivalry, workshop errands and earning respect |
| Salt & Signal | 8 | Aya, coastal routes, the tunnel, port drifting and a harbour circuit |
| Above the Clouds | 8 | Sora, the Kurohana ridge, climbs, linked drift and a mountain duel |
| Lines We Choose | 8 | The crew reconnects through deliveries, expressways and mixed roads |
| After Hours | 9 | Character rematches, a two-lap valley finale and taking the first car home |

Each event has authored before/after portrait dialogue. Drive to the next marked contact, stop, and press F (controller interaction) to start. Debriefs happen at the finish contact; garage lessons still require selecting the actual setup. Story GPS shows the next destination rather than a list of future races. Optional local jobs remain on the board. Future chapter titles and event names stay hidden in Career Progress until discovered.

Time trials have enforced deadlines with the existing final-ten countdown; drifting uses points, clipping zones and the existing correction/360 grace. Interruptions bank earned drift points rather than deleting them. The final circuit requires both laps. Rival races use the player's installed hardware and physical car parameters.

## Career progress and driver levels

Choose **Career Progress** from the main menu to see completed events, chapters, driver level, permanent XP, level progress and the next contact. Continue Story returns to the world objective. The Story button also shows the event count and level. ![Career progress in the desktop app](v700-career-progress.webp)

The page is rendered only when opened; it does not create a second 3D scene or add world-frame polling.

All solo modes share this progression. Split-screen keeps every engine family, setup and hardware tier available, with separate saved builds. Fresh split-screen starts with base parts; players can fit any tier for free.

| Hardware tier | Engine / setup name | Minimum driver level | Story requirement |
| --- | --- | ---: | --- |
| 0 | Base / Base | 1 | Street and Tour engine available immediately |
| 1 | Street / Starter | 3 | Engine: The Invitation; Street: Workshop Shakedown; Drift: Finding the Balance |
| 2 | Sport / Sport | 7 | Complete Valley Debts |
| 3 | Touge / Advanced | 11 | Complete Salt & Signal |
| 4 | Competition / Competition | 15 | Complete Lines We Choose |
| 5 | Ultimate / Pro | 20 | Complete After Hours |

The base Drift setup requires Workshop Shakedown and level 2. JZ Stroker requires Valley Debts and level 8; Big Six requires Sora's mountain finale and level 14. Both requirements must be met. Hardware limits apply to saved tunes, engine selectors, setup controls and Advanced sliders; XP alone cannot skip the story gates. Fitting or swapping eligible parts is free. XP is never a wallet.

Level thresholds (levels 1–20): 0, 100, 250, 450, 700, 1,000, 1,400, 1,850, 2,400, 3,000, 3,700, 4,500, 5,400, 6,400, 7,500, 8,700, 10,000, 11,400, 12,900, 14,500 XP.

All fifty story first clears grant 12,900 XP. Ultimate hardware needs another 1,600 XP from optional events, valid solo Quick Races or exploration—approximately sixteen 100-XP wins beyond the campaign. Failed/retried story attempts do not farm first-clear XP. Unlocked hardware still changes actual power, grip, steering, braking and differential limits; this update preserves those physical effects.

## Existing saves

Completed compatible story results, dialogue, tutorials, cosmetics and tunes remain. Chapter 1 finishers resume at Ren. New saves use `dd-workshop-v3` and `dd-workshop-split-v3`; older keys stay untouched as recovery copies.

V1/V2 unrestricted/development ownership is rechecked against current level and story requirements. Earned XP is reconciled against recorded story clears, job wins, saved race/cruise receipts and visits; unsupported legacy credit does not unlock the new career. If an engine or setup is locked, the game selects the Tour engine and Street setup, and clamps fitted parts and tune values to permitted hardware. It does not erase the original stored profile. This can reduce old XP that lacks saved evidence; original old-key data remains available for recovery.

New V3 saves retain their permanent XP directly. Story results and XP commit together. Storage failure leaves completion pending with Retry save, rather than silently advancing or awarding twice.

## Length and validation limits

Designed as a roughly three-hour campaign including driving between contacts, garage visits, dialogue and ordinary retries. Route par estimates and deterministic rival laps are engineering estimates, not measured human completion time. Skilled players skipping dialogue may finish sooner; retries and free-roam detours can extend it. There are no forced waiting periods.

Core tests cover all fifty sequential clears, reloads, migration, level/story locks, and hidden future details. The world-flow test runs production world-stop, dialogue, garage, race-completion, score/deadline and save APIs; it supplies synthetic finish results and is not a physical human playthrough. Route qualification separately drives the actual car/rival physics and checkpoint gates for Street and Drift at chapter-appropriate installed tiers. The offline Electron smoke checks real DOM controls, raster portraits, audio and controller input. These checks cannot guarantee every hardware/driver combination.

Aya and Sora use original generated raster portraits delivered offline; see [character art](character-art.md). No new online calls, native dependencies or per-frame save writes were added.

## New-course rival qualification

Some composed routes exposed failures in the existing high-power road/junction policy blends. Existing qualified courses retain their policies. Failed new courses receive the fastest valid result among four existing physical driving profiles, separately for Street and Drift. No driver algorithm, power, grip or catch-up multiplier is changed. Candidate runs with recovery teleports, excessive speed, spinning, airborne gaps, missed deadlines or assisted acceleration are rejected.

The finale start/finish was moved onto the straight central approach, rather than a right-angle graph junction between laps. The final trip home now uses the short approach shared with Full Circle. Both changes are authored course design, not checkpoint skipping. Final CI qualification re-drives the actual current routes.

`tools/train-rival-campaign.mjs` records policy choices and preserves existing course entries. The benchmark's `--installed-tier=auto` uses the chapter's real hardware tier; `--from-chapter=1` covers the expanded career. Measured run times are physical rival times, not human drift-score qualification or an estimate of dialogue/travel time.

Qualification evidence: [selected policies](../benchmarks/v700-campaign-policies.json), [physical candidate results](../benchmarks/v700-campaign-candidates.json), [reproducible candidate profiles](../benchmarks/v700-campaign-profiles.json). Production CI uses the normal `--story --chapter=N --installed-tier=N --tune=street|drift` runs, without variant overrides.
