// Tide cycle + pirate loot: two counted systems that run every battle.
// The tide turns on a fixed 3-turn cycle — LOW, RISING, then HIGH TIDE,
// when the Reef Archer's bow reaches 1 tile farther (range 2-4). Every
// defeated pirate drops gold into the campaign purse, by class, and the
// objective counter tracks defeated / total pirates on the island.

export const TIDE_NAMES = ['LOW TIDE', 'RISING TIDE', 'HIGH TIDE'];

// Turn 1 LOW, 2 RISING, 3 HIGH, 4 LOW ... so HIGH lands on turns 3, 6, 9.
export function tideForTurn(turn) {
  const index = (((turn || 1) - 1) % 3 + 3) % 3;
  return {
    index,
    name: TIDE_NAMES[index],
    high: index === 2,
    turnsToHigh: (2 - index + 3) % 3,
  };
}

// Only the Reef Archer rides the tide: +1 maximum range on HIGH TIDE.
export function tideRangeBonus(state, unit) {
  return unit && unit.kind === 'archer' && tideForTurn(state.turn).high ? 1 : 0;
}

// Gold each pirate class drops when defeated.
export const LOOT_GOLD = { raider: 15, pistolier: 20, crab: 40, captain: 60 };

export function lootFor(unit) {
  return (unit && LOOT_GOLD[unit.kind]) || 0;
}

// Total loot an island's pirate roster can drop (roster preview number).
export function lootForRoster(enemyDefs) {
  return enemyDefs.reduce((sum, e) => sum + (LOOT_GOLD[e.kind] || 0), 0);
}

// Pay a defeated pirate's loot into the purse exactly once, however the
// killing blow landed (attack, counterattack or Surge into deep water).
// Returns the gold paid (0 if this pirate already paid out).
export function awardLoot(state, unit) {
  if (!unit || unit.side !== 'pirate' || unit.lootAwarded) return 0;
  unit.lootAwarded = true;
  const gold = lootFor(unit);
  state.gold = (state.gold || 0) + gold;
  if (state.stats) state.stats.loot = (state.stats.loot || 0) + gold;
  return gold;
}

// Objective progress: pirates defeated out of the island's full roster.
export function objectiveProgress(state) {
  const total = state.enemyTotal
    || state.units.filter((u) => u.side === 'pirate').length;
  const defeated = Math.min(total, (state.stats && state.stats.defeated) || 0);
  return { defeated, total, pct: total ? Math.round((defeated / total) * 100) : 0 };
}
