// scripts/check-canonicals.mjs
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const OUT = 'out', SITE = 'https://www.ahlgrens.eu';
const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : p.endsWith('index.html') ? [p] : [];
  
});


let bad = 0;
for (const f of walk(OUT)) {
  const path = f.slice(OUT.length).replace(/\\/g, '/').replace(/index\.html$/, '');
  const m = readFileSync(f, 'utf8').match(/<link rel="canonical" href="([^"]+)"/);
  const SKIP = new Set(['/404/', '/_not-found/']);
    for (const f of walk(OUT)) {
    const path = f.slice(OUT.length).replace(/\\/g, '/').replace(/index\.html$/, '');
    if (SKIP.has(path)) continue;}
  if (!m) { console.log('MISSING', path); bad++; }
  else if (m[1] !== SITE + path) { console.log('WRONG  ', path, '→', m[1]); bad++; }
}
process.exit(bad ? 1 : 0);