/* Dashboard: topline revenue and your share, filtered by creator, launch type and status. */
(function (M) {
'use strict';
const esc = M.esc;
M.DF = M.DF || { creator: '', type: '', status: '' };
delete M.DF.week;

M.TYPE_OPTS = [['pilot', 'Pilot'], ['webinar', 'Webinar'], ['other', 'Other']];
M.filteredLaunches = (f) => M.allLaunches().filter(L => (!f.creator || L.creator === f.creator) && (!f.type || L.type === f.type) && (!f.status || L.status === f.status) && M.inRange(L));

M.filterBar = (f, onChange, extra) => {
  const sel = (key, label, opts, all) => '<label class="field">' + label + '<select data-f="' + key + '" class="' + (f[key] ? 'active-f' : '') + '"><option value="">' + all + '</option>' + opts.map(o => '<option value="' + esc(o[0]) + '"' + (f[key] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select></label>';
  const html = '<div class="card filters" id="fbar">' +
    sel('creator', 'Creator', M.allCreators().map(c => [c.id, c.name]), 'All Creators') +
    sel('type', 'Launch Type', M.TYPE_OPTS, 'All Launch Types') +
    sel('status', 'Status', [['Live', 'Live'], ['Completed', 'Completed'], ['Planning', 'Planning']], 'All Statuses') + (extra || '') +
    '<button class="btn ghost clear" id="fclear">Clear All</button></div>';
  return { html, bind: root => {
    root.querySelectorAll('#fbar select[data-f]').forEach(s => s.onchange = () => { f[s.dataset.f] = s.value; onChange(); });
    root.querySelector('#fclear').onclick = () => {
      Object.keys(f).forEach(k => f[k] = ''); M.F.range = 'all';
      const r = document.getElementById('range'); if (r) { r.value = 'all'; r.classList.remove('active-f'); }
      const cr = document.getElementById('customRange'); if (cr) cr.hidden = true;
      onChange();
    };
  } };
};

M.views.dashboard = (c) => {
  M.setTitle('Dashboard');
  const f = M.DF;
  const render = () => {
    const Ls = M.filteredLaunches(f).sort((a, b) => b.cartOpen.localeCompare(a.cartOpen));
    let revenue = 0, share = 0, sales = 0, withSales = 0;
    const rows = Ls.map(L => { const d = M.metrics(L); if (d && d.revenue) { revenue += d.revenue; share += d.share; sales += d.buyers; withSales++; } return { L, d }; });
    const scope = [f.creator ? M.creator(f.creator).name : '', f.type ? (M.TYPE_OPTS.find(t => t[0] === f.type) || [, ''])[1] : '', f.status || ''].filter(Boolean).join(' · ') || 'All Launches';
    const fb = M.filterBar(f, render);
    c.innerHTML = fb.html +
      '<div class="sample"><i></i>Sample data: invented creators and launches, so you can see how the beta behaves.</div>' +
      '<div class="grid g2">' +
        '<div class="hero"><span class="lbl">Topline Revenue · ' + esc(scope) + '</span><div class="v num">' + M.usd(revenue) + '</div><div class="sub">' + M.n(sales) + ' sales across ' + withSales + ' launch' + (withSales === 1 ? '' : 'es') + '</div></div>' +
        '<div class="hero"><span class="lbl">Your Share of the Revenue · ' + esc(scope) + '</span><div class="v num">' + M.usd(share) + '</div><div class="sub">' + (revenue ? M.pct(share / revenue * 100) + ' of topline, from the split agreed with each creator' : 'From the split agreed with each creator') + '</div></div>' +
      '</div>' +
      '<div class="card"><div class="card-h"><h3>Launches in This View</h3><span class="small mut">Click a launch to open it</span></div>' +
      (rows.length ? '<div class="tbl-wrap"><table class="nowrap"><thead><tr><th>Creator</th><th>Status</th><th class="r">Revenue</th><th class="r">Your Share</th></tr></thead><tbody>' +
        rows.map(({ L, d }) => '<tr class="click" data-go="launch-' + esc(L.id) + '" tabindex="0"><td>' + esc(M.creator(L.creator).name) + ' <span class="small mut">· ' + esc(L.offer) + '</span></td><td>' + M.badgeStatus(L.status) + '</td><td class="r num">' + (d ? M.usd(d.revenue) : '—') + '</td><td class="r num">' + (d ? M.usd(d.share) : '—') + '</td></tr>').join('') +
        '</tbody></table></div>' : '<div class="empty">No launches match these filters.</div>') + '</div>';
    fb.bind(c);
    c.querySelectorAll('[data-go]').forEach(r => { r.onclick = () => M.go(r.dataset.go); r.onkeydown = e => { if (e.key === 'Enter') M.go(r.dataset.go); }; });
    M.currentExport = () => ({ name: 'monetise-revenue', rows: rows.map(({ L, d }) => ({ Creator: M.creator(L.creator).name, Offer: L.offer, Type: M.typeName(L), Status: L.status, 'Cart open': L.cartOpen, 'Cart close': L.cartClose, Sales: d ? d.buyers : '', Revenue: d ? d.revenue : '', 'Your share': d ? d.share : '', 'Split %': L.split })) });
  };
  render();
};
})(window.M);
