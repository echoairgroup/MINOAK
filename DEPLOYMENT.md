# First public deployment

## 1. Create the public GitHub repository

Create a new **public** repository named `minoak` at https://github.com/new. Do not pre-create a README, licence or `.gitignore` because those files are already in this project.

From this project folder, run:

```bash
git init -b main
git add .
git commit -m "Initial MINOAK website"
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/minoak.git
git push -u origin main
```

Replace `YOUR_GITHUB_USERNAME` with the account that owns the new public repository.

## 2. Create Firebase Hosting on the Spark plan

1. Open https://console.firebase.google.com/ and create a Firebase project.
2. Keep the project on the **Spark (no-cost)** plan. Do not attach a Cloud Billing account and do not select Blaze.
3. Choose a unique Project ID. Firebase provides `PROJECT_ID.web.app` and `PROJECT_ID.firebaseapp.com` hostnames.
4. If the ID is not `minoak-tools`, replace `https://minoak-tools.web.app` with `https://YOUR_PROJECT_ID.web.app` in `astro.config.mjs`, `src/layouts/SiteLayout.astro` and `public/robots.txt`.

## 3. Build and deploy

Install Node.js 22 or later, then from the project directory run:

```bash
npm install
npm run check
npm run build
npm install -g firebase-tools
firebase login
firebase deploy --only hosting --project YOUR_PROJECT_ID
```

Firebase Hosting uses the `firebase.json` configuration in this repository and publishes the `dist` folder.

## 4. Keep the account on the no-cost plan

Firebase Hosting's Spark plan currently includes 10 GB of stored site content and 10 GB/month of data transfer. Monitor usage in the Firebase console. Do not link a billing account. When the no-cost limit is reached, Hosting can be suspended until the quota period resets or the plan is deliberately changed; the project must not be upgraded automatically.

## Important

- No custom domain is purchased.
- No billing account, bank account or card is configured by these files.
- No payment, advertising or user-account functionality is active in version 0.1.0.
- Before commercial monetization, review the legal operator, advertising/payment provider age requirements, tax and consumer terms, and obtain appropriate adult assistance where required.
