// Pirate AI: hunt the weakest reachable warden, keep pistol distance,
// shelter in palms, shell clusters, and let the Captain rally first.
import { tileAt, manhattan, livingUnits } from './gridBoard.js';
import { terrainCoverBonus } from './terrain.js';
import { reachableTiles, canAttackFrom } from './moveRange.js';
import { forecastDamage } from './damageForecast.js';

export function pickWeakestTarget(state, pirate) {
  const heroes = livingUnits(state.units, 'hero');
  return heroes.slice().sort((a, b) =>
    (a.hp + manhattan(pirate, a) * 2) - (b.hp + manhattan(pirate, b) * 2))[0] || null;
}

// Prefer ending the move under palm cover when the shot is equal.
export function usePalmCover(state, tile) {
  const t = tileAt(state.grid, tile.x, tile.y);
  return t && terrainCoverBonus(t) > 0 ? 6 : 0;
}

function scoreAttack(state, pirate, from, target) {
  const ghost = { ...pirate, x: from.x, y: from.y };
  if (!canAttackFrom(state, ghost, from, target)) return -Infinity;
  const f = forecastDamage(state, ghost, target);
  let score = f.dmg * (f.hit / 100) * 10 - f.counter * 4;
  if (f.dmg >= target.hp) score += 60;
  score += (target.maxHp - target.hp) * 0.4;
  if (pirate.kind === 'crab') {
    const clustered = livingUnits(state.units, 'hero')
      .filter((h) => h.id !== target.id && manhattan(h, target) === 1).length;
    score += clustered * 18;
  }
  return score;
}

// Plan one pirate activation: where to walk and who to hit from there.
export function planEnemyTurn(state, pirate) {
  const heroes = livingUnits(state.units, 'hero');
  if (!heroes.length) return { path: [{ x: pirate.x, y: pirate.y }], target: null };
  const reach = reachableTiles(state, pirate);
  let best = null;

  for (const dest of reach.values()) {
    for (const target of heroes) {
      let score = scoreAttack(state, pirate, dest, target);
      if (score === -Infinity) continue;
      score += usePalmCover(state, dest);
      score -= dest.cost * 0.5;
      if (pirate.kind === 'pistolier') {
        score += manhattan(dest, target) === 2 ? 8 : 0;
      }
      if (!best || score > best.score) best = { score, dest, target };
    }
  }
  if (best) return { path: best.dest.path, dest: best.dest, target: best.target };

  // Nobody in range: advance on the weakest warden. The Captain hangs
  // back rallying until wounded, then joins the fight.
  const quarry = pickWeakestTarget(state, pirate);
  const holdsBack = pirate.kind === 'captain' && pirate.hp > pirate.maxHp / 2;
  let bestDest = null;
  for (const dest of reach.values()) {
    const d = manhattan(dest, quarry);
    let score = holdsBack ? -Math.abs(d - 4) * 4 : -d * 10;
    score += usePalmCover(state, dest) - dest.cost * 0.5;
    if (!bestDest || score > bestDest.score) bestDest = { score, dest };
  }
  return { path: bestDest.dest.path, dest: bestDest.dest, target: null };
}
