// Four named island maps. Terrain letters are defined in terrain.js.
// Heroes always deploy on the left; pirates hold the right-hand shore.

export const MAP_SANDBAR = {
  id: 'sandbar',
  name: 'Sandbar Skirmish',
  objective: 'DEFEAT ALL PIRATES',
  sunset: false,
  rows: [
    'ss........ss',
    's..g..p....s',
    '...g....p..s',
    '..p...gg....',
    '....p....g..',
    '..g.....p...',
    '....gg......',
    's..p....g..s',
    'ss........ss',
  ],
  heroes: [[1, 3], [1, 5], [2, 4], [2, 6]],
  enemies: [
    { kind: 'raider', x: 9, y: 2 }, { kind: 'raider', x: 10, y: 4 },
    { kind: 'raider', x: 9, y: 6 }, { kind: 'raider', x: 10, y: 7 },
  ],
};

export const MAP_TWIN_BRIDGES = {
  id: 'twin-bridges',
  name: 'Twin Bridges',
  objective: 'DEFEAT ALL PIRATES',
  sunset: false,
  rows: [
    '..g.www..p..',
    '.p..www....g',
    '...gcbb..p..',
    '..g.www.g...',
    '.p..www..h..',
    '....www..p..',
    '..g.bbb..g..',
    '.p..www....p',
    '...gwww..g..',
  ],
  heroes: [[2, 6], [1, 2], [1, 5], [3, 6]],
  enemies: [
    { kind: 'pistolier', x: 8, y: 2 }, { kind: 'raider', x: 9, y: 3 },
    { kind: 'raider', x: 8, y: 6 }, { kind: 'raider', x: 10, y: 5 },
  ],
};

export const MAP_PALM_FORT = {
  id: 'palm-fort',
  name: 'Palm Fort',
  objective: 'DEFEAT ALL PIRATES',
  sunset: false,
  rows: [
    's..g.p.p.p.s',
    '..p..p.p..ps',
    '.g..p..p.h..',
    '....pp.p....',
    '..p...p..p..',
    '.g..p..pp...',
    '....p...p.g.',
    '..p..g.p..p.',
    's...g.p...ss',
  ],
  heroes: [[1, 3], [1, 5], [2, 4], [2, 6]],
  enemies: [
    { kind: 'raider', x: 8, y: 2 }, { kind: 'raider', x: 10, y: 3 },
    { kind: 'pistolier', x: 9, y: 1 }, { kind: 'crab', x: 8, y: 5 },
    { kind: 'raider', x: 10, y: 6 }, { kind: 'pistolier', x: 10, y: 7 },
    { kind: 'raider', x: 7, y: 7 },
  ],
};

export const MAP_CAPTAINS_REEF = {
  id: 'captains-reef',
  name: "Captain's Reef",
  objective: 'DEFEAT CAPTAIN MORVAIN',
  sunset: true,
  rows: [
    '..g.ww...p..',
    '.p..ww.g....',
    '..c.ss...p..',
    '.g..ss..h...',
    '....sswww...',
    '..p.ss.ww.g.',
    '.g..ss...p..',
    '..c.ww..g...',
    '...gww....p.',
  ],
  heroes: [[2, 3], [1, 2], [2, 5], [3, 6]],
  enemies: [
    { kind: 'captain', x: 9, y: 3 }, { kind: 'crab', x: 7, y: 5 },
    { kind: 'raider', x: 8, y: 2 }, { kind: 'raider', x: 9, y: 6 },
    { kind: 'pistolier', x: 10, y: 4 }, { kind: 'pistolier', x: 10, y: 1 },
  ],
};

export const MAPS = [MAP_SANDBAR, MAP_TWIN_BRIDGES, MAP_PALM_FORT, MAP_CAPTAINS_REEF];
