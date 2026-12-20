# Deploy MINOAK to GitHub Pages for free

## 1. Repository

The public repository is https://github.com/echoairgroup/MINOAK.

The project uses Astro and builds a static website into `dist/`. Do not use the branch/Jekyll publishing method: it tries to parse `.astro` source files as Jekyll/YAML and causes the error previously seen in Actions.

## 2. Select GitHub Actions as the Pages source

1. Open the MINOAK repository on GitHub.
2. Select **Settings**.
3. Open **Pages** in the sidebar.
4. Under **Build and deployment → Source**, select **GitHub Actions**.

This one-time setting switches Pages away from the automatic Jekyll build. The workflow at `.github/workflows/deploy.yml` then builds and deploys Astro.

## 3. Automatic deployment

Every push to `main` runs these steps:

1. Check out the repository and set up Node.js 22.
2. Install dependencies.
3. Run `npm run build` (Astro diagnostics, Astro build and GitHub Pages path correction).
4. Upload the generated `dist/` directory.
5. Deploy the site to GitHub Pages.

Public site URL: https://echoairgroup.github.io/MINOAK/

## 4. Costs

- Uses GitHub Pages from this public repository.
- No custom domain is purchased.
- No Firebase project is required.
- No billing account, bank account or payment card is configured.
- No paid API or external file-processing service is required for the static tools.
- Do not enable a paid hosting plan or add billing details for this project.

GitHub Pages and Actions have platform limits. Review the free option before enabling any paid service.

## 5. Verify

Open the **Actions** tab and inspect the latest **Deploy MINOAK to GitHub Pages** run. A successful deployment completes both the build and deploy jobs. Then test the homepage and nested routes on the public URL, including Image Compressor, PDF Merger and QR Generator.
