/* Monetise Launch Kit beta — core: state, derived metrics, people, schedule, router, UI helpers. */
(function (M) {
'use strict';

/* ---------- helpers ---------- */
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = new Intl.NumberFormat('en-US');
M.esc = esc;
/* Title Case for labels and badges: capitalise each word, keep short joining words lowercase. */
const SMALL = new Set(['a', 'an', 'and', 'or', 'nor', 'but', 'as', 'of', 'the', 'to', 'in', 'on', 'at', 'for', 'by', 'vs', 'via', 'per', 'with', 'into', 'from']);
const UNITS = new Set(['min', 'mins', 'h', 'hr', 'hrs', 'sec']);
const capP = p => p.charAt(0).toUpperCase() + p.slice(1);
const capW = w => w.split('-').map((x, j) => j > 0 && SMALL.has(x.toLowerCase()) ? x.toLowerCase() : x.split('/').map(capP).join('/')).join('-');
M.tc = s => { const ws = String(s).split(' '); return ws.map((w, i) => {
  const m = w.match(/^([(\[“"‘'«]*)(.*)$/); const lead = m[1], core = m[2];
  if (!core || /@|:\/\/|[a-z]\.[a-z]/i.test(core)) return w;                       // emails, links, payment.failed
  const bare = core.toLowerCase().replace(/[^a-z]/g, '');
  const prev = i > 0 ? ws[i - 1] : '';
  if (UNITS.has(bare) && /\d$/.test(prev) && ws.length === 2) return w;            // chart ticks: 12 min
  if (i > 0 && i < ws.length - 1 && !lead && SMALL.has(bare) && !/[:·→—]$/.test(prev) && prev !== '·' && prev !== '-') return lead + core.toLowerCase();
  return lead + capW(core);
}).join(' '); };
/* Display rule for the whole app: labels, headings and short block text in Title Case;
   full sentences (ending . ? !) only get a capital first letter. Applied to everything rendered. */
const SKIP = 'textarea,input,select option[data-raw],code,pre,[data-raw],script,style';
const isSentence = t => (/[.?!]["”)]?$/.test(t.trim()) && t.trim().split(/\s+/).length >= 3) || /[a-z][.?!] +[A-Z]/.test(t);
const firstText = el => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (n.nodeValue.trim()) return n; return null; };
M.caseNode = n => {
  const v = n.nodeValue; if (!v || !/[a-z]/.test(v)) return;
  const el = n.parentElement; if (!el || el.closest(SKIP)) return;
  const ctx = el.closest('p,.prose') || el;
  let out;
  if (isSentence(ctx.textContent) || ctx.matches('p,.prose')) {
    out = firstText(ctx) === n ? v.replace(/^(\s*[(“"‘']*)([a-z])/, (a, b, c) => b + c.toUpperCase()) : v;
  } else out = v.replace(/\S.*\S|\S/, t => M.tc(t));
  if (out !== v) n.nodeValue = out;
};
M.caseAttrs = el => {
  if (el.closest && el.closest('[data-raw]')) return;
  const t = el.getAttribute('title'); if (t) { const f = isSentence(t) ? t.charAt(0).toUpperCase() + t.slice(1) : M.tc(t); if (f !== t) el.setAttribute('title', f); }
  const ph = el.getAttribute('placeholder'); if (ph) { const f = isSentence(ph) ? ph.charAt(0).toUpperCase() + ph.slice(1) : M.tc(ph); if (f !== ph) el.setAttribute('placeholder', f); }
};
M.caseTree = root => {
  if (root.nodeType === 3) return M.caseNode(root);
  if (root.nodeType !== 1) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) M.caseNode(n);
  M.caseAttrs(root); root.querySelectorAll('[title],[placeholder]').forEach(M.caseAttrs);
};
/* Keep a hover card inside the window: below the block, or above it when there is no room. */
const placeTip = e => {
  const host = e.target.closest && e.target.closest('.has-tip'); if (!host) return; const tip = host.querySelector('.tip'); if (!tip) return;
  const r = host.getBoundingClientRect(); tip.style.display = 'block'; const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.display = '';
  const left = Math.max(12, Math.min(r.left, window.innerWidth - w - 12));
  const top = r.bottom + 8 + h <= window.innerHeight - 8 ? r.bottom + 8 : Math.max(8, r.top - h - 8);
  tip.style.left = left + 'px'; tip.style.top = top + 'px';
};
document.addEventListener('mouseover', placeTip); document.addEventListener('focusin', placeTip);
window.addEventListener('scroll', () => { const a = document.activeElement; if (a && a.classList && a.classList.contains('has-tip')) a.blur(); const hv = document.querySelector('.has-tip:hover'); if (hv) placeTip({ target: hv }); }, { passive: true });
M.watchCase = () => {
  M.caseTree(document.body);
  new MutationObserver(list => list.forEach(r => {
    if (r.type === 'characterData') M.caseNode(r.target);
    else if (r.type === 'attributes') M.caseAttrs(r.target);
    else r.addedNodes.forEach(M.caseTree);
  })).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder'] });
};
M.n = v => v == null || isNaN(v) ? '—' : nf.format(Math.round(v));
M.usd = v => v == null || isNaN(v) ? '—' : '$' + nf.format(Math.round(v));
M.usdK = v => v == null || isNaN(v) ? '—' : (Math.abs(v) >= 1000 ? '$' + (v / 1000).toFixed(v >= 100000 ? 0 : 1).replace(/\.0$/, '') + 'K' : '$' + Math.round(v));
M.pct = (v, d = 1) => v == null || isNaN(v) || !isFinite(v) ? '—' : v.toFixed(d) + '%';
M.ratio = (a, b) => (a == null || !b) ? null : a / b * 100;
M.TODAY = '2026-12-04';
const pad = n => String(n).padStart(2, '0');
M.addDays = (iso, d) => { const [y, m, dd] = iso.slice(0, 10).split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, dd + d)); return t.getUTCFullYear() + '-' + pad(t.getUTCMonth() + 1) + '-' + pad(t.getUTCDate()); };
M.dayDiff = (a, b) => { const p = s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((p(b) - p(a)) / 864e5); };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
M.MON = MON;
M.fdate = (iso, withYear) => { if (!iso) return '—'; const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return d + ' ' + MON[m - 1] + (withYear ? ' ' + y : ''); };
M.wday = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
M.creator = id => M.allCreators().find(c => c.id === id) || { name: 'Unknown', tzShort: '' };
M.launch = id => M.allLaunches().find(l => l.id === id);

/* ---------- persisted state (one viewer's browser; beta only) ---------- */
const KEY = 'monetise-beta-v1';
const blank = { overrides: {}, dates: {}, done: {}, cpDone: {}, customTasks: {}, customItems: [], launches: [], creators: [], swipes: [], debrief: {}, edits: {}, connections: {}, whop: {}, cal: {}, copy: {}, db: {} };
M.S = (() => { try { return Object.assign({}, blank, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return JSON.parse(JSON.stringify(blank)); } })();
M.save = () => { try { localStorage.setItem(KEY, JSON.stringify(M.S)); return true; } catch (e) { /* storage unavailable or full: keep in memory */ return false; } };
M.resetAll = () => { M.S = JSON.parse(JSON.stringify(blank)); M.save(); M._people = {}; M.route(); };
M.allCreators = () => M.CREATORS.concat(M.S.creators);
M.allLaunches = () => M.LAUNCHES.concat(M.S.launches).map(L => M.S.edits && M.S.edits[L.id] ? Object.assign({}, L, M.S.edits[L.id]) : L);
M.editLaunch = (id, patch) => { M.S.edits[id] = Object.assign({}, M.S.edits[id] || {}, patch); delete M._people[id]; M.save(); };

/* ---------- derived metrics ---------- */
M.curveAt = (curve, t) => {
  if (!curve || !curve.length) return null;
  if (t <= curve[0][0]) return curve[0][1];
  for (let i = 1; i < curve.length; i++) { const [x1, y1] = curve[i]; const [x0, y0] = curve[i - 1]; if (t <= x1) return y0 + (y1 - y0) * (t - x0) / (x1 - x0); }
  return curve[curve.length - 1][1];
};
M.blankM = type => ({ sales: type === 'webinar' ? { webinar: 0, replay: 0, group: 0, dm: 0 } : { group: 0, dm: 0 }, polls: [], checkoutVisitors: 0, failed: 0, refunds: 0, joined: null, groupDayAfter: null, groupAtOpen: null, groupAfterClose: null, exitsBeforeOpen: 0, exitsDuringSale: 0 });
/* Sample metrics (L.m) merged with anything entered by hand or uploaded (overrides). A launch with
   no sample data gets numbers only from overrides. sales_<channel> keys fill m.sales. */
M.hasData = L => !!M.metrics(L);
M.metrics = L => {
  const ov = M.S.overrides[L.id] || {};
  if (!L.m && !Object.keys(ov).length) return null;
  const m = Object.assign({}, L.m || M.blankM(L.type));
  Object.keys(ov).forEach(k => { if (!k.startsWith('sales_')) m[k] = ov[k]; });
  m.sales = Object.assign({}, m.sales); Object.keys(ov).forEach(k => { if (k.startsWith('sales_')) m.sales[k.slice(6)] = ov[k]; });
  const sales = m.sales || {};
  const d = { m };
  d.buyers = Object.values(sales).reduce((a, b) => a + b, 0);
  d.revenue = d.buyers * L.price;
  d.refundAmt = (m.refunds || 0) * L.price;
  d.share = d.revenue * L.split / 100;
  d.failed = m.failed; d.checkout = m.checkoutVisitors;
  d.abandoned = m.checkoutVisitors == null ? null : Math.max(0, m.checkoutVisitors - d.buyers - (m.failed || 0));
  d.joined = m.joined; d.exits = (m.exitsBeforeOpen || 0) + (m.exitsDuringSale || 0);
  d.conversion = M.ratio(d.buyers, m.groupAtOpen);
  d.pollRate = m.polls && m.polls.length && m.groupAtOpen ? m.polls.reduce((a, b) => a + b, 0) / m.polls.length / m.groupAtOpen * 100 : null;
  d.lp = L.landingPage ? { views: m.lpViews, bounced: m.lpBounced, signups: m.lpSignups } : null;
  d.lpToJoin = L.landingPage ? M.ratio(m.lpSignups, m.lpViews) : null;
  d.joinRate = L.manychat && m.invites ? M.ratio(m.joined, m.invites) : null;
  d.didntBuy = Math.max(0, (m.groupAtOpen || 0) - d.buyers);
  if (L.type === 'webinar') {
    const curve = m.curve;
    d.peak = m.peakOverride != null ? m.peakOverride : curve ? Math.max(...curve.map(p => p[1])) : null;
    d.attendees = m.attendeesOverride != null ? m.attendeesOverride : curve ? Math.round(M.curveAt(curve, 15)) : null;
    d.showUp = M.ratio(d.attendees, m.registrants);
    d.atPitch = m.atPitchOverride != null ? m.atPitchOverride : curve && m.pitchMinute != null ? Math.round(M.curveAt(curve, m.pitchMinute)) : null;
    d.retention = M.ratio(d.atPitch, d.peak);
    d.checkoutRate = M.ratio(sales.webinar || 0, d.atPitch);
    d.headline = M.ratio(d.buyers, m.registrants);
    d.didntBuy = m.registrants == null ? null : Math.max(0, m.registrants + ((m.joined || 0) - (m.regInGroup || m.joined || 0)) - d.buyers);
  }
  d.inTarget = d.revenue >= L.target[0];
  return d;
};
M.statusOf = L => {
  if (L.status === 'Completed' || L.status === 'Live' || L.status === 'Planning') return L.status;
  return L.status || 'Planning';
};

/* ---------- seeded people (sample) ---------- */
function rng(seed) { let a = 0; for (const ch of seed) a = (a * 31 + ch.charCodeAt(0)) >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const FIRST = ['Amara', 'Ben', 'Chloe', 'Daniel', 'Elif', 'Femi', 'Grace', 'Hassan', 'Isla', 'Jamal', 'Kemi', 'Liam', 'Maya', 'Noah', 'Olivia', 'Priya', 'Quinn', 'Rafael', 'Sofia', 'Thabo', 'Uma', 'Victor', 'Wren', 'Xavier', 'Yara', 'Zane', 'Aisha', 'Caleb', 'Dina', 'Ethan', 'Fatima', 'Gabe', 'Hana', 'Ivan', 'Jade', 'Kofi', 'Lena', 'Marcus', 'Nadia', 'Oscar', 'Leah', 'Sipho', 'Mei', 'Tom', 'Zara', 'Luca', 'Nia', 'Ryan'];
const LAST = ['Adeyemi', 'Brooks', 'Carter', 'Dlamini', 'Evans', 'Fischer', 'Garcia', 'Hughes', 'Ibrahim', 'Jensen', 'Khan', 'Lopez', 'Mokoena', 'Nguyen', 'Osei', 'Patel', 'Quinn', 'Rossi', 'Smith', 'Turner', 'Usman', 'Vos', 'Walker', 'Young', 'Zulu', 'Ahmed', 'Bennett', 'Costa', 'Diaz', 'Ellis', 'Ferreira', 'Grant', 'Hall', 'Ito', 'James', 'Kim', 'Lewis', 'Murphy', 'Naidoo', 'Owens', 'Price', 'Reid', 'Shah', 'Taylor', 'Wright'];
const DOMAINS = ['gmail.com', 'outlook.com', 'icloud.com', 'yahoo.com', 'hotmail.com'];
const phoneFor = (tz, r) => { const t = String(Math.floor(r() * 9000) + 1000); if (tz === 'Europe/London') return '+44 7••• ••' + t.slice(1); if (tz === 'Africa/Johannesburg') return '+27 8• ••• ' + t; return '+1 (•••) •••-' + t; };
M._people = {};
M.people = L => {
  if (M._people[L.id]) return M._people[L.id];
  if (!L.m) return (M._people[L.id] = []);
  const m = M.metrics(L).m; const r = rng(L.id + L.offer); const W = L.type === 'webinar';
  const cr = M.creator(L.creator); const G = m.joined; const NG = W ? m.registrants - m.regInGroup : 0; const rows = [];
  for (let i = 0; i < G + NG; i++) {
    const f = FIRST[Math.floor(r() * FIRST.length)], l = LAST[Math.floor(r() * LAST.length)];
    rows.push({ launch: L.id, name: f + ' ' + l, email: (f + '.' + l).toLowerCase() + (r() < .5 ? Math.floor(r() * 90 + 10) : '') + '@' + DOMAINS[Math.floor(r() * DOMAINS.length)], phone: phoneFor(cr.tz, r), inGroup: i < G, left: false, registered: !W ? false : i >= G, attended: false, status: "Didn't buy", channel: '', amount: 0, date: '', followUp: '' });
  }
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (pred, n) => shuffle(rows.filter(pred)).slice(0, n);
  if (W) {
    pick(p => p.inGroup, m.regInGroup).forEach(p => p.registered = true);
    pick(p => p.inGroup && p.registered, m.membersAttended).forEach(p => p.attended = true);
    pick(p => !p.inGroup, m.uniqueJoiners - m.membersAttended).forEach(p => p.attended = true);
  }
  pick(p => p.inGroup && !p.attended, (m.exitsBeforeOpen || 0) + (m.exitsDuringSale || 0)).forEach(p => p.left = true);
  const S = M.SCHEDULE[L.type]; const lastDay = L.status === 'Live' ? M.TODAY : L.cartClose; const span = Math.max(0, M.dayDiff(L.cartOpen, lastDay));
  const dateFor = ch => { let off; const x = r(); if (ch === 'webinar') off = 0; else if (ch === 'replay') off = Math.min(span, 1 + Math.floor(x * 3)); else if (ch === 'dm') off = Math.min(span, Math.max(W ? 1 : 2, Math.floor(span * (0.5 + x * 0.6)))); else off = x < .45 ? 0 : x < .75 ? span : Math.floor(r() * (span + 1)); return M.addDays(L.cartOpen, Math.min(off, span)); };
  const buy = (pred, n, ch) => pick(p => p.status === "Didn't buy" && !p.left && pred(p), n).forEach(p => { p.status = 'Purchased'; p.channel = ch; p.amount = L.price; p.date = dateFor(ch); if (ch === 'dm') p.followUp = 'Bought in DMs'; });
  const s = m.sales || {};
  if (W) { buy(p => p.attended, s.webinar || 0, 'webinar'); buy(p => p.registered && !p.attended, s.replay || 0, 'replay'); }
  buy(p => p.inGroup, s.group || 0, 'group'); buy(p => p.inGroup, s.dm || 0, 'dm');
  pick(p => p.status === "Didn't buy" && !p.left, m.failed).forEach(p => { p.status = 'Payment failed'; p.date = dateFor('group'); });
  pick(p => p.status === "Didn't buy" && !p.left, m.checkoutVisitors - (m.failed + Object.values(s).reduce((a, b) => a + b, 0))).forEach(p => { p.status = 'Abandoned checkout'; p.date = dateFor('group'); });
  if (W) rows.forEach(p => { if (p.status === 'Payment failed' || p.status === 'Abandoned checkout') p.followUp = 'DM sent, no sale'; });
  else { const n = Math.max(0, (m.filterReplies || 0) - (s.dm || 0)); pick(p => p.status !== 'Purchased' && !p.left, n).forEach(p => p.followUp = 'DM sent, no sale'); }
  rows.forEach(p => { if (p.left && p.status === "Didn't buy") p.status = 'Left group'; });
  return (M._people[L.id] = rows);
};

/* ---------- schedule ---------- */
M.day1 = L => M.addDays(L.cartOpen, -(M.SCHEDULE[L.type].cartOpenDay - 1));
M.dateOfDay = (L, d) => d >= 1 ? M.addDays(M.day1(L), d - 1) : M.addDays(M.day1(L), d);
M.phaseDate = (L, ph) => M.dateOfDay(L, M.SCHEDULE[L.type].phaseDays[ph]);
M.phaseStart = (L, ph) => M.dateOfDay(L, M.SCHEDULE[L.type].phaseStart[ph]);
M.schedule = L => {
  const S = M.SCHEDULE[L.type]; const ov = M.S.dates[L.id] || {};
  return S.milestones.map(x => {
    let dt = M.dateOfDay(L, x.day) + 'T' + x.time;
    if (x.key === 'open') dt = L.cartOpen + 'T' + (L.openTime || S.openTime);
    if (x.key === 'close') dt = L.cartClose + 'T23:59';
    return Object.assign({}, x, { dt: ov[x.key] || dt, edited: !!ov[x.key] });
  });
};
M.isDeliverable = t => /(drafted|written|ready|recorded|live, tested|created|filled in)/i.test(t);
M.tasks = L => {
  const tag = L.type === 'pilot' ? '(Webinar)' : '(Pilot)';
  const base = M.DEFAULT_TASKS.map((t, i) => ({ id: 'd' + i, phase: t[0], owner: t[1], title: t[2], isDefault: true })).filter(t => !t.title.includes(tag));
  const custom = (M.S.customTasks[L.id] || []).map(t => Object.assign({ isDefault: false }, t));
  const all = base.concat(custom).map(t => { t.due = t.due || M.phaseDate(L, t.phase); t.done = M.taskDone(L, t); return t; });
  return all;
};
M.taskDone = (L, t) => {
  const k = L.id + ':' + t.id; if (k in M.S.done) return M.S.done[k];
  if (L.status === 'Completed') return true;
  if (L.status === 'Live') return t.due <= M.TODAY && t.phase !== 'urgency' && t.phase !== 'debrief';
  if (L.status === 'Planning' && t.phase === 'setup') { const idx = M.DEFAULT_TASKS.findIndex(x => x[2] === t.title); return idx > -1 && idx < (L.doneSetup || 0); }
  return false;
};
M.checkpoints = L => M.CHECKPOINTS.map((name, i) => {
  const date = M.dateOfDay(L, M.SCHEDULE[L.type].checkpoints[i]); const k = L.id + ':' + i;
  const done = k in M.S.cpDone ? M.S.cpDone[k] : (L.status === 'Completed' || (L.status === 'Live' && date <= M.TODAY));
  return { i, name, date, done };
});

/* ---------- calendar items for every launch ---------- */
M.calendarItems = () => {
  const items = [];
  M.allLaunches().forEach(L => {
    const cr = M.creator(L.creator); const base = { launch: L.id, creator: L.creator, ltype: L.type, tz: cr.tzShort };
    M.schedule(L).forEach(x => items.push(Object.assign({ id: L.id + ':m:' + x.key, date: x.dt.slice(0, 10), time: x.dt.slice(11, 16), title: x.title, type: x.type, phase: x.phase, src: 'Schedule' }, base)));
    M.SCHEDULE[L.type].content.forEach((c, i) => items.push(Object.assign({ id: L.id + ':c:' + i, date: M.dateOfDay(L, c[0]), time: c[1], title: c[2], type: 'Content', phase: c[3], src: 'Launch template' }, base)));
    M.checkpoints(L).forEach(c => items.push(Object.assign({ id: L.id + ':cp:' + c.i, date: c.date, time: '15:00', title: 'Checkpoint call: ' + c.name, type: 'Action', phase: c.i < 3 ? 'setup' : c.i === 3 ? 'reveal' : 'debrief', done: c.done, src: 'Checkpoints' }, base)));
    M.tasks(L).forEach(t => items.push(Object.assign({ id: L.id + ':t:' + t.id, date: t.due, time: '', title: t.title, type: M.isDeliverable(t.title) ? 'Deliverable' : 'Task', phase: t.phase, owner: t.owner, done: t.done, src: 'Task board', taskId: t.id }, base)));
  });
  M.S.customItems.forEach(c => { const L = c.launch ? M.launch(c.launch) : null; items.push(Object.assign({ src: 'Added by you', ltype: L ? L.type : '', tz: M.creator(c.creator).tzShort }, c)); });
  return items;
};

/* ---------- UI helpers ---------- */
M.toast = msg => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); };
M.modal = (html, cls) => {
  M.closeModal(); const o = document.createElement('div'); o.className = 'overlay'; o.id = 'overlay';
  o.innerHTML = '<div class="modal ' + (cls || '') + '" role="dialog" aria-modal="true">' + html + '</div>';
  o.addEventListener('click', e => { if (e.target === o || e.target.closest('[data-close]')) M.closeModal(); });
  document.body.appendChild(o); const f = o.querySelector('input,select,textarea,button:not([data-close])'); if (f) f.focus(); return o;
};
M.closeModal = () => { const o = document.getElementById('overlay'); if (o) o.remove(); };
M.drawer = html => { M.closeDrawer(); const d = document.createElement('aside'); d.className = 'drawer'; d.id = 'drawer'; d.innerHTML = html; d.addEventListener('click', e => { if (e.target.closest('[data-close]')) M.closeDrawer(); }); document.body.appendChild(d); return d; };
M.closeDrawer = () => { const d = document.getElementById('drawer'); if (d) d.remove(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') { M.closeModal(); M.closeDrawer(); } });
M.typeName = L => L.type === 'pilot' ? 'Pilot' : L.type === 'webinar' ? 'Webinar' : (L.typeLabel || 'Other');
M.badgeType = (t, label) => '<span class="badge ' + esc(t) + '">' + (t === 'pilot' ? 'Pilot' : t === 'webinar' ? 'Webinar' : esc(label || 'Other')) + '</span>';
M.badgeStatus = s => '<span class="badge ' + (s === 'Live' ? 'live' : s === 'Completed' ? 'ok' : '') + '">' + esc(s) + '</span>';
/* Benchmark verdict for one number: green at or above the standard / target, red below it. */
M.benchCheck = (key, v) => {
  const bk = M.BENCH_FOR[key]; const b = bk && M.BENCH[bk]; if (!b) return null;
  if (v == null || !isFinite(v)) return { good: null, tier: 'No Data', b, bk };
  if (b.target != null) { const good = v >= b.target; return { good, tier: good ? 'On Target' : 'Below Target', b, bk }; }
  return { good: v >= b.std, tier: v >= b.great ? 'Great' : v >= b.std ? 'Standard' : v >= b.bad ? 'Below Standard' : 'Bad', b, bk };
};
M.benchCls = c => !c ? '' : c.good === true ? ' k-good has-tip' : c.good === false ? ' k-bad has-tip' : ' has-tip';
/* Hover card listing the usual benchmarks, the playbook target and where this launch landed. */
M.benchTip = (key, v, fmt, def) => {
  const c = M.benchCheck(key, v); if (!c) return '';
  const b = c.b, f = x => fmt === 'usd' ? M.usd(x) : x + '%', row = (l, x, on) => '<div class="tip-r' + (on ? ' on' : '') + '"><span>' + l + '</span><b>' + x + '</b></div>';
  const src = b.src.split(' · ')[0];
  let h = '<div class="tip" role="tooltip"><div class="tip-h">Usual Benchmarks</div>';
  if (b.target != null) h += row('Target', '≥' + f(b.target), true) + '<div class="tip-s">Green at ' + f(b.target) + ' or above. Source: ' + esc(src) + '.</div>';
  else h += row('Bad', f(b.bad), c.tier === 'Bad' || c.tier === 'Below Standard') + row('Standard', f(b.std), c.tier === 'Standard') + row('Great', f(b.great), c.tier === 'Great') +
    '<div class="tip-s">Green at Standard (' + f(b.std) + ') or above. Source: ' + esc(src) + ' sheet.</div>';
  const pb = M.METRICS[key] && M.METRICS[key].target; if (pb && b.target == null) h += '<div class="tip-s">Launch Metrics playbook target: ' + esc(pb) + '.</div>';
  if (c.good != null) h += '<div class="tip-v ' + (c.good ? 'ok' : 'bad') + '">This launch: ' + (fmt === 'usd' ? M.usd(v) : M.pct(v)) + ' · ' + esc(c.tier) + '</div>';
  if (def) h += '<div class="tip-s">' + esc(def) + '</div>';
  return h + '</div>';
};
M.spark = (vals, color) => {
  if (!vals.length) return '';
  const W = 300, H = 44, max = Math.max(...vals, 1); const step = W / Math.max(1, vals.length - 1);
  const pts = vals.map((v, i) => (i * step).toFixed(1) + ',' + (H - 4 - (v / max) * (H - 8)).toFixed(1)).join(' ');
  return '<svg class="spark" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts + '" fill="none" stroke="' + (color || '#dfe7ff') + '" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>';
};
/* Line/area chart drawn at real pixel size. series: [{name,color,values:[{x,y}]}] */
M.chart = (fig, series, opt) => {
  opt = opt || {}; const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); fig.innerHTML = ''; fig.appendChild(svg);
  const draw = () => {
    const W = svg.clientWidth, H = svg.clientHeight; if (!W || !H) return; const narrow = W < 520;
    const L = narrow ? 40 : 56, R = 14, T = 14, B = 30; const xs = series[0].values.map(p => p.x);
    const ymax = opt.ymax || Math.max(1, ...series.flatMap(s => s.values.map(p => p.y || 0))) * 1.1; const n = xs.length;
    const X = i => L + (n <= 1 ? 0 : i / (n - 1) * (W - L - R)); const Y = v => T + (H - T - B) * (1 - v / ymax);
    let h = '';
    for (let k = 0; k <= 4; k++) { const v = ymax / 4 * k; h += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#1c2063"/>' + '<text x="' + (L - 8) + '" y="' + (Y(v) + 4) + '" fill="#8f97c9" font-size="11" text-anchor="end">' + esc(opt.yfmt ? opt.yfmt(v) : M.n(v)) + '</text>'; }
    const every = Math.ceil(n / (narrow ? 4 : 8));
    xs.forEach((x, i) => { if ((i % every === 0 && (n - 1 - i) >= every * 0.6) || i === n - 1) h += '<text x="' + X(i) + '" y="' + (H - 8) + '" fill="#8f97c9" font-size="11" text-anchor="' + (i === n - 1 && n > 1 ? 'end' : i === 0 ? 'start' : 'middle') + '">' + esc(opt.xfmt ? opt.xfmt(x) : x) + '</text>'; });
    const marks = opt.markers || (opt.marker != null ? [{ x: opt.marker, label: opt.markerLabel, color: '#9C39FE' }] : []);
    marks.forEach(mk => { const i = xs.indexOf(mk.x); if (i > -1) h += '<line x1="' + X(i) + '" x2="' + X(i) + '" y1="' + T + '" y2="' + (H - B) + '" stroke="' + (mk.color || '#9C39FE') + '" stroke-dasharray="4 4"/>' + (mk.label ? '<text x="' + (X(i) + 6) + '" y="' + (T + 12) + '" fill="#d4b3ff" font-size="11">' + esc(mk.label) + '</text>' : ''); });
    series.forEach((s, si) => {
      let pen = false; const d = s.values.map((p, i) => { if (p.y == null) { pen = false; return ''; } const c = (pen ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.y).toFixed(1); pen = true; return c; }).join(' ');
      if (opt.area && si === 0) h += '<path d="' + d + ' L' + X(n - 1) + ' ' + Y(0) + ' L' + X(0) + ' ' + Y(0) + 'Z" fill="url(#ga)" opacity=".55"/>';
      h += '<path d="' + d + '" fill="none" stroke="' + s.color + '" stroke-width="2.2" stroke-linejoin="round"/>';
    });
    svg.innerHTML = '<defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#052EFD"/><stop offset="1" stop-color="#052EFD" stop-opacity="0"/></linearGradient></defs>' + h;
  };
  const ro = new ResizeObserver(draw); ro.observe(svg); draw();
};
/* Vertical bar chart at real pixel size. data: [{x, y}]. opt.selected highlights one x; opt.onPick(x) on click. */
M.barChart = (fig, data, opt) => {
  opt = opt || {}; const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); fig.innerHTML = ''; fig.appendChild(svg);
  const draw = () => {
    const W = svg.clientWidth, H = svg.clientHeight; if (!W || !H) return; const narrow = W < 520;
    const L = narrow ? 44 : 60, R = 10, T = 16, B = 30, n = data.length; const raw = Math.max(1, ...data.map(d => d.y)) * 1.05 / 4; const mag = Math.pow(10, Math.floor(Math.log10(raw))); const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map(k => k * mag).find(v => v >= raw); const ymax = step * 4;
    const bw = (W - L - R) / Math.max(1, n); const Y = v => T + (H - T - B) * (1 - v / ymax);
    let h = '';
    for (let k = 0; k <= 4; k++) { const v = ymax / 4 * k; h += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#1c2063"/><text x="' + (L - 8) + '" y="' + (Y(v) + 4) + '" fill="#8f97c9" font-size="11" text-anchor="end">' + esc(opt.yfmt ? opt.yfmt(v) : M.n(v)) + '</text>'; }
    const every = Math.max(1, Math.ceil(n / (narrow ? 4 : 9)));
    data.forEach((d, i) => {
      const x = L + i * bw, w = Math.max(2, bw * 0.72), xx = x + (bw - w) / 2, y = Y(d.y), sel = opt.selected === d.x;
      const fill = opt.selected && !sel ? '#26307a' : sel ? '#9C39FE' : 'url(#bg)';
      h += '<rect data-x="' + esc(d.x) + '" x="' + xx.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(0, H - B - y).toFixed(1) + '" rx="3" fill="' + fill + '" style="cursor:' + (opt.onPick ? 'pointer' : 'default') + '"><title>' + esc((opt.xfmt ? opt.xfmt(d.x) : d.x) + ': ' + (opt.yfmt ? opt.yfmt(d.y) : d.y)) + '</title></rect>';
      if ((i % every === 0 && n - 1 - i >= every * 0.6) || i === n - 1) h += '<text x="' + (x + bw / 2) + '" y="' + (H - 9) + '" fill="#8f97c9" font-size="11" text-anchor="' + (i === n - 1 && n > 1 ? 'end' : 'middle') + '">' + esc(opt.xfmt ? opt.xfmt(d.x) : d.x) + '</text>';
    });
    svg.innerHTML = '<defs><linearGradient id="bg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#052EFD"/><stop offset="1" stop-color="#0004B7"/></linearGradient></defs>' + h;
    if (opt.onPick) svg.querySelectorAll('rect[data-x]').forEach(r => r.addEventListener('click', () => opt.onPick(r.getAttribute('data-x'))));
  };
  const ro = new ResizeObserver(draw); ro.observe(svg); draw();
};
M.weekOf = iso => M.addDays(iso, -((M.wday(iso) + 6) % 7));
/* Revenue per launch per week: from purchase records where we have them, otherwise the
   launch's entered/uploaded revenue is placed in its cart-open week. */
M.weeklyRevenue = L => {
  const d = M.metrics(L); if (!d) return {}; const out = {}; const rows = M.people(L).filter(p => p.status === 'Purchased');
  if (rows.length) rows.forEach(p => { const w = M.weekOf(p.date); const o = out[w] = out[w] || { rev: 0, buyers: 0 }; o.rev += p.amount; o.buyers++; });
  else if (d.revenue) out[M.weekOf(L.cartOpen)] = { rev: d.revenue, buyers: d.buyers };
  return out;
};
M.bars = (rows, fmt) => '<div class="bars">' + rows.map(r => '<div class="bar-row"><span>' + esc(M.tc(r.label)) + '</span><div class="bar-track"><div class="bar-fill" style="width:' + Math.max(0, Math.min(100, r.pct)).toFixed(1) + '%;' + (r.color ? 'background:' + r.color : '') + '"></div></div><span class="num">' + esc(fmt ? fmt(r) : r.value) + '</span></div>').join('') + '</div>';

/* ---------- downloads (needs the page's downloads capability) ---------- */
M.dl = null;
if (window.claude && window.claude.use) window.claude.use('downloads').then(d => { M.dl = d; }).catch(() => {});
/* Inside Claude, files are saved through the downloads capability. On your own hosting (e.g. Vercel),
   the browser's normal download is used instead. */
const plainDownload = (filename, data) => {
  const blob = data instanceof Blob ? data : new Blob([data]); const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
};
M.saveFile = async (filename, data) => {
  if (!M.dl) { if (window.claude && window.claude.use && window.top !== window) { M.toast('Downloads aren\'t available in this view. Open the beta on claude.ai to download.'); return; } plainDownload(filename, data); return; }
  try { await M.dl.save({ filename, data }); } catch (e) { if (e && e.code !== 'declined') M.toast('Download didn\'t complete (' + (e.code || 'error') + ').'); }
};
M.downloadUrl = async (url, filename) => { try { const b = await (await fetch(url)).blob(); M.saveFile(filename, b); } catch (e) { M.toast('Could not load the file.'); } };
M.exportRows = (name, rows, kind) => {
  rows = (rows || []).map(r => Object.fromEntries(Object.entries(r).map(([k, v]) => [M.tc(k), v])));
  if (!rows || !rows.length) { M.toast('Nothing to export on this page.'); return; }
  const cols = Object.keys(rows[0]);
  if (kind === 'xlsx') {
    if (!window.XLSX) { M.toast('Excel export is still loading, try again in a moment.'); return; }
    const ws = XLSX.utils.json_to_sheet(rows); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Export');
    M.saveFile(name + '.xlsx', XLSX.write(wb, { type: 'array', bookType: 'xlsx' })); return;
  }
  const q = v => { const s = String(v == null ? '' : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  M.saveFile(name + '.csv', [cols.join(',')].concat(rows.map(r => cols.map(c => q(r[c])).join(','))).join('\n'));
};

/* ---------- global filters (header date range) ---------- */
M.F = { range: 'all', from: '', to: '' };
M.rangeBounds = () => {
  const t = M.TODAY;
  switch (M.F.range) {
    case '30': return [M.addDays(t, -30), t]; case '90': return [M.addDays(t, -90), t];
    case 'year': return ['2026-01-01', '2026-12-31']; case 'next': return [t, M.addDays(t, 90)];
    case 'custom': return [M.F.from || '1900-01-01', M.F.to || '2999-12-31']; default: return ['1900-01-01', '2999-12-31'];
  }
};
M.inRange = L => { const [a, b] = M.rangeBounds(); return L.cartOpen <= b && L.cartClose >= a; };

/* ---------- router & shell ---------- */
M.views = {};
const NAV = [
  ['dashboard', 'Dashboard', '<path d="M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z"/>'],
  ['launches', 'Launches', '<path d="M5 19c2-6 6-12 14-14-2 8-8 12-14 14zM9 15l-3-3M14 6l4 4"/>'],
  ['resources', 'Resources', '<path d="M5 3h10l4 4v14H5zM15 3v4h4M8 12h8M8 16h8"/>']
];
M.shell = () => {
  document.getElementById('nav').innerHTML = NAV.map(([id, label, icon, sec]) => (sec ? '<div class="nav-sec">' + sec + '</div>' : '') + '<a href="#' + id + '" data-nav="' + id + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + icon + '</svg><span class="nav-label">' + label + '</span></a>').join('');
  document.getElementById('collapse').onclick = () => { const a = document.querySelector('.app'); if (innerWidth <= 900) a.classList.toggle('mob-open'); else a.classList.toggle('collapsed'); };
  document.getElementById('refresh').onclick = () => { M.stamp(); M.route(); M.toast('Data refreshed (sample data).'); };
  document.getElementById('copylink').onclick = () => { try { navigator.clipboard.writeText(location.href).then(() => M.toast('Link copied.'), () => M.toast('Copy isn\'t allowed here.')); } catch (e) { M.toast('Copy isn\'t allowed here.'); } };
  document.getElementById('ex-csv').onclick = () => { const x = M.currentExport && M.currentExport(); if (x) M.exportRows(x.name, x.rows, 'csv'); else M.toast('Nothing to export on this page.'); };
  document.getElementById('ex-xlsx').onclick = () => { const x = M.currentExport && M.currentExport(); if (x) M.exportRows(x.name, x.rows, 'xlsx'); else M.toast('Nothing to export on this page.'); };
  const rs = document.getElementById('range'); const cf = document.getElementById('customRange');
  rs.onchange = () => { M.F.range = rs.value; cf.hidden = rs.value !== 'custom'; rs.classList.toggle('active-f', rs.value !== 'all'); M.route(); };
  cf.querySelectorAll('input').forEach(i => i.onchange = () => { M.F.from = cf.querySelector('[name=from]').value; M.F.to = cf.querySelector('[name=to]').value; M.route(); });
  const h = new Date().getHours(); M.greeting = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  M.stamp();
};
M.stamp = () => { const d = new Date(); document.getElementById('updated').textContent = 'Updated ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
/* Old addresses from earlier versions of the beta go to where that content lives now. */
const MOVED = { debrief: 'launches', analytics: 'launches', calendar: 'launches', 'launches-calendar': 'launches', integrations: 'launches', 'swipe-files': 'resources' };
M.route = () => {
  const h = (location.hash || '#dashboard').slice(1);
  if (MOVED[h]) { if (h === 'swipe-files') M.RF.tab = 'swipe'; location.replace('#' + MOVED[h]); return; }
  let view = h, arg = null, arg2 = null;
  if (h.startsWith('launch-')) { const rest = h.slice(7); const sub = rest.match(/^(.+)-(sales|calendar|analytics|debrief)$/); if (sub) { view = 'launchSub'; arg = sub[1]; arg2 = sub[2]; } else { view = 'launch'; arg = rest; } }
  if (!M.views[view]) view = 'dashboard';
  const navOf = v => (v === 'launch' || v === 'launchSub') ? 'launches' : v;
  document.querySelectorAll('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === navOf(view)));
  document.querySelector('.app').classList.remove('mob-open');
  M.closeDrawer(); M.currentExport = null;
  const showRange = view === 'dashboard';
  document.getElementById('rangeBox').hidden = !showRange;
  const c = document.getElementById('content'); c.innerHTML = '';
  M.views[view](c, arg, arg2);
  window.scrollTo(0, 0);
};
M.setTitle = (t, sub) => { document.getElementById('ptitle').innerHTML = esc(t) + (sub ? '<small>' + esc(sub) + '</small>' : ''); };
M.go = h => { if (location.hash === '#' + h) M.route(); else location.hash = h; };

M.start = () => { M.shell(); M.watchCase(); window.addEventListener('hashchange', M.route); M.route(); };
})(window.M);
