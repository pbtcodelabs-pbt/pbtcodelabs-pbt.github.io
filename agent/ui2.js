/* AGP0911MO018 (مالک کا حکم، ہیلپ ڈیسک #181): پورٹل کا نیا ڈیزائن — مالک کی دی ہوئی دو تصویروں جیسا
   (My City Shines سر + «Agent Portal» کیپسول، پروفائل کارڈ، چار رنگین خانے، Subscription / Transaction History، نیچے پانچ بٹن)
   + MCS کا نیا حساب (سرور /fin2): گوگل سے آنا باقی / وصول، دستی وصولی (اشتہار)، ادائیگی کے اکاؤنٹ + QR، درخواست (کم از کم 1,000)۔ */
(function(){
const NAV = {
  agent: [['home','Home','home'],['subs','Subscriptions','users'],['wd','Withdrawals','wallet'],['prof','Profile','user']], /* AGP1011TU022: ڈیزائن ماسٹر پرامپٹ جیسا — 4 بٹن */
  codev: [['home','Home','home'],['wd','Withdrawals','wallet'],['prof','Profile','user']], /* AGP1511SU037 (مالک کا حکم): ایڈمن 2 کو کمپنی کا حساب (Accounts) نہیں — صرف اپنا */
  dev:   [['home','Home','home'],['acc','Accounts','bars'],['pay','Payouts','wallet'],['agents','Agents','users'],['prof','Profile','user']]
};
const ICON = {
  shop: '<path d="M3 4h18l1.5 5a3 3 0 0 1-5.2 2 3 3 0 0 1-5.3 0 3 3 0 0 1-5.3 0A3 3 0 0 1 1.5 9z"/><path d="M3.5 12.5V21h6v-5h5v5h6v-8.5a4.6 4.6 0 0 1-3.2-.5 4.7 4.7 0 0 1-5.3 0 4.7 4.7 0 0 1-5.3 0 4.6 4.6 0 0 1-3.2.5z"/>',
  prof: '<circle cx="12" cy="6.5" r="4"/><path d="M3.5 21c0-4.8 3.6-8.2 8.5-8.2s8.5 3.4 8.5 8.2z"/><path d="M12 13.2l-1.3 2 1.3 4.8 1.3-4.8z" fill="#fff" opacity=".85"/>',
  send: '<path d="M2.5 11.2 21 3.5l-4.2 17.2-5.6-5.4-3.4 3.3.5-5.1L18 6.6 7.3 12.9z"/>',
  home: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  users: '<circle cx="12" cy="7.5" r="3.2"/><circle cx="5.2" cy="9" r="2.4"/><circle cx="18.8" cy="9" r="2.4"/><path d="M6 20c0-3.6 2.7-6.2 6-6.2s6 2.6 6 6.2zM1 19c0-2.8 1.8-4.8 4.3-4.8 1 0 1.9.3 2.6.8C6.5 16.2 5.6 17.6 5.4 19zM23 19c0-2.8-1.8-4.8-4.3-4.8-1 0-1.9.3-2.6.8 1.4 1.2 2.3 2.6 2.5 4z"/>',
  coins: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 7.6c0 1.6 3.4 2.9 7.5 2.9s7.5-1.3 7.5-2.9v2.6c0 1.6-3.4 2.9-7.5 2.9S4.5 11.8 4.5 10.2zM4.5 12.6c0 1.6 3.4 2.9 7.5 2.9s7.5-1.3 7.5-2.9v2.6c0 1.6-3.4 2.9-7.5 2.9s-7.5-1.3-7.5-2.9zM4.5 17.6c0 1.6 3.4 2.9 7.5 2.9s7.5-1.3 7.5-2.9v1.4c0 1.6-3.4 2.9-7.5 2.9s-7.5-1.3-7.5-2.9z"/>',
  bars: '<rect x="3" y="13" width="4.5" height="8" rx="1"/><rect x="9.75" y="8" width="4.5" height="13" rx="1"/><rect x="16.5" y="3" width="4.5" height="18" rx="1"/>',
  user: '<circle cx="12" cy="7.5" r="4.2" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M4 21c0-4.4 3.6-7.5 8-7.5s8 3.1 8 7.5z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>',
  wallet: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H18v3H6.5a.5.5 0 0 0 0 1H20a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H6.5A2.5 2.5 0 0 1 4 17.5z"/><circle cx="16.5" cy="13.5" r="1.6" fill="#fff"/>',
  check: '<circle cx="12" cy="12" r="10"/><path d="m7 12.3 3.2 3.2L17.3 8.4" fill="none" stroke="#178a3a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  cal: '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M3 9h18M8 2.5v4M16 2.5v4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><g fill="currentColor"><rect x="6.5" y="12" width="3" height="2.6" rx=".5"/><rect x="10.5" y="12" width="3" height="2.6" rx=".5"/><rect x="14.5" y="12" width="3" height="2.6" rx=".5"/><rect x="6.5" y="16" width="3" height="2.6" rx=".5"/><rect x="10.5" y="16" width="3" height="2.6" rx=".5"/></g>',
  copy: '<rect x="8" y="8" width="12" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h2" fill="none" stroke="currentColor" stroke-width="2.2"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10.5" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="15.7" r="1.4"/>',
  eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 4l16 16" stroke="currentColor" stroke-width="2"/>',
  login: '<path d="M10 4h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-8" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M3 12h11M10 8l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  exit: '<path d="M14 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M10 12h11M17 8l4 4-4 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'
};
const ic = (k, s, c) => `<svg viewBox="0 0 24 24" width="${s||22}" height="${s||22}" fill="${c||'currentColor'}" aria-hidden="true">${ICON[k]||''}</svg>`;
const ROLEK = () => ROLE === 'admin' ? 'dev' : ROLE === 'codev' ? 'codev' : 'agent';
const PILL = {agent: 'Agent Portal', codev: 'Admin Portal', dev: 'Super Admin Portal'};
const LPILL = {agent: 'Agent App', codev: 'Admin App', dev: 'Super Admin App'};
const LTITLE = {agent: ['Agent Login','ایجنٹ لاگ اِن'], codev: ['Admin Login','ایڈمن لاگ اِن'], dev: ['Super Admin Login','سپر ایڈمن لاگ اِن']};
const FIELD = {agent: 'Agent Code', codev: 'Admin Code', dev: 'Super Admin Code'};
const AUTH = {agent: 'Authorized Agents Only', codev: 'Authorized Admin Only', dev: 'Super Admin Only'};
let TAB = 'home', FM = null, FME = null, PEOPLE = null, CDME = null, RULEH = null;
const Rs = n => 'Rs. ' + N(n);
const dmy = t => { if(!t) return '—'; const d = new Date(t); return String(d.getDate()).padStart(2,'0') + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + d.getFullYear(); };
const ph0 = p => { p = String(p||''); return p.startsWith('92') ? '0' + p.slice(2) : p; };
const mask = a => { a = String(a||'').replace(/\s/g,''); return a.length > 4 ? '****' + a.slice(-4) : (a || '—'); };
const photo = () => { try{ return localStorage.getItem('agp_photo_' + ROLE) || ''; }catch(e){ return ''; } };
document.body.classList.add('v2');

/* ---------- ہیرو (سر) ---------- */
function hero(rk){
  return `<div class="v2hero"><img src="img/head-portal.jpg" alt="My City Shines" draggable="false">
    <button class="hz hzMenu" onclick="v2Menu()" aria-label="Menu"></button>
    <button class="hz hzBell" onclick="v2Bell()" aria-label="Notifications"></button><span class="hbadge" id="v2bd" hidden></span>
    <button class="hz hzOut" onclick="v2Logout()" aria-label="Log out"></button>
    ${rk !== 'agent' ? `<div class="hpill"><span class="hpI">🤝</span>${PILL[rk]}</div>` : ''}</div>`;
}
function navBar(rk){
  return `<nav class="v2nav">${NAV[rk].map(([k, t, i]) => `<button class="${TAB === k ? 'on' : ''}" onclick="v2Go('${k}')">${ic(i, 30)}<span>${t}</span></button>`).join('')}</nav>`;
}
let HGO = (/[?&]go=([a-z]+)/.exec(location.hash) || [])[1] || '';   /* MCS1511SU460: ایپ سے «#admin?go=admins» — لاگ اِن کے بعد وہی صفحہ خود کھلے */
function v2HashGo(){ if(!HGO) return; const k = HGO; HGO = ''; try{ history.replaceState(null, '', location.pathname + '#admin'); }catch(e){} const f = {admins: 'v2Admins', rates: 'v2Rates', pend: 'v2Pend', reports: 'v2Reports'}[k]; if(f && typeof window[f] === 'function') window[f](); }
function page(rk, body){
  app.innerHTML = `<div class="v2wrap">${hero(rk)}<div class="v2body en">${body}</div>${navBar(rk)}</div>`;
  window.scrollTo(0, 0);
  if(rk === 'dev' && HGO) setTimeout(v2HashGo, 80);
}
function sec(icon, title, body, all){ return `<div class="v2sec"><div class="v2sh">${ic(icon, 28)}<b>${title}</b>${all ? `<button onclick="v2Go('${all}')">View All →</button>` : ''}</div><div class="v2sb">${body}</div></div>`; }
function table(heads, rows, empty){ return `<div class="v2tw"><table class="v2t"><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr>${rows.length ? rows.join('') : `<tr><td colspan="${heads.length}" class="v2empty">${empty || '—'}</td></tr>`}</table></div>`; }
function tiles(t){ return `<div class="v2tiles">${t.map(x => `<div class="v2tile ${x.c}">${ic(x.i, 34, '#fff')}<span class="tl">${x.t}</span><b>${x.v}</b>${x.sub ? `<div class="tsub">${x.sub}</div>` : ''}</div>`).join('')}</div>`; }
const stTag = r => { const live = r.until > Date.now(); return r.paid > 0 ? (live ? '<span class="v2st ok">Active</span>' : '<span class="v2st ex">Expired</span>') : (live ? '<span class="v2st tr">Trial</span>' : '<span class="v2st no">Pending</span>'); };

/* ---------- ایجنٹ ---------- */
function agHome(s){
  /* AGP1011TU022 (مالک کا حکم، ہیلپ ڈیسک #214 — ایڈمن 2 کا ماسٹر پرامپٹ، مکمل انگلش): 5 خانے + «Send Request for Withdrawal» + Subscription / Withdrawal History */
  const f = s.fin || {due: s.due, paid: s.paidOut, balance: s.balance, pays: s.pays || []};
  const active = s.refs.filter(r => r.paid > 0 && r.until > Date.now()).length;
  const pr = photo();
  return `<div class="v2card v2prof">
      <div class="v2ph" onclick="v2Go('prof')">${pr ? `<img src="${pr}">` : `<img src="img/avatar.png">`}</div>
      <div class="v2pi"><div class="aid">Agent ID: <span>${E(ph0(s.agent.phone))}</span></div><div class="anm">${E(s.agent.name)}</div><div class="aact">${s.agent.off ? '<span class="off">⛔ Inactive</span>' : `<span>${ic('check', 18, '#fff')} Active Agent</span>`}</div>
        <div class="v2ref2"><span>Referral Code</span><button class="rc" onclick="cpy('${E(s.agent.code)}')">${E(s.agent.code)} ${ic('copy', 18)}</button></div></div>
      <div class="v2div"></div>
      <div class="v2qr" id="v2qr" data-code="${E(agShow(s.agent.code))}" onclick="v2QrBig()"></div></div>
    <div class="v2tiles v2t2">${[
      {c:'tb', i:'users', t:'Total<br>Subscriptions', v:N(s.refs.length), g:'subs'},
      {c:'tg', i:'check', t:'Active<br>Subscriptions', v:N(active), g:'subs'},
      {c:'tp', i:'coins', t:'Total<br>Earnings', v:'<small>Rs.</small> ' + N(f.due), g:'wd'},
      {c:'to', i:'wallet', t:'Total<br>Withdrawals', v:'<small>Rs.</small> ' + N(f.paid), g:'wd'}].map(x => `<div class="v2tile ${x.c} v2tap" onclick="v2Go('${x.g}')">${ic(x.i, 38, '#fff')}<div><span class="tl">${x.t}</span><b>${x.v}</b></div></div>`).join('')}
      <div class="v2tile tw v2tap" onclick="v2Go('wd')">${ic('wallet', 36, '#0b2a6b')}<div><span class="tl">Balance</span><b><small>Rs.</small> ${N(f.balance)}</b></div></div>
      <button class="v2tile tq" onclick="v2WdReq()">${ic('send', 36, '#fff')}<div><span class="tl">Send Request for<br>Withdrawal</span></div></button></div>
    ${f.req ? `<div class="v2ok en">⏳ Withdrawal request of <b class="num">${Rs(f.req.amount)}</b> sent on ${dmy(f.req.ts)} — Pending</div>` : ''}
    ${sec('cal', 'Subscription History', subsTable(s.refs.slice(0, 3)), 'subs')}
    ${sec('wallet', 'Withdrawal History', wdTable(f, 3), 'wd')}`;
}
/* واپسی (ادائیگی) کی تاریخ — سرور کی اصل ادائیگیاں (f.pays) + زیرِ التوا درخواست (f.req)؛ نیا حساب نہیں */
function wdRows(f){
  const pays = (f.pays || []).slice().sort((a, b) => a.ts - b.ts).map((p, i) => ({ts: p.ts, id: 'WD-' + String(i + 1).padStart(4, '0'), amount: p.amount, method: p.method || '—', st: 'Paid'})).reverse();
  if(f.req) pays.unshift({ts: f.req.ts, id: 'WD-' + String((f.pays || []).length + 1).padStart(4, '0'), amount: f.req.amount, method: (f.acct && f.acct.method) || '—', st: 'Pending'});
  return pays;
}
function wdTable(f, lim){
  const L = wdRows(f);
  return table(['S.No','Date','Request ID','Amount','Status'], (lim ? L.slice(0, lim) : L).map((p, i) => `<tr><td>${i+1}</td><td class="n">${dmy(p.ts)}</td><td class="n">${p.id}</td><td class="n">${N(p.amount)}</td><td><span class="v2st ${p.st === 'Paid' ? 'ok' : 'tr'}">${p.st}</span></td></tr>`), 'No withdrawals yet');
}
function wdFull(f){
  return `${earnHtml(f)}${sec('wallet', 'Withdrawal History', table(['S.No','Date','Request ID','Amount','Payment Method','Status'], wdRows(f).map((p, i) => `<tr><td>${i+1}</td><td class="n">${dmy(p.ts)}</td><td class="n">${p.id}</td><td class="n">${N(p.amount)}</td><td>${E(p.method)}</td><td><span class="v2st ${p.st === 'Paid' ? 'ok' : 'tr'}">${p.st}</span></td></tr>`), 'No withdrawals yet'))}${stmtBtn()}`;
}
window.v2WdReq = () => { const f = (ROLEK() === 'agent' ? (S && S.fin) : CDME) || {};
  if(f.req) return alert('Your withdrawal request of ' + Rs(f.req.amount) + ' is already pending. Super Admin will pay it soon.');
  if(!f.acct) { alert('Please add your payment account (Easypaisa / JazzCash / Bank) in Profile first.'); return v2Go('prof'); }
  if(!f.canReq) return alert('Withdrawal opens when your ready balance is ' + Rs(f.min || 1000) + ' or more. Ready now: ' + Rs(f.avail));
  v2Req(); };

function subsTable(refs){
  return table(['S.No','Account ID','Subscription ID','Amount','Expiry Date','Status'], refs.map((r, i) => `<tr><td>${i+1}</td><td class="n">${E(ph0(r.phone) || '—')}</td><td class="n">${E(String(r.rk||'').split('_').pop().toUpperCase())}</td><td class="n">${r.paid > 0 ? N(r.paid * 1000) : '—'}</td><td class="n">${dmy(r.until)}</td><td>${stTag(r)}</td></tr>`), 'No subscriptions yet');
}
function txTable(f, lim){
  const pays = (f.pays || []).slice().sort((a, b) => a.ts - b.ts); let bal = f.due || 0; const rows = pays.map(p => { bal -= p.amount || 0; return Object.assign({}, p, {rem: bal}); }).reverse();
  return table(['S.No','Date','Payment Method','Account No.','Amount','Rem. Balance'], (lim ? rows.slice(0, lim) : rows).map((p, i) => `<tr><td>${i+1}</td><td class="n">${dmy(p.ts)}</td><td>${E(p.method || (p.note ? p.note.slice(0, 18) : '—'))}</td><td class="n">${E(p.acct || '—')}</td><td class="n">${Rs(p.amount)}</td><td class="n">${Rs(p.rem)}</td></tr>`), 'No payments yet');
}
function earnHtml(f, who){
  const pol = `<div class="v2note en">📅 Payouts are made between the <b>20th and 25th</b> of every month — minimum <b class="num">${Rs(f.min || 1000)}</b>; smaller amounts carry forward to next month. Google Play membership commission becomes «✅ Ready» after Google pays us.</div>`;
  const req = f.req ? `<div class="v2ok en">⏳ Your withdrawal request (<b class="num">${Rs(f.req.amount)}</b>) was sent on ${dmy(f.req.ts)} — the Super Admin will pay it soon</div>`
    : f.canReq ? `<button class="v2btn g en" onclick="v2Req()">📤 Send Request for Withdrawal — ${Rs(f.avail)}</button>`
    : `<div class="v2mut en">📤 Withdrawal opens when your ready balance is ${Rs(f.min || 1000)} or more (now ${Rs(f.avail)})</div>`;
  return `${tiles([{c:'tp', i:'coins', t:'Total Earnings', v:'<small>Rs.</small> ' + N(f.due)}, {c:'tg', i:'check', t:'✅ Ready<br>Balance', v:'<small>Rs.</small> ' + N(f.ready)}, {c:'tb', i:'cal', t:'⏳ Pending<br>from Google', v:'<small>Rs.</small> ' + N(f.pending)}, {c:'to', i:'wallet', t:'Received Amount', v:'<small>Rs.</small> ' + N(f.paid), sub:`Available: <em>${Rs(f.avail)}</em>`}])}
    <div class="v2card">${pol}${req}${f.acct ? '' : `<div class="v2warn en">🏦 Add your payment account (Easypaisa / JazzCash / Bank) in <a href="#" onclick="v2Go('prof');return false">Profile</a></div>`}</div>
    ${sec('bars', 'Monthly Earnings', table(['Month','Sales','Earned','Ready','Status'], (f.months || []).map(m => `<tr><td>${monName(m.mon)}</td><td class="n">${m.n}</td><td class="n">${Rs(m.amt)}</td><td class="n">${Rs(m.ready)}</td><td>${m.ready >= m.amt ? '<span class="v2st ok">Ready</span>' : '<span class="v2st tr">Google</span>'}</td></tr>`), 'No earnings yet'))}`;
}
async function v2Req(){ if(!confirm('Send withdrawal request?')) return; const r = await finCall({op:'req'}); if(!r || !r.ok) return alert(r && r.reason === 'already' ? 'A request is already pending' : 'Minimum amount not reached yet'); toast('✅ Withdrawal Request Submitted Successfully'); v2Refresh(); }
function acctForm(a){
  a = a || {};
  const M = ['Easypaisa','JazzCash','Bank Transfer'];
  return `<div class="v2card"><h2 class="en">🏦 Payment Account</h2><div class="v2mut en">Super Admin sends your withdrawals to this account</div>
    <label>Payment Method</label><select id="acM">${M.map(m => `<option ${a.method === m ? 'selected' : ''}>${m}</option>`).join('')}</select>
    <label>Account Holder Name</label><input id="acT" value="${E(a.title||'')}">
    <label>Account / Wallet Number</label><input id="acN" dir="ltr" inputmode="numeric" value="${E(a.number||'')}">
    <label>IBAN (for bank)</label><input id="acI" dir="ltr" value="${E(a.iban||'')}">
    <label>Bank Name / Branch</label><input id="acB" value="${E(a.bank||'')}">
    <label>QR Code Image (optional)</label><div class="att"><label>🖼️ Choose Image<input type="file" accept="image/*" onchange="v2QrPick(this)"></label></div><div class="prev" id="acQ">${a.qr ? `<img src="${a.qr}">` : ''}</div>
    <div class="btns"><button onclick="v2AcctSave()">💾 Save</button></div></div>`;
}
let acQr = null;
window.v2QrPick = async inp => { const f = inp.files && inp.files[0]; if(!f) return; acQr = await shrink(f, 700, .8); $('#acQ').innerHTML = `<img src="${acQr}">`; };
window.v2AcctSave = async () => {
  const cur = (ROLEK() === 'agent' ? (S && S.fin && S.fin.acct) : (CDME && CDME.acct)) || {};
  const acct = {method: $('#acM').value, title: $('#acT').value.trim(), number: $('#acN').value.trim(), iban: $('#acI').value.trim(), bank: $('#acB').value.trim(), qr: acQr != null ? acQr : (cur.qr || '')};
  if(!acct.number && !acct.iban) return alert('Enter account number or IBAN');
  const r = await finCall({op:'acct', acct}); if(!r || !r.ok) return alert('Could not save'); acQr = null; toast('✅ Account saved'); v2Refresh();
};
function finCall(x){
  const rk = ROLEK();
  if(rk === 'dev') return admCall('/fin2', Object.assign({as:'dev'}, x));
  const c = rk === 'agent' ? (ls.get('me') || {}) : (ls.get('cd') || {});
  return post('/fin2', Object.assign({as: rk === 'agent' ? 'agent' : 'cd', phone: c.phone, pin: c.pin}, x));
}
function profHtml(name, lines, acct){
  const pr = photo();
  return `<div class="v2card v2pp"><div class="v2ph big">${pr ? `<img src="${pr}">` : `<img src="img/avatar.png">`}</div><div><div class="anm">${E(name)}</div>${lines}<div class="att" style="margin-top:6px"><label>📷 Change Photo<input type="file" accept="image/*" onchange="v2Photo(this)"></label></div></div></div>
    ${acct !== false ? acctForm(acct) : ''}
    <div class="v2card"><div class="v2list">
      <button onclick="v2Chat()">💬 Chat with Admin 1</button>
      ${ROLEK() === 'agent' ? `<button onclick="v2Proof()">📸 Send Shop Payment Proof</button><a href="guide.html" target="_blank" rel="noopener"><button>📄 How to Become an MCS Agent</button></a>` : ''}
      <button onclick="openHelpDesk()">🛠️ Help Desk — Report a Problem</button>
      <button onclick="roleSwitch()">🔄 Switch Login</button>
      <button class="red" onclick="v2Logout()">🚪 Logout</button></div>
      <div class="v2ver">PBT Code Labs · <span class="num">${AGP_VER}</span></div></div>`;
}
window.v2Photo = async inp => { const f = inp.files && inp.files[0]; if(!f) return; const d = await shrink(f, 300, .82); try{ localStorage.setItem('agp_photo_' + ROLE, d); }catch(e){} v2Render(); };

/* ---------- ایڈمن 2 ---------- */
async function cdLoad(){ const c = ls.get('cd') || {}; const r = await post('/fin2', {as:'cd', phone: c.phone, pin: c.pin, op:'me'}); if(r && r.reason === 'no_perm'){ CDME = {due: 0, ready: 0, paid: 0, balance: 0, pays: [], months: [], noPerm: 1}; return CDME; } if(!r || !r.ok) return null; CDME = r; return r; }

/* ---------- ایڈمن 1 ---------- */
let SALE_RO = true;
function monthHtml(m, ro){ SALE_RO = !!ro;
  const T = m.totals || {}, rv = m.recv;
  const g = m.play ? (rv ? `<div class="v2ok">✅ Received from Google: <b class="num">${Rs(rv.amount)}</b> (${dmy(rv.at)}) — actual Google cut <b class="num">${Rs(m.gAct)}</b>${ro ? '' : ` <button class="sm" onclick="v2Grecv(true)">✖ Back to «Pending»</button>`}</div>`
      : `<div class="v2warn">⏳ Pending from Google — Play sales <b class="num">${Rs(m.play)}</b>, expected <b class="num">${Rs(m.play - m.gEst)}</b>${ro ? '' : `<div class="btns"><input id="grA" class="num" inputmode="numeric" placeholder="${m.play - m.gEst}" style="max-width:150px"><button onclick="v2Grecv()">✅ Received — in bank</button></div>`}</div>`)
    : '';
  const who = l => l.by === 'agent' ? '🤝 ' + E(l.agent || l.code) : l.by === 'dev' ? '👨‍💻 ADMIN1' : l.by === 'codev' ? '👥 ADMIN2' : '🏢 PBT';
  return `<div class="v2card"><div class="v2mon"><button onclick="v2Mon(-1)">‹</button><b>${monName(FMON)}</b><button onclick="v2Mon(1)">›</button></div>
      <details class="v2spd" style="margin:8px 0"><summary>👁️ View split rules — how the money is divided</summary><div class="v2split en">⚖️ ${SPLIT_TXT}</div></details>
      ${tiles([{c:'tb', i:'coins', t:'Total Sales<br>(Gross)', v:'<small>Rs.</small> ' + N(m.gross)}, {c:'tg', i:'check', t:'▶️ Google Play', v:'<small>Rs.</small> ' + N(m.play)}, {c:'tp', i:'wallet', t:'🏦 Direct<br>(Manual / Ads)', v:'<small>Rs.</small> ' + N(m.direct)}, {c:'to', i:'cal', t:'🛠️ Maintenance', v:'<small>Rs.</small> ' + N(T.maint)}])}${g}</div>
    ${sec('bars', 'Revenue Split — ' + monName(FMON), table(['Head','Amount'], [['🟦 Google', T.google], ['🛠️ Maintenance', T.maint], ['🤝 Agents', T.agent], ['👨‍💻 Super Admin', T.dev], ['👥 Admin', T.codev]].map(([a, b]) => `<tr><td>${a}</td><td class="n">${Rs(b)}</td></tr>`).concat([`<tr class="tot"><td>Total</td><td class="n">${Rs(m.gross)}</td></tr>`])))}
    ${ro ? '' : `<div class="v2card"><h2>➕ Add Receipt (Ad or Manual Membership)</h2><div class="v2mut">Memberships given via Account Access are recorded automatically — add only what is not recorded elsewhere (e.g. Rs 800 for an ad)</div>
      <div class="btns"><select id="xK" style="max-width:170px"><option value="ad">📢 Ad</option><option value="mem">⭐ Membership</option></select><input id="xA" class="num" inputmode="numeric" placeholder="Amount" style="max-width:120px"></div>
      <label>Brought by — choose by name and code</label>${bringerSel('xR')}
      <label>Business Name / Note</label><input id="xB"><input type="hidden" id="xRk"><div class="btns"><button onclick="v2Xadd()">💾 Save — split automatically</button></div></div>
      <div class="v2card" id="mcsAds"><h2>📢 My City Shines Ads</h2><div class="v2mut">⏳ …</div></div>`}
    ${sec('coins', 'Sales / Receipts (' + m.lines.length + ')', table(['Date','Business','Type','Amount','Brought by','Agent','Super Admin','Admin'].concat(ro ? [] : ['']), m.lines.slice().reverse().map(l => `<tr class="tap" onclick="if(event.target.closest('button'))return;v2SaleDet('${l.id}')" title="Tap for full details"><td class="n">${dmy(l.ts)}</td><td><u>${E(l.biz || l.subid || String(l.rk || '').split('_').pop().toUpperCase() || '—')}</u>${l.subid ? `<br><small class="n">${E(l.subid)}</small>` : ''}</td><td>${l.kind === 'ad' ? '📢' : '⭐'} ${l.src === 'play' ? '▶️' : '🏦'}${l.units > 1 ? ' ×' + l.units : ''}</td><td class="n">${N(l.amount)}</td><td>${who(l)}</td><td class="n">${N(l.sh.agent)}</td><td class="n">${N(l.sh.dev)}</td><td class="n">${N(l.sh.codev)}</td>${ro ? '' : `<td><button class="sm v2del" onclick="v2Void('${l.id}')" title="Remove wrong entry">🗑️</button></td>`}</tr>`), 'Nothing this month'))}${ro ? '' : `<div class="btns"><button class="sec" onclick="v2Voided()">🗃️ Removed entries — restore</button></div>`}
    ${(m.agents || []).length ? sec('users', 'Agents Commission', table(['Agent','Sales','Commission'], m.agents.map(a => `<tr><td>${E(a.name || a.code)} <span class="num">${E(a.code)}</span></td><td class="n">${a.n}</td><td class="n">${Rs(a.amt)}</td></tr>`))) : ''}`;
}
let FMON = '';
window.v2Mon = d => { FMON = monStep(FMON, d); FM = null; v2Render(); };
window.v2Grecv = async clear => { const v = clear ? '' : ($('#grA').value.trim() || $('#grA').placeholder); if(!clear && !confirm(monName(FMON) + ' — from Google ' + Rs(v) + ' received in bank?')) return; FM = await finCall({op:'grecv', mon: FMON, amount: v}); v2Render(); };
window.v2Xadd = async () => { const a = parseInt(enD($('#xA').value), 10); if(!(a > 0)) return alert('Enter amount'); const k = $('#xK').value; const sel = $('#xR'), who = sel.options[sel.selectedIndex].text; if(!sel.value) return alert('Choose Brought by'); if(!confirm((k === 'ad' ? '📢 Ad' : '⭐ Membership') + ' — ' + Rs(a) + '\nBrought by: ' + who + '\n\nSave?')) return;
  const r = await finCall({op:'xadd', kind: k, amount: a, ref: sel.value, rk: ($('#xRk') || {}).value || '', biz: $('#xB').value.trim(), note: $('#xB').value.trim()}); if(r && r.reason === 'dup') return alert('This ad is already recorded'); if(!r || r.ok === false) return alert('Could not save'); FM = r; FMON = FM.mon || FMON; v2Render(); };
window.v2Xdel = id => v2Void(id);
/* AGP1011TU025 (مالک کا حکم): غلط / جانچ والا اندراج ہٹائیں — سرور پر مٹتا نہیں (void)، «🗃️ Removed entries» سے واپس؛ دو بار پوچھتا ہے */
/* AGP1111WE026 (مالک کا حکم): فروخت / وصولی کی لائن دبائیں تو پوری تفصیل — کاروبار، مالک، موبائل، IDs، کس نے لایا، ادائیگی کا طریقہ، حصے؛ «Brought by» بدلیں / ہٹائیں */
const FSBIZ = {};
async function v2BizLookup(mob){
  const d10 = String(mob || '').replace(/\D/g, '').slice(-10); if(d10.length !== 10) return null; if(d10 in FSBIZ) return FSBIZ[d10];
  const vals = ['0' + d10, '0' + d10.slice(0, 3) + '-' + d10.slice(3), '92' + d10, '+92' + d10, '+92 ' + d10.slice(0, 3) + ' ' + d10.slice(3), '0' + d10.slice(0, 3) + ' ' + d10.slice(3)];
  const out = [];
  for(const col of ['services', 'doctors']){
    try{
      const q = { structuredQuery: { from: [{ collectionId: col }], where: { fieldFilter: { field: { fieldPath: 'whatsapp' }, op: 'IN', value: { arrayValue: { values: vals.map(v => ({ stringValue: v })) } } } }, limit: 5 } };
      const r = await (await fetch('https://firestore.googleapis.com/v1/projects/my-city-shines/databases/(default)/documents:runQuery?key=' + FB_KEY, { method: 'POST', body: JSON.stringify(q) })).json();
      (r || []).forEach(x => { if(x && x.document){ const f = x.document.fields || {}, g = k => (f[k] && (f[k].stringValue || f[k].integerValue)) || ''; out.push({ col, name: g('nameUr') || g('name') || g('nameEn'), en: g('nameEn'), owner: g('intro'), type: g('type') || g('specialty'), cat: g('category'), city: g('city'), area: g('area') || g('address') }); } });
    }catch(e){}
  }
  const seen = new Set(); return (FSBIZ[d10] = out.filter(x => { const k = x.col + '|' + x.name + '|' + x.cat; if(seen.has(k)) return false; seen.add(k); return true; }));
}
window.v2SaleDet = async (id, lx) => {
  const l = lx || ((FM && FM.lines) || []).find(x => x.id === id); if(!l) return;
  const ro = SALE_RO, row = (a, b) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`;
  const by = l.by === 'dev' ? '👨‍💻 Super Admin (ADMIN1)' : l.by === 'codev' ? '👥 Admin (ADMIN2)' : (!l.code || l.code === 'PBT') ? '🏢 Company (PBT — came by self)' : '🤝 Agent ' + E(l.code) + (l.agent ? ' — ' + E(l.agent) : '');
  const pay = l.kind === 'ad' ? '📢 Ad — recorded by hand' : l.src === 'play' ? '▶️ Google Play purchase' : '🏦 Direct / manual (given by Super Admin)';
  const b = document.createElement('div'); b.className = 'v2modal'; b.onclick = e => { if(e.target === b) b.remove(); };
  const body = () => `<div class="v2card"><h2>${l.kind === 'ad' ? '📢' : '⭐'} <span id="sdName">${E(l.biz || 'Loading business…')}</span></h2>
    ${l.kind === 'mem' && !l.exists ? '<div class="v2mut" style="color:#b91c1c;font-weight:700">⚠️ This business is no longer on the server (deleted)</div>' : ''}
    <div id="sdBiz"></div>
    ${table(['', ''], [row('Date', dmy(l.ts)), row('Amount', 'Rs ' + N(l.amount) + (l.units > 1 ? ' (' + l.units + ' years)' : '')), row('Payment', pay),
      row('Account ID', E(l.sid || '—')), row('Subscription ID', E(l.subid || '—')), row('Business ID', E(l.rk || '—')), row('Mobile', E(l.mob ? '0' + String(l.mob).slice(2) : '—')),
      row('Brought by (referral)', by), row('Membership until', l.until ? dmy(l.until) : '—'), row('Note', E(l.note || '—')),
      row('Agent share', 'Rs ' + N(l.sh.agent)), row('Super Admin share', 'Rs ' + N(l.sh.dev)), row('Admin share', 'Rs ' + N(l.sh.codev)), row('Google / Maintenance', 'Rs ' + N(l.sh.google) + ' / ' + N(l.sh.maint))])}
    <div class="btns">${!ro && l.id[0] === 's' ? `<button onclick="v2SetWho('${l.id}')">✏️ Change «Brought by»</button>` : ''}${!ro ? `<button class="sec" onclick="this.closest('.v2modal').remove();v2Void('${l.id}')">🗑️ Remove this entry</button>` : ''}<button class="sec" onclick="this.closest('.v2modal').remove()">Close</button></div></div>`;
  b.innerHTML = body(); document.body.appendChild(b);
  if(l.kind === 'mem' && l.mob){ const L = await v2BizLookup(l.mob); const box = b.querySelector('#sdBiz'), nm = b.querySelector('#sdName'); if(!box) return;
    if(L && L.length){ const x = L.find(y => (l.rk || '').endsWith('_' + String(y.cat || '').toLowerCase())) || L[0]; if(nm) nm.textContent = x.name || l.biz || 'Business';
      box.innerHTML = table(['', ''], [row('Business name', E(x.name) + (x.en && x.en !== x.name ? '<br>' + E(x.en) : '')), row('Owner / details', E(x.owner || '—')), row('Type', E(x.type || x.cat || '—')), row('City / area', E([x.city, x.area].filter(Boolean).join(' — ') || '—'))] .concat(L.length > 1 ? [row('Other cards on this mobile', L.filter(y => y !== x).map(y => E(y.name)).join('<br>'))] : []));
    } else { if(nm && !l.biz) nm.textContent = 'Business (card not found)'; box.innerHTML = '<div class="v2mut">Card for this mobile not found in My City Shines</div>'; } }
};
window.v2SetWho = async id => {   /* AGP1111WE029: فہرست سے چنیں (ADMIN1 / ADMIN2 / PBT / ایجنٹ MCS…) */
  if(!PEOPLE){ try{ PEOPLE = await finCall({op:'people'}); }catch(e){} }
  const box = document.createElement('div'); box.className = 'v2modal'; box.onclick = e => { if(e.target === box) box.remove(); };
  box.innerHTML = `<div class="v2card en"><h2>✏️ Who brought this business?</h2>${bringerSel('swSel')}<div class="btns"><button onclick="v2SetWhoGo('${id}')">💾 Save</button><button class="sec" onclick="this.closest('.v2modal').remove()">✖ Cancel</button></div></div>`;
  document.body.appendChild(box);
};
window.v2SetWhoGo = async id => {
  const c = (document.getElementById('swSel') || {}).value || ''; if(!c) return alert('Choose who brought it');
  const r = await finCall({op:'setwho', id, code: c, mon: FMON}); if(!r || r.ok === false) return alert('Could not change: ' + ({no_agent:'agent code not found', not_found:'entry not found'}[r && r.reason] || (r && r.reason) || 'network'));
  FM = r; document.querySelectorAll('.v2modal').forEach(x => x.remove()); v2Render(); setTimeout(() => v2SaleDet(id), 50);
};
window.v2Void = async id => {
  const l = ((FM && FM.lines) || []).find(x => x.id === id); if(!l) return;
  const what = (l.kind === 'ad' ? 'Ad' : 'Membership') + ' — ' + (l.biz || l.rk || '') + ' — Rs ' + N(l.amount) + ' — ' + dmy(l.ts) + ' — brought by ' + (l.code || 'PBT');
  if(!confirm('🗑️ Remove this WRONG entry from the accounts?\n\n' + what + '\n\nIt is not deleted — you can restore it from «Removed entries». Agent / Super Admin / Admin shares will be recalculated.')) return;
  const why = prompt('Reason (e.g. test entry):', 'test entry'); if(why === null) return;
  if(!confirm('Sure? Remove: ' + what)) return;
  const r = await finCall({op:'void', id, why, mon: FMON}); if(!r || r.ok === false) return alert('Could not remove: ' + ((r && r.reason) || 'network'));
  FM = r; PEOPLE = null; toast('🗑️ Removed — restore any time from «Removed entries»'); v2Render(); };
window.v2Voided = async () => {
  const r = await finCall({op:'voided'}); const L = (r && r.list) || [];
  const b = document.createElement('div'); b.className = 'v2modal'; b.onclick = e => { if(e.target === b) b.remove(); };
  b.innerHTML = `<div class="v2card en"><h2>🗃️ Removed entries</h2><div class="v2mut">These are kept safely and are not counted in any account.</div>${table(['Removed','Date','Business','Amount','Reason',''], L.map(x => `<tr><td class="n">${dmy(x.vts)}</td><td class="n">${dmy(x.ts)}</td><td>${E(x.biz || x.rk || '—')}</td><td class="n">${N(x.amount)}</td><td>${E(x.why || '')}</td><td><button class="sm" onclick="v2Unvoid('${x.id}')">↩️ Restore</button></td></tr>`), 'Nothing removed')}<div class="btns"><button class="sec" onclick="this.closest('.v2modal').remove()">✖ Close</button></div></div>`;
  document.body.appendChild(b); };
window.v2Unvoid = async id => { if(!confirm('Restore this entry into the accounts?')) return; const r = await finCall({op:'unvoid', id, mon: FMON}); if(!r || r.ok === false) return alert('Could not restore'); document.querySelectorAll('.v2modal').forEach(x => x.remove()); FM = null; PEOPLE = null; toast('↩️ Restored'); v2Render(); };
function payoutsHtml(P){
  const req = P.reqs || [];
  return `${req.length ? `<div class="v2warn">🙏 ${req.length} withdrawal requests — marked yellow below</div>` : ''}<div class="v2note">📅 Payouts between the 20th and 25th of each month, minimum Rs. 1,000 (ready balance)</div>
    ${P.list.map((p, i) => { const a = p.acct || {}; return `<div class="v2card v2pc ${p.req ? 'rq' : ''}"><div class="pch"><b>${p.kind === 'agent' ? '🤝' : p.kind === 'dev' ? '👨‍💻' : '👥'} ${E(p.name)}</b> <span class="num">${E(p.code || ph0(p.phone))}</span>${p.req ? ` <span class="v2st tr">🙏 ${Rs(p.req.amount)}</span>` : ''}</div>
      <div class="pcs"><span>Total <b class="num">${N(p.due)}</b></span><span>⏳ Google <b class="num">${N(p.pending)}</b></span><span>Paid <b class="num">${N(p.paid)}</b></span><span class="av">✅ Ready <b class="num">${N(p.avail)}</b></span></div>
      ${p.acct ? `<div class="pca">${a.qr ? `<img src="${a.qr}" onclick="v2Img(this.src)">` : ''}<div>🏦 <b>${E(a.method||'')}</b> — ${E(a.title||'')}<br><span class="num">${E(a.number||'')}</span> ${a.number ? CP(a.number) : ''}${a.iban ? `<br><span class="num">${E(a.iban)}</span> ${CP(a.iban)}` : ''}${a.bank ? '<br>' + E(a.bank) : ''}</div></div>` : '<div class="v2mut">🏦 No payment account yet</div>'}
      <div class="btns"><button onclick="v2Pay(${i})" ${p.avail > 0 ? '' : 'class="sec"'}>✅ Mark as Paid…</button>${p.kind === 'agent' ? `<button class="sec" onclick="admOpen('${E(p.code)}')">📋 Details</button>` : ''}</div></div>`; }).join('') || '<div class="v2card">No agents / co-admins yet</div>'}`;
}
let payImg = '';
window.v2Pay = i => { const p = PEOPLE.list[i], a = p.acct || {}; payImg = '';
  const box = document.createElement('div'); box.className = 'v2modal'; box.innerHTML = `<div class="v2card"><h2>✅ Payout — ${E(p.name)}</h2>
    <label>Amount</label><input id="pyA" class="num" inputmode="numeric" value="${p.avail || ''}">
    <label>Paid through</label><div class="pyCh">${['Easypaisa','JazzCash','Bank transfer','Cash'].map(m => `<button type="button" class="sec" onclick="document.getElementById('pyM').value='${m}'">${m}</button>`).join('')}</div><input id="pyM" value="${E(a.method || 'Easypaisa')}" placeholder="e.g. Easypaisa / Bank transfer">
    <label>Account / mobile number <small>(optional — can leave empty)</small></label><input id="pyN" dir="ltr" value="${E(mask(a.number || a.iban))}" placeholder="optional">
    <label>Note / TID</label><input id="pyT">
    <div class="att"><label>🖼️ Receipt Screenshot<input type="file" accept="image/*" onchange="v2PayImg(this)"></label></div><div class="prev" id="pyP"></div>
    <div class="btns"><button onclick="v2PayGo(${i})">💾 Save</button><button class="sec" onclick="this.closest('.v2modal').remove()">✖ Cancel</button></div></div>`;
  document.body.appendChild(box); };
window.v2PayImg = async inp => { const f = inp.files && inp.files[0]; if(!f) return; payImg = await shrink(f, 1100, .72); $('#pyP').innerHTML = `<img src="${payImg}">`; };
window.v2PayGo = async i => { const p = PEOPLE.list[i], amount = parseInt(enD($('#pyA').value), 10); if(!(amount > 0)) return alert('Enter amount'); if(!confirm('Paid ' + Rs(amount) + ' to ' + p.name + '?')) return;
  if(!String($('#pyM').value || '').trim()) $('#pyM').value = 'Cash';
  const r = await finCall({op:'payout', who: p.key, amount, method: $('#pyM').value, acctNo: $('#pyN').value, note: $('#pyT').value, img: payImg}); if(!r || !r.ok) return alert('Could not save');
  document.querySelector('.v2modal') && document.querySelector('.v2modal').remove(); toast('✅ Payout saved'); PEOPLE = null; v2Render(); };
window.v2Img = src => { const b = document.createElement('div'); b.className = 'v2modal'; b.onclick = () => b.remove(); b.innerHTML = `<img src="${src}" style="max-width:92vw;max-height:86vh;border-radius:12px;background:#fff">`; document.body.appendChild(b); };

/* ---------- رینڈر ---------- */
/* ===== AGP1011TU024 (مالک کا حکم، ہیلپ ڈیسک #214 — ایڈمن 2 کی دوسری تصویر): ایڈمن 2 / ایڈمن 1 ہوم ایجنٹ جیسے انداز میں، مکمل انگلش —
   Company Overview (اس مہینے)، Your Personal Share + Request Withdrawal، All Subscriptions History، My Transactions؛ تقسیم سرور (AGP1011TU023) سے */
let SPLIT_TXT = '<b>⭐ Membership (Rs 1,000)</b>: Google 15% (only Google Play; direct / cash → this 15% goes to Maintenance) · Maintenance 15% · <b>15% of the full amount to whoever brought it</b> (Agent / ADMIN1 / ADMIN2; PBT = half & half) · the remainder Super Admin / Admin 50 / 50'
  + '<br><small>Google Play 1,000 by an agent: Google 150 + Maintenance 150 + Agent 150 → 550 = Super Admin 275 + Admin 275</small>'
  + '<br><small>Direct 1,000 brought by ADMIN1: Maintenance 300 + ADMIN1 150 → 550 = 275 + 275 → Super Admin 425, Admin 275</small>'
  + '<br><b>📢 Ad</b>: Maintenance 15% (no Google) · 15% of the full amount to whoever brought it · the remainder Super Admin / Admin 50 / 50'
  + '<br><small>Ad 800 brought by ADMIN1: Maintenance 120 + ADMIN1 120 → 560 = 280 + 280 → Super Admin 400, Admin 280</small>';
const P15 = {t: 'p', v: 15}, RP = (x, d) => (x && (x.t === 'p' || x.t === 'f')) ? x : d;
const rVal = (x, amt, k) => x.t === 'f' ? Math.round(Math.max(0, +x.v || 0) * k) : Math.round(amt * Math.min(100, Math.max(0, +x.v || 0)) / 100);
const rFmt = x => x.t === 'f' ? 'Rs ' + N(x.v) : (+x.v || 0) + '%';
const RULE0 = {at: 0, google: P15, maint: P15, bring: P15, adm: [{name: 'Admin 2', t: 'p', v: 50}]};
function ruleAt(ts){ const H = (RULEH && RULEH.rules) || []; let r = null; for(const x of H) if(x.at <= ts && (!r || x.at >= r.at)) r = x; return r || RULE0; }
function splitCalc(R, kind, src, amount, price, by){   /* سرور finSplit جیسا حساب — صرف وضاحت / مثال کے لیے */
  const k = kind === 'mem' ? amount / price : 1; let left = amount; const take = n => { n = Math.max(0, Math.min(left, Math.round(n))); left -= n; return n; };
  const g = rVal(RP(R.google, P15), amount, k), m = rVal(RP(R.maint, P15), amount, k); let google = 0, maint = 0;
  if(kind === 'mem' && src === 'play'){ google = take(g); maint = take(m); } else if(kind === 'mem') maint = take(m + g); else maint = take(m);
  const bring = by === 'pbt' ? 0 : take(rVal(RP(R.bring, P15), amount, k)), rest = left;
  const adm = (R.adm || []).map(a => take(a.t === 'f' ? rVal(a, amount, k) : Math.round(rest * Math.min(100, Math.max(0, +a.v || 0)) / 100)));
  return {google, maint, bring, rest, adm, admin1: left};
}
function buildSplit(r){
  const R = r.cur, price = r.price || 1000, A = R.adm || [];
  const AN = n => String(n || '') === 'Admin 2' ? 'Admin' : n;   /* AGP#050: پرانا نام «Admin 2» → «Admin» (صرف دکھانے میں) */
  const names = A.map(a => E(AN(a.name)) + ' ' + (a.t === 'f' ? 'Rs ' + N(a.v) : rFmt(a) + ' of the remainder')).join(' · ') || 'no Admin';
  const e1 = splitCalc(R, 'mem', 'play', price, price, 'agent'), e2 = splitCalc(R, 'mem', 'direct', price, price, 'dev'), e3 = splitCalc(R, 'ad', 'direct', 800, price, 'dev');
  const adm = e => e.adm.map((v, i) => E(AN(A[i].name)) + ' ' + N(v)).join(' + ');
  return `<b>⭐ Membership (Rs ${N(price)})</b>: Google ${rFmt(RP(R.google, P15))} (only Google Play; direct / cash → this goes to Maintenance) · Maintenance ${rFmt(RP(R.maint, P15))} · <b>Bringer ${rFmt(RP(R.bring, P15))}${RP(R.bring, P15).t === 'p' ? ' of the full amount' : ''}</b> (Agent / ADMIN1 / ADMIN2; PBT = stays in the remainder) · from the remainder: ${names} · the rest Super Admin`
  + `<br><small>Google Play ${N(price)} by an agent: Google ${N(e1.google)} + Maintenance ${N(e1.maint)} + Agent ${N(e1.bring)} → ${N(e1.rest)} = ${adm(e1)}${A.length ? ' + ' : ''}Super Admin ${N(e1.admin1)}</small>`
  + `<br><small>Direct ${N(price)} brought by ADMIN1: Maintenance ${N(e2.maint)} + ADMIN1 ${N(e2.bring)} → ${N(e2.rest)} = ${adm(e2)}${A.length ? ' + ' : ''}Super Admin ${N(e2.admin1)} (Super Admin total ${N(e2.bring + e2.admin1)})</small>`
  + `<br><b>📢 Ad</b>: Maintenance ${rFmt(RP(R.maint, P15))} (no Google) · Bringer ${rFmt(RP(R.bring, P15))} · the remainder split the same way`
  + `<br><small>Ad 800 brought by ADMIN1: Maintenance ${N(e3.maint)} + ADMIN1 ${N(e3.bring)} → ${N(e3.rest)} = ${adm(e3)}${A.length ? ' + ' : ''}Super Admin ${N(e3.admin1)}</small>`
  + '<br><small>Rates change only for sales made after the change. Old sales keep the rates they had.</small>';
}
async function splitLoad(){ if(RULEH) return; try{ const r = await finCall({op: 'cur'}); if(r && r.ok){ RULEH = r; SPLIT_TXT = buildSplit(r); } }catch(e){} }
function t2(list){ return `<div class="v2tiles v2t2">${list.map(x => x.btn ? `<button class="v2tile tq" onclick="${x.btn}">${ic(x.i, 36, '#fff')}<div><span class="tl">${x.t}</span>${x.v != null ? `<b>${x.v}</b>` : ''}</div></button>`
  : `<div class="v2tile ${x.c}" ${x.go ? `onclick="${x.go}" style="cursor:pointer"` : ''}>${ic(x.i, 36, x.c === 'tw' ? '#0b2a6b' : '#fff')}<div><span class="tl">${x.t}</span><b>${x.v}</b>${x.sub ? `<div class="tsub2">${x.sub}</div>` : ''}</div></div>`).join('')}</div>`; }
const R0 = n => '<small>Rs.</small> ' + N(n);
function whoTxt(l){ return l.by === 'agent' ? E(l.code) + (l.agent ? ' — ' + E(l.agent) : '') : l.by === 'dev' ? 'DEV (Super Admin)' : l.by === 'codev' ? 'CODEV (Admin)' : 'PBT (Company)'; }
function allSubsTable(m, lim, col){
  const L = ((m && m.lines) || []).slice().reverse();
  return table(['S.No','Date','Account / Business','Type','Amount (Rs.)','Brought by','Agent','Dev. Share','Co-Dev. Share','Status'], (lim ? L.slice(0, lim) : L).map((l, i) => `<tr><td>${i+1}</td><td class="n">${dmy(l.ts)}</td><td>${E(l.biz || String(l.rk || '').split('_').pop().toUpperCase() || '—')}</td><td>${l.kind === 'ad' ? 'Ad' : (l.src === 'play' ? 'Google Play' : 'Manual')}</td><td class="n">${N(l.amount)}</td><td>${whoTxt(l)}</td><td class="n">${N(l.sh.agent)}</td><td class="n">${N(l.sh.dev)}</td><td class="n">${N(l.sh.codev)}</td><td>${l.ready ? '<span class="v2st ok">Ready</span>' : '<span class="v2st tr">Google</span>'}</td></tr>`), 'No subscriptions this month');
}
/* AGP1311FR034 (ہیلپ ڈیسک #235، ایڈمن 2، مالک کا ⚡): «Company Overview (My City Shines)» — کمپنی کی کل گنتی سرور /fin2 op=stats سے
   (Total Users = سب اکاؤنٹ Free + Paid، Total Businesses، Total Professionals — سرور My City Shines Firestore گنتا ہے، ایک گھنٹے کی کیش)؛ ہر بار ہوم کھلنے پر تازہ */
/* AGP1311FR035 (مالک کا حکم): 🔥 Firebase کوٹہ میٹر — ایڈمن 1 ہوم پر سب سے اوپر، چھوٹا: آج کی پڑھائی / لکھائی / حذف (مفت حد کے ٪)،
   اصل حالت (سرور ہر 5 منٹ ایک چھوٹی پڑھائی کر کے دیکھتا ہے — 429 = کوٹہ ختم)، کوٹہ کب نیا (Pacific آدھی رات = پاکستان دوپہر 1 / 12 بجے)۔ دبائیں تو ابھی تازہ */
let QM = null, QM_AT = 0;
function qmHtml(){
  const q = QM && QM.quota; if(!q) return '<div class="qm-l">⏳ Loading quota…</div>';
  const t = d => new Date(d).toLocaleTimeString('en-GB', {hour:'numeric', minute:'2-digit', hour12:true, timeZone:'Asia/Karachi'});
  const left = Math.max(0, q.resetAt - Date.now()), hh = Math.floor(left / 3600e3), mm = Math.floor(left % 3600e3 / 60e3);
  const bar = (lb, n, max) => { const p = Math.min(100, Math.round(n / max * 100)); const c = p >= 90 ? '#dc2626' : p >= 70 ? '#ea8a00' : '#16a34a';
    return `<div class="qm-r"><span class="qm-n">${lb}</span><div class="qm-b"><i style="width:${Math.max(2, p)}%;background:${c}"></i></div><span class="qm-v">${N(n)} <small>/ ${max/1000}k</small> <b style="color:${c}">${p}%</b></span></div>`; };
  const dead = q.live === 'quota';
  const st = dead ? `<div class="qm-st bad">⛔ Quota FULL now — app cannot load data${q.since ? ' (since ' + t(q.since) + ')' : ''}</div>` : q.live === 'ok' ? '<div class="qm-st ok">✅ Firebase working now</div>' : '<div class="qm-st">⚠️ Status unknown (' + E(q.live || '') + ')</div>';
  return `${st}${bar('📖 Reads', q.r, 50000)}${bar('✏️ Writes', q.w, 20000)}${bar('🗑️ Deletes', q.d, 20000)}
    <div class="qm-f">🔄 New quota at <b>${t(q.resetAt)}</b> (in ${hh}h ${mm}m) · checked ${t(q.liveAt || Date.now())} · <span style="opacity:.75">counts from app phones (approx.)</span></div>`;
}
async function qmLoad(fresh){
  if(!fresh && QM && Date.now() - QM_AT < 60e3) return;
  try { const r = await admCall('/mcsuse', {op:'get', fresh: !!fresh}); if(r && r.ok){ QM = r; QM_AT = Date.now(); } } catch(e){}
  const el = document.getElementById('v2qm'); if(el) el.innerHTML = qmHtml();
}
window.qmRefresh = () => { const el = document.getElementById('v2qm'); if(el) el.innerHTML = '<div class="qm-l">⏳ Checking…</div>'; qmLoad(true); };
function quotaMeter(){
  setTimeout(() => qmLoad(false), 0);
  return `<div class="v2sec v2qm" onclick="qmRefresh()" style="cursor:pointer"><div class="v2sh">🔥<b>Firebase Quota <small>(today · tap to refresh)</small></b></div><div class="v2sb" id="v2qm">${qmHtml()}</div></div>`;
}
/* AGP1711TU042 (مالک کا حکم — روز کا بیک اپ): ڈویلپر ہوم پر «💾 Daily Backup» — سرور (AIO worker cron، رات 3 بجے PKT) ہر رات سارا MCS ڈیٹا
   (سرور کی جدولیں، فائربیس کے لائیو کارڈ، appConfig، باقی کارڈوں کی نقل) ایک فائل میں، 30 دن؛ یہاں فہرست، ⬇️ ڈاؤن لوڈ، 📤 Google Drive (فون کا شیئر)، ابھی بنائیں */
let BK = null;
function bkInfoTxt(x){ const i = x.info || {}, t = i.tables || {}; const cards = (i.dirCards || 0) + (i.servicesLive || 0) + (i.doctorsLive || 0);
  return `${N(cards)} cards • ${N(t.mcsuser || 0)} accounts • ${N(t.prof || 0)} memberships • ${N(t.sale || 0)} sales • ${(x.len * 0.75 / 1024 / 1024).toFixed(1)} MB${i.fsErr ? ' • ⚠️ Firebase: ' + E(i.fsErr) : ''}`; }
function bkHtml(){
  if(!BK) return '<div class="qm-l">⏳ Loading…</div>';
  const L = BK.list || [], x = L[0];
  if(!x) return '<div class="qm-l">No backup yet — first one tonight at 3:00 AM, or tap «Make backup now».</div><button class="bk-b" onclick="event.stopPropagation();bkRun()">💾 Make backup now</button>';
  const age = (Date.now() - x.at) / 3600e3, ok = age < 30;
  return `<div class="qm-st ${ok ? 'ok' : 'bad'}">${ok ? '✅' : '⚠️'} Last backup: <b>${dmy(x.at)}</b> ${new Date(x.at).toLocaleTimeString('en-GB', {hour:'numeric', minute:'2-digit', hour12:true, timeZone:'Asia/Karachi'})} — ${L.length} day(s) saved (last 30 kept)</div>
    <div class="qm-f">${bkInfoTxt(x)}</div>
    <div class="bk-row"><button class="bk-b" onclick="event.stopPropagation();bkAll()">📂 All backups</button><button class="bk-b" onclick="event.stopPropagation();bkSave('${x.day}', 1)">📤 Save to Google Drive</button></div>`;
}
async function bkLoad(){ try { const r = await admCall('/mcsbackup', {op:'list'}); if(r && r.ok) BK = r; } catch(e){} const el = document.getElementById('v2bk'); if(el) el.innerHTML = bkHtml(); }
window.bkRun = async () => { const el = document.getElementById('v2bk'); if(el) el.innerHTML = '<div class="qm-l">⏳ Making backup… (up to a minute)</div>';
  try { const r = await admCall('/mcsbackup', {op:'run'}); toast(r && r.ok ? '✅ Backup made' : '⚠️ Backup failed'); } catch(e){ toast('⚠️ Backup failed'); } bkLoad(); };
async function bkFile(day){ const r = await admCall('/mcsbackup', {op:'get', day}); if(!r || !r.ok) throw new Error('none');
  const b = atob(r.data), u = new Uint8Array(b.length); for(let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return new File([u], `MCS-backup-${day}.json.gz`, {type:'application/gzip'}); }
window.bkSave = async (day, share) => {
  toast('⏳ Preparing backup file…');
  let f; try { f = await bkFile(day); } catch(e){ return toast('⚠️ Could not get the backup'); }
  if(share && navigator.canShare && navigator.canShare({files:[f]})){
    /* فائل لانے کے بعد فون کی اجازت ختم ہو سکتی ہے — اس لیے «ابھی محفوظ کریں» دوسرا دبانا */
    const o = document.createElement('div'); o.className = 'bk-ov'; o.innerHTML = `<div class="bk-box"><b>📤 Save to Google Drive</b><p>File ready: ${E(f.name)} (${(f.size / 1024 / 1024).toFixed(1)} MB).<br>Tap the button, then choose <b>Drive</b> → folder «MCS Backup» → Save.</p><button class="bk-b">📤 Save now</button> <button class="bk-b bk-x">✖ Close</button></div>`;
    o.querySelector('.bk-x').onclick = () => o.remove();
    o.querySelector('.bk-b').onclick = async () => { try { await navigator.share({files:[f], title:f.name}); } catch(e){} o.remove(); };
    document.body.appendChild(o); return;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  toast('⬇️ Downloaded: ' + f.name);
};
window.bkAll = () => {
  const L = (BK && BK.list) || [], o = document.createElement('div'); o.className = 'bk-ov';
  o.innerHTML = `<div class="bk-box"><b>📂 Daily backups (last 30 days)</b><p>Each file has everything: accounts, memberships, sales, agents, settings and all cards. Keep a copy in Google Drive.</p>
    <div class="bk-list">${L.map(x => `<div class="bk-it"><div><b>${dmy(x.at)}</b><small>${bkInfoTxt(x)}</small></div><button class="bk-b" onclick="bkSave('${x.day}', 0)">⬇️</button><button class="bk-b" onclick="bkSave('${x.day}', 1)">📤</button></div>`).join('') || '<p>No backup yet.</p>'}</div>
    <button class="bk-b" onclick="this.closest('.bk-ov').remove();bkRun()">💾 Make backup now</button> <button class="bk-b bk-x" onclick="this.closest('.bk-ov').remove()">✖ Close</button></div>`;
  document.body.appendChild(o);
};
function backupCard(){ setTimeout(bkLoad, 0);
  return `<div class="v2sec v2qm"><div class="v2sh">💾<b>Daily Backup <small>(every night 3:00 AM)</small></b></div><div class="v2sb" id="v2bk">${bkHtml()}</div></div>`; }
let COST = null, COST_AT = 0;
function coTiles(){
  const x = COST || {}, v = n => n == null ? '…' : N(n);
  return [
    {c:'tb', i:'users', t:'Total Users', v:v(x.users), s: x.users == null ? 'Loading…' : `(Free ${N(x.free)} + Paid ${N(x.paid)})`},
    {c:'tg', i:'shop', t:'Total Businesses', v:v(x.biz), s:'Business profiles'},
    {c:'tp', i:'prof', t:'Total Professionals', v:v(x.pro), s:'Professional profiles'}]
    .map(t => `<div class="v2tile ${t.c}">${ic(t.i, 30, '#fff')}<div><span class="tl">${t.t}</span><b>${t.v}</b><span class="tsub2">${t.s}</span></div></div>`).join('');
}
async function coLoad(){
  if(COST && Date.now() - COST_AT < 60e3) return;
  try { const r = await finCall({op:'stats'}); if(r && r.ok){ COST = r; COST_AT = Date.now(); } } catch(e){}
  const el = document.getElementById('v2co'); if(el) el.innerHTML = coTiles();
}
function companyOverview(){
  setTimeout(coLoad, 0);
  return `<div class="v2sec v2ov"><div class="v2sh">${ic('coins', 28)}<b>Company Overview <small>(My City Shines)</small></b></div><div class="v2sb">
    <div class="v2tiles v2t3" id="v2co">${coTiles()}</div></div></div>`;
}
function overview(m){
  /* AGP1211TH033 (ہیلپ ڈیسک #228، مالک کا ⚡): «MCS Earnings» — سبسکرپشن کی آمدن، اشتہار کی آمدن، دونوں کا جوڑ؛ «MCS Share» — گوگل + مینٹیننس،
     ایجنٹ، ایڈمن 2، ایڈمن 1؛ ہر ڈبے کے نیچے اس کی مختصر تفصیل (tsub2)، دبانے پر پوری تفصیل (v2Det)۔ حساب سرور کا — یہاں صرف جوڑ */
  const T = (m && m.totals) || {}, L = (m && m.lines) || [], mem = L.filter(l => l.kind === 'mem'), ad = L.filter(l => l.kind === 'ad');
  const sum = (a, f) => a.reduce((x, l) => x + (Number(typeof f === 'function' ? f(l) : l[f]) || 0), 0), sh = k => l => (l.sh || {})[k] || 0;
  const memAmt = sum(mem, 'amount'), adAmt = sum(ad, 'amount'), play = mem.filter(l => l.src === 'play');
  const nAg = new Set(L.filter(l => sh('agent')(l) > 0).map(l => l.code)).size, nAgS = L.filter(l => sh('agent')(l) > 0).length;
  const tile = x => `<div class="v2tile ${x.c} v2tap" onclick="v2Det('${x.d}')">${ic(x.i, 34, '#fff')}<div><span class="tl">${x.t}</span><b>${x.v}</b><span class="tsub2">${x.s} ›</span></div></div>`;
  return `<div class="v2sec v2ov"><div class="v2sh">${ic('coins', 28)}<b>MCS Earnings <small>(${monName(FMON)} — My City Shines)</small></b><button onclick="v2Go('acc')">View All →</button></div>
    <div class="v2sb"><details class="v2spd"><summary>👁️ View split rules — how the money is divided</summary><div class="v2split en">⚖️ ${SPLIT_TXT}</div></details>
    <div class="v2tiles v2t4">${[
      {c:'tb', i:'users', t:'Total<br>Subscriptions', v:N(mem.length), d:'subs', s:`▶️ Play ${play.length} • 💵 Direct ${mem.length - play.length}`},
      {c:'tg', i:'coins', t:'Total Subscription<br>Amount', v:R0(memAmt), d:'subamt', s:`▶️ ${Rs(sum(play, 'amount'))} • 💵 ${Rs(memAmt - sum(play, 'amount'))}`},
      {c:'to', i:'bars', t:'Total<br>Ads', v:N(ad.length), d:'ads', s:ad.length ? `Last: ${dmy(ad[ad.length - 1].ts)}` : 'No ads this month'},
      {c:'tp', i:'coins', t:'Total Ads<br>Amount', v:R0(adAmt), d:'ads', s:'Maintenance 15% + bringer 15%'}].map(tile).join('')}</div>
    <div class="v2gt v2tap" onclick="v2Det('gross')">${ic('wallet', 36, '#7c2d12')}<div class="gtl"><b>Total Amount</b><span>(Subscriptions + Ads)</span><small>⭐ ${Rs(memAmt)} + 📢 ${Rs(adAmt)} ›</small></div><div class="gtv">${R0(memAmt + adAmt)}</div></div>
    </div></div>
    <div class="v2sec v2ov"><div class="v2sh">${ic('bars', 28)}<b>MCS Share <small>(${monName(FMON)})</small></b></div><div class="v2sb">
    <div class="v2tiles v2t4">${[
      {c:'tc', i:'wallet', t:'Google +<br>Maintenance', v:R0((T.google || 0) + (T.maint || 0)), d:'gm', s:`Google ${Rs(T.google || 0)} • Maint. ${Rs(T.maint || 0)}`},
      {c:'tp', i:'users', t:'Agents<br>Commission', v:R0(T.agent || 0), d:'agent', s:nAg ? `${nAg} agent(s) • ${nAgS} sale(s)` : 'No agent sale this month'},
      {c:'tg', i:'user', t:'Admin<br>Share', v:R0(T.codev || 0), d:'codev', s:`${L.filter(l => sh('codev')(l) > 0).length} sale(s) • tap for how`},
      {c:'tb', i:'user', t:'Super Admin<br>Share', v:R0(T.dev || 0), d:'dev', s:`${L.filter(l => sh('dev')(l) > 0).length} sale(s) • tap for how`}].map(tile).join('')}</div></div></div>`;
}
function profCard(name, type, idLbl, id, ref){
  const pr = photo();
  return `<div class="v2card v2pc2"><div class="v2ph" onclick="v2Go('prof')"><img src="${pr || 'img/avatar.png'}"></div>
    <div class="pci"><div class="anm">${E(name)}</div><div class="aty">Account Type: <b>${type}</b></div><div class="aact"><span>${ic('check', 16, '#fff')} ${type}</span></div></div>
    <div class="pcr"><div class="aid">${idLbl}: <span>${E(id)}</span></div>${ref ? `<div class="v2ref2"><span>Referral Code:</span><button class="rc" onclick="cpy('${E(ref)}')">${E(ref)} ${ic('copy', 18)}</button></div>` : ''}</div></div>`;
}
function cdHome(f, m, c){
  const cur = (f.months || []).find(x => x.mon === FMON) || {amt: 0};
  return `${profCard((CDV && CDV.name) || 'Admin', 'Admin', 'Admin ID', ph0(c.phone), 'CODEV')}
    <div class="v2sec"><div class="v2sh">${ic('user', 28)}<b>Your Personal Share <small>(${E((CDV && CDV.name) || '')})</small></b></div><div class="v2sb">
    ${t2([{c:'tp', i:'coins', t:'Admin Share<br>(This Month)', v:R0(cur.amt), go:"v2Det('codev')"}, {c:'tb', i:'bars', t:'Total<br>Earnings', v:R0(f.due), sub:'Ready: ' + Rs(f.ready), go:"v2Det('cdearn')"}, {c:'to', i:'wallet', t:'Total<br>Withdrawals', v:R0(f.paid), go:"v2Det('cdpaid')"}, {c:'tw', i:'wallet', t:'Your Balance', v:R0(f.balance), go:"v2Det('cdbal')"}, {btn:'v2WdReq()', i:'send', t:'Request<br>Withdrawal'}])}
    ${f.req ? `<div class="v2ok en">⏳ Withdrawal request of <b class="num">${Rs(f.req.amount)}</b> sent on ${dmy(f.req.ts)} — Pending</div>` : ''}</div></div>
    <div class="v2card"><div class="v2list"><button onclick="v2Propose()">📝 Propose a change (Super Admin approves)</button><button onclick="v2MyPend()">📋 My requests</button></div></div>
    ${sec('cal', 'My Businesses <small>(brought by Admin)</small>', allSubsTable(Object.assign({}, m, {lines: ((m && m.lines) || []).filter(l => l.by === 'codev' || /ADMIN2|CODEV|AG002/i.test(String(l.code || '')))}), 10))}
    ${sec('wallet', 'My Personal Transactions <small>(Withdrawals)</small>', wdTable(f, 3), 'wd')}`;
}
function devHome(m, P, reqs, owe){
  const T = (m && m.totals) || {}, L = (P && P.list) || [], paid = L.reduce((a, p) => a + (p.paid || 0), 0);
  return `${profCard('PBT Code Labs', 'Super Admin', 'Super Admin ID', 'DEV', 'DEV')}
    ${quotaMeter()}
    ${backupCard()}
    ${companyOverview()}
    ${overview(m)}
    <div class="v2sec"><div class="v2sh">${ic('user', 28)}<b>Your Personal Share <small>(Super Admin)</small></b></div><div class="v2sb">
    ${t2([{c:'tp', i:'coins', t:'Super Admin Share<br>(This Month)', v:R0(T.dev || 0), go:"v2Det('dev')"}, {c:'tb', i:'bars', t:'Admin Share<br>(This Month)', v:R0(T.codev || 0), go:"v2Det('codev')"}, {c:'tg', i:'check', t:m && m.recv ? '✅ Received<br>from Google' : '⏳ Pending<br>from Google', v:R0(m ? (m.recv ? m.recv.amount : m.play - m.gEst) : 0), go:"v2Det('google')"}, {c:'to', i:'wallet', t:'Total Paid<br>to Team', v:R0(paid), go:"v2Det('paid')"}, {c:'tw', i:'wallet', t:'Ready — To Pay', v:R0(owe), go:"v2Det('ready')"}, {btn:"v2Go('pay')", i:'send', t:'Withdrawal<br>Requests', v: String(reqs)}])}</div></div>
    ${sec('cal', 'All Subscriptions History <small>(Company Record)</small>', allSubsTable(m, 5), 'acc')}
    <div class="v2card"><div class="v2list"><button onclick="v2Go('acc')">💰 This month's accounts / Google receipt / Ads</button><button onclick="v2Go('pay')">✅ Payouts — accounts and QR</button><button onclick="admInbox()">💬 All Chats</button><button onclick="v2Go('agents')">🤝 Agents</button><button onclick="v2Pend()">🛡️ Approvals — Admin requests</button><button onclick="v2Reports()">📊 Reports</button><button onclick="v2Admins()">👥 Admins & Permissions</button><button onclick="v2Rates()">⚖️ Share Rates — % or fixed</button></div></div>`;
}
async function v2Render(){
  const rk = ROLEK();
  await splitLoad();
  try{
    if(rk === 'agent'){
      if(!S){ const me = ls.get('me'); if(!me || !me.pin) return agLogin(); const r = await post('/agportal', {phone: me.phone, pin: me.pin}); if(!r.ok){ ls.set('me', {phone: me.phone}); return agLogin('❌ Wrong PIN'); } S = r; }
      const f = S.fin || {due: S.due, paid: S.paidOut, balance: S.balance, pays: S.pays, months: []};
      const body = TAB === 'subs' ? subsFull(S.refs)
        : TAB === 'wd' ? wdFull(f)
        : TAB === 'tx' ? txFull(f)
        : TAB === 'earn' ? earnHtml(f) + stmtBtn()
        : TAB === 'prof' ? agProf(S) + profHtml(S.agent.name, '', f.acct)
        : agHome(S);
      page('agent', body); badge(S.unread); if(TAB === 'home' || TAB === 'prof') v2Qr(S.agent.code); return;
    }
    if(rk === 'codev'){
      if(!CDME && !(await cdLoad())) return cdLogin('Please log in again');
      const c = ls.get('cd') || {}; FMON = FMON || monNow();
      if((TAB === 'acc' || TAB === 'home') && !FM) FM = await post('/fin2', {as:'cd', phone: c.phone, pin: c.pin, op:'month', mon: FMON});
      const f = CDME;
      const body = TAB === 'acc' ? monthHtml(FM, true)
        : TAB === 'wd' ? wdFull(f)
        : TAB === 'tx' ? txFull(f)
        : TAB === 'earn' ? earnHtml(f) + stmtBtn()
        : TAB === 'prof' ? profHtml((CDV && CDV.name) || 'Admin', `<div class="v2mut">📱 <span class="num">${E(ph0(c.phone))}</span></div>`, f.acct)
        : f.noPerm ? '<div class="v2card en">🔒 Super Admin has not given you permission to see accounts. Ask Super Admin if you need it.</div>' : cdHome(f, FM, c);
      page('codev', body); badge(f.unread); return;
    }
    FMON = FMON || monNow();
    if((TAB === 'acc' || TAB === 'home') && !FM) FM = await finCall({op:'month', mon: FMON});
    if((TAB === 'pay' || TAB === 'home' || TAB === 'acc') && !PEOPLE) PEOPLE = await finCall({op:'people'});
    if(!FM || FM.ok === false || !PEOPLE || PEOPLE.ok === false){ return admLogin('Please log in again'); }
    const reqs = (PEOPLE.reqs || []).length, owe = PEOPLE.list.reduce((a, p) => a + (p.avail || 0), 0);
    const body = TAB === 'acc' ? monthHtml(FM, false)
      : TAB === 'pay' ? payoutsHtml(PEOPLE)
      : TAB === 'agents' ? '<div id="v2ag"><div class="v2card">⏳ …</div></div>'
      : TAB === 'prof' ? profHtml('Super Admin — PBT Code Labs', '<div class="v2mut">👨‍💻 All agents, accounts and payouts</div><button class="sec" style="margin-top:6px" onclick="v2Pend()">🛡️ Approvals</button><button class="sec" style="margin-top:6px" onclick="v2Reports()">📊 Reports</button><button class="sec" style="margin-top:6px" onclick="v2Admins()">👥 Admins & Permissions</button><button class="sec" style="margin-top:6px" onclick="v2Rates()">⚖️ Share Rates</button><button class="sec" style="margin-top:6px" onclick="v2Log()">📜 Accounts Audit Log</button>', false)
      : devHome(FM, PEOPLE, reqs, owe);
    page('dev', body); if(TAB === 'acc') mcsAdsLoad();
    if(TAB === 'agents'){ const sv = app.innerHTML; await admHome(); const inner = app.innerHTML; app.innerHTML = sv; const el = $('#v2ag'); if(el) el.innerHTML = inner; }
  }catch(e){ app.innerHTML = `<div class="v2wrap">${hero(rk)}<div class="v2body"><div class="v2card">📶 No internet — <button onclick="v2Render()">🔄 Retry</button></div></div>${navBar(rk)}</div>`; }
}
window.v2Render = v2Render;
window.v2Go = t => { if(ROLEK() === 'codev' && (t === 'acc' || t === 'pay' || t === 'agents')) t = 'home';   /* AGP1511SU037 */ TAB = t; if(t === 'home'){ FM = FM && FM.mon === FMON ? FM : null; } v2Render(); };
window.v2Refresh = async () => { S = null; CDME = null; FM = null; PEOPLE = null; v2Render(); };
window.v2Logout = () => { if(!confirm('Log out?')) return; if(ROLE === 'admin'){ ls.del('admPps'); ls.del('admRt'); admTok = null; } else if(ROLE === 'codev'){ const c = ls.get('cd') || {}; ls.set('cd', {phone: c.phone}); CDV = null; } else { const m = ls.get('me') || {}; ls.set('me', {phone: m.phone}); } S = null; CDME = null; FM = null; PEOPLE = null; TAB = 'home'; ppScreen(ROLEK()); };
window.v2Bell = async () => { const rk = ROLEK(); if(rk === 'dev') return admInbox();
  const r = await finCall({op:'notes'}); const L = (r && r.list) || [];
  const b = document.createElement('div'); b.className = 'v2modal'; b.onclick = e => { if(e.target === b) b.remove(); };
  b.innerHTML = `<div class="v2card"><h2>🔔 Notifications</h2>${L.map(n => `<div class="v2nt ${n.rd ? '' : 'nw'}"><div>${E(n.text)}</div><small class="num">${new Date(n.ts).toLocaleString('en-GB')}</small></div>`).join('') || '<div class="v2mut">No notifications yet</div>'}
    <div class="btns"><button onclick="this.closest('.v2modal').remove();v2Chat()">💬 Chat with Super Admin</button><button class="sec" onclick="this.closest('.v2modal').remove()">✖ Close</button></div></div>`;
  document.body.appendChild(b); badge(0); if(S) S.unread = 0; if(CDME) CDME.unread = 0; };
window.v2Chat = () => { const rk = ROLEK(); if(rk === 'dev') return admInbox(); if(rk === 'codev'){ const c = ls.get('cd') || {}; CDV = CDV || {phone: c.phone, pin: c.pin}; return cdChatView(); } agRender(); setTimeout(() => { const c = $('#chat'); if(c) c.scrollIntoView({block:'center'}); }, 60); };
window.v2Proof = () => { agRender(); setTimeout(() => { const el = $('#pfRk'); if(el) el.scrollIntoView({block:'center'}); }, 60); };
window.v2Menu = () => { const rk = ROLEK(); const b = document.createElement('div'); b.className = 'v2modal'; b.onclick = e => { if(e.target === b) b.remove(); };
  b.innerHTML = `<div class="v2card v2menu">${NAV[rk].map(([k, t, i]) => `<button onclick="this.closest('.v2modal').remove();v2Go('${k}')">${ic(i, 22)} ${t}</button>`).join('')}<button onclick="this.closest('.v2modal').remove();v2Chat()">💬 Chat</button><button onclick="this.closest('.v2modal').remove();openHelpDesk()">🛠️ Help Desk</button><button onclick="this.closest('.v2modal').remove();v2Refresh()">🔄 Refresh</button><button onclick="roleSwitch()">🔄 Switch Login</button></div>`;
  document.body.appendChild(b); };
function v2Qr(code){ const el = $('#v2qr'); if(!el) return; const draw = () => { try{ el.innerHTML = ''; new QRCode(el, {text: refLink(code), width: 256, height: 256, correctLevel: QRCode.CorrectLevel.M}); }catch(e){} };
  if(window.QRCode) return draw(); const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js'; s.onload = draw; document.head.appendChild(s); }
window.v2QrBig = () => { const c = $('#v2qr canvas') || $('#v2qr img'); if(c) v2Img(c.toDataURL ? c.toDataURL() : c.src); };

/* پرانے کام نئے ڈیزائن میں — agLoad / admHome / admFin / cd کی جگہ */
const oldAgRender = window.agRender;
window.agLoad = async function(extra){ const me = ls.get('me'); if(!me || !me.pin) return agLogin();
  if(extra){ const r = await post('/agportal', Object.assign({phone: me.phone, pin: me.pin}, extra)); if(r && r.ok){ S = r; return oldAgRender(); } }
  S = null; TAB = TAB || 'home'; return v2Render(); };
window.agRender = function(){ oldAgRender(); const c = document.querySelector('#app'); c.insertAdjacentHTML('afterbegin', `<div class="v2wrap">${hero('agent')}</div><div class="v2back"><button onclick="v2Go('home')">‹ Home</button></div>`); };
const oldAdmFin = window.admFin;
window.admFin = function(mon){ if(CDV && !document.querySelector('.v2wrap .v2nav')){ CDME = null; TAB = 'home'; return v2Render(); } if(!CDV){ TAB = 'acc'; FMON = mon || FMON; FM = null; return v2Render(); } return oldAdmFin(mon); };
window.v2AdmStart = () => { TAB = 'home'; return v2Render(); };

/* ---------- لاگ اِن (تصویر جیسا) ---------- */
window.ppScreen = function(role, msg, needPhone){
  const rk = role === 'dev' ? 'dev' : role === 'codev' ? 'codev' : 'agent', T = LTITLE[rk];
  app.innerHTML = `<div class="v2wrap v2login"><div class="v2lhero"><img src="img/head-login.jpg" alt="My City Shines" draggable="false">${rk !== 'agent' ? `<div class="lpill"><span>🤝</span>${LPILL[rk]}</div>` : ''}</div>
    <div class="v2lcard"><div class="lhead"><img src="img/avatar.png" alt=""><div class="lsep"></div><div><div class="lt">${T[0]}</div><div class="lu">${T[1]}</div><div class="lsw"></div></div></div>
      <div class="lf">${ic('lock', 26)}<i></i><input id="ppPin" type="password" inputmode="numeric" autocomplete="one-time-code" dir="ltr" maxlength="6" placeholder="${FIELD[rk]} (6-digit PIN)" oninput="this.value=enD(this.value).slice(0,6)"><button class="eye" onclick="const i=$('#ppPin');i.type=i.type==='password'?'text':'password'" aria-label="show">${ic('eye', 26)}</button></div>
      ${needPhone ? `<div class="lf">📱<i></i><input id="ppPh" inputmode="tel" dir="ltr" placeholder="Mobile 03xx xxxxxxx"></div>` : ''}
      <label class="lrem"><input type="checkbox" id="ppRem" ${ls.get('rem', true) ? 'checked' : ''}> Remember me — don't ask PIN next time</label>
      <div class="err">${E(msg || '')}</div>
      <div class="lbtn"><button class="lin" onclick="ppGo('${rk}')">${ic('login', 30)} Login</button><button class="lex" onclick="roleSwitch()">${ic('exit', 30)} Exit</button></div>
      <button class="lfg" onclick="ppForgot('${rk}')">🔑 Forgot PIN?</button><div id="fpBox"></div>
      <div class="lauth"><i></i>${ic('users', 26)} <span>${AUTH[rk]}</span><i></i></div></div>
    <img class="v2wave" src="img/wave.jpg" alt=""></div>`;
  const el = $('#ppPin'); if(el){ el.focus(); el.addEventListener('input', () => { if(el.value.length === 6 && !$('#ppPh')) ppGo(rk); }); el.addEventListener('keydown', e => { if(e.key === 'Enter') ppGo(rk); }); }
};
window.rolePick = function(){
  const b = (r, ic2, t) => `<button class="v2role" onclick="roleGo('${r}')"><span>${ic2}</span>${t}</button>`;
  app.innerHTML = `<div class="v2wrap v2login"><div class="v2lhero"><img src="img/head-login.jpg" alt="My City Shines"><div class="lpill"><span>🤝</span>MCS Agent</div></div>
    <div class="v2lcard"><div class="lt" style="text-align:center;margin-bottom:6px">👋 Welcome — choose your login</div>
      ${b('agent','🤝','MCS Agent')}${b('admin','👨‍💻','Super Admin (Owner)')}${b('codev','👥','Admin')}
      <div class="lauth"><i></i>${ic('users', 26)} <span>Authorized Members Only</span><i></i></div></div><img class="v2wave" src="img/wave.jpg" alt=""></div>`;
};
/* پرانی اسکرینیں (چیٹ، ایجنٹ کی تفصیل، سال، PIN بنانا…) کے اوپر «‹ Home» */
(function(){
  const app = document.getElementById('app');
  new MutationObserver(() => {
    if(app.querySelector('.v2wrap, .v2back, #ppPin, #ppY, #dpP, #ae')) return;
    app.insertAdjacentHTML('afterbegin', '<div class="v2back"><button onclick="v2Go(\'home\')">‹ Home</button></div>');
  }).observe(app, {childList: true});
/* ===== AGP1111WE030 (مالک کا حکم): ہر ڈبہ دبائیں تو اس رقم کی پوری تفصیل — کس کاروبار سے، کیسے بنی، کس کو کتنی ادا ہوئی (نیا حساب نہیں — سرور کی لائنیں / ادائیگیاں) ===== */
function _detLines(){ return ((FM && FM.lines) || []).slice().sort((a, b) => a.ts - b.ts); }
function _detBiz(l){ return E(l.biz || String(l.rk || '').split('_').pop().toUpperCase() || '—') + (l.subid ? `<br><small class="num">${E(l.subid)}</small>` : ''); }
function _detType(l){ return l.kind === 'ad' ? '📢 Ad' : (l.src === 'play' ? '▶️ Google Play' : '💵 Direct'); }
function _detHow(l){ const sh = l.sh || {}, R = ruleAt(l.ts || 0), price = (RULEH && RULEH.price) || 1000, A = R.adm || [];
  const base = (l.amount || 0) - (sh.google || 0) - (sh.maint || 0), br = l.by === 'pbt' ? 0 : Math.min(base, rVal(RP(R.bring, P15), l.amount || 0, (l.kind === 'ad' ? 1 : (l.amount || 0) / price)));
  return `<small class="dhow">${N(l.amount)}${sh.google ? ' − Google ' + N(sh.google) : ''} − Maint. ${N(sh.maint || 0)} − ${rFmt(RP(R.bring, P15))} to ${whoTxt(l)} ${N(br)} = ${N(base - br)} → ${A.map(a => E(a.name) + ' ' + rFmt(a)).join(' / ') || 'Super Admin'}${A.length ? ' / rest Super Admin' : ''}</small>`; }
function _detSum(rows, col){ return rows.reduce((a, l) => a + (typeof col === 'function' ? col(l) : ((l.sh || {})[col] || 0)), 0); }
function _detOpen(title, sub, html){
  const box = document.createElement('div'); box.className = 'v2modal'; box.onclick = e => { if(e.target === box) box.remove(); };
  box.innerHTML = `<div class="v2card en v2det"><div class="v2dh"><b>${title}</b><button onclick="this.closest('.v2modal').remove()">✖</button></div>${sub ? `<div class="v2ds">${sub}</div>` : ''}${html}</div>`;
  document.body.appendChild(box);
}
function _detTable(rows, cols, totalLbl){
  const tot = cols.map(c => c.sum ? _detSum(rows, c.sum) : null);
  return table(['#'].concat(cols.map(c => c.h)), rows.map((l, i) => `<tr onclick="${l.id ? `this.closest('.v2modal').remove();v2SaleDet('${l.id}')` : ''}" style="cursor:pointer"><td>${i + 1}</td>${cols.map(c => `<td class="${c.n ? 'n' : ''}">${c.f(l)}</td>`).join('')}</tr>`)
    .concat(rows.length ? [`<tr class="tot"><td></td>${cols.map((c, j) => `<td class="${c.n ? 'n' : ''}">${j === 0 ? '<b>' + (totalLbl || 'Total') + '</b>' : tot[j] != null ? '<b>' + N(tot[j]) + '</b>' : ''}</td>`).join('')}</tr>`] : []), 'Nothing in this month');
}
async function v2Det(k){
  const L = _detLines(), mon = monName(FMON), T = (FM && FM.totals) || {};
  const cDate = {h:'Date', f:l => dmy(l.ts)}, cBiz = {h:'Business', f:_detBiz}, cType = {h:'Type', f:_detType}, cAmt = {h:'Amount', f:l => N(l.amount), n:1, sum:l => l.amount || 0}, cWho = {h:'Brought by', f:whoTxt};
  if(k === 'subs'){ const R = L.filter(l => l.kind === 'mem'); return _detOpen('👥 Total Subscriptions — ' + mon, R.length + ' memberships sold this month. Tap a row for full details.', _detTable(R, [cDate, cBiz, cType, cAmt, cWho])); }
  if(k === 'subamt'){ const R = L.filter(l => l.kind === 'mem'), pl = R.filter(l => l.src === 'play');
    return _detOpen('⭐ Total Subscription Amount — ' + mon, `${R.length} membership(s) = <b>${Rs(_detSum(R, l => l.amount))}</b> • ▶️ Google Play ${pl.length} = ${Rs(_detSum(pl, l => l.amount))} • 💵 Direct ${R.length - pl.length} = ${Rs(_detSum(R.filter(l => l.src !== 'play'), l => l.amount))}. Tap a row for full details.`, _detTable(R, [cDate, cBiz, cType, cAmt, cWho])); }
  if(k === 'ads'){ const R = L.filter(l => l.kind === 'ad');
    return _detOpen('📢 Ads — ' + mon, `${R.length} ad(s) = <b>${Rs(_detSum(R, l => l.amount))}</b>. On ads there is no Google cut: Maintenance 15% + bringer 15%, the rest half & half Super Admin / Admin. Tap a row for full details.`, _detTable(R, [cDate, cBiz, cAmt, cWho, {h:'Maint.', f:l => N((l.sh || {}).maint || 0), n:1, sum:'maint'}, {h:'Dev.', f:l => N((l.sh || {}).dev || 0), n:1, sum:'dev'}, {h:'Co-Dev.', f:l => N((l.sh || {}).codev || 0), n:1, sum:'codev'}])); }
  if(k === 'gross'){ const mem = L.filter(l => l.kind === 'mem'), ad = L.filter(l => l.kind === 'ad');
    return _detOpen('💰 Total Amount — ' + mon, `⭐ Memberships ${mem.length} = <b>${Rs(_detSum(mem, l => l.amount))}</b> • 📢 Ads ${ad.length} = <b>${Rs(_detSum(ad, l => l.amount))}</b> • ▶️ Google Play ${Rs(_detSum(L.filter(l => l.src === 'play'), l => l.amount))} • 💵 Direct / cash ${Rs(_detSum(L.filter(l => l.src !== 'play'), l => l.amount))}`, _detTable(L, [cDate, cBiz, cType, cAmt, cWho])); }
  if(k === 'gm'){ return _detOpen('🏦 Google + Maintenance — ' + mon, `Google 15% only on Google Play sales${FM && FM.recv ? ` (Google actually paid ${Rs(FM.recv.amount)} on ${dmy(FM.recv.ts)})` : ' (Google has not paid yet — estimate)'}. Maintenance 15% on every sale (on direct sales the Google 15% also goes to Maintenance).`,
      _detTable(L, [cDate, cBiz, cType, cAmt, {h:'Google', f:l => N((l.sh || {}).google || 0), n:1, sum:'google'}, {h:'Maintenance', f:l => N((l.sh || {}).maint || 0), n:1, sum:'maint'}])); }
  if(k === 'agent'){ const R = L.filter(l => (l.sh || {}).agent > 0), by = {}; R.forEach(l => { const kk = l.code || '?'; by[kk] = by[kk] || {n: l.agent || '', a: 0, c: 0}; by[kk].a += l.sh.agent; by[kk].c++; });
    return _detOpen('🤝 Agents Commission — ' + mon, Object.keys(by).length ? Object.entries(by).map(([c, x]) => `<b>${E(c)}</b> ${E(x.n)}: ${x.c} sale(s) = <b>${Rs(x.a)}</b>`).join(' • ') : 'No agent brought a business this month (ADMIN1 / ADMIN2 / PBT shares are not agent commission).',
      _detTable(R, [cDate, cBiz, cWho, cAmt, {h:'Commission', f:l => N(l.sh.agent), n:1, sum:'agent'}])); }
  if(k === 'dev' || k === 'codev'){ const key = k, R = L.filter(l => (l.sh || {})[key] > 0), own = R.filter(l => l.by === key), half = R.filter(l => l.by === 'pbt');
    return _detOpen((k === 'dev' ? '👨‍💻 Super Admin' : '👥 Admin') + ' Share — ' + mon,
      `Total <b>${Rs(_detSum(R, key))}</b> from ${R.length} sale(s). Every sale: the remainder after Google, Maintenance and the bringer's 15% is split 50 / 50. ${own.length ? `Brought by ${k === 'dev' ? 'ADMIN1' : 'ADMIN2'} himself: ${own.length} (gets the 15% bringer share too). ` : ''}${half.length ? `Brought by PBT: ${half.length} (bringer share half & half). ` : ''}Tap a row for full details.`,
      _detTable(R, [cDate, cBiz, cType, cAmt, cWho, {h:k === 'dev' ? 'Dev. Share' : 'Co-Dev. Share', f:l => N(l.sh[key]) + '<br>' + _detHow(l), n:1, sum:key}])); }
  if(k === 'google'){ const R = L.filter(l => l.src === 'play');
    return _detOpen('▶️ Google Play — ' + mon, FM && FM.recv ? `✅ Google paid <b>${Rs(FM.recv.amount)}</b> into the bank on ${dmy(FM.recv.ts)}. Play sales ${Rs(FM.play || 0)} → Google kept ${Rs((FM.play || 0) - FM.recv.amount)}.` : `⏳ Google pays between the 15th and 20th of next month. Play sales ${Rs(FM ? FM.play : 0)}, expected Google cut ~${Rs(FM ? FM.gEst : 0)}, expected to receive ~${Rs(FM ? FM.play - FM.gEst : 0)}. Mark it received in Accounts when it reaches the bank.`,
      _detTable(R, [cDate, cBiz, cAmt, {h:'Google cut', f:l => N((l.sh || {}).google || 0), n:1, sum:'google'}, {h:'Status', f:l => l.ready ? '<span class="v2st ok">Received</span>' : '<span class="v2st tr">Waiting</span>'}]) + `<button class="v2btn" onclick="this.closest('.v2modal').remove();v2Go('acc')">💰 Open Accounts — mark Google receipt</button>`); }
  if(k === 'paid' || k === 'ready'){
    if(!PEOPLE){ try{ PEOPLE = await finCall({op:'people'}); }catch(e){} }
    const P = (PEOPLE && PEOPLE.list) || [], nm = p => (p.kind === 'agent' ? '🤝 ' + E(p.code) + ' — ' : p.kind === 'codev' ? '👥 ' : '👨‍💻 ') + E(p.name || '');
    if(k === 'paid'){ const rows = []; P.forEach(p => (p.pays || []).forEach(x => rows.push(Object.assign({who: nm(p)}, x)))); rows.sort((a, b) => b.ts - a.ts);
      return _detOpen('💸 Total Paid to Team', `${rows.length} payment(s), total <b>${Rs(rows.reduce((a, x) => a + (x.amount || 0), 0))}</b>.`,
        table(['#', 'Date', 'Paid to', 'Amount', 'How', 'Account / note'], rows.map((x, i) => `<tr><td>${i + 1}</td><td class="n">${dmy(x.ts)}</td><td>${x.who}</td><td class="n">${N(x.amount)}</td><td>${E(x.method || 'Cash')}</td><td>${E([x.acct, x.note].filter(Boolean).join(' · ') || '—')}</td></tr>`), 'Nothing paid yet')); }
    return _detOpen('✅ Ready — To Pay', 'Money already received (Google paid / direct) and not yet paid to each person. Tap «Payouts» to pay.',
      table(['Person', 'Earned', 'Ready', 'Paid', 'To pay now'], P.filter(p => p.due || p.paid).map(p => `<tr><td>${nm(p)}</td><td class="n">${N(p.due || 0)}</td><td class="n">${N(p.ready || 0)}</td><td class="n">${N(p.paid || 0)}</td><td class="n"><b>${N(p.avail || 0)}</b></td></tr>`), 'Nobody is owed anything') + `<button class="v2btn" onclick="this.closest('.v2modal').remove();v2Go('pay')">✅ Open Payouts</button>`); }
  const f = (typeof CDME !== 'undefined' && CDME) || {};
  if(k === 'cdearn') return _detOpen('📊 Total Earnings — month by month', `Total <b>${Rs(f.due || 0)}</b> • Ready (money received) ${Rs(f.ready || 0)} • Waiting for Google ${Rs(f.pending || 0)}`,
      table(['Month', 'Share'], (f.months || []).map(x => `<tr onclick="this.closest('.v2modal').remove();FMON='${x.mon}';FM=null;v2Render()" style="cursor:pointer"><td>${monName(x.mon)}</td><td class="n">${N(x.amt)}</td></tr>`), '—'));
  if(k === 'cdpaid') return _detOpen('💸 Your Withdrawals', `Total paid to you <b>${Rs(f.paid || 0)}</b>`, table(['#', 'Date', 'Amount', 'How', 'Account / note'], (f.pays || []).map((x, i) => `<tr><td>${i + 1}</td><td class="n">${dmy(x.ts)}</td><td class="n">${N(x.amount)}</td><td>${E(x.method || 'Cash')}</td><td>${E([x.acct, x.note].filter(Boolean).join(' · ') || '—')}</td></tr>`), 'Nothing paid yet'));
  if(k === 'cdbal') return _detOpen('👛 Your Balance', '', table(['', 'Amount'], [`<tr><td>Total earned</td><td class="n">${N(f.due || 0)}</td></tr>`, `<tr><td>− Already paid to you</td><td class="n">${N(f.paid || 0)}</td></tr>`, `<tr class="tot"><td><b>= Balance</b></td><td class="n"><b>${N(f.balance || 0)}</b></td></tr>`, `<tr><td>of which ready now (money received)</td><td class="n">${N(f.avail != null ? f.avail : Math.max(0, (f.ready || 0) - (f.paid || 0)))}</td></tr>`]));
}
window.v2Det = v2Det;
})();
/* ===== AGP0911MO019 (ایڈمن 2 کے «MCS Agent» پرامپٹ کی اچھی چیزیں — پلے اسٹور پالیسی کے اندر) ===== */
const PLAY_ID = 'com.pbtcodelabs.mycityshines';
function refLink(code){ code = agShow(code); return 'https://play.google.com/store/apps/details?id=' + PLAY_ID + '&referrer=' + encodeURIComponent('ref=' + code); }
function badge(n){ const el = document.getElementById('v2bd'); if(!el) return; el.hidden = !(n > 0); el.textContent = n > 9 ? '9+' : String(n || ''); }
/* Subscriptions — تلاش، حالت، مہینہ، تفصیل */
const SF = {q: '', st: 'all', mon: ''};
const stOf = r => { const live = r.until > Date.now(); return r.paid > 0 ? (live ? 'active' : 'expired') : (live ? 'trial' : 'pending'); };
const monKey = t => { const d = new Date(t || 0); return d.getFullYear() + '_' + String(d.getMonth() + 1).padStart(2, '0'); };
function subsRows(refs){
  const q = SF.q.trim().toLowerCase();
  return refs.filter(r => (SF.st === 'all' || stOf(r) === SF.st) && (!SF.mon || monKey(r.at) === SF.mon) && (!q || [r.name, r.phone, ph0(r.phone), r.rk, r.city, r.cat].join(' ').toLowerCase().includes(q)));
}
function subsFull(refs){
  const mons = [...new Set(refs.map(r => monKey(r.at)))].sort().reverse();
  const cnt = k => refs.filter(r => k === 'all' || stOf(r) === k).length;
  const chip = (k, t) => `<button class="v2chip ${SF.st === k ? 'on' : ''}" onclick="SFset('st','${k}')">${t} <b>${cnt(k)}</b></button>`;
  return `<div class="v2card"><div class="v2srch">🔍<input id="sfQ" value="${E(SF.q)}" placeholder="Account ID / Name / Mobile" oninput="SFset('q',this.value,1)"></div>
      <div class="v2chips">${chip('all','All')}${chip('active','Active')}${chip('trial','Trial')}${chip('expired','Expired')}${chip('pending','Pending')}</div>
      <select id="sfM" onchange="SFset('mon',this.value)"><option value="">📅 All months (registered)</option>${mons.map(m => `<option value="${m}" ${SF.mon === m ? 'selected' : ''}>${monName(m)}</option>`).join('')}</select></div>
    <div id="sfT">${sec('cal', 'Subscription History', subsTableX(subsRows(refs)))}</div>`;
}
function subsTableX(L){
  return table(['S.No','Account ID','Name','Subscription ID','Expiry Date','Status'], L.map((r, i) => `<tr class="tap" onclick="v2SubDet('${E(r.rk)}')"><td>${i+1}</td><td class="n">${E(ph0(r.phone) || '—')}</td><td>${E(r.name)}</td><td class="n">${E(String(r.rk||'').split('_').pop().toUpperCase())}</td><td class="n">${dmy(r.until)}</td><td>${({active:'<span class="v2st ok">Active</span>',trial:'<span class="v2st tr">Trial</span>',expired:'<span class="v2st ex">Expired</span>',pending:'<span class="v2st no">Pending</span>'})[stOf(r)]}</td></tr>`), 'Nothing found');
}
window.SFset = (k, v, keep) => { SF[k] = v; if(keep){ const t = $('#sfT'); if(t) t.innerHTML = sec('cal', 'Subscription History', subsTableX(subsRows(S.refs))); return; } v2Render(); };
window.v2SubDet = rk => { const r = (S.refs || []).find(x => x.rk === rk); if(!r) return;
  const row = (a, b) => `<tr><td>${a}</td><td class="n">${b}</td></tr>`;
  const b = document.createElement('div'); b.className = 'v2modal'; b.onclick = e => { if(e.target === b) b.remove(); };
  b.innerHTML = `<div class="v2card"><h2>⭐ ${E(r.name)}</h2>${table(['',''], [row('Account ID', E(ph0(r.phone) || '—')), row('Subscription ID', E(r.rk)), row('Category', E(r.cat || '—')), row('City', E(r.city || '—')), row('Registered', dmy(r.at)), row('Expiry', dmy(r.until)), row('Paid years', N(r.paid)), row('Status', stOf(r))])}<div class="btns"><button class="sec" onclick="this.closest('.v2modal').remove()">✖ Close</button></div></div>`;
  document.body.appendChild(b); };
/* Transactions — طریقہ، تاریخ، ماہانہ خلاصہ */
const TF = {m: '', from: '', to: ''};
function txFull(f){
  const pays = (f.pays || []);
  const methods = [...new Set(pays.map(p => p.method || '—'))];
  const L = pays.filter(p => (!TF.m || (p.method || '—') === TF.m) && (!TF.from || p.ts >= new Date(TF.from).getTime()) && (!TF.to || p.ts <= new Date(TF.to).getTime() + 864e5));
  const byM = {}; pays.forEach(p => { const k = monKey(p.ts); byM[k] = byM[k] || {n: 0, a: 0}; byM[k].n++; byM[k].a += p.amount || 0; });
  return `<div class="v2card"><div class="v2chips"><select onchange="TF.m=this.value;v2Render()"><option value="">💳 All methods</option>${methods.map(m => `<option ${TF.m === m ? 'selected' : ''}>${E(m)}</option>`).join('')}</select></div>
      <div class="v2dates"><label>From<input type="date" value="${TF.from}" onchange="TF.from=this.value;v2Render()"></label><label>To<input type="date" value="${TF.to}" onchange="TF.to=this.value;v2Render()"></label>${TF.from || TF.to || TF.m ? `<button class="sec" onclick="TF.m='';TF.from='';TF.to='';v2Render()">✖</button>` : ''}</div></div>
    ${sec('coins', 'Transaction History', txTable(Object.assign({}, f, {pays: L})))}
    ${sec('bars', 'Monthly Summary', table(['Month','Payments','Amount'], Object.keys(byM).sort().reverse().map(k => `<tr><td>${monName(k)}</td><td class="n">${byM[k].n}</td><td class="n">${Rs(byM[k].a)}</td></tr>`), 'No payments yet'))}`;
}
window.TF = TF;
/* My Earnings — پرنٹ / PDF اسٹیٹمنٹ */
function stmtBtn(){ return `<div class="btns"><button onclick="v2Stmt()">🖨️ Commission Statement — Print / PDF</button></div>`; }
window.v2Stmt = () => { const rk = ROLEK(), f = rk === 'agent' ? (S.fin || {}) : CDME, nm = rk === 'agent' ? S.agent.name + ' (' + S.agent.code + ')' : (CDV && CDV.name) || 'Admin';
  const w = window.open('', '_blank'); if(!w) return alert('Please allow pop-ups');
  const tr = (a, b) => `<tr><td>${a}</td><td style="text-align:right">${b}</td></tr>`;
  w.document.write(`<!doctype html><meta charset="utf-8"><title>Commission Statement</title><style>body{font-family:Segoe UI,Arial;padding:24px;color:#0b1f4d}h1{margin:0;font-size:22px}table{width:100%;border-collapse:collapse;margin:12px 0}td,th{border-bottom:1px solid #ccd;padding:6px}th{background:#dbe7fb;text-align:left}</style>
    <h1>My City Shines — Commission Statement</h1><div>${E(nm)} · ${new Date().toLocaleDateString('en-GB')}</div>
    <table>${tr('Total Commission Earned', Rs(f.due))}${tr('Approved / Ready (Google received)', Rs(f.ready))}${tr('Pending (Google)', Rs(f.pending))}${tr('Total Paid', Rs(f.paid))}${tr('<b>Outstanding Balance</b>', '<b>' + Rs(f.balance) + '</b>')}</table>
    <h3>Monthly</h3><table><tr><th>Month</th><th>Sales</th><th>Earned</th><th>Ready</th></tr>${(f.months || []).map(m => `<tr><td>${monName(m.mon)}</td><td>${m.n}</td><td>${Rs(m.amt)}</td><td>${Rs(m.ready)}</td></tr>`).join('')}</table>
    <h3>Payments</h3><table><tr><th>Date</th><th>Method</th><th>Account</th><th>Amount</th></tr>${(f.pays || []).map(p => `<tr><td>${dmy(p.ts)}</td><td>${E(p.method || '')}</td><td>${E(p.acct || '')}</td><td>${Rs(p.amount)}</td></tr>`).join('')}</table>
    <small>PBT Code Labs</small><script>setTimeout(()=>print(),300)<\/script>`); w.document.close(); };
/* Profile — پوری تفصیل، ریفرل لنک + QR، PIN بدلیں */
function agProf(s){
  const a = s.agent, row = (k, v) => `<tr><td>${k}</td><td class="n">${v}</td></tr>`;
  return `${sec('user', 'Agent Profile', table(['',''], [row('Agent ID', E(ph0(a.phone))), row('Account Type', 'Agent'), row('Status', a.off ? '<span class="v2st ex">Inactive</span>' : '<span class="v2st ok">Active</span>'), row('Referral Code', `<b>${E(a.code)}</b> ${CP(a.code)}`), row('Year of Birth', E(a.yob || '—')), row('Mobile', E(ph0(a.phone))), row('WhatsApp', E(ph0(a.wa) || '—')), row('Email', E(a.email || '—')), row('Registration Date', dmy(a.okAt)), row('Business', E(a.biz || '—')), row('City', E(a.city || '—'))]))}
    <div class="v2card v2refbox"><div class="v2qr big" id="v2qr" data-code="${E(agShow(a.code))}"></div><div><b>Referral QR</b><div class="v2mut en">When a shopkeeper scans this QR, My City Shines opens on Google Play — they enter referral code <b class="num">${E(a.code)}</b></div>
      <div class="btns"><button onclick="cpy(refLink('${E(a.code)}'))">🔗 Copy referral link</button><button class="sec" onclick="v2ShareRef('${E(a.code)}')">📤 Share</button></div></div></div>`;
}
window.v2ShareRef = code => { code = agShow(code); const t = 'My City Shines — list your business\n' + refLink(code) + '\nReferral Code: ' + code; if(navigator.share) navigator.share({text: t}).catch(() => {}); else cpy(t); };
window.refLink = refLink;
const oldProf = profHtml;
profHtml = function(name, lines, acct){ return oldProf(name, lines, acct).replace('<div class="v2card"><div class="v2list">', pinForm() + '<div class="v2card"><div class="v2list">'); };
function pinForm(){ return `<div class="v2card"><h2>🔐 Account Security — Change PIN</h2>
  <label>Old PIN</label><input id="cpO" type="password" inputmode="numeric" dir="ltr" maxlength="6" oninput="this.value=enD(this.value).slice(0,6)">
  <label>New PIN (6 digits)</label><input id="cpN" type="password" inputmode="numeric" dir="ltr" maxlength="6" oninput="this.value=enD(this.value).slice(0,6)">
  <div class="err" id="cpE"></div><div class="btns"><button onclick="v2ChPin()">🔐 Change PIN</button></div></div>`; }
window.v2ChPin = async () => { const o = $('#cpO').value, n = $('#cpN').value, rk = ROLEK(); if(o.length !== 6 || n.length !== 6) return ($('#cpE').textContent = '⚠️ Both PINs must be 6 digits');
  const c = rk === 'agent' ? (ls.get('me') || {}) : rk === 'codev' ? (ls.get('cd') || {}) : {};
  const r = await ppPost({op: 'chpin', role: rk, pin: o, newpin: n, phone: c.phone || ''}); if(!r || !r.ok) return ($('#cpE').textContent = PP_ERR[r && r.reason] || '❌ Failed');
  if(rk === 'agent') ls.set('me', {phone: c.phone, pin: n}); if(rk === 'codev'){ ls.set('cd', {phone: c.phone, pin: n}); if(CDV) CDV.pin = n; }
  toast('✅ PIN changed' + (rk === 'agent' ? ' — use the new PIN in My City Shines too' : '')); $('#cpO').value = $('#cpN').value = ''; };
window.v2Log = async () => { const r = await finCall({op:'log'}); const L = (r && r.list) || [];
  const b = document.createElement('div'); b.className = 'v2modal'; b.onclick = e => { if(e.target === b) b.remove(); };
  b.innerHTML = `<div class="v2card"><h2>📜 Accounts Audit Log</h2>${table(['Time','Action','Details'], L.map(x => `<tr><td class="n">${new Date(x.ts).toLocaleString('en-GB')}</td><td>${E(x.op)}</td><td style="text-align:left;font-size:11px">${E(x.data)}</td></tr>`), 'Nothing yet')}<div class="btns"><button class="sec" onclick="this.closest('.v2modal').remove()">✖ Close</button></div></div>`;
  document.body.appendChild(b); };
/* ===== AGP0911MO021 (مالک کا حکم): «لانے والا» فہرست — نام + کوڈ؛ My City Shines کے اشتہار پورٹل میں پڑھ کر حساب میں (MCS ایپ میں کوئی رقم نہیں) ===== */
function bringerSel(id){   /* AGP1111WE029: صاف فہرست — پہلے ADMIN1 / ADMIN2 / PBT، پھر ایجنٹ MCS… ترتیب سے؛ کوڈ برابر چوڑائی */
  const L = (PEOPLE && PEOPLE.list) || [], ag = L.filter(p => p.kind === 'agent').sort((a, b) => String(a.code).localeCompare(String(b.code), 'en', {numeric: true})), cd = L.find(p => p.kind === 'codev');
  const pad = c => (String(c) + '\u00A0'.repeat(8)).slice(0, 8);
  return `<select id="${id}" class="bsel" dir="ltr"><option value="">— Choose who brought it —</option>
    <optgroup label="Super Admin / Admin / Company"><option value="DEV">${pad('ADMIN1')} · Super Admin (me)</option><option value="CODEV">${pad('ADMIN2')} · Admin${cd ? ' — ' + E(cd.name) : ''}</option><option value="PBT">${pad('PBT')} · Company (came by self, 50 / 50)</option></optgroup>
    <optgroup label="Agents">${ag.map(a => `<option value="${E(a.code)}">${pad(E(a.code))} · ${E(a.name)}</option>`).join('') || '<option disabled>No agents yet</option>'}</optgroup></select>`;
}
const FSV = v => v == null ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? +v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'nullValue' in v ? null : v.mapValue ? Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, FSV(x)])) : v.arrayValue ? (v.arrayValue.values || []).map(FSV) : null;
let MCSADS = null;
async function mcsAdsLoad(){
  const box = document.getElementById('mcsAds'); if(!box) return;
  try{
    if(!MCSADS){ const r = await (await fetch('https://firestore.googleapis.com/v1/projects/my-city-shines/databases/(default)/documents/appConfig/ads?key=' + FB_KEY + '&mask.fieldPaths=list')).json(); MCSADS = ((r.fields && FSV(r.fields.list)) || []).filter(Boolean); }
    const done = await finCall({op:'xads'}); const got = new Set(((done && done.list) || []).map(x => x.rk));
    const paid = MCSADS.filter(a => a.free === false), todo = paid.filter(a => !got.has('ad:' + a.id)), free = MCSADS.length - paid.length;
    box.innerHTML = `<h2>📢 My City Shines Ads</h2><div class="v2mut">This list is only read from My City Shines — amounts are recorded only here in MCS Agent, never in the My City Shines app. ${free ? `(${free} free ads not counted)` : ''}</div>
      ${todo.length ? todo.map(a => `<div class="v2pc"><div class="pch"><b>📢 ${E(a.title)}</b></div><div class="pcs"><span>👤 ${E(a.owner || '—')}</span><span class="num">📱 ${E(ph0(a.phone) || '—')}</span><span>📅 ${dmy(a.id)} → ${dmy(a.until)}</span></div><div class="btns"><button onclick="v2AdPick(${+a.id})">➕ Add to accounts</button></div></div>`).join('')
        : '<div class="v2ok">✅ All paid ads are recorded</div>'}
      ${paid.length - todo.length ? `<div class="v2mut">✔️ ${paid.length - todo.length} Ad already recorded</div>` : ''}`;
  }catch(e){ box.innerHTML = '<h2>📢 My City Shines Ads</h2><div class="v2warn">📶 Could not load — open again</div>'; }
}
window.v2AdPick = id => { const a = (MCSADS || []).find(x => +x.id === id); if(!a) return;
  $('#xK').value = 'ad'; $('#xA').value = a.price > 0 ? a.price : ''; $('#xB').value = a.title + (a.owner ? ' — ' + a.owner : ''); $('#xRk').value = 'ad:' + a.id; $('#xR').value = '';
  try{ const rf = String(a.ref || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), sel = $('#xR'), want = rf === 'ADMIN1' ? 'DEV' : rf === 'ADMIN2' ? 'CODEV' : rf;   /* AGP1711TU043: منظور اشتہار کا ریفرل خود */
    if(want) for(const o of sel.options){ if(String(o.value).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^AG0*/, 'AG') === want.replace(/^AG0*/, 'AG')){ sel.value = o.value; break; } } }catch(e){}
  const f = $('#xA').closest('.v2card'); f.scrollIntoView({behavior: 'smooth', block: 'center'}); f.classList.add('hl'); setTimeout(() => f.classList.remove('hl'), 1800);
  toast(a.price > 0 ? 'Check amount and choose «Brought by»' : 'Enter amount and choose «Brought by»'); };
/* ===== AGP1511SU040 (مالک کا حکم، ہیلپ ڈیسک #263): ایڈمن 1 — 👥 ایڈمنز اور اجازتیں + ⚖️ حصے کی شرحیں (فیصد یا مقررہ رقم، صرف آگے کی فروخت پر) ===== */
(function(){
  const PERMS = [['biz','🏪 Add / register businesses'],['agents','🤝 Propose new agents'],['chat','💬 Chats with users & agents'],['help','🛠️ Help Desk reports'],['accounts','💰 Own earnings & withdrawals'],['agview',"📋 See agents' records"],['company','📊 Company totals (all money)']];
  const modal = (h) => { const b = document.createElement('div'); b.className = 'v2modal'; b.onclick = e => { if(e.target === b) b.remove(); }; b.innerHTML = `<div class="v2card en adm38">${h}</div>`; document.body.appendChild(b); return b; };
  const close = () => { const m = document.querySelector('.v2modal .adm38'); if(m) m.closest('.v2modal').remove(); };
  const cd = (body) => admCall('/codevadmin', body);
  const R = n => 'Rs ' + Math.round(n || 0).toLocaleString('en-US');
  let AL = [];
  function admRow(a){
    const p = a.perms || {}, off = !!a.off;
    return `<div class="a38" style="border:1.5px solid ${off ? '#fca5a5' : '#86efac'};border-radius:14px;padding:10px;margin:8px 0;background:${off ? '#fef2f2' : '#f0fdf4'}">
      <div style="display:flex;justify-content:space-between;gap:6px;align-items:center"><b data-noen="1">${E(a.name)}</b><span class="num">${E(ph0(a.phone))}</span></div>
      <div style="font-size:12px;margin:3px 0">${off ? '⛔ Admin role removed — past earnings kept, no new share' : '✅ Active admin — PIN: <b class="num">' + E(a.pin || '—') + '</b>'}</div>
      ${off ? '' : `<div style="display:grid;grid-template-columns:1fr;gap:3px;margin:6px 0">${PERMS.map(([k, t]) => `<label style="display:flex;gap:8px;align-items:center;font-size:13px"><input type="checkbox" ${p[k] ? 'checked' : ''} onchange="adm38Perm('${a.phone}','${k}',this.checked)"> ${t}</label>`).join('')}</div>`}
      <div class="btns" style="flex-wrap:wrap">${off ? `<button onclick="adm38Do('on','${a.phone}')">▶️ Make admin again (new PIN)</button>`
        : `<button class="sec" onclick="adm38Do('on','${a.phone}')">🔄 New PIN</button><button class="sec" onclick="adm38Wa('${a.phone}')">💬 Send PIN</button><button class="v2del" onclick="adm38Do('off','${a.phone}')">⛔ Remove admin role</button>`}</div></div>`;
  }
  function draw(){ const el = document.querySelector('#adm38L'); if(el) el.innerHTML = AL.length ? AL.map(admRow).join('') : '<div class="v2mut">No admins yet</div>'; }
  window.v2Admins = async () => {
    modal(`<h2>👥 Admins & Permissions</h2><div class="v2mut" style="font-size:12px">Make any businessman or agent an admin. Tick only the work you allow. Super Admin (you) always has everything. Their money share is set in <b>⚖️ Share Rates</b>.</div>
      <div id="adm38L"><div class="v2mut">⏳ …</div></div>
      <div style="border-top:1px dashed #cbd5e1;margin-top:10px;padding-top:8px"><b>➕ Make a new admin</b>
        <input id="a38Ph" inputmode="tel" placeholder="Mobile 03XX-XXXXXXX" style="width:100%;margin:5px 0"><input id="a38Nm" placeholder="Name" style="width:100%;margin:5px 0">
        <div style="display:grid;gap:3px">${PERMS.map(([k, t]) => `<label style="display:flex;gap:8px;align-items:center;font-size:13px"><input type="checkbox" class="a38n" data-k="${k}" ${['biz','chat','help','accounts'].includes(k) ? 'checked' : ''}> ${t}</label>`).join('')}</div>
        <div class="btns"><button onclick="adm38Add()">✅ Make admin</button></div><div id="a38E" class="v2mut" style="color:#b91c1c"></div></div>
      <div class="btns"><button class="sec" onclick="v2Rates()">⚖️ Share Rates</button><button class="sec" onclick="this.closest('.v2modal').remove()">✖ Close</button></div>`);
    try{ const r = await cd({op: 'list'}); AL = (r && r.list) || []; }catch(e){ AL = []; } draw();
  };
  window.adm38Perm = async (ph, k, on) => { const a = AL.find(x => x.phone === ph); if(!a) return; const p = Object.assign({}, a.perms, {[k]: on ? 1 : 0}); const r = await cd({op: 'perms', phone: ph, perms: p}); if(r && r.ok){ AL = r.list; toast('✅ Saved'); } else toast('❌ Failed'); };
  window.adm38Do = async (op, ph) => { const a = AL.find(x => x.phone === ph) || {};
    if(op === 'off' && !confirm(`⛔ Remove admin role of ${a.name}?\n\n• His past earnings stay safe.\n• From now on he gets no admin share and cannot log in as admin.\n• He stays a normal businessman / agent.`)) return;
    if(op === 'on' && !a.off && !confirm('Make a new PIN? The old PIN will stop working.')) return;
    const r = await cd({op, phone: ph}); if(r && r.ok){ AL = r.list; draw(); toast(op === 'off' ? '⛔ Admin role removed' : '✅ Done — new PIN made'); } else toast('❌ Failed'); };
  window.adm38Wa = (ph) => { const a = AL.find(x => x.phone === ph); if(!a) return; const t = `Assalam o Alaikum ${a.name},\nYou are now an Admin in My City Shines.\nMy Account → Admin Login\nMobile: ${ph0(a.phone)}\nPIN: ${a.pin}`; window.open('https://wa.me/' + a.phone + '?text=' + encodeURIComponent(t), '_blank'); };
  window.adm38Add = async () => { const ph = $('#a38Ph').value.replace(/\D/g, ''), nm = $('#a38Nm').value.trim(), er = $('#a38E');
    if(ph.length < 10) return (er.textContent = '⚠️ Enter a correct mobile number'); if(!nm) return (er.textContent = '⚠️ Enter the name');
    const perms = {}; document.querySelectorAll('.a38n').forEach(c => perms[c.dataset.k] = c.checked ? 1 : 0);
    if(!confirm(`Make ${nm} (${ph}) an admin?\nHis money share stays 0 until you set it in ⚖️ Share Rates.`)) return;
    const r = await cd({op: 'add', phone: ph, name: nm, perms}); if(!r || !r.ok) return (er.textContent = r && r.reason === 'self' ? '⚠️ This is Super Admin (you)' : '❌ Failed');
    AL = r.list; draw(); $('#a38Ph').value = $('#a38Nm').value = ''; er.textContent = ''; toast('✅ New admin made — send the PIN'); };

  /* ---------- ⚖️ شرحیں ---------- */
  let RU = null;
  const row = (id, t, sub, x) => `<div class="r38" style="display:grid;grid-template-columns:1fr 64px 80px;gap:6px;align-items:center;margin:6px 0"><div><b>${t}</b><div class="v2mut" style="font-size:11px">${sub}</div></div>
    <select id="${id}T" onchange="rt38Prev()"><option value="p" ${x.t !== 'f' ? 'selected' : ''}>%</option><option value="f" ${x.t === 'f' ? 'selected' : ''}>Rs</option></select>
    <input id="${id}V" type="number" min="0" step="0.5" value="${x.v != null ? x.v : 0}" oninput="rt38Prev()" class="num" style="width:100%"></div>`;
  const val = (x, amount, k) => x.t === 'f' ? Math.round((+x.v || 0) * k) : Math.round(amount * Math.min(100, +x.v || 0) / 100);
  function read(){ const g = id => ({t: $('#' + id + 'T').value, v: +$('#' + id + 'V').value || 0}); const adm = {};
    (RU.admins || []).filter(a => !a.off).forEach(a => adm[a.phone] = g('a' + a.phone)); return {google: g('g'), maint: g('m'), bring: g('b'), adm}; }
  function sim(r, src, by, amount){ const k = amount / (RU.price || 1000); let left = amount; const take = n => { n = Math.max(0, Math.min(left, Math.round(n))); left -= n; return n; };
    const o = {google: 0, maint: 0, bring: 0, adm: {}}; const g = val(r.google, amount, k), m = val(r.maint, amount, k);
    if(src === 'play'){ o.google = take(g); o.maint = take(m); } else o.maint = take(m + g);
    if(by !== 'pbt') o.bring = take(val(r.bring, amount, k)); const rest = left;
    for(const ph in r.adm){ const x = r.adm[ph]; o.adm[ph] = take(x.t === 'f' ? val(x, amount, k) : Math.round(rest * Math.min(100, +x.v || 0) / 100)); }
    o.dev = left; return o; }
  window.rt38Prev = () => { const r = read(), nm = ph => (RU.admins.find(a => a.phone === ph) || {}).name || ph;
    const one = (lbl, src, by) => { const s = sim(r, src, by, RU.price || 1000);
      return `<div style="background:#f8fafc;border-radius:10px;padding:8px;margin:5px 0;font-size:12.5px"><b>${lbl}</b><br>${src === 'play' ? `Google ${R(s.google)} · ` : ''}Maintenance ${R(s.maint)} · ${by === 'agent' ? `Agent ${R(s.bring)} · ` : ''}${Object.keys(s.adm).map(ph => `<span data-noen="1">${E(nm(ph))}</span> ${R(s.adm[ph])}`).join(' · ')}${Object.keys(s.adm).length ? ' · ' : ''}<b>Super Admin ${R(s.dev)}</b></div>`; };
    const pT = ['google', 'maint', 'bring'].map(k => r[k]).filter(x => x.t === 'p').reduce((a, x) => a + x.v, 0), pA = Object.values(r.adm).filter(x => x.t === 'p').reduce((a, x) => a + x.v, 0);
    $('#rt38P').innerHTML = `<b>👁️ Example — one membership ${R(RU.price || 1000)}</b>${one('Google Play, brought by an agent', 'play', 'agent')}${one('Google Play, no agent (PBT)', 'play', 'pbt')}${one('Direct payment, brought by an agent', 'direct', 'agent')}
      ${pT > 100 || pA > 100 ? '<div style="color:#b91c1c;font-weight:700">⚠️ Percent is more than 100 — fix it</div>' : ''}`; };
  window.v2Rates = async () => { close(); const r = await finCall({op: 'rules'}); if(!r || !r.ok) return toast('❌ Could not load'); RU = r; const c = r.cur || {}, live = (r.admins || []).filter(a => !a.off);
    modal(`<h2>⚖️ Share Rates</h2><div class="v2mut" style="font-size:12px">Each share can be a <b>percent</b> or a <b>fixed amount</b> (per membership year / per ad). New rates apply only to sales <b>from now on</b> — old sales and paid money never change.</div>
      ${row('g', 'Google', 'Only on Google Play sales — % of full amount', c.google || {t:'p', v:15})}
      ${row('m', 'Maintenance', 'Server & running cost — % of full amount', c.maint || {t:'p', v:15})}
      ${row('b', 'Bringer (Agent)', 'Who brought the business — % of full amount', c.bring || {t:'p', v:15})}
      <div style="border-top:1px dashed #cbd5e1;margin:8px 0 2px;padding-top:6px"><b>Admins</b> <span class="v2mut" style="font-size:11px">% = of the amount left after Google, Maintenance and Bringer. Whatever is left goes to Super Admin.</span></div>
      ${live.map(a => row('a' + a.phone, `<span data-noen="1">${E(a.name)}</span>`, ph0(a.phone), (c.adm || {})[a.phone] || {t:'p', v:0})).join('') || '<div class="v2mut">No admins — 👥 Admins & Permissions</div>'}
      <div id="rt38P"></div>
      <div class="btns"><button onclick="rt38Save()">💾 Save new rates</button><button class="sec" onclick="v2Admins()">👥 Admins</button><button class="sec" onclick="this.closest('.v2modal').remove()">✖ Close</button></div>
      <details style="margin-top:8px"><summary>📜 Rate history (${(r.rules || []).length})</summary>${(r.rules || []).map(x => `<div style="font-size:11.5px;border-bottom:1px solid #e2e8f0;padding:4px 0">${new Date(x.at).toLocaleString('en-GB')} — Google ${x.google.t === 'f' ? 'Rs ' + x.google.v : x.google.v + '%'}, Maint ${x.maint.t === 'f' ? 'Rs ' + x.maint.v : x.maint.v + '%'}, Bringer ${x.bring.t === 'f' ? 'Rs ' + x.bring.v : x.bring.v + '%'}${Object.keys(x.adm || {}).map(ph => ', ' + E(((r.admins || []).find(a => a.phone === ph) || {}).name || ph) + ' ' + (x.adm[ph].t === 'f' ? 'Rs ' + x.adm[ph].v : x.adm[ph].v + '%')).join('')}</div>`).join('') || '<div class="v2mut">Old rates (15 / 15 / 15, rest half-half)</div>'}</details>`);
    rt38Prev(); };
  window.rt38Save = async () => { const r = read();
    if(!confirm('Save the new rates?\n\nThey apply only to sales from this moment.\nOld sales and money already earned will not change.')) return;
    const x = await finCall({op: 'rulesave', rule: r}); if(!x || !x.ok) return toast(x && x.reason === 'adm_over' ? '⚠️ Admins percent is more than 100' : x && x.reason === 'top_over' ? '⚠️ Google + Maintenance + Bringer more than 100%' : '❌ Not saved');
    FM = null; RULEH = null; toast('✅ New rates saved — from now on'); close(); v2Rates(); };
})();
/* MCS1511SU459 (مالک کا حکم): Maker-checker — ایڈمن 2 تجویز کرے، آخری منظوری صرف ایڈمن 1 */
(function(){
const PDN = {void: '🗑 Cancel (void) a sale / receipt', unvoid: '↩️ Restore a cancelled sale', setwho: '✏️ Change “Brought by”', payout: '💸 Payout', gift: '🎁 Free year (gift)'};
const PDS = {p: '⏳ Waiting', ok: '✅ Approved', no: '❌ Rejected', err: '⚠️ Failed'};
const pdBox = h => { const b = document.createElement('div'); b.className = 'v2modal'; b.onclick = e => { if(e.target === b) b.remove(); }; b.innerHTML = `<div class="v2card en">${h}</div>`; document.body.appendChild(b); return b; };
const pdShut = () => document.querySelectorAll('.v2modal.pd459').forEach(m => m.remove());
const pdOpen = h => { pdShut(); const b = pdBox(h); b.classList.add('pd459'); return b; };
const pdDesc = r => { const d = r.data || {}, t = PDN[r.op] || r.op;
  const x = r.op === 'void' || r.op === 'unvoid' ? `${E(d.id)}${d.why ? ' — ' + E(d.why) : ''}`
    : r.op === 'setwho' ? `${E(d.id)} → <b>${E(d.code || 'PBT')}</b>`
    : r.op === 'payout' ? `${E(d.who)} — <b>Rs ${E(d.amount)}</b>${d.method ? ' · ' + E(d.method) : ''}${d.acctNo ? ' · ' + E(d.acctNo) : ''}${d.note ? ' — ' + E(d.note) : ''}`
    : r.op === 'gift' ? `${E(d.rec)} → until ${new Date(d.until).toLocaleDateString('en-GB')}` : '';
  return `<b>${t}</b><div style="font-size:12.5px">${x}</div>`; };
const pdRow = (r, adm) => `<div style="border-bottom:1px solid #e2e8f0;padding:8px 0">${pdDesc(r)}
  <div class="v2mut" style="font-size:11.5px">${adm ? '👥 ' + E((r.data || {}).byName || r.by) + ' · ' : ''}${new Date(r.ts).toLocaleString('en-GB')} · ${PDS[r.st] || r.st}${r.dnote ? ' (' + E(r.dnote) + ')' : ''}${r.hasImg ? ' · 🖼 proof attached' : ''}</div>
  ${adm && r.st === 'p' ? `<div class="btns"><button onclick="pdDo(${r.id}, 1)">✅ Approve</button><button class="sec" onclick="pdDo(${r.id}, 0)">❌ Reject</button></div>` : ''}</div>`;
window.v2Pend = async () => { const r = await finCall({op: 'pend'}); if(!r || !r.ok) return toast('❌ Could not load');
  pdOpen(`<h2>🛡️ Approvals${r.n ? ' (' + r.n + ')' : ''}</h2><div class="v2mut" style="font-size:12px">Admin only proposes. The work happens when you approve. Your name and Admin's name are both kept in the Audit Log.</div>
    ${(r.list || []).map(x => pdRow(x, true)).join('') || '<div class="v2mut" style="padding:10px 0">Nothing waiting ✅</div>'}
    <div class="btns"><button class="sec" onclick="this.closest('.v2modal').remove()">✖ Close</button></div>`); };
window.pdDo = async (id, ok) => { if(ok ? !confirm('Approve and do this work now?') : !confirm('Reject this request?')) return;
  const x = await finCall(ok ? {op: 'pendok', id} : {op: 'pendno', id}); if(!x || !x.ok) toast('⚠️ ' + (x && x.reason ? x.reason : 'Failed')); else toast(ok ? '✅ Approved — done' : '❌ Rejected');
  FM = null; PEOPLE = null; v2Pend(); };
window.v2MyPend = async () => { const r = await finCall({op: 'mypend'}); if(!r || !r.ok) return toast('❌ Could not load');
  pdOpen(`<h2>📋 My requests</h2>${(r.list || []).map(x => pdRow(x, false)).join('') || '<div class="v2mut" style="padding:10px 0">No requests yet</div>'}<div class="btns"><button onclick="v2Propose()">📝 New request</button><button class="sec" onclick="this.closest('.v2modal').remove()">✖ Close</button></div>`); };
window.v2Propose = () => {
  pdOpen(`<h2>📝 Propose a change</h2><div class="v2mut" style="font-size:12px">The work does not happen now. Super Admin will approve or reject it.</div>
    <select id="pp9Op" onchange="pp9Sh()" style="width:100%;margin:8px 0">${Object.keys(PDN).map(k => `<option value="${k}">${PDN[k]}</option>`).join('')}</select>
    <div data-f="void unvoid setwho"><input id="pp9Id" placeholder="Sale ID (s123 = sale, x45 = manual receipt)" style="width:100%;margin:3px 0"></div>
    <div data-f="void unvoid"><input id="pp9Why" placeholder="Reason" style="width:100%;margin:3px 0"></div>
    <div data-f="setwho"><input id="pp9Code" placeholder="New Brought-by code (PBT / ADMIN1 / ADMIN2 / agent code)" style="width:100%;margin:3px 0"></div>
    <div data-f="payout"><input id="pp9Who" placeholder="Who (A:agentcode / C:phone / D:dev)" style="width:100%;margin:3px 0"><input id="pp9Amt" type="number" placeholder="Amount (Rs)" style="width:100%;margin:3px 0"><input id="pp9Me" placeholder="Method (Easypaisa / JazzCash / Bank)" style="width:100%;margin:3px 0"><input id="pp9Ac" placeholder="Account number" style="width:100%;margin:3px 0"><input id="pp9No" placeholder="Note" style="width:100%;margin:3px 0"></div>
    <div data-f="gift"><input id="pp9Rec" placeholder="Business record ID" style="width:100%;margin:3px 0"><input id="pp9Un" type="date" style="width:100%;margin:3px 0"></div>
    <div class="btns"><button onclick="pp9Send()">📤 Send to Super Admin</button><button class="sec" onclick="v2MyPend()">📋 My requests</button><button class="sec" onclick="this.closest('.v2modal').remove()">✖ Close</button></div>`);
  pp9Sh(); };
window.pp9Sh = () => { const op = document.getElementById('pp9Op').value; document.querySelectorAll('.pd459 [data-f]').forEach(d => { d.style.display = d.getAttribute('data-f').split(' ').includes(op) ? '' : 'none'; }); };
window.pp9Send = async () => { const g = i => (document.getElementById(i) || {}).value || '', op = g('pp9Op');
  const x = {op, id: g('pp9Id').trim(), why: g('pp9Why').trim(), code: g('pp9Code').trim(), who: g('pp9Who').trim(), amount: g('pp9Amt'), method: g('pp9Me').trim(), acctNo: g('pp9Ac').trim(), note: g('pp9No').trim(), rec: g('pp9Rec').trim(), until: g('pp9Un') ? new Date(g('pp9Un') + 'T23:59:59').getTime() : 0};
  const r = await finCall(x);
  if(!r || !r.ok) return toast(r && r.reason === 'already' ? '⚠️ Already sent — waiting for Super Admin' : r && r.reason === 'bad' ? '⚠️ Please fill the fields correctly' : r && r.reason === 'no_perm' ? '🔒 Super Admin has not allowed this' : '❌ Not sent');
  toast('✅ Sent to Super Admin'); v2MyPend(); };
})();
/* MCS1511SU459 (مالک کا حکم): رپورٹیں — ایجنٹ وار گنتی، ٹرائل / ختم ہونے والی ممبرشپ، حساب کی جانچ */
(function(){
let RPT = null, RTAB = 'agents';
const rBox = h => { document.querySelectorAll('.v2modal.rp459').forEach(m => m.remove()); const b = document.createElement('div'); b.className = 'v2modal rp459'; b.onclick = e => { if(e.target === b) b.remove(); }; b.innerHTML = `<div class="v2card en v2det">${h}</div>`; document.body.appendChild(b); };
const dTag = d => `<span class="v2st ${d <= 3 ? 'ex' : d <= 10 ? 'tr' : 'ok'}">${d} day${d === 1 ? '' : 's'}</span>`;
const bizTbl = L => table(['#', 'Business', 'Mobile', 'Agent', 'Until', 'Days left'], L.map((x, i) => `<tr><td>${i + 1}</td><td data-noen="1">${E(x.name || x.rec)}</td><td class="n">${E(ph0(x.phone) || '—')}</td><td class="n">${E(x.agent ? x.agent.replace('MCS-', '') : '—')}</td><td class="n">${dmy(x.until)}</td><td>${dTag(x.days)}</td></tr>`), 'Nothing here ✅');
function rBody(){ const r = RPT, t = RTAB;
  if(t === 'agents') return table(['#', 'Agent', 'Total', 'Active', 'Trial', 'Expired', 'Pending'], r.agents.map((a, i) => `<tr><td>${i + 1}</td><td data-noen="1">${E(a.name || '—')}<br><small class="num">${E(a.code.replace('MCS-', ''))}</small></td><td><b>${a.total}</b></td><td>${a.active}</td><td>${a.trial}</td><td>${a.expired}</td><td>${a.pending}</td></tr>`), 'No agents yet');
  if(t === 'trial') return `<div class="v2mut" style="font-size:12px">Free trial businesses — fewest days left on top.</div>${bizTbl(r.trial)}`;
  if(t === 'soon') return `<div class="v2mut" style="font-size:12px">Paid memberships ending within 60 days — fewest days left on top.</div>${bizTbl(r.soon)}`;
  const c = r.check, good = c.nbad === 0;
  return `<div class="${good ? 'v2ok' : 'v2warn'} en">${good ? '✅ All good — every line adds up to its amount' : '⚠️ ' + c.nbad + ' line(s) do not add up'}</div>
    <div class="v2mut" style="margin:6px 0">Lines checked: <b class="num">${N(c.lines)}</b> · Total amount <b class="num">${Rs(c.sumAmount)}</b> · Total of all shares <b class="num">${Rs(c.sumParts)}</b></div>
    ${c.bad.length ? table(['Line', 'Month', 'Amount', 'Shares sum', 'Admin parts'], c.bad.map(b => `<tr><td class="n">${E(b.id)}</td><td>${E(b.mon)}</td><td>${N(b.amount)}</td><td>${N(b.parts)}</td><td>${N(b.cdSum)} / ${N(b.codev)}</td></tr>`), '') : ''}
    <div class="v2mut" style="font-size:11.5px;margin-top:6px">Rule: Google + Maintenance + Agent + Super Admin + Admin = the line amount. This check only reads — it never changes anything.</div>`; }
function rDraw(){ const r = RPT, tab = (k, t) => `<button class="v2chip ${RTAB === k ? 'on' : ''}" onclick="v2RptTab('${k}')">${t}</button>`;
  rBox(`<div class="v2dh"><b>📊 Reports</b><button onclick="this.closest('.v2modal').remove()">✖</button></div>
    <div class="v2chips">${tab('agents', '🤝 By agent')}${tab('trial', '🎁 Trial <b>' + r.counts.trial + '</b>')}${tab('soon', '⏳ Ending soon <b>' + r.soon.length + '</b>')}${tab('check', '🧮 Accounts check' + (r.check.nbad ? ' ⚠️' : ' ✅'))}</div>
    <div style="margin-top:8px">${rBody()}</div>`); }
window.v2Reports = async () => { const r = await finCall({op: 'reports'}); if(!r || !r.ok) return toast('❌ Could not load reports'); RPT = r; RTAB = 'agents'; rDraw(); };
window.v2RptTab = k => { RTAB = k; if(RPT) rDraw(); };
})();
})();

