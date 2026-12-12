const form = document.querySelector('form');
const input = document.querySelector('#site-url');
const status = document.querySelector('[role="status"]');
if (/^https?:$/.test(location.protocol) && !['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname)) {
  input.value = new URL('.', location.href).href;
}
function escapeXml(value) {
  return value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'
  })[char]);
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  const button = form.querySelector('button');
  button.disabled = true;
  try {
    const base = new URL(input.value);
    if (!/^https?:$/.test(base.protocol) || base.username || base.password || base.search || base.hash) {
      status.textContent = 'Укажите адрес HTTP или HTTPS без логина, параметров и якоря.';
      return;
    }
    if (!base.pathname.endsWith('/')) base.pathname += '/';
    const response = await fetch('sitemap-pages.json');
    if (!response.ok) throw new Error('Sitemap index unavailable');
    const pages = await response.json();
    const urls = pages.map(page => {
      const encoded = page === 'index.html' ? '' : page.split('/').map(encodeURIComponent).join('/');
      return '  <url><loc>' + escapeXml(new URL(encoded, base).href) + '</loc></url>';
    });
    const xml = ['<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...urls, '</urlset>'].join('\n');
    const url = URL.createObjectURL(new Blob([xml], { type: 'application/xml' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sitemap.xml';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Готово. Адресов в карте: ' + pages.length + '.';
  } catch {
    status.textContent = 'Не удалось создать карту. Откройте страницу через веб-сервер и попробуйте ещё раз.';
  } finally {
    button.disabled = false;
  }
});
