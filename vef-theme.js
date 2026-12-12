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
    document.documentElement.dataset.vefTheme = selected === 'system'
      ? (system.matches ? 'dark' : 'light') : selected;
  };
  apply();
  system.addEventListener('change', apply);
  if (!document.body || document.querySelector('frameset')) return;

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
