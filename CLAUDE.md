# Travel-Agency-Client

The web client of [Travel Agency](https://github.com/Jara-Devs/Travel-Agency):
a React 18 + TypeScript single page app created with Create React App
(`react-scripts` 5). The backend (ASP.NET, OData) lives in that repository;
this one only talks to its REST API.

## Commands

```sh
yarn install                     # dependencies (yarn 1, yarn.lock is the lockfile)
yarn start                       # dev server on http://localhost:3000
yarn build                       # production build in build/
CI=true yarn build               # what CI runs: ESLint warnings are errors
yarn tsc --noEmit                # type check (CRA's build does it too)
yarn test --watchAll=false --passWithNoTests   # Jest, non-interactive
node server.js                   # serve build/ with Express (PORT, default 3000)
docker build -t travel-agency-client .         # image: build + server.js
scripts/release.sh <major|minor|patch|X.Y.Z> [--dry-run]   # see Releases
```

There are no tests yet (`src/setupTests.ts` is the CRA default), so the
checks are the type check and the build with `CI=true`.

## Configuration

- `REACT_APP_API_URL` is the base URL of the backend, read at build time
  (`process.env.REACT_APP_API_URL`, inlined by CRA). `.env` (committed) points
  to the deployed backend on Render; `.env.local` (ignored by git) overrides
  it, e.g. `http://localhost:5000` for a local backend. CI and the release
  build use `.env`.
- `server.js` serves `build/` and answers every other path with
  `index.html`, so that `BrowserRouter` routes work on reload. It requires
  `express`, which is not a direct dependency: it comes through
  `react-scripts`, so the production `yarn install` of the Dockerfile keeps it.

## Layout

```
src/
  index.tsx, TravelAgency.tsx   entry: UserProvider + TravelAgencyRouter
  api/
    fetch.ts                    fetch wrappers: apiNoToken / apiWithToken, OData variants
    auth.ts                     login, register, renew; user controllers
    services.ts                 serviceController<T, Form>(controller): hotels, flights, cities...
    offers.ts                   offerController: hotel/flight/excursion offers, reactions, packages
    reserves.ts, image.ts       reserves; image upload URL and random images
  types/                        API models and form types (services, offers, packages, auth...)
  context/UserProvider.tsx      current user; login/logout keep the token in localStorage
  routes/
    TravelAgencyRouter.tsx      renews the token at start, then /auth/* or the layout
    WebRoute.tsx                routes inside the layout: home, offers, services, /app, /agency
    AppRouter.tsx               /app/*: system admin (users, cities, hotels, flights...)
    AgencyRouter.tsx            /agency/*: agency admin (offers, packages, reserves, users)
    PrivateRoutes.tsx           role guard, redirects to /auth/login
  layout/                       MyLayout (Sider, or Drawer under 600px), MyHeader, MySider, MySpin
  pages/
    auth/                       login and registration (tourist, agency)
    home/                       public catalog of offers, services and packages
    app/<entity>/               <Entity>App (table + CRUD) and <Entity>Form (modal)
    agency/                     same pattern for the agency's offers, packages, users, reserves
    show/                       read-only modals of offers and services
    reserve/                    reservation form and the tourist's reserves
  common/                       TableEntities, FilterSearch (desktop/mobile), UploadImage, cards
  styles/                       styles.scss imports base/ and pages/ partials
```

## How the client works

- Every API call returns `ApiResponse<T>` (`{ ok, message, value? }`).
  Network errors become `{ ok: false, message: "Connection error" }` instead
  of throwing, and the response body is camel-cased (`camelcase-keys`,
  deep), so the types in `src/types` use camelCase.
- Reads go through OData: `apiOdata*` builds the query with `odata-query`
  (`select`, `expand`, `filter`) on `odata/<controller>`. Filters use the
  backend's PascalCase property names (`{ Name: { contains: search } }`),
  while the results are camelCase.
- Writes are REST on `<controller>` and `<controller>/<id>` (POST, PUT,
  DELETE) with the bearer token from `localStorage`.
- Roles (`Roles` in `types/auth.ts`): `Tourist`, `AdminAgency`,
  `ManagerAgency`, `EmployeeAgency`, `AdminApp`, `EmployeeApp`. `PrivateRoutes`
  lets a user in if it has one of `requiredRoles`; `Roles.User` means any
  logged in user. Guard both the route group and, when it is narrower, the
  route itself.
- The CRUD screens follow one pattern (see `pages/app/city/CityApp.tsx`):
  the controller from `api/`, a `load` passed to `TableEntities` (which
  holds the search, the filters and printing, and exposes `reload`/`reset`
  through a ref), a form modal for create and edit, a show modal, and
  `message.success` / `message.error` with the API message.

## UI

- Ant Design 5 (`antd`, `@ant-design/icons`) is the component library.
  `@mui/material` is installed but barely used: prefer antd.
- Styles are SCSS partials in `src/styles/pages`, one per area, imported in
  `styles.scss`; add new ones there. Utility classes such as `m-5` or
  `content-center` live in `base/_base.scss`.
- Responsive layout uses `react-responsive` (`useMediaQuery`); the small
  screen breakpoint is 600px.
- The UI text is in English.

## Branches, CI and releases

- `develop` is the working branch. `main` only receives releases.
- `.github/workflows/ci.yml`: install, type check, tests and `CI=true yarn
  build`, on every push (except `main`) and on every pull request. It is also
  called by the release workflow.
- `.github/workflows/release.yml`: on every push to `main`, if the version in
  `package.json` has no tag yet, it runs CI, builds the app and publishes the
  GitHub release `vX.Y.Z` with `travel-agency-client-X.Y.Z.tar.gz` (the
  `build/` folder, `server.js`, `package.json`, `yarn.lock`, `Dockerfile`,
  README, LICENSE and CHANGELOG) and the notes of that version from
  `CHANGELOG.md`.
- To release, use the `/release` skill (`.claude/skills/release/`) or
  `scripts/release.sh <major|minor|patch|X.Y.Z> [--dry-run]` from a clean
  `develop` in sync with origin. The script bumps the version in
  `package.json`, dates the changelog, runs the checks, merges `develop` into
  `main` and pushes both. Always confirm with the user before running it
  without `--dry-run`.
- Keep `## [Unreleased]` in `CHANGELOG.md` up to date as changes land: it
  becomes the release notes.

## Conventions

- Functional components with hooks; one component per file, default
  exported, named like the file.
- API access only through the controllers of `src/api`, never `fetch`
  directly from a page; add the model and form types to `src/types`.
- Keep `CI=true yarn build` clean: an unused import or a missing hook
  dependency fails CI. Silence `react-hooks/exhaustive-deps` only where the
  effect must run once, as the code already does.
- Commit messages are short and lowercase, describing the change.
- Record user-visible changes in `CHANGELOG.md`.
