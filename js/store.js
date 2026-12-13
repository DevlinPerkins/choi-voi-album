/* store.js — bản tĩnh cho GitHub Pages: đọc dữ liệu từ data/tracks.json và data/merch.json. */
const S = {
  album: { title: '', artist: '', description: '', plannedTracks: 26 },
  tracks: [],          // {id,title,src,duration,color,featured,art,lyrics,story}
  merch: [],           // {id,category,name,description,images:[ 'static:đường-dẫn' ],visible}
  categories: [],
  DEFAULT_HERO: 'assets/artwork/artwork-wide.webp',
  DEFAULT_COVER: 'assets/artwork/cover.webp'
};
const fmtT = s => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

/* DOM helper — luôn dùng textContent, không chèn HTML từ dữ liệu */
function el(tag, attrs, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === 'class') n.className = v;
    else if (k === 'style') n.style.cssText = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k in n && k !== 'list') { try { n[k] = v; } catch (e) { n.setAttribute(k, v); } }
    else n.setAttribute(k, v);
  }
  kids.flat().forEach(c => { if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(String(c))); });
  return n;
}
const svg = d => { const w = document.createElement('span'); w.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`; return w.firstChild; };
const IC = {
  play: '<path d="M8 5v14l11-7z"/>', pause: '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>',
  prev: '<path d="M6 6h2v12H6zM20 6v12L9.5 12z"/>', next: '<path d="M16 6h2v12h-2zM4 6l10.5 6L4 18z"/>',
  shuf: '<path d="M16 3h5v5l-2-2-4 4-1.4-1.4L17.6 4.6zM3 7h4l8 10h3.5l-2-2L18 13.5l3 3-3 3-1.4-1.4 1.6-1.6H14L6 8.5H3zM3 17h3l2-2.5 1.2 1.5L7 19H3z"/>',
  rep: '<path d="M7 7h10v3l4-4-4-4v3H5v6h2zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2z"/>',
  vol: '<path d="M3 9v6h4l5 4V5L7 9zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4z"/>'
};
const icon = k => svg(IC[k]);

function toast(msg, kind) {
  const t = el('div', { class: 'toast ' + (kind || '') }, msg);
  document.getElementById('toast').append(t);
  setTimeout(() => t.remove(), kind === 'e' ? 6500 : 3200);
}

const imgUrl = ref => !ref ? null : (ref.startsWith('static:') ? ref.slice(7) : ref);

async function loadAll() {
  const [tr, mr] = await Promise.all([fetch('data/tracks.json').then(r => r.json()), fetch('data/merch.json').then(r => r.json())]);
  Object.assign(S.album, tr.album || {});
  S.tracks = (tr.tracks || []).map(t => ({ lyrics: '', story: '', color: '#4d7cff', featured: false, art: null, src: null, duration: 0, ...t }));
  S.categories = mr.categories || [];
  S.merch = mr.merch || [];
}
const heroSrc = () => S.DEFAULT_HERO;
const coverSrc = () => S.DEFAULT_COVER;
const trackNo = t => String(S.tracks.indexOf(t) + 1).padStart(2, '0');

/* Ô artwork: ảnh riêng của bài, nếu chưa có thì dùng bìa album (bài chưa phát hành làm mờ nhẹ) */
function artBox(t, cls) {
  const u = (t && imgUrl(t.art)) || coverSrc();
  const box = el('div', { class: 'art ' + (cls || ''), style: `--tc:${(t && t.color) || '#4d7cff'}` });
  box.append(el('img', { src: u, alt: t ? (t.title || '') : 'Bìa album', loading: 'lazy', style: t && !t.src && !t.art ? 'filter:saturate(.6) brightness(.7)' : '' }));
  return box;
}
