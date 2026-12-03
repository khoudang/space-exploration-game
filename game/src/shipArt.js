// The ship and its sparks: a delta wing with a flickering engine, the exhaust dots it leaves
// behind, and the expanding ring a scan lets off. Canvas paths and gradients only.
import { PALETTE } from './config.js';

function disc(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

export function drawShip(ctx, ship, time) {
  const flicker = 0.65 + 0.35 * Math.sin(time * 34);
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  ctx.scale(1.25, 1.25);

  if (ship.thrusting || ship.retro) {
    const length = ship.thrusting ? 22 * flicker : 12 * flicker;
    const flame = ctx.createLinearGradient(-9, 0, -9 - length, 0);
    flame.addColorStop(0, 'rgba(255, 240, 190, 0.95)');
    flame.addColorStop(0.35, 'rgba(255, 180, 90, 0.8)');
    flame.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-9, -4.6);
    ctx.lineTo(-9 - length, 0);
    ctx.lineTo(-9, 4.6);
    ctx.closePath();
    ctx.fill();
  }

  ctx.shadowColor = PALETTE.cyan;
  ctx.shadowBlur = 14;
  const hull = ctx.createLinearGradient(-12, 0, 16, 0);
  hull.addColorStop(0, '#3f6f8c');
  hull.addColorStop(0.55, '#b7e4f5');
  hull.addColorStop(1, '#f4fcff');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(-11, -10);
  ctx.lineTo(-5, 0);
  ctx.lineTo(-11, 10);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(215, 248, 255, 0.9)';
  ctx.lineWidth = 1.1;
  ctx.stroke();

  ctx.fillStyle = '#08202f';
  ctx.beginPath();
  ctx.ellipse(3.5, 0, 5, 2.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(140, 245, 255, 0.85)';
  ctx.beginPath();
  ctx.ellipse(4.5, -0.4, 2, 1.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawParticles(ctx, particles) {
  ctx.save();
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.max) * 0.9;
    ctx.fillStyle = p.colour;
    disc(ctx, p.x, p.y, p.size);
    ctx.fill();
  }
  ctx.restore();
}

export function drawEffects(ctx, effects) {
  ctx.save();
  for (const effect of effects) {
    ctx.globalAlpha = Math.max(0, effect.life / effect.max) * 0.75;
    ctx.strokeStyle = effect.colour;
    ctx.lineWidth = 2;
    disc(ctx, effect.x, effect.y, effect.r);
    ctx.stroke();
  }
  ctx.restore();
}
