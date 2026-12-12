(() => {
  const list = document.querySelector('#tree-results');
  const status = document.querySelector('#tree-status');
  const search = document.querySelector('#tree-search');
  const nodes = window.vefArchiveTree;
  if (!Array.isArray(nodes)) {
    status.textContent = 'Данные дерева не найдены. Запустите Build-ArchiveTree.bat.';
    return;
  }
  for (const batch of window.vefArchiveMembers || []) {
    for (const [id,parent,kind,path,name] of batch) nodes.push({id,parent,kind,path,name});
  }
  window.vefArchiveMembers = null;
  const unavailable = new Set(window.vefArchiveUnavailable || []);
  const children = new Map();
  for (const node of nodes) {
    if (!children.has(node.parent)) children.set(node.parent, []);
    children.get(node.parent).push(node);
  }
  const collator = new Intl.Collator('ru', { numeric: true });
  for (const siblings of children.values()) siblings.sort((a, b) =>
    Number(b.kind === 'directory') - Number(a.kind === 'directory') || collator.compare(a.name, b.name));

  function safeLink(raw) {
    if (typeof raw !== 'string' || !raw.trim()) return null;
    try {
      const url = new URL(raw, document.baseURI);
      if (['https:', 'http:'].includes(url.protocol)) return url.href;
      if (url.protocol === 'file:' && location.protocol === 'file:' && !/^[a-z][a-z0-9+.-]*:|^[/\\]/i.test(raw)) return url.href;
    } catch {}
    return null;
  }

  function render(node, isSearchResult = false) {
    const item = document.createElement('li');
    item.dataset.treeId = node.id;
    let heading = item;
    const expandable = node.kind === 'directory' || children.has(node.id);
    if (expandable) {
      const details = document.createElement('details');
      heading = document.createElement('summary');
      details.append(heading);
      item.append(details);
      details.addEventListener('toggle', () => {
        if (!details.open || details.children.length > 1) return;
        const nested = document.createElement('ul');
        for (const child of children.get(node.id) || []) nested.append(render(child));
        const navigation = document.createElement('div');
        navigation.className = 'tree-branch-nav';
        const up = document.createElement('button');
        up.type = 'button';
        up.textContent = '↑ На уровень выше';
        up.addEventListener('click', () => {
          details.open = false;
          heading.focus({preventScroll:true});
          heading.scrollIntoView({block:'center'});
        });
        navigation.append(up);
        details.append(nested, navigation);
      });
    }
    const href = safeLink(node.href);
    const title = document.createElement(href && !expandable ? 'a' : 'span');
    if (href && !expandable) title.href = href;
    title.textContent = node.name;
    const id = document.createElement('code');
    id.className = 'tree-id';
    id.textContent = node.id;
    heading.append(title);
    if (node.kind === 'file') {
      const ext = node.name.match(/\.(tar\.(?:gz|bz2|xz)|[a-z0-9]{1,10})$/i)?.[1]?.toLowerCase();
      if (ext || expandable || unavailable.has(node.id)) {
        const badge = document.createElement('span');
        badge.className = 'tree-format';
        badge.dataset.format = expandable || unavailable.has(node.id) ? 'archive' :
          /^(pdf|docx?|txt|rtf|md)$/.test(ext) ? 'document' :
          /^(exe|com|bat|msi)$/.test(ext) ? 'program' :
          /^(png|jpe?g|gif|bmp|svg|webp)$/.test(ext) ? 'image' : 'other';
        badge.textContent = ext ? ext.toUpperCase() : 'АРХИВ';
        heading.append(badge);
      }
    }
    heading.append(id);
    if (unavailable.has(node.id)) {
      const note = document.createElement('small');
      note.className = 'tree-path';
      note.textContent = 'Содержимое недоступно';
      item.append(note);
    }
    if (href && expandable) {
      const download = document.createElement('a');
      download.href = href;
      download.className = 'tree-path';
      download.textContent = 'Скачать ' + node.name;
      item.append(download);
    }
    if (isSearchResult) {
      const path = document.createElement('small');
      path.className = 'tree-path';
      path.textContent = node.path;
      item.append(path);
    }
    return item;
  }

  function update() {
    const query = search.value.trim().toLocaleLowerCase('ru');
    const matches = query ? nodes.filter(node =>
      [node.name, node.path, node.id].some(value => value.toLocaleLowerCase('ru').includes(query))) : children.get(null) || [];
    const shown = query ? matches.slice(0, 150) : matches;
    list.replaceChildren(...shown.map(node => render(node, Boolean(query))));
    status.textContent = query ? 'Найдено: ' + matches.length +
      (shown.length < matches.length ? '. Показано: ' + shown.length + '. Уточните запрос.' : '') :
      'Позиций в дереве: ' + nodes.length.toLocaleString('ru') + '.';
  }
  search.addEventListener('input', update);
  document.querySelector('#tree-collapse').addEventListener('click', () => {
    for (const branch of list.querySelectorAll('details[open]')) branch.open = false;
  });
  document.querySelector('#tree-show-ids').addEventListener('change', event => {
    list.classList.toggle('hide-ids', !event.target.checked);
  });
  update();
})();


