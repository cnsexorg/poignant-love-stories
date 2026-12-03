import fs from 'node:fs';
import path from 'node:path';
let n = 0;
for (const door of fs.readdirSync('stories')) {
  const dd = path.join('stories', door);
  if (!fs.statSync(dd).isDirectory()) continue;
  for (const slug of fs.readdirSync(dd)) {
    const p = path.join(dd, slug, 'en.md');
    if (!fs.existsSync(p)) continue;
    let t = fs.readFileSync(p, 'utf8');
    const before = t;
    t = t.replace(/the different weight given to the motif of “([^”]+)”/g, 'the different weight given to “$1” as a motif');
    t = t.replace(/The story turns on the motif of ([^.]+)\./g, 'The story turns on “$1” as a motif.');
    t = t.replace(/Both use the motif of ([^;]+);/g, 'Both use “$1” as a motif;');
    if (t !== before) { fs.writeFileSync(p, t); n++; }
  }
}
console.log('updated', n);
