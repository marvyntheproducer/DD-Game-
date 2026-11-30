# Approved production sources

Marvyn approved the RX-7 FD original review and Skyline R32 V2 on 30 November
2026 and instructed their integration. No further Skyline redesign is included.
The gzipped GLBs preserve the exact accepted meshes. SHA-256 values of the
uncompressed sources are recorded in the runtime manifest and exporter.

Rebuild runtime LODs with Blender 4.3.2:

```sh
blender -b --python tools/export-approved-jdm.py -- "$PWD"
```

Only disconnected paint components are separated for the factory-spoiler option;
meshes are batched by assembly/material and decimated for two game quality levels.
Runtime outputs live in `Drift Drive/models/`. Source archives are not packaged
into the app. The `r34` save identifier now maps to the approved R32 mesh.
