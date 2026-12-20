# Project status — MINOAK 0.1.0

## Built in this source release

- Editorial brand direction, custom wordmark and SVG favicon.
- Responsive homepage, primary navigation, mobile navigation and footer.
- Tool directory with client-side search.
- Six interactive browser tools: image compressor, PDF merger, QR generator, colour palette, meta preview and text counter.
- Three original help articles.
- About, privacy, terms and not-found pages.
- Static SEO metadata, sitemap integration and robots.txt.
- Firebase Hosting configuration for a static `dist` deployment.

## Intentionally not active yet

- No user accounts or database.
- No advertising scripts or consent manager.
- No checkout, subscriptions or payment processing.
- No paid APIs or file-processing server.
- No analytics or tracking scripts.

These are deliberate first-release boundaries. Paid features should only be added after the free tools have been tested with real users and the legal/payment setup is ready.

## Checks completed in the workspace

- JSON parsing for project and Firebase configuration.
- TypeScript/JSX syntax transpilation for all six React tool components.
- CSS parsing.
- Astro/HTML named-tag balance check.
- Local Astro import checks.
- Internal page-link checks.

## Checks not yet completed

A complete `astro check`, dependency installation, production build and browser runtime test have not been completed. The npm registry was unreachable from this workspace, so the project dependencies could not be installed. Run `npm install`, `npm run check` and `npm run build` in a network-enabled development environment before deployment.

## External setup still required

- Create a new public GitHub repository and push this source.
- Create a Firebase project on the Spark plan without linking Cloud Billing.
- Replace the proposed `minoak-tools.web.app` URL if a different Firebase Project ID is selected.
- Deploy the built `dist` directory and test the live site.
- Review the working brand name in official trademark registers before investing in it.
- Complete legal operator and support details before public commercial use.
