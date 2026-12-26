// Know-how in Learning: sources, measured angles, the cable geometry and the list of topics. The pages are in v-know.js.
import { SOURCES } from './muscles.js';
import { ELBOW } from './levers.js';

const DOI = (d) => 'https://doi.org/' + d;
export const SRC = {
  ...SOURCES,
  nunesCurl: ['Nunes 2020, cable and barbell preacher curl', DOI('10.3390/ijerph17165859')],
  larsenCurl: ['Larsen 2026, shoulder position in the cable curl', DOI('10.3389/fphys.2026.1750722')],
  kobayashi: ['Kobayashi 2026, incline and preacher dumbbell curl', DOI('10.1080/02640414.2026.2741751')],
  wolf: ['Wolf 2025, stretched half reps and full reps, arms', DOI('10.7717/peerj.18904')],
  plotkinRom: ['Plotkin 2026, stretched half reps and full reps, legs', DOI('10.1249/MSS.0000000000004183')],
  kassiano: ['Kassiano 2023, review of range of motion', DOI('10.1519/JSC.0000000000004415')],
  varovic: ['Varović 2025, muscle length and growth, meta-analysis', DOI('10.1055/a-2615-4935')],
  chambers: ['Chambers 2009, carbohydrate in the mouth and the brain', DOI('10.1113/jphysiol.2008.164285')],
  carter: ['Carter 2004, mouth rinse in a one hour time trial', DOI('10.1249/01.mss.0000147585.65709.6f')],
  oliveira: ['Oliveira-Silva 2023, rinse and strength, meta-analysis', DOI('10.1080/10408398.2022.2057417')],
  zalagkitis: ['Zalagkitis 2026, rinse, meta-analysis of 90 trials', DOI('10.3390/nu18183099')],
  green: ['Green 2022, rinse and bench press', DOI('10.1519/JSC.0000000000003755')],
  krings: ['Krings 2020, rinse in an upper body workout', DOI('10.1123/ijsnem.2019-0073')],
  durkin: ['Durkin 2021, rinse with low glycogen', DOI('10.1139/apnm-2020-0298')],
};

// Largest moment arm in mm and the angle where the muscle has it. Shoulder: Ackland 2008, table 1, eight arms, measured up to 120°. 0° is an arm hanging down, 90° a horizontal one.
// The study printed only the peaks as numbers, so there are no whole curves here.
export const PEAKS = {
  flex: { name: 'Arm forward and up', ends: ['down', 'horizontal', 'overhead'], rows: [['Upper chest', 71, 53.7], ['Front delt', 120, 40]] },
  ext: { name: 'Arm down in front of you', ends: ['down', 'horizontal', 'overhead'], rows: [['Rear delt', 30, 33], ['Lats, thoracic', 45, 22.1], ['Teres major', 56, 54.4], ['Lower chest', 98, 9.3]] },
  abd: { name: 'Arm out to the side', ends: ['down', 'horizontal', 'overhead'], rows: [['Side delt', 86, 29.1], ['Front delt', 120, 30.2]] },
  add: { name: 'Arm down along your side', ends: ['down', 'horizontal', 'overhead'], rows: [['Middle chest', 41, 32.9], ['Lats, lumbar', 64, 38.6], ['Lower chest', 64, 33.6], ['Lats, iliac', 71, 38.1], ['Teres major', 83, 46.1]] },
};
const top = (k) => { const v = ELBOW[k], i = v.indexOf(Math.max(...v)); return [ELBOW.angles[i], v[i] * 10]; };
PEAKS.elbow = { name: 'Elbow', ends: ['straight', 'right angle', 'bent'], rows: [['Triceps', ...top('tri')], ['Biceps', ...top('bicSup')], ['Brachioradialis', ...top('brd')]] };
const peak = (move, name) => PEAKS[move].rows.find((r) => r[0] === name).slice(1);

// Same muscle, two directions: the largest moment arm in each, Ackland 2008, table 1.
export const TURN = [
  ['Side delt', [['Out to the side', 29.1], ['Forward', 12.2]]],
  ['Upper chest', [['Forward', 53.7], ['Out to the side', 11.2]]],
  ['Lats, lumbar fibres', [['Down at your side', 38.6], ['Down in front', 7.8]]],
  ['Teres major', [['Down in front', 54.4], ['Down at your side', 46.1]]],
];

/* ---------- cable ---------- */
// One joint, a stiff limb and a pulley, in metres. y = height of the joint, off = how far it is from the middle of the body, side = where the pulley stands, lean = torso leaned back in degrees, dist = distances where the arm does not hit the column, dir = 1 when the muscle lifts the angle and -1 when it lowers it.
// Average proportions of a person 178 cm tall.
export const LAB = {
  lateral: { name: 'Lateral raise', ex: ['cable-lateral'], view: 'front', y: 1.46, len: 0.68, off: 0.18, side: -1, lean: 0, dir: 1, range: [0, 120], h: 75, d: 80, dist: [30, 160], goals: [['side delt', ...peak('abd', 'Side delt')]],
    no: 'With the cable across your body no pulley height gets there. A dumbbell does, it is hardest at 90°. The cable is the one for the bottom half.' },
  pulldown: { name: 'Straight arm pulldown', ex: ['lat-prayer'], view: 'stand', y: 1.46, len: 0.68, off: 0, side: 1, lean: 0, dir: -1, range: [10, 150], h: 200, d: 80, dist: [70, 160], goals: [['lats', ...peak('ext', 'Lats, thoracic')], ['teres major', ...peak('ext', 'Teres major')]],
    tip: 'Drawn standing tall. If you hinge at the hips, the hardest point moves up by about as many degrees as you lean.' },
  pullover: { name: 'Seated pullover', ex: ['seated-pullover-chest', 'seated-pullover-lats'], view: 'bench', y: 0.87, len: 0.68, off: 0, side: -1, lean: 45, dir: -1, range: [20, 170], h: 140, d: 80, dist: [50, 160], goals: [['lower chest', ...peak('ext', 'Lower chest')], ['lats', ...peak('ext', 'Lats, thoracic')]],
    no: 'With the pulley behind you the pull never peaks that low. For the lats keep the pulley high, bring your hands all the way down, or face the machine and do a straight arm pulldown.', tip: 'Bench at 45°, your back to the machine. A pulley just above your head loads the stretch instead, where the lats barely pull. That singles out the lower chest better, even past its best angle.' },
  curl: { name: 'Cable curl', ex: ['cable-curl'], view: 'stand', y: 1.13, len: 0.35, off: 0, side: 1, lean: 0, dir: 1, range: [0, 130], h: 20, d: 60, dist: [40, 120], goals: [['biceps', ...peak('elbow', 'Biceps')]],
    no: 'With the pulley in front of you the peak stays at 90° or later. It costs little, at 70° you still have about nine tenths of the pull.' },
  bayesian: { name: 'Bayesian curl', ex: ['bayesian-curl'], view: 'stand', y: 1.13, len: 0.35, off: 0, side: -1, lean: 0, dir: 1, range: [0, 130], h: 40, d: 60, dist: [30, 120], goals: [['biceps', ...peak('elbow', 'Biceps')]],
    no: 'With the pulley behind you the peak comes earlier, closer to a straight arm. There the biceps has its largest share against the other elbow flexors, so it is not a mistake.' },
};
export const HEIGHT = [10, 210], NEAR = 15;
const rad = Math.PI / 180;
// Where the hand and the pulley are, seen from the joint. h and d in centimetres.
export function place(p, h, d, t) {
  const a = (p.lean + t) * rad;
  return { a, hand: [p.len * Math.sin(a), -p.len * Math.cos(a)], pulley: [p.side * d / 100 - p.off, h / 100 - p.y] };
}
// Share of the largest possible resistance: 1 when the cable is at a right angle to the limb, 0 when it runs along it or helps.
export function pull(p, h, d, t) {
  const { a, hand, pulley } = place(p, h, d, t), x = pulley[0] - hand[0], y = pulley[1] - hand[1];
  return Math.max(0, -p.dir * (x * Math.cos(a) + y * Math.sin(a)) / (Math.hypot(x, y) || 1));
}
export function hardest(p, h, d) {
  let at = p.range[0], v = -1;
  for (let t = p.range[0]; t <= p.range[1]; t++) { const n = pull(p, h, d, t); if (n > v + 1e-9) { v = n; at = t; } }
  return { at, v };
}
// The pulley position with the hardest point closest to an angle. From equally good ones the one closest to where the pulley is now.
export function match(p, goal, h0, d0) {
  let best = null;
  for (let h = HEIGHT[0]; h <= HEIGHT[1]; h += 5) for (let d = p.dist[0]; d <= p.dist[1]; d += 5) {
    const cost = Math.abs(hardest(p, h, d).at - goal) * 100 + Math.abs(h - h0) + Math.abs(d - d0);
    if (!best || cost < best.cost) best = { h, d, cost };
  }
  return best;
}

// tags: words people may search for.
export const TOPICS = [
  { id: 'planes', name: 'Planes of motion', sub: 'Frontal, sagittal, transverse and what each one trains', tags: 'direction anatomy abduction adduction flexion extension rotation scapular scaption' },
  { id: 'cables', name: 'Cable setup and resistance curves', sub: 'Move the pulley and see where the rep gets hardest', tags: 'pulley height leverage lever torque moment arm resistance profile strength curve angle machine dumbbell' },
  { id: 'range', name: 'Range of motion', sub: 'Which part of a rep belongs to which muscle', tags: 'rom partials lengthened partial full reps stretch front raise shoulder press angle' },
  { id: 'joints', name: 'Muscles over two joints', sub: 'Why the hip changes a leg curl and the shoulder a triceps extension', tags: 'biarticular length stretch hamstrings rectus femoris long head gastrocnemius insufficiency' },
  { id: 'rinse', name: 'Carb mouth rinse', sub: 'Swishing a sports drink between sets', tags: 'carbs carbohydrate swish swishing sugar maltodextrin nutrition energy drink glucose performance' },
];
