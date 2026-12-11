/* Launches: the list, adding a launch with its creator and Whop key, and each launch's
   Sales, Calendar (tasks, documents, copy) and Debrief tabs. */
(function (M) {
'use strict';
const esc = M.esc;
const pad = n => String(n).padStart(2, '0');
M.realToday = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
/* Sample launches live on the sample clock (M.TODAY); launches you add use today's real date. */
M.todayFor = L => L && L.user ? M.realToday() : M.TODAY;

/* Launches you add have status 'auto' until marked completed: worked out from the cart dates. */
const baseAll = M.allLaunches;
M.allLaunches = () => baseAll().map(L => {
  if (L.status !== 'auto') return L;
  const t = M.todayFor(L);
  return Object.assign({}, L, { status: t < L.cartOpen ? 'Planning' : t <= L.cartClose ? 'Live' : 'Completed' });
});
M.whopOf = L => M.S.whop[L.id] || (L.user ? null : { last4: 'demo', sample: true });
const uid = p => p + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
M.uid = uid;
const safeUrl = u => /^https:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
M.safeUrl = safeUrl;
M.persist = () => { if (!M.save()) M.toast('Saved for now, but this browser\'s storage is full, so it may not be here after a reload. Try smaller files.'); };

/* ================= launches list ================= */
M.LF = M.LF || { creator: '', type: '', status: '' };
M.views.launches = (c) => {
  M.setTitle('Launches');
  const f = M.LF;
  const render = () => {
    const Ls = M.allLaunches().filter(L => (!f.creator || L.creator === f.creator) && (!f.type || L.type === f.type) && (!f.status || L.status === f.status)).sort((a, b) => b.cartOpen.localeCompare(a.cartOpen));
    const fb = M.filterBar(f, render);
    c.innerHTML = '<div class="row"><p class="mut" style="margin:0">Open a launch to see its sales, calendar and debrief.</p><span class="spacer"></span><button class="btn pri" id="newL">+ Add Launch</button></div>' +
      fb.html + '<div class="grid g3">' + (Ls.length ? Ls.map(card).join('') : '<div class="empty">No launches match these filters.</div>') + '</div>';
    fb.bind(c);
    c.querySelector('#newL').onclick = () => M.launchForm();
    c.querySelectorAll('[data-go]').forEach(x => { x.onclick = () => M.go(x.dataset.go); x.onkeydown = e => { if (e.key === 'Enter') M.go(x.dataset.go); }; });
    M.currentExport = () => ({ name: 'monetise-launches', rows: Ls.map(L => { const d = M.metrics(L); return { Creator: M.creator(L.creator).name, Offer: L.offer, Type: M.typeName(L), Status: L.status, 'Cart open': L.cartOpen, 'Cart close': L.cartClose, Sales: d ? d.buyers : '', Revenue: d ? d.revenue : '', 'Your share': d ? d.share : '' }; }) });
  };
  const card = L => {
    const cr = M.creator(L.creator);
    return '<div class="card click l-card" data-go="launch-' + esc(L.id) + '" tabindex="0" role="link">' +
      '<div class="row" style="align-items:flex-start"><div style="flex:1;min-width:0"><h3 style="font-size:17px">' + esc(cr.name) + '</h3><div class="small mut" style="margin-top:4px">' + esc(L.offer) + '</div></div>' + M.badgeStatus(L.status) + '</div></div>';
  };
  render();
};

/* ================= add / edit a launch ================= */
const TZ = [['Europe/London|UK', 'UK'], ['America/New_York|ET', 'US Eastern'], ['America/Chicago|CT', 'US Central'], ['America/Los_Angeles|PT', 'US Pacific'], ['Africa/Johannesburg|SAST', 'South Africa'], ['Asia/Dubai|GST', 'UAE'], ['Australia/Sydney|AET', 'Australia (Sydney)']];
M.launchForm = (editId) => {
  const E = editId ? M.launch(editId) : null;
  const st = { creator: E ? E.creator : '', newCr: false, type: E ? E.type : '' };
  const draw = () => {
    const v = k => E ? E[k] : '';
    const crOpts = M.allCreators().map(cr => '<option value="' + esc(cr.id) + '"' + (st.creator === cr.id ? ' selected' : '') + '>' + esc(cr.name) + (cr.handle ? ' (' + esc(cr.handle) + ')' : '') + '</option>').join('');
    const typeBtn = (t, label, sub) => '<button type="button" class="card pick' + (st.type === t ? ' on' : '') + '" data-type="' + t + '"><strong>' + label + '</strong><span class="small mut">' + sub + '</span></button>';
    const w = E ? M.S.whop[E.id] : null;
    const o = M.modal('<div class="modal-h"><h2>' + (E ? 'Edit Launch' : 'Add a Launch') + '</h2><button class="btn ghost icon-btn" data-close aria-label="Close">✕</button></div>' +
      '<fieldset class="fs"><legend>Creator</legend>' +
        (st.newCr ? '<div class="grid g2f"><label class="field">Name<input type="text" id="crName" autocomplete="off"></label><label class="field">Instagram Handle<input type="text" id="crHandle" placeholder="@handle" autocomplete="off"></label>' +
          '<label class="field">Niche<input type="text" id="crNiche" autocomplete="off"></label><label class="field">Audience Time Zone<select id="crTz">' + TZ.map(t => '<option value="' + t[0] + '">' + t[1] + '</option>').join('') + '</select></label></div><button type="button" class="btn ghost sm" id="pickCr" style="align-self:flex-start;margin-top:8px">Choose an existing creator instead</button>'
        : '<div class="row"><select id="nlCr" aria-label="Creator" style="flex:1 1 240px"' + (E && !E.user ? ' disabled' : '') + '><option value="">Choose a creator…</option>' + crOpts + '</select>' + (E && !E.user ? '' : '<button type="button" class="btn sm" id="addCr">+ New Creator</button>') + '</div>') +
      '</fieldset>' +
      '<fieldset class="fs"><legend>Launch Type</legend><div class="grid g3f">' + typeBtn('pilot', 'Pilot', 'Stories → WhatsApp group → offer drop') + typeBtn('webinar', 'Webinar', 'Stories → group → live masterclass → pitch') + typeBtn('other', 'Other', 'Any other launch format') + '</div>' +
        (st.type === 'other' ? '<label class="field" style="margin-top:10px">Which launch?<input type="text" id="nlTypeLabel" placeholder="e.g. Challenge, Live Event, Evergreen VSL" value="' + esc(v('typeLabel') || '') + '"></label>' : '') + '</fieldset>' +
      '<fieldset class="fs"><legend>Offer and Dates</legend><div class="grid g2f">' +
        '<label class="field">Offer Name<input type="text" id="nlOffer" placeholder="What the creator is selling" value="' + esc(v('offer') || '') + '"></label>' +
        '<label class="field">Price (USD)<input type="number" id="nlPrice" min="0" value="' + esc(E ? E.price : 497) + '"></label>' +
        '<label class="field">Cart Opens<input type="date" id="nlOpen" value="' + esc(v('cartOpen') || '') + '"></label>' +
        '<label class="field">Cart Closes<input type="date" id="nlClose" value="' + esc(v('cartClose') || '') + '"></label>' +
        '<label class="field">Your Share (% of revenue)<input type="number" id="nlSplit" min="0" max="100" value="' + esc(E ? E.split : 30) + '"></label>' +
      '</div></fieldset>' +
      (E ? '' : '<fieldset class="fs"><legend>Whop API Key</legend><label class="field">Paste the creator\'s Whop API key to track sales<input type="password" id="nlKey" placeholder="Optional now, you can add it later" autocomplete="off"></label><p class="small mut" style="margin:6px 0 0">' + KEY_NOTE + '</p></fieldset>') +
      '<p class="small" id="nlErr" role="alert" style="color:var(--bad);margin:0"></p>' +
      '<div class="row">' + (E && E.user ? '<button class="btn ghost" id="nlDel" style="color:var(--bad)">Delete Launch</button>' : '') + (E && w ? '' : '') + '<span class="spacer"></span><button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="nlSave">' + (E ? 'Save Changes' : 'Add Launch') + '</button></div>');
    const q = s => o.querySelector(s);
    o.querySelectorAll('[data-type]').forEach(b => b.onclick = () => { keep(); st.type = b.dataset.type; draw(); });
    if (q('#addCr')) q('#addCr').onclick = () => { keep(); st.newCr = true; draw(); };
    if (q('#pickCr')) q('#pickCr').onclick = () => { keep(); st.newCr = false; draw(); };
    if (q('#nlCr')) q('#nlCr').onchange = e => { st.creator = e.target.value; };
    const openI = q('#nlOpen'); openI.onchange = () => { const cl = q('#nlClose'); if (openI.value && !cl.value) cl.value = M.addDays(openI.value, st.type === 'webinar' ? 6 : 3); };
    // keep typed values when the form redraws
    function keep() { ['#nlOffer', '#nlPrice', '#nlOpen', '#nlClose', '#nlSplit', '#nlKey', '#nlTypeLabel'].forEach(s => { const el = q(s); if (el) st[s] = el.value; }); }
    ['#nlOffer', '#nlPrice', '#nlOpen', '#nlClose', '#nlSplit', '#nlKey', '#nlTypeLabel'].forEach(s => { const el = q(s); if (el && st[s] != null) el.value = st[s]; });
    if (q('#nlDel')) { let armed = false; q('#nlDel').onclick = () => { if (!armed) { armed = true; q('#nlDel').textContent = 'Click again to delete'; return; } M.S.launches = M.S.launches.filter(x => x.id !== E.id); ['whop', 'cal', 'copy', 'db', 'edits', 'overrides'].forEach(k => delete M.S[k][E.id]); M.persist(); M.closeModal(); M.toast('Launch deleted.'); M.go('launches'); }; }
    q('#nlSave').onclick = () => {
      const val = s => (q(s) ? q(s).value : '').trim(); const err = q('#nlErr');
      let creator = st.creator;
      if (st.newCr) {
        const nm = val('#crName'); if (!nm) { err.textContent = 'Add the creator\'s name.'; return; }
        const [tz, tzShort] = val('#crTz').split('|'); creator = 'c' + Date.now().toString(36);
        M.S.creators.push({ id: creator, name: nm, handle: val('#crHandle'), niche: val('#crNiche'), followers: null, tz, tzShort });
      }
      if (!creator) { err.textContent = 'Choose a creator, or add a new one.'; return; }
      if (!st.type) { err.textContent = 'Choose the launch type.'; return; }
      if (st.type === 'other' && !val('#nlTypeLabel')) { err.textContent = 'Say which launch you\'re running.'; return; }
      if (!val('#nlOffer') || !val('#nlOpen') || !val('#nlClose')) { err.textContent = 'Add the offer name and both cart dates.'; return; }
      if (val('#nlClose') < val('#nlOpen')) { err.textContent = 'The cart has to close on or after the day it opens.'; return; }
      const data = { creator, type: st.type, typeLabel: st.type === 'other' ? val('#nlTypeLabel') : '', offer: val('#nlOffer'), price: Math.max(0, +val('#nlPrice') || 0), cartOpen: val('#nlOpen'), cartClose: val('#nlClose'), split: Math.min(100, Math.max(0, +val('#nlSplit') || 0)) };
      if (E) { M.editLaunch(E.id, data); M.persist(); M.closeModal(); M.toast('Launch updated.'); M.route(); return; }
      const id = 'N' + Date.now().toString(36);
      M.S.launches.push(Object.assign({ id, user: true, status: 'auto', target: [0, 0], openTime: st.type === 'webinar' ? '19:00' : '12:00', landingPage: false, manychat: false }, data));
      const key = val('#nlKey'); if (key) M.S.whop[id] = { key, last4: key.slice(-4), added: M.realToday() };
      M.persist(); M.closeModal(); M.toast(key ? 'Launch added and Whop key saved.' : 'Launch added. Add the Whop key when you have it.'); M.LTAB = 'sales'; M.go('launch-' + id);
    };
  };
  draw();
};
const KEY_NOTE = 'In Whop, open the dashboard\'s Developer page and create an Account API key with read-only access to payments. It\'s kept in this browser only. Live syncing from Whop switches on in the full build: pages hosted inside Claude can\'t call Whop directly, so this beta uses sample data or the numbers you enter.';

M.whopModal = L => {
  const w = M.S.whop[L.id];
  const o = M.modal('<div class="modal-h"><h2>Whop API Key</h2><button class="btn ghost icon-btn" data-close aria-label="Close">✕</button></div>' +
    '<p class="mut" style="margin:0">' + esc(M.creator(L.creator).name) + ' · ' + esc(L.offer) + '</p>' +
    (w ? '<div class="row"><span class="badge ok">● Connected</span><span class="small mut num">Key ending ' + esc(w.last4) + ' · added ' + M.fdate(w.added, true) + '</span></div>' : '') +
    '<label class="field">' + (w ? 'Replace the key' : 'Paste the Whop API key') + '<input type="password" id="wkKey" autocomplete="off" placeholder="apik_…"></label>' +
    '<p class="small mut" style="margin:0">' + KEY_NOTE + '</p>' +
    '<div class="row">' + (w ? '<button class="btn ghost" id="wkDel" style="color:var(--bad)">Remove Key</button>' : '') + '<span class="spacer"></span><button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="wkSave">Save Key</button></div>');
  o.querySelector('#wkSave').onclick = () => { const k = o.querySelector('#wkKey').value.trim(); if (k.length < 8) { M.toast('That key looks too short.'); return; } M.S.whop[L.id] = { key: k, last4: k.slice(-4), added: M.realToday() }; M.persist(); M.closeModal(); M.toast('Whop key saved.'); M.route(); };
  const del = o.querySelector('#wkDel'); if (del) del.onclick = () => { delete M.S.whop[L.id]; M.persist(); M.closeModal(); M.toast('Whop key removed.'); M.route(); };
};

/* Numbers typed in by hand, for launches without live Whop syncing. */
M.handNumbers = L => {
  const d = M.metrics(L); const m = d ? d.m : {};
  const o = M.modal('<div class="modal-h"><h2>Enter Sales Numbers</h2><button class="btn ghost icon-btn" data-close aria-label="Close">✕</button></div>' +
    '<p class="small mut" style="margin:0">Copy these from the Whop dashboard until live syncing is on. Everything on this launch updates from them.</p>' +
    '<div class="grid g3f"><label class="field">Sales<input type="number" min="0" id="hnS" value="' + (d ? d.buyers : '') + '"></label><label class="field">Abandoned Checkouts<input type="number" min="0" id="hnA" value="' + (d && d.abandoned != null ? d.abandoned : '') + '"></label><label class="field">Failed Payments<input type="number" min="0" id="hnF" value="' + (m.failed || '') + '"></label></div>' +
    '<div class="row"><span class="spacer"></span><button class="btn ghost" data-close>Cancel</button><button class="btn pri" id="hnSave">Save</button></div>');
  o.querySelector('#hnSave').onclick = () => {
    const n = s => Math.max(0, Math.round(+o.querySelector(s).value || 0)); const S = n('#hnS'), A = n('#hnA'), F = n('#hnF');
    const ov = {}; Object.keys(M.blankM(L.type).sales).forEach(k => ov['sales_' + k] = 0); ov.sales_whop = S; ov.failed = F; ov.checkoutVisitors = S + A + F;
    M.S.overrides[L.id] = ov; M.persist(); M.closeModal(); M.toast('Sales numbers saved.'); M.route();
  };
};

/* ================= one launch ================= */
M.LTAB = M.LTAB || 'sales';
M.views.launchSub = (c, id, sub) => { M.LTAB = sub === 'analytics' ? 'sales' : sub; M.views.launch(c, id); };
M.views.launch = (c, id) => {
  const L = M.launch(id); if (!L) { c.innerHTML = '<div class="empty">Launch not found. <a href="#launches">Back to launches</a></div>'; return; }
  const cr = M.creator(L.creator); const w = M.whopOf(L); const done = L.status === 'Completed'; const db = done ? M.debriefState(L) : null;
  if (M.LTAB === 'debrief' && !done) M.LTAB = 'sales';
  if (!['sales', 'calendar', 'debrief'].includes(M.LTAB)) M.LTAB = 'sales';
  M.setTitle(L.offer, cr.name + ' · cart ' + M.fdate(L.cartOpen) + ' → ' + M.fdate(L.cartClose, true));
  c.innerHTML = '<div class="row"><a class="btn ghost sm" href="#launches">← All Launches</a>' + M.badgeType(L.type, L.typeLabel) + M.badgeStatus(L.status) +
      (w && w.sample ? '' : '<button class="btn sm ' + (w ? 'ghost' : '') + '" id="whopBtn">' + (w ? 'Whop Key' : '+ Add Whop API Key') + '</button>') +
      '<span class="spacer"></span><button class="btn sm ghost" id="editL">Edit Launch</button>' +
      (L.status === 'Live' ? '<button class="btn sm" id="markDone">Mark as Completed</button>' : '') +
      (done ? '<button class="btn sm pri" id="runDb">' + (db && db.submitted ? 'Edit Debrief Answers' : 'Run Debrief') + '</button>' : '') + '</div>' +
    '<div class="tabs" role="tablist">' + [['sales', 'Sales'], ['calendar', 'Calendar']].concat(done ? [['debrief', 'Debrief']] : []).map(t => '<button role="tab" aria-selected="' + (M.LTAB === t[0]) + '" data-t="' + t[0] + '" class="' + (M.LTAB === t[0] ? 'on' : '') + '">' + t[1] + '</button>').join('') + '</div><div id="ltab" class="subbox"></div>';
  const wb = c.querySelector('#whopBtn'); if (wb) wb.onclick = () => M.whopModal(L);
  c.querySelector('#editL').onclick = () => M.launchForm(L.id);
  const md = c.querySelector('#markDone'); if (md) md.onclick = () => { M.editLaunch(L.id, { status: 'Completed' }); M.persist(); M.toast('Marked as completed. You can run the debrief now.'); M.route(); };
  const rd = c.querySelector('#runDb'); if (rd) rd.onclick = () => M.openDebrief(L.id);
  c.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { M.LTAB = b.dataset.t; c.querySelectorAll('[data-t]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); }); tab(); });
  const tab = () => { const box = c.querySelector('#ltab'); box.innerHTML = ''; M.currentExport = null; const L2 = M.launch(id); if (M.LTAB === 'sales') renderSales(box, L2); else if (M.LTAB === 'calendar') M.renderLaunchCal(box, L2); else M.renderDebriefTab(box, L2); };
  tab();
};

/* ---------------- Sales tab ---------------- */
const OUTCOMES = [['Purchased', 'Purchased', 'ok'], ['Abandoned checkout', 'Abandoned Checkout', 'warn'], ['Payment failed', 'Failed Payment', 'bad']];
M.SF = M.SF || {};
const renderSales = (box, L) => {
  const d = M.metrics(L); const w = M.whopOf(L);
  if (L.status === 'Planning' && !d) {
    box.innerHTML = '<div class="empty">The cart opens on ' + M.fdate(L.cartOpen, true) + '. Sales, buyers, abandoned checkouts and failed payments show here from then.' + (w ? '' : '<br><br><button class="btn pri" id="addKey">+ Add Whop API Key</button>') + '</div>';
    const b = box.querySelector('#addKey'); if (b) b.onclick = () => M.whopModal(L); return;
  }
  if (!d) {
    box.innerHTML = '<div class="empty">' + (w ? 'Whop key saved (ending ' + esc(w.last4) + '). Live syncing switches on in the full build, so this beta can\'t pull the sales yet.' : 'Add the creator\'s Whop API key to track sales for this launch.') + '<br><br><div class="row" style="justify-content:center">' + (w ? '' : '<button class="btn pri" id="addKey">+ Add Whop API Key</button>') + '<button class="btn" id="hand">Enter Numbers by Hand</button></div></div>';
    const b = box.querySelector('#addKey'); if (b) b.onclick = () => M.whopModal(L); box.querySelector('#hand').onclick = () => M.handNumbers(L); return;
  }
  const people = M.people(L); const f = M.SF[L.id] = M.SF[L.id] || { out: 'Purchased', q: '', page: 0 };
  const cnt = s => people.length ? people.filter(p => p.status === s).length : s === 'Purchased' ? d.buyers : s === 'Payment failed' ? (d.failed || 0) : (d.abandoned || 0);
  const lost = (cnt('Abandoned checkout') + cnt('Payment failed')) * L.price;
  const draw = () => {
    let rows = people.filter(p => p.status === f.out);
    if (f.q) { const q = f.q.toLowerCase(); rows = rows.filter(p => p.name.toLowerCase().includes(q) || p.email.includes(q)); }
    rows.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const per = 50, pages = Math.max(1, Math.ceil(rows.length / per)); if (f.page >= pages) f.page = 0; const pr = rows.slice(f.page * per, f.page * per + per);
    const isBuy = f.out === 'Purchased';
    box.innerHTML =
      '<div class="grid g3">' +
        hero('Sales', M.n(d.buyers), M.usd(L.price) + ' each' + (L.status === 'Live' ? ' · cart open until ' + M.fdate(L.cartClose) : '')) +
        hero('Revenue', M.usd(d.revenue), (d.refundAmt ? M.usd(d.refundAmt) + ' refunded · ' : '') + 'from Whop') +
        hero('Your Share', M.usd(d.share), L.split + '% of revenue') +
      '</div>' +
      (people.length ? '<div class="card"><div class="card-h"><h3>Sales by Day</h3><span class="small mut">Cart ' + M.fdate(L.cartOpen) + ' → ' + M.fdate(L.cartClose, true) + '</span></div><div class="fig" id="dayfig" style="min-height:220px"></div></div>' : '') +
      '<div class="card"><div class="card-h"><h3>People</h3><span class="small mut">' + (lost ? M.usd(lost) + ' still on the table from abandoned checkouts and failed payments' : '') + '</span></div>' +
        '<div class="grid g3" style="margin-bottom:12px">' + OUTCOMES.map(([s, label, cls]) => '<button class="kpi out-btn' + (f.out === s ? ' on' : '') + '" data-out="' + esc(s) + '" aria-pressed="' + (f.out === s) + '"><span class="lbl"><span class="dot ' + cls + '-bg"></span> ' + label + '</span><span class="v num">' + M.n(cnt(s)) + '</span><span class="d">' + (s === 'Purchased' ? M.usd(cnt(s) * L.price) + ' collected' : M.usd(cnt(s) * L.price) + ' not collected') + '</span></button>').join('') + '</div>' +
        (people.length ? '<div class="row" style="margin-bottom:10px"><input type="search" id="pq" placeholder="Search name or email" value="' + esc(f.q) + '" style="max-width:320px" aria-label="Search people">' +
          '<span class="spacer"></span>' + (!isBuy && rows.length ? '<button class="btn sm" id="copyEm">Copy ' + rows.length + ' Emails for Follow-Up</button>' : '') + '</div>' +
          (L.user ? '' : '<div class="sample" style="margin-bottom:8px"><i></i>Sample people, generated to match this launch\'s numbers. Phone numbers are masked.</div>') +
          '<div class="tbl-wrap"><table class="nowrap"><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th class="r">' + (isBuy ? 'Paid' : 'Value') + '</th><th>Date</th></tr></thead><tbody>' +
          pr.map(p => '<tr><td>' + esc(p.name) + '</td><td class="small">' + esc(p.email) + '</td><td class="small num">' + esc(p.phone) + '</td><td class="r num">' + M.usd(isBuy ? p.amount : L.price) + '</td><td class="num small">' + M.fdate(p.date, true) + '</td></tr>').join('') +
          (rows.length ? '' : '<tr><td colspan="5"><div class="empty">No one here.</div></td></tr>') + '</tbody></table></div>' +
          (pages > 1 ? '<div class="pager"><span>Page ' + (f.page + 1) + ' of ' + pages + '</span><button class="btn sm" id="pp"' + (f.page === 0 ? ' disabled' : '') + '>Previous</button><button class="btn sm" id="pn"' + (f.page >= pages - 1 ? ' disabled' : '') + '>Next</button></div>' : '')
        : '<div class="empty">Names and emails show here once Whop is syncing. For now these counts come from the numbers entered by hand. <button class="btn sm" id="hand" style="margin-left:6px">Update Numbers</button></div>') +
      '</div>';
    box.querySelectorAll('[data-out]').forEach(b => b.onclick = () => { f.out = b.dataset.out; f.page = 0; draw(); });
    const q = box.querySelector('#pq'); if (q) { let t; q.oninput = () => { clearTimeout(t); t = setTimeout(() => { f.q = q.value.trim(); f.page = 0; draw(); const n = box.querySelector('#pq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); }; }
    const ce = box.querySelector('#copyEm'); if (ce) ce.onclick = () => { try { navigator.clipboard.writeText(rows.map(p => p.email).join(', ')).then(() => M.toast('Emails copied.'), () => M.toast('Copy isn\'t allowed here. Use the CSV export instead.')); } catch (e) { M.toast('Copy isn\'t allowed here. Use the CSV export instead.'); } };
    const hb = box.querySelector('#hand'); if (hb) hb.onclick = () => M.handNumbers(L);
    const pp = box.querySelector('#pp'); if (pp) { pp.onclick = () => { f.page--; draw(); }; box.querySelector('#pn').onclick = () => { f.page++; draw(); }; }
    const fig = box.querySelector('#dayfig');
    if (fig) {
      const end = L.status === 'Live' ? M.todayFor(L) : L.cartClose; const by = {}; people.filter(p => p.status === 'Purchased').forEach(p => by[p.date] = (by[p.date] || 0) + 1);
      const data = []; for (let x = L.cartOpen; x <= end && data.length < 60; x = M.addDays(x, 1)) data.push({ x, y: by[x] || 0 });
      M.barChart(fig, data, { xfmt: x => M.fdate(x), yfmt: v => M.n(v) });
    }
    M.currentExport = () => ({ name: 'launch-' + L.id + '-' + f.out.toLowerCase().replace(/ /g, '-'), rows: rows.map(p => ({ Name: p.name, Email: p.email, Phone: p.phone, Outcome: p.status, Amount: isBuy ? p.amount : L.price, Date: p.date })) });
  };
  draw();
};
const hero = (l, v, s) => '<div class="hero" style="min-height:118px"><span class="lbl">' + esc(l) + '</span><div class="v num">' + v + '</div><div class="sub">' + esc(s) + '</div></div>';
M.heroCard = hero;
})(window.M);
