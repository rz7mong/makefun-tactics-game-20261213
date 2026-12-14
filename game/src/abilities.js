// Signature abilities: Pin, Volley, Surge and Shield Wall, plus the
// Cannon Crab's splash. Each returns events for the renderer to play.
import { tileAt, unitAt, inBounds, manhattan } from './gridBoard.js';
import { isDeepWater } from './terrain.js';
import { resolveAttack } from './combat.js';
import { gainBannerCharge, BANNER_GAIN } from './bannerCharge.js';
import { awardLoot } from './tideLoot.js';

// Spearwarden: a hit pins the pirate in place for its next activation.
export function pinEnemy(state, attacker, defender, rng) {
  return resolveAttack(state, attacker, defender, {
    rng, ability: true,
    onHit: (target, events) => {
      if (target.hp > 0) {
        target.pinned = true;
        events.push({ type: 'label', unit: target, label: 'PINNED!' });
      }
    },
  });
}

// Reef Archer: the arcing volley ignores palm cover entirely.
export function volleyOverCover(state, attacker, defender, rng) {
  return resolveAttack(state, attacker, defender, { rng, ignoreCover: true, ability: true });
}

// Tidecaller: a wave shoves the pirate one tile directly away. Deep
// water deals 6 and leaves the pirate sunk, skipping its next turn.
export function surgePushIntoWater(state, attacker, defender, rng) {
  const events = resolveAttack(state, attacker, defender, { rng, ability: true });
  const hit = events.some((e) => e.type === 'hit');
  if (!hit || defender.hp <= 0) return events;
  const dx = Math.sign(defender.x - attacker.x);
  const dy = dx === 0 ? Math.sign(defender.y - attacker.y) : 0;
  const nx = defender.x + dx;
  const ny = defender.y + dy;
  if (!inBounds(nx, ny)) return events;
  const occupant = unitAt(state.units, nx, ny);
  if (occupant) return events;
  const from = { x: defender.x, y: defender.y };
  defender.x = nx;
  defender.y = ny;
  const tile = tileAt(state.grid, nx, ny);
  if (isDeepWater(tile)) {
    defender.hp = Math.max(0, defender.hp - 6);
    defender.sunk = true;
    if (attacker.side === 'hero') state.stats.dealt += 6;
    events.push({
      type: 'surge', unit: defender, from, label: 'PUSHED INTO DEEP WATER! -6',
    });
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
  } else {
    events.push({ type: 'surge', unit: defender, from, label: 'PUSHED!' });
  }
  return events;
}

// Bulwark: adjacent allies gain +4 DEF until the Bulwark acts again.
export function shieldWall(state, bulwark) {
  const events = [{ type: 'label', unit: bulwark, label: 'SHIELD WALL +4 DEF' }];
  for (const ally of state.units) {
    if (ally.side === bulwark.side && ally.hp > 0 && ally.id !== bulwark.id
      && manhattan(ally, bulwark) === 1) {
      ally.shield = 4;
      events.push({ type: 'label', unit: ally, label: '+4 DEF' });
    }
  }
  bulwark.shield = 4;
  if (gainBannerCharge(state, BANNER_GAIN.ability)) {
    events.push({ type: 'label', unit: bulwark, label: 'BANNER FULL — RALLY [R]!' });
  }
  return events;
}

// Cannon Crab: the shell splashes 3 damage onto heroes beside the target.
export function crabSplash(state, crab, target, events) {
  for (const hero of state.units) {
    if (hero.side === 'hero' && hero.hp > 0 && hero.id !== target.id
      && manhattan(hero, target) === 1) {
      hero.hp = Math.max(0, hero.hp - 3);
      events.push({ type: 'label', unit: hero, label: 'SPLASH -3' });
      if (hero.hp <= 0) events.push({ type: 'defeated', unit: hero, label: 'DEFEATED!' });
    }
  }
  return events;
}
