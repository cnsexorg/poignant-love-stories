import fs from 'node:fs';
import path from 'node:path';

const root = path.join(process.cwd(), 'stories');

function yearValue(label) {
  const century = label.match(/(公元前|前)\s*(\d+)\s*世纪/);
  if (century) return -Number(century[2]) * 100 + 50;
  const bc = label.match(/(公元前|前)\s*(\d{1,4})/);
  if (bc) return -Number(bc[2]);
  const adCentury = label.match(/(\d+)\s*世纪/);
  if (adCentury) return (Number(adCentury[1]) - 1) * 100 + 50;
  const year = label.match(/(\d{3,4})/);
  if (year) return Number(year[1]);
  return undefined;
}

let changed = 0;
for (const door of fs.readdirSync(root, { withFileTypes: true })) {
  if (!door.isDirectory()) continue;
  for (const slug of fs.readdirSync(path.join(root, door.name), { withFileTypes: true })) {
    if (!slug.isDirectory()) continue;
    const metaPath = path.join(root, door.name, slug.name, 'meta.json');
    if (!fs.existsSync(metaPath)) continue;
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    let dirty = false;
    if (!meta.updated_at && meta.published_at) {
      meta.updated_at = meta.published_at;
      dirty = true;
    }
    if (meta.year_start === undefined && meta.year_label) {
      const value = yearValue(meta.year_label);
      if (value !== undefined) {
        meta.year_start = value;
        dirty = true;
      }
    }
    if (dirty) {
      fs.writeFileSync(metaPath, `${JSON.stringify(meta, null, 2)}\n`);
      changed += 1;
    }
  }
}
console.log(`updated ${changed} story records`);
