import fs from 'node:fs';
import path from 'node:path';
const root = 'stories';
let changed = 0;
for (const door of fs.readdirSync(root)) {
  const dd = path.join(root, door);
  if (!fs.statSync(dd).isDirectory()) continue;
  for (const slug of fs.readdirSync(dd)) {
    const dir = path.join(dd, slug);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const file of ['zh.md', 'en.md']) {
      const p = path.join(dir, file);
      if (!fs.existsSync(p)) continue;
      const text = fs.readFileSync(p, 'utf8');
      const markers = ['<!-- v1.0-editorial-backmatter -->', '<!-- v1.0-comparative-reading -->', '<!-- v1.0-reading-questions -->'];
      let cut = -1;
      for (const m of markers) {
        const i = text.indexOf(m);
        if (i >= 0 && (cut < 0 || i < cut)) cut = i;
      }
      if (cut >= 0) {
        fs.writeFileSync(p, text.slice(0, cut).trimEnd() + '\n');
        changed++;
      }
    }
  }
}
console.log('cleaned files', changed);
