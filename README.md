# Commitopia

[![MIT License](https://img.shields.io/badge/license-MIT-77D68B.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-15-101713.svg)](https://nextjs.org)
[![Phaser](https://img.shields.io/badge/Phaser-3-F2C66D.svg)](https://phaser.io)

**Your code builds your world.**

Commitopia turns a year of GitHub contributions into an explorable pixel art city. Every
calendar day is a plot: quiet days stay parks, busy days become towers, and the year's peak
day can be crowned the landmark. Earn XP, level up, unlock achievements, and publish a
read-only city profile for other developers to wander through.

![A pixel art city generated from a GitHub contribution calendar](public/assets/previews/hero-city.png)

<p>
  <a href="#quick-start">Quick start</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#city-generation">City generation</a> ·
  <a href="#progression">Progression</a> ·
  <a href="#deployment">Deployment</a>
</p>

## Why it exists

Every developer already owns a contribution graph, and it is almost always shown as a grid
of squares. Commitopia treats that grid as a map instead: the shape of your year becomes a
place with a skyline, quiet corners and a story you can share without exposing a single
repository name.

## How it works

1. **Connect GitHub.** Better Auth runs a read-only OAuth flow (`read:user`, `user:email`).
   No repository scope is ever requested.
2. **Fetch the calendar.** A server-side GraphQL query pulls the contribution calendar for
   the trailing 365 days.
3. **Normalize the data.** The calendar is rebuilt as a complete Sunday–Saturday UTC grid
   of up to 53 weeks, so missing days and leap years cannot shift your skyline.
4. **Build the city.** A seeded generator maps each day to one plot, chooses a building
   from the contribution count, and picks a visual variant from a deterministic hash.
5. **Play.** Phaser renders the world; React handles stats, privacy, sharing and settings.

Because generation is deterministic, the same account and calendar always produce the same
city. A refresh never reshuffles your buildings.

## Highlights

- GitHub OAuth via **Better Auth** with read-only profile scopes
- GitHub **GraphQL** calendar normalized into a complete 53 × 7 UTC grid
- Deterministic isometric city in **Phaser 3**; identical data, identical world
- Original, programmatically generated pixel art — no third-party game sprites
- Drag, wheel and pinch camera controls with fit-to-city reset and fullscreen
- Tile inspection for date, weekday, contribution count, building and XP
- XP, streaks, a quadratic level curve and seven configuration-driven achievements
- Private by default, with opt-in public profiles at `/city/[username]`
- Share-card PNG composed in the browser from the live Phaser canvas
- MIT licensed and self-hostable on Vercel + Neon

## Tech stack

| Layer      | Choice                                             |
| ---------- | -------------------------------------------------- |
| Framework  | Next.js 15 App Router, React 19, strict TypeScript |
| Styling    | Tailwind CSS v4, shadcn-style primitives, Lucide   |
| Motion     | Motion for landing and UI animation                |
| Game       | Phaser 3, original generated sprites               |
| Auth       | Better Auth + GitHub OAuth                         |
| Data       | GitHub GraphQL API                                 |
| Database   | PostgreSQL (Neon) + Drizzle ORM                    |
| Validation | Zod                                                |
| Tests      | Vitest                                             |

_No extra infrastructure: no Redis, no containers, no separate backend._

## Quick start

**Prerequisites:** Node.js 20+, a PostgreSQL database (Neon's free tier works), and a
GitHub OAuth app.

```bash
npm install
cp .env.example .env.local        # Windows PowerShell: Copy-Item .env.example .env.local
npm run db:migrate                # apply the committed Drizzle migration
npm run dev
```

Open <http://localhost:3000>. If a required variable is missing, `/setup` lists exactly what
is missing instead of failing silently. The app boots without configuration, but sign-in and
contributions need every variable below.

### Required environment variables

```env
DATABASE_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Create a GitHub OAuth app at <https://github.com/settings/developers> and set the callback
URL to:

```text
http://localhost:3000/api/auth/callback/github
```

Use the same pattern with your production domain when deploying. Generate a secret with
`openssl rand -base64 32`. Migrations are already committed in `drizzle/`; only run
`npm run db:generate` after you change `src/lib/db/schema.ts`.

## Scripts

| Command                   | Purpose                                   |
| ------------------------- | ----------------------------------------- |
| `npm run dev`             | Start the Next.js dev server              |
| `npm run build`           | Production build                          |
| `npm run start`           | Serve the production build                |
| `npm run lint`            | ESLint (Next core web vitals + TS rules)  |
| `npm run typecheck`       | `tsc --noEmit` with strict settings       |
| `npm test`                | Run the Vitest suite once                 |
| `npm run test:watch`      | Run Vitest in watch mode                  |
| `npm run db:generate`     | Generate a Drizzle migration from schema  |
| `npm run db:migrate`      | Apply migrations to `DATABASE_URL`        |
| `npm run db:studio`       | Open Drizzle Studio                       |
| `npm run assets:generate` | Regenerate original pixel art + manifest  |

## Routes

| Route                       | Description                                  |
| --------------------------- | -------------------------------------------- |
| `/`                         | Landing page                                 |
| `/login`                    | GitHub sign-in                               |
| `/setup`                    | Configuration checklist                      |
| `/dashboard`                | Player overview, city, stats and settings    |
| `/dashboard/city`           | Focused city view                            |
| `/city/[username]`          | Public read-only city profile                |
| `/api/auth/[...all]`        | Better Auth handler                          |
| `/api/github/contributions` | Normalized calendar for the signed-in player |
| `/api/city`                 | Read/update the owned city (GET/PATCH)       |
| `/api/city/[username]`      | Public city payload                          |
| `/api/progression`          | Persisted progression and achievements       |

## Playing the city

| Input           | Action                                          |
| --------------- | ----------------------------------------------- |
| Drag            | Pan the camera (mouse or one-finger touch)      |
| Scroll / pinch  | Zoom between the configured min and max         |
| Click a plot    | Inspect date, weekday, contributions and XP     |
| Reset view      | Re-frame the whole city                         |
| Fullscreen      | Expand the game frame where the browser allows  |

The camera is clamped to the world bounds so the city can never be lost off-screen, and the
initial framing fits the full 53 × 7 grid on desktop and mobile.

## City generation

Each of the 53 columns is one calendar week and each of the 7 rows is a weekday, so a plot
always maps back to a real date. Contribution counts map to building types through a single
configuration file (`src/game/data/buildingRules.ts`):

| Contributions | Building            |
| ------------- | ------------------- |
| 0             | Park or empty plot  |
| 1             | Small house         |
| 2–3           | Residential         |
| 4–6           | Workshop / shop     |
| 7–10          | Office building     |
| 11+           | Skyscraper          |

Once the year has at least one office-tier day (7+ contributions), the single busiest day is
promoted to a city landmark. Days after today are rendered as future plots and can never
earn XP.

Every tile also keeps its date, weekday, contribution count, building kind, variant and XP
award, so the world stays inspectable rather than decorative.

![An example Commitopia city viewed from the default camera framing](public/assets/previews/example-city.png)

Variants are chosen by a seeded FNV-1a / Mulberry32 PRNG keyed on the username and the date,
which is why the same calendar renders identically on every device and every refresh.

## Progression

XP is derived from the calendar, never from a counter that can be incremented twice:

- 10 XP per contribution
- 5 XP per active day
- +50 XP for a 7-day streak
- +250 XP for a 30-day streak
- Level thresholds follow `200 × (n − 1)²`, capped at level 99

| Achievement        | Requirement                 |
| ------------------ | --------------------------- |
| First Brick        | First contribution          |
| Getting Started    | 3 active days               |
| Consistent Builder | 7-day streak                |
| City Planner       | 30 active days              |
| Growing City       | 100 total contributions     |
| Urban Legend       | 500 total contributions     |
| Master Builder     | 1,000 total contributions   |

Stats are re-derived from the calendar and written idempotently, so reloading cannot
duplicate XP. Achievement unlocks persist in PostgreSQL under a unique
`(userId, achievementKey)` constraint, and streak/level logic lives in `src/lib/progression`
rather than in UI components.

## Contribution data

GitHub rejects contribution queries spanning more than one year, so the client requests
exactly 365 days ending today and widens the result to whole Sunday–Saturday weeks for
rendering. Missing days are zero-filled, days after today are flagged as future instead of
counted, and chronological ordering is preserved.

Responses are cached in PostgreSQL for 30 minutes per user. If GitHub fails while a cache
exists, the last synced city is shown with an explicit "showing your last synced city"
warning; if nothing is cached, the request fails visibly. Contribution values are never
fabricated and there is no demo mode.

Rate limits, expired tokens and malformed GraphQL payloads are handled as distinct error
states with user-facing messages.

## Project structure

```text
src/
  app/                    Routes, API handlers, global styles
  components/             UI primitives, landing, city, dashboard
  game/
    createCityGame.ts     Browser-only Phaser bootstrap + controller
    config.ts             Phaser config (pixel art, snapshot buffer)
    scenes/               Boot, preload, city scene
    systems/              WorldGenerator, camera, interaction
    data/                 Building rules, generated asset manifest
    utils/                Deterministic PRNG
  lib/
    auth.ts               Better Auth configuration
    city/                 Persistence + dashboard/public loaders
    contributions/        Normalization and cache service
    github/               GraphQL client, schema, tokens, errors
    progression/          XP, levels, streaks
    achievements/         Configuration and evaluation
    share/                Share-card canvas composition
    db/                   Drizzle schema + lazy client
  types/                  Shared contribution, city and game types
drizzle/                  Generated SQL migrations
public/assets/            Original generated sprites and previews
scripts/generate-assets.mjs
tests/                    Vitest `server-only` shim
```

Unit tests sit next to the modules they cover (`*.test.ts`).

## Security and privacy

- GitHub access tokens are resolved only on the server through Better Auth. They never reach
  a client bundle, `localStorage`, `sessionStorage` or the Phaser runtime.
- Only `read:user` and `user:email` are requested; repositories are never read.
- Public payloads contain contribution counts and game stats only — no emails, tokens,
  repository names or private activity.
- Privacy is enforced in one place: private cities return `404` from both the page and
  `/api/city/[username]`.
- All API inputs are validated with Zod, and ownership always comes from the session, never
  from a supplied username.
- CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, a referrer policy and a restrictive
  permissions policy are set in `next.config.ts`.

## Testing

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

The Vitest suite covers calendar normalization (leap years, missing days, future days),
building thresholds, deterministic generation, XP, level curves, streaks and achievement
evaluation.

Worth testing by hand after a change: sign in and out, a zero-contribution account, a
high-activity account, an expired token, a private city visited by a stranger, and the
screenshot export in the production build.

## Deployment

Vercel + Neon, no extra services:

1. Create a Neon Postgres database and copy its pooled connection string into
   `DATABASE_URL`.
2. Add every environment variable to the Vercel project.
3. Point the GitHub OAuth callback at
   `https://your-domain/api/auth/callback/github`.
4. Run `npm run db:migrate` against the production database.
5. Deploy. `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` must both use the production URL.

## Notes and limitations

- A bare checkout boots, but sign-in and contributions need the variables above; they cannot
  be exercised without real credentials.
- Public profiles refresh when the owner opens their dashboard. The 30-minute cache keeps
  GitHub calls low; a scheduled refresh is intentionally out of scope for the MVP.
- The generated sprites are deliberately simple original pixel art. `npm run assets:generate`
  is idempotent, so art can be extended without touching game logic.
- Screenshot export uses the live Phaser canvas. If a browser blocks canvas read-back, the
  download fails with a visible error rather than a blank image.

## Contributing

Commitopia is MIT licensed and open to bug reports, documentation fixes, art improvements and
focused pull requests.

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.
- Report bugs and ideas in the
  [issue tracker](https://github.com/sufiankhan-dev/commitopia/issues).
- Report security issues privately using the process in [SECURITY.md](SECURITY.md).
- Fork it and host your own city.

## License

[MIT](LICENSE) © Commitopia contributors
