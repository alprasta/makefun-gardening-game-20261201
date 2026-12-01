// Keyboard + mouse input. Tracks held keys, edge-triggered presses (consumed
// once per frame by the game loop), the mouse position in canvas coordinates,
// and a one-shot click queue the game consumes for planting/watering/harvesting.
export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const clicks = [];
  const mouse = { x: 0, y: 0, down: false, inside: false };

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    return { x: (event.clientX - rect.left) * sx, y: (event.clientY - rect.top) * sy };
  }

  window.addEventListener('keydown', (event) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.code);
    held.add(event.code);
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  window.addEventListener('blur', () => { held.clear(); mouse.down = false; });

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
  });
  canvas.addEventListener('mousedown', (event) => {
    const p = toCanvas(event);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.down = true;
    mouse.inside = true;
    clicks.push({ x: p.x, y: p.y });
  });
  window.addEventListener('mouseup', () => { mouse.down = false; });
  canvas.addEventListener('mouseleave', () => { mouse.inside = false; });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    mouse,
    /** One queued click per mousedown, oldest first; null when none. */
    takeClick() {
      return clicks.shift() ?? null;
    },
    /** True once for a key pressed since the last frame; consumed on read. */
    wasPressed(code) {
      if (!pressed.has(code)) return false;
      pressed.delete(code);
      return true;
    },
    endFrame() {
      pressed.clear();
    },
  };
}
