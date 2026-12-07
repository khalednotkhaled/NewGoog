'use strict';
const CFG = window.FOLIO_CONFIG || {}, DEMO = window.FOLIO_DEMO;
const SCOPE = 'https://www.googleapis.com/auth/drive.readonly';
const FILE_FIELDS = 'id,name,mimeType,quotaBytesUsed,modifiedTime,viewedByMeTime,createdTime,size,starred,shared,thumbnailLink,webViewLink,webContentLink,owners(displayName,photoLink,emailAddress,me),lastModifyingUser(displayName,me),parents';
const FIELDS = `nextPageToken,files(${FILE_FIELDS})`;
const WRITE = 'https://www.googleapis.com/auth/drive';
const CLASS_SCOPES = ['courses', 'coursework.me', 'courseworkmaterials', 'announcements', 'topics'].map(x => `https://www.googleapis.com/auth/classroom.${x}.readonly`);
const ACOLORS = ['#3a6ff0', '#d4457d', '#16a05c', '#e39a12', '#7a5af5', '#0f9fa0'];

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
  spark: '<path d="M11 3.5l1.9 5.1 5.1 1.9-5.1 1.9L11 17.5l-1.9-5.1L4 10.5l5.1-1.9z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
  ext: '<path d="M14 5h5v5M19 5l-8 8M17 14v4.5A1.5 1.5 0 0 1 15.5 20h-10A1.5 1.5 0 0 1 4 18.5v-10A1.5 1.5 0 0 1 5.5 7H10"/>', play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', down: '<path d="m6 9 6 6 6-6"/>',
  cap: '<path d="M2.5 9.5 12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5V16c0 1.4 2.5 3 5.5 3s5.5-1.6 5.5-3v-4.5M21.5 9.5V15"/>',
  disk: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M3.5 14h17M7 16.5h.01M10 16.5h.01"/>',
  trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5"/>', upload: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
  key: '<rect x="3" y="7" width="18" height="11" rx="2.5"/><path d="M7 11h.01M11 11h.01M15 11h.01M8 14.5h8"/>',
  focus: '<path d="M4 9V5h4M20 9V5h-4M4 15v4h4M20 15v4h-4"/>', user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>', pencil: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>',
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
VIEWS.classroom = { label: 'Classroom', ico: 'cap', sub: 'Your classes, assignments and materials from Google Classroom.' };
VIEWS.storage = { label: 'Largest files', ico: 'disk', q: `${NOT_TRASH} and mimeType!='${MIME.folder}'`, t: f => kindOf(f.mimeType) !== 'folder' && +f.size > 0, sub: 'What’s using your storage, biggest first.' };
VIEWS.topics = { label: 'Topics', ico: 'spark', sub: 'Folio groups your files into topics using their names and folders. Nothing moves in Drive unless you save a topic as a folder.' };
for (const [id, k] of Object.entries(LIB)) VIEWS[id] = { label: KIND[k][1], kind: k, q: `${KQ[k]} and ${NOT_TRASH}`, t: f => kindOf(f.mimeType) === k, sub: SUBS[k] };
const viewFor = k => Object.keys(LIB).find(id => LIB[id] === k);
const VX = {}; // views added by other modules: { load, body, has, head, crumbs, navId, empty, noSort }
const SORTS = { modified: ['Last modified', 'modifiedTime desc', 'modifiedTime'], opened: ['Last opened by me', 'viewedByMeTime desc', 'viewedByMeTime'], name: ['Name', 'name_natural', null] };

/* ---------- state ---------- */
const S = {
  live: false, dcur: 'all',
  view: 'home', trail: [], query: '',
  sort: SORTS[store.get('sort')] ? store.get('sort') : 'modified', layout: store.get('layout', 'grid') === 'list' ? 'list' : 'grid',
  files: [], next: null, busy: false, err: null, req: 0, seen: new Set(), cache: new Map(),
  topic: null, topics: [], tdata: null, scopes: [],
};
const loadedImgs = new Set();
let ci = 0;
const clientId = () => String(CFG.clientId || store.get('cid', '') || '').trim();
const A = { list: store.get('accts', []), tok: {}, cur: store.get('acur', 'all'), quota: {} };
try { A.tok = JSON.parse(sessionStorage.getItem('folio.toks')) || {}; } catch {}
const saveAccts = () => { store.set('accts', A.list); store.set('acur', A.cur); try { sessionStorage.setItem('folio.toks', JSON.stringify(A.tok)); } catch {} };
const tokOk = e => { const t = A.tok[e]; return !!(t && t.t && t.exp > Date.now()); };
const liveAccts = () => A.list.filter(a => tokOk(a.email));
const acctList = () => S.live ? A.list : DEMO.accounts;
const curAcct = () => S.live ? A.cur : S.dcur;
const activeAccts = () => { const L = S.live ? liveAccts() : DEMO.accounts, c = curAcct(); return c === 'all' ? L : L.filter(a => a.email === c); };
const defAcct = () => { const c = curAcct(); if (c !== 'all' && (!S.live || tokOk(c))) return c; return (S.live ? liveAccts() : DEMO.accounts)[0]?.email; };
const acctOf = e => acctList().find(a => a.email === e);
const hasScopes = (e, sc) => tokOk(e) && sc.every(x => A.tok[e].scopes?.includes(x));
const multi = () => acctList().length > 1;
const withAuthuser = (url, e) => { if (!url || !e || !S.live) return url; try { const u = new URL(url); u.searchParams.set('authuser', e); return u.href; } catch { return url; } };
const seedCache = () => { S.cache.clear(); S.tdata = null; if (!S.live) DEMO.files.forEach(f => S.cache.set(f.id, f)); };

/* ---------- data ---------- */
async function req(url, opts = {}, as = 'json', email = defAcct()) {
  const tk = A.tok[email];
  if (!tk?.t) throw new Error(`${email || 'Your account'} needs to reconnect.`);
  let r;
  try { r = await fetch(url, { ...opts, headers: { ...(opts.headers || {}), Authorization: 'Bearer ' + tk.t } }); }
  catch { throw new Error('Couldn’t reach Google. Check your connection and try again.'); }
  if (r.status === 401) { expire(email); throw new Error(`Your session for ${email} expired.`); }
  if (!r.ok) { let m = 'Google returned ' + r.status; try { m = (await r.json()).error.message || m; } catch {} const er = new Error(m); er.status = r.status; throw er; }
  return as === 'text' ? r.text() : as === 'blob' ? r.blob() : as === 'raw' ? r : r.json();
}
function expire(email) {
  if (!A.tok[email]) return;
  delete A.tok[email]; saveAccts();
  S.live = liveAccts().length > 0;
  toast(`Your Google session for ${email} expired. Reconnect it from the account menu.`);
  if (!S.live) { seedCache(); go('home'); } else renderChrome();
}
function apiUrl(path, params = {}) {
  const u = new URL('https://www.googleapis.com/drive/v3/' + path);
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  return u;
}
const api = (path, params, email) => req(apiUrl(path, params), {}, 'json', email);
const apiText = (path, params, email) => req(apiUrl(path, params), {}, 'text', email);
const apiJson = (method, path, params, body, email) => req(apiUrl(path, params), { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, 'json', email);
function queryFor() {
  if (S.view === 'search') { const x = qesc(S.query); return { q: `${NOT_TRASH} and (name contains '${x}' or fullText contains '${x}')`, ob: null }; }
  if (S.view === 'folder') return { q: `'${qesc(S.trail.at(-1).id)}' in parents and ${NOT_TRASH}`, ob: 'folder,' + SORTS[S.sort][1] };
  if (S.view === 'storage') return { q: VIEWS.storage.q, ob: 'quotaBytesUsed desc' };
  return { q: VIEWS[S.view].q, ob: SORTS[S.sort][1] };
}
async function liveList() {
  const { q, ob } = queryFor();
  const accts = S.next ? Object.keys(S.next) : S.view === 'folder' ? [S.trail.at(-1).acct || defAcct()] : activeAccts().map(a => a.email);
  if (!accts.length) throw new Error('reconnect');
  const res = await Promise.allSettled(accts.map(async e => {
    const p = { q, pageSize: 60, fields: FIELDS, includeItemsFromAllDrives: true, supportsAllDrives: true, spaces: 'drive' };
    if (ob) p.orderBy = ob;
    if (S.next?.[e]) p.pageToken = S.next[e];
    const r = await api('files', p, e);
    return { e, files: (r.files || []).map(f => (f._acct = e, f)), next: r.nextPageToken };
  }));
  const ok = res.filter(x => x.status === 'fulfilled').map(x => x.value);
  if (!ok.length) throw res[0].reason;
  if (ok.length < res.length) toast(`One account couldn’t load: ${res.find(x => x.status === 'rejected').reason.message}`);
  const next = {};
  for (const o of ok) if (o.next) next[o.e] = o.next;
  let files = ok.flatMap(o => o.files);
  if (ok.length > 1 && S.view !== 'search') files = S.view === 'storage' ? files.sort((a, b) => (+b.quotaBytesUsed || 0) - (+a.quotaBytesUsed || 0)) : sortLocal(files);
  return { files, next: Object.keys(next).length ? next : null };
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
    if (S.view !== 'folder' && curAcct() !== 'all') a = a.filter(f => f._acct === curAcct());
    res({ files: S.view === 'storage' ? a.sort((x, y) => +y.size - +x.size) : sortLocal(a), next: null });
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
    const r = VX[S.view] ? await VX[S.view].load() : S.view === 'topics' || S.view === 'topic' ? await topicList() : S.live ? await liveList() : await demoList();
    if (my !== S.req) return;
    const have = new Set(S.files.map(f => f.id));
    S.files.push(...r.files.filter(f => !have.has(f.id)));
    r.files.forEach(f => S.cache.set(f.id, f));
    S.next = r.next;
  } catch (e) {
    if (my === S.req) S.err = e.message === 'reconnect' ? 'reconnect' : e.message || String(e);
  } finally {
    if (my === S.req) { S.busy = false; renderContent(); }
  }
}

/* ---------- chrome ---------- */
function renderNav() {
  const items = ['home', 'starred', 'shared', 'topics', 'classroom', '|Library', ...Object.keys(LIB), 'storage'];
  $('#nav').innerHTML = '<i class="pill"></i>' + items.map(id => id[0] === '|' ? `<div class="lbl">${id.slice(1)}</div>`
    : `<a href="#${id}" data-go="${id}">${VIEWS[id].kind ? icon(VIEWS[id].kind, 18) : ui(VIEWS[id].ico)}<span>${esc(VIEWS[id].label)}</span></a>`).join('');
}
function syncNav() {
  const id = VX[S.view]?.navId || (S.view === 'folder' ? 'folders' : S.view === 'topic' ? 'topics' : S.view), pill = $('#nav .pill');
  let on = null;
  for (const a of $$('#nav a')) { const m = a.dataset.go === id; a.classList.toggle('on', m); m ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); if (m) on = a; }
  if (on) { pill.style.opacity = 1; pill.style.transform = `translateY(${on.offsetTop}px)`; pill.style.height = on.offsetHeight + 'px'; }
  else pill.style.opacity = 0;
}
function renderCrumbs() {
  const sep = ui('right', 'sep');
  const c = curAcct(), a = acctOf(c);
  const rootName = !S.live ? (c === 'all' ? 'Sample workspace' : 'Sample · ' + (a?.name || '')) : c === 'all' ? (multi() ? 'All accounts' : (liveAccts()[0]?.name || 'My Drive').split(' ')[0] + '’s Drive') : (a?.name || c).split(' ')[0] + '’s Drive';
  const root = `<span class="root">${esc(rootName)}</span>` + ui('right', 'sep root');
  let h;
  if (S.view === 'folder') h = `<button data-go="folders">Folders</button>` + S.trail.map((t, i) => sep + (i === S.trail.length - 1 ? `<b>${esc(t.name)}</b>` : `<button data-trail="${i}">${esc(t.name)}</button>`)).join('');
  else if (VX[S.view]?.crumbs) h = VX[S.view].crumbs(root, sep);
  else if (S.view === 'search') h = `${root}<b>Search</b>`;
  else if (S.view === 'topic') h = `<button data-go="topics">Topics</button>${sep}<b>${esc(S.topic?.name || '')}</b>`;
  else h = `${root}<b>${esc(VIEWS[S.view].label)}</b>`;
  $('#crumbs').innerHTML = h;
}
function renderAccount() {
  const act = activeAccts();
  let u = 0, l = 0;
  if (S.live) for (const a of act) { const q = A.quota[a.email]; if (q) { u += +q.usage || 0; l += +q.limit || 0; } }
  else { u = +DEMO.quota.usage; l = +DEMO.quota.limit; }
  let h = '';
  if (u) h += `<div class="quota"><div class="qrow"><b title="${act.length > 1 ? 'Across ' + act.length + ' accounts' : ''}">Storage</b><small>${fmtSize(u)}${l ? ' of ' + fmtSize(l) : ' used'}</small></div><div class="tr"><i style="width:${l ? Math.min(100, u / l * 100).toFixed(1) : 4}%"></i></div></div>`;
  h += S.live ? `<button class="btn wide" data-act="connect">${ui('plus')}Add a Google account</button>`
    : `<button class="btn primary wide" data-act="connect">Connect Google Workspace</button>`;
  $('#foot').innerHTML = h;
  renderSwitcher();
}
function acctAv(a, cls = '') {
  return `<span class="aav ${cls}" style="--ac:${a.color}">${avatar(a.name || a.email, a.photo, 's')}</span>`;
}
function renderSwitcher() {
  const L = acctList(), c = curAcct(), a = acctOf(c);
  const label = c === 'all' ? (L.length > 1 ? 'All accounts' : (L[0]?.name || 'Account')) : (a?.name || c);
  const sub = !S.live ? 'Sample accounts' : c === 'all' ? (L.length > 1 ? `${liveAccts().length} of ${L.length} connected` : (L[0]?.email || '')) : c;
  const avs = (c === 'all' ? L : [a]).filter(Boolean).slice(0, 3).map(x => acctAv(x)).join('');
  $('#acctBtn').innerHTML = `<span class="avs">${avs}</span><span class="who"><b>${esc(label)}</b><small>${esc(sub)}</small></span>${ui('down')}`;
}
function renderAcctMenu() {
  const L = acctList(), c = curAcct();
  const row = x => {
    const ok = !S.live || tokOk(x.email);
    return `<div class="arow2${c === x.email ? ' on' : ''}"><button class="apick" data-acct="${esc(x.email)}">${acctAv(x)}<span class="who"><b>${esc(x.name || x.email)}</b><small>${esc(x.email)}</small></span>${c === x.email ? ui('check') : ''}</button>${S.live ? (ok ? `<button class="icb" data-signout="${esc(x.email)}" title="Sign out of ${esc(x.email)}" aria-label="Sign out of ${esc(x.email)}">${ui('out')}</button>` : `<button class="btn rc" data-reconnect="${esc(x.email)}">Reconnect</button>`) : ''}</div>`;
  };
  $('#acctMenu').innerHTML = (L.length > 1 ? `<button class="apick all${c === 'all' ? ' on' : ''}" data-acct="all"><span class="avs">${L.slice(0, 3).map(x => acctAv(x)).join('')}</span><span class="who"><b>All accounts</b><small>Everything in one place</small></span>${c === 'all' ? ui('check') : ''}</button><hr>` : '')
    + L.map(row).join('') + `<hr><button class="mi" data-act="connect">${ui('plus')}${S.live ? 'Add another Google account' : 'Connect a Google account'}</button>`;
}
function setAcct(e) {
  if (S.live) { A.cur = e; saveAccts(); } else S.dcur = e;
  S.tdata = null; if (typeof C !== 'undefined') C.data = null;
  closeMenus(); go(VIEWS[S.view] || VX[S.view] ? (S.view === 'course' ? 'classroom' : S.view) : 'home');
}
function closeMenus(except) {
  for (const m of $$('.menu')) if (m !== except) { m.hidden = true; m.closest('.menu-wrap')?.querySelector('[aria-expanded]')?.setAttribute('aria-expanded', 'false'); }
}
function toggleMenu(id, render) {
  const m = $('#' + id), open = m.hidden;
  closeMenus(m);
  if (open) render?.();
  m.hidden = !open; m.closest('.menu-wrap')?.querySelector('[aria-expanded]')?.setAttribute('aria-expanded', String(open));
}
function renderChrome() {
  syncNav(); renderCrumbs(); renderAccount();
  $('#sortLab').textContent = SORTS[S.sort][0];
  $('#sortWrap').hidden = S.view === 'search' || S.view === 'topics' || S.view === 'storage' || !!VX[S.view]?.noSort;
  const seg = $('#seg'); seg.dataset.v = S.layout;
  $$('button', seg).forEach(b => b.setAttribute('aria-pressed', b.dataset.layout === S.layout));
  let dismissed = false; try { dismissed = sessionStorage.getItem('folio.banner') === '1'; } catch {}
  $('#banner').innerHTML = S.live || dismissed ? '' :
    `<div class="banner">${ui('info')}<span><b>You’re looking at a sample workspace.</b> Connect Google Workspace to bring in your own Docs, Sheets, Slides and Drive files.</span><button class="btn primary" data-act="connect">Connect</button><button class="icb" data-act="dismiss" aria-label="Dismiss">${ui('x')}</button></div>`;
}

/* ---------- content ---------- */
function thumbImg(f) {
  const url = S.live && !f.thumb ? (f.thumbnailLink ? f.thumbnailLink.replace(/=s\d+$/, '=s800') : null) : f.thumb;
  return url ? `<img src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" class="${loadedImgs.has(url) ? 'in' : ''}">` : '';
}
const folderArt = () => `<span class="fold"><svg viewBox="0 0 120 92" aria-hidden="true"><path d="M8 16a7 7 0 0 1 7-7h27l9 9h54a7 7 0 0 1 7 7v54a7 7 0 0 1-7 7H15a7 7 0 0 1-7-7z" style="fill:var(--kc)" opacity=".45"/><g class="pp"><rect x="20" y="20" width="80" height="54" rx="3" fill="#fff"/><rect x="28" y="30" width="44" height="4" rx="2" fill="#d5d8dc"/><rect x="28" y="38" width="60" height="4" rx="2" fill="#e4e6e9"/></g><path d="M6 38a7 7 0 0 1 7-7h94a7 7 0 0 1 7 7v40a7 7 0 0 1-7 7H13a7 7 0 0 1-7-7z" style="fill:var(--kc)"/></svg></span>`;
function ownerName(f) { const o = f.owners?.[0]; return !o ? '' : o.me ? 'You' : o.displayName; }
function metaLine(f) {
  const t = S.sort === 'opened' && f.viewedByMeTime ? 'Opened ' + ago(f.viewedByMeTime) : 'Edited ' + ago(f.modifiedTime);
  const o = ownerName(f);
  return o && o !== 'You' ? `${t} · ${o}` : t;
}
function adot(f) { const a = multi() && curAcct() === 'all' && acctOf(f._acct); return a ? `<i class="adot" style="--ac:${a.color}" title="${esc(a.email)}"></i>` : ''; }
function card(f, big) {
  const k = kindOf(f.mimeType), key = f.id + (big ? ':b' : ''), fresh = !S.seen.has(key);
  return `<article class="card k-${k}${big ? ' big' : ''}${fresh ? ' new' : ''}" data-id="${esc(f.id)}" data-key="${esc(key)}" tabindex="0" style="--i:${Math.min(ci++, 16)}" aria-label="${esc(f.name)}, ${KIND[k][0]}">
<div class="thumb">${k === 'folder' ? folderArt() : `<span class="ph">${icon(k, 44)}</span>${thumbImg(f)}<span class="peek">${ui('eye')}Preview</span>`}</div>
<div class="cap">${icon(k, 18)}<div class="nm"><b>${esc(f.name)}</b><small>${adot(f)}${esc(metaLine(f))}</small></div>${f.starred ? `<span class="st" title="Starred">${ui('starf')}</span>` : ''}</div></article>`;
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
const HOME_EXT = []; // functions returning extra sections for the top of Home
function homeBody() {
  const recent = S.files.filter(f => f.viewedByMeTime).sort((a, b) => b.viewedByMeTime.localeCompare(a.viewedByMeTime)).slice(0, 6);
  const freshTiles = !S.seen.has('tiles');
  const tiles = ['doc', 'sheet', 'slide', 'pdf', 'image', 'form'].map((k, i) => {
    const latest = S.files.find(f => kindOf(f.mimeType) === k);
    return `<button class="tile k-${k}${freshTiles ? ' new' : ''}" data-go="${viewFor(k)}" style="--i:${i}"><span class="ico">${icon(k, 24)}</span><span><b>${KIND[k][1]}</b><small>${latest ? 'Latest: ' + esc(latest.name) : 'Browse ' + KIND[k][1].toLowerCase()}</small></span>${ui('arrow')}</button>`;
  }).join('');
  return HOME_EXT.map(fn => fn()).join('') + (recent.length ? `<section class="sec"><div class="sh"><h2>Jump back in</h2><div class="sh-nav"><button class="icb" data-scroll="-1" aria-label="Scroll back">${ui('left')}</button><button class="icb" data-scroll="1" aria-label="Scroll forward">${ui('right')}</button></div></div><div class="rail">${recent.map(f => card(f, true)).join('')}</div></section>` : '')
    + `<section class="sec"><div class="sh"><h2>Browse by type</h2></div><div class="tiles">${tiles}</div></section>`
    + filesBody(S.files);
}
function viewHead() {
  let t, p, acts = '';
  if (VX[S.view]?.head) { const h = VX[S.view].head(); return `<div class="vh${h.cls ? ' ' + h.cls : ''}"${h.style ? ` style="${h.style}"` : ''}><div><h1>${h.t}</h1><p>${h.p}</p></div>${h.acts || ''}</div>`; }
  if (S.view === 'search') { t = `Results for “${esc(S.query)}”`; p = S.live ? 'Matching file names and contents across your Drive.' : 'Matching file names in the sample workspace.'; }
  else if (S.view === 'folder') { t = esc(S.trail.at(-1).name); p = S.trail.length > 1 ? 'In ' + S.trail.slice(0, -1).map(x => esc(x.name)).join(' / ') : 'Folder'; }
  else if (S.view === 'topic') {
    const tp = S.topics.find(x => x.id === S.topic?.id);
    t = esc(S.topic?.name || 'Topic');
    p = tp ? `${tp.files.length} file${tp.files.length === 1 ? '' : 's'}${tp.kw.length ? ' · matched on ' + esc(tp.kw.join(', ')) : ''}` : 'Topic';
    if (tp) acts = `<button class="btn" data-act="save-topic">${icon('folder', 18)}<span>Save to Drive as folder</span></button>`;
  }
  else { t = esc(VIEWS[S.view].label); p = VIEWS[S.view].sub; }
  return `<div class="vh"><div><h1>${t}</h1><p>${p}</p></div>${acts}</div>`;
}
function emptyState() {
  if (VX[S.view]?.empty) { const m = VX[S.view].empty(); return `<div class="state"><div class="art">${m[2] || ui('info')}</div><h3>${m[0]}</h3><p>${m[1]}</p>${m[3] || ''}</div>`; }
  const k = VIEWS[S.view]?.kind || (S.view === 'folder' ? 'folder' : 'file');
  const m = { topics: ['No topics yet', 'Once you have a few files in Drive, Folio will group them here.'], topic: ['Nothing in this topic', 'Its files may have been renamed or removed. Go back to Topics to refresh.'], starred: ['Nothing starred yet', 'Star files in Google Drive and they’ll gather here.'], search: ['No results', 'Try a shorter search, or a word that appears inside the document.'], folder: ['This folder is empty', 'Files added to it in Drive will show up here.'], shared: ['Nothing shared with you yet', 'When someone shares a file with you, it appears here.'] }[S.view]
    || [`No ${KIND[k][1].toLowerCase()} yet`, 'Files you create or upload in Google Drive will appear here.'];
  return `<div class="state"><div class="art">${icon(k, 30)}</div><h3>${m[0]}</h3><p>${m[1]}</p></div>`;
}
const skeleton = () => `<div class="sec"><div class="grid">${Array.from({ length: 12 }, () => '<div class="card sk"><div class="thumb"></div><div class="bar"></div><div class="bar"></div></div>').join('')}</div></div>`;
function storageBody() {
  const max = Math.max(...S.files.map(f => +f.quotaBytesUsed || +f.size || 0), 1);
  return `<section class="sec"><table class="tbl stack sz"><thead><tr><th>Name</th><th>Owner</th><th>Last modified</th><th class="r">Size</th></tr></thead><tbody>${S.files.map(f => {
    const k = kindOf(f.mimeType), b = +f.quotaBytesUsed || +f.size || 0, key = f.id + ':s', fresh = !S.seen.has(key);
    return `<tr class="row${fresh ? ' new' : ''}" data-id="${esc(f.id)}" data-key="${esc(key)}" tabindex="0" style="--i:${Math.min(ci++, 20)};--w:${(b / max * 100).toFixed(1)}%"><td><div class="n">${icon(k, 20)}<span>${esc(f.name)}</span></div><i class="szbar k-${k}"></i></td><td>${esc(ownerName(f) || '—')}</td><td>${esc(ago(f.modifiedTime))}</td><td class="r">${b ? fmtSize(b) : '—'}</td></tr>`;
  }).join('')}</tbody></table></section>`;
}
function renderContent() {
  ci = 0;
  let body;
  const vx = VX[S.view];
  if (S.err === 'reconnect') body = `<div class="state"><div class="art">${ui('user')}</div><h3>This account needs to reconnect</h3><p>Google sessions last about an hour. Reconnect to keep going, or switch to another account.</p><button class="btn primary" data-reconnect="${esc(curAcct())}">Reconnect ${esc(curAcct())}</button></div>`;
  else if (S.err) body = `<div class="state"><div class="art">${ui('info')}</div><h3>Couldn’t load this</h3><p>${esc(S.err)}</p><button class="btn" data-act="retry">${ui('refresh')}Try again</button></div>`;
  else if (vx) body = vx.has() ? vx.body() : S.busy ? (vx.skeleton?.() || skeleton()) : emptyState();
  else if (S.view === 'topics' ? !S.topics.length && S.busy : !S.files.length && S.busy) body = skeleton();
  else if (S.view === 'topics' ? !S.topics.length : !S.files.length) body = emptyState();
  else body = S.view === 'home' ? homeBody() : S.view === 'topics' ? topicsBody() : S.view === 'storage' ? storageBody() : filesBody(S.files);
  $('#view').innerHTML = viewHead() + body + '<div id="sentinel"></div>';
  $$('#view [data-key]').forEach(el => S.seen.add(el.dataset.key));
  if (S.view === 'home' && S.files.length) S.seen.add('tiles');
  if (S.view === 'topics' && S.topics.length) S.seen.add('topics');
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
    S.trail = i >= 0 ? S.trail.slice(0, i + 1) : [...S.trail, { id: f.id, name: f.name, acct: f._acct }];
  } else S.trail = [{ id: f.id, name: f.name, acct: f._acct }];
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
function previewSrc(f) {
  return withAuthuser(previewUrl(f), f._acct);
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
  if (multi() && acctOf(f._acct)) rows.unshift(['Account', `<span class="o">${acctAv(acctOf(f._acct))}${esc(acctOf(f._acct).name)}</span>`]);
  const exp = EXPORTS[k] && f.mimeType?.startsWith(G);
  const acts = [
    `<button class="btn" data-act="star">${ui(f.starred ? 'starf' : 'star')}${f.starred ? 'Unstar' : 'Star'}</button>`,
    `<button class="btn" data-act="rename">${ui('pencil')}Rename</button>`,
    `<button class="btn" data-act="download">${ui('dl')}${exp ? 'Download as…' : 'Download'}</button>`,
    `<button class="btn" data-act="copy">${ui('link')}Copy link</button>`,
    `<button class="btn danger" data-act="trash">${ui('trash')}Move to trash</button>`,
  ].join('');
  return `<div class="pi-in"><h4>Details</h4><dl>${rows.map(([t, v]) => `<dt>${t}</dt><dd>${v}</dd>`).join('')}</dl><h4>Actions</h4><div class="acts">${acts}</div>${S.live ? '' : '<p class="note">This is a sample file. Changes here stay in this browser tab. Connect Google Workspace to work with your real files.</p>'}</div>`;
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
  $('#pvEdit').hidden = f.mimeType !== MIME.doc && f.mimeType !== MIME.sheet;
  $('#pvOpen').href = S.live && f.webViewLink ? withAuthuser(f.webViewLink, f._acct) : '#';
  $('#pvInfo').innerHTML = infoHtml(f, k);
  st.classList.remove('ready');
  if (S.live) {
    st.innerHTML = '<div class="ld"><span class="spin"></span><span>Loading preview…</span></div>';
    const fr = document.createElement('iframe');
    fr.title = 'Preview of ' + f.name;
    fr.allow = 'autoplay; fullscreen';
    fr.addEventListener('load', () => st.classList.add('ready'), { once: true });
    fr.src = previewSrc(f);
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
const PAL_EXT = []; // functions (query) => array of { ic, label, meta, fn } with a .title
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
  if (!lx || 'new document'.includes(lx) || 'create'.startsWith(lx)) { palItems.push({ t: 'new' }); h += '<div class="pal-g">Create</div>' + item(ui('plus'), 'New document', 'Opens the editor'); }
  if (lx) { palItems.push({ t: 'search', q: x }); h += '<div class="pal-g">Search</div>' + item(ui('search'), `Search ${S.live ? 'Drive' : 'files'} for “${esc(x)}”`, ''); }
  if (files.length) { h += `<div class="pal-g">${lx ? 'Files' : 'Recently opened'}</div>`; for (const f of files) { palItems.push({ t: 'file', f }); h += item(icon(kindOf(f.mimeType), 18), esc(f.name), esc(ago(f.viewedByMeTime || f.modifiedTime))); } }
  for (const ext of PAL_EXT) { const items = ext(lx); if (items.length) { h += `<div class="pal-g">${items.title}</div>`; for (const x of items) { palItems.push({ t: 'fn', fn: x.fn }); h += item(x.ic, esc(x.label), esc(x.meta || '')); } } }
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
  if (it.t === 'new') openEditor(null);
  else if (it.t === 'fn') it.fn();
  else if (it.t === 'search') { S.query = it.q; go('search'); }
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
      const rs = await Promise.allSettled(activeAccts().map(a => api('files', { q: `${NOT_TRASH} and name contains '${qesc(x)}'`, pageSize: 8, fields: FIELDS, includeItemsFromAllDrives: true, supportsAllDrives: true }, a.email).then(r => (r.files || []).map(f => (f._acct = a.email, f)))));
      if ($('#palIn').value.trim() !== x) return;
      palRemote = rs.flatMap(r => r.status === 'fulfilled' ? r.value : []); palRemote.forEach(f => S.cache.set(f.id, f)); renderPal();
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
let pending = null;
async function getTokenClient() {
  const id = clientId();
  if (!id) { openSetup(); return null; }
  try { await loadGIS(); }
  catch { toast('Google sign-in can’t load on this page. Run Folio from your own computer to connect (see README).'); return null; }
  if (!tokenClient || tokenClientId !== id) {
    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: id, scope: SCOPE, callback: onToken,
      error_callback: e => {
        const p = pending; pending = null; p?.resolve(false);
        toast(e?.type === 'popup_closed' ? 'The Google window closed before finishing.' : e?.type === 'popup_failed_to_open' ? 'Your browser blocked the Google window. Allow pop-ups for this page and try again.' : 'Google sign-in didn’t complete.');
      },
    });
    tokenClientId = id;
  }
  return tokenClient;
}
// Adds a Google account. Extra scopes (such as Classroom) can be requested in the same step.
async function connect(extra = []) {
  const tc = await getTokenClient(); if (!tc) return false;
  return new Promise(res => { pending = { mode: 'add', want: extra, resolve: res }; tc.requestAccessToken({ prompt: 'select_account', scope: [SCOPE, ...extra].join(' ') }); });
}
// Asks Google for more access (or a fresh token) for one account.
async function grant(email, want = [], why) {
  if (hasScopes(email, want) && hasScopes(email, [])) return true;
  if (why) { const ok = await ask(why); if (!ok) return false; }
  const tc = await getTokenClient(); if (!tc) return false;
  return new Promise(res => { pending = { mode: 'grant', email, want, resolve: res }; tc.requestAccessToken({ scope: [SCOPE, ...want].join(' '), include_granted_scopes: true, login_hint: email, prompt: '' }); });
}
const reconnect = email => grant(email, (acctOf(email)?.scopes || []).filter(x => x !== SCOPE));
async function onToken(r) {
  const p = pending; pending = null;
  if (r.error) { p?.resolve(false); toast(/admin|policy/i.test(r.error) ? 'Your school or company blocks this app. Ask your admin to allow it, or use another account.' : 'Google declined the request: ' + r.error); return; }
  const scopes = String(r.scope || '').split(' ');
  if (!scopes.includes(SCOPE) && !scopes.includes(WRITE)) { p?.resolve(false); toast('Folio needs read access to Drive to show your files.'); return; }
  let about;
  try {
    const x = await fetch(apiUrl('about', { fields: 'user(displayName,emailAddress,photoLink),storageQuota' }), { headers: { Authorization: 'Bearer ' + r.access_token } });
    if (!x.ok) throw 0; about = await x.json();
  } catch { p?.resolve(false); toast('Signed in, but Folio couldn’t read your Drive profile. Check the Drive API is enabled.'); return; }
  const u = about.user || {}, email = u.emailAddress || 'account';
  let a = A.list.find(x => x.email === email);
  if (!a) { a = { email, color: ACOLORS[A.list.length % ACOLORS.length] }; A.list.push(a); }
  a.name = u.displayName || email; a.photo = u.photoLink || ''; a.scopes = scopes;
  A.tok[email] = { t: r.access_token, exp: Date.now() + (r.expires_in - 60) * 1000, scopes };
  A.quota[email] = about.storageQuota;
  const wasLive = S.live;
  S.live = true; saveAccts();
  if (p?.mode === 'grant') {
    const ok = email === p.email && p.want.every(x => scopes.includes(x));
    if (email !== p.email) toast(`You picked ${email}, so that account is connected now too.`);
    else if (!ok) toast('Google didn’t grant everything Folio asked for.');
    renderChrome(); p.resolve(ok);
    if (S.err === 'reconnect' || !wasLive) go(VIEWS[S.view] || VX[S.view] ? S.view : 'home');
    return;
  }
  if (!wasLive) seedCache();
  if (A.list.length > 1) A.cur = 'all';
  saveAccts(); S.tdata = null; if (typeof C !== 'undefined') C.data = null;
  toast(`Connected ${email}.`);
  p?.resolve(true);
  go(VIEWS[S.view] || VX[S.view] ? (S.view === 'course' || S.view === 'topic' || S.view === 'folder' ? 'home' : S.view) : 'home');
}
function ensureWrite(email = defAcct()) {
  if (!S.live) return Promise.resolve(false);
  return grant(email, [WRITE], hasScopes(email, [WRITE]) ? null : { title: 'Let Folio save to your Drive?', body: `So far Folio can only read files in ${email}. To save, upload or organize, Google will ask you to let Folio edit files in that Drive. Folio only changes what you choose.`, actions: [{ label: 'Not now', value: false }, { label: 'Continue to Google', value: true, primary: true }] });
}
function signOut(email) {
  try { google.accounts.oauth2.revoke(A.tok[email]?.t, () => {}); } catch {}
  A.list = A.list.filter(a => a.email !== email); delete A.tok[email]; delete A.quota[email];
  if (A.cur === email) A.cur = 'all';
  saveAccts(); S.live = liveAccts().length > 0;
  seedCache(); if (typeof C !== 'undefined') C.data = null;
  toast(`Signed out of ${email}.`); closeMenus(); go('home');
}
async function refreshQuotas() {
  await Promise.allSettled(liveAccts().map(async a => { const r = await api('about', { fields: 'storageQuota,user(displayName,photoLink)' }, a.email); A.quota[a.email] = r.storageQuota; if (r.user) { a.name = r.user.displayName || a.name; a.photo = r.user.photoLink || a.photo; } }));
  saveAccts(); renderAccount();
}

/* ---------- topics ---------- */
// Order matters: when two topics score the same, the earlier one wins.
const TOPIC_RULES = [
  ['legal', 'Legal & compliance', '#e0483e', 'agreement agreements contract contracts lease nda msa terms policy policies compliance soc gdpr legal addendum privacy audit license licence'],
  ['school', 'School & study', '#2f6fe4', 'homework assignment assignments essay essays lecture lectures syllabus exam exams midterm quiz course coursework class semester thesis lab chapter worksheet study revision dissertation notes rubric chemistry calculus biology physics history literature algebra geometry titration stoichiometry derivatives gatsby problem set schedule finals'],
  ['people', 'People & hiring', '#7a5af5', 'hiring hire headcount onboarding candidate candidates recruiting recruitment offer benefits offsite rsvp team org orgchart performance'],
  ['sales', 'Sales & customers', '#d4457d', 'sales pipeline customer customers crm deal deals account accounts kickoff prospect prospects feedback survey renewal client clients proposal'],
  ['design', 'Design & brand', '#e39a12', 'design brand branding mockup mockups hero logo ui ux figma assets wireframe wireframes palette illustration'],
  ['marketing', 'Marketing', '#c2571a', 'marketing campaign campaigns attribution seo copy content newsletter social ads homepage blog website press launch-plan'],
  ['finance', 'Finance & budgets', '#16a05c', 'budget budgets finance financial revenue forecast invoice invoices expense expenses tax taxes pricing payroll cost costs billing accounting spend spending p&l pnl receipt receipts salary bank'],
  ['product', 'Product & engineering', '#0f9fa0', 'product launch roadmap spec specs prd engineering api postmortem release feature features bug bugs architecture demo technical sprint backlog'],
  ['meetings', 'Meetings & planning', '#5f6672', 'board all-hands allhands meeting meetings notes agenda minutes update updates plan planning okr okrs strategy standup operating retro quarterly weekly monthly'],
  ['personal', 'Personal', '#8a6d3b', 'resume cv travel trip itinerary recipe recipes wedding family personal journal vacation birthday'],
].map(([id, name, color, kw]) => ({ id, name, color, kw: kw.split(' ') }));
const TOPIC_RX = { finance: /^fy\d{0,4}$/, meetings: /^q[1-4]$/ };
const STOP = new Set('the and for with from into your this that copy final draft untitled document file files new old v1 v2 v3 v4 version page notes plan review update data report doc docs sheet slides deck presentation image photo screenshot img'.split(' '));
const tokens = s => String(s || '').toLowerCase().replace(/\.[a-z0-9]{2,4}$/, '').split(/[^a-z0-9&]+/).filter(Boolean);
function scoreTopic(rule, toks, raw) {
  let n = 0; const hit = [];
  for (const k of rule.kw) {
    const m = k.includes('-') ? raw.includes(k) : toks.some(t => t === k || (k.length >= 5 && t.startsWith(k)));
    if (m) { n++; hit.push(k); }
  }
  if (TOPIC_RX[rule.id] && toks.some(t => TOPIC_RX[rule.id].test(t))) { n++; hit.push(toks.find(t => TOPIC_RX[rule.id].test(t))); }
  return [n, hit];
}
function classify(files, folderNames) {
  const out = new Map(), rest = [];
  const add = (id, name, color, f, hit) => {
    if (!out.has(id)) out.set(id, { id, name, color, files: [], counts: new Map() });
    const t = out.get(id); t.files.push(f);
    for (const h of hit || []) t.counts.set(h, (t.counts.get(h) || 0) + 1);
  };
  for (const f of files) {
    const raw = f.name.toLowerCase(), toks = tokens(f.name);
    const ptoks = tokens((f.parents || []).map(p => folderNames.get(p) || '').join(' '));
    let best = null, bs = 0, bh = [];
    for (const r of TOPIC_RULES) {
      const [a, ha] = scoreTopic(r, toks, raw), [b] = scoreTopic(r, ptoks, '');
      const sc = a * 2 + b;
      if (sc > bs) { bs = sc; best = r; bh = ha; }
    }
    if (best) add(best.id, best.name, best.color, f, bh); else rest.push(f);
  }
  // Words shared by several leftover files become their own topics.
  const freq = new Map(), ft = new Map();
  for (const f of rest) {
    const ts = [...new Set(tokens(f.name).filter(t => t.length >= 4 && !/^\d+$/.test(t) && !STOP.has(t)))];
    ft.set(f, ts); ts.forEach(t => freq.set(t, (freq.get(t) || 0) + 1));
  }
  for (const f of rest) {
    const t = (ft.get(f) || []).filter(x => freq.get(x) >= 2).sort((a, b) => freq.get(b) - freq.get(a))[0];
    const k = kindOf(f.mimeType);
    if (t) add('w-' + t, t[0].toUpperCase() + t.slice(1), `hsl(${hue(t)} 45% 45%)`, f, [t]);
    else if (k === 'image' || k === 'video') add('media', 'Photos & media', '#0f9fa0', f);
    else add('other', 'Everything else', '#7b7f88', f);
  }
  return [...out.values()].map(t => ({ ...t, kw: [...t.counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0].replace(/-/g, ' ')) }))
    .sort((a, b) => (a.id === 'other') - (b.id === 'other') || b.files.length - a.files.length);
}
async function topicCorpus() {
  if (S.tdata && S.tdata.live === S.live && S.tdata.cur === curAcct() && Date.now() - S.tdata.at < 5 * 60e3) return S.tdata;
  let files = [], folders = [];
  if (!S.live) {
    await new Promise(r => setTimeout(r, 420));
    files = DEMO.files.filter(f => kindOf(f.mimeType) !== 'folder' && (curAcct() === 'all' || f._acct === curAcct()));
    folders = DEMO.files.filter(f => kindOf(f.mimeType) === 'folder');
  } else {
    const per = Math.max(100, Math.round(300 / Math.max(1, activeAccts().length)));
    await Promise.all(activeAccts().map(async ({ email: e }) => {
      let tok = null, got = 0;
      while (got < per) {
        const p = { q: `${NOT_TRASH} and mimeType!='${MIME.folder}' and mimeType!='${G}shortcut'`, pageSize: 100, orderBy: 'modifiedTime desc', fields: FIELDS, includeItemsFromAllDrives: true, supportsAllDrives: true, spaces: 'drive' };
        if (tok) p.pageToken = tok;
        const r = await api('files', p, e);
        const fs = (r.files || []).map(f => (f._acct = e, f));
        files.push(...fs); got += fs.length; tok = r.nextPageToken;
        if (!tok) break;
      }
      const fr = await api('files', { q: `${KQ.folder} and ${NOT_TRASH}`, pageSize: 400, fields: 'files(id,name)', spaces: 'drive' }, e);
      folders.push(...(fr.files || []));
    }));
  }
  files.forEach(f => S.cache.set(f.id, f));
  S.tdata = { at: Date.now(), live: S.live, cur: curAcct(), count: files.length, topics: classify(files, new Map(folders.map(f => [f.id, f.name]))) };
  return S.tdata;
}
async function topicList() {
  const d = await topicCorpus();
  S.topics = d.topics;
  if (S.view !== 'topic') return { files: [], next: null };
  const t = d.topics.find(x => x.id === S.topic?.id);
  return { files: t ? sortLocal(t.files.slice()) : [], next: null };
}
function openTopic(id) {
  const t = S.topics.find(x => x.id === id); if (!t) return;
  S.topic = { id: t.id, name: t.name }; go('topic');
}
function topicsBody() {
  const fresh = !S.seen.has('topics');
  const cards = S.topics.map((t, i) => {
    const sc = t.files.slice(0, 3).map((f, j) => {
      const k = kindOf(f.mimeType), url = S.live ? (f.thumbnailLink ? f.thumbnailLink.replace(/=s\d+$/, '=s400') : null) : f.thumb;
      return `<span class="sc j${j} k-${k}">${icon(k, 26)}${url ? `<img src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}</span>`;
    }).join('');
    return `<article class="tcard${fresh ? ' new' : ''}" data-topic="${esc(t.id)}" tabindex="0" style="--i:${Math.min(i, 16)};--tc:${t.color}" aria-label="${esc(t.name)}, ${t.files.length} files"><div class="stack">${sc}</div><div class="tcap"><b>${esc(t.name)}</b><small>${t.files.length} file${t.files.length === 1 ? '' : 's'}${t.kw.length ? ' · ' + esc(t.kw.join(', ')) : ''}</small></div></article>`;
  }).join('');
  const n = S.tdata?.count || 0;
  return `<p class="tnote">${ui('spark')}<span>${S.live ? `Sorted from your ${n} most recently edited files.` : `Sorted from the ${n} sample files.`} Open a topic to save it to Drive as a folder of shortcuts; your files stay where they are.</span></p><div class="tgrid">${cards}</div>`;
}
async function findOrCreateFolder(name, parent, e) {
  const r = await api('files', { q: `name='${qesc(name)}' and '${qesc(parent)}' in parents and ${KQ.folder} and ${NOT_TRASH}`, fields: 'files(id)', pageSize: 1 }, e);
  if (r.files?.[0]) return r.files[0].id;
  return (await apiJson('POST', 'files', { fields: 'id' }, { name, mimeType: MIME.folder, parents: [parent] }, e)).id;
}
async function saveTopic() {
  const t = S.topics.find(x => x.id === S.topic?.id); if (!t) return;
  if (!S.live) return toast('Connect Google Workspace to save topics as Drive folders.');
  const ok = await ask({ title: `Save “${t.name}” to Drive?`, body: `Folio will create a folder called “${t.name}” inside a “Folio topics” folder in your Drive, holding shortcuts to these ${t.files.length} files. Your original files stay exactly where they are.`, actions: [{ label: 'Cancel', value: false }, { label: 'Create folder', value: true, primary: true }] });
  if (!ok) return;
  const byAcct = new Map();
  for (const f of t.files) { const e = f._acct || defAcct(); if (!byAcct.has(e)) byAcct.set(e, []); byAcct.get(e).push(f); }
  for (const e of byAcct.keys()) if (!(await ensureWrite(e))) return;
  const btn = $('[data-act="save-topic"]'), lab = btn?.querySelector('span');
  if (btn) btn.disabled = true;
  try {
    let done = 0;
    const total = t.files.length;
    for (const [e, list] of byAcct) {
      if (lab) lab.textContent = 'Creating folder…';
      const folder = await findOrCreateFolder(t.name, await findOrCreateFolder('Folio topics', 'root', e), e);
      const ex = await api('files', { q: `'${qesc(folder)}' in parents and ${NOT_TRASH} and mimeType='${G}shortcut'`, pageSize: 1000, fields: 'files(shortcutDetails(targetId))' }, e);
      const have = new Set((ex.files || []).map(f => f.shortcutDetails?.targetId));
      const todo = list.filter(f => !have.has(f.id));
      const worker = async () => {
        while (todo.length) {
          const f = todo.shift();
          await apiJson('POST', 'files', { supportsAllDrives: true, fields: 'id' }, { name: f.name, mimeType: G + 'shortcut', parents: [folder], shortcutDetails: { targetId: f.id } }, e);
          done++; if (lab) lab.textContent = `Adding shortcuts… ${done} of ${total}`;
        }
      };
      await Promise.all([worker(), worker(), worker()]);
    }
    if (lab) lab.textContent = 'Saved to Drive';
    toast(done ? `Saved “${t.name}” to Drive › Folio topics with ${done} shortcut${done === 1 ? '' : 's'}${byAcct.size > 1 ? ` across ${byAcct.size} accounts` : ''}.` : `“${t.name}” in Drive is already up to date.`);
  } catch (e) {
    if (btn) btn.disabled = false;
    if (lab) lab.textContent = 'Save to Drive as folder';
    toast('Couldn’t save to Drive: ' + e.message);
  }
}

/* ---------- dialog ---------- */
let dlgRes = null;
function ask({ title, body, html, actions, input, cls = '' }) {
  dlgRes?.(undefined);
  ask.actions = actions;
  $('#dlgT').textContent = title;
  $('.dlg-box').className = 'dlg-box ' + cls;
  if (html) $('#dlgB').innerHTML = html; else $('#dlgB').textContent = body || '';
  const inp = $('#dlgIn');
  inp.hidden = !input; if (input) { inp.value = input.value || ''; inp.setAttribute('aria-label', input.label || title); }
  $('#dlgA').innerHTML = actions.map((a, i) => `<button class="btn${a.primary ? ' primary' : ''}${a.danger ? ' danger' : ''}" data-dlg="${i}">${esc(a.label)}</button>`).join('');
  const back = document.activeElement;
  $('#dlg').hidden = false;
  if (input) { inp.focus(); inp.select(); } else ($$('#dlgA button').find((b, i) => actions[i].primary) || $('#dlgA button:last-child')).focus();
  return new Promise(res => { dlgRes = v => { dlgRes = null; $('#dlg').hidden = true; back?.focus?.({ preventScroll: true }); res(input && v ? (v === true ? inp.value.trim() : v) : v); }; });
}

/* ---------- editor ---------- */
const E = { acct: null, open: false, file: null, dirty: false, loadedMod: null, confirmed: false, changed: false, busy: false, range: null };
const BLOCK_TAGS = 'p,h1,h2,h3,h4,h5,h6,ul,ol,li,table,div,blockquote,pre';
const MAP = { P: 'p', H1: 'h1', H2: 'h2', H3: 'h3', H4: 'h3', H5: 'h3', H6: 'h3', UL: 'ul', OL: 'ol', LI: 'li', BLOCKQUOTE: 'blockquote', PRE: 'pre', BR: 'br', A: 'a', B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', S: 's', STRIKE: 's', DEL: 's', TABLE: 'table', TBODY: 'tbody', THEAD: 'thead', TR: 'tr', TD: 'td', TH: 'th', HR: 'hr', IMG: 'img', CODE: 'code', SUB: 'sub', SUP: 'sup' };
function unwrapGoogle(h) { try { const u = new URL(h); if (u.hostname === 'www.google.com' && u.pathname === '/url') return u.searchParams.get('q') || h; } catch {} return h; }
// Turns any HTML (a Google Docs export, a paste, our own editor) into a small, safe set of tags.
function cleanHtml(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html'), cls = {};
  for (const st of doc.querySelectorAll('style')) for (const m of st.textContent.matchAll(/\.([\w-]+)\s*\{([^}]*)\}/g)) cls[m[1]] = (cls[m[1]] || '') + ';' + m[2];
  const styleOf = el => ([...el.classList].map(c => cls[c] || '').join(';') + ';' + (el.getAttribute('style') || '')).toLowerCase();
  const out = document.createElement('div');
  (function walk(src, dst) {
    for (const n of src.childNodes) {
      if (n.nodeType === 3) { dst.append(n.textContent); continue; }
      if (n.nodeType !== 1 || /^(SCRIPT|STYLE|HEAD|TITLE|META|LINK|NOSCRIPT|IFRAME|OBJECT|SVG|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(n.tagName)) continue;
      const tag = n.tagName, st = styleOf(n);
      let map = MAP[tag], target = dst;
      if (tag === 'P' && n.classList.contains('title')) map = 'h1';
      if (tag === 'P' && n.classList.contains('subtitle')) map = 'h2';
      if (tag === 'DIV' && !n.querySelector(BLOCK_TAGS)) map = 'p';
      if (map === 'img') {
        const s = n.getAttribute('src') || '';
        if (/^(https:|data:image\/(png|jpe?g|gif|webp);)/i.test(s)) { const e = document.createElement('img'); e.src = s; e.alt = n.getAttribute('alt') || ''; dst.append(e); }
        continue;
      }
      if (map) {
        const e = document.createElement(map);
        if (map === 'a') {
          const h = unwrapGoogle(n.getAttribute('href') || '');
          if (!/^(https?:|mailto:)/i.test(h)) { walk(n, dst); continue; }
          e.href = h; e.target = '_blank'; e.rel = 'noopener';
        }
        const al = st.match(/text-align:\s*(center|right|justify)/);
        if (al && /^(p|h1|h2|h3|li|td|th)$/.test(map)) e.style.textAlign = al[1];
        if (map === 'td' || map === 'th') { for (const a of ['colspan', 'rowspan']) if (n.getAttribute(a)) e.setAttribute(a, String(parseInt(n.getAttribute(a), 10) || 1)); }
        dst.append(e); target = e;
        if (map === 'br' || map === 'hr') continue;
      }
      if (/font-weight:\s*(bold|[6-9]00)/.test(st) && !/^(H\d|B|STRONG|TH)$/.test(tag)) { const e = document.createElement('b'); target.append(e); target = e; }
      if (/font-style:\s*italic/.test(st) && !/^(I|EM)$/.test(tag)) { const e = document.createElement('i'); target.append(e); target = e; }
      if (/text-decoration[^;]*underline/.test(st) && !/^(U|A)$/.test(tag)) { const e = document.createElement('u'); target.append(e); target = e; }
      if (/text-decoration[^;]*line-through/.test(st) && !/^(S|STRIKE|DEL)$/.test(tag)) { const e = document.createElement('s'); target.append(e); target = e; }
      walk(n, target);
    }
  })(doc.body, out);
  for (const b of out.querySelectorAll('p,h1,h2,h3,li,blockquote')) if (!b.textContent.trim() && !b.querySelector('img,br')) b.innerHTML = '<br>';
  return out.innerHTML.trim() || '<p><br></p>';
}
const wrapDoc = (title, html) => `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)}</title></head><body>${html}</body></html>`;
async function upload(method, id, meta, html, email, ctype = 'text/html') {
  const b = 'folio_' + Math.random().toString(36).slice(2);
  const body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n--${b}\r\nContent-Type: ${ctype}; charset=UTF-8\r\n\r\n${html}\r\n--${b}--`;
  return req(`https://www.googleapis.com/upload/drive/v3/files${id ? '/' + encodeURIComponent(id) : ''}?uploadType=multipart&supportsAllDrives=true&fields=${encodeURIComponent(FILE_FIELDS)}`,
    { method, headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body }, 'json', email);
}
const clock = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
function setState(text, cls = '') { const s = $('#edState'); s.textContent = text; s.className = 'ed-state ' + cls; }
let countT = 0;
function countWords() {
  const w = ($('#edPage').innerText.match(/\S+/g) || []).length;
  $('#edCount').textContent = `${w.toLocaleString()} word${w === 1 ? '' : 's'} · ${Math.max(1, Math.round(w / 230))} min read`;
}
function markDirty() {
  if (!E.open) return;
  E.dirty = true; setState('Unsaved changes', 'dirty');
  clearTimeout(countT); countT = setTimeout(countWords, 250);
}
async function openEditor(f, tpl) {
  if (!$('#pv').hidden) { $('#pv').hidden = true; $('#pvStage').innerHTML = ''; }
  Object.assign(E, { open: true, file: f || null, acct: f?._acct || newAcct(), dirty: false, loadedMod: f?.modifiedTime || null, confirmed: false, busy: false });
  $('#ed').classList.remove('focus');
  renderEdAcct();
  const page = $('#edPage');
  $('#ed').hidden = false; $('#edCopy').hidden = !f;
  $('#edTitle').value = f ? f.name : tpl?.title || 'Untitled document';
  if (!reduced.matches) $('.ed-win').animate([{ opacity: 0, transform: 'translateY(18px) scale(.99)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE });
  if (!f) {
    page.contentEditable = 'true'; page.innerHTML = tpl?.html ? cleanHtml(tpl.html) : '<p><br></p>';
    if (tpl) E.dirty = true;
    setState(S.live ? 'New document, not saved yet' : 'New document in the sample workspace', tpl ? 'dirty' : '');
    countWords(); updateBar(); $('#edTitle').select(); $('#edTitle').focus();
    return;
  }
  page.contentEditable = 'false';
  page.innerHTML = '<div class="ed-ld"><span class="spin"></span>Loading document…</div>';
  setState('Loading…');
  try {
    const html = S.live && !f.html ? cleanHtml(await apiText(`files/${encodeURIComponent(f.id)}/export`, { mimeType: 'text/html' }, E.acct)) : cleanHtml(f.html || DEMO.render(f));
    if (E.file !== f || !E.open) return;
    page.innerHTML = html; page.contentEditable = 'true';
    setState(S.live ? 'Opened from Google Docs' : 'Sample document');
    countWords(); updateBar();
    page.focus(); const r = document.createRange(); r.setStart(page, 0); r.collapse(true); getSelection().removeAllRanges(); getSelection().addRange(r);
  } catch (e) {
    if (E.file !== f) return;
    E.dirty = false; closeEditor(true);
    toast('Couldn’t open the document: ' + e.message);
  }
}
async function closeEditor(force) {
  if (!E.open) return;
  if (!force && E.dirty) {
    const v = await ask({ title: 'Save your changes?', body: `You have edits that haven’t been saved${S.live ? ' to Google Docs' : ''}.`, actions: [{ label: 'Keep editing', value: 0 }, { label: 'Discard', value: 1, danger: true }, { label: 'Save', value: 2, primary: true }] });
    if (!v) return;
    if (v === 2) { await saveDoc(false); if (E.dirty) return; }
  }
  hideLink();
  const done = () => {
    $('#ed').hidden = true; E.open = false; E.dirty = false;
    if (E.changed) { E.changed = false; S.tdata = null; load(true); }
  };
  if (reduced.matches) return done();
  $('.ed-win').animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(14px) scale(.99)' }], { duration: 220, easing: 'ease' }).onfinish = done;
}
function newAcct() { return S.newAcct && (!S.live || tokOk(S.newAcct)) ? S.newAcct : defAcct(); }
function renderEdAcct() {
  const sel = $('#edAcct'), L = S.live ? liveAccts() : DEMO.accounts;
  sel.hidden = L.length < 2 || !!E.file;
  sel.innerHTML = L.map(a => `<option value="${esc(a.email)}"${a.email === E.acct ? ' selected' : ''}>Save to ${esc(a.name || a.email)}</option>`).join('');
}
function newParents(asCopy) {
  if (asCopy && E.file?.parents?.length) return { parents: [E.file.parents[0]] };
  if (S.view === 'folder' && S.trail.at(-1).acct === E.acct) return { parents: [S.trail.at(-1).id] };
  return {};
}
function saveDemo(title, html, asCopy) {
  let f = E.file;
  const now = new Date().toISOString();
  if (!f || asCopy) {
    const id = 'n' + Date.now();
    f = { id, _acct: E.acct, mimeType: MIME.doc, _t: 'doc', owners: [{ displayName: 'You', me: true }], lastModifyingUser: { displayName: 'You', me: true }, createdTime: now, parents: [S.view === 'folder' ? S.trail.at(-1).id : 'root'], shared: false, sharedWithMe: false, starred: false, thumb: DEMO.docThumb(id) };
    DEMO.files.unshift(f);
  }
  f.name = asCopy && E.file ? title + ' (copy)' : title;
  f.html = html; f.modifiedTime = f.viewedByMeTime = now;
  S.cache.set(f.id, f); S.tdata = null;
  Object.assign(E, { file: f, dirty: false, changed: true, confirmed: true, loadedMod: now });
  $('#edTitle').value = f.name; $('#edCopy').hidden = false;
  setState('Saved in the sample workspace · ' + clock(), 'ok');
  toast('Saved in the sample workspace. Connect Google Workspace to save real Google Docs.');
}
async function saveDoc(asCopy) {
  if (!E.open || E.busy || $('#edPage').contentEditable !== 'true') return;
  const title = $('#edTitle').value.trim() || 'Untitled document';
  $('#edTitle').value = title;
  const html = cleanHtml($('#edPage').innerHTML);
  if (!S.live) return saveDemo(title, html, asCopy);
  const existing = !!E.file && !asCopy;
  if (existing && !E.confirmed) {
    const v = await ask({ title: 'Replace this document’s content?', body: 'Saving writes your edits back to Google Docs. Folio’s editor keeps text, headings, lists, links and tables, but images, comments, suggestions, headers and page settings in the original can be lost. If you’re unsure, save a copy.', actions: [{ label: 'Cancel', value: 0 }, { label: 'Save as a copy', value: 2 }, { label: 'Replace content', value: 1, primary: true }] });
    if (!v) return;
    if (v === 2) return saveDoc(true);
    E.confirmed = true;
  }
  if (!(await ensureWrite(E.acct))) return;
  E.busy = true; setState('Saving…', 'busy');
  try {
    if (existing) {
      const cur = await api(`files/${encodeURIComponent(E.file.id)}`, { fields: 'modifiedTime', supportsAllDrives: true }, E.acct);
      if (E.loadedMod && cur.modifiedTime > E.loadedMod) {
        E.busy = false; setState('Unsaved changes', 'dirty');
        const v = await ask({ title: 'This document changed in Google Docs', body: `It was edited ${ago(cur.modifiedTime)}, after you opened it here. Replacing it would erase those changes.`, actions: [{ label: 'Cancel', value: 0 }, { label: 'Replace anyway', value: 1, danger: true }, { label: 'Save as a copy', value: 2, primary: true }] });
        if (!v) return;
        if (v === 2) return saveDoc(true);
        E.busy = true; setState('Saving…', 'busy');
      }
    }
    const meta = existing ? { name: title } : { name: asCopy && E.file ? title + ' (copy)' : title, mimeType: MIME.doc, ...newParents(asCopy) };
    const f = await upload(existing ? 'PATCH' : 'POST', existing ? E.file.id : null, meta, wrapDoc(title, html), E.acct);
    f._acct = E.acct; S.cache.set(f.id, f);
    Object.assign(E, { file: f, loadedMod: f.modifiedTime, dirty: false, changed: true, confirmed: true });
    $('#edTitle').value = f.name; $('#edCopy').hidden = false;
    setState('Saved to Google Docs · ' + clock(), 'ok');
    toast(existing ? 'Saved to Google Docs.' : asCopy ? 'Saved a copy to Google Docs.' : 'Created in Google Docs.');
  } catch (e) {
    setState('Not saved', 'err');
    toast('Couldn’t save: ' + (/insufficient|permission/i.test(e.message) ? 'Folio doesn’t have permission to edit this file.' : e.message));
  } finally { E.busy = false; }
}
function inPage() { const s = getSelection(); return s.rangeCount && $('#edPage').contains(s.anchorNode); }
function exec(cmd, val) {
  const page = $('#edPage');
  if (page.contentEditable !== 'true') return;
  if (!inPage()) page.focus();
  if (cmd === 'link') return showLink();
  document.execCommand(cmd, false, cmd === 'formatBlock' ? `<${val}>` : val ?? null);
  normalize(); markDirty(); updateBar();
}
// Browsers sometimes nest lists or paragraphs inside a <p>; lift them out and keep the caret where it was.
function normalize() {
  const page = $('#edPage'), s = getSelection();
  const bad = [...page.querySelectorAll('p')].filter(p => p.querySelector(':scope > ul, :scope > ol, :scope > p, :scope > h1, :scope > h2, :scope > h3, :scope > blockquote, :scope > pre, :scope > table'));
  if (!bad.length) return;
  const keep = s.rangeCount ? [s.anchorNode, s.anchorOffset] : null;
  for (const p of bad.reverse()) {
    const parts = [], run = [];
    const flush = () => { if (run.length) { const q = document.createElement('p'); q.append(...run.splice(0)); parts.push(q); } };
    for (const n of [...p.childNodes]) { if (n.nodeType === 1 && /^(UL|OL|P|H1|H2|H3|BLOCKQUOTE|PRE|TABLE)$/.test(n.tagName)) { flush(); parts.push(n); } else run.push(n); }
    flush(); p.replaceWith(...parts);
  }
  if (keep && page.contains(keep[0])) { try { const r = document.createRange(); r.setStart(keep[0], keep[1]); r.collapse(true); s.removeAllRanges(); s.addRange(r); } catch {} }
}
function updateBar() {
  if (!E.open) return;
  const live = inPage();
  for (const b of $$('#edBar [data-state]')) b.setAttribute('aria-pressed', live && document.queryCommandState(b.dataset.state));
  if (live) {
    const v = String(document.queryCommandValue('formatBlock') || '').toLowerCase().replace(/[<>]/g, '');
    $('#edBlock').value = ['h1', 'h2', 'h3', 'blockquote', 'pre'].includes(v) ? v : 'p';
  }
}
function showLink() {
  const s = getSelection();
  if (!inPage()) { toast('Click in the document first.'); return; }
  E.range = s.getRangeAt(0).cloneRange();
  const a = (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement).closest('a');
  const box = $('#edLink'), rr = E.range.getBoundingClientRect();
  box.hidden = false;
  box.style.left = Math.max(12, Math.min(innerWidth - box.offsetWidth - 12, rr.left)) + 'px';
  box.style.top = Math.min(innerHeight - box.offsetHeight - 12, (rr.bottom || rr.top) + 10) + 'px';
  $('#edLinkIn').value = a ? a.getAttribute('href') : '';
  $('#edLinkIn').focus(); $('#edLinkIn').select();
}
function hideLink() { $('#edLink').hidden = true; }
function restoreRange() { $('#edPage').focus(); if (E.range) { const s = getSelection(); s.removeAllRanges(); s.addRange(E.range); } }
function applyLink() {
  let url = $('#edLinkIn').value.trim();
  if (!url) return removeLink();
  if (!/^[a-z][a-z0-9+.-]*:/i.test(url)) url = (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(url) ? 'mailto:' : 'https://') + url;
  if (!/^(https?:|mailto:)/i.test(url)) { toast('Links must start with http, https or mailto.'); return; }
  hideLink(); restoreRange();
  if (E.range?.collapsed) document.execCommand('insertHTML', false, `<a href="${esc(url)}">${esc(url.replace(/^mailto:/, ''))}</a>`);
  else document.execCommand('createLink', false, url);
  markDirty();
}
function removeLink() { hideLink(); restoreRange(); document.execCommand('unlink'); markDirty(); }
const MD = { '#': ['formatBlock', 'h1'], '##': ['formatBlock', 'h2'], '###': ['formatBlock', 'h3'], '-': ['insertUnorderedList'], '*': ['insertUnorderedList'], '1.': ['insertOrderedList'], '>': ['formatBlock', 'blockquote'], '```': ['formatBlock', 'pre'] };
{
  const page = $('#edPage');
  try { document.execCommand('defaultParagraphSeparator', false, 'p'); document.execCommand('styleWithCSS', false, false); } catch {}
  page.addEventListener('input', e => { if (e.inputType === 'insertParagraph') normalize(); markDirty(); });
  page.addEventListener('keydown', e => {
    if (e.key !== ' ') return;
    const s = getSelection(); if (!s.rangeCount || !s.isCollapsed) return;
    const el = s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement;
    const blk = el.closest('p,div,h1,h2,h3');
    if (!blk || blk === page || !page.contains(blk)) return;
    const r = document.createRange(); r.setStart(blk, 0); r.setEnd(s.anchorNode, s.anchorOffset);
    const m = MD[r.toString()]; if (!m) return;
    e.preventDefault(); r.deleteContents();
    if (!blk.textContent) blk.innerHTML = '<br>';
    const c = document.createRange(); c.setStart(blk, 0); c.collapse(true); s.removeAllRanges(); s.addRange(c);
    exec(m[0], m[1]);
  });
  page.addEventListener('paste', e => {
    const html = e.clipboardData.getData('text/html'), text = e.clipboardData.getData('text/plain');
    e.preventDefault();
    if (html) document.execCommand('insertHTML', false, cleanHtml(html));
    else document.execCommand('insertText', false, text);
    markDirty();
  });
  page.addEventListener('click', e => { const a = e.target.closest('a'); if (a && (e.metaKey || e.ctrlKey)) { e.preventDefault(); window.open(a.href, '_blank', 'noopener'); } });
  $('#edBar').addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
  $('#edBlock').addEventListener('change', e => exec('formatBlock', e.target.value));
  $('#edTitle').addEventListener('input', markDirty);
  $('#edAcct').addEventListener('change', e => { E.acct = e.target.value; S.newAcct = E.acct; });
  $('#edTitle').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#edPage').focus(); } });
  $('#edLinkIn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyLink(); } });
  document.addEventListener('selectionchange', () => { if (E.open) updateBar(); });
  addEventListener('beforeunload', e => { if (E.open && E.dirty) { e.preventDefault(); e.returnValue = ''; } });
}

/* ---------- misc ---------- */
let toastT = 0;
function toast(m, action) {
  const t = $('#toast');
  t.textContent = m; t.classList.toggle('act', !!action);
  if (action) {
    const el = document.createElement(action.href ? 'a' : 'button');
    el.textContent = action.label;
    if (action.href) { el.href = action.href; el.target = '_blank'; el.rel = 'noopener'; }
    el.addEventListener('click', () => { t.classList.remove('show'); action.onClick?.(); });
    t.append(el);
  }
  t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), action ? 8000 : 4200);
}
function showKeys() {
  const k = (a, b) => `<tr><td>${a.split(' ').map(x => `<kbd>${esc(x)}</kbd>`).join(' ')}</td><td>${b}</td></tr>`;
  const mod = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl';
  ask({ title: 'Keyboard shortcuts', html: `<table class="keys">${[
    [`${mod} K`, 'Search files or jump anywhere'], ['/', 'Search'], ['N', 'New…'], ['Space', 'Preview the focused file'], ['← →', 'Previous or next file in a preview'],
    ['I', 'Show or hide file details'], ['?', 'This list'], [`${mod} S`, 'Save in the editors'], [`${mod} K`, 'Add a link in the document editor'], ['Esc', 'Close whatever is open'],
  ].map(x => k(...x)).join('')}</table>`, actions: [{ label: 'Done', value: true, primary: true }] });
}
const isTyping = el => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
function renderSortMenu() {
  $('#sortMenu').innerHTML = Object.entries(SORTS).map(([k, v]) => `<button role="menuitemradio" aria-checked="${k === S.sort}" data-sort="${k}">${v[0]}${k === S.sort ? ui('check') : ''}</button>`).join('');
}
const EXPORTS = {
  doc: [['PDF', 'application/pdf', 'pdf'], ['Word', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'docx'], ['Plain text', 'text/plain', 'txt']],
  sheet: [['Excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'xlsx'], ['PDF', 'application/pdf', 'pdf'], ['CSV, first tab', 'text/csv', 'csv']],
  slide: [['PowerPoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'pptx'], ['PDF', 'application/pdf', 'pdf']],
  image: [['PNG', 'image/png', 'png'], ['PDF', 'application/pdf', 'pdf']],
};
function saveBlob(blob, name) {
  const a = document.createElement('a'), u = URL.createObjectURL(blob);
  a.href = u; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
}
function refreshFile(f) {
  S.cache.set(f.id, f);
  const i = S.files.findIndex(x => x.id === f.id); if (i >= 0) S.files[i] = f;
  if (!$('#pv').hidden && P.f?.id === f.id) { $('#pvName').textContent = f.name; $('#pvInfo').innerHTML = infoHtml(f, kindOf(f.mimeType)); }
  renderContent();
}
async function patchFile(f, body) {
  if (!S.live) { Object.assign(f, body, { modifiedTime: new Date().toISOString() }); return f; }
  if (!(await ensureWrite(f._acct))) return null;
  const r = await apiJson('PATCH', `files/${encodeURIComponent(f.id)}`, { supportsAllDrives: true, fields: FILE_FIELDS }, body, f._acct);
  r._acct = f._acct; return r;
}
const FILE_ACTS = {
  async star() { const f = P.f; try { const r = await patchFile(f, { starred: !f.starred }); if (r) { refreshFile(r); toast(r.starred ? 'Starred.' : 'Removed from Starred.'); } } catch (e) { toast('Couldn’t update: ' + e.message); } },
  async rename() {
    const f = P.f;
    const name = await ask({ title: 'Rename', input: { value: f.name, label: 'New name' }, actions: [{ label: 'Cancel', value: false }, { label: 'Rename', value: true, primary: true }] });
    if (!name || name === f.name) return;
    try { const r = await patchFile(f, { name }); if (r) { refreshFile(r); toast('Renamed.'); } } catch (e) { toast('Couldn’t rename: ' + e.message); }
  },
  async download() {
    const f = P.f, k = kindOf(f.mimeType);
    if (!S.live) return toast('Sample files can’t be downloaded. Connect Google Workspace to download your own.');
    let fmt = null;
    if (f.mimeType.startsWith(G)) {
      const opts = EXPORTS[k]; if (!opts) return toast('Google doesn’t allow downloading this type of file.');
      fmt = await ask({ title: `Download “${f.name}”`, body: 'Choose a format.', actions: [{ label: 'Cancel', value: false }, ...opts.map((o, i) => ({ label: o[0], value: o, primary: i === 0 }))] });
      if (!fmt) return;
    }
    toast('Preparing download…');
    try {
      const blob = fmt ? await req(apiUrl(`files/${encodeURIComponent(f.id)}/export`, { mimeType: fmt[1] }), {}, 'blob', f._acct)
        : await req(apiUrl(`files/${encodeURIComponent(f.id)}`, { alt: 'media', supportsAllDrives: true }), {}, 'blob', f._acct);
      saveBlob(blob, fmt ? `${f.name}.${fmt[2]}` : f.name);
      toast('Downloaded.');
    } catch (e) { toast('Couldn’t download: ' + e.message); }
  },
  async trash() {
    const f = P.f;
    try {
      const r = await patchFile(f, { trashed: true }); if (!r) return;
      if (!S.live) { const i = DEMO.files.indexOf(f); if (i >= 0) DEMO.files.splice(i, 1); }
      S.files = S.files.filter(x => x.id !== f.id); S.cache.delete(f.id); S.tdata = null;
      closePreview(); renderContent();
      toast(`Moved “${f.name}” to trash.`, { label: 'Undo', onClick: async () => {
        try {
          if (S.live) await apiJson('PATCH', `files/${encodeURIComponent(f.id)}`, { supportsAllDrives: true }, { trashed: false }, f._acct);
          else { f.trashed = false; DEMO.files.unshift(f); }
          S.tdata = null; load(true); toast('Restored.');
        } catch (e) { toast('Couldn’t restore: ' + e.message); }
      } });
    } catch (e) { toast('Couldn’t move to trash: ' + e.message); }
  },
};
const ACT = {
  palette: openPal, retry: () => load(true),
  connect: () => connect(), star: FILE_ACTS.star, rename: FILE_ACTS.rename, download: FILE_ACTS.download, trash: FILE_ACTS.trash,
  'acct-menu'() { toggleMenu('acctMenu', renderAcctMenu); },
  'ed-focus'() { $('#ed').classList.toggle('focus'); $('#edPage').focus(); },
  keys: showKeys,
  dismiss() { try { sessionStorage.setItem('folio.banner', '1'); } catch {} $('#banner').innerHTML = ''; },
  drawer() { $('#app').classList.toggle('open'); },
  sort() { toggleMenu('sortMenu', renderSortMenu); },
  'close-pv': closePreview, prev: () => step(-1), next: () => step(1), 'close-pal': closePal,
  'close-setup'() { $('#setup').hidden = true; },
  edit: () => P.f.mimeType === MIME.sheet ? openSheet(P.f) : openEditor(P.f), 'save-topic': saveTopic,
  'ed-close': () => closeEditor(), 'ed-save': () => saveDoc(false), 'ed-copy': () => saveDoc(true),
  'link-apply': applyLink, 'link-remove': removeLink,
  'dlg-cancel': () => dlgRes?.(undefined),
  info() { const pv = $('#pv'); pv.classList.toggle('noinfo'); if (innerWidth >= 760) store.set('noinfo', pv.classList.contains('noinfo')); },
  open(e) { if (!S.live) { e.preventDefault(); toast('This is a sample file. Connect Google Workspace to open your own files.'); } },
  async copy() {
    if (!S.live || !P.f?.webViewLink) return toast('Sample files don’t have links. Connect Google Workspace to copy real ones.');
    try { await navigator.clipboard.writeText(withAuthuser(P.f.webViewLink, P.f._acct)); toast('Link copied.'); } catch { toast('Couldn’t copy. Your browser blocked clipboard access.'); }
  },
};

/* ---------- events ---------- */
const CLICK = []; // [selector, handler] pairs added by other modules
const KEYS = [];  // keydown handlers added by other modules; return true to stop
document.addEventListener('click', e => {
  if (!e.target.closest('.menu-wrap')) closeMenus();
  const acct = e.target.closest('[data-acct],[data-signout],[data-reconnect]');
  if (acct) {
    const d = acct.dataset;
    if (d.acct) return setAcct(d.acct);
    if (d.signout) return signOut(d.signout);
    if (d.reconnect) { closeMenus(); return reconnect(d.reconnect); }
  }
  for (const [sel, fn] of CLICK) { const t = e.target.closest(sel); if (t) return fn(t, e); }
  const t = e.target.closest('[data-dlg],[data-cmd],[data-topic],[data-go],[data-trail],[data-act],[data-id],[data-scroll],[data-layout],[data-sort],[data-pi]');
  if (!t) return;
  const d = t.dataset;
  if (d.dlg != null) dlgRes?.(ask.actions[+d.dlg]?.value);
  else if (d.cmd) exec(d.cmd, d.val);
  else if (d.topic) openTopic(d.topic);
  else if (d.go) { e.preventDefault(); go(d.go); }
  else if (d.trail != null) { S.trail = S.trail.slice(0, +d.trail + 1); go('folder'); }
  else if (d.act) ACT[d.act]?.(e, t);
  else if (d.id) { const f = S.cache.get(d.id); if (f) activate(f, t); }
  else if (d.scroll) { const r = t.closest('.sec').querySelector('.rail'); r.scrollBy({ left: +d.scroll * r.clientWidth * .8, behavior: reduced.matches ? 'auto' : 'smooth' }); }
  else if (d.layout) { if (d.layout !== S.layout) { S.layout = d.layout; store.set('layout', S.layout); S.seen.clear(); transition(() => { renderChrome(); renderContent(); }); } }
  else if (d.sort) { closeMenus(); if (d.sort !== S.sort) { S.sort = d.sort; store.set('sort', S.sort); renderChrome(); load(true); } }
  else if (d.pi != null) runPal(+d.pi);
});
$('#view').addEventListener('keydown', e => {
  const t = e.target.closest('[data-id],[data-topic]');
  if (!t || (e.key !== 'Enter' && e.key !== ' ')) return;
  e.preventDefault();
  if (t.dataset.topic) return openTopic(t.dataset.topic);
  const f = S.cache.get(t.dataset.id); if (f) activate(f, t);
});
$('#palList').addEventListener('mousemove', e => { const b = e.target.closest('[data-pi]'); if (b && +b.dataset.pi !== palSel) { palSel = +b.dataset.pi; markPal(); } });
$('#palIn').addEventListener('input', palInput);
$('#palIn').addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = palItems.length; if (n) { palSel = (palSel + (e.key === 'ArrowDown' ? 1 : -1) + n) % n; markPal(); } }
  else if (e.key === 'Enter') { e.preventDefault(); runPal(palSel); }
});
document.addEventListener('keydown', e => {
  if (!$('#dlg').hidden) {
    if (e.key === 'Escape') { e.preventDefault(); dlgRes?.(undefined); }
    else if (e.key === 'Enter' && e.target.id === 'dlgIn') { e.preventDefault(); dlgRes?.(true); }
    return;
  }
  for (const h of KEYS) if (h(e)) return;
  if (E.open) {
    if (e.key === 'Escape' && $('#ed').classList.contains('focus')) { e.preventDefault(); $('#ed').classList.remove('focus'); return; }
    const mod = e.metaKey || e.ctrlKey, key = e.key.toLowerCase();
    if (mod && key === 's') { e.preventDefault(); saveDoc(false); }
    else if (mod && key === 'k') { e.preventDefault(); showLink(); }
    else if (e.key === 'Escape') { e.preventDefault(); $('#edLink').hidden ? closeEditor() : hideLink(); }
    return;
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#pal').hidden ? openPal() : closePal(); return; }
  if (e.key === 'Escape') {
    if (!$('#pal').hidden) return closePal();
    if (!$('#setup').hidden) return ACT['close-setup']();
    if (!$('#pv').hidden) return closePreview();
    closeMenus(); $('#app').classList.remove('open'); return;
  }
  if (!$('#pv').hidden) {
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'i' && !isTyping(e.target)) ACT.info();
    return;
  }
  if (isTyping(e.target) || !$('#pal').hidden || !$('#setup').hidden || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === '/') { e.preventDefault(); openPal(); }
  else if (e.key === '?') { e.preventDefault(); showKeys(); }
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
  if (t.parentElement?.matches('.thumb,.sc,.att-th')) t.remove();
  else if (t.classList.contains('av')) { const n = t.dataset.n || '?', s = document.createElement('span'); s.className = t.className; s.style.setProperty('--h', hue(n)); s.textContent = initials(n); t.replaceWith(s); }
}, true);
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (VIEWS[h] && h !== S.view) go(h); });
$('#dlgIn').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); dlgRes?.(true); } });
addEventListener('resize', syncNav);
if (!/Mac|iPhone|iPad/.test(navigator.platform)) $('#kbd').textContent = 'Ctrl K';
