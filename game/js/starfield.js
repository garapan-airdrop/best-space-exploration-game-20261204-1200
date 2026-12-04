// The background sky of Lumen Drift: three parallax star layers plus soft
// nebula blobs, all generated once from the world's seed.
import { randomRange } from './random.js';

export function createStarfield(rng, worldSize) {
  const layers = [];
  const counts = [260, 170, 90];
  const factors = [0.15, 0.35, 0.6];
  for (let layer = 0; layer < 3; layer++) {
    const stars = [];
    for (let i = 0; i < counts[layer]; i++) {
      stars.push({
        x: randomRange(rng, 0, worldSize),
        y: randomRange(rng, 0, worldSize),
        size: randomRange(rng, 0.6, 1.6 + layer * 0.7),
        brightness: randomRange(rng, 0.35, 1),
        tint: rng() < 0.12 ? '#ffd9a0' : rng() < 0.24 ? '#a8c8ff' : '#ffffff',
      });
    }
    layers.push({ factor: factors[layer], stars });
  }
  const nebulae = [];
  const nebulaColors = ['#2a1a4d', '#0d2f45', '#3d1430', '#12294d'];
  for (let i = 0; i < 9; i++) {
    nebulae.push({
      x: randomRange(rng, 0, worldSize),
      y: randomRange(rng, 0, worldSize),
      radius: randomRange(rng, 260, 560),
      color: nebulaColors[i % nebulaColors.length],
    });
  }
  return { layers, nebulae };
}

export function drawStarfield(ctx, starfield, camera, viewWidth, viewHeight) {
  for (const nebula of starfield.nebulae) {
    const sx = nebula.x - camera.x * 0.25;
    const sy = nebula.y - camera.y * 0.25;
    if (sx < -nebula.radius || sx > viewWidth + nebula.radius) continue;
    if (sy < -nebula.radius || sy > viewHeight + nebula.radius) continue;
    const gradient = ctx.createRadialGradient(sx, sy, 0, sx, sy, nebula.radius);
    gradient.addColorStop(0, nebula.color + '55');
    gradient.addColorStop(1, nebula.color + '00');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(sx, sy, nebula.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const layer of starfield.layers) {
    for (const star of layer.stars) {
      const sx = star.x - camera.x * layer.factor;
      const sy = star.y - camera.y * layer.factor;
      if (sx < -4 || sx > viewWidth + 4 || sy < -4 || sy > viewHeight + 4) continue;
      ctx.globalAlpha = star.brightness;
      ctx.fillStyle = star.tint;
      ctx.fillRect(sx, sy, star.size, star.size);
    }
  }
  ctx.globalAlpha = 1;
}
