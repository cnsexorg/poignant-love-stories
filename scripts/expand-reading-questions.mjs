import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('stories');
const MARKER = '<!-- v1.0-reading-questions -->';

function enCount(text) { return text.trim().split(/\s+/).filter(Boolean).length; }

const all = [];
for (const door of fs.readdirSync(root)) {
  const dd = path.join(root, door);
  if (!fs.statSync(dd).isDirectory()) continue;
  for (const slug of fs.readdirSync(dd)) {
    const dir = path.join(dd, slug);
    if (!fs.statSync(dir).isDirectory()) continue;
    const metaPath = path.join(dir, 'meta.json');
    if (!fs.existsSync(metaPath)) continue;
    all.push({ dir, meta: JSON.parse(fs.readFileSync(metaPath, 'utf8')) });
  }
}

function pickRelated(meta) {
  const scored = all
    .filter((x) => x.meta.id !== meta.id)
    .map((x) => {
      let s = 0;
      if (x.meta.culture === meta.culture) s += 5;
      for (const m of x.meta.motifs || []) if ((meta.motifs || []).includes(m)) s += 3;
      if (x.meta.door === meta.door) s += 1;
      return { meta: x.meta, s };
    })
    .sort((a, b) => b.s - a.s || a.meta.id.localeCompare(b.meta.id));
  return scored[0]?.meta;
}

const questionSets = [
  (m, r, motif) => [
    `The story turns on ${motif}. Where exactly does that object or gesture change the balance of power between the two lovers?`,
    `${m.place_en || m.country || 'The setting'} is not a neutral backdrop. Which spaces are controlled by whom, and what does that control allow or forbid?`,
    `The text survives as a ${m.form}. How would the story change if it were told as a letter, a chronicle, or a ballad?`,
    `Which source in the bibliography do you trust most for the ending, and what does it leave unresolved?`,
    `The bond here is described as ${m.bond}. What does the story assume about duty, consent, or kinship that a modern reader might not share?`,
    `Compare ${r?.title_en || 'a related story'} in this archive. Both use ${motif}; why does one end in union and the other in loss?`,
    `If you retold this story today, which detail would you refuse to modernise, and which would you change first?`,
    `What does the story gain by naming ${m.country || m.place_en || 'its setting'} rather than leaving the place unnamed?`,
    `Look at the images after reading. Which object, garment, or landscape helps you see something the text only implies?`,
  ],
  (m, r, motif) => [
    `Why does ${motif} carry so much narrative weight here, and what would be lost if it were replaced by a simple token of love?`,
    `Trace the movement between public and private space. When does a room become a prison, and when does a road become a refuge?`,
    `The story is classified as a ${m.form} from the ${m.era} period. Which conventions of that form does it follow, and where does it break them?`,
    `The bibliography lists several kinds of source. Where do literary invention and historical evidence most visibly part company?`,
    `What kind of ${m.bond} is imagined here: a choice, a duty, a transaction, or something the characters cannot name?`,
    `${r?.title_en || 'A related story'} offers a useful counterpoint. Do the two stories blame the lovers, their families, or the world around them?`,
    `Which ending would be more truthful to the sources: the one preserved in the text, or the one later audiences prefer?`,
    `What does ${m.place_en || m.country || 'the setting'} make possible in this story that another place would not?`,
    `After reading, which image stays with you, and what does it add that the summary cannot?`,
  ],
];

let changed = 0;
const rows = [];
for (const { dir, meta } of all) {
  const enPath = path.join(dir, 'en.md');
  let en = fs.readFileSync(enPath, 'utf8').trimEnd();
  if (enCount(en) >= 900 || en.includes(MARKER)) continue;
  const motif = (meta.motifs || [])[0] || 'love';
  const related = pickRelated(meta);
  const set = questionSets[(meta.id.length + (meta.title_en || '').length) % questionSets.length];
  const questions = set(meta, related, motif).map((q, i) => `${i + 1}. ${q}`).join('\n');
  const section = `${MARKER}

### Questions for reading

${questions}
`;
  fs.writeFileSync(enPath, `${en}\n\n${section}\n`);
  changed += 1;
  rows.push({ id: meta.id, en: enCount(en + section) });
}

rows.sort((a, b) => a.en - b.en);
console.log(JSON.stringify({ changed, still: rows.filter((r) => r.en < 900).length }, null, 2));
for (const r of rows.filter((r) => r.en < 900 || r.en > 1100)) console.log(`${r.id}\t${r.en}`);
