// The Keeper's Last Light — layout, palette and hotspot geometry.
// One job: every number the scene, the input and the shots agree on.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const SCENE_H = 556; // painted scene occupies the top of the frame
export const DIALOG_Y = 560; // dialogue bar
export const DIALOG_H = 76;
export const INV_Y = 640; // inventory strip
export const INV_H = 80;

// Warm cottage palette: lamplight amber against a cold storm blue.
export const PALETTE = {
  wall: '#7a5a3c',
  wallDark: '#5d4229',
  floor: '#4a3220',
  floorBoard: '#3c2817',
  beam: '#2e1d10',
  skyNight: '#16233d',
  skyStorm: '#0e1830',
  sea: '#1d3a52',
  seaDark: '#142c40',
  fire: '#ff9d2e',
  fireCore: '#ffd76a',
  ember: '#ff5a1f',
  lampBeam: '#ffe9a8',
  brass: '#d9a441',
  brassDark: '#8a6420',
  parchment: '#f2e3c2',
  parchmentDark: '#d9c49a',
  ink: '#2b1d12',
  wrenCoat: '#3f6ea5',
  wrenHair: '#c96f2e',
  bramCoat: '#5d4a6e',
  bramBeard: '#e8e2d4',
  cat: '#3a3a3a',
  glow: 'rgba(255, 214, 120, 0.85)',
};

// Hotspots live in scene coordinates (1280 x 556). Each has a walk-to x so
// Wren strolls over before the action fires, and a look line for examining.
export const HOTSPOTS = [
  { id: 'bram', label: 'Bram, the keeper', x: 300, y: 300, w: 120, h: 190, walkX: 430, kind: 'npc' },
  { id: 'hearth', label: 'Cold hearth', x: 150, y: 300, w: 150, h: 150, walkX: 300, kind: 'fire' },
  { id: 'keyhook', label: 'Brass key', x: 330, y: 240, w: 34, h: 44, walkX: 380, kind: 'take' },
  { id: 'workbench', label: 'Workbench', x: 880, y: 330, w: 230, h: 130, walkX: 990, kind: 'take' },
  { id: 'oilcan', label: 'Empty oil can', x: 940, y: 300, w: 60, h: 46, walkX: 990, kind: 'take' },
  { id: 'cellar', label: 'Cellar door', x: 560, y: 250, w: 110, h: 210, walkX: 615, kind: 'door' },
  { id: 'barrel', label: 'Oil barrel', x: 585, y: 380, w: 64, h: 70, walkX: 615, kind: 'barrel' },
  { id: 'tower', label: 'Tower stair', x: 1140, y: 200, w: 110, h: 260, walkX: 1120, kind: 'door' },
  { id: 'window', label: 'Storm window', x: 660, y: 60, w: 220, h: 180, walkX: 770, kind: 'look' },
  { id: 'cat', label: 'Mackerel the cat', x: 480, y: 440, w: 70, h: 34, walkX: 540, kind: 'npc' },
  { id: 'logbook', label: "Keeper's logbook", x: 1060, y: 380, w: 70, h: 30, walkX: 1060, kind: 'read' },
];

// Inventory items: id, name, and the colour the strip icon is drawn in.
export const ITEMS = {
  matches: { name: 'Matches', color: '#c0392b', detail: '#f5d76e' },
  note: { name: "Bram's note", color: '#f2e3c2', detail: '#2b1d12' },
  key: { name: 'Brass key', color: '#d9a441', detail: '#8a6420' },
  canEmpty: { name: 'Empty oil can', color: '#7f8c8d', detail: '#4a4a4a' },
  canFull: { name: 'Full oil can', color: '#5d6d7e', detail: '#d9a441' },
};

// Where Wren starts, and how fast she walks (pixels per second).
export const WREN_START_X = 640;
export const WALK_SPEED = 900; // brisk: the longest walk takes about a second
