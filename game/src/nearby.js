// The short list under the log: the four stars nearest the ship, with their live distances, so a
// pilot can pick a course without hunting the map. The chosen target is highlighted. Drawing only.
import { FONT, PALETTE, TYPE_INFO } from './config.js';
import { distanceLy } from './planets.js';

function text(ctx, value, x, y, size, colour, align = 'left', weight = 500) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
  ctx.textAlign = 'left';
}

export function drawNearby(ctx, state) {
  const x = 944;
  const y = 484;
  const w = 316;
  const h = 170;

  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();

  text(ctx, 'NEARBY STARS', x + 18, y + 26, 11, PALETTE.text, 'left', 700);
  text(ctx, 'SECTOR 7', x + w - 18, y + 26, 8.5, PALETTE.dim, 'right', 600);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 38);
  ctx.lineTo(x + w - 18, y + 38);
  ctx.stroke();

  const sorted = [...state.sites].sort((a, b) => distanceLy(a, state.ship) - distanceLy(b, state.ship)).slice(0, 4);
  let cursor = y + 50;
  for (const site of sorted) {
    const selected = site.id === state.targetId;
    const info = TYPE_INFO[site.kind];
    if (selected) {
      ctx.beginPath();
      ctx.roundRect(x + 10, cursor, w - 20, 27, 5);
      ctx.fillStyle = 'rgba(103, 232, 249, 0.10)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.35)';
      ctx.stroke();
    }
    ctx.fillStyle = site.discovered ? PALETTE.dim : info.colour;
    ctx.beginPath();
    ctx.arc(x + 24, cursor + 13.5, 2.8, 0, Math.PI * 2);
    ctx.fill();

    text(ctx, site.name.toUpperCase(), x + 36, cursor + 17, 9.5, site.discovered ? PALETTE.dim : selected ? PALETTE.cyan : PALETTE.text, 'left', selected ? 700 : 600);
    const ly = distanceLy(site, state.ship);
    text(ctx, ly < 0.1 ? 'HERE' : `${ly.toFixed(1)} ly`, x + w - 18, cursor + 17, 9.5, selected ? PALETTE.cyan : PALETTE.muted, 'right', 600);
    cursor += 29;
  }
}
