import { initDiagnosticSnake } from './js/diagnostic-snake.js';
import { initRackServices } from './js/rack-services.js';
import { initProjectGlobe } from './js/project-globe.js';
import { initRepositoryReader } from './js/repository-reader.js';
import gameReadme from './src/repository-readmes/gamefrontendskills.js';
import hardwareReadme from './src/repository-readmes/hardwareagent.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const qs = (selector, scope = document) => scope.querySelector(selector);
const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const safeStorage = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Storage can be unavailable in privacy modes; the interface still works.
    }
  },
  sessionGet(key) {
    try {
      return window.sessionStorage.getItem(key);
    } catch {
      return null;
    }
  },
  sessionSet(key, value) {
    try {
      window.sessionStorage.setItem(key, value);
    } catch {
      // A repeated boot is harmless when session storage is unavailable.
    }
  }
};

function initBootSequence() {
  const boot = qs('[data-boot-sequence]');
  if (!boot) return;

  const skipControls = qsa('[data-skip-boot]');
  const interfaceElements = qsa('.machine-shell, .control-bank');
  const terminal = qs('[data-boot-terminal]', boot);
  const command = qs('[data-boot-command]', boot);
  const output = qs('[data-boot-output]', boot);
  const result = qs('[data-boot-result]', boot);
  const status = qs('[data-boot-status]', boot);
  const duration = reducedMotion.matches ? 820 : 4950;
  const timers = [];
  const commandText = 'terminal --init --profile portfolio';
  let streamFrame = 0;
  let streamStarted = 0;
  let manualBoost = 0;
  let renderedLines = 0;
  let released = false;
  interfaceElements.forEach(element => { element.inert = true; });

  const after = (callback, delay) => {
    const timer = window.setTimeout(callback, delay);
    timers.push(timer);
    return timer;
  };

  const bootLines = Array.from({ length: 216 }, (_, index) => {
    const sequence = String(index + 1).padStart(4, '0');
    const address = (0x03f8 + index * 16).toString(16).padStart(4, '0');
    const checksum = ((index * 7919 + 65521) % 0xffff).toString(16).padStart(4, '0').toUpperCase();
    const channel = ['isa0', 'video0', 'archive0', 'input0', 'audio0', 'memory0'][index % 6];
    const messages = [
      `${channel}: probing address 0x${address} ........ [OK]`,
      `memory.page/${sequence}: checksum ${checksum} verified`,
      `archive.record/${sequence}: descriptor mounted read-only`,
      `video_memory: indexing frame ${sequence}/0216`,
      `interface: binding channel ${channel} to local bus`,
      `telemetry: packet ${sequence} latency ${(index % 9) + 1}.0ms`,
      `driver/${channel}: interrupt vector ${(index % 12) + 3} assigned`,
      `operator.profile: permission map ${checksum} accepted`
    ];
    if (index === 18) return '$ mount /dev/archive0 /mnt/projects --read-only';
    if (index === 46) return '$ probe --bus isa0 --ports 03f8,02f8';
    if (index === 78) return '$ visual-memory --index ./img --verify';
    if (index === 112) return '$ bind interface/right-control-bank --local';
    if (index === 137) return '$ verify --all --quiet';
    if (index === 170) return '$ link profile/fc-0201 --channel video0';
    if (index === 201) return '$ handoff --target portfolio-interface';
    return messages[index % messages.length];
  });

  const renderStream = now => {
    if (released || !streamStarted) return;
    const target = Math.min(bootLines.length, Math.floor((now - streamStarted) / 11.3) + manualBoost);
    if (target > renderedLines) {
      renderedLines = target;
      output.textContent = bootLines.slice(Math.max(0, renderedLines - 24), renderedLines).join('\n');
      output.scrollTop = output.scrollHeight;
    }
    if (renderedLines < bootLines.length) streamFrame = window.requestAnimationFrame(renderStream);
  };

  const typeCommand = () => {
    let character = 0;
    const typeNext = () => {
      if (released) return;
      character += 1;
      command.textContent = commandText.slice(0, character);
      if (character < commandText.length) after(typeNext, 10 + (character % 5) * 3);
    };
    typeNext();
  };

  const onBootKey = event => {
    if (released || !boot.classList.contains('is-streaming') || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key.length === 1 || event.key === 'Enter') manualBoost = Math.min(bootLines.length, manualBoost + 4);
  };

  const release = (forceFocus = false) => {
    if (released) return;
    released = true;
    timers.forEach(timer => window.clearTimeout(timer));
    window.cancelAnimationFrame(streamFrame);
    document.removeEventListener('keydown', onBootKey);
    const activeElement = document.activeElement;
    const shouldMoveFocus = forceFocus || boot.contains(activeElement) || skipControls.includes(activeElement);
    safeStorage.sessionSet('nh-boot-seen', '1');
    document.body.classList.add('is-booted');
    document.body.classList.remove('is-booting');
    interfaceElements.forEach(element => { element.inert = false; });
    if (shouldMoveFocus) qs('#main-content')?.focus({ preventScroll: true });
    boot.inert = true;
    boot.setAttribute('aria-hidden', 'true');
    document.dispatchEvent(new CustomEvent('machine:bootcomplete'));
    window.setTimeout(() => boot.remove(), reducedMotion.matches ? 0 : 520);
  };

  skipControls.forEach(control => control.addEventListener('click', event => {
    event.preventDefault();
    if (released) qs('#main-content')?.focus({ preventScroll: true });
    else release(true);
  }));

  document.addEventListener('keydown', onBootKey);
  terminal?.setAttribute('aria-hidden', 'false');
  after(() => boot.classList.add('is-powered'), 40);

  if (reducedMotion.matches) {
    command.textContent = commandText;
    output.textContent = 'memory check ................................ [OK]\nproject archive .............................. [OK]\nvisual interface ............................. [OK]';
    result.style.opacity = '1';
    boot.classList.add('is-success');
    if (status) status.textContent = 'Terminal successfully booted';
  } else {
    after(typeCommand, 250);
    after(() => {
      boot.classList.add('is-streaming');
      streamStarted = performance.now();
      streamFrame = window.requestAnimationFrame(renderStream);
    }, 650);
    after(() => {
      renderedLines = bootLines.length;
      output.textContent = bootLines.slice(-24).join('\n');
      boot.classList.remove('is-streaming');
      boot.classList.add('is-success');
      if (status) status.textContent = 'Terminal successfully booted';
    }, 3100);
    after(() => boot.classList.add('is-releasing'), 4600);
  }

  after(release, duration);
}

function initTerminalStrip() {
  const output = qs('[data-clock]');
  const readouts = qs('.terminal-strip__readouts');
  const scan = qs('.terminal-strip__scan');
  const format = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false, timeZone: 'Asia/Kuala_Lumpur'
  });

  const render = () => {
    const time = format.format(new Date());
    output.textContent = time;
    output.dateTime = time;
  };
  render();
  window.setInterval(render, 1000);

  // The register updates under the interlock. Only this strip loses sync.
  document.addEventListener('machine:sectionchange', () => {
    if (!document.body.classList.contains('is-switching-section') || reducedMotion.matches || !readouts.animate) return;
    for (const node of [readouts, scan]) node.getAnimations().forEach(animation => animation.cancel());
    const timing = { duration: 170, easing: 'steps(1, end)' };
    readouts.animate([
      { transform: 'translateX(-2px)', textShadow: '3px 0 #a09e96' },
      { transform: 'translateX(2px)', textShadow: '-2px 0 #807e77', offset: .23 },
      { transform: 'none', textShadow: 'none', offset: .48 },
      { transform: 'translateX(1px)', offset: .64 },
      { transform: 'none', textShadow: 'none' }
    ], timing);
    scan.animate([
      { opacity: .8, transform: 'translateY(-19%)' },
      { opacity: .55, transform: 'translateY(18%)', offset: .36 },
      { opacity: 0, transform: 'translateY(26%)' }
    ], timing);
  });
}

function initRoleReadout() {
  const output = qs('[data-role-readout]');
  const hero = qs('#hero');
  if (!output || !hero) return;

  const roles = [
    'CREATIVE TECHNOLOGIST',
    'AR DEVELOPER',
    'AGENTIC AI BUILDER',
    'FULL-STACK DEVELOPER',
    'PHOTOGRAPHER'
  ];
  let roleIndex = 0;
  let character = 0;
  let deleting = false;
  let timer = 0;
  let homeActive = hero.classList.contains('is-active');

  if (reducedMotion.matches) {
    output.textContent = roles[0];
    return;
  }

  output.textContent = '';

  const canRun = () => homeActive && !document.hidden && document.body.classList.contains('is-booted');

  const schedule = delay => {
    window.clearTimeout(timer);
    if (canRun()) timer = window.setTimeout(step, delay);
  };

  const step = () => {
    if (!canRun()) return;
    const role = roles[roleIndex];

    if (!deleting) {
      character += 1;
      output.textContent = role.slice(0, character);
      if (character >= role.length) {
        deleting = true;
        schedule(1450);
      } else {
        schedule(55);
      }
      return;
    }

    character -= 1;
    output.textContent = role.slice(0, Math.max(0, character));
    if (character <= 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      schedule(220);
    } else {
      schedule(28);
    }
  };

  const resume = () => {
    window.clearTimeout(timer);
    if (canRun()) schedule(character ? 260 : 80);
  };

  document.addEventListener('machine:sectionchange', event => {
    homeActive = event.detail?.id === 'hero';
    resume();
  });
  document.addEventListener('machine:bootcomplete', resume);
  document.addEventListener('visibilitychange', resume);
  resume();
}

function initSectionController() {
  const sections = qsa('.rack-section');
  const controls = qsa('[data-section-target]');
  const currentLabel = qs('[data-current-section]');
  const srStatus = qs('[data-sr-status]');
  const door = qs('[data-blast-door]');
  const root = document.documentElement;
  let currentIndex = -1;
  let pendingIndex = -1;
  let navigationVersion = 0;
  let doorAnimation = null;

  if (!sections.length) return;

  const selectDestination = index => {
    controls.forEach(control => {
      control.classList.toggle('is-requested', control.dataset.sectionTarget === sections[index]?.id);
    });
    root.style.setProperty('--section-index', index);
    root.style.setProperty('--screen-progress', String(index / Math.max(1, sections.length - 1)));
  };

  // Both leaves, the deadbolt and its indicator share this physical position.
  // Retargeting samples the current stroke before cancelling the obsolete path.
  const stopDoor = () => {
    const position = doorAnimation ? Number(window.getComputedStyle(door).getPropertyValue('--door-cycle')) : 0;
    doorAnimation?.cancel();
    doorAnimation = null;
    return position;
  };

  const moveDoor = async (from, to, version) => {
    const hold = from === 1 && to === 0 ? 160 : 0;
    const duration = Math.max(1, Math.abs(to - from) * (to ? 430 : 340)) + hold;
    const easing = to ? 'cubic-bezier(.45,.03,.3,1)' : 'cubic-bezier(.42,0,.25,1)';
    const start = { '--door-cycle': from, easing };
    const keyframes = [start];
    if (hold) keyframes.push({ ...start, offset: hold / duration });
    keyframes.push({ '--door-cycle': to });
    const animation = door.animate(keyframes, { duration, fill: 'both' });
    doorAnimation = animation;
    try {
      await animation.finished;
    } catch {
      return false;
    }
    return version === navigationVersion;
  };

  const finishNavigation = (index, version) => {
    if (version !== navigationVersion) return;
    doorAnimation?.cancel();
    doorAnimation = null;
    pendingIndex = -1;
    document.body.classList.remove('is-switching-section');
    document.dispatchEvent(new CustomEvent('machine:navigationend', {
      detail: { id: sections[index].id }
    }));
  };

  const activate = (index, source = 'navigation') => {
    const next = sections[index];
    if (!next || index === currentIndex) return;
    const previous = sections[currentIndex];
    const focusWasInside = previous?.contains(document.activeElement);
    const nextControl = controls.find(control => control.dataset.sectionTarget === next.id);
    if (focusWasInside) nextControl?.focus({ preventScroll: true });
    currentIndex = index;

    sections.forEach((section, itemIndex) => {
      const selected = itemIndex === index;
      section.classList.toggle('is-active', selected);
      section.classList.toggle('is-before', itemIndex < index);
      section.classList.toggle('is-after', itemIndex > index);
      section.setAttribute('aria-hidden', String(!selected));
      section.inert = !selected;
      section.tabIndex = -1;
    });

    controls.forEach(control => {
      const selected = control.dataset.sectionTarget === next.id;
      control.classList.toggle('is-active', selected);
      if (selected) control.setAttribute('aria-current', 'location');
      else control.removeAttribute('aria-current');
    });

    const code = next.dataset.sectionCode ?? String(index).padStart(2, '0');
    const label = next.dataset.sectionLabel ?? next.id;
    if (currentLabel) currentLabel.textContent = label;
    if (source !== 'initial' && srStatus) srStatus.textContent = label + ' section';

    selectDestination(index);
    document.dispatchEvent(new CustomEvent('machine:sectionchange', {
      detail: { index, id: next.id, label, code }
    }));
  };

  const navigate = async (id, historyMode = 'push') => {
    const target = qs('#' + CSS.escape(id));
    if (!target) return;
    const targetIndex = sections.indexOf(target);
    if (targetIndex < 0) return;
    const href = '#' + id;

    if (historyMode === 'push' && window.location.hash !== href) history.pushState({ section: id }, '', href);
    if (historyMode === 'replace') history.replaceState({ section: id }, '', href);

    if (targetIndex === pendingIndex || (targetIndex === currentIndex && pendingIndex < 0)) return;

    const version = ++navigationVersion;
    const position = stopDoor();
    pendingIndex = targetIndex;
    selectDestination(targetIndex);

    document.dispatchEvent(new CustomEvent('machine:navigationstart', { detail: { id } }));

    if (reducedMotion.matches || typeof door?.animate !== 'function' || typeof CSS.registerProperty !== 'function') {
      activate(targetIndex);
      finishNavigation(targetIndex, version);
      return;
    }

    document.body.classList.add('is-switching-section');

    let openingFrom = position;
    if (targetIndex !== currentIndex) {
      if (position < 1 && !await moveDoor(position, 1, version)) return;
      activate(targetIndex);
      if (version !== navigationVersion) return;
      // Opening starts in the same frame the fully closed animation is released.
      doorAnimation?.cancel();
      openingFrom = 1;
    }
    if (openingFrom && !await moveDoor(openingFrom, 0, version)) return;
    finishNavigation(targetIndex, version);
  };

  controls.forEach(control => {
    control.addEventListener('click', event => {
      event.preventDefault();
      navigate(control.dataset.sectionTarget);
    });
  });

  const controlStrip = qs('.control-bank__keys');
  controlStrip?.addEventListener('keydown', event => {
    const activeControl = event.target.closest('[data-section-target]');
    const activeIndex = controls.indexOf(activeControl);
    if (activeIndex < 0) return;
    let nextIndex = activeIndex;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') nextIndex = (activeIndex + 1) % controls.length;
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nextIndex = (activeIndex - 1 + controls.length) % controls.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = controls.length - 1;
    else return;
    event.preventDefault();
    controls[nextIndex].focus();
    navigate(controls[nextIndex].dataset.sectionTarget);
  });

  const syncFromLocation = () => {
    const id = window.location.hash.slice(1) || 'hero';
    const valid = sections.some(section => section.id === id);
    if (!valid) history.replaceState({ section: 'hero' }, '', '#hero');
    navigate(valid ? id : 'hero', 'none');
  };

  window.addEventListener('popstate', syncFromLocation);
  window.addEventListener('hashchange', syncFromLocation);

  reducedMotion.addEventListener?.('change', event => {
    if (!event.matches || pendingIndex < 0) return;
    const targetIndex = pendingIndex;
    const version = ++navigationVersion;
    activate(targetIndex);
    finishNavigation(targetIndex, version);
  });

  const initialId = window.location.hash.slice(1);
  const initialIndex = sections.findIndex(section => section.id === initialId);
  activate(initialIndex >= 0 ? initialIndex : 0, 'initial');
  if (initialId && initialIndex < 0) history.replaceState({ section: 'hero' }, '', '#hero');
}

const projectRecords = {
  synapze: {
    title: 'Synapze Website Rebuild',
    mode: 'live',
    liveUrl: 'https://www.synapzemy.com/',
    repository: 'https://github.com/NathanHor22/Synapze-testing-site-pre-prod',
    description: "Synapze's public website brings its events and projects together, with location maps and pages designed for answer-engine search."
  },
  jaga: {
    title: 'Jaga',
    mode: 'live',
    liveUrl: 'https://jagacare.vercel.app/',
    repository: 'https://github.com/NathanHor22/codex-hackathon',
    description: "Jaga helps people in Malaysia check suspicious calls and messages in five languages. Built with an ESP32-S3 companion, it placed in the top three at OpenAI Build Week."
  },
  afa: {
    title: 'AFA Tunnel WebAR',
    mode: 'live',
    liveUrl: 'https://afa-tunnel-webarexperience.vercel.app/',
    description: "Visitors can explore the AFA Tunnel in augmented reality using their phone's browser, with no app to install."
  },
  'tomato-riot': {
    title: 'Tomato Riot',
    mode: 'live',
    liveUrl: 'https://ar-hunger-games.vercel.app/',
    repository: 'https://github.com/NathanHor22/AR-hunger-games',
    description: "Scan a room QR code with up to seven friends. Tap a rival in your camera view to throw a tomato, then aim for fresh spots to score before the 90-second round ends."
  },
  'game-frontend-skills': {
    title: 'Game Frontend Skills',
    mode: 'repository',
    repository: 'https://github.com/NathanHor22/gamefrontendskills',
    description: "A skill for Claude Code and Codex that turns game UI research into website interactions. Its Print Room demo lets you pull a two-colour print and save it as a PNG.",
    readme: gameReadme,
    files: [
      ['skills/game-ui-frontend/SKILL.md', 'Guides the agent through researching a game, designing the interface and testing how it behaves.'],
      ['skills/game-ui-frontend/references/art-direction.md', 'Shows how to turn a visitor’s goal into layout, controls and transitions.'],
      ['skills/game-ui-frontend/references/research/title-screens.md', 'Studies how game title screens invite the first input and respond to selection.'],
      ['skills/game-ui-frontend/templates/print-room.html', 'Runs the interactive print workshop, from choosing inks to exporting the finished print.']
    ]
  },
  persephone: {
    title: 'Persephone',
    mode: 'video',
    video: './img/Persephone.mp4',
    autoplay: true,
    poster: './img/employable.png',
    description: "Persephone is a wearable event concierge built with an ESP32-S3, an LVGL touchscreen and Agora audio. The video shows the hardware that placed in the top five in Robotics & Physical AI."
  },
  'spider-man': {
    title: 'Spider Swing',
    mode: 'video',
    video: './img/web/video/spider-man.mp4',
    autoplay: true,
    poster: './img/web/roster/spider-man.webp',
    repository: 'https://github.com/NathanHor22/spiderman-mediapipe-game',
    description: "Make Spider-Man’s web-shooting gesture to catch a building, then release to swing through the city. A webcam tracks your hands as you play."
  },
  'hardware-agent': {
    title: 'Sunday Hardware Agent',
    mode: 'repository',
    repository: 'https://github.com/NathanHor22/hardwareagent',
    description: "Sunday helps plan an electronics build. It looks up board revisions, assigns pins, counts parts and can inspect a still from your workbench camera.",
    readme: hardwareReadme,
    files: [
      ['START-HERE.md', 'Walks through setup, supported boards and examples of projects to try.'],
      ['data/board-profiles.json', 'Lists the header pins and peripheral capabilities of the Raspberry Pi Pico and two ESP32 development boards.'],
      ['scripts/engineering.py', 'Assigns GPIO pins, counts support components and calculates values such as LED resistors.'],
      ['scripts/bench_session.py', 'Tracks workbench sessions, including camera consent and when that consent expires.']
    ]
  }
};

function initProjects() {
  const browser = qs('.project-browser');
  if (!browser) return;

  const stage = qs('.project-index', browser);
  const buttons = qsa('[data-project]', stage);
  const workspace = qs('.project-workspace', browser);
  const bay = qs('.project-bay', browser);
  const back = qs('[data-project-back]', browser);
  const title = qs('[data-project-title]', browser);
  const description = qs('[data-project-description]', browser);
  const address = qs('[data-project-address]', browser);
  const source = qs('[data-project-repository]', browser);
  const frame = qs('[data-project-frame]', browser);
  const policy = document.permissionsPolicy ?? document.featurePolicy;
  const supported = policy?.features?.() ?? [];
  const optional = ['autoplay', 'clipboard-write', 'xr-spatial-tracking'].filter(feature => supported.includes(feature));
  if (optional.length) frame.allow = [frame.allow, ...optional].join('; ');
  const video = qs('[data-project-video]', browser);
  const play = qs('[data-video-toggle]', browser);
  const reload = qs('[data-project-reload]', browser);
  const reader = qs('[data-project-reader]', browser);
  const showRepository = initRepositoryReader(reader);
  const readerTabs = qs('[role="tablist"]', reader);
  const readmePage = qs('#reader-readme', reader);
  const screenBar = back.parentElement;
  const projectHeading = address.parentElement;
  const navigation = qs('.project-navigation', browser);
  const mobile = matchMedia('(max-width: 900px), (max-width: 1024px) and (max-height: 520px) and (pointer: coarse)');
  let selected = null;
  let wantsPlayback = false;
  let projectsActive = qs('#projects').classList.contains('is-active');

  function positionNavigation() {
    const focused = document.activeElement;
    const docked = mobile.matches && !workspace.inert;
    const reading = projectRecords[selected]?.mode === 'repository';
    const backParent = docked ? navigation : screenBar;
    const tabsParent = docked && reading ? navigation : reader;
    const linkParent = docked && !reading ? navigation : projectHeading;
    if (back.parentElement !== backParent) {
      if (docked) navigation.prepend(back);
      else screenBar.append(back);
    }
    if (tabsParent !== readerTabs.parentElement) {
      tabsParent.insertBefore(readerTabs, tabsParent === reader ? readmePage : null);
    }
    if (linkParent !== address.parentElement) linkParent.append(address);
    if (document.activeElement !== focused && (focused === back || focused === address || readerTabs.contains(focused))) {
      focused.focus({ preventScroll: true });
    }
  }
  mobile.addEventListener('change', positionNavigation);

  function linkTo(link, url) {
    link.hidden = !url;
    if (url) link.href = url;
    else link.removeAttribute('href');
  }

  function syncVideoButton() {
    play.textContent = video.paused ? 'Play video' : 'Pause video';
  }

  function syncMedia() {
    const record = projectRecords[selected];
    const visible = !workspace.inert && projectsActive && !document.hidden;
    const url = visible && record?.mode === 'live' ? record.liveUrl : 'about:blank';
    if (frame.getAttribute('src') !== url) frame.src = url;
    if (visible && record?.mode === 'video' && wantsPlayback) {
      video.play().catch(syncVideoButton);
    } else {
      video.pause();
    }
  }

  function openProject(key) {
    const record = projectRecords[key];
    if (!record || (selected === key && !workspace.inert)) return;

    selected = key;
    buttons.forEach(button => {
      const active = button.dataset.project === key;
      button.classList.toggle('is-selected', active);
      button.setAttribute('aria-pressed', String(active));
    });
    const wasClosed = workspace.inert;
    workspace.inert = false;
    back.hidden = false;
    browser.classList.add('is-project-open');
    bay.scrollTop = 0;
    workspace.scrollTop = 0;
    title.textContent = record.title;
    description.textContent = record.description;
    description.hidden = record.mode === 'repository';
    showRepository(record);
    positionNavigation();

    const destination = record.liveUrl || record.repository;
    linkTo(address, destination);
    linkTo(source, record.liveUrl ? record.repository : null);

    const isVideo = record.mode === 'video';
    const isLive = record.mode === 'live';
    frame.hidden = !isLive;
    frame.title = isLive ? record.title + ' preview' : 'Live project';
    reload.hidden = !isLive;
    play.hidden = !isVideo;
    video.hidden = !isVideo;
    video.pause();
    wantsPlayback = isVideo && record.autoplay;
    if (isVideo) {
      video.poster = record.poster || '';
      video.src = record.video;
    } else if (video.hasAttribute('src')) {
      video.removeAttribute('src');
      video.removeAttribute('poster');
      video.load();
    }
    syncMedia();
    if (wasClosed) title.focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent('machine:projectchange', { detail: { key } }));
  }

  initProjectGlobe(stage, openProject);

  function closeProject() {
    if (workspace.inert) return;
    workspace.inert = true;
    browser.classList.remove('is-project-open');
    back.hidden = true;
    positionNavigation();
    bay.scrollTop = 0;
    syncMedia();
    buttons.find(button => button.dataset.project === selected)?.focus({ preventScroll: true });
  }

  back.addEventListener('click', closeProject);
  browser.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !workspace.inert) {
      event.preventDefault();
      closeProject();
    }
  });
  play.addEventListener('click', () => {
    wantsPlayback = video.paused;
    syncMedia();
  });
  video.addEventListener('play', syncVideoButton);
  video.addEventListener('pause', syncVideoButton);
  reload.addEventListener('click', () => {
    frame.src = 'about:blank';
    requestAnimationFrame(syncMedia);
  });
  document.addEventListener('machine:sectionchange', event => {
    projectsActive = event.detail.id === 'projects';
    syncMedia();
  });
  document.addEventListener('visibilitychange', syncMedia);
}

function initFieldArchive() {
  const archive = qs('[data-field-archive]');
  if (!archive) return;

  const directory = qs('[data-field-directory]', archive);
  const stage = qs('[data-field-stage]', archive);
  const records = qsa('[data-field-record]', archive);
  const details = qsa('[data-field-detail]', archive);
  const collection = qs('[data-field-collection]');
  const filedKey = record => 'nh-field-filed:' + record.dataset.fieldRecord;
  const updateCollection = () => {
    let count = 0;
    for (const record of records) {
      if (safeStorage.get(filedKey(record)) === '1') record.classList.add('is-filed');
      if (record.classList.contains('is-filed')) count++;
    }
    collection.textContent = 'Filed ' + count + ' / ' + records.length;
  };
  updateCollection();
  const srStatus = qs('[data-sr-status]');
  let selected = 0;
  let openKey = '';
  let transitionTimer = 0;

  const currentDetail = () => details.find(detail => detail.dataset.fieldDetail === openKey);
  const currentScroller = () => qs('.field-dossier__body', currentDetail());

  const setSelected = (index, moveFocus = false) => {
    selected = (index + records.length) % records.length;
    records.forEach((record, recordIndex) => record.classList.toggle('is-selected', recordIndex === selected));
    if (moveFocus) records[selected].focus();
  };

  const openRecord = index => {
    if (!records[index] || openKey) return;
    window.clearTimeout(transitionTimer);
    setSelected(index);
    const record = records[selected];
    const detail = details.find(item => item.dataset.fieldDetail === record.dataset.fieldRecord);
    if (!detail) return;

    if (!record.classList.contains('is-filed')) {
      record.classList.add('is-filed');
      safeStorage.set(filedKey(record), '1');
      updateCollection();
    }

    openKey = record.dataset.fieldRecord;
    detail.hidden = false;
    stage.inert = false;
    stage.setAttribute('aria-hidden', 'false');
    directory.inert = true;
    records.forEach(item => item.setAttribute('aria-expanded', String(item === record)));
    archive.classList.add('is-changing');

    window.requestAnimationFrame(() => {
      archive.classList.add('is-open');
      transitionTimer = window.setTimeout(() => {
        archive.classList.remove('is-changing');
        if (srStatus) srStatus.textContent = 'Field record ' + (selected + 1) + ' of ' + records.length + ' opened';
        currentScroller()?.focus({ preventScroll: true });
      }, reducedMotion.matches ? 0 : 390);
    });
  };

  const closeRecord = (restoreFocus = true) => {
    if (!openKey) return;
    window.clearTimeout(transitionTimer);
    const detail = currentDetail();
    const record = records[selected];
    detail?.querySelectorAll('video').forEach(video => video.pause());
    stage.inert = true;
    archive.classList.add('is-changing', 'is-closing');
    archive.classList.remove('is-open');

    transitionTimer = window.setTimeout(() => {
      detail.hidden = true;
      openKey = '';
      stage.setAttribute('aria-hidden', 'true');
      directory.inert = false;
      records.forEach(item => item.setAttribute('aria-expanded', 'false'));
      archive.classList.remove('is-changing', 'is-closing');
      if (srStatus) srStatus.textContent = 'Returned to field record directory';
      if (restoreFocus) record.focus({ preventScroll: true });
    }, reducedMotion.matches ? 0 : 360);
  };

  const scrollOpenRecord = direction => {
    const scroller = currentScroller();
    if (!scroller) return;
    scroller.scrollBy({
      top: direction * Math.max(80, scroller.clientHeight * 0.62),
      behavior: reducedMotion.matches ? 'auto' : 'smooth'
    });
  };

  records.forEach((record, index) => {
    record.addEventListener('focus', () => setSelected(index));
    record.addEventListener('click', () => openRecord(index));
  });

  qsa('[data-field-back]', archive).forEach(button => button.addEventListener('click', () => closeRecord()));

  archive.addEventListener('keydown', event => {
    if (openKey) {
      if (event.key === 'Escape' || event.key === 'ArrowLeft') {
        event.preventDefault();
        closeRecord();
      } else if (event.key === 'ArrowDown' || event.key === 'PageDown') {
        event.preventDefault();
        scrollOpenRecord(1);
      } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
        event.preventDefault();
        scrollOpenRecord(-1);
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelected(selected + 1, true);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelected(selected - 1, true);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setSelected(0, true);
    } else if (event.key === 'End') {
      event.preventDefault();
      setSelected(records.length - 1, true);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      openRecord(selected);
    }
  });

  document.addEventListener('machine:sectionchange', event => {
    if (event.detail?.id !== 'activity') currentDetail()?.querySelectorAll('video').forEach(video => video.pause());
  });

  setSelected(0);
}

const photoArchive = {
  sports: {
    label: 'Sports study',
    alt: [
      'Athlete competing on an indoor court',
      'Sports action captured from the sideline',
      'Competitor moving through a decisive play',
      'Athletic movement framed against the venue',
      'Candid moment during a sporting event'
    ],
    files: ['sports1.jpg', 'sports2.jpg', 'sports3.jpg', 'sports4.jpg', 'sports5.jpg'].map(file => './img/web/Sports/' + file)
  },
  posters: {
    label: 'Poster study',
    alt: [
      'Experimental graphic poster composition',
      'Typography-led graphic poster',
      'Layered colour and type poster study',
      'Editorial poster composition',
      'Graphic design poster from Nathan’s archive'
    ],
    files: ['poster1.jpg', 'posters2.jpg', 'posters3.jpg', 'posters4.jpg', 'posters5.jpg'].map(file => './img/web/Posters/' + file)
  },
  street: {
    label: 'Street study',
    alt: [
      'Street scene observed in available light',
      'Pedestrian moment within an urban setting',
      'Architectural detail from the street archive',
      'Candid urban scene with layered movement',
      'Quiet street photograph from Nathan’s archive'
    ],
    files: ['street1.jpg', 'street2.jpg', 'street3.jpg', 'street4.jpg', 'street5.jpg'].map(file => './img/web/Street/' + file)
  },
  events: {
    label: 'Event study',
    alt: [
      'Crowd and speaker during a live event',
      'Event participant captured between sessions',
      'Stage atmosphere during a technology event',
      'Candid networking moment at an event',
      'Live programme moment from Nathan’s event archive'
    ],
    files: ['events1.jpg', 'events2.jpg', 'events3.jpg', 'events4.jpg', 'events5.jpg'].map(file => './img/web/Events/' + file)
  }
};

function initPhotography() {
  const consoleElement = qs('.photo-console');
  if (!consoleElement) return;

  const categoryButtons = qsa('[data-photo-category]', consoleElement);
  const preview = qs('[data-photo-preview]', consoleElement);
  const frame = qs('.photo-console__frame', consoleElement);
  const caption = qs('[data-photo-caption]', consoleElement);
  const counter = qs('[data-photo-counter]', consoleElement);
  const contact = qs('[data-photo-contact]', consoleElement);
  const shutter = qs('.photo-console__shutter', consoleElement);
  let category = 'sports';
  let index = 0;
  let busy = false;
  let touchStart = null;
  let queuedRequest = null;
  let categoryVersion = 0;

  const syncCategoryButtons = () => {
    categoryButtons.forEach(button => {
      const selected = button.dataset.photoCategory === category;
      button.classList.toggle('is-selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
  };

  const renderContactSheet = () => {
    const record = photoArchive[category];
    const buttons = qsa(':scope > button', contact);
    buttons.forEach((button, itemIndex) => {
      const image = qs('img', button);
      if (!image || !record.files[itemIndex]) return;
      button.dataset.photoIndex = String(itemIndex);
      button.classList.toggle('is-selected', itemIndex === index);
      button.setAttribute('aria-pressed', String(itemIndex === index));
      button.setAttribute('aria-label', 'View ' + record.label.toLowerCase() + ' ' + (itemIndex + 1));
      image.src = record.files[itemIndex];
      image.alt = '';
      image.loading = 'lazy';
      button.onclick = () => render(Number(button.dataset.photoIndex), category);
    });
  };

  const preloadCategory = (record, version) => {
    record.files.forEach(source => {
      const image = new Image();
      image.decoding = 'async';
      image.src = source;
      if (image.decode) image.decode().catch(() => {});
      image.addEventListener('load', () => {
        if (version !== categoryVersion) image.src = '';
      }, { once: true });
    });
  };

  const apply = () => {
    const record = photoArchive[category];
    const safeIndex = (index + record.files.length) % record.files.length;
    index = safeIndex;
    const portrait = category !== 'events';
    frame?.classList.toggle('is-portrait', portrait);
    frame?.classList.toggle('is-landscape', !portrait);
    preview.src = record.files[safeIndex];
    preview.alt = record.alt[safeIndex];
    preview.width = portrait ? 1067 : 1600;
    preview.height = portrait ? 1600 : 1067;
    frame?.setAttribute('aria-label', record.alt[safeIndex] + '. Use left and right arrow keys to change photographs.');
    caption.textContent = record.alt[safeIndex];
    counter.textContent = (safeIndex + 1) + ' of ' + record.files.length;
    renderContactSheet();
  };

  const render = (nextIndex, nextCategory = category) => {
    if (!photoArchive[nextCategory]) return;
    if (busy) {
      queuedRequest = { category: nextCategory, index: nextIndex };
      return;
    }
    const categoryChanged = nextCategory !== category;
    if (categoryChanged) {
      category = nextCategory;
      index = 0;
      syncCategoryButtons();
      categoryVersion += 1;
      preloadCategory(photoArchive[category], categoryVersion);
      contact.setAttribute('aria-busy', 'true');
      contact.classList.remove('is-swapping-in');
      contact.classList.add('is-swapping-out');
      categoryButtons.forEach(button => { button.disabled = true; });
    }
    index = nextIndex;
    if (reducedMotion.matches) {
      apply();
      contact.classList.remove('is-swapping-in', 'is-swapping-out');
      contact.removeAttribute('aria-busy');
      categoryButtons.forEach(button => { button.disabled = false; });
      return;
    }
    busy = true;
    shutter?.classList.add('is-changing');
    window.setTimeout(() => {
      apply();
      if (categoryChanged) {
        contact.classList.remove('is-swapping-out');
        void contact.offsetWidth;
        contact.classList.add('is-swapping-in');
      }
    }, 210);
    window.setTimeout(() => {
      shutter?.classList.remove('is-changing');
      contact.classList.remove('is-swapping-in', 'is-swapping-out');
      contact.removeAttribute('aria-busy');
      categoryButtons.forEach(button => { button.disabled = false; });
      busy = false;
      const next = queuedRequest;
      queuedRequest = null;
      if (next) window.requestAnimationFrame(() => render(next.index, next.category));
    }, categoryChanged ? 520 : 450);
  };

  categoryButtons.forEach(button => {
    button.addEventListener('click', () => {
      const requestedCategory = button.dataset.photoCategory;
      if (busy) {
        queuedRequest = requestedCategory === category ? null : { category: requestedCategory, index: 0 };
        return;
      }
      if (requestedCategory === category) return;
      render(0, requestedCategory);
    });
  });

  qsa('[data-photo-step]', consoleElement).forEach(button => {
    button.addEventListener('click', () => render(index + Number(button.dataset.photoStep)));
  });

  frame?.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      render(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      render(index + 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      render(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      render(photoArchive[category].files.length - 1);
    }
  });

  frame?.addEventListener('touchstart', event => {
    const touch = event.changedTouches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });

  frame?.addEventListener('touchend', event => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy)) return;
    render(index + (dx < 0 ? 1 : -1));
  }, { passive: true });

  renderContactSheet();
  frame?.classList.add('is-portrait');
}

function initContactTerminal() {
  const button = qs('[data-copy-email]');
  if (!button) return;
  const label = qs('span', button);
  const status = qs('[data-sr-status]');
  let restoreTimer = 0;

  const legacyCopy = value => {
    const field = document.createElement('textarea');
    try {
      field.value = value;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.append(field);
      field.select();
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
    }
  };

  button.addEventListener('click', async () => {
    const email = button.dataset.email;
    let copied = false;
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch {
      copied = legacyCopy(email);
    }

    button.focus({ preventScroll: true });

    window.clearTimeout(restoreTimer);
    if (label) label.textContent = copied ? 'Address copied' : 'Copy unavailable';
    if (status) status.textContent = copied ? 'Email address copied to clipboard' : 'Could not copy email address';
    restoreTimer = window.setTimeout(() => {
      if (label) label.textContent = 'Copy address';
    }, 1800);
  });
}

function initVideoControls() {
  const terminal = qs('.identity-terminal');
  const screen = qs('[data-portrait-screen]', terminal);
  const gain = qs('[data-video-gain]', terminal);
  const value = qs('[data-gain-value]', terminal);
  const raster = qs('[data-video-raster]', terminal);
  const polarity = qs('[data-video-polarity]', terminal);

  raster.addEventListener('click', () => {
    const off = screen.classList.toggle('raster-off');
    raster.setAttribute('aria-pressed', String(!off));
  });
  polarity.addEventListener('click', () => {
    const inverted = screen.classList.toggle('is-inverted');
    polarity.setAttribute('aria-pressed', String(inverted));
  });
  const applyGain = () => {
    const percent = gain.valueAsNumber;
    screen.style.setProperty('--gain', String(percent / 100));
    terminal.style.setProperty('--dial-angle', (percent - 100) * 4 + 'deg');
    value.textContent = percent + '%';
    gain.setAttribute('aria-valuetext', percent + ' percent');
  };
  gain.addEventListener('input', applyGain);
  applyGain();
}

function initDiagnosticPlaceholder() {
  const start = qs('[data-diagnostic-start]');
  const status = qs('[data-sr-status]');
  if (!start) return;
  start.addEventListener('click', () => {
    if (status) status.textContent = 'Diagnostic system loading';
    document.dispatchEvent(new CustomEvent('machine:diagnosticrequest'));
  });
}

function initProgressiveEnhancements() {
  const load = async () => {
    try {
      const [{ initMachineScene }, { initInterfaceMotion }] = await Promise.all([
        import('./js/machine-scene.js'),
        import('./js/interface-motion.js')
      ]);
      const activate = () => {
        initMachineScene({ reducedMotion: reducedMotion.matches });
        initInterfaceMotion({ reducedMotion: reducedMotion.matches });
      };
      if (document.body.classList.contains('is-booted')) activate();
      else document.addEventListener('machine:bootcomplete', activate, { once: true });
    } catch {
      // The complete HTML interface remains usable if enhancement modules fail.
    }
  };

  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(load, { timeout: 900 });
  } else {
    window.setTimeout(load, 260);
  }
}

function init() {
  initBootSequence();
  initTerminalStrip();
  initRoleReadout();
  initSectionController();
  initRackServices(safeStorage);
  initProjects();
  initFieldArchive();
  initPhotography();
  initContactTerminal();
  initVideoControls();
  initDiagnosticPlaceholder();
  initDiagnosticSnake({ reducedMotion: reducedMotion.matches });
  initProgressiveEnhancements();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
