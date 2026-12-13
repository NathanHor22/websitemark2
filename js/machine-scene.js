import { homeStroke } from './lift-motion.js';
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

// The two tie rods run into the top and bottom mounting ears. Each gland
// overlaps the chrome plunger so there is no daylight between components.
function lamp(ctx, x, y, width, height, color, intensity) {
  ctx.save();
  ctx.fillStyle = '#100f0f';
  ctx.fillRect(x-2, y-2, width+4, height+4);
  ctx.globalAlpha = .14 + .86 * intensity;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10 * intensity;
  ctx.fillStyle = color;
  ctx.fillRect(x,y,width,height);
  ctx.fillStyle = '#fff9';
  ctx.fillRect(x+1,y,width-2,1);
  ctx.restore();
}

function actuator(ctx, height, side, fastener, motor) {
  const steel = ['#141311','#565450','#b5afa1','#777268','#393733','#161513'];
  const chrome = ['#221f1c','#857e71','#e1dccf','#99968e','#494641','#262421'];
  const bronze = ['#392519','#86532f','#d8a865','#a17143','#583920','#211d19'];
  const graphite = ['#11100f','#363431','#544f49','#373530','#1e1c19','#11100f'];
  function bar(x,y,w,h,colors) {
    const g = ctx.createLinearGradient(x,0,x+w,0);
    colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
    ctx.fillStyle = g;
    ctx.fillRect(x,y,w,h);
    ctx.fillStyle = '#fff2';
    ctx.fillRect(x,y,w,1);
    ctx.fillStyle = '#0009';
    ctx.fillRect(x,y+h-2,w,2);
  }
  bar(34,2,41,height-4,graphite);
  for (const x of [35,68]) bar(x,8,6,height-16,steel);
  bar(46,12,17,height-24,chrome);
  const head = Math.round(height * (.31 + .064 * motor.stroke));
  const span = height - head * 2;
  bar(39,head,31,span,graphite);
  const folds = Math.round(.38 * height / 7);
  const pitch = span / folds;
  for (let i = 1; i < folds; i++) bar(40,head + i* pitch,29,pitch*.76,graphite);
  for (const flipped of [false,true]) {
    ctx.save();
    if (flipped) { ctx.translate(0,height); ctx.scale(1,-1); }
    bar(31,4,47,45,steel);
    bar(35,47,39,9,graphite);
    bar(40,56,29,7,bronze);
    lamp(ctx,45,37,19,4,motor.locked ? '#ff4024' : '#ffb045',motor.active ? 1 : .52);
    if (fastener.naturalWidth) ctx.drawImage(fastener,36,14,36,58);
    for (let i=0; i<6; i++) bar(42,63+i*5,25,5,graphite);
    bar(41,head-20,27,12,steel);
    bar(37,head-9,35,7,bronze);
    bar(34,head-2,41,17,steel);
    bar(39,head+15,31,4,bronze);
    for (const x of [36,68]) bar(x,head,5,13,graphite);
    ctx.restore();
  }
  if (side < 0) {
    const y = Math.round(height/2 + (motor.carriage - .5) * (span - 108));
    bar(36,y-33,37,66,steel);
    bar(40,y-26,29,52,graphite);
    for(let i=-2; i<=2; i++) lamp(ctx,47,y+i*9-2,15,4,'#ff9e2d', i <= motor.stroke * 4 - 2 ? 1 : .12);
  }
}

function upright(context, edgeX, side, gutter, top, bottom, fastener, motor) {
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

  for (let i = 1; i < units - 1; i++) {
    const distance = Math.abs(i - 1 - motor.carriage * (units - 3));
    const intensity = Math.max(.04, 1 - distance / 2);
    for (const offset of holeOffsets) {
      lamp(context,17,start+i*unit+offset-2,7,4,motor.locked ? '#ff493a' : '#ffb240', intensity);
    }
  }
  if (units > 1) {
    mountingEar(context, start + holeOffsets[0], fastener);
    mountingEar(context, start + (units - 1) * unit + holeOffsets[1], fastener);
  }
  if (gutter >= 80 && height >= 400) actuator(context, height, side, fastener, motor);
  if (side < 0 && units >= 6 && gutter >= 51) {
    const jackRow = Math.floor((units - 2) / 2);
    serviceLead(context, start + jackRow * unit + holeOffsets[1], Math.min(103, gutter - 5));
  }
  context.restore();
}

export function initMachineScene() {
  const canvas = document.querySelector('[data-machine-environment]');
  const shell = document.querySelector('.machine-shell');
  if (!canvas || !shell) return () => {};

  // Only the two gutters move. Keep the cabinet-sized area out of the
  // backing buffers, especially at high pixel densities.
  const right = canvas.cloneNode(false);
  right.removeAttribute('data-machine-environment');
  const rails = [canvas, right].map((surface, index) => ({
    surface, side: index ? 1 : -1, context: surface.getContext('2d')
  }));
  if (rails.some(rail => !rail.context)) return () => {};
  canvas.after(right);
  let layout;
  function measureRails() {
    const bounds = shell.getBoundingClientRect();
    const height = window.innerHeight;
    const top = Math.max(0, Math.round(bounds.top) - 5);
    const bottom = Math.min(height, Math.round(bounds.bottom) + 5);
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    for (const rail of rails) {
      const { surface, side, context } = rail;
      const edge = Math.round(side < 0 ? bounds.left : bounds.right);
      const gutter = side < 0 ? edge : window.innerWidth - edge;
      rail.width = Math.max(0, Math.min(112, gutter));
      surface.hidden = gutter < 34;
      surface.width = Math.ceil(rail.width * ratio);
      surface.height = Math.ceil(height * ratio);
      surface.style.width = rail.width + 'px';
      surface.style.left = (side < 0 ? edge - rail.width : edge) + 'px';
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    layout = { height, top, bottom };
    lift?.resize(bounds);
  }

  let pendingDraw = 0;
  let disposed = false;
  const wide = matchMedia('(min-width: 901px) and (min-height: 480px)');
  let lift, loadingLift = false;
  const fastener = new Image();

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const door = document.querySelector('[data-blast-door]');
  const boot = document.querySelector('.cold-start');
  let testStart, drop;
  // A second press of the selected Home key also exercises the buffers.
  function requestDrop(event) {
    const id = event.type === 'click'
      ? event.target.closest?.('[data-section-target]')?.dataset.sectionTarget
      : event.detail.id;
    if (!id) return;
    if (id !== 'hero') { drop = null; return; }
    if (!drop && !reduced.matches && lift?.visible()) {
      drop = { start: performance.now(), sample: homeStroke(carriage) };
      scheduleDraw();
    }
  }
  const progress = () => Number(document.documentElement.style.getPropertyValue('--screen-progress')) || 0;
  let carriage = progress(), driveStart, previous = 0, stroke = 0;
  function sample(now) {
    const driving = document.body.classList.contains('drive-active');
    const switching = document.body.classList.contains('is-switching-section');
    if (!driving) driveStart = undefined;
    else driveStart ??= now - 1350 * Math.acos(1 - 2 * Math.max(0, Math.min(1, carriage))) / (2 * Math.PI);
    const cycle = driving ? (now - driveStart) / 1350 : 0;
    const wave = .5 - .5 * Math.cos(cycle * 2 * Math.PI);
    const latch = switching ? Number(getComputedStyle(door).getPropertyValue('--door-cycle')) : 0;
    const position = progress();
    // Brief travel test while the terminal is busy. Never replay it after Skip.
    const testing = boot?.open && boot.dataset.drive === 'busy' && !reduced.matches;
    if (testing) testStart ??= now;
    const testPhase = testing ? Math.min(1,(now-testStart)/1800) : 0;
    const testTravel = Math.sin(testPhase*Math.PI)*.13*(position>.5 ? -1 : 1);
    const target = driving && !reduced.matches ? wave : position + testTravel;
    if (driving || reduced.matches || !lift?.visible()) drop = null;
    const impact = drop?.sample(now - drop.start);
    if (impact?.done) drop = null;
    const dt = Math.max(0, Math.min(60, now - previous));
    const blend = reduced.matches ? 1 : 1 - Math.exp(-dt / 85);
    previous = now;
    const old = carriage;
    carriage = impact?.position ?? carriage + (target - carriage) * blend;
    const speed = dt > 0 ? Math.abs(carriage - old) * 1000 / dt : 0;
    stroke += ((driving ? wave : latch) - stroke) * blend;
    if (reduced.matches) stroke = 0;
    const unsettled = !!drop || Math.abs(target - carriage) > .001 || stroke > .001;
    if (!unsettled) carriage = target;
    if (!reduced.matches && (driving || switching || unsettled || (testing && testPhase < 1))) scheduleDraw();
    return {
      carriage, stroke, impact, speed: unsettled ? speed : 0, locked: latch > .82, active: driving || switching
    };
  }

  let lastFrame = 0, dirty = true, motor;
  const draw = (now = performance.now()) => {
    pendingDraw = 0;
    if (disposed || document.hidden) return;
    if (!reduced.matches && now - lastFrame < 15) return queueFrame();
    lastFrame = now;
    if (!layout) measureRails();
    if (rails.every(rail => rail.surface.hidden)) return;
    const paintRails = dirty;
    dirty = false;
    if (paintRails) motor = sample(now);
    if (lift?.draw(motor, now, reduced.matches)) queueFrame();
    if (!paintRails) return;
    const { height, top, bottom } = layout;
    for (const {context, width, side} of rails) {
      context.clearRect(0, 0, width, height);
      upright(context, side < 0 ? width : 0, side, width, top, bottom, fastener, motor);
    }
  };

  const scheduleDraw = () => { dirty = true; queueFrame(); };
  const queueFrame = () => {
    if (!pendingDraw && !disposed && !document.hidden) pendingDraw = window.requestAnimationFrame(draw);
  };


  const changes = new MutationObserver(scheduleDraw);
  if (boot) changes.observe(boot, { attributes: true, attributeFilter: ['data-drive'] });
  changes.observe(document.body, {attributes:true, attributeFilter:['class']});
  document.addEventListener('click', requestDrop);
  document.addEventListener('machine:navigationstart', requestDrop);
  document.addEventListener('visibilitychange', scheduleDraw);
  document.addEventListener('machine:sectionchange', scheduleDraw);
  reduced.addEventListener('change', scheduleDraw);
  const resize = () => { layout = null; scheduleDraw(); };
  window.addEventListener('resize', resize);
  async function syncLift() {
    if (!wide.matches) {
      lift?.dispose();
      lift = null;
    } else if (!lift && !loadingLift) {
      loadingLift = true;
      try {
        const { createLiftScene } = await import('./machine-gears.js');
        if (!disposed && wide.matches) {
          lift = createLiftScene(scheduleDraw, resize);
          resize();
        }
      } catch {
        // Keep the original rack usable when the optional scene cannot load.
      } finally {
        loadingLift = false;
      }
    }
  }
  wide.addEventListener('change', syncLift);
  syncLift();
  fastener.addEventListener('load', scheduleDraw, { once: true });
  fastener.src = new URL('../img/material/oxidized-screw.webp', import.meta.url).href;
  draw();

  return () => {
    disposed = true;
    wide.removeEventListener('change', syncLift);
    lift?.dispose();
    changes.disconnect();
    reduced.removeEventListener('change', scheduleDraw);
    document.removeEventListener('click', requestDrop);
    document.removeEventListener('machine:navigationstart', requestDrop);
    document.removeEventListener('visibilitychange', scheduleDraw);
    document.removeEventListener('machine:sectionchange', scheduleDraw);
    fastener.removeEventListener('load', scheduleDraw);
    window.cancelAnimationFrame(pendingDraw);
    window.removeEventListener('resize', resize);
    right.remove();
    canvas.width = 0;
  };
}
