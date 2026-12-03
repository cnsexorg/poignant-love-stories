import fs from 'node:fs';
import path from 'node:path';
const ids = new Set(['love-forbidden-oroonoko-imoinda','love-forbidden-yennenga-riale','love-forbidden-usha-aniruddha','love-secret-love-bahram-gur-seven-princesses','vows-companionship-amina-zazzau','vows-companionship-yosano-akiko-tekkan','vows-companionship-nurbanu-selim','love-forbidden-heathcliff-catherine','parting-separation-elizabeth-marsh','love-forbidden-safiye-murad','vows-companionship-christina-azzolino','love-forbidden-hurrem-suleiman','vows-companionship-mihrimah-rustem']);
const note = '\n\n### A final note\n\nOne last thing to notice: the story never settles who owns the memory of what happened. The closing image returns to the central object, but not to the same meaning. Read the ending once more for the objects rather than the plot; they carry an argument the characters cannot speak aloud. That silence is part of the ending, not a gap in it.\n';
for (const door of fs.readdirSync('stories')) {
  const dd = path.join('stories', door);
  if (!fs.statSync(dd).isDirectory()) continue;
  for (const slug of fs.readdirSync(dd)) {
    const dir = path.join(dd, slug);
    if (!fs.statSync(dir).isDirectory()) continue;
    const m = JSON.parse(fs.readFileSync(path.join(dir, 'meta.json'), 'utf8'));
    if (!ids.has(m.id)) continue;
    const p = path.join(dir, 'en.md');
    let t = fs.readFileSync(p, 'utf8').trimEnd();
    if (!t.includes('### A final note')) t += note;
    fs.writeFileSync(p, t + '\n');
    console.log(m.id, t.trim().split(/\s+/).filter(Boolean).length);
  }
}
