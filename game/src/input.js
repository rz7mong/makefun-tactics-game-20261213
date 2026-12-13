// Mouse and keyboard input: click tiles and buttons, WASD/arrows move
// the grid cursor, Enter confirms, Tab cycles targets, Esc backs out.
import { BOARD_X, BOARD_Y, TILE_W, TILE_H } from './renderBoard.js';
import { COLS, ROWS } from './gridBoard.js';

export function pixelToTile(px, py) {
  const x = Math.floor((px - BOARD_X) / TILE_W);
  const y = Math.floor((py - BOARD_Y) / TILE_H);
  return x >= 0 && y >= 0 && x < COLS && y < ROWS ? { x, y } : null;
}

export function clickTile(state, px, py, handlers) {
  const tile = pixelToTile(px, py);
  if (tile) handlers.tile(tile.x, tile.y, px, py);
  else handlers.pixel(px, py);
}

export function keyboardCursor(state, key) {
  const moves = {
    ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0],
    ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1],
  };
  const move = moves[key];
  if (!move || !state.cursor) return false;
  state.cursor = {
    x: Math.max(0, Math.min(COLS - 1, state.cursor.x + move[0])),
    y: Math.max(0, Math.min(ROWS - 1, state.cursor.y + move[1])),
  };
  return true;
}

export function confirmAction(state, handlers) {
  if (state.forecast) handlers.button('confirm-attack');
  else if (state.cursor) handlers.tile(state.cursor.x, state.cursor.y, 0, 0);
}

export function attachInput(canvas, state, handlers) {
  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }
  canvas.addEventListener('pointermove', (event) => {
    const p = toCanvas(event);
    handlers.hover(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toCanvas(event);
    handlers.pixel(p.x, p.y, true);
  });
  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab', ' '].includes(event.key)) {
      event.preventDefault();
    }
    handlers.key(event.key);
  });
}
