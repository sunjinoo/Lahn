# site-live - the deployed Lahn landing site

Byte-exact mirror of https://lahn-app.surge.sh, taken on 2026-12-08. Every file here is exactly what the server returns: nothing rewritten, nothing prettified, no paths changed.

This is the only copy of that site's source. Deploying this directory to the same Surge project reproduces the live site.

Where it sits: next to this repository's own `index.html`, not instead of it. The root `index.html` here is the web player app, not this marketing site. Keeping the mirror in `site-live/` leaves the player alone and lets the landing page be deployed from its own folder:

    surge site-live lahn-app.surge.sh

What is in it: eight languages (Arabic at the root, `de/ en/ es/ fr/ id/ tr/ ur/` in subfolders), each with home, features, themes, screenshots, docs, download (Linux/Windows/Android), changelog, faq, legal (privacy/terms/copyright) and about; the stylesheet, the fonts, and the screenshots.

The installers themselves are not mirrored. The pages link to the GitHub release assets, to the Android APK and to the Windows setup on Surge.
