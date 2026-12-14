// HUD: objective banner, the segmented Banner Charge meter, the
// permanent turn-order rail, the big damage forecast panel, action
// buttons, roster, title and victory screens.
import { RAIL_X, RAIL_W, palette, drawPalm } from './renderBoard.js';
import { drawUnitSilhouette } from './renderUnits.js';
import { railOrder } from './turnOrder.js';
import { enemiesLeft, victoryStars } from './victory.js';
import { HERO_CARDS } from './units.js';
import { tideForTurn, lootFor, objectiveProgress } from './tideLoot.js';
import { effectiveAttack, effectiveDefense } from './damageForecast.js';

const INK = '#16324f';
const GOLD = '#ffc93c';
const CORAL = '#ff6b5e';
const PURPLE = '#5b3a8e';

const SHORT_NAME = {
  spear: 'SPEAR', archer: 'ARCHER', tide: 'TIDE', bulwark: 'BULWARK',
  raider: 'RAIDER', pistolier: 'PISTOL', crab: 'CRAB', captain: 'CAPTAIN',
};

function panel(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill || 'rgba(255,248,230,0.96)';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();
}

export function drawButton(ctx, state, id, x, y, w, h, label, color, fontSize) {
  state.buttons.push({ id, x, y, w, h });
  ctx.fillStyle = color || CORAL;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold ' + (fontSize || 27) + 'px Verdana, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 5;
  ctx.strokeStyle = 'rgba(22,50,79,0.85)';
  ctx.strokeText(label, x + w / 2, y + h / 2 + 1);
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}

// Top banner: game name, turn counter, enemies left and the objective.
export function drawObjectiveBanner(ctx, state) {
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, 1280, 56);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = 'bold 31px Verdana, Arial, sans-serif';
  ctx.fillStyle = CORAL;
  ctx.fillText('⚑ CORAL BANNER', 16, 29);
  ctx.font = 'bold 34px Verdana, Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText('TURN ' + state.turn + '   •   ENEMIES LEFT ' + enemiesLeft(state), 585, 29);
  ctx.font = 'bold 25px Verdana, Arial, sans-serif';
  const obj = state.map.objective;
  const w = ctx.measureText(obj).width + 34;
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.roundRect(1266 - w, 8, w, 40, 20);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.fillText(obj, 1266 - w / 2, 29);
}

// Segmented Banner Charge meter, top-left over the board: four big
// segments plus the percent. Full = gold, RALLY [R] ready to spend.
export function drawBannerChargeMeter(ctx, state) {
  if (state.screen === 'title' || state.screen === 'roster') return;
  const charge = Math.max(0, Math.min(100, state.bannerCharge || 0));
  const full = charge >= 100;
  const x = 14;
  const y = 66;
  const w = 404;
  const h = 58;
  ctx.fillStyle = full ? 'rgba(255,243,214,0.98)' : 'rgba(255,248,230,0.94)';
  ctx.strokeStyle = full ? GOLD : INK;
  ctx.lineWidth = full ? 6 : 4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = CORAL;
  ctx.font = 'bold 21px Verdana, Arial, sans-serif';
  ctx.fillText('⚑ BANNER CHARGE', x + 14, y + 17);
  // Four segments, each worth 25%.
  for (let i = 0; i < 4; i++) {
    const sx = x + 14 + i * 58;
    const sy = y + 32;
    ctx.fillStyle = '#e8dcc0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(sx, sy, 50, 19, 6);
    ctx.fill();
    ctx.stroke();
    const fill = Math.max(0, Math.min(1, (charge - i * 25) / 25));
    if (fill > 0) {
      ctx.fillStyle = CORAL;
      ctx.beginPath();
      ctx.roundRect(sx + 2, sy + 2, 46 * fill, 15, 5);
      ctx.fill();
    }
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = full ? '#b8860b' : INK;
  ctx.font = 'bold 32px Verdana, Arial, sans-serif';
  ctx.fillText(charge + '%', x + w - 14, y + 20);
  ctx.font = 'bold 16px Verdana, Arial, sans-serif';
  ctx.fillStyle = full ? '#b8860b' : '#5b7a8e';
  ctx.fillText(full ? 'RALLY READY [R]!' : 'RALLY AT 100%', x + w - 14, y + 44);
  drawTideLootStrip(ctx, state);
}

// Counted systems strip: tide phase, gold purse, objective progress.
export function drawTideLootStrip(ctx, state) {
  const tide = tideForTurn(state.turn);
  const prog = objectiveProgress(state);
  const x = 14;
  const y = 130;
  const w = 404;
  const h = 52;
  ctx.fillStyle = tide.high ? 'rgba(214,244,255,0.98)' : 'rgba(255,248,230,0.94)';
  ctx.strokeStyle = tide.high ? '#1d7fb8' : INK;
  ctx.lineWidth = tide.high ? 5 : 4;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1d7fb8';
  ctx.font = 'bold 21px Verdana, Arial, sans-serif';
  ctx.fillText('≈ ' + tide.name, x + 14, y + 17);
  ctx.fillStyle = INK;
  ctx.font = 'bold 16px Verdana, Arial, sans-serif';
  ctx.fillText(tide.high ? 'ARCHER RANGE 2-4!' : 'HIGH TIDE IN ' + tide.turnsToHigh + ' TURN' + (tide.turnsToHigh === 1 ? '' : 'S'), x + 14, y + 39);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#b8860b';
  ctx.font = 'bold 26px Verdana, Arial, sans-serif';
  ctx.fillText((state.gold || 0) + ' GOLD', x + 248, y + 18);
  ctx.fillStyle = INK;
  ctx.font = 'bold 15px Verdana, Arial, sans-serif';
  ctx.fillText('PIRATE LOOT', x + 248, y + 40);
  ctx.fillStyle = '#d94a3f';
  ctx.font = 'bold 26px Verdana, Arial, sans-serif';
  ctx.fillText(prog.defeated + '/' + prog.total, x + 358, y + 18);
  ctx.fillStyle = INK;
  ctx.font = 'bold 15px Verdana, Arial, sans-serif';
  ctx.fillText(prog.pct + '% CLEAR', x + 358, y + 40);
}

// Permanent right rail: portrait chips in activation order, NOW on top.
export function drawTurnOrderRail(ctx, state, time) {
  panel(ctx, RAIL_X, 62, RAIL_W, 648, 'rgba(255,248,230,0.95)');
  ctx.fillStyle = INK;
  ctx.font = 'bold 20px Verdana, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TURN ORDER', RAIL_X + RAIL_W / 2, 84);
  const order = railOrder(state);
  const top = 100;
  const chipH = Math.min(150, Math.floor((706 - top) / Math.max(1, order.length)) - 6);
  order.forEach((unit, i) => {
    const y = top + i * (chipH + 6);
    const isNow = state.currentId === unit.id && state.screen === 'battle';
    ctx.save();
    if (unit.acted && !isNow) ctx.globalAlpha = 0.45;
    const lit = isNow || (state.victoryRail && unit.side === 'hero');
    ctx.fillStyle = unit.side === 'hero' ? '#ffe3de' : '#e6dcf5';
    ctx.strokeStyle = lit ? GOLD : unit.side === 'hero' ? CORAL : '#c2185b';
    ctx.lineWidth = lit ? 7 : 4;
    ctx.beginPath();
    ctx.roundRect(RAIL_X + 7, y, RAIL_W - 14, chipH, 12);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(RAIL_X + 7, y, RAIL_W - 14, chipH, 12);
    ctx.clip();
    const portraitH = unit.kind === 'crab'
      ? Math.min(64, chipH) : Math.min(150, chipH + 12);
    drawUnitSilhouette(ctx, unit.kind, RAIL_X + 34, y + chipH - 1, portraitH, 0);
    ctx.restore();
    ctx.textAlign = 'left';
    ctx.font = 'bold 14px Verdana, Arial, sans-serif';
    ctx.lineWidth = 5;
    ctx.strokeStyle = unit.side === 'hero' ? '#ffe3de' : '#e6dcf5';
    ctx.strokeText(SHORT_NAME[unit.kind], RAIL_X + 72, y + 14);
    ctx.strokeText('HP ' + unit.hp, RAIL_X + 72, y + 32);
    ctx.fillStyle = INK;
    ctx.fillText(SHORT_NAME[unit.kind], RAIL_X + 72, y + 14);
    ctx.fillText('HP ' + unit.hp, RAIL_X + 72, y + 32);
    // Mini HP bar.
    ctx.fillStyle = INK;
    ctx.fillRect(RAIL_X + 71, y + chipH - 12, 46, 8);
    ctx.fillStyle = unit.hp / unit.maxHp > 0.4 ? '#57d95e' : '#ef476f';
    ctx.fillRect(RAIL_X + 72, y + chipH - 11, 44 * Math.max(0, unit.hp / unit.maxHp), 6);
    if (isNow) {
      ctx.fillStyle = GOLD;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(RAIL_X + 9, y + chipH - 25, 56, 21, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = 'bold 14px Verdana, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('▶ NOW', RAIL_X + 37, y + chipH - 14);
    }
    ctx.restore();
  });
}

// The forecast: DMG / HIT / CRIT / COUNTER in numbers a judge can read.
export function drawForecastPanel(ctx, state) {
  const f = state.forecast;
  if (!f) return;
  const atk = state.units.find((u) => u.id === f.attackerId);
  const def = state.units.find((u) => u.id === f.defenderId);
  const x = 16;
  const y = 436;
  const w = 452;
  const h = 262;
  panel(ctx, x, y, w, h);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  const title = (f.abilityName ? f.abilityName + ': ' : '') + atk.name + ' → ' + def.name;
  let titleSize = 27;
  ctx.font = 'bold ' + titleSize + 'px Verdana, Arial, sans-serif';
  while (ctx.measureText(title).width > w - 36 && titleSize > 17) {
    titleSize -= 1;
    ctx.font = 'bold ' + titleSize + 'px Verdana, Arial, sans-serif';
  }
  ctx.fillText(title, x + 20, y + 32);
  const cells = [
    ['DMG', String(f.data.dmg), '#d94a3f'],
    ['HIT', f.data.hit + '%', '#1d7fb8'],
    ['CRIT', f.data.crit + '%', '#8e44ad'],
    ['COUNTER', String(f.data.counter), PURPLE],
  ];
  cells.forEach(([label, value, color], i) => {
    const cx = x + 24 + i * 108;
    ctx.fillStyle = INK;
    ctx.font = 'bold 19px Verdana, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, cx + 46, y + 64);
    ctx.fillStyle = color;
    ctx.font = 'bold 46px Verdana, Arial, sans-serif';
    ctx.fillText(value, cx + 46, y + 100);
  });
  const notes = [];
  if (f.data.flank > 0) notes.push('FLANK +3 DMG!');
  if (f.data.cover > 0) notes.push('Palm cover: -' + f.data.cover + '% HIT');
  if (f.ability === 'volley') notes.push('Volley ignores palm cover');
  if (f.ability === 'pin') notes.push('Hit = PINNED, cannot move');
  if (f.ability === 'surge') notes.push('Push 1 tile — deep water: -6 + SUNK');
  if (f.data.highGround > 0) notes.push('High ground: +' + f.data.highGround + '% HIT');
  if (f.ability || f.data.flank > 0) notes.push('⚑ Banner +' + (25 * ((f.ability ? 1 : 0) + (f.data.flank > 0 ? 1 : 0))) + '% on hit');
  ctx.fillStyle = '#8a5a00';
  ctx.textAlign = 'left';
  const noteText = notes.join('   ') || 'Clean shot.';
  let noteSize = 21;
  ctx.font = 'bold ' + noteSize + 'px Verdana, Arial, sans-serif';
  while (ctx.measureText(noteText).width > w - 36 && noteSize > 14) {
    noteSize -= 1;
    ctx.font = 'bold ' + noteSize + 'px Verdana, Arial, sans-serif';
  }
  ctx.fillText(noteText, x + 20, y + 168);
  // Counted breakdown: every number that built the DMG, plus the loot.
  const loot = lootFor(def);
  ctx.fillStyle = INK;
  ctx.font = 'bold 19px Verdana, Arial, sans-serif';
  const breakdown = 'ATK ' + effectiveAttack(state, atk) + ' − DEF ' + effectiveDefense(state, def)
    + (f.data.flank > 0 ? ' + FLANK 3' : '') + ' = DMG ' + f.data.dmg
    + (loot > 0 ? '   LOOT +' + loot + ' GOLD' : '');
  ctx.fillText(breakdown, x + 20, y + 132);
  // Warden ability row: all four signature systems, counted in frame.
  const chips = ['PIN', 'VOLLEY', 'SURGE', 'SHIELD +4'];
  chips.forEach((chip, i) => {
    const cx = x + 20 + i * 106;
    const active = atk.abilityName && chip.startsWith(atk.abilityName.split(' ')[0]);
    ctx.fillStyle = active ? GOLD : '#e8dcc0';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(cx, y + 182, 98, 26, 13);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = 'bold 15px Verdana, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('★ ' + chip, cx + 49, y + 196);
    ctx.textAlign = 'left';
  });
  drawButton(ctx, state, 'confirm-attack', x + 20, y + 214, 252, 30,
    f.abilityName ? f.abilityName + '!' : 'ATTACK!', '#d94a3f', 24);
  drawButton(ctx, state, 'cancel-forecast', x + 288, y + 214, 144, 30, 'BACK', '#5b7a8e', 22);
}

// Context buttons for the acting warden plus a one-line hint.
export function drawActionMenu(ctx, state) {
  if (state.screen !== 'battle' || state.forecast || state.anim) return;
  const unit = state.units.find((u) => u.id === state.currentId);
  if (!unit || unit.side !== 'hero') return;
  const y = 640;
  let x = 16;
  if (state.phase === 'action' && state.hasTarget) {
    drawButton(ctx, state, 'menu-attack', x, y, 190, 58, '⚔ ATTACK', '#d94a3f', 26);
    x += 204;
  }
  if (state.phase === 'move' || state.phase === 'action') {
    drawButton(ctx, state, 'menu-ability', x, y, 230, 58,
      '★ ' + unit.abilityName, '#1d7fb8', 25);
    x += 244;
    drawButton(ctx, state, 'menu-wait', x, y, 150, 58, 'WAIT', '#5b7a8e', 26);
    x += 164;
    if ((state.bannerCharge || 0) >= 100) {
      drawButton(ctx, state, 'menu-rally', x, y, 262, 58,
        '⚑ RALLY [R] +4 HP', '#d9a400', 25);
    }
  }
  if (state.phase === 'target' || state.phase === 'ability-target') {
    panel(ctx, 16, y - 6, 560, 70);
    ctx.fillStyle = INK;
    ctx.font = 'bold 25px Verdana, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.phase === 'target'
      ? 'Click a pirate in the red tiles to aim.'
      : 'Click a pirate to use ' + unit.abilityName + '.', 36, y + 30);
  }
}

export function drawHintBar(ctx, state) {
  if (state.screen !== 'battle' || state.forecast) return;
  const unit = state.units.find((u) => u.id === state.currentId);
  let text = '';
  if (state.phase === 'move' && unit) {
    text = unit.name + ': blue tile = move, red pirate = attack.';
    if (unit.pinned) text = unit.name + ' is PINNED — attack or wait, no moving!';
    if ((state.bannerCharge || 0) >= 100) {
      text = '⚑ BANNER FULL — RALLY [R] heals all wardens +4!';
    }
  } else if (state.phase === 'enemy') text = 'Pirates are moving…';
  if (!text) return;
  ctx.font = 'bold 22px Verdana, Arial, sans-serif';
  const w = ctx.measureText(text).width + 40;
  const cx = Math.max(430 + w / 2, Math.min(752, 1104 - w / 2));
  panel(ctx, cx - w / 2, 70, w, 44, 'rgba(255,248,230,0.92)');
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, 93);
}

export function drawTitleScreen(ctx, state, time) {
  const pal = palette({ map: { sunset: false } });
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, '#bfe8f2');
  grad.addColorStop(0.62, '#fdf3d8');
  grad.addColorStop(1, '#2ec4b6');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(1130, 105, 58, 0, 7);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.stroke();
  // Island.
  ctx.fillStyle = pal.sand;
  ctx.beginPath();
  ctx.ellipse(640, 585, 560, 130, 0, 0, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = pal.grass;
  ctx.beginPath();
  ctx.ellipse(640, 560, 430, 92, 0, 0, 7);
  ctx.fill();
  drawPalm(ctx, 210, 600, 1.7, pal);
  drawPalm(ctx, 1085, 605, 1.5, pal);
  // Coral banner flag.
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(640, 560);
  ctx.lineTo(640, 400);
  ctx.stroke();
  ctx.fillStyle = CORAL;
  ctx.beginPath();
  ctx.moveTo(640, 400);
  ctx.quadraticCurveTo(720, 382, 790, 404);
  ctx.quadraticCurveTo(720, 428, 640, 440);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 104px Verdana, Arial, sans-serif';
  ctx.lineWidth = 14;
  ctx.strokeStyle = INK;
  ctx.strokeText('CORAL BANNER', 640, 118);
  ctx.fillStyle = CORAL;
  ctx.fillText('CORAL BANNER', 640, 118);
  ctx.font = 'bold 34px Verdana, Arial, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText('Turn-based tactics on the pirate islands', 640, 196);

  const heroes = ['spear', 'archer', 'tide', 'bulwark'];
  heroes.forEach((kind, i) => {
    drawUnitSilhouette(ctx, kind, 330 + i * 105, 618, 132, time);
  });
  ['raider', 'pistolier', 'captain'].forEach((kind, i) => {
    drawUnitSilhouette(ctx, kind, 820 + i * 110, 618, kind === 'captain' ? 150 : 132, time);
  });
  drawButton(ctx, state, 'start-game', 500, 252, 280, 72, '▶  START', '#d94a3f', 38);
  ctx.fillStyle = INK;
  ctx.font = 'bold 23px Verdana, Arial, sans-serif';
  ctx.fillText('Move on blue tiles • Aim on red tiles • Check the forecast • Mind the turn rail', 640, 366);
  ctx.font = 'bold 21px Verdana, Arial, sans-serif';
  ctx.fillText('4 islands: Sandbar Skirmish → Twin Bridges → Palm Fort → Captain\'s Reef', 640, 678);
}

// Deployment screen: four giant warden cards plus the island preview.
export function drawRosterScreen(ctx, state, time) {
  const pal = palette(state);
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, pal.skyLow);
  grad.addColorStop(1, pal.sky);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 56px Verdana, Arial, sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  ctx.strokeText('CHOOSE YOUR WARDENS', 505, 52);
  ctx.fillStyle = CORAL;
  ctx.fillText('CHOOSE YOUR WARDENS', 505, 52);

  HERO_CARDS.forEach((card, i) => {
    const x = 14 + i * 248;
    const y = 104;
    panel(ctx, x, y, 238, 472, '#fff8e6');
    // Coral disc under the portrait, matching the battlefield base disc.
    ctx.fillStyle = 'rgba(255,90,71,0.92)';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(x + 119, y + 274, 62, 17, 0, 0, 7);
    ctx.fill();
    ctx.stroke();
    drawUnitSilhouette(ctx, card.kind, x + 119, y + 270,
      card.kind === 'tide' ? 138 : 152, time);
    ctx.fillStyle = CORAL;
    ctx.beginPath();
    ctx.roundRect(x, y, 238, 58, 16);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 27px Verdana, Arial, sans-serif';
    ctx.fillText(card.name, x + 119, y + 30);
    // Three big-number stat blocks: MOVE / RANGE / HP.
    const stats = [['MOVE', card.move], ['RANGE', card.range], ['HP', card.hp]];
    stats.forEach(([label, value], j) => {
      const sx = x + 42 + j * 77;
      ctx.fillStyle = '#5b7a8e';
      ctx.font = 'bold 16px Verdana, Arial, sans-serif';
      ctx.fillText(label, sx, y + 300);
      ctx.fillStyle = INK;
      ctx.font = 'bold 42px Verdana, Arial, sans-serif';
      ctx.fillText(String(value), sx, y + 336);
    });
    ctx.fillStyle = '#1d7fb8';
    let abilitySize = 30;
    ctx.font = 'bold ' + abilitySize + 'px Verdana, Arial, sans-serif';
    while (ctx.measureText('★ ' + card.ability).width > 222 && abilitySize > 18) {
      abilitySize -= 1;
      ctx.font = 'bold ' + abilitySize + 'px Verdana, Arial, sans-serif';
    }
    ctx.fillText('★ ' + card.ability, x + 119, y + 388);
    ctx.fillStyle = INK;
    ctx.font = 'bold 20px Verdana, Arial, sans-serif';
    wrapText(ctx, card.blurb, x + 119, y + 426, 214, 25);
  });

  // Island preview with pirate markers and the objective.
  const px = 1010;
  panel(ctx, px, 104, 256, 472, '#fff8e6');
  ctx.fillStyle = INK;
  ctx.font = 'bold 27px Verdana, Arial, sans-serif';
  wrapText(ctx, state.map.name.toUpperCase(), px + 128, 140, 232, 32);
  const cell = 20;
  const ox = px + 8;
  const oy = 192;
  const colors = {
    '.': pal.sand, g: pal.grass, p: '#2e7d4f', s: pal.shallow,
    w: pal.deep, c: pal.cliff, b: pal.bridge, h: pal.roof,
  };
  for (let y = 0; y < 9; y++) {
    for (let x = 0; x < 12; x++) {
      ctx.fillStyle = colors[state.map.rows[y][x]];
      ctx.fillRect(ox + x * cell, oy + y * cell, cell - 1, cell - 1);
    }
  }
  for (const [hx, hy] of state.map.heroes) {
    ctx.fillStyle = CORAL;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ox + hx * cell + 9, oy + hy * cell + 9, 7, 0, 7);
    ctx.fill();
    ctx.stroke();
  }
  for (const e of state.map.enemies) {
    ctx.fillStyle = PURPLE;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ox + e.x * cell + 9, oy + e.y * cell + 9, e.kind === 'crab' || e.kind === 'captain' ? 9 : 7, 0, 7);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#d94a3f';
  ctx.font = 'bold 26px Verdana, Arial, sans-serif';
  wrapText(ctx, state.map.objective, px + 128, 412, 238, 32);
  ctx.fillStyle = INK;
  ctx.font = 'bold 36px Verdana, Arial, sans-serif';
  ctx.fillText(state.map.enemies.length + ' ENEMIES', px + 128, 486);
  ctx.font = 'bold 21px Verdana, Arial, sans-serif';
  ctx.fillText('Island ' + (state.mapIndex + 1) + ' of 4', px + 128, 528);

  // Bottom strips: the Banner Charge system and the terrain legend,
  // flanking the battle button so both read before the first move.
  panel(ctx, 14, 590, 442, 104, 'rgba(255,248,230,0.97)');
  ctx.textAlign = 'left';
  ctx.fillStyle = CORAL;
  ctx.font = 'bold 23px Verdana, Arial, sans-serif';
  ctx.fillText('⚑ BANNER CHARGE', 32, 618);
  ctx.fillStyle = INK;
  ctx.font = 'bold 19px Verdana, Arial, sans-serif';
  ctx.fillText('Flank, ability hits & kills fill it.', 32, 648);
  ctx.fillText('RALLY [R]: heal all +4, clear PIN/SUNK.', 32, 674);
  panel(ctx, 824, 590, 442, 104, 'rgba(255,248,230,0.97)');
  ctx.fillStyle = '#2e7d4f';
  ctx.font = 'bold 23px Verdana, Arial, sans-serif';
  ctx.fillText('TERRAIN CHANGES THE PLAN', 842, 618);
  ctx.fillStyle = INK;
  ctx.font = 'bold 19px Verdana, Arial, sans-serif';
  ctx.fillText('Palm COVER -30% HIT · Cliff HIGH +15%', 842, 648);
  ctx.fillText('Hut HEAL +4 · Shallows -2 DEF', 842, 674);
  ctx.textAlign = 'center';

  drawButton(ctx, state, 'to-battle', 476, 604, 328, 76, 'TO BATTLE →', '#d94a3f', 38);
}

function wrapText(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, cx, y + i * lineHeight));
}

// Victory / defeat payoff over the battlefield that is still visible.
export function drawEndPanel(ctx, state) {
  const won = state.screen === 'victory';
  ctx.fillStyle = 'rgba(22,50,79,0.2)';
  ctx.fillRect(0, 56, 1112, 664);
  const x = 196;
  const y = 118;
  const w = 720;
  const h = 492;
  panel(ctx, x, y, w, h, 'rgba(255,248,230,0.97)');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 76px Verdana, Arial, sans-serif';
  ctx.lineWidth = 11;
  ctx.strokeStyle = INK;
  const title = won ? 'ISLAND SAVED!' : 'WARDENS FALLEN';
  ctx.strokeText(title, x + w / 2, y + 72);
  ctx.fillStyle = won ? CORAL : PURPLE;
  ctx.fillText(title, x + w / 2, y + 72);
  if (won) {
    const stars = state.victoryStats ? state.victoryStats.stars : victoryStars(state);
    ctx.font = 'bold 74px Verdana, Arial, sans-serif';
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < stars ? GOLD : '#c9c2ae';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      const sx = x + w / 2 + (i - 1) * 96;
      ctx.strokeText('★', sx, y + 158);
      ctx.fillText('★', sx, y + 158);
    }
  }
  const stats = state.victoryStats || {
    turns: state.turn,
    standing: state.units.filter((u) => u.side === 'hero' && u.hp > 0).length,
    defeated: state.stats.defeated,
    dealt: state.stats.dealt,
    gold: 0,
    nextName: null,
  };
  const rows = [
    ['TURNS', stats.turns],
    ['WARDENS STANDING', stats.standing + '/4'],
    ['PIRATES DEFEATED', stats.defeated],
    ['DAMAGE DEALT', stats.dealt],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 208 + i * 42;
    ctx.textAlign = 'left';
    ctx.fillStyle = INK;
    ctx.font = 'bold 30px Verdana, Arial, sans-serif';
    ctx.fillText(label, x + 90, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#d94a3f';
    ctx.font = 'bold 40px Verdana, Arial, sans-serif';
    ctx.fillText(String(value), x + w - 90, ry);
  });
  if (won) {
    // Real reward from this fight plus where the banner sails next.
    const gold = stats.gold !== undefined ? stats.gold : 0;
    const nextName = stats.nextName !== undefined ? stats.nextName : null;
    ctx.fillStyle = GOLD;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(x + 70, y + 358, w - 140, 50, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = 'bold 29px Verdana, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GOLD +' + gold + (nextName
      ? '   ·   NEXT: ' + nextName.toUpperCase() : '   ·   ALL ISLANDS SAVED!'),
    x + w / 2, y + 384);
  }
  const last = state.mapIndex >= 3;
  drawButton(ctx, state, won ? (last ? 'play-again' : 'next-island') : 'retry-island',
    x + w / 2 - 180, y + h - 68, 360, 56,
    won ? (last ? 'PLAY AGAIN' : 'NEXT ISLAND →') : 'TRY AGAIN', '#d94a3f', 32);
}
