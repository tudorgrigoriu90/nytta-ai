# CLAUDE.md

## Project

Nytta AI marketing site — a static site with no build step; deployed as-is.

- `/` front page, `/konsult/` consulting, `/appar/` app overview, `/nearby/` Nearby product page, `/om/` about and cookies. Shared `assets/style.css` and `assets/main.js`; header and footer are repeated in each page.
- Every page exists in Swedish and English: `/en/`, `/en/consulting/`, `/en/apps/`, `/en/nearby/`, `/en/about/`. Change both, and keep the `hreflang` links and `sitemap.xml` in step.
- Design idea: small glass houses with the light on, because Växjö is next to Glasriket: the houses are small businesses, the light is the technology. `assets/glass.js` draws them with WebGL (`data-form` on the canvas: `houses` or `house`); `assets/glass/*.webp` are the fallback images. Orange marks light and actions. Font: Familjen Grotesk, self-hosted.
- `nearby/privacy/`, `nearby/terms/` and `nearby/delete-account/` are generated from the `nearlife` repo. Do not edit them here.
- Kubi's own page is `kubi.nytta-ai.se`, built from the `bokstavsjakt` repo.
- No Arabic on the site. New pages go in `sitemap.xml` and, if important, `llms.txt`.

## Git workflow

- Work directly on `main`. Do not create feature branches for changes to this repo.
- Commit and push directly to `main` when a change is ready.
- Do not open pull requests for routine changes — `main` is the deploy branch.
