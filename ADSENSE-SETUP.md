# MINOAK AdSense setup

This project is prepared for a parent- or guardian-managed AdSense account. The adult account holder must complete account creation, identity, tax and payment steps directly with Google. Never place passwords, identity documents, bank details or service-account credentials in this repository or in chat.

## Canonical website

Use only the canonical Firebase Hosting site:

- https://minoak-73d16.web.app/

The GitHub Pages address is a noindex fallback and is not the monetisation site.

## 1. Parent or guardian account

Google requires AdSense publishers to be at least 18. When the site owner is under 18, a parent or guardian may sign up using their own Google Account; Google pays the adult responsible for the site. The adult must manage the account and remain responsible for the information submitted to Google.

## 2. Add the publisher client ID to GitHub

After the adult account holder has an AdSense publisher ID, find the client ID that looks like `ca-pub-1234567890123456`.

In the GitHub repository:

1. Open **Settings → Secrets and variables → Actions → Variables**.
2. Add a repository variable named `PUBLIC_ADSENSE_CLIENT_ID`.
3. Set its value to the exact `ca-pub-...` client ID from AdSense.
4. Do not use a placeholder or someone else's publisher ID.

The ID is not a password. The workflow uses it only for the public site-verification tag and to generate the matching root-level `ads.txt` file. No ad code or ads.txt is emitted when the variable is blank.

## 3. Verify and request the site review

1. In the adult's AdSense account, open **Sites** and add `minoak-73d16.web.app`.
2. Push the repository variable change or run the Firebase Hosting workflow manually so the verification tag is published.
3. Return to AdSense and choose the AdSense code or meta-tag verification method, then verify ownership.
4. Check that the generated file is reachable at https://minoak-73d16.web.app/ads.txt.
5. Submit the site for review only after the adult has checked the site's legal operator details and privacy notice.

The generated `ads.txt` line uses the publisher ID and Google's standard DIRECT certification ID. Never edit it with a guessed publisher ID.

## 4. European consent message

For visitors in the European Economic Area, the UK and Switzerland, Google requires a Google-certified CMP integrated with the IAB Transparency and Consent Framework when serving personalised ads.

When prompted during the AdSense review/setup, select Google's CMP / Privacy & messaging. In AdSense:

1. Open **Privacy & messaging**.
2. Create or manage the **European regulations** message for MINOAK.
3. Set the privacy policy URL to https://minoak-73d16.web.app/privacy/.
4. Check that the message language and available choices are suitable for MINOAK's visitors.
5. Publish the message and test the visitor experience before enabling ads.

Google's CMP setup is managed in the adult's AdSense account. Do not add a homemade consent banner or a second CMP on top of it.

## 5. Ad placement policy for MINOAK

AdSense is not enabled on tool interfaces. The tools are task-focused workspaces, not editorial articles. Keep advertisements away from:

- Tool input panels, file pickers, result panels and download controls.
- Privacy, terms and contact pages.
- Error, offline and not-found pages.
- Any screen that has little original publisher content.

The AdSense loader is limited to the homepage and the editorial guide pages. The privacy page deliberately does not load the AdSense tag. Auto ads should remain disabled until the adult account holder has reviewed the layout. After the site is approved, create manual ad units and add placements only to appropriate editorial pages, with clear spacing and no misleading styling.

No display ad units are currently configured. Enabling the publisher ID alone does not insert ad boxes into the tools.

## 6. Deployment and verification

The Firebase Hosting workflow reads the repository variable during its build. Its validation checks that:

- The publisher client ID is correctly formatted.
- The homepage contains the AdSense ownership tag and loader.
- The loader is limited to the homepage and guide pages.
- The privacy policy page contains no AdSense or Funding Choices tag.
- `ads.txt` exactly matches the configured publisher ID.

If the repository variable is removed, the next build removes the AdSense tags and does not generate `ads.txt`.

## Official Google guidance

- [Age requirement for an AdSense account](https://support.google.com/adsense/answer/14230)
- [Add a new site to AdSense](https://support.google.com/adsense/answer/12169212)
- [Required privacy policy content](https://support.google.com/adsense/answer/1348695)
- [CMP requirements for the EEA, UK and Switzerland](https://support.google.com/adsense/answer/13554116)
- [Create a European regulations message](https://support.google.com/adsense/answer/10960768)
