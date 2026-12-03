// Fuel, minerals, discoveries and what a visit to each kind of site does to them. The rules for
// docking, scanning and waking the relic live here; a visit writes its own line to the ship's log.
import { FUEL, GOAL_SITES } from './config.js';
import { addLog } from './log.js';
import { relicAwake } from './planets.js';

export function createResources() {
  return { fuel: FUEL.start, max: FUEL.max, minerals: 0, discoveries: [] };
}

export function burn(resources, rate, dt) {
  resources.fuel = Math.max(0, resources.fuel - rate * dt);
}

export function addFuel(resources, amount) {
  resources.fuel = Math.min(resources.max, resources.fuel + amount);
}

export function addMinerals(resources, amount) {
  resources.minerals += amount;
}

export function charted(resources) {
  return resources.discoveries.length;
}

/**
 * Dock, scan or wake the site in range. Returns { ok, win, text }; a site pays out once, and the
 * relic refuses until GOAL_SITES other sites are charted.
 */
export function visitSite(state, site) {
  const resources = state.resources;
  const time = state.time;

  if (site.discovered) {
    addLog(state.log, `${site.name} is already charted — nothing left to recover.`, 'info', time);
    return { ok: false, win: false, site };
  }

  if (site.kind === 'relic') {
    if (!relicAwake(resources)) {
      addLog(state.log, `${site.name} is dormant: chart ${GOAL_SITES} sites to wake it.`, 'warning', time);
      return { ok: false, win: false, site };
    }
    site.discovered = true;
    addLog(state.log, `Recovered the ${site.name}: the beacon answers.`, 'relic', time);
    return { ok: true, win: true, site };
  }

  site.discovered = true;
  resources.discoveries.push(site.id);

  if (site.kind === 'refuel') {
    addFuel(resources, site.reward);
    const text = `Docked at ${site.name}: refuelled +${site.reward}`;
    addLog(state.log, text, 'fuel', time);
    return { ok: true, win: false, text, site };
  }

  addMinerals(resources, site.reward);
  const text = `Scanned ${site.name}: +${site.reward} minerals`;
  addLog(state.log, text, 'mineral', time);
  return { ok: true, win: false, text, site };
}

/** True once the pilot can stop waiting and call the run over. */
export function isDry(resources) {
  return resources.fuel <= 0.001;
}
