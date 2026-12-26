# CLAUDE.md

## Project

Nytta AI marketing site — a static site with no build step; deployed as-is.

- `/` front page, `/konsult/` consulting, `/appar/` app overview, `/nearby/` Nearby product page, `/om/` about and cookies. Shared `assets/style.css` and `assets/main.js`; header and footer are repeated in each page.
- Every page exists in Swedish and English: `/en/`, `/en/consulting/`, `/en/apps/`, `/en/nearby/`, `/en/about/`. Change both, and keep the `hreflang` links and `sitemap.xml` in step.
- Design idea: hot glass, because Växjö is next to Glasriket. `assets/glass.js` draws it with WebGL (`data-form` on the canvas: `gather`, `vessel`, `drops`); `assets/glass/*.webp` are the fallback images. Dark at the top, pale cooled glass below, orange marks heat and actions. Font: Familjen Grotesk, self-hosted.
- `nearby/privacy/`, `nearby/terms/` and `nearby/delete-account/` are generated from the `nearlife` repo. Do not edit them here.
- Kubi's own page is `kubi.nytta-ai.se`, built from the `bokstavsjakt` repo.
- No Arabic on the site. New pages go in `sitemap.xml` and, if important, `llms.txt`.

## Git workflow

- Work directly on `main`. Do not create feature branches for changes to this repo.
- Commit and push directly to `main` when a change is ready.
- Do not open pull requests for routine changes — `main` is the deploy branch.
