# Layer · Mouse kinematics

```text
Add mouse-kinematics recording and analysis.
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
Export a long-format "trajectory" stream (trial, t_ms, x_px, y_px, x_norm, y_norm) and add every measure to the data dictionary with its unit.
```
