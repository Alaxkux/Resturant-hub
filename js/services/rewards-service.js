/**
 * Rewards: coins earned from sample ads, daily check-ins, milestones and orders; redeemed for discounts.
 * State is stored per user in localStorage. In a real product this lives on a server, because
 * browser storage can be edited by anyone.
 */
import { STORAGE_KEYS, readJSON, writeJSON } from './storage-service.js';
import { REWARDS, SAMPLE_LEADERBOARD } from '../data/rewards-config.js';
import { uid } from '../utils/helpers.js';

const isRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const whole = (value) => (Number.isFinite(value) && value > 0 ? Math.floor(value) : 0);

export function dayKey(now = Date.now()) {
  const date = new Date(now);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function normalise(raw) {
  const state = { balance: 0, lifetime: 0, ledger: [], checkIn: { last: '', streak: 0 }, ads: { day: '', count: 0, lastAt: 0 }, claimed: [] };
  if (!isRecord(raw)) return state;
  state.balance = whole(raw.balance);
  state.lifetime = whole(raw.lifetime);
  if (Array.isArray(raw.ledger)) {
    state.ledger = raw.ledger.filter((entry) => entry && typeof entry.id === 'string' && Number.isFinite(entry.delta) && typeof entry.createdAt === 'string').slice(0, REWARDS.maxLedgerEntries);
  }
  if (isRecord(raw.checkIn)) state.checkIn = { last: String(raw.checkIn.last ?? ''), streak: whole(raw.checkIn.streak) };
  if (isRecord(raw.ads)) state.ads = { day: String(raw.ads.day ?? ''), count: whole(raw.ads.count), lastAt: whole(raw.ads.lastAt) };
  if (Array.isArray(raw.claimed)) state.claimed = raw.claimed.filter((id) => typeof id === 'string');
  return state;
}

const readAll = () => readJSON(STORAGE_KEYS.rewards, {}, isRecord);
export const getState = (userId) => normalise(readAll()[userId]);
const commit = (userId, state) => writeJSON(STORAGE_KEYS.rewards, { ...readAll(), [userId]: state });

export function getLevelInfo(lifetime) {
  const levels = REWARDS.levels;
  let index = 0;
  levels.forEach((level, i) => { if (lifetime >= level.min) index = i; });
  const current = levels[index];
  const next = levels[index + 1] ?? null;
  const span = next ? next.min - current.min : 1;
  return { current, next, progress: next ? Math.min(1, (lifetime - current.min) / span) : 1, toNext: next ? next.min - lifetime : 0 };
}

export function getSummary(userId) {
  const state = getState(userId);
  return { balance: state.balance, lifetime: state.lifetime, worth: state.balance * REWARDS.coinValue, ...getLevelInfo(state.lifetime) };
}

/** Applies one ledger entry to an in-memory state. `counts: false` keeps it out of lifetime progress (refunds). */
function applyEntry(state, { type, label, delta, ref = '', counts = true }, now) {
  if (delta < 0 && state.balance + delta < 0) return false;
  state.balance += delta;
  if (delta > 0 && counts) state.lifetime += delta;
  state.ledger = [{ id: uid('coin'), type, label, delta, ref, counts, createdAt: new Date(now).toISOString() }, ...state.ledger].slice(0, REWARDS.maxLedgerEntries);
  return true;
}

function finish(userId, state, levelBefore) {
  if (!commit(userId, state)) return { ok: false, reason: 'storage' };
  const after = getLevelInfo(state.lifetime).current;
  return { ok: true, balance: state.balance, levelUp: after.id > levelBefore ? after : null };
}

export function addEntry(userId, entry, now = Date.now()) {
  const state = getState(userId);
  const levelBefore = getLevelInfo(state.lifetime).current.id;
  if (!applyEntry(state, entry, now)) return { ok: false, reason: 'insufficient' };
  return finish(userId, state, levelBefore);
}

// ---------- Watch & earn ----------
export function getAdStatus(userId, now = Date.now()) {
  const state = getState(userId);
  const watched = state.ads.day === dayKey(now) ? state.ads.count : 0;
  const cooldownLeft = Math.max(0, Math.ceil((state.ads.lastAt + REWARDS.ad.cooldownSeconds * 1000 - now) / 1000));
  const remaining = Math.max(0, REWARDS.ad.dailyLimit - watched);
  return { watched, limit: REWARDS.ad.dailyLimit, remaining, cooldownLeft, canWatch: remaining > 0 && cooldownLeft === 0, totalWatched: state.ledger.filter((entry) => entry.type === 'ad').length };
}

/** Grants the ad reward if the daily limit and cooldown allow it. Call only after the ad has played to the end. */
export function claimAdReward(userId, adId, now = Date.now()) {
  const status = getAdStatus(userId, now);
  if (!status.canWatch) return { ok: false, reason: status.remaining <= 0 ? 'limit' : 'cooldown' };
  const state = getState(userId);
  const levelBefore = getLevelInfo(state.lifetime).current.id;
  state.ads = { day: dayKey(now), count: status.watched + 1, lastAt: now };
  applyEntry(state, { type: 'ad', label: 'Watched a sponsor ad', delta: REWARDS.ad.coins, ref: adId }, now);
  return { ...finish(userId, state, levelBefore), coins: REWARDS.ad.coins };
}

// ---------- Daily check-in ----------
export function getCheckInStatus(userId, now = Date.now()) {
  const { checkIn } = getState(userId);
  const today = dayKey(now);
  const yesterday = dayKey(now - 86400000);
  const doneToday = checkIn.last === today;
  const nextStreak = doneToday ? checkIn.streak : checkIn.last === yesterday ? checkIn.streak + 1 : 1;
  return { doneToday, streak: doneToday || checkIn.last === yesterday ? checkIn.streak : 0, nextStreak, reward: REWARDS.checkIn.base + Math.min(nextStreak - 1, REWARDS.checkIn.streakBonusMax) };
}

export function checkIn(userId, now = Date.now()) {
  const status = getCheckInStatus(userId, now);
  if (status.doneToday) return { ok: false, reason: 'done' };
  const state = getState(userId);
  const levelBefore = getLevelInfo(state.lifetime).current.id;
  state.checkIn = { last: dayKey(now), streak: status.nextStreak };
  applyEntry(state, { type: 'checkin', label: `Daily check-in (day ${status.nextStreak})`, delta: status.reward }, now);
  return { ...finish(userId, state, levelBefore), coins: status.reward, streak: status.nextStreak };
}

// ---------- Milestones ----------
/** `metrics` = { orders, favourites, restaurants } measured by the caller. */
export function getChallenges(userId, metrics) {
  const { claimed } = getState(userId);
  return REWARDS.challenges.map((challenge) => {
    const progress = Math.min(challenge.goal, whole(metrics[challenge.metric]));
    return { ...challenge, progress, complete: progress >= challenge.goal, claimed: claimed.includes(challenge.id) };
  });
}

export function claimChallenge(userId, challengeId, metrics, now = Date.now()) {
  const challenge = getChallenges(userId, metrics).find((item) => item.id === challengeId);
  if (!challenge) return { ok: false, reason: 'unknown' };
  if (challenge.claimed) return { ok: false, reason: 'claimed' };
  if (!challenge.complete) return { ok: false, reason: 'incomplete' };
  const state = getState(userId);
  const levelBefore = getLevelInfo(state.lifetime).current.id;
  state.claimed = [...state.claimed, challengeId];
  applyEntry(state, { type: 'milestone', label: challenge.title, delta: challenge.coins, ref: challengeId }, now);
  return { ...finish(userId, state, levelBefore), coins: challenge.coins };
}

// ---------- Orders ----------
export function estimateOrderCoins(userId, paidSubtotal) {
  const bonus = getLevelInfo(getState(userId).lifetime).current.orderBonus;
  return Math.floor((Math.max(0, paidSubtotal) / REWARDS.orderEarnPerNaira) * (1 + bonus));
}

/**
 * How many coins can be used on an order, and what that is worth.
 * Rules: whole steps, at least minRedeem, no more than the balance, and the discount is capped
 * at a share of the food subtotal and a fixed amount. Delivery fees are never discounted.
 */
export function previewRedemption(userId, requestedCoins, itemsSubtotal) {
  const { balance } = getState(userId);
  const cap = Math.min(itemsSubtotal * REWARDS.maxDiscountShare, REWARDS.maxDiscountAmount);
  const step = REWARDS.redeemStep;
  const maxCoins = Math.floor(Math.min(balance, cap / REWARDS.coinValue) / step) * step;
  const asked = Math.floor(Math.max(0, Number(requestedCoins) || 0) / step) * step;
  const coins = asked >= REWARDS.minRedeem ? Math.min(asked, maxCoins) : 0;
  return { coins, discount: coins * REWARDS.coinValue, maxCoins, canRedeem: maxCoins >= REWARDS.minRedeem, balance };
}

/** Spends redeemed coins and credits order coins in one save. */
export function settleOrder(userId, { reference, redeemCoins, earnCoins }, now = Date.now()) {
  const state = getState(userId);
  const levelBefore = getLevelInfo(state.lifetime).current.id;
  if (redeemCoins > 0 && !applyEntry(state, { type: 'redeem', label: `Used on order ${reference}`, delta: -redeemCoins, ref: reference }, now)) return { ok: false, reason: 'insufficient' };
  if (earnCoins > 0) applyEntry(state, { type: 'order', label: `Order ${reference}`, delta: earnCoins, ref: reference }, now);
  return finish(userId, state, levelBefore);
}

/** Undoes an order's coins when it is cancelled: refunds redeemed coins and takes back earned ones. */
export function reverseOrder(userId, { reference, redeemCoins = 0, earnCoins = 0 }, now = Date.now()) {
  const state = getState(userId);
  const levelBefore = getLevelInfo(state.lifetime).current.id;
  const takeBack = Math.min(earnCoins, state.balance);
  if (takeBack > 0) {
    applyEntry(state, { type: 'reversal', label: `Order ${reference} cancelled`, delta: -takeBack, ref: reference }, now);
    state.lifetime = Math.max(0, state.lifetime - takeBack);
  }
  if (redeemCoins > 0) applyEntry(state, { type: 'refund', label: `Coins returned (order ${reference})`, delta: redeemCoins, ref: reference, counts: false }, now);
  return finish(userId, state, levelBefore);
}

// ---------- Leaderboard + history ----------
export function getLeaderboard(userId, userName, now = Date.now()) {
  const weekAgo = now - 7 * 86400000;
  const mine = getState(userId).ledger.filter((entry) => entry.delta > 0 && entry.counts !== false && Date.parse(entry.createdAt) >= weekAgo).reduce((sum, entry) => sum + entry.delta, 0);
  return [...SAMPLE_LEADERBOARD.map((row) => ({ ...row, you: false })), { name: userName, coins: mine, you: true }]
    .sort((a, b) => b.coins - a.coins || (a.you ? 1 : -1))
    .map((row, index) => ({ ...row, rank: index + 1 }));
}

export const getHistory = (userId) => getState(userId).ledger;
