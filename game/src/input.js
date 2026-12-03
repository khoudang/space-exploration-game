// Keyboard and mouse input. Held keys steer and thrust; one-shot presses (scan, restart) and
// clicks are queued and taken once per frame, so nothing pressed between two frames is lost. The
// pointer's last position rides along for hover highlights.
const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const THRUST = new Set(['ArrowUp', 'KeyW']);
const RETRO = new Set(['ArrowDown', 'KeyS']);
const SCAN = new Set(['Space', 'Enter']);

export function createInput(canvas) {
  const held = { left: false, right: false, thrust: false, retro: false };
  let scan = false;
  let restart = false;
  let click = null;
  let pointer = { x: 0, y: 0, inside: false };

  function clear() {
    held.left = false;
    held.right = false;
    held.thrust = false;
    held.retro = false;
  }

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) held.left = true;
    else if (RIGHT.has(event.code)) held.right = true;
    else if (THRUST.has(event.code)) held.thrust = true;
    else if (RETRO.has(event.code)) held.retro = true;
    else if (SCAN.has(event.code)) {
      if (!event.repeat) scan = true;
    } else if (event.code === 'KeyR') {
      if (!event.repeat) restart = true;
    } else return;
    event.preventDefault();
  });

  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) held.left = false;
    else if (RIGHT.has(event.code)) held.right = false;
    else if (THRUST.has(event.code)) held.thrust = false;
    else if (RETRO.has(event.code)) held.retro = false;
  });

  window.addEventListener('blur', clear);

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top, inside: true };
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    click = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    pointer = { x: click.x, y: click.y, inside: true };
  });

  return {
    /** Current steering intent: turn -1/0/1, and the two engine keys. */
    controls() {
      return {
        turn: (held.right ? 1 : 0) - (held.left ? 1 : 0),
        thrust: held.thrust,
        retro: held.retro,
      };
    },
    pointer() {
      return pointer;
    },
    /** Everything pressed since the last call. */
    take() {
      const taken = { scan, restart, click };
      scan = false;
      restart = false;
      click = null;
      return taken;
    },
  };
}
