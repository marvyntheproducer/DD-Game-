# V6.5.2 — controllers and native game identity

The RX-7 FD and Skyline R32 blueprint remakes are separate approval assets in
`design/vehicle-review-2026-11-29/` on the `design/rx7-r32-approval` branch.
They are **not loaded by the game**. Keep the
existing playable models until Marvyn approves the new ones individually.

## Connect a controller

Connect a standard Xbox, PlayStation or compatible controller over USB or
Bluetooth. Press a button for the operating system/browser to detect it, then
release the controls. The status strip shows its player assignment. Two pads
control separate split-screen players; disconnecting one does not reassign the
other. A connected pad does not disable the keyboard.

| Action | Xbox | PlayStation |
| --- | --- | --- |
| Steer | Left stick | Left stick |
| Accelerate | RT | R2 |
| Brake / reverse | LT | L2 |
| Handbrake | A | Cross |
| Clutch | X | Square |
| Gear down / up | LB / RB | L1 / R1 |
| Camera | B | Circle |
| Recover car | Y | Triangle |
| Pause / return | Start | Options |
| Map | View | Share |
| Career interaction / cruise hub | D-pad Up / Down | D-pad Up / Down |
| Auto/manual / instructions | D-pad Left / Right | D-pad Left / Right |

Menus use D-pad/stick to move focus, A/Cross to select, B/Circle to go back and
left/right to adjust lists/sliders. Paint/smoke colours cycle a palette. Driver
names, personal music file selection, photo editing and drawing custom race
routes retain their keyboard/mouse workflows; preset races work from the pad.

Steering and triggers use dead zones. A reconnect, menu transition or focus
change requires neutral before driving resumes. Unsupported raw HID layouts
show a standard/XInput-mode hint rather than guessing which input is throttle.
The Gamepad API exposes compatible layouts supplied by the OS/driver; it does
not turn every arbitrary USB device into a supported controller.

## Native identity

macOS: `LSApplicationCategoryType=public.app-category.racing-games` and
`LSSupportsGameMode=true`. Native CI checks the built app's Info.plist. Game Mode
availability/activation still depends on the Mac, macOS version and fullscreen
state; declaring support does not add Game Mode to unsupported Intel Macs.

Windows: keep the existing application ID/save profile, set the matching runtime
AppUserModelID and install the shortcut in **Games**. This is a normal Win32 game,
not a Microsoft Store/Xbox submission. Start Menu categorisation and app identity
do **not** guarantee Windows' automatic Game Mode/Game Bar recognition. Windows
controls that feature; use Windows Gaming settings/Game Bar if needed. We do not
modify undocumented detection registry keys or another app's identity.

References:
- https://developer.apple.com/documentation/bundleresources/information-property-list/lssupportsgamemode
- https://developer.apple.com/documentation/bundleresources/information-property-list/lsapplicationcategorytype
- https://www.electron.build/v26/docs/nsis/
- https://www.electronjs.org/docs/latest/api/app#appsetappusermodelidid-windows
- https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API/Using_the_Gamepad_API

Automated tests cover analog controls, repeat/edge semantics, P2 stability,
disconnect/focus safety and real packaged menu navigation with virtual standard
pads. Physical USB/Bluetooth driver compatibility requires a hardware check.
