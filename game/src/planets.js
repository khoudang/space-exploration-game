// The star map's data: planets, stations, a wreck, a vault and the Relic. Each site carries the
// palette its sphere is painted with, its reward, and the seed for its craters, so the map is the
// same every run and the art is made only of canvas shapes and gradients.
import { GOAL_SITES, LY_PER_PX, SCAN_REACH } from './config.js';

/** Reward meaning: refuel sites add fuel, mineral sites add minerals, the relic ends the run. */
export const SITE_DEFS = [
  {
    id: 'vega', name: 'Vega Station', kind: 'refuel', x: 790, y: 680, r: 30, reward: 45,
    light: '#c9f7ff', colour: '#4fa8c7', dark: '#12364f', phase: 0.4,
  },
  {
    id: 'kepler', name: 'Kepler-7b', kind: 'mineral', x: 470, y: 900, r: 26, reward: 12,
    light: '#ffe0a8', colour: '#d98a3c', dark: '#4a230c', ring: true, phase: 1.9,
  },
  {
    id: 'draconis', name: 'Draconis Wreck', kind: 'mineral', x: 880, y: 1040, r: 23, reward: 14,
    light: '#c9d6e8', colour: '#6f7f96', dark: '#232b38', phase: 3.1,
  },
  {
    id: 'cygnus', name: 'Cygnus Relay', kind: 'refuel', x: 1180, y: 360, r: 24, reward: 45,
    light: '#d6fff0', colour: '#48b49a', dark: '#0d3b35', phase: 4.2,
  },
  {
    id: 'tess', name: 'Tess-4c', kind: 'mineral', x: 1500, y: 860, r: 31, reward: 18,
    light: '#ffc9b0', colour: '#c95b4a', dark: '#421611', ring: true, phase: 5.4,
  },
  {
    id: 'helios', name: 'Helios Gate', kind: 'refuel', x: 1760, y: 260, r: 27, reward: 45,
    light: '#ffeec2', colour: '#c9a144', dark: '#3d2a0b', phase: 0.9,
  },
  {
    id: 'nereid', name: 'Nereid Vault', kind: 'mineral', x: 2050, y: 900, r: 26, reward: 20,
    light: '#d6ccff', colour: '#7f6fc9', dark: '#241c47', phase: 2.6,
  },
  {
    id: 'relic', name: 'Relic of Orion', kind: 'relic', x: 2220, y: 220, r: 22, reward: 0,
    light: '#e7ddff', colour: '#9b7bff', dark: '#1b1038', ring: true, phase: 3.7,
  },
];

/** A fresh copy of the map, with the mutable bits a run needs. */
export function createSites(seed) {
  return SITE_DEFS.map((def, index) => ({
    ...def,
    discovered: false,
    craters: craterField(def.r, seed + index * 977),
  }));
}

function craterField(radius, seed) {
  let value = seed >>> 0;
  const next = () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
  const craters = [];
  for (let index = 0; index < 4; index += 1) {
    const angle = next() * Math.PI * 2;
    const spread = 0.18 + next() * 0.5;
    craters.push({
      dx: Math.cos(angle) * radius * spread,
      dy: Math.sin(angle) * radius * spread,
      r: radius * (0.09 + next() * 0.13),
    });
  }
  return craters;
}

export function siteById(sites, id) {
  return sites.find((site) => site.id === id) ?? null;
}

export function siteDistance(site, ship) {
  return Math.hypot(site.x - ship.x, site.y - ship.y);
}

export function distanceLy(site, ship) {
  return siteDistance(site, ship) * LY_PER_PX;
}

export function inScanRange(site, ship) {
  return siteDistance(site, ship) <= site.r + SCAN_REACH;
}

/** The nearest site within `reach` pixels of a point, or null (used for mouse selection). */
export function siteNearPoint(sites, x, y, reach) {
  let best = null;
  let bestDistance = reach;
  for (const site of sites) {
    const distance = Math.hypot(site.x - x, site.y - y) - site.r;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = site;
    }
  }
  return best;
}

/** The in-range site a scan should act on: the chosen target if it is close, else the closest. */
export function scanTarget(sites, ship, targetId) {
  const chosen = siteById(sites, targetId);
  if (chosen !== null && inScanRange(chosen, ship)) return chosen;
  let best = null;
  let bestDistance = Infinity;
  for (const site of sites) {
    const distance = siteDistance(site, ship);
    if (distance <= site.r + SCAN_REACH && distance < bestDistance) {
      bestDistance = distance;
      best = site;
    }
  }
  return best;
}

export function relicAwake(resources) {
  return resources.discoveries.length >= GOAL_SITES;
}
