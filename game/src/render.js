// The Keeper's Last Light — one frame of the game on screen.
// One job: turn the state into pixels — hotspots that glow, the dialogue
// bar, the inventory strip, the cursor label, the title and the ending.
import { DIALOG_H, DIALOG_Y, INV_H, INV_Y, ITEMS, PALETTE, SCENE_H, VIEW_H, VIEW_W } from './config.js';
import { drawScene } from './scene.js';
import { hotspotLabel, visibleHotspots } from './state.js';
import { END_SUB, END_TITLE, SUBTITLE, TITLE, TITLE_HINT } from './story.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// A hotspot must look usable even in a still screenshot: a soft golden
// shimmer ring, brighter on the one under the mouse.
function drawHotspotHints(ctx, game, hoveredId) {
  const pulse = 0.5 + 0.5 * Math.sin(game.time * 2.4);
  for (const h of visibleHotspots(game)) {
    const hovered = h.id === hoveredId;
    const alpha = hovered ? 0.95 : 0.3 + pulse * 0.25;
    ctx.save();
    ctx.strokeStyle = `rgba(255, 214, 120, ${alpha})`;
    ctx.lineWidth = hovered ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -game.time * 12;
    roundRect(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 10);
    ctx.stroke();
    ctx.restore();
    // A tiny sparkle at the corner, so the eye finds the hotspot.
    const sx = h.x + h.w - 6;
    const sy = h.y + 2;
    const s = 3 + pulse * 2;
    ctx.fillStyle = `rgba(255, 236, 170, ${0.5 + pulse * 0.5})`;
    ctx.beginPath();
    ctx.moveTo(sx, sy - s);
    ctx.quadraticCurveTo(sx, sy, sx + s, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy + s);
    ctx.quadraticCurveTo(sx, sy, sx - s, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy - s);
    ctx.fill();
  }
}

// Little drawn icons for the inventory strip, one per item.
export function drawItemIcon(ctx, itemId, x, y, size) {
  const item = ITEMS[itemId];
  if (!item) return;
  ctx.save();
  ctx.translate(x, y);
  const s = size / 44;
  ctx.scale(s, s);
  if (itemId === 'matches') {
    ctx.fillStyle = '#8a6420';
    ctx.fillRect(8, 20, 28, 7);
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.arc(10, 23, 5, 0, Math.PI * 2);
    ctx.arc(18, 23, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = item.detail;
    ctx.beginPath();
    ctx.arc(10, 23, 2, 0, Math.PI * 2);
    ctx.arc(18, 23, 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'note') {
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.moveTo(10, 6);
    ctx.lineTo(34, 6);
    ctx.lineTo(34, 38);
    ctx.lineTo(10, 38);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a6420';
    ctx.fillRect(10, 6, 24, 4);
    ctx.strokeStyle = item.detail;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(14, 16 + i * 6);
      ctx.lineTo(30, 16 + i * 6);
      ctx.stroke();
    }
  } else if (itemId === 'key') {
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(14, 16, 8, 0, Math.PI * 2);
    ctx.moveTo(20, 22);
    ctx.lineTo(34, 36);
    ctx.moveTo(28, 30);
    ctx.lineTo(34, 30);
    ctx.moveTo(32, 34);
    ctx.lineTo(38, 34);
    ctx.stroke();
  } else if (itemId === 'canEmpty' || itemId === 'canFull') {
    ctx.fillStyle = item.color;
    roundRect(ctx, 8, 14, 26, 22, 4);
    ctx.fill();
    ctx.fillStyle = item.detail;
    ctx.fillRect(34, 18, 8, 5);
    ctx.beginPath();
    ctx.moveTo(34, 20);
    ctx.lineTo(42, 16);
    ctx.lineTo(42, 26);
    ctx.lineTo(34, 24);
    ctx.closePath();
    ctx.fill();
    if (itemId === 'canFull') {
      ctx.fillStyle = '#ffd76a';
      ctx.fillRect(12, 10, 18, 4);
    }
  }
  ctx.restore();
}

function drawDialogueBar(ctx, game) {
  ctx.fillStyle = '#2b1d12';
  ctx.fillRect(0, DIALOG_Y, VIEW_W, DIALOG_H);
  ctx.fillStyle = PALETTE.parchment;
  roundRect(ctx, 16, DIALOG_Y + 8, VIEW_W - 32, DIALOG_H - 16, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  roundRect(ctx, 16, DIALOG_Y + 8, VIEW_W - 32, DIALOG_H - 16, 10);
  ctx.stroke();
  const { speaker, text } = game.dialogue;
  ctx.fillStyle = '#8a6420';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(speaker.toUpperCase(), 34, DIALOG_Y + 16);
  ctx.fillStyle = '#2b1d12';
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, text, 34, DIALOG_Y + 38, VIEW_W - 68, 21);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

function drawInventoryStrip(ctx, game, hoveredSlot) {
  ctx.fillStyle = '#1d130b';
  ctx.fillRect(0, INV_Y, VIEW_W, INV_H);
  ctx.fillStyle = '#8a6420';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 20, INV_Y + 16);
  const slots = 6;
  for (let i = 0; i < slots; i++) {
    const x = 20 + i * 76;
    const y = INV_Y + 28;
    const itemId = game.inventory[i];
    const selected = itemId && game.selectedItem === itemId;
    const hovered = hoveredSlot === i;
    ctx.fillStyle = selected ? '#5d4229' : hovered ? '#3c2817' : '#2b1d12';
    roundRect(ctx, x, y, 64, 44, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.glow : '#5d4229';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, x, y, 64, 44, 8);
    ctx.stroke();
    if (itemId) {
      drawItemIcon(ctx, itemId, x + 10, y + 2, 44);
      ctx.fillStyle = '#f2e3c2';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].name, x + 32, y + 40);
    } else {
      ctx.fillStyle = '#5d4229';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('—', x + 32, y + 22);
    }
  }
  // The current objective, on the right of the strip.
  ctx.fillStyle = '#d9c49a';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('✦ ' + game.objective, VIEW_W - 24, INV_Y + 40);
  ctx.textAlign = 'left';
}

function drawCursorLabel(ctx, game, mouse) {
  if (!mouse.inCanvas) return;
  const label = mouse.hotspotId ? hotspotLabel(game, mouse.hotspotId) : '';
  const x = Math.min(mouse.x + 18, VIEW_W - 260);
  const y = Math.max(mouse.y - 34, 8);
  // The pointer itself: a small brass arrow.
  ctx.fillStyle = '#f2e3c2';
  ctx.strokeStyle = '#2b1d12';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(mouse.x, mouse.y);
  ctx.lineTo(mouse.x + 14, mouse.y + 14);
  ctx.lineTo(mouse.x + 8, mouse.y + 15);
  ctx.lineTo(mouse.x + 11, mouse.y + 22);
  ctx.lineTo(mouse.x + 7, mouse.y + 23);
  ctx.lineTo(mouse.x + 4, mouse.y + 16);
  ctx.lineTo(mouse.x, mouse.y + 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  if (label) {
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(label).width + 20;
    ctx.fillStyle = 'rgba(29, 19, 11, 0.92)';
    roundRect(ctx, x, y, w, 28, 7);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, y, w, 28, 7);
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 10, y + 15);
  }
}

function drawTitleScreen(ctx, game) {
  ctx.fillStyle = 'rgba(14, 24, 48, 0.82)';
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = PALETTE.lampBeam;
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(TITLE, VIEW_W / 2, 200);
  ctx.fillStyle = '#f2e3c2';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText(SUBTITLE, VIEW_W / 2, 256);
  const glow = 0.6 + 0.4 * Math.sin(game.time * 3);
  ctx.fillStyle = `rgba(255, 233, 168, ${glow})`;
  ctx.font = '18px Georgia, serif';
  ctx.fillText(TITLE_HINT, VIEW_W / 2, 330);
  // A small lamp, burning, under the title.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(VIEW_W / 2 - 3, 380, 6, 26);
  ctx.beginPath();
  ctx.arc(VIEW_W / 2, 372, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.fireCore;
  ctx.beginPath();
  ctx.arc(VIEW_W / 2, 372, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'left';
}

function drawEndBanner(ctx, game) {
  const bannerH = 110;
  const y = (SCENE_H - bannerH) / 2 - 40;
  ctx.fillStyle = 'rgba(14, 24, 48, 0.78)';
  ctx.fillRect(0, y, VIEW_W, bannerH);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(VIEW_W, y);
  ctx.moveTo(0, y + bannerH);
  ctx.lineTo(VIEW_W, y + bannerH);
  ctx.stroke();
  ctx.fillStyle = PALETTE.lampBeam;
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(END_TITLE, VIEW_W / 2, y + 34);
  ctx.fillStyle = '#f2e3c2';
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillText(END_SUB, VIEW_W / 2, y + 76);
  ctx.textAlign = 'left';
}

// One frame: scene, hints, bars, cursor, overlays. `mouse` carries the
// pointer position and the hotspot id under it, if any.
export function renderFrame(ctx, game, mouse, hoveredSlot) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawScene(ctx, game);
  if (game.started && !game.won) drawHotspotHints(ctx, game, mouse.hotspotId);
  if (game.won) drawEndBanner(ctx, game);
  drawDialogueBar(ctx, game);
  drawInventoryStrip(ctx, game, hoveredSlot);
  if (!game.started) drawTitleScreen(ctx, game);
  drawCursorLabel(ctx, game, mouse);
}
