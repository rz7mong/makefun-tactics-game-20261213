// Unit silhouettes drawn as bold flat vector shapes: bright-coral
// wardens with oversized class weapons against dark-purple pirates,
// faction base discs and big status badges. No image assets.
import { tileCenter } from './renderBoard.js';

const INK = '#16324f';
const CORAL = '#ff5a47';
const CORAL_DARK = '#d94a3f';
const CREAM = '#fff3d6';
const PURPLE = '#4a2c7a';
const PURPLE_DARK = '#3d2566';
const SKIN = '#f2b183';
const GOLD = '#ffc93c';

function shape(ctx, fill, draw) {
  ctx.beginPath();
  draw();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(2.5, ctx.__lw || 4);
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function limb(ctx, x1, y1, x2, y2, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function head(ctx, cx, cy, r, skin) {
  shape(ctx, skin || SKIN, () => ctx.arc(cx, cy, r, 0, 7));
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(cx - r * 0.34, cy - r * 0.08, r * 0.11, 0, 7);
  ctx.arc(cx + r * 0.34, cy - r * 0.08, r * 0.11, 0, 7);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(2, r * 0.14);
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.28, r * 0.4, 0.25, Math.PI - 0.25);
  ctx.stroke();
}

// One class silhouette centred at cx with feet on feetY, h pixels tall.
export function drawUnitSilhouette(ctx, kind, cx, feetY, h, time) {
  const u = h / 100;
  ctx.__lw = Math.max(2.5, 3.4 * u);
  const bob = time ? Math.sin(time * 2.4 + cx * 0.05) * 2.2 * u : 0;
  const top = feetY - h + bob;

  // Ground shadow.
  ctx.fillStyle = 'rgba(22,50,79,0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, feetY + 3 * u, (kind === 'crab' ? 58 : 30) * u, 8 * u, 0, 0, 7);
  ctx.fill();

  if (kind === 'crab') return drawCrab(ctx, cx, feetY, u, bob);
  if (kind === 'bulwark') return drawBulwark(ctx, cx, feetY, u, bob);

  const hero = ['spear', 'archer', 'tide'].includes(kind);
  const main = hero ? CORAL : PURPLE;
  const dark = hero ? CORAL_DARK : PURPLE_DARK;

  // Flowing faction cape behind the body: bright coral vs deep purple,
  // the biggest single colour block on every unit.
  shape(ctx, hero ? CORAL : PURPLE_DARK, () => {
    ctx.moveTo(cx - 16 * u, top + 32 * u);
    ctx.quadraticCurveTo(cx - 44 * u, top + 62 * u, cx - 38 * u, feetY - 4 * u);
    ctx.quadraticCurveTo(cx - 20 * u, feetY - 14 * u, cx - 12 * u, feetY - 20 * u);
    ctx.lineTo(cx - 10 * u, top + 36 * u);
    ctx.closePath();
  });
  shape(ctx, hero ? CORAL : PURPLE_DARK, () => {
    ctx.moveTo(cx + 16 * u, top + 32 * u);
    ctx.quadraticCurveTo(cx + 44 * u, top + 62 * u, cx + 38 * u, feetY - 4 * u);
    ctx.quadraticCurveTo(cx + 20 * u, feetY - 14 * u, cx + 12 * u, feetY - 20 * u);
    ctx.lineTo(cx + 10 * u, top + 36 * u);
    ctx.closePath();
  });

  // Legs and boots: coral trousers for wardens, near-black for pirates,
  // so each side reads as one colour block top to toe.
  const legColor = hero ? CORAL_DARK : '#241533';
  limb(ctx, cx - 9 * u, feetY - 26 * u, cx - 13 * u, feetY - 2 * u, 12 * u, legColor);
  limb(ctx, cx + 9 * u, feetY - 26 * u, cx + 14 * u, feetY - 2 * u, 12 * u, legColor);
  shape(ctx, INK, () => ctx.rect(cx - 22 * u, feetY - 7 * u, 17 * u, 7 * u));
  shape(ctx, INK, () => ctx.rect(cx + 6 * u, feetY - 7 * u, 17 * u, 7 * u));

  // Tunic / coat body.
  const coat = kind === 'captain' || kind === 'tide';
  shape(ctx, main, () => {
    ctx.moveTo(cx - 20 * u, top + 34 * u);
    ctx.lineTo(cx + 20 * u, top + 34 * u);
    ctx.lineTo(cx + (coat ? 26 : 17) * u, feetY - (coat ? 8 : 22) * u);
    if (kind === 'tide') {
      ctx.quadraticCurveTo(cx + 12 * u, feetY - 16 * u, cx, feetY - 8 * u);
      ctx.quadraticCurveTo(cx - 12 * u, feetY - 16 * u, cx - 26 * u, feetY - 8 * u);
    } else {
      ctx.lineTo(cx - (coat ? 26 : 17) * u, feetY - (coat ? 8 : 22) * u);
    }
    ctx.closePath();
  });
  // Belt and chest emblem.
  ctx.fillStyle = GOLD;
  ctx.fillRect(cx - 17 * u, top + 58 * u, 34 * u, 7 * u);
  shape(ctx, hero ? CREAM : GOLD, () => ctx.arc(cx, top + 46 * u, 7.5 * u, 0, 7));

  // Big faction shoulder pads.
  shape(ctx, hero ? CORAL : PURPLE_DARK, () => ctx.ellipse(cx - 21 * u, top + 38 * u, 13 * u, 10 * u, -0.4, 0, 7));
  shape(ctx, hero ? CORAL : PURPLE_DARK, () => ctx.ellipse(cx + 21 * u, top + 38 * u, 13 * u, 10 * u, 0.4, 0, 7));

  // Arms.
  limb(ctx, cx - 18 * u, top + 40 * u, cx - 30 * u, top + 62 * u, 10 * u, main);
  limb(ctx, cx + 18 * u, top + 40 * u, cx + 30 * u, top + 60 * u, 10 * u, main);
  shape(ctx, SKIN, () => ctx.arc(cx - 31 * u, top + 64 * u, 6 * u, 0, 7));
  shape(ctx, SKIN, () => ctx.arc(cx + 31 * u, top + 62 * u, 6 * u, 0, 7));

  head(ctx, cx, top + 20 * u, 14.5 * u);

  if (kind === 'spear') {
    // Coral crest helmet, round shield, very tall spear.
    shape(ctx, CORAL, () => ctx.arc(cx, top + 16 * u, 15.5 * u, Math.PI, 0));
    shape(ctx, GOLD, () => {
      ctx.moveTo(cx - 4 * u, top + 2 * u);
      ctx.quadraticCurveTo(cx + 16 * u, top - 12 * u, cx + 22 * u, top + 4 * u);
      ctx.quadraticCurveTo(cx + 8 * u, top + 2 * u, cx + 4 * u, top + 8 * u);
      ctx.closePath();
    });
    shape(ctx, CORAL, () => ctx.arc(cx - 30 * u, top + 58 * u, 20 * u, 0, 7));
    shape(ctx, CREAM, () => ctx.arc(cx - 30 * u, top + 58 * u, 12 * u, 0, 7));
    shape(ctx, GOLD, () => ctx.arc(cx - 30 * u, top + 58 * u, 5 * u, 0, 7));
    limb(ctx, cx + 32 * u, feetY - 4 * u, cx + 32 * u, top - 34 * u, 6 * u, '#8a5a33');
    shape(ctx, '#dfe9f2', () => {
      ctx.moveTo(cx + 32 * u, top - 58 * u);
      ctx.lineTo(cx + 41 * u, top - 32 * u);
      ctx.lineTo(cx + 23 * u, top - 32 * u);
      ctx.closePath();
    });
  } else if (kind === 'archer') {
    // Hood plus a giant bow arcing over the head.
    shape(ctx, CORAL, () => ctx.arc(cx, top + 15 * u, 16.5 * u, Math.PI * 0.95, Math.PI * 2.05));
    shape(ctx, CORAL, () => {
      ctx.moveTo(cx - 15 * u, top + 22 * u);
      ctx.lineTo(cx + 15 * u, top + 22 * u);
      ctx.lineTo(cx, top + 36 * u);
      ctx.closePath();
    });
    ctx.strokeStyle = '#7c4a21';
    ctx.lineWidth = 7 * u;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx + 4 * u, top + 24 * u, 58 * u, Math.PI * 0.6, Math.PI * 1.74);
    ctx.stroke();
    const bx1 = cx + 4 * u + Math.cos(Math.PI * 0.6) * 58 * u;
    const by1 = top + 24 * u + Math.sin(Math.PI * 0.6) * 58 * u;
    const bx2 = cx + 4 * u + Math.cos(Math.PI * 1.74) * 58 * u;
    const by2 = top + 24 * u + Math.sin(Math.PI * 1.74) * 58 * u;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3 * u;
    ctx.beginPath();
    ctx.moveTo(bx1, by1);
    ctx.lineTo(cx + 34 * u, top + 58 * u);
    ctx.lineTo(bx2, by2);
    ctx.stroke();
    limb(ctx, cx + 34 * u, top + 58 * u, cx - 22 * u, top + 30 * u, 4.5 * u, '#8a5a33');
    shape(ctx, GOLD, () => {
      ctx.moveTo(cx - 30 * u, top + 24 * u);
      ctx.lineTo(cx - 14 * u, top + 26 * u);
      ctx.lineTo(cx - 22 * u, top + 38 * u);
      ctx.closePath();
    });
  } else if (kind === 'tide') {
    // Circlet, wave robe trim and a tall staff with a glowing blue orb.
    shape(ctx, GOLD, () => ctx.rect(cx - 15 * u, top + 7 * u, 30 * u, 7 * u));
    shape(ctx, '#2ec4b6', () => ctx.arc(cx, top + 10 * u, 5 * u, 0, 7));
    ctx.strokeStyle = '#bfe8f2';
    ctx.lineWidth = 6 * u;
    ctx.beginPath();
    ctx.arc(cx - 12 * u, feetY - 20 * u, 10 * u, Math.PI, 0);
    ctx.arc(cx + 12 * u, feetY - 20 * u, 10 * u, Math.PI, 0);
    ctx.stroke();
    limb(ctx, cx + 33 * u, feetY - 4 * u, cx + 33 * u, top - 26 * u, 6.5 * u, '#5b7a8e');
    const glow = ctx.createRadialGradient(cx + 33 * u, top - 38 * u, 2, cx + 33 * u, top - 38 * u, 24 * u);
    glow.addColorStop(0, 'rgba(168,236,245,0.95)');
    glow.addColorStop(1, 'rgba(46,196,182,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx + 33 * u, top - 38 * u, 24 * u, 0, 7);
    ctx.fill();
    shape(ctx, '#2ec4b6', () => ctx.arc(cx + 33 * u, top - 38 * u, 13 * u, 0, 7));
    shape(ctx, '#e8fbff', () => ctx.arc(cx + 28 * u, top - 43 * u, 4.5 * u, 0, 7));
  } else if (kind === 'raider') {
    // Teal bandana + teal chest stripes: raiders read apart at a glance.
    shape(ctx, '#2ec4b6', () => ctx.rect(cx - 17 * u, top + 0 * u, 34 * u, 14 * u));
    shape(ctx, '#2ec4b6', () => {
      ctx.moveTo(cx + 16 * u, top + 12 * u);
      ctx.lineTo(cx + 30 * u, top + 30 * u);
      ctx.lineTo(cx + 18 * u, top + 32 * u);
      ctx.closePath();
    });
    shape(ctx, GOLD, () => ctx.arc(cx + 16 * u, top + 8 * u, 5 * u, 0, 7));
    ctx.strokeStyle = '#2ec4b6';
    ctx.lineWidth = 6 * u;
    for (const yy of [44, 54]) {
      ctx.beginPath();
      ctx.moveTo(cx - 16 * u, top + yy * u);
      ctx.lineTo(cx + 16 * u, top + yy * u);
      ctx.stroke();
    }
    // Huge curved cutlass raised high.
    shape(ctx, '#dfe9f2', () => {
      ctx.moveTo(cx + 30 * u, top + 58 * u);
      ctx.quadraticCurveTo(cx + 62 * u, top + 30 * u, cx + 58 * u, top - 26 * u);
      ctx.quadraticCurveTo(cx + 44 * u, top + 22 * u, cx + 22 * u, top + 50 * u);
      ctx.closePath();
    });
    limb(ctx, cx + 24 * u, top + 64 * u, cx + 32 * u, top + 52 * u, 7 * u, GOLD);
  } else if (kind === 'pistolier') {
    // Wide-brim hat and an extended pistol arm.
    shape(ctx, '#ef476f', () => ctx.ellipse(cx, top + 8 * u, 29 * u, 9 * u, 0, 0, 7));
    shape(ctx, '#ef476f', () => ctx.rect(cx - 14 * u, top - 16 * u, 28 * u, 24 * u));
    shape(ctx, GOLD, () => ctx.rect(cx - 14 * u, top + 2 * u, 28 * u, 6 * u));
    limb(ctx, cx + 18 * u, top + 42 * u, cx + 46 * u, top + 38 * u, 10 * u, PURPLE);
    shape(ctx, SKIN, () => ctx.arc(cx + 48 * u, top + 38 * u, 6 * u, 0, 7));
    shape(ctx, '#3a3f4a', () => ctx.rect(cx + 48 * u, top + 30 * u, 26 * u, 9 * u));
    shape(ctx, '#8a5a33', () => ctx.rect(cx + 46 * u, top + 38 * u, 9 * u, 14 * u));
    shape(ctx, GOLD, () => ctx.arc(cx + 76 * u, top + 34 * u, 4 * u, 0, 7));
  } else if (kind === 'captain') {
    // Feathered tall hat, gold epaulettes, beard and a long coat.
    shape(ctx, PURPLE_DARK, () => ctx.ellipse(cx, top + 10 * u, 28 * u, 8 * u, 0, 0, 7));
    shape(ctx, PURPLE, () => ctx.rect(cx - 16 * u, top - 22 * u, 32 * u, 32 * u));
    shape(ctx, GOLD, () => ctx.rect(cx - 16 * u, top + 2 * u, 32 * u, 7 * u));
    shape(ctx, '#ef476f', () => {
      ctx.moveTo(cx + 14 * u, top - 20 * u);
      ctx.quadraticCurveTo(cx + 44 * u, top - 44 * u, cx + 48 * u, top - 16 * u);
      ctx.quadraticCurveTo(cx + 30 * u, top - 14 * u, cx + 16 * u, top - 8 * u);
      ctx.closePath();
    });
    shape(ctx, '#4a3226', () => {
      ctx.moveTo(cx - 12 * u, top + 24 * u);
      ctx.quadraticCurveTo(cx, top + 52 * u, cx + 12 * u, top + 24 * u);
      ctx.quadraticCurveTo(cx, top + 34 * u, cx - 12 * u, top + 24 * u);
      ctx.closePath();
    });
    shape(ctx, GOLD, () => ctx.ellipse(cx - 22 * u, top + 36 * u, 12 * u, 7 * u, -0.4, 0, 7));
    shape(ctx, GOLD, () => ctx.ellipse(cx + 22 * u, top + 36 * u, 12 * u, 7 * u, 0.4, 0, 7));
    shape(ctx, '#dfe9f2', () => {
      ctx.moveTo(cx + 30 * u, top + 60 * u);
      ctx.lineTo(cx + 58 * u, top + 8 * u);
      ctx.lineTo(cx + 66 * u, top + 14 * u);
      ctx.lineTo(cx + 38 * u, top + 64 * u);
      ctx.closePath();
    });
  }
}

function drawBulwark(ctx, cx, feetY, u, bob) {
  const top = feetY - 100 * u + bob;
  // Coral cape spilling out behind the shell.
  shape(ctx, CORAL, () => {
    ctx.moveTo(cx - 26 * u, top + 34 * u);
    ctx.quadraticCurveTo(cx - 56 * u, top + 66 * u, cx - 48 * u, feetY - 2 * u);
    ctx.quadraticCurveTo(cx - 30 * u, feetY - 12 * u, cx - 22 * u, feetY - 18 * u);
    ctx.closePath();
  });
  shape(ctx, CORAL, () => {
    ctx.moveTo(cx + 26 * u, top + 34 * u);
    ctx.quadraticCurveTo(cx + 56 * u, top + 66 * u, cx + 48 * u, feetY - 2 * u);
    ctx.quadraticCurveTo(cx + 30 * u, feetY - 12 * u, cx + 22 * u, feetY - 18 * u);
    ctx.closePath();
  });
  limb(ctx, cx - 14 * u, feetY - 20 * u, cx - 18 * u, feetY - 2 * u, 13 * u, CORAL_DARK);
  limb(ctx, cx + 14 * u, feetY - 20 * u, cx + 19 * u, feetY - 2 * u, 13 * u, CORAL_DARK);
  shape(ctx, INK, () => ctx.rect(cx - 28 * u, feetY - 8 * u, 20 * u, 8 * u));
  shape(ctx, INK, () => ctx.rect(cx + 9 * u, feetY - 8 * u, 20 * u, 8 * u));
  // Giant turtle-shell shield covering the body.
  shape(ctx, '#2e7d4f', () => ctx.ellipse(cx, top + 58 * u, 40 * u, 44 * u, 0, 0, 7));
  shape(ctx, '#57b25e', () => ctx.ellipse(cx, top + 56 * u, 31 * u, 35 * u, 0, 0, 7));
  ctx.strokeStyle = '#2e7d4f';
  ctx.lineWidth = 4 * u;
  for (const [dx, dy, r] of [[0, 0, 15], [-19, -16, 10], [19, -16, 10], [-19, 17, 10], [19, 17, 10]]) {
    ctx.beginPath();
    ctx.arc(cx + dx * u, top + (56 + dy) * u, r * u, 0, 7);
    ctx.stroke();
  }
  ctx.strokeStyle = CORAL;
  ctx.lineWidth = 13 * u;
  ctx.beginPath();
  ctx.ellipse(cx, top + 58 * u, 40 * u, 44 * u, 0, 0, 7);
  ctx.stroke();
  // Coral banner planted on the shell: the Bulwark carries the flag.
  limb(ctx, cx + 30 * u, top + 34 * u, cx + 30 * u, top - 22 * u, 5 * u, '#8a5a33');
  shape(ctx, CORAL, () => {
    ctx.moveTo(cx + 30 * u, top - 22 * u);
    ctx.quadraticCurveTo(cx + 48 * u, top - 26 * u, cx + 58 * u, top - 16 * u);
    ctx.quadraticCurveTo(cx + 46 * u, top - 10 * u, cx + 30 * u, top - 8 * u);
    ctx.closePath();
  });
  head(ctx, cx, top + 14 * u, 15 * u);
  shape(ctx, CORAL, () => ctx.arc(cx, top + 10 * u, 16 * u, Math.PI, 0));
  shape(ctx, GOLD, () => ctx.arc(cx, top - 4 * u, 5 * u, 0, 7));
  limb(ctx, cx + 36 * u, top + 52 * u, cx + 48 * u, top + 70 * u, 11 * u, CORAL);
  shape(ctx, SKIN, () => ctx.arc(cx + 49 * u, top + 72 * u, 7 * u, 0, 7));
}

function drawCrab(ctx, cx, feetY, u, bob) {
  const bodyY = feetY - 42 * u + bob;
  // Legs.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      limb(ctx, cx + side * 34 * u, bodyY + 16 * u,
        cx + side * (58 + i * 4) * u, feetY - (2 + i * 7) * u, 8 * u, PURPLE_DARK);
    }
  }
  // Cannon on the shell.
  shape(ctx, '#3a3f4a', () => {
    ctx.moveTo(cx - 14 * u, bodyY - 36 * u);
    ctx.lineTo(cx + 44 * u, bodyY - 68 * u);
    ctx.lineTo(cx + 56 * u, bodyY - 50 * u);
    ctx.lineTo(cx + 2 * u, bodyY - 20 * u);
    ctx.closePath();
  });
  shape(ctx, INK, () => ctx.ellipse(cx + 51 * u, bodyY - 59 * u, 10 * u, 13 * u, 0.7, 0, 7));
  shape(ctx, GOLD, () => ctx.arc(cx - 8 * u, bodyY - 30 * u, 8 * u, 0, 7));
  // Shell body.
  shape(ctx, PURPLE, () => ctx.ellipse(cx, bodyY, 52 * u, 36 * u, 0, 0, 7));
  shape(ctx, '#7a55b8', () => ctx.ellipse(cx, bodyY - 8 * u, 40 * u, 24 * u, 0, 0, 7));
  ctx.strokeStyle = PURPLE_DARK;
  ctx.lineWidth = 4 * u;
  for (const dx of [-26, 0, 26]) {
    ctx.beginPath();
    ctx.arc(cx + dx * u, bodyY - 4 * u, 13 * u, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  // Eye stalks and angry eyes.
  limb(ctx, cx - 14 * u, bodyY - 28 * u, cx - 18 * u, bodyY - 48 * u, 6 * u, PURPLE_DARK);
  limb(ctx, cx + 14 * u, bodyY - 28 * u, cx + 18 * u, bodyY - 48 * u, 6 * u, PURPLE_DARK);
  shape(ctx, '#ffffff', () => ctx.arc(cx - 19 * u, bodyY - 52 * u, 9 * u, 0, 7));
  shape(ctx, '#ffffff', () => ctx.arc(cx + 19 * u, bodyY - 52 * u, 9 * u, 0, 7));
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(cx - 17 * u, bodyY - 51 * u, 4 * u, 0, 7);
  ctx.arc(cx + 17 * u, bodyY - 51 * u, 4 * u, 0, 7);
  ctx.fill();
  // Giant claws.
  for (const side of [-1, 1]) {
    shape(ctx, PURPLE, () => ctx.ellipse(cx + side * 56 * u, bodyY + 8 * u, 20 * u, 16 * u, side * 0.5, 0, 7));
    shape(ctx, '#7a55b8', () => ctx.ellipse(cx + side * 66 * u, bodyY - 8 * u, 13 * u, 10 * u, side * -0.6, 0, 7));
  }
}

export function unitHeight(unit) {
  if (unit.kind === 'crab') return 132;
  if (unit.kind === 'captain') return 142;
  if (unit.kind === 'bulwark') return 124;
  return 118;
}

export function drawHealthBar(ctx, unit, cx, topY) {
  const w = unit.kind === 'crab' ? 98 : 78;
  const h = 13;
  const x = cx - w / 2;
  ctx.fillStyle = INK;
  ctx.fillRect(x - 2, topY - 2, w + 4, h + 4);
  ctx.fillStyle = '#5a1f2b';
  ctx.fillRect(x, topY, w, h);
  const frac = Math.max(0, unit.hp / unit.maxHp);
  ctx.fillStyle = frac > 0.5 ? '#57d95e' : frac > 0.25 ? '#ffc93c' : '#ef476f';
  ctx.fillRect(x, topY, w * frac, h);
  ctx.font = 'bold 17px Verdana, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  const label = unit.hp + '/' + unit.maxHp;
  ctx.strokeText(label, cx, topY + h / 2 + 1);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, cx, topY + h / 2 + 1);
}

// All living units, back row first, with selection ring and status icons.
export function drawUnits(ctx, state, time) {
  const sorted = state.units
    .filter((u) => u.hp > 0)
    .slice()
    .sort((a, b) => (a.drawY - b.drawY) || (a.drawX - b.drawX));
  for (const unit of sorted) {
    const c = tileCenter(unit.drawX, unit.drawY);
    const feetY = c.y + 30;
    const isCurrent = state.currentId === unit.id;
    const isTarget = state.forecast && state.forecast.defenderId === unit.id;
    if (isCurrent || isTarget) {
      ctx.strokeStyle = isTarget ? '#ef476f' : GOLD;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(c.x, feetY + 4, 42, 14, 0, 0, 7);
      ctx.stroke();
      if (isCurrent) {
        ctx.fillStyle = GOLD;
        ctx.beginPath();
        const ay = feetY - unitHeight(unit) - 34 + (state.frozen ? 0 : Math.sin(time * 5) * 4);
        ctx.moveTo(c.x - 13, ay);
        ctx.lineTo(c.x + 13, ay);
        ctx.lineTo(c.x, ay + 17);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }
    // Faction base disc: coral under every warden, purple under every
    // pirate, so sides read instantly even in the smallest cell.
    ctx.fillStyle = unit.side === 'hero' ? 'rgba(255,90,71,0.92)' : 'rgba(74,44,122,0.92)';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(c.x, feetY + 5, unit.kind === 'crab' ? 62 : 42, 14, 0, 0, 7);
    ctx.fill();
    ctx.stroke();
    const lungeX = unit.lunge ? unit.lunge * 16 : 0;
    ctx.save();
    if (unit.acted && state.screen === 'battle' && !isCurrent) ctx.globalAlpha = 0.82;
    if (unit.flash > 0) ctx.globalAlpha = 0.55;
    drawUnitSilhouette(ctx, unit.kind, c.x + lungeX, feetY, unitHeight(unit),
      state.frozen ? 0 : time);
    ctx.restore();
    drawHealthBar(ctx, unit, c.x, feetY - unitHeight(unit) - 24);
    // Big status badges stacked above the HP bar: PINNED, SUNK,
    // SHIELD +4 and the Captain's RALLY +2 aura on nearby pirates.
    const captain = state.units.find((u) => u.kind === 'captain' && u.hp > 0);
    const rallied = unit.side === 'pirate' && unit.kind !== 'captain' && captain
      && Math.abs(unit.x - captain.x) + Math.abs(unit.y - captain.y) <= 2;
    const badges = [];
    if (unit.pinned) badges.push(['PINNED', '#ef476f', '#ffffff']);
    if (unit.sunk) badges.push(['SUNK', '#1d7fb8', '#ffffff']);
    if (unit.shield > 0) badges.push(['SHIELD +4', '#2e7d4f', '#ffffff']);
    if (rallied) badges.push(['RALLY +2', '#ffc93c', INK]);
    ctx.font = 'bold 19px Verdana, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    badges.forEach(([text, color, ink], i) => {
      const by = feetY - unitHeight(unit) - 44 - i * 31 - (unit.x % 2) * 17;
      const w = ctx.measureText(text).width + 24;
      ctx.fillStyle = color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      const bx = c.x + (unit.x % 2 ? -16 : 16);
      ctx.beginPath();
      ctx.roundRect(bx - w / 2, by - 14, w, 28, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.fillText(text, bx, by + 1);
    });
  }
}

// Big floating combat labels: damage, MISS with its reason, FLANK, PUSHED.
export function drawDamageNumbers(ctx, state) {
  for (const f of state.floaters) {
    const alpha = Math.max(0, Math.min(1, f.life / 0.45));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold ' + (f.size || 42) + 'px Verdana, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 9;
    ctx.strokeStyle = INK;
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color || '#ffffff';
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  }
}

// Projectiles and wave effects between attacker and defender.
export function drawEffects(ctx, state) {
  for (const e of state.effects) {
    if (e.type === 'projectile') {
      const x = e.x1 + (e.x2 - e.x1) * e.t;
      const y = e.y1 + (e.y2 - e.y1) * e.t - Math.sin(e.t * Math.PI) * (e.arc || 30);
      ctx.fillStyle = e.color || GOLD;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, e.radius || 8, 0, 7);
      ctx.fill();
      ctx.stroke();
    } else if (e.type === 'wave') {
      ctx.strokeStyle = 'rgba(46,196,182,0.9)';
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(e.x + i * 26 * e.dir, e.y - i * 8, 30 + i * 12,
          e.dir > 0 ? -1.2 : Math.PI - 1.2, e.dir > 0 ? 1.2 : Math.PI + 1.2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(216,255,248,0.95)';
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(e.x + ((i * 37) % 90 - 20) * e.dir, e.y - 34 + (i * 23) % 56, 6 + (i % 3) * 3, 0, 7);
        ctx.fill();
      }
    } else if (e.type === 'confetti') {
      ctx.fillStyle = e.color;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.rot);
      ctx.fillRect(-10, -4, 20, 8);
      ctx.restore();
    }
  }
}
