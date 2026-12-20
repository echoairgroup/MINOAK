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

Build output: `dist/`. The build runs Astro diagnostics, generates the static site and applies the GitHub Pages project path to internal links.

## Free GitHub Pages deployment

- Public repository: `echoairgroup/MINOAK`
- Public site URL: https://echoairgroup.github.io/MINOAK/
- Static output: `dist/`
- Deployment: GitHub Actions
- Required paid services, billing account, bank account or card: none

In repository settings, open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**. The workflow at `.github/workflows/deploy.yml` installs dependencies, runs the Astro build and deploys `dist/` on pushes to `main`.

Astro uses `base: '/MINOAK'`. A post-build path fixer ensures navigation, favicon and canonical links work under the repository path.

No custom domain, Firebase project, billing profile or paid API is required for the static first release. GitHub Pages and Actions have platform limits; monitor usage and do not enable paid services.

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
- Pricing, accounts and monetization will be added only after the free tools are validated and the required account/payment arrangements are ready.

## Source and reuse

The repository is public for transparency. No open-source licence is included in this initial release; public visibility alone does not grant permission to reuse the MINOAK name, branding or source code.

## Brand note

MINOAK is a working brand name, not a confirmed trademark clearance. Review official trademark registers and domain availability before investing in the name.
