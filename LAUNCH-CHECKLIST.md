# Launch checklist

## Before first public preview

- [ ] Confirm the MINOAK name with EUIPO / BOIP / WIPO and relevant domain searches. The current name is only a working name.
- [ ] Create a new public GitHub repository named `minoak` (the current GitHub connector cannot create repositories).
- [ ] Push this project to the `main` branch.
- [ ] Create a Firebase project on the Spark plan; do not attach a Cloud Billing account or select Blaze.
- [ ] Confirm the final `web.app` hostname and update the `site` value in `astro.config.mjs`, canonical links in `SiteLayout.astro`, and `public/robots.txt` if the project ID differs.
- [ ] Install Firebase CLI, build with `npm run build`, then deploy `dist` using `firebase deploy --only hosting --project YOUR_PROJECT_ID`.
- [ ] Check Firebase Hosting usage against the free Spark quotas before sharing widely.
- [ ] Check that all routes return their static HTML and the sitemap is generated.
- [ ] Test each tool with normal, invalid and boundary-case inputs in desktop and mobile browsers.
- [ ] Verify file inputs are not sent to any remote endpoint using the browser Network panel.
- [ ] Review accessibility, keyboard focus, contrast and mobile layouts.
- [ ] Confirm the legal operator, support contact, hosting-provider details and privacy/terms copy.

## Before ads or paid plans

- [ ] Confirm a lawful business/payment arrangement and responsible adult account ownership where required.
- [ ] Review age and eligibility requirements for the chosen payment and advertising providers.
- [ ] Add server-side payment verification and subscription lifecycle handling; never unlock paid features from a client-side flag alone.
- [ ] Add legally appropriate consent management before non-essential advertising or analytics technologies run.
- [ ] Publish complete pricing, cancellation, refund, tax, privacy and consumer terms.
- [ ] Verify actual costs and free-tier limits. Never enable automatic paid upgrades.

## Initial product scope

The first release contains six focused tools. Do not add more pages merely to inflate the tool count. Add each new tool only after its behaviour, supported formats, privacy boundary and error states have been tested.
