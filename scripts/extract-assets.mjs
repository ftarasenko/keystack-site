// One-off provenance script: pulls fonts, illustrations, licence text and CSS out of the
// design hand-off file (keystack-juice.html). Output is committed; run it only to re-derive.
// Usage: node scripts/extract-assets.mjs <path-to-keystack-juice.html>
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const source = process.argv[2];
if (!source) { console.error('usage: node scripts/extract-assets.mjs <keystack-juice.html>'); process.exit(2); }
const html = await readFile(source, 'utf8');
const root = new URL('../', import.meta.url);
const out = async (path, data) => { await mkdir(new URL(path.replace(/[^/]+$/, ''), root), {recursive: true}); await writeFile(new URL(path, root), data); console.log(path, data.length); };

// Licence: the SIL OFL block in the first HTML comment.
const licence = html.match(/<!--\s*(Copyright 2016 The Inter Project Authors[\s\S]*?)-->/);
if (!licence) throw new Error('OFL block not found');
await out('public/assets/fonts/OFL.txt', licence[1].trim() + '\n');

// Fonts: the Inter faces share one variable file per unicode subset (the weight faces repeat it).
const keep = new Set(['cyrillic-ext', 'cyrillic', 'latin-ext', 'latin']);
const files = new Map();
const css = html.match(/<style>([\s\S]*?)<\/style>/)[1];
for (const m of css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*@font-face\s*\{[^}]*?src:\s*url\(data:font\/woff2;base64,([^)]+)\)[^}]*?unicode-range:\s*([^;]+);/g)) {
  const [, subset, b64, range] = m;
  if (!keep.has(subset)) continue;
  const bytes = Buffer.from(b64, 'base64');
  const digest = createHash('sha256').update(bytes).digest('hex');
  if (files.has(subset)) { if (files.get(subset).digest !== digest) throw new Error(`${subset}: weight faces differ, not a single variable file`); continue; }
  files.set(subset, {digest, range: range.trim()});
  await out(`public/assets/fonts/inter-${subset}.woff2`, bytes);
}
if (files.size !== keep.size) throw new Error('missing font subsets');
const faces = [...files].map(([subset, {range}]) => `/* ${subset} */\n@font-face {\n  font-family: 'Inter';\n  font-style: normal;\n  font-weight: 400 700;\n  font-display: swap;\n  src: url(../fonts/inter-${subset}.woff2) format('woff2');\n  unicode-range: ${range};\n}`).join('\n');

// Illustrations, in document order.
const names = {'1': ['cap-network', 'cap-vm', 'cap-storage', 'cap-regions'], '2': ['solution-server']};
const seen = {};
for (const m of html.matchAll(/<img src="data:image\/(webp|jpeg);base64,([^"]+)" data-img="(\d)"/g)) {
  const [, kind, b64, group] = m;
  seen[group] = (seen[group] || 0) + 1;
  const name = names[group][seen[group] - 1];
  await out(`public/assets/img/${name}.${kind === 'jpeg' ? 'jpg' : kind}`, Buffer.from(b64, 'base64'));
}

// Stylesheet: everything after the font faces, as authored.
const rest = css.slice(css.lastIndexOf('}', css.indexOf(':root')) + 1);
await out('src/juice.raw.css', `/* Inter (SIL OFL 1.1, see fonts/OFL.txt) */\n${faces}\n${rest}`);
