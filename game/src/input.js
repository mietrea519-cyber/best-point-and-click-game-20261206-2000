// The Keeper's Last Light — mouse and keyboard.
// One job: turn pointer moves, clicks and keys into game calls, and keep
// the hovered hotspot and inventory slot the renderer needs.
import { INV_Y, VIEW_W } from './config.js';
import { clickHotspot, clickInventory, restartGame, visibleHotspots } from './state.js';
import { toggleMute, unlockAudio } from './audio.js';

export function createMouse() {
  return { x: 0, y: 0, inCanvas: false, hotspotId: null };
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = VIEW_W / rect.width;
  const scaleY = VIEW_H / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

export function hotspotAt(game, x, y) {
  for (const h of visibleHotspots(game)) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h.id;
  }
  return null;
}

export function inventorySlotAt(x, y) {
  if (y < INV_Y + 28 || y > INV_Y + 72) return -1;
  const slot = Math.floor((x - 20) / 76);
  return slot >= 0 && slot < 6 ? slot : -1;
}

// Wire the canvas up. Returns a cleanup function; the game object is
// replaced on restart, so handlers read it through getGame().
export function attachInput(canvas, getGame, setGame, audio) {
  const mouse = createMouse();
  let hoveredSlot = -1;

  function refreshHover(event) {
    const game = getGame();
    const p = canvasPoint(canvas, event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inCanvas = true;
    mouse.hotspotId = game.started && !game.won ? hotspotAt(game, p.x, p.y) : null;
    hoveredSlot = inventorySlotAt(p.x, p.y);
  }

  function onMove(event) {
    refreshHover(event);
  }

  function onLeave() {
    mouse.inCanvas = false;
    mouse.hotspotId = null;
    hoveredSlot = -1;
  }

  function onClick(event) {
    const game = getGame();
    unlockAudio(audio);
    const p = canvasPoint(canvas, event);
    if (!game.started) {
      game.started = true;
      return;
    }
    if (game.won) {
      setGame(restartGame(game));
      return;
    }
    const slot = inventorySlotAt(p.x, p.y);
    if (slot >= 0) {
      const itemId = game.inventory[slot];
      if (itemId) clickInventory(game, itemId);
      return;
    }
    const id = hotspotAt(game, p.x, p.y);
    if (id) clickHotspot(game, id);
  }

  function onKey(event) {
    const game = getGame();
    if (event.key === 'Escape') {
      game.selectedItem = null;
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      toggleMute(audio);
      return;
    }
    if (!game.started || game.won) return;
    // Number keys pick an inventory item; Tab cycles hotspots.
    const num = Number.parseInt(event.key, 10);
    if (num >= 1 && num <= game.inventory.length) {
      unlockAudio(audio);
      clickInventory(game, game.inventory[num - 1]);
      return;
    }
    if (event.key === 'Tab') {
      event.preventDefault();
      const spots = visibleHotspots(game);
      if (!spots.length) return;
      const current = spots.findIndex((h) => h.id === mouse.hotspotId);
      const next = spots[(current + 1) % spots.length];
      mouse.hotspotId = next.id;
      mouse.x = next.x + next.w / 2;
      mouse.y = next.y + next.h / 2;
      mouse.inCanvas = true;
      return;
    }
    if (event.key === 'Enter' && mouse.hotspotId) {
      unlockAudio(audio);
      clickHotspot(game, mouse.hotspotId);
    }
  }

  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mouseleave', onLeave);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKey);

  return {
    mouse,
    hoveredSlot: () => hoveredSlot,
    detach() {
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mouseleave', onLeave);
      canvas.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKey);
    },
  };
}
