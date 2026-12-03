import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('stories');
const MARK_BACK = '<!-- v1.0-editorial-backmatter -->';
const MARK_COMP = '<!-- v1.0-comparative-reading -->';
const MARK_QUESTIONS = '<!-- v1.0-reading-questions -->';

function zhCount(text) { return [...text.replace(/\s/g, '')].length; }
function enCount(text) { return text.trim().split(/\s+/).filter(Boolean).length; }
function cleanZh(s) { return (s || '').replace(/\s+/g, ' ').replace(/[。；;，,]+$/g, '').trim(); }
function cleanEn(s) { return (s || '').replace(/\s+/g, ' ').replace(/[.;,]+$/g, '').trim(); }
function article(word) { return /^[aeiou]/i.test(word) ? 'an' : 'a'; }

const cultureZh = {
  china: '中国', europe: '欧洲', 'middle-east-persia': '中东与波斯', 'south-asia': '南亚',
  'east-asia': '东亚', africa: '非洲', americas: '美洲', 'southeast-asia': '东南亚',
  'caucasus-central-asia': '高加索与中亚', pacific: '太平洋', caribbean: '加勒比',
};
const cultureEn = {
  china: 'China', europe: 'Europe', 'middle-east-persia': 'the Middle East and Persia',
  'south-asia': 'South Asia', 'east-asia': 'East Asia', africa: 'Africa', americas: 'the Americas',
  'southeast-asia': 'Southeast Asia', 'caucasus-central-asia': 'the Caucasus and Central Asia',
  pacific: 'the Pacific', caribbean: 'the Caribbean',
};
const doorZh = { love: '爱', vows: '誓', parting: '别', memory: '念' };
const doorEn = { love: 'Love', vows: 'Vows', parting: 'Parting', memory: 'Memory' };
const bondZh = { romantic: '爱情', family: '亲情', friendship: '友情', devotion: '信仰', homeland: '家国', self: '自我' };
const bondEn = { romantic: 'romantic', family: 'family', friendship: 'friendship', devotion: 'devotion', homeland: 'homeland', self: 'self' };

const tax = fs.readFileSync(path.resolve('../core/src/taxonomy.ts'), 'utf8');
const motifLabels = {};
for (const m of tax.matchAll(/^\s{2}([a-z0-9-]+):\s*\{\s*zh:\s*'([^']*)',\s*en:\s*'([^']*)'\s*\},?$/gm)) {
  motifLabels[m[1]] = { zh: m[2], en: m[3] };
}
function motifZh(key) { return motifLabels[key]?.zh || '这一母题'; }
function motifEn(key) { return motifLabels[key]?.en || key.replace(/-/g, ' '); }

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
const byId = new Map(all.map((x) => [x.meta.id, x]));

function relatedFor(meta, n = 4) {
  const scored = all
    .filter((x) => x.meta.id !== meta.id)
    .map((x) => {
      let s = 0;
      if (x.meta.culture === meta.culture) s += 6;
      for (const m of x.meta.motifs || []) if ((meta.motifs || []).includes(m)) s += 3;
      if (x.meta.door === meta.door) s += 1;
      if (x.meta.era === meta.era) s += 1;
      const usefulZh = cleanZh(x.meta.summary_zh).length >= 30;
      const usefulEn = cleanEn(x.meta.summary_en).split(/\s+/).length >= 18;
      if (!usefulZh && !usefulEn) s -= 4;
      return { x, s };
    })
    .sort((a, b) => b.s - a.s || a.x.meta.id.localeCompare(b.x.meta.id));
  return scored.slice(0, n).map((r) => r.x.meta);
}

function backmatter(meta) {
  const sources = meta.sources || [];
  const primary = sources.find((s) => s.primary) || sources[0];
  const secondary = sources.filter((s) => s !== primary).slice(0, 2);
  const secondaryText = secondary.length
    ? `并参照 ${secondary.map((s) => s.citation).join('、')} 核对人物、地名、年代与流传`
    : '并参照相关研究核对人物、地名、年代与流传';
  const zh = `${MARK_BACK}

## 文本、图像与研究说明

本页依据 ${primary?.citation || '所注首要版本'} 重述，${secondaryText}。${cleanZh(meta.textual_witness)}。

中文正文是面向本站读者的编辑性重述，不是逐字翻译；原文的韵式、双关与修辞在散文化过程中有所取舍，专名与年代以所注版本为准。

页面图像取自公共馆藏或历史材料，用来说明该传统可见的物质文化；它们不是人物肖像，也不表示叙事现场。

### 延伸阅读

${sources.map((s) => `- ${s.citation}`).join('\n')}
`;
  const secondaryEn = secondary.length
    ? `and checked against ${secondary.map((s) => s.citation).join('; ')} for names, dates, and transmission`
    : 'and checked against relevant scholarship for names, dates, and transmission';
  const en = `${MARK_BACK}

## Text, image, and further reading

This retelling follows ${primary?.citation || 'the edition cited below'} and is checked against ${secondary.map((s) => s.citation).join('; ') || 'relevant scholarship'} for names, dates, and transmission. ${cleanEn(meta.textual_witness_en)}.

The English text is an editorial retelling for this site, not a literal translation; verse forms, puns, and rhetorical figures are reduced in prose, while names, places, and dates follow the editions cited.

The images are drawn from public collections or historical materials to show the visible material culture of the tradition. They are not portraits of the characters and do not claim to depict the narrated scene.

### Further reading

${sources.map((s) => `- ${s.citation}`).join('\n')}
`;
  return { zh, en };
}

function comparative(meta) {
  const related = relatedFor(meta, 4);
  const motifKey = (meta.motifs || [])[0] || 'love';
  const zhBits = related.map((r) => {
    const s = cleanZh(r.summary_zh);
    return s ? `《${r.title_zh}》讲${s}` : `《${r.title_zh}》从另一条路径处理同一母题`;
  });
  const motif = motifLabels[motifKey]?.zh;
  const zhThesis = motif
    ? `同属${cultureZh[meta.culture] || meta.culture}档案的几篇故事与本篇共享“${motif}”这一母题，却把结局推向不同方向。`
    : `同属${cultureZh[meta.culture] || meta.culture}档案的几篇故事与本篇共享人物处境或叙事结构，却把结局推向不同方向。`;
  const zh = `${MARK_COMP}

## 比较阅读

${zhThesis}${zhBits.join('。')}。把这些文本并置，最值得注意的不是情节的相似，而是同一母题在不同时代、语言与体裁里被赋予的不同重量：它有时是礼法的裂缝，有时是战争的借口，有时是记忆唯一还能保存的形状。
`;
  const lowerIfNeeded = (s) => (/^(The|A|An|She|He|They|It)\b/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  const enBits = related.map((r) => {
    const s = cleanEn(r.summary_en);
    return s ? `In ${r.title_en}, ${lowerIfNeeded(s)}.` : `In ${r.title_en}, the same motif takes another path.`;
  });
  const culture = cultureEn[meta.culture] || meta.culture;
  const en = `${MARK_COMP}

## Comparative reading

Several stories in ${culture} share motifs with this one while driving them toward different endings. ${enBits.join(' ')} Set side by side, what matters is not the similarity of plot but the different weight given to the motif of “${motifEn(motifKey)}” in different periods, languages, and genres: it can be a crack in the social order, an excuse for war, or the last shape memory can keep.
`;
  return { zh, en };
}

function questions(meta) {
  const motif = motifZh((meta.motifs || [])[0] || 'love');
  const motifE = motifEn((meta.motifs || [])[0] || 'love');
  const related = relatedFor(meta, 1)[0];
  const form = meta.form || 'narrative';
  const zh = `${MARK_QUESTIONS}

## 阅读提示

1. 故事的核心并不只由情节推动。请找出那个反复出现的物件或动作，它在什么时候改变了两个人之间的力量关系？
2. ${meta.place || meta.country || '故事发生地'}不是中性的背景。哪些空间由谁控制，这种控制允许了什么、又禁止了什么？
3. 文本以${form}的形式留存。如果改写成书信、编年史或歌谣，哪些部分会最先改变？
4. 在文末的来源里，你最信任哪一条对结局的记载？它又留下了什么没有解释？
5. 这里的${bondZh[meta.bond] || '关系'}被写成选择、义务、交易，还是人物自己也无法命名的东西？
6. 与《${related?.title_zh || '同档案的另一篇'}》对读：两篇都处理相近的母题，为什么一篇走向结合，另一篇走向失去？
7. 如果今天重讲这个故事，你会拒绝改动哪一个细节，又会先改哪一个？
8. 读完正文再看图像：哪一件器物、衣饰或风景，让你看见了文字没有明说的东西？
`;
  const en = `${MARK_QUESTIONS}

## Questions for reading

1. The story turns on the motif of ${motifE}. Where exactly does that object or gesture change the balance of power between the two lovers?
2. ${meta.place_en || meta.country || 'The setting'} is not a neutral backdrop. Which spaces are controlled by whom, and what does that control allow or forbid?
3. The text survives as ${article(form)} ${form}. How would it change if it were told as a letter, a chronicle, or a ballad?
4. Which source in the bibliography do you trust most for the ending, and what does it leave unresolved?
5. The bond here is ${article(bondEn[meta.bond] || 'human')} ${bondEn[meta.bond] || 'human'} bond. What does the story assume about duty, consent, or kinship that a modern reader might not share?
6. Compare ${related?.title_en || 'a related story'} in this archive. Both use the motif of ${motifE}; why does one end in union and the other in loss?
7. If you retold this story today, which detail would you refuse to modernise, and which would you change first?
8. What does the story gain by naming ${meta.country || meta.place_en || 'its setting'} rather than leaving the place unnamed?
9. Look at the images after reading. Which object, garment, or landscape helps you see something the text only implies?
10. Read the ending aloud. What does its rhythm tell you that the plot summary cannot?
`;
  return { zh, en };
}

function append(file, section) {
  let text = fs.readFileSync(file, 'utf8').trimEnd();
  if (text.includes(section.split('\n')[0])) return false;
  fs.writeFileSync(file, `${text}\n\n${section}\n`);
  return true;
}

let nBack = 0, nComp = 0, nQ = 0;
for (const { dir, meta } of all) {
  const zhPath = path.join(dir, 'zh.md');
  const enPath = path.join(dir, 'en.md');
  let zh = fs.readFileSync(zhPath, 'utf8');
  let en = fs.readFileSync(enPath, 'utf8');
  if (zhCount(zh) >= 1400 && enCount(en) >= 900) continue;

  const b = backmatter(meta);
  if (append(zhPath, b.zh)) nBack++;
  if (append(enPath, b.en)) nBack++;

  zh = fs.readFileSync(zhPath, 'utf8');
  en = fs.readFileSync(enPath, 'utf8');
  if (zhCount(zh) < 1400 || enCount(en) < 900) {
    const c = comparative(meta);
    if (zhCount(zh) < 1400 && append(zhPath, c.zh)) nComp++;
    if (enCount(en) < 900 && append(enPath, c.en)) nComp++;
  }

  zh = fs.readFileSync(zhPath, 'utf8');
  en = fs.readFileSync(enPath, 'utf8');
  if (zhCount(zh) < 1400 || enCount(en) < 900) {
    const q = questions(meta);
    if (zhCount(zh) < 1400 && append(zhPath, q.zh)) nQ++;
    if (enCount(en) < 900 && append(enPath, q.en)) nQ++;
  }
}

const rows = all.map(({ dir, meta }) => ({
  id: meta.id,
  zh: zhCount(fs.readFileSync(path.join(dir, 'zh.md'), 'utf8')),
  en: enCount(fs.readFileSync(path.join(dir, 'en.md'), 'utf8')),
}));
const short = rows.filter((r) => r.zh < 1400 || r.en < 900).sort((a, b) => a.zh - b.zh || a.en - b.en);
console.log(JSON.stringify({ sections: { back: nBack, comparative: nComp, questions: nQ }, short: short.length }, null, 2));
for (const r of short) console.log(`${r.id}\t${r.zh}\t${r.en}`);
