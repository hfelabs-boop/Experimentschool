# L3 · Mental rotation (Three.js)

```text
Build a Shepard-Metzler mental rotation task with Three.js (r160 from cdn.jsdelivr.net via an import map) as one HTML file, following the master prompt.

Figures: 10-11 unit cubes in four straight arms, each arm on a different axis than the previous one, random direction, no overlaps. Reject figures that are mirror-symmetric (check: the mirror image must not equal any of the 24 rotations of the original). Centre each figure on its mean.
Trial: left figure in a random base orientation (tilt 15-40 deg, random yaw); right figure = the same figure (or its mirror, built from mirrored coordinates, not negative scale) rotated by angle_deg about the vertical axis (depth rotation) or the viewing axis (picture-plane rotation). F = same, J = mirror, plus on-screen buttons.
Design: angles list (default 0,40,80,120,160) x axes (picture, depth, both) x pair (same, mirror) x repetitions, shuffled with the seed.

Visual fidelity is a set of settings, not code changes: rendering (flat colour / Lambert lighting / lighting + shadows / outline only), black cube edges on/off, perspective vs orthographic camera, field of view.
Optional exploration mode: dragging rotates the left figure; log every drag step to a "manipulation" stream and the total degrees per trial.
Log per trial: angle_deg, axis, pair, response, correct, rt_ms, drag_deg, measured fps.
Debrief: accuracy, least-squares slope (ms per degree) and intercept over correct "same" trials, rotation speed = 1000 / slope in degrees per second, shown step by step; RT vs angle chart, one line per axis, with single trials as faint dots; mean frame rate.
```
