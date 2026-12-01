# V6.6.1 — Night Workshop garage

The garage uses a full-screen 3D workshop with a persistent five-section navigation
bar and one focused side panel. The approved playable models remain the live
preview; the display shows actual estimated horsepower/torque, weight, driving
style and fitted setup tier, plus the real solo XP balance.

| Section | Purpose |
| --- | --- |
| My Cars | Choose Silvia, RX-7 or Skyline; choose the split-screen driver; edit driver names |
| Driving Setups | Choose Street Racing for grip/control or Drift for angle/flow; see the fitted tier |
| Upgrades | Select the engine, inspect tiers, purchase/fit kits or individual parts |
| Customize | Separate Paint, Wheels, Body and Smoke categories with immediate 3D feedback |
| Advanced | Optional live adjustments for grip, steering, brakes, power, ratios and engine response |

Simple setup selection has no tuning sliders or parts-purchase controls. Upgrades
has no live sliders. Advanced has no parts shop, and its individual groups start
collapsed. Fine-tuning remains constrained by installed hardware. Separate saved
Street/Drift tunes and all solo/split progression behavior from V6.6.0 are retained.

The main menu's Solo, Split-screen and Quick Race entry points use this workshop.
Quick Race keeps its own Race Setup action for players, opponent, routes and the
custom race builder. Drive/Race stays in the same place on every section. Back,
Escape or controller B closes the active panel before returning to the main menu.

On the road, stop and press P for a compact workshop that starts with Driving
Setups. Upgrades and Advanced are separate tabs. Escape closes it even when a
control is focused. The same tuning element is moved between the menu and road
workshop, preserving its listeners and state; it is detached before driving starts.

The car preview reuses the existing renderer/WebGL context. The workshop has
fixed low-poly walls, a roller door, workbench, lift, spare tyres and strip lighting.
Boxes and tyre stacks share geometry; shutter slats and tyres are instanced. There
are no added shadow/reflection passes, postprocessing, downloads or simulation
updates for these props. Preview drawing stays capped at 30 Hz, stops when hidden
or driving and respects reduced motion. Paint and body updates reuse the model.

Validation covers the actual Electron DOM: car selection, live body/paint/smoke,
XP purchases, slider limits, panel separation, separate solo/split saves, controller
A/B navigation, launching from Advanced and reopening the road workshop. Screenshot
checks use 1280×800, 960×640 and 640×400 and verify drawers stay above navigation.
Unit checks protect tuning-element identity/reparenting, category validation,
focus restoration, HTML escaping and render lifecycle/budgets. Existing physics,
engine audio, race and career regressions are retained.

The screenshots supplied by the owner informed the car-focused layout, bottom
navigation and separated setup/tuning flow. The implementation uses original DD
interface styling and the game's own models/scenery, not copied game assets.
