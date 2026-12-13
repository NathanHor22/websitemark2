// Side elevations of one cable lift. Coordinates run from the outside of
// each bay towards the chassis. Mirror the right bay, never the lighting axis.
const tau = Math.PI * 2;
const steel = ['#1a1917', '#67635b', '#a8a294', '#585651', '#292825', '#10100f'];
const brass = ['#321e13', '#9a643a', '#d3a26a', '#875430', '#462719', '#211914'];
const iron = ['#0d0d0c', '#35332f', '#54524c', '#363532', '#21201e', '#100f0f'];
const edge = '#11110f';

function tools(c) {
  function shade(x, y, w, h, colors, across = false) {
    const g = c.createLinearGradient(x, y, x + (across ? w : 0), y + (across ? 0 : h));
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function rect(x, y, w, h, fill) {
    c.fillStyle = fill;
    c.fillRect(x, y, w, h);
  }
  function bar(x, y, w, h, colors = steel, across = true) {
    rect(x, y, w, h, shade(x, y, w, h, colors, across));
  }
  function disc(x, y, r, fill, stroke = edge) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    c.fillStyle = fill;
    c.fill();
    c.lineWidth = 1;
    c.strokeStyle = stroke;
    c.stroke();
  }
  function bolt(x, y, r = 3) {
    disc(x, y + 1, r + 1, '#080806', '#ffffff25');
    disc(x, y, r, shade(x, y - r, 0, r * 2, steel));
    rect(x - r * 0.72, y - 0.6, r * 1.44, 1.3, '#211c17');
  }
  function panel(x, y, w, h, metal = ['#56534c', '#393733', '#302f2b'], cut = 5) {
    const p = new Path2D();
    p.moveTo(x + cut, y);
    p.lineTo(x + w - cut, y);
    p.lineTo(x + w, y + cut);
    p.lineTo(x + w, y + h - cut);
    p.lineTo(x + w - cut, y + h);
    p.lineTo(x + cut, y + h);
    p.lineTo(x, y + h - cut);
    p.lineTo(x, y + cut);
    p.closePath();
    c.save();
    c.translate(0, 5);
    c.fillStyle = '#050504a6';
    c.fill(p);
    c.restore();
    c.fillStyle = shade(x, y, w, h, metal);
    c.fill(p);
    c.strokeStyle = '#0f0f0e';
    c.lineWidth = 2;
    c.stroke(p);
    rect(x + cut, y + 1, w - 2 * cut, 1, '#fff4');
    rect(x + cut, y + h - 3, w - 2 * cut, 2, '#14131180');
    if (w > 34 && h > 22)
      for (const a of [x + 8, x + w - 8]) for (const b of [y + 7, y + h - 8]) bolt(a, b, 2.4);
  }
  function hose(x, y, dx, dy, diameter, colors = iron) {
    c.save();
    c.lineCap = 'round';
    for (const [offset, size, color] of [
      [2, 1.25, '#050504bd'],
      [0, 1, colors[0]],
      [0, 0.79, colors[3]],
      [-0.14, 0.36, colors[1]],
      [-0.23, 0.11, colors[2]],
    ]) {
      c.beginPath();
      c.moveTo(x + offset * diameter * 0.5, y);
      c.bezierCurveTo(
        x + offset * diameter * 0.5,
        y + dy * 0.58,
        x + dx + offset * diameter * 0.5,
        y + dy * 0.32,
        x + dx + offset * diameter * 0.5,
        y + dy,
      );
      c.lineWidth = diameter * size;
      c.strokeStyle = color;
      c.stroke();
    }
    c.restore();
  }
  function grille(x, y, w, h) {
    rect(x - 1, y - 1, w + 2, h + 2, '#ffffff23');
    rect(x, y, w, h, edge);
    for (let j = 2; j < h - 4; j += 7) bar(x + 2, y + j, w - 4, 5, iron, false);
  }
  function stripe(x, y, w, h) {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    rect(x, y, w, h, '#201e19');
    for (let i = -h; i < w; i += 14) {
      c.fillStyle = '#b6884e';
      c.beginPath();
      c.moveTo(x + i, y + h);
      c.lineTo(x + i + h * 0.55, y);
      c.lineTo(x + i + 7 + h * 0.55, y);
      c.lineTo(x + i + 7, y + h);
      c.fill();
    }
    c.restore();
  }
  return { c, shade, rect, bar, disc, bolt, panel, hose, grille, stripe };
}

// The discs rotate under stationary bearing caps. Each cutout lets the
// recessed backing plate show through the face of the wheel.
function wheel(t, x, y, r, angle, teeth = 0) {
  const { c, disc, shade, bolt } = t;
  c.save();
  c.translate(x, y);
  disc(0, 4, r + 3, '#090908bb');
  const face = new Path2D();
  if (teeth) {
    for (let i = 0; i < teeth; i++)
      for (const [f, d] of [
        [-0.5, -1.2],
        [-0.32, -1.2],
        [-0.18, 1],
        [0.18, 1],
        [0.32, -1.2],
      ]) {
        const a = angle + ((i + f) * tau) / teeth;
        const radius = r + (d * 2 * r) / teeth;
        face.lineTo(Math.cos(a) * radius, Math.sin(a) * radius);
      }
    face.closePath();
  } else {
    disc(0, 0, r + 1, shade(0, -r, 0, 2 * r, steel));
    disc(0, 0, r - 2, edge);
    face.arc(0, 0, r - 4, 0, tau);
  }
  const holes = teeth === 12 ? 4 : 6;
  for (let i = 0; i < holes; i++) {
    const a = angle + (i * tau) / holes,
      X = Math.cos(a) * r * 0.61,
      Y = Math.sin(a) * r * 0.61;
    face.moveTo(X + r * 0.155, Y);
    face.arc(X, Y, r * 0.155, 0, tau);
  }
  c.fillStyle = shade(
    0,
    -r,
    0,
    r * 2,
    teeth ? ['#aaa393', '#655f55', '#37352f'] : ['#78756c', '#45433e', '#292824'],
  );
  c.fill(face, 'evenodd');
  c.strokeStyle = '#191815';
  c.stroke(face);
  c.beginPath();
  c.arc(0, 0, r * 0.8, 0, tau);
  c.strokeStyle = '#f8e6bd40';
  c.stroke();
  disc(0, 0, r * 0.37, shade(0, -r * 0.4, 0, r * 0.8, brass));
  disc(0, 0, r * 0.26, shade(0, -r * 0.24, 0, r * 0.48, iron));
  bolt(0, 0, Math.max(2, r * 0.13));
  c.restore();
}

function serviceWall(t, w, h) {
  const { rect, bar, panel, grille, hose, bolt } = t;
  rect(0, 0, w, h, '#151513');
  for (let x = w - 146; x > -162; x -= 156) {
    for (let y = -56; y < h; y += 233) {
      panel(x, y, 152, 229, ['#383733', '#23221f']);
      grille(x + 14, y + 21, 124, 67);
      grille(x + 14, y + 114, 124, 94);
    }
    for (let i = 0; i < 3; i++) {
      const X = x + 12 + i * 22;
      bar(X, 0, 19, h, i === 1 ? brass : iron);
      for (let y = 63 + i * 6; y < h; y += 222) bar(X - 3, y, 25, 24, steel);
    }
    for (let y = 92 + (Math.round((w - x) / 156) % 2) * 76; y < h; y += 250) {
      panel(x - 4, y, 156, 32);
      if (w - x > 255 !== y % 500 < 250) {
        const length = 162;
        for (let i = 0; i < 4; i++) {
          const X = x + 82 + i * 10;
          hose(X, y + 12, -28, length, 9, i === 2 ? brass : iron);
          bar(X - 33, y + length + 3, 10, 19, steel);
        }
        panel(x + 40, y + length + 16, 71, 23);
      } else {
        t.c.save();
        t.c.translate(x + 113, y + 16);
        t.c.rotate(0.38);
        bar(-16, 0, 32, 248, iron);
        bar(-9, 0, 18, 248, steel);
        for (let j = 16; j < 241; j += 38) bolt(0, j, 4);
        t.c.restore();
      }
      bar(x + 75, y + 8, 48, 16, iron, false);
      bolt(x + 81, y + 16);
    }
  }
  rect(0, 0, w, h, '#07060482');
}

function geometry(w, h, left) {
  const bay = Math.max(90, Math.min(314, w - 82, h * 0.37));
  const x = bay * 0.49,
    r = Math.min(bay * (left ? 0.275 : 0.192), h * 0.072);
  const top = r + Math.min(15, h * 0.014),
    drum = h * 0.42,
    gear = r * 1.14;
  const from = top + r + 50,
    mass = Math.min(h * 0.24, bay * 1.07);
  return { w, h, bay, x, r, top, drum, gear, from, mass, travel: h - from - mass - 89 };
}

function paintBay(t, g, left) {
  const { w, h, bay: b, x, r, top, drum, gear, from, mass, travel } = g;
  const { c, rect, bar, bolt, panel, grille, hose, stripe, shade } = t;
  serviceWall(t, w, h);
  if (w < 172) return;
  c.translate(w - 82 - b, 0);
  // The inner rails sit on this spine. Conduit loops terminate under
  // flanged couplers, clear of the moving weight and its guide channels.
  bar(b - 3, 0, 89, h, iron);
  for (let y = 28; y < h; y += 142) {
    bar(b - 8, y, 98, 19, iron, false);
    bolt(b + 5, y + 9);
  }
  panel(1, 18, b - 2, h - 36, ['#44423d', '#242320', '#36352f']);
  rect(10, 32, b - 20, h - 64, '#100f0e');
  for (let y = 35; y < h - 55; y += 8) rect(11, y, b - 22, 2, '#22211f');
  for (const a of [8, b - 19]) {
    bar(a, 26, 11, h - 52, steel);
    for (let y = 49; y < h - 29; y += 93) bolt(a + 5, y, 2);
  }
  const pipe = b - 31;
  bar(pipe, 20, 8, h - 40, brass);
  for (let y = 60; y < h - 20; y += 89) bar(pipe - 2, y, 12, 12, iron);
  if (left) {
    // Motor case and junction block below the reduction gears.
    const base = drum + gear * 2.19;
    panel(16, drum - gear - 23, b - 32, gear * 3.25 + 39, ['#575149', '#332f29', '#45413c']);
    bar(x - 15, base - gear, 30, gear + 35, steel);
    const end = h - 66,
      motorH = (end - base) * 0.55;
    panel(15, base, b - 30, motorH);
    grille(28, base + 19, b - 56, motorH - 37);
    bar(35, base + 8, b - 70, 12, steel, false);
    for (let i = 0; i < 4; i++) {
      const X = b * 0.24 + i * b * 0.14;
      hose(
        X,
        base + motorH - 7,
        b * 0.12,
        end - base - motorH - 12,
        Math.min(16, b * 0.085),
        i === 2 ? brass : iron,
      );
      bar(X - 7, base + motorH - 19, 14, 21, steel);
      bar(X + b * 0.12 - 7, end - 28, 14, 18, brass);
    }
    panel(13, end - 17, b - 26, 40);
    stripe(30, end - 6, b - 60, 10);
    // Brake mounts bridge both cheeks of the gearbox.
    for (const a of [12, b - 38]) panel(a, drum - 27, 26, 54);
    // Recessed travel dial above the reduction box.
    const gauge = dial(g);
    if (gauge.radius > 16) {
      const { cx, cy, radius } = gauge;
      panel(cx - radius - 6, cy - radius - 6, radius * 2 + 12, radius * 2 + 12);
      t.disc(cx, cy, radius, shade(cx, cy - radius, 0, radius * 2, steel));
      t.disc(cx, cy, radius - 4, '#bdb49c');
      for (let tick = 0; tick <= 20; tick++) {
        c.save();
        c.translate(cx, cy);
        c.rotate((tick / 20 - 0.5) * 4.5);
        rect(
          -0.8,
          5 - radius,
          1.6,
          tick % 5 === 0 ? radius * 0.22 : radius * 0.1,
          tick >= 18 ? '#904322' : edge,
        );
        c.restore();
      }
    }
    // Cable keeper and shaft liner.
    panel(x - r - 12, top + r + 11, 24, 19);
    bar(x - r - 10, top + r + 11, 20, 19, brass);
  } else {
    // Cross-bracing behind the load, mounted to the two guide channels.
    const span = b * 0.59;
    const count = Math.max(3, Math.round((h - top - 80) / (b * 0.67)));
    const step = (h - top - 80) / count;
    for (let i = 0; i < count; i++) {
      c.save();
      c.translate(x + ((i % 2 ? 1 : -1) * span) / 2, top + 18 + i * step);
      c.rotate((i % 2 ? 1 : -1) * Math.atan2(span, step));
      bar(-11, 0, 22, Math.hypot(span, step), iron);
      rect(-6, 0, 12, Math.hypot(span, step), '#272522');
      c.restore();
    }
    for (const a of [x - b * 0.316, x + b * 0.316]) {
      bar(a - 7, top + 6, 14, h - top - 42, iron);
      bar(a - 4, top + 6, 8, h - top - 42, steel);
      for (const y of [from - 22, h - 79]) bar(a - 9, y, 18, 23, steel);
    }
    for (let i = 0; i <= 40; i++) {
      rect(11, from + mass / 2 + (travel * i) / 40, i % 4 ? 5 : 9, 1, '#b7ac92');
    }
    for (let i = 0; i < 5; i++) {
      const y = from + mass / 2 + (travel * i) / 4;
      rect(6, y - 5, 17, 10, edge);
      rect(8, y - 2, 13, 4, '#60472d');
    }
    panel(11, h - 66, b - 22, 42);
    grille(30, h - 58, b - 60, 26);
    for (const a of [x - b * 0.15, x + b * 0.15]) {
      bar(a - 6, h - 91, 12, 27, steel);
      for (let j = 0; j < 6; j++) bar(a - 10, h - 91 + j * 4, 20, 4, iron, false);
    }
  }
  // Upper headstock and lower mounting sill continue under the shell.
  const axle = left ? x : x + r;
  panel(0, 0, b + 84, 22);

  bar(0, h - 20, b + 82, 19, iron, false);
  bar(0, h - 21, b + 82, 4, steel, false);
  panel(axle - r - 9, top - r - 9, 2 * r + 18, 2 * r + 18);
  bar(axle, top - r - 7, w, 13, iron, false);
  for (let i = 0; i < 2; i++) bar(axle, top - r - 4 + i * 5, w, 4, steel, false);
  bar(b - 10, top - r - 10, 22, 23, steel);
  bolt(b + 1, top - r);
  // Occlusion under the foreground guide and motor rail.
  rect(b - 12, 0, 52, h, shade(b - 12, 0, 52, h, ['#0000', '#000b'], true));
}

function dial({ bay, x, drum, gear, top, r }) {
  const gap = drum - gear - 23 - (top + r + 12);
  return { cx: x + bay * 0.067, cy: top + r + 12 + gap / 2, radius: Math.min(bay * 0.19, gap / 2 - 10) };
}

// Both instruments share the same simulated cable tension. The return
// side uses a bar graph so the operator can see the peak under the load.
function instrument(t, g, left, tension, flash) {
  const { c, rect } = t;
  const width = Math.min(148, g.bay - 30);
  const y = left ? g.drum + g.gear * 2.19 + 22 : g.h - 61;
  const height = left ? 48 : 29;
  c.save();
  c.translate(g.x, y);
  if (!left) c.scale(-1, 1);
  rect(-width / 2 - 2, -2, width + 4, height + 4, '#666155');
  rect(-width / 2 - 2, -2, width + 4, height + 3, '#14130f');
  rect(-width / 2 + 2, 2, width - 4, height - 4, '#211b13');
  const ink = flash ? '#ff5335' : '#ffb960';
  c.fillStyle = ink;
  c.textAlign = 'center';
  c.shadowColor = flash ? '#ff3c18' : '#fb8b2455';
  c.shadowBlur = 4;
  if (left) {
    c.font = 'bold ' + (width < 85 ? 10 : 12) + 'px monospace';
    c.fillText('TENSION', 0, 15);
    c.font = 'bold ' + (width < 85 ? 18 : 24) + 'px monospace';
    c.fillText(tension + '%', 0, 39);
  } else {
    const count = Math.min(20, Math.floor((width - 10) / 5));
    const pitch = (width - 10) / count;
    for (let i = 0; i < count; i++) {
      const lit = i < Math.round((tension * count) / 100);
      c.shadowBlur = lit ? 3 : 0;
      rect(
        5 - width / 2 + i * pitch,
        6,
        pitch - 2,
        17,
        lit ? (i >= count * 0.82 ? '#fa5630' : ink) : '#433421',
      );
    }
  }
  c.restore();
}

function vent(t, g, age) {
  if (!(age >= 0 && age < 1080)) return;
  const { c } = t;
  const base = g.h - 88;
  c.save();
  c.beginPath();
  c.rect(0, 0, g.bay, base + 17);
  c.clip();
  // Twin plumes fan out from the buffers and curl back up the shaft.
  for (const side of [-1, 1])
    for (let i = 0; i < 23; i++) {
      const u = (age - (i % 8) * 17) / (690 + (i % 6) * 55);
      if (u <= 0 || u >= 1) continue;
      const drift = 1 - Math.exp(-7 * u);
      const seed = i * 2.39 + side * 4.7;
      const x =
        g.x +
        side *
          g.bay *
          (0.14 +
            drift * (0.14 + 0.12 * Math.sin(seed)) +
            0.12 * Math.sin(seed * 0.63 + u * 6) * Math.sqrt(u));
      const y =
        base + 4 - drift * (9 + 9 * Math.cos(seed)) - u * (58 + 106 * (0.5 + 0.5 * Math.sin(seed * 3.8)));
      const radius =
        Math.min(37, g.bay * 0.23) * (0.11 + 1.12 * Math.sqrt(u)) * (0.9 + 0.28 * Math.cos(seed));
      const plume = c.createRadialGradient(x, y, 0, x, y, radius);
      plume.addColorStop(0, '#e2dacb');
      plume.addColorStop(0.5, '#bfb9ae9c');
      plume.addColorStop(1, '#bfb9ae00');
      c.globalAlpha = 0.38 * (1 - u) ** 1.45;
      t.rect(x - radius, y - radius, radius * 2, radius * 2, plume);
    }
  c.restore();
}

function drawGears(t, g, motor, idle) {
  const { x, drum, gear, r, travel } = g;
  const { bar, bolt } = t;
  const payout = -travel * (1 - motor.carriage);
  // Matching tooth pitches, with the pinion offset half a tooth.
  const angle = idle - payout / r;
  const pinion = gear / 2;
  wheel(t, x, drum + gear + pinion, pinion, Math.PI / 2 + Math.PI / 12 - 2 * angle, 12);
  wheel(t, x, drum, gear, angle, 24);
  const bite = motor.locked ? 0 : 7;
  for (const a of [x - gear - 9 - bite, x + gear - 5 + bite]) {
    bar(a, drum - 20, 14, 40, brass);
    bolt(a + 7, drum, 3);
  }
}

function drawLift(t, g, left, motor, fault, idle) {
  const { bay: b, x, r, top, drum, gear, from, mass, travel } = g;
  const { bar, rect, panel, bolt, stripe } = t;
  const position = Math.min(1, Math.max(0, motor.carriage));
  const distance = travel * (1 - position);
  const payout = left ? -distance : distance;
  const y = from + distance + (motor.impact?.compression ?? 0) * 11;
  const ropeX = x - r;
  const loadX = left ? ropeX : x;
  // The right sheave is offset to put its vertical tangent over the load.
  const axle = left ? x : x + r;
  const tint = fault || motor.impact?.flash || motor.locked ? '#ef5634' : '#ffc166';
  const stop = left ? drum : y;
  for (let i = -1; i <= 1; i += 2) {
    bar(loadX + i * 3 - 2, top, 5, stop - top + 5, steel);
    for (let k = top + (((payout % 24) + 24) % 24); k < stop; k += 24)
      rect(loadX + i * 3 - 2, k, 5, 2, '#151310bf');
  }
  wheel(t, axle, top, r, -payout / r);
  if (left) {
    const { cx, cy, radius } = dial(g);
    if (radius > 16) {
      t.c.save();
      t.c.translate(cx, cy);
      t.c.rotate((position - 0.5) * 4.5);
      rect(-1, -radius * 0.72, 2, radius * 0.92, '#8e351c');
      bolt(0, 0, 3);
      t.c.restore();
    }
    drawGears(t, g, motor, idle);
  } else {
    for (const dir of [-1, 1]) {
      t.c.save();
      t.c.translate(x, y - 23);
      t.c.rotate(-dir * Math.atan2(b * 0.21, 25));
      bar(-5, 0, 10, Math.hypot(b * 0.21, 25), steel);
      t.c.restore();
    }
    bar(x - 9, y - 31, 18, 17, brass);
    panel(x - b * 0.32, y, b * 0.64, mass, ['#80796b', '#48443c', '#35332d']);
    const width = b * 0.5;
    for (let i = 0; i < 7; i++) {
      const step = (mass - 56) / 7;
      const Y = y + 24 + i * step;
      bar(x - width / 2, Y, width, step - 1, ['#68665e', '#43413d', '#353330', '#252421'], false);
      for (const a of [-1, 1]) rect(x + a * width * 0.36 - 3, Y + step * 0.32, 6, step * 0.37, edge);
    }
    for (const a of [-1, 1]) {
      const X = x + a * b * 0.31;
      bar(X - 6, y + 9, 12, mass - 18, iron);
      for (const Y of [y + 13, y + mass - 31]) bar(X - 9, Y, 18, 18, brass);
    }
    stripe(x - width / 2, y + mass - 25, width, 12);
    rect(8, y + mass / 2 - 2, 13, 4, tint);
  }
  // Bearing bridge hides the cable entry, while the rim remains visible.
  bar(axle - 9, top - 8, b - axle + 12, 16, iron, false);
  bolt(axle, top, 5);
  rect(b - 20, top - 3, 13, 5, tint);
}

// Keep the surface grain identical across frames and between both bays.
function brushedFinish() {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 128;
  const ctx = tile.getContext('2d');
  let seed = 7654;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let n = 0; n < 4600; n++) {
    ctx.fillStyle = random() > 0.55 ? '#f8ebc810' : '#06050426';
    ctx.fillRect(Math.floor(random() * 128), Math.floor(random() * 128), n % 14 ? 1 : 7, 1);
  }
  return tile;
}

export function createLiftScene(wake, resize) {
  const grain = brushedFinish();
  const boot = document.querySelector('.cold-start');
  const root = document.documentElement;
  const anchor = document.querySelector('[data-machine-environment]');
  const zones = [true, false].map((left) => {
    const canvas = document.createElement('canvas');
    canvas.className = 'lift-bay';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText =
      'position:fixed;z-index:0;top:0;pointer-events:none;' + (left ? 'left' : 'right') + ':0';
    anchor.before(canvas);
    return { left, canvas, front: tools(canvas.getContext('2d')), back: document.createElement('canvas') };
  });
  const observer = new MutationObserver(resize);
  observer.observe(root, { attributes: true, attributeFilter: ['data-cabinet-theme'] });
  document.addEventListener('machine:ready', wake);
  let previous,
    lastTime,
    idle = 0,
    tension = 32;
  const visible = () => zones.some((zone) => zone.g?.w >= 172);
  return {
    resize(bounds) {
      const height = innerHeight;
      const scale = Math.min(devicePixelRatio || 1, 1.5);
      for (const zone of zones) {
        const { left, canvas, back } = zone;
        const width = Math.round(left ? bounds.left : innerWidth - bounds.right);
        if (width < 1) continue;
        zone.g = geometry(width, height, left);
        canvas.width = back.width = Math.ceil(width * scale);
        canvas.height = back.height = Math.ceil(height * scale);
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        canvas.style.filter = root.dataset.cabinetTheme === 'dark' ? 'brightness(.63)' : 'none';
        zone.grain = zone.front.c.createPattern(grain, 'repeat');
        const ctx = back.getContext('2d');
        zone.front.c.setTransform(left ? scale : -scale, 0, 0, scale, left ? 0 : canvas.width, 0);
        ctx.setTransform(zone.front.c.getTransform());
        paintBay(tools(ctx), zone.g, left);
      }
      previous = null;
    },
    visible,
    draw(motor, now, reduced) {
      const fault = boot?.dataset.drive === 'error';
      const animate = visible() && !reduced && !fault;
      const dt = Math.max(0, Math.min(60, now - (lastTime ?? now)));
      lastTime = now;
      const spinning = animate && !motor.locked;
      if (spinning) idle = (idle + (dt * tau) / 31000) % tau;
      const impact = motor.impact;
      const flash = !!impact?.flash;
      const peak = impact?.age >= 0 ? 70 * Math.exp(-impact.age / 220) : 0;
      const load = 32 + 11 * motor.carriage + Math.min(43, motor.speed * 19);
      const target = Math.min(100, impact?.falling ? 12 : load + peak);
      tension = reduced || peak > 52 ? target : tension + (target - tension) * (1 - Math.exp(-dt / 105));
      const reading = Math.round(tension);
      const key = [motor.carriage, motor.locked, fault, reading, impact?.age].join('/');
      const idleOnly = previous === key;
      const initial = previous == null;
      previous = key;
      for (const { front, back, g, left, grain } of zones) {
        if (!g || (idleOnly && (!left || !spinning))) continue;
        const c = front.c;
        c.save();
        c.translate(g.w - 82 - g.bay, 0);
        if (!initial) {
          c.beginPath();
          if (idleOnly) c.rect(0, g.drum - g.gear - 10, g.bay, 3 * g.gear + 22);
          else c.rect(0, 0, g.bay, g.h);
          c.clip();
        }
        c.save();
        c.resetTransform();
        c.drawImage(back, 0, 0);
        c.restore();
        if (g.w >= 172) {
          if (idleOnly) drawGears(front, g, motor, idle);
          else drawLift(front, g, left, motor, fault, idle);
          front.rect(0, 0, g.bay, g.h, grain);
          if (!idleOnly) instrument(front, g, left, reading, flash || fault);
          if (!left) vent(front, g, impact?.age);
        }
        c.restore();
      }
      return spinning || (animate && Math.abs(tension - target) > 0.1);
    },
    dispose() {
      observer.disconnect();
      document.removeEventListener('machine:ready', wake);
      for (const zone of zones) zone.canvas.remove();
    },
  };
}
