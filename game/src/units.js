// Unit classes: four coral wardens against purple pirates, each with a
// silhouette, a move/range profile and one signature ability.

let nextId = 1;

function baseUnit(kind, name, side, x, y, stats) {
  return {
    id: nextId++, kind, name, side, x, y,
    hp: stats.hp, maxHp: stats.hp, atk: stats.atk, def: stats.def,
    move: stats.move, rangeMin: stats.rangeMin, rangeMax: stats.rangeMax,
    speed: stats.speed, accuracy: stats.accuracy, ability: stats.ability,
    abilityName: stats.abilityName, acted: false, pinned: false, sunk: false,
    shield: 0, facing: side === 'hero' ? { x: 1, y: 0 } : { x: -1, y: 0 },
    drawX: x, drawY: y, lunge: 0, flash: 0,
  };
}

export function makeSpearwarden(x, y) {
  return baseUnit('spear', 'Spearwarden', 'hero', x, y, {
    hp: 30, atk: 13, def: 5, move: 5, rangeMin: 1, rangeMax: 1,
    speed: 7, accuracy: 90, ability: 'pin', abilityName: 'PIN',
  });
}

export function makeReefArcher(x, y) {
  return baseUnit('archer', 'Reef Archer', 'hero', x, y, {
    hp: 22, atk: 13, def: 3, move: 4, rangeMin: 2, rangeMax: 3,
    speed: 8, accuracy: 70, ability: 'volley', abilityName: 'VOLLEY',
  });
}

export function makeTidecaller(x, y) {
  return baseUnit('tide', 'Tidecaller', 'hero', x, y, {
    hp: 26, atk: 12, def: 4, move: 4, rangeMin: 1, rangeMax: 2,
    speed: 6, accuracy: 85, ability: 'surge', abilityName: 'SURGE',
  });
}

export function makeBulwark(x, y) {
  return baseUnit('bulwark', 'Bulwark', 'hero', x, y, {
    hp: 38, atk: 11, def: 8, move: 3, rangeMin: 1, rangeMax: 1,
    speed: 4, accuracy: 90, ability: 'shield', abilityName: 'SHIELD WALL',
  });
}

export function makePirateRaider(x, y) {
  return baseUnit('raider', 'Cutlass Raider', 'pirate', x, y, {
    hp: 18, atk: 10, def: 4, move: 5, rangeMin: 1, rangeMax: 1,
    speed: 7, accuracy: 85, ability: null, abilityName: '',
  });
}

export function makePistolier(x, y) {
  return baseUnit('pistolier', 'Pistolier', 'pirate', x, y, {
    hp: 18, atk: 11, def: 4, move: 4, rangeMin: 2, rangeMax: 2,
    speed: 6, accuracy: 80, ability: null, abilityName: '',
  });
}

export function makeCannonCrab(x, y) {
  return baseUnit('crab', 'Cannon Crab', 'pirate', x, y, {
    hp: 32, atk: 13, def: 7, move: 3, rangeMin: 2, rangeMax: 3,
    speed: 3, accuracy: 75, ability: 'splash', abilityName: 'SPLASH',
  });
}

export function makeCaptain(x, y) {
  return baseUnit('captain', 'Captain Morvain', 'pirate', x, y, {
    hp: 36, atk: 13, def: 6, move: 4, rangeMin: 1, rangeMax: 1,
    speed: 5, accuracy: 85, ability: 'rally', abilityName: 'RALLY +2',
  });
}

const PIRATE_MAKERS = {
  raider: makePirateRaider, pistolier: makePistolier,
  crab: makeCannonCrab, captain: makeCaptain,
};

export function makeHeroes(positions) {
  const makers = [makeSpearwarden, makeReefArcher, makeTidecaller, makeBulwark];
  return makers.map((make, i) => make(positions[i][0], positions[i][1]));
}

export function makePirates(enemyDefs) {
  return enemyDefs.map((e) => PIRATE_MAKERS[e.kind](e.x, e.y));
}

export const HERO_CARDS = [
  { kind: 'spear', name: 'SPEARWARDEN', move: 5, range: '1', hp: 30, ability: 'PIN', blurb: 'Pinned pirates cannot move next turn.' },
  { kind: 'archer', name: 'REEF ARCHER', move: 4, range: '2-3', hp: 22, ability: 'VOLLEY', blurb: 'Arcing shots ignore palm cover.' },
  { kind: 'tide', name: 'TIDECALLER', move: 4, range: '1-2', hp: 26, ability: 'SURGE', blurb: 'Push pirates 1 tile. Deep water hurts!' },
  { kind: 'bulwark', name: 'BULWARK', move: 3, range: '1', hp: 38, ability: 'SHIELD WALL', blurb: 'Adjacent allies gain +4 DEF.' },
];
