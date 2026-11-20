export function initRackServices(storage) {
  const panel = document.querySelector('[data-rack-services]');
  if (!panel) return;

  const fanSwitch = panel.querySelector('[data-rack-fan-switch]');
  const lightSwitch = panel.querySelector('[data-rack-light-switch]');
  const rotor = panel.querySelector('[data-rack-rotor]');
  const temperatureDisplay = panel.querySelector('[data-rack-temperature]');
  const thermalState = panel.querySelector('[data-rack-thermal-state]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const idleTemperature = 34;
  const hotTemperature = 78;
  let temperature = idleTemperature;
  let measuredAt = performance.now();
  let timer;
  let fansOn = true;
  let fault = false;
  let spin;
  const themeKey = 'nh-cabinet-theme';
  const browserColor = document.querySelector('meta[name="theme-color"]');
  function syncLight(theme) {
    document.documentElement.dataset.cabinetTheme = theme;
    lightSwitch.setAttribute('aria-pressed', String(theme === 'light'));
    lightSwitch.title = theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode';
    if (browserColor) browserColor.content = getComputedStyle(document.documentElement).getPropertyValue('--cabinet-fascia').trim();
  }

  lightSwitch.addEventListener('click', () => {
    const theme = document.documentElement.dataset.cabinetTheme === 'dark' ? 'light' : 'dark';
    syncLight(theme);
    storage.set(themeKey, theme);
  });
  syncLight(storage.get(themeKey) === 'dark' ? 'dark' : 'light');

  function driveRotor(coast = false) {
    // Keep the shaft angle continuous when the operator reverses a switch mid-coast.
    const matrixValue = getComputedStyle(rotor).transform;
    const matrix = new DOMMatrixReadOnly(matrixValue === 'none' ? undefined : matrixValue);
    const angle = Math.atan2(matrix.b, matrix.a) * 180 / Math.PI;
    const from = 'rotate(' + angle + 'deg)';
    rotor.style.transform = from;
    spin?.cancel();
    if (document.hidden || reducedMotion.matches || document.body.classList.contains('is-booting')) return;
    if (!fansOn && !coast) return;
    const travel = fansOn ? 360 : 155;
    spin = rotor.animate([
      { transform: from }, { transform: 'rotate(' + (angle + travel) + 'deg)' }
    ], fansOn
      ? { duration: 1380, iterations: Infinity }
      : { duration: 1150, easing: 'cubic-bezier(.18,.58,.28,1)', fill: 'forwards' });
  }

  function measure() {
    const now = performance.now();
    const seconds = (now - measuredAt) / 1000;
    measuredAt = now;
    temperature = fansOn
      ? Math.max(idleTemperature, temperature - seconds * 6)
      : Math.min(hotTemperature, temperature + seconds * 3);
    // A tripped thermostat must cool below its reset point to clear the fault.
    if (temperature >= 68) fault = true;
    else if (temperature <= 56) fault = false;
  }

  function refresh() {
    window.clearTimeout(timer);
    measure();
    const state = fault ? 'Thermal fault' : !fansOn ? 'Heating' : temperature > idleTemperature ? 'Cooling' : 'Normal';
    const reading = Math.round(temperature) + '°C';
    if (temperatureDisplay.textContent !== reading) temperatureDisplay.textContent = reading;
    if (thermalState.textContent !== state) thermalState.textContent = state;
    if (panel.classList.contains('has-thermal-fault') !== fault) {
      panel.classList.toggle('has-thermal-fault', fault);
      document.dispatchEvent(new CustomEvent('machine:thermalchange', { detail: { fault } }));
    }
    if (!document.hidden && temperature !== (fansOn ? idleTemperature : hotTemperature)) {
      timer = window.setTimeout(refresh, 400);
    }
  }

  fanSwitch.addEventListener('click', () => {
    measure();
    fansOn = !fansOn;
    fanSwitch.setAttribute('aria-pressed', String(fansOn));
    driveRotor(!fansOn);
    refresh();
  });
  document.addEventListener('visibilitychange', () => {
    driveRotor();
    refresh();
  });
  reducedMotion.addEventListener('change', () => driveRotor());
  document.addEventListener('machine:bootcomplete', () => driveRotor(), { once: true });
  driveRotor();
}
