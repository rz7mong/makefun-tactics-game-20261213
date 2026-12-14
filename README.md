# CORAL BANNER — Turn-based Tactics

[![Best Turn-based Tactics Game](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![Rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/rz7mong/makefun-tactics-game-20261213/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)
[![Reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/rz7mong/makefun-tactics-game-20261213/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600)

Four coral wardens defend their bright tropical islands against purple
pirates, one 12x9 grid at a time. Every unit acts in Speed order on a
permanent turn-order rail; blue tiles show where you can move, red tiles
where you can strike, and a big forecast panel previews DMG, HIT, CRIT
and COUNTER before you commit. Misses always explain themselves
("MISS — palm cover!").

## How to play

- Click a warden's blue tile to move, then ATTACK, use an ability, or WAIT.
- Click a pirate in the red tiles to aim; check the forecast, then confirm.
- Watch the tide: every 3rd turn is HIGH TIDE and the Reef Archer
  reaches 1 tile farther (range 2-4). Defeated pirates drop gold loot
  by class (Raider 15, Pistolier 20, Cannon Crab 40, Captain 60).
- Fill the Banner Charge meter with flank hits, ability hits and kills;
  at 100% press RALLY (or the R key) to heal every warden +4 HP and
  clear PINNED / SUNK.
- Keyboard: arrows/WASD move the cursor, Enter confirms, Tab cycles
  targets, R rallies, Esc backs out.
- Win each island by defeating every pirate — on the last island, bring
  down Captain Morvain. Lose if all four wardens fall.

## Counted systems

- **4 hero classes** with signature abilities: Spearwarden (Pin — the
  pirate cannot move next turn), Reef Archer (Volley — ignores palm
  cover, range 2-3), Tidecaller (Surge — push 1 tile; deep water deals
  6 and sinks the pirate for a turn), Bulwark (Shield Wall — adjacent
  allies +4 DEF).
- **4 pirate classes**: Cutlass Raider, Pistolier (range 2), Cannon Crab
  (splash damage), Captain Morvain (rallies nearby pirates for +2 ATK).
- **4 named maps**: Sandbar Skirmish, Twin Bridges, Palm Fort and
  Captain's Reef at sunset.
- **8 terrain types** that change the plan: sand, grass, palm cover
  (-30% enemy HIT, move cost 2), shallows (cost 2, -2 DEF), deep water
  (impassable — until a Surge puts you there), cliffs (+1 range, +15%
  HIT), one-tile bridges, and huts that heal 4 HP.
- **Positioning rules**: flanking from behind deals +3 DMG, counterattacks
  answer in-range defenders, and the forecast numbers are exactly the
  numbers combat uses.
- **Banner Charge + RALLY**: a segmented 0-100% meter fills on flank
  hits (+25%), ability hits (+25%) and kills (+50%); spending it at
  100% heals all living wardens +4 HP and clears PINNED / SUNK, at the
  cost of the active warden's turn. Status badges (PINNED, SUNK,
  SHIELD +4, RALLY +2) and labelled terrain tags (COVER -30%,
  HIGH +15%, HEAL +4, SHALLOWS -2 DEF) keep every system readable on
  the board itself.
- **Rewards**: clearing an island pays gold (defeated pirates, standing
  wardens and a clear bonus) and names the next island to sail to.

Pure canvas and synthesized WebAudio: no external assets, no network
requests. Open `game/index.html` in a browser to play.
