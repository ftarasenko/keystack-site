import { recipient } from './form-utils.js';
import { mkdir, writeFile, readFile, copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const moduleFlag = process.argv.indexOf('--module');
const { chromium } = await import(moduleFlag >= 0 ? pathToFileURL(resolve(process.argv[moduleFlag + 1])).href : 'playwright');
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4321';
const output = resolve(import.meta.dirname, 'qa');
await mkdir(resolve(output, 'screenshots'), {recursive:true});
const previous = process.argv.includes('--only-failed') ? JSON.parse(await readFile(resolve(output,'browser-results.json'),'utf8')) : null;
const retryKeys = previous ? new Set(previous.failures.map(({route,width}) => `${route}@${width}`)) : null;
if (previous) await copyFile(resolve(output,'browser-results.json'),resolve(output,'browser-results-before-retry.json'));
const browser = await chromium.launch({headless:true, ...(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {})});
const results = [...(previous?.results || [])];
const failures = [];
const errors = [];
const external = new Set();
try {
  for (const width of [375, 1280]) {
    const context = await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1,reducedMotion:'reduce'});
    await context.addInitScript(() => {history.scrollRestoration = 'manual';});
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => {if (/^https?:/.test(request.url()) && !request.url().startsWith(base)) external.add(request.url());});
    for (const variant of ['a', 'b']) for (const locale of ['ru','en']) for (const kind of ['', 'demo', 'pilot', ...(variant === 'a' ? ['quote'] : [])]) {
      const route = `/${variant}/${locale}/${kind ? `${kind}/` : ''}`;
      if (retryKeys && !retryKeys.has(`${route}@${width}`)) continue;
      try {
        const response = await page.goto(`${base}${route}`);
        assert.equal(response.status(),200);
        await page.waitForLoadState('networkidle');
        const dimensions = await page.evaluate(() => ({viewport:innerWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth}));
        assert.ok(dimensions.scroll <= width && dimensions.body <= width, `${route} at ${width}: overflow ${JSON.stringify(dimensions)}`);
        assert.equal(await page.locator('h1').count(),1);
        const otherLocale = locale === 'ru' ? 'en' : 'ru';
        const localeLink = page.locator(`.locale a[lang="${otherLocale}"]`);
        assert.equal(await localeLink.getAttribute('href'), `/${variant}/${otherLocale}/${kind ? `${kind}/` : ''}`);
        if (width === 375) {
          const menu = page.locator('.menu-toggle');
          assert.equal(await menu.getAttribute('aria-expanded'),'false');
          assert.equal(await page.locator('#navigation').isVisible(),false);
          await menu.click();
          assert.equal(await menu.getAttribute('aria-expanded'),'true');
          assert.equal(await page.locator('#navigation').isVisible(),true);
          await page.keyboard.press('Escape');
          assert.equal(await menu.getAttribute('aria-expanded'),'false');
          assert.equal(await menu.evaluate(node => node === document.activeElement),true);
        }
        if (!kind) {
          for (const target of ['demo','pilot']) {
            const cta = page.locator(`.hero-copy a[href="/${variant}/${locale}/${target}/"]`);
            assert.equal(await cta.isVisible(),true);
            const box = await cta.boundingBox();
            assert.ok(box.x >= 0 && box.x + box.width <= width);
          }
        } else {
          assert.equal(await page.locator('fieldset').isEnabled(),true);
          assert.equal(await page.locator('form').evaluate(form => form.checkValidity()),false);
          await page.locator('button[type=submit]').click();
          assert.equal(await page.locator('[aria-invalid=true]').count(),kind === 'pilot' ? 4 : 3);
          assert.equal(page.url(),`${base}${route}`);
          await page.locator('#name').fill('   ');
          await page.locator('#company').fill('Example & Company');
          await page.locator('#email').fill('invalid-email');
          assert.equal(await page.locator('form').evaluate(form => form.checkValidity()),false);
          await page.locator('button[type=submit]').click();
          assert.equal(await page.locator('#name').getAttribute('aria-invalid'),'true');
          assert.equal(await page.locator('#email').getAttribute('aria-invalid'),'true');
          if (kind === 'quote') {
            await page.locator('#hypervisors').fill('-2');
            assert.equal(await page.locator('form').evaluate(form => form.checkValidity()),false);
            await page.locator('button[type=submit]').click();
            assert.equal(await page.locator('#hypervisors').getAttribute('aria-invalid'),'true');
          }
          assert.equal(await page.locator('#name').getAttribute('aria-invalid'),'true');
          assert.equal(await page.locator('#email').getAttribute('aria-invalid'),'true');
          assert.equal(await page.locator('.form-status.success').count(),0);
          assert.equal(page.url(),`${base}${route}`);
          assert.equal(new URL(page.url()).search,'');
          assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length),0);
          assert.equal(await page.locator('[data-copy-email]').isVisible(),true);
          assert.equal(await page.locator('.email-fallback a').getAttribute('href'),`mailto:${recipient}`);
          await page.reload();
          await page.waitForLoadState('networkidle');
          assert.equal(await page.locator('#name').inputValue(),'');
        }
        await page.evaluate(() => {document.activeElement?.blur(); window.scrollTo({top:0,left:0,behavior:'instant'});});
        await page.waitForFunction(() => window.scrollY === 0, undefined, {timeout:5000});
        await page.screenshot({path:resolve(output,'screenshots',`${variant}-${locale}-${kind || 'home'}-${width}.png`),fullPage:true});
        if (!kind && variant === 'a') await page.screenshot({path:resolve(output,'screenshots',`hero-${locale}-${width}.png`)});
        results.push({route,width,status:'PASS'});
      } catch (error) {failures.push({route,width,error:error.message});}
    }
    await context.close();
  }
} finally {await browser.close();}
await writeFile(resolve(output,'browser-results.json'),JSON.stringify({results,failures,errors,externalRequests:[...external],retryCases:retryKeys ? [...retryKeys] : []},null,2));
console.log(`Browser QA: ${results.length}/28 routes/widths PASS; ${failures.length} failures; ${errors.length} JS errors; ${external.size} external requests. Valid submit and clipboard writes excluded.`);
for (const failure of failures) console.log(`${failure.route} @${failure.width}: ${failure.error}`);
assert.equal(failures.length,0);
assert.equal(errors.length,0);
assert.equal(external.size,0);
