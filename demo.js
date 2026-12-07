// Sample workspace shown before you connect Google. Every file, name and number here is illustrative.
window.FOLIO_DEMO = (() => {
  'use strict';
  const H = 36e5, now = Date.now(), G = 'application/vnd.google-apps.';
  const M = { doc: G + 'document', sheet: G + 'spreadsheet', slide: G + 'presentation', form: G + 'form', folder: G + 'folder',
    pdf: 'application/pdf', png: 'image/png', jpg: 'image/jpeg', mp4: 'video/mp4', zip: 'application/zip' };
  const P = { me: { displayName: 'You', me: true }, maya: { displayName: 'Maya Chen' }, jonas: { displayName: 'Jonas Weber' },
    priya: { displayName: 'Priya Raman' }, eli: { displayName: 'Elliot Brooks' }, sofia: { displayName: 'Sofía Alvarez' },
    patel: { displayName: 'Dr. Anita Patel' }, okafor: { displayName: 'Mr. Daniel Okafor' }, reyes: { displayName: 'Ms. Laura Reyes' }, kim: { displayName: 'Mr. Steven Kim' }, ava: { displayName: 'Ava Thompson' } };
  const ACCOUNTS = [
    { email: 'personal@example.com', name: 'Alex Morgan', color: '#3a6ff0' },
    { email: 'student@school.example.edu', name: 'Alex Morgan (School)', color: '#d4457d' },
  ];
  // name, type, owner, edited (hours ago), opened (hours ago), parent, flags (s = starred, w = shared with me), size
  const ROWS = [
    ['Product', 'folder', 'me', 3, 2, 'root', 's'],
    ['Finance', 'folder', 'me', 26, 30, 'root', ''],
    ['Board meetings', 'folder', 'me', 200, 90, 'root', ''],
    ['Design reviews', 'folder', 'sofia', 50, 70, 'root', 'w'],
    ['Hiring', 'folder', 'me', 400, 300, 'root', ''],
    ['Q4 operating plan', 'doc', 'me', .4, .2, 'f1', 's'],
    ['Board update — December', 'slide', 'me', 1.5, 1, 'f3', 's'],
    ['FY27 budget model', 'sheet', 'priya', 2.2, 3, 'f2', 'sw'],
    ['Launch brief: Atlas 2.0', 'doc', 'maya', 5, 4, 'f1', 'w'],
    ['Customer interview notes — November', 'doc', 'me', 22, 20, 'f1', ''],
    ['Pipeline tracker', 'sheet', 'eli', 27, 26, 'root', 'w'],
    ['Atlas 2.0 launch narrative', 'slide', 'maya', 30, 28, 'f1', 'w'],
    ['Master services agreement — Northwind', 'pdf', 'me', 50, 49, 'f2', '', 2.4e6],
    ['Homepage hero v4.png', 'png', 'sofia', 52, 40, 'f4', 'w', 3.1e6],
    ['Postmortem: Nov 14 API latency', 'doc', 'jonas', 75, 60, 'f1', 'w'],
    ['Headcount plan 2027', 'sheet', 'me', 96, 80, 'f5', 's'],
    ['Offsite RSVP', 'form', 'me', 110, 100, 'root', ''],
    ['Design system review', 'slide', 'sofia', 130, 120, 'f4', 'w'],
    ['Dashboard mockup.png', 'png', 'sofia', 140, 150, 'f4', 'w', 1.8e6],
    ['Engineering onboarding guide', 'doc', 'jonas', 170, 160, 'root', 'w'],
    ['Marketing attribution', 'sheet', 'eli', 190, 200, 'root', 'w'],
    ['SOC 2 Type II report', 'pdf', 'priya', 230, 220, 'f2', 'w', 5.6e6],
    ['Product demo walkthrough.mp4', 'mp4', 'maya', 260, 250, 'f1', 'w', 184e6],
    ['All-hands Q4', 'slide', 'me', 300, 290, 'root', ''],
    ['Pricing page copy v3', 'doc', 'me', 340, 330, 'f1', ''],
    ['Customer feedback survey', 'form', 'eli', 380, null, 'root', 'w'],
    ['Vendor contracts', 'sheet', 'priya', 420, 410, 'f2', 'w'],
    ['Team offsite 2026.jpg', 'jpg', 'me', 520, 500, 'root', '', 4.2e6],
    ['Sales kickoff 2027', 'slide', 'eli', 600, 580, 'root', 'w'],
    ['Hiring plan 2027', 'doc', 'me', 700, 650, 'f5', ''],
    ['Office lease addendum', 'pdf', 'me', 900, 880, 'f2', '', .9e6],
    ['Brand assets.zip', 'zip', 'sofia', 1100, 1000, 'f4', 'w', 62e6],
  ];

  function rng(seed) {
    let h = 1779033703 ^ seed.length;
    for (const c of seed) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; }
    return () => { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
  }
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = (w, h, b) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}">${b}</svg>`);
  const bar = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${Math.max(4, w).toFixed(1)}" height="${h}" rx="${Math.min(3, h / 2)}" fill="${f}"/>`;
  function lines(r, x, y, w, n, fill = '#d5d8dc', lh = 11) {
    let s = '';
    for (let i = 0; i < n; i++) s += bar(x, y + i * lh, i === n - 1 ? w * (.3 + r() * .5) : w * (.86 + r() * .14), 5, fill);
    return s;
  }

  function docArt(r) {
    let b = '<rect width="300" height="400" fill="#fff"/>' + bar(30, 36, 130 + r() * 90, 13, '#202124') + bar(30, 58, 70 + r() * 50, 6, '#9aa0a6');
    let y = 86;
    while (y < 390) {
      const c = r();
      if (c < .18) { b += bar(30, y, 80 + r() * 70, 8, '#3a6ff0'); y += 18; }
      else if (c < .26) { b += `<rect x="30" y="${y}" width="240" height="62" rx="4" fill="#eef2fd"/><path d="M48 ${y + 50}l30-24 22 16 26-20 40 28z" fill="#c9d6f8"/>`; y += 74; }
      else { const n = 2 + (r() * 4 | 0); b += lines(r, 30, y, 240, n); y += n * 11 + 10; }
    }
    return svg(300, 400, b);
  }
  function sheetArt(r) {
    const xs = [0, 26, 104, 162, 220, 300];
    let b = '<rect width="300" height="400" fill="#fff"/><rect width="300" height="20" fill="#f1f3f4"/><rect width="26" height="400" fill="#f1f3f4"/><rect x="26" y="20" width="274" height="20" fill="#e6f4ea"/>';
    for (let y = 20; y < 400; y += 20) b += `<path d="M0 ${y}H300" stroke="#e3e5e8"/>`;
    for (const x of xs.slice(1, -1)) b += `<path d="M${x} 0V400" stroke="#e3e5e8"/>`;
    for (let c = 1; c < xs.length - 1; c++) b += bar(xs[c] + 6, 27, (xs[c + 1] - xs[c]) * .55, 6, '#137333');
    for (let y = 40, i = 1; y < 400; y += 20, i++) {
      b += bar(9, y + 8, 9, 4, '#9aa0a6') + bar(32, y + 7, 36 + r() * 32, 5, '#5f6368');
      for (let c = 2; c < xs.length - 1; c++) { const w = 14 + r() * 26; b += bar(xs[c + 1] - 6 - w, y + 7, w, 5, i % 6 === 0 ? '#3c4043' : '#bdc1c6'); }
      if (i % 6 === 0) b += `<rect x="26" y="${y}" width="274" height="20" fill="#137333" fill-opacity=".06"/>`;
    }
    if (r() < .7) {
      b += '<rect x="120" y="250" width="166" height="128" rx="4" fill="#fff" stroke="#dadce0"/>';
      for (let i = 0; i < 7; i++) { const h = 20 + r() * 76; b += `<rect x="${134 + i * 21}" y="${364 - h}" width="13" height="${h}" rx="2" fill="${i === 6 ? '#16a05c' : '#a8dab5'}"/>`; }
    }
    return svg(300, 400, b);
  }
  const THEMES = [
    { bg: '#101217', fg: '#f5f5f5', mu: '#4a4f5c', ac: '#e8a317' },
    { bg: '#ffffff', fg: '#16181d', mu: '#cfd2d8', ac: '#3a6ff0' },
    { bg: '#f2eee6', fg: '#1d1c1a', mu: '#cfc8bb', ac: '#d6453d' },
    { bg: '#0f2a4a', fg: '#ffffff', mu: '#3d5a80', ac: '#6cc3ff' },
  ];
  function slideArt(r, t, v) {
    let b = `<rect width="400" height="225" fill="${t.bg}"/>`;
    if (v === 0) {
      b += `<circle cx="352" cy="22" r="94" fill="${t.ac}"/>` + bar(30, 30, 46, 6, t.ac) + bar(30, 136, 170 + r() * 80, 20, t.fg) + bar(30, 162, 110 + r() * 60, 20, t.fg) + bar(30, 194, 120, 7, t.mu);
    } else if (v === 1) {
      b += bar(30, 28, 180, 14, t.fg) + bar(30, 50, 120, 6, t.mu) + lines(r, 30, 90, 130, 6, t.mu, 16);
      for (let i = 0; i < 6; i++) { const h = 30 + r() * 100; b += `<rect x="${206 + i * 28}" y="${196 - h}" width="18" height="${h}" rx="3" fill="${i === 5 ? t.ac : t.mu}"/>`; }
      b += `<path d="M200 197H380" stroke="${t.mu}"/>`;
    } else {
      b += bar(30, 28, 210, 14, t.fg) + `<rect x="30" y="56" width="40" height="3" fill="${t.ac}"/>`;
      for (let c = 0; c < 3; c++) b += `<circle cx="${42 + c * 118}" cy="104" r="12" fill="${t.ac}" fill-opacity="${.35 + c * .3}"/>` + bar(30 + c * 118, 130, 90, 8, t.fg) + lines(r, 30 + c * 118, 150, 96, 3, t.mu, 12);
    }
    return svg(400, 225, b);
  }
  function pdfArt(r) {
    let b = '<rect width="300" height="400" fill="#fff"/>' + bar(80, 34, 140, 10, '#202124') + bar(110, 52, 80, 5, '#9aa0a6') + '<path d="M30 70H270" stroke="#dadce0"/>';
    for (let c = 0; c < 2; c++) { let y = 86; while (y < 370) { const n = 3 + (r() * 5 | 0); b += bar(30 + c * 125, y, 50, 6, '#5f6368') + lines(r, 30 + c * 125, y + 14, 112, n, '#d5d8dc', 10); y += n * 10 + 26; } }
    return svg(300, 400, b + bar(140, 382, 20, 4, '#bdc1c6'));
  }
  function formArt(r) {
    let b = '<rect width="300" height="400" fill="#f0ebf8"/><rect x="24" y="22" width="252" height="86" rx="6" fill="#fff"/><rect x="24" y="22" width="252" height="8" rx="3" fill="#7a5af5"/>' + bar(40, 46, 150, 12, '#202124') + lines(r, 40, 70, 200, 2);
    for (let y = 120; y < 390; y += 92) {
      b += `<rect x="24" y="${y}" width="252" height="80" rx="6" fill="#fff"/>` + bar(40, y + 16, 120 + r() * 80, 7, '#3c4043');
      for (let i = 0; i < 3; i++) b += `<circle cx="46" cy="${y + 40 + i * 14}" r="4.5" fill="none" stroke="#80868b" stroke-width="1.5"/>` + bar(58, y + 37 + i * 14, 50 + r() * 60, 5, '#bdc1c6');
    }
    return svg(300, 400, b);
  }
  const SKIES = [['#f7dcb5', '#ef9d6c', '#9d5c6e', '#4a3352', '#241c33'], ['#d6ecf2', '#9fcbdc', '#4f8ea8', '#245a72', '#11303f'], ['#efe7d3', '#d8c79c', '#8c9a6b', '#4d5e3f', '#25301f']];
  function imgArt(r) {
    const p = SKIES[r() * SKIES.length | 0];
    let b = `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset="1" stop-color="${p[1]}"/></linearGradient></defs><rect width="400" height="300" fill="url(#s)"/><circle cx="${120 + r() * 160}" cy="${90 + r() * 30}" r="34" fill="#fff" fill-opacity=".75"/>`;
    for (let i = 0; i < 3; i++) {
      const y = 160 + i * 42, a = r() * 60;
      b += `<path d="M0 ${y + a / 2} Q ${90 + r() * 60} ${y - 40 - a} ${200} ${y} T 400 ${y - 10 + a / 3} V300 H0Z" fill="${p[i + 2]}"/>`;
    }
    return svg(400, 300, b);
  }
  function uiArt(r) {
    let b = '<rect width="400" height="300" fill="#f4f5f7"/><rect width="78" height="300" fill="#16181d"/>' + bar(14, 18, 40, 8, '#e3e5e8');
    for (let i = 0; i < 6; i++) b += bar(14, 48 + i * 20, 30 + r() * 24, 5, i === 1 ? '#fff' : '#5b606b');
    b += bar(96, 20, 120, 10, '#16181d');
    for (let i = 0; i < 3; i++) b += `<rect x="${96 + i * 98}" y="44" width="88" height="56" rx="6" fill="#fff"/>` + bar(106 + i * 98, 56, 40, 5, '#9aa0a6') + bar(106 + i * 98, 72, 52, 12, '#16181d');
    b += '<rect x="96" y="112" width="284" height="170" rx="6" fill="#fff"/>';
    let d = 'M112 240'; for (let i = 1; i <= 12; i++) d += ` L${112 + i * 21} ${250 - i * 7 - r() * 40}`;
    b += `<path d="${d} V266 H112Z" fill="#3a6ff0" fill-opacity=".12"/><path d="${d}" fill="none" stroke="#3a6ff0" stroke-width="2.5" stroke-linejoin="round"/>`;
    return svg(400, 300, b);
  }
  // School account: name, type, owner, edited, opened, parent, flags, size
  const SCHOOL = [
    ['Classes', 'folder', 'me', 20, 4, 'root', 's'],
    ['Essay draft — The Great Gatsby', 'doc', 'me', 2, 1, 's0', 's'],
    ['Lab 6 — Titration report', 'doc', 'me', 9, 6, 's0', ''],
    ['Unit 4 notes — Stoichiometry', 'doc', 'me', 30, 12, 's0', ''],
    ['Calculus problem set 9', 'pdf', 'okafor', 50, 20, 's0', 'w', 1.4e6],
    ['History presentation — Industrial Revolution', 'slide', 'me', 18, 8, 's0', ''],
    ['Chemistry data — titration trials', 'sheet', 'me', 10, 7, 's0', ''],
    ['Essay rubric — Literary analysis', 'pdf', 'reyes', 120, 26, 's0', 'w', .4e6],
    ['Chapter 12 slides — Derivatives', 'slide', 'okafor', 75, 40, 's0', 'w'],
    ['CS project — Snake game plan', 'doc', 'ava', 40, 22, 's0', 'w'],
    ['Study schedule — finals', 'sheet', 'me', 60, 3, 's0', 's'],
  ];
  const P_ = (t, ...x) => x.map(y => `<${t}>${y}</${t}>`).join('');
  const SCHOOL_HTML = {
    'Essay draft — The Great Gatsby': `<h1>The Green Light and the Limits of Reinvention</h1><p>Alex Morgan<br>Ms. Reyes<br>American Literature, Period 3<br>${new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</p>` + P_('p', 'In F. Scott Fitzgerald’s <i>The Great Gatsby</i>, Jay Gatsby builds an entire life around the promise that a person can remake himself. The green light at the end of Daisy’s dock becomes the symbol of that promise, and of its quiet failure.', 'Gatsby’s mansion, his parties and even his name are carefully assembled pieces of a new identity. Yet each time the novel brings him closer to Daisy, the reader sees how much of his dream depends on erasing a past that refuses to disappear.', 'Nick’s final reflection, that “we beat on, boats against the current,” suggests that reinvention is not simply difficult but structurally impossible in the world Fitzgerald describes.'),
    'Lab 6 — Titration report': `<h1>Lab 6: Acid–Base Titration</h1><h2>Purpose</h2><p>To determine the molarity of an unknown hydrochloric acid solution by titrating it with 0.100 M sodium hydroxide.</p><h2>Materials</h2><ul><li>50 mL burette and stand</li><li>0.100 M NaOH solution</li><li>Unknown HCl solution</li><li>Phenolphthalein indicator</li></ul><h2>Procedure</h2><ol><li>Rinse and fill the burette with NaOH; record the initial volume.</li><li>Pipette 25.0 mL of HCl into a flask and add three drops of indicator.</li><li>Titrate until a faint pink colour persists for 30 seconds.</li></ol><h2>Results</h2><p>Average volume of NaOH used: 21.4 mL. Calculated HCl molarity: 0.0856 M.</p><h2>Conclusion</h2><p>The three trials agreed within 0.3 mL, which suggests the endpoint was judged consistently.</p>`,
    'Unit 4 notes — Stoichiometry': `<h1>Unit 4: Stoichiometry</h1><h2>Key ideas</h2><ul><li>The mole is 6.022 × 10²³ particles.</li><li>Balanced equations give mole ratios between reactants and products.</li><li>The limiting reactant is used up first and decides how much product forms.</li></ul><h2>Worked example</h2><p>2 H₂ + O₂ → 2 H₂O. With 4.0 mol H₂ and 1.5 mol O₂, oxygen is limiting, so 3.0 mol of water forms.</p><blockquote>Always convert to moles before using the ratio.</blockquote><h2>Questions for review</h2><ol><li>What is percent yield?</li><li>How do you find empirical formulas from mass data?</li></ol>`,
    'Calculus problem set 9': `<h1>Problem Set 9: Applications of Derivatives</h1><p>Due Friday. Show all work.</p><ol><li>Find the critical points of f(x) = x³ − 6x² + 9x + 1 and classify each.</li><li>A ladder 10 ft long slides down a wall at 2 ft/s. How fast is the angle changing when the base is 6 ft from the wall?</li><li>Use linear approximation to estimate √26.</li><li>Find the dimensions of the rectangle with perimeter 40 that has the largest area.</li><li>Sketch y = x e<sup>−x</sup>, labelling extrema and inflection points.</li></ol>`,
    'Essay rubric — Literary analysis': `<h1>Literary Analysis Essay Rubric</h1><table><tr><th>Criterion</th><th>Excellent (4)</th><th>Proficient (3)</th><th>Developing (2)</th></tr><tr><td>Thesis</td><td>Arguable, precise and insightful</td><td>Clear and arguable</td><td>Present but general</td></tr><tr><td>Evidence</td><td>Well-chosen quotations, smoothly integrated</td><td>Relevant quotations</td><td>Limited evidence</td></tr><tr><td>Analysis</td><td>Explains how and why throughout</td><td>Mostly explains</td><td>Mostly summary</td></tr><tr><td>Conventions</td><td>MLA format with almost no errors</td><td>Few errors</td><td>Errors distract</td></tr></table>`,
    'CS project — Snake game plan': `<h1>Snake Game: Project Plan</h1><p>Partners: Ava Thompson and Alex Morgan</p><h2>Classes</h2><ul><li><b>Board</b>: grid size, food position, draws each frame</li><li><b>Snake</b>: list of segments, direction, grow() and move()</li><li><b>Game</b>: loop, score, collision checks</li></ul><h2>Milestones</h2><ol><li>Snake moves with arrow keys</li><li>Food and growing</li><li>Collisions and game over</li><li>High score saved to a file</li></ol>`,
  };
  const SCHOOL_GRID = {
    'Chemistry data — titration trials': [['Trial', 'Initial (mL)', 'Final (mL)', 'Volume NaOH (mL)', 'HCl molarity (M)'], ['1', '0.50', '21.95', '=C2-B2', '=ROUND(0.1*D2/25,4)'], ['2', '1.10', '22.40', '=C3-B3', '=ROUND(0.1*D3/25,4)'], ['3', '0.80', '22.25', '=C4-B4', '=ROUND(0.1*D4/25,4)'], ['Average', '', '', '=AVERAGE(D2:D4)', '=AVERAGE(E2:E4)']],
    'Study schedule — finals': [['Day', 'Subject', 'Topic', 'Hours', 'Done'], ['Mon', 'Chemistry', 'Stoichiometry review', '2', 'Yes'], ['Tue', 'Calculus', 'Related rates', '2.5', 'Yes'], ['Wed', 'Literature', 'Gatsby essay revisions', '1.5', ''], ['Thu', 'History', 'Industrial Revolution slides', '2', ''], ['Fri', 'CS', 'Snake game collisions', '3', ''], ['Total', '', '', '=SUM(D2:D6)', '']],
  };
  function vidArt(r) {
    const p = SKIES[r() * SKIES.length | 0];
    return svg(400, 225, `<defs><linearGradient id="v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p[3]}"/><stop offset="1" stop-color="${p[4]}"/></linearGradient></defs><rect width="400" height="225" fill="url(#v)"/><rect x="70" y="40" width="260" height="146" rx="8" fill="#fff" fill-opacity=".92"/><rect x="70" y="40" width="54" height="146" rx="8" fill="#16181d"/>${bar(136, 56, 90, 8, '#16181d')}${[0, 1, 2].map(i => `<rect x="${136 + i * 64}" y="76" width="56" height="34" rx="4" fill="#eef0f3"/>`).join('')}<rect x="136" y="120" width="184" height="54" rx="4" fill="#eef0f3"/><path d="M146 160 L180 140 L214 150 L250 130 L310 134" fill="none" stroke="${p[2]}" stroke-width="3"/>`);
  }

  const files = ROWS.map((row, i) => {
    const [name, t, o, e, v, parent, fl = '', size] = row;
    return {
      id: t === 'folder' ? 'f' + (i + 1) : 'd' + i, name, mimeType: M[t], _t: t,
      modifiedTime: new Date(now - e * H).toISOString(),
      viewedByMeTime: v == null ? null : new Date(now - v * H).toISOString(),
      createdTime: new Date(now - (e + 400 + i * 37) * H).toISOString(),
      owners: [P[o]], lastModifyingUser: i % 3 ? P[o] : P.me,
      starred: fl.includes('s'), sharedWithMe: fl.includes('w'), shared: fl.includes('w') || i % 4 === 0,
      size: size ? String(size) : undefined, parents: [parent],
    };
  });
  for (const f of files) f._acct = ACCOUNTS[0].email;
  SCHOOL.forEach((row, i) => {
    const [name, t, o, e, v, parent, fl = '', size] = row;
    files.push({
      id: 's' + i, name, mimeType: M[t], _t: t, _acct: ACCOUNTS[1].email,
      modifiedTime: new Date(now - e * H).toISOString(), viewedByMeTime: new Date(now - v * H).toISOString(),
      createdTime: new Date(now - (e + 200 + i * 29) * H).toISOString(),
      owners: [P[o]], lastModifyingUser: P[o], starred: fl.includes('s'), sharedWithMe: fl.includes('w'), shared: fl.includes('w'),
      size: size ? String(size) : undefined, parents: [parent], html: SCHOOL_HTML[name], grid: SCHOOL_GRID[name],
    });
  });
  for (const f of files) {
    const r = rng(f.id + f.name);
    if (f._t === 'doc') f.thumb = docArt(r);
    else if (f._t === 'sheet') f.thumb = sheetArt(r);
    else if (f._t === 'slide') { f.theme = THEMES[r() * THEMES.length | 0]; f.thumb = slideArt(r, f.theme, 0); }
    else if (f._t === 'pdf') f.thumb = pdfArt(r);
    else if (f._t === 'form') f.thumb = formArt(r);
    else if (f._t === 'png' || f._t === 'jpg') f.thumb = /mockup/i.test(f.name) ? uiArt(r) : imgArt(r);
    else if (f._t === 'mp4') f.thumb = vidArt(r);
  }

  /* ---------- full-size sample renderings for quick look ---------- */
  const SENT = [
    'We enter the quarter with steady momentum: net revenue retention held at 118%, and the enterprise pipeline is up 31% on last year.',
    'The proposal below narrows our focus to three bets, each with a single accountable owner and a measurable outcome by the end of Q1.',
    'Customers consistently describe setup as the hardest part of adoption; most stall between the first import and inviting their team.',
    'We recommend merging the two onboarding flows into one guided path and retiring the legacy importer in February.',
    'Engineering capacity is the main constraint. Hiring two senior platform engineers in January keeps the roadmap on track without delaying reliability work.',
    'Risk is concentrated in the data migration, so we will run it in three waves, starting with internal workspaces, with a 48-hour rollback window for each.',
    'Pricing changes apply to new customers from March 1; existing contracts renew on current terms until their next anniversary.',
    'Success looks like a 20% lift in week-one activation, with support ticket volume holding flat while seats grow.',
    'Owners will post a short written update every Friday, and we will review progress together at the monthly operating review.',
    'Two questions remain open: whether the partner tier ships with the launch, and how we sequence the EU data residency work.',
  ];
  const HEADS = ['Summary', 'Where we are', 'What we’re proposing', 'Risks and open questions', 'Next steps'];
  const NEXT = ['Approve the revised hiring plan (Priya, by Friday)', 'Confirm the launch date with sales leadership (Maya)', 'Publish pricing guardrails for the field team (Elliot)', 'Schedule migration wave one (Jonas)'];
  const CLAUSES = [
    ['Definitions', '“Services” means the software and support described in each Order Form. “Customer Data” means all data submitted to the Services by or on behalf of Customer.'],
    ['Term and termination', 'This Agreement begins on the Effective Date and continues until all Order Forms have expired. Either party may terminate for a material breach not cured within thirty (30) days of written notice.'],
    ['Fees and payment', 'Customer will pay all fees within thirty (30) days of invoice. Fees are non-refundable except as expressly stated in this Agreement.'],
    ['Confidentiality', 'Each party will protect the other’s Confidential Information with at least the same care it uses for its own, and no less than reasonable care.'],
    ['Data protection', 'Provider will maintain administrative, physical and technical safeguards designed to protect Customer Data, as described in the Security Addendum.'],
    ['Limitation of liability', 'Except for breaches of confidentiality, neither party’s aggregate liability will exceed the fees paid in the twelve (12) months preceding the claim.'],
  ];
  function paras(r, n, deck) {
    let o = '';
    for (let i = 0; i < n; i++) { const k = 2 + (r() * 2 | 0); o += `<p>${deck.splice(0, k).join(' ')}</p>`; }
    return o;
  }
  const longDate = iso => new Date(iso).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' });
  function docPage(f, r, pdf) {
    const date = longDate(f.modifiedTime);
    if (pdf && /agreement|addendum/i.test(f.name))
      return `<article class="paper pdf"><h1>${esc(f.name)}</h1><p class="by">Effective ${date}</p>${CLAUSES.map((c, i) => `<h2>${i + 1}. ${c[0]}</h2><p>${c[1]}</p>`).join('')}</article>`;
    const deck = SENT.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const body = HEADS.map((h, i) => `<h2>${h}</h2>` + (i === 4 ? `<ul>${NEXT.map(x => `<li>${x}</li>`).join('')}</ul>` : paras(r, i === 0 ? 1 : i === 3 ? 1 : 2, deck))).join('');
    return `<article class="paper${pdf ? ' pdf' : ''}"><h1>${esc(f.name)}</h1><p class="by">${esc(f.owners[0].displayName)} · Last updated ${date}</p>${body}</article>`;
  }
  const money = n => (n < 0 ? '−' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('en-US');
  function sheetPage(f, r) {
    const cols = 'ABCDEFGH'.split('');
    const head = `<thead><tr><th></th>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead>`;
    let rows = [];
    if (/pipeline|contracts/i.test(f.name)) {
      const acc = ['Northwind Traders', 'Contoso Health', 'Fabrikam Logistics', 'Adatum Bank', 'Tailspin Air', 'Litware Labs', 'Proseware', 'Wingtip Retail', 'Alpine Ski House', 'Coho Vineyard', 'Fourth Coffee', 'Lucerne Publishing', 'Woodgrove Capital', 'Margie’s Travel'];
      const own = ['Elliot Brooks', 'Maya Chen', 'Priya Raman', 'Jonas Weber'], stg = ['Discovery', 'Evaluation', 'Proposal', 'Negotiation', 'Closed won'];
      rows.push(['hd', ['Account', 'Owner', 'Stage', 'Annual value', 'Seats', 'Close date', 'Probability', 'Weighted']]);
      let tot = 0, wt = 0;
      acc.forEach((a, i) => {
        const v = Math.round((18 + r() * 160) * 1000), s = stg[r() * stg.length | 0], p = [10, 25, 50, 75, 100][stg.indexOf(s)];
        const d = new Date(now + (5 + r() * 120) * 864e5).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        tot += v; wt += v * p / 100;
        rows.push(['', [a, own[i % 4], `<span class="chip">${s}</span>`, money(v), 20 + (r() * 400 | 0), d, p + '%', money(v * p / 100)]]);
      });
      rows.push(['tot', ['Total', '', '', money(tot), '', '', '', money(wt)]]);
    } else {
      let scale = 1;
      const q = () => (80000 + r() * 420000) * scale;
      const block = (title, items) => { const sums = [0, 0, 0, 0]; rows.push(['hd', [title, 'Q1', 'Q2', 'Q3', 'Q4', 'FY total', 'vs. plan', '']]); for (const it of items) { const v = [q(), q(), q(), q()].map((x, i) => x * (1 + i * .06)); v.forEach((x, i) => sums[i] += x); const pl = (r() - .4) * 18; rows.push(['', [it, ...v.map(money), money(v.reduce((a, b) => a + b)), `<span class="${pl < 0 ? 'neg' : 'pos'}">${pl < 0 ? '−' : '+'}${Math.abs(pl).toFixed(1)}%</span>`, '']]); } rows.push(['tot', ['Total ' + title.toLowerCase(), ...sums.map(money), money(sums.reduce((a, b) => a + b)), '', '']]); return sums; };
      const rev = block('Revenue', ['Subscription', 'Usage', 'Professional services', 'Partnerships']);
      scale = .55;
      const cost = block('Costs', ['Hosting and infrastructure', 'Payroll', 'Marketing programs', 'Tools and software', 'Travel']);
      const net = rev.map((x, i) => x - cost[i]);
      rows.push(['tot', ['Net', ...net.map(n => `<span class="${n < 0 ? 'neg' : ''}">${money(n)}</span>`), money(net.reduce((a, b) => a + b)), '', '']]);
    }
    while (rows.length < 30) rows.push(['', Array(8).fill('')]);
    const body = rows.map(([c, cells], i) => `<tr class="${c}"><th>${i + 1}</th>${cells.map((x, j) => `<td class="${j > 0 && /\$|%|^\d+$|−/.test(String(x)) ? 'num' : ''}">${x}</td>`).join('')}</tr>`).join('');
    return `<div class="sheetv"><table>${head}<tbody>${body}</tbody></table></div>`;
  }
  function slidePage(f) {
    const t = f.theme, strip = [0, 1, 2, 1, 2].map((v, i) => `<img src="${i === 0 ? f.thumb : slideArt(rng(f.id + i), t, v)}" alt="Slide ${i + 1}">`).join('');
    return `<div class="deck"><div class="slw"><div class="sl" style="--sbg:${t.bg};--sfg:${t.fg};--sac:${t.ac}"><i></i><small>${longDate(f.modifiedTime)}</small><h2>${esc(f.name)}</h2><p>Presented by ${esc(f.owners[0].displayName)}</p></div></div><div class="strip">${strip}</div></div>`;
  }
  function formPage(f) {
    const qs = /rsvp/i.test(f.name)
      ? [['Will you join us at the offsite?', ['Yes, both days', 'Day one only', 'I can’t make it']], ['Any dietary requirements?', null], ['Which sessions interest you most?', ['Roadmap deep-dive', 'Customer panel', 'Team workshops']]]
      : [['How likely are you to recommend us to a colleague?', 'scale'], ['What’s the one thing we should improve?', null], ['How did you first hear about us?', ['A colleague', 'Search', 'An event', 'Other']]];
    return `<div class="formv"><div class="fc top"><h1>${esc(f.name)}</h1><p>Responses are shared with the people organising this. It takes about two minutes.</p></div>${qs.map(([q, o]) => `<div class="fc"><b>${q}</b>${o === 'scale' ? `<div class="scale">${Array.from({ length: 11 }, (_, i) => `<span>${i}</span>`).join('')}</div>` : o ? o.map(x => `<label><i></i>${x}</label>`).join('') : '<div class="ans">Your answer</div>'}</div>`).join('')}</div>`;
  }
  // Simple grid of literal values (formulas already evaluated by the caller if wanted)
  function gridPage(vals) {
    const n = Math.max(6, ...vals.map(r => r.length)), cols = Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i));
    const rows = vals.map(r => [...r, ...Array(n - r.length).fill('')]);
    while (rows.length < 24) rows.push(Array(n).fill(''));
    return `<div class="sheetv"><table><thead><tr><th></th>${cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr class="${i === 0 ? 'hd' : ''}"><th>${i + 1}</th>${r.map(x => `<td class="${i && /^-?[\d.,]+%?$/.test(String(x).trim()) ? 'num' : ''}">${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function render(f, fileIcon, sizeText) {
    if (f.grid) return gridPage(window.FOLIO_GRID ? window.FOLIO_GRID(f.grid) : f.grid);
    if (f.html) return `<article class="paper">${f.html}</article>`;
    const r = rng('p' + f.id);
    switch (f._t) {
      case 'doc': return docPage(f, r, false);
      case 'pdf': return docPage(f, r, true);
      case 'sheet': return sheetPage(f, r);
      case 'slide': return slidePage(f);
      case 'form': return formPage(f);
      case 'png': case 'jpg': return `<div class="media"><img src="${f.thumb}" alt="${esc(f.name)}"></div>`;
      case 'mp4': return `<div class="media"><div class="vf"><img src="${f.thumb}" alt=""><span class="play"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></span><div class="vbar"><i></i><span>0:54 / 4:12</span></div></div></div>`;
      default: return `<div class="nopv"><div>${fileIcon}<b>No preview for this file type</b><p>${esc(f.name)}${sizeText ? ' · ' + sizeText : ''}</p><p>Download it to open on your computer.</p></div></div>`;
    }
  }

  const D = 864e5, at = (days, h = 23, m = 59) => { const d = new Date(now + days * D); d.setHours(h, m, 0, 0); return d; };
  const due = d => ({ dueDate: { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() }, dueTime: { hours: d.getUTCHours(), minutes: d.getUTCMinutes() } });
  const drive = id => { const f = files.find(x => x.id === id); return { driveFile: { driveFile: { id, title: f.name, alternateLink: '#', thumbnailUrl: f.thumb } } }; };
  const link = (title, url) => ({ link: { url, title } });
  const yt = title => ({ youtubeVideo: { title, alternateLink: 'https://www.youtube.com/' } });
  const ago2 = h => new Date(now - h * H).toISOString();
  const classroom = {
    courses: [
      { id: 'c1', name: 'AP Chemistry', section: 'Period 2', room: 'Lab 204', teacher: 'Dr. Anita Patel', descriptionHeading: 'AP Chemistry', color: '#16a05c', alternateLink: 'https://classroom.google.com/' },
      { id: 'c2', name: 'Calculus BC', section: 'Period 4', room: '118', teacher: 'Mr. Daniel Okafor', color: '#3a6ff0', alternateLink: 'https://classroom.google.com/' },
      { id: 'c3', name: 'American Literature', section: 'Period 3', room: '210', teacher: 'Ms. Laura Reyes', color: '#d4457d', alternateLink: 'https://classroom.google.com/' },
      { id: 'c4', name: 'U.S. History', section: 'Period 5', room: '305', teacher: 'Mr. Steven Kim', color: '#e39a12', alternateLink: 'https://classroom.google.com/' },
      { id: 'c5', name: 'Computer Science A', section: 'Period 6', room: 'Lab 2', teacher: 'Mr. Steven Kim', color: '#7a5af5', alternateLink: 'https://classroom.google.com/' },
    ],
    // courseId, id, title, description, due (days from now) or null, points, state, materials, topic
    work: [
      ['c1', 'w1', 'Lab 6 — Titration report', 'Write up your titration lab using the report template. Include all three trials and a sources-of-error paragraph.', 1, 50, 'CREATED', [drive('s2'), drive('s6')], 'Unit 4: Stoichiometry'],
      ['c1', 'w2', 'Stoichiometry practice quiz', 'Ten questions, one attempt. Calculators allowed.', -1, 20, 'CREATED', [link('Practice quiz', 'https://example.com/quiz')], 'Unit 4: Stoichiometry'],
      ['c1', 'w3', 'Unit 3 test corrections', 'Correct each missed question and explain the mistake in one sentence.', -6, 10, 'RETURNED', [], 'Unit 3: Atomic structure', 9],
      ['c2', 'w4', 'Problem set 9 — Applications of derivatives', 'Problems 1–5. Show all work and box final answers.', 3, 30, 'CREATED', [drive('s4')], 'Chapter 12: Derivatives'],
      ['c2', 'w5', 'Related rates warm-up', 'Complete the three warm-up problems before Thursday’s class.', 0.4, 5, 'TURNED_IN', [], 'Chapter 12: Derivatives'],
      ['c3', 'w6', 'Gatsby literary analysis essay', 'A 1,200-word literary analysis in MLA format. Submit your draft for peer review first.', 5, 100, 'CREATED', [drive('s1'), drive('s7')], 'Unit 2: The Great Gatsby'],
      ['c3', 'w7', 'Reading log — Chapters 7–9', 'Two quotations and a short reflection per chapter.', -2, 10, 'TURNED_IN', [], 'Unit 2: The Great Gatsby'],
      ['c4', 'w8', 'Industrial Revolution group presentation', 'Five to seven minutes, every member speaks. Share your slides with Mr. Kim before class.', 8, 40, 'CREATED', [drive('s5'), yt('Crash Course: The Industrial Revolution')], 'Unit 5: Industrialization'],
      ['c4', 'w9', 'Primary source analysis', 'Analyse one factory worker’s letter using the SOAPSTone method.', 12, 15, 'CREATED', [link('Source packet', 'https://example.com/sources')], 'Unit 5: Industrialization'],
      ['c5', 'w10', 'Snake game — Milestone 2', 'Food spawning and snake growth working. Push your code and submit the repo link.', 4, 25, 'CREATED', [drive('s9')], 'Project: Snake'],
      ['c5', 'w11', 'Arrays and ArrayLists quiz', '', -9, 20, 'RETURNED', [], 'Unit 6: Arrays', 18],
    ].map(([courseId, id, title, description, d, maxPoints, state, materials, topic, grade]) => ({
      courseId, id, title, description, maxPoints, materials, topic, workType: 'ASSIGNMENT', alternateLink: 'https://classroom.google.com/',
      creationTime: ago2(80 + id.length * 7), ...(d == null ? {} : due(at(d))),
      _sub: { state, late: d < 0 && state === 'CREATED', assignedGrade: grade },
    })),
    materials: [
      ['c1', 'Unit 4 notes — Stoichiometry', 'Class notes from this week.', [drive('s3')], 'Unit 4: Stoichiometry'],
      ['c1', 'Periodic table and constants', '', [link('Reference sheet (PDF)', 'https://example.com/periodic')], 'Course resources'],
      ['c2', 'Chapter 12 slides — Derivatives', 'Slides from Monday’s lesson.', [drive('s8')], 'Chapter 12: Derivatives'],
      ['c3', 'Essay rubric — Literary analysis', 'Use this to self-assess before you submit.', [drive('s7')], 'Unit 2: The Great Gatsby'],
      ['c4', 'Unit 5 study guide', 'Key terms and dates for the test.', [link('Study guide', 'https://example.com/guide')], 'Unit 5: Industrialization'],
      ['c5', 'Snake game starter code', '', [link('Starter repository', 'https://example.com/repo')], 'Project: Snake'],
    ].map(([courseId, title, description, materials, topic], i) => ({ courseId, id: 'm' + i, title, description, materials, topic, alternateLink: 'https://classroom.google.com/', updateTime: ago2(20 + i * 30) })),
    announcements: [
      ['c1', 'Reminder: lab coats and goggles are required for Thursday’s lab. No open-toed shoes.', 5],
      ['c2', 'Office hours moved to Wednesday after school this week, Room 118.', 22],
      ['c3', 'Great discussion today. Peer review drafts are due Friday, so bring two printed copies.', 30],
      ['c4', 'Presentation groups are posted. Check the Industrial Revolution assignment for yours.', 50],
      ['c5', 'Milestone 2 deadline extended by one day. Don’t forget to commit often!', 8],
    ].map(([courseId, text, h], i) => ({ courseId, id: 'a' + i, text, updateTime: ago2(h), alternateLink: 'https://classroom.google.com/' })),
  };

  return { files, render, gridPage, classroom, accounts: ACCOUNTS, docThumb: id => docArt(rng(id)), sheetThumb: id => sheetArt(rng(id)), quota: { usage: '41300000000', limit: '107374182400' } };
})();
