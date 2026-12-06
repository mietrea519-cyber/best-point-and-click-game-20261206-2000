// The Keeper's Last Light — the pure game state machine.
// One job: rules only, no DOM and no canvas, so Node can test the whole
// puzzle chain. The renderer and the input layer read this state; they
// never decide what an action means.
import { HOTSPOTS, WALK_SPEED, WREN_START_X } from './config.js';
import { BRAM_LINES, INTRO_LINE, NARRATION, OBJECTIVE_LINES } from './story.js';

export function createGame(seed = 1) {
  return {
    seed,
    time: 0,
    started: false, // title screen until the first click
    wrenX: WREN_START_X,
    walkTarget: null, // x Wren is walking to, or null
    pendingAction: null, // { kind, hotspotId, itemId } fired on arrival
    facing: -1, // -1 left, 1 right
    flags: {
      fireLit: false,
      keyTaken: false,
      canTaken: false,
      cellarOpen: false,
      canFilled: false,
      lampLit: false,
      catPetted: false,
      logbookRead: false,
      talkedBram: 0,
    },
    inventory: ['matches', 'note'],
    selectedItem: null,
    dialogue: { speaker: 'Wren', text: INTRO_LINE },
    objective: OBJECTIVE_LINES.start,
    won: false,
    sounds: [], // drained by the audio layer each frame: 'click' | 'pickup' | ...
  };
}

export function hasItem(game, id) {
  return game.inventory.includes(id);
}

export function giveItem(game, id) {
  if (!hasItem(game, id)) game.inventory.push(id);
}

export function takeItem(game, id) {
  game.inventory = game.inventory.filter((x) => x !== id);
  if (game.selectedItem === id) game.selectedItem = null;
}

export function say(game, speaker, text) {
  game.dialogue = { speaker, text };
}

export function queueSound(game, name) {
  game.sounds.push(name);
}

// Hotspots the player can see right now: the key vanishes once taken, the
// can once taken, the barrel until the cellar stands open.
export function visibleHotspots(game) {
  return HOTSPOTS.filter((h) => {
    if (h.id === 'keyhook' && game.flags.keyTaken) return false;
    if (h.id === 'oilcan' && game.flags.canTaken) return false;
    if (h.id === 'barrel' && !game.flags.cellarOpen) return false;
    return true;
  });
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) ?? null;
}

// The cursor label: what answers back when the mouse rests on a hotspot.
export function hotspotLabel(game, id) {
  const f = game.flags;
  const item = game.selectedItem;
  switch (id) {
    case 'bram': return 'Talk to Bram';
    case 'hearth':
      if (item === 'matches') return 'Light the hearth with a match';
      return f.fireLit ? 'Warm hearth (lit)' : 'Look at the cold hearth';
    case 'keyhook':
      return f.fireLit ? 'Take the brass key' : 'Brass key — Bram is watching';
    case 'workbench': return 'Look at the workbench';
    case 'oilcan': return 'Take the empty oil can';
    case 'cellar':
      if (f.cellarOpen) return 'Look down the cellar steps';
      if (item === 'key') return 'Unlock the cellar door';
      return 'Cellar door (locked)';
    case 'barrel':
      if (item === 'canEmpty') return 'Fill the oil can';
      return 'Oil barrel';
    case 'tower':
      if (hasItem(game, 'canFull')) return 'Climb up and light the lamp';
      return 'Tower stair';
    case 'window': return 'Look out at the storm';
    case 'cat': return 'Pet Mackerel';
    case 'logbook': return 'Read the logbook';
    default: return '';
  }
}

export function currentObjective(game) {
  const f = game.flags;
  if (f.lampLit) return OBJECTIVE_LINES.lampLit;
  if (f.canFilled) return OBJECTIVE_LINES.canFilled;
  if (f.cellarOpen) return OBJECTIVE_LINES.cellarOpen;
  if (f.keyTaken) return OBJECTIVE_LINES.keyTaken;
  if (f.fireLit) return OBJECTIVE_LINES.warmed;
  return OBJECTIVE_LINES.start;
}

// Clicking an inventory slot selects the item (click again to put it away).
export function clickInventory(game, itemId) {
  if (!hasItem(game, itemId)) return;
  game.selectedItem = game.selectedItem === itemId ? null : itemId;
  queueSound(game, 'click');
}

// Clicking a hotspot: Wren walks over, then the action fires on arrival.
// Using an item on a hotspot is the same walk, with the item in hand.
export function clickHotspot(game, id) {
  const hotspot = hotspotById(id);
  if (!hotspot) return;
  if (!visibleHotspots(game).some((h) => h.id === id)) return;
  const item = game.selectedItem;
  game.walkTarget = hotspot.walkX;
  game.pendingAction = { kind: 'hotspot', hotspotId: id, itemId: item };
  game.facing = hotspot.walkX >= game.wrenX ? 1 : -1;
  queueSound(game, 'step');
}

// One frame of time: walk, then fire the pending action on arrival.
export function update(game, dt) {
  game.time += dt;
  if (game.walkTarget === null) return;
  const dx = game.walkTarget - game.wrenX;
  const step = WALK_SPEED * dt;
  if (Math.abs(dx) <= step) {
    game.wrenX = game.walkTarget;
    game.walkTarget = null;
    const action = game.pendingAction;
    game.pendingAction = null;
    if (action) applyAction(game, action);
  } else {
    game.wrenX += Math.sign(dx) * step;
    game.facing = Math.sign(dx);
  }
}

// The heart of the game: what each click means, decided by the story.
function applyAction(game, action) {
  const f = game.flags;
  const { hotspotId, itemId } = action;
  game.selectedItem = null; // using an item spends the gesture, not the item
  switch (hotspotId) {
    case 'bram': {
      f.talkedBram += 1;
      queueSound(game, 'talk');
      if (f.lampLit) say(game, 'Bram', BRAM_LINES.lampLit);
      else if (f.canFilled) say(game, 'Bram', BRAM_LINES.canFilled);
      else if (f.cellarOpen) say(game, 'Bram', BRAM_LINES.cellarOpen);
      else if (f.keyTaken) say(game, 'Bram', BRAM_LINES.keyTaken);
      else if (f.fireLit) say(game, 'Bram', BRAM_LINES.warmed);
      else say(game, 'Bram', BRAM_LINES.first);
      break;
    }
    case 'hearth': {
      if (itemId === 'matches' && !f.fireLit) {
        f.fireLit = true;
        queueSound(game, 'fire');
        say(game, 'Wren', NARRATION.matchesOnHearth);
      } else if (itemId && itemId !== 'matches') {
        say(game, 'Wren', NARRATION.matchesElsewhere);
      } else if (f.fireLit) {
        say(game, 'Wren', NARRATION.hearthAlreadyLit);
      } else {
        say(game, 'Wren', NARRATION.hearthCold);
      }
      break;
    }
    case 'keyhook': {
      if (!f.fireLit) {
        queueSound(game, 'talk');
        say(game, 'Bram', '"Light the hearth first, Wren — then the key is yours. A cold keeper trusts no one, not even his own apprentice."');
      } else {
        f.keyTaken = true;
        giveItem(game, 'key');
        queueSound(game, 'pickup');
        say(game, 'Wren', NARRATION.keyHook);
      }
      break;
    }
    case 'workbench': {
      say(game, 'Wren', NARRATION.workbench);
      break;
    }
    case 'oilcan': {
      f.canTaken = true;
      giveItem(game, 'canEmpty');
      queueSound(game, 'pickup');
      say(game, 'Wren', NARRATION.oilCanTaken);
      break;
    }
    case 'cellar': {
      if (f.cellarOpen) {
        say(game, 'Wren', NARRATION.cellarOpen);
      } else if (itemId === 'key') {
        f.cellarOpen = true;
        queueSound(game, 'unlock');
        say(game, 'Wren', NARRATION.keyOnCellar);
      } else if (itemId) {
        say(game, 'Wren', NARRATION.cellarWrongItem);
      } else {
        say(game, 'Wren', NARRATION.cellarLocked);
      }
      break;
    }
    case 'barrel': {
      if (itemId === 'canEmpty') {
        f.canFilled = true;
        takeItem(game, 'canEmpty');
        giveItem(game, 'canFull');
        queueSound(game, 'pour');
        say(game, 'Wren', NARRATION.canOnBarrel);
      } else if (itemId) {
        say(game, 'Wren', NARRATION.barrelWrongItem);
      } else {
        say(game, 'Wren', NARRATION.barrel);
      }
      break;
    }
    case 'tower': {
      if (hasItem(game, 'canFull')) {
        f.lampLit = true;
        game.won = true;
        takeItem(game, 'canFull');
        queueSound(game, 'win');
        say(game, 'Wren', NARRATION.canOnLamp);
      } else if (hasItem(game, 'canEmpty')) {
        say(game, 'Wren', NARRATION.towerNoCan);
      } else {
        say(game, 'Wren', NARRATION.towerLocked);
      }
      break;
    }
    case 'window': {
      say(game, 'Wren', f.lampLit ? NARRATION.windowLit : NARRATION.windowStorm);
      break;
    }
    case 'cat': {
      if (!f.catPetted) {
        f.catPetted = true;
        queueSound(game, 'purr');
        say(game, 'Mackerel', NARRATION.catPetted);
      } else if (f.fireLit) {
        say(game, 'Mackerel', NARRATION.catWarm);
      } else {
        say(game, 'Mackerel', NARRATION.catNap);
      }
      break;
    }
    case 'logbook': {
      if (!f.logbookRead) {
        f.logbookRead = true;
        say(game, 'Wren', NARRATION.logbook);
      } else {
        say(game, 'Wren', NARRATION.logbookRead);
      }
      break;
    }
    default: {
      say(game, 'Wren', NARRATION.nothingHere);
      break;
    }
  }
  game.objective = currentObjective(game);
}

// Restart after the win (or from the title screen's replay).
export function restartGame(game) {
  const fresh = createGame(game.seed);
  fresh.started = true;
  return fresh;
}
