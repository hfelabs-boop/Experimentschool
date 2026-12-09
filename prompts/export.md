# Layer · Data and export

```text
Add a data and export layer.
Data model (one session object): meta, config, dictionary, trials (one row per trial), events (every timestamped action), streams (named continuous samples).
Buttons: Trials CSV, Events CSV, one CSV per stream, Full JSON, Dictionary CSV, PNG per figure, Copy JSON.
CSV rules: header = union of all keys, quote values containing comma, quote or newline, objects as JSON strings, empty cell for null.
File names: [task]_[participant]_[YYYYMMDD-HHMM]_[part].[ext].
Downloads: create a Blob and an <a download>; if the page runs inside a sandboxed preview where downloads are blocked, show a short message and offer Copy plus a read-only "raw data" text box.
Safety: auto-save the session to localStorage after every trial (try/catch), offer "recover last session" on the setup screen, and never clear data until the participant code changes.
Add a data dictionary table: column, unit, meaning - for every column that can appear.
```
