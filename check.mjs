// Checks dist/ after a build: structure, local links, assets, fragments, forbidden strings.
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import { base, siteUrl } from './src/config.mjs';
import { videos, vkOwner } from './src/content.mjs';

const dist = resolve(import.meta.dirname, 'dist');
const pages = [];
const walk = async dir => {
  for (const entry of await readdir(dir, {withFileTypes: true})) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await walk(path);
    else if (entry.name.endsWith('.html')) pages.push(path);
  }
};
await walk(dist);
assert.deepEqual(pages.map(p => p.slice(dist.length)).sort(), ['/404.html', '/en/index.html', '/index.html', '/ru/index.html']);

const exists = async file => stat(file).then(() => true, () => false);
const toFile = urlPath => {
  const rest = urlPath.slice(base.length);
  return join(dist, rest.endsWith('/') || rest === '' ? `${rest}index.html` : rest);
};
const videoLinks = Object.values(videos).flatMap(v => [v.vk, v.yt]);
const allowedExternal = new Set(['https://docs.keystack.ru/', ...videoLinks]);
const forbidden = [
  [/полная изоляци|full isolation/i, 'unverified isolation claim'],
  [/NAT-шлюз|NAT gateway/i, 'unverified NAT gateway claim'],
  [/развёртывание, масштабирование и обновление|deploy, scale and update clusters/i, 'unverified Kubernetes lifecycle claim'],
  [/\b10\.\d{1,3}\.\d{1,3}\.\d{1,3}\b|\b172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}\b|\b192\.168\.\d/, 'private IP address'],
  [/\.lab\.[a-z]+\.com|\b(gitlab|vault|harbor|warp)\.|platform-ops|\bPQ-[0-9a-f]{6}\b|\bPO\d{3,}\b/i, 'internal host or task id'],
  [/@itkey\.com/, 'only info@keystack.ru is allowed as a contact address'],
  [/lorem ipsum|TODO|FIXME/i, 'placeholder text'],
];

let links = 0;
for (const page of pages) {
  const name = page.slice(dist.length);
  const html = await readFile(page, 'utf8');
  assert.match(html, /<html lang="(ru|en)">/, `${name}: html lang`);
  assert.match(html, /name="viewport"/, `${name}: viewport`);
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, `${name}: one h1`);
  assert.match(html, /<title>[^<]+<\/title>/, `${name}: title`);
  assert.match(html, /<link rel="canonical" href="[^"]+">/, `${name}: canonical`);
  for (const [pattern, why] of forbidden) assert.doesNotMatch(html, pattern, `${name}: ${why}`);
  // No iframe in the HTML itself: assets/video.js injects the player after a click (checked below).
  assert.doesNotMatch(html, /\son\w+="|<iframe|<video|<form|<input|@import|fonts\.googleapis/, `${name}: inline handler, embed or form`);
  assert.doesNotMatch(html, /(?:src|data)="https?:/, `${name}: external required resource`);
  for (const tag of html.match(/<img\b[^>]*>/g) || []) assert.match(tag, /\balt="[^"]+"/, `${name}: img alt`);
  for (const tag of html.match(/<a\b[^>]*target="_blank"[^>]*>/g) || []) assert.match(tag, /rel="noopener noreferrer"/, `${name}: target=_blank rel`);

  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length, `${name}: unique ids`);

  for (const [, attr, raw] of html.matchAll(/\b(href|src)="([^"]*)"/g)) {
    if (raw.startsWith('mailto:')) { assert.equal(raw, 'mailto:info@keystack.ru', `${name}: mailto`); continue; }
    if (/^https?:/.test(raw)) {
      if (allowedExternal.has(raw) && attr === 'href') { links++; continue; }
      if (raw.startsWith(siteUrl)) {
        assert.ok(await exists(toFile(base + raw.slice(siteUrl.length))), `${name}: broken absolute ${raw}`);
        continue;
      }
      assert.fail(`${name}: unexpected external ${attr} ${raw}`);
    }
    if (raw.startsWith('#')) {
      assert.ok(ids.includes(raw.slice(1)) || raw === '#top', `${name}: missing anchor ${raw}`);
      links++;
      continue;
    }
    assert.ok(raw.startsWith(base), `${name}: local ${attr} must start with ${base}: ${raw}`);
    const [target, fragment] = raw.split('#');
    const file = toFile(target);
    assert.ok(await exists(file), `${name}: broken ${attr} ${raw}`);
    if (fragment && file.endsWith('.html')) assert.ok((await readFile(file, 'utf8')).includes(`id="${fragment}"`), `${name}: missing anchor ${raw}`);
    links++;
  }
}

for (const lang of ['ru', 'en']) {
  const html = await readFile(join(dist, lang, 'index.html'), 'utf8');
  const other = lang === 'ru' ? 'en' : 'ru';
  assert.ok(html.includes(`href="${base}${other}/"`), `${lang}: link to the other language`);
  assert.ok(html.includes(`hreflang="${other}" href="${siteUrl}${other}/"`), `${lang}: hreflang alternate`);
  assert.ok(html.includes('href="https://docs.keystack.ru/"'), `${lang}: docs CTA`);
  assert.ok(html.includes('href="mailto:info@keystack.ru"'), `${lang}: demo CTA`);
  // All four video links on both pages as plain links (the fallback under the player), no third-party script.
  for (const link of videoLinks) assert.ok(html.includes(`href="${link}"`), `${lang}: video link ${link}`);
  assert.ok(html.indexOf(`href="${videos[lang].vk}"`) < html.indexOf(`href="${videos[other].vk}"`), `${lang}: own-language video first`);
  assert.doesNotMatch(html, /<script[^>]+src="https?:/, `${lang}: third-party script`);
  for (const id of ['top', 'capabilities', 'solutions', 'video', 'lifecycle']) assert.ok(html.includes(`id="${id}"`), `${lang}: #${id}`);
}

// The player script: first-party, loads only the two player hosts, only after a click.
const player = await readFile(join(dist, 'assets/video.js'), 'utf8');
const playerHosts = [...new Set([...player.matchAll(/https?:\/\/([^/'"?\s]+)/g)].map(m => m[1]))].sort();
assert.deepEqual(playerHosts, ['vkvideo.ru', 'www.youtube-nocookie.com'], 'video.js: hosts');
assert.ok(player.includes("'https://www.youtube-nocookie.com/embed/'") && player.includes('?autoplay=1&rel=0'), 'video.js: YouTube embed url');
assert.ok(player.includes("'https://vkvideo.ru/video_ext.php?oid='") && player.includes('&hd=2&autoplay=1'), 'video.js: VK embed url');
for (const attr of ['allow', 'allowfullscreen', 'referrerpolicy', 'loading', 'title']) assert.ok(player.includes(`setAttribute('${attr}'`), `video.js: iframe ${attr}`);
assert.ok(player.includes('autoplay; encrypted-media; fullscreen; picture-in-picture') && player.includes('strict-origin-when-cross-origin'), 'video.js: iframe allow and referrer policy');
assert.doesNotMatch(player, /\.innerHTML|insertAdjacentHTML|document\.write|\beval\(|new Function|addEventListener\('(load|DOMContentLoaded)'/, 'video.js: unsafe call');
for (const lang of ['ru', 'en']) {
  const html = await readFile(join(dist, lang, 'index.html'), 'utf8');
  const own = videos[lang];
  assert.ok(html.includes(`src="${base}assets/video.js"`), `${lang}: video.js is loaded`);
  assert.ok(html.includes(`data-default="${own.player}"`) && html.includes(`data-yt-id="${own.ytId}"`) && html.includes(`data-vk-id="${own.vkId}"`) && html.includes(`data-vk-owner="${vkOwner}"`), `${lang}: player data`);
  assert.equal((html.match(/data-video-poster/g) || []).length, 1, `${lang}: one poster`);
  assert.match(html, /class="player-switch"[^>]*\shidden/, `${lang}: player switch is hidden until the script runs`);
}

// Every file the CSS names must exist next to the built stylesheet.
const css = await readFile(join(dist, 'assets/css/styles.css'), 'utf8');
for (const [, url] of css.matchAll(/url\(['"]?([^)'"]+)['"]?\)/g)) {
  if (url.startsWith('data:')) continue;
  assert.ok(await exists(resolve(dist, 'assets/css', url)), `css: missing ${url}`);
}

const robots = await readFile(join(dist, 'robots.txt'), 'utf8');
assert.ok(robots.includes(`Sitemap: ${siteUrl}sitemap.xml`), 'robots.txt sitemap');
const sitemap = await readFile(join(dist, 'sitemap.xml'), 'utf8');
for (const l of ['ru', 'en']) assert.ok(sitemap.includes(`<loc>${siteUrl}${l}/</loc>`), `sitemap ${l}`);
assert.ok(await exists(join(dist, 'assets/fonts/OFL.txt')), 'font licence ships with the fonts');

console.log(`check: ok, ${pages.length} pages, ${links} links, base ${base}`);
