# L1 · Stroop with mouse tracking

```text
Build a mouse-tracking Stroop task as one HTML file, following the master prompt. The hand movement is the main data.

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
Debrief: accuracy, Stroop effect in RT and in max deviation (incongruent - congruent), x-flips; plot all trajectories thin + the mean trajectory per condition thick (time-normalised to 101 steps, then averaged); a dwell heatmap of the whole session over a drawing of the layout; bar charts of max deviation and RT by condition. Add "move faster" feedback when initiation_ms > slow_ms.
```
