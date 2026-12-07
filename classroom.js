'use strict';
/* Google Classroom: classes, assignments, materials and announcements, read-only. */

const CR = 'https://classroom.googleapis.com/v1/';
const C = { data: null, loading: null, course: null, tab: 'work' };
const crApi = (path, params, email) => req(CR + path + (params ? '?' + new URLSearchParams(params) : ''), {}, 'json', email);
const DAY = 864e5;

function dueOf(w) {
  const d = w.dueDate; if (!d) return null;
  return w.dueTime ? new Date(Date.UTC(d.year, d.month - 1, d.day, w.dueTime.hours || 0, w.dueTime.minutes || 0))
    : new Date(d.year, d.month - 1, d.day, 23, 59);
}
const startOfDay = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const dayDiff = d => Math.round((startOfDay(d) - startOfDay(new Date())) / DAY);
function dueLabel(d, short) {
  if (!d) return 'No due date';
  const n = dayDiff(d), t = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  const day = n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : n === -1 ? 'Yesterday' : n > 1 && n < 7 ? d.toLocaleDateString(undefined, { weekday: 'long' }) : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return short ? day : `${day}, ${t}`;
}
// Where an assignment stands for the student.
function statusOf(w) {
  const s = w.sub || {}, d = w.due;
  if (s.state === 'RETURNED') return s.assignedGrade != null && w.max ? ['graded', `${s.assignedGrade}/${w.max}`] : ['done', 'Returned'];
  if (s.state === 'TURNED_IN') return ['done', 'Turned in'];
  if (d && d < Date.now()) return ['missing', 'Missing'];
  if (d && d - Date.now() < 2 * DAY) return ['soon', 'Due soon'];
  return ['open', 'Assigned'];
}
const isOpen = w => !['TURNED_IN', 'RETURNED'].includes(w.sub?.state);

function crColor(id) { let h = 0; for (const c of String(id)) h = h * 31 + c.charCodeAt(0) | 0; return ACOLORS[Math.abs(h) % ACOLORS.length]; }

/* ---------- loading ---------- */
function classroomAccounts() {
  if (!S.live) return activeAccts().filter(a => DEMO.classroom.courses.length && a.email === DEMO.accounts[1].email);
  return activeAccts();
}
async function loadClassroom(force) {
  if (C.data && !force && C.data.cur === curAcct() && C.data.live === S.live && Date.now() - C.data.at < 5 * 60e3) return C.data;
  if (C.loading) return C.loading;
  C.loading = (async () => {
    const out = { at: Date.now(), cur: curAcct(), live: S.live, courses: [], work: [], mats: [], ann: [], need: [], errs: [] };
    if (!S.live) {
      await new Promise(r => setTimeout(r, 380));
      const e = DEMO.accounts[1].email;
      if (curAcct() === 'all' || curAcct() === e) {
        const X = DEMO.classroom;
        out.courses = X.courses.map(c => ({ ...c, acct: e }));
        out.work = X.work.map(w => normWork(w, w._sub, e, w.topic));
        out.mats = X.materials.map(m => ({ ...m, acct: e }));
        out.ann = X.announcements.map(a => ({ ...a, acct: e }));
      }
    } else {
      await Promise.all(activeAccts().map(async ({ email: e }) => {
        if (!hasScopes(e, CLASS_SCOPES)) { out.need.push(e); return; }
        try {
          const r = await crApi('courses', { courseStates: 'ACTIVE', pageSize: 50 }, e);
          const cs = r.courses || [];
          out.courses.push(...cs.map(c => ({ id: c.id, name: c.name, section: c.section || '', room: c.room || '', teacher: '', color: crColor(c.id), alternateLink: c.alternateLink, acct: e })));
          await Promise.all(cs.map(async c => {
            const [cw, subs, mats, ann, tops] = await Promise.allSettled([
              crApi(`courses/${c.id}/courseWork`, { pageSize: 60, orderBy: 'updateTime desc' }, e),
              crApi(`courses/${c.id}/courseWork/-/studentSubmissions`, { userId: 'me', pageSize: 200 }, e),
              crApi(`courses/${c.id}/courseWorkMaterials`, { pageSize: 40 }, e),
              crApi(`courses/${c.id}/announcements`, { pageSize: 10 }, e),
              crApi(`courses/${c.id}/topics`, { pageSize: 60 }, e),
            ]);
            const v = x => x.status === 'fulfilled' ? x.value : {};
            const topic = new Map((v(tops).topic || []).map(t => [t.topicId, t.name]));
            const sub = new Map((v(subs).studentSubmissions || []).map(s => [s.courseWorkId, s]));
            for (const w of v(cw).courseWork || []) out.work.push(normWork({ ...w, courseId: c.id }, sub.get(w.id), e, topic.get(w.topicId)));
            for (const m of v(mats).courseWorkMaterial || []) out.mats.push({ ...m, courseId: c.id, topic: topic.get(m.topicId), acct: e });
            for (const a of v(ann).announcements || []) out.ann.push({ ...a, courseId: c.id, acct: e });
          }));
        } catch (er) { out.errs.push([e, crError(er)]); }
      }));
    }
    out.courses.sort((a, b) => a.name.localeCompare(b.name));
    C.data = out; C.loading = null;
    return out;
  })();
  try { return await C.loading; } catch (e) { C.loading = null; throw e; }
}
function normWork(w, sub, acct, topic) {
  return { id: w.id, courseId: w.courseId, title: w.title || 'Untitled assignment', desc: w.description || '', due: dueOf(w), max: w.maxPoints, link: w.alternateLink, mats: w.materials || [], topic: topic || '', type: w.workType, sub: sub || {}, acct, created: w.creationTime };
}
function crError(e) {
  const m = e.message || String(e);
  if (/has not been used|is disabled|SERVICE_DISABLED/i.test(m)) return 'The Google Classroom API isn’t turned on for your Google Cloud project. In Cloud Console, open APIs & Services → Library, search for “Google Classroom API” and click Enable, then try again.';
  if (e.status === 403) return 'Classroom said no. Your school may not allow third-party apps to read Classroom. Ask your school’s IT admin, or try again later. (' + m + ')';
  return m;
}
const courseOf = id => C.data?.courses.find(c => c.id === id);

/* ---------- views ---------- */
const crHas = () => !!C.data && C.data.cur === curAcct() && C.data.live === S.live;
VX.classroom = {
  navId: 'classroom', noSort: true,
  async load() { await loadClassroom(); return { files: [], next: null }; },
  has: crHas,
  head() {
    const d = C.data, open = d ? d.work.filter(isOpen) : [];
    const missing = open.filter(w => w.due && w.due < Date.now()).length, week = open.filter(w => w.due && w.due >= Date.now() && w.due - Date.now() < 7 * DAY).length;
    const p = !d ? VIEWS.classroom.sub : !d.courses.length ? VIEWS.classroom.sub
      : `${d.courses.length} class${d.courses.length === 1 ? '' : 'es'} · ${week} due this week${missing ? ` · <span class="miss">${missing} missing</span>` : ''}`;
    return { t: 'Classroom', p, acts: `<div class="vh-acts"><button class="btn" data-act="cr-refresh">${ui('refresh')}Refresh</button></div>` };
  },
  body() { return crBody(); },
  skeleton: crSkeleton,
  empty: () => ['No classes yet', 'Nothing came back from Google Classroom for this account.'],
};
VX.course = {
  navId: 'classroom', noSort: true,
  async load() { await loadClassroom(); return { files: [], next: null }; },
  has: () => crHas() && !!courseOf(C.course),
  crumbs: (root, sep) => `${root}<button data-go="classroom">Classroom</button>${sep}<b>${esc(courseOf(C.course)?.name || 'Class')}</b>`,
  head() {
    const c = courseOf(C.course);
    if (!c) return { t: 'Class', p: '' };
    return { t: esc(c.name), cls: 'course-h', style: `--cc:${c.color}`, p: [c.section, c.room && 'Room ' + c.room, c.teacher].filter(Boolean).map(esc).join(' · ') || 'Google Classroom',
      acts: `<div class="vh-acts"><a class="btn" href="${esc(withAuthuser(c.alternateLink, c.acct) || '#')}" target="_blank" rel="noopener">${ui('ext')}Open in Classroom</a></div>` };
  },
  body() { return courseBody(); },
  skeleton: crSkeleton,
  empty: () => ['Class not found', 'It may have been archived.', ui('cap'), '<button class="btn" data-go="classroom">Back to Classroom</button>'],
};
function crSkeleton() {
  return `<div class="cr-wrap"><div class="agenda sk">${'<div class="ag-row"><div class="bar"></div><div class="bar"></div></div>'.repeat(4)}</div><div class="cgrid">${'<div class="ccard sk"><div class="cc-top"></div><div class="bar"></div><div class="bar"></div></div>'.repeat(4)}</div></div>`;
}

function connectPanel(need) {
  return need.map(e => `<div class="cr-connect"><span class="cr-ico">${ui('cap')}</span><div><b>Connect Google Classroom${multi() ? ` for ${esc(e)}` : ''}</b><p>Folio will ask Google for read-only access to your classes, assignments, materials and announcements. It can’t submit work or post anything.</p></div><button class="btn primary" data-cgrant="${esc(e)}">Connect Classroom</button></div>`).join('');
}

function agendaRow(w, i) {
  const c = courseOf(w.courseId), [st, stl] = statusOf(w);
  return `<button class="ag-row" data-asg="${esc(w.id)}" style="--cc:${c?.color};--i:${i}"><span class="ag-bar"></span><span class="ag-main"><b>${esc(w.title)}</b><small>${esc(c?.name || '')}${w.max ? ` · ${w.max} pts` : ''}</small></span><span class="ag-when">${w.due ? esc(w.due.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })) : ''}</span><span class="chip st-${st}">${esc(stl)}</span></button>`;
}
function agenda(list, limit = 40) {
  const groups = new Map();
  for (const w of list.slice(0, limit)) {
    const n = dayDiff(w.due), k = n < 0 ? 'Missing' : dueLabel(w.due, true);
    if (!groups.has(k)) groups.set(k, { n, d: w.due, items: [] });
    groups.get(k).items.push(w);
  }
  let i = 0;
  return [...groups].map(([k, g]) => `<div class="ag-day${g.n < 0 ? ' miss' : ''}"><div class="ag-date"><b>${g.n < 0 ? '!' : g.d.getDate()}</b><span>${esc(g.n < 0 || g.n < 7 ? k : g.d.toLocaleDateString(undefined, { weekday: 'long' }))}</span>${g.n > 1 ? `<small>${esc(g.d.toLocaleDateString(undefined, { month: 'short' }))}</small>` : ''}</div><div class="ag-list">${g.items.map(w => agendaRow(w, i++)).join('')}</div></div>`).join('');
}
const upcoming = (d, days = 14) => d.work.filter(w => isOpen(w) && w.due && w.due - Date.now() < days * DAY).sort((a, b) => a.due - b.due);

function crBody() {
  const d = C.data;
  let h = connectPanel(d.need) + d.errs.map(([e, m]) => `<div class="cr-connect err"><span class="cr-ico">${ui('info')}</span><div><b>Couldn’t load Classroom${multi() ? ` for ${esc(e)}` : ''}</b><p>${esc(m)}</p></div><button class="btn" data-act="cr-refresh">Try again</button></div>`).join('');
  if (!d.courses.length) {
    if (d.need.length || d.errs.length) return `<div class="cr-wrap">${h}</div>`;
    return `<div class="cr-wrap">${h}<div class="state"><div class="art">${ui('cap')}</div><h3>No active classes</h3><p>${S.live ? 'This account isn’t enrolled in any active Google Classroom classes.' : 'Switch to the School sample account, or All accounts, to see sample classes.'}</p>${!S.live ? `<button class="btn" data-acct="${esc(DEMO.accounts[1].email)}">Show the School account</button>` : ''}</div></div>`;
  }
  const up = upcoming(d);
  h += `<section class="sec"><div class="sh"><h2>Due soon</h2><small class="sh-note">Missing work and the next two weeks</small></div>${up.length ? `<div class="agenda">${agenda(up)}</div>` : `<div class="cr-empty">${ui('check')}<span>You’re all caught up. Nothing due in the next two weeks.</span></div>`}</section>`;
  h += `<section class="sec"><div class="sh"><h2>Classes</h2></div><div class="cgrid">${d.courses.map((c, i) => {
    const open = d.work.filter(w => w.courseId === c.id && isOpen(w)), next = open.filter(w => w.due && w.due > Date.now()).sort((a, b) => a.due - b.due)[0];
    const miss = open.filter(w => w.due && w.due < Date.now()).length;
    return `<button class="ccard" data-course="${esc(c.id)}" style="--cc:${c.color};--i:${i}"><div class="cc-top"><b>${esc(c.name)}</b><small>${esc([c.section, c.teacher].filter(Boolean).join(' · '))}</small><span class="cc-ini">${esc(c.name.split(/\s+/).map(x => x[0]).join('').slice(0, 2))}</span></div><div class="cc-body">${next ? `<span class="cc-k">Next up</span><span class="cc-n">${esc(next.title)}</span><span class="cc-d">${esc(dueLabel(next.due))}</span>` : '<span class="cc-k">Next up</span><span class="cc-n muted">Nothing scheduled</span>'}</div><div class="cc-foot">${miss ? `<span class="chip st-missing">${miss} missing</span>` : ''}<span>${open.length} open</span>${multi() && curAcct() === 'all' ? `<i class="adot" style="--ac:${acctOf(c.acct)?.color}" title="${esc(c.acct)}"></i>` : ''}</div></button>`;
  }).join('')}</div></section>`;
  const ann = d.ann.slice().sort((a, b) => String(b.updateTime).localeCompare(String(a.updateTime))).slice(0, 5);
  if (ann.length) h += `<section class="sec"><div class="sh"><h2>Latest announcements</h2></div><div class="stream">${ann.map(annItem).join('')}</div></section>`;
  return `<div class="cr-wrap">${h}</div>`;
}
function annItem(a) {
  const c = courseOf(a.courseId);
  return `<article class="ann" style="--cc:${c?.color}"><div class="ann-h"><span class="ann-dot"></span><b>${esc(c?.name || '')}</b><small>${esc(ago(a.updateTime))}</small></div><p>${esc(a.text || '')}</p>${matList(a.materials || [], a.acct)}</article>`;
}

function courseBody() {
  const d = C.data, c = courseOf(C.course);
  const work = d.work.filter(w => w.courseId === c.id), mats = d.mats.filter(m => m.courseId === c.id), ann = d.ann.filter(a => a.courseId === c.id);
  const tabs = [['work', 'Assignments', work.length], ['mats', 'Materials', mats.length], ['stream', 'Stream', ann.length]];
  let h = `<div class="ctabs" role="tablist">${tabs.map(([k, l, n]) => `<button role="tab" aria-selected="${C.tab === k}" data-ctab="${k}">${l}<span>${n}</span></button>`).join('')}</div>`;
  if (C.tab === 'work') {
    if (!work.length) h += '<div class="cr-empty">No assignments in this class yet.</div>';
    const open = work.filter(isOpen).sort((a, b) => (a.due || Infinity) - (b.due || Infinity)), done = work.filter(w => !isOpen(w));
    if (open.length) h += `<section class="sec"><div class="sh"><h2>To do</h2></div><div class="alist">${open.map(asgRow).join('')}</div></section>`;
    if (done.length) h += `<section class="sec"><div class="sh"><h2>Done</h2></div><div class="alist">${done.map(asgRow).join('')}</div></section>`;
  } else if (C.tab === 'mats') {
    if (!mats.length) h += '<div class="cr-empty">No materials posted in this class yet.</div>';
    const byTopic = new Map();
    for (const m of mats) { const t = m.topic || 'Other'; if (!byTopic.has(t)) byTopic.set(t, []); byTopic.get(t).push(m); }
    for (const [t, ms] of byTopic) h += `<section class="sec"><div class="sh"><h2>${esc(t)}</h2></div><div class="mlist">${ms.map(m => `<div class="mat"><div class="mat-h"><b>${esc(m.title || 'Material')}</b><small>${esc(ago(m.updateTime))}</small></div>${m.description ? `<p>${esc(m.description)}</p>` : ''}${matList(m.materials || [], m.acct)}</div>`).join('')}</div></section>`;
  } else {
    h += ann.length ? `<div class="stream">${ann.map(annItem).join('')}</div>` : '<div class="cr-empty">No announcements yet.</div>';
  }
  return `<div class="cr-wrap">${h}</div>`;
}
function asgRow(w, i) {
  const [st, stl] = statusOf(w);
  return `<button class="arow" data-asg="${esc(w.id)}" style="--i:${i}"><span class="a-ico">${ICONS_ASG}</span><span class="a-main"><b>${esc(w.title)}</b><small>${esc(w.topic || '')}${w.topic && w.max ? ' · ' : ''}${w.max ? w.max + ' pts' : ''}</small></span><span class="a-due">${esc(w.due ? dueLabel(w.due) : 'No due date')}</span><span class="chip st-${st}">${esc(stl)}</span></button>`;
}
const ICONS_ASG = '<svg class="u" viewBox="0 0 24 24"><rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 3.5V6h6V3.5M8.5 11h7M8.5 14.5h7M8.5 18h4"/></svg>';

function matList(mats, acct) {
  if (!mats.length) return '';
  return `<div class="atts">${mats.map(m => {
    if (m.driveFile) { const f = m.driveFile.driveFile; return `<button class="att" data-att="${esc(f.id)}" data-acct2="${esc(acct)}"><span class="att-th">${f.thumbnailUrl ? `<img src="${esc(f.thumbnailUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ''}${icon('doc', 20)}</span><span><b>${esc(f.title || 'Drive file')}</b><small>Google Drive</small></span></button>`; }
    const l = m.link || m.youtubeVideo || m.form; if (!l) return '';
    const url = l.url || l.alternateLink || l.formUrl, kind = m.youtubeVideo ? 'YouTube' : m.form ? 'Google Form' : (() => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return 'Link'; } })();
    return `<a class="att" href="${esc(url)}" target="_blank" rel="noopener"><span class="att-th">${ui(m.youtubeVideo ? 'play' : 'ext')}</span><span><b>${esc(l.title || url)}</b><small>${esc(kind)}</small></span></a>`;
  }).join('')}</div>`;
}

/* ---------- assignment details ---------- */
async function openAssignment(id) {
  const w = C.data.work.find(x => x.id === id); if (!w) return;
  const c = courseOf(w.courseId), [st, stl] = statusOf(w);
  const html = `<div class="asg" style="--cc:${c?.color}"><div class="asg-meta"><span class="chip st-${st}">${esc(stl)}</span><span>${esc(c?.name || '')}</span><span>${esc(w.due ? 'Due ' + dueLabel(w.due) : 'No due date')}</span>${w.max ? `<span>${w.max} points</span>` : ''}</div>${w.desc ? `<p class="asg-d">${esc(w.desc).replace(/\n/g, '<br>')}</p>` : ''}${matList(w.mats, w.acct)}</div>`;
  const r = await ask({ title: w.title, html, cls: 'wide', actions: [{ label: 'Close', value: false }, { label: 'Start a doc for this', value: 'doc' }, { label: 'Open in Classroom', value: 'open', primary: true }] });
  if (r === 'open') window.open(withAuthuser(w.link, w.acct) || 'https://classroom.google.com/', '_blank', 'noopener');
  else if (r === 'doc') startDocFor(w);
}
function startDocFor(w) {
  const c = courseOf(w.courseId), name = acctOf(w.acct)?.name?.replace(/\s*\(.*\)$/, '') || '';
  S.newAcct = w.acct;
  openEditor(null, {
    title: `${w.title} — ${c?.name || 'Class'}`,
    html: `<p>${esc(name)}<br>${esc(c?.teacher || c?.name || '')}<br>${esc(c?.name || '')}${c?.section ? ', ' + esc(c.section) : ''}<br>${esc(new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }))}</p><h1>${esc(w.title)}</h1>${w.desc ? `<blockquote>${esc(w.desc)}</blockquote>` : ''}<p><br></p>`,
  });
}
async function openAttachment(id, acct) {
  dlgRes?.(undefined);
  let f = S.cache.get(id) || (!S.live && DEMO.files.find(x => x.id === id));
  if (!f && S.live) {
    try { f = await api(`files/${encodeURIComponent(id)}`, { fields: FILE_FIELDS, supportsAllDrives: true }, acct); f._acct = acct; S.cache.set(id, f); }
    catch (e) { return toast('Couldn’t open that file: ' + e.message); }
  }
  if (f) openPreview(f, null);
}

/* ---------- home strip ---------- */
function homeDue() {
  if (S.live && !activeAccts().some(a => hasScopes(a.email, CLASS_SCOPES))) return '';
  if (!crHas()) {
    if (!C.loading) loadClassroom().then(() => { if (S.view === 'home' && !S.busy) renderContent(); }).catch(() => {});
    return '';
  }
  const up = upcoming(C.data, 7).slice(0, 4);
  if (!up.length) return '';
  return `<section class="sec"><div class="sh"><h2>Due soon in Classroom</h2><button class="lnk" data-go="classroom">All classes ${ui('arrow')}</button></div><div class="due-strip">${up.map((w, i) => {
    const c = courseOf(w.courseId), [st, stl] = statusOf(w);
    return `<button class="due" data-asg="${esc(w.id)}" style="--cc:${c?.color};--i:${i}"><small>${esc(c?.name || '')}</small><b>${esc(w.title)}</b><span class="due-f"><span>${esc(dueLabel(w.due))}</span><span class="chip st-${st}">${esc(stl)}</span></span></button>`;
  }).join('')}</div></section>`;
}
HOME_EXT.push(homeDue);

/* ---------- wiring ---------- */
CLICK.push(
  ['[data-course]', t => { C.course = t.dataset.course; C.tab = 'work'; go('course'); }],
  ['[data-ctab]', t => { C.tab = t.dataset.ctab; renderContent(); }],
  ['[data-asg]', t => openAssignment(t.dataset.asg)],
  ['[data-att]', t => openAttachment(t.dataset.att, t.dataset.acct2)],
  ['[data-cgrant]', async t => {
    const e = t.dataset.cgrant;
    const ok = await grant(e, CLASS_SCOPES);
    if (ok) { C.data = null; go('classroom'); }
  }],
);
ACT['cr-refresh'] = () => { C.data = null; load(true); };
PAL_EXT.push(q => {
  const out = [];
  out.title = 'Classroom';
  if (!C.data || !q) return out;
  for (const w of C.data.work) if (w.title.toLowerCase().includes(q)) { out.push({ ic: ICONS_ASG, label: w.title, meta: courseOf(w.courseId)?.name, fn: () => openAssignment(w.id) }); if (out.length > 4) break; }
  for (const c of C.data.courses) if (c.name.toLowerCase().includes(q) && out.length < 7) out.push({ ic: ui('cap'), label: c.name, meta: 'Class', fn: () => { C.course = c.id; C.tab = 'work'; go('course'); } });
  return out;
});
