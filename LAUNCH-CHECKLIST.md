# MINOAK release checklist

## Current product scope

The current public beta contains **31 tools across 9 categories**. The public site is static-first and uses Firebase Hosting as the canonical destination; GitHub Pages is a noindex fallback.

## Automated checks

- [x] Repository is public: https://github.com/echoairgroup/MINOAK.
- [x] Firebase Hosting deployment workflow is enabled.
- [x] GitHub Pages deployment workflow is enabled.
- [x] SEO build validation checks page titles, descriptions, canonical URLs, robots directives and sitemap output.
- [x] Unit tests cover shared tool logic.
- [x] Chromium end-to-end tests cover all public routes and core tool workflows.
- [x] PWA manifest includes 192px and 512px raster icons.
- [x] Mobile navigation, category deep links and narrow-screen layout have automated regression checks.

## Before calling the beta fully release-ready

- [ ] Open the live Firebase site on real Android and iOS devices and manually test the main journeys.
- [ ] Run a manual keyboard and screen-reader review in addition to the automated checks.
- [ ] Verify file-processing network behaviour in the browser Network panel on the deployed site.
- [ ] Confirm the responsible operator and publish a private contact route in the privacy notice.
- [ ] Have the privacy notice and terms reviewed for the actual operator and hosting setup.
- [ ] Check the MINOAK name against official trademark registers before investing in larger-scale promotion.

## Before advertising, subscriptions or other commercial features

- [ ] A responsible adult must own and manage the AdSense account and confirm the site's legal operator details.
- [ ] Confirm provider age, identity and payment requirements privately in the adult's account. Do not bypass checks.
- [ ] Review the privacy notice for the actual data controller, advertising vendors, cookies and user choices.
- [ ] Publish a Google-certified CMP integrated with IAB TCF for EEA, UK and Switzerland traffic before serving personalised ads.
- [ ] Keep AdSense Auto ads disabled until deliberate placements have been reviewed; never put ads on tool interfaces, privacy, terms, contact or error pages.
- [ ] Confirm the publisher ID, generated ads.txt and site ownership verification in AdSense.
- [ ] Review applicable legal, tax and consumer obligations with the responsible adult before activating commercial features.

## Product principles

- Keep the existing free toolbox useful; do not paywall its essential everyday jobs.
- Do not claim that a file is processed locally unless the actual network behaviour confirms it.
- Do not publish fake usage numbers, testimonials, ratings or payment buttons.
- Do not enable billing, subscriptions or advertising just to test the interface.
