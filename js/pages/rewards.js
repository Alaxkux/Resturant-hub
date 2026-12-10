import { createEl, qs, qsa } from '../utils/dom.js';
import { createIcon } from '../utils/icons.js';
import { pageUrl } from '../utils/paths.js';
import { formatDateTime, formatNaira } from '../utils/formatters.js';
import { countUp, play } from '../utils/motion.js';
import { REWARDS } from '../data/rewards-config.js';
import { STORAGE_EVENT } from '../services/storage-service.js';
import { getOrdersForUser } from '../services/order-service.js';
import { getNextAd } from '../services/ads-service.js';
import {
  checkIn, claimAdReward, claimChallenge, getAdStatus, getChallenges, getCheckInStatus,
  getHistory, getLeaderboard, getSummary,
} from '../services/rewards-service.js';
import { requireLogin } from '../features/navigation.js';
import { getFavouriteIds } from '../features/favourites.js';
import { addNotification } from '../features/notifications.js';
import { openAdPlayer } from '../../components/ad-player/ad-player.js';
import { showToast } from '../../components/toast/toast.js';

const TABS = [{ id: 'earn', label: 'Earn' }, { id: 'leaderboard', label: 'Leaderboard' }, { id: 'history', label: 'History' }, { id: 'help', label: 'Help' }];
const FILTERS = [{ id: 'all', label: 'All activity' }, { id: 'watch', label: 'Watch and earn' }, { id: 'daily', label: 'Daily' }, { id: 'milestone', label: 'Milestones' }];
const coins = (n) => `${n} ${n === 1 ? 'coin' : 'coins'}`;
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

const FAQ = [
  ['How do I earn coins?', `Watch a sample ad (${coins(REWARDS.ad.coins)}, up to ${REWARDS.ad.dailyLimit} a day), check in daily (${coins(REWARDS.checkIn.base)} plus a streak bonus), finish milestones, and earn about 1 coin for every ${formatNaira(REWARDS.orderEarnPerNaira)} you spend on food. Higher levels earn more per order.`],
  ['What are coins worth?', `Each coin takes ${formatNaira(REWARDS.coinValue)} off your food total at checkout. The smallest redemption is ${coins(REWARDS.minRedeem)} (${formatNaira(REWARDS.minRedeem * REWARDS.coinValue)}).`],
  ['Is there a limit on discounts?', `Coins can cover up to ${Math.round(REWARDS.maxDiscountShare * 100)}% of the food subtotal and never more than ${formatNaira(REWARDS.maxDiscountAmount)} per order. Delivery fees are not discounted. Unused coins stay in your balance.`],
  ['Do coins expire?', 'Not in this demo. A live programme would publish its own expiry rules.'],
  ['What happens if I cancel an order?', 'Coins you used are returned, and coins that order earned are taken back.'],
  ['Are the ads real?', 'No. They are sample sponsors drawn for this demo, with no tracking and no real offers. The ad slot is built so a real ad network can replace it later.'],
  ['Is this secure?', 'Your coins are stored in this browser only, so this is a demonstration. A real rewards system must keep balances and verify ad views on a server.'],
];

export function init() {
  const user = requireLogin();
  const root = qs('[data-rewards-root]');
  if (!user || !root) return;

  let activeTab = 'earn';
  let activeFilter = 'all';
  let watchButton = null;
  let watchMeta = null;
  let firstHero = true;

  const el = {
    balance: createEl('p', { className: 'rw-hero__balance', attrs: { 'aria-live': 'polite' } }),
    worth: createEl('p', { className: 'rw-hero__worth' }),
    badge: createEl('span', { className: 'rw-badge' }),
    bar: createEl('span', { className: 'rw-progress__fill' }),
    levelText: createEl('p', { className: 'rw-hero__leveltext' }),
    progress: createEl('div', { className: 'rw-progress', attrs: { role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-label': 'Progress to the next level' } }),
    today: createEl('section', { className: 'rw-card' }),
    redeem: createEl('section', { className: 'rw-card' }),
    earn: createEl('div', { className: 'earn-grid' }),
    filters: createEl('div', { className: 'chips rw-filters', attrs: { role: 'group', 'aria-label': 'Filter activities' } }),
    leaderboard: createEl('div', {}),
    history: createEl('div', {}),
  };
  el.progress.append(el.bar);

  // ---------- hero ----------
  const watchNow = createEl('button', { className: 'btn btn--primary', attrs: { type: 'button' } }, [createIcon('tv', 18), createEl('span', { text: 'Watch and earn' })]);
  const checkout = createEl('a', { className: 'btn rw-btn-light', text: 'Use at checkout', attrs: { href: pageUrl('cart') } });
  const hero = createEl('section', { className: 'rw-hero', attrs: { 'aria-label': 'Your coin balance' } }, [
    createEl('div', { className: 'rw-hero__main' }, [
      createEl('span', { className: 'rw-hero__coin', attrs: { 'aria-hidden': 'true' } }, [createIcon('coin', 44)]),
      createEl('div', {}, [createEl('p', { className: 'rw-hero__label', text: 'Your coins' }), el.balance, el.worth]),
    ]),
    createEl('div', { className: 'rw-hero__level' }, [el.badge, el.progress, el.levelText]),
    createEl('div', { className: 'rw-hero__actions' }, [watchNow, checkout]),
  ]);

  // ---------- tabs ----------
  const panels = {};
  const tabButtons = {};
  const tablist = createEl('div', { className: 'rw-tabs', attrs: { role: 'tablist', 'aria-label': 'Rewards sections' } });
  TABS.forEach((tab) => {
    const button = createEl('button', { className: 'rw-tab', text: tab.label, attrs: { type: 'button', role: 'tab', id: `rw-tab-${tab.id}`, 'aria-controls': `rw-panel-${tab.id}`, 'aria-selected': 'false', tabindex: '-1' } });
    tabButtons[tab.id] = button;
    tablist.append(button);
    panels[tab.id] = createEl('div', { className: 'rw-panel', attrs: { role: 'tabpanel', id: `rw-panel-${tab.id}`, 'aria-labelledby': `rw-tab-${tab.id}`, hidden: true, tabindex: '0' } });
  });
  panels.earn.append(createEl('h2', { className: 'visually-hidden', text: 'Earning activities' }), el.filters, el.earn);
  panels.leaderboard.append(el.leaderboard);
  panels.history.append(el.history);
  panels.help.append(createEl('div', { className: 'rw-faq' }, FAQ.map(([question, answer]) => createEl('details', { className: 'rw-faq__item' }, [createEl('summary', { text: question }), createEl('p', { text: answer })]))));

  function selectTab(id, focus = false) {
    activeTab = id;
    TABS.forEach((tab) => {
      const on = tab.id === id;
      tabButtons[tab.id].setAttribute('aria-selected', String(on));
      tabButtons[tab.id].tabIndex = on ? 0 : -1;
      panels[tab.id].hidden = !on;
    });
    if (focus) tabButtons[id].focus();
    play(panels[id], { opacity: [0, 1], y: [10, 0] }, { duration: 0.25 });
  }
  tablist.addEventListener('click', (event) => { const tab = event.target.closest('[role="tab"]'); if (tab) selectTab(tab.id.replace('rw-tab-', '')); });
  tablist.addEventListener('keydown', (event) => {
    const index = TABS.findIndex((tab) => tab.id === activeTab);
    const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (move) { event.preventDefault(); selectTab(TABS[(index + move + TABS.length) % TABS.length].id, true); }
    if (event.key === 'Home') { event.preventDefault(); selectTab(TABS[0].id, true); }
    if (event.key === 'End') { event.preventDefault(); selectTab(TABS.at(-1).id, true); }
  });

  root.replaceChildren(hero, createEl('div', { className: 'rw-layout' }, [
    createEl('div', { className: 'rw-main' }, [tablist, ...Object.values(panels)]),
    createEl('aside', { className: 'rw-side', attrs: { 'aria-label': 'Today and redeeming' } }, [el.today, el.redeem]),
  ]));

  // ---------- rendering ----------
  function metrics() {
    const orders = getOrdersForUser(user.id).filter((order) => !order.cancelledAt);
    return { orders: orders.length, favourites: getFavouriteIds().length, restaurants: new Set(orders.flatMap((order) => order.groups.map((group) => group.restaurantId))).size };
  }

  function renderHero() {
    const summary = getSummary(user.id);
    if (firstHero) countUp(el.balance, summary.balance, { format: (n) => n.toLocaleString('en-US') });
    else if (el.balance.textContent !== summary.balance.toLocaleString('en-US')) { el.balance.textContent = summary.balance.toLocaleString('en-US'); play(el.balance, { scale: [1.15, 1] }, { duration: 0.35 }); }
    firstHero = false;
    el.worth.textContent = `Worth ${formatNaira(summary.worth)} off your food`;
    el.badge.textContent = `Level ${summary.current.id} · ${summary.current.name}`;
    el.bar.style.transform = `scaleX(${summary.progress})`;
    el.progress.setAttribute('aria-valuenow', String(Math.round(summary.progress * 100)));
    el.levelText.textContent = summary.next ? `${coins(summary.toNext)} to Level ${summary.next.id} (${summary.next.name}). ${summary.lifetime}/${summary.next.min}` : 'Top level reached. Thank you for being a legend!';
  }

  function renderAside() {
    const ads = getAdStatus(user.id);
    const streak = getCheckInStatus(user.id);
    el.today.replaceChildren(
      createEl('h2', { className: 'rw-card__title', text: 'Today' }),
      createEl('p', { className: 'rw-card__line', text: `Ads watched: ${ads.watched} of ${ads.limit}` }),
      createEl('div', { className: 'rw-dots', attrs: { 'aria-hidden': 'true' } }, Array.from({ length: ads.limit }, (_, i) => createEl('span', { className: i < ads.watched ? 'is-on' : '' }))),
      createEl('p', { className: 'rw-card__line', text: streak.doneToday ? `Checked in. ${streak.streak}-day streak.` : streak.streak ? `Check in to extend your ${streak.streak}-day streak.` : 'Check in to start a streak.' }),
    );
    el.redeem.replaceChildren(
      createEl('h2', { className: 'rw-card__title', text: 'Using your coins' }),
      createEl('ul', { className: 'rw-rules' }, [
        `1 coin = ${formatNaira(REWARDS.coinValue)} off your food`,
        `From ${coins(REWARDS.minRedeem)} per order`,
        `Up to ${Math.round(REWARDS.maxDiscountShare * 100)}% of food, max ${formatNaira(REWARDS.maxDiscountAmount)}`,
        'Choose them at checkout',
      ].map((text) => createEl('li', { text }))),
    );
  }

  function activityCard({ kind, icon, title, text, reward, meta, button }) {
    return createEl('article', { className: 'earn', attrs: { 'data-kind': kind } }, [
      createEl('span', { className: 'earn__icon', attrs: { 'aria-hidden': 'true' } }, [createIcon(icon, 22)]),
      createEl('div', { className: 'earn__body' }, [createEl('h3', { text: title }), createEl('p', { text })]),
      createEl('p', { className: 'earn__reward', text: reward }),
      meta,
      button,
    ].filter(Boolean));
  }

  function renderEarn() {
    const ads = getAdStatus(user.id);
    const streak = getCheckInStatus(user.id);
    const stats = metrics();

    watchMeta = createEl('p', { className: 'earn__meta' });
    watchButton = createEl('button', { className: 'btn btn--primary btn--block', attrs: { type: 'button', 'data-watch': '' } });
    const checkButton = createEl('button', { className: 'btn btn--block', attrs: { type: 'button', 'data-checkin': '' }, text: streak.doneToday ? 'Done for today' : `Check in (+${streak.reward})` });
    checkButton.classList.add(streak.doneToday ? 'btn--ghost' : 'btn--primary');
    checkButton.disabled = streak.doneToday;

    const cards = [
      activityCard({ kind: 'watch', icon: 'tv', title: 'Watch a sample ad', text: `About ${REWARDS.ad.seconds} seconds. No skipping.`, reward: `+${coins(REWARDS.ad.coins)}`, meta: watchMeta, button: watchButton }),
      activityCard({ kind: 'daily', icon: 'calendar', title: 'Daily check-in', text: 'Come back every day to grow your streak bonus.', reward: `+${coins(streak.reward)}`, meta: createEl('p', { className: 'earn__meta', text: streak.doneToday ? `${streak.streak}-day streak` : streak.streak ? `Streak: ${streak.streak} days` : 'Start your streak today' }), button: checkButton }),
      activityCard({ kind: 'daily', icon: 'bag', title: 'Order and earn', text: `About 1 coin for every ${formatNaira(REWARDS.orderEarnPerNaira)} of food, plus your level bonus.`, reward: 'Every order', button: createEl('a', { className: 'btn btn--ghost btn--block', text: 'Order now', attrs: { href: pageUrl('home') + '#discover' } }) }),
      ...getChallenges(user.id, stats).map((challenge) => {
        const claimButton = createEl('button', { className: `btn btn--block ${challenge.complete && !challenge.claimed ? 'btn--primary' : 'btn--ghost'}`, attrs: { type: 'button', 'data-claim': challenge.id }, text: challenge.claimed ? 'Claimed' : challenge.complete ? `Claim +${challenge.coins}` : 'In progress' });
        claimButton.disabled = challenge.claimed || !challenge.complete;
        const bar = createEl('span', { className: 'rw-progress__fill' });
        bar.style.transform = `scaleX(${challenge.progress / challenge.goal})`;
        return activityCard({ kind: 'milestone', icon: 'trophy', title: challenge.title, text: challenge.description, reward: `+${coins(challenge.coins)}`, meta: createEl('div', { className: 'earn__meta' }, [createEl('div', { className: 'rw-progress rw-progress--sm' }, [bar]), createEl('p', { text: `${challenge.progress} of ${challenge.goal}` })]), button: claimButton });
      }),
    ];
    el.earn.replaceChildren(...cards);
    applyFilter();
    updateWatch(ads);
  }

  function updateWatch(ads = getAdStatus(user.id)) {
    if (!watchButton || !watchMeta) return;
    watchMeta.textContent = `${ads.watched} of ${ads.limit} watched today`;
    watchButton.disabled = !ads.canWatch;
    watchButton.textContent = ads.remaining <= 0 ? 'Back tomorrow' : ads.cooldownLeft > 0 ? `Next ad in ${clock(ads.cooldownLeft)}` : 'Watch now';
    watchNow.disabled = !ads.canWatch;
  }

  function applyFilter() {
    qsa('.chip', el.filters).forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.filter === activeFilter)));
    qsa('.earn', el.earn).forEach((card) => { card.hidden = activeFilter !== 'all' && card.dataset.kind !== activeFilter; });
  }

  function renderLeaderboard() {
    const rows = getLeaderboard(user.id, `${user.fullName.split(' ')[0]} (you)`);
    el.leaderboard.replaceChildren(
      createEl('p', { className: 'section-note', text: 'This week. Other students are sample data for this demo.' }),
      createEl('ol', { className: 'lb' }, rows.map((row) => createEl('li', { className: `lb__row${row.you ? ' is-you' : ''}`, attrs: row.you ? { 'aria-current': 'true' } : {} }, [
        createEl('span', { className: 'lb__rank', text: String(row.rank) }),
        createEl('span', { className: 'avatar', text: row.name.replace(' (you)', '').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase(), attrs: { 'aria-hidden': 'true' } }),
        createEl('span', { className: 'lb__name', text: row.name }),
        createEl('span', { className: 'lb__coins', text: coins(row.coins) }),
      ]))),
    );
  }

  function renderHistory() {
    const entries = getHistory(user.id);
    if (!entries.length) {
      el.history.replaceChildren(createEl('div', { className: 'empty-state' }, [createEl('h3', { className: 'empty-state__title', text: 'No coin activity yet' }), createEl('p', { text: 'Watch a sample ad or check in to earn your first coins.' })]));
      return;
    }
    el.history.replaceChildren(createEl('ul', { className: 'hist' }, entries.map((entry) => createEl('li', { className: 'hist__row' }, [
      createEl('span', { className: 'hist__text' }, [createEl('strong', { text: entry.label }), createEl('span', { text: formatDateTime(entry.createdAt) })]),
      createEl('span', { className: `hist__delta ${entry.delta > 0 ? 'is-plus' : 'is-minus'}`, text: `${entry.delta > 0 ? '+' : '−'}${Math.abs(entry.delta)}`, attrs: { 'aria-label': `${entry.delta > 0 ? 'Earned' : 'Spent'} ${coins(Math.abs(entry.delta))}` } }),
    ]))));
  }

  const renderAll = () => { renderHero(); renderAside(); renderEarn(); renderLeaderboard(); renderHistory(); };

  // ---------- actions ----------
  function reward(result, doneMessage) {
    if (!result.ok) {
      const reasons = { limit: `You have used all ${REWARDS.ad.dailyLimit} ads for today. Come back tomorrow!`, cooldown: 'Please wait a moment before the next ad.', done: 'You have already checked in today.', claimed: 'Already claimed.', incomplete: 'Finish the milestone first.', storage: 'Your browser blocked saving your coins.' };
      showToast(reasons[result.reason] ?? 'Something went wrong. Please try again.', { type: 'error' });
      return;
    }
    showToast(doneMessage, { type: 'success' });
    if (result.levelUp) {
      showToast(`Level up! You are now Level ${result.levelUp.id}: ${result.levelUp.name}.`, { type: 'success', duration: 6000 });
      addNotification({ title: `You reached Level ${result.levelUp.id}`, body: `${result.levelUp.name} members earn a ${Math.round(result.levelUp.orderBonus * 100)}% coin bonus on orders.` });
    }
  }

  function startAd() {
    const status = getAdStatus(user.id);
    if (!status.canWatch) { reward({ ok: false, reason: status.remaining <= 0 ? 'limit' : 'cooldown' }); return; }
    const ad = getNextAd(status.totalWatched);
    openAdPlayer({ ad, seconds: REWARDS.ad.seconds, coins: REWARDS.ad.coins, onComplete: () => reward(claimAdReward(user.id, ad.id), `+${coins(REWARDS.ad.coins)} added to your balance.`) });
  }

  watchNow.addEventListener('click', () => { selectTab('earn'); startAd(); });
  el.filters.append(...FILTERS.map((filter) => createEl('button', { className: 'chip', text: filter.label, attrs: { type: 'button', 'data-filter': filter.id, 'aria-pressed': 'false' } })));
  el.filters.addEventListener('click', (event) => { const chip = event.target.closest('[data-filter]'); if (chip) { activeFilter = chip.dataset.filter; applyFilter(); } });
  el.earn.addEventListener('click', (event) => {
    if (event.target.closest('[data-watch]')) { startAd(); return; }
    if (event.target.closest('[data-checkin]')) { const r = checkIn(user.id); reward(r, r.ok ? `Checked in! +${coins(r.coins)} (${r.streak}-day streak).` : ''); return; }
    const claim = event.target.closest('[data-claim]');
    if (claim) { const r = claimChallenge(user.id, claim.dataset.claim, metrics()); reward(r, r.ok ? `Milestone complete! +${coins(r.coins)}.` : ''); }
  });

  window.addEventListener(STORAGE_EVENT, renderAll);
  const tick = setInterval(() => { if (!document.hidden) updateWatch(); }, 1000);
  window.addEventListener('pagehide', () => clearInterval(tick));

  selectTab('earn');
  renderAll();
}
