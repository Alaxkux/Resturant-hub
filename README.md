# RestaurantHub

**Good food. Good mood. Right around campus.**

RestaurantHub is a campus food discovery and ordering demo for the University of Ilorin (UNILORIN) community. Browse 32 sample restaurants, search and filter them, open menus, save favourites, fill a cart, check out and follow demo orders.

> **Independent demo.** RestaurantHub is not affiliated with or endorsed by the University of Ilorin. Every restaurant, menu, price, rating, delivery time and opening hour is a fictional sample, not verified information about a real business. Orders are never sent anywhere.

## Technologies

HTML5 · CSS3 (Grid + Flexbox, custom properties) · vanilla JavaScript (ES modules) · LocalStorage / sessionStorage · [Motion](https://motion.dev) for animation (the vanilla-JS sibling of Framer Motion, bundled locally in `js/vendor/`, MIT licence).
No frameworks, no build step, no backend. Fonts: Plus Jakarta Sans and DM Sans (Google Fonts). Photos: Unsplash (with automatic fallbacks).

## Rewards and ads (the Rewards hub)

Logged-in users get a coin balance (shown in the header), a level, and a **Rewards** page with four tabs: Earn, Leaderboard, History and Help.

- **Earn:** watch a sample ad (+5 coins, 5 a day, 30-second cooldown, 10-second ad that cannot be skipped), daily check-in (+3, with a streak bonus), milestones (first order, save 3 favourites, order from 3 restaurants), and about 1 coin per ₦200 spent on food (plus a level bonus).
- **Levels:** Freshman, Regular, Foodie, Gourmet, Campus Legend, based on lifetime coins earned.
- **Redeem:** at checkout, slide to choose coins. 1 coin = ₦5 off food, from 20 coins, capped at 30% of the food subtotal and ₦1,500 per order. Delivery fees are never discounted. Cancelling an order returns coins used and takes back coins earned.
- **All numbers live in `js/data/rewards-config.js`**, so the economy can be tuned in one place.

**The ads are simulated.** The sponsors in `js/data/ads.js` are fictional placeholders drawn with CSS: no tracking, no real offers. All ad access goes through one function, `getNextAd()` in `js/services/ads-service.js`, and the player is in `components/ad-player/`. To use real ads later:
1. Replace `getNextAd()` with your ad network's rewarded-ad call (AdMob, Google Ad Manager, or similar).
2. Grant coins only after your **server** confirms the ad was completed (server-side verification). Anything checked in the browser can be faked.
3. Move balances and limits to a server database. In this demo they live in `localStorage`, which anyone can edit, so treat coins as demonstration only.
4. Disclose ads clearly and follow the ad network's policies.

## Animation

Animations use Motion through small helpers in `js/utils/motion.js`: the promo carousel, hero and card entrances, dropdowns, the mobile menu, dialogs and toasts. They are an extra, never a requirement: if Motion fails to load, or your device is set to "reduce motion", everything still works and the carousel does not autoplay.

The homepage carousel (`components/carousel/`) shows promo banners built from `js/data/promos.js`. It has arrows, dots, swipe, keyboard arrows and a pause button, and it pauses on hover, focus and when the tab is hidden.

## More in this version

Slide-in mini cart (header cart icon on screens 768px and up), search suggestions (dishes and restaurants, with arrow-key support), order progress timeline and "Order this again", an About / FAQ / Contact page, share-ready page titles, a web app manifest (add to home screen), image shimmer and fade-in, and an accessibility pass: axe-core reports zero violations on every page at desktop and phone widths. Secondary text is a little darker than the brief's grey, and filled orange buttons use a deeper orange, so white text meets WCAG AA contrast.

## Homepage sections

Promo carousel, hero, stat strip (counts come from the data and animate up), an endless **Student favourites** strip (CSS-driven, seamless, pauses on hover/focus/press and with a button), horizontal **rails** (Fastest to your door, Open late, Low delivery fees, Top rated; arrows, swipe and mouse-drag), a numbered **Top 10 on campus**, sticky **quick-filter chips** (Open now, Under 25 min, Delivery ₦250 or less, Rated 4.6+, Budget picks) that combine with search, category and sort, and a **How it works** section. On phones a **bottom bar** (Home, Search, Cart, Orders, Profile) replaces the cramped header icons. While you search or filter, the rails and Top 10 hide so results are front and centre.

## Run it in VS Code

1. Open the `RestaurantHub` folder in VS Code (**File > Open Folder**).
2. Install the **Live Server** extension (Ritwick Dey).
3. Right-click `index.html` and choose **Open with Live Server**.

The app loads the header and footer with `fetch()` and uses ES modules, so it must be served over HTTP. **Opening `index.html` by double-clicking (`file://`) will not work**; the page shows a banner explaining this. Any local server works (`python -m http.server`, `npx serve`).

An internet connection is needed for the fonts and photos. If a photo fails to load, a placeholder appears instead.

## Try it quickly

A demo account is created automatically on first load:

- Email: `demo@restauranthub.test`
- Password: `Demo1234`

(You can also register your own account.) Log in, add food from one or more restaurants, check out, then open **My orders**. Order status moves on its own: placed, preparing after 1 minute, ready after 3, completed after 6.

## Project structure

```
RestaurantHub/
  index.html              Homepage: hero, categories, search, restaurant grid
  pages/                  restaurant, login, register, favourites, cart, checkout, order-success, orders, profile
  components/             header, footer, carousel, marquee, rail, ranked-list, bottom-nav, restaurant-card, food-card, category-navigation, modal, toast
  css/                    variables, reset, typography, global, layout, pages, responsive
  js/
    app.js                Loads shared components, then runs the controller for the current page
    data/                 restaurants, food-menus, categories, images
    services/             storage, auth, restaurant, cart, order, user
    features/             search, filters (incl. quick chips), curation (rails, top 10, stats), favourites, cart, checkout, notifications, navigation, order-details
    pages/                home, restaurant, favourites-page, auth, order-success, orders, profile
    utils/                dom, formatters, validators, helpers, paths, icons, motion
    vendor/               motion.js (bundled animation library) + its licence
  assets/                 brand logo; folders ready for your own local images
  docs/                   project-structure.md, testing-checklist.md
```

See `docs/project-structure.md` for how the pieces connect.

## How LocalStorage is used

All keys are defined in `js/services/storage-service.js` (the only file that touches storage).

| Key | Holds |
|---|---|
| `rh_users` | Demo accounts (salted password hash, never the password) |
| `rh_session` | Who is signed in. "Remember me" uses localStorage; otherwise sessionStorage (ends when the tab closes) |
| `rh_cart` | `[{ itemId, quantity }]` only. Names and prices are always read from the data files |
| `rh_favourites` | Favourite restaurant ids, per user |
| `rh_orders` | Saved demo orders, per user |
| `rh_notifications` | Notification list and read state |
| `rh_rewards` | Coins, ledger, level progress, check-in streak and ad limits, per user |
| `rh_return_target` (session) | Page to return to after logging in |

Stored data is validated on every read. Corrupted or missing data falls back to safe defaults instead of crashing. To reset the demo, clear this site's storage in your browser's developer tools.

## Cart and delivery fees

Items are grouped by restaurant. Each restaurant in the cart adds **one** delivery fee, however many items come from it. The cart and checkout pages show the fee for every restaurant and how the total is built.

## What is simulated

- **Authentication**: accounts live in your browser. Passwords are salted and hashed with SHA-256 (Web Crypto) so plain text is never stored, but this is **not production security**. A real app needs server-side hashing (bcrypt, scrypt or Argon2), HttpOnly session cookies and server-side checks.
- **Page protection**: favourites, checkout, orders and profile redirect to login when nobody is signed in. This only hides pages in the browser; anyone can edit LocalStorage. Real access control belongs on a server.
- **Payments**: "Pay on delivery" and "Demo payment" are labelled demo. No card details are collected and no money moves.
- **Orders**: saved only in your browser. No restaurant receives them. Order status is simulated from the time since you placed the order, and you can cancel while it is "Order placed" or "Preparing".
- **Restaurant data**: fictional. Opening hours are informational; the demo still accepts orders outside them. A restaurant marked "Closed for now" does not accept orders.
- **Notifications**: starter messages plus one added when you place an order.

## Photos

Photos come from Unsplash through the IDs in `js/data/images.js`. Food photography on Unsplash varies, so some images will not match the dish name exactly (especially Nigerian dishes). To use your own photos, put them in `assets/images/food/` (or `restaurants/`) and change the matching entry, for example `jollof: 'assets/images/food/jollof.jpg'`. Every image has a built-in fallback, so a broken link never breaks the layout.

## Known limitations

- Data lives in one browser: no sync between devices, and clearing site data erases it.
- No real search ranking: search requires every typed word to appear somewhere in a restaurant's name, cuisine, description, location or menu.
- Menus are generated from a shared dish library with small per-restaurant price variations.
- Layout was tested in headless Chromium at 1440, 1280, 1024, 768, 430, 390 and 360px (no horizontal overflow, no header overlap, no console errors), but please still check it in your own browser; see `docs/testing-checklist.md`.
- If the page ever behaves strangely after an update, hard-refresh with Ctrl+Shift+R so the browser drops cached copies of old files.
- Local photos were not added (the build environment had no internet to download them). Photos still come from Unsplash with fallbacks; see "Photos".
- There is no service worker, so the app is add-to-home-screen ready but does not work offline.
- Passwords cannot be reset (no server to send email); the "Forgot password" link explains this.
"# Resturant-hub" 
