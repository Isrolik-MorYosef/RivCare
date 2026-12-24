# RivCare

A Hebrew, right-to-left web app that helps parents organise a child's treatment: protocol, medications, calendar, documents and tracking. It is an organisation tool. It does not diagnose, recommend treatment or calculate doses.

This is the foundation. All data is fictional and lives in memory, so a page refresh resets it.

## Run

Requires Node 22.12 or later.

```sh
npm install
npm run dev      # development server
npm run build    # type check and production build, in dist/
npm run preview  # serve the production build
npm test         # date and schedule logic
npm run lint
```

`npm run build:embed` writes `dist-embed/`, a copy that runs from any folder or frame without a server route setup.

## Deploy

Every push to `main` runs `.github/workflows/deploy.yml`, which lints, tests, builds and publishes to GitHub Pages. In the repository settings, Pages must use **GitHub Actions** as its source.

The site is served from `/<repository name>/`. The workflow passes that path to the build as `BASE_PATH`, so renaming the repository needs no code change. To try it locally:

```sh
BASE_PATH=/medical-care-management/ npm run build
```

The build also writes one HTML file per page, such as `calendar.html`, and a `404.html`. GitHub Pages has no server-side routing, so these files are what make refreshing or sharing an inner page work.

## Structure

```
src/
  app/          Shell, navigation, routes, quick-add dialogs
  components/
    ui/         Design-system parts with no medical knowledge (Button, Dialog, Field...)
    care/       Shared medical parts (TreatmentTrack, DoseCard, EventRow)
  data/         Data source, in-memory state, demo data
  domain/       Types, dates, schedule logic, Hebrew labels. No React
  features/     One folder per screen
  index.css     Design tokens: colour, type, radius, shadow
```

## Conventions

- **Data source:** `src/data/api.ts` is the only file that knows where data comes from. Replace `loadCareData` to connect a backend, and make the actions in `CareProvider.tsx` save there too.
- **RTL:** use logical utilities (`ms-`, `pe-`, `start-`, `text-start`), never left or right. "Forward" is `ChevronLeft`. Every timeline, charts included, runs right to left.
- **Mixed text:** wrap names and doses in `<bdi>` so English terms do not reorder Hebrew text.
- **Dates:** store as `YYYY-MM-DD` strings and use the helpers in `domain/dates.ts`. Day 1 is the first day of a period.
- **Doses:** free text, shown exactly as entered. Never parse or calculate them.
- **Colour:** teal is medication, blue is visits and tests, violet is procedures, amber needs attention.

## Preview screen states

Add `?scenario=empty`, `?scenario=error` or `?scenario=loading` to any address.
