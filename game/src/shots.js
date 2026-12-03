// The four scenes behind ?shot=title|play|win|lose. Each is a real run state at a chosen moment:
// sites are docked and scanned through the ordinary rules, so every panel, log line and distance in
// the frame is what the game itself would show. ?seed=N makes the sky repeat.
import { SCREEN } from './config.js';
import { createState, spawnScan, spawnThrust, centreCamera } from './state.js';
import { visitSite } from './resources.js';
import { addLog } from './log.js';

function site(state, id) {
  return state.sites.find((entry) => entry.id === id);
}

/** Put the ship on a site and let the ordinary visit rules pay out. */
function visit(state, id, time) {
  const target = site(state, id);
  state.time = time;
  state.ship.x = target.x;
  state.ship.y = target.y;
  const result = visitSite(state, target);
  if (result.win) state.screen = SCREEN.win;
  return target;
}

function aimAt(ship, target) {
  ship.angle = Math.atan2(target.y - ship.y, target.x - ship.x);
}

function stagePlay(seed) {
  const state = createState(seed, SCREEN.play);
  visit(state, 'vega', 18);
  visit(state, 'kepler', 47);
  visit(state, 'tess', 79);

  const draconis = site(state, 'draconis');
  state.targetId = draconis.id;
  state.ship.x = draconis.x - 74;
  state.ship.y = draconis.y + 40;
  aimAt(state.ship, draconis);
  state.ship.thrusting = true;
  state.resources.fuel = 58;
  state.time = 96;
  state.clock = 2.4;

  for (let index = 0; index < 10; index += 1) spawnThrust(state);
  centreCamera(state, true);
  return state;
}

function stageWin(seed) {
  const state = createState(seed, SCREEN.play);
  visit(state, 'kepler', 34);
  visit(state, 'tess', 63);
  visit(state, 'draconis', 96);
  visit(state, 'nereid', 128);
  state.resources.fuel = 21;

  const relic = site(state, 'relic');
  state.targetId = relic.id;
  state.ship.x = relic.x - 58;
  state.ship.y = relic.y + 54;
  aimAt(state.ship, relic);
  visit(state, 'relic', 168);
  spawnScan(state, relic);
  state.screen = SCREEN.win;
  state.clock = 1.8;
  centreCamera(state, true);
  return state;
}

function stageLose(seed) {
  const state = createState(seed, SCREEN.play);
  visit(state, 'vega', 26);
  visit(state, 'kepler', 58);
  state.resources.fuel = 0;
  state.time = 134;
  state.ship.x = 1220;
  state.ship.y = 640;
  state.ship.vx = 0;
  state.ship.vy = 0;
  state.targetId = 'cygnus';
  state.drift = 2;
  state.clock = 3.1;
  addLog(state.log, 'Adrift: no fuel, no signal.', 'warning', state.time);
  state.screen = SCREEN.lose;
  centreCamera(state, true);
  return state;
}

export function stageShot(name, seed) {
  if (name === 'play') return stagePlay(seed);
  if (name === 'win') return stageWin(seed);
  if (name === 'lose') return stageLose(seed);
  const state = createState(seed, SCREEN.title);
  state.targetId = 'vega';
  state.clock = 1.4;
  state.ship.thrusting = true;
  for (let index = 0; index < 6; index += 1) spawnThrust(state);
  return state;
}
