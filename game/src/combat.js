// Attack resolution. Every miss carries its reason, so the floating
// label can always say why the shot went wide.
import { forecastDamage } from './damageForecast.js';
import { gainBannerCharge, BANNER_GAIN } from './bannerCharge.js';
import { awardLoot } from './tideLoot.js';

// Why a roll missed, in the words the player sees.
export function explainMiss(forecast, roll) {
  if (forecast.cover > 0 && roll < forecast.hit + forecast.cover) {
    return 'MISS — palm cover!';
  }
  if (forecast.defenderOnCliff) return 'MISS — high ground!';
  return 'MISS!';
}

// Resolve one attack (and any counterattack). Returns an event list the
// renderer turns into lunges, projectiles and floating numbers.
export function resolveAttack(state, attacker, defender, options) {
  const opts = options || {};
  const rng = opts.rng || Math.random;
  const forecast = forecastDamage(state, attacker, defender, opts);
  const events = [];
  attacker.facing = {
    x: Math.sign(defender.x - attacker.x) || attacker.facing.x,
    y: Math.sign(defender.y - attacker.y),
  };
  if (attacker.facing.y !== 0 && attacker.facing.x !== 0) attacker.facing.y = 0;

  const roll = Math.floor(rng() * 100);
  if (roll >= forecast.hit) {
    events.push({
      type: 'miss', attacker, defender,
      label: explainMiss(forecast, roll), forecast,
    });
  } else {
    const crit = Math.floor(rng() * 100) < forecast.crit;
    const dmg = crit ? forecast.critDmg : forecast.dmg;
    defender.hp = Math.max(0, defender.hp - dmg);
    if (attacker.side === 'hero') {
      state.stats.dealt += dmg;
      // Banner Charge: flank and ability hits each feed the rally meter.
      let gain = 0;
      if (forecast.flank > 0) gain += BANNER_GAIN.flank;
      if (opts.ability) gain += BANNER_GAIN.ability;
      if (gainBannerCharge(state, gain)) {
        events.push({ type: 'label', unit: attacker, label: 'BANNER FULL — RALLY [R]!' });
      }
    }
    events.push({
      type: 'hit', attacker, defender, dmg, crit,
      flank: forecast.flank > 0, forecast,
      label: (crit ? 'CRIT ' : '') + '-' + dmg,
    });
    if (opts.onHit) opts.onHit(defender, events);
    if (defender.hp <= 0) {
      events.push({ type: 'defeated', unit: defender, label: 'DEFEATED!' });
      if (defender.side === 'pirate') {
        state.stats.defeated += 1;
        const loot = awardLoot(state, defender);
        if (loot > 0) events.push({ type: 'label', unit: defender, label: 'LOOT +' + loot + ' GOLD' });
        if (attacker.side === 'hero'
          && gainBannerCharge(state, BANNER_GAIN.kill)) {
          events.push({ type: 'label', unit: attacker, label: 'BANNER FULL — RALLY [R]!' });
        }
      }
    }
  }

  // Counterattack: only a living defender in range answers back.
  if (defender.hp > 0 && forecast.counter > 0) {
    const counterRoll = Math.floor(rng() * 100);
    if (counterRoll < 80) {
      attacker.hp = Math.max(0, attacker.hp - forecast.counter);
      events.push({
        type: 'counter', attacker: defender, defender: attacker,
        dmg: forecast.counter, label: 'COUNTER -' + forecast.counter,
      });
      if (attacker.hp <= 0) {
        events.push({ type: 'defeated', unit: attacker, label: 'DEFEATED!' });
        if (attacker.side === 'pirate') {
          state.stats.defeated += 1;
          const loot = awardLoot(state, attacker);
          if (loot > 0) events.push({ type: 'label', unit: attacker, label: 'LOOT +' + loot + ' GOLD' });
          // A warden's counterattack kill feeds the banner too.
          if (defender.side === 'hero'
            && gainBannerCharge(state, BANNER_GAIN.kill)) {
            events.push({ type: 'label', unit: defender, label: 'BANNER FULL — RALLY [R]!' });
          }
        }
      }
    } else {
      events.push({
        type: 'miss', attacker: defender, defender: attacker,
        label: 'COUNTER MISS!', forecast,
      });
    }
  }
  return events;
}
