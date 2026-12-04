// The survey scanner: hold still near a world, press E, and the scan
// channel runs. Leave the range and the channel breaks; finish it and the
// world is surveyed, logged and paid for in data.
export const SCAN_RANGE = 120;
export const SCAN_SECONDS = 1.4;

export function createScanner() {
  return { active: null, progress: 0 };
}

export function startScan(scanner, ship, world) {
  if (scanner.active) return null;
  let best = null;
  let bestDist = Infinity;
  for (const planet of world.planets) {
    if (planet.surveyed) continue;
    const edge = Math.hypot(ship.x - planet.x, ship.y - planet.y) - planet.radius;
    if (edge < SCAN_RANGE && edge < bestDist) {
      bestDist = edge;
      best = planet;
    }
  }
  if (!best) return null;
  scanner.active = best;
  scanner.progress = 0;
  return best;
}

export function updateScan(scanner, ship, dt, onComplete) {
  if (!scanner.active) return;
  const planet = scanner.active;
  const edge = Math.hypot(ship.x - planet.x, ship.y - planet.y) - planet.radius;
  if (edge >= SCAN_RANGE + 30) {
    scanner.active = null;
    scanner.progress = 0;
    return;
  }
  scanner.progress += dt / SCAN_SECONDS;
  if (scanner.progress >= 1) {
    scanner.active = null;
    scanner.progress = 0;
    planet.surveyed = true;
    onComplete(planet);
  }
}

export function scanTargetInRange(ship, world) {
  for (const planet of world.planets) {
    if (planet.surveyed) continue;
    const edge = Math.hypot(ship.x - planet.x, ship.y - planet.y) - planet.radius;
    if (edge < SCAN_RANGE) return planet;
  }
  return null;
}
