# keystack-site

Public KeyStack site, Russian (default) and English. The homepage is the Juice-1 design.

## Commands

    node build.mjs      # build into dist/
    node check.mjs      # check dist/: links, assets, anchors, forbidden strings
    node --test test.mjs
    node preview.mjs    # serve dist/ on http://127.0.0.1:4321 under the build's base path

`npm run build` runs build and check; `npm test` and `npm run preview` do the rest. Node 20.11 or newer.

## Why there are no dependencies

The site is two static pages with a few kilobytes of JavaScript. A generator of about 60 lines,
a checker and the Node test runner cover it. With no `node_modules` there is nothing to audit,
pin or update, the Pages build needs no `npm install`, and a new person can read all the code in
ten minutes. Add a dependency only when a feature needs it (for example a markdown blog), and
record the reason here.

## Layout

    src/content.mjs     all copy, ru and en (the one place to edit text)
    src/template.mjs    page markup
    src/partials/       inline SVG diagrams
    src/styles.css      all CSS (built to assets/css/styles.css)
    src/config.mjs      SITE_URL and BASE_PATH
    public/assets/      fonts (Inter, OFL), images, site.js, favicon; copied as is
    scripts/            one-off provenance scripts

## Public address and base path

`SITE_URL` is the public address of the site root, with the base path. It sets the base path
of every link, the canonical and hreflang links, the sitemap and robots.txt.

| Where | SITE_URL |
| --- | --- |
| GitHub Pages project site | `https://<user>.github.io/<repo>/` |
| Custom domain at the root | `https://example.org/` |
| Local | unset (`http://localhost:4321/`) |

`BASE_PATH` overrides the path part when it must differ. With `CI=true` the build fails if
`SITE_URL` is unset, so a broken canonical address never ships.

Preview a Pages-style build:

    SITE_URL=https://user.github.io/keystack-site/ node build.mjs
    SITE_URL=https://user.github.io/keystack-site/ node preview.mjs
    # open http://127.0.0.1:4321/keystack-site/

## Deploy

`.github/workflows/pages.yml` builds, checks and tests on every push and pull request, and
deploys `dist/` on `main` with `actions/deploy-pages`. In the repository settings, Pages source
must be "GitHub Actions". The workflow takes the address from `actions/configure-pages`, so a
custom domain set in the Pages settings is picked up with no change to the code.

The built site contains `404.html` (Pages serves it for unknown paths, so every link in it is
absolute with the base path), `robots.txt`, `sitemap.xml` with hreflang alternates, and
`.nojekyll`. `/` is a small page that links to `/ru/` and `/en/` and redirects to `/ru/`.
