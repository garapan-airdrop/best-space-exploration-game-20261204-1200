// Lumen Drift — the game loop. Wires the ship, the scanner, the cargo,
// the log and the renderer together, and keeps the HUD honest.
import { mulberry32 } from './random.js';
import { createStarfield } from './starfield.js';
import { buildWorld, EXPEDITION_SECONDS } from './world.js';
import { createShip, updateShip, SHIP_START_FUEL } from './ship.js';
import { createCargo, collectNode, cargoScore } from './cargo.js';
import { createScanner, startScan, updateScan, scanTargetInRange } from './scanner.js';
import { createDiscoveryLog, addDiscovery } from './discovery-log.js';
import { createInput } from './input.js';
import { createSound } from './sound.js';
import { render } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const hud = {
  fuelFill: document.getElementById('fuel-fill'),
  fuelText: document.getElementById('fuel-text'),
  hullFill: document.getElementById('hull-fill'),
  hullText: document.getElementById('hull-text'),
  helium: document.getElementById('stat-helium'),
  crystal: document.getElementById('stat-crystal'),
  data: document.getElementById('stat-data'),
  timer: document.getElementById('stat-timer'),
  score: document.getElementById('stat-score'),
  objective: document.getElementById('objective'),
  toast: document.getElementById('toast'),
  end: document.getElementById('end-screen'),
  endScore: document.getElementById('end-score'),
  endDetail: document.getElementById('end-detail'),
  scanButton: document.getElementById('scan-button'),
};

const input = createInput(canvas);
const sound = createSound();
const log = createDiscoveryLog(document.getElementById('discovery-log'));

let game;

function newGame() {
  const world = buildWorld();
  const starfield = createStarfield(mulberry32(20261204), world.size);
  const depot = world.depot;
  const ship = createShip(depot.x + depot.radius + 150, depot.y);
  game = {
    world,
    starfield,
    ship,
    cargo: createCargo(),
    scanner: createScanner(),
    camera: { x: 0, y: 0 },
    viewWidth: window.innerWidth,
    viewHeight: window.innerHeight,
    timeLeft: EXPEDITION_SECONDS,
    elapsed: 0,
    over: false,
    won: false,
    navTarget: null,
    toastUntil: 0,
    lastRefuelSound: 0,
  };
  log.element.innerHTML = '';
  log.entries.length = 0;
  hud.end.classList.add('hidden');
  addDiscovery(log, 'Expedition launched from Kestrel Prime. Survey all six worlds before the window closes.', 'info', 0);
  addDiscovery(log, 'Tip: thrust with WASD, boost with Shift, press E near a world to scan it.', 'info', 0);
}

function showToast(text, seconds) {
  hud.toast.textContent = text;
  hud.toast.classList.remove('hidden');
  game.toastUntil = game.elapsed + seconds;
}

function resize() {
  game.viewWidth = window.innerWidth;
  game.viewHeight = window.innerHeight;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function updateHud() {
  const { ship, cargo, world } = game;
  hud.fuelFill.style.width = `${ship.fuel}%`;
  hud.fuelText.textContent = `FUEL ${Math.round(ship.fuel)}`;
  hud.fuelFill.classList.toggle('low', ship.fuel < 25);
  hud.hullFill.style.width = `${ship.hull}%`;
  hud.hullText.textContent = `HULL ${Math.round(ship.hull)}`;
  hud.hullFill.classList.toggle('low', ship.hull < 30);
  hud.helium.textContent = `He-3 ${cargo.helium}`;
  hud.crystal.textContent = `Crystal ${cargo.crystal}`;
  hud.data.textContent = `Data ${cargo.data}`;
  const total = Math.max(0, Math.ceil(game.timeLeft));
  hud.timer.textContent = `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  hud.timer.classList.toggle('low', game.timeLeft < 60);
  hud.score.textContent = `Score ${cargoScore(cargo, ship.hull)}`;
  hud.objective.textContent = `Surveyed ${world.surveyedCount}/6`;
  const target = scanTargetInRange(ship, world);
  hud.scanButton.disabled = !target || game.over;
  hud.scanButton.textContent = target ? `SCAN ${target.name.toUpperCase()} [E]` : 'SCAN [E]';
  if (game.elapsed > game.toastUntil) hud.toast.classList.add('hidden');
}

function endExpedition(reason) {
  game.over = true;
  const { cargo, ship, world } = game;
  const score = cargoScore(cargo, ship.hull);
  game.won = world.surveyedCount === world.planets.length;
  hud.endScore.textContent = `Score ${score}`;
  hud.endDetail.textContent =
    `${reason} — Surveyed ${world.surveyedCount}/6 worlds · He-3 ${cargo.helium} · Crystal ${cargo.crystal} · Data ${cargo.data} · Hull ${Math.round(ship.hull)}%`;
  hud.end.classList.remove('hidden');
  addDiscovery(log, `${reason} Final score ${score}.`, 'info', game.elapsed);
}

function update(dt) {
  const { ship, world, cargo } = game;
  if (game.over) return;

  if (input.scanPressed) {
    input.scanPressed = false;
    const planet = startScan(game.scanner, ship, world);
    if (planet) {
      showToast(`Scanning ${planet.name}… hold position`, 1.6);
      sound.scanTick();
    }
  }
  if (input.restartPressed) {
    input.restartPressed = false;
    newGame();
    return;
  }
  if (input.mutePressed) {
    input.mutePressed = false;
    const muted = sound.toggleMute();
    showToast(muted ? 'Sound off' : 'Sound on', 1.2);
  }
  if (input.navTarget) {
    game.navTarget = {
      x: input.navTarget.x + game.camera.x,
      y: input.navTarget.y + game.camera.y,
    };
    input.navTarget = null;
  }

  updateShip(ship, input, world, dt, game.elapsed, () => {
    sound.thud();
    showToast('Hull hit! Asteroid strike −12', 1.6);
    addDiscovery(log, 'Asteroid strike on the hull. −12 integrity.', 'danger', game.elapsed);
  });

  updateScan(game.scanner, ship, dt, (planet) => {
    world.surveyedCount += 1;
    cargo.surveyed += 1;
    cargo.data += 1;
    sound.discovery();
    addDiscovery(log, planet.surveyText, 'discovery', game.elapsed);
    showToast(`Discovered: ${planet.name}`, 2.4);
    if (world.surveyedCount === world.planets.length) {
      showToast('All six worlds surveyed — bring her home, pilot', 3);
    }
  });

  // Collect resource nodes on contact.
  for (const node of world.nodes) {
    if (node.taken) continue;
    if (Math.hypot(ship.x - node.x, ship.y - node.y) < ship.radius + node.radius + 4) {
      node.taken = true;
      collectNode(cargo, node);
      sound.collect();
      const label = node.kind === 'helium' ? 'Helium-3' : node.kind === 'crystal' ? 'crystal shard' : 'data cache';
      addDiscovery(log, `Collected ${label}. Cargo growing.`, 'collect', game.elapsed);
    }
  }

  // Refuel hum at the depot.
  const depotDist = Math.hypot(ship.x - world.depot.x, ship.y - world.depot.y);
  if (depotDist < world.depot.radius + 110 && ship.fuel < SHIP_START_FUEL) {
    if (game.elapsed - game.lastRefuelSound > 1) {
      game.lastRefuelSound = game.elapsed;
      sound.refuel();
    }
  }

  // Camera follows the ship, clamped to the world.
  const targetX = Math.max(0, Math.min(world.size - game.viewWidth, ship.x - game.viewWidth / 2));
  const targetY = Math.max(0, Math.min(world.size - game.viewHeight, ship.y - game.viewHeight / 2));
  game.camera.x += (targetX - game.camera.x) * Math.min(1, dt * 5);
  game.camera.y += (targetY - game.camera.y) * Math.min(1, dt * 5);

  game.elapsed += dt;
  game.timeLeft -= dt;
  if (game.timeLeft <= 0) {
    endExpedition('Expedition window closed.');
  } else if (ship.hull <= 0) {
    endExpedition('Hull breached. The skiff is lost.');
  }
}

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  render(ctx, game, game.elapsed);
  updateHud();
  requestAnimationFrame(frame);
}

newGame();
resize();
window.addEventListener('resize', resize);
hud.scanButton.addEventListener('click', () => {
  input.scanPressed = true;
  input.anyGesture = true;
});

// Read-only hook for the screenshot driver: lets an automated pass aim the
// ship and confirm what the log holds. It never changes the game.
window.__lumen = {
  get state() {
    return {
      ship: { x: game.ship.x, y: game.ship.y, fuel: game.ship.fuel, hull: game.ship.hull },
      cargo: { ...game.cargo },
      surveyed: game.world.surveyedCount,
      timeLeft: game.timeLeft,
      logCount: log.entries.length,
      planets: game.world.planets.map((p) => ({ id: p.id, name: p.name, x: p.x, y: p.y, surveyed: p.surveyed })),
      nodes: game.world.nodes.filter((n) => !n.taken).map((n) => ({ kind: n.kind, x: n.x, y: n.y })),
      over: game.over,
    };
  },
};

requestAnimationFrame(frame);
