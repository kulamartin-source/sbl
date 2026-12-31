# SBL

A workout log for iPhone, used instead of Hevy. On top of logging it has a Learning tab with muscle leverage and exercises Hevy does not know (Keenan flaps, Toosa curl, TNF press).

**Run on a computer:** `node test/serve.mjs` and open `http://localhost:5180`.
**On an iPhone:** open https://kulamartin-source.github.io/sbl/ in Safari, then Share and Add to Home Screen. Import from Hevy only inside the app on the Home Screen, its storage is separate from Safari. iOS reads the name, icon and status bar only when the app is added, and every added copy has its own data: to get a new icon, save a backup, add the app again, restore the backup there and only then delete the old copy.

All data stays on the phone (IndexedDB). Backup and restore are in Settings.

## What it does
- **Plan builder:** pick 2 to 7 days a week and get splits that train every muscle 2 to 3.5 times, tick and order your muscles, choose from up to three exercises for each movement and save the result as routines. Sets and effort follow the frequency and can be changed.
- **Workout:** routines, sets with RIR or RPE, for one arm or leg at a time also left and right on their own, last weights filled in, warm-up, drop and failure sets, warm-up and plate calculator, supersets, planned sets per muscle for a routine or a whole week, rest time and rep goal per exercise (automatic: one rep more than the best with that weight, or a range with a hint when to add weight), notes, new records announced right away, rest timer with sound. The timer cannot beep on a locked phone, a web app needs a server for that.
- **Learning:** 19 muscles by fibre group, 174 exercises with an animation, some of them split by which part of the movement or which torso angle you train, a body to tap: it zooms in on that part and names its muscles, with the deeper ones uncovered on one side, grip, setup, records and full history, leverage charts, a verdict and what in it is measured and what is an estimate.
- **Know-how**, a part of Learning: planes of motion on a 3D figure that turns under a finger, cable setup with a pulley you can move to see where the rep gets hardest, which part of a movement belongs to which muscle and muscles over two joints. Every page ends with a verdict, sources and what in it is measured.
- **Progress:** duration, volume, reps and sets per week, calendar with streaks, weekly sets per fibre group on a body map (direct 1, indirect 0.5), estimated one rep max, body measurements, a year in review.
- **Settings:** RIR or RPE, automatic rep goal, backup with a reminder, offline animations, Hevy import.
- **Exercises from Hevy:** after an import you see two columns, the Hevy name on the left and the SBL exercise on the right. Names SBL does not know come first with the right side empty. Tapping the right side picks or changes the exercise in all workouts, tapping the left side opens the workouts, where a change can cover only some of them (between two dates or single ones). Every change has undo. Importing again only adds new workouts and keeps these changes.

## Files
- `js/levers.js` measured leverage and what is computed from it, `js/muscles.js` muscle pages and sources, `js/exercises.js` exercise library, `js/draw.js` drawings
- `js/knowhow.js` know-how topics, their sources and the cable geometry, `js/v-know.js` their pages, `js/turn.js` the 3D figure in WebGL
- `js/hevy.js` CSV import and moving sets from one exercise to another (every imported exercise keeps its Hevy name in `hevy`), `js/v-hevy.js` its screens, `js/stats.js` volume and one rep max, `js/store.js` storage
- `js/builder.js` splits, choice and order of exercises, sets and effort
- `js/v-build.js`, `js/v-train.js`, `js/v-learn.js`, `js/v-progress.js`, `js/v-stats.js` screens, `js/anim.js` animation player, `js/ui.js` dialogs and search, `js/app.js` routing
- `anim/` exercise animations, `js/media.js` their index, `figure/` scripts that make them
- `DESIGN.md` the rules the look follows, read it before changing `css/app.css`
- Tests: `node --test "test/*.test.mjs"` (not the whole folder: `serve.mjs` is a server and never ends)
- Deployment: `node test/stamp.mjs`, commit and push to `main`, GitHub Pages does the rest. Stamp writes the version and file list into `sw.js`, without it the phone does not fetch the new version.
- The app used to be called Páka. The database `paka`, the caches `paka-…` and the mark `app: 'paka'` in backups keep that name on purpose: renaming them would cut people off from their saved workouts and backups.

## Animations
Every exercise has a strip of 16 frames in `anim/`, rendered in Blender from the Z-Anatomy model. **These pictures and the 3D figure are CC BY-SA 4.0**, credits are in [anim/LICENSE.md](anim/LICENSE.md). The full model and the working files stay out of the repository in `figure/work/`.

- `figure/build.py` turns the model into a figure (`body.py`, `skin.py`, `bones.py`, `weights.py`), `rig.py` bends it, `kit.py` builds the equipment
- `figure/moves_1.py` to `moves_5.py` hold the poses, one entry per exercise
- The red and pink come from `p` and `s` in `js/exercises.js`. After a change there or a new exercise, refresh `figure/work/targets.json` before rendering: `node -e "import('./js/exercises.js').then(({ EXERCISES: E }) => require('fs').writeFileSync('figure/work/targets.json', JSON.stringify(Object.fromEntries(E.map((e) => [e.id, { p: e.p, s: e.s }])))))"`
- Render one exercise: `blender -b -Y --factory-startup --python figure/render.py -- <full path to figure/work> <full path to figure/work/out> face-pull 16 480`
- Without Blender: `pip install bpy numpy` and `python figure/render.py --python figure/render.py -- …` with the same arguments. Linux without a screen also needs the packages `libegl1`, `libegl-mesa0` and `mesa-vulkan-drivers`. `figure.npz`, `rig.npz`, `bones.npz` and `targets.json` in `figure/work/` are enough
- Pack it for the app: `python figure/pack.py face-pull` (without a name packs all). Small pictures missing in `figure/work/thumbs/` are taken from `anim/thumbs.webp`
- `figure/map.py` renders the body map (`anim/body.webp`, `anim/body-id.webp`, `js/bodymap.js`), the app tints it in `js/body.js`
- `figure/deep.py` takes bones and deep muscles from the model, `figure/atlas.py` renders the close views for Learning (`anim/body-<view>.webp`, `js/atlasmap.js`), `js/atlas.js` zooms into them and places the labels. `figure/fine.py` smooths the borders between fibre groups in both
- `figure/turn.py` makes the 3D figure for the planes of motion (`anim/body-3d.bin`) from `figure.npz`, `rig.npz` and `bones.npz` in `figure/work/`. It needs no Blender, `pip install trimesh embreex fast-simplification scipy` is enough.
