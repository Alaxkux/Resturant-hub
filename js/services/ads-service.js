/**
 * Ad provider boundary. The rest of the app only calls getNextAd(); swap this one function
 * for a real rewarded-ad SDK later. A real provider must confirm "ad completed" on a SERVER
 * (server-side verification) before coins are granted, because anything in the browser can be faked.
 */
import { ADS } from '../data/ads.js';

export const AD_PROVIDER = 'sample';

/** `index` rotates through the sample ads so people do not see the same one twice in a row. */
export function getNextAd(index = 0) {
  return ADS[Math.abs(index) % ADS.length];
}
