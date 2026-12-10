# Testing checklist

Run through this in Chrome/Edge/Firefox with Live Server and the browser console open (F12). Tick each box.

Automated checks (data integrity, cart maths, orders, auth, validation, guards, corrupted storage, page rendering) were run in a simulated DOM before delivery. Real-browser visual checks (layout, images, fonts, touch) are on you.

## Setup
- [ ] Opens through Live Server with no red console errors
- [ ] Double-clicking `index.html` shows the "use Live Server" banner

## Homepage
- [ ] Promo carousel auto-advances, pauses on hover and with the pause button, arrows/dots/swipe work, "See the menu" opens the right restaurant
- [ ] With "reduce motion" turned on in your OS, the carousel does not autoplay and nothing animates
- [ ] Header and footer load on every page
- [ ] 32 restaurant cards, four featured cards are wider on desktop
- [ ] Category tiles filter the list and show the selected state; counts are right
- [ ] Typing in the header search filters live; search by dish (e.g. "amala") works
- [ ] Sort: highest rated, fastest delivery, lowest fee, A to Z
- [ ] Search + category + sort combine; "Clear all filters" resets all; count updates
- [ ] No-match search shows the empty state
- [ ] Photos load (or the placeholder appears); no card repeats a photo
- [ ] Heart as a guest shows a "Log in" toast; as a user it saves/removes

## New homepage sections
- [ ] Student favourites strip scrolls endlessly with no jump, pauses on hover and with its button
- [ ] Rails: arrows scroll, mouse-drag works, swipe works on a phone; dragging does not open a restaurant
- [ ] Chips (Open now, Under 25 min, ...) filter the grid, combine with each other, category and search; the chip bar sticks under the header
- [ ] While filtering or searching, the rails and Top 10 hide; "Clear all filters" brings them back
- [ ] Top 10 list is in rating order; stats count up once when scrolled into view
- [ ] Phone: bottom bar shows Home / Search / Cart / Orders / Profile, cart count updates, the cart bar on a menu page sits above it

## Rewards
- [ ] Rewards page: coin balance, level, progress bar, 4 tabs (arrow keys switch tabs)
- [ ] Watch now: 10-second sample ad, claim button unlocks at the end, +5 coins; closing early pays nothing
- [ ] Cooldown timer and 5-per-day limit work; check-in works once a day; milestones can be claimed once
- [ ] Checkout: coin slider appears with 20+ coins; the discount line and total update; placing the order deducts coins and earns coins
- [ ] Cancelling an order returns used coins and removes earned ones
- [ ] Header coin chip and bottom-bar Rewards link show the right balance and active state

## Other upgrades
- [ ] Header cart icon opens the slide-in cart (768px and up); steppers work; Escape closes it
- [ ] Search suggestions appear after 2 letters; arrow keys + Enter open a restaurant
- [ ] Orders: progress timeline, "Order this again" fills the cart
- [ ] About page: FAQ opens; contact form validates and confirms (demo)

## Restaurant page
- [ ] `pages/restaurant.html?id=mama-ts-kitchen` shows the right restaurant and menu
- [ ] A bad or missing id shows a friendly "not found" message
- [ ] Add, +, - work; sold-out items cannot be added; header badge and cart bar update
- [ ] "Waffle Yard" (closed) does not allow adding items

## Accounts
- [ ] Register: required fields, email format, phone format, password length, confirmation, duplicate email
- [ ] Log in with the demo account; wrong password/unknown email show clear messages
- [ ] "Remember me" keeps you signed in after closing the browser; without it you are signed out
- [ ] Logout works from the header menu and from the profile page
- [ ] Profile edit validates and persists; header name updates
- [ ] Favourites, checkout, orders, profile redirect to login for guests and return afterwards

## Favourites
- [ ] Saved on cards and restaurant page; persists after refresh; no duplicates
- [ ] Favourites page lists them, removing works, empty state appears

## Cart and checkout
- [ ] Quantities, removal, clear (with confirmation) work; cart survives refresh
- [ ] Two restaurants in one cart: one delivery fee each, fees shown; totals correct
- [ ] Checkout validates name, phone, location; payment choice required; empty cart blocked
- [ ] Placing an order creates a reference, clears the cart, opens the success page
- [ ] Orders list and detail dialog are right; status progresses; cancel works early on

## Notifications
- [ ] Bell opens the panel; mark one / mark all read; unread count persists after refresh
- [ ] Placing an order adds a notification

## Responsive (DevTools device toolbar)
Check 1440, 1280, 1024, 768, 430, 390, 360 on the homepage, a restaurant page, cart, checkout, orders and login:
- [ ] Restaurant grid: 4 columns (wide) / 3 (medium) / 2 (mobile) / 1 (under 380px)
- [ ] No horizontal page scrolling and no overlapping elements
- [ ] Header is one aligned row at every width; at 360px it fits with no overlap
- [ ] Phone: the magnifier opens search, the menu button opens a panel with links plus Log in / Create account (or Log out)
- [ ] Categories scroll sideways
- [ ] Buttons are comfortable to tap

## Final
- [ ] Console clean on every page
- [ ] No broken images, links or fonts
