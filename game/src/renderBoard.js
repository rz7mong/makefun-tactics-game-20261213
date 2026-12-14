// Board rendering: bright tropical island tiles, terrain icons, labelled
// terrain tags, pirate-boat dressing and the translucent blue/red
// move-and-range overlay that never hides the board.
import { COLS, ROWS, tileKey, manhattan } from './gridBoard.js';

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
  // Gentle checker so the grid pattern reads even under the overlay.
  if ((tile.x + tile.y) % 2 === 0) {
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
  } else {
    ctx.fillStyle = 'rgba(22,50,79,0.05)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.w, r.h);
  ctx.clip();

  if (kind === '.' || kind === 'h' || kind === 'b') {
    ctx.fillStyle = pal.sandDot;
    for (let i = 0; i < 11; i++) {
      ctx.beginPath();
      ctx.arc(r.x + 8 + hash(tile.x, tile.y, i) * 76,
        r.y + 7 + hash(tile.x, tile.y, i + 9) * 58, 2.6, 0, 7);
      ctx.fill();
    }
    // Shells and a starfish: deterministic beach dressing.
    if (hash(tile.x, tile.y, 61) > 0.55) {
      ctx.strokeStyle = '#e8876b';
      ctx.lineWidth = 3;
      const sx = r.x + 18 + hash(tile.x, tile.y, 62) * 56;
      const sy = r.y + 16 + hash(tile.x, tile.y, 63) * 40;
      ctx.beginPath();
      ctx.arc(sx, sy, 7, Math.PI * 0.15, Math.PI * 0.85, true);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(sx - 7, sy + 2);
      ctx.lineTo(sx + 7, sy + 2);
      ctx.stroke();
    }
    if (hash(tile.x, tile.y, 64) > 0.72) {
      ctx.fillStyle = '#ff9f43';
      const sx = r.x + 20 + hash(tile.x, tile.y, 65) * 52;
      const sy = r.y + 18 + hash(tile.x, tile.y, 66) * 36;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const rad = i % 2 === 0 ? 10 : 4.5;
        const px = sx + Math.cos(ang) * rad;
        const py = sy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
  }
  if (kind === 'g' || kind === 'p') {
    ctx.strokeStyle = pal.grassDark;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let i = 0; i < 10; i++) {
      const gx = r.x + 8 + hash(tile.x, tile.y, i + 20) * 76;
      const gy = r.y + 16 + hash(tile.x, tile.y, i + 30) * 50;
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
  if ((kind === 'g' || kind === 'p') && hash(tile.x, tile.y, 71) > 0.5) {
    // Coral-pink island flowers in the grass.
    for (let i = 0; i < 4; i++) {
      const fx = r.x + 14 + hash(tile.x, tile.y, i + 72) * 64;
      const fy = r.y + 14 + hash(tile.x, tile.y, i + 76) * 44;
      ctx.fillStyle = i % 2 ? '#ff8fab' : '#ffc93c';
      ctx.beginPath();
      ctx.arc(fx, fy, 4, 0, 7);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(fx, fy, 1.8, 0, 7);
      ctx.fill();
    }
  }
  if (kind === 's' || kind === 'w') {
    // Sparkle crosses on the water.
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 3; i++) {
      const wx = r.x + 16 + hash(tile.x, tile.y, i + 81) * 60;
      const wy = r.y + 12 + hash(tile.x, tile.y, i + 84) * 48;
      ctx.beginPath();
      ctx.moveTo(wx - 6, wy);
      ctx.lineTo(wx + 6, wy);
      ctx.moveTo(wx, wy - 6);
      ctx.lineTo(wx, wy + 6);
      ctx.stroke();
    }
    if (hash(tile.x, tile.y, 88) > 0.62) {
      // Coral rock breaking the surface.
      ctx.fillStyle = '#ff8a75';
      ctx.beginPath();
      ctx.ellipse(r.x + 24 + hash(tile.x, tile.y, 89) * 44,
        r.y + 48, 13, 8, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#ffb3a0';
      ctx.beginPath();
      ctx.ellipse(r.x + 20 + hash(tile.x, tile.y, 89) * 44,
        r.y + 44, 7, 5, 0, Math.PI, 0);
      ctx.fill();
    }
  }
  if (kind === '.' && hash(tile.x, tile.y, 91) > 0.78) {
    // Pirate supply crate left on the sand.
    const cx0 = r.x + 12 + hash(tile.x, tile.y, 92) * 40;
    const cy0 = r.y + 40;
    ctx.fillStyle = '#b5773f';
    ctx.fillRect(cx0, cy0, 30, 26);
    ctx.strokeStyle = '#6e4525';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx0, cy0, 30, 26);
    ctx.beginPath();
    ctx.moveTo(cx0, cy0);
    ctx.lineTo(cx0 + 30, cy0 + 26);
    ctx.moveTo(cx0 + 30, cy0);
    ctx.lineTo(cx0, cy0 + 26);
    ctx.stroke();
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
  // Coral objective banner over the hut roof.
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(r.x + 46, r.y + 14);
  ctx.lineTo(r.x + 46, r.y - 6);
  ctx.stroke();
  ctx.fillStyle = '#ff6b5e';
  ctx.beginPath();
  ctx.moveTo(r.x + 46, r.y - 6);
  ctx.quadraticCurveTo(r.x + 62, r.y - 10, r.x + 78, r.y - 2);
  ctx.quadraticCurveTo(r.x + 62, r.y + 4, r.x + 46, r.y + 7);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = '#ffc93c';
  ctx.beginPath();
  ctx.arc(r.x + 58, r.y, 4, 0, 7);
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
  drawPirateBoat(ctx, state, pal);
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

// The pirates' landing boat, anchored on the bottom-most water tile
// (deep water first, then shallows) that no unit is standing on.
function drawPirateBoat(ctx, state, pal) {
  let anchor = null;
  for (const want of ['w', 's']) {
    for (let y = ROWS - 1; y >= 0 && !anchor; y--) {
      for (let x = COLS - 1; x >= 0; x--) {
        if (state.grid[y][x].terrain !== want) continue;
        if (state.units.some((u) => u.hp > 0 && u.x === x && u.y === y)) continue;
        anchor = { x, y };
        break;
      }
    }
    if (anchor) break;
  }
  if (!anchor) return;
  const c = tileCenter(anchor.x, anchor.y);
  const cx = Math.min(c.x, BOARD_X + COLS * TILE_W - 84);
  const baseY = c.y + 26;
  ctx.save();
  // Wake.
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 8, 78, 13, 0, 0.15, Math.PI - 0.15);
  ctx.stroke();
  // Hull.
  ctx.fillStyle = '#7c4a26';
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 76, baseY - 26);
  ctx.lineTo(cx + 76, baseY - 26);
  ctx.lineTo(cx + 54, baseY + 8);
  ctx.lineTo(cx - 54, baseY + 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#a06a3b';
  ctx.fillRect(cx - 76, baseY - 34, 152, 10);
  ctx.strokeRect(cx - 76, baseY - 34, 152, 10);
  // Mast and purple pirate sail with a skull mark.
  ctx.strokeStyle = '#5b3a22';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx, baseY - 30);
  ctx.lineTo(cx, baseY - 118);
  ctx.stroke();
  ctx.fillStyle = '#5b3a8e';
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + 4, baseY - 116);
  ctx.quadraticCurveTo(cx + 62, baseY - 92, cx + 54, baseY - 44);
  ctx.lineTo(cx + 4, baseY - 44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx + 30, baseY - 82, 13, 0, 7);
  ctx.fill();
  ctx.fillStyle = pal.ink;
  ctx.beginPath();
  ctx.arc(cx + 25, baseY - 84, 3.4, 0, 7);
  ctx.arc(cx + 35, baseY - 84, 3.4, 0, 7);
  ctx.fill();
  ctx.fillRect(cx + 24, baseY - 72, 12, 5);
  // Small purple pennant.
  ctx.fillStyle = '#3d2566';
  ctx.beginPath();
  ctx.moveTo(cx, baseY - 118);
  ctx.lineTo(cx - 34, baseY - 110);
  ctx.lineTo(cx, baseY - 102);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Labelled terrain tags: the nearest examples of each special terrain
// to the acting unit carry a bold pill naming their rule, so cover,
// high ground, healing and shallows are readable systems, not hints.
const TERRAIN_TAGS = {
  p: { label: 'COVER -30%', color: '#2e7d4f', max: 2 },
  c: { label: 'HIGH +15%', color: '#a85f35', max: 1 },
  h: { label: 'HEAL +4', color: '#1d7fb8', max: 1 },
  s: { label: 'SHALLOWS -2 DEF', color: '#146c8e', max: 1 },
};

export function drawTerrainTags(ctx, state) {
  if (state.screen !== 'battle') return;
  const ref = state.units.find((u) => u.id === state.currentId)
    || state.units.find((u) => u.side === 'hero' && u.hp > 0);
  if (!ref) return;
  const occupied = new Set(state.units
    .filter((u) => u.hp > 0).map((u) => tileKey(u.x, u.y)));
  const candidates = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const kind = state.grid[y][x].terrain;
      if (!TERRAIN_TAGS[kind]) continue;
      if (occupied.has(tileKey(x, y)) && kind !== 'h') continue;
      // Skip tags a neighbouring unit would visually swallow.
      if (kind !== 'h' && state.units.some((u) => u.hp > 0
        && Math.abs(u.x - x) + Math.abs(u.y - y) <= 1)) continue;
      candidates.push({ x, y, kind, d: manhattan(ref, { x, y }) });
    }
  }
  candidates.sort((a, b) => (a.d - b.d) || (a.y - b.y) || (a.x - b.x));
  const shown = { p: 0, c: 0, h: 0, s: 0 };
  ctx.font = 'bold 16px Verdana, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const cand of candidates) {
    const tag = TERRAIN_TAGS[cand.kind];
    if (shown[cand.kind] >= tag.max) continue;
    const r = tileRect(cand.x, cand.y);
    const w = ctx.measureText(tag.label).width + 26;
    let px = r.x + r.w / 2 - w / 2;
    px = Math.max(BOARD_X + 4, Math.min(px, BOARD_X + COLS * TILE_W - w - 4));
    const py = r.y + 4;
    // Never hide a tag under the Banner Charge meter or forecast panel.
    if (px < 420 && py < 130) continue;
    if (state.forecast && px < 476 && py > 440) continue;
    shown[cand.kind] += 1;
    ctx.fillStyle = 'rgba(255,248,230,0.95)';
    ctx.strokeStyle = tag.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(px, py, w, 25, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = tag.color;
    ctx.beginPath();
    ctx.arc(px + 13, py + 12.5, 5, 0, 7);
    ctx.fill();
    ctx.fillStyle = '#16324f';
    ctx.fillText(tag.label, px + w / 2 + 7, py + 13.5);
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
      // Deep saturated blue at higher alpha: a pale wash disappears on
      // sand at thumbnail scale, this stays readable while the terrain
      // underneath still shows through.
      ctx.fillStyle = 'rgba(0,110,255,0.52)';
      ctx.fillRect(r.x + 6, r.y + 6, r.w - 12, r.h - 12);
      // Thin white halo under a thick dark-blue edge so the field pops
      // against sand, grass and shallows alike.
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 10;
      ctx.strokeRect(r.x + 5, r.y + 5, r.w - 10, r.h - 10);
      ctx.strokeStyle = 'rgba(0,40,175,1)';
      ctx.lineWidth = 7;
      ctx.strokeRect(r.x + 5, r.y + 5, r.w - 10, r.h - 10);
    }
  }
  // Legend chip, bottom-centre of the board. Drawn with the overlay
  // (before units/HUD) so it never covers a unit.
  const hasMove = state.moveTiles && state.moveTiles.size > 1;
  const hasAttack = state.attackTiles && state.attackTiles.size > 0;
  if (hasMove || hasAttack) {
    const w = 336, h = 34;
    // Shifted right of centre so the forecast panel (drawn later,
    // bottom-left) never covers the chip.
    const px = BOARD_X + COLS * TILE_W - w - 282;
    const py = BOARD_Y + ROWS * TILE_H - h - 4;
    ctx.fillStyle = 'rgba(10,35,70,0.88)';
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(px, py, w, h, 17);
    ctx.fill();
    ctx.stroke();
    ctx.font = 'bold 16px Verdana, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgb(0,110,255)';
    ctx.fillRect(px + 18, py + 9, 16, 16);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px + 18, py + 9, 16, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('BLUE = MOVE', px + 42, py + h / 2 + 1);
    ctx.fillStyle = 'rgb(239,71,111)';
    ctx.fillRect(px + 176, py + 9, 16, 16);
    ctx.strokeRect(px + 176, py + 9, 16, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('RED = RANGE', px + 200, py + h / 2 + 1);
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
