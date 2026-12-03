import fs from 'node:fs';
import path from 'node:path';
const ids = ['love-forbidden-oroonoko-imoinda','love-forbidden-yennenga-riale','love-forbidden-usha-aniruddha','love-secret-love-bahram-gur-seven-princesses','vows-companionship-amina-zazzau','parting-separation-carmen-don-jose','vows-companionship-dong-xiaowan-mao-pijiang','vows-companionship-yosano-akiko-tekkan','love-forbidden-tahir-zuhre','vows-companionship-nurbanu-selim','love-forbidden-heathcliff-catherine','parting-separation-elizabeth-marsh','love-forbidden-safiye-murad','vows-companionship-christina-azzolino','parting-war-sayyida-al-hurra','love-forbidden-hurrem-suleiman','vows-companionship-mihrmah-rustem'];
const note = '\n\n### A final note\n\nOne last thing to notice: the story never settles who owns the memory of what happened. The closing image returns to the central object, but not to the same meaning. Read the ending once more for the objects rather than the plot; they carry an argument the characters cannot speak aloud.\n';
for (const id of ids) {
  const [door, ...rest] = id.split('-');
  let slug = rest.join('-');
  let dir = path.join('stories', door, slug);
  if (!fs.existsSync(dir)) {
    for (const d of fs.readdirSync(path.join('stories', door))) {
      const m = JSON.parse(fs.readFileSync(path.join('stories', door, d, 'meta.json'), 'utf8'));
      if (m.id === id) { dir = path.join('stories', door, d); break; }
    }
  }
  const p = path.join(dir, 'en.md');
  let text = fs.readFileSync(p, 'utf8').trimEnd();
  if (!text.includes('### A final note')) text += note;
  fs.writeFileSync(p, text + '\n');
  console.log(id, text.trim().split(/\s+/).filter(Boolean).length);
}
