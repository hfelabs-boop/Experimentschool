/* Prompt library — single source of truth.
   Used by index.html (the learning site) and by every demo ("Prompt that builds this page").
   scripts/export-prompts.mjs writes each entry to prompts/<key>.md. */
window.LAB_PROMPTS = {

/* ============================== 0. MASTER PROMPT ============================== */
master: `You are a senior research engineer who builds browser-based behavioural experiments for human-factors research. Build the experiment below as ONE self-contained HTML file.

## 1. Research question
[One sentence. Example: "Does a 2-back secondary task slow responses to a primary detection task?"]
- Independent variable(s): [name, levels]
- Dependent variable(s): [RT, accuracy, d', path deviation, workload rating ...]
- Design: [within-subject / between-subject], [N] trials per condition, order [randomised with seed / counterbalanced / fixed]

## 2. Task and trial timeline
Describe exactly what the participant sees and does, step by step, with times in ms:
fixation [500 ms] -> stimulus [until response or 2000 ms] -> blank [ISI 1000 ms] -> feedback [optional, 500 ms].
Responses: [keys / mouse click on areas / drag]. What counts as correct: [...].

## 3. Screens and flow
Setup screen (participant code, random seed, settings) -> instructions -> practice block [n trials, with feedback] -> main blocks -> [rating after each block] -> debrief screen with results and export.
Esc stops the run at any time and opens the debrief with everything recorded so far.

## 4. Technical rules
- One HTML file, plain JavaScript, no build step, no framework. Libraries only from cdn.jsdelivr.net with an exact pinned version.
- All timing with performance.now() / event.timeStamp (never Date.now()). Stimulus onset = the first requestAnimationFrame after the stimulus is drawn.
- Measure and store the screen refresh rate at start.
- Seeded random number generator (mulberry32) so the same seed + settings reproduce the same trial order.
- No alert(), confirm() or prompt(); build dialogs in the page.
- Desktop Chrome first; must not crash on a phone.

## 5. Settings layer (nothing hard-coded)
Every number above is a parameter in ONE settings object with: key, label, unit, type (number/select/bool/text), default, min, max, help text, group.
Generate the settings form from that object. Add 2-4 named presets. Allow URL overrides (?n=3&trials=40). Show the config as JSON with Copy / Paste / Download. Remember the last config in localStorage (wrapped in try/catch).

## 6. Measurement layer
Log into one session object:
- meta: task, version, participant, session id, seed, start/end time, user agent, screen and viewport size, device pixel ratio, refresh rate, aborted yes/no
- trials: one row per trial with condition, stimulus, response, correct, rt_ms and every derived measure
- events: every timestamped action {t, type, ...} - key presses (key, code, repeat), clicks (x, y, target id / area of interest), stimulus on/off, block start/end, window blur/focus, visibility change
- streams: continuous samples, e.g. mouse {t, x, y} at full pointer rate using getCoalescedEvents()
All times in ms from session start. Units in every column name or in the data dictionary.

## 7. Data and export
- Trials CSV, Events CSV, one CSV per stream, full JSON (meta + config + dictionary + all data), data-dictionary CSV (column, unit, meaning).
- File names: [task]_[participant]_[YYYYMMDD-HHMM]_[part].csv
- Also a Copy-to-clipboard button and a "raw data" text box, because some preview frames block downloads.

## 8. Debrief layer
After the run show: summary tiles (the 4-6 numbers that answer the research question), one chart per dependent variable by condition, the trials table, the data dictionary, the session info, and the export buttons. Show how each derived score was calculated with the actual numbers (e.g. d' = z(0.85) - z(0.10) = 1.04 + 1.28 = 2.32).

## 9. Quality checks you must build in
- An "autopilot" button that runs the whole experiment with a simulated participant (fast, random but plausible responses) so the data pipeline can be tested in 30 seconds.
- Handle: no response (timeout), double presses (keep the first), key held down (ignore repeats), window losing focus (log it), resize (log it).
- Never lose data: keep the session in memory and offer export even after an error.

## 10. Output format
Return the complete file. At the top, a comment block listing: what was built, every assumption you made, and how to run it. Comment each section (settings, task, measurement, export, debrief). No placeholder code, no "TODO".`,

/* ============================== LEVEL PROMPTS ============================== */
pvt: `Build a Psychomotor Vigilance Task (PVT) as one HTML file, following the rules of the master prompt (settings layer, session logger, export, debrief, autopilot).

Task: grey screen, small black dot in the centre. After a random wait (uniform, isi_min to isi_max ms) a red millisecond counter starts at 0 and runs. The participant presses Space or taps as fast as possible; the counter freezes and shows their RT for feedback_ms. A press during the wait = "false start" (show "Too early"). The session lasts duration_s seconds.

Settings: duration_s (60; presets 180 brief / 600 classic), isi_min 2000, isi_max 10000, timeout_ms 30000, lapse_ms 500, anticipation_ms 100, feedback_ms 1000, show_counter (bool).

Per trial log: isi_ms, rt_ms, outcome (valid | lapse | false_start | anticipation | timeout), speed = 1000/rt_ms, onset_t.
Debrief: valid responses, median RT, mean speed (1/s), lapses, false starts, mean of fastest 10% and slowest 10%; scatter of RT over session time with a line at the lapse threshold; histogram of RT in 50 ms bins with bins above the lapse threshold in red.
Onset must be the first animation frame showing the counter.`,

nback: `Build an N-back working-memory task as one HTML file, following the master prompt.

Stimuli: consonant letters, one at a time, centre screen, 120 px bold. Each letter is visible stim_ms, then blank isi_ms. Response window = stim_ms + isi_ms from onset; the trial always lasts the full window (constant pace).
Sequence generator: first N letters are warm-up (cannot be targets). Then each position is a target (same letter as N back) with probability target_rate, a lure (same as N-1 or N+1 back, but not N back) with probability lure_rate, otherwise a letter that is neither.
Response modes (setting): "match only" (Space on matches) or "two keys" (J = match, F = no match).

Settings: n 1-4 (default 2), trials 30, target_rate 0.33, lure_rate 0.10, stim_ms 500, isi_ms 2000, mode, feedback (bool), letter set. Presets: 1-back easy, 2-back standard, 3-back hard fast.
Score with signal detection theory: hit, miss, false alarm, correct rejection; hit rate and false-alarm rate with the log-linear correction ((count+0.5)/(total+1)); d' = z(HR) - z(FAR); criterion c = -(z(HR)+z(FAR))/2. Implement the inverse normal function (Acklam).
Debrief: d', c, hit rate, false-alarm rate, lure false alarms, mean hit RT; bar chart of the four outcomes; RT per trial dots coloured by outcome; a "how d' was calculated" box with this session's numbers.
Autopilot: 85% hits, 8% false alarms on non-targets, 30% on lures, RT 420-680 ms, running at 4x speed.`,

stroop: `Build a mouse-tracking Stroop task as one HTML file, following the master prompt. The hand movement is the main data.

Layout (full screen, grey): two response boxes in the top-left and top-right corners (200 x 90 px, colour names in black), a START button bottom-centre. Each trial: participant clicks START -> a colour word appears above START in an ink colour -> participant moves the mouse and clicks the box naming the INK colour. One box = ink colour, the other = a competitor colour; sides random.
Conditions: congruent (word = ink), incongruent (word = competitor), optional neutral (XXXX).
Setting "onset": "on start click" or "after movement starts" (stimulus appears only once the cursor has moved up move_px; makes people decide while moving).

Recording: pointermove with getCoalescedEvents(); keep every sample {t, x, y} from the start click to the response click.
Normalise each trajectory: start = (0,0), box centres at x = +-1, y = -1.5 (screen orientation, y down). Flip x so the chosen box is always on the right.
Per trial compute (correct trials are used in averages):
- rt_ms (onset -> response click), initiation_ms (onset -> first movement beyond 1% of the start-target distance)
- max_deviation: largest perpendicular distance from the straight line start -> ideal end (1,-1.5); positive = toward the other box
- auc: signed area between path and straight line
- x_flips: left/right direction reversals (ignore movements below 2% of the distance)
- path_length, efficiency = straight / path, peak_velocity and its time, mean_velocity, pauses (gaps >= pause_ms between samples)
Stream "trajectory": trial, t_ms from onset, x_px, y_px, x_norm, y_norm.
Debrief: accuracy, Stroop effect in RT and in max deviation (incongruent - congruent), x-flips; plot all trajectories thin + the mean trajectory per condition thick (time-normalised to 101 steps, then averaged); a dwell heatmap of the whole session over a drawing of the layout; bar charts of max deviation and RT by condition. Add "move faster" feedback when initiation_ms > slow_ms.`,

dual: `Build a dual-task workload experiment as one HTML file, following the master prompt.

Primary task - compensatory tracking: a black ring is pushed away from the centre cross by a disturbance = sum of 3-5 sine waves per axis (frequency band low/medium/high, random phases from the seed, amplitude = amp % of screen height). The participant moves the mouse to counteract (ring position = centre + disturbance + gain x mouse displacement since block start). A white target circle of radius target_r marks "on target".
Secondary task - Detection Response Task (DRT, ISO 17488): every drt_min-drt_max ms a red square (visual) or an 880 Hz beep (audio) appears for drt_show ms; participant presses Space; hits = 100-2500 ms.
Blocks: a comma list such as "track,drt,dual", each block_s seconds. After each block a single 0-100 overall workload slider.
Per block row: mode, rms_error_px (sqrt of mean squared distance), time_on_target_pct, drt_signals, drt_hits, drt_hit_rate, drt_mean_rt_ms, workload.
Streams: "tracking" at sample_hz (t, block, ring x/y, disturbance x/y, error) and "drt" (onset, rt, hit). Log false presses.
Debrief: dual-task cost for tracking and for DRT RT = (dual - single) / single x 100, shown as a worked example with the numbers; error-over-time lines per block; bars of RMS error, DRT RT and workload by mode.
Draw with one canvas and requestAnimationFrame; the loop must not allocate objects every frame.`,

rotation: `Build a Shepard-Metzler mental rotation task with Three.js (r160 from cdn.jsdelivr.net via an import map) as one HTML file, following the master prompt.

Figures: 10-11 unit cubes in four straight arms, each arm on a different axis than the previous one, random direction, no overlaps. Reject figures that are mirror-symmetric (check: the mirror image must not equal any of the 24 rotations of the original). Centre each figure on its mean.
Trial: left figure in a random base orientation (tilt 15-40 deg, random yaw); right figure = the same figure (or its mirror, built from mirrored coordinates, not negative scale) rotated by angle_deg about the vertical axis (depth rotation) or the viewing axis (picture-plane rotation). F = same, J = mirror, plus on-screen buttons.
Design: angles list (default 0,40,80,120,160) x axes (picture, depth, both) x pair (same, mirror) x repetitions, shuffled with the seed.

Visual fidelity is a set of settings, not code changes: rendering (flat colour / Lambert lighting / lighting + shadows / outline only), black cube edges on/off, perspective vs orthographic camera, field of view.
Optional exploration mode: dragging rotates the left figure; log every drag step to a "manipulation" stream and the total degrees per trial.
Log per trial: angle_deg, axis, pair, response, correct, rt_ms, drag_deg, measured fps.
Debrief: accuracy, least-squares slope (ms per degree) and intercept over correct "same" trials, rotation speed = 1000 / slope in degrees per second, shown step by step; RT vs angle chart, one line per axis, with single trials as faint dots; mean frame rate.`,

scene: `Build a 3D visual search scene with Three.js (r160, import map, OrbitControls) as one HTML file, following the master prompt.

World: 120 x 120 m ground. Each trial ("layout") scatters targets (red barrels) and distractors with a minimum spacing of 2.2 m, using the seed. Distractor similarity setting: low (crates, rocks, trees, yellow cones), medium (+ blue and green barrels), high (orange barrels, red crates, dark red barrels).
Task: click every red barrel. A click (pointer moved < 6 px between down and up) is raycast; target = found (turns green), other object = error. Trial ends when all targets are found or after time_limit_s.

Four fidelity levels as a setting, plus "cycle through all levels" (layout 1 = L0, 2 = L1 ...):
- L0 blocks: every object a box, MeshBasicMaterial, flat grey background, no lights
- L1 shapes + light: real primitives (cylinders, cones, icosahedrons, trees), Lambert, hemisphere + sun
- L2 shadows + fog + sky: Standard material, shadow maps, fog, sky colour, antialiasing
- L3 textures + grass: canvas-generated textures (ground noise, crate planks, striped target), InstancedMesh grass (count is a setting), pixel ratio up to 2
Measures per layout: found, first_target_ms, completion_ms, errors, camera_path_m, mean fps and worst 1-second fps.
Streams: camera at cam_hz (camera x/y/z, orbit target, and view_x/view_z = where the screen centre ray hits the ground - a view-direction "gaze proxy", clearly labelled as not real eye tracking); click (type, id, target, world x/z).
Accumulate a dwell-weighted top-down heatmap of view_x/view_z. Debrief: tiles, search time and fps by fidelity, a top-down map per layout (objects, camera path, clicks, heat) with a layout selector and PNG export. Dispose geometries and renderer between layouts.`,

osm: `Build a layered 3D city monitoring simulation with Three.js (r160, import map, MapControls, BufferGeometryUtils) from OpenStreetMap data, as one HTML file, following the master prompt.

Data sources (setting): (1) a built-in synthetic town generated in real Overpass JSON format (nodes with lat/lon, ways with node refs and tags: highway, building + building:levels, leisure=park, natural=water, amenity POIs) so the page works offline; (2) a user-chosen OSM JSON file (overpass-turbo export); (3) live Overpass API query for a bbox (POST to overpass-api.de; show a clear message and fall back to (1) when blocked).
Parser: project lat/lon to local metres around the data centre (x = dLon x cos(lat0) x 111320, z = -dLat x 110540). Buildings: closed ways with building=*, height = height tag, else levels x 3.2 m, else a stable pseudo-random value. Roads: highway=* polylines with width by class. Green and water polygons. POI nodes.
Geometry: one merged extruded mesh for all buildings (vertex colours by height / type / uniform), one merged ribbon mesh for roads, merged flat meshes for green and water, POI pillars, text sprites for names.

Layers (each a THREE.Group in a registry {key, label, colour, object, opacity}): buildings, roads, green, water, points of interest, labels, 100 m grid, vehicles, sensor coverage (range disk on the tallest roof), live cursor heatmap (canvas texture on the ground, refreshed each second).
Layer panel (top-right): checkbox, colour swatch, name, opacity slider per layer; "All on", "Minimal", "Copy state". The start set is a setting. Log every change as an event {layer, visible, opacity, why}.
Monitoring task: vehicles drive along roads (bounce at road ends). Every sus_min-sus_max s a random neutral vehicle turns red; clicking it = hit (RT from the first red frame), after sus_timeout s = miss; clicking a non-red vehicle = false click. Vehicles inside the sensor range get a ring when the sensor layer is on.
Trial row per suspect: outcome, rt_ms, sensor_visible, in_range, layers_on, cam_height_m, x, z. Camera stream at 5 Hz.
Debrief: hits/total, mean detection time, wrong clicks, number of layer changes; a layer timeline (one row per layer, visible spans coloured, suspect events as dots); detection time with the sensor layer on vs off; a top-down map with footprints, roads, cursor heat, events and the sensor circle. Attribute "© OpenStreetMap contributors" whenever real data is used.`,

border: `Build an observation-post classification task on a real map, as one HTML file (2D canvas, no 3D, no libraries), following the master prompt and using core/expkit.js.

Data module (structured, loaded once from data/border-geo.json): {meta {lat0, lon0, scale, extent}, border [x,y,...], rivers, roads [[class, coords]], contours [[level, coords]], places [[name, rank, x, y]]}. Coordinates are integers in units of 10 m, east/south of (lat0, lon0). Build it from the full source file with a script (scripts/build-border-geo.mjs): keep the border, rivers, places, main roads and 100 m contours; drop elevation grids and images. Never embed the data in the HTML.
Geography helpers (one section, pure functions): project(lat, lon) to metres; inPoly (which side of the border a point is on, via a polygon of the far country); nearestOn(point, polyline) returning distance, nearest point and unit tangent; per-segment unit normals oriented to the far side.
Map: pan by dragging, zoom with the wheel around the cursor (metres per pixel between 8 and 120). Draw the static map (contours, rivers, roads by class, border in bright yellow, place names) into a cached canvas that is redrawn only when the view changes; draw the entities on top every frame. Cull by bounding box and thin the layers when zoomed out.
Entities: markers appear near the border (inside the current view, or anywhere in the sector - a setting). Groups: person (circle), vehicle (square), animal (triangle), with a mix in percent and real speeds multiplied by a setting. Each has a hidden ground truth is_threat drawn from a base rate (setting). Behaviour is probabilistic evidence: threats mostly approach the border, safe markers mostly run parallel, away or wander. Persons show a visible cue (looking around / carrying an object) in 80% of threats and 15% of safe ones. Animals can be set to never be threats.
Task: click a marker to select it (a card shows type, distance to the border and side, heading relative to the border, cue), then decide Threat (key 1) or Not a threat (key 2). N jumps to the oldest waiting marker. A marker not answered within decision_s becomes a timeout. Optional feedback ring (green correct, red wrong).
Settings (all in one parameter list with units and help): session length, decision time, sector (west / centre / east / all), spawn mode, gap min/max, max active, distance, side, group percentages, threat base rate, animals safe, cues on/off, speed multiplier, four map layers on/off. Presets: default, rare threats (5%), busy and fast, map stripped bare, search anywhere.
Trial row per marker: entity, group, behaviour, is_threat, cue, response, outcome (hit / miss / false_alarm / correct_rejection / open_at_end), correct, rt_ms (first drawn frame to decision), select_ms, onset_t, dist_border_m, side, crossed, x_m, y_m, view_mpp, timeout. Events: appear, select, jump, decide, click_empty. Stream: view (t, centre x/y, metres per pixel) at 5 Hz. Cursor heat in map coordinates weighted by dwell time.
Autopilot: classifies waiting markers after 1.5-4 s with 80% accuracy.
Debrief: tiles (classified, hits/threats, false alarms, d-prime, criterion c, mean decision time, timeouts, border crossings); bars of decision time by group, by cue and by behaviour; a map with the heat and every decision as a coloured dot (PNG export). Exclude open_at_end from d-prime and say that timeouts count as miss / correct rejection.
Rules: the data file is the only place geography lives; the entity model, the task and the debrief are separate sections; no data or coordinates are hard-coded in the task logic.`,

rover: `I already have a finished, large HTML simulator (sims/launcher-rover.html, a drivable 3D rover with cameras, a drone, a ROS panel and gamepad support). Do not edit it. Build demos/09-rover-drive.html that wraps it as an experiment, following the master prompt and using core/expkit.js.

Wrapper: setup screen (settings: session length, summary window length, workload rating on/off, a goal shown before start), then a full-stage same-origin iframe with allow="fullscreen; gamepad", an End session button and a countdown. If the frame cannot be read (opened from a file), show a message and stop.
Measure from outside only, by attaching listeners to the iframe window and document: keydown / keyup (key, group: drive | launcher tray | drone | camera angle | camera view | reset | other; ignore auto-repeat), pointerdown on buttons and tabs (log the element id and text as a ui event), drag distance, wheel steps, blur, and a 10 Hz gamepad stream (4 axes) via navigator.getGamepads(). Be explicit in the instructions about what cannot be measured (the rover position inside the page).
Trial row per time window: window, t_start, t_end, drive_frac (share of the window with a drive key or stick held), drive_keys_ms, ui_clicks, shortcut_keys, drag_px, wheel, pad_active_frac. Meta: first_input_ms, ui_buttons_used, workload_rating (0-100, asked after the run).
Debrief: tiles (session length, time driving %, time to first input, button presses, different buttons used, shortcut keys, drag, workload, gamepad used); a line chart of driving share per window; bars of the most used on-screen buttons and keys.
Rules: the original file stays byte-identical; the wrapper is the only new code; document the limits of outside measurement and how to get more (add a small postMessage hook to the simulator if position or collisions are needed).`,

/* ============================== LIBRARY: LAYER-BY-LAYER PROMPTS ============================== */
kit: `Create a reusable toolkit file core/expkit.js (plain JS, no build, exposes window.ExpKit) that every experiment page in this repo will use. It must provide:
1. App shell: setup screen (participant code, seed, settings form, presets, config JSON copy/paste/download, the build prompt), full-screen stage, Esc to stop, debrief screen. API: ExpKit.app({id, title, level, params, presets, measures, instructions, run(ctx), debrief(ctx, el)}).
2. ctx helpers for run(): S (session), cfg, rng (seeded), stage, wait(ms), waitKey(keys, timeout, since), message(html), rating(question), clear(), add(html), aborted flag, cleanup hook, figures list (canvases to export as PNG).
3. Session: meta (device, screen, refresh rate, seed, timestamps), config snapshot, trials[], events[], streams{} and helpers S.trial(row), S.log(type, data, timeStamp), S.stream(name, row), S.t(ts).
4. Measurement: mouseTracker(el) using getCoalescedEvents with per-trial begin()/end() and a session-wide buffer; kinematics(points, options); timeNormalize(points, 101); heatmap(w, h, cell) with dwell weighting and colour rendering; signal-detection helper; refresh-rate estimate.
5. Debrief helpers: tiles, SVG line/dot chart, HTML bar rows, path plot, table; automatic sections for export, trials table, data dictionary (common columns + the page's measures) and session info.
6. Export: CSV (union of columns, proper quoting), JSON, PNG; download with a fallback toast, Copy, and a raw-data text box.
Also core/expkit.css with a neutral grey stage and light panels. Document every public function in a comment.`,

config: `Add a settings layer to this experiment. Do not change the task logic.
1. Move every hard-coded number, timing, count, colour, key and text that a researcher might vary into ONE params array. Each entry: {key, label, unit, type: number|select|bool|text, default, min, max, step, options, help, group}.
2. Generate the settings form from that array, grouped by group, with units shown next to labels and help text under the field.
3. Add presets: { "Name": {key: value, ...} } shown in a dropdown; choosing one fills the form; any manual edit sets the dropdown back to blank.
4. Show the current config as JSON with Copy, Paste-and-apply (validate, show an error if invalid) and Download.
5. Read URL overrides (?key=value) and the last-used config from localStorage (try/catch; must work when storage is blocked).
6. Save the full config into the session data so every export carries the exact settings used.
7. List which settings change the experimental design (and should not be changed mid-study) and which are only cosmetic.`,

measure: `Add a measurement layer to this page. Do not change what the participant sees.
Record, with times from performance.now()/event.timeStamp in ms since session start:
- Keyboard: every keydown {t, key, code, repeat}; responses use the first valid press only.
- Clicks/taps: {t, x, y, button, target id, area-of-interest name from data-aoi}.
- Stimulus events: on (first animation frame after drawing), off, feedback on/off.
- Context: window blur/focus, document visibilitychange, resize, fullscreen change - these explain outliers.
- Frame timing: estimate refresh rate at start; count frames longer than 1.5x the median interval (dropped frames) per trial.
Per-trial derived measures: rt_ms, correct, and any task-specific scores. Write a data dictionary entry (name, unit, meaning) for every new column.
Never compute from Date.now(); never round raw timestamps below 0.01 ms; keep raw data and derived data separate.`,

mouse: `Add mouse-kinematics recording and analysis.
Sampling: listen to pointermove on the stage; for each event use event.getCoalescedEvents() when available, store {t: e.timeStamp, x, y} relative to the stage. Start a per-trial buffer at the trial's start action and close it at the response. Also keep a session-wide buffer (cap at 250,000 samples).
Normalise each trajectory to a standard space (start = (0,0), targets at x = +-1, y = -1.5) and flip x so the chosen target is always on the same side.
Compute per trial:
- initiation_ms: onset -> first sample farther than 1% of the start-target distance
- movement_ms, path_length, straight_length, efficiency = straight / path
- max_deviation: signed largest perpendicular distance from the straight start -> target line (positive toward the non-chosen option)
- auc: signed area between the path and that line (trapezoid sum along the line)
- peak_velocity, time of peak velocity, mean_velocity
- x_flips: reversals of horizontal direction, counting only accumulated moves above 2% of the distance
- pauses: gaps between samples >= pause_ms (the cursor stood still)
Time-normalise every trajectory to 101 equal time steps (linear interpolation) so trials can be averaged per condition.
Export a long-format "trajectory" stream (trial, t_ms, x_px, y_px, x_norm, y_norm) and add every measure to the data dictionary with its unit.`,

heatmap: `Add a heatmap layer.
1. Grid: bin positions into cells of cell px (default 6). Weight each sample by dwell time = time until the next sample, capped at 300 ms (so a still cursor counts, a fast flick does not). Optionally a click-only mode with weight 1 per click.
2. Render: for every non-empty cell draw a soft radial "brush" (radius setting, default 26 px) on an offscreen canvas with alpha = sqrt(value / max) x 0.35; then colour the alpha channel through a 256-step palette (blue -> cyan -> green -> amber -> red).
3. Draw it over a background that reproduces the stimulus layout (boxes, buttons, map), so the heat is readable.
4. Controls: radius, opacity, normalise per trial or per session, condition filter.
5. Export as PNG and export the raw grid as CSV (col, row, value).
6. In 3D, use the same grid on the ground plane: accumulate where the screen-centre ray or the cursor ray hits the ground, show it as a CanvasTexture on a plane, refresh at most once per second.
Label view-direction heatmaps as a gaze proxy, not eye tracking.`,

export: `Add a data and export layer.
Data model (one session object): meta, config, dictionary, trials (one row per trial), events (every timestamped action), streams (named continuous samples).
Buttons: Trials CSV, Events CSV, one CSV per stream, Full JSON, Dictionary CSV, PNG per figure, Copy JSON.
CSV rules: header = union of all keys, quote values containing comma, quote or newline, objects as JSON strings, empty cell for null.
File names: [task]_[participant]_[YYYYMMDD-HHMM]_[part].[ext].
Downloads: create a Blob and an <a download>; if the page runs inside a sandboxed preview where downloads are blocked, show a short message and offer Copy plus a read-only "raw data" text box.
Safety: auto-save the session to localStorage after every trial (try/catch), offer "recover last session" on the setup screen, and never clear data until the participant code changes.
Add a data dictionary table: column, unit, meaning - for every column that can appear.`,

debrief: `Add a debrief layer shown after the run (or after Esc).
1. Summary tiles: the 4-6 numbers that answer the research question, each with a plain label and unit.
2. Charts: one per dependent variable, by condition; RT over time to show fatigue or learning; distributions where skew matters. Draw SVG at real size; label axes with units.
3. Worked calculations: for every derived score show the formula with this session's numbers substituted, step by step.
4. Tables: the trials table (scrollable), session info (device, refresh rate, seed, duration, aborted), the data dictionary.
5. Data quality flags: trials with timeouts, too-fast responses (< 100 ms), focus lost, dropped frames, low frame rate - count them and say whether they were excluded.
6. Export buttons (see export layer) and "Run again" / "Back to settings".
Keep the debrief working with partial data from an aborted run.`,

layers: `Build a layer interface for this simulation.
Architecture: a layer registry - each layer {key, label, colour, kind: base | data | decision-aid | measurement | interface, object (THREE.Group or DOM element), visible, opacity, order}. Nothing in the app toggles visibility directly; everything goes through setLayer(key, {visible, opacity}, reason).
Panel (docked top-right, collapsible): per layer a checkbox, colour swatch, name, opacity slider, and an info icon with a one-line description; group headers by kind. Buttons: All on, Minimal, Reset to start set, Copy state, and saved "views" (named layer combinations).
Keyboard: 1-9 toggle the first nine layers; L shows or hides the panel.
Start state: a setting (comma list of keys).
Logging: every change -> event {t, layer, visible, opacity, reason: panel | shortcut | view | start}. At each trial onset, store the list of visible layers in the trial row so analysis can compare performance with and without a layer.
Performance: merge static geometry per layer (one draw call), use InstancedMesh for repeated objects, update dynamic textures at most once per second.
Debrief: a layer timeline (one row per layer, coloured spans while visible, task events as dots) and performance split by whether a key layer was visible.`,

fidelity: `Add a visual fidelity ladder to this 3D scene without changing the task.
Define fidelity levels as data, not branches scattered in the code: {name, renderer: {antialias, pixelRatio, shadows}, materials: basic | lambert | standard, geometry: boxes | primitives | detailed, environment: {fog, sky, lights}, extras: {textures, instanced vegetation count}}.
- L0: boxes, flat colours, no lights - pure layout
- L1: real shapes, simple lighting
- L2: shadows, fog, sky, antialiasing
- L3: procedural textures, vegetation, higher pixel ratio
Let the researcher pick a level per block or "cycle", log it in every trial row, and measure the cost: mean fps and worst 1-second fps per trial, draw calls (renderer.info.render.calls) and triangles.
Dispose geometries, materials, textures and the renderer when a level is replaced.`,

tweak: `Change only the following, keep everything else exactly as it is (task, timing, data format, layout):
[describe the change in one or two sentences]
Before editing: list the functions and lines you will touch. After editing: return the full updated file, then a short list of what changed and anything that could affect data comparability with earlier runs (if a data column changed, bump the task version number).`,

bugfix: `This page has a problem: [what you did] -> [what you expected] -> [what happened]. Browser console shows: [paste error].
1. Explain the cause in two sentences.
2. Fix it with the smallest change.
3. Add a guard so the same class of problem cannot lose data again (e.g. try/catch around the debrief, check for empty arrays).
4. Return the full file.`,

validate: `Audit this experiment before I collect data. Check and report, then fix what you can:
1. Timing: onset taken at the first frame after drawing? RT from event.timeStamp? any setTimeout used where frame-locked timing is needed? refresh rate stored?
2. Randomisation: seeded? same seed -> identical trial list (prove by printing the first 10 trials for seed 42 twice)? are condition counts balanced?
3. Data: does every trial row have every column? any NaN or undefined? do units match the dictionary? are aborted runs exportable?
4. Edge cases: no response, double press, key held down, tab switched, window resized, very fast autopilot.
5. Run the autopilot twice and compare the summary numbers with the expected values from the simulated participant.
Return a pass/fail table and the corrected file.`,

repo: `Organise these experiments as a teaching repository that can be deployed as a static site (GitHub + Vercel, no build):
/index.html             landing page: the fidelity ladder, links to each demo, the prompt library
/core/expkit.js, .css   shared toolkit (shell, settings, logging, measurement, export, debrief)
/core/prompts.js        every prompt as data - single source of truth
/demos/NN-name.html     one experiment per file, ordered by fidelity, each showing its own prompt
/prompts/*.md           prompts exported as markdown (generated by scripts/export-prompts.mjs)
/data/                  example exported data
README.md               how to run locally (npx serve .), how to add a new demo, how to cite OSM data
Rules: every demo uses the same session/data format; every demo has presets, autopilot where possible, and a debrief; versions are pinned; no secrets in the repo.`
};
