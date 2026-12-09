# Layer · Behaviour measurement

```text
Add a measurement layer to this page. Do not change what the participant sees.
Record, with times from performance.now()/event.timeStamp in ms since session start:
- Keyboard: every keydown {t, key, code, repeat}; responses use the first valid press only.
- Clicks/taps: {t, x, y, button, target id, area-of-interest name from data-aoi}.
- Stimulus events: on (first animation frame after drawing), off, feedback on/off.
- Context: window blur/focus, document visibilitychange, resize, fullscreen change - these explain outliers.
- Frame timing: estimate refresh rate at start; count frames longer than 1.5x the median interval (dropped frames) per trial.
Per-trial derived measures: rt_ms, correct, and any task-specific scores. Write a data dictionary entry (name, unit, meaning) for every new column.
Never compute from Date.now(); never round raw timestamps below 0.01 ms; keep raw data and derived data separate.
```
