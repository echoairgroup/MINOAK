# MINOAK

Small tools. Properly made.

A static-first collection of practical browser tools. The first release is intentionally account-free: supported files and text are processed on the visitor's device, not uploaded to a MINOAK server.

## Stack

- Astro (static pages and SEO-friendly routes)
- React islands for interactive tools
- TypeScript and a project-owned CSS design system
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

Build output: `dist/`. The build targets GitHub Pages by default. Set `SITE_TARGET=firebase` when building for Firebase Hosting.

## Free hosting

### Firebase Hosting (primary target)

- Firebase project: `minoak-73d16`
- Public URL: https://minoak-73d16.web.app
- Build output: `dist/`
- Deployment workflow: `.github/workflows/firebase-hosting.yml`

The project stays on Firebase's no-cost Spark plan. Do not attach a Cloud Billing account or switch to Blaze. The workflow builds on every push; it deploys only when the GitHub Actions secret `FIREBASE_SERVICE_ACCOUNT` exists. Create a deploy-only service account with Firebase Hosting deploy permission and add its JSON key as that repository secret. Never commit the key or paste it into chat.

To trigger a deployment manually, open the repository's **Actions** tab, select **Deploy MINOAK to Firebase Hosting**, click **Run workflow**, choose `main`, and click **Run workflow** again.

Firebase Hosting's currently documented no-cost quota is 10 GB of stored Hosting content and 10 GB/month of data transfer. On Spark, reaching the quota disables the affected Hosting service until the quota period resets; it does not automatically bill an overage. Monitor actual use.

### GitHub Pages (backup target)

- Repository: `echoairgroup/MINOAK`
- Public URL: https://echoairgroup.github.io/MINOAK/
- Workflow: `.github/workflows/deploy.yml`

GitHub Pages remains available as a separate fallback. Each hosting target gets its own correct base path and canonical URL.

## Current tools

- Image compressor: local image decoding and canvas export (JPEG, PNG, WebP), with optional maximum dimensions
- PDF merger: local PDF parsing, page ordering and merging
- QR code generator: local PNG generation with adjustable colours
- Colour palette builder: local colour harmony generation and clipboard copy
- Meta previewer: local title/description preview and character guidance
- Text counter: local word, character, sentence and line counts, plus text formatting actions
- Contrast checker: local foreground/background contrast ratio with WCAG AA and AAA guidance

## Product decisions

- No login wall for basic tools.
- No file upload backend for tools that can run locally.
- No third-party font, icon or analytics request in the initial build.
- No fake ratings, usage numbers, testimonials or payment buttons.
- Pricing, accounts and monetization will be added only after the free tools are validated and the required account/payment arrangements are ready.

## Source and reuse

The repository is public for transparency. No open-source licence is included in this initial release; public visibility alone does not grant permission to reuse the MINOAK name, branding or source code.

## Brand note

MINOAK is a working brand name, not a confirmed trademark clearance. Review official trademark registers and domain availability before investing in the name.
