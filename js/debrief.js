/* Debrief: once a launch is completed, a questionnaire (each metric answer can be a number or a
   screenshot), then a report of what went well, what went wrong and what to improve. */
(function (M) {
'use strict';
const esc = M.esc;
const YN = ['Yes', 'No'];
/* kind: choice | stat | text. detailOn: the choice that opens a follow-up box. show(A, L): when to ask. pre(L, d, m): value we already know. */
const SECTIONS = [
  { id: 'launch', name: 'The Launch', qs: [
    { id: 'type', q: 'What launch did you run?', kind: 'choice', opts: ['Pilot', 'Webinar', 'Other'], other: 'Other', otherQ: 'Which launch?', pre: L => L.type === 'pilot' ? 'Pilot' : L.type === 'webinar' ? 'Webinar' : 'Other', preOther: L => L.typeLabel || '' },
    { id: 'target', q: 'What was the revenue target?', kind: 'stat', unit: 'USD', noShot: true, pre: L => L.target && L.target[0] ? L.target[0] : null }
  ] },
  { id: 'instagram', name: 'Creator\'s Instagram', qs: [
    { id: 'leadDays', q: 'How long in advance did you start posting on the creator\'s stories?', kind: 'stat', unit: 'days before cart open', pre: L => L.m && M.SCHEDULE[L.type] ? M.SCHEDULE[L.type].cartOpenDay - 1 : null },
    { id: 'storiesPlanned', q: 'How many stories were planned for the launch?', kind: 'stat', unit: 'stories', noShot: true, pre: L => M.SCHEDULE[L.type] && !L.user ? M.SCHEDULE[L.type].content.length : null },
    { id: 'storiesPosted', q: 'How many did the creator actually post?', kind: 'stat', unit: 'stories' },
    { id: 'storyViews', q: 'What were the average story views?', kind: 'stat', unit: 'views per story', pre: (L, d, m) => m.storyViews }
  ] },
  { id: 'group', name: 'WhatsApp Group', qs: [
    { id: 'waJoined', q: 'How many people joined the WhatsApp group?', kind: 'stat', unit: 'people', pre: (L, d, m) => m.joined },
    { id: 'waAtOpen', q: 'How many were in the group when the cart opened?', kind: 'stat', unit: 'people', pre: (L, d, m) => m.groupAtOpen }
  ] },
  { id: 'webinar', name: 'Webinar', show: A => val(A, 'type') === 'Webinar', qs: [
    { id: 'registrants', q: 'How many registered for the webinar?', kind: 'stat', unit: 'registrants', pre: (L, d, m) => m.registrants },
    { id: 'attended', q: 'How many attended live?', kind: 'stat', unit: 'people', pre: (L, d) => d && d.attendees },
    { id: 'atPitch', q: 'How many were still there at the pitch?', kind: 'stat', unit: 'people', pre: (L, d) => d && d.atPitch }
  ] },
  { id: 'sales', name: 'Sales', qs: [
    { id: 'checkout', q: 'How many people reached the checkout?', kind: 'stat', unit: 'people', whop: true, pre: (L, d, m) => m.checkoutVisitors || null },
    { id: 'sales', q: 'How many sales?', kind: 'stat', unit: 'sales', whop: true, pre: (L, d) => d ? d.buyers : null },
    { id: 'refunds', q: 'How many refunds?', kind: 'stat', unit: 'refunds', whop: true, pre: (L, d, m) => L.m ? m.refunds : null },
    { id: 'adSpend', q: 'How much was spent on ads? (0 if none)', kind: 'stat', unit: 'USD' }
  ] },
  { id: 'creator', name: 'The Creator', qs: [
    { id: 'creatorRel', q: 'How was working with the creator?', kind: 'choice', opts: ['Smooth', 'Some friction', 'Difficult'], detailOn: ['Some friction', 'Difficult'], detailQ: 'What happened? Stick to what they did or didn\'t do.' },
    { id: 'creatorResp', q: 'How quickly did the creator approve content and reply?', kind: 'choice', opts: ['Same day', 'Within 2 days', 'Slower than that'] }
  ] }
];
M.DEBRIEF_SECTIONS = SECTIONS;
/* One sample launch arrives already debriefed, so the report can be seen straight away. */
const SAMPLE_DB = { L1: { target: { v: 40000 }, leadDays: { v: 6 }, storiesPlanned: { v: 24 }, storiesPosted: { v: 19 }, adSpend: { v: 0 }, creatorRel: { v: 'Some friction', detail: 'She was travelling on Day 8 and two stories went out a day late.' }, creatorResp: { v: 'Within 2 days' } } };
const ALLQ = SECTIONS.flatMap(s => s.qs.map(q => Object.assign({ sec: s }, q)));
const val = (A, id) => A[id] && A[id].v != null && A[id].v !== '' ? A[id].v : null;
const num = (A, id) => { const v = val(A, id); return v == null || isNaN(+v) ? null : +v; };
const secShown = (s, A, L) => !s.show || s.show(A, L);
const qShown = (q, A, L) => secShown(q.sec || SECTIONS.find(s => s.qs.includes(q)), A, L) && (!q.show || q.show(A, L));
const answered = a => a && ((a.v != null && a.v !== '') || (a.shots && a.shots.length));

M.debriefState = L => {
  if (!M.S.db[L.id] && SAMPLE_DB[L.id]) { M.S.db[L.id] = { A: JSON.parse(JSON.stringify(SAMPLE_DB[L.id])), submitted: true, at: M.addDays(L.cartClose, 3) }; }
  const s = M.S.db[L.id] = M.S.db[L.id] || { A: {}, submitted: false };
  if (s.ver !== 2) { if (SAMPLE_DB[L.id]) Object.assign(s.A, JSON.parse(JSON.stringify(SAMPLE_DB[L.id]))); s.prefilled = false; s.ver = 2; }
  if (!s.prefilled) {
    const d = M.metrics(L); const m = d ? d.m : {};
    ALLQ.forEach(q => { if (q.pre && !answered(s.A[q.id])) { const v = q.pre(L, d, m); if (v != null && v !== '' && !(typeof v === 'number' && isNaN(v))) s.A[q.id] = { v, auto: true, other: q.preOther ? q.preOther(L) : '' }; } });
    s.prefilled = true;
  }
  return s;
};

/* Shrinks a screenshot so it fits in browser storage. */
const shrink = file => new Promise((res, rej) => {
  const url = URL.createObjectURL(file); const img = new Image();
  img.onload = () => { const s = Math.min(1, 1400 / img.width); const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.72)); };
  img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('not an image')); };
  img.src = url;
});

/* ---------------- questionnaire ---------------- */
M.openDebrief = (id, startSec) => {
  const L = M.launch(id); if (!L) return; const st = M.debriefState(L); const A = st.A;
  let si = startSec || 0;
  const visible = () => SECTIONS.filter(s => secShown(s, A, L));
  const draw = () => {
    const secs = visible(); if (si >= secs.length) si = secs.length - 1; const sec = secs[si];
    const qs = sec.qs.filter(q => !q.show || q.show(A, L));
    const total = ALLQ.filter(q => qShown(q, A, L)).length; const done = ALLQ.filter(q => qShown(q, A, L) && answered(A[q.id])).length;
    const o = M.modal('<div class="modal-h"><h2>Debrief · ' + esc(M.creator(L.creator).name) + ' · ' + esc(L.offer) + '</h2><span class="small mut num">' + done + ' of ' + total + ' answered</span><button class="btn ghost icon-btn" data-close aria-label="Close">✕</button></div>' +
      '<div class="db-wrap"><nav class="db-steps" aria-label="Debrief sections">' + secs.map((s, i) => { const sq = s.qs.filter(q => qShown(Object.assign({ sec: s }, q), A, L)); const n = sq.filter(q => answered(A[q.id])).length; return '<button data-sec="' + i + '" class="' + (i === si ? 'on' : '') + '"' + (i === si ? ' aria-current="step"' : '') + '><span>' + esc(s.name) + '</span><small class="num">' + n + '/' + sq.length + '</small></button>'; }).join('') + '</nav>' +
      '<div class="db-qs"><p class="small mut" style="margin:0">Type each number or upload a screenshot of it. Numbers we already have are filled in.</p>' +
        qs.map(q => qHtml(q, A[q.id] || {})).join('') + '</div></div>' +
      '<div class="row"><button class="btn ghost" id="dbBack"' + (si === 0 ? ' disabled' : '') + '>Back</button><span class="small mut">Your answers save as you go.</span><span class="spacer"></span>' +
        (si < secs.length - 1 ? '<button class="btn pri" id="dbNext">Next: ' + esc(secs[si + 1].name) + '</button>' : '<button class="btn pri" id="dbFinish">Finish Debrief</button>') + '</div>', 'wide db-modal');
    bind(o, qs, sec);
  };
  const qHtml = (q, a) => {
    let h = '<div class="db-q" data-q="' + q.id + '"><div class="db-ql">' + esc(q.q) + (a.auto ? ' <span class="badge ' + (q.whop ? 'ok' : '') + '">' + (q.whop ? 'From Whop' : 'Filled in from the launch') + '</span>' : '') + '</div>';
    if (q.kind === 'choice') {
      h += '<div class="row" role="radiogroup" aria-label="' + esc(q.q) + '">' + q.opts.map(op => '<button type="button" role="radio" aria-checked="' + (a.v === op) + '" class="chip' + (a.v === op ? ' on' : '') + '" data-pick="' + esc(op) + '">' + esc(op) + '</button>').join('') + '</div>';
      if (q.other && a.v === q.other) h += '<label class="field">' + esc(q.otherQ) + '<input type="text" data-other value="' + esc(a.other || '') + '"></label>';
      const dOn = [].concat(q.detailOn || []); if (dOn.includes(a.v)) h += '<label class="field">' + esc(q.detailQ) + '<textarea data-detail rows="2">' + esc(a.detail || '') + '</textarea></label>';
    } else if (q.kind === 'stat') {
      h += '<div class="row"><input type="number" min="0" step="any" data-num value="' + esc(a.v == null ? '' : a.v) + '" placeholder="Type the number" style="max-width:200px" aria-label="' + esc(q.q) + '"><span class="small mut" data-raw>' + esc(q.unit || '') + '</span>' +
        (q.noShot ? '' : '<span class="small mut" data-raw>or</span><label class="btn sm" style="cursor:pointer">📷 Upload Screenshot<input type="file" accept="image/*" data-shot multiple hidden></label>') + '</div>';
      if (a.shots && a.shots.length) h += '<div class="shots">' + a.shots.map((s, i) => '<div class="shot"><img src="' + s + '" alt="Screenshot ' + (i + 1) + ' for: ' + esc(q.q) + '"><button class="btn sm ghost icon-btn" data-rmshot="' + i + '" aria-label="Remove screenshot">✕</button></div>').join('') + (a.v == null || a.v === '' ? '<span class="small mut">Screenshot only. Type the number too if you can, so the report can score it.</span>' : '') + '</div>';
    } else h += '<textarea data-text rows="3">' + esc(a.v || '') + '</textarea>';
    return h + '</div>';
  };
  const bind = (o, qs, sec) => {
    const set = (id, patch) => { A[id] = Object.assign({}, A[id] || {}, patch); delete A[id].auto; M.persist(); };
    o.querySelectorAll('[data-q]').forEach(box => {
      const id = box.dataset.q;
      box.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { set(id, { v: b.dataset.pick }); keepScroll(draw); });
      const oth = box.querySelector('[data-other]'); if (oth) oth.oninput = () => set(id, { other: oth.value });
      const det = box.querySelector('[data-detail]'); if (det) det.oninput = () => set(id, { detail: det.value });
      const n = box.querySelector('[data-num]'); if (n) n.oninput = () => set(id, { v: n.value === '' ? null : +n.value });
      const t = box.querySelector('[data-text]'); if (t) t.oninput = () => set(id, { v: t.value });
      const sh = box.querySelector('[data-shot]'); if (sh) sh.onchange = async () => {
        const shots = (A[id] && A[id].shots || []).slice();
        for (const f of [...sh.files].slice(0, 3)) { try { shots.push(await shrink(f)); } catch (e) { M.toast(f.name + ' isn\'t an image.'); } }
        set(id, { shots: shots.slice(-3) }); keepScroll(draw);
      };
      box.querySelectorAll('[data-rmshot]').forEach(b => b.onclick = () => { const shots = (A[id].shots || []).slice(); shots.splice(+b.dataset.rmshot, 1); set(id, { shots }); keepScroll(draw); });
    });
    o.querySelectorAll('[data-sec]').forEach(b => b.onclick = () => { si = +b.dataset.sec; draw(); });
    o.querySelector('#dbBack').onclick = () => { si--; draw(); };
    const nx = o.querySelector('#dbNext'); if (nx) nx.onclick = () => { si++; draw(); };
    const fin = o.querySelector('#dbFinish'); if (fin) fin.onclick = () => { st.submitted = true; st.at = M.realToday(); M.persist(); M.closeModal(); M.toast('Debrief done. Here\'s the report.'); M.LTAB = 'debrief'; M.route(); };
  };
  const keepScroll = fn => { const el = document.querySelector('.db-qs'); const y = el ? el.scrollTop : 0; fn(); const n = document.querySelector('.db-qs'); if (n) n.scrollTop = y; };
  draw();
};

/* ---------------- the report ---------------- */
M.debriefReport = L => {
  const st = M.debriefState(L); const A = st.A; const d = M.metrics(L);
  const well = [], wrong = [], improve = [], nums = [];
  const W = val(A, 'type') === 'Webinar';
  const typeName = val(A, 'type') === 'Other' ? (A.type.other || 'Other') : (val(A, 'type') || M.typeName(L));
  const sales = num(A, 'sales') != null ? num(A, 'sales') : d ? d.buyers : null;
  const revenue = d && d.buyers === sales ? d.revenue : sales != null ? sales * L.price : null;
  const pct = (a, b) => a != null && b ? a / b * 100 : null;
  const add = (label, value, note, good) => nums.push({ label, value, note, good });
  if (revenue != null) add('Revenue', M.usd(revenue), sales + ' sales at ' + M.usd(L.price), null);
  const target = num(A, 'target');
  if (revenue != null && target) {
    const p = pct(revenue, target); add('Revenue vs Target', M.pct(p, 0), M.usd(revenue) + ' of ' + M.usd(target), p >= 100);
    if (p >= 100) well.push('Hit the revenue target: ' + M.usd(revenue) + ' against ' + M.usd(target) + '.');
    else wrong.push('Revenue landed at ' + M.pct(p, 0) + ' of the ' + M.usd(target) + ' target.');
  }
  // Instagram: did the creator start early enough and post what was agreed
  const lead = num(A, 'leadDays'); const rec = M.SCHEDULE[L.type] ? M.SCHEDULE[L.type].cartOpenDay - 1 : null;
  if (lead != null && rec) {
    add('Story Build-Up', lead + ' days', 'The ' + typeName + ' playbook runs ' + rec + ' days', lead >= rec);
    if (lead >= rec) well.push('Stories started ' + lead + ' days before cart open, in line with the playbook.');
    else { wrong.push('Stories started only ' + lead + ' days before cart open. The playbook runs ' + rec + '.'); improve.push('Start the build-up stories at least ' + rec + ' days before cart open.'); }
  }
  const planned = num(A, 'storiesPlanned'), posted = num(A, 'storiesPosted');
  if (posted != null && planned) {
    const r = pct(posted, planned); add('Stories Posted vs Planned', M.pct(r, 0), M.n(posted) + ' of ' + M.n(planned), r >= 90);
    if (r >= 90) well.push('The creator posted ' + M.n(posted) + ' of ' + M.n(planned) + ' planned stories.');
    else { wrong.push('The creator posted ' + M.n(posted) + ' of ' + M.n(planned) + ' planned stories (' + M.pct(100 - r, 0) + ' missed).'); improve.push('Lock every story with a posting time in the calendar and get it signed off at the content checkpoint, so missed posts show up the same day.'); }
  }
  const joined = num(A, 'waJoined'), atOpen = num(A, 'waAtOpen'), views = num(A, 'storyViews');
  if (joined != null && views) add('Story Viewers Who Joined the Group', M.pct(pct(joined, views)), M.n(joined) + ' joined from about ' + M.n(views) + ' views per story', null);
  if (joined && atOpen != null) {
    const r = pct(atOpen, joined); add('Group Kept Until Cart Open', M.pct(r), M.n(atOpen) + ' of ' + M.n(joined), r >= 85);
    if (r >= 85) well.push(M.pct(r, 0) + ' of the group was still there when the cart opened.');
    else if (r < 70) { wrong.push('The group lost ' + M.pct(100 - r, 0) + ' of its members before the cart opened.'); improve.push('Post in the group every day before the offer drops so it doesn\'t go cold.'); }
  }
  if (W) {
    const reg = num(A, 'registrants'), att = num(A, 'attended'), pitch = num(A, 'atPitch');
    const show = pct(att, reg); if (show != null) { const g = show >= M.BENCH.showRate.std; add('Show-Up Rate', M.pct(show), 'Standard is ' + M.BENCH.showRate.std + '%', g); if (g) well.push(M.pct(show, 0) + ' of registrants showed up live.'); else { wrong.push('Only ' + M.pct(show, 0) + ' of registrants showed up live.'); improve.push('Send the joining link an hour before, plus a reminder from the creator\'s own name.'); } }
    const ret = pct(pitch, att); if (ret != null) { const g = ret >= M.BENCH.retention.target; add('Still There at the Pitch', M.pct(ret), 'Target ' + M.BENCH.retention.target + '%', g); if (!g) { wrong.push(M.pct(100 - ret, 0) + ' of live viewers left before the pitch.'); improve.push('Get to the offer sooner in the webinar.'); } }
  }
  if (sales != null && atOpen) {
    const conv = pct(sales, atOpen);
    const others = M.allLaunches().filter(x => x.id !== L.id && x.status === 'Completed').map(x => M.metrics(x)).filter(x => x && x.conversion != null).map(x => x.conversion);
    const avg = others.length ? others.reduce((a, b) => a + b, 0) / others.length : null;
    add('Group to Buyer', M.pct(conv), avg != null ? 'Your other launches average ' + M.pct(avg) : 'Buyers ÷ group at cart open', avg != null ? conv >= avg : null);
    if (avg != null) (conv >= avg ? well : wrong).push(M.pct(conv) + ' of the group bought, ' + (conv >= avg ? 'above' : 'below') + ' your ' + M.pct(avg) + ' average.');
  }
  const co = num(A, 'checkout');
  if (co && sales != null) {
    const r = pct(sales, co); const g = r >= M.BENCH.checkoutDone.std; add('Checkout Completed', M.pct(r), 'Standard is ' + M.BENCH.checkoutDone.std + '%', g);
    if (!g) { wrong.push('Only ' + M.pct(r, 0) + ' of people who reached checkout paid.'); improve.push('Do a test purchase before opening, and DM everyone who abandoned checkout within a day.'); }
  }
  if (d && d.failed) { wrong.push(M.n(d.failed) + ' payments failed, worth ' + M.usd(d.failed * L.price) + '.'); improve.push('Send everyone with a failed payment a card-update link within 24 hours.'); }
  const ref = num(A, 'refunds'); if (ref != null && sales) { const r = pct(ref, sales); add('Refund Rate', M.pct(r), M.n(ref) + ' refunds', r <= 5); if (r > 5) wrong.push('Refunds ran at ' + M.pct(r) + ' of sales.'); }
  const spend = num(A, 'adSpend');
  if (spend && revenue != null) { const roas = revenue / spend; add('Revenue per $1 of Ads', '$' + roas.toFixed(2), M.usd(spend) + ' spent', roas >= 3); if (roas < 1.5) wrong.push('Ads returned $' + roas.toFixed(2) + ' per $1 spent.'); else if (roas >= 3) well.push('Ads returned $' + roas.toFixed(2) + ' per $1 spent.'); }
  // the creator relationship
  const rel = val(A, 'creatorRel');
  if (rel === 'Smooth') well.push('Working with the creator was smooth.');
  else if (rel) { wrong.push('Working with the creator: ' + rel.toLowerCase() + (A.creatorRel.detail ? '. ' + A.creatorRel.detail.trim() : '.')); improve.push('Write content deadlines and reply times into Schedule A before kickoff.'); }
  if (val(A, 'creatorResp') === 'Slower than that') { wrong.push('Creator approvals and replies took more than 2 days.'); improve.push('Send the whole week\'s content for approval in one batch at the checkpoint call.'); }
  else if (val(A, 'creatorResp') === 'Same day') well.push('The creator approved content and replied the same day.');
  const shots = ALLQ.filter(q => A[q.id] && A[q.id].shots && A[q.id].shots.length && (A[q.id].v == null || A[q.id].v === ''));
  return { well, wrong, improve: [...new Set(improve)], nums, own: {}, shotOnly: shots.map(q => q.q), A };
};

/* ---------------- Debrief tab ---------------- */
M.renderDebriefTab = (box, L) => {
  const st = M.debriefState(L); const A = st.A;
  const nAns = ALLQ.filter(q => answered(A[q.id]) && !A[q.id].auto).length;
  if (!st.submitted) {
    box.innerHTML = '<div class="card db-start"><h3>Run the Debrief</h3><p class="mut">About ' + ALLQ.filter(q => qShown(q, A, L)).length + ' questions, mostly numbers. Type each one or upload a screenshot of it.</p>' +
      '<div class="row"><button class="btn pri" id="go">' + (nAns ? 'Continue the Debrief' : 'Start the Debrief') + '</button>' + (nAns ? '<span class="small mut">' + nAns + ' answered so far</span>' : '') + '</div></div>';
    box.querySelector('#go').onclick = () => M.openDebrief(L.id); return;
  }
  const R = M.debriefReport(L);
  const li = (arr, empty) => arr.length ? '<ul class="db-list">' + arr.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '<p class="small mut">' + empty + '</p>';
  const allShots = ALLQ.filter(q => A[q.id] && A[q.id].shots && A[q.id].shots.length);
  box.innerHTML =
    '<div class="row"><span class="small mut">Debrief completed ' + M.fdate(st.at, true) + '</span><span class="spacer"></span>' + (M.sample ? '<button class="btn sm pri" id="ai">' + (st.ai ? 'Ask Claude Again' : 'Get Claude\'s Read') + '</button>' : '') + '</div>' +
    '<div class="grid g3">' +
      '<div class="card db-col ok-col"><h3>What Went Well</h3>' + li(R.well, 'Nothing stood out from the numbers given.') + (R.own.well ? '<p class="db-own"><b>In your words:</b> ' + esc(R.own.well) + '</p>' : '') + '</div>' +
      '<div class="card db-col bad-col"><h3>What Went Wrong</h3>' + li(R.wrong, 'Nothing flagged from the numbers given.') + (R.own.wrong ? '<p class="db-own"><b>In your words:</b> ' + esc(R.own.wrong) + '</p>' : '') + '</div>' +
      '<div class="card db-col imp-col"><h3>Improve Next Time</h3>' + li(R.improve, 'Answer more of the questionnaire to get specific changes.') + (R.own.differently ? '<p class="db-own"><b>In your words:</b> ' + esc(R.own.differently) + '</p>' : '') + '</div>' +
    '</div>' +
    (st.ai ? '<div class="card"><div class="card-h"><h3>Claude\'s Read</h3><span class="small mut">Written ' + M.fdate(st.ai.at, true) + ' from your answers' + (allShots.length ? ' and screenshots' : '') + '</span></div><div class="ai-read">' + esc(st.ai.text) + '</div></div>' : '') +
    (R.shotOnly.length ? '<div class="sample"><i></i>' + R.shotOnly.length + ' answer' + (R.shotOnly.length === 1 ? ' is' : 's are') + ' a screenshot with no number, so ' + (R.shotOnly.length === 1 ? 'it isn\'t' : 'they aren\'t') + ' scored above. ' + (M.sample ? 'Claude\'s read looks at the screenshots.' : 'Type the numbers in to score them.') + '</div>' : '') +
    '<div class="card"><div class="card-h"><h3>Key Numbers</h3><span class="small mut">Green meets the benchmark, red is below it</span></div>' + (R.nums.length ? '<div class="tbl-wrap"><table><thead><tr><th>Metric</th><th class="r">This Launch</th><th>Compared With</th></tr></thead><tbody>' + R.nums.map(n => '<tr><td>' + esc(n.label) + '</td><td class="r num ' + (n.good === true ? 'c-good' : n.good === false ? 'c-bad' : '') + '">' + esc(n.value) + '</td><td class="small mut">' + esc(n.note) + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="empty">Add numbers in the questionnaire to see them scored.</div>') + '</div>' +
    (allShots.length ? '<div class="card"><div class="card-h"><h3>Screenshots</h3></div><div class="shots big">' + allShots.flatMap(q => A[q.id].shots.map((s, i) => '<figure class="shot"><img src="' + s + '" alt="Screenshot for: ' + esc(q.q) + '" data-zoom="' + q.id + ':' + i + '"><figcaption class="small mut">' + esc(q.q) + '</figcaption></figure>')).join('') + '</div></div>' : '') +
    '<details class="card"><summary><strong>All Answers</strong></summary><div class="kv" style="margin-top:12px">' + ALLQ.filter(q => qShown(q, A, L)).map(q => { const a = A[q.id] || {}; let v = a.v == null || a.v === '' ? '—' : String(a.v) + (q.unit && q.kind === 'stat' ? ' ' + q.unit : ''); if (a.other) v += ' (' + a.other + ')'; if (a.detail) v += '. ' + a.detail; if (a.shots && a.shots.length) v += ' · ' + a.shots.length + ' screenshot' + (a.shots.length > 1 ? 's' : ''); return '<dt>' + esc(q.q) + '</dt><dd>' + esc(v) + '</dd>'; }).join('') + '</div></details>';
  const ai = box.querySelector('#ai'); if (ai) ai.onclick = () => askClaude(L, ai, box);
  box.querySelectorAll('[data-zoom]').forEach(img => img.onclick = () => M.modal('<div class="modal-h"><h2>Screenshot</h2><button class="btn ghost icon-btn" data-close aria-label="Close">✕</button></div><img src="' + img.src + '" alt="' + esc(img.alt) + '" style="width:100%;border-radius:10px">', 'wide'));
  M.currentExport = () => ({ name: 'debrief-' + L.id, rows: [].concat(R.well.map(x => ({ Section: 'Went well', Point: x })), R.wrong.map(x => ({ Section: 'Went wrong', Point: x })), R.improve.map(x => ({ Section: 'Improve', Point: x })), R.nums.map(n => ({ Section: 'Number: ' + n.label, Point: n.value + ' (' + n.note + ')' })), ALLQ.filter(q => qShown(q, A, L) && answered(A[q.id])).map(q => ({ Section: 'Answer', Point: q.q + ' ' + (A[q.id].v == null ? '(screenshot)' : A[q.id].v) + (A[q.id].detail ? '. ' + A[q.id].detail : '') }))) });
};

/* Claude's written read of the debrief, using the page's sample capability (screenshots included). */
M.sample = null;
if (window.claude && window.claude.use) window.claude.use('sample').then(s => { M.sample = s; if (location.hash.includes('launch-') && M.LTAB === 'debrief') M.route(); }).catch(() => {});
const askClaude = async (L, btn, box) => {
  const st = M.debriefState(L); const A = st.A; const R = M.debriefReport(L); const d = M.metrics(L);
  btn.disabled = true; btn.textContent = 'Claude is reading…';
  const lines = ALLQ.filter(q => qShown(q, A, L) && answered(A[q.id])).map(q => { const a = A[q.id]; return '- ' + q.q + ' ' + (a.v == null || a.v === '' ? '(see screenshot)' : a.v + (q.kind === 'stat' && q.unit ? ' ' + q.unit : '')) + (a.other ? ' (' + a.other + ')' : '') + (a.detail ? '. Detail: ' + a.detail : ''); });
  const imgs = []; const caps = [];
  let canImg = false; try { canImg = !!(await M.sample.limits()).images; } catch (e) { canImg = false; }
  if (canImg) ALLQ.forEach(q => (A[q.id] && A[q.id].shots || []).forEach(s => { if (imgs.length < 8) { imgs.push(s); caps.push('Image ' + imgs.length + ': screenshot for "' + q.q + '"'); } }));
  const blobs = canImg ? await Promise.all(imgs.map(async s => (await fetch(s)).blob())) : [];
  const prompt = 'You are reviewing a creator product launch for a growth operator who runs launches with Instagram creators (stories, a WhatsApp group, sometimes a live webinar, sales through Whop).\n\n' +
    'Launch: ' + M.creator(L.creator).name + ', offer "' + L.offer + '" at ' + M.usd(L.price) + ', ' + M.typeName(L) + ' launch, cart ' + L.cartOpen + ' to ' + L.cartClose + '. Operator share ' + L.split + '%.\n' +
    (d ? 'Whop data: ' + d.buyers + ' sales, revenue ' + M.usd(d.revenue) + ', failed payments ' + (d.failed || 0) + ', abandoned checkouts ' + (d.abandoned == null ? 'unknown' : d.abandoned) + ', refunds ' + (d.m.refunds || 0) + '.\n' : '') +
    '\nQuestionnaire answers:\n' + lines.join('\n') + '\n\nScored numbers:\n' + R.nums.map(n => '- ' + n.label + ': ' + n.value + ' (' + n.note + ')').join('\n') +
    (caps.length ? '\n\nScreenshots attached:\n' + caps.join('\n') + '\nRead the numbers in them and use them where no number was typed.' : '') +
    '\n\nWrite the debrief in three short sections with these exact headings on their own lines: What went well / What went wrong / What to change next time. Under each, 3 to 5 plain sentences or short lines starting with "- ". Be specific to these numbers and answers, name the single biggest leak in the funnel, and make each change something the operator can actually do before the next launch. Plain text only, no markdown symbols other than "- ", no em dashes, no preamble.';
  try {
    const r = await M.sample(prompt, Object.assign({ modelTier: 'default' }, blobs.length ? { images: blobs } : {}));
    st.ai = { text: (r.text || '').replace(/—/g, ', ').trim(), at: M.realToday() }; M.persist(); M.renderDebriefTab(box, L);
  } catch (e) {
    btn.disabled = false; btn.textContent = 'Get Claude\'s Read';
    M.toast(e && e.code === 'rate_limited' ? 'Claude is busy. Try again in a minute.' : e && e.code === 'not_granted' ? 'Claude isn\'t allowed on this page.' : 'Couldn\'t get Claude\'s read this time.');
    if (e && e.code === 'not_granted') { M.sample = null; btn.remove(); }
  }
};
})(window.M);
