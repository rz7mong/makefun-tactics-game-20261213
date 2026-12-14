// Move and attack ranges: Dijkstra over terrain costs for the blue field,
// Manhattan rings for the red attack field.
import { COLS, ROWS, neighborsOf, tileAt, tileKey, manhattan, unitAt } from './gridBoard.js';
import { moveCostOf, isPassable, isCliff } from './terrain.js';
import { tideRangeBonus } from './tideLoot.js';

// Every tile the unit can end its move on, with cost and the path taken.
export function reachableTiles(state, unit) {
  const budget = unit.pinned ? 0 : unit.move;
  const best = new Map();
  const start = { x: unit.x, y: unit.y, cost: 0, path: [{ x: unit.x, y: unit.y }] };
  best.set(tileKey(unit.x, unit.y), start);
  const frontier = [start];
  while (frontier.length) {
    frontier.sort((a, b) => a.cost - b.cost);
    const node = frontier.shift();
    if (node.cost > best.get(tileKey(node.x, node.y)).cost) continue;
    for (const n of neighborsOf(node.x, node.y)) {
      const tile = tileAt(state.grid, n.x, n.y);
      if (!isPassable(tile)) continue;
      const occupant = unitAt(state.units, n.x, n.y);
      if (occupant && occupant.id !== unit.id) continue;
      const cost = node.cost + moveCostOf(tile);
      if (cost > budget) continue;
      const key = tileKey(n.x, n.y);
      if (!best.has(key) || cost < best.get(key).cost) {
        const entry = { x: n.x, y: n.y, cost, path: node.path.concat([{ x: n.x, y: n.y }]) };
        best.set(key, entry);
        frontier.push(entry);
      }
    }
  }
  return best;
}

// Attack range from a tile; standing on a cliff extends maximum range by 1.
export function attackRangeTiles(state, unit, from) {
  const origin = from || unit;
  const tile = tileAt(state.grid, origin.x, origin.y);
  const maxRange = unit.rangeMax + (tile && isCliff(tile) ? 1 : 0)
    + tideRangeBonus(state, unit);
  const tiles = new Set();
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const d = manhattan(origin, { x, y });
      if (d >= unit.rangeMin && d <= maxRange) tiles.add(tileKey(x, y));
    }
  }
  return tiles;
}

export function maxRangeFrom(state, unit, from) {
  const tile = tileAt(state.grid, from.x, from.y);
  return unit.rangeMax + (tile && isCliff(tile) ? 1 : 0)
    + tideRangeBonus(state, unit);
}

export function canAttackFrom(state, unit, from, target) {
  const d = manhattan(from, target);
  return d >= unit.rangeMin && d <= maxRangeFrom(state, unit, from);
}

// Compute both overlay fields for the acting unit and store them on state.
export function showMoveAndRangeOverlay(state, unit) {
  state.moveTiles = reachableTiles(state, unit);
  state.attackTiles = attackRangeTiles(state, unit, unit);
  return state;
}
