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
