export function initRackServices(storage) {
  const panel = document.querySelector('[data-rack-services]');
  if (!panel) return;

  const lightSwitch = panel.querySelector('[data-rack-light-switch]');
  const rotor = panel.querySelector('[data-rack-rotor]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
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
    if (theme === 'light' && !reducedMotion.matches) {
      document.querySelector('.machine-rack').animate([
        { filter: 'brightness(.58)' }, { filter: 'brightness(1.06)', offset: .35 },
        { filter: 'brightness(.91)', offset: .47 }, { filter: 'brightness(1)' }
      ], { duration: 340, easing: 'ease-out' });
    }
  });
  syncLight(storage.get(themeKey) === 'dark' ? 'dark' : 'light');

  // The cabinet fan is now automatic.
  rotor.classList.add('automatic-fan');
}
