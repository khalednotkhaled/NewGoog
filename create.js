'use strict';
/* Creating things: the New menu, templates, a spreadsheet editor, blank Google files and uploads. */

/* ---------- templates ---------- */
const today = () => new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
const me = () => (acctOf(newAcct())?.name || 'Your name').replace(/\s*\(.*\)$/, '');
const DOC_TPL = [
  ['essay', 'Essay (MLA)', 'Heading, title and body', () => ({ title: 'Essay', html: `<p>${esc(me())}<br>Teacher’s name<br>Class<br>${today()}</p><h1>Title of your essay</h1><p>Start with a hook, give some context, and end the paragraph with your thesis.</p><p>Body paragraph: a claim, evidence, and analysis that explains how the evidence supports the claim.</p><p>Conclusion: return to the thesis and say why it matters.</p><h2>Works Cited</h2><p>Author. <i>Title</i>. Publisher, Year.</p>` })],
  ['lab', 'Lab report', 'Purpose, method, results', () => ({ title: 'Lab report', html: `<h1>Lab: Title</h1><p>${esc(me())} · ${today()}</p><h2>Purpose</h2><p>What question is this lab answering?</p><h2>Hypothesis</h2><p>If …, then …, because …</p><h2>Materials</h2><ul><li></li></ul><h2>Procedure</h2><ol><li></li></ol><h2>Data and results</h2><p></p><h2>Analysis</h2><p></p><h2>Conclusion</h2><p>Was the hypothesis supported? What were the sources of error?</p>` })],
  ['notes', 'Cornell notes', 'Cues, notes, summary', () => ({ title: 'Notes — Topic', html: `<h1>Topic</h1><p>${esc(me())} · Class · ${today()}</p><h2>Questions and cues</h2><ul><li>Key question</li><li>Vocabulary word</li></ul><h2>Notes</h2><ul><li>Main idea</li><li>Supporting detail</li></ul><h2>Summary</h2><p>Sum up the lesson in two or three sentences.</p>` })],
  ['meeting', 'Meeting notes', 'Agenda, decisions, actions', () => ({ title: `Meeting notes — ${today()}`, html: `<h1>Meeting notes</h1><p>${today()} · Attendees: </p><h2>Agenda</h2><ol><li></li></ol><h2>Notes</h2><p></p><h2>Decisions</h2><ul><li></li></ul><h2>Action items</h2><ul><li>Owner: task, by date</li></ul>` })],
  ['plan', 'Project plan', 'Goals, milestones, risks', () => ({ title: 'Project plan', html: `<h1>Project name</h1><p>Owner: ${esc(me())} · Updated ${today()}</p><h2>Goal</h2><p>What does success look like?</p><h2>Milestones</h2><ol><li>Milestone, date</li></ol><h2>Risks</h2><ul><li></li></ul><h2>Open questions</h2><ul><li></li></ul>` })],
  ['resume', 'Résumé', 'Experience, education, skills', () => ({ title: `${me()} — Résumé`, html: `<h1>${esc(me())}</h1><p>email@example.com · City · Portfolio link</p><h2>Experience</h2><h3>Role, Organization</h3><p>Dates</p><ul><li>What you did and the result.</li></ul><h2>Education</h2><p>School, expected graduation</p><h2>Skills</h2><p>Skill, skill, skill</p>` })],
];
const SHEET_TPL = [
  ['budget', 'Monthly budget', 'Income, spending, balance', () => ({ title: 'Monthly budget', rows: [['Item', 'Category', 'Planned', 'Actual', 'Difference'], ['Paycheck', 'Income', '1200', '1200', '=D2-C2'], ['Rent', 'Housing', '-600', '-600', '=D3-C3'], ['Groceries', 'Food', '-220', '-245', '=D4-C4'], ['Transport', 'Travel', '-60', '-48', '=D5-C5'], ['Fun', 'Leisure', '-80', '-95', '=D6-C6'], ['Balance', '', '=SUM(C2:C6)', '=SUM(D2:D6)', '=D7-C7']] })],
  ['grades', 'Grade tracker', 'Weighted average by class', () => ({ title: 'Grade tracker', rows: [['Assignment', 'Class', 'Score', 'Out of', 'Percent'], ['Unit 3 test', 'Chemistry', '42', '50', '=ROUND(C2/D2*100,1)'], ['Essay', 'Literature', '88', '100', '=ROUND(C3/D3*100,1)'], ['Quiz 7', 'Calculus', '17', '20', '=ROUND(C4/D4*100,1)'], ['Project', 'CS', '24', '25', '=ROUND(C5/D5*100,1)'], ['Average', '', '=SUM(C2:C5)', '=SUM(D2:D5)', '=ROUND(AVERAGE(E2:E5),1)']] })],
  ['schedule', 'Study schedule', 'Days, subjects, hours', () => ({ title: 'Study schedule', rows: [['Day', 'Subject', 'Topic', 'Hours', 'Done'], ['Mon', '', '', '1', ''], ['Tue', '', '', '1', ''], ['Wed', '', '', '1', ''], ['Thu', '', '', '1', ''], ['Fri', '', '', '1', ''], ['Total', '', '', '=SUM(D2:D6)', '=COUNTIF(E2:E6,"Yes")&" of 5"']] })],
];

/* ---------- New menu ---------- */
const BLANK = {
  slide: ['Presentation', 'Google Slides', G + 'presentation', 'Untitled presentation'],
  form: ['Form', 'Google Forms', G + 'form', 'Untitled form'],
  drawing: ['Drawing', 'Google Drawings', G + 'drawing', 'Untitled drawing'],
};
function renderNewMenu() {
  const L = S.live ? liveAccts() : DEMO.accounts, cur = newAcct();
  const big = (act, k, t, s) => `<button class="nm-big" data-new="${act}">${icon(k, 26)}<span><b>${t}</b><small>${s}</small></span></button>`;
  $('#newMenu').innerHTML =
    (L.length > 1 ? `<div class="nm-acct"><span>Create in</span>${L.map(a => `<button class="nm-chip${a.email === cur ? ' on' : ''}" data-newacct="${esc(a.email)}" title="${esc(a.email)}">${acctAv(a)}${esc((a.name || a.email).replace(/^.*\((.*)\)$/, '$1').split(' ')[0])}</button>`).join('')}</div>` : '')
    + `<div class="nm-grid">${big('doc', 'doc', 'Document', 'Write in Folio')}${big('sheet', 'sheet', 'Spreadsheet', 'Edit in Folio')}${big('slide', 'slide', 'Presentation', 'Google Slides')}${big('form', 'form', 'Form', 'Google Forms')}${big('drawing', 'image', 'Drawing', 'Google Drawings')}${big('upload', 'file', 'Upload', 'Files from your device')}</div>`
    + `<div class="nm-h">Document templates</div><div class="nm-tpls">${DOC_TPL.map(t => `<button class="nm-tpl" data-tpl="d:${t[0]}">${icon('doc', 16)}<span><b>${t[1]}</b><small>${t[2]}</small></span></button>`).join('')}</div>`
    + `<div class="nm-h">Spreadsheet templates</div><div class="nm-tpls">${SHEET_TPL.map(t => `<button class="nm-tpl" data-tpl="s:${t[0]}">${icon('sheet', 16)}<span><b>${t[1]}</b><small>${t[2]}</small></span></button>`).join('')}</div>`;
}
function newThing(kind) {
  closeMenus();
  if (kind === 'doc') return openEditor(null);
  if (kind === 'sheet') return openSheet(null);
  if (kind === 'upload') return pickFiles();
  return createBlank(kind);
}
async function createBlank(kind) {
  const [label, app, mime, name] = BLANK[kind];
  if (!S.live) return toast(`${app} opens in Google. Connect Google Workspace to create a real ${label.toLowerCase()}.`);
  const e = newAcct();
  if (!(await ensureWrite(e))) return;
  try {
    const parents = S.view === 'folder' && S.trail.at(-1).acct === e ? [S.trail.at(-1).id] : undefined;
    const f = await apiJson('POST', 'files', { fields: FILE_FIELDS, supportsAllDrives: true }, { name, mimeType: mime, ...(parents ? { parents } : {}) }, e);
    f._acct = e; S.cache.set(f.id, f); S.tdata = null;
    toast(`Created “${name}”.`, { label: `Open in ${app}`, href: withAuthuser(f.webViewLink, e) });
    if (!VX[S.view]) load(true);
  } catch (er) { toast(`Couldn’t create the ${label.toLowerCase()}: ${er.message}`); }
}

/* ---------- formulas ---------- */
const colName = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = (i - m - 1) / 26; } return s; };
const colIdx = s => [...s.toUpperCase()].reduce((a, c) => a * 26 + c.charCodeAt(0) - 64, 0) - 1;
class FErr extends Error {}
function evalGrid(rows) {
  const memo = new Map(), stack = new Set();
  const raw = (r, c) => rows[r]?.[c] ?? '';
  const lit = v => { const t = String(v).trim(); return t === '' ? '' : /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t) ? +t : /^[-+]?[\d.]+%$/.test(t) ? parseFloat(t) / 100 : t; };
  function cell(r, c) {
    const k = r + ',' + c;
    if (memo.has(k)) return memo.get(k);
    if (stack.has(k)) throw new FErr('#CYCLE!');
    const s = String(raw(r, c));
    let v;
    if (s.startsWith('=') && s.length > 1) { stack.add(k); try { v = formula(s.slice(1)); } catch (e) { v = e instanceof FErr ? e.message : '#ERROR!'; } stack.delete(k); }
    else v = lit(s);
    if (Array.isArray(v)) v = v[0] ?? '';
    memo.set(k, v); return v;
  }
  const isErr = v => typeof v === 'string' && /^#[A-Z/0!?]+!?$/.test(v) && v.length > 2;
  const num = v => { if (isErr(v)) throw new FErr(v); if (v === '' || v == null) return 0; if (typeof v === 'boolean') return +v; const n = +v; if (Number.isNaN(n)) throw new FErr('#VALUE!'); return n; };
  const flat = args => args.flat(Infinity);
  const nums = args => flat(args).filter(v => typeof v === 'number' || typeof v === 'boolean' || (isErr(v) && num(v)));
  const crit = (v, c) => {
    const m = String(c).match(/^(<=|>=|<>|<|>|=)?(.*)$/), op = m[1] || '=', t = lit(m[2]);
    const a = typeof t === 'number' ? (v === '' ? NaN : +v) : String(v).toLowerCase(), b = typeof t === 'number' ? t : String(t).toLowerCase();
    return op === '=' ? a === b : op === '<>' ? a !== b : op === '<' ? a < b : op === '>' ? a > b : op === '<=' ? a <= b : a >= b;
  };
  const FN = {
    SUM: a => nums(a).reduce((x, y) => x + num(y), 0),
    AVERAGE: a => { const n = nums(a); if (!n.length) throw new FErr('#DIV/0!'); return n.reduce((x, y) => x + num(y), 0) / n.length; },
    MIN: a => { const n = nums(a).map(num); return n.length ? Math.min(...n) : 0; },
    MAX: a => { const n = nums(a).map(num); return n.length ? Math.max(...n) : 0; },
    COUNT: a => nums(a).length, COUNTA: a => flat(a).filter(v => v !== '').length,
    COUNTIF: ([r, c]) => flat([r]).filter(v => crit(v, c)).length,
    SUMIF: ([r, c, s]) => { const R = flat([r]), Sx = s ? flat([s]) : R; return R.reduce((t, v, i) => t + (crit(v, c) ? num(Sx[i]) : 0), 0); },
    ROUND: ([x, d = 0]) => { const p = 10 ** num(d); return Math.round(num(x) * p) / p; },
    ABS: ([x]) => Math.abs(num(x)), SQRT: ([x]) => { if (num(x) < 0) throw new FErr('#NUM!'); return Math.sqrt(num(x)); },
    POWER: ([x, y]) => num(x) ** num(y), MOD: ([x, y]) => { if (!num(y)) throw new FErr('#DIV/0!'); return num(x) % num(y); },
    IF: ([c, a = true, b = false]) => (typeof c === 'string' ? c !== '' : !!num(c)) ? a : b,
    AND: a => flat(a).every(v => !!num(v)), OR: a => flat(a).some(v => !!num(v)), NOT: ([x]) => !num(x),
    CONCAT: a => flat(a).join(''), CONCATENATE: a => flat(a).join(''), UPPER: ([x]) => String(x).toUpperCase(), LOWER: ([x]) => String(x).toLowerCase(), LEN: ([x]) => String(x).length,
    TODAY: () => new Date().toLocaleDateString(),
  };
  function formula(src) {
    const toks = [], re = /\s*(?:(\d+\.?\d*(?:e[-+]?\d+)?|\.\d+)|("(?:[^"]|"")*")|(\$?[A-Za-z]{1,3}\$?\d+)|([A-Za-z_][A-Za-z0-9_.]*)|(<=|>=|<>|[-+*/^&(),:%=<>]))/gy;
    let m, i = 0;
    while (i < src.length) {
      re.lastIndex = i; m = re.exec(src);
      if (!m) { if (/^\s*$/.test(src.slice(i))) break; throw new FErr('#ERROR!'); }
      i = re.lastIndex;
      if (m[1]) toks.push(['n', +m[1]]); else if (m[2]) toks.push(['s', m[2].slice(1, -1).replace(/""/g, '"')]);
      else if (m[3]) toks.push(['r', m[3].replace(/\$/g, '').toUpperCase()]); else if (m[4]) toks.push(['f', m[4].toUpperCase()]); else toks.push(['o', m[5]]);
    }
    let p = 0;
    const peek = v => toks[p] && toks[p][0] === 'o' && toks[p][1] === v, eat = v => { if (!peek(v)) throw new FErr('#ERROR!'); p++; };
    const ref = t => { const mm = t.match(/^([A-Z]+)(\d+)$/); return [+mm[2] - 1, colIdx(mm[1])]; };
    const cmp = () => { let a = cat(); while (toks[p] && ['=', '<>', '<', '>', '<=', '>='].includes(toks[p][1]) && toks[p][0] === 'o') { const o = toks[p++][1], b = cat(); a = crit(a, o + (typeof b === 'number' ? b : b)); } return a; };
    const cat = () => { let a = add(); while (peek('&')) { p++; a = String(a) + String(add()); } return a; };
    const add = () => { let a = mul(); while (peek('+') || peek('-')) { const o = toks[p++][1], b = mul(); a = o === '+' ? num(a) + num(b) : num(a) - num(b); } return a; };
    const mul = () => { let a = pow(); while (peek('*') || peek('/')) { const o = toks[p++][1], b = pow(); if (o === '/' && !num(b)) throw new FErr('#DIV/0!'); a = o === '*' ? num(a) * num(b) : num(a) / num(b); } return a; };
    const pow = () => { let a = un(); while (peek('^')) { p++; a = num(a) ** num(un()); } return a; };
    const un = () => { if (peek('-')) { p++; return -num(un()); } if (peek('+')) { p++; return num(un()); } let v = prim(); if (peek('%')) { p++; v = num(v) / 100; } return v; };
    function prim() {
      const t = toks[p++]; if (!t) throw new FErr('#ERROR!');
      if (t[0] === 'n' || t[0] === 's') return t[1];
      if (t[0] === 'r') {
        const [r1, c1] = ref(t[1]);
        if (peek(':') && toks[p + 1]?.[0] === 'r') {
          p++; const [r2, c2] = ref(toks[p++][1]), out = [];
          for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) out.push(cell(r, c));
          return out;
        }
        return cell(r1, c1);
      }
      if (t[0] === 'f') {
        if (t[1] === 'TRUE' || t[1] === 'FALSE') return t[1] === 'TRUE';
        const fn = FN[t[1]]; if (!fn) throw new FErr('#NAME?');
        eat('('); const args = [];
        if (!peek(')')) { args.push(cmp()); while (peek(',')) { p++; args.push(cmp()); } }
        eat(')'); return fn(args);
      }
      if (t[1] === '(') { const v = cmp(); eat(')'); return v; }
      throw new FErr('#ERROR!');
    }
    const v = cmp(); if (p < toks.length) throw new FErr('#ERROR!');
    return v;
  }
  const show = v => typeof v === 'number' ? (Number.isFinite(v) ? String(Math.round(v * 1e10) / 1e10) : '#NUM!') : typeof v === 'boolean' ? String(v).toUpperCase() : String(v);
  return rows.map((row, r) => row.map((_, c) => show(cell(r, c))));
}
window.FOLIO_GRID = evalGrid;

/* ---------- CSV ---------- */
function parseCSV(t) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
    else if (ch === '"') q = true; else if (ch === ',') { row.push(f); f = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += ch;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows;
}
const toCSV = rows => rows.map(r => r.map(v => /[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v).join(',')).join('\r\n');
function trimGrid(rows) {
  let R = rows.map(r => r.slice());
  while (R.length && R.at(-1).every(v => v === '')) R.pop();
  const w = Math.max(0, ...R.map(r => { let i = r.length; while (i && r[i - 1] === '') i--; return i; }));
  return R.map(r => r.slice(0, w));
}

/* ---------- spreadsheet editor ---------- */
const SH = { open: false, file: null, acct: null, rows: [], vals: [], r: 0, c: 0, ar: 0, ac: 0, edit: false, dirty: false, busy: false, copyOnly: false };
document.body.insertAdjacentHTML('beforeend', `
<div class="ed" id="sh" hidden>
  <div class="ed-win" role="dialog" aria-modal="true" aria-label="Spreadsheet editor">
    <header class="ed-head">
      <button class="icb" data-act="sh-close" aria-label="Close spreadsheet">${ui('left')}</button>
      ${icon('sheet', 24)}
      <input class="ed-title" id="shTitle" aria-label="Spreadsheet name" spellcheck="false" autocomplete="off">
      <span class="ed-state" id="shState"></span>
      <select class="ed-acct" id="shAcct" aria-label="Save to account" hidden></select>
      <button class="btn primary" data-act="sh-save"><span class="lg">Save to Drive</span><span class="sm">Save</span></button>
    </header>
    <div class="sh-bar"><span class="sh-ref" id="shRef">A1</span><span class="sh-fx">fx</span><input id="shFx" aria-label="Cell contents" spellcheck="false" autocomplete="off" placeholder="Type a value or a formula such as =SUM(B2:B6)"><button class="btn" data-act="sh-row">${ui('plus')}Row</button><button class="btn" data-act="sh-col">${ui('plus')}Column</button></div>
    <div class="sh-scroll" id="shScroll"><table class="sh-grid" id="shGrid"></table></div>
    <footer class="ed-foot"><span id="shStats"></span><span class="hint">Formulas: <kbd>SUM</kbd> <kbd>AVERAGE</kbd> <kbd>MIN</kbd> <kbd>MAX</kbd> <kbd>COUNT</kbd> <kbd>IF</kbd> <kbd>ROUND</kbd> · <kbd>Shift</kbd>+arrows to select</span></footer>
  </div>
</div>
<div class="drop" id="drop" hidden><div class="drop-in">${ui('upload')}<b>Drop to upload</b><span id="dropTo"></span></div></div>
<div class="tray" id="tray" hidden><div class="tray-h"><b id="trayT">Uploads</b><button class="icb" data-act="tray-close" aria-label="Close uploads">${ui('x')}</button></div><div class="tray-l" id="trayL"></div></div>
<input type="file" id="filePick" multiple hidden>`);

const shSet = (t, cls = '') => { const s = $('#shState'); s.textContent = t; s.className = 'ed-state ' + cls; };
function shSize(rows, minR = 30, minC = 10) {
  const w = Math.max(minC, ...rows.map(r => r.length + 2)), h = Math.max(minR, rows.length + 8);
  const R = rows.map(r => [...r.map(v => String(v ?? '')), ...Array(Math.max(0, w - r.length)).fill('')]);
  while (R.length < h) R.push(Array(w).fill(''));
  return R;
}
async function openSheet(f, tpl) {
  if (!$('#pv').hidden) closePreview();
  Object.assign(SH, { open: true, file: f || null, acct: f?._acct || newAcct(), r: 0, c: 0, ar: 0, ac: 0, edit: false, dirty: !!tpl, busy: false, copyOnly: !!(f && S.live) });
  $('#shTitle').value = f ? f.name : tpl?.title || 'Untitled spreadsheet';
  const L = S.live ? liveAccts() : DEMO.accounts, sel = $('#shAcct');
  sel.hidden = L.length < 2 || !!f;
  sel.innerHTML = L.map(a => `<option value="${esc(a.email)}"${a.email === SH.acct ? ' selected' : ''}>Save to ${esc(a.name || a.email)}</option>`).join('');
  SH.rows = shSize(tpl?.rows || []);
  $('#sh').hidden = false;
  if (!reduced.matches) $('#sh .ed-win').animate([{ opacity: 0, transform: 'translateY(18px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: EASE });
  if (f) {
    shSet('Opening…', 'busy'); renderGrid();
    try {
      let rows;
      if (f.grid) rows = f.grid.map(r => r.slice());
      else if (S.live) rows = parseCSV(await apiText(`files/${encodeURIComponent(f.id)}/export`, { mimeType: 'text/csv' }, SH.acct));
      else rows = [...new DOMParser().parseFromString(DEMO.render(f), 'text/html').querySelectorAll('tbody tr')].map(tr => [...tr.querySelectorAll('td')].map(td => td.textContent.trim()));
      if (!SH.open || SH.file !== f) return;
      SH.rows = shSize(rows);
      shSet(SH.copyOnly ? 'Opened the first tab as values. Saving makes a new copy.' : S.live ? '' : 'Sample spreadsheet');
    } catch (e) { shSet('Couldn’t open: ' + e.message, 'err'); }
  } else shSet(tpl ? 'New spreadsheet, not saved yet' : S.live ? 'New spreadsheet, not saved yet' : 'New spreadsheet in the sample workspace', tpl ? 'dirty' : '');
  renderGrid(); focusCell(0, 0);
}
function renderGrid() {
  SH.vals = evalGrid(SH.rows);
  const W = SH.rows[0].length;
  let h = `<thead><tr><th class="corner"></th>${Array.from({ length: W }, (_, c) => `<th data-hc="${c}">${colName(c)}</th>`).join('')}</tr></thead><tbody>`;
  SH.rows.forEach((row, r) => {
    h += `<tr><th data-hr="${r}">${r + 1}</th>` + row.map((_, c) => {
      const v = SH.vals[r][c], n = v !== '' && !Number.isNaN(+v), err = /^#/.test(v) && v.length > 2;
      return `<td class="${n ? 'num' : ''}${err ? ' err' : ''}${row[c].startsWith('=') ? ' fx' : ''}"><input data-r="${r}" data-c="${c}" value="${esc(v)}" spellcheck="false" autocomplete="off" tabindex="-1" aria-label="${colName(c)}${r + 1}"></td>`;
    }).join('') + '</tr>';
  });
  $('#shGrid').innerHTML = h + '</tbody>';
  paintSel();
}
const cellEl = (r, c) => $(`#shGrid input[data-r="${r}"][data-c="${c}"]`);
function refreshVals() {
  SH.vals = evalGrid(SH.rows);
  for (const el of $$('#shGrid input')) {
    const r = +el.dataset.r, c = +el.dataset.c;
    if (SH.edit && r === SH.r && c === SH.c) continue;
    const v = SH.vals[r][c];
    el.value = v;
    el.parentElement.className = `${v !== '' && !Number.isNaN(+v) ? 'num' : ''}${/^#/.test(v) && v.length > 2 ? ' err' : ''}${SH.rows[r][c].startsWith('=') ? ' fx' : ''}`;
  }
  paintSel(); stats();
}
function paintSel() {
  const [r1, r2] = [Math.min(SH.r, SH.ar), Math.max(SH.r, SH.ar)], [c1, c2] = [Math.min(SH.c, SH.ac), Math.max(SH.c, SH.ac)];
  for (const el of $$('#shGrid td.sel,#shGrid td.cur,#shGrid th.on')) el.classList.remove('sel', 'cur', 'on');
  for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) cellEl(r, c)?.parentElement.classList.add('sel');
  cellEl(SH.r, SH.c)?.parentElement.classList.add('cur');
  for (let c = c1; c <= c2; c++) $(`#shGrid th[data-hc="${c}"]`)?.classList.add('on');
  for (let r = r1; r <= r2; r++) $(`#shGrid th[data-hr="${r}"]`)?.classList.add('on');
  $('#shRef').textContent = r1 === r2 && c1 === c2 ? colName(SH.c) + (SH.r + 1) : `${colName(c1)}${r1 + 1}:${colName(c2)}${r2 + 1}`;
  if (document.activeElement !== $('#shFx')) $('#shFx').value = SH.rows[SH.r]?.[SH.c] ?? '';
}
function stats() {
  const [r1, r2] = [Math.min(SH.r, SH.ar), Math.max(SH.r, SH.ar)], [c1, c2] = [Math.min(SH.c, SH.ac), Math.max(SH.c, SH.ac)];
  const n = [];
  for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) { const v = SH.vals[r][c]; if (v !== '' && !Number.isNaN(+v)) n.push(+v); }
  const fmt = x => String(Math.round(x * 1e6) / 1e6);
  $('#shStats').innerHTML = n.length > 1 ? `Sum <b>${fmt(n.reduce((a, b) => a + b))}</b> · Average <b>${fmt(n.reduce((a, b) => a + b) / n.length)}</b> · Count <b>${n.length}</b>`
    : `${SH.rows.length} rows · ${SH.rows[0].length} columns`;
}
function focusCell(r, c, extend) {
  r = Math.max(0, Math.min(SH.rows.length - 1, r)); c = Math.max(0, Math.min(SH.rows[0].length - 1, c));
  if (SH.edit) commit();
  SH.r = r; SH.c = c; if (!extend) { SH.ar = r; SH.ac = c; }
  const el = cellEl(r, c); if (!el) return;
  el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  paintSel(); stats();
}
function beginEdit(el, replace) {
  SH.edit = true; el.parentElement.classList.add('editing');
  el.value = replace ? '' : SH.rows[SH.r][SH.c];
  if (!replace) { const n = el.value.length; el.setSelectionRange(n, n); }
}
function commit() {
  const el = cellEl(SH.r, SH.c);
  SH.edit = false;
  if (el) { el.parentElement.classList.remove('editing'); setCell(SH.r, SH.c, el.value); }
  refreshVals();
}
function setCell(r, c, v) {
  if (SH.rows[r][c] === v) return;
  SH.rows[r][c] = v; shDirty();
}
function shDirty() { if (!SH.dirty) { SH.dirty = true; shSet('Unsaved changes', 'dirty'); } }
function addRow() { SH.rows.push(Array(SH.rows[0].length).fill('')); renderGrid(); focusCell(SH.rows.length - 1, SH.c); }
function addCol() { SH.rows.forEach(r => r.push('')); renderGrid(); focusCell(SH.r, SH.rows[0].length - 1); }

$('#shGrid').addEventListener('mousedown', e => {
  const el = e.target.closest('input[data-r]');
  const hc = e.target.closest('th[data-hc]'), hr = e.target.closest('th[data-hr]');
  if (hc || hr) { e.preventDefault(); if (hc) { focusCell(0, +hc.dataset.hc); SH.r = SH.rows.length - 1; } else { focusCell(+hr.dataset.hr, 0); SH.c = SH.rows[0].length - 1; } paintSel(); stats(); return; }
  if (!el) return;
  const r = +el.dataset.r, c = +el.dataset.c;
  if (SH.edit && r === SH.r && c === SH.c) return;
  e.preventDefault();
  focusCell(r, c, e.shiftKey);
});
$('#shGrid').addEventListener('dblclick', e => { const el = e.target.closest('input[data-r]'); if (el && !SH.edit) beginEdit(el, false); });
$('#shGrid').addEventListener('keydown', e => {
  const el = e.target.closest('input[data-r]'); if (!el) return;
  const mod = e.metaKey || e.ctrlKey, k = e.key;
  if (SH.edit) {
    if (k === 'Enter') { e.preventDefault(); commit(); focusCell(SH.r + (e.shiftKey ? -1 : 1), SH.c); }
    else if (k === 'Tab') { e.preventDefault(); commit(); focusCell(SH.r, SH.c + (e.shiftKey ? -1 : 1)); }
    else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); SH.edit = false; el.parentElement.classList.remove('editing'); el.value = SH.vals[SH.r][SH.c]; }
    else if (k === 'ArrowUp' || k === 'ArrowDown') { e.preventDefault(); commit(); focusCell(SH.r + (k === 'ArrowUp' ? -1 : 1), SH.c); }
    return;
  }
  const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[k];
  if (mv) { e.preventDefault(); if (e.shiftKey) { SH.r = Math.max(0, Math.min(SH.rows.length - 1, SH.r + mv[0])); SH.c = Math.max(0, Math.min(SH.rows[0].length - 1, SH.c + mv[1])); cellEl(SH.r, SH.c)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); cellEl(SH.r, SH.c)?.focus({ preventScroll: true }); paintSel(); stats(); } else focusCell(SH.r + mv[0], SH.c + mv[1]); return; }
  if (k === 'Enter' || k === 'F2') { e.preventDefault(); beginEdit(el, false); return; }
  if (k === 'Tab') { e.preventDefault(); focusCell(SH.r, SH.c + (e.shiftKey ? -1 : 1)); return; }
  if (k === 'Delete' || k === 'Backspace') {
    e.preventDefault();
    for (let r = Math.min(SH.r, SH.ar); r <= Math.max(SH.r, SH.ar); r++) for (let c = Math.min(SH.c, SH.ac); c <= Math.max(SH.c, SH.ac); c++) setCell(r, c, '');
    refreshVals(); return;
  }
  if (mod && k.toLowerCase() === 'c') {
    e.preventDefault();
    const out = [];
    for (let r = Math.min(SH.r, SH.ar); r <= Math.max(SH.r, SH.ar); r++) { const row = []; for (let c = Math.min(SH.c, SH.ac); c <= Math.max(SH.c, SH.ac); c++) row.push(SH.vals[r][c]); out.push(row.join('\t')); }
    navigator.clipboard?.writeText(out.join('\n')).then(() => toast('Copied.'), () => {});
    return;
  }
  if (k.length === 1 && !mod) beginEdit(el, true);
});
$('#shGrid').addEventListener('input', e => { if (e.target.dataset.r != null) { $('#shFx').value = e.target.value; shDirty(); } });
$('#shGrid').addEventListener('paste', e => {
  const t = e.clipboardData?.getData('text/plain') || '';
  if (SH.edit && !/[\t\n]/.test(t.trim())) return;
  e.preventDefault();
  const rows = t.replace(/\r/g, '').replace(/\n$/, '').split('\n').map(l => l.split('\t'));
  SH.edit = false;
  rows.forEach((row, i) => row.forEach((v, j) => {
    while (SH.r + i >= SH.rows.length) SH.rows.push(Array(SH.rows[0].length).fill(''));
    if (SH.c + j >= SH.rows[0].length) SH.rows.forEach(r => r.push(''));
    setCell(SH.r + i, SH.c + j, v);
  }));
  SH.ar = SH.r + rows.length - 1; SH.ac = SH.c + Math.max(...rows.map(r => r.length)) - 1;
  renderGrid(); cellEl(SH.r, SH.c)?.focus({ preventScroll: true }); stats();
});
$('#shFx').addEventListener('input', e => { SH.rows[SH.r][SH.c] = e.target.value; shDirty(); const el = cellEl(SH.r, SH.c); if (el) el.value = e.target.value; });
$('#shFx').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); refreshVals(); focusCell(SH.r + 1, SH.c); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); focusCell(SH.r, SH.c); } });
$('#shFx').addEventListener('blur', () => refreshVals());
$('#shTitle').addEventListener('input', shDirty);
$('#shAcct').addEventListener('change', e => { SH.acct = e.target.value; S.newAcct = SH.acct; });

async function saveSheet() {
  if (SH.busy) return;
  if (SH.edit) commit();
  const title = $('#shTitle').value.trim() || 'Untitled spreadsheet', rows = trimGrid(SH.rows);
  if (!S.live) {
    const now = new Date().toISOString();
    let f = SH.file;
    if (!f) {
      const id = 'n' + Date.now();
      f = { id, _acct: SH.acct, mimeType: MIME.sheet, _t: 'sheet', owners: [{ displayName: 'You', me: true }], lastModifyingUser: { displayName: 'You', me: true }, createdTime: now, parents: [S.view === 'folder' ? S.trail.at(-1).id : 'root'], starred: false, shared: false, thumb: DEMO.sheetThumb(id) };
      DEMO.files.unshift(f);
    }
    Object.assign(f, { name: title, grid: rows, modifiedTime: now, viewedByMeTime: now });
    S.cache.set(f.id, f); S.tdata = null; SH.file = f; SH.dirty = false; SH.changed = true;
    shSet('Saved in the sample workspace · ' + clock(), 'ok');
    return toast('Saved in the sample workspace. Connect Google Workspace to save real Google Sheets.');
  }
  if (!(await ensureWrite(SH.acct))) return;
  SH.busy = true; shSet('Saving…', 'busy');
  try {
    const parents = S.view === 'folder' && S.trail.at(-1).acct === SH.acct ? [S.trail.at(-1).id] : undefined;
    const name = SH.copyOnly && SH.file && title === SH.file.name ? title + ' (Folio copy)' : title;
    const f = await upload('POST', null, { name, mimeType: MIME.sheet, ...(parents ? { parents } : {}) }, toCSV(rows), SH.acct, 'text/csv');
    f._acct = SH.acct; S.cache.set(f.id, f); S.tdata = null;
    Object.assign(SH, { file: f, copyOnly: false, dirty: false, changed: true });
    // later saves replace this new file's content
    SH.saved = f.id;
    $('#shTitle').value = f.name;
    shSet('Saved to Google Sheets · ' + clock(), 'ok');
    toast(`Saved “${f.name}” to Google Sheets.`, f.webViewLink ? { label: 'Open in Sheets', href: withAuthuser(f.webViewLink, SH.acct) } : null);
  } catch (e) { shSet('Not saved', 'err'); toast('Couldn’t save: ' + e.message); }
  finally { SH.busy = false; }
}
async function closeSheet(force) {
  if (!SH.open) return;
  if (SH.edit) commit();
  if (!force && SH.dirty) {
    const v = await ask({ title: 'Save your changes?', body: 'This spreadsheet has edits that haven’t been saved.', actions: [{ label: 'Keep editing', value: 0 }, { label: 'Discard', value: 1, danger: true }, { label: 'Save', value: 2, primary: true }] });
    if (!v) return;
    if (v === 2) { await saveSheet(); if (SH.dirty) return; }
  }
  const done = () => { $('#sh').hidden = true; SH.open = false; if (SH.changed) { SH.changed = false; if (!VX[S.view]) load(true); } };
  if (reduced.matches) return done();
  $('#sh .ed-win').animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(14px) scale(.99)' }], { duration: 220, easing: 'ease' }).onfinish = done;
}

/* ---------- uploads ---------- */
const UP = { n: 0, active: 0 };
function pickFiles() { const i = $('#filePick'); i.value = ''; i.click(); }
$('#filePick').addEventListener('change', e => { if (e.target.files.length) uploadFiles([...e.target.files]); });
function uploadDest() {
  const e = newAcct(), folder = S.view === 'folder' && S.trail.at(-1).acct === e ? S.trail.at(-1) : null;
  return { e, folder, label: `${folder ? folder.name : 'My Drive'}${multi() ? ' · ' + (acctOf(e)?.name || e) : ''}` };
}
async function uploadFiles(files) {
  const d = uploadDest();
  if (S.live && !(await ensureWrite(d.e))) return;
  $('#tray').hidden = false;
  const items = files.map(f => {
    const id = 'u' + UP.n++;
    $('#trayL').insertAdjacentHTML('afterbegin', `<div class="up" id="${id}">${icon(kindOf(f.type), 20)}<div class="up-m"><b>${esc(f.name)}</b><small>${fmtSize(f.size)} · to ${esc(d.label)}</small><div class="up-bar"><i></i></div></div><button class="icb" data-upx="${id}" aria-label="Cancel">${ui('x')}</button></div>`);
    return { f, id };
  });
  UP.active += items.length; trayTitle();
  await Promise.all(items.map(it => uploadOne(it, d)));
  S.tdata = null; if (!VX[S.view]) load(true);
}
function trayTitle() { $('#trayT').textContent = UP.active ? `Uploading ${UP.active} file${UP.active === 1 ? '' : 's'}…` : 'Uploads complete'; }
function upProg(id, p, txt, cls) {
  const el = $('#' + id); if (!el) return;
  el.querySelector('.up-bar i').style.width = (p * 100).toFixed(1) + '%';
  if (txt) el.querySelector('small').textContent = txt;
  if (cls) el.classList.add(cls);
}
async function uploadOne({ f, id }, d) {
  const done = (ok, txt) => { UP.active--; trayTitle(); upProg(id, ok ? 1 : 0, txt, ok ? 'ok' : 'bad'); $('#' + id)?.querySelector('[data-upx]')?.remove(); };
  if (!S.live) {
    await new Promise(res => { let p = 0; const t = setInterval(() => { p = Math.min(1, p + .08 + Math.random() * .12); upProg(id, p); if (p >= 1) { clearInterval(t); res(); } }, 110); });
    const now = new Date().toISOString(), img = f.type.startsWith('image/');
    const nf = { id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6), _acct: d.e, name: f.name, mimeType: f.type || 'application/octet-stream', _t: img ? 'png' : 'bin', size: String(f.size), modifiedTime: now, viewedByMeTime: now, createdTime: now, owners: [{ displayName: 'You', me: true }], lastModifyingUser: { displayName: 'You', me: true }, parents: [d.folder ? d.folder.id : 'root'], thumb: img ? URL.createObjectURL(f) : undefined };
    DEMO.files.unshift(nf); S.cache.set(nf.id, nf);
    return done(true, `${fmtSize(f.size)} · added to the sample workspace`);
  }
  try {
    const meta = { name: f.name, mimeType: f.type || undefined, ...(d.folder ? { parents: [d.folder.id] } : {}) };
    const r = await req('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true&fields=' + encodeURIComponent(FILE_FIELDS), { method: 'POST', headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': f.type || 'application/octet-stream' }, body: JSON.stringify(meta) }, 'raw', d.e);
    const loc = r.headers.get('Location'); if (!loc) throw new Error('Google didn’t return an upload address.');
    const res = await new Promise((ok, bad) => {
      const x = new XMLHttpRequest();
      UP[id] = x;
      x.open('PUT', loc); x.setRequestHeader('Content-Type', f.type || 'application/octet-stream');
      x.upload.onprogress = e => e.lengthComputable && upProg(id, e.loaded / e.total, `${fmtSize(e.loaded)} of ${fmtSize(e.total)}`);
      x.onload = () => x.status < 300 ? ok(JSON.parse(x.responseText || '{}')) : bad(new Error('Upload failed (' + x.status + ')'));
      x.onerror = () => bad(new Error('Network error'));
      x.onabort = () => bad(new Error('Cancelled'));
      x.send(f);
    });
    res._acct = d.e; S.cache.set(res.id, res);
    done(true, `${fmtSize(f.size)} · uploaded to ${d.label}`);
  } catch (e) { done(false, e.message); }
  finally { delete UP[id]; }
}
let dragN = 0;
const hasFiles = e => [...(e.dataTransfer?.types || [])].includes('Files');
addEventListener('dragenter', e => { if (!hasFiles(e) || E.open || SH.open) return; e.preventDefault(); if (dragN++ === 0) { $('#dropTo').textContent = 'to ' + uploadDest().label; $('#drop').hidden = false; } });
addEventListener('dragover', e => { if (hasFiles(e) && !E.open && !SH.open) e.preventDefault(); });
addEventListener('dragleave', e => { if (!hasFiles(e)) return; if (--dragN <= 0) { dragN = 0; $('#drop').hidden = true; } });
addEventListener('drop', e => {
  if (!hasFiles(e)) return;
  e.preventDefault(); dragN = 0; $('#drop').hidden = true;
  if (E.open || SH.open) return;
  const fs = [...e.dataTransfer.files]; if (fs.length) uploadFiles(fs);
});

/* ---------- wiring ---------- */
CLICK.push(
  ['[data-new]', t => newThing(t.dataset.new)],
  ['[data-newacct]', t => { S.newAcct = t.dataset.newacct; renderNewMenu(); }],
  ['[data-tpl]', t => {
    closeMenus();
    const [k, id] = t.dataset.tpl.split(':');
    if (k === 'd') openEditor(null, DOC_TPL.find(x => x[0] === id)[3]());
    else openSheet(null, SHEET_TPL.find(x => x[0] === id)[3]());
  }],
  ['[data-upx]', t => { UP[t.dataset.upx]?.abort(); }],
);
Object.assign(ACT, {
  new() { toggleMenu('newMenu', renderNewMenu); },
  'sh-close': () => closeSheet(), 'sh-save': saveSheet, 'sh-row': addRow, 'sh-col': addCol,
  'tray-close'() { $('#tray').hidden = true; if (!UP.active) $('#trayL').innerHTML = ''; },
});
KEYS.push(e => {
  if (SH.open) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') { e.preventDefault(); saveSheet(); return true; }
    if (e.key === 'Escape' && !SH.edit && $('#dlg').hidden) { e.preventDefault(); closeSheet(); return true; }
    return true;
  }
  if (E.open || isTyping(e.target) || !$('#pv').hidden || !$('#pal').hidden || e.metaKey || e.ctrlKey || e.altKey) return false;
  if (e.key === 'n' || e.key === 'N') { e.preventDefault(); toggleMenu('newMenu', renderNewMenu); return true; }
  if (e.key === 'Escape' && !$('#newMenu').hidden) { closeMenus(); return true; }
  return false;
});
PAL_EXT.push(q => {
  const out = []; out.title = 'Create';
  if (!q) return out;
  const all = [
    ['New spreadsheet', 'sheet', () => openSheet(null)], ['New presentation', 'slide', () => createBlank('slide')], ['New form', 'form', () => createBlank('form')],
    ['Upload files', 'file', pickFiles], ...DOC_TPL.map(t => [`New ${t[1].toLowerCase()}`, 'doc', () => openEditor(null, t[3]())]), ...SHEET_TPL.map(t => [`New ${t[1].toLowerCase()}`, 'sheet', () => openSheet(null, t[3]())]),
    ['Keyboard shortcuts', null, showKeys],
  ];
  for (const [l, k, fn] of all) if (l.toLowerCase().includes(q) || (q.length > 2 && 'create new'.includes(q))) out.push({ ic: k ? icon(k, 18) : ui('key'), label: l, meta: k ? 'Create' : '', fn });
  return out.slice(0, 6);
});
