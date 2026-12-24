# MINOAK

Small tools. Properly made.

MINOAK is a static-first collection of practical browser tools. The basic tools do not require an account. Supported documents, images, text and structured data are processed on the visitor's device rather than uploaded to a MINOAK processing server.

## Stack

- Astro for static, SEO-friendly pages
- React islands and TypeScript for interactive tools
- Project-owned responsive CSS design system
- `pdf-lib` for local PDF reading, splitting and merging
- `qrcode` for local QR code generation
- Browser Canvas APIs for local image processing
- Web App Manifest and Service Worker for installable/offline app-shell support
- Browser `localStorage` for a small recent-tools list on the current device

## Current tools

### Images
- **Image compressor:** batch process up to 20 images; export JPEG, PNG or WebP with optional maximum dimensions and quality settings.
- **Image cropper:** crop with percentage coordinates or original, square, landscape and portrait presets.

### PDFs
- **PDF merger:** combine files, reorder individual pages, rotate pages and remove pages before export.
- **PDF splitter:** select page numbers and ranges, then create separate PDF downloads for each group.

### QR codes
- **QR generator:** create PNG and SVG QR codes for a URL or text, with colour contrast checks.
- **QR templates:** create Wi-Fi, URL, email, phone, SMS and vCard QR codes. Treat Wi-Fi codes as credentials: anyone who scans one may be able to read the encoded network details.

### Design and web publishing
- **Colour palette:** create a five-colour palette and export CSS variables or JSON.
- **Contrast checker:** test foreground/background pairs against WCAG contrast guidance and get a suggested AA foreground colour.
- **Meta preview:** preview search snippets and social cards, then copy title, description, Open Graph and X/Twitter tags.
- **Favicon generator:** create ICO, SVG and PNG favicon/app-icon files from initials or uploaded artwork.

### Text and developer tools
- **Text counter:** count words, characters, sentences, lines and paragraphs; apply text transformations and view an approximate English Flesch Reading Ease score.
- **Text diff:** compare two text versions line by line, with additions, removals and unchanged lines.
- **JSON formatter:** validate, format, minify and optionally sort object keys in JSON.

## Privacy and offline use

- There is **no application backend or database** for the current tool set.
- File and text processing happens locally in the browser. The source content is not sent to a MINOAK processing API.
- Recent tools are stored in browser `localStorage`; that history belongs to the current browser profile and is not synced between devices.
- The Service Worker caches the static app shell and available tool pages/assets for offline navigation. Offline availability depends on the pages and assets having been cached successfully while online; browser storage can be cleared by the user or browser.
- Offline mode does not back up source files, sync data, or provide cloud storage.
- The text readability score is an English-language estimate based on heuristic syllable counting. It is an editing aid, not a definitive measure.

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

Monitor actual usage and the current Firebase Spark Hosting quotas in the Firebase console. Do not enable billing for this project.

### GitHub Pages (backup target)

- Repository: `echoairgroup/MINOAK`
- Public URL: https://echoairgroup.github.io/MINOAK/
- Workflow: `.github/workflows/deploy.yml`

GitHub Pages remains available as a separate fallback. Each hosting target gets its own base path and canonical URL.

## Product decisions

- No login wall for the current tool set.
- No file upload backend for tools that can run locally.
- No database for local-only preferences or recent tools.
- No fake ratings, usage numbers, testimonials or payment buttons.
- Accounts, cloud sync, shared files or other server-dependent features would need a separate backend/data design if added later.

## Source and reuse

The repository is public for transparency. No open-source licence is included in this initial release; public visibility alone does not grant permission to reuse the MINOAK name, branding or source code.

## Brand note

MINOAK is a working brand name, not a confirmed trademark clearance. Review official trademark registers and domain availability before investing in the name.
