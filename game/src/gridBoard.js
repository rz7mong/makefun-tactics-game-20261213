// The 12x9 island grid: tiles, neighbours and distances every rule shares.
export const COLS = 12;
export const ROWS = 9;

export function makeGrid(mapDef) {
  const tiles = [];
  for (let y = 0; y < ROWS; y++) {
    const row = [];
    for (let x = 0; x < COLS; x++) row.push({ x, y, terrain: mapDef.rows[y][x] });
    tiles.push(row);
  }
  return tiles;
}

export function inBounds(x, y) {
  return x >= 0 && y >= 0 && x < COLS && y < ROWS;
}

export function tileAt(grid, x, y) {
  return inBounds(x, y) ? grid[y][x] : null;
}

export function neighborsOf(x, y) {
  return [
    { x: x + 1, y }, { x: x - 1, y }, { x, y: y + 1 }, { x, y: y - 1 },
  ].filter((p) => inBounds(p.x, p.y));
}

export function tileKey(x, y) {
  return x + ',' + y;
}

export function manhattan(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function unitAt(units, x, y) {
  return units.find((u) => u.hp > 0 && u.x === x && u.y === y) || null;
}

export function livingUnits(units, side) {
  return units.filter((u) => u.hp > 0 && (!side || u.side === side));
}
