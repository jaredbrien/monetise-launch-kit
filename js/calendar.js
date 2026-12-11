/* A launch's own calendar: tasks with dates, times and documents, plus a library of copy
   (Instagram posts and stories, WhatsApp messages, webinar scripts, emails, DMs). */
(function (M) {
'use strict';
const esc = M.esc;
const KINDS = ['Task', 'Content', 'Milestone', 'Call'];
const KCOL = { Task: '#A8CAFD', Content: '#9C39FE', Milestone: '#052EFD', Call: '#3ddc97' };
M.COPY_KINDS = ['Instagram Post', 'Instagram Story', 'Reel Script', 'WhatsApp Message', 'Webinar Script', 'Email', 'DM Script', 'Other'];
const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const MAX_FILE = 1.5 * 1024 * 1024;

/* Starter calendar from the Pilot or Webinar playbook, so sample launches open with something in them. */
M.templateTasks = L => {
  if (!M.SCHEDULE[L.type]) return [];
  const t = M.todayFor(L); const out = [];
  M.schedule(L).forEach(x => out.push({ id: M.uid('t'), title: x.title, date: x.dt.slice(0, 10), time: x.dt.slice(11, 16), kind: x.type === 'Action' ? 'Task' : 'Milestone', owner: '', notes: '', files: [], links: [], done: x.dt.slice(0, 10) < t }));
  M.SCHEDULE[L.type].content.forEach(cn => { const date = M.dateOfDay(L, cn[0]); out.push({ id: M.uid('t'), title: cn[2], date, time: cn[1], kind: 'Content', owner: 'Creator', notes: '', files: [], links: [], done: date < t }); });
  M.CHECKPOINTS.forEach((nm, i) => { const date = M.dateOfDay(L, M.SCHEDULE[L.type].checkpoints[i]); out.push({ id: M.uid('t'), title: 'Checkpoint call: ' + nm, date, time: '15:00', kind: 'Call', owner: 'You + creator', notes: '', files: [], links: [], done: date < t }); });
  return out.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
};
const sampleCopy = (L, tasks) => {
  const cr = M.creator(L.creator); const first = cr.name.split(' ')[0]; const find = re => (tasks.find(t => re.test(t.title)) || {}).id || '';
  const W = L.type === 'webinar';
  return [
    { id: M.uid('c'), kind: 'Instagram Story', title: W ? 'Invitation story: masterclass announced' : 'Invitation story: the announcement', taskId: find(/Invitation story/), body: (W ? 'I\'m running a free live masterclass on ' + M.fdate(L.cartOpen) + '.\n\nI\'ll walk you through exactly how I ' : 'I\'m opening a small private group this week.\n\nInside I\'ll show you how I ') + 'got here, step by step, with nothing held back.\n\nTap the link to join the WhatsApp group. That\'s where everything happens.' },
    { id: M.uid('c'), kind: 'WhatsApp Message', title: 'Welcome message', taskId: find(/Welcome/), body: 'Hey everyone, ' + first + ' here 👋\n\nThanks for joining. This group is where I\'ll share ' + (W ? 'the masterclass link and everything around it' : 'the details of ' + L.offer) + ' before anyone else sees it.\n\nQuick one: reply with where you\'re at right now, in one line. I read every reply.' },
    W ? { id: M.uid('c'), kind: 'Webinar Script', title: 'Masterclass running order', taskId: find(/Masterclass live/), body: '1. Welcome and who this is for (2 min)\n2. ' + first + '\'s story: where it started (5 min)\n3. The big mistake most people make (8 min)\n4. The three shifts (25 min)\n5. Client results (5 min)\n6. The offer: ' + L.offer + ', what\'s inside, price, guarantee (10 min)\n7. Q&A with the cart open (15 min)' }
      : { id: M.uid('c'), kind: 'WhatsApp Message', title: 'It\'s open', taskId: find(/It's Open/), body: 'It\'s open.\n\n' + L.offer + ' is live for the next few days only.\n\n[Whop link]\n\nAny questions, reply here or DM me and I\'ll get back to you today.\n\n[Whop link]' }
  ];
};
M.calTasks = L => {
  if (!M.S.cal[L.id]) { M.S.cal[L.id] = L.user ? [] : M.templateTasks(L); if (!L.user && !M.S.copy[L.id]) M.S.copy[L.id] = sampleCopy(L, M.S.cal[L.id]); M.save(); }
  return M.S.cal[L.id];
};
M.calCopy = L => M.S.copy[L.id] = M.S.copy[L.id] || [];

M.CV = M.CV || {};
M.renderLaunchCal = (box, L) => {
  const tasks = M.calTasks(L); const copy = M.calCopy(L);
  const v = M.CV[L.id] = M.CV[L.id] || { view: 'month', month: (L.status === 'Live' ? M.todayFor(L) : L.cartOpen).slice(0, 7), kind: '' };
  const today = M.todayFor(L);
  const draw = () => {
    const sorted = tasks.slice().sort((a, b) => (a.date + (a.time || '99')).localeCompare(b.date + (b.time || '99')));
    const open = sorted.filter(t => !t.done).length;
    let body = '';
    if (v.view === 'month') body = month(sorted);
    else if (v.view === 'list') body = list(sorted);
    else body = copyLib();
    box.innerHTML = '<div class="row">' +
        '<div class="seg" role="group" aria-label="Calendar view">' + [['month', 'Month'], ['list', 'List'], ['copy', 'Copy (' + copy.length + ')']].map(x => '<button data-v="' + x[0] + '" class="' + (v.view === x[0] ? 'on' : '') + '" aria-pressed="' + (v.view === x[0]) + '">' + x[1] + '</button>').join('') + '</div>' +
        (v.view === 'month' ? '<div class="row" style="gap:6px"><button class="btn sm ghost icon-btn" id="mPrev" aria-label="Previous month">‹</button><strong style="min-width:130px;text-align:center">' + M.MON[+v.month.slice(5) - 1] + ' ' + v.month.slice(0, 4) + '</strong><button class="btn sm ghost icon-btn" id="mNext" aria-label="Next month">›</button><button class="btn sm ghost" id="mCart">Cart Week</button></div>' : '') +
        '<span class="spacer"></span><span class="small mut">' + (v.view === 'copy' ? '' : open + ' open · ' + (sorted.length - open) + ' done') + '</span>' +
        (v.view === 'copy' ? '<button class="btn sm pri" id="addCopy">+ Add Copy</button>' : '<button class="btn sm pri" id="addTask">+ Add Task</button>') + '</div>' +
      (!tasks.length && v.view !== 'copy' ? '<div class="empty">Nothing on this launch\'s calendar yet. Add tasks one by one, or start from the playbook schedule' + (M.SCHEDULE[L.type] ? '' : ' (pick Pilot or Webinar as the launch type to use one)') + '.' + (M.SCHEDULE[L.type] ? '<br><br><button class="btn" id="loadTpl">Load the ' + M.typeName(L) + ' Schedule</button>' : '') + '</div>' : '') +
      body;
    box.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { v.view = b.dataset.v; draw(); if (v.view === 'list') { const g = [...box.querySelectorAll('.day-g')].find(x => x.dataset.date >= today); if (g) g.scrollIntoView({ block: 'start' }); } });
    const mv = n => { const [y, m] = v.month.split('-').map(Number); const d = new Date(Date.UTC(y, m - 1 + n, 1)); v.month = d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'); draw(); };
    const on = (s, fn) => { const el = box.querySelector(s); if (el) el.onclick = fn; };
    on('#mPrev', () => mv(-1)); on('#mNext', () => mv(1)); on('#mCart', () => { v.month = L.cartOpen.slice(0, 7); draw(); });
    on('#addTask', () => taskModal(null, today)); on('#addCopy', () => copyModal(null));
    on('#loadTpl', () => { M.S.cal[L.id] = M.templateTasks(L); M.persist(); M.toast('Playbook schedule loaded. Edit or delete anything that doesn\'t fit.'); M.renderLaunchCal(box, L); });
    box.querySelectorAll('[data-task]').forEach(b => b.onclick = e => { e.stopPropagation(); taskModal(tasks.find(t => t.id === b.dataset.task)); });
    box.querySelectorAll('[data-day]').forEach(d => d.onclick = e => { if (e.target === d || e.target.classList.contains('cal-n')) taskModal(null, d.dataset.day); });
    box.querySelectorAll('[data-more]').forEach(b => b.onclick = e => { e.stopPropagation(); v.view = 'list'; draw(); const r = box.querySelector('[data-date="' + b.dataset.more + '"]'); if (r) r.scrollIntoView({ block: 'center' }); });
    box.querySelectorAll('[data-done]').forEach(cb => cb.onchange = () => { const t = tasks.find(x => x.id === cb.dataset.done); t.done = cb.checked; M.persist(); draw(); });
    box.querySelectorAll('[data-kind]').forEach(b => b.onclick = () => { v.kind = v.kind === b.dataset.kind ? '' : b.dataset.kind; draw(); });
    box.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => copyModal(copy.find(x => x.id === b.dataset.copy)));
    box.querySelectorAll('[data-clip]').forEach(b => b.onclick = () => clip(copy.find(x => x.id === b.dataset.clip).body));
    M.currentExport = () => v.view === 'copy'
      ? { name: 'copy-' + L.id, rows: copy.map(x => ({ Type: x.kind, Title: x.title, 'For task': (tasks.find(t => t.id === x.taskId) || {}).title || '', Copy: x.body })) }
      : { name: 'calendar-' + L.id, rows: sorted.map(t => ({ Date: t.date, Time: t.time, Task: t.title, Type: t.kind, Owner: t.owner, Done: t.done ? 'Yes' : 'No', Notes: t.notes, Documents: (t.files || []).map(f => f.name).concat((t.links || []).map(l => l.url)).join('; '), Copy: copy.filter(x => x.taskId === t.id).map(x => x.title).join('; ') })) };
  };
  const att = t => (t.files || []).length + (t.links || []).length;
  const chip = t => { const nc = copy.filter(x => x.taskId === t.id).length; return '<button class="cal-chip" data-task="' + esc(t.id) + '" title="' + esc(t.title) + '" style="--c:' + KCOL[t.kind] + ';' + (t.done ? 'opacity:.5;text-decoration:line-through' : '') + '">' + (t.time ? '<span class="num">' + esc(t.time) + '</span> ' : '') + esc(t.title) + (att(t) ? ' 📎' : '') + (nc ? ' ✎' : '') + '</button>'; };
  const month = sorted => {
    const first = v.month + '-01'; const start = M.addDays(first, -((M.wday(first) + 6) % 7)); const by = {}; sorted.forEach(t => (by[t.date] = by[t.date] || []).push(t));
    let h = '<div class="legend">' + KINDS.map(k => '<span><i class="dot" style="background:' + KCOL[k] + '"></i>' + k + '</span>').join('') + '<span class="mut">📎 has documents · ✎ has copy · click an empty space on a day to add a task</span></div><div class="cal-month"><div class="cal-head">' + WD.map(d => '<div>' + d + '</div>').join('') + '</div><div class="cal-grid">';
    for (let i = 0; i < 42; i++) {
      const d = M.addDays(start, i); if (i >= 35 && d.slice(0, 7) !== v.month) break; const ls = by[d] || []; const out = d.slice(0, 7) !== v.month;
      const cart = d >= L.cartOpen && d <= L.cartClose;
      h += '<div class="cal-day' + (out ? ' out' : '') + (d === today ? ' today' : '') + (cart ? ' cart' : '') + '" data-day="' + d + '" title="' + (cart ? 'Cart open. ' : '') + 'Click an empty space to add a task on ' + M.fdate(d, true) + '"><span class="cal-n">' + Number(d.slice(8)) + (cart ? ' <span class="cart-tag">Cart</span>' : '') + '</span>' + ls.slice(0, 4).map(chip).join('') + (ls.length > 4 ? '<button class="cal-more" data-more="' + d + '">+' + (ls.length - 4) + ' more</button>' : '') + '</div>';
    }
    return h + '</div></div>';
  };
  const list = sorted => {
    if (!sorted.length) return '';
    const by = {}; sorted.forEach(t => (by[t.date] = by[t.date] || []).push(t));
    return '<div class="card" style="padding:0">' + Object.keys(by).map(d => '<div class="day-g" data-date="' + d + '"><div class="day-h' + (d === today ? ' today' : '') + '"><strong>' + ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][M.wday(d)] + ' ' + M.fdate(d, true) + '</strong>' + (d >= L.cartOpen && d <= L.cartClose ? '<span class="cart-tag">Cart open</span>' : '') + (d === today ? '<span class="badge live">Today</span>' : '') + '</div>' +
      by[d].map(t => { const nc = copy.filter(x => x.taskId === t.id).length; return '<div class="t-row' + (t.done ? ' done' : '') + '"><input type="checkbox" data-done="' + esc(t.id) + '"' + (t.done ? ' checked' : '') + ' aria-label="Mark ' + esc(t.title) + ' done"><span class="num small mut t-time">' + esc(t.time || '—') + '</span><i class="dot" style="background:' + KCOL[t.kind] + '"></i><button class="linkish t-title" data-task="' + esc(t.id) + '">' + esc(t.title) + '</button><span class="small mut">' + esc(t.owner || '') + '</span>' + (att(t) ? '<span class="badge">📎 ' + att(t) + '</span>' : '') + (nc ? '<span class="badge">✎ ' + nc + ' copy</span>' : '') + '</div>'; }).join('') + '</div>').join('') + '</div>';
  };
  const copyLib = () => {
    const shown = copy.filter(x => !v.kind || x.kind === v.kind);
    const kinds = M.COPY_KINDS.filter(k => copy.some(x => x.kind === k));
    return (copy.length ? '<div class="row">' + kinds.map(k => '<button class="chip' + (v.kind === k ? ' on' : '') + '" data-kind="' + esc(k) + '" aria-pressed="' + (v.kind === k) + '">' + esc(k) + ' · ' + copy.filter(x => x.kind === k).length + '</button>').join('') + '</div>' : '') +
      (shown.length ? '<div class="grid g2">' + shown.map(x => { const t = tasks.find(y => y.id === x.taskId); return '<div class="card copy-card"><div class="row"><span class="badge">' + esc(x.kind) + '</span>' + (t ? '<span class="small mut num">' + M.fdate(t.date) + (t.time ? ' ' + esc(t.time) : '') + ' · ' + esc(t.title) + '</span>' : '<span class="small mut">Not on the calendar</span>') + '</div><h3>' + esc(x.title) + '</h3><div class="copy-body">' + esc(x.body) + '</div><div class="row"><span class="small mut num">' + x.body.length + ' characters</span><span class="spacer"></span><button class="btn sm ghost" data-clip="' + esc(x.id) + '">Copy Text</button><button class="btn sm" data-copy="' + esc(x.id) + '">Edit</button></div></div>'; }).join('') + '</div>'
        : '<div class="empty">' + (copy.length ? 'No copy of this type.' : 'Keep every Instagram post, story, WhatsApp message, webinar script and email for this launch here, and link each one to the day it goes out.') + '</div>');
  };
  const clip = text => { try { navigator.clipboard.writeText(text).then(() => M.toast('Copied.'), () => M.toast('Copy isn\'t allowed here. Select the text instead.')); } catch (e) { M.toast('Copy isn\'t allowed here. Select the text instead.'); } };

  /* ---- task editor ---- */
  const taskModal = (t, day) => {
    const isNew = !t; const T = t ? JSON.parse(JSON.stringify(t)) : { id: M.uid('t'), title: '', date: day || today, time: '', kind: 'Task', owner: '', notes: '', files: [], links: [], done: false };
    T.files = T.files || []; T.links = T.links || [];
    const draw = () => {
      const linked = copy.filter(x => x.taskId === T.id);
      const o = M.modal('<div class="modal-h"><h2>' + (isNew ? 'Add Task' : 'Edit Task') + '</h2><button class="btn ghost icon-btn" data-close aria-label="Close">✕</button></div>' +
        '<label class="field">Task<input type="text" id="tkTitle" value="' + esc(T.title) + '" placeholder="e.g. Record the reveal voice note"></label>' +
        '<div class="grid g3f"><label class="field">Date<input type="date" id="tkDate" value="' + esc(T.date) + '"></label><label class="field">Time<input type="time" id="tkTime" value="' + esc(T.time) + '"></label><label class="field">Type<select id="tkKind">' + KINDS.map(k => '<option' + (T.kind === k ? ' selected' : '') + '>' + k + '</option>').join('') + '</select></label></div>' +
        '<label class="field">Owner<input type="text" id="tkOwner" value="' + esc(T.owner) + '" placeholder="Who does it: you, the creator, an editor…"></label>' +
        '<label class="field">Notes<textarea id="tkNotes" rows="3">' + esc(T.notes) + '</textarea></label>' +
        '<fieldset class="fs"><legend>Documents</legend>' +
          ((T.files.length || T.links.length) ? '<div class="docs">' + T.files.map((f, i) => '<div class="doc"><span>📄</span><span class="doc-n">' + esc(f.name) + '</span><span class="small mut">' + Math.max(1, Math.round(f.size / 1024)) + ' KB' + (f.data ? '' : ' · name only') + '</span>' + (f.data ? '<button class="btn sm ghost" data-dl="' + i + '">Download</button>' : '') + '<button class="btn sm ghost" data-rmf="' + i + '" aria-label="Remove ' + esc(f.name) + '">✕</button></div>').join('') +
            T.links.map((l, i) => '<div class="doc"><span>🔗</span><a class="doc-n" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label || l.url) + '</a><button class="btn sm ghost" data-rml="' + i + '" aria-label="Remove link">✕</button></div>').join('') + '</div>' : '<p class="small mut" style="margin:0 0 8px">Attach briefs, scripts, images or anything this task needs, or link a Google Doc or Drive folder.</p>') +
          '<div class="row"><label class="btn sm" style="cursor:pointer">Attach Files<input type="file" id="tkFile" multiple hidden></label><input type="text" id="tkLink" placeholder="https:// link to a doc or folder" style="flex:1 1 200px;min-height:32px"><button class="btn sm" id="tkAddLink">Add Link</button></div>' +
          '<p class="small mut" style="margin:6px 0 0">Files up to 1.5 MB are kept in this browser in the beta. Bigger files are listed by name, so link those instead.</p></fieldset>' +
        '<fieldset class="fs"><legend>Copy for This Task</legend>' + (linked.length ? linked.map(x => '<div class="doc"><span class="badge">' + esc(x.kind) + '</span><span class="doc-n">' + esc(x.title) + '</span><button class="btn sm ghost" data-ecopy="' + esc(x.id) + '">Open</button></div>').join('') : '<p class="small mut" style="margin:0 0 8px">Write the post, story, message or script that goes out with this task.</p>') +
          '<button class="btn sm" id="tkNewCopy" style="margin-top:6px">+ Write Copy for This Task</button></fieldset>' +
        '<label class="row small"><input type="checkbox" id="tkDone"' + (T.done ? ' checked' : '') + '> Done</label>' +
        '<div class="row">' + (isNew ? '' : '<button class="btn ghost" id="tkDel" style="color:var(--bad)">Delete</button>') + '<span class="spacer"></span><button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="tkSave">' + (isNew ? 'Add Task' : 'Save') + '</button></div>');
      const q = s => o.querySelector(s);
      const grab = () => { T.title = q('#tkTitle').value.trim(); T.date = q('#tkDate').value; T.time = q('#tkTime').value; T.kind = q('#tkKind').value; T.owner = q('#tkOwner').value.trim(); T.notes = q('#tkNotes').value; T.done = q('#tkDone').checked; };
      q('#tkFile').onchange = async e => {
        grab(); const files = [...e.target.files];
        for (const f of files) {
          if (f.size > MAX_FILE) { T.files.push({ name: f.name, size: f.size, type: f.type, data: '' }); M.toast(f.name + ' is over 1.5 MB, so only its name is kept. Link it instead.'); continue; }
          const data = await new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => res(''); r.readAsDataURL(f); });
          T.files.push({ name: f.name, size: f.size, type: f.type, data });
        }
        draw();
      };
      q('#tkAddLink').onclick = () => { grab(); const u = M.safeUrl(q('#tkLink').value); if (!u) { M.toast('Links need to start with https://'); return; } T.links.push({ url: u, label: u.replace(/^https:\/\//, '').slice(0, 60) }); draw(); };
      o.querySelectorAll('[data-rmf]').forEach(b => b.onclick = () => { grab(); T.files.splice(+b.dataset.rmf, 1); draw(); });
      o.querySelectorAll('[data-rml]').forEach(b => b.onclick = () => { grab(); T.links.splice(+b.dataset.rml, 1); draw(); });
      o.querySelectorAll('[data-dl]').forEach(b => b.onclick = async () => { const f = T.files[+b.dataset.dl]; try { const blob = await (await fetch(f.data)).blob(); M.saveFile(f.name, blob); } catch (e) { M.toast('Couldn\'t open that file.'); } });
      const save = () => { grab(); if (!T.title) { M.toast('Name the task first.'); return false; } if (!T.date) { M.toast('Pick a date.'); return false; } const i = tasks.findIndex(x => x.id === T.id); if (i > -1) tasks[i] = T; else tasks.push(T); M.persist(); return true; };
      o.querySelectorAll('[data-ecopy]').forEach(b => b.onclick = () => { if (!save()) return; copyModal(copy.find(x => x.id === b.dataset.ecopy)); });
      q('#tkNewCopy').onclick = () => { if (!save()) return; copyModal(null, T.id); };
      q('#tkSave').onclick = () => { if (!save()) return; M.closeModal(); M.toast(isNew ? 'Task added.' : 'Task saved.'); draw0(); };
      const del = q('#tkDel'); if (del) { let armed = false; del.onclick = () => { if (!armed) { armed = true; del.textContent = 'Click again to delete'; return; } const i = tasks.findIndex(x => x.id === T.id); if (i > -1) tasks.splice(i, 1); copy.forEach(x => { if (x.taskId === T.id) x.taskId = ''; }); M.persist(); M.closeModal(); draw0(); }; }
    };
    draw();
  };

  /* ---- copy editor ---- */
  const copyModal = (x, taskId) => {
    const isNew = !x; const C = x ? Object.assign({}, x) : { id: M.uid('c'), kind: 'Instagram Post', title: '', body: '', taskId: taskId || '' };
    const sorted = tasks.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const o = M.modal('<div class="modal-h"><h2>' + (isNew ? 'Add Copy' : 'Edit Copy') + '</h2><button class="btn ghost icon-btn" data-close aria-label="Close">✕</button></div>' +
      '<div class="grid g2f"><label class="field">Type<select id="cpKind">' + M.COPY_KINDS.map(k => '<option' + (C.kind === k ? ' selected' : '') + '>' + k + '</option>').join('') + '</select></label>' +
      '<label class="field">Goes Out With<select id="cpTask"><option value="">Not on the calendar</option>' + sorted.map(t => '<option value="' + esc(t.id) + '"' + (C.taskId === t.id ? ' selected' : '') + '>' + M.fdate(t.date) + (t.time ? ' ' + esc(t.time) : '') + ' · ' + esc(t.title.slice(0, 50)) + '</option>').join('') + '</select></label></div>' +
      '<label class="field">Title<input type="text" id="cpTitle" value="' + esc(C.title) + '" placeholder="e.g. Day 5 announcement story"></label>' +
      '<label class="field">Copy<textarea id="cpBody" rows="12" style="font-size:14px;line-height:1.55">' + esc(C.body) + '</textarea></label>' +
      '<div class="row"><span class="small mut num" id="cpCount"></span><span class="spacer"></span>' + (isNew ? '' : '<button class="btn ghost" id="cpDel" style="color:var(--bad)">Delete</button>') + '<button class="btn ghost" id="cpClip">Copy Text</button><button class="btn pri" id="cpSave">' + (isNew ? 'Save Copy' : 'Save') + '</button></div>');
    const q = s => o.querySelector(s);
    const count = () => { const n = q('#cpBody').value.length; const k = q('#cpKind').value; q('#cpCount').textContent = n + ' characters' + (k === 'Instagram Post' ? ' · Instagram allows 2,200' : ''); q('#cpCount').style.color = k === 'Instagram Post' && n > 2200 ? 'var(--bad)' : ''; };
    q('#cpBody').oninput = count; q('#cpKind').onchange = count; count();
    q('#cpClip').onclick = () => clip(q('#cpBody').value);
    q('#cpSave').onclick = () => {
      C.kind = q('#cpKind').value; C.taskId = q('#cpTask').value; C.title = q('#cpTitle').value.trim() || (C.kind + ' ' + (copy.length + 1)); C.body = q('#cpBody').value;
      if (!C.body.trim()) { M.toast('Add the copy itself first.'); return; }
      const i = copy.findIndex(y => y.id === C.id); if (i > -1) copy[i] = C; else copy.push(C); M.persist(); M.closeModal(); M.toast('Copy saved.'); draw0();
    };
    const del = q('#cpDel'); if (del) { let armed = false; del.onclick = () => { if (!armed) { armed = true; del.textContent = 'Click again to delete'; return; } const i = copy.findIndex(y => y.id === C.id); if (i > -1) copy.splice(i, 1); M.persist(); M.closeModal(); draw0(); }; }
  };
  const draw0 = () => draw();
  draw();
};
})(window.M);
