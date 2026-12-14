// Deterministic screenshot staging: real game states posed for the four
// store shots (cover, roster, boss, victory). No image editing anywhere.
import { tileCenter } from './renderBoard.js';
import { showMoveAndRangeOverlay } from './moveRange.js';

function place(unit, x, y, hp) {
  unit.x = x;
  unit.y = y;
  unit.drawX = x;
  unit.drawY = y;
  if (hp !== undefined) unit.hp = hp;
  unit.acted = false;
  unit.pinned = false;
  unit.sunk = false;
  unit.shield = 0;
}

function byKind(state, kind, nth) {
  return state.units.filter((u) => u.kind === kind)[nth || 0];
}

function freeze(state) {
  state.frozen = true;
  state.timers = [];
  state.anim = null;
  state.time = 0;
}

// Shot 1: Palm Fort mid-battle — Reef Archer volleying the giant Cannon
// Crab, blue move field, red range field, forecast, full Banner Charge,
// PINNED and SHIELD badges, terrain tags, seven pirates on the right.
export function stageCoverShot(state, helpers) {
  helpers.startMap(2);
  const spear = byKind(state, 'spear');
  const archer = byKind(state, 'archer');
  const tide = byKind(state, 'tide');
  const bulwark = byKind(state, 'bulwark');
  const crab = byKind(state, 'crab');
  const raiders = state.units.filter((u) => u.kind === 'raider');
  const pistoliers = state.units.filter((u) => u.kind === 'pistolier');
  place(archer, 5, 3, 20);
  place(tide, 4, 4, 16);
  place(spear, 4, 6, 19);
  place(bulwark, 6, 7, 27);
  place(crab, 7, 4, 26);
  place(raiders[0], 8, 3, 14);
  place(pistoliers[0], 8, 1, 18);
  place(raiders[1], 10, 3, 11);
  place(raiders[2], 9, 5, 18);
  place(pistoliers[1], 10, 6, 16);
  place(raiders[3], 8, 7, 13);
  // Honest statuses: last round's Shield Wall still guards Spearwarden
  // and Bulwark; the lead raider was pinned and has not acted yet.
  spear.shield = 4;
  bulwark.shield = 4;
  raiders[0].pinned = true;
  spear.facing = { x: 1, y: 0 };
  bulwark.facing = { x: 1, y: 0 };
  state.turn = 6;
  state.bannerCharge = 100;
  state.gold = 45;
  state.enemyTotal = 7;
  state.stats = { dealt: 38, defeated: 0, loot: 0 };
  state.queue = [archer, raiders[0], spear, pistoliers[0], tide, raiders[1],
    bulwark, raiders[2], pistoliers[1], raiders[3], crab].map((u) => u.id);
  state.queueIndex = 0;
  state.currentId = archer.id;
  state.phase = 'move';
  state.cursor = { x: 7, y: 4 };
  showMoveAndRangeOverlay(state, archer);
  helpers.openForecast(archer, crab, 'volley');
  freeze(state);
}

// Shot 2: deployment roster for Palm Fort with its island preview.
export function stageRosterShot(state, helpers) {
  helpers.startMap(2);
  state.screen = 'roster';
  state.currentId = null;
  freeze(state);
}

// Shot 3: Captain's Reef at sunset — Surge has just shoved the Cannon
// Crab into deep water (SUNK badge); Captain Morvain rallies the raider
// beside him (RALLY +2 badge) inside his gold aura.
export function stageBossShot(state, helpers) {
  helpers.startMap(3);
  const spear = byKind(state, 'spear');
  const archer = byKind(state, 'archer');
  const tide = byKind(state, 'tide');
  const bulwark = byKind(state, 'bulwark');
  const captain = byKind(state, 'captain');
  const crab = byKind(state, 'crab');
  const raiders = state.units.filter((u) => u.kind === 'raider');
  const pistoliers = state.units.filter((u) => u.kind === 'pistolier');
  place(archer, 2, 2, 14);
  place(spear, 3, 3, 18);
  place(tide, 4, 4, 15);
  place(bulwark, 3, 4, 24);
  place(crab, 6, 4, 26);
  place(captain, 9, 3, 34);
  place(raiders[0], 9, 5, 13);
  place(raiders[1], 8, 2, 0);
  place(pistoliers[0], 10, 4, 0);
  place(pistoliers[1], 10, 1, 0);
  crab.sunk = true;
  tide.acted = true;
  tide.shield = 4;
  bulwark.shield = 4;
  state.turn = 8;
  state.bannerCharge = 50;
  state.gold = 55;
  state.enemyTotal = 7;
  state.stats = { dealt: 61, defeated: 3, loot: 55 };
  state.queue = [captain, archer, spear, crab, bulwark, raiders[0], tide]
    .map((u) => u.id);
  state.queueIndex = 0;
  state.currentId = captain.id;
  state.phase = 'staged';
  state.moveTiles = null;
  state.attackTiles = null;
  state.auraUnitId = captain.id;
  const crabCenter = tileCenter(6, 4);
  state.effects = [{
    type: 'wave', x: crabCenter.x - 120, y: crabCenter.y + 10, dir: 1, t: 0.4, dur: 1,
  }];
  state.cursor = null;
  state.floaters = [
    {
      text: 'PUSHED INTO DEEP WATER! -6', x: 560, y: 198,
      life: 1.5, color: '#a8ecf5', size: 40,
    },
  ];
  freeze(state);
}

// Shot 4: Palm Fort cleared in 11 turns with one warden down — the
// victory panel, gold reward and next island over the battlefield.
export function stageVictoryShot(state, helpers) {
  helpers.startMap(2);
  const spear = byKind(state, 'spear');
  const archer = byKind(state, 'archer');
  const tide = byKind(state, 'tide');
  const bulwark = byKind(state, 'bulwark');
  place(spear, 0, 4, 12);
  place(archer, 1, 5, 0);
  place(tide, 5, 8, 9);
  place(bulwark, 11, 4, 18);
  for (const pirate of state.units.filter((u) => u.side === 'pirate')) {
    pirate.hp = 0;
  }
  state.turn = 11;
  state.bannerCharge = 50;
  state.gold = 140;
  state.enemyTotal = 7;
  state.stats = { dealt: 96, defeated: 7, loot: 140 };
  state.victoryStats = {
    stars: 2, turns: 11, standing: 3, defeated: 7, dealt: 96,
    gold: 190, nextName: "Captain's Reef",
  };
  state.queue = [spear, tide, bulwark].map((u) => u.id);
  state.queueIndex = 0;
  state.currentId = null;
  state.phase = 'done';
  state.moveTiles = null;
  state.attackTiles = null;
  state.screen = 'victory';
  state.victoryRail = true;
  state.cursor = null;
  state.effects = [];
  const colors = ['#ff6b5e', '#ffc93c', '#2ec4b6', '#57b25e'];
  for (let i = 0; i < 52; i++) {
    state.effects.push({
      type: 'confetti',
      x: 40 + ((i * 197) % 1040),
      y: 84 + ((i * 131) % 590),
      rot: (i * 0.77) % 6.3,
      vy: 0,
      color: colors[i % 4],
    });
  }
  freeze(state);
}

export function stageShot(state, name, helpers) {
  if (name === 'cover') stageCoverShot(state, helpers);
  else if (name === 'roster') stageRosterShot(state, helpers);
  else if (name === 'boss') stageBossShot(state, helpers);
  else if (name === 'victory') stageVictoryShot(state, helpers);
}
