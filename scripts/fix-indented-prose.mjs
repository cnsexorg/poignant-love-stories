import fs from 'node:fs/promises';
import path from 'node:path';

const storiesDir = path.resolve('stories');
const files = [];

async function walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full);
    else if (entry.name.endsWith('.md')) files.push(full);
  }
}

await walk(storiesDir);

let changedFiles = 0;
let changedLines = 0;

for (const file of files) {
  const text = await fs.readFile(file, 'utf8');
  const lines = text.split('\n');
  let changed = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^ {4}\S/.test(line)) {
      const rest = line.slice(4);
      // Preserve intentional nested lists, quotes, and tables.
      if (!/^([-*+>|]|\d+[.)])\s/.test(rest)) {
        lines[i] = rest;
        changed = true;
        changedLines++;
      }
    } else if (/^[ \t]+$/.test(line)) {
      lines[i] = '';
      changed = true;
    }
  }

  if (changed) {
    await fs.writeFile(file, lines.join('\n'));
    changedFiles++;
  }
}

console.log(`de-indented ${changedLines} prose lines in ${changedFiles} files (${files.length} checked)`);
