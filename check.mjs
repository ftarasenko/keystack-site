// Checks site/: structure, local links, anchors, pictures, forbidden strings.
import { readFile, readdir, stat } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import assert from 'node:assert/strict';

const siteUrl = 'https://ftarasenko.github.io/keystack-site/';
const root = resolve(import.meta.dirname, 'site');
const redirects = new Set(['ru/index.html']);
const allowedExternal = [
  /^https:\/\/docs\.keystack\.ru\/$/,
  /^https:\/\/vkvideo\.ru\/video-244071701_45623901[78]$/,
  /^https:\/\/www\.youtube\.com\/watch\?v=(y3dxXwkeh7A|Lsa6JsY268s)$/,
];
const forbidden = [
  [/полная изоляци|full isolation/i, 'unverified isolation claim'],
  [/NAT-шлюз|NAT gateway/i, 'unverified NAT gateway claim'],
  [/развёртывание, масштабирование и обновление|deploy, scale and update clusters/i, 'unverified Kubernetes lifecycle claim'],
  [/\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b|\b172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}\b|\b192\.168\.\d/, 'private IP address'],
  [/\.lab\.[a-z]+\.com|\b(gitlab|vault|harbor|warp)\.|platform-ops|\bPQ-[0-9a-f]{6}\b|\bPO\d{3,}\b/i, 'internal host or task id'],
  [/@itkey\.com/i, 'only info@keystack.ru is allowed as a contact address'],
  [/lorem ipsum|TODO|FIXME/i, 'placeholder text'],
];

const files = (await readdir(root, {recursive: true, withFileTypes: true}))
  .filter(e => e.isFile())
  .map(e => relative(root, join(e.parentPath, e.name)))
  .sort();
const pages = files.filter(f => f.endsWith('.html'));
const exists = file => stat(file).then(s => s.isFile(), () => false);
const read = name => readFile(join(root, name), 'utf8');
const urlOf = name => siteUrl + name.replace(/(^|\/)index\.html$/, '$1');

let links = 0;
const pictures = new Set();
// One reference from a page: external allow list, local file, anchor in the target.
const follow = async (page, raw, attr) => {
  if (raw.startsWith('data:')) return;
  if (raw.startsWith('mailto:')) return assert.equal(raw, 'mailto:info' + '@keystack.ru', `${page}: mailto`);
  let target = raw, from = join(root, dirname(page));
  if (raw.startsWith(siteUrl)) { target = raw.slice(siteUrl.length) || './'; from = root; }
  else if (/^https?:|^\/\//.test(raw)) {
    assert.ok(attr === 'href' && allowedExternal.some(p => p.test(raw)), `${page}: unexpected external ${attr} ${raw}`);
    links++;
    return;
  }
  assert.ok(!target.startsWith('/'), `${page}: root-absolute ${attr} ${raw}`);
  const [path, fragment] = target.split('#');
  let file = path ? resolve(from, path) : join(root, page);
  if (path.endsWith('/')) file = join(file, 'index.html');
  assert.ok(file.startsWith(root + '/') && await exists(file), `${page}: broken ${attr} ${raw}`);
  if (fragment) assert.ok((await readFile(file, 'utf8')).includes(`id="${fragment}"`), `${page}: missing anchor ${raw}`);
  if (/\.(webp|jpg|png|svg)$/.test(file)) pictures.add(relative(root, file));
  links++;
};

for (const page of pages) {
  const html = await read(page);
  assert.match(html, /<html lang="(ru|en)"/, `${page}: html lang`);
  assert.match(html, /<title>[^<]+<\/title>/, `${page}: title`);
  for (const [pattern, why] of forbidden) assert.doesNotMatch(html, pattern, `${page}: ${why}`);
  assert.doesNotMatch(html, /\son\w+="|<iframe|<video|<form|<input|<script[^>]+src=|@import|fonts\.googleapis/, `${page}: inline handler, embed, form or script file`);

  if (redirects.has(page)) {
    assert.ok(html.includes(`<link rel="canonical" href="${siteUrl}">`), `${page}: canonical`);
    assert.ok(html.includes('content="0;url=../"'), `${page}: forwards to the root`);
  } else {
    assert.match(html, /name="viewport"/, `${page}: viewport`);
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${page}: one h1`);
    if (page !== '404.html') assert.ok(html.includes(`<link rel="canonical" href="${urlOf(page)}">`), `${page}: canonical`);
  }
  for (const tag of html.match(/<img\b[^>]*>/g) || []) assert.match(tag, /\salt="[^"]*"/, `${page}: img alt`); // empty = decorative
  for (const tag of html.match(/<a\b[^>]*target="_blank"[^>]*>/g) || []) assert.match(tag, /rel="noopener noreferrer"/, `${page}: target=_blank rel`);

  const markup = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, '');
  const ids = [...markup.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, `${page}: unique ids`);

  for (const [, attr, raw] of markup.matchAll(/\s(href|src)="([^"]*)"/g)) await follow(page, raw, attr);
  for (const [, set] of markup.matchAll(/\ssrcset="([^"]*)"/g))
    for (const candidate of set.split(',')) await follow(page, candidate.trim().split(/\s+/)[0], 'srcset');
  for (const [, url] of markup.matchAll(/<meta property="og:(?:url|image)" content="([^"]*)"/g)) await follow(page, url, 'href');
  for (const [, url] of html.matchAll(/url\(\s*['"]?((?:(?!data:)[^)'"])+)['"]?\s*\)/g)) await follow(page, url, 'url()');

  // Console tabs: the script builds each picture path from the button's data-i.
  const tabs = [...markup.matchAll(/\sdata-i="([^"]+)"/g)].map(m => m[1]);
  if (tabs.length) {
    const template = html.match(/\.src='([^']*)'\+\w+\.dataset\.i\+'([^']*)'/);
    assert.ok(template, `${page}: tab picture path in the script`);
    for (const id of tabs) await follow(page, template[1] + id + template[2], 'src');
  }
}

// Both languages have the same pages, and the sitemap lists every one of them.
const own = pages.filter(p => p !== '404.html' && !redirects.has(p));
const ru = own.filter(p => !p.startsWith('en/'));
assert.deepEqual(own.filter(p => p.startsWith('en/')).map(p => p.slice(3)), ru, 'ru and en pages');
for (const name of ru) {
  for (const [page, other, lang] of [[name, `en/${name}`, 'en'], [`en/${name}`, name, 'ru']]) {
    assert.ok((await read(page)).includes(`hreflang="${lang}" href="${urlOf(other)}"`), `${page}: hreflang ${lang}`);
  }
}
const sitemap = [...(await read('sitemap.xml')).matchAll(/<loc>([^<]*)<\/loc>/g)].map(m => m[1]);
assert.deepEqual(sitemap.sort(), own.map(urlOf).sort(), 'sitemap');
assert.ok((await read('robots.txt')).includes(`Sitemap: ${siteUrl}sitemap.xml`), 'robots.txt sitemap');
for (const licence of ['fonts/OFL-geologica.txt', 'fonts/OFL-jetbrains-mono.txt']) assert.ok(files.includes(licence), `missing ${licence}`);

const unused = files.filter(f => /\.(webp|jpg|png)$/.test(f) && !pictures.has(f));
console.log(`check: ok, ${pages.length} pages, ${links} links, ${pictures.size} pictures used, unused: ${unused.join(' ') || 'none'}`);
