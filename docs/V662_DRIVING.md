# V6.6.2 — automatic downshifts, exhaust transients and frame budget

Automatic shifts now choose a safe lower gear using road speed and throttle,
with additional demand under hill load/braking. Wheel speed still prevents an
unsafe engagement, but modest wheelspin no longer prohibits every downshift.
Kickdown can skip intermediate gears; cooldown/hysteresis prevent immediate
up/down hunting. Existing burnout hold, clutch/handbrake behavior and the rival's
separate racing controller are retained.

Backfire feedback uses recent engine load, RPM, a decaying exhaust-heat estimate
and a short residual-fuel store. A loaded lift, loaded shift or actual ignition-cut
pulse can consume that store. Closed-throttle coasting decays it; simply being
near redline cannot repeatedly trigger a pop. Sound level, pitch and spacing vary;
only stronger hot events show a smaller, brief flame on the same audio timestamp.
Mellow exhaust suppresses flames. This is a bounded game feedback model, not a
full exhaust chemistry simulation. The live Engine Simulator and BOV are retained.

Reference: Haltech's deceleration documentation explains injector shutoff during
overrun: https://support.haltech.com/portal/en/kb/articles/decel . Its limiter and
traction-control documentation distinguishes fuel cuts from ignition cuts, where
unburned fuel can reach the exhaust. Engine load/heat thresholds here are game
calibration, not specifications claimed for a particular real vehicle.

Rendering changes retain the 240 Hz driving physics:

- Auto detail: at most 1.8 million pixels; reduced/laptop: 1.1 million; split: 1.35
  million. The previous auto ceiling was 2.8 million even after reducing detail.
- Dynamic shadow map: 1024² instead of 2048² (75% fewer shadow-map texels).
- Auto detail responds to sustained sub-39-fps frames sooner and recovers only
  after sustained headroom; paused workshop/help/career frames do not downgrade it.
- Stationary meet-car transforms upload at 10 Hz rather than every frame. Moving
  arrivals still update each frame; collision/traffic behavior is retained.

Regression checks cover kickdown, braking downshift, safe gear engagement,
burnout hold, retained hot ignition-cut pops, quiet cold/coasting behavior,
sound/flame synchronization, high-resolution pixel caps and meet-car upload count.
No FPS improvement is claimed for an unmeasured Mac; actual frame rate depends
on the hardware and scene.
