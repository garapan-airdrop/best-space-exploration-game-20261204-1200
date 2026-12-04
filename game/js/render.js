// Canvas rendering for Lumen Drift: planets that read as places, a ship
// silhouette you can pick out at a glance, glowing resources, the scan
// pulse, the nav line and a corner minimap.
import { drawStarfield } from './starfield.js';
import { SCAN_RANGE } from './scanner.js';

const NODE_COLORS = {
  helium: '#5fe8ff',
  crystal: '#ffb347',
  data: '#d9a0ff',
};
const NODE_LABELS = {
  helium: 'He-3',
  crystal: 'CRYSTAL',
  data: 'DATA',
};

function drawPlanet(ctx, planet, time) {
  const gradient = ctx.createRadialGradient(
    planet.x - planet.radius * 0.35,
    planet.y - planet.radius * 0.35,
    planet.radius * 0.1,
    planet.x,
    planet.y,
    planet.radius,
  );
  gradient.addColorStop(0, planet.atmosphere);
  gradient.addColorStop(0.45, planet.color);
  gradient.addColorStop(1, '#0a0a18');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = planet.atmosphere + '88';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(planet.x, planet.y, planet.radius + 2, 0, Math.PI * 2);
  ctx.stroke();

  if (planet.ring) {
    ctx.save();
    ctx.translate(planet.x, planet.y);
    ctx.rotate(-0.4);
    ctx.strokeStyle = planet.atmosphere + '66';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, planet.radius * 1.7, planet.radius * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (planet.kind === 'anomaly') {
    const pulse = 1 + Math.sin(time * 2.2) * 0.12;
    ctx.strokeStyle = '#d9a0ff' + 'aa';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(planet.x, planet.y, planet.radius * pulse + 10, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = planet.surveyed ? '#8dff9e' : '#ffffff';
  const label = planet.surveyed ? `✓ ${planet.name}` : planet.name;
  ctx.fillText(label, planet.x, planet.y - planet.radius - 12);
  if (planet.kind === 'depot') {
    ctx.font = '11px system-ui, sans-serif';
    ctx.fillStyle = '#7fe0c0';
    ctx.fillText('DEPOT — refuel here', planet.x, planet.y - planet.radius - 28);
  }
}

function drawNode(ctx, node, time) {
  const bob = Math.sin(time * 2 + node.bobPhase) * 4;
  const color = NODE_COLORS[node.kind];
  const glow = ctx.createRadialGradient(node.x, node.y + bob, 0, node.x, node.y + bob, node.radius * 2.4);
  glow.addColorStop(0, color + 'cc');
  glow.addColorStop(1, color + '00');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(node.x, node.y + bob, node.radius * 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath();
  if (node.kind === 'crystal') {
    ctx.moveTo(node.x, node.y + bob - node.radius);
    ctx.lineTo(node.x + node.radius * 0.7, node.y + bob);
    ctx.lineTo(node.x, node.y + bob + node.radius);
    ctx.lineTo(node.x - node.radius * 0.7, node.y + bob);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.arc(node.x, node.y + bob, node.radius * 0.62, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = '600 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.fillText(NODE_LABELS[node.kind], node.x, node.y + bob - node.radius - 8);
}

function drawAsteroid(ctx, rock) {
  ctx.save();
  ctx.translate(rock.x, rock.y);
  ctx.rotate(rock.rotation);
  ctx.fillStyle = '#6b5a4a';
  ctx.strokeStyle = '#9a8874';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  rock.verts.forEach((scale, i) => {
    const angle = (i / rock.verts.length) * Math.PI * 2;
    const r = rock.radius * scale;
    if (i === 0) ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
    else ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
  });
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawShip(ctx, ship, time) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle + Math.PI / 2);
  if (ship.thrusting) {
    const flicker = 14 + Math.sin(time * 40) * 5;
    const flame = ctx.createLinearGradient(0, 10, 0, 10 + flicker + 14);
    flame.addColorStop(0, '#ffd76a');
    flame.addColorStop(1, '#ff7a2b00');
    ctx.fillStyle = flame;
    ctx.beginPath();
    ctx.moveTo(-6, 10);
    ctx.lineTo(0, 10 + flicker + 14);
    ctx.lineTo(6, 10);
    ctx.closePath();
    ctx.fill();
  }
  const blink = ship.invulnerableUntil > 0 && Math.floor(time * 12) % 2 === 0;
  ctx.globalAlpha = blink ? 0.35 : 1;
  ctx.fillStyle = '#e8eef7';
  ctx.strokeStyle = '#5fe8ff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(11, 12);
  ctx.lineTo(0, 6);
  ctx.lineTo(-11, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ff5d7a';
  ctx.beginPath();
  ctx.arc(0, -2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawMinimap(ctx, world, ship, viewWidth, viewHeight) {
  const size = 150;
  const x0 = viewWidth - size - 16;
  const y0 = viewHeight - size - 16;
  const scale = size / world.size;
  ctx.fillStyle = 'rgba(8, 12, 26, 0.72)';
  ctx.strokeStyle = 'rgba(120, 180, 255, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.rect(x0, y0, size, size);
  ctx.fill();
  ctx.stroke();
  for (const planet of world.planets) {
    ctx.fillStyle = planet.surveyed ? '#8dff9e' : planet.color;
    ctx.beginPath();
    ctx.arc(x0 + planet.x * scale, y0 + planet.y * scale, planet.surveyed ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x0 + ship.x * scale, y0 + ship.y * scale, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.strokeRect(x0, y0, size, size);
  ctx.font = '600 10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#9db8d8';
  ctx.fillText('KESTREL REACH', x0, y0 - 6);
}

export function render(ctx, game, time) {
  const { world, ship, starfield, camera, viewWidth, viewHeight, scanner, navTarget } = game;
  ctx.fillStyle = '#04060f';
  ctx.fillRect(0, 0, viewWidth, viewHeight);
  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  drawStarfield(ctx, starfield, camera, viewWidth, viewHeight);

  // Depot ring.
  ctx.strokeStyle = '#7fe0c055';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.arc(world.depot.x, world.depot.y, world.depot.radius + 110, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  for (const planet of world.planets) drawPlanet(ctx, planet, time);
  for (const node of world.nodes) {
    if (!node.taken) drawNode(ctx, node, time);
  }
  for (const rock of world.asteroids) drawAsteroid(ctx, rock);

  // Nav line to the clicked marker.
  if (navTarget) {
    ctx.strokeStyle = '#5fe8ff88';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y);
    ctx.lineTo(navTarget.x, navTarget.y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = '#5fe8ff';
    ctx.beginPath();
    ctx.arc(navTarget.x, navTarget.y, 10, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Scan pulse.
  if (scanner.active) {
    const planet = scanner.active;
    const radius = planet.radius + 14 + scanner.progress * SCAN_RANGE;
    ctx.strokeStyle = `rgba(95, 232, 255, ${0.9 - scanner.progress * 0.5})`;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(planet.x, planet.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#5fe8ff';
    ctx.fillText(`SCANNING ${planet.name.toUpperCase()} ${Math.round(scanner.progress * 100)}%`, planet.x, planet.y + planet.radius + 26);
  }

  drawShip(ctx, ship, time);
  ctx.restore();

  drawMinimap(ctx, world, ship, viewWidth, viewHeight);
}
