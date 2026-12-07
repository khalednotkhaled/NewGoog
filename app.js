{
'use strict';
const CFG = window.FOLIO_CONFIG || {}, DEMO = window.FOLIO_DEMO;
const SCOPE = 'https://www.googleapis.com/auth/drive.readonly';
const FIELDS = 'nextPageToken,files(id,name,mimeType,modifiedTime,viewedByMeTime,createdTime,size,starred,shared,thumbnailLink,webViewLink,webContentLink,owners(displayName,photoLink,emailAddress,me),lastModifyingUser(displayName,me),parents)';

/* ---------- helpers ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const qesc = s => s.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const EASE = 'cubic-bezier(.2,.8,.2,1)';
const store = {
  get(k, d) { try { const v = localStorage.getItem('folio.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('folio.' + k, JSON.stringify(v)); } catch {} },
};
const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
function ago(iso) {
  if (!iso) return '';
  const d = new Date(iso), s = (d - Date.now()) / 1000, a = Math.abs(s);
  if (a < 60) return 'just now';
  if (a < 3600) return rtf.format(Math.round(s / 60), 'minute');
  if (a < 86400) return rtf.format(Math.round(s / 3600), 'hour');
  if (a < 86400 * 7) return rtf.format(Math.round(s / 86400), 'day');
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', ...(d.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) });
}
const fullDate = iso => iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—';
function fmtSize(n) { if (!n && n !== 0) return ''; const u = ['B', 'KB', 'MB', 'GB', 'TB']; let i = 0; while (n >= 1000 && i < 4) { n /= 1000; i++; } return (i ? n.toFixed(n < 10 ? 1 : 0) : n) + ' ' + u[i]; }
const hue = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360; return h; };
const initials = s => String(s || '?').split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
function avatar(name, photo, cls = '') {
  return photo ? `<img class="av ${cls}" src="${esc(photo)}" data-n="${esc(name)}" alt="" referrerpolicy="no-referrer">`
    : `<span class="av ${cls}" style="--h:${hue(name)}" aria-hidden="true">${esc(initials(name))}</span>`;
}

/* ---------- icons ---------- */
const UI = {
  home: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>',
  star: '<path d="m12 3.8 2.5 5.1 5.6.8-4 3.9.9 5.6L12 16.6l-5 2.6.9-5.6-4-3.9 5.6-.8z"/>',
  starf: '<path fill="currentColor" d="m12 3.8 2.5 5.1 5.6.8-4 3.9.9 5.6L12 16.6l-5 2.6.9-5.6-4-3.9 5.6-.8z"/>',
  users: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3 2.8-4.6 5.5-4.6s4.9 1.6 5.5 4.6M15.5 5.6a3 3 0 0 1 0 5.8M17.5 14.6c1.6.6 2.6 2 3 4.4"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  right: '<path d="m9 6 6 6-6 6"/>', left: '<path d="m15 6-6 6 6 6"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  out: '<path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14M10 8l-4 4 4 4M6 12h10"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>',
};
const ui = (n, c = '') => `<svg class="u ${c}" viewBox="0 0 24 24" aria-hidden="true">${UI[n]}</svg>`;
const PAGE = 'M7 2.5h7.5L20 8v10.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-13a3 3 0 0 1 3-3z';
const TI = {
  doc: '<rect x="4" y="2.5" width="16" height="19" rx="3" fill="currentColor"/><path d="M8 8.5h8M8 12h8M8 15.5h5" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>',
  sheet: '<rect x="4" y="2.5" width="16" height="19" rx="3" fill="currentColor"/><path d="M7.5 9h9v7.5h-9zM12 9v7.5M7.5 12.75h9" fill="none" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/>',
  slide: '<rect x="4" y="2.5" width="16" height="19" rx="3" fill="currentColor"/><rect x="7.5" y="9" width="9" height="6.5" rx="1" fill="none" stroke="#fff" stroke-width="1.6"/>',
  form: '<rect x="4" y="2.5" width="16" height="19" rx="3" fill="currentColor"/><circle cx="8.6" cy="9" r="1.1" fill="#fff"/><circle cx="8.6" cy="12.5" r="1.1" fill="#fff"/><circle cx="8.6" cy="16" r="1.1" fill="#fff"/><path d="M11.5 9h4.5M11.5 12.5h4.5M11.5 16h4.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>',
  pdf: `<path d="${PAGE}" fill="currentColor"/><path d="M14.5 2.5V6a2 2 0 0 0 2 2H20" fill="#fff" fill-opacity=".45"/><path d="M8 13h8M8 16.5h5.5" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>`,
  image: '<rect x="3" y="4" width="18" height="16" rx="3" fill="currentColor"/><circle cx="9" cy="9.5" r="1.7" fill="#fff"/><path d="m5.5 17.5 4.5-4.5 3 3 2.5-2.5 3 4" fill="none" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>',
  video: '<rect x="3" y="4" width="18" height="16" rx="3" fill="currentColor"/><path d="M10 8.8v6.4l5.2-3.2z" fill="#fff"/>',
  folder: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.6c.6 0 1.2.3 1.6.7L12 7h6.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" fill="currentColor"/>',
  file: `<path d="${PAGE}" fill="currentColor"/><path d="M14.5 2.5V6a2 2 0 0 0 2 2H20" fill="#fff" fill-opacity=".45"/>`,
};
const icon = (k, s = 18) => `<svg class="ti t-${k}" viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true">${TI[k]}</svg>`;

/* ---------- file kinds and views ---------- */
const G = 'application/vnd.google-apps.';
const MIME = { doc: G + 'document', sheet: G + 'spreadsheet', slide: G + 'presentation', form: G + 'form', folder: G + 'folder' };
function kindOf(m = '') {
  for (const k in MIME) if (m === MIME[k]) return k;
  if (m === 'application/pdf') return 'pdf';
  if (m.startsWith('image/') || m === G + 'drawing') return 'image';
  if (m.startsWith('video/')) return 'video';
  if (/spreadsheet|excel|csv/.test(m)) return 'sheet';
  if (/wordprocessing|msword|opendocument\.text|rtf/.test(m)) return 'doc';
  if (/presentation|powerpoint/.test(m)) return 'slide';
  return 'file';
}
const KIND = {
  doc: ['Document', 'Documents', 'Docs'], sheet: ['Spreadsheet', 'Spreadsheets', 'Sheets'], slide: ['Presentation', 'Presentations', 'Slides'],
  form: ['Form', 'Forms', 'Forms'], pdf: ['PDF', 'PDFs', 'Drive'], image: ['Image', 'Images', 'Drive'], video: ['Video', 'Videos', 'Drive'],
  folder: ['Folder', 'Folders', 'Drive'], file: ['File', 'Files', 'Drive'],
};
const NOT_TRASH = 'trashed=false';
const VIEWS = {
  home: { label: 'Home', ico: 'home', q: `${NOT_TRASH} and mimeType!='${MIME.folder}'`, t: f => kindOf(f.mimeType) !== 'folder', sub: 'Everything you’ve touched lately, across Docs, Sheets, Slides and Drive.' },
  starred: { label: 'Starred', ico: 'star', q: `starred=true and ${NOT_TRASH}`, t: f => f.starred, sub: 'The files you’ve starred, kept close.' },
  shared: { label: 'Shared with me', ico: 'users', q: `sharedWithMe=true and ${NOT_TRASH}`, t: f => f.sharedWithMe, sub: 'Files other people have shared with you.' },
};
const LIB = { docs: 'doc', sheets: 'sheet', slides: 'slide', forms: 'form', pdfs: 'pdf', images: 'image', videos: 'video', folders: 'folder' };
const KQ = {
  doc: `mimeType='${MIME.doc}'`, sheet: `mimeType='${MIME.sheet}'`, slide: `mimeType='${MIME.slide}'`, form: `mimeType='${MIME.form}'`,
  pdf: "mimeType='application/pdf'", image: `(mimeType contains 'image/' or mimeType='${G}drawing')`, video: "mimeType contains 'video/'", folder: `mimeType='${MIME.folder}'`,
};
const SUBS = { doc: 'Every Google Doc in your Drive.', sheet: 'Every Google Sheet in your Drive.', slide: 'Every Google Slides deck in your Drive.', form: 'Your Google Forms.', pdf: 'PDFs stored in Drive.', image: 'Photos, screenshots and drawings.', video: 'Recordings and video files.', folder: 'Your folders. Open one to browse inside it.' };
for (const [id, k] of Object.entries(LIB)) VIEWS[id] = { label: KIND[k][1], kind: k, q: `${KQ[k]} and ${NOT_TRASH}`, t: f => kindOf(f.mimeType) === k, sub: SUBS[k] };
const viewFor = k => Object.keys(LIB).find(id => LIB[id] === k);
const SORTS = { modified: ['Last modified', 'modifiedTime desc', 'modifiedTime'], opened: ['Last opened by me', 'viewedByMeTime desc', 'viewedByMeTime'], name: ['Name', 'name_natural', null] };

/* ---------- state ---------- */
const S = {
  live: false, token: null, user: null, quota: null,
  view: 'home', trail: [], query: '',
  sort: SORTS[store.get('sort')] ? store.get('sort') : 'modified', layout: store.get('layout', 'grid') === 'list' ? 'list' : 'grid',
  files: [], next: null, busy: false, err: null, req: 0, seen: new Set(), cache: new Map(),
};
const loadedImgs = new Set();
let ci = 0;
const clientId = () => String(CFG.clientId || store.get('cid', '') || '').trim();
const seedCache = () => { S.cache.clear(); if (!S.live) DEMO.files.forEach(f => S.cache.set(f.id, f)); };

/* ---------- data ---------- */
async function api(path, params) {
  const u = new URL('https://www.googleapis.com/drive/v3/' + path);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  let r;
  try { r = await fetch(u, { headers: { Authorization: 'Bearer ' + S.token } }); }
  catch { throw new Error('Couldn’t reach Google Drive. Check your connection and try again.'); }
  if (r.status === 401) { disconnect('Your Google session expired. Connect again to continue.'); throw new Error('Session expired'); }
  if (!r.ok) { let m = 'Google Drive returned ' + r.status; try { m = (await r.json()).error.message || m; } catch {} throw new Error(m); }
  return r.json();
}
function queryFor() {
  if (S.view === 'search') { const x = qesc(S.query); return { q: `${NOT_TRASH} and (name contains '${x}' or fullText contains '${x}')`, ob: null }; }
  if (S.view === 'folder') return { q: `'${qesc(S.trail.at(-1).id)}' in parents and ${NOT_TRASH}`, ob: 'folder,' + SORTS[S.sort][1] };
  return { q: VIEWS[S.view].q, ob: SORTS[S.sort][1] };
}
async function liveList(pageToken) {
  const { q, ob } = queryFor();
  const p = { q, pageSize: 60, fields: FIELDS, includeItemsFromAllDrives: true, supportsAllDrives: true, spaces: 'drive' };
  if (ob) p.orderBy = ob;
  if (pageToken) p.pageToken = pageToken;
  const r = await api('files', p);
  return { files: r.files || [], next: r.nextPageToken || null };
}
function sortLocal(a) {
  const key = SORTS[S.sort][2];
  a.sort(key ? (x, y) => String(y[key] || '').localeCompare(String(x[key] || '')) : (x, y) => x.name.localeCompare(y.name, undefined, { numeric: true }));
  if (S.view === 'folder') a.sort((x, y) => (kindOf(y.mimeType) === 'folder') - (kindOf(x.mimeType) === 'folder'));
  return a;
}
function demoList() {
  return new Promise(res => setTimeout(() => {
    let a = DEMO.files.slice();
    if (S.view === 'search') { const x = S.query.toLowerCase(); a = a.filter(f => f.name.toLowerCase().includes(x)); }
    else if (S.view === 'folder') { const id = S.trail.at(-1).id; a = a.filter(f => f.parents?.includes(id)); }
    else a = a.filter(VIEWS[S.view].t);
    res({ files: sortLocal(a), next: null });
  }, 420));
}
async function load(reset) {
  if (reset) { S.req++; S.files = []; S.next = null; S.err = null; S.seen.clear(); S.busy = false; }
  else if (S.busy || !S.next) return;
  const my = S.req;
  S.busy = true;
  if (reset) renderContent();
  else $('#view').insertAdjacentHTML('beforeend', '<div class="more" id="more"><span class="spin"></span></div>');
  try {
    const r = S.live ? await liveList(S.next) : await demoList();
    if (my !== S.req) return;
    S.files.push(...r.files);
    r.files.forEach(f => S.cache.set(f.id, f));
    S.next = r.next;
  } catch (e) {
    if (my === S.req) S.err = e.message || String(e);
  } finally {
    if (my === S.req) { S.busy = false; renderContent(); }
  }
}

/* ---------- chrome ---------- */
function renderNav() {
  const items = ['home', 'starred', 'shared', '|Library', ...Object.keys(LIB)];
  $('#nav').innerHTML = '<i class="pill"></i>' + items.map(id => id[0] === '|' ? `<div class="lbl">${id.slice(1)}</div>`
    : `<a href="#${id}" data-go="${id}">${VIEWS[id].kind ? icon(VIEWS[id].kind, 18) : ui(VIEWS[id].ico)}<span>${esc(VIEWS[id].label)}</span></a>`).join('');
}
function syncNav() {
  const id = S.view === 'folder' ? 'folders' : S.view, pill = $('#nav .pill');
  let on = null;
  for (const a of $$('#nav a')) { const m = a.dataset.go === id; a.classList.toggle('on', m); m ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (m) on = a; }
  if (on) { pill.style.opacity = 1; pill.style.transform = `translateY(${on.offsetTop}px)`; pill.style.height = on.offsetHeight + 'px'; }
  else pill.style.opacity = 0;
}
function renderCrumbs() {
  const sep = ui('right', 'sep');
  const root = (S.live ? `<span class="root">${esc(S.user?.displayName ? S.user.displayName.split(' ')[0] + '’s Drive' : 'My Drive')}</span>` : '<span class="root">Sample workspace</span>') + ui('right', 'sep root');
  let h;
  if (S.view === 'folder') h = `<button data-go="folders">Folders</button>` + S.trail.map((t, i) => sep + (i === S.trail.length - 1 ? `<b>${esc(t.name)}</b>` : `<button data-trail="${i}">${esc(t.name)}</button>`)).join('');
  else if (S.view === 'search') h = `${root}<b>Search</b>`;
  else h = `${root}<b>${esc(VIEWS[S.view].label)}</b>`;
  $('#crumbs').innerHTML = h;
}
function renderAccount() {
  const q = S.live ? S.quota : DEMO.quota;
  let h = '';
  if (q && q.usage != null) {
    const u = +q.usage, l = +q.limit || 0;
    h += `<div class="quota"><div class="qrow"><b>Storage</b><small>${fmtSize(u)}${l ? ' of ' + fmtSize(l) : ' used'}</small></div><div class="tr"><i style="width:${l ? Math.min(100, u / l * 100).toFixed(1) : 4}%"></i></div></div>`;
  }
  h += S.live
    ? `<div class="acct">${avatar(S.user?.displayName || 'You', S.user?.photoLink)}<div class="who"><b>${esc(S.user?.displayName || 'Connected')}</b><small>${esc(S.user?.emailAddress || 'Google Workspace')}</small></div><button class="icb" data-act="signout" title="Sign out" aria-label="Sign out">${ui('out')}</button></div>`
    : `<div class="acct">${avatar('Sample workspace')}<div class="who"><b>Sample workspace</b><small>Illustrative files</small></div></div><button class="btn primary wide" data-act="connect">Connect Google Workspace</button>`;
  $('#foot').innerHTML = h;
}
function renderChrome() {
  syncNav(); renderCrumbs(); renderAccount();
  $('#sortLab').textContent = SORTS[S.sort][0];
  $('#sortWrap').hidden = S.view === 'search';
  const seg = $('#seg'); seg.dataset.v = S.layout;
  $$('button', seg).forEach(b => b.setAttribute('aria-pressed', b.dataset.layout === S.layout));
  let dismissed = false; try { dismissed = sessionStorage.getItem('folio.banner') === '1'; } catch {}
  $('#banner').innerHTML = S.live || dismissed ? '' :
    `<div class="banner">${ui('info')}<span><b>You’re looking at a sample workspace.</b> Connect Google Workspace to bring in your own Docs, Sheets, Slides and Drive files.</span><button class="btn primary" data-act="connect">Connect</button><button class="icb" data-act="dismiss" aria-label="Dismiss">${ui('x')}</button></div>`;
}

/* ---------- content ---------- */
function thumbImg(f) {
  const url = S.live ? (f.thumbnailLink ? f.thumbnailLink.replace(/=s\d+$/, '=s800') : null) : f.thumb;
  return url ? `<img src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" class="${loadedImgs.has(url) ? 'in' : ''}">` : '';
}
const folderArt = () => `<span class="fold"><svg viewBox="0 0 120 92" aria-hidden="true"><path d="M8 16a7 7 0 0 1 7-7h27l9 9h54a7 7 0 0 1 7 7v54a7 7 0 0 1-7 7H15a7 7 0 0 1-7-7z" style="fill:var(--kc)" opacity=".45"/><g class="pp"><rect x="20" y="20" width="80" height="54" rx="3" fill="#fff"/><rect x="28" y="30" width="44" height="4" rx="2" fill="#d5d8dc"/><rect x="28" y="38" width="60" height="4" rx="2" fill="#e4e6e9"/></g><path d="M6 38a7 7 0 0 1 7-7h94a7 7 0 0 1 7 7v40a7 7 0 0 1-7 7H13a7 7 0 0 1-7-7z" style="fill:var(--kc)"/></svg></span>`;
function ownerName(f) { const o = f.owners?.[0]; return !o ? '' : o.me ? 'You' : o.displayName; }
function metaLine(f) {
  const t = S.sort === 'opened' && f.viewedByMeTime ? 'Opened ' + ago(f.viewedByMeTime) : 'Edited ' + ago(f.modifiedTime);
  const o = ownerName(f);
  return o && o !== 'You' ? `${t} · ${o}` : t;
}
function card(f, big) {
  const k = kindOf(f.mimeType), key = f.id + (big ? ':b' : ''), fresh = !S.seen.has(key);
  return `<article class="card k-${k}${big ? ' big' : ''}${fresh ? ' new' : ''}" data-id="${esc(f.id)}" data-key="${esc(key)}" tabindex="0" style="--i:${Math.min(ci++, 16)}" aria-label="${esc(f.name)}, ${KIND[k][0]}">
<div class="thumb">${k === 'folder' ? folderArt() : `<span class="ph">${icon(k, 44)}</span>${thumbImg(f)}<span class="peek">${ui('eye')}Preview</span>`}</div>
<div class="cap">${icon(k, 18)}<div class="nm"><b>${esc(f.name)}</b><small>${esc(metaLine(f))}</small></div>${f.starred ? `<span class="st" title="Starred">${ui('starf')}</span>` : ''}</div></article>`;
}
function bucket(iso) {
  if (!iso) return 'Never opened';
  const d = new Date(iso), t = new Date(), sod = new Date(t.getFullYear(), t.getMonth(), t.getDate()).getTime(), x = d.getTime();
  if (x >= sod) return 'Today';
  if (x >= sod - 864e5) return 'Yesterday';
  if (x >= sod - 6 * 864e5) return 'Previous 7 days';
  if (d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth()) return 'Earlier this month';
  return d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
}
function groups(files) {
  if (S.view === 'folder') {
    const fo = files.filter(f => kindOf(f.mimeType) === 'folder'), fi = files.filter(f => kindOf(f.mimeType) !== 'folder');
    return [fo.length && { t: 'Folders', f: fo }, fi.length && { t: 'Files', f: fi }].filter(Boolean);
  }
  const key = SORTS[S.sort][2];
  if (S.view === 'search' || !key) return [{ t: null, f: files }];
  const out = [];
  for (const f of files) { const t = bucket(f[key]); const g = out.at(-1); g && g.t === t ? g.f.push(f) : out.push({ t, f: [f] }); }
  return out;
}
function listTable(files) {
  return `<table class="tbl stack"><thead><tr><th>Name</th><th>Owner</th><th>${S.sort === 'opened' ? 'Opened by me' : 'Last modified'}</th><th class="r">Size</th></tr></thead><tbody>${files.map(f => {
    const k = kindOf(f.mimeType), key = f.id + ':r', fresh = !S.seen.has(key), o = f.owners?.[0];
    return `<tr class="row${fresh ? ' new' : ''}" data-id="${esc(f.id)}" data-key="${esc(key)}" tabindex="0" style="--i:${Math.min(ci++, 20)}"><td><div class="n">${icon(k, 20)}<span>${esc(f.name)}</span>${f.starred ? `<span class="st">${ui('starf')}</span>` : ''}</div></td><td><div class="o">${o ? avatar(o.displayName, o.photoLink, 's') + esc(o.me ? 'You' : o.displayName) : '—'}</div></td><td>${esc(ago(S.sort === 'opened' ? f.viewedByMeTime : f.modifiedTime) || '—')}</td><td class="r">${f.size ? fmtSize(+f.size) : '—'}</td></tr>`;
  }).join('')}</tbody></table>`;
}
function filesBody(files) {
  return groups(files).map(g => `<section class="sec">${g.t ? `<div class="sh"><h2>${esc(g.t)}</h2><span class="ct">${g.f.length}</span></div>` : ''}${S.layout === 'list' ? listTable(g.f) : `<div class="grid">${g.f.map(f => card(f)).join('')}</div>`}</section>`).join('');
}
function homeBody() {
  const recent = S.files.filter(f => f.viewedByMeTime).sort((a, b) => b.viewedByMeTime.localeCompare(a.viewedByMeTime)).slice(0, 6);
  const freshTiles = !S.seen.has('tiles');
  const tiles = ['doc', 'sheet', 'slide', 'pdf', 'image', 'form'].map((k, i) => {
    const latest = S.files.find(f => kindOf(f.mimeType) === k);
    return `<button class="tile k-${k}${freshTiles ? ' new' : ''}" data-go="${viewFor(k)}" style="--i:${i}"><span class="ico">${icon(k, 24)}</span><span><b>${KIND[k][1]}</b><small>${latest ? 'Latest: ' + esc(latest.name) : 'Browse ' + KIND[k][1].toLowerCase()}</small></span>${ui('arrow')}</button>`;
  }).join('');
  return (recent.length ? `<section class="sec"><div class="sh"><h2>Jump back in</h2><div class="sh-nav"><button class="icb" data-scroll="-1" aria-label="Scroll back">${ui('left')}</button><button class="icb" data-scroll="1" aria-label="Scroll forward">${ui('right')}</button></div></div><div class="rail">${recent.map(f => card(f, true)).join('')}</div></section>` : '')
    + `<section class="sec"><div class="sh"><h2>Browse by type</h2></div><div class="tiles">${tiles}</div></section>`
    + filesBody(S.files);
}
function viewHead() {
  let t, p;
  if (S.view === 'search') { t = `Results for “${esc(S.query)}”`; p = S.live ? 'Matching file names and contents across your Drive.' : 'Matching file names in the sample workspace.'; }
  else if (S.view === 'folder') { t = esc(S.trail.at(-1).name); p = S.trail.length > 1 ? 'In ' + S.trail.slice(0, -1).map(x => esc(x.name)).join(' / ') : 'Folder'; }
  else { t = esc(VIEWS[S.view].label); p = VIEWS[S.view].sub; }
  return `<div class="vh"><h1>${t}</h1><p>${p}</p></div>`;
}
function emptyState() {
  const k = VIEWS[S.view]?.kind || (S.view === 'folder' ? 'folder' : 'file');
  const m = { starred: ['Nothing starred yet', 'Star files in Google Drive and they’ll gather here.'], search: ['No results', 'Try a shorter search, or a word that appears inside the document.'], folder: ['This folder is empty', 'Files added to it in Drive will show up here.'], shared: ['Nothing shared with you yet', 'When someone shares a file with you, it appears here.'] }[S.view]
    || [`No ${KIND[k][1].toLowerCase()} yet`, 'Files you create or upload in Google Drive will appear here.'];
  return `<div class="state"><div class="art">${icon(k, 30)}</div><h3>${m[0]}</h3><p>${m[1]}</p></div>`;
}
function renderContent() {
  ci = 0;
  let body;
  if (S.err) body = `<div class="state"><div class="art">${ui('info')}</div><h3>Couldn’t load your files</h3><p>${esc(S.err)}</p><button class="btn" data-act="retry">${ui('refresh')}Try again</button></div>`;
  else if (!S.files.length && S.busy) body = `<div class="sec"><div class="grid">${Array.from({ length: 12 }, () => '<div class="card sk"><div class="thumb"></div><div class="bar"></div><div class="bar"></div></div>').join('')}</div></div>`;
  else if (!S.files.length) body = emptyState();
  else body = S.view === 'home' ? homeBody() : filesBody(S.files);
  $('#view').innerHTML = viewHead() + body + '<div id="sentinel"></div>';
  $$('#view [data-key]').forEach(el => S.seen.add(el.dataset.key));
  if (S.view === 'home' && S.files.length) S.seen.add('tiles');
  io.disconnect();
  if (S.next) io.observe($('#sentinel'));
}
const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) load(false); }, { rootMargin: '800px' });

/* ---------- navigation ---------- */
function transition(fn) {
  if (document.startViewTransition && !reduced.matches) document.startViewTransition(fn);
  else fn();
}
function go(view) {
  if (view !== 'folder') S.trail = [];
  if (view !== 'search') S.query = '';
  S.view = view;
  if (VIEWS[view]) try { history.replaceState(null, '', '#' + view); } catch {}
  $('#app').classList.remove('open');
  $('#main').scrollTop = 0;
  transition(() => { renderChrome(); load(true); });
}
function enterFolder(f) {
  if (S.view === 'folder') {
    const i = S.trail.findIndex(t => t.id === f.id);
    S.trail = i >= 0 ? S.trail.slice(0, i + 1) : [...S.trail, { id: f.id, name: f.name }];
  } else S.trail = [{ id: f.id, name: f.name }];
  go('folder');
}
function activate(f, el) {
  if (kindOf(f.mimeType) === 'folder') return enterFolder(f);
  openPreview(f, el ? (el.querySelector('.thumb') || el) : null);
}

/* ---------- quick look ---------- */
const P = { list: [], i: 0, f: null, ret: null, closing: false };
const appName = k => KIND[k][2];
function previewUrl(f) {
  const id = encodeURIComponent(f.id), k = kindOf(f.mimeType);
  if (f.mimeType === MIME.doc) return `https://docs.google.com/document/d/${id}/preview`;
  if (f.mimeType === MIME.sheet) return `https://docs.google.com/spreadsheets/d/${id}/preview`;
  if (f.mimeType === MIME.slide) return `https://docs.google.com/presentation/d/${id}/preview`;
  return `https://drive.google.com/file/d/${id}/preview` + (k === 'video' ? '?autoplay=0' : '');
}
function infoHtml(f, k) {
  const o = f.owners?.[0], lm = f.lastModifyingUser, par = f.parents?.[0];
  const loc = par ? (S.cache.get(par)?.name || (par === 'root' || !S.live ? 'My Drive' : '—')) : '—';
  const rows = [
    ['Type', esc(KIND[k][0])],
    ['Owner', o ? `<span class="o">${avatar(o.displayName, o.photoLink, 's')}${esc(o.me ? 'You' : o.displayName)}</span>` : '—'],
    ['Modified', esc(fullDate(f.modifiedTime)) + (lm ? `<br><small>by ${esc(lm.me ? 'you' : lm.displayName)}</small>` : '')],
    ['Opened', f.viewedByMeTime ? esc(fullDate(f.viewedByMeTime)) : 'Not yet'],
    ['Created', esc(fullDate(f.createdTime))],
    ['Size', f.size ? fmtSize(+f.size) : '—'],
    ['Location', esc(loc)],
    ['Access', f.shared || f.sharedWithMe ? 'Shared' : 'Only you'],
  ];
  return `<div class="pi-in"><h4>Details</h4><dl>${rows.map(([t, v]) => `<dt>${t}</dt><dd>${v}</dd>`).join('')}</dl><h4>Actions</h4><div class="acts"><button class="btn" data-act="copy">${ui('link')}Copy link</button>${S.live && f.webContentLink ? `<a class="btn" href="${esc(f.webContentLink)}" target="_blank" rel="noopener">${ui('dl')}Download</a>` : ''}</div>${S.live ? '' : '<p class="note">This is a sample file. Connect Google Workspace to preview your real documents here.</p>'}</div>`;
}
function fillPreview(dir) {
  const f = P.list[P.i], k = kindOf(f.mimeType), pv = $('#pv'), st = $('#pvStage');
  P.f = f;
  pv.style.setProperty('--kc', `var(--${k})`);
  $('#pvIco').innerHTML = icon(k, 24);
  $('#pvName').textContent = f.name;
  $('#pvMeta').textContent = [KIND[k][0], 'Edited ' + ago(f.modifiedTime), ownerName(f)].filter(Boolean).join(' · ');
  $('#pvN').textContent = P.list.length > 1 ? `${P.i + 1} of ${P.list.length}` : '';
  $('#pvPrev').disabled = P.i <= 0;
  $('#pvNext').disabled = P.i >= P.list.length - 1;
  $('#pvOpenL').textContent = 'Open in ' + appName(k);
  $('#pvOpen').href = S.live && f.webViewLink ? f.webViewLink : '#';
  $('#pvInfo').innerHTML = infoHtml(f, k);
  st.classList.remove('ready');
  if (S.live) {
    st.innerHTML = '<div class="ld"><span class="spin"></span><span>Loading preview…</span></div>';
    const fr = document.createElement('iframe');
    fr.title = 'Preview of ' + f.name;
    fr.allow = 'autoplay; fullscreen';
    fr.addEventListener('load', () => st.classList.add('ready'), { once: true });
    fr.src = previewUrl(f);
    st.append(fr);
  } else {
    st.innerHTML = DEMO.render(f, icon(k, 56), f.size ? fmtSize(+f.size) : '');
    st.classList.add('ready');
  }
  st.scrollTop = 0;
  if (dir && !reduced.matches) st.animate([{ opacity: 0, transform: `translateX(${dir * 30}px)` }, { opacity: 1, transform: 'none' }], { duration: 340, easing: EASE });
}
function openPreview(f, src) {
  P.list = S.files.filter(x => kindOf(x.mimeType) !== 'folder');
  P.i = P.list.findIndex(x => x.id === f.id);
  if (P.i < 0) { P.list = [f]; P.i = 0; }
  P.ret = document.activeElement; P.closing = false;
  const pv = $('#pv'), win = $('.pv-win');
  pv.classList.toggle('noinfo', innerWidth < 760 || store.get('noinfo', false));
  pv.hidden = false;
  fillPreview(0);
  if (!reduced.matches) {
    $('.pv-scrim').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease' });
    const a = src?.getBoundingClientRect(), b = win.getBoundingClientRect();
    if (a && a.width) win.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`, opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: EASE });
    else win.animate([{ transform: 'translateY(14px) scale(.97)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: EASE });
    for (const el of [$('.pv-head'), $('.pv-body')]) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, delay: 200, fill: 'backwards', easing: 'ease' });
  }
  $('#pvClose').focus({ preventScroll: true });
}
function closePreview() {
  if (P.closing) return;
  P.closing = true;
  const pv = $('#pv'), win = $('.pv-win'), scrim = $('.pv-scrim');
  const done = () => {
    pv.hidden = true; $('#pvStage').innerHTML = '';
    [win, scrim].forEach(el => el.getAnimations().forEach(a => a.cancel()));
    const back = P.f && document.querySelector(`[data-id="${CSS.escape(P.f.id)}"]`);
    (back || P.ret)?.focus?.({ preventScroll: true });
  };
  if (reduced.matches) return done();
  const el = document.querySelector(`.card[data-id="${CSS.escape(P.f.id)}"] .thumb`), a = el?.getBoundingClientRect(), b = win.getBoundingClientRect();
  const vis = a && a.width && a.bottom > 0 && a.top < innerHeight;
  scrim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
  const anim = vis
    ? win.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .55 }, { transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`, opacity: 0 }], { duration: 400, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' })
    : win.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.97)' }], { duration: 220, fill: 'forwards' });
  anim.onfinish = done;
}
function step(d) { const n = P.i + d; if (n < 0 || n >= P.list.length) return; P.i = n; fillPreview(d); }

/* ---------- command palette ---------- */
let palItems = [], palSel = 0, palTimer = 0, palRemote = [];
function openPal() {
  const p = $('#pal'); if (!p.hidden) return;
  p.hidden = false; palRemote = []; palSel = 0;
  $('#palIn').value = ''; renderPal(); $('#palIn').focus();
}
const closePal = () => { $('#pal').hidden = true; };
function renderPal() {
  const x = $('#palIn').value.trim(), lx = x.toLowerCase(), pool = [...S.cache.values()];
  let files;
  if (lx) { const m = new Map(); for (const f of [...palRemote, ...pool]) if (f.name.toLowerCase().includes(lx) && !m.has(f.id)) m.set(f.id, f); files = [...m.values()].slice(0, 8); }
  else files = pool.filter(f => f.viewedByMeTime && kindOf(f.mimeType) !== 'folder').sort((a, b) => b.viewedByMeTime.localeCompare(a.viewedByMeTime)).slice(0, 5);
  const navs = Object.keys(VIEWS).filter(id => !lx || VIEWS[id].label.toLowerCase().includes(lx)).slice(0, lx ? 4 : 11);
  const item = (ic, label, meta) => { return `<button class="pal-i" data-pi="${palItems.length - 1}" role="option">${ic}<span>${label}</span><small>${meta}</small></button>`; };
  palItems = []; let h = '';
  if (lx) { palItems.push({ t: 'search', q: x }); h += '<div class="pal-g">Search</div>' + item(ui('search'), `Search ${S.live ? 'Drive' : 'files'} for “${esc(x)}”`, ''); }
  if (files.length) { h += `<div class="pal-g">${lx ? 'Files' : 'Recently opened'}</div>`; for (const f of files) { palItems.push({ t: 'file', f }); h += item(icon(kindOf(f.mimeType), 18), esc(f.name), esc(ago(f.viewedByMeTime || f.modifiedTime))); } }
  if (navs.length) { h += '<div class="pal-g">Go to</div>'; for (const id of navs) { palItems.push({ t: 'go', id }); h += item(VIEWS[id].kind ? icon(VIEWS[id].kind, 18) : ui(VIEWS[id].ico), esc(VIEWS[id].label), ''); } }
  $('#palList').innerHTML = h || `<div class="pal-empty">No matches for “${esc(x)}”</div>`;
  palSel = Math.max(0, Math.min(palSel, palItems.length - 1));
  markPal();
}
function markPal() {
  for (const b of $$('.pal-i')) { const on = +b.dataset.pi === palSel; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); if (on) b.scrollIntoView({ block: 'nearest' }); }
}
function runPal(i) {
  const it = palItems[i]; if (!it) return;
  closePal();
  if (it.t === 'search') { S.query = it.q; go('search'); }
  else if (it.t === 'go') go(it.id);
  else activate(it.f, document.querySelector(`.card[data-id="${CSS.escape(it.f.id)}"]`));
}
function palInput() {
  palSel = 0; renderPal();
  const x = $('#palIn').value.trim();
  clearTimeout(palTimer);
  if (!S.live || x.length < 2) return;
  palTimer = setTimeout(async () => {
    try {
      const r = await api('files', { q: `${NOT_TRASH} and name contains '${qesc(x)}'`, pageSize: 8, fields: FIELDS, includeItemsFromAllDrives: true, supportsAllDrives: true });
      if ($('#palIn').value.trim() !== x) return;
      palRemote = r.files || []; palRemote.forEach(f => S.cache.set(f.id, f)); renderPal();
    } catch {}
  }, 240);
}

/* ---------- auth ---------- */
let tokenClient = null, tokenClientId = '';
function loadGIS() {
  return new Promise((res, rej) => {
    if (window.google?.accounts?.oauth2) return res();
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    s.onload = () => window.google?.accounts?.oauth2 ? res() : rej(new Error('blocked'));
    s.onerror = () => rej(new Error('blocked'));
    setTimeout(() => rej(new Error('timeout')), 8000);
    document.head.append(s);
  });
}
function openSetup() {
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  $('#setupOrigin').textContent = local ? location.origin : 'http://localhost:5173';
  $('#cid').value = clientId();
  $('#setup').hidden = false;
  $('#cid').focus();
}
async function connect() {
  const id = clientId();
  if (!id) return openSetup();
  try { await loadGIS(); }
  catch { toast('Google sign-in can’t load on this page. Run Folio from your own computer to connect (see README).'); return; }
  if (!tokenClient || tokenClientId !== id) {
    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: id, scope: SCOPE, callback: onToken,
      error_callback: e => toast(e?.type === 'popup_closed' ? 'Sign-in window closed before finishing.' : e?.type === 'popup_failed_to_open' ? 'Your browser blocked the sign-in window. Allow pop-ups and try again.' : 'Sign-in didn’t complete.'),
    });
    tokenClientId = id;
  }
  tokenClient.requestAccessToken();
}
function onToken(r) {
  if (r.error) { toast('Google declined the request: ' + r.error); return; }
  if (!google.accounts.oauth2.hasGrantedAllScopes(r, SCOPE)) { toast('Folio needs read access to Drive to show your files.'); return; }
  S.token = r.access_token;
  try { sessionStorage.setItem('folio.tok', JSON.stringify({ t: r.access_token, exp: Date.now() + (r.expires_in - 60) * 1000 })); } catch {}
  enterLive(true);
}
async function enterLive(fresh) {
  S.live = true; seedCache();
  go(VIEWS[S.view] ? S.view : 'home');
  try {
    const a = await api('about', { fields: 'user(displayName,emailAddress,photoLink),storageQuota' });
    S.user = a.user; S.quota = a.storageQuota;
    renderAccount(); renderCrumbs();
    if (fresh) toast(`Connected as ${a.user?.emailAddress || a.user?.displayName || 'your Google account'}.`);
  } catch {}
}
function disconnect(msg) {
  S.live = false; S.token = null; S.user = null; S.quota = null;
  try { sessionStorage.removeItem('folio.tok'); } catch {}
  seedCache(); go('home');
  if (msg) toast(msg);
}

/* ---------- misc ---------- */
let toastT = 0;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 4200); }
const isTyping = el => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
function toggleSortMenu(force) {
  const m = $('#sortMenu'), open = force ?? m.hidden;
  m.hidden = !open; $('#sortBtn').setAttribute('aria-expanded', open);
  if (open) m.innerHTML = Object.entries(SORTS).map(([k, v]) => `<button role="menuitemradio" aria-checked="${k === S.sort}" data-sort="${k}">${v[0]}${k === S.sort ? ui('check') : ''}</button>`).join('');
}
const ACT = {
  connect: connect, palette: openPal, retry: () => load(true),
  signout() { try { google.accounts.oauth2.revoke(S.token, () => {}); } catch {} disconnect('Signed out. Your files are no longer shown.'); },
  dismiss() { try { sessionStorage.setItem('folio.banner', '1'); } catch {} $('#banner').innerHTML = ''; },
  drawer() { $('#app').classList.toggle('open'); },
  sort() { toggleSortMenu(); },
  'close-pv': closePreview, prev: () => step(-1), next: () => step(1), 'close-pal': closePal,
  'close-setup'() { $('#setup').hidden = true; },
  info() { const pv = $('#pv'); pv.classList.toggle('noinfo'); if (innerWidth >= 760) store.set('noinfo', pv.classList.contains('noinfo')); },
  open(e) { if (!S.live) { e.preventDefault(); toast('This is a sample file. Connect Google Workspace to open your own files.'); } },
  async copy() {
    if (!S.live || !P.f?.webViewLink) return toast('Sample files don’t have links. Connect Google Workspace to copy real ones.');
    try { await navigator.clipboard.writeText(P.f.webViewLink); toast('Link copied.'); } catch { toast('Couldn’t copy. Your browser blocked clipboard access.'); }
  },
};

/* ---------- events ---------- */
document.addEventListener('click', e => {
  if (!e.target.closest('#sortWrap')) toggleSortMenu(false);
  const t = e.target.closest('[data-go],[data-trail],[data-act],[data-id],[data-scroll],[data-layout],[data-sort],[data-pi]');
  if (!t) return;
  const d = t.dataset;
  if (d.go) { e.preventDefault(); go(d.go); }
  else if (d.trail != null) { S.trail = S.trail.slice(0, +d.trail + 1); go('folder'); }
  else if (d.act) ACT[d.act]?.(e, t);
  else if (d.id) { const f = S.cache.get(d.id); if (f) activate(f, t); }
  else if (d.scroll) { const r = t.closest('.sec').querySelector('.rail'); r.scrollBy({ left: +d.scroll * r.clientWidth * .8, behavior: reduced.matches ? 'auto' : 'smooth' }); }
  else if (d.layout) { if (d.layout !== S.layout) { S.layout = d.layout; store.set('layout', S.layout); S.seen.clear(); transition(() => { renderChrome(); renderContent(); }); } }
  else if (d.sort) { toggleSortMenu(false); if (d.sort !== S.sort) { S.sort = d.sort; store.set('sort', S.sort); renderChrome(); load(true); } }
  else if (d.pi != null) runPal(+d.pi);
});
$('#view').addEventListener('keydown', e => {
  const t = e.target.closest('[data-id]');
  if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); const f = S.cache.get(t.dataset.id); if (f) activate(f, t); }
});
$('#palList').addEventListener('mousemove', e => { const b = e.target.closest('[data-pi]'); if (b && +b.dataset.pi !== palSel) { palSel = +b.dataset.pi; markPal(); } });
$('#palIn').addEventListener('input', palInput);
$('#palIn').addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = palItems.length; if (n) { palSel = (palSel + (e.key === 'ArrowDown' ? 1 : -1) + n) % n; markPal(); } }
  else if (e.key === 'Enter') { e.preventDefault(); runPal(palSel); }
});
document.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#pal').hidden ? openPal() : closePal(); return; }
  if (e.key === 'Escape') {
    if (!$('#pal').hidden) return closePal();
    if (!$('#setup').hidden) return ACT['close-setup']();
    if (!$('#pv').hidden) return closePreview();
    toggleSortMenu(false); $('#app').classList.remove('open'); return;
  }
  if (!$('#pv').hidden) {
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'i' && !isTyping(e.target)) ACT.info();
    return;
  }
  if (e.key === '/' && !isTyping(e.target) && $('#pal').hidden && $('#setup').hidden) { e.preventDefault(); openPal(); }
});
$('#cidForm').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#cid').value.trim();
  if (!/\.apps\.googleusercontent\.com$/.test(v)) { toast('That doesn’t look like an OAuth client ID. It ends in .apps.googleusercontent.com.'); return; }
  store.set('cid', v); $('#setup').hidden = true; connect();
});
$('#main').addEventListener('scroll', () => $('#top').classList.toggle('stuck', $('#main').scrollTop > 4), { passive: true });
document.addEventListener('load', e => { const t = e.target; if (t.tagName === 'IMG' && t.parentElement?.classList.contains('thumb')) { t.classList.add('in'); loadedImgs.add(t.getAttribute('src')); } }, true);
document.addEventListener('error', e => {
  const t = e.target; if (t.tagName !== 'IMG') return;
  if (t.parentElement?.classList.contains('thumb')) t.remove();
  else if (t.classList.contains('av')) { const n = t.dataset.n || '?', s = document.createElement('span'); s.className = t.className; s.style.setProperty('--h', hue(n)); s.textContent = initials(n); t.replaceWith(s); }
}, true);
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (VIEWS[h] && h !== S.view) go(h); });
addEventListener('resize', syncNav);
if (!/Mac|iPhone|iPad/.test(navigator.platform)) $('#kbd').textContent = 'Ctrl K';

/* ---------- start ---------- */
renderNav();
{ const h = location.hash.slice(1); S.view = VIEWS[h] ? h : 'home'; }
let saved = null; try { saved = JSON.parse(sessionStorage.getItem('folio.tok')); } catch {}
if (saved?.t && saved.exp > Date.now() && clientId()) { S.token = saved.t; enterLive(false); }
else { seedCache(); renderChrome(); load(true); }
requestAnimationFrame(() => requestAnimationFrame(() => $('#nav').classList.add('ready')));
}
