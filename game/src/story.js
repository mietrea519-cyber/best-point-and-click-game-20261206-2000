// The Keeper's Last Light — every word the game speaks.
// One job: the story, the dialogue lines and what Bram remembers.
// Bram's memory: his lines change with what Wren has already done, so the
// scene is worth re-reading after each step of the puzzle chain.

export const INTRO_LINE =
  'Rain hammers the shutters. The lamp above Gull Rock has gone dark, and somewhere out in the black water a ship is looking for the light.';

export const BRAM_LINES = {
  // First talk, before the hearth is lit.
  first:
    'Bram rubs his hands and will not stop shivering. "The lamp\'s out, Wren. Oil can\'s dry as bone, spare oil\'s down in the cellar — and I\'m too cold to think straight. Light the hearth first, eh? Then we\'ll talk."',
  // After the fire is lit, before the key is taken.
  warmed:
    'Bram holds his hands to the fire and sighs. "That\'s the stuff. You lit it, so you\'re the one I trust with the key — it hangs by the hearth, brass, where it always hangs. Cellar door\'s the stiff one."',
  // After the key is taken, before the cellar is open.
  keyTaken:
    '"You\'ve got the key, good. Mind the cellar steps — they\'re slick, and the barrel\'s at the bottom. Fill the can to the brim, mind, not a drop less."',
  // After the cellar is open, before the can is filled.
  cellarOpen:
    '"There she is — the barrel. Dip the can in and fill her right up. The lamp drinks a lot on a night like this."',
  // After the can is filled, before the lamp is lit.
  canFilled:
    '"That\'s a full can! Up the tower stair with you, Wren, and mind the last step — it wobbles. Light the lamp and Gull Rock shines again."',
  // After the lamp is lit: the win line.
  lampLit:
    'Bram laughs, the first laugh all night. "There she burns! Look at her go, Wren — you did that. The ships will see us now. You\'re a proper keeper."',
};

export const NARRATION = {
  hearthCold:
    'The hearth is cold and dark. A few dry logs wait in the grate — they only need a match.',
  hearthLit:
    'The fire crackles in the grate, throwing warm light across the cottage. The kettle will sing soon.',
  hearthAlreadyLit: 'The fire is burning nicely. Bram is already warming his hands.',
  keyHook: 'A brass key hangs on a nail by the hearth, polished bright by sixty years of hands.',
  keyTaken: 'The nail by the hearth is bare now. The key is in your pocket, warm as a secret.',
  workbench: 'Bram\'s workbench: wick trimmers, a rag, a dented oil can, and a logbook full of weather.',
  oilCanTaken: 'The oil can is empty — it sloshes with nothing but fumes. It needs the cellar barrel.',
  cellarLocked: 'The cellar door is locked, and it sticks even when it isn\'t. The key hangs by the hearth.',
  cellarWrongItem:
    'That won\'t open the cellar. The lock wants the brass key from the hook by the hearth.',
  cellarOpen: 'The cellar door stands open. Cold air and the smell of lamp oil drift up the steps.',
  barrel: 'The oil barrel squats in the dark, full to the bung. Dip the empty can in and fill it.',
  barrelWrongItem: 'The barrel only wants the empty oil can. Dip the can in, fill it to the brim.',
  towerLocked: 'The tower stair climbs into the dark. The lamp up there is cold — it needs oil first.',
  towerNoCan: 'You climb a few steps, then stop. No sense going up with an empty can — the lamp needs oil.',
  towerLit: 'You climb the stair with the full can, trim the wick, and light the lamp. Light floods the tower room!',
  windowStorm:
    'Through the window: black sea, white rain, and the dark tower of Gull Rock where the lamp should be burning.',
  windowLit:
    'Through the window: the great beam of Gull Rock sweeps the storm, slow and steady, finding every wave.',
  catNap: 'Mackerel the cat is curled by the hearth, pretending not to care about anything.',
  catPetted: 'Mackerel purrs like a tiny engine and head-butts your hand. She will remember this kindness.',
  catWarm: 'Mackerel has moved closer to the fire and is asleep on Bram\'s boots. She approves of the fire.',
  logbook:
    'The logbook, in Bram\'s careful hand: "Storm from the nor\'east. Lamp out at nine. If the light fails, the ships fail. — B."',
  logbookRead:
    'You already read tonight\'s entry. The next page is blank, waiting for the morning — and for good news.',
  matchesOnHearth: 'You strike a match. The logs catch, and the hearth wakes with a crackle.',
  matchesElsewhere: 'A lit match here would only waste a good match. Matches are for the hearth.',
  keyOnCellar: 'The brass key turns with a clunk. The cellar door swings open on the smell of lamp oil.',
  canOnBarrel: 'You dip the can and it fills, glug by glug, until oil shines at the brim.',
  canOnLamp: 'You pour the oil in, trim the wick, and strike a match. The lamp catches — Gull Rock burns again!',
  wrongCombo: 'That does nothing here. The story knows what belongs where — listen to Bram.',
  nothingHere: 'Nothing to do there right now. Bram\'s note in your pocket says where to start.',
};

export const OBJECTIVE_LINES = {
  start: 'Light the hearth so Bram can think.',
  warmed: 'Take the brass key by the hearth.',
  keyTaken: 'Unlock the cellar door.',
  cellarOpen: 'Fill the empty oil can at the barrel.',
  canFilled: 'Carry the full can up the tower stair.',
  lampLit: 'The light is back. Gull Rock shines again!',
};

export const END_TITLE = 'THE LIGHT IS BACK';
export const END_SUB =
  'Wren relit the lamp of Gull Rock, and the ships found their way home. Thanks for playing — click to play again.';

export const TITLE = "The Keeper's Last Light";
export const SUBTITLE = 'A point-and-click tale of Gull Rock lighthouse';
export const TITLE_HINT = 'Click anywhere to begin — then click what you want Wren to do.';
