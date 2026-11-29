# RX-7 FD / Skyline R32 GT-R — approval study 01

**Awaiting Marvyn's explicit approval. These models are not integrated into the game.**

The owner's first drawing is the Mazda RX-7 FD. The second is the Nissan Skyline
R32 GT-R. The existing game's R34 remains unchanged pending approval of the R32.
The four-view drawings have no dimensions: metre scale is inferred, not a claim
of engineering scan accuracy. Surface details unseen in the drawings are modeled
interpretations. The supplied drawings remain the approval reference.

The approval viewer and model ZIP are delivered separately to the owner. Generated outputs are excluded from this source branch.

After downloading or rebuilding, open `output/JDM_Model_Approval_V2.html` in a desktop browser: it works offline,
orbits the actual GLBs, switches orthographic views, displays each original
blueprint and downloads either model. The approval PNG sheets are renders of
the same mesh geometry, with no generated-image substitutions.

Both GLBs preserve independent wheel/caliper assemblies, real wheel-well
openings, body paint/glass/lamp materials and interiors. These are detailed
approval meshes, not the final laptop/split-screen LODs. Optimisation and game
adapters follow approval and must retain the accepted proportions.

Rebuild with Blender 4.3 or compatible:

```
blender -b --python build_models.py -- fd
blender -b --python build_models.py -- r32
python3 package_review.py
```

Pillow is needed for sheets. The viewer bundles Three.js r160 and its GLTF,
orbit/environment helpers under the included MIT licence. Blender studio
lighting/cameras/floor are excluded from exported GLBs. The review GLB hashes
are recorded in `approval-manifest.json` and each model's `model-info.json`.

Do not modify runtime car IDs/models or include these review assets in an
installer before Marvyn approves them. Engine Simulator, V4 cameras and the
previously approved Silvia are outside this review's scope.

The downloadable review ZIP includes GLBs, the offline HTML viewer, source scripts
and blueprints. Approval PNG sheets are separate downloads. Rebuilding in Blender
regenerates editable .blend files; those are omitted from the ZIP to keep it small.

## Skyline revision 2

The rear is rebuilt with a separate lamp fascia, inset unequal-size lenses, boot
shut lines/lock/badges, a sculpted bumper with a true plate recess, plate lights,
vertical tow-access covers, lower valance and a hollow single exhaust matching
the supplied drawing. RX-7 geometry remains unchanged. Both await approval.
