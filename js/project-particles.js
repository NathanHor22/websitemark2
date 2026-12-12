const turn = 2 * Math.PI;
const flightTime = 270;

// Sample points at equal screen distances. Foreshortened meridians then have
// the same bead spacing as the equator, including near the poles.
function makeOrbit(at, spacing, speed) {
  const samples = [at(0)];
  const distances = [0];
  for (let i = 1; i <= 144; i++) {
    const point = at(i / 144), last = samples[i - 1];
    samples.push(point);
    distances.push(distances[i - 1] + Math.hypot(point[0] - last[0], point[1] - last[1]));
  }
  const length = distances[144];
  const count = Math.max(2, Math.round(length / spacing));
  const path = [], intervals = count * 3;
  let next = 1;
  for (let i = 0; i <= intervals; i++) {
    const d = length * i / intervals;
    while (next < 144 && distances[next] < d) next++;
    const a = samples[next - 1], b = samples[next];
    const t = (d - distances[next - 1]) / (distances[next] - distances[next - 1] || 1);
    path.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return { path, count, speed: speed / length };
}

function particleOrbits(project, step, horizon) {
  const rad = Math.PI / 180;
  const orbits = [makeOrbit(t => [Math.sin(turn * t), -Math.cos(turn * t)], .027, .036)];
  for (let angle = 0; angle < 90; angle += step) {
    const limit = Math.acos(Math.min(1, horizon / Math.cos(angle * rad))) / rad;
    if (limit < 1) continue;
    for (const line of angle ? [-angle, angle] : [0]) {
      orbits.push(makeOrbit(t => project(line, (2 * t - 1) * limit), .032, -.028));
      orbits.push(makeOrbit(t => project((2 * t - 1) * limit, line), .032, .034));
    }
  }
  // Fainter, independently moving parallels describe the curvature between
  // the portrait rails. These stay with the globe when the main beads leave.
  for (let row = -13; row <= 13; row++) {
    if (row % 4 === 0) continue;
    const latitude = row * step / 4;
    const limit = Math.acos(horizon / Math.cos(latitude * rad)) / rad;
    const orbit = makeOrbit(t => project((2 * t - 1) * limit, latitude), .044, .058 * Math.cos(latitude * rad));
    orbit.fine = true;
    orbits.push(orbit);
  }
  return orbits;
}

const light = ['#474239', '#776a57', '#8b622d'];
const dark = ['#e7e1d2', '#aaa494', '#d7b97d'];

export function initProjectParticles(stage, { project, step, radius, viewSize, horizon }) {
  const bay = stage.closest('.project-bay'), browser = bay.closest('.project-browser');
  const section = browser.closest('.rack-section');
  const panel = bay.querySelector('.project-workspace');
  const footer = panel.querySelector('.project-workspace__footer');
  const viewport = bay.querySelector('.project-preview__viewport');
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  canvas.className = 'project-particles';
  canvas.setAttribute('aria-hidden', 'true');
  bay.prepend(canvas);

  const beads = [];
  for (const orbit of particleOrbits(project, step, horizon)) {
    for (let i = 0; i < orbit.count; i++) {
      const id = beads.length;
      beads.push({
        orbit, offset: (i + (orbit.fine ? id * .618 % 1 : .5)) / orbit.count,
        stays: orbit.fine || i % 4 === 0, tint: id % 11 === 0 ? 2 : id % 3 === 0 ? 1 : 0,
        x: 0, y: 0, fromX: 0, fromY: 0, slot: 0, lane: 0
      });
    }
  }
  const traveling = beads.filter(p => !p.stays);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let open = browser.classList.contains('is-project-open'), key = '';
  let measured = false, drawn = false, dirty = true, inView = true;
  let width, height, cx, cy, globeRadius, left, top, w, h, frameLength;
  let request = 0, lastPaint = -Infinity, flightStart = -Infinity, measureUntil = 0;
  let palette, borderOffset = 0, clock = 0;
  let pointerX, pointerY, lastMove = -Infinity;

  stage.addEventListener('pointermove', event => {
    if (motion.matches || event.pointerType === 'touch' || open) return;
    const rect = bay.getBoundingClientRect();
    pointerX = event.clientX - rect.left;
    pointerY = event.clientY - rect.top;
    lastMove = performance.now();
  }, { passive: true });

  function measure() {
    const b = bay.getBoundingClientRect(), s = stage.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect(), footerRect = footer.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = bay.clientWidth; height = bay.clientHeight;
    measured = width > 0 && height > 0 && s.width > 0;
    if (!measured) return;
    const pixelsX = Math.round(width * dpr), pixelsY = Math.round(height * dpr);
    if (canvas.width !== pixelsX || canvas.height !== pixelsY) {
      canvas.width = pixelsX; canvas.height = pixelsY;
    }
    ctx.setTransform(pixelsX / width, 0, 0, pixelsY / height, 0, 0);
    canvas.style.transform = 'translateY(' + bay.scrollTop + 'px)';
    cx = s.left - b.left + s.width / 2;
    cy = s.top - b.top + s.height / 2;
    globeRadius = Math.min(s.width, s.height) * radius / viewSize;
    left = Math.max(0, panelRect.left - b.left) + 2.5;
    top = Math.max(0, panelRect.top - b.top) + 2.5;
    const bottom = Math.min(b.bottom, panelRect.bottom, footerRect.bottom + 8);
    w = Math.max(1, Math.min(width, panelRect.right - b.left) - left - 2.5);
    h = Math.max(1, bottom - b.top - top - 2.5);
    frameLength = (w + h) * 2;
    palette = document.documentElement.dataset.cabinetTheme === 'dark' ? dark : light;
  }

  function globePoint(p) {
    const { path, speed } = p.orbit;
    const phase = p.offset + clock * speed;
    const u = (phase - Math.floor(phase)) * (path.length - 1);
    const i = Math.floor(u), t = u - i;
    const a = path[i], b = path[i + 1];
    p.x = cx + (a[0] + (b[0] - a[0]) * t) * globeRadius;
    p.y = cy + (a[1] + (b[1] - a[1]) * t) * globeRadius;
  }

  function framePoint(p) {
    // On short perimeters, stagger dots on either side so individual beads remain visible.
    const stagger = p.lane * Math.max(0, Math.min(1, 3 - frameLength / traveling.length));
    let d = ((p.slot + borderOffset) * frameLength + w / 2 + clock * 9) % frameLength;
    if (d < w) { p.x = left + d; p.y = top + stagger; return; }
    d -= w;
    if (d < h) { p.x = left + w - stagger; p.y = top + d; return; }
    d -= h;
    if (d < w) { p.x = left + w - d; p.y = top + h - stagger; return; }
    p.x = left + stagger; p.y = top + h - (d - w);
  }

  function assignSlots() {
    const bearing = p => (Math.atan2(p.x - cx, cy - p.y) + turn) % turn;
    traveling.sort((a, b) => bearing(a) - bearing(b));
    traveling.forEach((p, i) => {
      p.slot = i / traveling.length;
      p.lane = i % 2 ? 1 : -1;
    });
  }

  function visible() {
    return !document.hidden && inView && !section.inert;
  }

  function wake() {
    dirty = true;
    if (!request && visible()) request = requestAnimationFrame(paint);
  }

  function paint(now) {
    request = 0;
    if (!visible()) { lastPaint = -Infinity; return; }
    const flying = !motion.matches && now < flightStart + flightTime;
    // A settled phosphor trace needs fewer refreshes than the short transfer.
    if (!flying && !dirty && now - lastPaint < 31) {
      request = requestAnimationFrame(paint);
      return;
    }
    if (dirty || now < measureUntil) measure();
    dirty = false;
    if (!measured) return;
    if (!motion.matches && Number.isFinite(lastPaint)) clock += Math.min(48, now - lastPaint) / 1000;
    lastPaint = now;
    if (!drawn && open) { beads.forEach(globePoint); assignSlots(); }
    const t = flying ? Math.max(0, (now - flightStart) / flightTime) : 1;
    const mix = t * t * (3 - 2 * t);
    const bend = Math.sin(Math.PI * t) * .065;
    const dot = Math.max(1.3, Math.min(2.6, globeRadius * .008));
    const wakeStrength = motion.matches || open || flying ? 0 : Math.max(0, 1 - (now - lastMove) / 420);
    const reach = globeRadius * .23;
    ctx.clearRect(0, 0, width, height);
    const marks = [new Path2D(), new Path2D(), new Path2D()];
    const fine = new Path2D();
    for (const p of beads) {
      const onFrame = open && !p.stays;
      if (onFrame) framePoint(p);
      else globePoint(p);
      if (flying && !p.stays) {
        const dx = p.x - p.fromX, dy = p.y - p.fromY;
        p.x = p.fromX + dx * mix - dy * bend;
        p.y = p.fromY + dy * mix + dx * bend;
      }
      let glow = 0;
      if (wakeStrength) {
        const dx = p.x - pointerX, dy = p.y - pointerY;
        const falloff = Math.max(0, 1 - (dx * dx + dy * dy) / (reach * reach));
        glow = falloff * falloff * wakeStrength;
        p.x += dx * glow * .42;
        p.y += dy * glow * .42;
      }
      const side = (onFrame ? Math.max(1.25, Math.min(2.2, frameLength / 1050)) :
        dot * (p.orbit.fine ? .64 : 1) * (1 + glow))
        * (p.tint === 2 ? 1.22 : 1);
      const mark = glow > .14 ? marks[2] : p.orbit.fine ? fine : marks[p.tint];
      mark.rect(p.x - side / 2, p.y - side / 2, side, side);
    }
    ctx.globalAlpha = open ? .26 : .52;
    ctx.fillStyle = palette[0];
    ctx.fill(fine);
    ctx.globalAlpha = 1;
    marks.forEach((mark, i) => { ctx.fillStyle = palette[i]; ctx.fill(mark); });
    drawn = true;
    if (!motion.matches) request = requestAnimationFrame(paint);
  }

  function change() {
    const next = browser.classList.contains('is-project-open');
    const selected = next ? stage.querySelector('[aria-pressed="true"]')?.dataset.project : '';
    if (open === next && key === selected) return;
    const now = performance.now();
    if (drawn) {
      if (next && !open) { borderOffset = 0; assignSlots(); }
      if (next && open) borderOffset = (borderOffset + .035) % 1;
      beads.forEach(p => { p.fromX = p.x; p.fromY = p.y; });
      flightStart = now;
    }
    open = next; key = selected;
    // The docking selector and report can finish their own CSS transitions
    // after the particles have arrived.
    measureUntil = now + 600;
    wake();
  }

  new MutationObserver(change).observe(browser, { attributes: true, attributeFilter: ['class'] });
  new MutationObserver(wake).observe(document.documentElement, { attributes: true, attributeFilter: ['data-cabinet-theme'] });
  const sizes = new ResizeObserver(wake);
  [bay, stage, panel, viewport, footer].forEach(el => sizes.observe(el));
  new IntersectionObserver(entries => { inView = entries[0].isIntersecting; wake(); }).observe(bay);
  bay.addEventListener('scroll', wake, { capture: true, passive: true });
  document.addEventListener('machine:projectchange', change);
  document.addEventListener('machine:sectionchange', wake);
  document.addEventListener('visibilitychange', wake);
  motion.addEventListener('change', wake);
  wake();
}
