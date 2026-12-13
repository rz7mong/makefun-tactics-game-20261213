// Per-unit turn order from Speed: the queue the right-hand rail displays
// is exactly the order units activate in.

export function buildTurnOrderQueue(units) {
  return units
    .filter((u) => u.hp > 0)
    .slice()
    .sort((a, b) => (b.speed - a.speed)
      || (a.side === b.side ? a.id - b.id : a.side === 'hero' ? -1 : 1))
    .map((u) => u.id);
}

export function unitById(state, id) {
  return state.units.find((u) => u.id === id) || null;
}

export function currentUnit(state) {
  return unitById(state, state.queue[state.queueIndex]);
}

// Units still to act this round, current first, then those already done.
export function railOrder(state) {
  const alive = state.queue
    .map((id) => unitById(state, id))
    .filter((u) => u && u.hp > 0);
  const pending = alive.filter((u) => !u.acted);
  const done = alive.filter((u) => u.acted);
  const cur = currentUnit(state);
  const rest = pending.filter((u) => !cur || u.id !== cur.id);
  return (cur && cur.hp > 0 ? [cur] : []).concat(rest, done);
}

// Mark the current unit done and step to the next living unit.
// Returns 'next' or 'round' when a fresh round (and queue) begins.
export function advanceTurnOrder(state) {
  const cur = currentUnit(state);
  if (cur) cur.acted = true;
  for (let step = 1; step <= state.queue.length; step++) {
    const idx = state.queueIndex + step;
    if (idx >= state.queue.length) break;
    const next = unitById(state, state.queue[idx]);
    if (next && next.hp > 0 && !next.acted) {
      state.queueIndex = idx;
      return 'next';
    }
  }
  state.turn += 1;
  for (const u of state.units) u.acted = false;
  state.queue = buildTurnOrderQueue(state.units);
  state.queueIndex = 0;
  return 'round';
}
