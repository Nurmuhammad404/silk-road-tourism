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

## Notes
- Passwords are hashed with a salted hash for demo purposes only; a real system needs a server.
- Gallery photos are real images from Wikimedia Commons (author, license and source are in `public/data/gallery.json` and shown in the lightbox). Tour cards, the banner slider and the hero use real Commons photos too; all credits are listed on the About page.
