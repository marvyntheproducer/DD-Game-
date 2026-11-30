# Night Workshop loading artwork

Created for Drift Drive V6.5.4 with the built-in image generator, using the
approved Silvia front-review render as the vehicle reference. Game assets:

- `Drift Drive/ui/s14-drift-poster.webp`: 1600 × 900 loading poster.
- `Drift Drive/ui/s14-drift-loop.webm`: 1280 × 720, 20 fps, six-second loop.
- `Drift Drive/ui/garage.css`: soft animated smoke haze and loading overlays.

The film is an image-based cinemagraph: camera movement is baked into the WebM,
with compositor-animated haze over the generated drifting artwork. It remains
independent of main-thread world construction. Reduced-motion users see the
poster. Playback and decoding stop when startup completes. The two local media
files total approximately 300 KB; desktop builds need no external image service.

## Final generation prompt

Use case: stylized-concept. Asset type: cinematic full-screen loading artwork for Drift Drive, a realistic Japanese drifting game. Create a single polished widescreen 16:9 image, approximately 1920 by 1080 or higher. Subject: a pearl-white Nissan Silvia drift coupe, based on the proportions, five-spoke wheels and rear wing of the provided approved car-model reference; do not reproduce the grey studio background. Show the entire car in a dynamic front-three-quarter tracking shot, countersteering through a sweeping Japanese mountain-road bend at blue hour, nose pointing toward the left, car occupying the lower-middle and right two-thirds. Dense realistic tyre smoke streams behind the rear wheels, visible wheel motion blur, warm headlamps and subtle tail-light reflections on slightly damp asphalt. Background: layered Japanese mountain silhouettes, guardrail, a few distant amber roadside lights; refined filmic contrast and muted teal shadows with warm highlights, premium racing-game key art. Camera low but not extreme, 35 mm lens look, realistic car geometry, beautiful metallic paint and glass. Leave the upper-left and lower-left relatively calm and dark for the game's own loading text and progress overlay. This is artwork, not a screenshot of a menu. No UI, no typography, no watermark, no sponsor lettering, no extra cars, no collage, no border. The image will become a subtle animated cinemagraph-style loop; make smoke dramatic and keep the car crisp.
