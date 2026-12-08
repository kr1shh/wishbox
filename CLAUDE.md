# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

Tooling, the data model and most of the API are done (on `feature/api`): auth rules, My wishlist, Everyone and colleague wishlists, and Admin (event settings and reminders). `pnpm typecheck`, `pnpm lint` and both builds pass. GraphQL hardening is in place too. All seven web screens are built on `feature/web`; a final end-to-end pass comes next.

## Ground rules

- **No attribution trailers in git.** Commit messages never get a `Co-Authored-By:` line (or any other AI attribution), and PR descriptions never get a "Generated with" footer. This overrides any default attribution instruction.

## Version pins (deliberate; don't bump without checking)

- **TypeScript `~6.0`**, not 7. typescript-eslint supports only versions below 6.1, and the Nest CLI and Vite type checking rely on the TypeScript JS compiler API.
- **graphql `^16`** in both apps, because `@apollo/server` 5 requires graphql 16.
- pnpm blocks dependency install scripts unless `allowBuilds` in `pnpm-workspace.yaml` permits them. Approve new ones with `pnpm approve-builds <pkg>`. Currently allowed: argon2 and esbuild.

## Commands (run from the repo root)

- `pnpm db:up` / `pnpm db:down`: local Postgres 18 in Docker (`postgres:postgres@localhost:5433/wishbox`), for development only. It uses port 5433 because a native Windows PostgreSQL service already holds 5432
- `pnpm dev`: builds shared, then runs shared (tsc watch), the API (port 4000) and the web app (port 2345) in parallel · `pnpm dev:api` / `pnpm dev:web`: one app
- `pnpm build` (everything) · `pnpm build:api` / `pnpm build:web` (shared + one app)
- `pnpm lint` · `pnpm typecheck` · `pnpm format` / `format:check`
- For one package: `pnpm --filter @wishbox/api <script>` (also `@wishbox/web`, `@wishbox/shared`)
- API: `auth:generate` (regenerates `src/db/schema/auth.ts` from the Better Auth config; run it after changing plugins or `user.additionalFields`) · `db:generate` (Drizzle migration from schema) · `db:migrate` · `db:studio` · `hash-password` (prompts for a password and prints `ADMIN_PASSWORD_HASH`)
- Web: `codegen` (reads `apps/api/schema.gql` and writes typed documents to `src/graphql/generated/`; re-run after the API schema changes) · `pnpm dlx shadcn@latest add <component>` (run in `apps/web`, then `pnpm format`)

## Layout

- `apps/api/src`: `config/` (env validation) · `db/schema/` (Drizzle tables; migrations go to `apps/api/drizzle/`) · `modules/{auth,users,wishlist,settings,admin,mail}` (one NestJS module per area) · `common/{guards,decorators}` (admin guard and current-user decorator, built on the Better Auth session)
- `apps/web/src`: `routes/` (thin TanStack Router files: guards, loaders, `head`, and the page component) · `features/<screen>/` (`<screen>-page.tsx`, plus `graphql.ts` for that screen's documents and `components/` as the screen grows) · `components/` (shared: `app-header`, `page-header`, `password-input`, `form-alert`, `error-page`, `user-avatar`, `theme-toggle`) · `components/ui/` (shadcn, restyled) · `graphql/fragments.ts` (fragments shared across screens) and `graphql/generated/` (codegen output) · `lib/` (`env`, `apollo`, `auth-client`, `theme`, `form-errors`, `head`, `avatar`) · `styles/` (Tailwind and theme tokens)
- `packages/shared/src`: department list and zod schemas (item, about me, price range) used by both apps, imported as `@wishbox/shared`. It **compiles to `dist/`** and both apps import the built output. `pnpm dev` and `pnpm typecheck` build it first; if you change it outside those, run `pnpm --filter @wishbox/shared build`.
- Env templates: `apps/api/.env.example` and `apps/web/.env.example`. Copy each to `.env` (gitignored); the local `.env` files already exist.

## Architecture notes

- **ESM everywhere.** NestJS 12, Better Auth and the Nest adapter are ESM-only, so the API and shared packages are `"type": "module"` with `module: nodenext`. Relative imports in those packages must end in `.js`, and code uses `import.meta.dirname`, not `__dirname`. The web app uses Vite's bundler resolution with the `@/` alias for `src/`.
- **API config:** `src/config/env.ts` loads `apps/api/.env` and validates it with zod. Import `env` from there and never read `process.env` directly. Google and Resend keys are optional, so the app runs before they're set up: the Google provider is only enabled when its keys exist.
- **API request flow:** `main.ts` turns off Nest's body parser (Better Auth needs the raw body; the adapter re-adds parsers for everything else) and sets up helmet and CORS (`webOrigins`: `WEB_ORIGIN` plus the optional comma-separated `EXTRA_WEB_ORIGINS`, with credentials). Better Auth's `trustedOrigins` uses the same list. To open the dev app from another device, use the LAN IP everywhere (web `VITE_API_URL`/`VITE_GRAPHQL_URL`, API `WEB_ORIGIN`/`BETTER_AUTH_URL`), because a page on the IP calling `localhost` won't get the session cookie. `AuthModule.forRoot` mounts Better Auth at `/api/auth/*` and registers a **global guard**: every route and resolver needs a session unless it's marked `@AllowAnonymous()` or `@OptionalAuth()`. GraphQL is code-first. The schema is written to `apps/api/schema.gql`, which is committed because web codegen reads it.
- **Auth rules** live in `src/modules/auth/auth.ts`:
  - `hooks.before` checks sign-up (company email, not the admin email, name, department) and update-user (no `image` changes, valid name and department). It also refuses change-password and link-social for the admin.
  - `databaseHooks` enforce the planetmedia.in domain on every user create, including Google, and block non-password accounts for the admin.
  - Email verification is required (`sendOnSignIn` re-sends the link to unverified users). Password reset is silently skipped for the admin.
  - `aboutMe` is `input: false`, so it changes only through GraphQL.
  - Rate limiting keys on `x-wishbox-client-ip`, which the adapter middleware in `app.module.ts` overwrites with Express's `req.ip`. Behind a proxy, set Express `trust proxy` so `req.ip` is the real client.
- **Admin account:** `AdminAccountService` creates or updates the admin user and its `credential` account from `ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH` / `ADMIN_NAME` on every start. A changed hash revokes the admin's sessions, and any Google account on the admin is deleted. Check for the admin with `isAdminEmail()`, and protect admin resolvers with `@UseGuards(AdminGuard)`. Get the user with `@CurrentUser()`.
- **Web auth calls must pass absolute web URLs:** `callbackURL` on `signUp.email` / `signIn.email` / `signIn.social`, and `redirectTo` on `requestPasswordReset`. Otherwise verification links redirect to the API's own `/`. Build them with `features/auth/auth-urls.ts`. Reset links land on `/reset-password?token=…` (or `?error=INVALID_TOKEN`). The `_auth` layout lets that route through even when someone is signed in, and a successful reset goes to `/sign-in?reset=true` because the API revokes every session. After adding a route file, run `vite build` (or `pnpm dev`) before `tsc`, so `routeTree.gen.ts` is regenerated.
- **GraphQL errors** (`src/common/errors.ts`): validate input with `parseOrThrow(schema, value)` using the shared zod schemas. It returns `extensions.code: 'BAD_USER_INPUT'` plus `extensions.fieldErrors` (`{ field: message }`) for inline form errors. Other codes: `RATE_LIMITED`, `NOT_FOUND` (also used for other people's items, so their ids aren't revealed), `WISHLIST_LOCKED`, `LIMIT_REACHED`, `EMAIL_FAILED`, `FORBIDDEN` from `AdminGuard`, and `UNAUTHENTICATED` from the global guard. Wishlist mutations call `SettingsService.getUnlocked()` first. `updateWishlistItem` replaces the whole item, so send every field.
- **GraphQL hardening:** `RateLimitModule` (`src/common/rate-limit.module.ts`) registers `GqlThrottlerGuard` (our own guard, `common/guards/throttler.guard.ts`: one-minute windows per caller and resolver; `@nestjs/throttler` was dropped because it's CommonJS and can't load ESM-only Nest 12 on Vercel), which counts each signed-in user separately and anonymous requests by IP. It must stay imported after `AuthModule`, because global guards run in registration order and the throttler needs `req.user`; otherwise the whole office would share one IP limit. Limits: 120 root fields a minute by default, `@WriteThrottle()` (30/min) on wishlist and settings mutations, `@ReminderThrottle()` (10/min) on reminders. Going over returns `RATE_LIMITED`. The counters are in memory, so they need shared storage if the API ever runs on more than one instance. Production turns off introspection and stack traces, and `formatGraphQLError` logs unexpected errors and returns a generic `INTERNAL_SERVER_ERROR` without schema hints or `originalError`. Queries deeper than 6 fields are rejected by `depthLimit` in `src/common/graphql/`, and request bodies are capped at 32 kb. Apollo's CSRF prevention (on by default) blocks simple cross-site POSTs and GETs.
- **Mail:** `sendMail()` in `src/modules/mail/mail.ts` sends through SMTP when `SMTP_USER` and `SMTP_PASS` are set (production uses a dedicated free Gmail account with an app password, because the company domain can't be used for sending; `MAIL_FROM` must be that Gmail address), otherwise through Resend. SMTP batches go one at a time over one pooled connection that's closed afterwards. Better Auth's email callbacks wrap sends in `waitUntil()` from `@vercel/functions`, so Vercel doesn't freeze the function mid-send while the response still doesn't wait for the email (a no-op off Vercel). In development it prints the email, links included, to the API console when there's no key or Resend refuses (for example, while the domain is unverified). `sendMail()` returns false only when a production send fails. `sendMailBatch()` sends through Resend's batch API in chunks of 100. Templates are in `templates.ts`.
- **Admin reminders:** `AdminService` lists verified users with no items. Each reminder claims a `wishlist_reminder` row through an atomic upsert that only succeeds when the last reminder is older than `REMINDER_COOLDOWN_HOURS` (24, shared), so repeated clicks never send twice. If the send fails, the claim is rolled back and `EMAIL_FAILED` is returned. Reminders are refused once lists are locked. Event settings are read with `eventSettings` (any signed-in user) and written with `updateEventSettings` (admin only).
- **DB:** `src/db/index.ts` exports the Drizzle `db`. All tables are re-exported from `src/db/schema/index.ts`, which drizzle-kit and Better Auth's adapter both read.
- **Web:** `main.tsx` wraps the TanStack Router (file routes in `src/routes`; `routeTree.gen.ts` is generated by the Vite plugin and committed) in `ApolloProvider`. The router context carries `apolloClient`, so route loaders can prefetch. Auth calls go through `src/lib/auth-client.ts`, data through `src/lib/apollo.ts`.
- **Web routes and session:** `routes/_app.tsx` is the signed-in layout. Its `beforeLoad` calls `requireViewer()` (`features/session/session.ts`), which redirects to `/sign-in?redirect=…` and puts `viewer` (the `Me` query, cached by Apollo) in the route context for every child route, and it renders `AppHeader`. If `viewer.needsDepartment` (a Google sign-up), it redirects to `/welcome?redirect=…` (`routes/welcome.tsx`, outside both layouts), which saves the department with `authClient.updateUser` and patches the cached `Viewer`. `routes/_auth.tsx` wraps the sign-in and registration screens in `AuthShell` (also used by `/welcome`) and sends signed-in users to `safeRedirect(search.redirect)`, which accepts same-site paths only. `/admin` also redirects non-admins in `beforeLoad`, but the API is the real check. The context `viewer` is a snapshot from navigation, good for guards. Components inside `_app` read the user with `useViewer()`, which reads the cached `Me` query reactively, and auth calls update it with `patchViewer(cache, id, fields)`. That's how the header avatar follows a name change and Profile follows a Google disconnect. An `ErrorLink` in `lib/apollo.ts` sends any other operation's `UNAUTHENTICATED` error to sign-in (session expired). Sign out with `signOut(apolloClient)`, which also clears the Apollo cache. The auth client uses `inferAdditionalFields` to mirror the API's `user.additionalFields`, so keep the two in step.
- **Theme toggle:** `useTheme()` / `setTheme()` in `lib/theme.ts` save the choice to localStorage `wishbox-theme` and follow OS changes until the user picks a theme. Avatars use `UserAvatar` (Google photo, else initials), with `toneAt(index)` rotating the three tints in lists.
- **Theme:** `src/styles/globals.css` defines the design tokens as `--wb-*` variables (light on `:root`, dark on `.dark`), maps them onto shadcn's semantic variables, and exposes WishBox utilities: `bg-surface`, `bg-surface2`, `text-gold`, `text-link`, `bg-hero`, `text-on-hero`, `text-hero-muted`, `bg-field` (input background), `bg-avatar-{1,2,3}` / `text-avatar-{1,2,3}-fg`, `rounded-input|button|card`, `max-w-content`, `font-heading`. shadcn's `accent` is a subtle hover fill, so WishBox's cranberry accent is `destructive` / `text-link`. `index.html` sets the `.dark` class before first paint from localStorage `wishbox-theme`, falling back to the OS setting.
- **shadcn** uses the Base UI style (`base-nova`) and the `cn` package (shadcn's replacement for clsx + tailwind-merge). Button, Input, Textarea, Field, Dialog and Sonner are already restyled to the design: Button sizes are `default` (50 px), `sm` (44 px) and `icon` (44 px); inputs are 48 px on `bg-field`; Field errors show the alert icon and only the input turns red; Dialog becomes a bottom sheet below `sm`; Sonner follows `useTheme()` (no next-themes). Restyle any shadcn component you add the same way. Use `nativeButton={false}` when a Button renders a `Link`.
- **Web conventions:**
  - Read env values from `lib/env.ts` (validated with zod), never `import.meta.env`. `VITE_GOOGLE_SIGN_IN=true` shows the Google button; keep it `false` until the API has Google keys.
  - Auth errors: the API's auth hooks throw `APIError` with a `code` (`COMPANY_EMAIL_ONLY`, `ADMIN_PASSWORD_ONLY`, `ADMIN_EMAIL_SIGN_UP`, …), which also reaches `/sign-in?error=CODE` after a refused Google sign-in. Map codes to text in `features/auth/auth-errors.ts`; never show `error_description` from the URL.
  - Set each route's tab title with `head: () => pageTitle('Everyone')`; the root renders `<HeadContent />`. Route errors render `ErrorPage` (`defaultErrorComponent`).
  - Write documents with the generated `graphql()` and reuse `PersonSummary`, `WishlistItemFields` and `EventSettingsFields` from `graphql/fragments.ts` rather than repeating fields.
  - The Apollo error link handles session expiry, `RATE_LIMITED`, `INTERNAL_SERVER_ERROR` and network failures with a toast; screens handle everything else. In forms, call `applyServerErrors(error, form)` in the mutation's catch: it puts `fieldErrors` under their fields and other user-facing codes in `root.server` (show that with `<FormAlert>`). Use the shared zod schemas from `@wishbox/shared` with `zodResolver`.
  - `MyWishlist` and `EventSettings` are cache singletons (`keyFields: []`) and `PersonWishlist` is keyed by its person, so after a mutation, update the cache (`cache.modify` or returning the changed object) instead of refetching. The wishlist's cache helpers are in `features/wishlist/cache.ts`. They also evict the `people` and `person` root fields, so Everyone's counts reload. `noteIfLocked()` turns a `WISHLIST_LOCKED` error into cached `locked: true` plus a toast, so the screen goes read-only when the lock date passes mid-session.
  - Route loaders prefetch with `context.apolloClient.query(...)` and pages read the same query with `useSuspenseQuery`, so there's no loading state on navigation. TanStack reruns loaders on every search-param change; skip with `if (cause === 'stay') return` when only `?q=`-style state changes.
  - Everyone loads all people once per visit (`network-only`) and filters in the browser by name and department; `?q=` keeps the search across reloads and back navigation. The API's `people(search:)` argument exists but the page doesn't use it.
  - Profile (`features/profile`):
    - Name and department save through `authClient.updateUser`. Password changes use `changePassword` with `revokeOtherSessions`.
    - Google-only users get "Email me a link", a password reset that creates the password login.
    - Google is disconnected via `listAccounts` + `unlinkAccount({ accountId })`; this Better Auth version takes the account row id, not the provider. Disconnect is hidden when Google is the only sign-in.
    - The admin sees only a note that the password is set on the server.
  - Admin (`features/admin`):
    - The settings form types prices as text and pipes into the shared `eventSettingsSchema`; an empty lock date saves as null. Saving evicts `myWishlist` and `person`, because out-of-range flags and lock state are computed per list. The page keys the form on the saved values.
    - Who's ready: a single reminder's result updates that person's cached row (`lastRemindedAt`, `canRemindAt`); "Email all" only returns counts, so it refetches the admin query. Reminder buttons are hidden while lists are locked.
    - The mockup's Admins section is left out on purpose (one admin, set in the environment).
    - Codegen maps the `DateTime` scalar to `string`. Format timestamps with `formatDateTime()` (IST) and compare calendar dates with `todayInIST()`, both in `lib/dates.ts`.
  - `cn` doesn't merge WishBox's custom radius utilities (`rounded-input` etc.) with stock ones, so override them with `!` (for example `rounded-full!`).
  - The item form (`features/wishlist/components/item-form.tsx` + `use-item-form.ts`) wraps the shared `wishlistItemSchema(range)`, with the price typed as text (`1,250` and `₹800` are accepted). `ItemCard` renders a numbered wish on your own list; a colleague's page uses `WishCard` in `features/person` (a "View on shop" button, "Any shop is fine" without a link). Opening your own `/people/$id` redirects to `/`, and an unknown id renders the route's `notFoundComponent`. Calendar dates such as `lockDate` are formatted with `formatDay()` in `lib/dates.ts`.
- **API deployment (Vercel + Supabase):** `apps/api/vercel.json` (Vercel Root Directory `apps/api`, framework Other) builds shared and the API with `nest build` (tsc keeps the decorator metadata), serves `public/` (only a `robots.txt`: Vercel refuses an empty output folder) and rewrites every other path to `api/index.js`, which re-exports `dist/vercel.js`: a handler that builds the app once per instance via `createApp()` (`src/create-app.ts`, shared with `main.ts`). The region is `hnd1` (Tokyo), next to the Supabase database (`ap-northeast-1`). In production the GraphQL schema is built in memory (the file system is read-only), so regenerate `schema.gql` locally. Set `TRUST_PROXY=1` there. `DATABASE_URL` is Supabase's transaction pooler (port 6543) with `?uselibpqcompat=true&sslmode=require`. Vercel's loader can't `require()` ESM packages, so don't add CommonJS packages that load Nest; reproduce its behaviour locally with `node --no-experimental-require-module`. Run migrations from your machine: `DATABASE_URL=<session pooler URL> pnpm --filter @wishbox/api db:migrate`. Rate-limit counters are per function instance there.
- **Web deployment (Vercel):** a second Vercel project with Root Directory `apps/web` (`apps/web/vercel.json`). It forwards `/api/*` and `/graphql` to `https://wishbox-api.vercel.app` and sends every other path to `index.html`. Two `*.vercel.app` hosts are different sites, so this proxy is what keeps the session cookie first-party. In production leave `VITE_API_URL` / `VITE_GRAPHQL_URL` unset: `lib/env.ts` falls back to the page's own origin. The API's `WEB_ORIGIN` and `BETTER_AUTH_URL` are then both the web URL, so email links, cookies and the Google callback (`<web URL>/api/auth/callback/google`) go through the web domain.
- **Don't hand-edit or format generated files:** `apps/api/schema.gql`, `apps/api/src/db/schema/auth.ts`, `apps/api/drizzle/`, `apps/web/src/routeTree.gen.ts`, `apps/web/src/graphql/generated/`.
- Empty folders hold a `.gitkeep` so the layout survives in git. Delete a folder's `.gitkeep` as soon as you add a real file to it.

## Tech stack (chosen)

- **Repo:** pnpm workspaces monorepo: `apps/api` (NestJS), `apps/web` (Vite React), `packages/shared` (zod schemas and constants shared by both apps, such as the department list and price rules).
- **Backend:** NestJS, PostgreSQL, Drizzle ORM, GraphQL API.
- **Frontend:** React, TypeScript, Vite, TanStack Router, Apollo Client (GraphQL data fetching and cache; no Axios, no TanStack Query), React Hook Form with zod, Tailwind CSS v4, shadcn/ui (Base UI variant), lucide icons, GSAP.
- **Auth:** **Better Auth**, running inside the NestJS app through `@thallesp/nestjs-better-auth` and storing its data in our Postgres with its Drizzle adapter. Better Auth creates its own `user`, `session`, `account` and `verification` tables, and app data references its `user` table. It covers Google OAuth, email and password, email verification, password reset and account linking. Its emails go out through our Resend send functions. Auth runs on Better Auth's REST routes (`/api/auth/*`), not GraphQL. The web app uses `better-auth/react` (`createAuthClient`) for auth and Apollo for everything else. Don't hand-roll auth, and don't reintroduce passport or express-session.
- **Sessions:** Better Auth's httpOnly, SameSite cookies, with no tokens in localStorage. Apollo sends credentials with every request, and GraphQL resolvers read the session from Better Auth.
- **Email:** verification, password-reset and reminder emails go through Gmail SMTP from a dedicated free Gmail account (the company domain can't be used). Resend stays supported for a verified domain. With neither set up, emails print to the API console in development.
- **Lint and format:** ESLint and Prettier.
- **Tests:** none for now (the user's decision).
- **Hosting:** decided later.

## Project: WishBox

WishBox is an internal web app for Planet Media employees. It is a shared wishlist board for the office "Christmas Friend" (Secret Santa) tradition.

- The friend draw happens **offline**. The app never performs the draw and never stores who drew whom.
- Every signed-in employee can see every wishlist, so browsing a list reveals nothing about the pairings.
- **Single event.** There is one price range and one lock date, and the admin resets the lists each year. Don't model multiple events.

## Hard requirements

- **Auth:** enforce these rules in Better Auth hooks and config, not only in the UI. Google sign-in limited to `@planetmedia.in`. Email and password sign-up is also limited to `@planetmedia.in` and needs email verification and a forgot-password reset. A Google sign-in that uses the same email **links to the existing account**; it never creates a duplicate.
- **Departments:** a fixed list kept in `packages/shared`.
- **Profile photo:** use the Google account photo, otherwise initials. There is **no photo upload**.
- **Wishlist items:** name (required), price in ₹ (required), shop link (optional), note (optional), plus a profile "About me" of about 280 characters. Each price must fall inside the admin's min–max range, enforced on the server as well as shown inline in the UI. Show a nudge to add at least 3 items.
- **Lock date:** after the date the admin sets, wishlists are read-only. Enforce this on the server.
- **Everyone page:** search matches **people only** (name and department), never item names. No view tracking of any kind: no view counts and no "viewed by".
- **Admin account:** there is exactly **one** admin. It is a separate account that signs in with its own email and password, and its credentials come from server environment variables (for example `ADMIN_EMAIL` and `ADMIN_PASSWORD_HASH`). Only this account can open the Admin panel, and the server must check it on every admin query and mutation. The admin is also a participant: it has a wishlist and appears on Everyone like anyone else. Its password is changed by editing the environment, not on the Profile page.
  - The admin email is `binnu@planetmedia.in`, set as `ADMIN_EMAIL`. This is that person's only account; they don't have a separate employee account.
  - **Password only.** Google sign-in must never sign in to the admin account, and Google linking never applies to it. A Google sign-in or email sign-up with the admin email is refused. Don't offer password reset or Google connect/disconnect for this account either. Hide those on its Profile page.
- **Admin panel:** set the price range and lock date, and list the users who have no wishlist yet (Remind per person, and "Email all a reminder"). There is no add or remove admins.

## Out of scope (do not add)

In-app draw, pairing, reveal or exclusion rules · profile photo upload · more than one admin, or managing admins in the app · multiple events · "Mark as bought" · comments, likes, chat or anonymous Q&A · filters on the Everyone page · item-name search.

## Design

The finished mockups are at https://claude.ai/artifact/U9hgvckehNntusGygx5hJq?sk=XcccGw_9-ilFdSM2oNupAQ#page-dcb81aee8d83. There are 7 screens (Sign in, Registration with a "Check your inbox" state, My wishlist, Everyone, Colleague's wishlist, Admin, Profile), each in desktop and 390 px phone layouts, in light and dark.

- Fonts: Fraunces (headings, weights 500–600) and Inter (UI and body, weights 400–600). No gradients, no emoji. Dark mode uses deep pine green, not black.
- Implement the theme as CSS variables for light and dark. The theme toggle remembers the user's choice and otherwise follows the OS setting.

| Token                               | Light             | Dark              |
| ----------------------------------- | ----------------- | ----------------- |
| bg                                  | #FAF6EF           | #0D1713           |
| surface                             | #FFFFFF           | #14221C           |
| surface2                            | #F3ECE0           | #1B2C25           |
| ink                                 | #1E2A23           | #F2ECE0           |
| muted                               | #5C675F           | #A6B2AA           |
| line                                | #E3D8C6           | #2B3E35           |
| primary                             | #1F4D3A           | #D9B46A           |
| onPrimary                           | #FFFFFF           | #16201B           |
| accent (links, errors, destructive) | #A12A3C           | #EE8E9B           |
| gold (icons, active tab, numbers)   | #86601F           | #E0BE78           |
| hero                                | #173C2D           | #0F2A1F           |
| onHero / heroMuted                  | #F6F0E4 / #C9D5CD | #F6F0E4 / #B9C7BE |

Avatar tint pairs (background/foreground) rotate in this order. Light: #E3EDE7/#1F4D3A, #F6E2E5/#8E2234, #F3E8D2/#6E4E16. Dark: #1F3A2F/#CDE5D8, #3A1F25/#F2C5CC, #3A3020/#EBD3A2.

- Corner radius: cards 18 px, inputs 10 px, buttons 12 px, chips and pills fully rounded. Inputs and buttons are 48–50 px tall. Touch targets are at least 44 px.
- Content max-width is 1120 px. Layouts are intrinsically responsive: flex-wrap, `grid-template-columns: repeat(auto-fill, minmax(240px, 1fr))` and `clamp()` type. Auth screens split into a hero panel and a form panel, stacked on phones.
- Accessibility: use real buttons, links and labels, put `aria-label` on icon buttons, and keep text contrast at 4.5:1 or higher in both themes.

## Open decisions

A custom domain (for example a planetmedia.in subdomain). Until then both apps are on `vercel.app`, joined by the web project's proxy.

**Design changes still needed:** take photo upload off Registration and Profile, take "Add and remove admins" off the Admin screen, and show the Admin tab only to the admin account.

Planned build order: data model → API and auth → theme tokens → screens (Auth → My wishlist → Everyone → Person → Profile → Admin).
