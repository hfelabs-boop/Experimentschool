# L4 · 3D search scene with fidelity levels

```text
Build a 3D visual search scene with Three.js (r160, import map, OrbitControls) as one HTML file, following the master prompt.

World: 120 x 120 m ground. Each trial ("layout") scatters targets (red barrels) and distractors with a minimum spacing of 2.2 m, using the seed. Distractor similarity setting: low (crates, rocks, trees, yellow cones), medium (+ blue and green barrels), high (orange barrels, red crates, dark red barrels).
Task: click every red barrel. A click (pointer moved < 6 px between down and up) is raycast; target = found (turns green), other object = error. Trial ends when all targets are found or after time_limit_s.

Four fidelity levels as a setting, plus "cycle through all levels" (layout 1 = L0, 2 = L1 ...):
- L0 blocks: every object a box, MeshBasicMaterial, flat grey background, no lights
- L1 shapes + light: real primitives (cylinders, cones, icosahedrons, trees), Lambert, hemisphere + sun
- L2 shadows + fog + sky: Standard material, shadow maps, fog, sky colour, antialiasing
- L3 textures + grass: canvas-generated textures (ground noise, crate planks, striped target), InstancedMesh grass (count is a setting), pixel ratio up to 2
Measures per layout: found, first_target_ms, completion_ms, errors, camera_path_m, mean fps and worst 1-second fps.
Streams: camera at cam_hz (camera x/y/z, orbit target, and view_x/view_z = where the screen centre ray hits the ground - a view-direction "gaze proxy", clearly labelled as not real eye tracking); click (type, id, target, world x/z).
Accumulate a dwell-weighted top-down heatmap of view_x/view_z. Debrief: tiles, search time and fps by fidelity, a top-down map per layout (objects, camera path, clicks, heat) with a layout selector and PNG export. Dispose geometries and renderer between layouts.
```
