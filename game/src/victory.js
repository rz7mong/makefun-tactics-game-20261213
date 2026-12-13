// How a map ends: every pirate down (or the Captain), or every warden.
import { livingUnits } from './gridBoard.js';

export function enemiesLeft(state) {
  return livingUnits(state.units, 'pirate').length;
}

export function wardensStanding(state) {
  return livingUnits(state.units, 'hero').length;
}

export function checkVictory(state) {
  if (state.map.id === 'captains-reef') {
    const captain = state.units.find((u) => u.kind === 'captain');
    return !captain || captain.hp <= 0;
  }
  return enemiesLeft(state) === 0;
}

export function checkDefeat(state) {
  return wardensStanding(state) === 0;
}

// Stars reward a fast, intact crew; a long fight with losses earns fewer.
export function victoryStars(state) {
  let stars = 3;
  if (state.turn > 8) stars -= 1;
  if (wardensStanding(state) < 4) stars -= 1;
  return Math.max(1, stars);
}
