# Layer · Debrief screen

```text
Add a debrief layer shown after the run (or after Esc).
1. Summary tiles: the 4-6 numbers that answer the research question, each with a plain label and unit.
2. Charts: one per dependent variable, by condition; RT over time to show fatigue or learning; distributions where skew matters. Draw SVG at real size; label axes with units.
3. Worked calculations: for every derived score show the formula with this session's numbers substituted, step by step.
4. Tables: the trials table (scrollable), session info (device, refresh rate, seed, duration, aborted), the data dictionary.
5. Data quality flags: trials with timeouts, too-fast responses (< 100 ms), focus lost, dropped frames, low frame rate - count them and say whether they were excluded.
6. Export buttons (see export layer) and "Run again" / "Back to settings".
Keep the debrief working with partial data from an aborted run.
```
