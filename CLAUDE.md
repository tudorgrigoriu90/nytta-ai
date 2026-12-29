# CLAUDE.md

## Project

Nytta AI marketing site — a static site with no build step; deployed as-is.

- `/` front page, `/konsult/` consulting, `/appar/` app overview, `/nearby/` Nearby product page, `/om/` about and cookies. Shared `assets/style.css` and `assets/main.js`; header and footer are repeated in each page.
- Every page exists in Swedish and English: `/en/`, `/en/consulting/`, `/en/apps/`, `/en/nearby/`, `/en/about/`. Change both, and keep the `hreflang` links and `sitemap.xml` in step.
- Design idea: the hero shows the work itself, no metaphors. `/` lets you switch between five ideas from our Facebook posts (bakery, gym, flea market, salon, stock), each as a system in four layers (hardware, database, backend and AI, interface) with a signal running through it; `/om/` shows the gym one; `/konsult/` has an email that becomes a quote. Inline SVG/HTML animated with CSS only. Orange marks the signal and actions. Font: Familjen Grotesk, self-hosted.
- `nearby/privacy/`, `nearby/terms/` and `nearby/delete-account/` are generated from the `nearlife` repo. Do not edit them here.
- Kubi's own page is `kubi.nytta-ai.se`, built from the `bokstavsjakt` repo.
- Valvia (`valvia-echo.se`, repo `valvia`) is an independent non-profit project. Say that we build the technology and a physician leads the medical content; always describe it as educational, never as diagnostic.
- `google7c1d3e3340ff438f.html` verifies the site in Google Search Console, and the `msvalidate.01` meta tag in `index.html` does the same for Bing. Keep both.
- No Arabic on the site. New pages go in `sitemap.xml` and, if important, `llms.txt`.

## Git workflow

- Work directly on `main`. Do not create feature branches for changes to this repo.
- Commit and push directly to `main` when a change is ready.
- Do not open pull requests for routine changes — `main` is the deploy branch.
