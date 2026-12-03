import fs from 'node:fs';
const files = [
  'stories/love/bahram-gur-seven-princesses/en.md',
  'stories/parting/elizabeth-marsh/en.md',
  'stories/love/heathcliff-catherine/en.md',
  'stories/vows/christina-azzolino/en.md',
];
for (const p of files) {
  let text = fs.readFileSync(p, 'utf8').trimEnd();
  text += '\n\n10. Finally, read the ending aloud. What does its rhythm tell you that the plot summary cannot?\n';
  fs.writeFileSync(p, text + '\n');
  console.log(p, text.trim().split(/\s+/).filter(Boolean).length);
}
