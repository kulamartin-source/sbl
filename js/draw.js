// Setup drawings. Bones light, target muscle coral, resistance blue, start position see-through.
const wrap = (label, body, h = 236) => `<svg role="img" aria-label="${label}" viewBox="0 0 326 ${h}" class="draw">${body}</svg>`;
const bone = (d, w = 10, o = 1) => `<path d="${d}" stroke="var(--bone)" stroke-width="${w}" opacity="${o}"/>`;
const arrow = (d) => `<path d="${d}" stroke="var(--text)" stroke-width="2.5"/>`;
const head = (x, y) => `<circle cx="${x}" cy="${y}" r="17" stroke="var(--mute)" stroke-width="3" fill="var(--card)"/>`;
const bench = (d) => `<path d="${d}" stroke="var(--steel)" stroke-width="9"/>`;

export const DRAW = {
  keenanF: wrap('Back view: the arm comes down along the side of the body, the highlighted iliac fibres run from the pelvis to the upper arm', `${head(120, 24)}
<path d="M120 50V200" stroke="var(--bone)" stroke-width="9" stroke-dasharray="1 13"/>
<path d="M120 74C90 70 74 84 70 106M120 96C92 92 76 106 73 126M120 118C96 114 82 126 79 142M120 74c30-4 46 10 50 32M120 96c28-4 44 10 47 30M120 118c24-4 38 8 41 24" stroke="var(--wire)" stroke-width="3"/>
<path d="M112 206C90 208 72 196 70 180C84 172 104 176 112 190M128 206c22 2 40-10 42-26c-14-8-34-4-42 10" stroke="var(--bone)" stroke-width="4" stroke-linejoin="round" fill="var(--bone)" fill-opacity="0.16"/>
<path d="M124 118C150 112 172 98 190 82M124 146C152 136 176 112 191 86" stroke="var(--mute)" stroke-width="6"/>
<path d="M160 176C172 150 186 118 193 90M148 174C164 148 182 116 192 88" stroke="var(--hot)" stroke-width="9"/>
${bone('M178 62L256 40', 10, 0.35)}${bone('M178 62L212 138')}
<path d="M205 122l12-5" stroke="var(--res)" stroke-width="12" stroke-linecap="butt"/><path d="M212 118L306 58" stroke="var(--res)" stroke-width="2"/><circle cx="308" cy="54" r="9" stroke="var(--res)" stroke-width="3"/>
${arrow('M268 58C270 92 256 122 234 144M234 144l3-13M234 144l13-2')}
<g class="lab"><text x="188" y="190">Iliac fibres</text><text x="322" y="34" text-anchor="end">pulley</text></g><path d="M184 184l-16-8" stroke="var(--text)" stroke-width="1.5"/>`),
  keenanS: wrap('Side view: the arm moves from the front down and back to the hip', `${head(112, 24)}
<path d="M100 48C88 84 90 120 98 150S96 190 94 204" stroke="var(--bone)" stroke-width="9" stroke-dasharray="1 13"/>
<path d="M104 72C140 70 152 96 146 122M100 96C130 94 142 112 138 134M100 120C122 118 130 132 126 146" stroke="var(--wire)" stroke-width="3"/>
<path d="M92 206C112 214 132 206 136 188C120 180 104 182 96 192" stroke="var(--bone)" stroke-width="4" stroke-linejoin="round" fill="var(--bone)" fill-opacity="0.16"/>
<path d="M98 112C112 104 124 96 132 88M98 140C114 126 126 108 134 92M106 182C116 154 128 118 136 94" stroke="var(--hot)" stroke-width="8"/>
${bone('M124 62L198 28', 10, 0.35)}${bone('M124 62L148 142')}
<path d="M137 126l13-4" stroke="var(--res)" stroke-width="12" stroke-linecap="butt"/><path d="M148 122L302 26" stroke="var(--res)" stroke-width="2"/><circle cx="306" cy="22" r="9" stroke="var(--res)" stroke-width="3"/>
${arrow('M212 50C218 92 200 128 172 148M172 148l4-13M172 148l13-2')}
<g class="lab"><text x="318" y="52" text-anchor="end">pulley</text><text x="160" y="200">Lats</text></g><path d="M154 194l-38-30" stroke="var(--text)" stroke-width="1.5"/>`),
  tnf: wrap('Side view: on an incline bench the Smith bar comes down to the upper chest, elbows stay tight to the body', `${bench('M70 208L252 110M150 165V226M230 122V226')}
<path d="M164 12V226" stroke="var(--res)" stroke-width="2" stroke-dasharray="3 7"/>
${bone('M92 178L46 158L40 216', 12, 0.45)}
<path d="M92 178L212 113" stroke="var(--wire)" stroke-width="30"/>${head(246, 84)}
<path d="M206 98C196 96 186 100 178 108M212 102C202 104 192 110 184 118" stroke="var(--hot)" stroke-width="8"/>
${bone('M208 110L164 24', 9, 0.35)}${bone('M208 110L160 142L164 88')}
<circle cx="208" cy="110" r="8" fill="var(--text)"/><circle cx="160" cy="142" r="7" fill="var(--text)"/>
<circle cx="164" cy="82" r="12" fill="var(--card)" stroke="var(--res)" stroke-width="4"/>
${arrow('M138 88V42M138 42l-8 11M138 42l8 11')}
<g class="lab"><text x="176" y="26">Smith bar</text><text x="20" y="98">Upper chest</text><text x="122" y="198" text-anchor="end">elbow at the side</text></g><path d="M126 96L176 105M124 190L154 150" stroke="var(--text)" stroke-width="1.5"/>`),
  toosa: wrap('Side view: lying on a bench set to 30 degrees, the upper arm is in line with the torso, hardest when the forearm is horizontal', `${bench('M62 208L258 95M140 163V226M236 108V226')}
${bone('M84 176L38 160L32 216', 12, 0.45)}
<path d="M84 176L214 101" stroke="var(--wire)" stroke-width="30"/>${head(248, 74)}
${bone('M212 92L150 128L92 161', 9, 0.35)}${bone('M212 92L150 128H82')}
<path d="M204 84C186 90 170 104 140 120" stroke="var(--hot)" stroke-width="12"/>
<circle cx="212" cy="92" r="9" fill="var(--text)"/><circle cx="150" cy="128" r="7" fill="var(--text)"/>
<circle cx="80" cy="128" r="13" fill="var(--card)" stroke="var(--text)" stroke-width="3"/><path d="M80 148V186M80 186l-7-10M80 186l7-10" stroke="var(--res)" stroke-width="3"/>
${arrow('M62 146C58 134 58 122 64 108M64 108l-9 8M64 108l4 12')}
<g class="lab"><text x="20" y="76">Hardest here</text><text x="196" y="66" text-anchor="end">Biceps</text><text x="266" y="150">30°</text></g><path d="M72 84L78 110M182 72l-8 26" stroke="var(--text)" stroke-width="1.5"/>`),
  jm: wrap('Side view: lying on a flat bench, elbows point forward, the bar comes down between the upper chest and chin', `${bench('M52 176H270M92 176V226M232 176V226')}
<path d="M208 12V226" stroke="var(--res)" stroke-width="2" stroke-dasharray="3 7" opacity="0.7"/>
${bone('M74 152L34 168L30 220', 12, 0.45)}
<path d="M74 152H198" stroke="var(--wire)" stroke-width="30"/>${head(238, 146)}
${bone('M198 146L206 34', 9, 0.35)}${bone('M198 146L156 104L208 82')}
<path d="M190 126C180 116 172 108 162 100" stroke="var(--hot)" stroke-width="12"/>
<circle cx="198" cy="146" r="8" fill="var(--text)"/><circle cx="156" cy="104" r="7" fill="var(--text)"/>
<circle cx="208" cy="78" r="12" fill="var(--card)" stroke="var(--res)" stroke-width="4"/>
${arrow('M236 86V44M236 44l-8 11M236 44l8 11')}
<g class="lab"><text x="20" y="66">Elbows point forward</text><text x="98" y="128" text-anchor="end">Triceps</text><text x="222" y="30">bar to the neck</text></g><path d="M118 72l32 26M102 124L168 112" stroke="var(--text)" stroke-width="1.5"/>`),
};
