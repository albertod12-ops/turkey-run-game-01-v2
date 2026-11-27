// Turkey Heist — tuning constants and the farmhouse floor plan.
// One place for every number the game balances on, and every rect the
// turkey, the farmer and the line of sight have to respect.
export const VIEW_W = 1280;
export const VIEW_H = 768;
export const HUD_H = 76;

// Interior of the farmhouse (inside the outer walls).
export const HOUSE = { x: 24, y: 92, w: 1232, h: 652 };

// Movement.
export const TURKEY_R = 16;
export const TURKEY_WALK = 168;
export const TURKEY_RUN = 268;
export const FARMER_R = 18;
export const FARMER_PATROL = 96;
export const FARMER_CHASE = 178;
export const FARMER_SEARCH = 130;

// Vision cone of the farmer.
export const CONE_RANGE = 285;
export const CONE_HALF = 0.66; // radians, ~38 degrees each side
export const ALERT_RISE = 1.5; // per second while seen
export const ALERT_FALL = 0.55;
export const CHASE_LOSE_DELAY = 2.5; // seconds without sight before search
export const SEARCH_LOOK_TIME = 2.0;

// Noise: running is loud, sneaking is silent, creaky boards betray you.
export const NOISE_RUN_PER_SEC = 55;
export const NOISE_DECAY_PER_SEC = 26;
export const NOISE_HEAR_DIST = 390;
export const NOISE_ALERT_AT = 55;
export const CREAK_NOISE = 32;

// Lives, score, keys.
export const START_LIVES = 3;
export const KEYS_NEEDED = 3;
export const KEY_SCORE = 100;
export const CORN_SCORE = 10;
export const ESCAPE_SCORE = 500;
export const OVEN_HEAT_PER_SEC = 1.25;
export const KNIFE_CYCLE = 2.4;
export const KNIFE_TELEGRAPH = 0.6;
export const KNIFE_HIT_R = 28;
export const INVULN_TIME = 2.0;
export const GOBBLE_COOLDOWN = 4.0;

// Walls: solid rects. Door gaps are simply absent rects in a wall run.
export const WALLS = [
  // Outer shell (top, bottom, left, right).
  { x: 8, y: 76, w: 1264, h: 16 },
  { x: 8, y: 744, w: 1264, h: 16 },
  { x: 8, y: 76, w: 16, h: 684 },
  { x: 1256, y: 76, w: 16, h: 684 },
  // Pantry | hallway wall (x=560), with a door gap y 210..290.
  { x: 552, y: 92, w: 16, h: 118 },
  { x: 552, y: 290, w: 16, h: 86 },
  // Dining | hallway wall (x=560), with a door gap y 540..620.
  { x: 552, y: 376, w: 16, h: 164 },
  { x: 552, y: 620, w: 16, h: 124 },
  // Pantry over dining wall (y=376..392), with a door gap x 300..380.
  { x: 24, y: 376, w: 276, h: 16 },
  { x: 380, y: 376, w: 172, h: 16 },
  // Kitchen | hallway wall (x=860), with a door gap y 400..480.
  { x: 852, y: 92, w: 16, h: 308 },
  { x: 852, y: 480, w: 16, h: 264 },
];

// Furniture: solid, and blocks the farmer's line of sight.
export const FURNITURE = [
  // Pantry shelves and crates.
  { kind: 'shelf', x: 44, y: 108, w: 210, h: 34 },
  { kind: 'shelf', x: 44, y: 156, w: 34, h: 150 },
  { kind: 'shelf', x: 44, y: 320, w: 170, h: 34 },
  { kind: 'crate', x: 300, y: 112, w: 62, h: 62 },
  { kind: 'crate', x: 374, y: 112, w: 62, h: 62 },
  { kind: 'crate', x: 336, y: 188, w: 62, h: 62 },
  { kind: 'barrel', x: 470, y: 300, w: 56, h: 56 },
  // Dining room: table, chairs, sideboard, rug is decor.
  { kind: 'table', x: 120, y: 500, w: 230, h: 92 },
  { kind: 'chair', x: 150, y: 468, w: 40, h: 30 },
  { kind: 'chair', x: 250, y: 468, w: 40, h: 30 },
  { kind: 'chair', x: 150, y: 594, w: 40, h: 30 },
  { kind: 'chair', x: 250, y: 594, w: 40, h: 30 },
  { kind: 'sideboard', x: 44, y: 668, w: 150, h: 44 },
  { kind: 'sofa', x: 400, y: 660, w: 130, h: 56 },
  // Hallway: coat rack, bench, rug is decor.
  { kind: 'rack', x: 588, y: 112, w: 52, h: 52 },
  { kind: 'bench', x: 800, y: 690, w: 56, h: 38 },
  // Kitchen: stove, fridge, counters, island table, chairs.
  { kind: 'stove', x: 1072, y: 100, w: 150, h: 56 },
  { kind: 'fridge', x: 1196, y: 176, w: 52, h: 76 },
  { kind: 'counter', x: 1200, y: 280, w: 44, h: 250 },
  { kind: 'counter', x: 888, y: 668, w: 220, h: 44 },
  { kind: 'table', x: 940, y: 320, w: 190, h: 96 },
  { kind: 'chair', x: 970, y: 288, w: 40, h: 30 },
  { kind: 'chair', x: 1070, y: 288, w: 40, h: 30 },
  { kind: 'chair', x: 970, y: 418, w: 40, h: 30 },
  { kind: 'chair', x: 1070, y: 418, w: 40, h: 30 },
  { kind: 'island', x: 940, y: 560, w: 190, h: 48 },
];

// Hot oven tiles in front of the stove: standing here burns.
export const OVEN_TILES = { x: 1096, y: 168, w: 104, h: 62 };

// Knife drop spots: a carving knife falls here on a cycle, telegraphed.
export const KNIFE_SPOTS = [
  { x: 700, y: 430 },
  { x: 1010, y: 500 },
  { x: 300, y: 470 },
];

// Creaky floorboards: crossing one makes noise even while sneaking.
export const CREAKS = [
  { x: 560, y: 250, w: 40, h: 30 },
  { x: 860, y: 440, w: 40, h: 30 },
  { x: 340, y: 384, w: 40, h: 30 },
];

// The three keys, and the back door they open.
export const KEYS = [
  { id: 0, name: 'PANTRY KEY', x: 150, y: 250 },
  { id: 1, name: 'CELLAR KEY', x: 150, y: 640 },
  { id: 2, name: 'BACK DOOR KEY', x: 1150, y: 640 },
];
export const BACK_DOOR = { x: 1256, y: 128, w: 16, h: 96 };
export const ESCAPE_SPOT = { x: 1224, y: 176, r: 30 };

// Corn kernels scattered around the house (+10 each).
export const CORN_SPOTS = [
  { x: 250, y: 330 }, { x: 470, y: 180 }, { x: 120, y: 440 },
  { x: 470, y: 700 }, { x: 620, y: 200 }, { x: 700, y: 620 },
  { x: 800, y: 300 }, { x: 640, y: 500 }, { x: 980, y: 180 },
  { x: 1160, y: 300 }, { x: 900, y: 480 }, { x: 1120, y: 580 },
  { x: 250, y: 620 }, { x: 480, y: 430 },
];

// The farmer's patrol loop through every room.
export const PATROL = [
  { x: 700, y: 170 },
  { x: 1060, y: 260 },
  { x: 1060, y: 560 },
  { x: 700, y: 560 },
  { x: 300, y: 560 },
  { x: 300, y: 230 },
];

export const TURKEY_START = { x: 700, y: 700 };

// Autumn palette, shared by the renderer.
export const PALETTE = {
  wallTop: '#8a5a30',
  wallSide: '#6b421f',
  floorA: '#b98a4e',
  floorB: '#a97a42',
  tileA: '#c96f4a',
  tileB: '#e8d9b0',
  rugRed: '#a83c2a',
  rugGold: '#d9a441',
  woodDark: '#5d3a1a',
  woodMid: '#7d5228',
  clothRed: '#b03a2e',
  clothBlue: '#3a6ea5',
  leafGreen: '#6b8e3a',
  cream: '#f5e6c4',
  ink: '#2e1c0e',
};
