# AGENTS.md — Karim Abdelnour Portfolio Website

## Overview & Deployment
- **Type:** Pure static HTML5 / CSS3 / vanilla JavaScript portfolio site (no build step, no `package.json`).
- **Hosting:** GitHub Pages deployed automatically on push to `main`/`master` via `.github/workflows/static.yml` (publishes the repo root `.` directly).
- **Live URL:** `https://karimuq.github.io/website/`
- **Local preview:** Serve repo root with any static server (e.g. `npx serve .` or `python -m http.server`). Do not commit `node_modules/`.

## Architecture & File Map
- **Core pages:** `index.html`, `about.html`, `projects.html`, `links.html`, `contact.html`, `services.html`, `testing.html` (Google Play closed beta hub), `sitemap.html`, `instagram.html`, `404.html`, `thanks.html`.
- **Project category hubs:** `projects-apps.html`, `projects-cad.html`, `projects-arduino.html`, `projects-3d.html`, `projects-games.html`, `projects-pixelart.html`, `projects-websites.html`, `3d-viewer.html` (interactive Three.js GLB viewer).
- **App showcase pages (`app-*.html`):** 17 detail pages (`app-tist.html`, `app-media-downloader.html`, `app-paperlight.html`, `app-life-events.html`, `app-tap-to-add.html`, `app-random-number.html`, `app-speedometer.html`, `app-stock-tracker.html`, `app-bmi-calculator.html`, `app-currency-converter.html`, `app-expiration-tracker.html`, `app-file-converter.html`, `app-lock-in-detector.html`, `app-screensync.html`, `app-scroll-player.html`, `app-video-audio-converter.html`).
- **Game pages:** `platformer.html`, `fps-2.html`, `o-cars.html`, `mini-hit.html`, `bounce-pong.html`.
- **Standalone Webapps (`Webapps/`):** `Webapps/life-events-meme.html`, `Webapps/screensync.html`.
- **Legal & redirect stubs (keep intact for Google Play / legacy URLs):** `privacy.html`, `terms.html`, `app-sober-tracker.html`, `privacy-policy.html`, `privacy-policy-tist.html`, `terms-of-service.html`, `terms/index.html`.
- **SEO / Crawlers:** `sitemap.xml`, `robots.txt`, `llms.txt`, `favicon.ico`.
- **Stylesheets (`css/`):**
  - `css/styles.css` — global design system, dark/light themes, layout, header/footer, homepage showcase.
  - `css/game-styles.css` — shared styles for app and game detail pages.
  - `css/pixelart-new.css` — pixel art gallery styles (only loaded by `projects-pixelart.html`).
  - `css/links.css` — standalone styles for `links.html`.
- **Scripts (`js/`):**
  - `js/theme.js` — synchronous `<head>` script that sets `data-theme` (`light`/`dark`) before paint to prevent FOUC and mounts `#theme-toggle`.
  - `js/script.js` — header scroll toggle, mobile hamburger menu, image load/protection handlers, `DynamicShowcase` rotator (`index.html`), and desktop Liquid Glass cursor glow (rAF sleeps when idle; disabled on touch and `prefers-reduced-motion`).
  - `js/pixelart.js` — pixel art modal viewer, zoom, view toggle, and canvas sprite protection (`projects-pixelart.html`).
  - `js/qr.js` — QR code generator used on `links.html`.
- **Assets:** `assets/<app>/` (optimized PNG icons/screenshots), `pixel-art/` (GIF/PNG sprites), `models/` (`Drill-fbx.glb`, `s24-plus.glb`).

## Conventions & Gotchas
- Keep `js/theme.js` synchronous in `<head>` (do not add `defer`) to avoid dark-mode flash on load.
- Always include `rel="noopener noreferrer"` on `target="_blank"` links.
- When adding or removing pages, update both `sitemap.html` (including category filter counts) and `sitemap.xml`.
- Keep redirect stubs (`app-sober-tracker.html`, `privacy-policy*.html`, `terms-of-service.html`, `terms/index.html`) untouched so external Play Store links never 404.
