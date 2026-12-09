# Experiment Prompt Lab · מעבדת פרומפטים לניסויים

A teaching repository: **how to prompt an AI to build browser experiments**, shown as a ladder of nine working demos that rise in fidelity — from a reaction-time task to a 3D city built from OpenStreetMap data with a layer panel. Every demo shows the prompt that builds it.

| Level | Demo | What it adds |
|---|---|---|
| L1 | `demos/01-pvt.html` — Psychomotor Vigilance Task | trial timeline, frame-locked onset, reaction time, lapses |
| L1 | `demos/02-nback.html` — N-back | sequence generator (targets, lures), signal-detection scoring (d′, c) |
| L1 | `demos/03-stroop-mouse.html` — Stroop + mouse tracking | full cursor sampling, kinematics (max deviation, AUC, x-flips), dwell heatmap |
| L2 | `demos/04-dual-task.html` — tracking + Detection Response Task | continuous loop, blocks, workload rating, dual-task cost |
| L3 | `demos/05-mental-rotation.html` — Shepard–Metzler (Three.js) | procedural 3D stimuli, rendering style as a setting, regression slope, fps |
| L4 | `demos/06-scene-search.html` — 3D visual search | four fidelity levels, raycast picking, camera path, view-direction heatmap |
| L5 | `demos/07-osm-world.html` — OpenStreetMap world | OSM loading (synthetic / file / live), layer registry + panel, layer timeline |
| L6 | `demos/08-border-lookout.html` — Border lookout (real map) | one trimmed geo data file (`data/border-geo.json`), threat / not-threat classification, signal detection (d′, c), pan/zoom stream, map heatmap |
| L7 | `demos/09-rover-drive.html` — Drivable rover simulator | a finished 3D page (`sims/launcher-rover.html`) embedded unchanged and measured from outside: keys, on-screen buttons, drag, gamepad, driving share per window, workload rating |

## Run
```bash
npx serve .          # then open the printed address
```
Opening `index.html` by double-click may block the shared files; use a local server.

## Deploy (GitHub + Vercel)
Push the folder to a GitHub repo → Vercel → Import → Framework: *Other* → Deploy. No build step.
On a deployed copy, file downloads and the live Overpass map download work. In sandboxed previews, use **Copy** or **Raw data**, and the built-in synthetic town.

## Structure
```
core/expkit.js       shared toolkit: app shell, settings form, presets, session logger,
                     mouse tracker, kinematics, heatmap, charts, debrief, CSV/JSON/PNG export
core/expkit.css      shared look (neutral grey stage)
core/prompts.js      every prompt — single source of truth (site + demos read it)
prompts/*.md         the prompts as markdown — regenerate with: node scripts/export-prompts.mjs
demos/NN-*.html      one experiment per file
sims/launcher-rover.html  finished 3D simulator for demo 09 (not modified)
data/border-geo.json trimmed real map for demo 08 (rebuild: node scripts/build-border-geo.mjs geo.json)
```

## Data format (same in every demo)
- **trials** — one row per trial (CSV)
- **events** — every timestamped action `{t, type, ...}` (CSV)
- **streams** — continuous samples, e.g. `trajectory`, `tracking`, `camera` (one CSV each)
- **JSON** — meta (device, screen, refresh rate, seed), config, data dictionary and all of the above

All times are milliseconds from session start, measured with `performance.now()` / `event.timeStamp`.

## Add a demo
Copy the closest demo, replace `run(ctx)` and `debrief(ctx, el)`, list its `params`, `presets` and `measures`, and add its prompt to `core/prompts.js`.

## Credits
Map data © OpenStreetMap contributors (ODbL) when real data is loaded. The built-in town in demo 7 is synthetic. Demo 8 uses OSM roads/rivers/places and SRTM contours (trimmed); its entities are simulated. Three.js r160 from jsDelivr.
