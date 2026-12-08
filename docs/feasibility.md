# What GitHub Pages can carry for keystack.ru, and what it cannot

Notes only, no build. Written 2026-12-08. Not legal advice: the 152-FZ points need a lawyer's check before a decision.

## Summary

| Need | On GitHub Pages | Where it belongs |
|---|---|---|
| Marketing site, RU/EN | Yes (this repo) | Pages, later a custom domain |
| Weekly progress posts, AI/Human label, video | Yes, as static markdown pages and linked or self-hosted video | Pages |
| Customer portal: trial and full download, admin licence control, later payments | No | Our own infrastructure |
| Customer database with personal data of Russian customers | No | A database located in Russia |

Recommended split: Pages for marketing and the blog; the portal, the licence service and the customer database on our own infrastructure in Russia, behind its own domain (for example `portal.<domain>`), linked from the site.

## Pages is static only

Pages serves the files of the build. There is no server code, no database, no sessions, no secrets store and no request logs we can read. Everything dynamic has to be a separate service reached from the browser. That is a hard limit for the portal items; it is a feature for the marketing site.

## The GitHub terms

Source: https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits (fetched 2026-12-08; the text may change, re-read it before relying on it). Quoted:

> GitHub Pages is not intended for or allowed to be used as a free web-hosting service to run your online business, e-commerce site, or any other website that is primarily directed at either facilitating commercial transactions or providing commercial software as a service (SaaS). GitHub Pages sites shouldn't be used for sensitive transactions like sending passwords or credit card numbers.

Same page, usage limits: published site no larger than 1 GB; deployment times out after 10 minutes; soft bandwidth limit 100 GB per month; soft limit of 10 builds per hour (not applied to a custom Actions workflow, which this repo uses).

Reading for us:

- A product marketing site with a "Request a demo" mailto and a link to the docs is not "primarily directed at facilitating commercial transactions", so it fits. This is our reading, not a GitHub ruling.
- A customer portal with licence control and payments is exactly the use the text excludes, and the passwords and card numbers sentence excludes the sign-in and payment forms even if only the front end were on Pages.
- A site that mainly exists to sell and deliver a product (download of paid builds behind a login) drifts toward the same restriction. Keep downloads and licences on the portal host.

## Customer portal: trial and full download, admin licence control, payments

Not on Pages, for three reasons: the terms above, no server side, and personal data (next section). What Pages can do is host the front door: the site links to the portal, and the portal is a separate application on our infrastructure. A static page cannot check a licence or authorise a download by itself, and secrets placed in static files are public.

## Personal data of Russian customers and 152-FZ

Federal law 152-FZ (on personal data), article 18 part 5: when personal data of citizens of the Russian Federation is collected, the recording, systematisation, accumulation, storage, clarification and extraction of that data has to be done with databases located in the Russian Federation, with listed exceptions. Penalties and the notification duties toward Roskomnadzor are in the same law and in the administrative code. Check the current text and the fines with counsel.

What follows for the database:

- A customer, trial and licence database that holds names, e-mail addresses, phone numbers or company contacts of Russian citizens is in scope. A public SaaS database (a hosted backend-as-a-service, a foreign form service, a foreign CRM) that stores it outside the Russian Federation is not acceptable as the primary store. Mirroring to a foreign system later needs the same check, and a cross-border transfer has its own notification rules.
- The portal database, its backups and its logs go to a host in Russia that we control or rent from a Russian provider. The same applies to the mail service that receives the demo requests if it stores the contents.
- The static site on Pages collects nothing on our side: no forms, no scripts that send data, no analytics (the check script rejects forms, inputs and external script sources). Visitors' IP addresses are processed by GitHub as the host. Whether that needs a line in the privacy policy is a question for counsel. The demo request is a `mailto:` link, so the data goes to our own mailbox when the visitor chooses to send it.
- A privacy policy page is needed as soon as the portal collects data. No verified ITKey privacy URL exists today, so the site has no such link (see `docs/copy-sources.md`, open decision 1).

Not verified here: whether github.io is reachable from every customer network in Russia. If it is not reliable enough for the target audience, the same build deploys to any static host in Russia by changing `SITE_URL` (see the README).

## Weekly posts, labelled AI or Human, with video

Fits Pages. Proposed shape, not built:

- A `content/blog/*.md` folder, one file per post, front matter with `date`, `title`, `lang`, `author_kind: ai | human` and optional `video`.
- The generator renders `/ru/blog/<slug>/` and `/en/blog/<slug>/`, an index page, and an Atom feed. The existing zero-dependency generator needs a small markdown renderer; adding a library to the project would break the zero-dependency rule, so write a minimal one (headings, paragraphs, lists, links, code) or accept one dev dependency and record why.
- The AI/Human label is a visible badge on the post and in the feed, taken from front matter so it cannot be forgotten. "AI" means the draft was written by a model; a post with a human editor is labelled by who is accountable for the text. The wording of the two labels is an owner decision.
- Video: files in the repo count toward the 1 GB site limit and the 100 GB per month soft bandwidth limit, so a few short clips fit and a library does not. Prefer an external video host the audience can reach, or object storage in Russia, embedded as a plain link or a click-to-load player (no third-party script on load). Poster images stay in the repo.
- Each weekly post is a commit on `main`; the workflow publishes it. Posts for review can sit on a branch and be previewed with `npm run preview`.

## Open points for the owner

- The wording and the rule for the AI/Human labels.
- Where the portal and the customer database live (own rack or a Russian provider) and who signs off the 152-FZ position.
- The privacy policy URL, once the portal collects anything.
- Whether videos are hosted by us or by an external service.
