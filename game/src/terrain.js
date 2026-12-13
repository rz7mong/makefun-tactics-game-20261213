// Terrain rules: palm cover, shallow shoals, deep water, cliffs, bridges, huts.
// Row letters: . sand  g grass  p palm  s shoal  w deep water  c cliff  b bridge  h hut
export const TERRAIN = {
  '.': { name: 'Sand', moveCost: 1, cover: 0, defense: 0 },
  g: { name: 'Grass', moveCost: 1, cover: 0, defense: 0 },
  p: { name: 'Palm cover', moveCost: 2, cover: 30, defense: 0 },
  s: { name: 'Shallows', moveCost: 2, cover: 0, defense: -2 },
  w: { name: 'Deep water', moveCost: 99, cover: 0, defense: 0 },
  c: { name: 'Cliff', moveCost: 2, cover: 0, defense: 1 },
  b: { name: 'Bridge', moveCost: 1, cover: 0, defense: 0 },
  h: { name: 'Hut', moveCost: 1, cover: 0, defense: 0 },
};

export function terrainOf(tile) {
  return TERRAIN[tile.terrain] || TERRAIN['.'];
}

export function moveCostOf(tile) {
  return terrainOf(tile).moveCost;
}

export function isDeepWater(tile) {
  return tile.terrain === 'w';
}

export function isPassable(tile) {
  return !isDeepWater(tile);
}

// Percent of hit chance a defender on this tile denies the attacker.
export function terrainCoverBonus(tile) {
  return terrainOf(tile).cover;
}

// Flat defense change for a unit standing on this tile (shoals hurt, cliffs help).
export function terrainDefense(tile) {
  return terrainOf(tile).defense;
}

export function isCliff(tile) {
  return tile.terrain === 'c';
}

export function isHut(tile) {
  return tile.terrain === 'h';
}
