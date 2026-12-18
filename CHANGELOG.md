# Changelog

All notable changes to this project are documented here. The format is based
on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

## [3.0.0] - 2026-12-17

### Added

- Agency managers can republish dated offers and preview each offer’s new dates before republishing a package.
- Dashboards: "Overview › Dashboard" in the agency panel (admin and managers)
  and in the app panel (now the home of the app panel). A range of days
  (presets of 7, 30, 90 days and 12 months) and the interval of the charts
  (day, week, month). The agency sees its revenue (counter, online, net of
  the commission), reserves, people and average ticket against the previous
  period, revenue over time by channel, its top packages and offers (by
  revenue or reserves) and the counter sales of each user. The app sees
  agencies by state, users by role, registrations, active offers, platform
  revenue (commissions and fees), activity over time, the agencies that sell
  the most, registration fees, what needs an action (approvals first, linked
  to the agencies page), the most offered services and the latest audit
  actions. Charts with Recharts, in both themes.
- Export as CSV or Excel: an Export button on the tables of reserves (agency
  and tourist), offers, packages, accounts, agencies, agency users, audit,
  settlements and ledger, and on each block of the dashboards. The API writes
  every row of the current filters and order (not only the page) and the
  file is saved with its name; errors such as too many rows are shown.

- Countries and nationalities are chosen from the countries of the API
  (`GET /Country`) in a searchable select, sorted by their name in the
  language of the app (search without accents): the country of cities and
  agencies and the nationality of the tourist, travelers, reserves and
  checkout. They are sent as codes (`countryCode`, `nationalityCode`) and
  shown by their translated name everywhere (tables, sheets, the public page
  of an agency).
- Search trips from the hero of the home page by destination, dates and party size. The results page keeps
  that bar on top, puts type, price per person, country and text filters in a side panel (a toggle on
  phones), sorts by lowest price, soonest or most liked, and shows each trip as a catalog pass with its
  agency, places left and reactions, paginated in the server. Details opens the same detail
  as the catalog (offer or package, read by its id).
- Cart and checkout for tourists: offers and packages have "Add to cart"
  (then "In cart") instead of "Reserve", and the cart (kept in the browser,
  one per tourist) can mix offers and packages of several agencies. A cart
  icon with the number of items is in the top bar; `/cart` lists them with
  their price per person and an estimated total, and `/checkout` is a page of
  its own: the people of the trip entered once (the tourist, saved travelers
  and new people, who can be saved as travelers), who of them travels in each
  item (everyone by default, never more than its places), the date of the
  trip of the items without dates, the cancellation policy of each one, and
  one payment for everything (`POST /Checkout`, sent from the payment
  modal): a saved method confirms the reserves at once, otherwise the Stripe
  payment confirms the whole cart.
  Items in different currencies are warned about, since one payment takes
  only one. The reserve modal of tourists is gone; agencies still sell at the
  counter with their form.
- The payment modal is where the payer chooses how to pay: the saved methods
  (the default one chosen) or "Add a new card" with Stripe's PaymentElement
  and "Save this card for future payments" (the new card at once when there
  are none). The PaymentElement shows before the payment exists (Stripe's
  deferred intent): the payment is made when the payer clicks "Pay", a saved
  method is charged at once (Stripe.js completes its 3D Secure if asked), and
  errors stay in the modal to try again. The checkout page no longer picks
  the method; a checkout whose payment failed is retried with a new card on
  the same reserves, never made twice. The registration fee and the
  settlements of agencies are paid the same way, with the methods of the
  agency.
- Payment methods of agencies: the balance page lists, for the admin of the
  agency, the cards saved paying its fee or settlements, to make one the
  default or delete it.
- Agencies (app panel): the state of the payout account (none, not verified,
  verified) and the date a settlement was requested, as columns and filters;
  "Verify payout account" only on agencies with an unverified one.
- Settlements (app panel): the agencies that asked to be settled are listed at
  the top, with their payout account, to settle them from there.

- Online payments with Stripe: one payment modal (Stripe's PaymentElement,
  the amount and a pay button) for reserves, the registration fee and
  settlements. The publishable key comes from the API (`GET
  /payments/config`), or `VITE_STRIPE_PUBLISHABLE_KEY` when the API has none;
  without either the modal says that online payments are not configured.
- Reserves paid online: reserving opens the payment with a countdown of the
  places held, and the reserve is confirmed when the payment goes through.
  "My reserves" shows the state of each reserve (pending payment,
  confirmed, cancelled, expired) and of its payment (refunds included), and
  resumes the payment of a reserve pending payment ("Pay").
- Saved payment methods: the reserve form offers the saved cards (the
  default one chosen, charged at once) or a new one with "Save for future
  payments"; "My profile" lists them to make one the default or delete it.
- Cancellations: the reserve form shows the cancellation policy of the
  agency (or the platform's), and a tourist cancels a confirmed reserve
  after seeing what the policy gives back. The admin and managers of an
  agency cancel online and counter reserves with a refund of any amount
  (everything by default), and set the cancellation policy of their agency
  in its profile (or go back to the platform's).
- Receipts and tickets in PDF: from "My reserves" and from the reserves of
  the agency (confirmed and cancelled reserves), downloaded with the
  session. A "Check ticket" page in the agency panel reads the QR of a
  ticket with the camera (where the browser has `BarcodeDetector`) or takes
  its pasted code, shows whether it is valid, its package, date and people,
  and checks them in.
- Registration fee: an approved agency with its fee pending only reads, and
  the panel shows a banner; its admin pays the fee there and the panel
  unlocks at once. The profile shows when it was paid and its receipt.
- Commissions and settlements: a "Balance" page in the agency panel (admin
  and managers) with what is not settled by currency, the commissions, the
  payout account (set by the admin with their password), the settlements
  (the admin pays the ones the agency owes, receipts) and every movement;
  the admin requests a settlement. An overdue settlement blocks the panel
  with a banner until it is paid. The admin panel gets a "Settlements" page
  (record the transfer of a payout, with the payout account of the agency),
  the commissions in "Settings" (its admin changes them, the counter one
  lower), and "Settle now" and "Verify payout account" on the agencies.

- Activation (ARJ-Code/Travel-Agency#1): the tables of the admin panel
  (cities, places, activities, hotels, flights, excursions, facilities) and of
  the agency panel (offers and packages) have an "Active" switch and a filter
  by state. The panels read with the session, so they also list the inactive
  elements that the public site no longer shows.
- Audit (ARJ-Code/Travel-Agency#19): an "Audit" page in the admin panel, and
  in the agency panel for its admins and managers, with who did what and
  when, newest first, filtered by kind of element and searched by id.
- Disabled accounts (ARJ-Code/Travel-Agency#2): the login shows why an
  account cannot enter ("The account is disabled", "The agency is
  disabled"), and a session whose account or agency is disabled is closed
  and goes to the login with that reason.
- Editing users (ARJ-Code/Travel-Agency#36): the "Users" page of the admin
  panel edits a user (name, email, the role of a manager or employee of an
  agency, the identity of a tourist) and sets their password. Employees of
  the app only edit tourists and agency users. A new email, role or password
  closes the sessions of that user, who goes to the login with "The session
  ended, log in again".
- My profile (ARJ-Code/Travel-Agency#39): tourists edit their name, email
  (with their current password) and identity, and keep a list of saved
  travelers. The reserve form lets them pick saved travelers and save the
  new people it adds.
- Users and agencies (ARJ-Code/Travel-Agency#3): "Users" and "Agencies"
  pages in the admin panel, paginated in the server, with filters (role,
  agency, state, name or email) and an "Active" switch. Only the admin of the
  app switches the users of the app, and nobody switches themselves. The page
  of the employees of the app is now "Employees" in the menu.

- Spanish (ARJ-Code/Travel-Agency#23): the whole client in English and
  Spanish, with a switch in the headers (EN/ES). The first time it follows
  the language of the browser and then the choice of the user. The API is
  asked to answer in the same language (`Accept-Language`), so its errors
  arrive translated too. Dates, money, date pickers, tables and pagination
  follow the language.

- Offers without fixed dates (ARJ-Code/Travel-Agency#22): the offer forms
  have a "No fixed dates" switch that hides the dates and asks for an
  optional end of the sale. The catalog, the details and the tables show
  "Any day" and until when it is sold; the reserve and the ticket sale ask
  for the date of the trip, and the reserve tables show it.
- The catalog shows the offers and packages still on sale: the ones that
  have not started and the ones without dates whose sale has not ended. A
  search by dates includes the offers without dates.
- Agencies need the approval of the platform (ARJ-Code/Travel-Agency#4,
  #5, #17): the registration of an agency asks for its profile (legal name,
  tax id, country, phone, contact email, website, description, logo) and
  the documents for the approval (license, certificates: PDF, JPG or PNG up
  to 10 MB) and shows the registration fee. Its admin is logged in right
  away and lands on the profile of the agency in its panel.
- Agencies not approved yet: their users log in and read everything, and the
  agency panel shows a banner on top, "pending approval" (they can only
  complete the profile and upload documents) or "rejected" with the reason
  and, for its admin, "Send to review again". Creating, editing and deleting
  offers, packages and users, and selling tickets, are disabled with a
  tooltip that says why. The panel asks for the status of the agency (every
  30 s and when the window gets the focus) and unlocks as soon as the
  platform approves it, without logging in again. The profile page adds
  documents for the review while the agency is not approved.
- Review of agencies: the "Agencies" page of the admin panel starts with the
  pending ones (tabs by status, a status column) and reviews an agency (its
  profile and documents) to approve or reject it with a reason. Its admin
  also edits the whole profile of any agency (ARJ-Code/Travel-Agency#38).
- Agency profile (ARJ-Code/Travel-Agency#17, #37): a "Profile" page in the
  agency panel. Its admin and managers edit the contact data, description
  and logo; the name, legal name, tax id and country are read-only ("contact
  the platform to change them"); read-only for employees. It lists the
  documents of the agency.
- Public page of an agency (`/agencies/:id`): its profile and the offers it
  has on sale, linked from the detail of every offer. The catalog of offers
  takes `?agency=<id>` to list the ones of an agency.
- Settings (ARJ-Code/Travel-Agency#5): a "Settings" page in the admin panel
  with the registration fee of agencies, which its admin changes, and its
  history.

### Changed

- Every table replaces Print with Export (CSV or Excel), generated by the API from the current query of the table (filters, search, order and page); the people of a reserve export the same way. `react-to-print` is removed.
- The agency panel is organized in sections, each a submenu of the sider
  with its icon that folds (the section of the current page opens): Sales
  (sell tickets, check ticket), Reserves, Catalog (hotel, excursion and
  flight offers, packages), Finance and Agency (profile, cancellation policy,
  documents, users, audit). Every page has at most one table, and a nav over
  the pages of its section: the reserves at the counter and online are two
  pages, the balance is split in balance, settlements, movements and payment
  methods, and the profile in profile, cancellation policy and documents.
  The routes changed (`/agency/sales/tickets`, `/agency/finance/settlements`...);
  the old ones redirect. The overdue settlement banner links to the
  settlements.
- The admin panel of the platform is organized the same way, in sections
  that fold with their icons: Services (hotels, excursions, flights), Catalog
  (places, cities, activities, facilities), Accounts (users, agencies,
  employees, audit) and Finance (settlements, settlement requests,
  registration fee with its history, commissions). The settlement requests
  and the commissions are pages of their own, and "Settings" is gone. The
  routes changed (`/app/services/hotels`, `/app/finance/fee`...); the old
  ones redirect.
- The employees of the app (Accounts > Employees) are listed like the users:
  search by name or email, filter by state, the date they registered,
  switching them on and off, editing them and setting their password; the
  admin of the app still registers new ones there ("New employee") and
  deletes them after confirming.
- The users of an agency (Agency > Users, for its admin) are listed the same
  way: search by name or email, filter by role and state, the date they
  registered, switching them on and off, editing their name, email and role,
  setting their password and deleting them (needs the API with
  `/UserAgency/{id}` edits). While the agency only reads, these are disabled.
- The account of tourists is split in three pages under one nav: their data
  (`/profile`, with the account and the identity in separate cards), their
  saved travelers (`/profile/travelers`) and their payment methods
  (`/profile/payment-methods`), each one also in the user menu.
- **Breaking: requires the API with payments with Stripe.** The reserve form
  has no credit card field any more and the client never sends nor shows
  card numbers (the card column of the agency reserves is gone): online
  reserves are created pending payment and paid with Stripe.js, then
  confirmed (`POST /ReserveTourist/{id}/confirm`). Agency sessions bring
  `feePending`, and the panel is read-only while the fee is pending or a
  settlement is overdue.

- **Requires the API with the approval of agencies**
  (ARJ-Code/Travel-Agency#4, #5, #17, #37, #38): registering an agency
  answers with the session of its admin, the session of an agency user
  brings `agencyStatus` and `rejectionReason`, `POST /Agency/me/documents`
  and `POST /Agency/me/resubmit` (instead of `POST /auth/agency/resubmit`),
  `/AgencyDocument`, `/Agency`, `/Settings`, and
  the review and edition of `/AdminAgency`. The fax number of an agency is
  optional, and the client never expands `agency` (the API refuses it).

- **Requires the API with activation, the audit log and the administration
  of accounts** (ARJ-Code/Travel-Agency#1, #19, #2, #3): `PATCH
  .../activation`, `/AdminAudit`, `/AdminUser` and `/AdminAgency`.

- Filters keep the same parameters in the URL in every language.

- **Requires the API with money as decimal** (ARJ-Code/Travel-Agency#13):
  prices, payments and packages come with their `currency`, and every amount
  is written with it (`Intl.NumberFormat`) instead of a fixed `$`.
- The price of a package is the one the API calculates (`price`), not a sum
  made in the browser, and the catalog filters packages by price in the
  server, so every page is full.
- The totals of the reserve tables add up in cents, one per currency.
- Prices and discounts are typed with at most 2 decimals.
- **Requires the API with ISO dates** (ARJ-Code/Travel-Agency#14): the dates
  of offers are sent, read and filtered as ISO 8601 instants instead of Unix
  milliseconds. The links of the catalog keep the dates as ISO (`?start=`,
  `?end=`); links with milliseconds still work.

### Fixed

- The profile of an agency registered without a registration fee (and its
  review in the admin panel) no longer breaks: the fee shows as "—".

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
