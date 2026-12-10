/**
 * Every number in the rewards programme lives here, so the economics can be tuned in one place.
 * DEMO ECONOMY: values are for demonstration. A live programme must be funded by real ad revenue
 * and validated on a server (see README, "Rewards and ads").
 */
export const REWARDS = Object.freeze({
  coinValue: 5, // ₦ taken off per coin when redeemed
  minRedeem: 20, // smallest redemption, in coins
  redeemStep: 5,
  maxDiscountShare: 0.3, // a coin discount can cover at most 30% of the food subtotal...
  maxDiscountAmount: 1500, // ...and never more than ₦1,500 per order
  orderEarnPerNaira: 200, // 1 coin for every ₦200 of food actually paid for (before level bonus)
  ad: { coins: 5, dailyLimit: 5, cooldownSeconds: 30, seconds: 10 },
  checkIn: { base: 3, streakBonusMax: 4 }, // +1 coin for each extra streak day, up to +4
  levels: [
    { id: 1, name: 'Freshman', min: 0, orderBonus: 0 },
    { id: 2, name: 'Regular', min: 100, orderBonus: 0.1 },
    { id: 3, name: 'Foodie', min: 300, orderBonus: 0.2 },
    { id: 4, name: 'Gourmet', min: 700, orderBonus: 0.3 },
    { id: 5, name: 'Campus Legend', min: 1500, orderBonus: 0.5 },
  ],
  challenges: [
    { id: 'first-order', title: 'Place your first order', description: 'Any demo order counts.', coins: 15, goal: 1, metric: 'orders' },
    { id: 'save-3', title: 'Save 3 favourite restaurants', description: 'Tap the heart on places you love.', coins: 10, goal: 3, metric: 'favourites' },
    { id: 'three-spots', title: 'Order from 3 different restaurants', description: 'Spread the love around campus.', coins: 20, goal: 3, metric: 'restaurants' },
  ],
  maxLedgerEntries: 100,
});

/** Sample students for the weekly leaderboard (fictional). */
export const SAMPLE_LEADERBOARD = Object.freeze([
  { name: 'Amina B.', coins: 212 }, { name: 'Tunde O.', coins: 188 }, { name: 'Chioma E.', coins: 171 },
  { name: 'Ibrahim S.', coins: 143 }, { name: 'Funke A.', coins: 126 }, { name: 'David N.', coins: 98 },
  { name: 'Zainab L.', coins: 74 }, { name: 'Emeka K.', coins: 52 }, { name: 'Halima M.', coins: 31 },
]);
