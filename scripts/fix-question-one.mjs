import fs from 'node:fs';
import path from 'node:path';
let n=0;
for (const door of fs.readdirSync('stories')) {
  const dd=path.join('stories',door); if(!fs.statSync(dd).isDirectory()) continue;
  for (const slug of fs.readdirSync(dd)) {
    const p=path.join(dd,slug,'en.md'); if(!fs.existsSync(p)) continue;
    let t=fs.readFileSync(p,'utf8');
    const b=t;
    t=t.replace(/1\. The story turns on “([^”]+)” as a motif\. Where exactly does that object or gesture change the balance of power between the two lovers\?/g, '1. The story’s central motif is “$1”. Where exactly does it change the balance of power between the two lovers?');
    if(t!==b){fs.writeFileSync(p,t);n++;}
  }
}
console.log('updated',n);
