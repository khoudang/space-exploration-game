// Every tuning number, colour and label in one place. The game is drawn into a fixed 1280x720
// logical field; the star sector the ship flies through is larger and the camera follows her.

export const FIELD = { width: 1280, height: 720 };
export const WORLD = { width: 2400, height: 1200, margin: 46 };
export const STEP = 1 / 60;

export const SCREEN = {
  title: 'title',
  play: 'play',
  win: 'win',
  lose: 'lose',
};

export const SHIP = {
  startX: 360,
  startY: 770,
  startAngle: -0.55,
  turn: 2.7,
  thrust: 330,
  retro: 190,
  drag: 0.9,
  maxSpeed: 300,
  radius: 12,
};

export const FUEL = { max: 100, start: 80, thrust: 5.2, retro: 2.4 };
export const SCAN_REACH = 92;
export const GOAL_SITES = 4;
export const LY_PER_PX = 0.02;
export const LOG_LINES = 6;

export const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

export const PALETTE = {
  backdrop: '#04060e',
  spaceTop: '#04060f',
  spaceBottom: '#0a1124',
  text: '#e9f3ff',
  muted: '#8ea3c4',
  dim: '#5d6f8f',
  cyan: '#67e8f9',
  amber: '#ffbe5c',
  green: '#7ef0b2',
  violet: '#b59cff',
  red: '#ff7f8a',
  panel: 'rgba(7, 14, 28, 0.80)',
  panelSoft: 'rgba(10, 20, 38, 0.62)',
  panelEdge: 'rgba(110, 200, 255, 0.22)',
  panelEdgeHot: 'rgba(103, 232, 249, 0.70)',
};

/** How each kind of site reads in the HUD, the log and on the map. */
export const TYPE_INFO = {
  refuel: { tag: 'REFUEL', colour: PALETTE.green, verb: 'Dock' },
  mineral: { tag: 'MINERALS', colour: PALETTE.amber, verb: 'Scan' },
  relic: { tag: 'RELIC', colour: PALETTE.violet, verb: 'Wake' },
};
