// The right-hand column: the ship's record, newest first, each line with its tone and timestamp.
// Drawing only; the list itself lives in log.js and is filled by the rules.
import { FONT, GOAL_SITES, LOG_LINES, PALETTE } from './config.js';
import { formatClock, TONE } from './log.js';
import { charted } from './resources.js';
import { relicAwake } from './planets.js';

function text(ctx, value, x, y, size, colour, align = 'left', weight = 500) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
  ctx.textAlign = 'left';
}

function panel(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fillStyle = PALETTE.panel;
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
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

export function drawLogPanel(ctx, state) {
  const x = 944;
  const y = 16;
  const w = 316;
  panel(ctx, x, y, w, 456);

  text(ctx, 'DISCOVERY LOG', x + 18, y + 28, 11, PALETTE.text, 'left', 700);
  text(ctx, "SHIP'S RECORD", x + w - 18, y + 28, 8.5, PALETTE.dim, 'right', 600);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 40);
  ctx.lineTo(x + w - 18, y + 40);
  ctx.stroke();

  const entries = state.log.entries.slice(0, LOG_LINES);
  if (entries.length === 0) {
    const lines = wrap(ctx, 'No discoveries yet. Click a star, fly in close and press SPACE.', w - 36, 11.5);
    lines.forEach((line, index) => text(ctx, line, x + 18, y + 66 + index * 17, 11.5, PALETTE.dim));
    return;
  }

  let cursor = y + 50;
  for (const entry of entries) {
    const colour = TONE[entry.tone] ?? TONE.info;
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.roundRect(x + 18, cursor + 4, 2.5, 34, 1.5);
    ctx.fill();

    const lines = wrap(ctx, entry.text, w - 62, 11.5);
    lines.slice(0, 2).forEach((line, index) => {
      text(ctx, line, x + 30, cursor + 14 + index * 14, 11.5, PALETTE.text, 'left', line.includes(':') ? 600 : 500);
    });
    text(ctx, formatClock(entry.time), x + 30, cursor + 46, 8.5, PALETTE.dim, 'left', 500);
    text(ctx, (entry.tone === 'fuel' ? 'FUEL' : entry.tone === 'mineral' ? 'MINERAL' : entry.tone === 'relic' ? 'RELIC' : 'NAV'), x + w - 18, cursor + 46, 8.5, colour, 'right', 600);
    cursor += 58;
  }

  if (entries.length < LOG_LINES - 1) {
    const footY = y + 414;
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.beginPath();
    ctx.moveTo(x + 18, footY);
    ctx.lineTo(x + w - 18, footY);
    ctx.stroke();
    const awake = relicAwake(state.resources);
    text(ctx, 'RELIC SIGNAL', x + 18, footY + 22, 8.5, PALETTE.muted, 'left', 700);
    text(ctx, awake ? 'AWAKE' : 'DORMANT', x + w - 18, footY + 22, 8.5, awake ? PALETTE.violet : PALETTE.dim, 'right', 700);
    const left = Math.max(0, GOAL_SITES - charted(state.resources));
    text(ctx, awake ? 'The Relic of Orion is listening.' : `${left} more site${left === 1 ? '' : 's'} to wake the relic.`, x + 18, footY + 38, 9, PALETTE.dim, 'left', 500);
  }
}
