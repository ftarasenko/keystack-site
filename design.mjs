import { recipient } from './form-utils.js';
const copy = {
  ru: {
    nav: ['Платформа', 'Для кого', 'Безопасность'], demo: 'Запросить демонстрацию', pilot: 'Обсудить пилот',
    headline: 'Частное облако<br>на вашей<br><em>инфраструктуре</em>',
    intro: 'Платформа на базе OpenStack для управления вычислениями, сетями и дисками. Предоставляйте ВМ и Kubernetes-кластеры вашим командам — с LCM и поддержкой экспертов.',
    kicker: 'KeyStack 26.2 / Облачная платформа', art: 'Концептуальная архитектура', artTop: 'ВМ + Kubernetes', artMiddle: 'Облачная платформа', artBase: 'Ваша инфраструктура',
    rail: ['Виртуальные машины', 'Kubernetes as a Service', 'Жизненный цикл платформы'],
    platformLabel: '01 / Единая платформа', platformTitle: 'От оборудования —<br>к облачным ресурсам.', platformIntro: 'Вычисления, сети и диски. Управление ресурсами для команд и клиентов. Все возможности текущего предложения — в базовой поставке.',
    features: [['Ресурсы по запросу', 'Виртуальные машины, сети, диски и Kubernetes as a Service. Проекты, роли и квоты для команд и клиентов.'], ['Высокая доступность', 'Высокая доступность (HA) виртуальных машин и гипервизоров.'], ['Контроль жизненного цикла', 'LCM для развёртывания и операций жизненного цикла. Мониторинг, журналирование и аудит.']],
    segmentsLabel: '02 / Ваш сценарий', segmentsTitle: 'Ваше облако.<br>Ваша модель работы.',
    segments: [['Для предприятий', 'Облако для команд<br>разработки', 'Собственное оборудование. Единое управление ВМ, сетями, дисками и Kubernetes. Архитектурная экспертиза и миграция для перехода с VMware или развития собственной платформы.'], ['Для провайдеров', 'Основа вашего<br>IaaS-предложения', 'Инфраструктурный слой для облачных услуг и выделенных частных облаков клиентов. Команда ITKey помогает с архитектурой, внедрением и сопровождением.']],
    expertiseLabel: '03 / Экспертиза OpenStack', expertiseTitle: 'Платформа —<br>и команда рядом.', expertiseIntro: 'Архитектура, внедрение, кастомизация и миграция. Обновления и решение инцидентов в эксплуатации.',
    expertiseItems: [['Спроектировать', 'Архитектура и внедрение'], ['Развивать', 'LCM и обновления'], ['Эксплуатировать', 'Мониторинг и поддержка']], supportNote: 'Обращения принимаются круглосуточно. Состав услуг, режим обслуживания и сроки реакции и предоставления решения определяются договором и уровнем критичности.',
    caseLabel: 'Практический опыт / X5 Salt', caseTitle: 'Инфраструктура<br>за облаком X5.', caseText: 'X5 использует KeyStack как инфраструктурную основу облачной платформы Salt. В опубликованном отзыве X5 отмечает экспертизу команды ITKey.', caseLink: 'О проекте на OSP',
    securityLabel: '04 / Безопасность', securityTitle: 'Доступ под контролем.<br>Действия в поле зрения.',
    securityText: 'Ролевой доступ, корпоративные каталоги, сетевая фильтрация, защита соединений, управление секретами и аудит. Настройки и интеграции определяются архитектурой внедрения.',
    securityKeys: ['Ролевой доступ', 'Корпоративные каталоги', 'Защита соединений', 'Управление секретами', 'Сетевая фильтрация', 'Аудит действий'],
    certifiedTitle: 'Для регулируемых проектов — отдельная редакция',
    certified: 'Сертифицированная редакция ks2025.1-fstec-sberlinux: 4-й уровень доверия и 4-й класс защиты средств виртуализации. Применимость определяется требованиями системы и условиями поставки.', certLink: 'Редакция и сертификат',
    demoLabel: 'Следующий шаг', demoTitle: 'Сначала посмотрите.<br>Затем попробуйте сами.', demoText: 'Демонстрация полной версии, включая KaaS. Затем — полные права управления выделенным регионом примерно на две недели. Демо на нашей площадке бесплатно.',
    demoNote: 'GPU в текущую программу демонстрации не входит. Развёртывание на вашей инфраструктуре — профессиональная услуга с индивидуально согласованными условиями.',
    footer: 'Облачная платформа от ITKey', legal: 'ООО «Ключевые ИТ решения»', region: 'Российское предложение', skip: 'К содержанию'
  },
  en: {
    nav: ['Platform', 'Solutions', 'Security'], demo: 'Request a demo', pilot: 'Discuss a pilot',
    headline: 'Private cloud<br>on your<br><em>infrastructure</em>',
    intro: 'An OpenStack-based platform for compute, networking, and volumes. Deliver VMs and Kubernetes clusters to your teams, with lifecycle management and support from OpenStack experts.',
    kicker: 'KeyStack 26.2 / Cloud platform', art: 'Conceptual architecture', artTop: 'VMs + Kubernetes', artMiddle: 'Cloud platform', artBase: 'Your infrastructure',
    rail: ['Virtual machines', 'Kubernetes as a Service', 'Platform lifecycle management'],
    platformLabel: '01 / One platform', platformTitle: 'From hardware<br>to cloud resources.', platformIntro: 'Compute, networking, and volumes. Resource management for teams and customers. The capabilities in this offering are included in the base product.',
    features: [['Resources on demand', 'Virtual machines, networking, volumes, and Kubernetes as a Service. Projects, roles, and quotas for teams and customers.'], ['High availability', 'High availability (HA) for virtual machines and hypervisors.'], ['Lifecycle under control', 'LCM for deployment and platform lifecycle operations. Monitoring, logging, and auditing.']],
    segmentsLabel: '02 / Your use case', segmentsTitle: 'Your cloud.<br>Your way of working.',
    segments: [['For enterprises', 'Cloud resources for<br>development teams', 'Your own hardware. Unified management of VMs, networking, volumes, and Kubernetes. Architecture expertise and migration for moving from VMware or developing your own platform.'], ['For service providers', 'The foundation for<br>your IaaS offering', 'An infrastructure layer for cloud services and dedicated private clouds for your customers. ITKey helps with architecture, implementation, and ongoing support.']],
    expertiseLabel: '03 / OpenStack expertise', expertiseTitle: 'The platform.<br>And the people behind it.', expertiseIntro: 'Architecture, implementation, customization, and migration. Updates and incident resolution throughout operations.',
    expertiseItems: [['Design', 'Architecture & implementation'], ['Evolve', 'Lifecycle management & updates'], ['Operate', 'Monitoring & support']], supportNote: 'Support requests are accepted 24/7. Scope, coverage hours, response times, and solution delivery times are defined in the agreement and depend on incident priority. Support is provided in English.',
    caseLabel: 'In practice / X5 Salt', caseTitle: 'The infrastructure<br>behind X5’s cloud.', caseText: 'X5 uses KeyStack as the infrastructure foundation for its Salt cloud platform. In its published feedback, X5 highlights the expertise of the ITKey team.', caseLink: 'Read the project story on OSP (Russian)',
    securityLabel: '04 / Security', securityTitle: 'Control access.<br>See what happens.', securityText: 'Role-based access, corporate directories, network security rules, connection protection, secrets management, and auditing. Configuration and integrations are defined as part of the deployment architecture.',
    securityKeys: ['Role-based access', 'Corporate directories', 'Connection protection', 'Secrets management', 'Network security rules', 'Activity auditing'],
    demoLabel: 'Your next step', demoTitle: 'See it in action.<br>Then try it yourself.', demoText: 'A guided demo of the full platform, including KaaS. Then full administrative access to a dedicated region for approximately two weeks. The hosted demo is free of charge.',
    demoNote: 'GPU functionality is not included in the current demo. Deployment on your own infrastructure is a professional service with terms agreed individually.',
    footer: 'Cloud infrastructure by ITKey', legal: 'ITKey Tech Ltd', region: 'Dubai', skip: 'Skip to content'
  }
};

const arrow = '<span aria-hidden="true">↗</span>';
const slab = (x,y,w,h,d,id) => {
  const a = `${x},${y-h/2}`, b = `${x+w/2},${y}`, c = `${x},${y+h/2}`, e = `${x-w/2},${y}`;
  return `<g><path d="M${e} L${c} L${x},${y+h/2+d} L${x-w/2},${y+d}Z" fill="url(#side-${id})"/><path d="M${c} L${b} L${x+w/2},${y+d} L${x},${y+h/2+d}Z" fill="url(#edge-${id})"/><path d="M${a} L${b} L${c} L${e}Z" fill="url(#top-${id})" stroke="${id === 'blue' ? '#739dff' : '#69809f'}" stroke-opacity=".5" stroke-width="1"/></g>`;
};

function artwork(c) {
  const svg = `<svg viewBox="0 0 900 780" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="art-title art-desc"><title id="art-title">${c.art}</title><desc id="art-desc">${c.artTop}. KeyStack. ${c.artBase}. LCM.</desc><defs>
    <radialGradient id="ambient"><stop stop-color="#2862d8" stop-opacity=".32"/><stop offset="1" stop-color="#0c111c" stop-opacity="0"/></radialGradient>
    <linearGradient id="top-dark" x1="200" y1="250" x2="680" y2="600" gradientUnits="userSpaceOnUse"><stop stop-color="#35445a"/><stop offset=".5" stop-color="#1f2a3b"/><stop offset="1" stop-color="#142037"/></linearGradient>
    <linearGradient id="side-dark"><stop stop-color="#26344a"/><stop offset="1" stop-color="#101929"/></linearGradient><linearGradient id="edge-dark"><stop stop-color="#152037"/><stop offset="1" stop-color="#304361"/></linearGradient>
    <linearGradient id="top-blue" x1="290" y1="280" x2="650" y2="530" gradientUnits="userSpaceOnUse"><stop stop-color="#1b3f94"/><stop offset=".5" stop-color="#245be5"/><stop offset="1" stop-color="#164bca"/></linearGradient>
    <linearGradient id="side-blue"><stop stop-color="#17358c"/><stop offset="1" stop-color="#1a50cd"/></linearGradient><linearGradient id="edge-blue"><stop stop-color="#123375"/><stop offset="1" stop-color="#143a99"/></linearGradient>
    <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#82b1ff" stop-opacity="0"/><stop offset="1" stop-color="#82b1ff" stop-opacity=".65"/></linearGradient>
    <filter id="glow"><feGaussianBlur stdDeviation="5"/></filter><filter id="shadow"><feGaussianBlur stdDeviation="24"/></filter>
    <pattern id="mesh" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="matrix(1 .48 -1 .48 450 300)"><path d="M40 0H0V40" stroke="#8da7d1" stroke-opacity=".15" stroke-width=".7"/></pattern>
  </defs>
  <ellipse cx="500" cy="410" rx="390" ry="345" fill="url(#ambient)"/>
  <path d="M65 555 490 340 900 545 475 760Z" fill="url(#mesh)"/>
  <ellipse cx="505" cy="621" rx="250" ry="55" fill="#020610" opacity=".75" filter="url(#shadow)"/>
  ${slab(505,540,600,270,28,'dark')}
  <g stroke="#9fb7d9" stroke-width="1" opacity=".25"><path d="m253 536 251 113 253-113M281 520l223 100 225-100M310 506l194 87 195-87"/><path d="m374 480 261 118M431 455l262 118M319 506l262 118"/></g>
  <path d="m244 558 261 118 260-118" stroke="#5797ff" stroke-opacity=".7" stroke-width="2"/>
  <path d="m244 558 261 118 260-118" stroke="#2b75ff" stroke-width="5" opacity=".6" filter="url(#glow)"/>
  <g opacity=".48"><path d="M327 433V532M505 512V614M683 433V532" stroke="#5c94ff" stroke-dasharray="3 7"/><path d="m327 432 178 80 178-80" stroke="#6ba4ff"/></g>
  ${slab(505,405,510,230,29,'blue')}
  <path d="m289 405 216 96 216-96" stroke="#a8caff" stroke-width="1.5"/>
  <path d="m305 387 200 90 201-90M332 373l173 78 174-78" stroke="#91b8ff" opacity=".26"/>
  <g fill="#b2ceff" opacity=".7"><circle cx="381" cy="405" r="2"/><circle cx="410" cy="418" r="2"/><circle cx="440" cy="432" r="2"/><circle cx="469" cy="445" r="2"/></g>
  <path d="M337 290v96M505 365v100M673 290v96" stroke="#739cff" stroke-dasharray="3 7" opacity=".5"/>
  ${slab(505,270,440,198,27,'dark')}
  <path d="m313 270 192 86 192-86" stroke="#acc8ff" stroke-width="1.2" opacity=".6"/>
  ${slab(443,248,145,65,38,'dark')}${slab(571,248,145,65,38,'dark')}
  <path d="m395 249 48 22 47-22M523 249l48 22 47-22" stroke="#71a3ff" stroke-width="3"/>
  <path d="m395 249 48 22 47-22M523 249l48 22 47-22" stroke="#5492ff" stroke-width="5" opacity=".5" filter="url(#glow)"/>
  <g stroke="#b2cdff" stroke-width="1.4"><path d="m430 238 13-6 13 6-13 6Z M430 244l13 6 13-6M430 250l13 6 13-6"/><path d="m559 242 12-7 12 7v11l-12 7-12-7ZM571 235v25M559 242l12 7 12-7"/></g>
  <g stroke="#7993b5" opacity=".6"><path d="m647 221 82-41h78M710 406l64-32h34M718 572l56 28h34"/><circle cx="647" cy="221" r="3" fill="#a4c4ff"/><circle cx="710" cy="406" r="3" fill="#a4c4ff"/><circle cx="718" cy="572" r="3" fill="#a4c4ff"/></g>
  <g fill="#c4d2e9" font-family="Arial,Helvetica,sans-serif" font-size="13"><text x="732" y="168">${c.artTop}</text><text x="774" y="362">KeyStack</text><text x="716" y="626">${c.artBase}</text></g>
  <path d="M271 266 229 286V478l42 20" stroke="#6c8ab4" stroke-width="1.2"/><text x="185" y="386" fill="#9fb9df" font-size="13" letter-spacing="2" font-family="Arial,Helvetica,sans-serif">LCM</text>
  <g fill="#a8c3f2"><circle cx="229" cy="285" r="3"/><circle cx="229" cy="477" r="3"/></g>
  </svg>`;
  return `<figure class="d-art">${svg}<figcaption>${c.art} · KeyStack 26.2</figcaption></figure>`;
}

export function design(locale) {
  const c = copy[locale];
  const base = `/a/${locale}/`;
  const button = (label,page,secondary=false) => `<a class="d-button${secondary ? ' d-secondary' : ''}" href="${base}${page}/">${label}${arrow}</a>`;
  const securityIcon = '<svg viewBox="0 0 80 92" aria-hidden="true"><path d="M40 5 72 18v28c0 19-18 34-32 41C26 80 8 65 8 46V18Z"/><path d="m27 45 10 10 18-23"/></svg>';
  return `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="description" content="${c.intro}"><meta name="color-scheme" content="dark light"><title>KeyStack — ${locale === 'ru' ? 'Частное облако на вашей инфраструктуре' : 'Private cloud on your infrastructure'}</title><link rel="stylesheet" href="/assets/design.css"><link rel="icon" href="/assets/favicon.svg"><link rel="alternate" hreflang="ru" href="/design/ru/"><link rel="alternate" hreflang="en" href="/design/en/"></head><body><a class="d-skip" href="#main">${c.skip}</a>
  <div class="d-header-background"><header class="d-header d-wrap"><a href="/design/${locale}/" class="d-wordmark">KeyStack<span>by ITKey</span></a><nav aria-label="${locale === 'ru' ? 'Навигация' : 'Navigation'}">${c.nav.map((label,i) => `<a href="#${['platform','solutions','security'][i]}">${label}</a>`).join('')}</nav><div class="d-header-end"><div class="d-locale"><a href="/design/ru/" lang="ru" ${locale === 'ru' ? 'aria-current="true"' : ''}>RU</a><span>/</span><a href="/design/en/" lang="en" ${locale === 'en' ? 'aria-current="true"' : ''}>EN</a></div><a href="${base}demo/" class="d-header-demo">${locale === 'ru' ? 'Демо' : 'Get a demo'} ${arrow}</a></div></header></div>
  <main id="main"><div class="d-dark"><section class="d-hero d-wrap"><div class="d-hero-copy"><p class="d-kicker"><span></span>${c.kicker}</p><h1>${c.headline}</h1><p class="d-intro">${c.intro}</p><div class="d-actions">${button(c.demo,'demo')}${button(c.pilot,'pilot',true)}</div></div>${artwork(c)}<div class="d-hero-bottom"><span class="d-platform-note">Built on OpenStack</span><span class="d-scroll" aria-hidden="true">↓</span><span>VM / KaaS / LCM</span></div></section><div class="d-rail"><div class="d-wrap">${c.rail.map((label,i) => `<span><i aria-hidden="true">${['◇','⎈','↻'][i]}</i>${label}</span>`).join('')}</div></div></div>
  <section class="d-section d-wrap d-platform" id="platform"><div class="d-section-top"><p class="d-kicker">${c.platformLabel}</p><span class="d-release">KeyStack 26.2</span></div><div class="d-platform-intro"><h2>${c.platformTitle}</h2><p>${c.platformIntro}</p></div><div class="d-features">${c.features.map(([title,text],i) => `<article><div class="d-feature-icon" aria-hidden="true">${i === 0 ? '<svg viewBox="0 0 48 48"><path d="m7 14 17-9 17 9-17 9ZM7 24l17 9 17-9M7 34l17 9 17-9"/></svg>' : i === 1 ? '<svg viewBox="0 0 48 48"><path d="M9 29V16a7 7 0 0 1 7-7h14M39 19v13a7 7 0 0 1-7 7H18M24 3l6 6-6 6M24 33l-6 6 6 6"/></svg>' : '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17"/><path d="M24 12v13l9 5M3 24h7M38 24h7"/></svg>'}</div><h3>${title}</h3><p>${text}</p></article>`).join('')}</div></section>
  <section class="d-solutions" id="solutions"><div class="d-wrap"><div class="d-solutions-heading"><p class="d-kicker">${c.segmentsLabel}</p><h2>${c.segmentsTitle}</h2></div>${c.segments.map(([label,title,text],i) => `<article class="d-solution-row"><div class="d-solution-label"><span>0${i+1}</span>${label}</div><h3>${title}</h3><div><p>${text}</p><a class="d-text-link" href="${base}pilot/">${c.pilot} ${arrow}</a></div></article>`).join('')}</div></section>
  <section class="d-expertise d-wrap d-section"><div class="d-expertise-intro"><p class="d-kicker">${c.expertiseLabel}</p><h2>${c.expertiseTitle}</h2><p>${c.expertiseIntro}</p></div><div class="d-expertise-flow">${c.expertiseItems.map(([title,text],i) => `<div><span class="d-flow-point" aria-hidden="true">${i === 2 ? '↗' : '→'}</span><h3>${title}</h3><p>${text}</p></div>`).join('')}</div><p class="d-support-note">${c.supportNote}</p></section>
  <section class="d-case"><div class="d-wrap d-case-inner"><div class="d-case-mark" aria-hidden="true"><span>X5</span><span>/ Salt</span></div><div class="d-case-story"><p class="d-kicker">${c.caseLabel}</p><h2>${c.caseTitle}</h2><p>${c.caseText}</p><a class="d-text-link" href="https://www.osp.ru/resources/releases?rid=51409">${c.caseLink} ${arrow}</a></div></div></section>
  <section class="d-security d-section d-wrap" id="security"><div><p class="d-kicker">${c.securityLabel}</p><h2>${c.securityTitle}</h2><p>${c.securityText}</p>${c.certified ? `<aside class="d-cert"><h3>${c.certifiedTitle}</h3><p>${c.certified}</p><a class="d-text-link" href="https://keystack.ru/fstec.html">${c.certLink} ${arrow}</a></aside>` : ''}</div><div class="d-security-visual"><div class="d-security-core">${securityIcon}</div><ul>${c.securityKeys.map(text => `<li><span aria-hidden="true">+</span>${text}</li>`).join('')}</ul></div></section>
  <section class="d-demo"><div class="d-wrap d-demo-inner"><p class="d-kicker">${c.demoLabel}</p><div class="d-demo-heading"><h2>${c.demoTitle}</h2><span class="d-large-arrow" aria-hidden="true">↗</span></div><div class="d-demo-bottom"><div><p>${c.demoText}</p><p class="d-demo-note">${c.demoNote}</p></div><div class="d-actions">${button(c.demo,'demo')}${button(c.pilot,'pilot',true)}</div></div></div></section></main>
  <footer class="d-footer d-wrap"><div><a class="d-wordmark" href="/design/${locale}/">KeyStack<span>by ITKey</span></a><p>${c.footer}</p></div><a class="d-footer-email" href="mailto:${recipient}">${recipient} ${arrow}</a><div class="d-legal"><span>© 2026 ${c.legal}</span><span>${c.region}</span></div></footer></body></html>`;
}
