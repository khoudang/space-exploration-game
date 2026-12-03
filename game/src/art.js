// The map's art, made only of canvas shapes, arcs and gradients: every planet is a lit sphere with
// a ring or craters, stations are spoked rings with blinking docks, the relic is a rune in the
// dark, and the ship is a small delta wing with a flickering engine. No images anywhere.
import { PALETTE } from './config.js';

function tint(hex, alpha) {
  const value = Number.parseInt(hex.slice(1), 16);
  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function disc(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

export function drawSite(ctx, site, time, selected, hovered) {
  const { x, y, r } = site;
  const pulse = 0.5 + 0.5 * Math.sin(time * 1.6 + site.phase);

  const halo = ctx.createRadialGradient(x, y, r * 0.55, x, y, r * (2.2 + pulse * 0.35));
  halo.addColorStop(0, tint(site.colour, site.discovered ? 0.10 : 0.30));
  halo.addColorStop(0.55, tint(site.colour, site.discovered ? 0.04 : 0.10));
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  disc(ctx, x, y, r * 2.7);
  ctx.fill();

  if (site.ring) drawRingArc(ctx, site, Math.PI, Math.PI * 2, 0.32);

  if (site.kind === 'refuel') drawStation(ctx, site, time);
  else drawSphere(ctx, site, pulse);

  if (site.discovered) {
    ctx.save();
    ctx.strokeStyle = tint(PALETTE.green, 0.55);
    ctx.lineWidth = 1.4;
    disc(ctx, x, y, r + 7);
    ctx.stroke();
    ctx.restore();
  }

  if (site.ring) drawRingArc(ctx, site, 0, Math.PI, 0.62);
  if (site.kind === 'relic') drawRune(ctx, site, time, pulse);

  if (hovered && !selected) {
    ctx.strokeStyle = 'rgba(200, 235, 255, 0.4)';
    ctx.lineWidth = 1;
    disc(ctx, x, y, r + 18);
    ctx.stroke();
  }
}

function drawRingArc(ctx, site, from, to, alpha) {
  ctx.save();
  ctx.translate(site.x, site.y);
  ctx.rotate(-0.42);
  ctx.strokeStyle = tint(site.light, alpha);
  ctx.lineWidth = Math.max(1.4, site.r * 0.09);
  ctx.beginPath();
  ctx.ellipse(0, 0, site.r * 1.7, site.r * 0.52, 0, from, to);
  ctx.stroke();
  ctx.restore();
}

function drawSphere(ctx, site, pulse) {
  const { x, y, r } = site;
  const light = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.06, x, y, r * 1.1);
  light.addColorStop(0, site.light);
  light.addColorStop(0.45, site.colour);
  light.addColorStop(1, site.dark);
  ctx.fillStyle = light;
  disc(ctx, x, y, r);
  ctx.fill();

  ctx.save();
  disc(ctx, x, y, r);
  ctx.clip();
  for (const crater of site.craters) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    disc(ctx, x + crater.dx, y + crater.dy, crater.r);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
    disc(ctx, x + crater.dx - crater.r * 0.25, y + crater.dy - crater.r * 0.25, crater.r * 0.6);
    ctx.fill();
  }
  const shade = ctx.createRadialGradient(x + r * 0.45, y + r * 0.5, r * 0.1, x + r * 0.2, y + r * 0.2, r * 1.35);
  shade.addColorStop(0, 'rgba(2, 4, 12, 0.02)');
  shade.addColorStop(0.62, 'rgba(2, 4, 12, 0.30)');
  shade.addColorStop(1, 'rgba(2, 4, 12, 0.82)');
  ctx.fillStyle = shade;
  disc(ctx, x, y, r);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = tint(site.light, 0.35 + pulse * 0.2);
  ctx.lineWidth = 1;
  disc(ctx, x, y, r);
  ctx.stroke();
}

function drawStation(ctx, site, time) {
  const { x, y, r } = site;
  // Two solar wings on outriggers first, so the hub sits on top of them.
  ctx.fillStyle = 'rgba(28, 78, 104, 0.85)';
  ctx.strokeStyle = 'rgba(130, 220, 245, 0.55)';
  ctx.lineWidth = 1;
  for (const side of [-1, 1]) {
    const inner = side * r * 1.02;
    const wx = side < 0 ? x - r * 2.0 : x + inner;
    ctx.fillRect(wx, y - r * 0.32, r * 0.98, r * 0.64);
    ctx.strokeRect(wx, y - r * 0.32, r * 0.98, r * 0.64);
    ctx.strokeStyle = 'rgba(130, 220, 245, 0.28)';
    ctx.beginPath();
    ctx.moveTo(wx + r * 0.33, y - r * 0.32);
    ctx.lineTo(wx + r * 0.33, y + r * 0.32);
    ctx.moveTo(wx, y);
    ctx.lineTo(wx + r * 0.98, y);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(130, 220, 245, 0.55)';
    // The outrigger that ties the panel to the hub.
    ctx.beginPath();
    ctx.moveTo(x + side * r * 0.55, y);
    ctx.lineTo(x + side * r * 1.04, y);
    ctx.stroke();
  }

  const body = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r * 0.78);
  body.addColorStop(0, '#f2f8ff');
  body.addColorStop(0.45, '#8ea6bd');
  body.addColorStop(1, '#1b2a3b');
  ctx.fillStyle = body;
  disc(ctx, x, y, r * 0.68);
  ctx.fill();

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(time * 0.12 + site.phase);
  ctx.strokeStyle = tint(site.light, 0.55);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 1.45, r * 0.62, 0, 0, Math.PI * 2);
  ctx.stroke();
  for (let index = 0; index < 4; index += 1) {
    const angle = (index / 4) * Math.PI * 2;
    const dx = Math.cos(angle) * r * 1.45;
    const dy = Math.sin(angle) * r * 0.62;
    ctx.fillStyle = index % 2 === 0 ? PALETTE.cyan : '#f7fbff';
    disc(ctx, dx, dy, 2.4);
    ctx.fill();
    if ((index + Math.floor(time * 1.4)) % 4 === 0) {
      ctx.fillStyle = tint(PALETTE.green, 0.95);
      disc(ctx, dx, dy, 1.3);
      ctx.fill();
    }
  }
  ctx.restore();

  ctx.fillStyle = tint(PALETTE.cyan, 0.8);
  disc(ctx, x, y, 2.6);
  ctx.fill();
}

function drawRune(ctx, site, time, pulse) {
  const { x, y, r } = site;
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = PALETTE.violet;
  ctx.shadowBlur = 16 + pulse * 10;
  ctx.strokeStyle = tint(PALETTE.violet, 0.9);
  ctx.lineWidth = 1.6;
  ctx.rotate(time * 0.5);
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.28);
  ctx.lineTo(r * 1.12, r * 0.62);
  ctx.lineTo(-r * 1.12, r * 0.62);
  ctx.closePath();
  ctx.stroke();
  ctx.rotate(-time * 0.9);
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.62);
  ctx.lineTo(r * 0.52, 0);
  ctx.lineTo(0, r * 0.62);
  ctx.lineTo(-r * 0.52, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = tint('#e7ddff', 0.55 + pulse * 0.35);
  disc(ctx, 0, 0, r * 0.18);
  ctx.fill();
  ctx.restore();
}
