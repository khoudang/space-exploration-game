// Boot and the one loop. Input is read every frame, the ship is flown in fixed 1/60 s steps, and
// the renderer paints the map, the HUD and whatever screen the run is on: title, play, win or lose.
//
// ?shot=title|play|win|lose stages a scene instead of running (used for the screenshots), paints
// it twice and sets window.__shotReady. ?seed=N fixes the sky for every scene.
import { SCREEN, STEP } from './config.js';
import { createState, stepPlay, scanNow, spawnScan, centreCamera } from './state.js';
import { visitSite } from './resources.js';
import { addLog } from './log.js';
import { distanceLy, siteNearPoint } from './planets.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.1;
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 7;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const input = createInput(canvas);

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const state = stageShot(name, seed);
  let painted = 0;
  function paint() {
    state.clock += 0.016;
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let state = createState(seed, SCREEN.title);
  let accumulator = 0;
  let last = performance.now();

  function startRun() {
    state = createState(seed, SCREEN.play);
    accumulator = 0;
    announce('Launched. Chart four sites, then wake the Relic of Orion.');
  }

  function selectAt(click) {
    const point = renderer.pick(click.x, click.y);
    if (point === null) return;
    const site = siteNearPoint(state.sites, point.x + state.camera.x, point.y + state.camera.y, 48);
    if (site === null) return;
    state.targetId = site.id;
    announce(`Target set: ${site.name}, ${distanceLy(site, state.ship).toFixed(1)} light years.`);
  }

  function scan() {
    const site = scanNow(state);
    if (site === null) return;
    const result = visitSite(state, site);
    if (!result.ok) return;
    spawnScan(state, site);
    if (result.win) {
      state.screen = SCREEN.win;
      announce(`Relic recovered. ${state.resources.minerals} minerals and ${state.log.entries.length - 1} sites charted.`);
    } else {
      announce(result.text);
    }
  }

  function handleActions() {
    const actions = input.take();
    if (actions.restart) {
      startRun();
      return;
    }
    if (state.screen !== SCREEN.play) {
      if (actions.scan || actions.click) startRun();
      return;
    }
    if (actions.click) selectAt(actions.click);
    if (actions.scan) scan();
  }

  function stepGame() {
    const event = stepPlay(state, input.controls(), STEP);
    if (event === 'lose') {
      addLog(state.log, 'Adrift: no fuel, no signal.', 'warning', state.time);
      state.screen = SCREEN.lose;
      announce(`Signal lost after ${state.time.toFixed(0)} seconds.`);
    }
  }

  function updateHover() {
    const pointer = input.pointer();
    let hover = null;
    if (state.screen === SCREEN.play && pointer.inside) {
      const point = renderer.pick(pointer.x, pointer.y);
      if (point !== null) {
        const site = siteNearPoint(state.sites, point.x + state.camera.x, point.y + state.camera.y, 42);
        if (site !== null) hover = site.id;
      }
    }
    state.hoverId = hover;
    canvas.style.cursor = hover === null ? 'default' : 'pointer';
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    state.clock += dt;
    handleActions();
    if (state.screen === SCREEN.play) {
      accumulator += dt;
      while (accumulator >= STEP && state.screen === SCREEN.play) {
        stepGame();
        accumulator -= STEP;
      }
      centreCamera(state, false);
    } else {
      accumulator = 0;
    }
    updateHover();
    renderer.draw(state);
  }

  announce("Orion's Wake. Press Space or click to launch.");
  requestAnimationFrame(frame);

  // A read-only handle for the QA harness; the game itself never uses it.
  if (params.get('debug') === '1') {
    window.__orion = {
      get state() {
        return state;
      },
    };
  }
}

if (shot) runShot(shot);
else runGame();
