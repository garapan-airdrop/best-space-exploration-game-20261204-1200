// The Kestrel Reach: one fixed star system. Six worlds and sites worth
// reaching, a fuel depot at home, helium wisps, crystal shards in the reef
// and data anomalies near the Choir. Positions come from the seed, so the
// map never changes between runs.
import { mulberry32, randomRange } from './random.js';

export const WORLD_SEED = 20261204;
export const WORLD_SIZE = 4200;
export const EXPEDITION_SECONDS = 360;

const PLANET_DEFS = [
  {
    id: 'kestrel',
    name: 'Kestrel Prime',
    kind: 'depot',
    radius: 92,
    color: '#3fae8c',
    atmosphere: '#7fe0c0',
    blurb: 'Home port. The depot ring refuels any skiff that docks close.',
    surveyText: 'Kestrel Prime surveyed: ring depot confirmed, fuel reserves full.',
  },
  {
    id: 'emberhold',
    name: 'Emberhold',
    kind: 'lava',
    radius: 74,
    color: '#e05a2b',
    atmosphere: '#ffb347',
    blurb: 'A cracked lava world. Helium-3 wisps drift in its high orbit.',
    surveyText: 'Emberhold surveyed: magma vents mapped, helium wisps charted.',
  },
  {
    id: 'mirell',
    name: 'Mirell',
    kind: 'ocean',
    radius: 84,
    color: '#2b6fd6',
    atmosphere: '#7fb8ff',
    blurb: 'One endless ocean. Something glints under the storm bands.',
    surveyText: 'Mirell surveyed: storm bands tracked, deep signal logged.',
  },
  {
    id: 'vanta',
    name: 'Vanta',
    kind: 'ice',
    radius: 66,
    color: '#bfe8f2',
    atmosphere: '#e8fbff',
    blurb: 'A pale iceball at the edge of the Reach. Quiet. Too quiet.',
    surveyText: 'Vanta surveyed: ice shelves mapped, no life signs found.',
  },
  {
    id: 'cinder',
    name: 'Cinder Reef',
    kind: 'reef',
    radius: 58,
    color: '#8a6b4f',
    atmosphere: '#d8b48a',
    blurb: 'A shattered moon. Crystal shards hide between the rocks.',
    surveyText: 'Cinder Reef surveyed: shard field mapped, safe lanes marked.',
  },
  {
    id: 'choir',
    name: 'The Hollow Choir',
    kind: 'anomaly',
    radius: 62,
    color: '#9b59d0',
    atmosphere: '#d9a0ff',
    blurb: 'A singing void. Old signals loop here, addressed to no one.',
    surveyText: 'The Hollow Choir surveyed: the song recorded, source unknown.',
  },
];

const PLANET_SPOTS = [
  { x: 1050, y: 1050 },
  { x: 3150, y: 850 },
  { x: 3350, y: 2950 },
  { x: 950, y: 3150 },
  { x: 2100, y: 2050 },
  { x: 2050, y: 650 },
];

export function buildWorld() {
  const rng = mulberry32(WORLD_SEED);
  const planets = PLANET_DEFS.map((def, i) => ({
    ...def,
    x: PLANET_SPOTS[i].x,
    y: PLANET_SPOTS[i].y,
    surveyed: false,
    ring: def.kind === 'lava' || def.kind === 'anomaly',
    spin: randomRange(rng, -0.05, 0.05),
  }));
  const byId = Object.fromEntries(planets.map((p) => [p.id, p]));

  const nodes = [];
  const addNode = (kind, near, count, spread) => {
    for (let i = 0; i < count; i++) {
      const angle = randomRange(rng, 0, Math.PI * 2);
      const dist = randomRange(rng, near.radius + 130, near.radius + spread);
      nodes.push({
        id: `${kind}-${i}`,
        kind,
        x: near.x + Math.cos(angle) * dist,
        y: near.y + Math.sin(angle) * dist,
        radius: kind === 'helium' ? 16 : 13,
        taken: false,
        bobPhase: randomRange(rng, 0, Math.PI * 2),
      });
    }
  };
  addNode('helium', byId.emberhold, 7, 420);
  addNode('crystal', byId.cinder, 8, 480);
  addNode('data', byId.choir, 6, 380);
  addNode('helium', byId.mirell, 3, 360);
  addNode('crystal', byId.vanta, 3, 360);

  // The asteroid belt of Cinder Reef.
  const asteroids = [];
  for (let i = 0; i < 46; i++) {
    const angle = randomRange(rng, 0, Math.PI * 2);
    const dist = randomRange(rng, byId.cinder.radius + 150, byId.cinder.radius + 620);
    const verts = [];
    const count = 7 + Math.floor(rng() * 4);
    for (let v = 0; v < count; v++) {
      verts.push(randomRange(rng, 0.7, 1.15));
    }
    asteroids.push({
      x: byId.cinder.x + Math.cos(angle) * dist,
      y: byId.cinder.y + Math.sin(angle) * dist,
      radius: randomRange(rng, 14, 34),
      rotation: randomRange(rng, 0, Math.PI * 2),
      spin: randomRange(rng, -0.4, 0.4),
      verts,
    });
  }

  return {
    size: WORLD_SIZE,
    planets,
    nodes,
    asteroids,
    depot: byId.kestrel,
    surveyedCount: 0,
  };
}

export function nearestPlanet(world, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const planet of world.planets) {
    const d = Math.hypot(planet.x - x, planet.y - y) - planet.radius;
    if (d < bestDist) {
      bestDist = d;
      best = planet;
    }
  }
  return { planet: best, edgeDistance: bestDist };
}
