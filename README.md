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
