// Keyboard and mouse: WASD or arrows to thrust, Shift to boost, E to scan,
// R to restart, M to mute. A mouse click on the map sets a nav marker.
export function createInput(canvas) {
  const input = {
    up: false,
    down: false,
    left: false,
    right: false,
    boost: false,
    scanPressed: false,
    restartPressed: false,
    mutePressed: false,
    navTarget: null,
    mouse: { x: 0, y: 0 },
    anyGesture: false,
  };

  const keyMap = {
    KeyW: 'up',
    ArrowUp: 'up',
    KeyS: 'down',
    ArrowDown: 'down',
    KeyA: 'left',
    ArrowLeft: 'left',
    KeyD: 'right',
    ArrowRight: 'right',
    ShiftLeft: 'boost',
    ShiftRight: 'boost',
  };

  window.addEventListener('keydown', (event) => {
    input.anyGesture = true;
    const field = keyMap[event.code];
    if (field) {
      input[field] = true;
      event.preventDefault();
      return;
    }
    if (event.code === 'KeyE' && !event.repeat) input.scanPressed = true;
    if (event.code === 'KeyR' && !event.repeat) input.restartPressed = true;
    if (event.code === 'KeyM' && !event.repeat) input.mutePressed = true;
  });
  window.addEventListener('keyup', (event) => {
    const field = keyMap[event.code];
    if (field) input[field] = false;
  });
  window.addEventListener('blur', () => {
    input.up = input.down = input.left = input.right = input.boost = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    input.anyGesture = true;
    const rect = canvas.getBoundingClientRect();
    input.mouse.x = event.clientX - rect.left;
    input.mouse.y = event.clientY - rect.top;
    input.navTarget = { x: input.mouse.x, y: input.mouse.y, screen: true };
  });
  return input;
}
