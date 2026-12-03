# Owner launch checklist

Run `npm run launch-check` for a live version of this list. Items marked **Blocker** must be done before setting `SITE_MODE=production`.

## Business information
- [ ] **Blocker:** confirm `info@knocktwice.ca` exists and receives mail.
- [ ] Confirm `knocktwice.ca` is registered to the business.
- [x] Public phone number added: 647-281-4541 (`business.ts`). Make sure it's answered during business hours.
- [ ] Check the brand list in `src/config/brands.ts`: keep only brands you're happy to install.
- [ ] Set business hours, and optionally a response-time statement you can always keep.
- [ ] Legal/registered business name, if different from "Knock Twice Security Systems".
- [ ] Insurance: add wording only once you hold a certificate. Until then the site says nothing about insurance.
- [ ] Workmanship warranty: decide the terms, or keep "stated on each quote".
- [ ] Optional: approve a short founder bio for the About page (`business.founder`).

## Pricing
- [ ] Confirm the provisional labour prices in `src/config/pricing.ts`.
- [ ] Decide how partial troubleshooting hours are billed (per hour, half hour, etc.).
- [ ] Decide travel-charge rules for distant areas (Orillia, Brock, Hamilton, etc.).
- [ ] Set `published: true` when ready to show prices publicly (currently hidden).

## Legal
- [ ] **Blocker:** have the Privacy Policy, Terms of Use, Installation & Service Terms, Accessibility Statement and Cookie Notice reviewed by a qualified advisor. Then set `legalPagesReviewed: true`. This removes the "Draft" banners and adds the pages to the sitemap.
- [ ] Confirm the service providers and data locations listed in `src/config/privacy.ts` (hosting provider, email provider).
- [ ] Confirm the retention periods (12 months for inquiries that don't become jobs).

## Email delivery
- [ ] **Blocker:** create a Resend account, verify the sending domain (DNS records) and set `RESEND_API_KEY` and `ESTIMATE_FROM_EMAIL` on the host.
- [ ] After deploying, submit a real estimate request and confirm it arrives. Then test a reply.

## Service areas
I could not reach external sources from the build environment, so location facts come from general knowledge. They are written conservatively, but none have been checked against an official source.
- [ ] For each published area page, check the local facts (municipal status, region, named communities, geography) against the municipality's official website. Then set `factsReviewed: true`.
- [ ] Seven areas are **draft/noindex** because their pages are thin: East Gwillimbury, Scugog, Brock, New Tecumseth, Essa, Springwater and Oro-Medonte. Expand them with original, checked local information, then set `status: 'published'`. Until then they work for visitors but are hidden from search engines and the sitemap.
- [ ] Turn off (`enabled: false`) any area you don't actually want to travel to.

## Search and launch
- [ ] Deploy to Vercel/Netlify with the root directory set to `knock-twice/`. Redirect `www` → apex.
- [ ] Set `SITE_MODE=production` only on the real production deployment.
- [ ] Verify the domain in Google Search Console (DNS, or `GOOGLE_SITE_VERIFICATION`) and submit `/sitemap.xml`.
- [ ] Consider a Google Business Profile as a service-area business with no public address. Only do this if it matches how you actually operate.
- [ ] For production map traffic, consider switching from OpenStreetMap's community tile servers to a commercial tile provider (`src/config/integrations.ts`).

## Content to add over time
- [ ] Photos of your own completed work, with customer permission. Never present stock photos as your own work.
- [ ] Customer reviews, but only genuine ones from real customers. Don't add review markup to the site yourself.

## Holiday offer and email list (added)
- [ ] Get a free Web3Forms access key for info@knocktwice.ca (web3forms.com) and put it in `src/config/integrations.ts` → `web3formsKey`. Until then, sign-ups and estimate requests open the visitor's email app.
- [ ] Canada's anti-spam law (CASL): every promotional email must show your business name, a **mailing address** (a PO box is fine) and a working unsubscribe link. Add the address to `business.ts` → `mailingAddress` before sending any promotion.
- [ ] Only email people who ticked the consent box. Keep the sign-up emails: they're your proof of consent.
- [ ] Offer ends January 15, 2027 (`src/config/promotions.ts`). Don't keep extending it.
