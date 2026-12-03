# OLYMPIA 2026 · AKTC Sports Week

Mobile-first public website for 5–13 December 2026. Built with Next.js App Router, strict TypeScript, React, Tailwind, Motion and Lucide. No paid services or backend credentials are required.

## Run

Use Node.js 22.9+ (Node 24 recommended).

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3000. For a production build: `npm run build`, then `npm start`. Run `npm run typecheck` and `npm run lint` for checks.

## Public routes

`/`, `/sports`, `/sports/[slug]` (16 sport pages), `/schedule`, `/match-centre`, `/results`, `/champions`, `/gallery`, `/team`, `/about`, `/announcements`. `/admin` is an unavailable state with no authentication, storage or editing endpoints.

Home includes campaign artwork, a countdown to the opening date in IST, current-day event windows, sports cards, equal category panels, interactive schedule preview and coverage sections. The directory supports search and category/setting/format/date filters. Schedule filters can be shared via URL; event windows can be downloaded as all-day calendar entries. Print the current filtered view to print a subset, or select All dates and All games for the full schedule. Past event dates never imply completed fixtures. Live status and results require explicit published data; none are invented.

## Update information

`lib/data.ts` owns all sports and event windows. Edit this once to update all schedule displays and dedicated sport pages. `start` and `end` are inclusive December dates. Calendar `DTEND` is exclusive. Girls’ venues are intentionally omitted. Boys’ indoor games are not expanded into unconfirmed disciplines. Morning is preserved for boys’ tug of war; no exact time is assumed.

Team, announcements, gallery and results currently have editorial empty states. There is no media upload or result publishing interface. Add confirmed information through the relevant page components until a backend is implemented. The full gallery filtering/lightbox and result/scoring models are future work because no event assets or results are supplied.

## Identity and assets

The Olympia wordmark is temporary text and original SVG court/equipment artwork is decorative campaign art, not event photography. The supplied official AKTC emblem is used as a transparent cutout at `public/aktc-official-logo-transparent.png` (the original JPEG is retained) and displayed in the header and footer. No separate AMU logo was supplied. Replace the wordmark in `components/ui.tsx` and `app/layout.tsx` with a supplied official asset, with an appropriate alt and reserved dimensions. Original sport-specific vector illustrations live in `components/sport-art.tsx` and work offline without remote media. Typography uses system athletic-style and sans-serif fallbacks without external font requests.

Missing: final Olympia logo, separate official AMU logo, schedule poster images, event photos, group photo, official contact details, committee roster, detailed fixtures, match times, girls’ venues, rules and registration policy. Only the pasted schedule brief was available. No official publication timestamps were supplied.

## Deploy when authorised

No production deployment was made. Import this folder into a GitHub repository, connect it to Vercel and select Next.js. Set `NEXT_PUBLIC_SITE_URL` to the actual https production origin (without trailing slash), then build. This enables sitemap URLs; never use a guessed domain. Add canonical URLs after the destination is confirmed. An Open Graph image and robots route are included. Registration stays disabled.

## Administration / Supabase

This release uses local data only. Supabase integration, SQL migrations, server authentication, admin roles, RLS, audit logs and organiser forms are **not implemented**. Environment variables alone do not activate an admin panel. A backend phase must implement these together and test unauthorised access before enabling edits. Keep service-role keys server-only. Public reads must return published content only; private participant information must never be included in public responses. No participant information is currently collected.

## Mobile and accessibility

Responsive layouts at 360, 600, 800 and 1100 pixels, swipeable date tabs, full-screen modal navigation with native focus trapping/Escape support, 44px controls, safe-area-aware bottom navigation, skip link, semantic headings, native links and reduced-motion support. Empty media states avoid presenting campaign illustrations as event photographs.

## Verification on 3 December 2026

- `npm run lint`: passed.
- `npm run typecheck`: passed.
- `npm run build`: passed; all public sport pages generated.
- Data assertions: passed for all nine daily event counts, unique event IDs, sport references, unpublished girls’ venues, the single cricket window and exclusive all-day calendar end dates.
- Browser review: desktop, tablet and two phone viewport overrides. No document-level horizontal overflow in inspected views. Mobile menu opened and schedule navigation worked. Filtering 7 December + Girls returned exactly Dodgeball and Kho Kho Final.
- Initial dependency audit: zero vulnerabilities reported by npm.
- Production domain is unconfigured, so the build warns about resolving social images against localhost. Set the real `NEXT_PUBLIC_SITE_URL` before deployment.
- Visual reference: `mobile-preview.jpg`. Real device performance and screen-reader testing have not been performed.

## Logo, entry fees and motion update

The official AKTC logo supplied by the organiser is displayed without cropping or distortion, with its white background removed. `lib/fees.ts` contains all nine supplied sports’ INR entry fees, including UG/PG/teachers categories and singles/doubles/re-entry charges. `/fees` is linked from navigation, the homepage and sport pages. No fee is inferred for the remaining sports. Fees are not assumed to be per person or per team, and no payment or registration flow is enabled.

Each of the 16 sports now has equipment or movement artwork. Cricket, football, volleyball, badminton, table tennis, chess, tug of war, carrom, ludo, kabaddi, kho kho, dodgeball and the races have distinct short CSS motion sequences. Motion stops after three cycles (under five seconds), can replay on card hover, and is disabled for reduced-motion preferences. The institutional logo is never animated.

Latest update verification: lint, strict TypeScript and production build passed. All 21 fee amounts across the 9 supplied sports matched an exact data assertion. Browser checks confirmed the loaded transparent header logo, no horizontal overflow on the fee and badminton pages at the phone viewport, and the badminton singles ₹50 / doubles ₹150 / re-entry ₹50 panel. Computed CSS confirmed the racket and shuttle animations run three 1.3-second cycles. The fee page was also reviewed at desktop width. `mobile-preview.jpg` shows the updated badminton page.

## Instagram poster and notifications

`public/posters/olympia-2026-instagram.png` is the downloadable 1122 × 1402 campaign poster, approximately 4:5 portrait. The built-in ImageGen tool created original illustrated sports artwork based on the supplied poster references. The generation prompt is saved in `creative/poster-generation-prompt.txt`; an Instagram caption is in `public/posters/olympia-2026-caption.txt`. The artwork shows the confirmed 5–13 December 2026 event dates and “Time: To be announced”, as the organiser confirmed no exact start times are available.

A pinned announcement at `/announcements`, the homepage notification preview and the navigation bell share the content in `lib/announcements.ts`. Poster and caption download links work without authentication. The illustrations are campaign artwork, not photos of Olympia participants. The known boys’ Tug of War morning window remains in the schedule and announcement text. This change does not publish to Instagram or deploy the website to production.

Poster update checks: ESLint and strict TypeScript passed; the production build passed. Browser checks verified navigation from the notification bell, a loaded poster image, download targets, and no horizontal document overflow at the small-phone viewport. The announcement was also inspected at desktop size. Exact event times remain unannounced by the organiser’s confirmation.

Instagram: the organiser-supplied account `@olympiasportsweek` is linked from the footer and mobile menu. `lib/socials.ts` stores the canonical profile URL without share-tracking parameters. The downloadable Instagram caption also includes the handle. Links open in a separate tab with `noopener noreferrer`.

Music players and sport soundtracks have been removed at the organiser’s request.
