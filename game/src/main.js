// The Keeper's Last Light — bootstrap and game loop.
// One job: start the game, run the frame loop, and drain queued sounds.
import { VIEW_H, VIEW_W } from './config.js';
import { createAudio, playEffect } from './audio.js';
import { attachInput } from './input.js';
import { renderFrame } from './render.js';
import { gameForShot, markShotReady } from './shots.js';
import { createGame, update } from './state.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  // The canvas is always 1280x720 inside; CSS scales it to the window.
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
}

let game = createGame(1);
const audio = createAudio();
const input = attachInput(canvas, () => game, (next) => { game = next; }, audio);

// A screenshot state replaces the fresh game before the first frame.
const params = new URLSearchParams(window.location.search);
const staged = gameForShot(params);
if (staged) game = staged;

let last = performance.now();

function paint() {
  fitCanvas();
  renderFrame(ctx, game, input.mouse, input.hoveredSlot());
  status.textContent = game.dialogue.speaker + ': ' + game.dialogue.text;
}

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  update(game, dt);
  paint();
  for (const sound of game.sounds.splice(0)) playEffect(audio, sound);
  requestAnimationFrame(frame);
}

if (staged) {
  // Screenshot mode: no loop, just the staged frame, painted twice.
  markShotReady(paint);
} else {
  fitCanvas();
  requestAnimationFrame(frame);
}
