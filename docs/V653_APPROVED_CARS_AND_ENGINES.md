# V6.5.3: approved cars and live engine profiles

The owner-approved RX-7 FD and Skyline R32 V2 replace their procedural game slots.
Silvia is unchanged. Source hashes, counts and LODs are in
`Drift Drive/models/approved-jdm-runtime.json`; accepted GLBs are preserved in
`design/approved-jdm/`. No unapproved V3 bodywork is included.

The adapter uses the existing game wheelbase/contact physics. Wheel meshes retain
uniform scale, their own correct axle centres and damped visual suspension.
Calipers remain stationary while rims/tyres rotate; paint/materials are per car,
and immutable geometry is shared between instances. Laptop/split-screen quality
uses the same approved silhouettes at lower triangle counts.

## Engine selection

Choose a car, then **Engine & fine tuning → Live engine**. Switch between:

| Profile | Simulated bore × stroke | Idle / redline | Exhaust length / primary |
| --- | --- | --- | --- |
| Original 2JZ | 86 × 86 mm | 800 / 6800 rpm | 2.54 / 1.016 m |
| 3.4 L stroker-six | 87 × 94.8 mm | 800 / 6100 rpm | 3.2 / 1.25 m |
| 4.5 L touring-six | 100 × 95.5 mm | 700 / 5500 rpm | 3.8 / 1.5 m |

The original profile retains its existing default simulation constants. The new
voices alter displacement, rod/chamber geometry, exhaust delays and high-frequency
attenuation, with lower normal operating/rev ranges. They are generic custom
configurations, not recordings or verified OEM engine reproductions. No sampled
engine banks or fallback engines are introduced. BOV and backfire remain separate
transients driven by the same game throttle/boost/cut events.

Each engine has an independent saved power/gear tune. Split screen shares that
session tune and sends its live profile to both player channels. Profile changes
rebuild only the selected worker engine, preserve the current CPU quality tier,
prime combustion and dezipper the initial samples. Repeated updates to the same
profile retain combustion state. Worker restart replays the chosen profile. The simulator owns its heap-allocated
throttle linkage; repeated profile/player destruction is tested at every CPU tier.

The six-cylinder count, bounded block/queue sizes and existing adaptive simulation
rates remain unchanged. Native packaged smoke tests exercise all three voices in
both player channels, audible output and the new models; physical controllers and
individual Mac hardware still need device testing.
