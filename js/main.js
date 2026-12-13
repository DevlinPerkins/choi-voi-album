/* main.js — khởi động, điều hướng bằng hash (#home, #music, #merch, #studio) */
const ROUTES = { home: viewHome, music: viewMusic, merch: viewMerch };
const route = () => { const h = location.hash.slice(1); return ROUTES[h] ? h : 'home'; };

function render(keepScroll) {
  const r = route(), main = document.getElementById('main'), y = scrollY;
  document.querySelectorAll('.nav nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + r));
  document.getElementById('brand').textContent = S.album.title || 'Album';
  document.title = (S.album.title ? S.album.title + ' — ' : '') + 'Album chính thức';
  main.textContent = ''; main.append(...ROUTES[r]().flat(Infinity));
  scrollTo(0, keepScroll ? y : 0);
}
addEventListener('hashchange', () => render(false));
addEventListener('player-change', refreshPlayingMarks);

(async function boot() {
  startStars();
  try {
    await loadAll();
  } catch (e) {
    console.error(e);
    document.getElementById('main').append(el('div', { class: 'warn' }, 'Không tải được dữ liệu: ' + e.message));
  }
  P.build();
  render(false);
})();
