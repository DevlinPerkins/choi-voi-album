/* views.js — Home, Music, Merch (giao diện người nghe) */
const V = { sel: null, q: '', tab: 'lyrics', cat: 'all' };

function playBtn(t) {
  const playing = P.cur === t.id && P.isPlaying();
  const b = el('button', { class: 'pbtn', 'data-play': t.id, disabled: !t.src, title: t.src ? (playing ? 'Tạm dừng' : 'Phát') : 'Sắp ra mắt', 'aria-label': (playing ? 'Tạm dừng ' : 'Phát ') + (t.title || 'bài hát'),
    onclick: e => { e.stopPropagation(); P.play(t.id); } }, icon(playing ? 'pause' : 'play'));
  return b;
}
const tName = t => t.title || 'Chưa đặt tên';

/* ---------- HOME ---------- */
function viewHome() {
  const a = S.album, withAudio = S.tracks.filter(t => t.src).length;
  let feat = S.tracks.filter(t => t.featured && t.src); if (!feat.length) feat = S.tracks.filter(t => t.src).slice(0, 4);
  const shop = S.merch.filter(m => m.visible && m.images.length).slice(0, 4);
  const hero = el('section', { class: 'hero' },
    el('img', { class: 'bg', src: heroSrc(), alt: 'Artwork chính thức: phi hành gia trôi giữa dải thiên hà nhiều màu' }),
    el('div', { class: 'in' },
      el('div', { class: 'kicker' }, 'Album'),
      el('h1', {}, a.title || 'Album'),
      a.artist && el('p', { class: 'artist' }, a.artist),
      el('div', { class: 'chips' }, el('span', { class: 'chip' }, `${a.plannedTracks || 26} ca khúc`), el('span', { class: 'chip' }, `${withAudio} bài đã phát hành`)),
      el('div', { class: 'cta' },
        el('a', { class: 'btn pri', href: '#music' }, 'Explore the Album'),
        el('button', { class: 'btn cy', onclick: () => P.toggle() }, icon('play'), 'Listen Now'))));
  const about = el('section', { class: 'blk', style: 'display:grid;grid-template-columns:minmax(0,260px) 1fr;gap:28px;align-items:center' },
    el('div', { class: 'art', style: 'border-radius:18px;box-shadow:0 30px 70px -30px #8b5cf6' }, el('img', { src: coverSrc(), alt: 'Bìa album' })),
    el('div', {}, el('div', { class: 'kicker' }, 'Về album'), el('h2', {}, 'Một hành trình giữa các vì sao'),
      el('p', { class: 'sub' }, a.description || 'Hai mươi sáu ca khúc, một hành trình trôi giữa những vì sao cảm xúc.')));
  if (matchMedia('(max-width:700px)').matches) about.style.gridTemplateColumns = '1fr';
  const fgrid = el('div', { class: 'grid' });
  feat.forEach(t => fgrid.append(el('div', { class: 'card', style: `--tc:${t.color}` }, artBox(t), el('div', { class: 'meta', style: 'display:flex;gap:10px;align-items:center;justify-content:space-between' }, el('div', { style: 'min-width:0' }, el('h3', {}, tName(t)), el('p', {}, fmtT(t.duration))), playBtn(t)))));
  const featSec = el('section', { class: 'blk' }, el('div', { class: 'kicker' }, 'Nghe ngay'), el('h2', {}, 'Ca khúc đã phát hành'),
    feat.length ? fgrid : el('div', { class: 'empty', style: 'margin-top:18px' }, 'Các ca khúc sẽ sớm ra mắt.'));
  const mgrid = el('div', { class: 'exh' });
  shop.forEach(m => mgrid.append(piece(m)));
  const merchSec = el('section', { class: 'blk' }, el('div', { class: 'kicker' }, 'Merch'), el('h2', {}, 'Bộ sưu tập vật phẩm'),
    shop.length ? mgrid : el('div', { class: 'empty', style: 'margin-top:18px' }, 'Bộ sưu tập sẽ sớm cập nhật.'),
    el('p', { style: 'margin-top:24px' }, el('a', { class: 'btn', href: '#merch' }, 'Xem toàn bộ bộ sưu tập')));
  return [hero, about, featSec, merchSec];
}

/* ---------- MUSIC ---------- */
function viewMusic() {
  if (!S.tracks.find(t => t.id === V.sel)) V.sel = (S.tracks.find(t => t.src) || S.tracks[0] || {}).id || null;
  const wrap = el('div', {});
  const list = el('div', { class: 'tl', id: 'tl' }), det = el('aside', { class: 'detail', id: 'det' });
  const search = el('input', { class: 'search', type: 'search', placeholder: 'Tìm bài hát…', value: V.q, 'aria-label': 'Tìm bài hát', oninput: e => { V.q = e.target.value; fillList(); } });
  const fillList = () => {
    list.textContent = '';
    const q = V.q.trim().toLowerCase();
    const items = S.tracks.filter(t => !q || t.title.toLowerCase().includes(q) || (t.lyrics || '').toLowerCase().includes(q));
    if (!S.tracks.length) list.append(el('div', { class: 'empty' }, 'Chưa có ca khúc nào.'));
    else if (!items.length) list.append(el('div', { class: 'empty' }, `Không tìm thấy “${V.q}”.`));
    items.forEach(t => {
      const playing = P.cur === t.id && P.isPlaying();
      list.append(el('div', { class: 'row' + (t.id === V.sel ? ' sel' : ''), style: `--tc:${t.color}`, tabindex: 0, role: 'button', 'data-id': t.id,
        onclick: () => { V.sel = t.id; fillList(); fillDetail(); },
        onkeydown: e => { if (e.key === 'Enter') { V.sel = t.id; fillList(); fillDetail(); } } },
        el('span', { class: 'no' }, playing ? el('span', { class: 'eq' }, el('i'), el('i'), el('i')) : trackNo(t)), artBox(t),
        el('div', { class: 'tt' }, el('b', {}, tName(t)), el('span', {}, t.src ? '' : 'Sắp ra mắt')),
        el('span', { class: 'dur' }, t.src ? fmtT(t.duration) : '–:––'), playBtn(t)));
    });
  };
  const fillDetail = () => {
    det.textContent = '';
    const t = S.tracks.find(x => x.id === V.sel);
    if (!t) { det.style.display = 'none'; return; }
    det.style.display = ''; det.style.setProperty('--tc', t.color);
    const body = V.tab === 'lyrics' ? (t.lyrics || '') : (t.story || '');
    det.append(artBox(t), el('div', { class: 'kicker', style: `color:${t.color}` }, 'Bài ' + trackNo(t)), el('h3', {}, tName(t)),
      el('div', { class: 'cta', style: 'margin:12px 0' }, el('button', { class: 'btn pri sm', disabled: !t.src, onclick: () => P.play(t.id) }, icon('play'), t.src ? 'Phát bài này' : 'Sắp ra mắt')),
      el('div', { class: 'tabs' }, ['lyrics', 'story'].map(k => el('button', { class: 'tab' + (V.tab === k ? ' on' : ''), onclick: () => { V.tab = k; fillDetail(); } }, k === 'lyrics' ? 'Lời bài hát' : 'Câu chuyện sáng tác'))),
      body ? el('div', { class: 'lyr' }, body) : el('div', { class: 'empty' }, V.tab === 'lyrics' ? 'Lời bài hát sẽ được cập nhật.' : 'Câu chuyện sáng tác sẽ được cập nhật.'));
  };
  wrap.append(el('div', { class: 'mhead' }, el('div', {}, el('div', { class: 'kicker' }, 'Music'), el('h2', {}, 'Không gian âm nhạc'), el('p', { class: 'sub' }, `Album ${S.album.plannedTracks || 26} ca khúc · ${S.tracks.filter(t => t.src).length} bài đã phát hành, các bài còn lại sắp ra mắt.`)), search),
    el('div', { class: 'mgrid' }, list, det));
  fillList(); fillDetail();
  return [wrap];
}
function refreshPlayingMarks() {     // cập nhật biểu tượng phát mà không dựng lại trang
  document.querySelectorAll('[data-play]').forEach(b => {
    const id = b.getAttribute('data-play'), playing = P.cur === id && P.isPlaying();
    b.textContent = ''; b.append(icon(playing ? 'pause' : 'play'));
  });
  document.querySelectorAll('.row[data-id]').forEach(r => {
    const id = r.getAttribute('data-id'), t = S.tracks.find(x => x.id === id), no = r.firstChild; if (!t) return;
    const playing = P.cur === id && P.isPlaying(); no.textContent = '';
    playing ? no.append(el('span', { class: 'eq' }, el('i'), el('i'), el('i'))) : no.append(trackNo(t));
  });
}

/* ---------- MERCH ---------- */
function piece(m) {
  const u = imgUrl(m.images[0]);
  return el('button', { class: 'piece', onclick: () => openProduct(m) },
    el('div', { class: 'frame' }, u ? el('img', { src: u, alt: m.name, loading: 'lazy' }) : el('span', { class: 'sub' }, 'Đang cập nhật hình')),
    el('div', { class: 'cap' }, el('span', {}, m.category), el('b', {}, m.name)));
}
function viewMerch() {
  const vis = S.merch.filter(m => m.visible);
  const grid = el('div', { class: 'exh' });
  const chips = el('div', { class: 'filters', role: 'tablist' });
  const fill = () => {
    chips.textContent = ''; grid.textContent = '';
    [['all', 'Tất cả', vis.length], ...S.categories.map(c => [c, c, vis.filter(m => m.category === c).length])].forEach(([k, label, n]) =>
      chips.append(el('button', { class: 'fchip' + (V.cat === k ? ' on' : ''), onclick: () => { V.cat = k; fill(); } }, `${label} (${n})`)));
    const items = vis.filter(m => V.cat === 'all' || m.category === V.cat);
    if (!items.length) grid.append(el('div', { class: 'empty', style: 'grid-column:1/-1' }, V.cat === 'all' ? 'Chưa có sản phẩm nào.' : `Danh mục “${V.cat}” sắp có sản phẩm.`));
    items.forEach(m => grid.append(piece(m)));
  };
  fill();
  return [el('div', { class: 'mhead' }, el('div', {}, el('div', { class: 'kicker' }, 'Merch'), el('h2', {}, 'Gallery vật phẩm'), el('p', { class: 'sub' }, 'Bộ sưu tập trưng bày — không bán hàng, không giỏ hàng.'))), chips, grid];
}
function openProduct(m) {
  let idx = 0; const imgs = m.images.map(imgUrl).filter(Boolean);
  const main = el('button', { class: 'main', 'aria-label': 'Phóng to hình', onclick: () => lightbox(imgs[idx]) });
  const thumbs = el('div', { class: 'thumbs' });
  const draw = () => {
    main.textContent = ''; thumbs.textContent = '';
    main.append(imgs[idx] ? el('img', { src: imgs[idx], alt: m.name }) : el('span', { class: 'sub' }, 'Đang cập nhật hình'));
    if (imgs.length > 1) imgs.forEach((u, i) => thumbs.append(el('button', { class: i === idx ? 'on' : '', onclick: () => { idx = i; draw(); }, 'aria-label': 'Hình ' + (i + 1) }, el('img', { src: u, alt: '' }))));
  };
  draw();
  const close = () => { mo.remove(); document.removeEventListener('keydown', esc); };
  const esc = e => { if (e.key === 'Escape') close(); };
  const mo = el('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', onclick: e => { if (e.target === mo) close(); } },
    el('div', { class: 'mbox' }, el('button', { class: 'xbtn', onclick: close, 'aria-label': 'Đóng' }, '✕'),
      el('div', { class: 'pd' }, el('div', {}, main, thumbs),
        el('div', {}, el('div', { class: 'kicker' }, m.category), el('h2', { style: 'margin:6px 0 12px' }, m.name),
          m.description && el('p', { class: 'sub' }, m.description),
          el('p', { class: 'sub', style: 'margin-top:18px;font-size:13px' }, 'Vật phẩm trưng bày — không bán trên website.')))));
  document.addEventListener('keydown', esc); document.body.append(mo);
}
function lightbox(src) {
  if (!src) return;
  const lb = el('div', { class: 'lb', onclick: () => { if (lb.classList.contains('z')) lb.classList.remove('z'); else lb.classList.add('z'); }, ondblclick: () => lb.remove() }, el('img', { src, alt: '' }));
  const esc = e => { if (e.key === 'Escape') { lb.remove(); document.removeEventListener('keydown', esc); } };
  lb.append(el('button', { class: 'xbtn', style: 'position:fixed', onclick: e => { e.stopPropagation(); lb.remove(); }, 'aria-label': 'Đóng' }, '✕'));
  document.addEventListener('keydown', esc); document.body.append(lb);
}

/* ---------- Nền sao ---------- */
function startStars() {
  const c = document.getElementById('stars'), x = c.getContext('2d'); let W, H, st = [];
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const size = () => { W = c.width = innerWidth; H = c.height = innerHeight; st = Array.from({ length: Math.min(160, Math.round(W * H / 9000)) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + .3, p: Math.random() * 6.28, s: Math.random() * .02 + .005, h: [200, 215, 330, 340][Math.floor(Math.random() * 4)] })); };
  let run = false;
  const draw = () => {
    x.clearRect(0, 0, W, H);
    st.forEach(s => { s.p += s.s; const a = .35 + .45 * Math.sin(s.p); x.fillStyle = `hsla(${s.h},90%,85%,${a})`; x.beginPath(); x.arc(s.x, s.y, s.r, 0, 6.28); x.fill(); });
    if (!still && !document.hidden) requestAnimationFrame(draw); else run = false;
  };
  const go = () => { if (!run) { run = true; draw(); } };
  size(); addEventListener('resize', () => { size(); if (still) draw(); }); go();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !still) go(); });
}
