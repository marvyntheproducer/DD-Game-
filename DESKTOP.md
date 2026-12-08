# Drift Drive desktop

The desktop edition contains the current Drift Drive game, a native app icon, offline game
files, a fullscreen/windowed display, native menus and a persistent save profile.
It does not need a browser, local server, Node.js or an internet connection to play.

## Install and play

| Computer | Download | Install |
| --- | --- | --- |
| Intel Mac, including older Intel MacBook Air models | mac-x64 DMG | Open the DMG and drag Drift Drive into Applications. |
| Apple Silicon Mac (M1 or newer) | mac-arm64 DMG | Open the DMG and drag Drift Drive into Applications. |
| Linux x64 (Debian/Ubuntu) | linux-x64 DEB | Open with your software installer, or run `sudo apt install ./Drift-Drive-7.0.0-linux-*.deb`. |
| Linux x64 (other distributions) | linux-x64 AppImage | Mark executable in Properties → Permissions, then double-click. |
| Windows 10/11, 64-bit | win-x64 EXE | Run setup. It installs for your user and offers a desktop shortcut. |

Mac ZIP archives containing the same .app are also produced. Extract the ZIP
before moving the app to Applications. Mac builds require macOS 12 Monterey
or later. The Windows build targets x64 PCs.

These first builds are not signed with an Apple Developer ID or a Windows
publisher certificate, and are not notarized. macOS may ask you to approve
opening this app in System Settings → Privacy & Security after attempting to
open it. Windows may display an unknown-publisher warning. Only approve the
build you obtained from this repository. Signing/notarization can be added
when distribution certificates are available; no certificates are bundled.

Open the app and choose Free Ride, Quick Race, Story or Split Screen. The garage provides live car customization and hardware-limited tuning. J opens local events; P sets garage GPS; I opens the music player; O opens photo mode; Tab opens the map. Esc pauses during driving and exits a finished race. On Linux/Windows, F11 toggles fullscreen; on Mac use Control–Command–F or View → Enter Full Screen. Hold Alt on Linux/Windows to reveal the native menu bar. Photo exports open a native PNG save dialog.

## Saves

Tuning, personal builds, routes and exploration save automatically in the app.
The app uses its own profile; existing saves in Safari/Chrome are separate.
Help → Open saved-data folder opens the profile location:

- Mac: ~/Library/Application Support/Drift Drive
- Windows: %APPDATA%/Drift Drive
- Linux: ~/.config/Drift Drive (or $XDG_CONFIG_HOME/Drift Drive)

Normal app updates keep this profile. The Windows uninstaller preserves it.
Window size/maximized state are remembered. Only one app instance
opens at a time.

## Downloading builds from GitHub

The **Desktop installers** workflow runs on pull requests, or manually from
GitHub Actions once the workflow is on the default branch. Open its completed
run and download the matching artifact:

- Drift-Drive-mac-x64
- Drift-Drive-mac-arm64
- Drift-Drive-win-x64
- Drift-Drive-linux-x64

Extract the artifact ZIP to find the DMG/ZIP or EXE inside. Artifacts are kept
for 30 days. This workflow does not publish a public release automatically.

## Build locally

Building needs Node.js 22.18+ (Node 24 recommended) and npm. Playing a packaged
app does not need either. From the project directory:

    npm ci
    npm test
    npm run desktop:start

Build the installers on their matching operating system:

    npm run desktop:mac
    npm run desktop:win
    npm run desktop:linux

For a specific Mac architecture:

    npm run desktop:mac -- --x64
    npm run desktop:mac -- --arm64

The resulting files are in release/. Mac builds use ad-hoc signing for local
execution. The CI workflow builds Intel and Apple Silicon apps on matching
Mac runners and the NSIS installer on Windows. Linux produces x64 AppImage and DEB packages and tests the actual packaged game offline. Native Mac and Windows builds are checked on their own runners.

## Implementation and maintenance

desktop/main.cjs is the Electron entry point. The renderer is sandboxed, has
Node integration disabled and serves only bundled resources from the stable
drift://game origin. External network requests/navigation are blocked. The
build step copies the existing game and the exact Three.js 0.160.0 runtime
and Sky module into .desktop/game, rewrites the import map, adds a hash-based
script CSP and writes a SHA-256 manifest. The web edition stays playable.

desktop/assets/icon.svg is the editable original icon; npm run icons generates
PNG, Windows ICO and Mac ICNS variants. All original game audio credits and
Three.js/Clipper licenses are included. No native runtime modules or remote
game assets are required.

Electron is pinned to the supported 43.x series to retain macOS 12 support.
Upgrade to newer patched 43.x versions while supported; plan a newer macOS
minimum when moving to Electron 44+. Recheck OS support before updating.
References:
https://www.electronjs.org/docs/latest/breaking-changes
https://www.electronjs.org/docs/latest/api/protocol
https://www.electron.build/docs/mac/
https://www.electron.build/docs/nsis/

## Linux notes

Linux builds target modern x64 desktop distributions with GTK 3, NSS and ALSA/PipeWire/PulseAudio support. Debian/Ubuntu users should prefer the DEB: it installs dependencies and adds Drift Drive under Games. Install it with the system software installer or `sudo apt install ./Drift-Drive-7.0.0-linux-*.deb`.

For AppImage, make it executable (`chmod +x Drift-Drive-7.0.0-linux-*.AppImage`) and open it. If FUSE is unavailable, extract it with `./Drift-Drive-7.0.0-linux-*.AppImage --appimage-extract`, then run `./squashfs-root/AppRun`. This avoids FUSE; it does not disable Chromium sandboxing. On systems that restrict unprivileged user namespaces, prefer the DEB or use the distribution's supported sandbox configuration. The game does not turn off its sandbox or require root to play.

The custom icon, Games classification, native save profile, both player slots, controllers, live WASM engine and local soundtrack use the same game assets as Mac and Windows. ARM Linux is not included in this release. Close the game before updating; installing the new DEB keeps saved progress.

### Linux crash troubleshooting (V7)

The reported Linux crash has not yet been reproduced on the user's distribution.
Use **Help → Copy Linux diagnostics** to copy game/Electron versions, architecture,
graphics feature status and recent renderer/GPU process failures. Logs are local,
bounded and do not include the save contents; nothing is sent automatically.

For a graphics-driver crash, **Help → Restart with safe graphics** opts into
software rendering and Laptop graphics. If the game cannot reach its menu, run:

    ./Drift-Drive-7.0.0-linux-x64.AppImage --safe-graphics

Or, after AppImage extraction:

    ./squashfs-root/AppRun --safe-graphics

Safe graphics may be slower; it is a troubleshooting option, not a guaranteed fix.
Return to hardware rendering through Help. AppImage relaunch uses the original
AppImage path. The sandbox stays enabled. For startup errors involving FUSE,
missing shared libraries or user namespaces, retain the exact terminal error and
distribution/version; those need a different fix from GPU rendering.
