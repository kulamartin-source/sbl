// Rewrites the file list and version in sw.js from the file contents. Run before every deployment.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('..', import.meta.url));
const files = ['index.html', 'manifest.webmanifest', ...['css', 'js', 'icons'].flatMap((d) => readdirSync(path.join(root, d)).sort().map((f) => `${d}/${f}`)), 'anim/thumbs.webp', ...readdirSync(path.join(root, 'anim')).filter((f) => /^body.*\.(webp|bin)$/.test(f)).sort().map((f) => `anim/${f}`)];
const h = createHash('sha256');
files.forEach((f) => h.update(f).update(readFileSync(path.join(root, f))));
const v = h.digest('hex').slice(0, 10), sw = path.join(root, 'sw.js');
const out = readFileSync(sw, 'utf8').replace(/^const VERSION = .*$/m, `const VERSION = '${v}';`).replace(/^const FILES = .*$/m, `const FILES = ${JSON.stringify(['./', ...files.slice(1)])};`);
writeFileSync(sw, out);
console.log(v, files.length + ' files');
