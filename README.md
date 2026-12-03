# Olympia 2026 · AKTC Sports Week

Next.js website for Ajmal Khan Tibbiya College, Aligarh Muslim University. Event: **5–13 December 2026**, organised by Batch of 2022, AKTC. Times use Asia/Kolkata. Missing exact times and girls’ venues remain unannounced.

## Stack and account setup status

- Next.js App Router, React, strict TypeScript, Tailwind, Motion and Lucide.
- Clerk SDK for organiser sign-in and sessions.
- Supabase Postgres + private gallery storage, with native Clerk third-party authentication and Row Level Security.
- Vercel hosting configuration, using this repository’s root directory.

Integration source is implemented. Actual account connections, environment values, schema installation, first-organiser approval and deployment must be completed in the relevant service dashboards. Merely setting credentials does not apply SQL migrations. The public site uses local schedule data when no database is configured, and falls back to the confirmed local schedule if database queries fail.

## Local setup

Use Node 22.9+ (Node 24 recommended).

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Set the environment values in `.env.local`. Never commit secrets. `CLERK_SECRET_KEY` is server-only. This application does **not** use a Supabase service-role key. Public site and organiser requests use the Supabase publishable key; organiser writes additionally carry a verified Clerk session token.

```sh
npm test
npm run lint
npm run typecheck
npm run build
npm start
```

## Supabase installation

1. Open the intended Supabase project’s SQL Editor.
2. Run `supabase/migrations/202612030001_olympia.sql` once. It creates only `olympia_*` application tables, RLS policies, organiser checks, audit logging and the private `olympia-gallery` bucket.
3. Run `supabase/seed.sql`. It imports the 16 sports and 21 confirmed event windows from `lib/data.ts`; `ON CONFLICT DO NOTHING` preserves existing edits.
4. Run `supabase/tests/rls.sql`. It tests that anonymous visitors and unapproved accounts cannot view drafts or write records, and that an unapproved account cannot grant itself admin privileges. Probe data is rolled back.
5. In Clerk, activate its native Supabase integration. Copy that instance’s domain into Supabase Authentication → third-party providers → Clerk. Use the matching development or production instance. The deprecated Supabase JWT template is not used.
6. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

The SQL migration is intended for first-time installation and is transactional. Do not rerun a completed schema migration; seed data can be rerun safely. No participant contact information is collected or stored.

## Clerk and first organiser

Set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and server-only `CLERK_SECRET_KEY` from the intended Clerk app. The proxy activates Clerk only when both are configured. Sign-in and sign-up pages are `/sign-in` and `/sign-up`. Public visitor routes do not require login.

Sign up as the organiser, then obtain the account’s Clerk `user_…` ID from `/admin` or the Clerk Users dashboard. An account is **not** granted editing access simply by signing up. A trusted project owner must approve it in the Supabase SQL Editor:

```sql
insert into public.olympia_admins(clerk_user_id, active)
values ('user_REPLACE_WITH_CONFIRMED_ORGANISER_ID', true)
on conflict (clerk_user_id) do update set active = true;
```

To revoke access, set that membership’s `active` column to `false`. Only the database owner can manage organiser membership; no public endpoint or form grants these permissions.

Use a configured Clerk production instance for production. Complete its domain and authentication-provider setup in the Clerk dashboard before treating the login system as launch-ready. Development keys are for testing.

## Organiser dashboard

`/admin` checks both Clerk authentication and Supabase organiser membership on the server. Every write repeats the permission check, validates form input and is independently enforced by database policies. Supported modules:

- Schedule: confirmed dates, venues, time labels and explicit event status.
- Fixtures & scores: teams/participants, stage, date/time, scores and upcoming/live/completed state.
- Results: published winners, runners-up and result details.
- Announcements: drafts, publishing and pinned notices.
- Gallery: JPEG/PNG/WebP uploads up to 6 MB, captions, categories and event dates.

Drafts are hidden from visitors. No delete action is exposed: unpublish a record to remove it from visitor views. The audit table records changes. Gallery files stay private; the photo route checks published metadata and creates a short-lived signed URL. Database requests are evaluated on each page request; automatic live push updates are not implemented. Reload a public page to see newly published content.

## Vercel deployment

Import **Kaish2002/AKTC**, select **Next.js**, and keep the root directory as `./`. `vercel.json` sets the framework and Tokyo function region near the current Supabase region. No custom build command is needed beyond `npm run build`.

Add the values listed in `.env.example` to Vercel’s project environment settings. Keep `CLERK_SECRET_KEY` server-only and mark it sensitive. Set `NEXT_PUBLIC_SITE_URL` to the actual deployed HTTPS origin, without a trailing slash; this enables correct sitemap/social URLs. Redeploy after environment changes. Connect the production Clerk instance to the same Supabase project and configure the production domain in Clerk.

Linking the repository to Vercel enables builds from future GitHub pushes. Supabase’s optional GitHub branching integration is not required for runtime database access; the schema migrations are versioned in this repository.

## Public experience

Routes: `/`, `/sports`, 16 `/sports/[slug]` pages, `/schedule`, `/fees`, `/match-centre`, `/results`, `/champions`, `/gallery`, `/team`, `/about`, `/announcements`.

Mobile layouts have touch-friendly controls, swipeable date tabs, a full-screen menu and bottom navigation. Animations respect reduced motion. Schedule filters can be shared and downloaded as all-day calendar event windows. Past dates never imply completed fixtures; LIVE requires an explicit organiser update. Multiday windows are not split into invented matches.

`lib/data.ts` holds the local fallback schedule. `lib/fees.ts` stores all 21 organiser-supplied fee amounts across nine sports. Fee units are not assumed to be per person or per team. Registration and payments remain disabled.

## Identity, social and poster

The supplied AKTC emblem is used as a transparent cutout at `public/aktc-official-logo-transparent.png`; the original JPEG is retained. The Olympia wordmark remains temporary text. Sports illustrations are original campaign graphics. No audio players or songs are included.

`lib/socials.ts` stores the supplied Instagram profile, **@olympiasportsweek**.

The downloadable Instagram poster is `public/posters/olympia-2026-instagram.png` (1122 × 1402). Its caption is `public/posters/olympia-2026-caption.txt`. The built-in ImageGen prompt is recorded in `creative/poster-generation-prompt.txt`. The poster shows 5–13 December 2026 and “Time: To be announced”; it is campaign artwork, not participant photography. It appears on the homepage and announcements page alongside published database notices.

Missing: final Olympia wordmark, separate AMU logo, committee roster, actual event photography, individual fixtures, detailed rules, exact match times and girls’ venues. None are fabricated.
