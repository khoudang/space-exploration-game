// The camera, the sky and the map, painted in one pass: parallax-free stars and nebula clouds in
// sector coordinates, a course line to the chosen star, the sites with their names and live
// distances, then the HUD fixed over it. The 1280x720 field is letterboxed into the window.
import { FIELD, PALETTE, SCAN_REACH } from './config.js';
import { drawSite } from './art.js';
import { drawEffects, drawParticles, drawShip } from './shipArt.js';
import { inScanRange, siteById } from './planets.js';
import { drawHud } from './hud.js';
import { drawScreens } from './screens.js';
import { drawEdgeMarker, drawLabel } from './labels.js';
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, offsetX: 0, offsetY: 0, dpr: 1 };
  function resize() {
    const dpr = window.devicePixelRatio || 1;
    const cssWidth = window.innerWidth;
    const cssHeight = window.innerHeight;
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    view.dpr = dpr;
    view.scale = Math.min(cssWidth / FIELD.width, cssHeight / FIELD.height);
    view.offsetX = (cssWidth - FIELD.width * view.scale) / 2;
    view.offsetY = (cssHeight - FIELD.height * view.scale) / 2;
  }
  /** A CSS-pixel point inside the canvas to logical 1280x720 coordinates, or null in the bars. */
  function pick(cssX, cssY) {
    const x = (cssX - view.offsetX) / view.scale;
    const y = (cssY - view.offsetY) / view.scale;
    if (x < 0 || y < 0 || x > FIELD.width || y > FIELD.height) return null;
    return { x, y };
  }
  function drawBackdrop() {
    const background = ctx.createLinearGradient(0, 0, FIELD.width, FIELD.height);
    background.addColorStop(0, PALETTE.spaceTop);
    background.addColorStop(0.55, '#070b18');
    background.addColorStop(1, PALETTE.spaceBottom);
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    const violet = ctx.createRadialGradient(1040, 90, 20, 1040, 90, 620);
    violet.addColorStop(0, 'rgba(120, 90, 220, 0.16)');
    violet.addColorStop(1, 'rgba(120, 90, 220, 0)');
    ctx.fillStyle = violet;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    const teal = ctx.createRadialGradient(140, 660, 20, 140, 660, 520);
    teal.addColorStop(0, 'rgba(30, 140, 160, 0.12)');
    teal.addColorStop(1, 'rgba(30, 140, 160, 0)');
    ctx.fillStyle = teal;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function drawSky(state) {
    for (const cloud of state.sky.nebulae) {
      const radius = cloud.r;
      const glow = ctx.createRadialGradient(cloud.x, cloud.y, 0, cloud.x, cloud.y, radius);
      glow.addColorStop(0, cloud.tint);
      glow.addColorStop(0.65, cloud.tint.replace(/[\d.]+\)$/, '0.04)'));
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cloud.x, cloud.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const star of state.sky.stars) {
      const twinkle = 0.72 + 0.28 * Math.sin(state.clock * star.twinkle + star.phase);
      ctx.globalAlpha = star.alpha * twinkle;
      ctx.fillStyle = star.bright ? '#dff4ff' : '#ffffff';
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
      if (star.bright) {
        ctx.strokeStyle = 'rgba(180, 230, 255, 0.5)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(star.x - 5, star.y);
        ctx.lineTo(star.x + 5, star.y);
        ctx.moveTo(star.x, star.y - 5);
        ctx.lineTo(star.x, star.y + 5);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawCourse(ctx, state, target) {
    if (target === null) return;
    const ship = state.ship;
    const distance = Math.hypot(target.x - ship.x, target.y - ship.y);
    ctx.save();
    ctx.setLineDash([5, 9]);
    ctx.lineDashOffset = -state.clock * 26;
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y);
    ctx.lineTo(target.x, target.y);
    ctx.stroke();
    ctx.setLineDash([]);

    const angle = Math.atan2(target.y - ship.y, target.x - ship.x);
    const dotDistance = Math.min(distance * 0.5, 220);
    const mx = ship.x + Math.cos(angle) * dotDistance;
    const my = ship.y + Math.sin(angle) * dotDistance;
    ctx.translate(mx, my);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(103, 232, 249, 0.6)';
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(-4, -3.5);
    ctx.lineTo(-4, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawTargetMark(ctx, state, target) {
    if (target === null) return;
    const pulse = 0.5 + 0.5 * Math.sin(state.clock * 4);
    const reach = target.r + SCAN_REACH;
    ctx.save();
    ctx.setLineDash([3, 7]);
    ctx.strokeStyle = inScanRange(target, state.ship)
      ? `rgba(126, 240, 178, ${0.25 + pulse * 0.3})`
      : 'rgba(103, 232, 249, 0.20)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(target.x, target.y, reach, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const size = target.r + 14;
    const arm = 7;
    ctx.strokeStyle = `rgba(103, 232, 249, ${0.55 + pulse * 0.4})`;
    ctx.lineWidth = 2;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      ctx.beginPath();
      ctx.moveTo(target.x + sx * size, target.y + sy * (size - arm));
      ctx.lineTo(target.x + sx * size, target.y + sy * size);
      ctx.lineTo(target.x + sx * (size - arm), target.y + sy * size);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWorld(state, target) {
    ctx.save();
    ctx.translate(-Math.round(state.camera.x), -Math.round(state.camera.y));
    drawSky(state);
    drawCourse(ctx, state, target);

    for (const site of state.sites) {
      const screenX = site.x - state.camera.x;
      const screenY = site.y - state.camera.y;
      if (screenX < -120 || screenX > FIELD.width + 120 || screenY < -120 || screenY > FIELD.height + 120) continue;
      const selected = site.id === state.targetId;
      drawSite(ctx, site, state.clock, selected, site.id === state.hoverId);
      if (state.screen !== 'title') drawLabel(ctx, state, site, selected);
    }

    drawTargetMark(ctx, state, target);
    drawParticles(ctx, state.particles);
    drawShip(ctx, state.ship, state.clock);
    drawEffects(ctx, state.effects);
    ctx.restore();

    if (target !== null) drawEdgeMarker(ctx, state, target);
  }

  function drawVignette() {
    const vignette = ctx.createRadialGradient(FIELD.width / 2, FIELD.height / 2, FIELD.height * 0.35, FIELD.width / 2, FIELD.height / 2, FIELD.height * 0.9);
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, 'rgba(0, 0, 0, 0.55)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  function draw(state) {
    const target = state.screen === 'title' ? null : siteById(state.sites, state.targetId);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(view.dpr * view.scale, 0, 0, view.dpr * view.scale, view.dpr * view.offsetX, view.dpr * view.offsetY);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, FIELD.width, FIELD.height);
    ctx.clip();
    drawBackdrop();
    drawWorld(state, target);
    drawVignette();
    if (state.screen !== 'title') drawHud(ctx, state);
    drawScreens(ctx, state);
    ctx.restore();
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, pick };
}
