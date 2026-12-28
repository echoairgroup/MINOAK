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

The ID is not a password. The workflow uses it for the public site-verification meta tag and to generate the matching root-level `ads.txt` file. At this stage the AdSense JavaScript stays disabled.

## 3. Verify the site and publish European consent

1. In the adult's AdSense account, open **Sites** and add `minoak-73d16.web.app`.
2. Push the repository variable change or run the Firebase Hosting workflow manually so the verification meta tag and `ads.txt` are published.
3. Return to AdSense and choose the meta-tag verification method, then verify ownership.
4. Check that the generated file is reachable at https://minoak-73d16.web.app/ads.txt.
5. Open **Privacy & messaging** in AdSense.
6. Create or manage the **European regulations** message for MINOAK, using https://minoak-73d16.web.app/privacy/ as the privacy policy URL.
7. Select Google's certified CMP / IAB TCF setup, review the available purposes and vendors, publish the message and test it on the live site.
8. The responsible adult must confirm that the privacy notice identifies the correct data controller and contains the details required for the actual operator.

For visitors in the EEA, UK and Switzerland, a Google-certified CMP integrated with IAB TCF is required when serving personalised advertising. Do not add a homemade consent banner or a second CMP on top of Google's published message.

## 4. Enable the AdSense loader only after consent is published

After the adult has confirmed that the European regulations message is published and working, return to **Settings → Secrets and variables → Actions → Variables** in GitHub and add a second repository variable:

- Name: `PUBLIC_ADSENSE_CONSENT_READY`
- Value: `true`

The next successful Firebase build will load AdSense only on individual editorial guide articles. The publisher verification meta tag and `ads.txt` can exist before this setting; the ad script cannot load until this separate consent-ready flag is enabled. Leave this variable unset until the consent message has been published and checked.

## 5. Submit the site for review

After the publisher ID is verified, the privacy message is published, the consent-ready flag is enabled and the site's operator details are confirmed, return to AdSense **Sites** and request review. Google decides whether the site meets its publisher policies; setup does not guarantee approval.

The generated `ads.txt` line uses the publisher ID and Google's standard DIRECT certification ID. Never edit it with a guessed publisher ID.

## 6. Ad placement policy for MINOAK

AdSense is not enabled on tool interfaces. The tools are task-focused workspaces, not editorial articles. Keep advertisements away from:

- Tool input panels, file pickers, result panels and download controls.
- Privacy, terms and contact pages.
- Error, offline and not-found pages.
- Any screen that has little original publisher content.

The AdSense loader is limited to individual editorial guide articles. It is not loaded on the homepage, tool directory, tool interfaces or privacy page. Auto ads should remain disabled. After the site is approved, create manual ad units and add placements only within appropriate guide articles, with clear spacing and no misleading styling.

No display ad units are currently configured. Enabling the publisher ID alone does not insert ad boxes into the tools.

## 7. Deployment and verification

The Firebase Hosting workflow reads both repository variables during its build. Its validation checks that:

- The publisher client ID is correctly formatted.
- The homepage contains the AdSense publisher ownership meta-tag when a valid publisher ID is configured.
- The loader is limited to individual editorial guide articles, and is absent until the consent-ready flag is enabled.
- The privacy policy page contains no AdSense or Funding Choices tag.
- `ads.txt` exactly matches the configured publisher ID.

If the publisher-ID variable is removed, the next build removes the AdSense tags and does not generate `ads.txt`. If the consent-ready variable is removed or is not exactly `true`, the publisher verification and `ads.txt` remain available but the AdSense JavaScript loader is not included.

## Official Google guidance

- [Age requirement for an AdSense account](https://support.google.com/adsense/answer/14230)
- [Add a new site to AdSense](https://support.google.com/adsense/answer/12169212)
- [Required privacy policy content](https://support.google.com/adsense/answer/1348695)
- [CMP requirements for the EEA, UK and Switzerland](https://support.google.com/adsense/answer/13554116)
- [Create a European regulations message](https://support.google.com/adsense/answer/10960768)
