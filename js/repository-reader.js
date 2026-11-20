export function initRepositoryReader(reader) {
  const tablist = reader.querySelector('[role="tablist"]');
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const pages = tabs.map(tab => reader.querySelector('#' + tab.getAttribute('aria-controls')));
  const content = reader.querySelector('[data-reader-content]');
  const files = reader.querySelector('[data-reader-files]');
  const original = reader.querySelector('[data-reader-original]');
  const purpose = reader.querySelector('[data-reader-purpose]');

  function selectTab(index) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      pages[i].hidden = i !== index;
    });
  }

  function activate(index) {
    selectTab(index);
    tabs[index].focus({ preventScroll: true });
    const panel = reader.closest('.project-workspace');
    const scroller = getComputedStyle(panel).overflowY === 'auto' ? panel : panel.parentElement;
    const topInset = reader.contains(tablist) ? tablist.offsetHeight : 0;
    const offset = pages[index].getBoundingClientRect().top - scroller.getBoundingClientRect().top - topInset;
    if (offset < 0) scroller.scrollTop += offset;
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(index));
    tab.addEventListener('keydown', event => {
      if (event.key === 'Tab' && !event.shiftKey && !reader.contains(tablist)) {
        event.preventDefault();
        pages[index].focus();
        return;
      }
      const targets = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0, End: tabs.length - 1
      };
      if (!(event.key in targets)) return;
      event.preventDefault();
      activate(targets[event.key]);
    });
  });

  return function showRepository(record) {
    reader.hidden = record.mode !== 'repository';
    if (reader.hidden) return;
    purpose.textContent = record.description;
    // These are checked-in HTML fragments rendered from the author's READMEs.
    content.innerHTML = record.readme;
    const base = record.repository + '/blob/main/';
    original.href = base + 'README.md';
    files.replaceChildren(...record.files.map(([path, description]) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = base + path;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const label = document.createElement('span');
      const name = document.createElement('code');
      const split = path.lastIndexOf('/') + 1;
      name.textContent = path.slice(split);
      label.append(name);
      if (split) {
        const directory = document.createElement('small');
        directory.textContent = path.slice(0, split);
        label.append(directory);
      }
      const note = document.createElement('span');
      note.textContent = description;
      link.append(label, note);
      item.append(link);
      return item;
    }));
    selectTab(0);
  };
}
