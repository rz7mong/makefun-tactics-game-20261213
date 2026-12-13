// The forecast panel's numbers: exactly the values combat resolution uses.
import { tileAt, manhattan } from './gridBoard.js';
import { terrainCoverBonus, terrainDefense, isCliff } from './terrain.js';

// Captain Morvain rallies pirates near him for +2 ATK.
export function captainBuff(state, unit) {
  if (unit.side !== 'pirate' || unit.kind === 'captain') return 0;
  const captain = state.units.find((u) => u.kind === 'captain' && u.hp > 0);
  return captain && manhattan(unit, captain) <= 2 ? 2 : 0;
}

export function effectiveAttack(state, unit) {
  return unit.atk + captainBuff(state, unit);
}

export function effectiveDefense(state, unit) {
  const tile = tileAt(state.grid, unit.x, unit.y);
  return unit.def + (tile ? terrainDefense(tile) : 0) + (unit.shield || 0);
}

// Attacking a unit from behind its facing, at arm's length, is a flank.
export function flankBonus(attacker, defender) {
  if (manhattan(attacker, defender) !== 1) return 0;
  const dx = attacker.x - defender.x;
  const dy = attacker.y - defender.y;
  const dot = dx * defender.facing.x + dy * defender.facing.y;
  return dot < 0 ? 3 : 0;
}

export function hitChanceWithCover(state, attacker, defender, options) {
  const opts = options || {};
  const defTile = tileAt(state.grid, defender.x, defender.y);
  const atkTile = tileAt(state.grid, attacker.x, attacker.y);
  let hit = attacker.accuracy;
  const cover = opts.ignoreCover ? 0 : terrainCoverBonus(defTile);
  hit -= cover;
  const highGround = atkTile && isCliff(atkTile) ? 15 : 0;
  hit += highGround;
  const flank = flankBonus(attacker, defender) > 0 ? 10 : 0;
  hit += flank;
  return {
    hit: Math.max(5, Math.min(100, hit)),
    cover, highGround, flank,
    defenderOnCliff: !!(defTile && isCliff(defTile)),
  };
}

export function counterDamage(state, defender, attacker) {
  const d = manhattan(defender, attacker);
  if (d < defender.rangeMin || d > defender.rangeMax) return 0;
  return Math.max(1, Math.ceil((effectiveAttack(state, defender)
    - effectiveDefense(state, attacker)) / 2));
}

// DMG / HIT / CRIT / COUNTER for one prospective attack.
export function forecastDamage(state, attacker, defender, options) {
  const opts = options || {};
  const flank = flankBonus(attacker, defender);
  const dmg = Math.max(1, effectiveAttack(state, attacker)
    - effectiveDefense(state, defender) + flank);
  const chance = hitChanceWithCover(state, attacker, defender, opts);
  return {
    dmg,
    hit: chance.hit,
    crit: 10,
    critDmg: Math.ceil(dmg * 1.5),
    counter: defender.hp > dmg ? counterDamage(state, defender, attacker) : 0,
    flank,
    cover: chance.cover,
    highGround: chance.highGround,
    defenderOnCliff: chance.defenderOnCliff,
  };
}
