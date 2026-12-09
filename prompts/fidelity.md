# Layer · Visual fidelity ladder

```text
Add a visual fidelity ladder to this 3D scene without changing the task.
Define fidelity levels as data, not branches scattered in the code: {name, renderer: {antialias, pixelRatio, shadows}, materials: basic | lambert | standard, geometry: boxes | primitives | detailed, environment: {fog, sky, lights}, extras: {textures, instanced vegetation count}}.
- L0: boxes, flat colours, no lights - pure layout
- L1: real shapes, simple lighting
- L2: shadows, fog, sky, antialiasing
- L3: procedural textures, vegetation, higher pixel ratio
Let the researcher pick a level per block or "cycle", log it in every trial row, and measure the cost: mean fps and worst 1-second fps per trial, draw calls (renderer.info.render.calls) and triangles.
Dispose geometries, materials, textures and the renderer when a level is replaced.
```
