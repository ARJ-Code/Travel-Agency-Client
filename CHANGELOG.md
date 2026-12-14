# Changelog

All notable changes to this project are documented here. The format is based
on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [2.0.0] - 2026-12-14

### Changed

- **Requires the Travel Agency API 2.0.0** (plain HTTP responses, ProblemDetails
  errors, paginated OData lists, one route per resource); older versions of
  the API are not supported.
- A new design: a landing with the destinations behind the title, the
  catalog as boarding passes with the price, dates and reserve button in a
  stub, detail views in a side sheet, a split login and register screen,
  and the panels' tables in panels. The palette of the logo, with a light
  and a dark mode.
- The public site has a top bar with what you can book and an account menu;
  the side menu is only in the agency and admin panels, opened from that
  menu.
- Phones and tablets: the menus open in a drawer, the cards show the photo
  first, tables scroll sideways and forms take the screen.
- Every list is paginated in the server, with 10, 20, 50 or 100 rows per
  page and the total; search and filters cover every page, and sold out
  offers and packages are left out in the server.
- The selects of long catalogs (hotels, cities, facilities, places...) search
  in the server while typing instead of loading the whole catalog.
- Forms are as wide as the screen allows, with labels and the fields in two
  columns; they stay open when the API rejects the data and mark the fields
  it rejected.
- Login and register: a switch between traveler and agency, sections, the
  password with confirmation; an agency goes straight to its panel.
- Reserves: every person in a card, add or remove people, and the rules of
  the API (at least one person, a card of 12 to 19 digits). The reserve
  tables show the count of reserves and the money of the page, and only the
  last digits of a card.
- Catalog cards show their places, activities and hotels as chips and their
  actions with a label; deleting in the panels asks for confirmation; the
  menu highlights the current page.
- Agency employees see the reserves of their agency.
- When the session expires, the app logs out and goes to the login.
- Faster: each area of the app is downloaded when it is first visited.
- Built with Vite, React 19, Ant Design 6 and React Router 8; Node 22.22 or
  newer is required to build it.

### Added

- CI on every push and pull request, and a GitHub release with the built app
  (`travel-agency-client-X.Y.Z.tar.gz`) for every new version on `main`.

### Fixed

- Registering an agency sent the fax number with the wrong name, so the API
  rejected it.
- A link with a price range lost it when the page loaded.
- Editing an excursion offer opened without its excursion.
