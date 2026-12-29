# DoRoboty.ai — AIPH3 prototype

A frontend-only job marketplace for participants to extend and test. Built with React, TypeScript and Vite, using Base UI components. The required visual direction for new and changed screens is the accepted Poster People design system.

## Design system — start here for UI work

Read [project integration instructions](docs/design-system/README.md), [host implementation rules](docs/design-system/IMPLEMENTATION.md) and [application acceptance checklist](docs/design-system/VERIFICATION.md), then [design.md](docs/design-system/agent-kit/design.md), [component API](docs/design-system/agent-kit/components/API.md) and the relevant [human documentation](docs/design-system/agent-kit/reference/index.html). The complete 67-file kit is stored under docs/design-system/agent-kit, including reusable CSS/JS, component states, listing/offer examples, screenshots, Geist Serif with license and illustration. No other chat or global skill is required.

```sh
npm run design-system:check
npm run design-system:dev
```

With Node 24, the first command verifies the preserved kit and examples; the second serves a separate local preview at http://127.0.0.1:8952/. No kit installation is needed. The main app uses port 3001 as below.

Build UI from this system, adapting its anatomy and visual roles into the existing React/Base UI components and host tokens. Preserve application behavior and hash routing; do not replace product state with the standalone demo fixtures/controllers. The application has a host adaptation. For every UI task, compare the affected anatomy, type roles, state and keyboard behavior with the reference; passing kit checks alone does not establish visual acceptance. See the integration guide for exact reading order, assets, React mapping, responsive rules and verification. AGENTS.md and CLAUDE.md enforce the same direction.

## Run

Requirements: **Node.js 24 and npm**.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:3001. No environment file, account, database or additional service is required. Package installation requires access to the npm registry.

Select Anna or Marek as a candidate, Karolina or Tomasz as an employer, or the instructor. Publish a job, apply, switch person and record the employer decision. Changes survive reload in this browser; settings provide export, import and reset. AI and scores simulate prepared scenarios. Use example CVs only.

## Optional PostHog browser analytics

Open the intended PostHog project's settings and copy its public project token (`phc_…`). Use the ingestion host from that project's JavaScript setup.

| Build variable               | Value                                                                  |
| ---------------------------- | ---------------------------------------------------------------------- |
| `VITE_POSTHOG_PROJECT_TOKEN` | Public project token                                                   |
| `VITE_POSTHOG_HOST`          | `https://eu.i.posthog.com` for EU or `https://us.i.posthog.com` for US |

For Netlify builds from Git, set both variables for the production context under **Project configuration → Environment variables**, then deploy the updated source. For a manually uploaded build, set them in the ignored local file `.env.production.local` before running `npm run build` and publish the resulting `dist/`. Vite reads the values at build time. Keep personal API keys out of these variables.

Open the published app, visit another screen, then open **Activity** in the selected PostHog project. Look for `$pageview` and expand its `route` property. For example, the candidates list reports `/app/kandydaci` even if an offer is selected. Detail routes report placeholders like `/app/kandydaci/:id`. Editing a filter on the same path does not add a pageview. On the public jobs list, click **Build** and look in **Activity → Live** for one `$autocapture` event with `category: build` and `route: /oferty`. On each page load the app reads the public project Autocapture switch. When the project allows clicks, an early category selection made during SDK startup is sent once with its original time. An unavailable or disabled switch suppresses clicks. Pageviews continue independently. Only the four category buttons can send click events. The SDK discards DOM text, URL parameters and referrers before transport. Anonymous identifiers are held in memory. Forms, CVs, search values and recordings are excluded. Local development and builds without both settings leave analytics off.

## Build and verify

```sh
npm run build
npm run preview
./scripts/verify
```

The static output is dist/. Browser checks require an already provisioned Playwright Chromium; starting the app never installs it. See [participant guide](docs/PARTICIPANT_GUIDE.md), [architecture](docs/architecture.md), [current features](FEATURES.md) and [case protocol](docs/case/CASE_PROTOCOL.md).

To distribute a baseline participant package, run npm run package:participant -- /absolute/output/directory. This excludes Git history and instructor source material. Never distribute this repository’s history as a stage-safe packet.
