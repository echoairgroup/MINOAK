# MINOAK

Small tools. Properly made.

A static-first collection of practical browser tools. The first release is intentionally account-free: supported files and text are processed on the visitor's device, not uploaded to a MINOAK server.

## Stack

- Astro (static pages and SEO-friendly routes)
- React islands for interactive tools
- TypeScript
- CSS design system owned by the project
- `pdf-lib` for local PDF merging
- `qrcode` for local QR generation
- Canvas APIs for local image processing

## Development

Requires Node.js 22 or later.

```bash
npm install
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

Build output: `dist/`.

## Firebase Hosting (free Spark plan)

The project is configured for static Firebase Hosting. It does not use App Hosting, Cloud Functions, Cloud Run, a database or any paid Google Cloud product. Use the no-cost Spark plan and do not attach a Cloud Billing account. Google states that the Spark plan requires no payment method; Firebase Hosting currently includes up to 10 GB stored content and 10 GB/month data transfer. If a Spark project reaches its Hosting limit, deployment or serving can be suspended rather than silently switching to paid usage. Check the current limits before launch.

1. Create a Firebase project on the Spark plan and choose a unique Project ID.
2. If the ID is not `minoak-tools`, update the site URL in `astro.config.mjs`, `src/layouts/SiteLayout.astro` and `public/robots.txt` to `https://YOUR_PROJECT_ID.web.app`.
3. Install the Firebase CLI: `npm install -g firebase-tools`.
4. Run `firebase login`, then `npm install` and `npm run build`.
5. Deploy with `firebase deploy --only hosting --project YOUR_PROJECT_ID`.

The initial version does not require environment variables, a database, a paid API or a payment provider. Do not select the Blaze plan or link a billing account for this initial static release.

## Current tools

- Image compressor: local image decoding and canvas export (JPEG, PNG, WebP), with optional maximum dimensions
- PDF merger: local PDF parsing, page ordering and merging
- QR code generator: local PNG generation with adjustable colours
- Colour palette builder: local colour harmony generation and clipboard copy
- Meta previewer: local title/description preview and character guidance
- Text counter: local word, character, sentence and line counts, plus text formatting actions

## Product decisions

- No login wall for basic tools.
- No file upload backend for tools that can run locally.
- No third-party font, icon or analytics request in the initial build.
- No fake ratings, usage numbers, testimonials or payment buttons.
- Pricing, account features, analytics and monetization will be added only after the free tool experience is validated and the required account ownership/payment arrangements are ready.

## Source and reuse

The repository is intended to be public for transparency. No open-source licence is included in this initial release; public visibility alone does not grant permission to reuse the MINOAK name, branding or source code. Add a licence only after deciding how the code may be reused.

## Deployment

This project is configured for static Firebase Hosting with `dist` as the public directory. The configured `minoak-tools.web.app` address is a proposed Firebase project hostname, not a created or reserved project.

## Brand note

MINOAK is a working brand name selected after a preliminary web search. This is not a legal trademark clearance. A separate creative/handcraft use of the name surfaced in the search; do not file or invest in the brand without a proper EUIPO/BOIP/WIPO review.
