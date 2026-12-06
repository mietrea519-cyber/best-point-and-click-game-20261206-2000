// The Keeper's Last Light — deterministic screenshot states.
// One job: stage the game for ?shot=start|play|end&seed=1, paint twice, and
// tell the screenshot taker the frame is ready via window.__shotReady.
// Every shot shows the full game: the painted scene, the characters, three
// usable-looking hotspots, a dialogue line, and two objects in the strip.
import { BRAM_LINES } from './story.js';
import { createGame, currentObjective, say } from './state.js';

function stageStart(game) {
  // The opening: cold hearth, Bram shivering, Wren just inside the door.
  game.started = true;
  game.wrenX = 640;
  game.time = 3.2;
  say(game, 'Bram', BRAM_LINES.first);
}

function stagePlay(game) {
  // Mid-game: the fire burns, the key is pocketed, the cellar stands open
  // and Wren has just taken the empty can from the workbench.
  game.started = true;
  game.time = 7.5;
  game.flags.fireLit = true;
  game.flags.keyTaken = true;
  game.flags.canTaken = true;
  game.flags.cellarOpen = true;
  game.flags.talkedBram = 2;
  game.inventory = ['key', 'canEmpty'];
  game.wrenX = 615;
  game.facing = 1;
  say(game, 'Bram', BRAM_LINES.cellarOpen);
}

function stageEnd(game) {
  // The win: the lamp burns, the beam sweeps the storm, Bram is laughing.
  game.started = true;
  game.time = 12.0;
  game.flags.fireLit = true;
  game.flags.keyTaken = true;
  game.flags.canTaken = true;
  game.flags.cellarOpen = true;
  game.flags.canFilled = true;
  game.flags.lampLit = true;
  game.flags.catPetted = true;
  game.flags.talkedBram = 4;
  game.inventory = ['key', 'canFull'];
  game.won = true;
  game.wrenX = 1080;
  game.facing = -1;
  say(game, 'Bram', BRAM_LINES.lampLit);
}

// Returns a staged game for the query, or null when no ?shot= is present.
export function gameForShot(params) {
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;
  const game = createGame(seed);
  if (shot === 'start') stageStart(game);
  else if (shot === 'play') stagePlay(game);
  else if (shot === 'end') stageEnd(game);
  else return null;
  // Staging sets flags directly, bypassing the action handler that normally
  // recomputes the objective — refresh it so the strip names the real goal.
  game.objective = currentObjective(game);
  return game;
}

// Paint the staged frame twice (so every flicker and glow settles), then
// signal readiness. The caller passes its own paint function.
export function markShotReady(paint) {
  paint();
  paint();
  window.__shotReady = true;
}
