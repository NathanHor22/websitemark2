const unit = 56;
const holeOffsets = [8, 28, 48];

function mountingEar(context, y, fastener) {
  context.fillStyle = '#242423';
  context.fillRect(0, y - 8, 30, 37);
  context.fillStyle = '#54534f';
  context.fillRect(0, y - 9, 29, 35);
  context.fillStyle = '#807e77';
  context.fillRect(0, y - 9, 29, 1);
  for (const screwY of [y, y + 20]) {
    // The elongated slot remains visible at the sides of its captive screw.
    context.fillStyle = '#242423';
    context.fillRect(13, screwY - 3, 13, 6);
    if (fastener.complete && fastener.naturalWidth) {
      context.drawImage(fastener, 7, screwY - 7, 26, 43);
      continue;
    }
    context.fillStyle = '#a09e96';
    context.beginPath();
    context.arc(20, screwY, 4, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#3e3d3a';
    context.beginPath();
    context.moveTo(18, screwY + 1.5);
    context.lineTo(22, screwY - 1.5);
    context.stroke();
  }
}

function serviceLead(context, y, reach) {
  const nextJack = y + 2 * unit;
  context.beginPath();
  context.moveTo(17, y);
  context.bezierCurveTo(reach, y, reach, nextJack, 17, nextJack);
  context.strokeStyle = '#161615';
  context.lineWidth = 6;
  context.stroke();
  context.strokeStyle = '#807e77';
  context.lineWidth = 1.25;
  context.stroke();

  for (const socketY of [y, nextJack]) {
    context.fillStyle = '#494845';
    context.fillRect(0, socketY - 8, 9, 16);
    context.fillStyle = '#b0ada4';
    context.fillRect(7, socketY - 6, 6, 12);
    context.fillStyle = '#242423';
    context.fillRect(13, socketY - 4, 10, 8);
  }
}

function upright(context, edgeX, side, gutter, top, bottom, fastener) {
  if (gutter < 34) return;
  const height = bottom - top;
  context.save();
  context.translate(Math.round(edgeX), top);
  context.scale(side, 1);
  context.beginPath();
  context.rect(0, 0, gutter, height);
  context.clip();

  // From the face of the chassis out: shadow gap, punched web, folded return.
  context.fillStyle = '#1e1d1c';
  context.fillRect(0, 0, 34, height);
  context.fillStyle = '#3e3d3a';
  context.fillRect(8, 0, 23, height);
  context.fillStyle = '#615f5b';
  context.fillRect(8, 0, 2, height);
  context.fillStyle = '#706e69';
  context.fillRect(30, 0, 1, height);

  const units = Math.floor((height - 14) / unit);
  const start = Math.round((height - units * unit) / 2);
  for (let row = 0; row < units; row++) {
    for (const offset of holeOffsets) {
      const y = start + row * unit + offset;
      context.fillStyle = '#1e1d1c';
      context.fillRect(17, y - 3, 7, 7);
      context.fillStyle = '#615f5b';
      context.fillRect(17, y + 4, 7, 1);
    }
  }

  if (units > 1) {
    mountingEar(context, start + holeOffsets[0], fastener);
    mountingEar(context, start + (units - 1) * unit + holeOffsets[1], fastener);
  }
  if (side < 0 && units >= 6 && gutter >= 51) {
    const jackRow = Math.floor((units - 2) / 2);
    serviceLead(context, start + jackRow * unit + holeOffsets[1], Math.min(76, gutter - 4));
  }
  context.restore();
}

export function initMachineScene() {
  const canvas = document.querySelector('[data-machine-environment]');
  const shell = document.querySelector('.machine-shell');
  if (!canvas || !shell) return () => {};

  let context;
  try {
    context = canvas.getContext('2d', { alpha: true });
  } catch {
    canvas.hidden = true;
    return () => {};
  }
  if (!context) {
    canvas.hidden = true;
    return () => {};
  }

  let pendingDraw = 0;
  let disposed = false;
  const fastener = new Image();

  const pixelRatio = () => Math.min(window.devicePixelRatio || 1, 1.5);

  const draw = () => {
    pendingDraw = 0;
    if (disposed) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const visible = width > 900;
    canvas.hidden = !visible;
    if (!visible) return;

    const ratio = pixelRatio();
    const backingWidth = Math.round(width * ratio);
    const backingHeight = Math.round(height * ratio);
    if (canvas.width !== backingWidth || canvas.height !== backingHeight) {
      canvas.width = backingWidth;
      canvas.height = backingHeight;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);

    const bounds = shell.getBoundingClientRect();
    const top = Math.max(0, Math.round(bounds.top) - 5);
    const bottom = Math.min(height, Math.round(bounds.bottom) + 5);
    upright(context, bounds.left, -1, bounds.left, top, bottom, fastener);
    upright(context, bounds.right, 1, width - bounds.right, top, bottom, fastener);
  };

  const scheduleDraw = () => {
    if (!pendingDraw && !disposed) pendingDraw = window.requestAnimationFrame(draw);
  };

  window.addEventListener('resize', scheduleDraw);
  fastener.addEventListener('load', scheduleDraw, { once: true });
  fastener.src = new URL('../img/material/oxidized-screw.webp', import.meta.url).href;
  draw();

  return () => {
    disposed = true;
    fastener.removeEventListener('load', scheduleDraw);
    window.cancelAnimationFrame(pendingDraw);
    window.removeEventListener('resize', scheduleDraw);
    context.clearRect(0, 0, canvas.width, canvas.height);
  };
}
