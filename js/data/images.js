/**
 * Central image library.
 * Each key maps to either an Unsplash photo id or a local file path starting with "assets/".
 * To use your own photo, drop it in assets/images/food/ and set the value to e.g. 'assets/images/food/jollof.jpg'.
 * Every <img> has an automatic fallback, so a dead link never breaks the layout.
 */
import { resolvePath } from '../utils/paths.js';

const UNSPLASH_BASE = 'https://images.unsplash.com/';

export const IMAGE_LIBRARY = Object.freeze({
  hero: 'photo-1546069901-ba9599a7e63c',
  dining: 'photo-1414235077428-338989a2e8c0',
  plate: 'photo-1504674900247-0877df9cc836',
  jollof: 'photo-1603133872878-684f208fb84b',
  'fried-rice': 'photo-1512058564366-18510be2db19',
  stew: 'photo-1547592180-85f173990554',
  soup: 'photo-1547592166-23ac45744acd',
  soup2: 'photo-1476718406336-bb5a9690ee2a',
  plantain: 'photo-1528751014936-863e6e7a319c',
  chicken: 'photo-1598103442097-8b74394b95c6',
  grill: 'photo-1555939594-58d7cb561ad1',
  bbq: 'photo-1529193591184-b1d58069ecdd',
  skewers: 'photo-1603360946369-dc9bb6258143',
  wings: 'photo-1527477396000-e27163b481c2',
  steak: 'photo-1544025162-d76694265947',
  seafood: 'photo-1559847844-5315695dadae',
  curry: 'photo-1565557623262-b51c2513a641',
  noodles: 'photo-1569718212165-3a8278d5f624',
  burger: 'photo-1568901346375-23c9450c58cd',
  burger2: 'photo-1550547660-d9450f859349',
  fries: 'photo-1573080496219-bb080dd4f877',
  pizza: 'photo-1513104890138-7c749659a591',
  pizza2: 'photo-1565299624946-b28f40a0ae38',
  pasta: 'photo-1621996346565-e3dbc646d9a9',
  wrap: 'photo-1626700051175-6818013e1d4f',
  shawarma: 'photo-1529006557810-274b9b2fc783',
  sandwich: 'photo-1528735602780-2552fd46c7af',
  smoothie: 'photo-1505252585461-04db1eb84625',
  juice: 'photo-1600271886742-f049cd451bba',
  lemonade: 'photo-1621263764928-df1444c5e859',
  cocktail: 'photo-1544145945-f90425340c7e',
  tea: 'photo-1556679343-c7306c1976bc',
  bread: 'photo-1509440159596-0249088772ff',
  pastry: 'photo-1555507036-ab1f4038808a',
  pie: 'photo-1608198093002-ad4e005484ec',
  donut: 'photo-1551024601-bec78aea704b',
  cake: 'photo-1578985545062-69928b1d9587',
  cupcake: 'photo-1558961363-fa8fdf82db35',
  macarons: 'photo-1569864358642-9d1684040f43',
  chocolate: 'photo-1606313564200-e75d5e30476c',
  icecream: 'photo-1563805042-7684c019e1cb',
  waffle: 'photo-1562376552-0d160a2f238d',
  pancake: 'photo-1567620905732-2d1ec7ab7445',
  breakfast: 'photo-1525351484163-7529414344d8',
  eggs: 'photo-1482049016688-2d3e1b311543',
  toast: 'photo-1484723091739-30a097e8f929',
  brunch: 'photo-1493770348161-369560ae357d',
  berries: 'photo-1488477181946-6428a0291777',
  salad: 'photo-1540189549336-e6e99c3679fe',
});

/** Returns a sized image URL for a library key, or '' when the key is unknown. */
export function imageUrl(key, width = 800, height = 0) {
  const entry = IMAGE_LIBRARY[key];
  if (!entry) return '';
  if (entry.startsWith('assets/')) return resolvePath(entry);
  const crop = height ? `&h=${height}` : '';
  return `${UNSPLASH_BASE}${entry}?auto=format&fit=crop&w=${width}${crop}&q=75`;
}
