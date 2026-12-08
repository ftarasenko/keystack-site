# Copy sources

Every claim on the homepage, where it comes from, and what was changed after checking.
"Brief" is the Juice-1 handoff brief (the only facts the design was allowed to use).
Docs pages are under `https://docs.keystack.ru/ru/latest/`.

## Claims kept

| Claim on the page | Source |
| --- | --- |
| KeyStack is ITKey's cloud platform on OpenStack for private and public clouds | Brief; https://docs.keystack.ru/ru/latest/product/architecture.html |
| Brings together management of virtual machines, networks and storage | Brief; https://docs.keystack.ru/ru/latest/product/architecture.html |
| KeyLCM automates cloud deployment and operations after launch (Day 2) | Brief; https://docs.keystack.ru/ru/latest/administration/admin-guide.html (section "Операции второго дня"); https://docs.keystack.ru/ru/latest/product/architecture/lcm.html ("подготавливает физические серверы, организует и автоматизирует развёртывание регионов и операции эксплуатации") |
| Region configuration lives in Git, most operations run in CI/CD pipelines (pills "Configuration in Git", "CI/CD pipelines") | https://docs.keystack.ru/ru/latest/product/architecture/lcm.html |
| Lifecycle steps: server preparation, region deployment, operations | https://docs.keystack.ru/ru/latest/product/architecture/lcm.html |
| Management of infrastructure in several data centres | Brief; https://docs.keystack.ru/ru/latest/installation/adminui-multiregion-configuration.html (an extra region connects to the Admin Portal when it was deployed by the same LCM node or shares the same Vault/Secman) |
| Management of Kubernetes infrastructure (KaaS) | Brief; https://keystack.ru/ (product page). Not described on docs.keystack.ru, see open decision 2 |
| Project networks, subnets, routers managed through Neutron | https://docs.keystack.ru/ru/latest/product/architecture/networks.html |
| Routers with NAT (SNAT) and Floating IP | https://docs.keystack.ru/ru/latest/product/architecture/networks.html ("централизованный NAT", "Floating IP обеспечивает трансляцию внешнего адреса") |
| Load balancing (Octavia, optional) | https://docs.keystack.ru/ru/latest/administration/octavia-administration.html ("опциональный сервис… По умолчанию Octavia отключена") |
| VMs on the KVM hypervisor | https://docs.keystack.ru/ru/latest/product/architecture/data-plane.html |
| Resources set by instance types (flavors) and project quotas | https://docs.keystack.ru/ru/latest/administration/vm-administration-flavors.html; https://docs.keystack.ru/ru/latest/administration/project-quotas.html |
| Volumes attached to VMs, size can be extended | https://docs.keystack.ru/ru/latest/administration/cinder.html ("Расширение тома", "Расширение подключённого тома"; for the attached case "при поддержке данной функции") |
| Onboarding video section: title, short description, four highlights, durations 8:43 (RU) and 7:21 (EN), AI narration and fictional-data note | Published video notes of the onboarding v2 release (title and description rewritten for the site). Own-language links: VK Video and YouTube per language; the other language is an alternate. Durations from the published pages (VK embed 523 s for the RU video) |
| Documentation link | Brief: https://docs.keystack.ru/ |
| Demo link | Brief: mailto:info@keystack.ru |

## Claims removed or reworded

| Was | Now | Why |
| --- | --- | --- |
| "Полная изоляция" / "full isolation" (cloud infrastructure card) | removed | Not in the brief or the docs as a product claim. Docs only say tenant traffic is separated by VLAN or VXLAN/GRE in the network layer |
| KaaS: "развёртывание, масштабирование и обновление кластеров" | "Управление инфраструктурой Kubernetes (KaaS)" | No docs URL for a cluster lifecycle claim. Only the brief's wording is kept |
| "NAT-шлюзы" / "NAT gateways" | routers with NAT and Floating IP | The docs describe virtual routers with NAT, not gateways as a product |
| "Балансировка нагрузки" without a qualifier | "(Octavia, опционально)" | Octavia is off by default |
| "Гибкое управление вычислительными ресурсами" | flavors and project quotas | Replaced by what the docs describe |
| "Единое управление ... между несколькими ЦОД" | extra regions connect to one Admin Portal | Matches the multi-region page |
| Lifecycle "Проектирование / Day 0 / Day 1" | "Подготовка серверов / Развёртывание регионов", Git and CI/CD pills | Day 0 and Day 1 are not in the brief or the docs. Day 2 is in the brief |
| Nav "Продукты" and "О нас" | "Возможности" and "Жизненный цикл" | The sections are capabilities and the lifecycle, not products or an About page |
| Form pages (demo, pilot, quote), A/B switcher, concept pages from the prototype | dropped | The brief has two actions only: a docs link and a mailto link |

## Contact address

This site uses `info@keystack.ru` for «Запросить демо»: the brief names it and it is the address on keystack.ru.
An earlier draft used a sales address on the ITKey domain; that address is not used, and `check.mjs` rejects any
`@itkey.com` address so it cannot come back.

## Company details

The footer says "© KeyStack, ITKey" only. The legal entity (ООО «Ключевые ИТ решения»; disclosure page
https://itkey.com/raskrytie-informatsii/) is not on the page, see open decision 4.

## Open decisions

1. Privacy policy: no verified ITKey URL was found (guessed paths returned 404, neither keystack.ru nor itkey.com links one),
   so the page has no privacy link. It matters once a form or analytics is added. Needs the owner to name the URL.
2. KaaS wording: confirm the brief's one-line wording against keystack.ru, or supply a docs URL for more.
3. Headline "Гибкая облачная платформа": "flexible" is from the Juice-1 design, not the brief. Keep or drop.
4. Legal entity line in the footer: add it, or keep the short copyright.
5. Custom domain: when chosen, set the Pages custom domain; no code change (the workflow takes the address from Pages).

## Onboarding videos

- Four owner-supplied links: VK 456239017 and YouTube y3dxXwkeh7A are Russian; VK 456239018 and YouTube Lsa6JsY268s are English.
- Language identified from the YouTube page titles; the VK pages need a sign-in, so VK follows the pairing and order of the links and the VK embed durations (523 s for 456239017 matches the 8:43 Russian cut).
- Click-to-load: a CSS poster plus public/assets/video.js (no inline handlers). Nothing from VK or YouTube loads before a click; the click injects one iframe from vkvideo.ru (video_ext.php, no hash needed) or www.youtube-nocookie.com. RU defaults to VK, EN to YouTube, with a switch; the plain links stay under the player. check.mjs forbids an iframe in the HTML and any other host in video.js; test.mjs counts external requests before the click.
