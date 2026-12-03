// The run's state, wired together once: the ship, the sites, the sky, the resource figures, the
// log, the effects and the camera. Also the small helpers that move the camera and the sparks, so
// main.js only has to decide what the player did.
import { FIELD, FUEL, WORLD } from './config.js';
import { createShip, updateShip, shipSpeed } from './ship.js';
import { createSites, inScanRange, siteDistance } from './planets.js';
import { createResources, burn, isDry, visitSite } from './resources.js';
import { createLog, addLog } from './log.js';
import { createStarMap } from './starMap.js';

const SCAN_DWELL = 1.1;

export function createState(seed, screen) {
  const state = {
    seed,
    screen,
    clock: 0,
    time: 0,
    ship: createShip(),
    sites: createSites(seed),
    resources: createResources(),
    log: createLog(),
    sky: createStarMap(seed),
    targetId: null,
    camera: { x: 0, y: 0 },
    particles: [],
    effects: [],
    drift: 0,
    notice: -10,
    fuelWarned: false,
  };
  centreCamera(state, true);
  return state;
}

function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

export function centreCamera(state, snap) {
  const wantedX = clamp(state.ship.x - FIELD.width / 2, 0, WORLD.width - FIELD.width);
  const wantedY = clamp(state.ship.y - FIELD.height / 2, 0, WORLD.height - FIELD.height);
  if (snap) {
    state.camera.x = wantedX;
    state.camera.y = wantedY;
  } else {
    state.camera.x += (wantedX - state.camera.x) * 0.12;
    state.camera.y += (wantedY - state.camera.y) * 0.12;
  }
}

/** Sparks from the engine and the expanding ring a scan leaves behind. */
export function spawnThrust(state) {
  const ship = state.ship;
  const back = ship.angle + Math.PI;
  const spread = (Math.random() - 0.5) * 0.7;
  const speed = 40 + Math.random() * 70;
  state.particles.push({
    x: ship.x + Math.cos(back) * 13,
    y: ship.y + Math.sin(back) * 13,
    vx: Math.cos(back + spread) * speed + ship.vx * 0.25,
    vy: Math.sin(back + spread) * speed + ship.vy * 0.25,
    life: 0.45 + Math.random() * 0.4,
    max: 0.85,
    size: 1.2 + Math.random() * 1.8,
    colour: Math.random() > 0.45 ? '#67e8f9' : '#ffbe5c',
  });
}

export function spawnScan(state, site) {
  state.effects.push({ x: site.x, y: site.y, r: site.r + 8, life: SCAN_DWELL, max: SCAN_DWELL, colour: '#67e8f9' });
  for (let index = 0; index < 18; index += 1) {
    const angle = (index / 18) * Math.PI * 2;
    const speed = 45 + Math.random() * 55;
    state.particles.push({
      x: site.x + Math.cos(angle) * site.r,
      y: site.y + Math.sin(angle) * site.r,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0.5 + Math.random() * 0.4,
      max: 0.9,
      size: 1.4 + Math.random() * 1.4,
      colour: '#d8fbff',
    });
  }
}

export function updateEffects(state, dt) {
  const particles = state.particles;
  for (let index = particles.length - 1; index >= 0; index -= 1) {
    const p = particles[index];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.97;
    p.vy *= 0.97;
    p.life -= dt;
    if (p.life <= 0) particles.splice(index, 1);
  }
  const effects = state.effects;
  for (let index = effects.length - 1; index >= 0; index -= 1) {
    const effect = effects[index];
    effect.r += 34 * dt;
    effect.life -= dt;
    if (effect.life <= 0) effects.splice(index, 1);
  }
}

/**
 * One fixed step of play: fly, spend fuel, drift to a stop if the tanks run dry, and end the run
 * when the ship is adrift with nothing left to burn. Returns an event string for main to act on.
 */
export function stepPlay(state, controls, dt) {
  state.time += dt;
  const canThrust = !isDry(state.resources);
  const motion = updateShip(state.ship, controls, dt, canThrust);

  if (motion.thrusting) {
    burn(state.resources, FUEL.thrust, dt);
    state.ship.trail -= dt;
    if (state.ship.trail <= 0) {
      state.ship.trail = 0.035;
      spawnThrust(state);
    }
  } else if (motion.retro) {
    burn(state.resources, FUEL.retro, dt);
    state.ship.trail -= dt;
    if (state.ship.trail <= 0) {
      state.ship.trail = 0.09;
      spawnThrust(state);
    }
  }
  updateEffects(state, dt);
  centreCamera(state, false);

  if (isDry(state.resources) && !state.fuelWarned) {
    state.fuelWarned = true;
    addLog(state.log, 'Tanks dry: coast to a station, or signal lost.', 'warning', state.time);
  }

  // Adrift: dry tanks, no way to steer to a dock, and the ship has stopped. Give the pilot a
  // couple of seconds to coast into range of a refuel site before ending the run.
  let nearFuel = false;
  for (const site of state.sites) {
    if (site.kind === 'refuel' && inScanRange(site, state.ship)) {
      nearFuel = true;
      break;
    }
  }
  const adrift = isDry(state.resources) && shipSpeed(state.ship) < 14 && !nearFuel;
  state.drift = adrift ? state.drift + dt : 0;
  if (state.drift > 1.6) return 'lose';
  return null;
}

/** The site a scan press should act on, or null. Leaves the scan cooldown alone. */
export function scanNow(state) {
  const time = state.time;
  let best = null;
  let bestDistance = Infinity;
  for (const site of state.sites) {
    if (!inScanRange(site, state.ship)) continue;
    const distance = siteDistance(site, state.ship) - (site.id === state.targetId ? 40 : 0);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = site;
    }
  }
  if (best === null) {
    if (time - state.notice > 1.2) {
      state.notice = time;
      addLog(state.log, 'Nothing in scan range: fly closer to a star.', 'info', time);
    }
    return null;
  }
  return best;
}
