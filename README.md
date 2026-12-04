# Olympia 2026 · AKTC Sports Week

Next.js website for Ajmal Khan Tibbiya College, Aligarh Muslim University. Event: **5–13 December 2026**, organised by Batch of 2022, AKTC. Times use Asia/Kolkata. Exact times remain unannounced except the boys’ tug-of-war morning window. Venues and game lists follow the updated official boys’ and girls’ schedule posters.

## Stack and account setup status

- Next.js App Router, React, strict TypeScript, Tailwind, Motion and Lucide.
- Clerk SDK for organiser sign-in and sessions.
- Supabase Postgres + private gallery storage, with native Clerk third-party authentication and Row Level Security.
- Vercel hosting configuration, using this repository’s root directory.

Integration source is implemented. Actual account connections, environment values, schema installation and staff-account activation must be completed in the relevant service dashboards. Merely setting credentials does not apply SQL migrations. The public site uses local schedule data when no database is configured, and falls back to the confirmed local schedule if database queries fail.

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
3. Run `supabase/seed.sql`. It imports the 15 sports and 22 confirmed event windows from `lib/data.ts`; `ON CONFLICT DO NOTHING` preserves existing edits.
4. Run `supabase/tests/rls.sql`. It tests that anonymous visitors and unapproved accounts cannot view drafts or write records, and that an unapproved account cannot grant itself admin privileges. Probe data is rolled back.
5. In Clerk, activate its native Supabase integration. Copy that instance’s domain into Supabase Authentication → third-party providers → Clerk. Use the matching development or production instance. The deprecated Supabase JWT template is not used.
6. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

The SQL migration is intended for first-time installation and is transactional. Do not rerun a completed schema migration; seed data can be rerun safely. No participant contact information is collected or stored.

## Closed staff login and five score editors

The website provides username/password sign-in at `/sign-in`. `/sign-up` redirects to sign-in and no sign-up form or social login is exposed. **Provider-level registration must also be closed in Clerk**; removing a page alone does not disable Clerk's signup API or hosted portal.

Production activation requires the intended Clerk production instance, its environment keys on Vercel, the native Clerk/Supabase connection and the database migrations. Do not treat prepared passwords as working accounts.

In that Clerk instance:

1. Enable username and password authentication. Disable email/phone and social sign-in for the intended username-only setup, after ensuring the owner's account has a working username/password. Preserve any existing owner MFA.
2. Set **Invite-only** access in Protect → Restrictions (no public invitations), and disable user-created invitations/organization enrollment. Create accounts only through the owner dashboard or Backend API. Do not use waitlist mode.
3. Restrict username changes and account deletion for these managed accounts. Confirm that the Clerk-hosted signup page rejects public registration.
4. Create the owner's account administratively and approve its Clerk `user_…` ID in `olympia_admins`. Public signup never grants membership.

```sql
insert into public.olympia_admins(clerk_user_id, active)
values ('user_REPLACE_WITH_CONFIRMED_ORGANISER_ID', true)
on conflict (clerk_user_id) do update set active = true;
```

The checked-in `clerk.staff-settings.json` records the closed username/password configuration. Production tokens also use the `role: authenticated` claim in `clerk.supabase-settings.json`, as required by the native Supabase third-party token flow. Preserve any other custom claims if adapting this patch for another app. Supabase must separately trust `clerk.www.olympiaaktc.in` as a Clerk provider.

Apply `supabase/migrations/202612040001_score_editors.sql` after the initial schema migration. This adds five editor slots, a private membership lookup and a score-only RPC. It does not create any Clerk accounts or grant access on its own.

Owner provisioning commands:

```bash
node scripts/provision-editors.mjs --generate
# With the intended production CLERK_SECRET_KEY available in the shell environment:
node scripts/provision-editors.mjs --create
```

The first command prepares five independent random passwords in `.env.editor-credentials.json` with owner-only permissions. Do not regenerate an existing file. The second creates `editor1` through `editor5` in the intended **production** instance, displayed as Editor 1 through Editor 5. It refuses username collisions and never resets existing passwords. It writes `.env.editor-memberships.sql`; apply that file as database owner to grant the five editor memberships. Both files are ignored by Git and must never be served from `public/` or attached to an issue/PR. Share each password only with the intended editor.

Editors can read published fixtures, create and publish new pairings through `create_olympia_fixture` after the editor-fixtures migration, and update scores through the narrow score RPCs. They cannot directly change existing fixture teams, status, dates or publishing, or manage the event schedule, notices, gallery or accounts. Full-content actions remain admin-only. The database enforces these boundaries even if the browser form is bypassed. Score timestamp checks prevent overwriting another editor’s newer update; changes are audited.

Run `supabase/tests/rls.sql` and `supabase/tests/score-editors.sql` as owner in the connected database. Both roll back their probes. Revoke an editor immediately by setting its `olympia_editors.active` to false; subsequent score writes fail even with an existing Clerk session.

## Organiser dashboard

`/admin` checks both Clerk authentication and Supabase staff membership on the server. Editors see fixture creation and the score desk; admins see the full organiser dashboard. Every write repeats the permission check, validates form input and is independently enforced by database policies. Supported modules:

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

Routes: `/`, `/sports`, 15 `/sports/[slug]` pages, `/schedule`, `/fees`, `/match-centre`, `/results`, `/champions`, `/gallery`, `/team`, `/about`, `/announcements`.

Mobile layouts have touch-friendly controls, swipeable date tabs, a full-screen menu and bottom navigation. Animations respect reduced motion. Schedule filters can be shared and downloaded as all-day calendar event windows. Past dates never imply completed fixtures; LIVE requires an explicit organiser update. Multiday windows are not split into invented matches.

`lib/data.ts` holds the local fallback schedule. `lib/fees.ts` stores all 25 official fee amounts across nine sports. Fee units are not assumed to be per person or per team. Registration and payments remain disabled.

## Identity, social and poster

The corrected supplied AKTC emblem is used in the header and footer as the transparent cutout `public/aktc-crest-transparent.png`. The corrected green-ring profile image is `public/olympia-profile-corrected.png`; earlier assets are retained. The Olympia wordmark remains temporary text. Sports illustrations are original campaign graphics. No audio players or songs are included.

`lib/socials.ts` stores the supplied Instagram profile, **@olympia.aktc**.

The downloadable Instagram poster is `public/posters/olympia-2026-instagram.png` (1122 × 1402). Its caption is `public/posters/olympia-2026-caption.txt`. The built-in ImageGen prompt is recorded in `creative/poster-generation-prompt.txt`. The poster shows 5–13 December 2026 and “Time: To be announced”; it is campaign artwork, not participant photography. The old campaign poster has been cleared from the homepage and notifications. The organiser’s updated registration fee sheet is published on `/fees` at `public/documents/olympia-2026-official-fees.jpeg`; notification visitors see a text update linking to the revised fees.

Missing: final Olympia wordmark, separate AMU logo, committee roster, actual event photography, individual fixtures, detailed rules, exact match times and committee details. None are fabricated.

## Cricket scorecards

Published cricket fixtures have a dedicated scorer: configure overs, players and the team batting first, then record each delivery with striker, non-striker and bowler. Runs, wides, no-balls (off the bat), byes, leg byes and common dismissals are supported. Strike rotates after odd runs and six legal balls. Start the chase after the first innings ends. Undo removes the latest delivery or an empty second-innings start. Previous free-text scores remain as a legacy note; no player statistics are inferred from them.

The public Match Centre refreshes every 10 seconds and displays innings totals, recent balls, batting and bowling tables, extras, fall of wickets, run rates and chase result. It uses the score editors’ input, not an external Cricify data feed. Advanced playing conditions (free hits, DLS, penalty runs, retirements and no-ball byes/leg byes) are not automated.

Apply `202612040003_cricket_scoring.sql` before deploying this version. The authenticated score-only RPC changes only the published cricket fixture’s score state and summary, checks the row timestamp and writes the existing audit trail. Direct fixture writes remain admin-only. Generic text updates are blocked once a structured cricket scorecard exists. The match’s published/live/completed administrative status remains organiser-controlled.

### Other sports score desk
Published non-cricket fixtures use structured score controls: goals for football; points for kabaddi, kho kho and dodgeball; per-set/game points for volleyball, badminton and table tennis; winner/runner-up (or draw) for the remaining events. Editors explicitly confirm the result; tournament-specific winning rules are not assumed. Match Centre groups dated fixtures by their event day in India time: tomorrow only under Upcoming, today under Live, and past event days under Completed. A result recorded during an event day remains visible with that day’s Live coverage until the next day.

Versioned `OLYMPIA_SCORE:` JSON is stored within the existing 500-character `score_summary` through the existing score-only, timestamp-checked RPC. No broader editor database permissions or migration are needed. Public cards decode it; legacy text remains readable until replaced, with previous values retained by the existing audit trigger. Cricket keeps its separate ball-by-ball state. Set tables scroll inside their card on narrow screens.

### Match Centre daily rollover
`lib/event-days.ts` uses Asia/Kolkata calendar dates. Upcoming includes only events starting tomorrow, Live includes the entire current event-day window, and Completed includes events whose final day has passed. Multi-day events stay Live through their end date. Cancelled events are excluded. Dated fixtures follow their own date; undated fixtures follow the matching sport/category event window, falling back to scoring status only when no event date exists. No winners or start times are inferred. The client checks every 10 seconds and on returning to the tab; the server supplies the initial India date to avoid hydration differences. The full week remains on `/schedule`.

### Editor fixture publishing
Editors 1–5 can publish new confirmed pairings from `/admin` and then score them. Apply `202612040005_editor_fixtures.sql`: the narrow `create_olympia_fixture` RPC derives sport/category from a published event, validates names and any confirmed timestamp against the event window in IST, defaults the venue, and records the existing audit trail. New fixtures always start published with no scores. The form uses a request UUID so repeated submissions cannot insert the same request twice. Editors still cannot directly modify teams on existing matches, delete fixtures, manage accounts, change the event calendar, or edit other content. Use the main organiser to correct a fixture after publication. No time is invented when the optional timestamp is blank.

### Same-day practice fixtures
Migration `202612040006_practice_fixtures.sql` adds the bounded v2 creation RPC. Editors can select **Test today**; tests must use today’s India date, default to the current timestamp when no time is entered, and are forcibly labelled `TEST ONLY`. Official fixture date validation remains unchanged. Verified test results move to Completed five minutes after declaration; tests without a declared result use their event-day grouping.

### Reverified result stamps
Non-cricket winner/draw declarations require the unchecked-by-default `I HAVE REVERIFIED THE RESULT` acknowledgement in the Editor form and server action. Verified declarations store a `verified` flag with the structured score; existing results without that flag display awaiting re-verification. Cricket results are calculated from deliveries, then separately confirmed through the same acknowledgement after the match ends. Undo clears cricket verification; publishing an ongoing non-cricket score removes the result stamp. The existing score audit trail records the acting Editor and changes. The stamp represents the Editor’s acknowledgement, not an external verification service.

### Five-minute completion and tournament tracker
Verified result declarations now carry a server-written `declaredAt` timestamp. Fixtures stay Live for five minutes after declaration, then appear under Completed (including verified draws). Existing verified results use their saved `updated_at` as the declaration fallback. Re-declaring a corrected result starts a new five-minute window; reverting to ongoing or undoing cricket removes verification and its timer. Open Match Centre pages update the timer every second and refresh content every ten seconds. Scheduled sports retain tomorrow/today/event-day grouping.

The tournament tracker groups published fixtures by sport, Boys/Girls and format. Editors select a round and format when creating fixtures; the stored stage remains compatible with older fixtures. Round view shows confirmed pairings under early rounds, last 16, quarters, semis and final; the results table shows current scores, verification and status. Tests remain marked TEST ONLY. Pairings advance manually through Editor-created fixtures; no winner advancement or unconfirmed bracket connections are invented.

### Results page fixture source
`/results` includes verified completed fixtures directly from the same published match state used by Match Centre, after the five-minute completion delay. Trials are visibly labelled TEST ONLY; no duplicate result entry is required. Existing curated awards remain available. The Champions page accepts official verified finals only from fixture results, excluding trials/practice, draws and earlier rounds. Filters and automatic refresh apply to the derived match results.

### Confirmed 5 December volleyball bracket
Migration `202612040007_volleyball_fixtures.sql` withdraws labelled trial/practice fixtures and results while retaining audit history. It corrects the seven existing Boys’ volleyball fixtures to the organiser’s poster: College Campus, inauguration at 10:00 AM, quarter-finals at 10:30 AM, 11:20 AM, 12:10 PM and 1:00 PM, semifinals at 2:00 PM and 2:50 PM, and final at 3:40 PM (IST). Match 3 is 2023 vs Teachers; Match 4 is 2021 vs PG. Semifinals use winners of 1/2 and 3/4. Existing scores and match statuses are preserved. Later-round placeholders require organiser updates after results are confirmed.

`scripts/apply-volleyball-sql.mjs` is an explicit one-off deployment helper for that migration, requiring `pg` and the existing production `POSTGRES_URL`. It verifies the database TLS certificate against Supabase’s official CA and checks publication counts. Normal builds do not run this helper. Badminton’s current fee list excludes re-entry; the historical original sheet is labelled as superseded.

### Clear organiser practice results
Migration `202612040008_clear_carrom_tests.sql` withdraws the organiser-confirmed completed Carrom experiments G/H and T/F, and the upcoming C/D fixture. Run the explicit production migration helper with `--clear-carrom-tests` to apply this cleanup without rerunning the volleyball update. Public scorecards and editor guidance call the non-winning participant “Runner-up”.

### Replacement volleyball poster
Migration `202612040009_revised_volleyball_bracket.sql` supersedes the earlier 5 December bracket: A = 2023/Teachers at 10:30 AM, B = 2022/2025 at 11:20 AM, C = 2024/2026 at 12:10 PM, D = 2021/PG at 1:00 PM. Semifinals are winners A/D at 2:00 PM and B/C at 2:50 PM; the final remains 3:40 PM. All times are IST at College Campus. The migration withdraws other Boys’ volleyball fixtures on that date and preserves existing fixture IDs/scores. Use the explicit helper flag `--revised-volleyball`. Volleyball’s tracker displays only populated rounds, with match letters and time windows.

### Explicit live coverage and winner bulletin (current behavior)
This replaces the earlier automatic day-based Live/Completed rules. Upcoming shows remaining fixtures on the current event day, or the next scheduled day if none remain today. Time passing never starts a match or invents a result. Editors use **Start live**, or **Pause / return to Upcoming**; `set_olympia_match_live` permits only those two status changes on published fixtures, checks staff membership and row timestamps, and protects verified results. Verified results stay Live for five minutes, then stay in Completed across dates.

The homepage has a blinking Live link and coverage panel. Its latest verified winner replaces the previous announcement, normally expires after five minutes, and stays until midnight IST when no other unfinished published fixtures remain for that day. Trials never replace official winner announcements or enter champion awards. Fees remain on sport pages; the separate fee navigation item and repeated home/noticeboard fee panels are removed. Existing `/fees` links remain available.

Apply `202612040010_live_coverage.sql` using `--live-coverage`. It adds the bounded coverage RPC and four labelled TEST ONLY fixtures (upcoming, running, winner announced, completed). `supabase/tests/live-coverage.sql` checks permissions, exact-field changes, stale writes and verified-result protection in a rolled-back transaction. `npm test` checks manual start, next event-day selection, exact five-minute completion, permanent results, winner replacement and midnight expiry.

`/demo` is a browser-local TEST ONLY preview: Start live → Declare demo winner → Preview after 5 minutes → Last result of the day. Reset restarts it. It uses the same display components; its controls never write to the database or modify official fixtures.

### Official-only coverage and colored sport sections
Migration `202612040011_remove_demos.sql` withdraws published demo/test fixtures and results while retaining audit history; apply it with `--remove-demos`. `/demo` now redirects permanently to Match Centre, and the interactive demo component has been removed. Live controls and the winner bulletin remain available for official matches. Schedule lists on the homepage and schedule page are grouped into titled sections by sport, using the same sport colors as Upcoming cards and match coverage. Live/Upcoming/Completed fixture lists also group by sport.

### Editor desk (current staff workflow)
`/admin` now gives approved editors four compact sections: **Add Fixture**, **Start Live**, **Declare Results**, and **Remove Fixture**. Fixtures appear in searchable, sport-filtered tables ordered by IST time. Add Fixture has a date filter and opens only the requested creation/edit form. Editors can correct sport/category (through a published event), teams/participants, round/details, date/time and venue. A change of sport with scores recorded requires an explicit reset acknowledgement; ordinary name corrections keep scores attached to A/B.

Start Live lists only today’s fixtures, with Start live, Undo start and a score editor for the selected running match. Result declaration is in its own section; all verified declarations remain listed with Review and Undo result. Undo retracts the declaration from public results, Completed, champion awards and the homepage bulletin while keeping points/sets or cricket deliveries. Removing a fixture withdraws it and any explicitly linked curated result from public coverage regardless of whether it has a result. Audit history is retained. The main organiser’s other modules remain unchanged.

Apply `202612040013_editor_desk.sql` using `--editor-desk`. It associates fixtures with published events, adds optional curated-result linkage, disables the old practice creation RPC, and grants only bounded staff RPCs for editing/removing/undoing. Today-only Live starts, date-window validation, staff authorisation, reset acknowledgement and stale-write checks are independently enforced in the database. `supabase/tests/editor-desk.sql` runs isolated, rolled-back probes for these operations; `npm test` covers the matching server actions and date/table helpers. No demonstration records are inserted by this migration.

### Volleyball team members

Editors can open **Editor Desk → Team Members**, choose **Edit members** for an existing team or **Add team**, and save player names with Captain / Vice-captain roles. Saved rosters appear on `/sports/volleyball#team-members`. A maximum of 24 members, unique member names, and one captain and vice-captain are enforced on both server and database. The original four fixture workflows remain available.

Migration `202612050001_team_rosters.sql` adds the public read-only roster table and authenticated editor RPC, seeds the supplied 2023 and 2026 squads without overwriting subsequent edits, and sets the three girls’ indoor events on 5 December to 10:30 AM onwards. Run `supabase/tests/team-rosters.sql` for rollback-only permission and mutation checks.

### About Us and core team

`/about` and `/team` share the About Us design and seven supplied portraits. Names and image crop positions are in `lib/core-team.ts`; unnamed portraits show Core Member. The homepage links to the page through a compact team preview. The header uses the green transparent crest; the footer applies a white filter to that same alpha image, without a circular background.
