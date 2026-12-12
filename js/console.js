import { drawClaw } from './wireframe.js';

function initDrive() {
  const key = document.querySelector('[data-hold]');
  const status = document.querySelector('[data-rack-thermal-state]');
  let releaseTimer, started = 0;
  function setDrive(on) {
    clearTimeout(releaseTimer);
    releaseTimer = null;
    document.body.classList.toggle('drive-active', on);
    key.setAttribute('aria-pressed', String(on));
    status.textContent = on ? 'Cycling' : 'Normal';
  }
  function start() {
    started = performance.now();
    setDrive(true);
  }
  function release() {
    clearTimeout(releaseTimer);
    releaseTimer = setTimeout(() => setDrive(false), Math.max(0, 760 - (performance.now() - started)));
  }
  key.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    key.setPointerCapture(event.pointerId);
    start();
  });
  key.addEventListener('pointerup', release);
  key.addEventListener('lostpointercapture', () => { if (!releaseTimer) setDrive(false); });
  key.addEventListener('pointercancel', () => setDrive(false));
  key.addEventListener('contextmenu', event => event.preventDefault());
  const activation = e => e.key === ' ' || e.key === 'Enter';
  key.addEventListener('keydown', event => {
    if (!activation(event)) return;
    event.preventDefault();
    if (!event.repeat) start();
  });
  key.addEventListener('keyup', event => { if (activation(event)) release(); });
  key.addEventListener('click', event => {
    if (!event.detail && !document.body.classList.contains('drive-active')) { start(); release(); }
  });
  key.addEventListener('blur', () => setDrive(false));
  window.addEventListener('blur', () => setDrive(false));
  document.addEventListener('visibilitychange', () => setDrive(false));
}

function portraitReel(reduced, moving) {
  const button = document.querySelector('.portrait-reel');
  const canvas = button.querySelector('canvas');
  const context = canvas.getContext('2d');
  const original = button.previousElementSibling;
  const sheet = new Image();
  sheet.fetchPriority = 'low';
  sheet.decoding = 'async';
  sheet.src = './img/web/portrait-reel.webp';
  // Source rectangles are fractions of the contact sheet. The speaker's
  // pointing hand crosses the centre seam, and needs a wider aperture.
  const frames = [
    [original, 0, 0, 1, 1, 1, 0],
    [sheet, 0, 0, .5, .497, .97, 0],
    [sheet, .51, 0, .49, .497, .97, 0],
    [sheet, 0, .503, .56, .497, .86, 0],
    [sheet, .589, .503, .411, .497, .96, -.013]
  ];
  let frame = 0, paused = false;
  let timer;
  function paint() {
    const [image, x, y, w, h, scale, offset] = frames[frame];
    // Normalized crop coordinates only give the aspect ratio on square sources.
    const sourceWidth = w * image.naturalWidth;
    const sourceHeight = h * image.naturalHeight;
    const height = canvas.height * scale;
    const width = height * sourceWidth / sourceHeight;
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, x * image.naturalWidth, y * image.naturalHeight,
      sourceWidth, sourceHeight,
      (canvas.width - width) / 2 + offset * canvas.width, canvas.height - height, width, height);
  }
  function schedule() {
    clearTimeout(timer);
    if (!paused && !button.hidden && moving() && !original.hidden) timer = setTimeout(next, 3000);
  }
  function next() {
    frame = (frame + 1) % frames.length;
    paint();
    document.dispatchEvent(new CustomEvent('machine:portrait', { detail: frame }));
    if (!reduced.matches) canvas.animate([
      { opacity: .14, transform: 'translateX(-2%)', clipPath: 'inset(30% 0 28%)' },
      { opacity: .58, transform: 'translateX(1%)', clipPath: 'inset(0)', offset: .22 },
      { opacity: 1, transform: 'none', clipPath: 'inset(0)' }
    ], { duration: 260, easing: 'ease-out' });
    schedule();
  }
  function label() {
    button.setAttribute('aria-label', reduced.matches ? 'Next portrait of Nathan Hor' : paused ? 'Resume portraits' : 'Pause portraits');
    button.title = button.getAttribute('aria-label');
  }
  label();
  reduced.addEventListener('change', label);
  button.addEventListener('click', () => {
    if (reduced.matches) return next();
    paused = !paused;
    button.classList.toggle('is-paused', paused);
    label();
    schedule();
  });
  new MutationObserver(schedule).observe(original, { attributes: true, attributeFilter: ['hidden'] });
  Promise.all([original.decode(), sheet.decode()]).then(() => {
    paint();
    button.hidden = false;
    schedule();
  }).catch(() => { button.hidden = true; });
  return schedule;
}

export function initConsole() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  initKeyTravel(reduced);
  initDrive();
  const claw = document.querySelector('.hero-copy__schematic');
  const canvas = claw.querySelector('canvas');
  const home = document.querySelector('#hero');
  const moving = () => !document.hidden && !reduced.matches && home.classList.contains('is-active')
    && !document.querySelector('.cold-start').open;
  const schedule = portraitReel(reduced, moving);
  let raf, previous = 0, angle = 0, grip = 0;
  function render(now) {
    const elapsed = Math.min(60, now - previous);
    if (moving() && elapsed < 33) {
      raf = requestAnimationFrame(render);
      return;
    }
    previous = now;
    const target = claw.getAttribute('aria-pressed') === 'true' ? 1 : 0;
    const live = moving();
    grip += (target - grip) * (live ? .3 : 1);
    if (live) angle += elapsed * .00084;
    drawClaw(canvas, angle, grip);
    if (live) raf = requestAnimationFrame(render);
  }
  function refresh() {
    cancelAnimationFrame(raf);
    render(performance.now());
    schedule();
  }
  claw.addEventListener('click', () => {
    claw.setAttribute('aria-pressed', String(claw.getAttribute('aria-pressed') !== 'true'));
    refresh();
  });
  reduced.addEventListener('change', refresh);
  for (const event of ['machine:sectionchange', 'machine:ready', 'visibilitychange']) document.addEventListener(event, refresh);
  new MutationObserver(refresh).observe(document.documentElement, { attributes: true, attributeFilter: ['data-cabinet-theme'] });
  refresh();
}

// Keep very short taps visible without deferring the command. Native :active
// continues the stroke when the pointer or space bar stays down.
function initKeyTravel(reduced) {
  const returns = new WeakMap();
  function press(event) {
    if (reduced.matches || event.repeat || event.button > 0) return;
    const key = event.target.closest('.control-key, .panel-command, .rack-rocker, .identity-terminal__membrane button, .photo-console__categories button, .project-reader__tabs button');
    if (!key || key.disabled) return;
    clearTimeout(returns.get(key));
    key.classList.add('key-down');
    returns.set(key, setTimeout(() => key.classList.remove('key-down'), 90));
  }
  document.addEventListener('pointerdown', press, { passive: true });
  document.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') press(event);
  });
}
