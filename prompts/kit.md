# Layer · Shared toolkit (ExpKit)

```text
Create a reusable toolkit file core/expkit.js (plain JS, no build, exposes window.ExpKit) that every experiment page in this repo will use. It must provide:
1. App shell: setup screen (participant code, seed, settings form, presets, config JSON copy/paste/download, the build prompt), full-screen stage, Esc to stop, debrief screen. API: ExpKit.app({id, title, level, params, presets, measures, instructions, run(ctx), debrief(ctx, el)}).
2. ctx helpers for run(): S (session), cfg, rng (seeded), stage, wait(ms), waitKey(keys, timeout, since), message(html), rating(question), clear(), add(html), aborted flag, cleanup hook, figures list (canvases to export as PNG).
3. Session: meta (device, screen, refresh rate, seed, timestamps), config snapshot, trials[], events[], streams{} and helpers S.trial(row), S.log(type, data, timeStamp), S.stream(name, row), S.t(ts).
4. Measurement: mouseTracker(el) using getCoalescedEvents with per-trial begin()/end() and a session-wide buffer; kinematics(points, options); timeNormalize(points, 101); heatmap(w, h, cell) with dwell weighting and colour rendering; signal-detection helper; refresh-rate estimate.
5. Debrief helpers: tiles, SVG line/dot chart, HTML bar rows, path plot, table; automatic sections for export, trials table, data dictionary (common columns + the page's measures) and session info.
6. Export: CSV (union of columns, proper quoting), JSON, PNG; download with a fallback toast, Copy, and a raw-data text box.
Also core/expkit.css with a neutral grey stage and light panels. Document every public function in a comment.
```
