/* Swipe Files and Launch Resources, plus the in-app viewer (click = view, Download, Open in new tab). */
(function (M) {
'use strict';
const esc = M.esc;
const PAGEDIR = { offer: 'offer', pilot: 'pilot', webinar: 'webinar', metrics: 'metrics', agreement: 'agreement', schedule: 'schedule' };
M.pageSrc = (r, i) => 'pages/' + PAGEDIR[r.id] + '/p-' + (r.pages >= 10 ? String(i).padStart(2, '0') : i) + '.jpg';
const fileName = r => r.file ? r.file.split('/').pop() : r.title.replace(/[^\w ]+/g, '').trim().replace(/\s+/g, '-') + '.md';
const ICON = { pdf: 'PDF', docx: 'DOCX', notion: 'Notion', miro: 'Miro' };

/* ---------- viewer ---------- */
M.openResource = (id, page) => {
  const r = M.RESOURCES.find(x => x.id === id); if (!r) return;
  let body;
  if (r.kind === 'notion') body = notionBody(r);
  else { const pages = []; for (let i = 1; i <= r.pages; i++) pages.push('<figure class="pg" id="pg' + i + '"><img src="' + M.pageSrc(r, i) + '" alt="' + esc(r.title) + ', page ' + i + '" loading="' + (i <= 2 || i === page ? 'eager' : 'lazy') + '"><figcaption class="small mut">Page ' + i + ' of ' + r.pages + '</figcaption></figure>'); body = (r.kind === 'docx' ? '<p class="small mut" style="margin:0 0 10px">Preview of the Word document. Download it to fill in the editable .docx for each creator.</p>' : '') + pages.join(''); }
  const o = M.modal('<div class="modal-h"><div style="margin-right:auto"><h2>' + esc(r.title) + '</h2><span class="small mut">' + ICON[r.kind] + (r.pages ? ' · ' + r.pages + ' pages' : '') + (r.size ? ' · ' + r.size : '') + '</span></div>' +
    (r.pages ? '<select id="vpg" aria-label="Go to page" style="width:auto">' + Array.from({ length: r.pages }, (_, i) => '<option value="' + (i + 1) + '"' + (page === i + 1 ? ' selected' : '') + '>Page ' + (i + 1) + '</option>').join('') + '</select>' : '') +
    actions(r) + '<button class="btn ghost icon-btn" data-close aria-label="Close">✕</button></div><div class="viewer" id="vbody">' + body + '</div>', 'wide');
  bindActions(o, r);
  const vb = o.querySelector('#vbody'); const sel = o.querySelector('#vpg');
  const goPage = n => { const el = o.querySelector('#pg' + n); if (el) vb.scrollTop = el.offsetTop - vb.offsetTop - 8; };
  if (sel) sel.onchange = () => goPage(+sel.value);
  if (page) { const img = o.querySelector('#pg' + page + ' img'); const go = () => goPage(page); if (img && !img.complete) img.addEventListener('load', go, { once: true }); setTimeout(go, 60); setTimeout(go, 500); }
};
const actions = r => {
  const nt = r.kind === 'notion' ? r.url : r.kind === 'miro' ? r.url : 'viewer.html#' + r.id;
  return ((r.kind === 'pdf' || r.kind === 'docx') && r.file ? '<button class="btn sm" data-dl="' + esc(r.id) + '">↓ Download</button>' : '') +
    (nt ? '<a class="btn sm" href="' + esc(nt) + '" target="_blank" rel="noopener" data-nt>Open in new tab ↗</a>' : '<button class="btn sm" disabled title="Board link not added yet">Open in new tab ↗</button>');
};
const bindActions = (root, r) => {
  root.querySelectorAll('[data-dl]').forEach(b => b.onclick = e => { e.stopPropagation(); download(r); });
  root.querySelectorAll('[data-nt]').forEach(a => a.onclick = e => e.stopPropagation());
};
function download(r) {
  if (r.kind === 'notion') return M.saveFile(fileName(r), notionMarkdown(r));
  if (r.kind === 'docx') return downloadDocx(r);
  if (r.file) return M.downloadUrl(r.file, fileName(r));
}
/* Word files are stored base64 in one JSON file (the host serves no .docx) and rebuilt for download. */
async function downloadDocx(r) {
  try { const all = await (await fetch('files/contracts-docx.json')).json(); const b64 = all[fileName(r)]; const bin = atob(b64); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); M.saveFile(fileName(r), new Blob([u8])); }
  catch (e) { M.toast('Could not load the Word file.'); }
}
function notionBody(r) {
  const N = M.NOTION[r.id];
  const intro = '<p class="small mut" style="margin:0 0 12px">Notion pages can\'t be embedded, so this is the template\'s structure, read from Notion. Open it in Notion to duplicate it for a creator.</p>';
  if (r.id === 'board') return intro + '<div class="grid g3">' + N.sections.map(s => '<div class="card"><h3 style="margin-bottom:8px">' + esc(s[0]) + '</h3><ul class="small" style="margin:0;padding-left:18px">' + s[1].map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>').join('') + '<div class="card"><h3 style="margin-bottom:8px">Task Board</h3><p class="small mut" style="margin:0">' + M.DEFAULT_TASKS.length + ' default tasks across Setup → Debrief, each with an owner (You, Creator, Both) and a due date. The same tasks load into every launch in this app.</p></div></div>';
  return intro + '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(180px,1fr))">' + N.columns.map(col => '<div class="card"><h3 style="margin-bottom:8px">' + esc(col[0]) + '</h3>' + col[1].map(x => '<div class="kpi" style="margin-bottom:6px;font-size:13px">' + esc(x) + '</div>').join('') + '</div>').join('') + '</div>';
}
function notionMarkdown(r) {
  const N = M.NOTION[r.id]; let s = '# ' + r.title + '\n\nSource: ' + r.url + '\n\n';
  if (r.id === 'board') N.sections.forEach(sec => { s += '## ' + sec[0] + '\n\n' + sec[1].map(x => '- ' + x).join('\n') + '\n\n'; });
  else N.columns.forEach(col => { s += '## ' + col[0] + '\n\n' + col[1].map(x => '- ' + x).join('\n') + '\n\n'; });
  return s;
}

/* ---------- Launch Resources ---------- */
M.RF = M.RF || { type: '', cat: '', tab: 'docs' };
/* Resources = launch resources (playbooks, templates, contracts) + swipe files, in one tab. */
M.views.resources = (c) => {
  if (!M.RF.tab) M.RF.tab = 'docs';
  M.setTitle('Resources');
  const draw = () => {
    c.innerHTML = '<div class="seg" role="tablist" aria-label="Resources" style="align-self:flex-start"><button role="tab" data-rt="docs" class="' + (M.RF.tab === 'docs' ? 'on' : '') + '">Launch Resources</button><button role="tab" data-rt="swipe" class="' + (M.RF.tab === 'swipe' ? 'on' : '') + '">Swipe Files</button></div><div id="resbox" class="subbox"></div>';
    c.querySelectorAll('[data-rt]').forEach(b => b.onclick = () => { M.RF.tab = b.dataset.rt; draw(); });
    const box = c.querySelector('#resbox'); M.currentExport = null;
    if (M.RF.tab === 'swipe') renderSwipes(box); else renderDocs(box);
  };
  draw();
};
function renderDocs(c) {
  const f = M.RF;
  const render = () => {
    const list = M.RESOURCES.filter(r => (!f.type || r.for.includes(f.type)) && (!f.cat || r.cat === f.cat));
    const cats = ['Playbooks', 'Templates', 'Contracts'];
    c.innerHTML = '<div class="card filters"><label class="field">Launch Type<select id="rtype" class="' + (f.type ? 'active-f' : '') + '"><option value="">All Launch Types</option><option value="pilot"' + (f.type === 'pilot' ? ' selected' : '') + '>Pilot Launch</option><option value="webinar"' + (f.type === 'webinar' ? ' selected' : '') + '>Webinar Launch</option></select></label>' +
      '<label class="field">Category<select id="rcat" class="' + (f.cat ? 'active-f' : '') + '"><option value="">All Categories</option>' + cats.map(x => '<option' + (f.cat === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></label><button class="btn ghost clear" id="rclear">Clear All</button></div>' +
      '<p class="small mut" style="margin:0">Click a resource to view it here, or open it in a new tab. PDFs and Word files can also be downloaded.</p>' +
      cats.filter(cat => list.some(r => r.cat === cat)).map(cat => '<section><h3 style="font-size:16px;margin:8px 0 10px">' + cat + '</h3><div class="grid g3">' + list.filter(r => r.cat === cat).map(card).join('') + '</div></section>').join('') +
      (list.length ? '' : '<div class="empty">No resources match these filters.</div>');
    c.querySelector('#rtype').onchange = e => { f.type = e.target.value; render(); };
    c.querySelector('#rcat').onchange = e => { f.cat = e.target.value; render(); };
    c.querySelector('#rclear').onclick = () => { f.type = ''; f.cat = ''; render(); };
    c.querySelectorAll('[data-open]').forEach(el => { el.onclick = () => M.openResource(el.dataset.open); el.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); M.openResource(el.dataset.open); } }; });
    list.forEach(r => bindActions(c.querySelector('[data-open="' + r.id + '"]'), r));
  };
  const card = r => '<div class="card res" data-open="' + r.id + '" role="button" tabindex="0" aria-label="View ' + esc(r.title) + '">' +
    (r.pages ? '<div class="res-thumb"><img src="' + M.pageSrc(r, 1) + '" alt="" loading="lazy"></div>' : '') +
    '<div class="row"><span class="badge">' + ICON[r.kind] + '</span>' + (r.pages ? (r.for.length === 2 ? '<span class="badge">Both Launch Types</span>' : M.badgeType(r.for[0])) : '') + '</div>' +
    '<h3 style="font-size:16px">' + esc(r.title) + '</h3><p class="small mut" style="margin:0">' + esc(r.desc) + '</p>' + (r.pages ? '<span class="small mut">' + r.pages + ' pages · ' + r.size + '</span>' : '') +
    '<div class="row" style="margin-top:auto">' + actions(r) + '</div></div>';
  render();
};

/* ---------- Swipe Files ---------- */
M.SF = M.SF || { funnel: '', traffic: '', q: '' };
M.allSwipes = () => M.SWIPES.concat(M.S.swipes);
function renderSwipes(c) {
  const f = M.SF; probeEmbed();
  const render = () => {
    const list = M.allSwipes().filter(s => (!f.funnel || s.funnel === f.funnel) && (!f.traffic || s.traffic === f.traffic) && (!f.q || (s.creator + ' ' + s.title + ' ' + (s.niche || '')).toLowerCase().includes(f.q.toLowerCase())));
    c.innerHTML = '<div class="row"><p class="mut" style="margin:0;max-width:75ch">Each swipe file breaks down a creator who is already running a launch that works: their funnel, step by step, from Instagram to checkout, with the result that proves it. Find one that matches the launch you want to pitch, then walk the prospect through it.</p><span class="spacer"></span><button class="btn pri" id="sAdd">+ Add Swipe File</button></div>' +
      '<div class="card filters"><label class="field">Funnel Type<select id="sfun" class="' + (f.funnel ? 'active-f' : '') + '"><option value="">All Funnel Types</option>' + M.FUNNEL_TYPES.map(x => '<option' + (f.funnel === x ? ' selected' : '') + '>' + esc(x) + '</option>').join('') + '</select></label>' +
      '<label class="field">Traffic<select id="stra" class="' + (f.traffic ? 'active-f' : '') + '"><option value="">Organic and Paid</option><option' + (f.traffic === 'Organic' ? ' selected' : '') + '>Organic</option><option' + (f.traffic === 'Paid' ? ' selected' : '') + '>Paid</option></select></label>' +
      '<label class="field">Search<input type="search" id="sq" placeholder="Creator, Niche or Headline" value="' + esc(f.q) + '"></label><button class="btn ghost clear" id="sclear">Clear All</button></div>' +
      '<p class="small mut" style="margin:0">' + M.SWIPES.length + ' creator breakdowns. Click one to open its board.</p>' +
      '<div class="grid g3">' + (list.length ? list.map(card).join('') : '<div class="empty">No swipe files match these filters.</div>') + '</div>';
    c.querySelector('#sfun').onchange = e => { f.funnel = e.target.value; render(); };
    c.querySelector('#stra').onchange = e => { f.traffic = e.target.value; render(); };
    let t; c.querySelector('#sq').oninput = e => { clearTimeout(t); t = setTimeout(() => { f.q = e.target.value; render(); const n = c.querySelector('#sq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
    c.querySelector('#sclear').onclick = () => { f.funnel = ''; f.traffic = ''; f.q = ''; render(); };
    c.querySelector('#sAdd').onclick = () => addSwipe(render);
    c.querySelectorAll('[data-sw]').forEach(el => { const s = M.allSwipes().find(x => x.id === el.dataset.sw); el.onclick = () => openSwipe(s); el.onkeydown = e => { if (e.key === 'Enter') openSwipe(s); };
      el.querySelectorAll('[data-sdl]').forEach(b => b.onclick = e => { e.stopPropagation(); dlSwipe(s); });
      el.querySelectorAll('a[target]').forEach(a => a.onclick = e => e.stopPropagation()); });
    M.currentExport = () => ({ name: 'monetise-swipe-files', rows: list.map(s => ({ Creator: s.creator, Headline: s.title, 'Funnel type': s.funnel, Traffic: s.traffic, Niche: s.niche, 'Offer price': s.price, 'Headline number': s.claim, Label: s.label, Source: s.source, 'Source date': s.date, Board: s.board })) });
  };
  const card = s => '<div class="card res" data-sw="' + esc(s.id) + '" role="button" tabindex="0" aria-label="View swipe file: ' + esc(s.creator) + '">' +
    (s.thumb ? '<div class="res-thumb board"><img src="' + esc(s.thumb) + '" alt="" loading="lazy"></div>' : '<div class="res-thumb swipe">' + steps(s) + '</div>') +
    '<h3 style="font-size:16px">' + esc(s.creator) + '</h3>' +
    '<div class="row" style="margin-top:auto">' + (s.board ? '<a class="btn sm" href="' + esc(s.board) + '" target="_blank" rel="noopener">Open in Miro ↗</a>' : '<button class="btn sm" disabled title="Board link not added yet">Open in Miro ↗</button>') + '</div></div>';
  render();
};
const steps = s => { const st = s.funnel === 'Webinar' ? ['Ads / IG', 'Opt-in', 'Masterclass', 'Offer'] : s.funnel === 'Application / VSL' ? ['IG / YT', 'VSL', 'Application', 'Call'] : s.funnel === 'Low-Ticket to Call' ? ['Ads', '$27 book', 'Upsell', 'Call'] : s.funnel === 'DM-Led' ? ['Content', 'Keyword', 'DMs', 'Close'] : s.funnel === 'Free Course' ? ['Ads', 'Free course', 'Coach call', 'Offer'] : ['Stories', 'Group', 'Reveal', 'Checkout'];
  return st.map((x, i) => '<span class="st">' + (i + 1) + '<small>' + esc(x) + '</small></span>').join('<span class="arr">→</span>'); };
/* Live Miro embeds load on the kit's own domain. The claude.ai preview blocks other sites in frames,
   so there the board shows as an image snapshot with Fit / Actual size zoom. */
let embedBlocked = !/^https?:$/.test(location.protocol);
const canEmbed = () => !embedBlocked;
/* A frame-src block (the claude.ai preview) shows up as a CSP violation: fall back to the snapshot. */
document.addEventListener('securitypolicyviolation', e => {
  if (!/frame-src|child-src/.test(e.effectiveDirective || e.violatedDirective || '')) return;
  embedBlocked = true;
  const o = document.getElementById('overlay'); if (o && o.swFallback) o.swFallback();
});
let probed = false;
const probeEmbed = () => { if (probed || embedBlocked) return; probed = true;
  const f = document.createElement('iframe'); f.hidden = true; f.src = 'https://miro.com/app/live-embed/'; document.body.appendChild(f); setTimeout(() => f.remove(), 4000); };
const embedUrl = b => { const m = /\/board\/([^/?#]+)/.exec(b || ''); if (!m) return ''; const w = /moveToWidget=(\d+)/.exec(b); return 'https://miro.com/app/live-embed/' + m[1] + '/?embedMode=view_only_without_ui' + (w ? '&moveToWidget=' + w[1] : ''); };
const dlSwipe = s => { if (s.snap) M.downloadUrl(s.snap, s.creator.replace(/[^\w ]+/g, '').trim().replace(/\s+/g, '-') + '-Funnel-Breakdown.jpg'); };
function openSwipe(s) {
  const live = canEmbed() && embedUrl(s.board);
  let mode = live ? 'live' : s.snap ? 'snap' : 'none', fit = true;
  const o = M.modal('<div class="modal-h"><div style="margin-right:auto"><h2>' + esc(s.creator) + ': ' + esc(s.title) + '</h2><span class="small mut">' + esc(s.funnel) + ' · ' + esc(s.traffic) + (s.niche ? ' · ' + esc(s.niche) : '') + '</span></div>' +
    (live && s.snap ? '<div class="seg" role="group" aria-label="Board view"><button data-mode="live">Live Board</button><button data-mode="snap">Snapshot</button></div>' : '') +
    (s.snap ? '<button class="btn sm" id="vzoom">Actual Size</button>' : '') +
    (s.board ? '<a class="btn sm" href="' + esc(s.board) + '" target="_blank" rel="noopener">Open in Miro ↗</a>' : '<button class="btn sm" disabled>Open in Miro ↗</button>') + '<button class="btn ghost icon-btn" data-close aria-label="Close">✕</button></div>' +
    '<div class="viewer board-view" id="vbody"></div>', 'wide');
  const vb = o.querySelector('#vbody'), zb = o.querySelector('#vzoom');
  o.swFallback = () => { if (mode !== 'live') return; mode = s.snap ? 'snap' : 'none'; const sg = o.querySelector('.seg'); if (sg) sg.remove(); paint(); };
  const paint = () => {
    o.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
    if (zb) zb.hidden = mode !== 'snap';
    if (mode === 'live') { vb.className = 'viewer board-view live'; vb.innerHTML = '<iframe src="' + esc(embedUrl(s.board)) + '" title="Miro board: ' + esc(s.creator) + '" allow="fullscreen; clipboard-read; clipboard-write" allowfullscreen></iframe>'; }
    else if (mode === 'snap') { vb.className = 'viewer board-view' + (fit ? ' fit' : ' full'); vb.innerHTML = '<img src="' + esc(s.snap) + '" alt="Funnel breakdown board for ' + esc(s.creator) + '">'; if (zb) zb.textContent = fit ? 'Actual Size' : 'Fit to Width';
      const img = vb.querySelector('img'); img.onclick = e => { if (!fit) return; const r = img.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height; fit = false; paint(); const im = vb.querySelector('img'); const go = () => { vb.scrollLeft = im.naturalWidth * fx - vb.clientWidth / 2; vb.scrollTop = im.naturalHeight * fy - vb.clientHeight / 2; }; im.complete ? go() : im.addEventListener('load', go, { once: true }); }; }
    else vb.innerHTML = '<div class="empty" style="max-width:560px;border-style:solid;background:var(--surf)"><div class="res-thumb swipe" style="margin-bottom:16px">' + steps(s) + '</div><h3 style="margin-bottom:8px">The Miro Board Shows Here</h3><p class="small" style="margin:0 0 8px">' + (s.board ? 'Board link saved. On the kit\'s own domain the live board is embedded here. This preview can\'t embed outside sites, so use Open in Miro.' : 'No board added yet. Add the Miro link and the live board is embedded here.') + '</p><p class="small mut" style="margin:0">Boards need "anyone with the link can view" in Miro for embedding to work.</p></div>';
  };
  o.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { mode = b.dataset.mode; paint(); });
  if (zb) zb.onclick = () => { fit = !fit; paint(); };
  paint();
}
function addSwipe(render) {
  const o = M.modal('<div class="modal-h"><h2>Add Swipe File</h2><button class="btn ghost icon-btn" data-close aria-label="Close">✕</button></div><form id="swf" class="grid g2">' +
    '<label class="field">Creator<input type="text" name="creator" required></label><label class="field">Niche<input type="text" name="niche"></label>' +
    '<label class="field" style="grid-column:1/-1">Headline<input type="text" name="title" required placeholder="e.g. $27 book, 73 ads, one 60-minute call"></label>' +
    '<label class="field">Funnel type<select name="funnel">' + M.FUNNEL_TYPES.map(x => '<option>' + esc(x) + '</option>').join('') + '</select></label><label class="field">Traffic<select name="traffic"><option>Organic</option><option>Paid</option></select></label>' +
    '<label class="field">Offer price<input type="text" name="price" placeholder="$997"></label><label class="field">Headline number<input type="text" name="claim" placeholder="$300K / month"></label>' +
    '<label class="field">Label<select name="label"><option>Self-Reported</option><option>Estimated</option><option>Verified</option></select></label><label class="field">Source date<input type="date" name="date"></label>' +
    '<label class="field" style="grid-column:1/-1">Source of the number<input type="text" name="source" placeholder="e.g. Instagram bio, podcast interview"></label>' +
    '<label class="field" style="grid-column:1/-1">Miro board link<input type="text" name="board" placeholder="https://miro.com/app/board/…"></label>' +
    '<div class="row" style="grid-column:1/-1"><span class="small mut">In the full build only the Monetise team can add swipe files.</span><span class="spacer"></span><button type="button" class="btn ghost" data-close>Cancel</button><button class="btn pri">Add</button></div></form>');
  const fm = o.querySelector('#swf');
  fm.onsubmit = e => { e.preventDefault(); const board = fm.board.value.trim(); if (board && !/^https:\/\//.test(board)) { M.toast('The board link has to start with https://'); return; }
    M.S.swipes.push({ id: 'u' + Date.now(), creator: fm.creator.value.trim(), niche: fm.niche.value.trim(), title: fm.title.value.trim(), funnel: fm.funnel.value, traffic: fm.traffic.value, price: fm.price.value.trim(), claim: fm.claim.value.trim(), label: fm.claim.value.trim() ? fm.label.value : '', source: fm.source.value.trim(), date: fm.date.value, board });
    M.save(); M.closeModal(); render(); M.toast('Swipe file added.'); };
}
})(window.M);
