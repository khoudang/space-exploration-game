// The three full-screen moments: the title card, the relic recovered (win) and the dry tanks
// (lose). The map and HUD keep drawing underneath, dimmed, so the end screens still show the ship
// and its record. Type here only; the rules live elsewhere.
import { FIELD, FONT, GOAL_SITES, PALETTE } from './config.js';
import { charted } from './resources.js';
import { formatClock } from './log.js';
function text(ctx, value, x, y, size, colour, align = 'center', weight = 500) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.fillText(value, x, y);
  ctx.textAlign = 'left';
}
function spaced(ctx, value, x, y, size, colour, spacing, align = 'center') {
  ctx.font = `700 ${size}px ${FONT}`;
  const widths = [];
  let total = 0;
  for (const char of value) {
    const width = ctx.measureText(char).width;
    widths.push(width);
    total += width + spacing;
  }
  total -= spacing;
  let cursor = align === 'center' ? x - total / 2 : x;
  ctx.fillStyle = colour;
  ctx.textAlign = 'left';
  for (let index = 0; index < value.length; index += 1) {
    ctx.fillText(value[index], cursor, y);
    cursor += widths[index] + spacing;
  }
}
function card(ctx, x, y, w, h, edge) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fillStyle = 'rgba(6, 13, 26, 0.86)';
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.2;
  ctx.stroke();
}
function prompt(ctx, state, value, y, colour) {
  const pulse = 0.82 + 0.18 * Math.sin(state.clock * 3.4);
  ctx.globalAlpha = pulse;
  spaced(ctx, value, FIELD.width / 2, y, 13, colour, 3);
  ctx.globalAlpha = 1;
}

function dim(ctx, alpha) {
  const shade = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  shade.addColorStop(0, `rgba(2, 5, 12, ${alpha * 0.8})`);
  shade.addColorStop(0.5, `rgba(2, 5, 12, ${alpha})`);
  shade.addColorStop(1, `rgba(2, 5, 12, ${alpha * 1.05})`);
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
}

function drawTitle(ctx, state) {
  dim(ctx, 0.62);

  spaced(ctx, 'SECTOR 7  ·  ORION DRIFT', FIELD.width / 2, 92, 10, PALETTE.cyan, 5);

  const title = "ORION'S WAKE";
  const gradient = ctx.createLinearGradient(380, 0, 900, 0);
  gradient.addColorStop(0, '#e9fbff');
  gradient.addColorStop(0.5, '#9bdcf2');
  gradient.addColorStop(1, '#b59cff');
  ctx.save();
  ctx.shadowColor = 'rgba(103, 232, 249, 0.45)';
  ctx.shadowBlur = 28;
  ctx.font = `800 88px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = gradient;
  ctx.fillText(title, FIELD.width / 2, 196);
  ctx.restore();

  text(ctx, 'A star chart, four quiet sites, and one relic that should have stayed asleep.', FIELD.width / 2, 234, 14.5, PALETTE.muted, 'center', 500);

  const x = 300;
  const y = 282;
  card(ctx, x, y, 680, 218, 'rgba(103, 232, 249, 0.24)');

  const cells = [
    ['TURN', 'A / D   or   ← / →'],
    ['THRUST', 'W / ↑        RETRO  S / ↓'],
    ['SELECT STAR', 'CLICK A PLANET'],
    ['SCAN / DOCK', 'SPACE'],
    ['FUEL', 'FINITE — DOCK TO REFILL'],
    ['RESTART', 'R'],
  ];
  const cellW = 210;
  const cellH = 74;
  for (let index = 0; index < cells.length; index += 1) {
    const col = index % 3;
    const row = Math.floor(index / 3);
    const cx = x + 20 + col * cellW;
    const cy = y + 22 + row * cellH;
    text(ctx, cells[index][0], cx, cy + 12, 9, PALETTE.cyan, 'left', 700);
    text(ctx, cells[index][1], cx, cy + 34, 12, PALETTE.text, 'left', 600);
  }
  ctx.strokeStyle = 'rgba(140, 200, 255, 0.12)';
  ctx.beginPath();
  ctx.moveTo(x + 20, y + 109);
  ctx.lineTo(x + 660, y + 109);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x + 20, y + 160);
  ctx.lineTo(x + 660, y + 160);
  ctx.stroke();
  const legend = [
    ['DOCK · REFUEL', PALETTE.green],
    ['SCAN · MINERALS', PALETTE.amber],
    ['RELIC · WIN', PALETTE.violet],
  ];
  for (let index = 0; index < legend.length; index += 1) {
    const lx = x + 28 + index * 210;
    const ly = y + 186;
    ctx.fillStyle = legend[index][1];
    ctx.beginPath();
    ctx.arc(lx, ly - 3.5, 3, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, legend[index][0], lx + 11, ly, 9, legend[index][1], 'left', 700);
  }

  spaced(ctx, `CHART ${GOAL_SITES} SITES  ·  THEN WAKE THE RELIC OF ORION`, FIELD.width / 2, 552, 11, PALETTE.amber, 2.5);
  prompt(ctx, state, 'PRESS SPACE OR CLICK TO LAUNCH', 618, PALETTE.cyan);
  text(ctx, 'Fuel is the clock. Minerals are your proof. Nothing out here gives both.', FIELD.width / 2, 664, 10.5, PALETTE.dim, 'center', 500);
}

function statRow(ctx, state, x, y, colour) {
  const stats = [
    ['SITES CHARTED', `${charted(state.resources)} / ${GOAL_SITES}`],
    ['MINERALS', String(state.resources.minerals)],
    ['FUEL LEFT', `${Math.ceil(state.resources.fuel)}`],
    ['FLIGHT TIME', formatClock(state.time)],
  ];
  for (let index = 0; index < stats.length; index += 1) {
    const cx = x + 14 + index * 145;
    text(ctx, stats[index][0], cx, y, 8.5, PALETTE.muted, 'left', 700);
    text(ctx, stats[index][1], cx, y + 30, 24, colour, 'left', 700);
  }
}

function drawWin(ctx, state) {
  dim(ctx, 0.66);
  const glow = ctx.createRadialGradient(FIELD.width / 2, 300, 40, FIELD.width / 2, 300, 420);
  glow.addColorStop(0, 'rgba(120, 90, 230, 0.22)');
  glow.addColorStop(1, 'rgba(120, 90, 230, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);

  card(ctx, 340, 146, 600, 410, 'rgba(181, 156, 255, 0.55)');
  spaced(ctx, 'MISSION COMPLETE', FIELD.width / 2, 206, 10, PALETTE.violet, 4.5);

  const gradient = ctx.createLinearGradient(400, 0, 880, 0);
  gradient.addColorStop(0, '#e7ddff');
  gradient.addColorStop(0.6, '#c3b4ff');
  gradient.addColorStop(1, '#67e8f9');
  ctx.font = `800 56px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillStyle = gradient;
  ctx.fillText('RELIC RECOVERED', FIELD.width / 2, 272);
  ctx.textAlign = 'left';

  text(ctx, 'The beacon answers in a voice older than the chart. Orion is awake.', FIELD.width / 2, 310, 13, PALETTE.muted);
  ctx.strokeStyle = 'rgba(181, 156, 255, 0.2)';
  ctx.beginPath();
  ctx.moveTo(372, 344);
  ctx.lineTo(908, 344);
  ctx.stroke();

  statRow(ctx, state, 340, 386, PALETTE.violet);

  text(ctx, '"You came for minerals. You left with a warning."', FIELD.width / 2, 466, 12, PALETTE.dim, 'center', 500);
  prompt(ctx, state, 'PRESS R TO FLY AGAIN', 526, PALETTE.cyan);
}

function drawLose(ctx, state) {
  dim(ctx, 0.7);
  card(ctx, 340, 160, 600, 380, 'rgba(255, 127, 138, 0.42)');
  spaced(ctx, 'SIGNAL LOST', FIELD.width / 2, 218, 10, PALETTE.red, 4.5);
  text(ctx, 'ADRIFT', FIELD.width / 2, 286, 58, PALETTE.text, 'center', 800);
  text(ctx, 'Out of fuel between stars. The log is all that reaches home.', FIELD.width / 2, 322, 13, PALETTE.muted);

  ctx.strokeStyle = 'rgba(255, 127, 138, 0.18)';
  ctx.beginPath();
  ctx.moveTo(372, 354);
  ctx.lineTo(908, 354);
  ctx.stroke();
  statRow(ctx, state, 340, 396, PALETTE.red);

  text(ctx, 'Dock at a green station while you still can: the tanks do not refill themselves.', FIELD.width / 2, 478, 11, PALETTE.dim, 'center', 500);
  prompt(ctx, state, 'PRESS R TO TRY AGAIN', 524, PALETTE.cyan);
}

export function drawScreens(ctx, state) {
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'win') drawWin(ctx, state);
  else if (state.screen === 'lose') drawLose(ctx, state);
}
