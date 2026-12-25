# Páka

A workout log for iPhone, used instead of Hevy. On top of logging it has a Learning tab with muscle leverage and exercises Hevy does not know (Keenan flaps, Toosa curl, TNF press).

**Run on a computer:** `node test/serve.mjs` and open `http://localhost:5180`.
**On an iPhone:** open https://kulamartin-source.github.io/sbl/ in Safari, then Share and Add to Home Screen. Import from Hevy only inside the app on the Home Screen, its storage is separate from Safari.

All data stays on the phone (IndexedDB). Backup and restore are in Progress.

## What it does
- **Workout:** routines, sets with RIR, last weights filled in, warm-up sets, rest timer with sound. The timer cannot beep on a locked phone, a web app needs a server for that.
- **Learning:** 20 muscles by fibre group, 165 exercises with grip and setup, leverage charts, a verdict and what in it is measured and what is an estimate.
- **Progress:** weekly sets per fibre group (direct 1, indirect 0.5), estimated one rep max, Hevy import, backup.

## Files
- `js/levers.js` measured leverage and what is computed from it, `js/muscles.js` muscle pages and sources, `js/exercises.js` exercise library, `js/draw.js` drawings
- `js/hevy.js` CSV import, `js/stats.js` volume and one rep max, `js/store.js` storage
- `js/v-train.js`, `js/v-learn.js`, `js/v-progress.js` screens, `js/ui.js` dialogs and search, `js/app.js` routing
- Tests: `node --test test/`
- Deployment: `node test/stamp.mjs`, commit and push to `main`, GitHub Pages does the rest. Stamp writes the version and file list into `sw.js`, without it the phone does not fetch the new version.
