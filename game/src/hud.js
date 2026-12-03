// The instrument panel and the ship's log, drawn fixed to the screen over the star map: fuel with a
// live bar, the mineral count, the mission objective, the selected target and its distance, and the
// newest discoveries. All numbers are read from the run's state every frame.
import { FIELD, FONT, GOAL_SITES, PALETTE, TYPE_INFO } from './config.js';
import { charted } from './resources.js';
import { distanceLy, inScanRange, relicAwake, siteById } from './planets.js';
import { drawLogPanel } from './logPanel.js';
import { drawNearby } from './nearby.js';

function text(ctx, value, x, y, size, colour, align = 'left', weight = 500) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
  ctx.textAlign = 'left';
}

function panel(ctx, x, y, w, h, hot = false) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fillStyle = hot ? 'rgba(12, 26, 44, 0.88)' : PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = hot ? PALETTE.panelEdgeHot : PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function wrap(ctx, value, maxWidth, size, weight = 500) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  const words = value.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(next).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function diamond(ctx, x, y, size, colour) {
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x + size, y);
  ctx.lineTo(x, y + size);
  ctx.lineTo(x - size, y);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
}

function drawResources(ctx, state) {
  const resources = state.resources;
  const x = 20;
  const y = 16;
  const w = 316;
  panel(ctx, x, y, w, 136);

  text(ctx, 'FUEL', 36, 34, 10, PALETTE.muted, 'left', 700);
  const fuel = Math.max(0, Math.ceil(resources.fuel));
  const low = resources.fuel <= 25;
  text(ctx, String(fuel), 36, 72, 34, low ? PALETTE.red : PALETTE.text, 'left', 700);
  text(ctx, `/ ${resources.max}`, 312, 70, 12, PALETTE.dim, 'right', 500);

  const barX = 36;
  const barW = w - 32;
  const barY = 84;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, 11, 5);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
  ctx.fill();
  const ratio = Math.max(0, Math.min(1, resources.fuel / resources.max));
  if (ratio > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(barX, barY, Math.max(8, barW * ratio), 11, 5);
    ctx.clip();
    const fill = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    fill.addColorStop(0, low ? '#ff7f8a' : '#7ef0b2');
    fill.addColorStop(1, low ? '#ffbe5c' : '#67e8f9');
    ctx.fillStyle = fill;
    ctx.fillRect(barX, barY, barW, 11);
    ctx.restore();
  }

  ctx.strokeStyle = 'rgba(140, 200, 255, 0.14)';
  ctx.beginPath();
  ctx.moveTo(36, 108);
  ctx.lineTo(320, 108);
  ctx.stroke();

  diamond(ctx, 44, 128, 7, PALETTE.amber);
  text(ctx, 'MINERALS', 60, 132, 10, PALETTE.muted, 'left', 700);
  text(ctx, String(resources.minerals), 312, 136, 24, PALETTE.amber, 'right', 700);
}

function drawMission(ctx, state) {
  const x = 350;
  const y = 16;
  const w = 580;
  const awake = relicAwake(state.resources);
  const count = Math.min(GOAL_SITES, charted(state.resources));
  panel(ctx, x, y, w, 62);

  text(ctx, 'MISSION', x + 18, y + 22, 9.5, PALETTE.muted, 'left', 700);
  text(ctx, `${count} / ${GOAL_SITES} SITES CHARTED`, x + w - 18, y + 22, 9.5, awake ? PALETTE.violet : PALETTE.muted, 'right', 700);
  text(
    ctx,
    awake ? 'Relic signal acquired — wake the Relic of Orion.' : 'Chart four sites, then wake the Relic of Orion.',
    x + 18,
    y + 45,
    13.5,
    awake ? PALETTE.violet : PALETTE.text,
    'left',
    600,
  );
  for (let index = 0; index < GOAL_SITES; index += 1) {
    const px = x + w - 18 - index * 15;
    diamond(ctx, px, y + 41, 4.5, index < count ? PALETTE.cyan : 'rgba(255,255,255,0.16)');
  }
}

function drawTarget(ctx, state) {
  const x = 350;
  const y = 86;
  const w = 580;
  panel(ctx, x, y, w, 54);
  const site = siteById(state.sites, state.targetId);

  text(ctx, 'TARGET', x + 18, y + 19, 9.5, PALETTE.muted, 'left', 700);
  if (site === null) {
    text(ctx, 'No target — click a star to set course', x + 18, y + 40, 12.5, PALETTE.dim, 'left', 500);
    return;
  }

  const info = TYPE_INFO[site.kind];
  text(ctx, site.name.toUpperCase(), x + 18, y + 40, 15, PALETTE.text, 'left', 700);
  const ly = distanceLy(site, state.ship);
  text(ctx, ly < 0.1 ? 'HERE' : `${ly.toFixed(1)} ly`, x + 300, y + 42, 18, PALETTE.cyan, 'right', 700);

  const near = inScanRange(site, state.ship);
  const action = site.kind === 'refuel' ? 'SPACE TO DOCK' : site.kind === 'relic' ? 'SPACE TO WAKE' : 'SPACE TO SCAN';
  const status = site.discovered ? 'CHARTED' : near ? `IN RANGE · ${action}` : `${info.tag} · OUT OF RANGE`;
  const colour = site.discovered ? PALETTE.dim : near ? PALETTE.green : info.colour;
  text(ctx, status, x + w - 18, y + 41, 9.5, colour, 'right', 700);
  if (near && !site.discovered) {
    const pulse = 0.5 + 0.5 * Math.sin(state.clock * 6);
    ctx.globalAlpha = 0.35 + pulse * 0.5;
    ctx.fillStyle = PALETTE.green;
    ctx.beginPath();
    ctx.arc(x + w - 20 - ctx.measureText(status).width - 10, y + 37, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawFooter(ctx) {
  const hint = 'W/↑ THRUST   ·   A/D TURN   ·   S RETRO   ·   CLICK STAR   ·   SPACE SCAN / MINE   ·   R RESTART';
  ctx.save();
  ctx.font = `600 9.5px ${FONT}`;
  const width = ctx.measureText(hint).width;
  ctx.beginPath();
  ctx.roundRect(20, FIELD.height - 34, width + 24, 22, 11);
  ctx.fillStyle = 'rgba(6, 12, 24, 0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(110, 200, 255, 0.16)';
  ctx.stroke();
  text(ctx, hint, 32, FIELD.height - 19, 9.5, PALETTE.muted, 'left', 600);
  ctx.restore();
}

export function drawHud(ctx, state) {
  drawResources(ctx, state);
  drawMission(ctx, state);
  drawTarget(ctx, state);
  drawLogPanel(ctx, state);
  drawNearby(ctx, state);
  drawFooter(ctx);
}
