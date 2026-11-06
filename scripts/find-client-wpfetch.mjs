// scripts/find-client-wpfetch.mjs
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';

const SRC = resolve('src');
const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? walk(p) : /\.(js|jsx|mjs)$/.test(p) ? [p] : [];
});

const files = walk(SRC);
const resolveImport = (from, spec) => {
  let base = spec.startsWith('@/') ? join(SRC, spec.slice(2))
           : spec.startsWith('.') ? resolve(dirname(from), spec) : null;
  if (!base) return null;
  for (const c of [base, base + '.js', base + '.jsx', join(base, 'index.js'), join(base, 'index.jsx')])
    if (existsSync(c) && statSync(c).isFile()) return c;
  return null;
};

const graph = new Map(), client = new Set();
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  if (/^\s*(?:\/\/.*\n|\/\*[\s\S]*?\*\/\s*)*['"]use client['"]/.test(src)) client.add(f);
  const deps = [...src.matchAll(/(?:from\s+|import\s*\(\s*|import\s+)['"]([^'"]+)['"]/g)]
    .map((m) => resolveImport(f, m[1])).filter(Boolean);
  graph.set(f, deps);
}

const target = join(SRC, 'lib', 'wpFetch.js');
const rel = (p) => p.slice(SRC.length + 1);
let found = 0;
for (const start of client) {
  const seen = new Set();
  (function dfs(node, path) {
    if (node === target) { console.log('CLIENT → ' + [...path, node].map(rel).join(' → ')); found++; return; }
    if (seen.has(node)) return;
    seen.add(node);
    for (const d of graph.get(node) || []) dfs(d, [...path, node]);
  })(start, []);
}
console.log(found ? `\n${found} chain(s). Break each one.` : 'No client component reaches wpFetch.js');