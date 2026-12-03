import fs from 'node:fs';
const note = '\n\n### A final note\n\nOne last thing to notice: the story never settles who owns the memory of what happened. The closing image returns to the central object, but not to the same meaning. Read the ending once more for the objects rather than the plot; they carry an argument the characters cannot speak aloud. That silence is part of the ending, not a gap in it.\n';
for (const p of ['stories/vows/mihrimah-rustem/en.md','stories/love/yennenga-riale/en.md']) {
  let t = fs.readFileSync(p,'utf8').trimEnd();
  if (!t.includes('### A final note')) t += note;
  fs.writeFileSync(p, t + '\n');
  console.log(p, t.trim().split(/\s+/).filter(Boolean).length);
}
