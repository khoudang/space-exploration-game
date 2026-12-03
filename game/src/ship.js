// The ship's flight model: turning, thrust, retro-braking, drift and drag, all in the sector's
// pixel coordinates. It knows nothing about fuel — the caller spends that — but it reports back
// whether it fired the main engine or the retro thrusters this step.
import { SHIP, WORLD } from './config.js';

export function createShip() {
  return {
    x: SHIP.startX,
    y: SHIP.startY,
    angle: SHIP.startAngle,
    vx: 0,
    vy: 0,
    thrusting: false,
    retro: false,
    trail: 0,
  };
}

function clampSpeed(ship) {
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    const scale = SHIP.maxSpeed / speed;
    ship.vx *= scale;
    ship.vy *= scale;
  }
}

/** Advance the ship one step; `controls` is {turn, thrust, retro}, canThrust false when dry. */
export function updateShip(ship, controls, dt, canThrust) {
  ship.angle += controls.turn * SHIP.turn * dt;

  const thrusting = controls.thrust && canThrust;
  const retro = controls.retro && canThrust;
  const ax = Math.cos(ship.angle);
  const ay = Math.sin(ship.angle);
  if (thrusting) {
    ship.vx += ax * SHIP.thrust * dt;
    ship.vy += ay * SHIP.thrust * dt;
  } else if (retro) {
    ship.vx -= ax * SHIP.retro * dt;
    ship.vy -= ay * SHIP.retro * dt;
  }

  // Drag is stronger across the hull than along it, so the ship carves rather than slides.
  const drag = Math.exp(-SHIP.drag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  clampSpeed(ship);

  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  const margin = WORLD.margin;
  if (ship.x < margin) {
    ship.x = margin;
    ship.vx = Math.abs(ship.vx) * 0.25;
  } else if (ship.x > WORLD.width - margin) {
    ship.x = WORLD.width - margin;
    ship.vx = -Math.abs(ship.vx) * 0.25;
  }
  if (ship.y < margin) {
    ship.y = margin;
    ship.vy = Math.abs(ship.vy) * 0.25;
  } else if (ship.y > WORLD.height - margin) {
    ship.y = WORLD.height - margin;
    ship.vy = -Math.abs(ship.vy) * 0.25;
  }

  ship.thrusting = thrusting;
  ship.retro = retro;
  ship.trail = Math.hypot(ship.vx, ship.vy);
  return { thrusting, retro };
}

export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}
