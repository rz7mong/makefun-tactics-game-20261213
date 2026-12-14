// Banner Charge: the wardens' shared rally meter. Flank hits, ability
// hits and kills fill it; at 100% the active warden can RALLY, healing
// every living warden and shaking off PINNED and SUNK.
import { livingUnits } from './gridBoard.js';

export const BANNER_MAX = 100;
export const BANNER_GAIN = { flank: 25, ability: 25, kill: 50 };
export const RALLY_HEAL = 4;

// Add charge from one heroic moment. Returns true only on the gain that
// fills the meter, so the game can announce "BANNER FULL" exactly once.
export function gainBannerCharge(state, amount) {
  if (!amount || state.bannerCharge >= BANNER_MAX) return false;
  state.bannerCharge = Math.min(BANNER_MAX, (state.bannerCharge || 0) + amount);
  return state.bannerCharge >= BANNER_MAX;
}

export function bannerChargeReady(state) {
  return (state.bannerCharge || 0) >= BANNER_MAX;
}

// Spend the full meter: every living warden heals RALLY_HEAL and clears
// PINNED / SUNK. Returns label events for the renderer to float.
export function rallyWardens(state) {
  const events = [];
  if (!bannerChargeReady(state)) return events;
  state.bannerCharge = 0;
  for (const hero of livingUnits(state.units, 'hero')) {
    const healed = Math.min(RALLY_HEAL, hero.maxHp - hero.hp);
    hero.hp += healed;
    const cleansed = hero.pinned || hero.sunk;
    hero.pinned = false;
    hero.sunk = false;
    events.push({
      type: 'label',
      unit: hero,
      label: healed > 0 ? 'RALLY +' + healed + ' HP' : (cleansed ? 'RALLY — CLEAR!' : 'RALLY!'),
    });
  }
  return events;
}
