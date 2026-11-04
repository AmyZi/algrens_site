// scripts/fix-canonicals.mjs
// Usage:  node scripts/fix-canonicals.mjs            (dry run)
//         node scripts/fix-canonicals.mjs --write    (apply)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const WRITE = process.argv.includes('--write');
const APP = existsSync('src/app') ? 'src/app' : 'app';
const LIB = existsSync('src/lib') ? 'src/lib' : 'lib';

// Static routes that currently inherit canonical: '/'
const ROUTES = [
  '/',
  '/bilar/',
  '/boras-husbilar-husvagnar/',
  '/garage/',
  '/kontakt/',
  '/marken/',
  '/om-oss/',
];

const manual = [];
const read = (f) => readFileSync(f, 'utf8');
const save = (file, before, after, note) => {
  if (before === after) return console.log(`  =  ${file} (already OK)`);
  console.log(`  ~  ${file}: ${note}`);
  if (WRITE) writeFileSync(file, after);
};

// ---------- helpers ----------
function addNamedImport(src, name) {
  const re = /import\s*\{([^}]*)\}\s*from\s*(['"])@\/lib\/seo\2;?/;
  const m = src.match(re);
  if (m) {
    const names = m[1].split(',').map((s) => s.trim()).filter(Boolean);
    if (names.includes(name)) return src;
    return src.replace(re, () => `import { ${[...names, name].join(', ')} } from '@/lib/seo';`);
  }
  return `import { ${name} } from '@/lib/seo';\n${src}`;
}

const isClient = (src) => /^\s*(?:\/\/.*\n|\/\*[\s\S]*?\*\/\s*)*['"]use client['"]/.test(src);
const hasGenerateMetadata = (src) =>
  /export\s+(async\s+)?function\s+generateMetadata|export\s+const\s+generateMetadata/.test(src);

function lastImportEnd(src) {
  const re = /^import\s+(?:[^'";]*?\s+from\s+)?['"][^'"]+['"];?[ \t]*$/gm;
  let end = 0, m;
  while ((m = re.exec(src))) end = m.index + m[0].length;
  return end;
}

function patchMetadata(src, route) {
  const call = `alternates: canonical('${route}')`;
  let out;
  if (/export\s+const\s+metadata\s*=\s*\{/.test(src)) {
    out = /alternates:\s*\{[^{}]*\}/.test(src)
      ? src.replace(/alternates:\s*\{[^{}]*\}/, call)
      : src.replace(/(export\s+const\s+metadata\s*=\s*\{)/, `$1\n  ${call},`);
  } else {
    const i = lastImportEnd(src);
    out = `${src.slice(0, i)}\n\nexport const metadata = {\n  ${call},\n};\n${src.slice(i)}`;
  }
  return addNamedImport(out, 'canonical');
}

// ---------- 1. canonical() helper in seo.js ----------
console.log('\n[1] seo.js helper');
const seoFile = join(LIB, 'seo.js');
const seo = read(seoFile);
const seoNew = /export\s+(const|function)\s+canonical\b/.test(seo)
  ? seo
  : `${seo.trimEnd()}\n\nexport const canonical = (path = '/') => ({ canonical: absoluteUrl(path) });\n`;
save(seoFile, seo, seoNew, 'added canonical() helper');

// ---------- 2. root layout ----------
console.log('\n[2] root layout');
const layoutFile = join(APP, 'layout.js');
const layout = read(layoutFile);
let layoutNew = layout
  .replace(/\n[ \t]*alternates:\s*\{\s*canonical:\s*['"]\/['"]\s*,?\s*\},?/, '')
  .replace(/\n[ \t]*url:\s*['"]https?:\/\/(www\.)?ahlgrens\.eu\/?['"],?/, '');
if (!/metadataBase/.test(layoutNew)) {
  layoutNew = layoutNew.replace(
    /export const metadata = \{/,
    'export const metadata = {\n  metadataBase: new URL(siteUrl),'
  );
}
if (!/import\s*\{[^}]*\bsiteUrl\b[^}]*\}\s*from\s*['"]@\/lib\/seo['"]/.test(layoutNew)) {
  layoutNew = addNamedImport(layoutNew, 'siteUrl');
}
save(layoutFile, layout, layoutNew, 'removed global canonical + openGraph.url, added metadataBase');

// ---------- 3. per-route canonicals ----------
console.log('\n[3] routes');
for (const route of ROUTES) {
  const dir = join(APP, route === '/' ? '' : route);
  const pageFile = ['page.js', 'page.jsx'].map((n) => join(dir, n)).find(existsSync);
  if (!pageFile) { manual.push(`${route}: no page.js found in ${dir}`); continue; }

  const page = read(pageFile);

  if (hasGenerateMetadata(page)) {
    manual.push(`${route}: uses generateMetadata, add  alternates: canonical('${route}')  to its returned object`);
    continue;
  }

  if (isClient(page)) {
    if (route === '/') {
      manual.push(`/: page.js is a client component. Split it into a server page.js (with metadata) + a client component`);
      continue;
    }
    const layoutPath = join(dir, 'layout.js');
    if (existsSync(layoutPath)) {
      const l = read(layoutPath);
      if (isClient(l) || hasGenerateMetadata(l)) {
        manual.push(`${route}: page and layout can't export static metadata, handle by hand`);
        continue;
      }
      save(layoutPath, l, patchMetadata(l, route), "set canonical in route layout (page is 'use client')");
    } else {
      const created =
        `import { canonical } from '@/lib/seo';\n\n` +
        `export const metadata = {\n  alternates: canonical('${route}'),\n};\n\n` +
        `export default function Layout({ children }) {\n  return children;\n}\n`;
      console.log(`  +  ${layoutPath}: new layout carrying the canonical (page is 'use client')`);
      if (WRITE) writeFileSync(layoutPath, created);
    }
    continue;
  }

  save(pageFile, page, patchMetadata(page, route), `canonical → ${route}`);
}

// ---------- report ----------
if (manual.length) {
  console.log('\nNeeds manual attention:');
  manual.forEach((m) => console.log('  !  ' + m));
}
console.log(WRITE
  ? '\nDone. Review with `git diff`, then: next build && node scripts/check-canonicals.mjs'
  : '\nDry run only. Re-run with --write to apply.');