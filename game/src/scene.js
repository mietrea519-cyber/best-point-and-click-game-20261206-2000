// The Keeper's Last Light — the painted scene.
// One job: draw the cottage, the storm outside and everyone in it, in code.
// No image files: every wall, wave and whisker is a canvas path.
import { PALETTE, SCENE_H, VIEW_W } from './config.js';
import { mulberry32 } from './rng.js';

// Rain is placed once from the seed, so a screenshot seed replays the same
// storm; only the fall offset moves with time.
const RAIN = (() => {
  const rng = mulberry32(20261206);
  return Array.from({ length: 90 }, () => ({
    x: rng() * VIEW_W,
    y: rng() * SCENE_H,
    len: 10 + rng() * 14,
    speed: 260 + rng() * 160,
  }));
})();

const WAVES = (() => {
  const rng = mulberry32(77);
  return Array.from({ length: 9 }, (_, i) => ({ x: 30 + i * 24 + rng() * 10, amp: 3 + rng() * 4, phase: rng() * 6 }));
})();

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function flame(ctx, x, y, h, t) {
  // A flame is three nested teardrops that wobble with time.
  const wob = Math.sin(t * 7 + x) * 3;
  const layers = [
    [h, PALETTE.ember],
    [h * 0.68, PALETTE.fire],
    [h * 0.38, PALETTE.fireCore],
  ];
  for (const [lh, color] of layers) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - lh);
    ctx.quadraticCurveTo(x + lh * 0.42 + wob, y - lh * 0.4, x, y);
    ctx.quadraticCurveTo(x - lh * 0.42 + wob, y - lh * 0.4, x, y - lh);
    ctx.fill();
  }
}

// The view through the window: black sea, rain, and Gull Rock's tower.
// When the lamp is lit the beam sweeps the storm.
function drawWindowView(ctx, game) {
  const x = 660, y = 60, w = 220, h = 180;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, PALETTE.skyStorm);
  sky.addColorStop(1, PALETTE.skyNight);
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Moon, half-hidden by cloud.
  ctx.fillStyle = '#e8e4c8';
  ctx.beginPath();
  ctx.arc(x + 170, y + 34, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(22,35,61,0.85)';
  ctx.beginPath();
  ctx.arc(x + 178, y + 28, 15, 0, Math.PI * 2);
  ctx.fill();
  // The tower of Gull Rock, out at sea.
  ctx.fillStyle = '#0a1220';
  ctx.beginPath();
  ctx.moveTo(x + 96, y + h);
  ctx.lineTo(x + 104, y + 62);
  ctx.lineTo(x + 122, y + 62);
  ctx.lineTo(x + 130, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0a1220';
  ctx.fillRect(x + 100, y + 52, 26, 12);
  // The lamp room: dark, or burning gold with a sweeping beam.
  if (game.flags.lampLit) {
    ctx.fillStyle = PALETTE.lampBeam;
    ctx.beginPath();
    ctx.arc(x + 113, y + 58, 7, 0, Math.PI * 2);
    ctx.fill();
    const angle = -0.5 + 0.9 * (0.5 + 0.5 * Math.sin(game.time * 0.7));
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = PALETTE.lampBeam;
    ctx.translate(x + 113, y + 58);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(230, -16);
    ctx.lineTo(230, 16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = '#1a2436';
    ctx.fillRect(x + 106, y + 53, 14, 9);
  }
  // Sea, with waves that roll with time.
  ctx.fillStyle = PALETTE.seaDark;
  ctx.fillRect(x, y + 138, w, h - 138);
  ctx.strokeStyle = PALETTE.sea;
  ctx.lineWidth = 2;
  for (const wave of WAVES) {
    ctx.beginPath();
    const wy = y + 148 + (wave.x % 24);
    ctx.moveTo(x + wave.x, wy + Math.sin(game.time * 1.4 + wave.phase) * wave.amp);
    ctx.quadraticCurveTo(x + wave.x + 10, wy - 4, x + wave.x + 20, wy + Math.sin(game.time * 1.4 + wave.phase) * wave.amp);
    ctx.stroke();
  }
  // Rain streaks across the glass.
  ctx.strokeStyle = 'rgba(200, 220, 255, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const drop of RAIN) {
    if (drop.x < x || drop.x > x + w) continue;
    const dy = (drop.y + game.time * drop.speed) % (h + 20);
    ctx.moveTo(drop.x, y + dy);
    ctx.lineTo(drop.x - 3, y + dy + drop.len);
  }
  ctx.stroke();
  ctx.restore();
  // Window frame and crossbars.
  ctx.strokeStyle = '#2e1d10';
  ctx.lineWidth = 8;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y);
  ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2);
  ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

function drawHearth(ctx, game) {
  const x = 150, y = 300, w = 150, h = 150;
  // Stone surround.
  ctx.fillStyle = '#6b6f75';
  ctx.fillRect(x - 12, y - 10, w + 24, h + 24);
  ctx.fillStyle = '#565b61';
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      ctx.fillRect(x - 6 + c * 38, y - 4 + r * 38, 32, 30);
    }
  }
  // Firebox.
  ctx.fillStyle = '#1a1210';
  ctx.fillRect(x + 14, y + 30, w - 28, h - 30);
  if (game.flags.fireLit) {
    const t = game.time;
    flame(ctx, x + 60, y + h - 18, 62 + Math.sin(t * 9) * 6, t);
    flame(ctx, x + 95, y + h - 18, 48 + Math.sin(t * 11 + 2) * 5, t + 1);
    flame(ctx, x + 128, y + h - 18, 34 + Math.sin(t * 8 + 4) * 4, t + 2);
    // Warm glow spilling onto the floor.
    const glow = ctx.createRadialGradient(x + 90, y + h, 10, x + 90, y + h, 190);
    glow.addColorStop(0, 'rgba(255, 157, 46, 0.35)');
    glow.addColorStop(1, 'rgba(255, 157, 46, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 110, y - 40, 400, 260);
    // Logs.
    ctx.strokeStyle = '#4a2f18';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(x + 30, y + h - 14);
    ctx.lineTo(x + 130, y + h - 22);
    ctx.moveTo(x + 34, y + h - 22);
    ctx.lineTo(x + 126, y + h - 12);
    ctx.stroke();
  } else {
    // Cold logs waiting for a match.
    ctx.strokeStyle = '#4a2f18';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x + 34, y + h - 16);
    ctx.lineTo(x + 122, y + h - 22);
    ctx.moveTo(x + 38, y + h - 24);
    ctx.lineTo(x + 118, y + h - 14);
    ctx.stroke();
    ctx.fillStyle = 'rgba(200, 220, 255, 0.12)';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('cold', x + 62, y + 60);
  }
  // Mantel, kettle and the brass key on its nail.
  ctx.fillStyle = '#2e1d10';
  ctx.fillRect(x - 16, y - 22, w + 32, 14);
  ctx.fillStyle = '#3a3a3a';
  ctx.beginPath();
  ctx.arc(x + 120, y - 22, 12, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x + 108, y - 22, 24, 6);
  if (!game.flags.keyTaken) {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(347, 258, 7, 0, Math.PI * 2);
    ctx.moveTo(347, 265);
    ctx.lineTo(347, 280);
    ctx.moveTo(347, 272);
    ctx.lineTo(354, 272);
    ctx.moveTo(347, 278);
    ctx.lineTo(354, 278);
    ctx.stroke();
  }
}

function drawBram(ctx, game) {
  // Bram sits on his stool by the hearth: big coat, white beard, flat cap.
  const x = 330, y = 430; // feet
  const shiver = game.flags.fireLit ? 0 : Math.sin(game.time * 18) * 1.5;
  ctx.save();
  ctx.translate(x + shiver, y);
  // Stool.
  ctx.fillStyle = '#2e1d10';
  ctx.fillRect(-26, -46, 52, 10);
  ctx.fillRect(-20, -36, 6, 36);
  ctx.fillRect(14, -36, 6, 36);
  // Coat: a broad seated shape.
  ctx.fillStyle = PALETTE.bramCoat;
  ctx.beginPath();
  ctx.moveTo(-34, -40);
  ctx.quadraticCurveTo(-40, -120, -14, -128);
  ctx.lineTo(16, -128);
  ctx.quadraticCurveTo(40, -118, 34, -40);
  ctx.closePath();
  ctx.fill();
  // Arms folded, hands near the fire when it burns.
  ctx.strokeStyle = PALETTE.bramCoat;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -110);
  ctx.quadraticCurveTo(-34, -84, -24, -66);
  ctx.moveTo(16, -110);
  ctx.quadraticCurveTo(34, -86, game.flags.fireLit ? -6 : 22, -64);
  ctx.stroke();
  // Head, beard, cap.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(0, -148, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.bramBeard;
  ctx.beginPath();
  ctx.moveTo(-19, -140);
  ctx.quadraticCurveTo(-16, -108, 0, -106);
  ctx.quadraticCurveTo(16, -108, 19, -140);
  ctx.quadraticCurveTo(0, -128, -19, -140);
  ctx.fill();
  ctx.fillStyle = '#4a3a5e';
  ctx.beginPath();
  ctx.arc(0, -162, 21, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-23, -164, 46, 6);
  // Eyes: closed in a contented line when warm, worried dots when cold.
  ctx.fillStyle = '#2b1d12';
  ctx.strokeStyle = '#2b1d12';
  ctx.lineWidth = 2;
  if (game.flags.fireLit || game.flags.lampLit) {
    ctx.beginPath();
    ctx.moveTo(-11, -150);
    ctx.quadraticCurveTo(-7, -147, -3, -150);
    ctx.moveTo(4, -150);
    ctx.quadraticCurveTo(8, -147, 12, -150);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-8, -150, 2, 0, Math.PI * 2);
    ctx.arc(8, -150, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWren(ctx, game) {
  // Wren, the apprentice: blue coat, orange hair in a tail, quick feet.
  const x = game.wrenX;
  const walking = game.walkTarget !== null;
  const bob = walking ? Math.abs(Math.sin(game.time * 12)) * 3 : Math.sin(game.time * 2) * 1;
  const y = 470 - bob;
  const dir = game.facing;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // Legs: scissor while walking, still when standing.
  const legSwing = walking ? Math.sin(game.time * 12) * 10 : 0;
  ctx.strokeStyle = '#2b2b2b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -52);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(4, -52);
  ctx.lineTo(4 - legSwing, 0);
  ctx.stroke();
  // Coat.
  ctx.fillStyle = PALETTE.wrenCoat;
  ctx.beginPath();
  ctx.moveTo(-16, -96);
  ctx.lineTo(16, -96);
  ctx.lineTo(20, -48);
  ctx.lineTo(-20, -48);
  ctx.closePath();
  ctx.fill();
  // Belt and satchel strap.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-20, -62, 40, 5);
  ctx.strokeStyle = '#6e4a1f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-14, -96);
  ctx.lineTo(12, -52);
  ctx.stroke();
  // Arm, swinging a little as she walks.
  ctx.strokeStyle = PALETTE.wrenCoat;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(10, -92);
  ctx.quadraticCurveTo(24, -72, 18 + (walking ? Math.sin(game.time * 12) * 4 : 0), -58);
  ctx.stroke();
  // Head and hair.
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(0, -112, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.wrenHair;
  ctx.beginPath();
  ctx.arc(-1, -116, 15, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-14, -116);
  ctx.quadraticCurveTo(-26, -96, -18, -78);
  ctx.lineTo(-12, -96);
  ctx.closePath();
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#2b1d12';
  ctx.beginPath();
  ctx.arc(6, -112, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCat(ctx, game) {
  // Mackerel, curled by the hearth — or asleep on Bram's boots when warm.
  const asleepOnBoots = game.flags.fireLit && game.flags.catPetted;
  const x = asleepOnBoots ? 356 : 500;
  const y = asleepOnBoots ? 448 : 462;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = PALETTE.cat;
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(24, -8, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(18, -16);
  ctx.lineTo(20, -24);
  ctx.lineTo(25, -17);
  ctx.moveTo(26, -17);
  ctx.lineTo(29, -25);
  ctx.lineTo(33, -17);
  ctx.fill();
  // Tail, curled around.
  ctx.strokeStyle = PALETTE.cat;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, 2);
  ctx.quadraticCurveTo(-38, -8, -26, -12);
  ctx.stroke();
  if (!game.flags.catPetted) {
    ctx.fillStyle = '#e8e2d4';
    ctx.beginPath();
    ctx.arc(27, -8, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCellarAndTower(ctx, game) {
  // Cellar door: locked planks, or open dark with the barrel inside.
  const x = 560, y = 250, w = 110, h = 210;
  ctx.fillStyle = '#3c2817';
  ctx.fillRect(x - 6, y - 8, w + 12, h + 14);
  if (game.flags.cellarOpen) {
    ctx.fillStyle = '#0d0906';
    ctx.fillRect(x, y, w, h);
    // The barrel, down the steps.
    ctx.fillStyle = '#5a3d22';
    ctx.beginPath();
    ctx.ellipse(617, 428, 30, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(587, 392, 60, 36);
    ctx.beginPath();
    ctx.ellipse(617, 392, 30, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2e1d10';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(587, 404);
    ctx.lineTo(647, 404);
    ctx.moveTo(587, 420);
    ctx.lineTo(647, 420);
    ctx.stroke();
    ctx.fillStyle = '#1a1210';
    ctx.beginPath();
    ctx.ellipse(617, 392, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(217, 164, 65, 0.5)';
    ctx.beginPath();
    ctx.ellipse(617, 392, 14, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#2e1d10';
    ctx.lineWidth = 2;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(x + (w / 4) * i, y);
      ctx.lineTo(x + (w / 4) * i, y + h);
      ctx.stroke();
    }
    ctx.strokeStyle = '#2e1d10';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y + 60);
    ctx.lineTo(x + w, y + 60);
    ctx.moveTo(x, y + 150);
    ctx.lineTo(x + w, y + 150);
    ctx.stroke();
    // Padlock.
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(x + w - 26, y + 96, 18, 20);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + w - 17, y + 96, 8, Math.PI, 0);
    ctx.stroke();
  }
  // Tower stair: a tall arched door with a winding stair hinted above it.
  const tx = 1140, ty = 200, tw = 110, th = 260;
  ctx.fillStyle = '#2e1d10';
  ctx.beginPath();
  ctx.moveTo(tx - 6, ty + th);
  ctx.lineTo(tx - 6, ty + 40);
  ctx.quadraticCurveTo(tx + tw / 2, ty - 30, tx + tw + 6, ty + 40);
  ctx.lineTo(tx + tw + 6, ty + th);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = game.flags.lampLit ? '#8a6420' : '#241708';
  ctx.beginPath();
  ctx.moveTo(tx, ty + th);
  ctx.lineTo(tx, ty + 44);
  ctx.quadraticCurveTo(tx + tw / 2, ty + 6, tx + tw, ty + 44);
  ctx.lineTo(tx + tw, ty + th);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(tx + tw - 16, ty + th - 80, 5, 0, Math.PI * 2);
  ctx.fill();
  if (game.flags.lampLit) {
    // Warm light spills down the stair.
    const glow = ctx.createLinearGradient(0, ty, 0, ty + th);
    glow.addColorStop(0, 'rgba(255, 233, 168, 0.55)');
    glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.moveTo(tx, ty + th);
    ctx.lineTo(tx, ty + 44);
    ctx.quadraticCurveTo(tx + tw / 2, ty + 6, tx + tw, ty + 44);
    ctx.lineTo(tx + tw, ty + th);
    ctx.closePath();
    ctx.fill();
  }
}

function drawWorkbench(ctx, game) {
  // Workbench with the oil can, the logbook and Bram's tools.
  const x = 880, y = 330, w = 230, h = 130;
  ctx.fillStyle = '#5d4229';
  ctx.fillRect(x, y + 60, w, 14);
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(x + 10, y + 74, 12, 56);
  ctx.fillRect(x + w - 22, y + 74, 12, 56);
  // Wick trimmers and a rag.
  ctx.strokeStyle = '#9aa0a6';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 150, y + 52);
  ctx.lineTo(x + 175, y + 60);
  ctx.moveTo(x + 150, y + 60);
  ctx.lineTo(x + 175, y + 52);
  ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(x + 180, y + 48, 26, 12);
  // The oil can, until Wren takes it.
  if (!game.flags.canTaken) {
    ctx.fillStyle = '#7f8c8d';
    roundRect(ctx, x + 60, y + 18, 44, 42, 6);
    ctx.fill();
    ctx.fillStyle = '#5d6d7e';
    ctx.fillRect(x + 104, y + 22, 26, 8);
    ctx.beginPath();
    ctx.moveTo(x + 104, y + 26);
    ctx.lineTo(x + 128, y + 18);
    ctx.lineTo(x + 128, y + 34);
    ctx.lineTo(x + 104, y + 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(x + 76, y + 8, 12, 10);
  }
  // The logbook, open on the bench.
  ctx.fillStyle = PALETTE.parchment;
  ctx.save();
  ctx.translate(x + 180, y + 40);
  ctx.rotate(-0.06);
  ctx.fillRect(-22, -8, 44, 22);
  ctx.strokeStyle = PALETTE.parchmentDark;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(0, 14);
  ctx.stroke();
  ctx.strokeStyle = '#7a6a4a';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-18, -2 + i * 5);
    ctx.lineTo(-3, -2 + i * 5);
    ctx.moveTo(4, -2 + i * 5);
    ctx.lineTo(18, -2 + i * 5);
    ctx.stroke();
  }
  ctx.restore();
}

// The whole scene, in paint order: back wall, window, furniture, people.
export function drawScene(ctx, game) {
  // Wall and floor.
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, 0, VIEW_W, 400);
  ctx.fillStyle = PALETTE.wallDark;
  ctx.fillRect(0, 400, VIEW_W, SCENE_H - 400);
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 460, VIEW_W, SCENE_H - 460);
  ctx.strokeStyle = PALETTE.floorBoard;
  ctx.lineWidth = 2;
  for (let y = 478; y < SCENE_H; y += 22) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  // Ceiling beams.
  ctx.fillStyle = PALETTE.beam;
  ctx.fillRect(0, 0, VIEW_W, 16);
  ctx.fillRect(420, 16, 18, 60);
  ctx.fillRect(900, 16, 18, 60);
  // A framed picture: Gull Rock in calmer days.
  ctx.fillStyle = '#2e1d10';
  ctx.fillRect(440, 70, 96, 74);
  ctx.fillStyle = PALETTE.sea;
  ctx.fillRect(448, 78, 80, 58);
  ctx.fillStyle = '#e8e4c8';
  ctx.beginPath();
  ctx.arc(500, 96, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0a1220';
  ctx.beginPath();
  ctx.moveTo(492, 136);
  ctx.lineTo(496, 100);
  ctx.lineTo(504, 100);
  ctx.lineTo(508, 136);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lampBeam;
  ctx.fillRect(494, 96, 12, 5);

  drawWindowView(ctx, game);
  drawHearth(ctx, game);
  drawCellarAndTower(ctx, game);
  drawWorkbench(ctx, game);
  drawBram(ctx, game);
  drawCat(ctx, game);
  drawWren(ctx, game);

  // Lamplight: when the fire or the lamp burns, the room glows warm.
  if (game.flags.fireLit || game.flags.lampLit) {
    const glow = ctx.createRadialGradient(240, 380, 40, 240, 380, 520);
    glow.addColorStop(0, 'rgba(255, 180, 80, 0.10)');
    glow.addColorStop(1, 'rgba(255, 180, 80, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  }
  // A cold blue wash until the fire is lit.
  if (!game.flags.fireLit && !game.flags.lampLit) {
    ctx.fillStyle = 'rgba(20, 40, 80, 0.14)';
    ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  }
}
