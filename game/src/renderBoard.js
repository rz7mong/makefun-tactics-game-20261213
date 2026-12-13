// Board rendering: bright tropical island tiles, terrain icons and the
// translucent blue/red move-and-range overlay that never hides the board.
import { COLS, ROWS, tileKey } from './gridBoard.js';

export const BOARD_X = 6;
export const BOARD_Y = 62;
export const TILE_W = 92;
export const TILE_H = 72;
export const RAIL_X = 1116;
export const RAIL_W = 158;

export function tileCenter(x, y) {
  return {
    x: BOARD_X + x * TILE_W + TILE_W / 2,
    y: BOARD_Y + y * TILE_H + TILE_H / 2,
  };
}

export function tileRect(x, y) {
  return { x: BOARD_X + x * TILE_W, y: BOARD_Y + y * TILE_H, w: TILE_W, h: TILE_H };
}

// Stable per-tile jitter so sand dots and grass never flicker.
function hash(x, y, salt) {
  let n = (x * 374761393 + y * 668265263 + salt * 974634211) % 1000;
  if (n < 0) n += 1000;
  return n / 1000;
}

export function palette(state) {
  return state.map && state.map.sunset ? {
    sky: '#ffc98a', skyLow: '#ff8c5a', sand: '#f6bd7d', sandDot: '#dd9450',
    grass: '#8fae4a', grassDark: '#5d7d33', palm: '#2e6b45', trunk: '#7c4a26',
    shallow: '#45a8b8', deep: '#2f5f9e', deepWave: '#a8d8f0',
    cliff: '#c98a5a', cliffTop: '#e8b07a', bridge: '#a06a3b', hut: '#b5773f',
    roof: '#8e4a2f', ink: '#16324f',
  } : {
    sky: '#fdf3d8', skyLow: '#bfe8f2', sand: '#f4e3b2', sandDot: '#dec27e',
    grass: '#6fc46a', grassDark: '#3f9142', palm: '#2e7d4f', trunk: '#9a6a3d',
    shallow: '#2ec4b6', deep: '#1d7fb8', deepWave: '#a8ecf5',
    cliff: '#c9a06a', cliffTop: '#ecd9a8', bridge: '#a06a3b', hut: '#c98d54',
    roof: '#a85f35', ink: '#16324f',
  };
}

function drawTile(ctx, state, tile, pal) {
  const r = tileRect(tile.x, tile.y);
  const kind = tile.terrain;
  const base = kind === 'w' ? pal.deep
    : kind === 's' ? pal.shallow
      : kind === 'g' || kind === 'p' ? pal.grass
        : kind === 'c' ? pal.cliffTop
          : pal.sand;
  ctx.fillStyle = base;
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.w, r.h);
  ctx.clip();

  if (kind === '.' || kind === 'h' || kind === 'b') {
    ctx.fillStyle = pal.sandDot;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(r.x + 10 + hash(tile.x, tile.y, i) * 72,
        r.y + 8 + hash(tile.x, tile.y, i + 9) * 56, 2.6, 0, 7);
      ctx.fill();
    }
  }
  if (kind === 'g' || kind === 'p') {
    ctx.strokeStyle = pal.grassDark;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const gx = r.x + 10 + hash(tile.x, tile.y, i + 20) * 72;
      const gy = r.y + 16 + hash(tile.x, tile.y, i + 30) * 48;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 4, gy - 11);
      ctx.moveTo(gx + 5, gy);
      ctx.lineTo(gx + 8, gy - 12);
      ctx.stroke();
    }
  }
  if (kind === 's' || kind === 'w') {
    ctx.strokeStyle = kind === 'w' ? pal.deepWave : '#d8fff8';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    for (let row = 0; row < 3; row++) {
      const wy = r.y + 16 + row * 22;
      const off = hash(tile.x, tile.y, row + 40) * 26;
      ctx.beginPath();
      ctx.arc(r.x + 18 + off, wy, 11, Math.PI * 1.08, Math.PI * 1.92);
      ctx.arc(r.x + 44 + off, wy, 11, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
    if (kind === 's') {
      ctx.fillStyle = 'rgba(244,227,178,0.55)';
      ctx.beginPath();
      ctx.ellipse(r.x + 46, r.y + 58, 30, 9, 0, 0, 7);
      ctx.fill();
    }
  }
  if (kind === 'p') drawPalm(ctx, r.x + 46, r.y + 66, 1, pal);
  if (kind === 'c') drawCliff(ctx, r, pal);
  if (kind === 'b') drawBridge(ctx, r, pal);
  if (kind === 'h') drawHut(ctx, r, pal);
  ctx.restore();

  ctx.strokeStyle = 'rgba(22,50,79,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
}

export function drawPalm(ctx, cx, baseY, scale, pal) {
  ctx.strokeStyle = pal.trunk;
  ctx.lineWidth = 9 * scale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 6 * scale, baseY);
  ctx.quadraticCurveTo(cx - 2 * scale, baseY - 30 * scale, cx + 8 * scale, baseY - 48 * scale);
  ctx.stroke();
  ctx.strokeStyle = pal.palm;
  ctx.lineWidth = 7 * scale;
  const topX = cx + 8 * scale;
  const topY = baseY - 50 * scale;
  for (const [dx, dy] of [[-38, -14], [-24, -26], [0, -32], [26, -26], [40, -10], [-40, 4], [42, 6]]) {
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + dx * 0.6 * scale, topY + dy * scale,
      topX + dx * scale, topY + (dy + 16) * scale);
    ctx.stroke();
  }
  ctx.fillStyle = '#6b4a2a';
  ctx.beginPath();
  ctx.arc(topX - 6 * scale, topY + 6 * scale, 5 * scale, 0, 7);
  ctx.arc(topX + 7 * scale, topY + 7 * scale, 5 * scale, 0, 7);
  ctx.fill();
}

function drawCliff(ctx, r, pal) {
  ctx.fillStyle = pal.cliff;
  ctx.beginPath();
  ctx.moveTo(r.x + 4, r.y + 70);
  ctx.lineTo(r.x + 14, r.y + 26);
  ctx.lineTo(r.x + 30, r.y + 12);
  ctx.lineTo(r.x + 62, r.y + 12);
  ctx.lineTo(r.x + 78, r.y + 26);
  ctx.lineTo(r.x + 88, r.y + 70);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(22,50,79,0.5)';
  ctx.lineWidth = 3;
  for (const yy of [34, 48, 60]) {
    ctx.beginPath();
    ctx.moveTo(r.x + 12, r.y + yy);
    ctx.lineTo(r.x + 80, r.y + yy - 4);
    ctx.stroke();
  }
  ctx.fillStyle = pal.grass;
  ctx.beginPath();
  ctx.ellipse(r.x + 46, r.y + 13, 30, 9, 0, 0, 7);
  ctx.fill();
}

function drawBridge(ctx, r, pal) {
  ctx.fillStyle = '#2ec4b6';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.fillStyle = pal.bridge;
  ctx.fillRect(r.x, r.y + 12, r.w, 48);
  ctx.strokeStyle = '#6e4525';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + i * 23, r.y + 12);
    ctx.lineTo(r.x + i * 23, r.y + 60);
    ctx.stroke();
  }
  ctx.fillStyle = '#7c5128';
  ctx.fillRect(r.x, r.y + 8, r.w, 7);
  ctx.fillRect(r.x, r.y + 57, r.w, 7);
}

function drawHut(ctx, r, pal) {
  ctx.fillStyle = pal.hut;
  ctx.fillRect(r.x + 18, r.y + 34, 56, 34);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 3;
  ctx.strokeRect(r.x + 18, r.y + 34, 56, 34);
  ctx.fillStyle = pal.roof;
  ctx.beginPath();
  ctx.moveTo(r.x + 10, r.y + 36);
  ctx.lineTo(r.x + 46, r.y + 12);
  ctx.lineTo(r.x + 82, r.y + 36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5b3a22';
  ctx.fillRect(r.x + 38, r.y + 46, 16, 22);
  // Gold objective flag.
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(r.x + 46, r.y + 14);
  ctx.lineTo(r.x + 46, r.y - 2);
  ctx.stroke();
  ctx.fillStyle = '#ffc93c';
  ctx.beginPath();
  ctx.moveTo(r.x + 46, r.y - 2);
  ctx.lineTo(r.x + 70, r.y + 4);
  ctx.lineTo(r.x + 46, r.y + 11);
  ctx.closePath();
  ctx.fill();
}

export function drawIslandGrid(ctx, state) {
  const pal = palette(state);
  const grad = ctx.createLinearGradient(0, 0, 0, 720);
  grad.addColorStop(0, pal.sky);
  grad.addColorStop(1, pal.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, 720);
  drawTerrainTiles(ctx, state, pal);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 5;
  ctx.strokeRect(BOARD_X - 2, BOARD_Y - 2, COLS * TILE_W + 4, ROWS * TILE_H + 4);
}

export function drawTerrainTiles(ctx, state, pal) {
  const p = pal || palette(state);
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) drawTile(ctx, state, state.grid[y][x], p);
  }
}

// Blue move field + red attack field, both translucent with thick edges
// so the terrain underneath stays readable.
export function drawRangeOverlay(ctx, state) {
  // Red attack field first, blue move field on top: where both apply the
  // tile reads blue (you can walk there), the red ring shows beyond it.
  if (state.attackTiles) {
    for (const key of state.attackTiles) {
      if (state.moveTiles && state.moveTiles.has(key)) continue;
      const [x, y] = key.split(',').map(Number);
      const r = tileRect(x, y);
      ctx.fillStyle = 'rgba(239,71,111,0.30)';
      ctx.fillRect(r.x + 7, r.y + 7, r.w - 14, r.h - 14);
      ctx.strokeStyle = 'rgba(200,20,70,0.95)';
      ctx.lineWidth = 6;
      ctx.strokeRect(r.x + 5, r.y + 5, r.w - 10, r.h - 10);
    }
  }
  if (state.moveTiles) {
    for (const t of state.moveTiles.values()) {
      if (t.cost === 0) continue;
      const r = tileRect(t.x, t.y);
      ctx.fillStyle = 'rgba(58,134,255,0.32)';
      ctx.fillRect(r.x + 6, r.y + 6, r.w - 12, r.h - 12);
      ctx.strokeStyle = 'rgba(20,80,200,0.95)';
      ctx.lineWidth = 5;
      ctx.strokeRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8);
    }
  }
  if (state.pathPreview && state.pathPreview.length > 1) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.setLineDash([2, 14]);
    ctx.beginPath();
    state.pathPreview.forEach((p, i) => {
      const c = tileCenter(p.x, p.y);
      if (i === 0) ctx.moveTo(c.x, c.y); else ctx.lineTo(c.x, c.y);
    });
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (state.cursor && state.screen === 'battle') {
    const r = tileRect(state.cursor.x, state.cursor.y);
    ctx.strokeStyle = '#ffc93c';
    ctx.lineWidth = 5;
    ctx.strokeRect(r.x + 7, r.y + 7, r.w - 14, r.h - 14);
  }
}

export function drawAimArrow(ctx, fromUnit, toUnit) {
  const a = tileCenter(fromUnit.drawX, fromUnit.drawY);
  const b = tileCenter(toUnit.drawX, toUnit.drawY);
  const angle = Math.atan2(b.y - a.y, b.x - a.x);
  const start = { x: a.x + Math.cos(angle) * 34, y: a.y - 26 + Math.sin(angle) * 20 };
  const end = { x: b.x - Math.cos(angle) * 40, y: b.y - 30 - Math.sin(angle) * 14 };
  ctx.strokeStyle = '#ef476f';
  ctx.fillStyle = '#ef476f';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(end.x + Math.cos(angle) * 26, end.y + Math.sin(angle) * 26);
  ctx.lineTo(end.x + Math.cos(angle + 2.55) * 24, end.y + Math.sin(angle + 2.55) * 24);
  ctx.lineTo(end.x + Math.cos(angle - 2.55) * 24, end.y + Math.sin(angle - 2.55) * 24);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();
}

export { tileKey };
