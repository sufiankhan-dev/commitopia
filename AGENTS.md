# AGENTS.md

# Commitopia

## 1. Project identity

You are the lead full stack engineer and game developer responsible for building Commitopia.

Commitopia is a social pixel art city building game powered by GitHub contribution history.

Players connect their GitHub accounts. The application retrieves their contribution calendar and transforms it into a unique, explorable pixel art city.

The core product idea:

**Your code builds your world.**

Build a polished, functional MVP that can be deployed and used by real people.

This is not a static dashboard or a mockup. The game must be interactive and the GitHub integration must work.

## 2. Primary objectives

Build the following experience:

1. A polished landing page introducing Commitopia.
2. GitHub OAuth authentication.
3. Secure retrieval of GitHub contribution data.
4. Automatic generation of a pixel art city.
5. An interactive Phaser game world.
6. XP, levels, streaks and achievements.
7. Public city profiles.
8. Shareable city screenshots.
9. Persistent player progression.
10. Responsive application UI.

Prioritize a working end to end experience over unnecessary complexity.

## 3. Technology stack

Use the following technologies unless an existing repository decision requires a justified alternative.

### Frontend

* Next.js App Router
* React
* TypeScript with strict mode
* Tailwind CSS
* shadcn/ui
* Lucide icons

### Game engine

* Phaser 3
* TypeScript
* Original pixel art assets
* Phaser Arcade Camera
* Nearest neighbor texture filtering

### Backend

* Next.js Route Handlers
* Better Auth
* GitHub OAuth
* GitHub GraphQL API

### Database

* PostgreSQL
* Neon
* Drizzle ORM

### Deployment

* Vercel

Do not introduce Redis, Docker, microservices, WebSockets or separate backend servers for this MVP.

## 4. Development principles

Follow these rules throughout development.

* Write clean, maintainable and modular TypeScript.
* Avoid unnecessary abstractions.
* Keep components small and reusable.
* Avoid giant files containing unrelated functionality.
* Use server components by default.
* Use client components only when interactivity requires them.
* Keep Phaser isolated from React application state.
* Use proper TypeScript interfaces for all major data structures.
* Validate API input and output.
* Handle errors explicitly.
* Never use `any` unless there is a documented technical reason.
* Never expose secrets in browser code.
* Never hardcode authentication credentials.
* Never pretend that a feature works when it is only a placeholder.
* Do not leave critical functionality as TODO comments.
* Do not install unnecessary dependencies.
* Do not rewrite working functionality without a clear reason.

Before implementing anything, inspect the repository and understand its existing structure.

If the repository already contains useful code, preserve and extend it.

## 5. Product design direction

Commitopia should feel like a premium indie game, not a generic SaaS dashboard.

### Visual inspiration

Use a cozy 16 bit pixel art aesthetic.

Design references include:

* Classic pixel art city builders.
* Cozy farming games.
* Isometric simulation games.
* Retro RPG environments.

### Color palette

Use a consistent color system.

* Background: #101713
* Surface: #19231D
* Elevated surface: #223128
* Primary green: #77D68B
* Secondary green: #B3E8A8
* Accent gold: #F2C66D
* Text primary: #F1F5EE
* Text secondary: #A0ADA2
* Borders: #34443A

### UI requirements

* Dark themed interface.
* Soft rounded corners.
* Subtle borders.
* Comfortable spacing.
* Clear typography.
* Pixel art used for the actual game world.
* Smooth but restrained transitions.
* Responsive layouts.
* No excessive gradients.
* No unnecessary glassmorphism.
* No crowded dashboard.
* No generic AI generated SaaS appearance.

Use the pixel art game world as the main visual attraction.

### Landing page

The landing page should include:

1. Navigation with Commitopia branding.
2. Hero section with a pixel art city preview.
3. Main headline: Your code builds your world.
4. Supporting description.
5. Connect with GitHub button.
6. How it works section.
7. Feature highlights.
8. Example city preview.
9. Final call to action.
10. Footer.

The landing page should immediately communicate that this is a game.

Do not make the landing page look like an ordinary developer analytics platform.

## 6. GitHub authentication

Implement GitHub OAuth using Better Auth.

Requirements:

* Users can sign in using GitHub.
* Retrieve the authenticated GitHub user profile.
* Store authentication sessions securely.
* Store OAuth account information using the supported Better Auth database integration.
* Retrieve GitHub access tokens only on the server.
* Never expose access tokens to React components.
* Never expose access tokens to Phaser.
* Never store access tokens in localStorage or sessionStorage.
* Handle expired and revoked access tokens.
* Provide a logout action.

Use the minimum OAuth permissions necessary.

Do not request repository access for the initial MVP.

If the required GitHub GraphQL permission is unclear, inspect current GitHub documentation and test the actual authorization flow rather than guessing.

## 7. GitHub contribution integration

Use the GitHub GraphQL API.

Retrieve the contribution calendar for the authenticated user covering approximately one year.

The query should retrieve:

* Total contributions.
* Contribution weeks.
* Individual contribution dates.
* Individual contribution counts.
* Weekday information.

Use the contribution calendar as the source of truth.

The normalized internal data structure should resemble:

```ts
export interface ContributionDay {
  date: string;
  contributionCount: number;
  weekday: number;
}

export interface ContributionWeek {
  days: ContributionDay[];
}

export interface ContributionCalendar {
  totalContributions: number;
  weeks: ContributionWeek[];
  startDate: string;
  endDate: string;
}
```

The implementation must:

1. Fetch data from GitHub on the server.
2. Validate the response.
3. Normalize the contribution calendar.
4. Preserve chronological ordering.
5. Handle missing or incomplete weeks.
6. Handle leap years.
7. Handle API rate limits.
8. Handle authentication failures.
9. Cache successful results appropriately.
10. Avoid unnecessary requests.

Do not scrape GitHub profile HTML.

Do not rely on unofficial contribution scraping libraries.

Do not confuse total contributions with total commits.

Do not fabricate contribution values when the API fails.

Do not ship a demo mode or fabricated contribution data. Every city must come from a real GitHub account.

## 8. City generation system

This is the central feature of Commitopia.

Generate a deterministic city from the GitHub contribution calendar.

### World dimensions

Use the contribution calendar structure.

* Approximately 53 columns.
* 7 rows.
* One tile per calendar day.

Each tile represents a date.

Preserve the relationship between calendar dates and world coordinates.

A tile must retain:

* Date.
* Contribution count.
* Weekday.
* Building type.
* Building variation.
* XP earned.

### Building rules

Implement a configurable building generation system.

Initial contribution thresholds:

| Contributions | Building |
| --- | --- |
| 0 | Park or empty plot |
| 1 | Small house |
| 2 to 3 | Residential building |
| 4 to 6 | Workshop or shop |
| 7 to 10 | Office building |
| 11 or more | Skyscraper |

Keep these thresholds in a dedicated configuration file.

Do not spread contribution rules across Phaser scenes.

### Deterministic generation

The same contribution data and configuration must always produce the same world.

Use a deterministic random seed based on stable player and date information when selecting visual variations.

Refreshing the page must not randomly change the city.

### World appearance

Build an isometric pixel art city.

Each date should occupy one logical plot on the grid.

Use:

* Grass tiles.
* Roads and pathways.
* Residential buildings.
* Commercial buildings.
* Office buildings.
* Parks.
* Trees.
* Decorative objects.
* Special landmarks.

Buildings can have visual height and decorative variations while preserving the underlying date grid.

A quiet day should create a pleasant park, garden or empty plot rather than damage the city.

## 9. Phaser game implementation

Create a dedicated Phaser game module.

Recommended structure:

```text
src/game/
  config.ts

  scenes/
    BootScene.ts
    PreloadScene.ts
    CityScene.ts

  systems/
    WorldGenerator.ts
    BuildingSystem.ts
    CameraSystem.ts
    InteractionSystem.ts

  data/
    buildingRules.ts
    achievements.ts

  types/
    game.types.ts

  utils/
    deterministicRandom.ts
```

### Game requirements

* Initialize Phaser only in the browser.
* Use dynamic imports when necessary to prevent server side rendering issues.
* Use React components to mount and unmount the Phaser game cleanly.
* Destroy Phaser instances when the component unmounts.
* Avoid duplicate game instances.
* Support camera movement.
* Support mouse wheel zoom.
* Support touch based movement on mobile.
* Support clicking or hovering over city tiles.
* Show date and contribution details when a tile is selected.
* Keep game rendering independent from dashboard UI state.
* Avoid unnecessary React re-renders.

### Camera behavior

Implement:

* Drag to pan.
* Mouse wheel zoom.
* Zoom limits.
* Sensible initial framing.
* Reset camera position.
* Mobile touch interaction.

The entire world should remain explorable.

### Tile interaction

When a user selects a tile, show:

* Contribution date.
* Contribution count.
* Building type.
* XP earned.
* Weekday.

Do not display private repository information.

## 10. Pixel art asset system

Create original pixel art assets.

Do not use copyrighted sprites from existing commercial games.

Organize assets under:

```text
public/assets/
  tiles/
  buildings/
  decorations/
  characters/
  effects/
  sounds/
```

Create assets for:

* Grass tiles.
* Road tiles.
* Small houses.
* Residential buildings.
* Shops.
* Workshops.
* Offices.
* Skyscrapers.
* Trees.
* Parks.
* Fountains.
* City hall.
* Special landmarks.

### Art requirements

* Consistent pixel density.
* Consistent perspective.
* Transparent backgrounds for building sprites.
* Consistent sprite dimensions where appropriate.
* Nearest neighbor texture filtering.
* No blurry scaling.
* No random mixing of pixel art styles.

If original sprite assets are unavailable, create original assets using simple pixel art drawings or programmatically generated spritesheets.

Do not block the entire application because of missing decorative artwork.

The first playable version should use a small, cohesive asset collection.

Avoid emoji as permanent building artwork.

## 11. Gamification

Implement a lightweight progression system.

### XP

Award XP based on contribution activity.

Initial rule:

* Every contribution: 10 XP.
* Every active day: 5 bonus XP.
* Seven day contribution streak: 50 bonus XP.
* Thirty day contribution streak: 250 bonus XP.

Calculate XP from contribution counts.

Do not award XP repeatedly every time the user refreshes their city.

### Levels

Use an increasing XP threshold for each level.

Keep level calculations in a dedicated progression module.

Display:

* Current level.
* Total XP.
* XP required for next level.
* Progress bar.

### Streaks

Calculate consecutive active contribution days.

Display:

* Current streak.
* Longest streak.
* Total active days.

Do not count future dates.

Be consistent about timezone handling.

### Achievements

Implement these initial achievements:

| Achievement | Requirement |
| --- | --- |
| First Brick | First contribution |
| Getting Started | 3 active days |
| Consistent Builder | 7 day streak |
| City Planner | 30 active days |
| Growing City | 100 total contributions |
| Urban Legend | 500 total contributions |
| Master Builder | 1,000 total contributions |

Achievement definitions should be configuration driven.

Do not hardcode achievement logic in UI components.

Persist unlocked achievements so they do not disappear after refreshing.

## 12. Database architecture

Use PostgreSQL with Neon and Drizzle ORM.

Create the necessary Better Auth tables using the supported adapter.

Create application tables for:

### City

Fields:

* id
* userId
* name
* createdAt
* updatedAt
* isPublic

### PlayerStats

Fields:

* id
* userId
* totalXP
* level
* currentStreak
* longestStreak
* activeDays
* totalContributions
* updatedAt

### Achievement

Fields:

* id
* userId
* achievementKey
* unlockedAt

Add suitable foreign keys and indexes.

Requirements:

* Use database migrations.
* Never manually modify production database tables.
* Enforce user ownership.
* Prevent duplicate achievement records.
* Avoid unnecessary database queries.
* Do not store the entire Phaser scene in the database.

The contribution calendar can be cached with a retrieval timestamp. Do not persist unnecessary raw GitHub data.

Never expose authentication secrets or access tokens through public city APIs.

## 13. Public city profiles

Create public routes:

```text
/city/[username]
```

Requirements:

* Display the player's city.
* Display their GitHub username.
* Display current level.
* Display total XP.
* Display contribution statistics.
* Allow visitors to explore the city.
* Provide a link to the original GitHub profile.
* Provide a share button.

Private cities must not be accessible through public profile routes.

Do not expose private player information.

Public city profiles should use a read only game view.

## 14. Shareable screenshots

Implement city screenshot export.

Use Phaser's rendering canvas to generate a PNG image.

Include:

* City image.
* Player username.
* Commitopia branding.
* Player level.
* Total contributions.

The exported image should have a polished composition.

Do not include OAuth tokens, private data or sensitive information.

Support downloading the image through a user initiated action.

If canvas export fails because of asset restrictions or rendering issues, handle the failure gracefully.

## 15. Application routes

Implement these routes:

```text
/
  Landing page

/dashboard
  Player dashboard

/dashboard/city
  Personal city game

/city/[username]
  Public city profile

/api/github/contributions
  Retrieve contribution calendar

/api/city
  Retrieve or update owned city settings

/api/city/[username]
  Public city data

/api/progression
  Retrieve player progression
```

Use appropriate HTTP methods and authentication checks.

Validate all route parameters.

Never trust user supplied usernames as proof of ownership.

## 16. Dashboard design

The dashboard should contain:

### Header

* Commitopia logo.
* Player avatar.
* GitHub username.
* Account menu.

### Main statistics

* Current level.
* Total XP.
* Contribution count.
* Current streak.
* Longest streak.

### Main city section

The Phaser city should be the primary attraction.

Avoid placing too many cards around it.

### Additional sections

* Recent achievements.
* Contribution summary.
* City controls.
* Share city action.

The game should occupy most of the available screen.

## 17. Performance requirements

The application must remain usable on ordinary laptops and mobile devices.

Requirements:

* Avoid unnecessary rendering work.
* Use texture atlases where practical.
* Avoid excessive sprite creation.
* Avoid repeated API calls.
* Cache contribution responses.
* Lazy load the game engine.
* Keep image assets optimized.
* Use appropriate camera culling.
* Avoid loading unnecessary assets.
* Keep the game responsive.

Do not optimize prematurely, but avoid obvious performance problems.

## 18. Security and privacy

Security is mandatory.

* Keep GitHub access tokens server side.
* Protect authenticated API routes.
* Validate incoming requests.
* Validate user ownership before modifying city data.
* Do not expose environment variables.
* Do not expose database credentials.
* Do not leak private contribution information.
* Do not expose repository names.
* Do not log OAuth tokens.
* Do not place secrets in client bundles.
* Use appropriate security headers.
* Handle OAuth failures safely.

Public profiles should expose only explicitly public game information.

## 19. Error handling

Implement proper user facing error states for:

* GitHub authentication failure.
* Expired OAuth authorization.
* GitHub API rate limiting.
* Contribution data retrieval failure.
* Database errors.
* Missing city data.
* Invalid public username.
* Phaser initialization failure.
* Screenshot export failure.

Use clear error messages.

Never silently replace real data with fake data.

Sample or placeholder data must never be presented as a real player's city.

## 20. Development phases

Follow these phases in order.

### Phase 1: Project foundation

* Inspect the repository.
* Initialize Next.js if needed.
* Configure TypeScript.
* Configure Tailwind.
* Configure shadcn/ui.
* Configure environment variables.
* Set up Drizzle.
* Set up Better Auth.
* Connect GitHub OAuth.

Deliverable: A working authenticated application.

### Phase 2: GitHub integration

* Implement GitHub GraphQL client.
* Retrieve contribution calendar.
* Normalize contribution data.
* Handle API errors.
* Validate the data.
* Test with a real GitHub account.

Deliverable: Accurate contribution calendar data.

### Phase 3: Game engine

* Integrate Phaser.
* Create game scenes.
* Build the world generator.
* Create building rules.
* Render the 53 by 7 city.
* Implement camera movement.
* Implement zoom.
* Implement tile interaction.

Deliverable: A playable generated city.

### Phase 4: Gamification

* Calculate XP.
* Calculate levels.
* Calculate streaks.
* Implement achievements.
* Persist progression.
* Display player statistics.

Deliverable: A functioning progression system.

### Phase 5: Social features

* Implement public city profiles.
* Implement city privacy.
* Implement shareable screenshots.
* Add profile navigation.

Deliverable: A shareable player experience.

### Phase 6: Final polish

* Finish the landing page.
* Refine pixel art.
* Add animations.
* Add optional sound effects.
* Improve mobile controls.
* Test error states.
* Test production build.
* Prepare Vercel deployment.

Deliverable: Production ready MVP.

## 21. Testing requirements

Test the following scenarios.

### Authentication

* Successful GitHub login.
* Failed GitHub login.
* Logout.
* Expired authorization.

### Contribution data

* User with no contributions.
* User with very few contributions.
* User with high activity.
* Incomplete calendar data.
* Leap year.
* GitHub API failure.

### City generation

* Same data generates the same city.
* Every contribution day maps to the correct date.
* Correct building thresholds.
* Empty days generate valid terrain.
* All 7 weekdays are represented.
* No missing calendar dates.

### Progression

* XP is calculated correctly.
* XP is not duplicated on refresh.
* Streaks are accurate.
* Achievements unlock correctly.
* Levels update correctly.

### Public profiles

* Public city is accessible.
* Private city is inaccessible.
* Invalid usernames return proper errors.
* No private information is leaked.

### Game engine

* Phaser initializes once.
* Phaser destroys correctly.
* Camera movement works.
* Zoom works.
* Tile selection works.
* Screenshot export works.

Run linting, type checking and production builds before considering the MVP complete.

## 22. Environment variables

Create a `.env.example` file.

Include the following variables where required by the selected implementations:

```env
DATABASE_URL=

BETTER_AUTH_SECRET=
BETTER_AUTH_URL=

GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=

NEXT_PUBLIC_APP_URL=
```

Use the actual environment variable names expected by the installed libraries.

Never put secret values in `.env.example`.

Never commit `.env` files containing credentials.

## 23. OpenCode execution instructions

Work independently through the implementation phases.

Before each major phase:

1. Inspect the existing implementation.
2. Identify dependencies.
3. Create a short implementation checklist.
4. Implement the phase.
5. Run relevant tests.
6. Fix errors.
7. Report completed work.

Do not stop after generating a plan.

Do not create a large collection of empty placeholder files.

Do not claim successful testing unless the commands actually ran successfully.

If an external credential is required, implement the integration and clearly explain which environment variables the user must configure.

If a library API is uncertain, inspect its installed types and current documentation before implementing it.

When encountering a technical problem, investigate the cause rather than repeatedly applying random fixes.

Do not discard working code to simplify implementation.

Keep a concise development log in the final response.

## 24. MVP acceptance criteria

Commitopia is considered ready for its first release only when:

1. A user can visit the landing page.
2. A user can authenticate through GitHub.
3. Real contribution data can be retrieved.
4. The city is generated from that data.
5. The city renders as pixel art.
6. The user can move around the world.
7. The user can select individual days.
8. XP and levels work.
9. Achievements work.
10. Progression survives refreshes.
11. Public city profiles work.
12. City privacy works.
13. City screenshots can be exported.
14. The production build succeeds.
15. No critical security issues remain.

## 25. Final instruction

Build Commitopia as a cohesive, enjoyable product.

The most important part is the city itself.

When a developer connects GitHub, they should immediately see something they want to explore, improve and share.

Do not let dashboards, authentication screens or infrastructure work overshadow the actual game.

Prioritize a playable experience, reliable GitHub integration, attractive pixel art and a clear social sharing loop.

**Build something developers will genuinely enjoy showing other developers.**