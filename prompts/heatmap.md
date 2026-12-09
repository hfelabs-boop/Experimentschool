# Layer · Heatmap

```text
Add a heatmap layer.
1. Grid: bin positions into cells of cell px (default 6). Weight each sample by dwell time = time until the next sample, capped at 300 ms (so a still cursor counts, a fast flick does not). Optionally a click-only mode with weight 1 per click.
2. Render: for every non-empty cell draw a soft radial "brush" (radius setting, default 26 px) on an offscreen canvas with alpha = sqrt(value / max) x 0.35; then colour the alpha channel through a 256-step palette (blue -> cyan -> green -> amber -> red).
3. Draw it over a background that reproduces the stimulus layout (boxes, buttons, map), so the heat is readable.
4. Controls: radius, opacity, normalise per trial or per session, condition filter.
5. Export as PNG and export the raw grid as CSV (col, row, value).
6. In 3D, use the same grid on the ground plane: accumulate where the screen-centre ray or the cursor ray hits the ground, show it as a CanvasTexture on a plane, refresh at most once per second.
Label view-direction heatmaps as a gaze proxy, not eye tracking.
```
