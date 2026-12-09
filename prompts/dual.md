# L2 · Dual task: tracking + detection response task

```text
Build a dual-task workload experiment as one HTML file, following the master prompt.

Primary task - compensatory tracking: a black ring is pushed away from the centre cross by a disturbance = sum of 3-5 sine waves per axis (frequency band low/medium/high, random phases from the seed, amplitude = amp % of screen height). The participant moves the mouse to counteract (ring position = centre + disturbance + gain x mouse displacement since block start). A white target circle of radius target_r marks "on target".
Secondary task - Detection Response Task (DRT, ISO 17488): every drt_min-drt_max ms a red square (visual) or an 880 Hz beep (audio) appears for drt_show ms; participant presses Space; hits = 100-2500 ms.
Blocks: a comma list such as "track,drt,dual", each block_s seconds. After each block a single 0-100 overall workload slider.
Per block row: mode, rms_error_px (sqrt of mean squared distance), time_on_target_pct, drt_signals, drt_hits, drt_hit_rate, drt_mean_rt_ms, workload.
Streams: "tracking" at sample_hz (t, block, ring x/y, disturbance x/y, error) and "drt" (onset, rt, hit). Log false presses.
Debrief: dual-task cost for tracking and for DRT RT = (dual - single) / single x 100, shown as a worked example with the numbers; error-over-time lines per block; bars of RMS error, DRT RT and workload by mode.
Draw with one canvas and requestAnimationFrame; the loop must not allocate objects every frame.
```
