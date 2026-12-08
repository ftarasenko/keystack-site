import { readFileSync } from 'node:fs';
import { links, videos, vkOwner } from './content.mjs';

const partial = name => readFileSync(new URL(`./partials/${name}`, import.meta.url), 'utf8').trim();
const escape = value => String(value).replace(/[&<>"']/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch]));
const lines = (list, glue = '<br>') => list.map(escape).join(glue);

const cube = size => `<svg class="brand-cube" width="${size}" height="${size}" viewBox="0 0 40 40" fill="none" aria-hidden="true"><polygon points="20,3 36,12 20,21 4,12" fill="#927bf8"/><polygon points="4,12 20,21 20,37 4,28" fill="#7256f5"/><polygon points="36,12 20,21 20,37 36,28" fill="#5438d6"/></svg>`;
const chevronNE = size => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>`;
const arrow = (dir) => `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${dir === 'left' ? '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>' : '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>'}</svg>`;

// `site` = {base: '/keystack-site/', origin: 'https://user.github.io', url: path => absolute}
export function createTemplates(site) {
  const path = (...parts) => `${site.base}${parts.join('')}`;
  const asset = file => path('assets/', file);
  const external = (c, text, cls, extra = '') => `<a href="${links.docs}" target="_blank" rel="noopener noreferrer" class="${cls}"${extra}>${text}<span class="sr-only"> (${escape(c.external)})</span></a>`;
  const outLink = (c, href, inner, cls, extra = '') => `<a href="${href}" target="_blank" rel="noopener noreferrer" class="${cls}"${extra}>${inner}<span class="sr-only"> (${escape(c.external)})</span></a>`;

  // Click-to-load: the poster is drawn with the site's own CSS. assets/video.js swaps in the
  // player (VK Video or YouTube) on a click; without it the poster and the buttons are plain links.
  function videoSection(c) {
    const v = c.video;
    const own = videos[c.lang];
    const alt = videos[c.lang === 'ru' ? 'en' : 'ru'];
    const order = own.player === 'vk' ? ['vk', 'yt'] : ['yt', 'vk'];
    const play = `<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><polygon points="8,5 19,12 8,19" fill="currentColor"/></svg>`;
    const buttons = order.map((key, i) => outLink(c, own[key], `${escape(v.watch)}&nbsp;${escape(v.platforms[key])}`, i ? 'btn btn-outline' : 'btn btn-primary', ` data-link="${key}"`)).join('');
    const altLinks = ['vk', 'yt'].map(key => outLink(c, alt[key], escape(v.platforms[key]), 'btn btn-outline btn-small', ` lang="${alt.lang}"`)).join('');
    const items = own.highlights.map(item => `<li>${escape(item)}</li>`).join('');
    const switcher = order.map(key => `<button type="button" class="player-choice" data-provider="${key}" aria-pressed="${key === own.player}">${escape(v.platforms[key])}</button>`).join('');
    const poster = outLink(c, own[own.player], `<span class="poster-meta">${own.lang.toUpperCase()} · ${escape(own.duration)}</span><span class="poster-play">${play}</span><span class="poster-brand">${cube(28)}<span>KeyStack</span></span>`, 'video-poster', ' data-video-poster').replace(/<span class="sr-only">[^<]*<\/span>/, `<span class="sr-only">${escape(v.play)}: ${escape(own.title)}</span>`);
    return `<section class="video-band" id="video" aria-labelledby="videoTitle">
<div class="container">
<div class="video-header"><h2 class="section-heading" id="videoTitle">${lines(v.title)}</h2><p class="video-subline">${lines(v.sub)}</p></div>
<article class="video-main" aria-label="${escape(v.label)}">
<div class="video-player" data-video data-default="${own.player}" data-vk-owner="${vkOwner}" data-vk-id="${own.vkId}" data-yt-id="${own.ytId}" data-title="${escape(own.title)}" data-lang="${own.lang}">
<div class="video-frame" data-video-frame>${poster}</div>
<div class="player-switch" role="group" aria-label="${escape(v.playerLabel)}" hidden><span class="player-switch-label" aria-hidden="true">${escape(v.playerLabel)}</span>${switcher}</div>
</div>
<div class="video-info">
<h3 class="video-title" lang="${own.lang}">${escape(own.title)}</h3>
<p class="video-text">${escape(own.text)}</p>
<p class="video-meta-label">${escape(v.highlights)}</p>
<ul class="video-list">${items}</ul>
<div class="video-actions">${buttons}</div>
<p class="video-meta">${escape(v.duration)}: ${escape(own.duration)}</p>
</div>
</article>
<div class="video-alt" role="group" aria-label="${escape(v.altLinks)}">
<div class="video-alt-text"><p class="video-alt-label">${escape(v.altLabel)} · ${escape(alt.duration)}</p><p class="video-alt-title" lang="${alt.lang}">${escape(alt.title)}</p></div>
<div class="video-alt-links">${altLinks}</div>
</div>
<p class="video-note">${escape(v.disclosure)} ${escape(v.note)}</p>
</div>
</section>
`;
  }
  const docsBtn = (c, cls = 'btn btn-outline') => external(c, escape(c.docs), cls);
  const demoBtn = (c, cls = 'btn btn-primary') => `<a href="${links.demo}" class="${cls}">${escape(c.demo)}</a>`;

  const localeSwitch = c => {
    const item = lang => `<a lang="${lang}" hreflang="${lang}" href="${path(lang, '/')}"${c.lang === lang ? ' aria-current="true"' : ''}>${lang.toUpperCase()}</a>`;
    return `<div class="locale" role="group" aria-label="${escape(c.localeLabel)}">${item('ru')}<span aria-hidden="true">/</span>${item('en')}</div>`;
  };

  function head(c, {title, description, canonicalPath, alternates = true, robots = ''}) {
    const url = site.url(canonicalPath);
    return `<!doctype html>
<html lang="${c.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta name="color-scheme" content="light">
<meta name="theme-color" content="#f7f5f4">${robots ? `\n<meta name="robots" content="${robots}">` : ''}
<link rel="canonical" href="${url}">${alternates ? `
<link rel="alternate" hreflang="ru" href="${site.url('ru/')}">
<link rel="alternate" hreflang="en" href="${site.url('en/')}">
<link rel="alternate" hreflang="x-default" href="${site.url('ru/')}">` : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="KeyStack">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${c.lang === 'ru' ? 'ru_RU' : 'en_US'}">
<link rel="icon" href="${asset('favicon.svg')}" type="image/svg+xml">
<link rel="stylesheet" href="${asset('css/styles.css')}">
<noscript><style>.benefit-rule,.timeline-rule,.node-ring,.option-visual svg{transform:none!important}.benefit-body,.solution-card,.node-label,.pill,.option-card{opacity:1!important;transform:none!important}</style></noscript>
<script src="${asset('site.js')}" defer></script>
<script src="${asset('video.js')}" defer></script>
</head>`;
  }

  function home(c) {
    const nav = c.nav.map(([id, label]) => `<a href="#${id}" class="nav-link">${escape(label)}</a>`).join('');
    const footerNav = c.footerLinks.map(([id, label]) => `<a href="#${id}" class="footer-link">${escape(label)}</a>`).join('');
    const caps = c.caps.map(cap => `<article class="cap-card"><div class="cap-visual"><img src="${asset('img/' + cap.img)}" width="1599" height="699" loading="lazy" decoding="async" alt="${escape(cap.alt)}"></div><h2 class="cap-title">${escape(cap.title)}</h2><p class="cap-text">${escape(cap.text)}</p></article>`).join('\n');
    const benefits = c.benefits.map(([title, text]) => `<div class="benefit-col" data-reveal><div class="benefit-rule"></div><div class="benefit-body"><h2 class="benefit-title">${escape(title)}</h2><p class="benefit-text">${escape(text)}</p></div></div>`).join('\n');
    const [s1, s2, s3] = c.solutions;
    const solutions = `<article class="solution-card"><div class="solution-visual solution-visual--server"><img src="${asset('img/solution-server.jpg')}" loading="lazy" decoding="async" alt="${escape(s1.alt)}"></div><h3 class="solution-title">${escape(s1.title)}</h3><p class="solution-text">${escape(s1.text)}</p></article>
<article class="solution-card"><div class="solution-visual solution-visual--cloud" role="img" aria-label="${escape(s2.alt)}">${partial('cloud-arch.svg.html')}</div><h3 class="solution-title">${escape(s2.title)}</h3><p class="solution-text">${escape(s2.text)}</p></article>
<article class="solution-card"><div class="solution-visual solution-visual--kaas" role="img" aria-label="${escape(s3.alt)}">${partial('kaas.html')}</div><h3 class="solution-title">${escape(s3.title)}</h3><p class="solution-text">${escape(s3.text)}</p></article>`;
    const nodes = c.lifecycle.map(label => `<div class="timeline-node"><span class="node-ring" aria-hidden="true"></span><span class="node-label">${escape(label)}</span></div>`).join('');
    const [p0, p1, p2] = c.pills;
    return `${head(c, {title: c.title, description: c.description, canonicalPath: `${c.lang}/`})}
<body>
<a class="skip-link" href="#main">${escape(c.skip)}</a>
<section class="hero-band">
<div class="container">
<header class="nav">
<div class="nav-left">
<a href="#top" class="brand" aria-label="${escape(c.homeLabel)}">${cube(40)}<span class="brand-wordmark">KeyStack</span></a>
<nav class="nav-links" aria-label="${escape(c.navLabel)}">${nav}</nav>
</div>
<div class="nav-actions">${localeSwitch(c)}${docsBtn(c)}${demoBtn(c)}</div>
<button class="mobile-menu-btn" id="menuToggle" type="button" aria-expanded="false" aria-controls="mobileDrawer"><span>${escape(c.menu)}</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/></svg></button>
</header>
<div class="mobile-drawer" id="mobileDrawer">
<nav class="mobile-drawer-links" aria-label="${escape(c.navLabel)}">${nav}</nav>
${localeSwitch(c)}
<div class="mobile-drawer-actions">${docsBtn(c)}${demoBtn(c)}</div>
</div>
<main id="main">
<div class="hero-content" id="top">
<h1 class="hero-title">${c.hero.map(l => `<span class="hero-line-wrap"><span class="hero-line">${escape(l)}</span></span>`).join('')}</h1>
<p class="hero-lead">${escape(c.lead)}</p>
<div class="hero-actions">${docsBtn(c)}${demoBtn(c)}</div>
</div>
<div class="capabilities-grid" id="capabilities">
${caps}
</div>
</main>
</div>
</section>
<section class="benefits-band" aria-label="${escape(c.benefitsLabel)}">
<div class="container"><div class="benefits-grid">
${benefits}
</div></div>
</section>
<section class="solutions-band" id="solutions">
<div class="container"><div class="solutions-header"><div class="solutions-header-right">
<h2 class="section-heading">${lines(c.solutionsTitle)}</h2>
<p class="solutions-subline">${lines(c.solutionsSub)}</p>
<div class="solutions-arrows">
<button type="button" class="circle-btn circle-btn--left" id="solPrev" aria-label="${escape(c.prev)}">${arrow('left')}</button>
<button type="button" class="circle-btn circle-btn--right" id="solNext" aria-label="${escape(c.next)}">${arrow('right')}</button>
</div></div></div></div>
<div class="solutions-track-wrap" id="solTrackWrap" tabindex="0" role="region" aria-label="${escape(c.solutionsRegion)}">
<div class="solutions-track" data-reveal>
${solutions}
</div></div>
</section>
${videoSection(c)}<section class="lifecycle-band" id="lifecycle" data-reveal>
<div class="container"><h2 class="section-heading">${escape(c.lifecycleTitle)}</h2><p class="lifecycle-subline">${lines(c.lifecycleSub)}</p></div>
<div class="timeline-stage"><div class="timeline-rule" aria-hidden="true"></div><div class="timeline-nodes">${nodes}</div></div>
<div class="lifecycle-pills"><span class="pill pill--light">${escape(p0)}</span><span class="pill pill--light">${escape(p1)}</span><span class="pill pill--day2"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><polygon points="12,2 22,7.5 12,13 2,7.5" fill="#ffffff"/><polygon points="2,7.5 12,13 12,22 2,16.5" fill="rgba(255,255,255,0.75)"/><polygon points="22,7.5 12,13 12,22 22,16.5" fill="rgba(255,255,255,0.5)"/></svg>${escape(p2)}</span></div>
</section>
<section class="closing-band">
<div class="container">
<div class="closing-header">
<h2 class="closing-title">${lines(c.closingTitle)}</h2>
<p class="closing-subline">${escape(c.closingText)}</p>
<div class="closing-actions">${demoBtn(c)}${external(c, chevronNE(18), 'circle-btn circle-btn--ne', ` aria-label="${escape(c.docsGo)}"`).replace(/<span class="sr-only">[^<]*<\/span>/, '')}</div>
</div>
<div class="option-cards" data-reveal>
<a href="${links.demo}" class="option-card"><span class="k-badge" aria-hidden="true">K</span><h3 class="option-title">${escape(c.optionDemo[0])}</h3><p class="option-subline">${lines(c.optionDemo[1])}</p><div class="option-visual" aria-hidden="true">${partial('option-demo.svg.html')}</div></a>
${external(c, `<span class="k-badge" aria-hidden="true">K</span><h3 class="option-title">${escape(c.optionDocs[0])}</h3><p class="option-subline">${lines(c.optionDocs[1])}</p><div class="option-visual" aria-hidden="true">${partial('option-docs.svg.html')}</div>`, 'option-card')}
</div>
</div>
</section>
<footer class="footer-band">
<div class="footer-inner">
<div class="footer-top">
<div class="footer-brand"><a href="#top" class="brand" aria-label="${escape(c.topLabel)}">${cube(36)}<span class="brand-wordmark">KeyStack</span></a></div>
<div class="footer-links-wrap">
<div class="footer-link-col">${footerNav}</div>
<div class="footer-link-col">${external(c, escape(c.docs), 'footer-link')}<a href="${links.demo}" class="footer-link">${escape(c.contacts)}</a></div>
</div>
<div class="footer-contact"><a href="${links.demo}">${links.email}</a></div>
</div>
<div class="footer-rule"></div>
<div class="footer-bottom"><span>${escape(c.copyright)}</span>${localeSwitch(c)}</div>
</div>
</footer>
</body>
</html>
`;
  }

  function notFound(ru, en) {
    const block = (c, tag) => `<div lang="${c.lang}"><${tag}>${escape(c.notFound.title)}</${tag}><p>${escape(c.notFound.text)}</p><div class="hero-actions"><a class="btn btn-primary" href="${path(c.lang, '/')}">${escape(c.notFound.home)}</a>${docsBtn(c)}</div></div>`;
    return `${head(ru, {title: `${ru.notFound.title} / ${en.notFound.title} — KeyStack`, description: ru.description, canonicalPath: '404.html', alternates: false, robots: 'noindex'})}
<body>
<main class="page-simple"><div class="container">
<a href="${path('ru/')}" class="brand" aria-label="${escape(ru.homeLabel)}">${cube(40)}<span class="brand-wordmark">KeyStack</span></a>
${block(ru, 'h1')}
<hr style="border:0;border-top:1px solid var(--border-paper);margin:40px 0;max-width:560px">
${block(en, 'h2')}
</div></main>
</body>
</html>
`;
  }

  function root(ru, en) {
    return `${head(ru, {title: 'KeyStack', description: ru.description, canonicalPath: '', robots: 'noindex'}).replace('</head>', `<meta http-equiv="refresh" content="0; url=${path('ru/')}">\n</head>`)}
<body>
<main class="page-simple"><div class="container">
<a href="${path('ru/')}" class="brand" aria-label="KeyStack">${cube(40)}<span class="brand-wordmark">KeyStack</span></a>
<h1>KeyStack</h1>
<div class="hero-actions"><a class="btn btn-primary" lang="ru" href="${path('ru/')}">Русский</a><a class="btn btn-outline" lang="en" href="${path('en/')}">English</a></div>
</div></main>
</body>
</html>
`;
  }

  return {home, notFound, root};
}
