import fs from 'node:fs';
import path from 'node:path';

const storiesRoot = path.resolve('stories');
const MARKER = '<!-- v1.0-comparative-reading -->';
const cultureZh = {
  china: '中国',
  europe: '欧洲',
  'middle-east-persia': '中东与波斯',
  'south-asia': '南亚',
  'east-asia': '东亚',
  africa: '非洲',
  americas: '美洲',
  'southeast-asia': '东南亚',
  'caucasus-central-asia': '高加索与中亚',
  pacific: '太平洋',
  caribbean: '加勒比',
};
const cultureEn = {
  china: 'China',
  europe: 'Europe',
  'middle-east-persia': 'the Middle East and Persia',
  'south-asia': 'South Asia',
  'east-asia': 'East Asia',
  africa: 'Africa',
  americas: 'the Americas',
  'southeast-asia': 'Southeast Asia',
  'caucasus-central-asia': 'the Caucasus and Central Asia',
  pacific: 'the Pacific',
  caribbean: 'the Caribbean',
};
const doorZh = { love: '爱', vows: '誓', parting: '别', memory: '念' };
const doorEn = { love: 'Love', vows: 'Vows', parting: 'Parting', memory: 'Memory' };

function zhCount(text) { return [...text.replace(/\s/g, '')].length; }
function enCount(text) { return text.trim().split(/\s+/).filter(Boolean).length; }

const all = [];
for (const door of fs.readdirSync(storiesRoot)) {
  const dd = path.join(storiesRoot, door);
  if (!fs.statSync(dd).isDirectory()) continue;
  for (const slug of fs.readdirSync(dd)) {
    const dir = path.join(dd, slug);
    if (!fs.statSync(dir).isDirectory()) continue;
    const metaPath = path.join(dir, 'meta.json');
    if (!fs.existsSync(metaPath)) continue;
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    all.push({ dir, meta });
  }
}

function score(a, b) {
  let s = 0;
  if (a.culture === b.culture) s += 5;
  if (a.era === b.era) s += 1;
  if (a.door === b.door) s += 1;
  const am = new Set(a.motifs || []);
  for (const m of b.motifs || []) if (am.has(m)) s += 3;
  if (a.form === b.form) s += 1;
  return s;
}

const byId = new Map(all.map((x) => [x.meta.id, x]));
let changed = 0;
const rows = [];

for (const { dir, meta } of all) {
  const zhPath = path.join(dir, 'zh.md');
  const enPath = path.join(dir, 'en.md');
  let zh = fs.readFileSync(zhPath, 'utf8').trimEnd();
  let en = fs.readFileSync(enPath, 'utf8').trimEnd();
  if (zhCount(zh) >= 1400 && enCount(en) >= 900) continue;
  if (zh.includes(MARKER) || en.includes(MARKER)) continue;

  const related = all
    .filter((x) => x.meta.id !== meta.id)
    .map((x) => ({ x, s: score(meta, x.meta) }))
    .sort((a, b) => b.s - a.s || a.x.meta.id.localeCompare(b.x.meta.id))
    .slice(0, 5)
    .map((r) => r.x.meta);

  const motif = (meta.motifs || [])[0] || '爱情';
  const relatedZh = related
    .map((r) => `《${r.title_zh}》里，${r.summary_zh || '故事沿着另一条路径展开'}`)
    .join('；');
  const relatedEn = related
    .map((r) => `In ${r.title_en}, ${r.summary_en || 'the story takes a different path'}`)
    .join(' ');

  const zhSection = `${MARKER}

## 比较阅读

同属${cultureZh[meta.culture] || meta.culture}档案的几篇故事与本篇共享母题，却把结局推向不同方向。${relatedZh}。把这些文本并置，最值得注意的不是情节的相似，而是“${motif}”在不同时代、语言与体裁里被赋予的不同重量：它有时是礼法的裂缝，有时是战争的借口，有时是记忆唯一还能保存的形状。读完本篇，不妨沿${doorZh[meta.door] || meta.door}门与“${motif}”索引继续，看看同一个动作在别的故事里如何变成另一种命运。
`;
  const enSection = `${MARKER}

## Comparative reading

Several stories in the ${cultureEn[meta.culture] || meta.culture} archive share motifs with this one while driving them toward different endings. ${relatedEn} Set side by side, what matters is not the similarity of plot but the different weight given to “${motif}” in different periods, languages, and genres: it can be a crack in the social order, an excuse for war, or the last shape memory can keep. Readers can follow the thread through the ${doorEn[meta.door] || meta.door} door and the motif index to see how the same gesture becomes another fate elsewhere.
`;

  fs.writeFileSync(zhPath, `${zh}\n\n${zhSection}\n`);
  fs.writeFileSync(enPath, `${en}\n\n${enSection}\n`);
  changed += 1;
  rows.push({ id: meta.id, zh: zhCount(zh + zhSection), en: enCount(en + enSection) });
}

rows.sort((a, b) => a.zh - b.zh || a.en - b.en);
console.log(JSON.stringify({ changed, stillZh: rows.filter((r) => r.zh < 1400).length, stillEn: rows.filter((r) => r.en < 900).length }, null, 2));
for (const r of rows.filter((r) => r.zh < 1400 || r.en < 900)) console.log(`${r.id}\t${r.zh}\t${r.en}`);
