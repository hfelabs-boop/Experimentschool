# Tuning · Validate before data collection

```text
Audit this experiment before I collect data. Check and report, then fix what you can:
1. Timing: onset taken at the first frame after drawing? RT from event.timeStamp? any setTimeout used where frame-locked timing is needed? refresh rate stored?
2. Randomisation: seeded? same seed -> identical trial list (prove by printing the first 10 trials for seed 42 twice)? are condition counts balanced?
3. Data: does every trial row have every column? any NaN or undefined? do units match the dictionary? are aborted runs exportable?
4. Edge cases: no response, double press, key held down, tab switched, window resized, very fast autopilot.
5. Run the autopilot twice and compare the summary numbers with the expected values from the simulated participant.
Return a pass/fail table and the corrected file.
```
