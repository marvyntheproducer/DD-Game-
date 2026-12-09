# V7.0.1 — Garage clarity, rival map marker and longer challenges

The orange rival arrow now draws independently of story navigation in solo races. Distant rivals remain visible at the map edge; the full map names the opponent. Race cleanup removes the marker. Split-screen player markers stay separate.

The garage uses icon categories and short pages instead of vertical scrolling. Kits, individual components and engine selection have separate tabs. Advanced tuning shows one category and one to three controls at a time, with previous/next buttons; it retains the original input elements and hardware bounds. Appearance body controls share a two-column layout. Selection states and a persistent live status strip acknowledge fitting, tuning, loading, saving, customisation and locked/failed actions. The car's power, torque and weight readouts update with tuning. The existing single WebGL renderer is reused; there is no UI polling or additional world rendering.

29 time/drift routes, including optional jobs, are longer. Workshop Delivery grows from 2.27 to 3.72 km; Finding the Balance from 5.32 to 7.40 km; Sakura Links from 6.53 to 7.95 km. Workshop Shakedown uses the previously qualified valley route with a straight start/finish and two laps. City After Rain and Caldera Lines also run two laps. Rival duels and their existing route policies are preserved.

Drift targets and medal thresholds rise by 2.5×: the first two targets are 30,000 and 60,000. Points per metre, fast multiplier growth, correction grace, moving 360 support and permanent banking are unchanged. Old valid career clears retain their original validated score requirement as a save receipt; new wins must satisfy the new target. Earned XP, levels and hardware access are retained.

Time-event allowance factors are 25% tighter. Par calculation includes all laps and adjusts conservatively to the actual tuned horsepower (bounded to 0.8–1.1×). Solo quick time attack also uses the tighter deadline. Pauses, penalties and the ten-second countdown continue to use the existing race clock.

Only new course policy entries may inherit the original course's driver policy. Existing route policies, driver algorithms, physical power, catch-up and slipstream are unchanged. Physical qualification and native desktop smoke tests must pass before installer delivery.

Validation includes bounded map-marker tests; old-save migration and new-score rejection; actual world garage, career, scoring, save failures and hardware tests; and offline Electron checks walking every visible garage input at 1366×768, 960×600 and 640×400. Route qualifications use the actual 240 Hz physics and checkpoint rules, not teleporting finishes. See benchmark evidence in this directory when published.

Local qualification: all 22 reauthored story courses completed in both Street and Drift at chapter hardware, with zero recovery teleports, zero extra acceleration and deadlines met. Three extended Drift courses select the fastest qualified existing driver profile. Base-hardware Street checks also complete Workshop Delivery, Ridge Rhythm and Coast Courier. The complete test suite is unchanged in coverage, with four concurrent workers to bound CI memory use.
