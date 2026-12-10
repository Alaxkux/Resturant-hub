# Project structure

## Start-up flow
1. Every page includes one script: `js/app.js` (as a module) and sets `<body data-root="./">` (root) or `<body data-root="../">` (inside `pages/`) and `data-page="<key>"`.
2. `app.js` checks that the page is served over HTTP, creates the demo account if needed, then `fetch()`es `components/header/header.html` and `components/footer/footer.html` into `#site-header` and `#site-footer`.
3. `initHeader()` wires search, dropdowns, cart badge, account menu and notifications.
4. `app.js` imports the controller for `data-page` (table below) and calls its `init()`.

## Paths
`js/utils/paths.js` is the only place that knows about folders. `resolvePath()` and `pageUrl(key, params)` build every URL from `data-root`. In shared HTML fragments use `data-link="pages/cart.html"` and `data-src="assets/..."`; `applyPaths()` turns them into `href` / `src`. In static page HTML, hrefs are written relative to that page.

## Page controllers
| `data-page` | Controller |
|---|---|
| home | `js/pages/home.js` |
| restaurant | `js/pages/restaurant.js` |
| favourites | `js/pages/favourites-page.js` |
| login, register | `js/pages/auth.js` |
| cart | `js/features/cart.js` |
| checkout | `js/features/checkout.js` |
| order-success | `js/pages/order-success.js` |
| orders | `js/pages/orders.js` |
| profile | `js/pages/profile.js` |
| rewards | `js/pages/rewards.js` |
| about | `js/pages/about.js` |

## Layers
- **data/** static sample data (restaurants, dishes and menu plans, categories, image library).
- **services/** read/write rules with validation: storage, auth, restaurants, cart, orders, user profile. No DOM.
- **features/** behaviour shared by pages: search, filters/sorting, favourites, notifications, navigation helpers and the login guard, order details view.
- **components/** reusable UI. Each `create...()` function builds DOM nodes with `textContent` (never `innerHTML` with user data).
- **rewards:** `js/data/rewards-config.js` (all numbers), `js/services/rewards-service.js` (ledger, limits, redemption rules), `js/services/ads-service.js` (ad provider boundary), `components/ad-player/` (rewarded-ad dialog).
- **utils/** small helpers: DOM, formatting, validation, ids and references, icons, paths, motion (animation helpers).
- **vendor/** `motion.js`, a local bundle of the Motion animation library (`animate`, `stagger`, `inView`), with its MIT licence.

## Data rules
- Restaurants and food items have unique ids (`mama-ts-kitchen`, `mama-ts-kitchen__jollof`). Names are never used as identifiers.
- The cart stores only `{ itemId, quantity }`. Prices come from data, so they cannot go stale or be edited.
- Orders store a snapshot of names and prices at the time of purchase.

## File checklist
- [x] 10 HTML pages (index + 9 in `pages/`)
- [x] 6 shared CSS files + `pages.css`; component CSS for header, footer, restaurant-card, food-card, category-navigation, modal, toast
- [x] app.js, 5 data files (incl. promos), 6 services, 8 feature files, 7 page controllers, 7 utils, carousel component
- [x] README.md, docs/project-structure.md, docs/testing-checklist.md
