// The sky's data: a fixed field of stars and a few soft nebula clouds across the sector, seeded so
// the map looks the same on every visit. Rendering lives in render.js; this file only lays it out.
import { WORLD } from './config.js';
import { createRandom } from './random.js';

const STAR_COUNT = 340;
const NEBULA_TINTS = [
  'rgba(90, 70, 190, 0.16)',
  'rgba(30, 140, 170, 0.13)',
  'rgba(170, 70, 130, 0.10)',
  'rgba(50, 90, 200, 0.12)',
];

export function createStarMap(seed) {
  const random = createRandom(seed);
  const stars = [];
  for (let index = 0; index < STAR_COUNT; index += 1) {
    const bright = random() > 0.92;
    stars.push({
      x: random() * WORLD.width,
      y: random() * WORLD.height,
      r: bright ? 1.2 + random() * 1.1 : 0.4 + random() * 0.9,
      alpha: 0.25 + random() * 0.65,
      twinkle: 0.4 + random() * 2.2,
      phase: random() * Math.PI * 2,
      bright,
    });
  }

  const nebulae = [];
  for (let index = 0; index < 9; index += 1) {
    nebulae.push({
      x: random() * WORLD.width,
      y: random() * WORLD.height,
      r: 170 + random() * 300,
      tint: NEBULA_TINTS[index % NEBULA_TINTS.length],
    });
  }

  return { stars, nebulae };
}
