// CORAL BANNER boot and game loop: screens, activations, animations and
// the wiring between rules, rendering, input and sound.
import { makeGrid, tileAt, tileKey, unitAt, manhattan, livingUnits } from './gridBoard.js';
import { isHut } from './terrain.js';
import { MAPS } from './maps.js';
import { makeHeroes, makePirates } from './units.js';
import { buildTurnOrderQueue, advanceTurnOrder, currentUnit, unitById } from './turnOrder.js';
import { reachableTiles, attackRangeTiles, canAttackFrom, showMoveAndRangeOverlay } from './moveRange.js';
import { forecastDamage } from './damageForecast.js';
import { resolveAttack } from './combat.js';
import { pinEnemy, volleyOverCover, surgePushIntoWater, shieldWall, crabSplash } from './abilities.js';
import { planEnemyTurn } from './enemyAi.js';
import { checkVictory, checkDefeat, victoryStars } from './victory.js';
import { bannerChargeReady, rallyWardens } from './bannerCharge.js';
import {
  drawIslandGrid, drawRangeOverlay, drawTerrainTags, drawAimArrow, tileCenter,
} from './renderBoard.js';
import { drawUnits, drawDamageNumbers, drawEffects } from './renderUnits.js';
import {
  drawObjectiveBanner, drawBannerChargeMeter, drawTurnOrderRail,
  drawForecastPanel, drawActionMenu, drawHintBar, drawTitleScreen,
  drawRosterScreen, drawEndPanel,
} from './hud.js';
import { attachInput, pixelToTile, keyboardCursor, confirmAction } from './input.js';
import * as sfx from './sound.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function seededRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const state = {
  screen: 'title', mapIndex: 0, map: MAPS[0], grid: makeGrid(MAPS[0]),
  units: [], queue: [], queueIndex: 0, currentId: null, turn: 1,
  phase: 'move', moveTiles: null, attackTiles: null, pathPreview: null,
  forecast: null, floaters: [], effects: [], buttons: [], timers: [],
  anim: null, cursor: { x: 1, y: 4 }, stats: { dealt: 0, defeated: 0 },
  victoryStats: null, victoryRail: false, hasTarget: false, moved: false,
  bannerCharge: 0, gold: 0, enemyTotal: 0,
  frozen: false, auto: params.get('test') === 'auto',
  rng: params.has('seed') ? seededRng(Number(params.get('seed'))) : Math.random,
  time: 0,
};

export function startMap(index) {
  state.mapIndex = index;
  state.map = MAPS[index];
  state.grid = makeGrid(state.map);
  state.units = makeHeroes(state.map.heroes).concat(makePirates(state.map.enemies));
  state.turn = 1;
  state.bannerCharge = 0;
  state.gold = 0;
  state.enemyTotal = state.map.enemies.length;
  state.stats = { dealt: 0, defeated: 0, loot: 0 };
  state.floaters = [];
  state.effects = [];
  state.timers = [];
  state.anim = null;
  state.forecast = null;
  state.victoryStats = null;
  state.victoryRail = false;
  state.queue = buildTurnOrderQueue(state.units);
  state.queueIndex = 0;
  state.screen = 'battle';
  beginActivation();
}

function addFloater(text, unit, color, size, dy) {
  const c = tileCenter(unit.drawX, unit.drawY);
  state.floaters.push({
    text, x: c.x, y: c.y - 78 + (dy || 0), life: 1.5,
    color: color || '#ffffff', size: size || 42,
  });
}

function after(delay, fn) {
  state.timers.push({ delay: state.auto ? Math.min(delay, 0.05) : delay, fn });
}

function beginActivation() {
  const unit = currentUnit(state);
  state.forecast = null;
  state.pathPreview = null;
  state.moved = false;
  if (!unit || unit.hp <= 0) {
    advanceTurnOrder(state);
    if (state.screen === 'battle') beginActivation();
    return;
  }
  state.currentId = unit.id;
  state.cursor = { x: unit.x, y: unit.y };
  if (unit.kind === 'bulwark') {
    for (const u of state.units) if (u.side === 'hero') u.shield = 0;
  }
  if (unit.sunk) {
    unit.sunk = false;
    state.phase = 'anim';
    state.moveTiles = null;
    state.attackTiles = null;
    addFloater('SUNK — TURN SKIPPED!', unit, '#7fd4e8', 40);
    after(1.0, endActivation);
    return;
  }
  if (unit.side === 'hero') {
    if (state.auto) {
      state.phase = 'anim';
      after(0.05, () => autoHeroTurn(unit));
      return;
    }
    state.phase = 'move';
    showMoveAndRangeOverlay(state, unit);
    sfx.playSelect();
  } else {
    state.phase = 'enemy';
    state.moveTiles = null;
    state.attackTiles = null;
    after(0.6, () => enemyTurn(unit));
  }
}

function endActivation() {
  const unit = unitById(state, state.currentId);
  state.forecast = null;
  state.moveTiles = null;
  state.attackTiles = null;
  state.pathPreview = null;
  if (unit && unit.hp > 0) {
    unit.pinned = false;
    const tile = tileAt(state.grid, unit.x, unit.y);
    if (tile && isHut(tile) && unit.hp < unit.maxHp) {
      unit.hp = Math.min(unit.maxHp, unit.hp + 4);
      addFloater('+4 HP — HUT', unit, '#57d95e', 38);
      sfx.playHeal();
    }
  }
  if (checkVictory(state) || checkDefeat(state)) return finishMap();
  advanceTurnOrder(state);
  beginActivation();
}

function finishMap() {
  const won = checkVictory(state);
  state.phase = 'done';
  state.currentId = null;
  state.moveTiles = null;
  state.attackTiles = null;
  const standingNow = livingUnits(state.units, 'hero').length;
  state.victoryStats = {
    stars: won ? victoryStars(state) : 0,
    turns: state.turn,
    standing: standingNow,
    defeated: state.stats.defeated,
    dealt: state.stats.dealt,
    gold: won ? (state.gold || 0) + standingNow * 10 + 20 : (state.gold || 0),
    nextName: state.mapIndex < MAPS.length - 1 ? MAPS[state.mapIndex + 1].name : null,
  };
  state.screen = won ? 'victory' : 'defeat';
  state.victoryRail = won;
  if (won) {
    sfx.playVictoryFanfare();
    for (let i = 0; i < 46; i++) {
      state.effects.push({
        type: 'confetti',
        x: 60 + state.rng() * 1000, y: 80 + state.rng() * 560,
        rot: state.rng() * 6.3, vy: 26 + state.rng() * 40,
        color: ['#ff6b5e', '#ffc93c', '#2ec4b6', '#57b25e'][i % 4],
      });
    }
  } else {
    sfx.playDefeatTone();
  }
  if (state.auto) {
    const result = (won ? 'VICTORY' : 'DEFEAT') + ' map=' + state.map.id
      + ' turn=' + state.turn + ' standing=' + state.victoryStats.standing
      + ' defeated=' + state.stats.defeated + ' dealt=' + state.stats.dealt;
    document.title = 'TEST ' + result;
    const el = document.getElementById('test-result');
    if (el) el.textContent = result;
  }
}

function animateMove(unit, path, onDone) {
  if (!path || path.length < 2) {
    unit.drawX = unit.x;
    unit.drawY = unit.y;
    onDone();
    return;
  }
  const last = path[path.length - 1];
  const prev = path[path.length - 2];
  unit.facing = { x: Math.sign(last.x - prev.x), y: Math.sign(last.y - prev.y) };
  unit.x = last.x;
  unit.y = last.y;
  state.anim = {
    type: 'move', unit, path, seg: 0, t: 0,
    segTime: state.auto ? 0.02 : 0.17, onDone,
  };
}

function playEvents(events, attacker) {
  let delay = 0;
  for (const e of events) {
    if (e.type === 'hit' || e.type === 'miss' || e.type === 'counter') {
      const from = tileCenter(e.attacker.drawX, e.attacker.drawY);
      const to = tileCenter(e.defender.drawX, e.defender.drawY);
      const ranged = manhattan(e.attacker, e.defender) > 1;
      if (ranged) {
        state.effects.push({
          type: 'projectile', x1: from.x, y1: from.y - 56,
          x2: to.x, y2: to.y - 48, t: 0, dur: 0.34,
          arc: e.attacker.kind === 'archer' ? 90 : 26,
          radius: e.attacker.kind === 'crab' ? 15 : 8,
          color: e.attacker.kind === 'crab' ? '#3a3f4a' : '#ffc93c',
        });
      } else {
        e.attacker.lunge = Math.sign(e.defender.x - e.attacker.x) || 1;
        after(0.22, () => { e.attacker.lunge = 0; });
      }
      if (e.attacker.kind === 'archer') sfx.playBowShot();
      else if (e.attacker.kind === 'pistolier') sfx.playPistolShot();
      else if (e.attacker.kind === 'crab') sfx.playCannon();
      else if (e.attacker.kind === 'tide') sfx.playSurgeWave();
      else sfx.playSpearHit();
      const ev = e;
      after(delay + 0.3, () => {
        if (ev.type === 'miss') {
          addFloater(ev.label, ev.defender, '#ffffff', 44);
          sfx.playMiss();
        } else {
          addFloater(ev.label, ev.defender,
            ev.type === 'counter' ? '#c9a7eb' : '#ffd93c', 46);
          if (ev.flank) addFloater('FLANK +3!', ev.defender, '#ff9f43', 40, -52);
          ev.defender.flash = 0.25;
        }
      });
      delay += 0.45;
    } else if (e.type === 'surge') {
      const c = tileCenter(e.unit.x, e.unit.y);
      state.effects.push({
        type: 'wave', x: c.x - 40, y: c.y + 6,
        dir: Math.sign(e.unit.x - e.from.x) || 1, t: 0, dur: 1.1,
      });
      e.unit.drawX = e.from.x;
      e.unit.drawY = e.from.y;
      const ev = e;
      after(0.25, () => {
        ev.unit.drawX = ev.unit.x;
        ev.unit.drawY = ev.unit.y;
        addFloater(ev.label, ev.unit, '#7fd4e8', ev.label.length > 10 ? 40 : 44, -30);
      });
      sfx.playSurgeWave();
      delay += 0.4;
    } else if (e.type === 'label' || e.type === 'defeated') {
      const ev = e;
      after(delay + 0.35, () => addFloater(ev.label, ev.unit,
        ev.type === 'defeated' ? '#ef476f' : '#bfe8f2', 40, -46));
      delay += 0.2;
    }
  }
  return delay + 0.75;
}

function executeAttack(attacker, defender, ability) {
  state.phase = 'anim';
  state.forecast = null;
  state.moveTiles = null;
  state.attackTiles = null;
  let events;
  if (ability === 'pin') events = pinEnemy(state, attacker, defender, state.rng);
  else if (ability === 'volley') events = volleyOverCover(state, attacker, defender, state.rng);
  else if (ability === 'surge') events = surgePushIntoWater(state, attacker, defender, state.rng);
  else events = resolveAttack(state, attacker, defender, { rng: state.rng });
  if (attacker.kind === 'crab' && events.some((e) => e.type === 'hit')) {
    crabSplash(state, attacker, defender, events);
  }
  const wait = playEvents(events, attacker);
  after(wait, endActivation);
}

// Spend a full Banner Charge: heal + cleanse every warden, end the turn.
function executeRally(unit) {
  if (!bannerChargeReady(state)) return;
  state.phase = 'anim';
  state.forecast = null;
  state.moveTiles = null;
  state.attackTiles = null;
  const wait = playEvents(rallyWardens(state), unit);
  sfx.playHeal();
  addFloater('RALLY! +4 HP ALL WARDENS', unit, '#ffc93c', 42, -64);
  after(wait, endActivation);
}

function enemyTurn(pirate) {
  if (pirate.hp <= 0 || state.screen !== 'battle') return endActivation();
  const plan = planEnemyTurn(state, pirate);
  animateMove(pirate, plan.path, () => {
    if (plan.target && plan.target.hp > 0
      && canAttackFrom(state, pirate, pirate, plan.target)) {
      executeAttack(pirate, plan.target, null);
    } else {
      after(0.35, endActivation);
    }
  });
}

// Headless autoplay: wardens use the same scoring shape as the pirates.
function autoHeroTurn(hero) {
  const hurt = livingUnits(state.units, 'hero')
    .some((h) => h.hp <= h.maxHp - 4 || h.pinned || h.sunk);
  if (bannerChargeReady(state) && hurt) return executeRally(hero);
  const pirates = livingUnits(state.units, 'pirate');
  if (!pirates.length) return endActivation();
  const reach = reachableTiles(state, hero);
  let best = null;
  for (const dest of reach.values()) {
    for (const target of pirates) {
      const ghost = { ...hero, x: dest.x, y: dest.y };
      if (!canAttackFrom(state, ghost, dest, target)) continue;
      const f = forecastDamage(state, ghost, target);
      let score = f.dmg * (f.hit / 100) * 10 - f.counter * 4 - dest.cost;
      if (f.dmg >= target.hp) score += 60;
      if (hero.ability === 'surge') score += 6;
      if (!best || score > best.score) best = { score, dest, target };
    }
  }
  if (best) {
    animateMove(hero, best.dest.path, () => {
      const ability = hero.ability === 'shield' ? null : hero.ability;
      executeAttack(hero, best.target, ability);
    });
    return;
  }
  if (hero.ability === 'shield') {
    const near = livingUnits(state.units, 'hero')
      .some((a) => a.id !== hero.id && manhattan(a, hero) === 1);
    if (near && state.turn > 1) {
      playEvents(shieldWall(state, hero), hero);
      after(0.4, endActivation);
      return;
    }
  }
  const quarry = pirates.slice()
    .sort((a, b) => manhattan(hero, a) - manhattan(hero, b))[0];
  let bestDest = null;
  for (const dest of reach.values()) {
    const score = -manhattan(dest, quarry) * 10 - dest.cost;
    if (!bestDest || score > bestDest.score) bestDest = { score, dest };
  }
  animateMove(hero, bestDest.dest.path, () => after(0.1, endActivation));
}

function openForecast(attacker, defender, ability) {
  const data = forecastDamage(state, attacker, defender, {
    ignoreCover: ability === 'volley',
  });
  state.forecast = {
    attackerId: attacker.id, defenderId: defender.id,
    ability, abilityName: ability ? attacker.abilityName : '',
    data,
  };
  sfx.playSelect();
}

function refreshActionPhase(unit) {
  state.phase = 'action';
  state.moveTiles = null;
  state.attackTiles = attackRangeTiles(state, unit, unit);
  state.hasTarget = livingUnits(state.units, 'pirate')
    .some((p) => canAttackFrom(state, unit, unit, p));
}

function handleTile(x, y) {
  if (state.screen !== 'battle' || state.anim) return;
  const unit = unitById(state, state.currentId);
  if (!unit || unit.side !== 'hero') return;
  state.cursor = { x, y };
  const occupant = unitAt(state.units, x, y);

  if (state.forecast) {
    if (occupant && occupant.id === state.forecast.defenderId) {
      handleButton('confirm-attack');
    }
    return;
  }
  if (state.phase === 'move') {
    if (occupant && occupant.side === 'pirate'
      && canAttackFrom(state, unit, unit, occupant)) {
      openForecast(unit, occupant, null);
      return;
    }
    const dest = state.moveTiles && state.moveTiles.get(tileKey(x, y));
    if (dest && dest.cost > 0) {
      state.phase = 'anim';
      state.pathPreview = null;
      animateMove(unit, dest.path, () => {
        state.moved = true;
        refreshActionPhase(unit);
      });
    } else if (x === unit.x && y === unit.y) {
      refreshActionPhase(unit);
    }
  } else if (state.phase === 'target' || state.phase === 'ability-target') {
    if (occupant && occupant.side === 'pirate'
      && canAttackFrom(state, unit, unit, occupant)) {
      openForecast(unit, occupant,
        state.phase === 'ability-target' ? unit.ability : null);
    }
  } else if (state.phase === 'action') {
    if (occupant && occupant.side === 'pirate'
      && canAttackFrom(state, unit, unit, occupant)) {
      openForecast(unit, occupant, null);
    }
  }
}

function handleButton(id) {
  sfx.ensureAudio();
  const unit = unitById(state, state.currentId);
  if (id === 'start-game') {
    state.mapIndex = 0;
    state.map = MAPS[0];
    state.screen = 'roster';
    sfx.playSelect();
  } else if (id === 'to-battle') {
    startMap(state.mapIndex);
  } else if (id === 'next-island') {
    state.mapIndex += 1;
    state.map = MAPS[state.mapIndex];
    state.screen = 'roster';
  } else if (id === 'play-again') {
    state.mapIndex = 0;
    state.map = MAPS[0];
    state.screen = 'roster';
  } else if (id === 'retry-island') {
    state.screen = 'roster';
  } else if (!unit) {
    return;
  } else if (id === 'menu-attack') {
    state.phase = 'target';
    state.attackTiles = attackRangeTiles(state, unit, unit);
    sfx.playSelect();
  } else if (id === 'menu-ability') {
    if (unit.ability === 'shield') {
      state.phase = 'anim';
      state.moveTiles = null;
      state.attackTiles = null;
      const wait = playEvents(shieldWall(state, unit), unit);
      sfx.playHeal();
      after(wait, endActivation);
    } else {
      state.phase = 'ability-target';
      state.moveTiles = null;
      state.attackTiles = attackRangeTiles(state, unit, unit);
      sfx.playSelect();
    }
  } else if (id === 'menu-rally') {
    if (unit.side === 'hero'
      && (state.phase === 'move' || state.phase === 'action')) executeRally(unit);
  } else if (id === 'menu-wait') {
    endActivation();
  } else if (id === 'confirm-attack' && state.forecast) {
    const defender = unitById(state, state.forecast.defenderId);
    const ability = state.forecast.ability;
    executeAttack(unit, defender, ability);
  } else if (id === 'cancel-forecast') {
    state.forecast = null;
    if (state.moved) refreshActionPhase(unit);
    else {
      state.phase = 'move';
      showMoveAndRangeOverlay(state, unit);
    }
  }
}

function handlePixel(px, py) {
  sfx.ensureAudio();
  const button = state.buttons.find((b) =>
    px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h);
  if (button) return handleButton(button.id);
  const tile = pixelToTile(px, py);
  if (tile) handleTile(tile.x, tile.y);
}

function handleHover(px, py) {
  const tile = pixelToTile(px, py);
  if (!tile || state.screen !== 'battle') return;
  state.cursor = tile;
  const unit = unitById(state, state.currentId);
  if (state.phase === 'move' && state.moveTiles) {
    const dest = state.moveTiles.get(tileKey(tile.x, tile.y));
    state.pathPreview = dest && dest.cost > 0 ? dest.path : null;
  } else {
    state.pathPreview = null;
  }
  void unit;
}

function handleKey(key) {
  if (state.screen === 'title' && (key === 'Enter' || key === ' ')) {
    return handleButton('start-game');
  }
  if (state.screen === 'roster' && (key === 'Enter' || key === ' ')) {
    return handleButton('to-battle');
  }
  if (state.screen !== 'battle') return;
  if (key === 'Escape') {
    if (state.forecast) handleButton('cancel-forecast');
    else if (state.phase === 'target' || state.phase === 'ability-target') {
      const unit = unitById(state, state.currentId);
      if (unit) {
        if (state.moved) refreshActionPhase(unit);
        else {
          state.phase = 'move';
          showMoveAndRangeOverlay(state, unit);
        }
      }
    }
    return;
  }
  if (key === 'Tab') {
    const unit = unitById(state, state.currentId);
    if (!unit) return;
    const targets = livingUnits(state.units, 'pirate')
      .filter((p) => canAttackFrom(state, unit, unit, p));
    if (targets.length) {
      const idx = targets.findIndex((p) => p.x === state.cursor.x && p.y === state.cursor.y);
      const next = targets[(idx + 1) % targets.length];
      state.cursor = { x: next.x, y: next.y };
    }
    return;
  }
  if (key === 'r' || key === 'R') {
    handleButton('menu-rally');
    return;
  }
  if (key === 'Enter' || key === ' ') {
    confirmAction(state, { button: handleButton, tile: handleTile });
    return;
  }
  if (keyboardCursor(state, key)) {
    const c = tileCenter(state.cursor.x, state.cursor.y);
    handleHover(c.x, c.y);
  }
}

function update(dt) {
  if (state.frozen) return;
  state.time += dt;
  for (const f of state.floaters) {
    f.y -= dt * 34;
    f.life -= dt;
  }
  state.floaters = state.floaters.filter((f) => f.life > 0);
  for (const e of state.effects) {
    if (e.type === 'projectile' || e.type === 'wave') e.t += dt / e.dur;
    if (e.type === 'confetti') {
      e.y += e.vy * dt;
      e.rot += dt * 2;
      if (e.y > 730) e.y = 60;
    }
  }
  state.effects = state.effects.filter((e) => e.type === 'confetti' || e.t < 1);
  for (const u of state.units) if (u.flash > 0) u.flash -= dt;

  if (state.anim && state.anim.type === 'move') {
    const anim = state.anim;
    anim.t += dt / anim.segTime;
    while (anim.t >= 1 && anim.seg < anim.path.length - 1) {
      anim.t -= 1;
      anim.seg += 1;
      sfx.playStep();
    }
    const a = anim.path[anim.seg];
    const b = anim.path[Math.min(anim.seg + 1, anim.path.length - 1)];
    const t = Math.min(1, anim.t);
    anim.unit.drawX = a.x + (b.x - a.x) * t;
    anim.unit.drawY = a.y + (b.y - a.y) * t;
    if (anim.seg >= anim.path.length - 1) {
      anim.unit.drawX = anim.unit.x;
      anim.unit.drawY = anim.unit.y;
      const done = anim.onDone;
      state.anim = null;
      done();
    }
  }

  const due = [];
  for (const timer of state.timers) {
    timer.delay -= dt;
    if (timer.delay <= 0) due.push(timer);
  }
  state.timers = state.timers.filter((t) => t.delay > 0);
  for (const timer of due) timer.fn();
}

function render() {
  state.buttons = [];
  const time = state.frozen ? 0 : state.time;
  if (state.screen === 'title') {
    drawTitleScreen(ctx, state, time);
    return;
  }
  if (state.screen === 'roster') {
    drawRosterScreen(ctx, state, time);
    return;
  }
  drawIslandGrid(ctx, state);
  drawRangeOverlay(ctx, state);
  if (state.auraUnitId) {
    const captain = unitById(state, state.auraUnitId);
    if (captain) {
      const c = tileCenter(captain.drawX, captain.drawY);
      ctx.strokeStyle = 'rgba(255,201,60,0.95)';
      ctx.lineWidth = 6;
      ctx.setLineDash([16, 10]);
      ctx.beginPath();
      ctx.ellipse(c.x, c.y + 8, 150, 92, 0, 0, 7);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  drawUnits(ctx, state, time);
  drawEffects(ctx, state);
  drawTerrainTags(ctx, state);
  if (state.forecast) {
    const atk = unitById(state, state.forecast.attackerId);
    const def = unitById(state, state.forecast.defenderId);
    if (atk && def) drawAimArrow(ctx, atk, def);
  }
  drawDamageNumbers(ctx, state);
  drawObjectiveBanner(ctx, state);
  drawBannerChargeMeter(ctx, state);
  drawTurnOrderRail(ctx, state, time);
  drawHintBar(ctx, state);
  drawActionMenu(ctx, state);
  drawForecastPanel(ctx, state);
  if (state.screen === 'victory' || state.screen === 'defeat') {
    drawEndPanel(ctx, state);
  }
}

let lastStamp = 0;
export function gameLoop(stamp) {
  const dt = Math.min(0.05, (stamp - lastStamp) / 1000 || 0.016);
  lastStamp = stamp;
  update(state.auto ? dt * 6 : dt);
  render();
  requestAnimationFrame(gameLoop);
}

export function bootGame() {
  attachInput(canvas, state, {
    pixel: handlePixel, hover: handleHover, key: handleKey,
  });
  if (params.has('shot')) {
    stageShot(state, params.get('shot'), {
      startMap, openForecast,
    });
  } else if (state.auto) {
    startMap(Number(params.get('map') || 0));
  } else if (params.has('map')) {
    state.mapIndex = Number(params.get('map'));
    state.map = MAPS[state.mapIndex];
    state.screen = 'roster';
  }
  window.__coral = { state, startMap };
  requestAnimationFrame(gameLoop);
}

bootGame();
