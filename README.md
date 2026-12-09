# Silk Road Tourism Bureau (Uzbekistan)

Front-end web application for a tourism bureau: bureau info, tours and events with schedules,
limited-seat registration, and a personal calendar of the tours you are registered for.

## Features
- Image slider + main menu with submenus and breadcrumbs; only the content area scrolls
- Tours & events: search, filter (category, type, city, price, free seats), sort, client pagination (6 per page)
- Every tour shows total / taken / free seats; registration and cancellation update them live
- Accounts (username, email, phone, password) – stored in `localStorage`; per-user registrations
- "My calendar": month view of registered tours + list with cancel
- Gallery of 300×300 thumbnails (any original size is cropped with `object-fit: cover`) + lightbox
- Contacts page with an OpenStreetMap map
- English / Russian / Uzbek switch
- All data loaded via `fetch` from JSON in `public/data`; central error handling (toast + inline error box with retry)

## Scripts
| Script | What it does |
| --- | --- |
| `npm run compile` | Sass → `public/css/style.css` |
| `npm start` | compile and serve `public/` on http://localhost:3000 |
| `npm run lint` | ESLint (JS) + Stylelint (SCSS) |
| `npm test` | Jest unit tests with coverage |

## Structure
- `source/scss` – Sass (variables, mixins, placeholders; BEM class names)
- `public/js` – ES modules (`api`, `auth`, `bookings`, `filter`, `pagination`, `slider`, `calendar`, `i18n`, `errors`, `layout`, `components`, `pages/*`)
- `public/data` – tours, gallery, bureau and translation JSON
- `tests` – Jest tests

## Run it locally
Requires [Node.js](https://nodejs.org) (with npm).

```bash
npm install     # first time only
npm start       # compiles the Sass and serves the site
```

Open http://localhost:3000 and press `Ctrl+C` in the terminal to stop.

- Always use `npm start`. Opening `public/index.html` directly does not work, because the app loads its data with `fetch`, which browsers block on `file://` pages.
- If port 3000 is busy, stop the old server first (`pkill -f "serve public"` on macOS/Linux).
- Accounts and registrations are saved in the browser's `localStorage`; clear the site data in the dev tools to reset them.
- Quality checks: `npm run lint` and `npm test`.
