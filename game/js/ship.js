// The survey skiff: thrust, drift, fuel burn, planet bounce and asteroid
// collisions. Newtonian enough to feel like flying: thrust adds velocity,
// drag slowly bleeds it, and the ship keeps drifting when you let go.
export const SHIP_START_FUEL = 100;
export const SHIP_START_HULL = 100;
const THRUST = 300;
const BOOST_MULTIPLIER = 1.8;
const DRAG = 0.45;
const MAX_SPEED = 380;
const FUEL_BURN = 1.4;
const BOOST_BURN = 3.2;
const REFUEL_RATE = 14;

export function createShip(x, y) {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    fuel: SHIP_START_FUEL,
    hull: SHIP_START_HULL,
    thrusting: false,
    boosting: false,
    invulnerableUntil: 0,
    radius: 14,
  };
}

export function updateShip(ship, input, world, dt, now, onHullHit) {
  let ax = 0;
  let ay = 0;
  if (input.left) ax -= 1;
  if (input.right) ax += 1;
  if (input.up) ay -= 1;
  if (input.down) ay += 1;
  const boosting = input.boost && ship.fuel > 0;
  ship.boosting = boosting;
  ship.thrusting = (ax !== 0 || ay !== 0) && ship.fuel > 0;
  if (ship.thrusting) {
    const len = Math.hypot(ax, ay);
    const power = THRUST * (boosting ? BOOST_MULTIPLIER : 1);
    ship.vx += (ax / len) * power * dt;
    ship.vy += (ay / len) * power * dt;
    ship.angle = Math.atan2(ay, ax);
    ship.fuel = Math.max(0, ship.fuel - (boosting ? BOOST_BURN : FUEL_BURN) * dt);
  }
  const dragFactor = Math.max(0, 1 - DRAG * dt);
  ship.vx *= dragFactor;
  ship.vy *= dragFactor;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > MAX_SPEED) {
    ship.vx = (ship.vx / speed) * MAX_SPEED;
    ship.vy = (ship.vy / speed) * MAX_SPEED;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;

  // World edge: soft bounce.
  const margin = 40;
  if (ship.x < margin) { ship.x = margin; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > world.size - margin) { ship.x = world.size - margin; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < margin) { ship.y = margin; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > world.size - margin) { ship.y = world.size - margin; ship.vy = -Math.abs(ship.vy) * 0.5; }

  // Planets are solid: slide off them, no damage.
  for (const planet of world.planets) {
    const dx = ship.x - planet.x;
    const dy = ship.y - planet.y;
    const dist = Math.hypot(dx, dy);
    const min = planet.radius + ship.radius;
    if (dist < min && dist > 0.01) {
      const nx = dx / dist;
      const ny = dy / dist;
      ship.x = planet.x + nx * min;
      ship.y = planet.y + ny * min;
      const dot = ship.vx * nx + ship.vy * ny;
      if (dot < 0) {
        ship.vx -= 1.6 * dot * nx;
        ship.vy -= 1.6 * dot * ny;
      }
    }
  }

  // Asteroids hurt: lose hull, bounce away, brief invulnerability.
  if (now >= ship.invulnerableUntil) {
    for (const rock of world.asteroids) {
      const dist = Math.hypot(ship.x - rock.x, ship.y - rock.y);
      if (dist < rock.radius + ship.radius) {
        ship.hull = Math.max(0, ship.hull - 12);
        ship.invulnerableUntil = now + 1.2;
        const nx = (ship.x - rock.x) / (dist || 1);
        const ny = (ship.y - rock.y) / (dist || 1);
        ship.vx = nx * 260;
        ship.vy = ny * 260;
        onHullHit(rock);
        break;
      }
    }
  }

  // Refuel at the depot ring of Kestrel Prime.
  const depot = world.depot;
  const depotDist = Math.hypot(ship.x - depot.x, ship.y - depot.y);
  if (depotDist < depot.radius + 110) {
    ship.fuel = Math.min(SHIP_START_FUEL, ship.fuel + REFUEL_RATE * dt);
  }
}
