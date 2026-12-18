# Travel-Agency-Client

The web client of [Travel Agency](https://github.com/Jara-Devs/Travel-Agency):
a React 19 + TypeScript single page app built with Vite. The backend (ASP.NET, OData) lives in that repository;
this one only talks to its REST API.

## Working with Claude Code and Codex

Read [HANDOFF.md](HANDOFF.md) when starting or resuming work. Match the branch
and checkpoint against `git status --short --branch` and the current diff.
Before pausing mid-task or switching agents, update the entry for your branch
with the goal, last completed step, uncommitted files, checks and results,
blockers, and the first concrete action to take next. Keep other active branch
entries intact. Commit the handoff on the task branch for a remote session,
and identify any work that still exists only in the local checkout. Remove
completed entries once their outcome is recorded in the PR. Keep credentials
and customer data out of the handoff.

Give each change an observable acceptance criterion, such as what a tourist
sees after checkout. Start with `git status --short --branch` and inspect
the current diff so work already in progress is preserved.

- **Implementation and review.** Either agent can implement. Hand the other
  agent the branch, commit or uncommitted files, acceptance criterion, checks
  and open questions. Review committed changes with `git diff develop...HEAD`
  and local changes with `git diff HEAD` plus the new files in `git status`.
- **Parallel work.** Give independent tasks separate branches and worktrees,
  for example `git worktree add -b feature/catalog-filter ../client-catalog-filter develop`.
  Coordinate ownership of shared routes, API types and lockfile changes.
  Run the checks on the combined branch after integration.
- **Verification.** Follow CI with `yarn install --frozen-lockfile`, `yarn lint`,
  `yarn test` and `yarn build`. Report skipped checks and their reasons.
- **Project skills.** Keep skill definitions in `.claude/skills`. Codex reads
  the same directory through `.agents/skills`. Invoke the client release skill
  with `$release` in Codex or `/release` in Claude Code.

## Commands

```sh
yarn install                     # dependencies (yarn 1, yarn.lock is the lockfile; Node >= 22.22)
yarn start                       # Vite dev server on http://localhost:3000
yarn build                       # tsc --noEmit, then vite build into build/
yarn preview                     # serve build/ with Vite
yarn lint                        # ESLint, warnings fail (--max-warnings 0)
yarn typecheck                   # tsc --noEmit
yarn test                        # Vitest (jsdom), once
node server.js                   # serve build/ with Express (PORT, default 3000)
docker build -t travel-agency-client .         # image: build + server.js
scripts/release.sh <major|minor|patch|X.Y.Z> [--dry-run]   # see Releases
```

Tests are Vitest with jsdom, Testing Library and the jest-dom matchers
(`src/setupTests.ts`, which also stubs `matchMedia` and `ResizeObserver` for
antd), next to the code as `*.test.ts(x)`: the API layer, pagination,
availability and prices, formatting, `RemoteSelect`, and pages rendered whole
against a fake API (`src/test/api.ts`, `fakeApi`), which also checks the
queries they send. Builders of test data are in `src/test/builders.ts`. The
tests use `fireEvent` (there is no user-event nor a browser runner). CI runs
lint, tests and the build.

## Configuration

- `VITE_API_URL` is the base URL of the backend, read at build time
  (`import.meta.env.VITE_API_URL`, inlined by Vite, typed in
  `src/vite-env.d.ts`). Only `VITE_` variables reach the client. `.env` (committed) points
  to the deployed backend on Render; `.env.local` (ignored by git) overrides
  it, e.g. `http://localhost:5000` for a local backend. CI and the release
  build use `.env`.
- `VITE_STRIPE_PUBLISHABLE_KEY` (optional) is the publishable key of Stripe
  when the API gives none (`GET /payments/config` first). Payments go through
  `common/payments/PaymentModal`: it loads the saved methods of the payer
  (`methods`) and offers them or "Add a new card" (`PaymentForm`). The new
  card is Stripe's `PaymentElement` in deferred-intent mode (`Elements` with
  `mode: "payment"`, the amount in minor units, `toMinorUnits`, and
  `setupFutureUsage` exactly when "save this card" is checked, as the API
  makes the PaymentIntent): on Pay, `elements.submit()`, then the flow's
  `create({ paymentMethodId?, savePaymentMethod })` gives `paid` or a
  `clientSecret`, then `confirmPayment` (new card) or `handleNextAction`
  (3D Secure of a saved method), then `onPaid` (the confirmation of the
  API). Errors stay in the modal. `createOnce` (the checkout): once create
  made the reserves, retries confirm that same payment with a new card. With
  `clientSecret` instead it pays an existing payment ("Pay" in My reserves).
  Tests mock Stripe with `src/test/stripe.tsx` (`resetStripe`,
  `elementsMock.submit`, `stripeMock.handleNextAction`, `elementsOptions`).
- `server.js` serves `build/` and answers every other path with
  `index.html`, so that `BrowserRouter` routes work on reload. It uses
  Express 5, whose catch-all route is `/{*splat}` (a bare `*` throws).
- `vite.config.ts` keeps CRA's port (3000) and output folder (`build/`),
  which `server.js`, the Dockerfile and the release package rely on.
  `index.html` is at the root (Vite's entry); `public/` is copied as is.

## Layout

```
index.html                      Vite entry, loads src/index.tsx
vite.config.ts                  Vite and Vitest config
eslint.config.mjs               ESLint (flat config): typescript-eslint, react-hooks, react-refresh
src/
  index.tsx, TravelAgency.tsx   entry: UserProvider + TravelAgencyRouter
  api/
    fetch.ts                    fetch wrappers: apiNoToken / apiWithToken, OData variants
    auth.ts                     login, register, renew; user controllers
    services.ts                 serviceController<T, Form>(controller): hotels, flights, cities...
    offers.ts                   offerController: hotel/flight/excursion offers, reactions, packages
    reserves.ts, image.ts       reserves (pay, confirm, cancel, receipts, tickets, check);
                                image upload URL and random images
    payments.ts                 Stripe config, default cancellation policy, commission rates
  types/                        API models and form types (services, offers, packages, auth...)
  context/UserProvider.tsx      current user; login/logout keep the token in localStorage
  context/CartProvider.tsx      the cart of the logged tourist (useCart, CartContext.ts), in
                                localStorage under cart:<user id>; no cart for other roles
  routes/
    TravelAgencyRouter.tsx      renews the token at start, then /auth/* or the layout
    WebRoute.tsx                routes inside the layout: home, offers, services, /app, /agency
    AppRouter.tsx               /app/*: admin of the platform in sections (services, catalog,
                                accounts, finance), old routes redirect to the new ones
    ProfileRoute.tsx            /profile/*: the tourist's account, one route per section
    AgencyRouter.tsx            /agency/*: agency panel in sections (sales, reserves, catalog,
                                finance, settings), old routes redirect to the new ones
    PrivateRoutes.tsx           role guard, redirects to /auth/login
  layout/                       MyLayout: SiteHeader (top bar) on the public site; MySider + MyHeader
                                in the panels (/agency, /app); UserMenu; MySpin
  theme.ts                      antd theme (ConfigProvider)
  pages/
    auth/                       login, registration (tourist, agency: logs in to its panel)
    home/                       public catalog of offers, services and packages
    app/<entity>/               <Entity>App (table + CRUD) and <Entity>Form (modal)
    agency/                     same pattern for the agency's offers, packages, users, reserves;
                                balance/ (balance, settlements, ledger, payment methods) and
                                profile/ (profile, cancellation policy, documents) one page each
    show/                       read-only modals of offers and services
    cart/                       the cart (/cart) and the checkout (/checkout) of tourists: the
                                people once, who travels in each item, one payment (POST /Checkout)
    reserve/                    the counter sale form of agencies and the tourist's reserves
    profile/                    the tourist's account (routes/ProfileRoute, AccountLayout nav):
                                /profile (their data), /profile/travelers, /profile/payment-methods
                                (`common/payments/PaymentMethodsCard`, also in the agency's balance)
  common/                       TableEntities, FilterSearch (desktop/mobile), UploadImage, cards
                                agency/: profile fields, documents upload and list, status tag,
                                useAgencyApproval (agency not approved: read-only panel) and its banner
  styles/                       styles.scss imports base/ and pages/ partials
```

## How the client works

- The API is Travel Agency 2.0 (`ARJ-Code/Travel-Agency`): 200 with the
  value, 201 with `{ id }` for creations, 204 without body for PUT and
  DELETE, and errors as ProblemDetails (`detail`, or `title`). `fetch.ts`
  (`toApiResponse`) turns that into the `ApiResponse<T>` the pages use
  (`{ ok, message, value?, total? }`): read `value` only from GET and POST.
  Network errors become `{ ok: false, message: "Connection error" }` instead
  of throwing, and the body is camel-cased (`camelcase-keys`, deep), so the
  types in `src/types` use camelCase.
- A 401 on a call with token removes the token and emits `SESSION_EXPIRED`;
  `routes/SessionExpired.tsx` logs out and goes to the login. 403 means the
  role cannot do it.
- OData queries go to the route of the resource (`HotelOffer?$filter=...`),
  there is no `odata/` prefix. The API rejects (400) expanding `reserves`,
  `users`, `tourist` or `agency`, and a `user` without `$select`; offers
  bring `agencyId`, and the public page of an agency is `/agencies/:id`. The free places of an
  offer are `availability - reserved` (`offerAvailability`), and the
  catalogs filter sold out offers and packages in the server
  (`availableOfferFilter`, `availablePackageFilter`).
- OData lists are paginated by the API: 50 elements without `$top`, at most
  100 with it. Every list asks for its page: `TableEntities` passes a
  `PageQuery` (`top`, `skip`, `count: true`) to `load`, which spreads it in
  the `get` and gives back `response.total` (the `X-Total-Count` header);
  other lists use `usePagination` (`src/common/pagination.ts`) and
  `ShowEntities`'s `pagination`. Search and filters go in `$filter`, never
  filtering a page in memory (only the price of packages, which is computed,
  is filtered in memory).
- Selects over catalogs use `RemoteSelect` with `odataOptions(...)`: they
  search in the server while typing and fetch the labels of the current
  values by id. Never load a whole catalog into a Select.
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
  route itself (`PrivateRoutes` takes `children` to guard a group's layout).
- One table per route at most: a screen with two lists becomes two pages of
  a section. Panel pages are grouped in sections: `common/agencySections.tsx`
  and `common/appSections.tsx` are the one list of the sections and pages
  per role of the agency panel and the admin panel (`PanelSection`: submenus
  of `MySider`, with their icons, and the nav of `common/SectionLayout.tsx`
  over the pages of each one, also used by the tourist's account). A new
  panel page goes in its section there and in `AgencyRouter` / `AppRouter`.
- Panel screens that list, create, edit and delete an entity are a
  `CrudPage` (`src/common/CrudPage.tsx`, model `pages/app/city/CityApp.tsx`):
  title, entity, controller, `query(search, filters)`, columns (it adds
  Show/Edit/Delete, with a confirmation to delete), `Form`, `toFormValues`
  and `renderShow`. Their forms are a `FormModal` with `EntityFormProps`
  (model `CityForm.tsx`): width by screen (`size="lg"` for wide forms), two
  columns (`className="span-2"` for a whole row), labels on every field, and
  `onFinish` returns `onOk(...)`, so the modal stays open and marks the
  fields when the API rejects (`showApiErrors`, `src/common/apiErrors.ts`).
  Name the fields as the API names them so its `errors` land on them. `FormModal`
  renders closed (`forceRender`) and names its form with `useId`, so the ids
  of the fields of two modals never collide; scope tests to the open modal.
- Tourists book through the cart: `AddToCart` (with `offerCartItem` /
  `packageCartItem` of `common/cart.ts`) on the catalog, then `/checkout`
  opens the payment modal, which sends `POST /Checkout` with the people once
  and, per item, their positions in that list, plus the method chosen; a payment pending in Stripe is confirmed with
  `POST /ReserveTourist/{reserveIds[0]}/confirm`. Pages of the cart are tested
  with `renderWithCart` (`src/test/cart.tsx`).
- Public catalog pages use `useCatalog` (`src/common/catalog.ts`, model
  `pages/home/offers/HotelOffer.tsx`): one `fetchPage(params, page)` with the
  page's select/expand and its filters (`searchParamsFilters`,
  `idParamFilter`, fixed filters), `keep` for what the server cannot filter,
  and `useReactions` for likes.

## UI

- Ant Design 6 (`antd`, `@ant-design/icons`) is the component library and
  the only icon set; dates are `dayjs` (antd's date library).
- Styles are SCSS partials in `src/styles/pages`, one per area, imported in
  `styles.scss`; add new ones there. Utility classes such as `m-5` or
  `content-center` live in `base/_base.scss`.
- The design: the palette of the logo (Midnight `#0e1e45`, Sun `#f2b33d`,
  Mist, Ink, Slate, Line) in `src/theme.ts` for antd and as custom
  properties in `styles/base/_base.scss`; Bricolage Grotesque for titles and
  prices, Public Sans for the body (Google Fonts in `index.html`). Borders
  instead of shadows. The one bold element is the catalog's boarding pass
  (`ShowEntities`, `.pass` in `_show.scss`): keep the rest quiet.
- Light and dark modes: `ThemeModeProvider` picks `theme` or `darkTheme`
  (`src/theme.ts`) and sets `data-theme` on `<html>`, which switches the
  custom properties of `_base.scss` (`--surface`, `--heading`, `--ink`,
  `--slate`, `--line`, `--gold-text`...). In SCSS use those variables, never
  `white` or a hex, so both modes work; `--midnight` is only for brand
  backgrounds that stay dark.
- Catalog cards: related entities go through `SlideCard` (chips that wrap,
  no slider) and actions are `CardAction` (icon and label; without onClick a
  fact like places left).
- Detail views are built with `common/Showcase.tsx` (`DetailModal`,
  `DetailSection`, `DetailFacts`, `MiniEntity`); the related entities are
  `MiniEntity` chips, never cards inside cards. UI text is English.
- Mobile is up to 768px: `useIsMobile()` (`src/common/responsive.ts`) in
  components and `@media (max-width: 768px)` in SCSS. On mobile the menu is a
  drawer opened from the header (`MyLayout`), tables scroll sideways
  (`scroll={{ x: "max-content" }}`), and `TableEntities`, `ShowEntities` and
  `FilterSearch` already adapt: reuse them for new screens. antd's grid has
  no `"auto"` span; use CSS classes for widths that change with the screen.
- The public site (landing, offers, services, packages, the tourist's
  reserves) has a top bar, `SiteHeader`; only the agency and admin panels
  (`/agency/*`, `/app/*`, `isPanelPath`) have a sider, `MySider`, with the
  options of the role. `UserMenu` links the site and the panel. `MySider` uses
  the route as the key of each item, so the current page is highlighted, and
  opens the submenu of the current section; add new panel pages through
  `agencySections` / `appSections`, and new public pages to `SiteHeader`.
- The UI text is in English.

## Branches, CI and releases

- `develop` is the working branch. `main` only receives releases.
- `.github/workflows/ci.yml`: install, `yarn lint`, `yarn test` and `yarn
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
- Keep `yarn lint` clean: an unused import or a missing hook dependency
  fails CI. Silence `react-hooks/exhaustive-deps` only where the effect must
  run once, as the code already does.
- Routing imports come from `react-router` (v8 has no `react-router-dom`).
- Printing uses `useReactToPrint({ contentRef })` from `react-to-print`.
- Commit messages are short and lowercase, describing the change.
- Record user-visible changes in `CHANGELOG.md`.
