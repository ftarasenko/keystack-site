import { readFile, readdir, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';

const directory = resolve(import.meta.dirname, 'dist');
const routes = [];
async function walk(path) {
  for (const entry of await readdir(path, {withFileTypes:true})) {
    if (entry.isDirectory()) await walk(join(path, entry.name));
    else if (entry.name === 'index.html') routes.push(join(path, entry.name));
  }
}
await walk(directory);
assert.equal(routes.length, 17, 'Expected preview index, 14 original product routes and two design concepts');
let linkCount = 0;
for (const path of routes) {
  const html = await readFile(path, 'utf8');
  const route = path.slice(directory.length).replace(/index\.html$/, '');
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${route}: one h1`);
  assert.match(html, /<html lang="(ru|en)">/);
  assert.match(html, /name="viewport"/);
  assert.doesNotMatch(html, /(?:src|action)="https?:|@import|fonts\.google|<iframe|<video/, `${route}: no external required requests`);
  if (route.startsWith('/b/')) assert.doesNotMatch(html, /\/quote\/|priced per hypervisor|оплачивается по числу|Годовая подписка|annual subscription/i, `${route}: B has no commercial block or quote route`);
  for (const [, attribute, raw] of html.matchAll(/\b(href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:)/.test(raw)) continue;
    assert.ok(raw.startsWith('/') || raw.startsWith('#'), `${route}: absolute local links`);
    const [target, fragment] = raw.split('#');
    if (/^\/[ab]\//.test(route) && /^\/[ab]\//.test(target)) assert.equal(target.split('/')[1], route.split('/')[1], `${route}: variant isolation`);
    const targetPath = target ? join(directory, target, target.endsWith('/') ? 'index.html' : '') : path;
    await stat(targetPath).catch(() => {throw new Error(`${route}: broken ${attribute} ${raw}`);});
    if (fragment) {
      const targetHtml = await readFile(targetPath, 'utf8');
      assert.ok(targetHtml.includes(`id="${fragment}"`), `${route}: missing anchor ${raw}`);
    }
    linkCount++;
  }
  if (route === '/') continue;
  if (route.startsWith('/design/')) {
    const locale = route.split('/')[2];
    const other = locale === 'ru' ? 'en' : 'ru';
    assert.ok(html.includes(`href="/design/${other}/"`));
    assert.ok(html.includes(locale === 'ru' ? 'ООО «Ключевые ИТ решения»' : 'ITKey Tech Ltd'));
    assert.ok(html.includes(locale === 'ru' ? 'Высокая доступность (HA) виртуальных машин и гипервизоров' : 'High availability (HA) for virtual machines and hypervisors'));
    assert.ok(html.includes('Kubernetes as a Service'));
    assert.doesNotMatch(html, /<form|<input|data-copy-email|data-contact-form/);
    assert.ok(html.includes(`href="/a/${locale}/demo/"`));
    assert.ok(html.includes(`href="/a/${locale}/pilot/"`));
    if (locale === 'ru') assert.match(html, /ks2025\.1-fstec-sberlinux/);
    else assert.doesNotMatch(html, /fstec|ФСТЭК/);
    continue;
  }
  const [, variant, locale, page] = route.split('/');
  const alternate = `/${variant}/${locale === 'ru' ? 'en' : 'ru'}/${page ? `${page}/` : ''}`;
  assert.ok(html.includes(`href="${alternate}"`), `${route}: equivalent locale path`);
  assert.ok(html.includes(locale === 'ru' ? 'ООО «Ключевые ИТ решения»' : 'ITKey Tech Ltd'));
  assert.ok(html.includes('sales@itkey.com'));
  if (!page) {
    for (const id of ['solutions', 'capabilities', 'security', 'support']) assert.ok(html.includes(`id="${id}"`));
    assert.ok(html.includes(locale === 'ru' ? 'Высокая доступность (HA) виртуальных машин и гипервизоров' : 'High availability (HA) for virtual machines and hypervisors'));
    assert.ok(html.includes('Kubernetes as a Service'));
    assert.ok(html.includes(locale === 'ru' ? 'GPU в текущую программу демонстрации не входит' : 'GPU functionality is not included in the current demo'));
    if (locale === 'en') assert.doesNotMatch(html, /fstec|ФСТЭК|сертифиц/);
    else assert.match(html, /ks2025\.1-fstec-sberlinux/);
  } else {
    assert.match(html, /<fieldset disabled>/, `${route}: forms cannot submit without JS`);
    assert.match(html, /novalidate method="post"/, `${route}: no GET query leak`);
    for (const field of ['name', 'company', 'email', ...(page === 'pilot' ? ['task'] : [])]) assert.match(html, new RegExp(`id="${field}" name="${field}" required`));
    assert.doesNotMatch(html, /Заявка отправлена|Request sent|Email sent/);
  }
}
const js = await readFile(new URL('site.js', import.meta.url), 'utf8');
assert.doesNotMatch(js, /localStorage|sessionStorage|fetch\(|XMLHttpRequest|history\.(?:push|replace)State/);
assert.match(js, /event\.preventDefault\(\)/);
console.log(`PASS: 17 pages; ${linkCount} internal links/assets; anchors, locales, variant isolation, scope, no external assets, safe form fallback.`);
