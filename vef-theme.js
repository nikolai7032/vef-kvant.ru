(() => {
  const key = 'vef-kvant-theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const modes = new Set(['system', 'light', 'dark']);
  let selected = 'system';
  try {
    const saved = localStorage.getItem(key);
    if (modes.has(saved)) selected = saved;
  } catch {}
  const apply = () => {
    const resolved = selected === 'system'
      ? (system.matches ? 'dark' : 'light') : selected;
    document.documentElement.dataset.vefTheme = resolved;
    document.documentElement.style.colorScheme = resolved === 'light' ? 'only light' : 'dark';
  };
  apply();
  system.addEventListener('change', apply);
  if (!document.body || document.querySelector('frameset')) return;

  const brand = document.querySelector('.vef-brand');
  if (brand) {
    document.body.classList.add('vef-framed');
    if (!document.body.classList.contains('vef-home')) {
      const layout = Array.from(document.body.children).find(element =>
        element.tagName === 'TABLE' && element.contains(brand));
      const row = layout?.rows[0];
      if (row && row.cells.length >= 2 && row.cells[0].contains(brand)) {
        layout.classList.add('vef-legacy-layout');
        row.cells[0].classList.add('vef-legacy-sidebar');
        const content = row.cells[row.cells.length - 1];
        content.classList.add('vef-legacy-content');
        for (const cell of Array.from(row.cells).slice(1, -1)) {
          if (!cell.textContent.trim() && !cell.firstElementChild) cell.hidden = true;
        }
        const banner = layout.previousElementSibling?.querySelector('table');
        if (banner) banner.classList.add('vef-legacy-banner');
        for (const table of content.querySelectorAll('table[style]')) {
          if (table.style.marginLeft.startsWith('-')) table.classList.add('vef-negative-offset');
        }
      }
    }
  }
  const label = document.createElement('label');
  label.className = 'vef-theme-control';
  label.textContent = 'Тема ';
  const select = document.createElement('select');
  for (const [value, name] of [['system', 'Как в системе'], ['light', 'Светлая'], ['dark', 'Тёмная']]) {
    const option = new Option(name, value);
    select.add(option);
  }
  select.value = selected;
  select.addEventListener('change', () => {
    selected = select.value;
    apply();
    try { localStorage.setItem(key, selected); } catch {}
  });
  label.append(select);
  document.body.prepend(label);
})();

