# Project status — MINOAK 0.1.1

## Included

- Editorial brand direction, custom wordmark and SVG favicon.
- Responsive homepage, primary navigation, mobile navigation and footer.
- Tool directory with client-side search.
- Six interactive browser tools: image compressor, PDF merger, QR generator, colour palette, meta preview and text counter.
- Three original help articles.
- About, privacy, terms and not-found pages.
- Static SEO metadata and sitemap integration.
- GitHub Pages project-site configuration using Astro's `base: '/MINOAK'`.
- Post-build correction for root-relative internal links and canonical hostnames.
- Automated Astro build and GitHub Pages deployment workflow.

## Not active yet

- No user accounts or database.
- No advertising scripts or consent manager.
- No checkout, subscriptions or payment processing.
- No paid APIs or file-processing server.
- No analytics or tracking scripts.

## Deployment diagnosis

The failing Pages run was using GitHub's built-in Jekyll builder on an Astro repository. Jekyll tried to parse `.astro` source files as YAML front matter and failed. A custom GitHub Actions workflow now builds Astro and publishes the generated `dist/` directory.

One repository setting remains: **Settings → Pages → Build and deployment → Source → GitHub Actions**. This changes Pages from the automatic Jekyll branch build to the custom Astro workflow.

## Verification still required

- The next GitHub Actions run must confirm `npm install`, `astro check` and `astro build` pass.
- A live deployment must be checked on desktop and mobile.
- Browser runtime tests for file processing and internal navigation remain required.

A local dependency installation was not possible in the work environment because external package-registry DNS was unavailable. The GitHub-hosted workflow will perform the real build.
