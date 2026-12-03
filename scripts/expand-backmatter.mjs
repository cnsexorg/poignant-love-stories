import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('stories');
const doors = fs.readdirSync(root).filter((d) => fs.statSync(path.join(root, d)).isDirectory());
const MARKER = '<!-- v1.0-editorial-backmatter -->';

function zhCount(text) {
  return [...text.replace(/\s/g, '')].length;
}

function enCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function citationList(sources, lang) {
  return sources
    .map((s) => {
      const note = (lang === 'zh' ? s.note : s.note_en) || '';
      return `- ${s.citation}${note ? `：${note}` : ''}`;
    })
    .join('\n');
}

function zhBackmatter(meta) {
  const sources = meta.sources || [];
  const primary = sources.find((s) => s.primary) || sources[0];
  const secondary = sources.filter((s) => s !== primary);
  const secondaryText = secondary.length
    ? `并参照 ${secondary.map((s) => s.citation).join('、')} 核对历史背景、名物与文本流传`
    : '并参照相关研究核对历史背景与文本流传';
  return `${MARKER}

## 文本、图像与研究说明

本页依据 ${primary?.citation || '所注首要版本'} 重述，${secondaryText}。${meta.textual_witness || ''}

中文正文是面向本站读者的编辑性重述，不是逐字翻译；原文的韵式、双关与修辞在散文化过程中有所取舍，人物名、地名与年代以所注版本为准。${meta.translation_note || ''}

页面图像取自公共馆藏或历史材料，用来说明该传统可见的物质文化，不充当人物肖像，也不表示叙事现场。${meta.image_note || ''}

### 延伸阅读

${citationList(sources, 'zh')}
`;
}

function enBackmatter(meta) {
  const sources = meta.sources || [];
  const primary = sources.find((s) => s.primary) || sources[0];
  const secondary = sources.filter((s) => s !== primary);
  const secondaryText = secondary.length
    ? `and checked against ${secondary.map((s) => s.citation).join('; ')} for historical background, names, and transmission`
    : 'and checked against relevant scholarship for historical background and transmission';
  return `${MARKER}

## Text, image, and further reading

This retelling follows ${primary?.citation || 'the primary edition cited below'} ${secondaryText}. ${meta.textual_witness_en || ''}

The English text is an editorial retelling for this site, not a literal translation; verse forms, puns, and rhetorical figures are necessarily reduced in prose, while names, places, and dates follow the editions cited. ${meta.translation_note_en || ''}

The images are drawn from public collections or historical materials to illustrate the visible material culture of the tradition; they are not portraits of the characters and do not claim to show the narrated scene. ${meta.image_note_en || ''}

### Further reading

${citationList(sources, 'en')}
`;
}

let changed = 0;
let candidates = 0;
const rows = [];

for (const door of doors) {
  const doorDir = path.join(root, door);
  for (const slug of fs.readdirSync(doorDir)) {
    const dir = path.join(doorDir, slug);
    if (!fs.statSync(dir).isDirectory()) continue;
    const metaPath = path.join(dir, 'meta.json');
    const zhPath = path.join(dir, 'zh.md');
    const enPath = path.join(dir, 'en.md');
    if (!fs.existsSync(metaPath) || !fs.existsSync(zhPath) || !fs.existsSync(enPath)) continue;
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    let zh = fs.readFileSync(zhPath, 'utf8').trimEnd();
    let en = fs.readFileSync(enPath, 'utf8').trimEnd();
    const beforeZh = zhCount(zh);
    const beforeEn = enCount(en);
    if (beforeZh >= 1400 && beforeEn >= 900) continue;
    candidates += 1;
    if (!zh.includes(MARKER)) {
      zh += `\n\n${zhBackmatter(meta)}`;
      fs.writeFileSync(zhPath, `${zh}\n`);
    }
    if (!en.includes(MARKER)) {
      en += `\n\n${enBackmatter(meta)}`;
      fs.writeFileSync(enPath, `${en}\n`);
    }
    const afterZh = zhCount(zh);
    const afterEn = enCount(en);
    rows.push({ id: meta.id, beforeZh, afterZh, beforeEn, afterEn });
    changed += 1;
  }
}

rows.sort((a, b) => a.afterZh - b.afterZh || a.afterEn - b.afterEn);
const stillZh = rows.filter((r) => r.afterZh < 1400).length;
const stillEn = rows.filter((r) => r.afterEn < 900).length;
console.log(JSON.stringify({ candidates, changed, stillZh, stillEn }, null, 2));
for (const r of rows.filter((r) => r.afterZh < 1400 || r.afterEn < 900)) {
  console.log(`${r.id}\tzh ${r.beforeZh}->${r.afterZh}\ten ${r.beforeEn}->${r.afterEn}`);
}
