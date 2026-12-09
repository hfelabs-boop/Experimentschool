# L1 · N-back working memory

```text
Build an N-back working-memory task as one HTML file, following the master prompt.

Stimuli: consonant letters, one at a time, centre screen, 120 px bold. Each letter is visible stim_ms, then blank isi_ms. Response window = stim_ms + isi_ms from onset; the trial always lasts the full window (constant pace).
Sequence generator: first N letters are warm-up (cannot be targets). Then each position is a target (same letter as N back) with probability target_rate, a lure (same as N-1 or N+1 back, but not N back) with probability lure_rate, otherwise a letter that is neither.
Response modes (setting): "match only" (Space on matches) or "two keys" (J = match, F = no match).

Settings: n 1-4 (default 2), trials 30, target_rate 0.33, lure_rate 0.10, stim_ms 500, isi_ms 2000, mode, feedback (bool), letter set. Presets: 1-back easy, 2-back standard, 3-back hard fast.
Score with signal detection theory: hit, miss, false alarm, correct rejection; hit rate and false-alarm rate with the log-linear correction ((count+0.5)/(total+1)); d' = z(HR) - z(FAR); criterion c = -(z(HR)+z(FAR))/2. Implement the inverse normal function (Acklam).
Debrief: d', c, hit rate, false-alarm rate, lure false alarms, mean hit RT; bar chart of the four outcomes; RT per trial dots coloured by outcome; a "how d' was calculated" box with this session's numbers.
Autopilot: 85% hits, 8% false alarms on non-targets, 30% on lures, RT 420-680 ms, running at 4x speed.
```
