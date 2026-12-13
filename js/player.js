/* player.js — trình phát nhạc thật (HTML Audio). Phần tử audio nằm ngoài các "trang" nên nhạc không ngắt khi chuyển khu vực. */
const P = {
  audio: new Audio(), cur: null, shuffle: false, repeat: 'off', url: null, token: 0, history: [], ui: {},
  playable: () => S.tracks.filter(t => t.src),
  isPlaying: () => !P.audio.paused && !P.audio.ended
};
P.audio.preload = 'metadata';

P.load = async (t) => {
  const my = ++P.token;
  if (my !== P.token) return false;
  P.audio.src = t.src; P.cur = t.id;
  P.meta(t); P.refresh(); window.dispatchEvent(new Event('player-change'));
  return true;
};
P.play = async (id) => {                    // chỉ được gọi từ thao tác của người dùng
  const t = S.tracks.find(x => x.id === id); if (!t || !t.src) return;
  if (P.cur === id) { P.toggle(); return; }
  if (!(await P.load(t))) return;
  try { if (P.cur === id) await P.audio.play(); } catch (e) { toast('Trình duyệt không cho phát: ' + e.message, 'e'); }
};
P.toggle = async () => {
  if (!P.cur) { const f = P.playable()[0]; if (f) return P.play(f.id); toast('Chưa có bài nào được phát hành.', 'e'); return; }
  try { P.audio.paused ? await P.audio.play() : P.audio.pause(); } catch (e) { toast('Không phát được: ' + e.message, 'e'); }
};
P.step = async (dir, auto) => {
  const list = P.playable(); if (!list.length) return;
  const i = list.findIndex(t => t.id === P.cur);
  if (dir < 0 && !auto && P.audio.currentTime > 3) { P.audio.currentTime = 0; return; }
  let n;
  if (P.shuffle && list.length > 1) {
    if (dir < 0 && P.history.length) n = list.find(t => t.id === P.history.pop());
    else { do { n = list[Math.floor(Math.random() * list.length)]; } while (n.id === P.cur); if (P.cur) P.history.push(P.cur); }
  } else {
    let k = i + dir;
    if (k >= list.length) { if (P.repeat === 'all' || !auto) k = 0; else { P.audio.pause(); P.audio.currentTime = 0; return; } }
    if (k < 0) k = list.length - 1;
    n = list[k];
  }
  if (!n) return;
  if (!(await P.load(n))) return;
  try { await P.audio.play(); } catch (e) { /* trình duyệt có thể chặn khi không có tương tác */ }
};
P.audio.addEventListener('ended', () => {
  if (P.repeat === 'one') { P.audio.currentTime = 0; P.audio.play(); } else P.step(1, true);
});
['play', 'pause', 'ended'].forEach(e => P.audio.addEventListener(e, () => { P.refresh(); window.dispatchEvent(new Event('player-change')); }));
P.audio.addEventListener('timeupdate', () => P.tick());
P.audio.addEventListener('loadedmetadata', () => P.tick());
P.audio.addEventListener('error', () => { if (P.cur) toast('Không tải được file nhạc này. Vui lòng thử lại.', 'e'); });

P.meta = t => {
  if (!('mediaSession' in navigator)) return;
  try {
    const u = imgUrl(t.art) || S.DEFAULT_COVER, abs = new URL(u, location.href).href;
    navigator.mediaSession.metadata = new MediaMetadata({ title: t.title || 'Chưa đặt tên', artist: S.album.artist || '', album: S.album.title || '', artwork: [{ src: abs }] });
    navigator.mediaSession.setActionHandler('play', () => P.toggle());
    navigator.mediaSession.setActionHandler('pause', () => P.toggle());
    navigator.mediaSession.setActionHandler('previoustrack', () => P.step(-1));
    navigator.mediaSession.setActionHandler('nexttrack', () => P.step(1));
  } catch (e) { /* bỏ qua */ }
};

P.build = () => {
  const bar = document.getElementById('pbar'); bar.textContent = '';
  const u = P.ui;
  u.np = el('div', { class: 'np' });
  u.play = el('button', { class: 'ib play', 'aria-label': 'Phát / Tạm dừng', onclick: () => P.toggle() });
  u.prev = el('button', { class: 'ib', 'aria-label': 'Bài trước', onclick: () => P.step(-1) }, icon('prev'));
  u.next = el('button', { class: 'ib', 'aria-label': 'Bài tiếp theo', onclick: () => P.step(1) }, icon('next'));
  u.shuf = el('button', { class: 'ib', 'aria-label': 'Phát ngẫu nhiên', title: 'Phát ngẫu nhiên', onclick: () => { P.shuffle = !P.shuffle; P.history = []; P.refresh(); } }, icon('shuf'));
  u.rep = el('button', { class: 'ib', title: 'Lặp lại', onclick: () => { P.repeat = { off: 'all', all: 'one', one: 'off' }[P.repeat]; P.refresh(); } }, icon('rep'), el('b', { style: 'position:absolute;font-size:9px;margin:14px 0 0 14px' }));
  u.rep.style.position = 'relative';
  u.seek = el('input', { type: 'range', min: 0, max: 1000, value: 0, 'aria-label': 'Tua nhạc', oninput: e => { if (P.audio.duration) P.audio.currentTime = e.target.value / 1000 * P.audio.duration; } });
  u.t1 = el('span', {}, '0:00'); u.t2 = el('span', {}, '0:00');
  u.vol = el('input', { type: 'range', min: 0, max: 100, value: 80, 'aria-label': 'Âm lượng', oninput: e => { P.audio.volume = e.target.value / 100; e.target.style.setProperty('--p', e.target.value + '%'); } });
  u.vol.style.setProperty('--p', '80%'); P.audio.volume = .8;
  bar.append(u.np,
    el('div', { class: 'ctr' }, el('div', { class: 'btns' }, u.shuf, u.prev, u.play, u.next, u.rep), el('div', { class: 'seek' }, u.t1, u.seek, u.t2)),
    el('div', { class: 'vol' }, icon('vol'), u.vol));
  P.refresh();
};
P.refresh = () => {
  const u = P.ui; if (!u.np) return;
  const t = S.tracks.find(x => x.id === P.cur);
  u.np.textContent = '';
  if (t) u.np.append(artBox(t), el('div', { style: 'min-width:0' }, el('b', {}, t.title || 'Chưa đặt tên'), el('span', {}, S.album.artist || S.album.title || '')));
  else u.np.append(artBox(null), el('div', {}, el('b', {}, 'Chưa chọn bài'), el('span', {}, 'Nhấn ▶ để nghe')));
  u.play.textContent = ''; u.play.append(icon(P.isPlaying() ? 'pause' : 'play'));
  u.shuf.classList.toggle('on', P.shuffle);
  u.rep.classList.toggle('on', P.repeat !== 'off'); u.rep.lastChild.textContent = P.repeat === 'one' ? '1' : '';
  u.rep.title = 'Lặp lại: ' + { off: 'tắt', all: 'cả album', one: 'một bài' }[P.repeat];
  P.tick();
};
P.tick = () => {
  const u = P.ui; if (!u.seek) return; const d = P.audio.duration, c = P.audio.currentTime;
  const v = d ? Math.round(c / d * 1000) : 0; u.seek.value = v; u.seek.style.setProperty('--p', v / 10 + '%');
  u.t1.textContent = fmtT(c); u.t2.textContent = d && isFinite(d) ? fmtT(d) : '0:00';
};
