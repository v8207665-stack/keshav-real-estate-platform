# Google Business Profile Setup Guide — Keshav Projects

This guide covers manual setup of a **Google Business Profile (GBP)** for Keshav Projects. Do **not** claim or create a listing automatically, and do **not** enter unverified street addresses, hours, or credentials.

---

## 1. Eligibility Check

- A business is eligible for GBP if it makes **in-person contact with customers** during stated hours — either at a staffed office location or by travelling to customers (e.g., meeting clients for site visits) within a defined service area.
- **If you have a staffed office with signage:** Create a standard storefront/office profile and display the verified address.
- **If you operate without a public storefront (e.g., site visits by appointment only):** Configure it as a **Service-area business (SAB)** and hide your residential/private street address.

---

## 2. Business Name Consistency (NAP)

Use the exact real-world business name consistently everywhere (website, GBP, brochures, WhatsApp Business):

- **Business name:** `Keshav Projects`
- **Phone:** `+91 99129 99060` (`9912999060`)
- **Website:** `https://keshavprojects-realestate.pages.dev/`

> Do **not** stuff keywords into the GBP business name (e.g., avoid `"Keshav Projects - Best Future City Open Plots Kadthal"`). Keyword stuffing in the name violates Google guidelines and can trigger suspension.

---

## 3. Appropriate Business Category

- **Primary category:** `Real estate agency` or `Real estate developer` (choose the one that accurately matches your primary operation — own developments vs brokerage).
- **Optional secondary categories (only if accurate):** e.g., `Real estate consultant` or `Property investment`.

---

## 4. Location & Service-Area Configuration

- **Service areas (if operating as SAB or adding service regions):** Hyderabad, Kadthal, Maisigandi (Telangana, India) — list only areas you actively serve and can conduct site visits in.
- **Street address & hours:** Add **only** your real, verifiable office address and real operating hours once confirmed. Do not use virtual offices, co-working mailboxes without signage, or placeholder coordinates.

---

## 5. Verification

- Complete Google's assigned verification method (typically live video verification showing signage/workspace/documents, phone/SMS, postcard, or email, depending on Google's prompt).
- Keep business registration proof, utility bill, or signage ready if Google requests documentation.

---

## 6. Photos & Project Information

- Upload **genuine, recent, high-resolution photographs** taken at the real site (`Bharath Future City` roads, plots, signage, team/office if applicable).
- Avoid stock images, watermarks, or misleading graphics that depict unbuilt infrastructure as completed.
- Do not claim official affiliation with any government initiative in the business description.
- Add genuine updates/posts only when you have verified availability, site-visit schedules, or project milestones.

---

## 7. Genuine Customer Reviews

- Ask **real customers** who visited a site or completed a transaction to share honest feedback using your GBP review link.
- **Never** buy reviews, fabricate reviews, offer cash/discounts strictly for positive reviews, or post reviews from your own staff/devices.
- Reply professionally and promptly to every review (positive or critical).

---

## 8. When to Upgrade Website Schema to `LocalBusiness` / `RealEstateAgent`

Once you have a **verified public office street address, postal code, coordinates, and opening hours** matching your GBP:
- Upgrade `buildOrganizationJsonLd()` in `src/config/seo.ts` to include `@type: 'RealEstateAgent'`, exact `PostalAddress`, `GeoCoordinates`, `openingHoursSpecification`, and `sameAs` pointing to the verified GBP URL.
