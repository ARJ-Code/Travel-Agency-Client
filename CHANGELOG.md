# Changelog

All notable changes to this project are documented here. The format is based
on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Public catalog of hotel, flight and excursion offers, services and
  packages, with search and filters (a drawer on small screens).
- Login and registration for tourists and agencies; the session is renewed
  when the app starts.
- Reservations for tourists, and the list of their reserves.
- System administration (`/app`): users, cities, places, activities,
  facilities, hotels, flights and excursions.
- Agency administration (`/agency`): hotel, flight and excursion offers,
  packages, reserves and users, depending on the role.
- A Docker image that builds the app and serves it with `server.js`.
- CI on every push and pull request, and GitHub releases with the built app
  (`travel-agency-client-X.Y.Z.tar.gz`) on every new version in `main`.

### Fixed

- Registering an agency sent the fax number with the wrong name, so the API
  rejected it.
- A link with a price range lost it when the page loaded.
- Editing an excursion offer opened without its excursion.

### Changed

- Mobile support: below 768px the menu opens from a button in the header and
  closes after choosing a page, the catalog cards show the image above the
  text, the admin tables scroll sideways and their filters go one per line,
  and the login and register forms fit and scroll on a phone.
- The menu highlights the current page, the sider collapses by itself on
  medium screens, and the header stays visible while scrolling and shows the
  user's name.
- A consistent theme (navy primary color, rounded corners) for every antd
  component, and Ant Design icons everywhere.
- The login screen has a link to continue without an account, and the links
  between login and register no longer reload the page.
- Built with Vite instead of Create React App, on React 19, Ant Design 6 and
  React Router 8. Node 22.22 or newer is required to build it.
- Requires the Travel Agency API 2.0.0: plain HTTP responses (200, 201, 204)
  and errors as ProblemDetails, whose `detail` is the message shown.
- Every list is paginated in the server: the tables, with 10, 20, 50 or 100
  rows per page and the total of rows, and the catalog of offers, services
  and packages. Search and filters go to the server, so they cover every
  page.
- The selects of long catalogs (hotels, cities, facilities, places...) search
  in the server while typing instead of loading the whole catalog.
- When the session expires, the app logs out and goes to the login.
- Sold out offers and packages are left out in the server, with the places
  each offer has reserved, so every page of the catalog is full. The
  reserves of other people are no longer downloaded to compute them.
- A new design: a landing with the destinations behind the title, the
  catalog as boarding passes with the price, dates and reserve button in a
  stub, detail views with the photo on top and the related places, hotels
  and activities as compact chips, a split login and register screen, and
  the admin tables in panels.
- Dark mode, from a button in the top bar; the first time it follows the
  system.
- The catalog cards show their places, activities and hotels as chips with
  their whole names, and their actions with a label (Details, See offers,
  places left, reactions).
- Forms open as wide as the screen allows, with the fields in two columns
  and labels; they stay open when the API rejects the data and mark the
  fields it rejected, instead of closing and losing what was typed.
- Login and register: sections, password with confirmation, a switch
  between traveler and agency, and the API errors on their fields.
- Reserves: every person in a card, add or remove people, and the rules of
  the API (at least one person, a card of 12 to 19 digits).
- Deleting asks for confirmation.
- Pages load faster: each area of the app is downloaded when it is visited.
- The public site has a top bar with what you can book and the account menu;
  the side menu is only in the agency and admin panels, which the account
  menu opens.
- Agency employees see the reserves of their agency in the menu.
- The reserve tables show the number of reserves of every page and the money
  of the current page. The number of people of a reserve is `quantity`.
