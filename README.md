# Commitopia

[![MIT License](https://img.shields.io/badge/license-MIT-77D68B.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-15-101713.svg)](https://nextjs.org)
[![Phaser](https://img.shields.io/badge/Phaser-3-F2C66D.svg)](https://phaser.io)

**Your code builds your world.**

Commitopia turns a year of GitHub contributions into an explorable pixel art city. Each
calendar day is a plot: quiet days become parks, busy days become skyscrapers, and the
single busiest day earns a landmark. Players earn XP, level up, unlock achievements, and
can publish a read-only city profile to share with others.

## Highlights

- GitHub OAuth via **Better Auth** (read-only profile scope, no repositories)
- GitHub **GraphQL** contribution calendar normalized to a complete 53 × 7 UTC grid
- Deterministic Phaser 3 isometric city — the same data always produces the same city
- Original, programmatically generated pixel art (no third-party game sprites)
- Drag / pinch / wheel camera controls, tile inspection, reset and fullscreen
- XP, streaks, quadratic level curve and seven configuration-driven achievements
- Private by default, with public profiles at `/city/[username]`
- Share-card PNG export composed in the browser from the live Phaser canvas
- Open source under the MIT license, with a self-hostable Vercel + Neon setup
- Public repository, contribution guide and issue tracker on GitHub

## Tech stack

| Layer     | Choice                                             |
| --------- | -------------------------------------------------- |
| Framework | Next.js 15 App Router, React 19, strict TypeScript |
| Styling   | Tailwind CSS v4, shadcn-style primitives, Lucide   |
| Game      | Phaser 3, original generated sprites               |
| Auth      | Better Auth + GitHub OAuth                         |
| Data      | GitHub GraphQL API                                 |
| Database  | PostgreSQL (Neon) + Drizzle ORM                    |
| Tests     | Vitest                                             |

## Quick start

```bash
npm install
cp .env.example .env.local
npm run db:generate
npm run db:migrate
npm run dev
```

Open <http://localhost:3000>. If a required variable is missing, `/setup` shows a
configuration checklist instead of failing silently.

### Required environment variables

```env
DATABASE_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Create a GitHub OAuth app at <https://github.com/settings/developers> with the callback URL:

```text
http://localhost:3000/api/auth/callback/github
```

Use the same pattern with your production domain when deploying to Vercel. Generate a
secret with `openssl rand -base64 32`.

## Scripts

| Command                 | Purpose                                   |
| ----------------------- | ----------------------------------------- |
| `npm run dev`           | Start the Next.js dev server              |
| `npm run build`         | Production build                          |
| `npm run start`         | Serve the production build                |
| `npm run lint`          | ESLint (Next core web vitals + TS rules)  |
| `npm run typecheck`     | `tsc --noEmit` with strict settings       |
| `npm test`              | Vitest suite                              |
| `npm run db:generate`   | Generate Drizzle SQL migrations           |
| `npm run db:migrate`    | Apply migrations to `DATABASE_URL`        |
| `npm run db:studio`     | Open Drizzle Studio                       |
| `npm run assets:generate` | Regenerate original pixel art + manifest |

## Routes

| Route                         | Description                                    |
| ----------------------------- | ---------------------------------------------- |
| `/`                           | Landing page                                   |
| `/login`                      | GitHub sign-in                                 |
| `/setup`                      | Configuration checklist                        |
| `/dashboard`                  | Player overview, city, stats and settings      |
| `/dashboard/city`             | Focused city view                              |
| `/city/[username]`            | Public read-only city profile                  |
| `/api/auth/[...all]`          | Better Auth handler                            |
| `/api/github/contributions`   | Normalized calendar for the signed-in player   |
| `/api/city`                   | Read/update the owned city (GET/PATCH)         |
| `/api/city/[username]`        | Public city payload                            |
| `/api/progression`            | Persisted progression and achievements         |

## Architecture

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
    db/                   Drizzle schema + lazy client
  types/                  Shared contribution, city and game types
drizzle/                  Generated SQL migrations
public/assets/            Original generated sprites and previews
scripts/generate-assets.mjs
tests/                    Vitest support files
```

### Deterministic world generation

`generateCity(calendar, username)` derives every tile from the calendar and a seeded
FNV-1a/Mulberry32 PRNG keyed on the username and date. Refreshing never reshuffles
buildings. Contribution thresholds live only in `src/game/data/buildingRules.ts`.

### Contribution data

GitHub's calendar is requested for a 365-day window (inside GitHub's one-year query
limit) and normalized into a complete UTC Sunday–Saturday grid of up to 53 weeks. Missing
days are filled with zero contributions, days after today are marked `isFuture`, and only
real days can earn XP or extend streaks. Responses are cached in PostgreSQL for 30
minutes. If GitHub fails and a cache exists, the cached city is shown with an explicit
warning; data is never fabricated.

### Progression

- 10 XP per contribution
- 5 XP per active day
- +50 XP for a 7-day streak
- +250 XP for a 30-day streak
- Level thresholds follow `200 × (n − 1)²`

XP and stats are always re-derived from the calendar and overwritten idempotently, so
refreshing cannot duplicate XP. Achievement unlocks are persisted with a unique
`(userId, achievementKey)` constraint.

### Security

- GitHub tokens are resolved only on the server through Better Auth and never enter a
  client bundle, local storage or the Phaser runtime.
- Only `read:user` and `user:email` scopes are requested; repositories are never read.
- Public API payloads contain contribution counts and game stats only.
- Private cities return `404` from both the page and `/api/city/[username]`.
- Security headers and a Phaser-compatible CSP are set in `next.config.ts`.
- All API inputs are validated with Zod; ownership is derived from the session, never from
  a supplied username.

## Open source

Commitopia is released under the [MIT license](LICENSE). The source lives at
<https://github.com/sufiankhan-dev/commitopia>.

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.
- Report bugs and feature ideas in the
  [issue tracker](https://github.com/sufiankhan-dev/commitopia/issues).
- Report security issues privately using the process in [SECURITY.md](SECURITY.md).
- Fork the project and self-host your own city.

## Testing

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

The Vitest suite covers calendar normalization (including leap years and missing days),
building thresholds, deterministic generation, XP, levels, streaks and achievements.

## Deployment (Vercel + Neon)

1. Create a Neon Postgres database and copy its pooled connection string to
   `DATABASE_URL`.
2. Add all environment variables to the Vercel project.
3. Set the GitHub OAuth callback to
   `https://your-domain/api/auth/callback/github`.
4. Run `npm run db:migrate` against the production database.
5. Deploy. `NEXT_PUBLIC_APP_URL` and `BETTER_AUTH_URL` must use the production URL.

## Notes and limitations

- Real OAuth and database flows require the environment variables above; they cannot be
  exercised in a bare checkout.
- Public profiles are updated when the owner opens their dashboard (the 30-minute cache
  prevents unnecessary GitHub calls). A cron-based refresh is intentionally out of scope
  for the MVP.
- The generated sprites are simple original pixel art. `npm run assets:generate` is
  idempotent and can be extended with more building variations.
