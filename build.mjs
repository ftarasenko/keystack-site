// Static site generator: node build.mjs. Zero dependencies, see README.
import { cp, mkdir, rm, writeFile, copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { content } from './src/content.mjs';
import { createTemplates } from './src/template.mjs';

const root = import.meta.dirname;
const dist = resolve(root, 'dist');

import { siteUrl, base, requireSiteUrl } from './src/config.mjs';

if (requireSiteUrl()) {
  console.error('build: SITE_URL is not set (CI needs the public address, for canonical links and the sitemap)');
  process.exit(1);
}

const site = {base, url: path => `${siteUrl}${path}`};
const t = createTemplates(site);

await rm(dist, {recursive: true, force: true});
await mkdir(resolve(dist, 'assets/css'), {recursive: true});
await cp(resolve(root, 'public'), dist, {recursive: true});
await copyFile(resolve(root, 'src/styles.css'), resolve(dist, 'assets/css/styles.css'));

const write = async (file, body) => {
  const target = resolve(dist, file);
  await mkdir(resolve(target, '..'), {recursive: true});
  await writeFile(target, body);
};

for (const lang of ['ru', 'en']) await write(`${lang}/index.html`, t.home(content[lang]));
await write('index.html', t.root(content.ru, content.en));
await write('404.html', t.notFound(content.ru, content.en));
await write('.nojekyll', '');
await write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site.url('sitemap.xml')}\n`);

const alt = `<xhtml:link rel="alternate" hreflang="ru" href="${site.url('ru/')}"/><xhtml:link rel="alternate" hreflang="en" href="${site.url('en/')}"/><xhtml:link rel="alternate" hreflang="x-default" href="${site.url('ru/')}"/>`;
await write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${['ru', 'en'].map(l => `<url><loc>${site.url(l + '/')}</loc>${alt}</url>`).join('\n')}\n</urlset>\n`);

console.log(`build: dist/ ready, base ${base}, site ${siteUrl}`);
