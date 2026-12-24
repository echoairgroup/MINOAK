# MINOAK

**Small tools. Properly made.**

MINOAK is a static-first toolbox of practical browser utilities. It brings everyday tasks for images, documents, QR codes, design, writing, data, planning, security and web publishing into one place.

The current collection contains **31 tools in 9 categories**. No account is needed for the tools.

## Stack

- Astro for static, SEO-friendly pages
- React islands and TypeScript for interactive tools
- Project-owned responsive CSS design system
- `pdf-lib` for local PDF reading, merging, splitting, watermarking and invoice PDF generation
- `qrcode` for local QR code generation
- Browser Canvas APIs for local image processing
- Web Crypto for cryptographic hashes and password generation
- Web App Manifest and Service Worker for installable/offline app-shell support
- Browser `localStorage` for the recent-tools list on the current device

## Current tools

### Images
1. **Image compressor** — batch process up to 20 images; export JPEG, PNG or WebP with optional maximum dimensions and quality settings.
2. **Image cropper** — crop with percentage coordinates or original, square, landscape and portrait presets.

### Documents & PDF
3. **PDF merger** — combine files, reorder individual pages, rotate pages and remove pages before export.
4. **PDF splitter** — select page numbers and ranges, then create separate PDF downloads for each group.
5. **PDF watermark** — add a text watermark to all pages with position, colour, size and opacity controls.
6. **Invoice builder** — create a simple invoice PDF with sender and customer details, line items, tax and totals. Check legal and tax requirements before sending.

### QR & sharing
7. **QR generator** — create PNG and SVG QR codes for a URL or text, with colour contrast checks.
8. **QR templates** — create Wi-Fi, URL, email, phone, SMS and vCard QR codes. Treat Wi-Fi codes as credentials: anyone who scans one may be able to read the encoded network details.

### Design & colour
9. **Colour palette** — create a five-colour palette and export CSS variables or JSON.
10. **Contrast checker** — test foreground/background pairs against WCAG contrast guidance and get a suggested AA foreground colour.
11. **Favicon generator** — create ICO, SVG and PNG favicon/app-icon files from initials or uploaded artwork.
12. **CSS gradient builder** — create two-to-six-stop linear gradients and export CSS.
13. **Colour converter** — convert HEX, RGB and HSL values with a live sample.

### Writing & text
14. **Text counter** — count words, characters, sentences, lines and paragraphs; apply text transformations and view an approximate English Flesch Reading Ease score.
15. **Text diff** — compare two text versions line by line, with additions, removals and unchanged lines.
16. **Lorem Ipsum generator** — generate clearly labelled placeholder paragraphs and sentences for layout design.
17. **Markdown studio** — edit Markdown with a live preview and download the source file.

### Developer & data
18. **JSON formatter** — validate, format, minify and optionally sort object keys in JSON.
19. **CSV & JSON converter** — convert CSV data to JSON or JSON object arrays to CSV, including quoted cells.
20. **XML formatter** — format well-formed XML or minify whitespace.
21. **Text encoder** — encode and decode UTF-8 Base64, URL components and HTML entities.
22. **UUID generator** — generate batches of UUID v4 identifiers using cryptographic randomness.

### Everyday & planning
23. **Calculator** — safely parse arithmetic and scientific expressions; no JavaScript evaluation.
24. **Unit converter** — convert length, mass, temperature, area, volume, speed, time and digital storage.
25. **Date calculator** — count calendar days and add/subtract days across calendar dates.
26. **Focus timer** — Pomodoro sessions, short and long breaks, and custom countdowns.

### Security & files
27. **Password generator** — generate passwords using the browser's cryptographic random-number generator; no password vault or server storage.
28. **Hash generator** — calculate SHA-256, SHA-384 and SHA-512 digests for text or files.
29. **File inspector** — inspect file type, size, date, image dimensions, PDF page count and an optional SHA-256 fingerprint.

### Web & publishing
30. **Meta preview** — preview search snippets and social cards, then copy title, description, Open Graph and X/Twitter tags.
31. **Slug generator** — turn page titles into clean, readable URL paths.

## Privacy and offline use

- There is **no application backend or database** for the current tool set.
- Supported file, text, QR, data and calculation processing runs in the visitor's browser. The source content is not sent to a MINOAK processing API.
- Recent tools are stored in browser `localStorage`; that history belongs to the current browser profile and is not synced between devices.
- The Service Worker caches the static app shell, selected tool pages and their local website assets for offline navigation. Offline availability depends on the pages and assets having been cached successfully while online; browser storage can be cleared.
- Offline mode does not back up source files, sync data, or provide cloud storage.
- The text readability score is an English-language estimate based on heuristic syllable counting. It is an editing aid, not a definitive measure.
- The invoice builder creates a document, not accounting software or tax advice. Users must verify local legal and tax requirements.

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
- Deployment workflow: .github/workflows/firebase-hosting.yml`

The project stays on Firebase's no-cost Spark plan. Do not attach a Cloud Billing account or switch to Blaze. The workflow builds on every push; it deploys only when the GitHub Actions secret `FIREBASE_SERVICE_ACCOUNT` exists. Never commit the service-account key or paste it into chat.

### GitHub Pages (backup target)

- Repository: `echoairgroup/MINOAK`
- Public URL: https://echoairgroup.github.io/MINOAK/
- Workflow: .github/workflows/deploy.yml`

Each hosting target gets its own base path and canonical URL.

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
