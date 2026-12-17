# Jara Travel

A marketplace where travel agencies publish hotel stays, excursions and
flights, bundle them into packages and sell tickets, and travelers find and
reserve them. This is the web client; the API is
[ARJ-Code/Travel-Agency](https://github.com/ARJ-Code/Travel-Agency).

**[Live demo](https://TODO-demo-url)** · React 19 · TypeScript · Vite ·
Ant Design 6 · Vitest

<!-- TODO: screenshots in docs/screenshots (1600px wide, light and dark) -->
| Catalog | Detail |
|---|---|
| ![The catalog of hotel offers as boarding passes](docs/screenshots/catalog.png) | ![The detail of an offer in a side sheet](docs/screenshots/detail.png) |
| ![The landing](docs/screenshots/landing.png) | ![The agency panel in dark mode](docs/screenshots/panel-dark.png) |

<p align="center">
  <img src="docs/screenshots/mobile.png" alt="The catalog on a phone" width="280" />
</p>

## What it does

- **Travelers** browse hotel, excursion and flight offers and packages,
  filter them by dates, price, hotel, route or city, react to them and
  reserve for themselves and the people traveling with them.
- **Agencies** publish offers on the shared catalog of services, combine
  them into packages with a discount, sell tickets at the counter and follow
  their reserves. Administrators of an agency manage its employees.
- **The system administrators** keep the catalog of services: cities,
  places, activities, facilities, hotels, excursions and flights.

## Highlights

- **Every list is paginated in the server.** Tables and catalog ask the
  OData API for one page (`$top`, `$skip`, `$count`) and read the total from
  `X-Total-Count`; search and filters go in `$filter`, so they cover every
  page. Sold out offers and packages are filtered in the server too
  (`availability sub reserved gt 0`, and `all(...)` over the offers of a
  package).
- **Selects that scale.** Long catalogs (hotels, cities, facilities...) are
  searched in the server while typing instead of being loaded whole, and the
  labels of the current values are fetched by id when a form is edited.
- **Forms that do not lose your work.** A form stays open when the API
  rejects it and marks the fields it rejected, using the field paths of the
  API's validation errors (`userIdentities[0].name`).
- **The panels are configuration.** Thirteen create, list, edit and delete
  screens are a generic `CrudPage` with a query, columns and a form; the
  public catalog pages share one `useCatalog` hook.
- **A design of its own.** The palette of the logo (a sun over a navy
  mountain), Bricolage Grotesque and Public Sans, the catalog as boarding
  passes with a price stub, detail views in a side sheet, a light and a dark
  mode, and layouts for phones.
- **Loaded by area.** Every part of the app is its own chunk, downloaded
  when it is first visited.

## Architecture

```
src/
  api/          fetch wrappers (toApiResponse) and one controller per resource
  common/       CrudPage, FormModal, RemoteSelect, TableEntities, ShowEntities,
                useCatalog, usePagination, Showcase (detail views)
  context/      the session and the light/dark mode
  layout/       the top bar of the site, the panels' sider, the account menu
  pages/        auth, home (catalog), app (admin), agency, reserve, show
  routes/       lazy routes per area, role guards, session expiry
  styles/       design tokens as custom properties, one partial per area
  theme.ts      the antd theme (light and dark)
```

- **API contract.** The API answers plain HTTP (200, 201, 204) and
  ProblemDetails for errors. `src/api/fetch.ts` turns that into one
  `ApiResponse<T>` (`ok`, `message`, `value`, `total`, `errors`) so pages do
  not deal with status codes. A 401 drops the session and sends to the
  login.
- **Roles.** Tourists, agency employees, managers and administrators, and
  system employees and administrators; routes are guarded by role and the
  public site and the panels have different layouts.
- **State.** React state and context only: the server owns the data, and
  every screen asks for exactly the page and fields it shows (`$select`,
  `$expand`).

## Decisions and trade-offs

- **The price of a package is computed** (the sum of its offers minus the
  discount), so that one filter runs on the loaded page; the rest of the
  filters are in the server.
- **The money of the reserve tables is the sum of the page**, because the
  API returns the count of every page but not the sum.
- **The session token lives in `localStorage`**, as the API issues a bearer
  token; cards are typed only in Stripe's PaymentElement, so the app never
  sees, sends nor stores card data.
- **Tests run against a fake API in jsdom** instead of a browser runner: fast
  and deterministic, at the cost of not testing real layout.

## Getting started

Requirements: Node 22.22 or newer, Yarn 1, and the API running (see its
README; with `docker compose up` it listens on `http://localhost:5000`).

```sh
yarn install
echo "VITE_API_URL=http://localhost:5000" > .env.local
yarn start            # http://localhost:3000
```

Online payments use Stripe with the publishable key the API gives (`GET
/payments/config`). To use another one, or when the API has none, set
`VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...` in `.env.local`; without any key
the payment says that online payments are not configured.

| Script | |
|---|---|
| `yarn start` | development server |
| `yarn build` | type check and production build in `build/` |
| `yarn test` | the tests (Vitest) |
| `yarn lint` | ESLint, warnings fail |
| `node server.js` | serve `build/` with Express |
| `docker build -t jara-travel-client .` | an image that builds and serves the app |

The API only accepts the origins it is configured with
(`Cors__Origins__0`); `http://localhost:3000` is allowed by default.

## Developing with Claude Code and Codex

See the [shared project guide](AGENTS.md#working-with-claude-code-and-codex) for task handoffs, review, local checks and project skills.

## Tests and CI

Unit tests for the API layer, pagination, availability and prices; component
tests; and whole pages rendered against a fake API that also checks the
queries they send (the catalog asks for page one with only the offers that
have places, a link keeps its price range, a rejected registration marks the
field, deleting asks first...). GitHub Actions runs lint, tests and the build
on every push, and publishes a release with the built app for every new
version on `main` (see `CHANGELOG.md`).

## Roadmap

- Payments with PayPal instead of a card number (pending in the API).
- Tests in a real browser for the layout and the reserve flow.

## License

MIT, see [LICENSE](LICENSE).
