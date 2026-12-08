import test from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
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
  assert.equal(videos.ru.player, 'vk');
  assert.equal(videos.en.player, 'yt');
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

// Click-to-load player in a real browser. Needs Playwright (`playwright` or PLAYWRIGHT_MODULE=<path>); skipped without it.
// Every request to another host is recorded and answered with an empty page, so the test needs no network.
const loadPlaywright = async () => {
  for (const spec of [process.env.PLAYWRIGHT_MODULE, 'playwright']) {
    if (!spec) continue;
    try { return await import(spec.startsWith('/') ? pathToFileURL(spec).href : spec); } catch { /* try the next one */ }
  }
  return null;
};
const playwright = await loadPlaywright();
test('players load only after a click, from the two player hosts', {skip: playwright ? false : 'playwright is not installed (set PLAYWRIGHT_MODULE)'}, async () => {
  const port = 4391;
  const siteUrl = `http://localhost:${port}/`;
  const env = {...process.env, SITE_URL: siteUrl, CI: ''};
  execFileSync(node, [join(here, 'build.mjs')], {env, stdio: 'pipe'});
  const server = spawn(node, [join(here, 'preview.mjs'), '--port', String(port)], {env, stdio: 'ignore'});
  const browser = await playwright.chromium.launch();
  try {
    for (let i = 0; i < 50; i++) { if (await fetch(`${siteUrl}ru/`).then(r => r.ok, () => false)) break; await new Promise(r => setTimeout(r, 100)); }
    for (const [lang, first, second] of [['ru', 'vkvideo.ru', 'www.youtube-nocookie.com'], ['en', 'www.youtube-nocookie.com', 'vkvideo.ru']]) {
      const context = await browser.newContext({viewport: {width: 1440, height: 900}});
      const page = await context.newPage();
      const outside = [];
      await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.hostname === 'localhost') return route.continue();
        outside.push(url);
        return route.fulfill({status: 200, contentType: 'text/html', body: '<!doctype html><title>stub</title>'});
      });
      await page.goto(`${siteUrl}${lang}/`);
      await page.locator('#video').scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      assert.deepEqual(outside.map(String), [], `${lang}: a request left the site before the click`);
      assert.equal(await page.locator('iframe').count(), 0, `${lang}: iframe before the click`);
      await page.locator('[data-video-poster]').click();
      const frame = page.locator('.video-frame iframe');
      await frame.waitFor();
      const src = new URL(await frame.getAttribute('src'));
      assert.equal(src.hostname, first, `${lang}: default player`);
      assert.equal(await frame.getAttribute('referrerpolicy'), 'strict-origin-when-cross-origin');
      assert.match(await frame.getAttribute('allow'), /autoplay; encrypted-media; fullscreen; picture-in-picture/);
      assert.ok(await frame.getAttribute('title'), `${lang}: iframe title`);
      assert.equal(await frame.getAttribute('allowfullscreen'), '');
      await page.locator(`[data-provider][aria-pressed="false"]`).click();
      await page.waitForFunction(host => new URL(document.querySelector('.video-frame iframe').src).hostname === host, second);
      await page.waitForTimeout(300);
      assert.deepEqual([...new Set(outside.map(u => u.hostname))].sort(), [first, second].sort(), `${lang}: only the two player hosts`);
      await context.close();
    }
  } finally {
    await browser.close();
    server.kill();
  }
});
