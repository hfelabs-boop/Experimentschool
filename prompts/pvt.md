# L1 · PVT (psychomotor vigilance)

```text
Build a Psychomotor Vigilance Task (PVT) as one HTML file, following the rules of the master prompt (settings layer, session logger, export, debrief, autopilot).

Task: grey screen, small black dot in the centre. After a random wait (uniform, isi_min to isi_max ms) a red millisecond counter starts at 0 and runs. The participant presses Space or taps as fast as possible; the counter freezes and shows their RT for feedback_ms. A press during the wait = "false start" (show "Too early"). The session lasts duration_s seconds.

Settings: duration_s (60; presets 180 brief / 600 classic), isi_min 2000, isi_max 10000, timeout_ms 30000, lapse_ms 500, anticipation_ms 100, feedback_ms 1000, show_counter (bool).

Per trial log: isi_ms, rt_ms, outcome (valid | lapse | false_start | anticipation | timeout), speed = 1000/rt_ms, onset_t.
Debrief: valid responses, median RT, mean speed (1/s), lapses, false starts, mean of fastest 10% and slowest 10%; scatter of RT over session time with a line at the lapse threshold; histogram of RT in 50 ms bins with bins above the lapse threshold in red.
Onset must be the first animation frame showing the counter.
```
