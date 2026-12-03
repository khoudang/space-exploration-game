// Map annotation: each site's name, type and live distance in light years on a small dark card,
// plus the marker that points off-screen at a chosen star. All screen-space text.
import { FONT, PALETTE, TYPE_INFO } from './config.js';
import { distanceLy } from './planets.js';

export function drawLabel(ctx, state, site, selected) {
  const info = TYPE_INFO[site.kind];
  const distance = distanceLy(site, state.ship).toFixed(1);
  const name = site.name.toUpperCase();
  const detail = site.discovered ? `CHARTED · ${distance} ly` : `${info.tag} · ${distance} ly`;

  ctx.font = `700 12px ${FONT}`;
  const nameWidth = ctx.measureText(name).width;
  ctx.font = `600 9px ${FONT}`;
  const detailWidth = ctx.measureText(detail).width;
  const width = Math.max(nameWidth, detailWidth) + 20;
  const height = 36;

  let x = site.x + site.r + 20;
  if (site.kind === 'refuel') x = site.x + site.r * 2.05 + 12;
  const screenX = x - state.camera.x;
  if (screenX + width > 936) x = site.x - width - (site.kind === 'refuel' ? site.r * 2.05 + 12 : site.r + 20);
  const y = site.y - height / 2;

  // Keep the map free of labels that would sit under the instrument panels.
  const left = x - state.camera.x;
  const top = y - state.camera.y;
  if (left + width < 16 || left > 936 || top < 150 || top > 680) return;

  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 5);
  ctx.fillStyle = selected ? 'rgba(9, 30, 45, 0.92)' : 'rgba(5, 12, 24, 0.72)';
  ctx.fill();
  ctx.strokeStyle = selected ? 'rgba(103, 232, 249, 0.6)' : 'rgba(120, 170, 220, 0.16)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = site.discovered ? PALETTE.dim : selected ? PALETTE.cyan : PALETTE.text;
  ctx.font = `700 12px ${FONT}`;
  ctx.fillText(name, x + 10, y + 15);
  ctx.fillStyle = site.discovered ? PALETTE.dim : info.colour;
  ctx.font = `600 9px ${FONT}`;
  ctx.fillText(detail, x + 10, y + 28);
}

export function drawEdgeMarker(ctx, state, target) {
  const screenX = target.x - state.camera.x;
  const screenY = target.y - state.camera.y;
  if (screenX > 16 && screenX < 920 && screenY > 160 && screenY < 660) return;
  const x = Math.max(34, Math.min(900, screenX));
  const y = Math.max(180, Math.min(648, screenY));
  const angle = Math.atan2(screenY - y, screenX - x);
  const pulse = 0.5 + 0.5 * Math.sin(state.clock * 5);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = `rgba(103, 232, 249, ${0.5 + pulse * 0.4})`;
  ctx.beginPath();
  ctx.moveTo(10, 0);
  ctx.lineTo(-4, -6);
  ctx.lineTo(-4, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.font = `700 9.5px ${FONT}`;
  ctx.fillStyle = PALETTE.cyan;
  ctx.textAlign = 'center';
  ctx.fillText(`${target.name.toUpperCase()} · ${distanceLy(target, state.ship).toFixed(1)} ly`, x, y - 12);
  ctx.textAlign = 'left';
}

