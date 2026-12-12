import { initProjectParticles } from './project-particles.js';

const radius = 216;
const viewSize = 480;
const step = 22.5;
const edgeSamples = 24;
const divisions = 6;
const radians = degrees => degrees * Math.PI / 180;
const eye = 4;
const focalLength = Math.sqrt(eye * eye - 1);

// Normalize perspective so the visible limb is a circle of radius one.
function project(lon, lat) {
  const longitude = radians(lon), latitude = radians(lat);
  const ring = Math.cos(latitude);
  const depth = ring * Math.cos(longitude);
  const scale = focalLength / (eye - depth);
  return [scale * ring * Math.sin(longitude), -scale * Math.sin(latitude), depth];
}

function arc(lonA, latA, lonB, latB, segments) {
  return Array.from({length: segments + 1}, (_, i) =>
    project(lonA + (lonB - lonA) * i / segments, latA + (latB - latA) * i / segments));
}

// Adjacent portraits take their edges from the same projected rows and columns.
const meridians = new Map();
const parallels = new Map();
for (let col = -2; col <= 2; col++) {
  const lon = col * step;
  meridians.set(lon, arc(lon, -step, lon, step, 2 * edgeSamples));
}
for (let row = -1; row <= 1; row++) {
  const lat = row * step;
  parallels.set(lat, arc(-2 * step, lat, 2 * step, lat, 4 * edgeSamples));
}

function cellEdge(line, start, origin) {
  const i = (start - origin) / step * edgeSamples;
  return line.slice(i, i + edgeSamples + 1);
}

function makeCell(index) {
  const west = (index % 4 - 2) * step, north = (1 - Math.floor(index / 4)) * step;
  const east = west + step, south = north - step;
  const edges = [
    cellEdge(parallels.get(north), west, -2 * step),
    cellEdge(meridians.get(east), south, -step).reverse(),
    cellEdge(parallels.get(south), west, -2 * step).reverse(),
    cellEdge(meridians.get(west), south, -step)
  ];
  const border = edges.flatMap(edge => edge.slice(0, -1)).map(([x,y]) => [x * radius, y * radius]);
  const vertices = [], faces = [];
  for (let row = 0; row <= divisions; row++) {
    for (let col = 0; col <= divisions; col++) {
      const u = col / divisions, v = row / divisions;
      const [x, y] = project(west + u * step, north - v * step);
      vertices.push([x * radius, y * radius, u, v]);
      if (row < divisions && col < divisions) {
        const i = vertices.length - 1, below = i + divisions + 1;
        faces.push([i, i + 1, below + 1], [i, below + 1, below]);
      }
    }
  }
  const captionLatitude = south + step * .12;
  const captionEdges = [project(west, captionLatitude)[0] * radius, project(east, captionLatitude)[0] * radius];
  const captionY = project(west + step / 2, captionLatitude)[1] * radius;
  const xs = border.map(([x]) => x), ys = border.map(([,y]) => y);
  const bounds = { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
  return { border, bounds, vertices, faces, captionEdges, captionY, center: project(west + step / 2, north - step / 2) };
}

function squareTexture(image) {
  if (!image.naturalWidth) return null;
  const bitmap = document.createElement('canvas');
  bitmap.width = bitmap.height = 192;
  const ctx = bitmap.getContext('2d');
  if (!ctx) return null;
  const side = Math.min(image.naturalWidth, image.naturalHeight);
  ctx.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side, 0, 0, 192, 192);
  return bitmap;
}

function outline(ctx, points) {
  ctx.beginPath();
  for (const [x, y] of points) ctx.lineTo(x, y);
  ctx.closePath();
}

// Canvas 2D supports affine image maps. Small triangles give each cell its
// spherical curvature; a cell-wide clip keeps the texture inside its four rails.
function paintTriangle(ctx, texture, a, b, c) {
  const du = b[2] - a[2], dv = b[3] - a[3], eu = c[2] - a[2], ev = c[3] - a[3];
  const determinant = du * ev - dv * eu;
  if (Math.abs(determinant) < .00001) return;
  const bx = b[0] - a[0], by = b[1] - a[1], cx = c[0] - a[0], cy = c[1] - a[1];
  const sx = (bx * ev - cx * dv) / determinant, kx = (cx * du - bx * eu) / determinant;
  const ky = (by * ev - cy * dv) / determinant, sy = (cy * du - by * eu) / determinant;
  const midX = (a[0] + b[0] + c[0]) / 3, midY = (a[1] + b[1] + c[1]) / 3;
  ctx.save();
  ctx.beginPath();
  // Overlap internal edges by a fraction of a pixel to avoid hairline seams.
  for (const p of [a, b, c]) {
    const dx = p[0] - midX, dy = p[1] - midY;
    const n = .65 / (Math.hypot(dx, dy) || 1);
    ctx.lineTo(p[0] + dx * n, p[1] + dy * n);
  }
  ctx.closePath();
  ctx.clip();
  ctx.transform(sx, ky, kx, sy, a[0] - sx * a[2] - kx * a[3], a[1] - ky * a[2] - sy * a[3]);
  ctx.drawImage(texture, 0, 0, 1, 1);
  ctx.restore();
}

function drawCell(ctx, cell, raised) {
  if (!cell.texture || raised) return;
  ctx.save();
  outline(ctx, cell.border);
  ctx.clip();
  for (const [a,b,c] of cell.faces) paintTriangle(ctx, cell.texture, cell.vertices[a], cell.vertices[b], cell.vertices[c]);
  const { left, right, top, bottom } = cell.bounds;
  const shade = ctx.createLinearGradient(0, top, 0, bottom);
  shade.addColorStop(0, 'rgba(23, 20, 16, ' + (.04 + .18 * (1 - cell.center[2])) + ')');
  shade.addColorStop(.48, 'rgba(23, 20, 16, .08)');
  shade.addColorStop(1, 'rgba(14, 12, 10, .88)');
  ctx.fillStyle = shade;
  ctx.fillRect(left, top, right - left, bottom - top);
  outline(ctx, cell.border);
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = '#dbcbab';
  ctx.stroke();
  ctx.restore();
}

// Cut four retaining clips from the exact shared rails. The dark keyline
// keeps the selection visible over pale art at the small docked scale.
function drawSelection(ctx, { border }) {
  ctx.save();
  ctx.beginPath();
  const reach = edgeSamples / 4;
  for (let corner = 0; corner < border.length; corner += edgeSamples) {
    for (let i = -reach; i <= reach; i++) {
      const [x, y] = border[(corner + i + border.length) % border.length];
      if (i === -reach) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
  }
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#201a13';
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#ffbc56';
  ctx.stroke();
  ctx.restore();
}

function positionButton(cell) {
  const { left, right, top, bottom } = cell.bounds;
  const width = right - left, height = bottom - top;
  const [x, y] = cell.center;
  const style = cell.button.style;
  style.left = (50 + left / 4.8) + '%';
  style.top = (50 + top / 4.8) + '%';
  style.width = width / 4.8 + '%';
  style.height = height / 4.8 + '%';
  style.setProperty('--tile-x', ((x * radius - left) / width * 100).toFixed(2) + '%');
  style.setProperty('--tile-y', ((y * radius - top) / height * 100).toFixed(2) + '%');
  const [captionLeft, captionRight] = cell.captionEdges;
  style.setProperty('--caption-x', (((captionLeft + captionRight) / 2 - left) / width * 100).toFixed(2) + '%');
  style.setProperty('--caption-width', ((captionRight - captionLeft) / width * 100).toFixed(2) + '%');
  style.setProperty('--caption-bottom', ((bottom - cell.captionY) / height * 100).toFixed(2) + '%');
  style.setProperty('--lift-x', (x * 4.18).toFixed(2) + 'cqi');
  style.setProperty('--lift-y', (y * 3.52 - 1.76).toFixed(2) + 'cqi');
  cell.hit.style.clipPath = 'polygon(' + cell.border.map(p =>
    ((p[0] - left) / width * 100).toFixed(2) + '% ' + ((p[1] - top) / height * 100).toFixed(2) + '%'
  ).join(',') + ')';
}

export function initProjectGlobe(stage, onSelect) {
  const buttons = [...stage.querySelectorAll('button[data-project]')];
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.className = 'project-globe__artwork';
  canvas.width = canvas.height = 1200;
  stage.prepend(canvas);
  stage.classList.add('project-globe');
  initProjectParticles(stage, { project, step, radius, viewSize, horizon: 1 / eye });
  const ctx = canvas.getContext('2d');
  const cells = buttons.map((button, index) => {
    const hit = document.createElement('span');
    hit.className = 'project-globe__hit';
    hit.setAttribute('aria-hidden', 'true');
    button.prepend(hit);
    const image = button.querySelector('img');
    const cell = { ...makeCell(index), button, hit, image, texture: squareTexture(image) };
    positionButton(cell);
    return cell;
  });
  let hovered = null, focused = null, pressed = null, lifted = null;
  let pointer = null, moved = false;

  function paint() {
    if (!ctx) return;
    const pixels = canvas.width;
    ctx.setTransform(pixels / viewSize, 0, 0, pixels / viewSize, pixels / 2, pixels / 2);
    ctx.clearRect(-viewSize / 2, -viewSize / 2, viewSize, viewSize);
    for (const cell of cells) {
      drawCell(ctx, cell, cell === lifted);
      cell.button.classList.toggle('has-surface-art', Boolean(cell.texture));
    }
    const selected = cells.find(cell => cell.button.classList.contains('is-selected'));
    if (selected && selected !== lifted) drawSelection(ctx, selected);
  }

  const cellAt = target => cells.find(cell => cell.button.contains(target)) || null;
  function syncLift() {
    const next = hovered || pressed || focused;
    if (next === lifted) return;
    lifted?.button.classList.remove('is-lifted');
    lifted = next;
    lifted?.button.classList.add('is-lifted');
    paint();
  }

  let textureFrame;
  for (const cell of cells) {
    if (!cell.texture) cell.image.addEventListener('load', () => {
      cell.texture = squareTexture(cell.image);
      if (!textureFrame) textureFrame = requestAnimationFrame(() => {
        textureFrame = 0;
        paint();
      });
    }, { once: true });
  }
  paint();
  document.addEventListener('machine:projectchange', paint);

  stage.addEventListener('pointerover', event => {
    if (event.pointerType === 'touch' || (pointer && moved)) return;
    hovered = cellAt(event.target);
    syncLift();
  });
  stage.addEventListener('pointerout', event => {
    if (event.pointerType !== 'touch') hovered = cellAt(event.relatedTarget);
    if (!stage.contains(event.relatedTarget)) pressed = null;
    syncLift();
  });
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    moved = false;
    focused = null;
    if (event.pointerType === 'touch') {
      hovered = null;
      pressed = cellAt(event.target);
    }
    syncLift();
  });
  function checkMovement(event) {
    if (!pointer || pointer.id !== event.pointerId || moved) return;
    if (Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) <= 8) return;
    moved = true;
    pressed = hovered = null;
    syncLift();
  }
  function release(event) {
    if (event.type === 'pointercancel') moved = true;
    else checkMovement(event);
    pointer = null;
    pressed = null;
    syncLift();
  }
  stage.addEventListener('pointermove', checkMovement);
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  stage.addEventListener('click', event => {
    if (event.detail && moved) {
      moved = false;
      return;
    }
    const button = event.target.closest('button[data-project]');
    if (button) onSelect(button.dataset.project);
  });
  stage.addEventListener('focusin', event => {
    const cell = cellAt(event.target);
    focused = cell?.button.matches(':focus-visible') ? cell : null;
    syncLift();
  });
  stage.addEventListener('focusout', () => { focused = null; syncLift(); });
  stage.addEventListener('keydown', event => {
    const index = buttons.indexOf(event.target);
    if (index < 0) return;
    const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 };
    let next;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = buttons.length - 1;
    else if (event.key in steps) next = (index + steps[event.key] + buttons.length) % buttons.length;
    else return;
    event.preventDefault();
    hovered = null;
    buttons[next].focus({ preventScroll: true });
  });
}
