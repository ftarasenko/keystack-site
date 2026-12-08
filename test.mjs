import test from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { content, links, videos } from './src/content.mjs';

const node = process.execPath;
const here = import.meta.dirname;

test('ru and en carry the same structure', () => {
  const shape = value => Array.isArray(value) ? value.map(shape) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([k, v]) => [k, shape(v)])) : typeof value;
  assert.deepEqual(shape(content.en), shape(content.ru));
  assert.equal(content.ru.lang, 'ru');
  assert.equal(content.en.lang, 'en');
});

test('call-to-action targets are the agreed ones', () => {
  assert.equal(links.docs, 'https://docs.keystack.ru/');
  assert.equal(links.demo, 'mailto:info@keystack.ru');
});

test('onboarding video links are the published ones, own language first', () => {
  assert.equal(videos.ru.vk, 'https://vkvideo.ru/video-244071701_456239017');
  assert.equal(videos.en.vk, 'https://vkvideo.ru/video-244071701_456239018');
  assert.equal(videos.ru.yt, 'https://www.youtube.com/watch?v=y3dxXwkeh7A');
  assert.equal(videos.en.yt, 'https://www.youtube.com/watch?v=Lsa6JsY268s');
  assert.equal(videos.ru.highlights.length, videos.en.highlights.length);
});

test('copy has no claim that was removed after verification', () => {
  const text = JSON.stringify(content);
  assert.doesNotMatch(text, /полная изоляци|full isolation|NAT-шлюз|NAT gateway|@itkey\.com/i);
});

// Build under two different public addresses (the output goes to dist/).
for (const siteUrl of ['https://example.github.io/some-repo/', 'https://example.org/']) {
  test(`build and check pass for ${siteUrl}`, () => {
    
    const env = {...process.env, SITE_URL: siteUrl, CI: ''};
    execFileSync(node, [join(here, 'build.mjs')], {env, stdio: 'pipe'});
    // build.mjs writes into dist/ next to itself, so check reads the same place.
    const output = execFileSync(node, [join(here, 'check.mjs')], {env, stdio: 'pipe'}).toString();
    assert.match(output, /check: ok/);
    const base = new URL(siteUrl).pathname;
    const ru = readFileSync(join(here, 'dist/ru/index.html'), 'utf8');
    assert.ok(ru.includes(`href="${base}assets/css/styles.css"`));
    assert.ok(ru.includes(`src="${base}assets/img/cap-vm.webp"`));
    assert.ok(ru.includes(`<link rel="canonical" href="${siteUrl}ru/">`));
    assert.ok(existsSync(join(here, 'dist/404.html')));
  });
}

test('CI build refuses to run without SITE_URL', () => {
  const env = {...process.env, CI: 'true'};
  delete env.SITE_URL;
  assert.throws(() => execFileSync(node, [join(here, 'build.mjs')], {env, stdio: 'pipe'}), /SITE_URL/);
});

test('BASE_PATH overrides the path of SITE_URL', () => {
  const env = {...process.env, SITE_URL: 'https://example.org/', BASE_PATH: '/x/', CI: ''};
  execFileSync(node, [join(here, 'build.mjs')], {env, stdio: 'pipe'});
  assert.ok(readFileSync(join(here, 'dist/ru/index.html'), 'utf8').includes('href="/x/assets/css/styles.css"'));
});
