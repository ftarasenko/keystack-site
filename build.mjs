import { mkdir, writeFile, copyFile } from 'node:fs/promises';
import { content } from './content.mjs';
import { design } from './design.mjs';
import { recipient } from './form-utils.js';

const out = new URL('./dist/', import.meta.url);
const escape = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const arrow = '<span aria-hidden="true">↗</span>';
const button = (url, text, secondary = false) => `<a class="button${secondary ? ' secondary' : ''}" href="${url}">${text}${arrow}</a>`;
const root = (variant, locale) => `/${variant}/${locale}/`;
const pages = variant => variant === 'a' ? ['', 'demo', 'pilot', 'quote'] : ['', 'demo', 'pilot'];

function layout(c, variant, page, body) {
  const base = root(variant, c.lang);
  const anchors = ['capabilities', 'solutions', 'security', 'support'];
  const title = page ? `${c.formTitle[page]} — KeyStack` : `KeyStack — ${c.hero}`;
  const localeRoute = lang => `${root(variant, lang)}${page ? `${page}/` : ''}`;
  return `<!doctype html><html lang="${c.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${escape(page ? c.formIntro[page] : c.intro)}"><meta name="color-scheme" content="light"><meta name="robots" content="noindex,nofollow"><title>${escape(title)}</title><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/site.css"><link rel="alternate" hreflang="ru" href="${localeRoute('ru')}"><link rel="alternate" hreflang="en" href="${localeRoute('en')}"><script type="module" src="/assets/site.js"></script></head>
  <body data-locale="${c.lang}" data-variant="${variant}" data-page="${page || 'home'}"><a class="skip-link" href="#main">${c.skip}</a>
  <header class="site-header"><div class="header-inner"><a class="brand" href="${base}" aria-label="KeyStack — ${c.home}"><span>KeyStack<span class="byline">by ITKey</span></span></a>
  <button class="menu-toggle" type="button" aria-controls="navigation" aria-expanded="false" aria-label="${c.menu}" data-open="${c.menu}" data-close="${c.close}"><span></span><span></span></button>
  <nav id="navigation" aria-label="${c.lang === 'ru' ? 'Основная навигация' : 'Main navigation'}"><div class="nav-links">${c.nav.map((label, i) => `<a href="${base}#${anchors[i]}">${label}</a>`).join('')}</div><div class="nav-end"><div class="locale" aria-label="${c.lang === 'ru' ? 'Язык' : 'Language'}"><a lang="ru" href="${localeRoute('ru')}" ${c.lang === 'ru' ? 'aria-current="true"' : ''}>RU</a><span aria-hidden="true">/</span><a lang="en" href="${localeRoute('en')}" ${c.lang === 'en' ? 'aria-current="true"' : ''}>EN</a></div><a class="nav-demo" href="${base}demo/">${c.lang === 'ru' ? 'Демо' : 'Get a demo'} ${arrow}</a></div></nav></div></header>
  <main id="main">${body}</main>
  <footer><div class="container"><div class="footer-top"><a class="brand" href="${base}"><span>KeyStack<span class="byline">by ITKey</span></span></a><p>${c.footerTag}</p><a class="email-link" href="mailto:${recipient}">${recipient} ${arrow}</a></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} ${c.legal}</span><span>${c.location}</span><div><a href="${base}demo/">${c.demoCTA}</a><a href="${base}pilot/">${c.pilotCTA}</a>${variant === 'a' ? `<a href="${base}quote/">${c.quoteCTA}</a>` : ''}</div></div></div></footer></body></html>`;
}

function diagram(c) {
  return `<figure class="architecture" aria-labelledby="architecture-title"><figcaption><span class="diagram-kicker">KeyStack / 26.2</span><span>${c.diagramCaption}</span></figcaption><h2 id="architecture-title">${c.architecture}</h2><div class="diagram"><div class="diagram-audience">${c.teams.map(text => `<span>${text}</span>`).join('')}</div><div class="diagram-connect" aria-hidden="true"><span>↓</span><span>↓</span></div><div class="platform"><div class="platform-heading"><b>KeyStack</b><span>OpenStack</span></div><div class="workloads">${c.workloads.map((text, i) => `<div><span class="node-icon" aria-hidden="true">${i ? '⎈' : '▤'}</span>${text}</div>`).join('')}</div><div class="governance">${c.governance}</div><div class="resources">${c.resources.map(text => `<span>${text}</span>`).join('')}</div><div class="lifecycle"><span>LCM</span><span>${c.lang === 'ru' ? 'Жизненный цикл платформы' : 'Platform lifecycle management'}</span></div></div><div class="diagram-connect single" aria-hidden="true">↓</div><div class="hardware"><span class="hardware-icon" aria-hidden="true">▰ ▰ ▰</span>${c.ownHardware}</div></div></figure>`;
}

function home(c, variant) {
  const base = root(variant, c.lang);
  return `<section class="hero container"><div class="hero-copy"><p class="eyebrow"><span class="status-dot"></span>${c.product} <span class="release">26.2</span></p><h1>${c.hero}</h1><p class="intro">${c.intro}</p><div class="actions">${button(`${base}demo/`, c.demoCTA)}${button(`${base}pilot/`, c.pilotCTA, true)}</div><div class="hero-foot"><span>OpenStack</span><span>Kubernetes as a Service</span><span>LCM</span></div></div>${diagram(c)}</section>
  <section class="section solutions container" id="solutions"><div class="section-heading"><p class="eyebrow">01 / ${c.solutionsLabel}</p><h2>${c.solutionsTitle}</h2></div><div class="segments">${c.segments.map((segment, i) => `<article class="segment"><div class="segment-label"><span>${segment.label}</span><span class="segment-number" aria-hidden="true">0${i + 1}</span></div><h3>${segment.title}</h3><p>${segment.text}</p><p class="subtle">${segment.detail}</p><a class="text-link" href="${base}pilot/">${c.pilotCTA} ${arrow}</a></article>`).join('')}</div></section>
  <section class="section capabilities" id="capabilities"><div class="container feature-layout"><div class="feature-heading"><p class="eyebrow">02 / ${c.featuresLabel}</p><h2>${c.featuresTitle}</h2><p>${c.featuresNote}</p><span class="version-tag">${c.release}</span></div><div class="feature-list">${c.features.map(([title, text], i) => `<article class="feature-row"><span class="feature-number">0${i + 1}</span><div><h3>${title}</h3><p>${text}</p></div><span class="feature-plus" aria-hidden="true">+</span></article>`).join('')}</div></div></section>
  <section class="section container security" id="security"><div><p class="eyebrow">03 / ${c.securityLabel}</p><h2>${c.securityTitle}</h2><p class="section-text">${c.securityText}</p></div><div class="security-detail"><ul class="control-list">${c.controls.map(text => `<li><span aria-hidden="true">↳</span>${text}</li>`).join('')}</ul>${c.certified ? `<aside class="certification"><h3>${c.certifiedTitle}</h3><p>${c.certified}</p><a class="text-link" href="https://keystack.ru/fstec.html">${c.certifiedLink} ${arrow}</a></aside>` : ''}</div></section>
  <section class="support" id="support"><div class="container support-inner"><div><p class="eyebrow">04 / ${c.supportLabel}</p><h2>${c.supportTitle}</h2><div class="support-orbit" aria-hidden="true"><span>OpenStack</span><b>ITKey</b><span>KeyStack</span></div></div><div><p class="support-text">${c.supportText}</p><ul class="service-list">${c.services.map((text, i) => `<li><span>0${i + 1}</span>${text}</li>`).join('')}</ul><a class="text-link" href="${base}pilot/">${c.contact} ${arrow}</a></div></div></section>
  <section class="section container case-study"><div class="case-identity"><span class="eyebrow">${c.caseLabel}</span><span class="case-wordmark">X5<span>Salt</span></span></div><div><h2>${c.caseTitle}</h2><p class="section-text">${c.caseText}</p><a class="text-link" href="https://www.osp.ru/resources/releases?rid=51409">${c.caseSource} ${arrow}</a></div></section>
  <section class="section demo-section"><div class="container"><div class="demo-heading"><div><p class="eyebrow">05 / ${c.demoLabel}</p><h2>${c.demoTitle}</h2></div><p class="section-text">${c.demoIntro}</p></div><ol class="demo-steps">${c.demoSteps.map(([title, text], i) => `<li><span class="step-number">0${i + 1}</span><h3>${title}</h3><p>${text}</p></li>`).join('')}</ol><div class="demo-bottom"><div><p>${c.demoDetail}</p><p class="subtle">${c.deployment}</p></div>${button(`${base}demo/`, c.demoCTA)}</div></div></section>
  <section class="commercial container"><div class="commercial-inner"><p class="eyebrow">${variant === 'a' ? (c.lang === 'ru' ? 'Ваше предложение' : 'Your proposal') : c.contact}</p><h2>${variant === 'a' ? c.quoteTitle : c.projectTitle}</h2><p>${variant === 'a' ? c.quoteText : c.projectText}</p>${variant === 'a' ? `<p>${c.quoteDetail}</p>` : ''}<div class="actions">${variant === 'a' ? button(`${base}quote/`, c.quoteCTA) : button(`${base}demo/`, c.demoCTA)}${button(`${base}pilot/`, c.pilotCTA, true)}</div><span class="commercial-symbol" aria-hidden="true">↗</span></div></section>`;
}

function field(c, name, {required = false, type = 'text', options, textarea = false, help = ''} = {}) {
  const label = `${c.fields[name]}${required ? ' *' : ` <span>(${c.optional})</span>`}`;
  const attributes = `id="${name}" name="${name}"${required ? ' required' : ''}${help ? ` aria-describedby="${name}-help"` : ''}`;
  const autocomplete = {name: 'name', company: 'organization', email: 'email'}[name];
  let input;
  if (options) input = `<select ${attributes}><option value="">${c.select}</option>${options.map(option => `<option>${option}</option>`).join('')}</select>`;
  else if (textarea) input = `<textarea ${attributes} rows="4" maxlength="2500"></textarea>`;
  else input = `<input ${attributes} type="${type}"${autocomplete ? ` autocomplete="${autocomplete}"` : ''}${type === 'number' ? ' min="1" max="1000000" step="1" inputmode="numeric"' : ' maxlength="250"'}>`;
  return `<div class="field${textarea ? ' full' : ''}"><label for="${name}">${label}</label>${input}${help ? `<p class="field-help" id="${name}-help">${help}</p>` : ''}<span class="field-error" id="${name}-error"></span></div>`;
}

function contact(c, variant, page) {
  const base = root(variant, c.lang);
  const fields = field(c, 'name', {required: true}) + field(c, 'company', {required: true}) + field(c, 'email', {required: true, type: 'email'}) + (page === 'demo' ? field(c, 'segment', {options: c.segmentOptions}) : page === 'pilot' ? field(c, 'placement', {options: c.placementOptions}) : field(c, 'hypervisors', {type: 'number', help: c.countHelp})) + (page === 'pilot' ? field(c, 'platform') + field(c, 'scale') : '') + field(c, 'task', {textarea: true, required: page === 'pilot'}) + (page === 'quote' ? field(c, 'services', {textarea: true}) : '');
  return `<section class="container contact-page"><div class="contact-story"><a class="back-link" href="${base}">← ${c.back}</a><p class="eyebrow">${c.formEyebrow[page]}</p><h1>${c.formTitle[page]}</h1><p class="intro">${c.formIntro[page]}</p><ol class="contact-notes">${c.formNotes[page].map((note, i) => `<li><span>0${i + 1}</span>${note}</li>`).join('')}</ol><aside class="contact-detail">${page === 'demo' ? `<p>${c.demoDetail}</p><p>${c.deployment}</p>` : page === 'quote' ? `<p>${c.quoteText}</p>` : `<p>${c.supportText}</p>`}</aside></div>
  <div class="form-panel"><form data-contact-form novalidate method="post"><fieldset disabled><legend>${c.formLegend}</legend><p class="required-note">${c.required}</p><div class="fields">${fields}</div><div class="form-status" role="status" aria-live="polite" tabindex="-1"></div><button class="button submit" type="submit">${c.prepare}${arrow}</button><p class="form-note">${c.formNote}</p></fieldset></form><noscript><p>${c.noScript} <a href="mailto:${recipient}">${recipient}</a></p></noscript><div class="email-fallback"><p>${c.emailFallback}</p><a href="mailto:${recipient}">${recipient}</a><button class="copy-email" type="button" data-copy-email>${c.copy}</button><span class="copy-status" role="status" aria-live="polite"></span></div></div></section>`;
}

await mkdir(new URL('assets/', out), {recursive: true});
for (const file of ['site.css', 'site.js', 'form-utils.js', 'favicon.svg', 'design.css']) await copyFile(new URL(file, import.meta.url), new URL(`assets/${file}`, out));
let count = 0;
for (const variant of ['a', 'b']) for (const c of Object.values(content)) for (const page of pages(variant)) {
  const directory = new URL(`${variant}/${c.lang}/${page ? `${page}/` : ''}`, out);
  await mkdir(directory, {recursive: true});
  await writeFile(new URL('index.html', directory), layout(c, variant, page, page ? contact(c, variant, page) : home(c, variant)));
  count++;
}
for (const locale of ['ru', 'en']) {
  const directory = new URL(`design/${locale}/`, out);
  await mkdir(directory, {recursive:true});
  await writeFile(new URL('index.html', directory), design(locale));
  count++;
}
await writeFile(new URL('index.html', out), `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>KeyStack — локальный прототип / Local preview</title><link rel="stylesheet" href="/assets/site.css"><link rel="icon" href="/assets/favicon.svg"></head><body><main class="preview-index container"><div class="brand"><span>KeyStack<span class="byline">by ITKey</span></span></div><p class="eyebrow">Локальный прототип · Local preview</p><h1>KeyStack.<br>Предпросмотр.</h1><div class="actions" style="margin-bottom:35px">${button('/design/ru/', 'Новый дизайн · RU')}${button('/design/en/', 'New design · EN', true)}</div><p>Вариант A — с запросом индивидуального расчёта. Вариант B — без ценового блока.</p><p>Variant A includes a tailored quote enquiry. Variant B has no pricing section.</p><div class="preview-options"><article><h2>Вариант A / Variant A</h2><p>С расчётом · With a quote enquiry</p><div class="actions">${button('/a/ru/', 'Русский')}${button('/a/en/', 'English', true)}</div></article><article><h2>Вариант B / Variant B</h2><p>Без ценового блока · Without pricing</p><div class="actions">${button('/b/ru/', 'Русский')}${button('/b/en/', 'English', true)}</div></article></div><p class="subtle">Письма не отправляются автоматически. Публикация не выполнялась.<br>Emails are not sent automatically. This website has not been published.</p></main></body></html>`);
console.log(`Built ${count + 1} static pages in dist/ (no dependencies or external assets).`);
