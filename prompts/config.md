# Layer · Settings and presets

```text
Add a settings layer to this experiment. Do not change the task logic.
1. Move every hard-coded number, timing, count, colour, key and text that a researcher might vary into ONE params array. Each entry: {key, label, unit, type: number|select|bool|text, default, min, max, step, options, help, group}.
2. Generate the settings form from that array, grouped by group, with units shown next to labels and help text under the field.
3. Add presets: { "Name": {key: value, ...} } shown in a dropdown; choosing one fills the form; any manual edit sets the dropdown back to blank.
4. Show the current config as JSON with Copy, Paste-and-apply (validate, show an error if invalid) and Download.
5. Read URL overrides (?key=value) and the last-used config from localStorage (try/catch; must work when storage is blocked).
6. Save the full config into the session data so every export carries the exact settings used.
7. List which settings change the experimental design (and should not be changed mid-study) and which are only cosmetic.
```
