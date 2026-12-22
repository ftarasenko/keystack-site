# keystack-site
The public KeyStack site, Russian (default) and English: https://ftarasenko.github.io/keystack-site/
The HTML in `site/` is the source. Edit it directly; there is no generator and there are no dependencies.
Check links, anchors, pictures and forbidden strings with `node check.mjs` (Node 20.12 or newer).
A push to `main` runs the check and publishes `site/` to GitHub Pages.
