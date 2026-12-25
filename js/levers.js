// Naměřené páky svalů a výpočty z nich. Nic tu není odhadnuté bez poznámky.

// Murray, Delp, Buchanan 1995, Fig. 4 a 6, mužský vzorek. Odečteno z grafů, přesnost zhruba ±0,1 cm.
// Úhel = ohnutí lokte, 0° je natažená ruka. Brachialis a brachioradialis měřili jen s předloktím v neutrální poloze.
export const ELBOW = {
  angles: [20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120],
  bicSup: [2.25, 2.96, 3.5, 3.93, 4.17, 4.28, 4.26, 4.07, 3.77, 3.3, 2.6],
  bicNeu: [1.94, 2.48, 2.84, 3.2, 3.46, 3.66, 3.75, 3.75, 3.64, 3.42, 3.07],
  bicPro: [1.82, 2.01, 2.32, 2.66, 3.03, 3.37, 3.69, 3.78, 3.77, 3.57, 3.22],
  bra: [1.27, 1.45, 1.7, 1.92, 2.18, 2.42, 2.65, 2.9, 3.1, 3.32, 3.4],
  brd: [0.9, 1.8, 2.65, 3.35, 4, 4.5, 4.95, 5.25, 5.5, 5.65, 5.66],
  tri: [2.6, 2.67, 2.6, 2.5, 2.3, 2.15, 1.97, 1.8, 1.67, 1.65, 1.68],
};
export const A0 = 20, A1 = 120;

export function arm(key, angle) {
  const a = ELBOW.angles, v = ELBOW[key];
  const x = Math.min(A1, Math.max(A0, angle));
  let i = 0;
  while (i < a.length - 2 && x > a[i + 1]) i++;
  return v[i] + (v[i + 1] - v[i]) * (x - a[i]) / (a[i + 1] - a[i]);
}

// Podíl páky: páka svalu / součet pák tří flexorů lokte při daném úchopu.
export function share(muscle, angle, grip = 'bicSup') {
  const b = arm(grip, angle), r = arm('brd', angle), m = arm('bra', angle);
  return { bic: b, bra: m, brd: r }[muscle] / (b + m + r);
}

// Odpor jednoručky podle gravitace: tilt = o kolik stupňů míří nadloktí pod vodorovnou.
export const resistance = (tilt, angle) => Math.max(0, Math.cos((angle - tilt) * Math.PI / 180));

// Průměrný podíl páky vážený tím, jak je cvik v daném úhlu těžký.
export function index(muscle, tilt, grip = 'bicSup') {
  let n = 0, d = 0;
  for (let a = A0; a <= A1; a++) { const r = resistance(tilt, a); n += r * share(muscle, a, grip); d += r; }
  return n / d;
}

export const CURLS = [
  { id: 'toosa-curl', name: 'Toosa curl', tilt: 30, grip: 'bicSup', sx: 62, sy: 66 },
  { id: 'preacher-curl', name: 'Preacher curl', tilt: 45, grip: 'bicSup', sx: 72, sy: 46 },
  { id: 'db-curl', name: 'Curl ve stoje', tilt: 90, grip: 'bicSup', sx: 100, sy: 20 },
  { id: 'hammer-curl', name: 'Hammer curl', tilt: 90, grip: 'bicNeu', sx: 100, sy: 20 },
  { id: 'reverse-curl', name: 'Reverse curl', tilt: 90, grip: 'bicPro', sx: 100, sy: 20 },
];

// Hik & Ackland 2019, tabulka 2: průměr největších pák z více studií, mm.
export const SHOULDER = {
  abd: { name: 'Abdukce (upažení)', rows: [['Přední delt', 36.2], ['Supraspinatus', 28.2], ['Střední delt', 26.8], ['Infraspinatus', 15.6], ['Zadní delt', 14.5]] },
  add: { name: 'Addukce (připažení)', rows: [['Teres major', 47.6], ['Prsní sval', 44], ['Lats', 37.3], ['Subscapularis', 8.1]] },
  flex: { name: 'Flexe (předpažení)', rows: [['Přední delt', 35.5], ['Supraspinatus', 27.1], ['Střední delt', 21.5], ['Prsní sval', 21.1], ['Subscapularis', 9.5]] },
  ext: { name: 'Extenze (paže dozadu)', rows: [['Teres major', 51.7], ['Zadní delt', 36.4], ['Lats', 26.8], ['Teres minor', 14.8]] },
};

// Németh & Ohlsén 1985: páky pro extenzi kyčle ve stoji, mm.
export const HIP = { name: 'Extenze kyčle, stoj', rows: [['Gluteus maximus', 79], ['Hamstringy', 61], ['Adductor magnus', 15]] };

export const shareOf = (group, name) => {
  const s = group.rows.reduce((a, r) => a + r[1], 0);
  return group.rows.find((r) => r[0] === name)[1] / s;
};
