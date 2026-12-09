# L7 · Embed a finished simulator and measure it from outside

```text
I already have a finished, large HTML simulator (sims/launcher-rover.html, a drivable 3D rover with cameras, a drone, a ROS panel and gamepad support). Do not edit it. Build demos/09-rover-drive.html that wraps it as an experiment, following the master prompt and using core/expkit.js.

Wrapper: setup screen (settings: session length, summary window length, workload rating on/off, a goal shown before start), then a full-stage same-origin iframe with allow="fullscreen; gamepad", an End session button and a countdown. If the frame cannot be read (opened from a file), show a message and stop.
Measure from outside only, by attaching listeners to the iframe window and document: keydown / keyup (key, group: drive | launcher tray | drone | camera angle | camera view | reset | other; ignore auto-repeat), pointerdown on buttons and tabs (log the element id and text as a ui event), drag distance, wheel steps, blur, and a 10 Hz gamepad stream (4 axes) via navigator.getGamepads(). Be explicit in the instructions about what cannot be measured (the rover position inside the page).
Trial row per time window: window, t_start, t_end, drive_frac (share of the window with a drive key or stick held), drive_keys_ms, ui_clicks, shortcut_keys, drag_px, wheel, pad_active_frac. Meta: first_input_ms, ui_buttons_used, workload_rating (0-100, asked after the run).
Debrief: tiles (session length, time driving %, time to first input, button presses, different buttons used, shortcut keys, drag, workload, gamepad used); a line chart of driving share per window; bars of the most used on-screen buttons and keys.
Rules: the original file stays byte-identical; the wrapper is the only new code; document the limits of outside measurement and how to get more (add a small postMessage hook to the simulator if position or collisions are needed).
```
