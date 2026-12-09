# Layer · Layer interface

```text
Build a layer interface for this simulation.
Architecture: a layer registry - each layer {key, label, colour, kind: base | data | decision-aid | measurement | interface, object (THREE.Group or DOM element), visible, opacity, order}. Nothing in the app toggles visibility directly; everything goes through setLayer(key, {visible, opacity}, reason).
Panel (docked top-right, collapsible): per layer a checkbox, colour swatch, name, opacity slider, and an info icon with a one-line description; group headers by kind. Buttons: All on, Minimal, Reset to start set, Copy state, and saved "views" (named layer combinations).
Keyboard: 1-9 toggle the first nine layers; L shows or hides the panel.
Start state: a setting (comma list of keys).
Logging: every change -> event {t, layer, visible, opacity, reason: panel | shortcut | view | start}. At each trial onset, store the list of visible layers in the trial row so analysis can compare performance with and without a layer.
Performance: merge static geometry per layer (one draw call), use InstancedMesh for repeated objects, update dynamic textures at most once per second.
Debrief: a layer timeline (one row per layer, coloured spans while visible, task events as dots) and performance split by whether a key layer was visible.
```
