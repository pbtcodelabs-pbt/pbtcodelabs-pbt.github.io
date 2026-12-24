/* HD2911SU228 (مالک کا حکم + ہیلپ ڈیسک #469): مرکزی ہیلپ ڈیسک کا نیا ایپ صفحہ `#/app/<ID>` — **سب ایپس میں ایک جیسا** (مالک: «صرف سٹی شائنز کا الگ نہیں، مرکزی؛ ہر ایپ کا بٹن خود اپڈیٹ»)؛ چیٹ «💬 سوال پوچھیں» ویسی۔
   1) سر: Help Desk · مدد و راہنمائی · Pending: NN   2) فارم: Problem / Suggestion، بائیں تصویر / دستاویز، دائیں Subject، بڑا متن + Paste، Submit / Cancel
   3) کامیابی کا پاپ اپ: Help ID، Subject، Status   4) تاریخچہ: Total / Solved / Pending + فہرست (Pending → Under Review → Solved، ہلکے سرخ / پیلے / سبز)
   5) تفصیل: پورا ریکارڈ + Share as PDF (A4) / Share as Image / Cancel۔
   ڈیٹا وہی پرانا (`Store.add` → issues)؛ Subject نیا خانہ نہیں (فائربیس کے اصول ہاتھ سے لگتے ہیں) — متن کی پہلی لائن «📌 Subject: …» میں، یہیں سے واپس پڑھا جاتا ہے۔
   Help ID = HD-<نمبر>۔ حالت: new = Pending، done / dup = Solved، باقی = Under Review — ایڈمن بدلے تو ہیلپ ڈیسک کی لائیو فہرست سے خود تازہ۔ */
(function () {
  if (typeof vApp !== 'function') return;
  let APPID = '';
  const M = { type: '', subj: '', text: '', rich: '', shots: [], name: '', phone: '', sending: false, det: null, err: {}, q: '' };

  /* HD0512SA318 (#554، مالک کا حکم): «➕ ایک اور» — ایک ایپ کے کئی مسئلے؛ ہر ایک اپنے عنوان، تفصیل اور اسکرین شاٹ کے ساتھ ڈرافٹ بن کر اوپر چھوٹی لائن میں کھڑا ہو، آخر میں ایک «بھیجیں» سے سب ایک ساتھ جائیں (خود گٹھڑی ایک ہی بنے) */
  const DKEY = 'pbthd_mhdDrafts';
  let DR = (() => { try { const v = JSON.parse(localStorage.getItem(DKEY) || '[]'); return Array.isArray(v) ? v.filter(x => x && x.app && String(x.text || '').trim().length >= 3).map(x => ({ app: x.app, type: x.type || 'bug', subj: String(x.subj || ''), text: String(x.text), rich: String(x.rich || ''), shots: Array.isArray(x.shots) ? x.shots : [] })) : []; } catch (e) { return []; } })();
  function drSave() { try { localStorage.setItem(DKEY, JSON.stringify(DR)); } catch (e) { try { localStorage.setItem(DKEY, JSON.stringify(DR.map(d => Object.assign({}, d, { shots: [] })))); } catch (e2) {} } }
  const drMine = () => DR.map((d, k) => ({ d, k })).filter(x => x.d.app === APPID);
  const drNo = n => UR() ? String(n).replace(/\d/g, c => '۰۱۲۳۴۵۶۷۸۹'[c]) : String(n);
  const curFilled = () => !!(String(M.subj || '').trim() || String(M.text || '').trim() || M.shots.length);
  function drChips() {
    const m = drMine(); if (!m.length) return '';
    return `<div class="drs" id="mhdDrs">${m.map((x, j) => `<span class="dc" title="${esc(x.d.subj)}"><b data-m="drEdit" data-k="${x.k}">${drNo(j + 1)}${x.d.subj.trim() ? ' · ' + esc(x.d.subj.trim().slice(0, 10)) : ''}${x.d.shots.length ? ' 🖼️' : ''}</b><i data-m="drRm" data-k="${x.k}">✕</i></span>`).join('')}</div>`;
  }
  const SUBJ_RX = /^📌 Subject: (.*)\n\n?/;
  const hid = no => 'HD-' + String(no || 0).padStart(4, '0');
  const subjOf = i => { const m = SUBJ_RX.exec(i.text || ''); return m ? m[1] : String(i.text || '').split('\n')[0].slice(0, 80); };
  const bodyOf = i => String(i.text || '').replace(SUBJ_RX, '');
  const stOf = i => (i.status === 'done' || i.status === 'dup') ? 'Solved' : i.status === 'new' ? 'Pending' : 'Under Review';
  const stRank = { 'Pending': 0, 'Under Review': 1, 'Solved': 2 };
  const tyOf = i => i.type === 'idea' ? 'Suggestion' : 'Problem';
  const dt = t => { const d = new Date(t || Date.now()); return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ' · ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); };
  const hasUr = s => /[؀-ۿ]/.test(s || '');
  const urSpan = (s, cls) => `<span class="${cls || ''}${hasUr(s) ? ' ur' : ''}" dir="auto">${esc(s)}</span>`;

  function list() {
    /* HD0112TU257 (مالک کا حکم): ہیلپ ڈیسک کا اپنا صفحہ — مالک کو ہیلپ ڈیسک کے سب مسئلے (کسی بھی فون / چیٹ سے لکھے) */
    const mine = (APPID === 'HD' && Store.isOwner() ? ISSUES.filter(i => !i.arch) : myList()).filter(i => i.app === APPID && i.type !== 'ask');
    const have = new Set(mine.map(i => i.id));
    const gh = ghostSent(APPID).filter(g => !have.has(g.id) && g.type !== 'ask' && g.type !== 'sug').map(g => Object.assign({ status: 'new' }, g));
    return [...mine.filter(i => i.type !== 'sug'), ...gh].sort((a, b) => (stRank[stOf(a)] - stRank[stOf(b)]) || (b.created - a.created));
  }
  /* HD#480 (ہیلپ ڈیسک #822، مالک کا حکم): 💡 تجویز / رائے — مسئلوں سے بالکل الگ (قسم `sug`)؛ گاہک کو صرف اپنی تجاویز + جواب (تصویر / آواز سمیت) */
  function sugList() {
    const S = (typeof SUGS !== 'undefined' ? SUGS : []).filter(i => i.app === APPID && (i.dev === DEV || (APPID === 'HD' && Store.isOwner())) && !i.sugArc), have = new Set(S.map(i => i.id));
    const gh = ghostSent(APPID).filter(g => g.type === 'sug' && !have.has(g.id)).map(g => Object.assign({ status: 'new' }, g));
    return [...S, ...gh].sort((a, b) => b.created - a.created);
  }
  const rmedHTML = i => (Array.isArray(i.rmed) && i.rmed.length) ? `<div class="rmd">${i.rmed.map(x => x && x.k === 'img' ? `<img src="${esc(x.d)}" alt="" data-m="rmView">` : x && x.k === 'audio' ? `<audio controls src="${esc(x.d)}"></audio>` : '').join('')}</div>` : '';
  function me() {
    const P = new URLSearchParams(location.search), m = ls.get('me', {}) || {};
    return { name: (P.get('name') || m.name || '').trim(), phone: normPhone(P.get('phone') || m.phone || '') };
  }

  function css() {
    if (document.getElementById('mhdCss')) return;
    const s = document.createElement('style'); s.id = 'mhdCss';
    s.textContent = `
.mhd{direction:ltr;text-align:left;--g:#0e7a3c;--g2:#065c2b;--gl:#e9f7ee;--bd:#d5e9dc;font-family:'Segoe UI',Roboto,Arial,sans-serif;color:#13261b;padding:0 0 18px;max-width:720px;margin:0 auto}
.mhd .ur{font-family:Noori,'Jameel Noori Nastaleeq',serif;line-height:1.9}
.mhd .hd{display:flex;align-items:center;gap:10px;background:linear-gradient(135deg,var(--g2),var(--g));color:#fff;border-radius:16px;padding:12px 14px;margin:8px 0 10px;box-shadow:0 4px 12px rgba(6,92,43,.25)}
.mhd .hd .ic{width:40px;height:40px;border-radius:12px;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;font-size:22px;flex:none}
.mhd .hd .tt{flex:1;min-width:0;line-height:1.15}.mhd .hd .tt b{display:block;font-size:19px}.mhd .hd .tt .ur{font-size:15px;opacity:.95}
.mhd .hd .tt .an{display:block;font-size:11.5px;opacity:.85;margin-top:2px}
.mhd .ch{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:46px;border-radius:13px;border:1.5px solid #93c5fd;background:#eff6ff;color:#1e3a8a;font-weight:800;font-size:15px;cursor:pointer;margin-bottom:10px}
.mhd .hd .pd{flex:none;background:#fff;color:#b91c1c;border-radius:12px;padding:5px 10px;font-weight:800;font-size:14px;white-space:nowrap}
.mhd .card{background:#fff;border:1px solid var(--bd);border-radius:16px;padding:12px;margin-bottom:10px;box-shadow:0 2px 8px rgba(0,0,0,.05)}
.mhd .ct{display:flex;align-items:center;gap:8px;font-weight:800;font-size:15.5px;color:var(--g2);margin-bottom:9px}.mhd .ct .ur{font-weight:400;font-size:14px;color:#4b6355;margin-inline-start:auto}
.mhd .lb{font-size:12.5px;font-weight:700;color:#3b5546;margin:0 0 4px}
.mhd .ty{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}
.mhd .ty button{height:44px;border-radius:12px;border:1.5px solid var(--bd);background:#f8fbf9;font-weight:800;font-size:15px;color:#13261b;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:7px}
.mhd .ty button.on{background:var(--g);border-color:var(--g);color:#fff;box-shadow:0 3px 8px rgba(14,122,60,.3)}
.mhd .row2{display:grid;grid-template-columns:38% 1fr;gap:8px;align-items:stretch;margin-bottom:10px}
.mhd .att{border:1.5px dashed #a9cdb6;border-radius:12px;background:var(--gl);padding:7px;display:flex;flex-direction:column;gap:6px;min-height:92px}
.mhd .att button{height:34px;border-radius:9px;border:1px solid #bcd9c6;background:#fff;font-weight:700;font-size:13px;color:var(--g2);cursor:pointer;white-space:nowrap}
.mhd .att .th{display:flex;flex-wrap:wrap;gap:4px}.mhd .att .th span{position:relative;width:34px;height:34px;border-radius:7px;overflow:hidden;border:1px solid #bcd9c6}
.mhd .att .th img{width:100%;height:100%;object-fit:cover}.mhd .att .th i{position:absolute;top:0;right:0;background:rgba(185,28,28,.9);color:#fff;font-style:normal;font-size:11px;line-height:14px;width:14px;text-align:center;cursor:pointer}
.mhd .sb{display:flex;flex-direction:column}
.mhd input.in,.mhd textarea.in{width:100%;box-sizing:border-box;border:1.5px solid var(--bd);border-radius:12px;padding:10px 11px;font-size:15px;font-family:inherit;background:#fff;color:#13261b;outline:0}
.mhd .sb input.in{flex:1}
.mhd input.in:focus,.mhd textarea.in:focus{border-color:var(--g);box-shadow:0 0 0 3px rgba(14,122,60,.12)}
.mhd textarea.in{min-height:230px;max-height:88vh;resize:vertical;line-height:1.7}
.mhd .in.bad{border-color:#dc2626;background:#fff7f7}
.mhd .er{color:#dc2626;font-size:12.5px;font-weight:700;margin:4px 2px 0;display:none}.mhd .er.on{display:block}
.mhd .tl{display:flex;justify-content:space-between;align-items:center;margin:8px 0 2px}
.mhd .ps{height:34px;border-radius:10px;border:1px solid #bcd9c6;background:#fff;font-weight:700;color:var(--g2);padding:0 12px;cursor:pointer}
.mhd .nm{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
.mhd .bt{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}
.mhd .bt button{height:48px;border-radius:13px;font-weight:800;font-size:16px;cursor:pointer;border:0}
.mhd .bt .sm{background:linear-gradient(180deg,#16a34a,#0e7a3c);color:#fff;box-shadow:0 3px 0 #065c2b}
.mhd .bt .sm[disabled]{opacity:.6}
.mhd .bt .cx{background:#fff;color:#334155;border:1.5px solid #cbd5e1}
.mhd .cn{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px}
.mhd .cn div{border-radius:13px;padding:9px 6px;text-align:center;border:1px solid var(--bd);background:#fff}
.mhd .cn b{display:block;font-size:22px;font-family:Arial,sans-serif}.mhd .cn small{font-size:12px;font-weight:700;color:#4b6355}
.mhd .cn .t b{color:#0f3d6e}.mhd .cn .s b{color:#15803d}.mhd .cn .p b{color:#b91c1c}
.mhd .ls{display:flex;flex-direction:column;gap:7px}
.mhd .it{display:grid;grid-template-columns:auto 1fr auto;gap:4px 10px;align-items:center;text-align:start;width:100%;border-radius:12px;padding:9px 11px;border:1px solid;cursor:pointer;font-family:inherit;color:#13261b}
.mhd .it.Pending{background:#fff1f1;border-color:#fecaca}.mhd .it.Under{background:#fff8e6;border-color:#fde68a}.mhd .it.Solved{background:#ecfaef;border-color:#bbf7d0}
.mhd .it .id{font:800 12.5px Arial,sans-serif;color:#0f3d6e}.mhd .it .ty2{font-size:11.5px;font-weight:700;color:#4b6355}
.mhd .it .sj{grid-column:1/3;font-weight:700;font-size:14.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mhd .it .st{grid-row:1/3;grid-column:3;font-size:12px;font-weight:800;border-radius:999px;padding:4px 9px;white-space:nowrap}
.mhd .it.Pending .st{background:#fee2e2;color:#b91c1c}.mhd .it.Under .st{background:#fef3c7;color:#92400e}.mhd .it.Solved .st{background:#dcfce7;color:#15803d}
.mhd .em{text-align:center;color:#64748b;padding:14px 6px;font-size:14px}
#mhdOv{position:fixed;inset:0;z-index:9999;background:rgba(6,30,16,.55);display:flex;align-items:center;justify-content:center;padding:14px}
#mhdOv .bx{direction:ltr;text-align:left;background:#fff;border-radius:18px;width:min(460px,100%);max-height:92vh;overflow:auto;box-shadow:0 18px 50px rgba(0,0,0,.35);font-family:'Segoe UI',Roboto,Arial,sans-serif;color:#13261b}
#mhdOv .ok{width:62px;height:62px;border-radius:50%;background:#16a34a;color:#fff;font-size:34px;display:flex;align-items:center;justify-content:center;margin:16px auto 6px;box-shadow:0 6px 14px rgba(22,163,74,.35)}
#mhdOv h3{font-family:'Segoe UI',Roboto,Arial,sans-serif;font-weight:800;margin:0;text-align:center;font-size:20px;color:#065c2b}
#mhdOv .ur{font-family:Noori,'Jameel Noori Nastaleeq',serif;line-height:1.9;text-align:center;font-size:16px;color:#334155;padding:0 14px}
#mhdOv table{width:calc(100% - 28px);margin:8px 14px;border-collapse:collapse;font-size:14px}
#mhdOv td{padding:7px 8px;border-bottom:1px solid #e5efe8;vertical-align:top}#mhdOv td:first-child{font-weight:700;color:#4b6355;white-space:nowrap;width:1%}
#mhdOv td b{font-family:Arial,sans-serif}
#mhdOv .tx{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.7}
#mhdOv .st{display:inline-block;font-size:12.5px;font-weight:800;border-radius:999px;padding:3px 10px}
#mhdOv .st.Pending{background:#fee2e2;color:#b91c1c}#mhdOv .st.Under{background:#fef3c7;color:#92400e}#mhdOv .st.Solved{background:#dcfce7;color:#15803d}
#mhdOv .hdr{background:linear-gradient(135deg,#065c2b,#0e7a3c);color:#fff;padding:12px 14px;font-weight:800;font-size:17px;border-radius:18px 18px 0 0}
#mhdOv .shots{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px}#mhdOv .shots img{width:70px;height:70px;object-fit:cover;border-radius:8px;border:1px solid #d5e9dc}
#mhdOv .fb{display:grid;gap:8px;padding:12px 14px 14px}#mhdOv .fb.f3{grid-template-columns:1fr 1fr 1fr}
#mhdOv .fb button{min-height:46px;padding:4px 6px;line-height:1.25;border-radius:12px;border:0;font-weight:800;font-size:13.5px;cursor:pointer}
#mhdOv .urt{font-family:Noori,'Jameel Noori Nastaleeq',serif;font-size:17px;line-height:2}
#mhdOv .b1{background:#16a34a;color:#fff}#mhdOv .b2{background:#e0ecff;color:#0f3d6e}#mhdOv .b3{background:#fff;color:#334155;border:1.5px solid #cbd5e1 !important}

.mhd.rtl{direction:rtl;text-align:right;font-family:Noori,'Jameel Noori Nastaleeq',serif}
.mhd.rtl .row2{direction:ltr}.mhd.rtl .row2>*{direction:rtl;text-align:right}
.mhd.rtl .lb,.mhd.rtl .er{font-size:15px;font-weight:400}.mhd.rtl .ct{font-weight:400;font-size:19px}
.mhd.rtl .ty button,.mhd.rtl .att button,.mhd.rtl .ps,.mhd.rtl .bt button,.mhd.rtl .full{font-family:Noori,'Jameel Noori Nastaleeq',serif;font-weight:400;font-size:17px}
.mhd.rtl .cn small,.mhd.rtl .it .ty2,.mhd.rtl .it .st,.mhd.rtl .em{font-family:Noori,'Jameel Noori Nastaleeq',serif;font-weight:400;font-size:14px}
.mhd.rtl .hd .tt b{font-family:Noori,'Jameel Noori Nastaleeq',serif;font-weight:400;font-size:22px}.mhd.rtl .hd .pd{font-family:Noori,'Jameel Noori Nastaleeq',serif;font-weight:400;font-size:15px}
.mhd .hd .tt .sub{display:block;font-size:13px;opacity:.9}.mhd .hd .pd b{font-family:Arial,sans-serif}
.mhd .id,.mhd .cn b,.mhd input.in,.mhd textarea.in{font-family:'Segoe UI',Roboto,Arial,Noori,sans-serif}
.mhd.rtl .sj:not(.ur),#mhdOv.rtl td:not(.urt){font-family:'Segoe UI',Roboto,Arial,Noori,sans-serif}
.mhd .it .nr{font-style:normal;color:#b45309;font-weight:800}
.mhd .full{display:block;width:100%;margin-top:7px;min-height:30px;border-radius:11px;border:1.5px dashed #a9cdb6;background:#f6fbf7;color:#065c2b;font-weight:700;font-size:12px;cursor:pointer}
.mhd>.dQ,.mhd>.dQDone,.mhd>.dOth,.mhd>.dOthL,.mhd>.dFoot{margin-top:10px}
#mhdOv.rtl .bx{direction:rtl;text-align:right}#mhdOv.rtl td,#mhdOv.rtl h3,#mhdOv.rtl .fb button{font-family:Noori,'Jameel Noori Nastaleeq',serif;font-weight:400}#mhdOv.rtl h3{font-size:22px}#mhdOv.rtl .fb button{font-size:16px}#mhdOv.rtl td b{font-family:Arial,sans-serif;font-weight:700}
#mhdOv .pg{padding:0 14px}#mhdOv .fb.ac{padding-bottom:0}#mhdOv .b4{background:#fee2e2;color:#b91c1c}#mhdOv .b5{background:#fff7ed;color:#c2410c;grid-column:1/-1}

/* HD2911SU231: سمٹا انداز + ٹیب + کارڈ */
.mhd .hd{padding:8px 12px;margin:4px 0 8px;border-radius:14px}.mhd .hd .ic{width:32px;height:32px;font-size:18px}.mhd .hd .tt b{font-size:17px}
.mhd .card{padding:10px;margin-bottom:8px}
.mhd .tabs2{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-bottom:8px;position:sticky;top:0;z-index:5;background:var(--bg,#f6faf7);padding:2px 0 4px}
.mhd .tb2{display:flex;flex-direction:column;align-items:center;gap:1px;border-radius:12px;border:1.5px solid #d5e9dc;background:#fff;padding:3px 2px;cursor:pointer;font-family:inherit;color:#13261b;min-height:44px}
.mhd .tb2 span{font-size:17px;line-height:1.1}.mhd .tb2 b{font-size:12.5px;line-height:1.3}.mhd .tb2 i{font-style:normal;font:800 12px Arial,sans-serif;background:#eef2f6;border-radius:9px;padding:0 7px}
.mhd .tb2.on{background:#0e7a3c;border-color:#0e7a3c;color:#fff}.mhd .tb2.on i{background:#fff;color:#0e7a3c}
.mhd .tb2.t-sent i{color:#b91c1c}.mhd .tb2.t-work i{color:#92400e}.mhd .tb2.t-done i{color:#15803d}
.mhd.rtl .tb2 b{font-family:Noori,'Jameel Noori Nastaleeq',serif;font-weight:400;font-size:15px}
.mhd .ty{margin-bottom:6px}.mhd .ty button{height:34px;font-size:13.5px}
.mhd .lb{margin:4px 2px 3px}
.mhd input.in{padding:6px 10px}.mhd textarea.in{min-height:230px;padding:10px 12px}.mhd #mhdForm.card{padding-left:8px;padding-right:8px}
.mhd .lng{margin-top:6px;background:#fffbeb;border:1px solid #fcd34d;color:#92400e;border-radius:10px;padding:6px 9px;font-size:13px;line-height:1.8}.mhd.rtl .lng{font-size:15px}
.mhd .att2{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px}
.mhd .att2>button{height:30px;border-radius:9px;border:1px dashed #a9cdb6;background:#f6fbf7;font-weight:700;font-size:13px;color:#065c2b;cursor:pointer;padding:0 12px}
.mhd.rtl .att2>button{font-family:Noori,'Jameel Noori Nastaleeq',serif;font-weight:400;font-size:16px}
.mhd .fnR{margin:6px 0 0}.mhd .fnR select{height:30px;border-radius:9px;border:1px solid #a9cdb6;background:#f6fbf7;font-size:14px;color:#065c2b;padding:0 8px;max-width:100%}
.mhd .clipW{position:relative;display:inline-block}.mhd .clipW .clipB{height:30px;width:40px;border-radius:9px;border:1px dashed #a9cdb6;background:#f6fbf7;font-size:17px;cursor:pointer;padding:0}
.mhd .clipM{display:none;position:absolute;top:36px;left:0;z-index:20;background:#fff;border:1px solid #bcd9c6;border-radius:12px;box-shadow:0 6px 18px rgba(0,0,0,.25);padding:6px;gap:10px;direction:ltr}.mhd.rtl .clipM{left:auto;right:0}.mhd .clipM.on{display:flex;flex-direction:row}
.mhd .clipM button{display:flex;flex-direction:column;gap:2px;align-items:center;justify-content:center;min-width:64px;height:52px;border:1px solid #d5e9dc;background:#f6fbf7;border-radius:10px;font-size:12.5px;font-weight:700;color:#065c2b;cursor:pointer;padding:0 6px;font-family:inherit;white-space:nowrap;line-height:1.3}.mhd .clipM button:active{background:#e9f7ee}
.mhd.rtl .clipM button,.mhd.rtl .fnR select{font-family:Noori,'Jameel Noori Nastaleeq',serif;font-weight:400;font-size:16px}
.mhd .att2 .th{display:flex;flex-wrap:wrap;gap:4px}.mhd .att2 .th span{position:relative;width:34px;height:34px;border-radius:7px;overflow:hidden;border:1px solid #bcd9c6}.mhd .att2 .th img{width:100%;height:100%;object-fit:cover}.mhd .att2 .th i{position:absolute;top:0;right:0;background:rgba(185,28,28,.9);color:#fff;font-style:normal;font-size:11px;line-height:14px;width:14px;text-align:center;cursor:pointer}
.mhd .bt{margin-top:8px}.mhd .bt button{height:38px}
.mhd .ls2{display:flex;flex-direction:column;gap:8px}
.mhd .it2{border-radius:13px;border:1px solid;padding:8px 10px}
.mhd .it2.Pending{background:#fff5f5;border-color:#fecaca}.mhd .it2.Under{background:#fffaeb;border-color:#fde68a}.mhd .it2.Solved{background:#f0fbf3;border-color:#bbf7d0}
.mhd .it2 .h{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.mhd .it2 .id{font:800 13px Arial,sans-serif;color:#0f3d6e}.mhd .it2 .ty2{font-size:12px;color:#4b6355}
.mhd .it2 .st{margin-inline-start:auto;font-size:12px;font-weight:800;border-radius:999px;padding:2px 9px}
.mhd .it2.Pending .st{background:#fee2e2;color:#b91c1c}.mhd .it2.Under .st{background:#fef3c7;color:#92400e}.mhd .it2.Solved .st{background:#dcfce7;color:#15803d}
.mhd .it2 .acts{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}
.mhd .it2 .ab{height:32px;border-radius:9px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-weight:700;font-size:12.5px;padding:0 9px;cursor:pointer;font-family:inherit}
.mhd.rtl .it2 .ab{font-family:Noori,'Jameel Noori Nastaleeq',serif;font-weight:400;font-size:15px}
.mhd .it2 .ab.o{background:#fff7ed;border-color:#fdba74;color:#c2410c}.mhd .it2 .ab.r{background:#fff1f2;border-color:#fecdd3;color:#be123c}
.mhd .it2 .bd{cursor:pointer}.mhd .it2 .sj{display:block;font-weight:800;font-size:15px;overflow-wrap:anywhere}
.mhd .it2 .tx2{font-size:13.5px;color:#334155;line-height:1.6;white-space:pre-wrap;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.mhd .it2 .tx2.ur,.mhd .it2 .rp.ur{font-family:Noori,'Jameel Noori Nastaleeq',serif;font-size:16px;line-height:1.9}
.mhd .it2 .rp{margin-top:6px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:9px;padding:6px 8px;font-size:13.5px;color:#065f46;white-space:pre-wrap;overflow-wrap:anywhere}
.mhd .it2 .dtl{margin-top:4px;font:12px Arial,sans-serif;color:#64748b;direction:ltr;unicode-bidi:isolate}.mhd.rtl .it2 .dtl{text-align:right}
.mhd .sr{display:flex;align-items:center;gap:6px;margin-bottom:6px;direction:ltr}.mhd .sr .bx2{flex:1;display:flex;align-items:center;height:36px;border:1.5px solid #a9cdb6;border-radius:10px;background:#fff;padding:0 10px}
.mhd .sr .bx2 b{font:800 14px Arial,sans-serif;color:#0f3d6e}.mhd .sr input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:700 15px Arial,sans-serif;color:#13261b;direction:ltr;text-align:left;padding:0 2px}
.mhd .sr button{width:36px;height:36px;border-radius:10px;border:1.5px solid #cbd5e1;background:#fff;color:#334155;cursor:pointer}
.mhd .sg:empty{display:none}.mhd .sg{border:1.5px solid #a9cdb6;border-radius:12px;background:#fff;max-height:280px;overflow-y:auto;margin:-2px 0 8px;box-shadow:0 6px 16px rgba(15,61,40,.12)}
.mhd .sg button{display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;border:0;border-bottom:1px dashed #e2e8f0;background:#fff;cursor:pointer;font:inherit;color:#13261b;text-align:start}
.mhd .sg button:last-child{border-bottom:0}.mhd .sg button:active,.mhd .sg button.on{background:#ecfdf5}
.mhd .sg .hn{flex:none;font:800 13.5px Arial,sans-serif;color:#0f3d6e;direction:ltr}.mhd .sg .t{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px}
.mhd .sg .s{flex:none;font-size:11.5px;font-weight:700;padding:2px 7px;border-radius:999px;white-space:nowrap}.mhd .sg .d .s{background:#dcfce7;color:#15803d}.mhd .sg .w .s{background:#fef3c7;color:#92400e}.mhd .sg button.n .s{background:#dbeafe;color:#1d4ed8}
.mhd .sgE{padding:10px;font-size:13.5px;color:#64748b;text-align:center}
.mhd #mhdRes:not(:empty){margin-bottom:8px}.mhd .wm{background:#fffbeb;border:1px solid #fcd34d;color:#92400e;border-radius:10px;padding:5px 9px;margin-bottom:8px;font-size:13px;line-height:1.8}.mhd.rtl .wm{font-size:15px}
@media(max-width:380px){.mhd .tb2 b{font-size:11px}.mhd.rtl .tb2 b{font-size:13px}}
@media(max-width:380px){.mhd .row2{grid-template-columns:1fr}#mhdOv .fb.f3{grid-template-columns:1fr}}
/* HD0212WE263 (#522): تصویر بڑی (64px)، ٹچ = ایڈیٹر؛ ✕ الگ گول بٹن باہر کونے میں (تصویر کے کنارے پر ہاتھ لگنے سے نہیں ہٹتی) + ہٹانے سے پہلے تصدیق */
.mhd .att2 .th{gap:12px;margin:6px 8px 4px}.mhd .att2 .th span{width:64px;height:64px;border-radius:10px;overflow:visible;border:1px solid #bcd9c6}
.mhd .att2 .th img{border-radius:10px;cursor:pointer}
.mhd .att2 .th i{top:-9px;right:-9px;width:26px;height:26px;line-height:22px;font-size:14px;border-radius:50%;border:2px solid #fff;box-sizing:border-box;background:#dc2626}
.mhd .att2 .th u{position:absolute;bottom:3px;left:3px;background:rgba(15,23,42,.72);color:#fff;border-radius:8px;font-size:12px;line-height:1;padding:4px 5px;text-decoration:none;pointer-events:none}
#mhdOv .shots img{width:84px;height:84px;cursor:zoom-in}
/* HD0512SA318: ڈرافٹ چپس — تفصیل کے لیبل اور پیسٹ کے درمیان ایک چھوٹی لائن */
.mhd .tl{gap:6px}.mhd .tl .drs{flex:1;min-width:0;display:flex;gap:4px;overflow-x:auto;justify-content:center;padding:2px 0;scrollbar-width:none}.mhd .tl .drs::-webkit-scrollbar{display:none}
.mhd .dc{flex:none;display:inline-flex;align-items:center;max-width:120px;border-radius:999px;background:#fef3c7;border:1px solid #fcd34d;color:#92400e;font:700 11.5px Arial,sans-serif;overflow:hidden}
.mhd .dc b{padding:3px 6px 3px 8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;font-weight:800}.mhd .dc i{font-style:normal;padding:3px 7px 3px 3px;cursor:pointer;color:#b91c1c}
.mhd .bt.b3{grid-template-columns:1.25fr 1fr 1fr}.mhd .bt .pl{background:#fff7ed;color:#c2410c;border:1.5px solid #fdba74}
.mhd .att2.atTop{margin-top:6px;margin-bottom:6px}.mhd .att2>button.sTop{margin-inline-start:auto;height:34px;border:0;border-radius:10px;background:linear-gradient(180deg,#16a34a,#0e7a3c);color:#fff;font-weight:800;font-size:14px;padding:0 16px;box-shadow:0 2px 0 #065c2b}.mhd .att2>button.sTop[disabled]{opacity:.6}.mhd .att2 .th:empty{display:none}.mhd .att2 .th:not(:empty){flex-basis:100%;display:flex;flex-wrap:wrap;gap:4px}`;
    document.head.appendChild(s);
  }

  function shotsHTML() { return (M.file ? `<span class="fch" dir="ltr"><b>📦 ${esc(M.file.name)}</b><i data-m="rmFile">✕</i></span>` : '') + M.shots.map((d, k) => `<span><img src="${d}" alt="" data-m="shotEdit" data-k="${k}"><u>✏️</u><i data-m="rmShot" data-k="${k}">✕</i></span>`).join(''); }
  /* HD2911SU229 (مالک کا حکم — «صرف ڈیزائن نیا، کوئی فیچر خراب نہیں؛ اردو میں لکھو»): اردو پہلے (EN دبائیں تو انگلش)؛ پرانے صفحے کی سب چیزیں واپس —
     سوالات + حل شدہ سوالات، دوسروں کے مسائل، نیا جواب 🔔، تفصیل میں پیش رفت کی پٹی، کاپی، ایڈٹ / مزید لگائیں، واپس لیں، حذف، دوبارہ بھیجیں، آواز والا مکمل فارم */
  const UR = () => LANG !== 'en';
  const L = (u, e) => UR() ? u : e;
  const stL = st => ({ 'Pending': L('زیرِ التوا', 'Pending'), 'Under Review': L('جائزہ جاری', 'Under Review'), 'Solved': L('حل شدہ', 'Solved') }[st]);
  const tyL = i => i.type === 'sug' ? '💡 ' + L('تجویز', 'Suggestion') : i.type === 'idea' ? L('مشورہ', 'Suggestion') : L('مسئلہ', 'Problem');
  const isNewRep = i => { try { const seen = ls.get('seen', {}) || {}; return !!(seen[i.id] && typeof sig === 'function' && seen[i.id] !== sig(i)); } catch (e) { return false; } };
  function extras() {
    const E = !UR(); let qs = [], oth = [];
    try { qs = [...ghostSent(APPID), ...myList().filter(i => i.app === APPID)].filter(i => i.type === 'ask').sort((x, y) => y.created - x.created).slice(0, 4); } catch (e) {}
    /* HD3011MO247 (مالک کا حکم): «دوسروں کے مسائل / میرا بھی» ختم — ہر فون پر صرف اسی فون کے مسائل؛ دہرا مسئلہ ہیلپ ڈیسک میں خود جانچا جاتا ہے */
    const unC = (typeof CHAT !== 'undefined' && CHAT.mine && CHAT.mine.unC) ? ` <span class="chip mine">🔔 ${CHAT.mine.unC} ${E ? 'new reply' : 'نیا جواب'}</span>` : '';
    return `<section class="dQ"><div class="dQH"><span>💬</span><b>${E ? 'Questions' : 'سوالات'}</b></div>
      ${qs.length ? `<div class="dQg">${qs.map((i, k) => dCard(i, k + 1, 'q')).join('')}</div>` : `<div class="dEmpty">${E ? 'No question yet' : 'ابھی کوئی سوال نہیں'}</div>`}
      <button class="dChat" data-act="chat" data-id="${esc(APPID)}">💬 ${E ? 'Ask a question (chat)' : 'سوال پوچھیں / رہنمائی (چیٹ)'}${unC}</button></section>
    <button class="dQDone" data-act="qDone" data-id="${esc(APPID)}"><span class="dQi">?</span><b>${E ? 'Answered questions' : 'حل شدہ سوالات'}</b><span class="dCh">${E ? '›' : '‹'}</span></button>
    <div class="dFoot"><i></i><span>🌿 ${E ? 'Your problems matter to us' : 'آپ کے مسائل ہمارے لیے اہم ہیں'}</span><i></i></div>`;
  }
  /* HD2911SU231 (مالک کا حکم): صفحہ سمٹا ہوا؛ اوپر ٹیب «✏️ نیا · 📨 بھیجے گئے · 🛠️ کام جاری · ✅ حل شدہ» (گنتی کے ساتھ — سیدھا وہیں)؛ عنوان پورا چوڑا،
     اوپر لیبل (اردو میں دائیں، انگلش میں بائیں)؛ ہر درخواست کے کارڈ پر شروع میں ہی بٹن — دوبارہ بھیجیں، کاپی، حذف / واپس لیں، ایڈٹ — اور مسئلہ + جواب سامنے؛ صرف اسی ایپ کے */
  const grp = i => (i.status === 'done' || i.status === 'dup') ? 'done' : i.status === 'new' ? 'sent' : 'work';
  function card(i) {
    const st = stOf(i), g = grp(i), A = (k, t, c) => `<button type="button" class="ab ${c || ''}" data-act="${k}" data-id="${esc(i.id)}">${t}</button>`;
    const acts = g === 'done'
      ? ((typeof roPending === 'function' && roPending(i)) ? `<span class="ab o">🔁 ${L('دوبارہ کھول دیا — ٹیم کے پاس واپس', 'Reopened — back with our team')}</span>` : A(typeof reopenAsk === 'function' ? 'reopen' : 'resend', '🔁 ' + L('دوبارہ کھولیں — حل نہیں ہوا', 'Reopen — not solved'), 'o')) + A('cpIssue',   /* HD#461 */ '📋 ' + L('کاپی', 'Copy')) + A('delMine', '🗑 ' + L('حذف', 'Delete'), 'r')
      : (g === 'sent' && !i._loc ? A('withdraw', '↩ ' + L('واپس لیں', 'Withdraw'), 'r') : '') + (!i._loc ? A('edIssue', '✏️ ' + L('ایڈٹ / مزید لگائیں', 'Edit / add')) : '') + A('cpIssue', '📋 ' + L('کاپی', 'Copy')) + A('delMine', '🗑 ' + L('حذف', 'Delete'), 'r');   /* HD#372 (#654): حذف کا لال بٹن ہر کارڈ پر — نیا، بھیجے گئے، کام جاری، حل شدہ */
    const body = bodyOf(i);
    return `<div class="it2 ${st.split(' ')[0]}">
      <div class="h"><span class="id">${hid(i.no)}</span><span class="ty2">${tyL(i)}</span>${isNewRep(i) ? `<em class="nr">🔔 ${L('نیا جواب', 'New reply')}</em>` : ''}<span class="st">${stL(st)}</span></div>
      <div class="acts">${acts}<button type="button" class="ab" data-m="open" data-id="${esc(i.id)}">📄 ${L('تفصیل / شیئر', 'Details / share')}</button></div>
      <div class="bd" data-m="open" data-id="${esc(i.id)}">${urSpan(subjOf(i), 'sj')}${body && body !== subjOf(i) ? `<div class="tx2${hasUr(body) ? ' ur' : ''}" dir="auto">${richOf(i, true) || esc(body)}</div>` : ''}</div>
      ${i.reply ? `<div class="rp${hasUr(i.reply) ? ' ur' : ''}" dir="auto"><b>💬 ${L('جواب', 'Reply')}:</b> ${esc(i.reply)}</div>` : ''}${rmedHTML(i)}
      <div class="dtl">📅 ${dt(i.created)}${g === 'done' && i.doneAt ? ' · ✅ ' + dt(i.doneAt) : ''}</div></div>`;
  }
  /* HD#484 (مالک کا ڈیزائن، #826 / #829): دو صاف بٹن — 🟩 «<ایپ> کے متعلق مسئلہ بتائیں» (ایپ کا لوگو) اور 💡 «نئی سوچ، خیال یا مشورہ شیئر کریں» — چھوٹے، الگ الگ ڈبے */
  function btn2() {
    let a = null; try { a = appOf(APPID); } catch (e) {}
    const an = a ? esc(a.en || AN(a)) : '', lg = a && a.img ? `<img src="${esc(a.img)}" alt="">` : `<span>${a && a.emoji ? a.emoji : '🛠️'}</span>`, ds = M.sending ? 'disabled' : '';
    return `<div class="vf2r"><button type="button" class="vfNew vfN2" data-m="vfBug" ${ds}><i class="vfLg">${lg}</i><i class="vfDv"></i><span class="vfTx"><i class="vfPl">＋</i><span><b>${UR() ? an + ' کے متعلق' : 'Problem with ' + an}</b><em>${L('مسئلہ بتائیں', 'Report a problem')}</em></span></span></button>
    <button type="button" class="vfSug vfS2" data-m="vfSug" ${ds}><i class="vfIc">💡<u>💬</u></i><span><b>${L('نئی سوچ، خیال یا مشورہ شیئر کریں', 'Share a new idea or suggestion')}</b><small>${L('ایپ کی بہتری کے لیے کوئی نیا آئیڈیا یا مشورہ ہو تو ہم سے شیئر کریں — ہم غور کر کے جواب دیں گے، ان شاء اللہ۔', 'Have an idea to make the app better? Share it — we will look at it and reply.')}</small></span></button></div>`;
  }
  function newSec(needWho, E) {
    return `<section class="card" id="mhdForm">
    ${needWho ? `<div class="nm"><div><div class="lb">${L('آپ کا نام', 'Your name')}</div><input class="in ${E.name ? 'bad' : ''}" id="mhdName" value="${esc(M.name)}" dir="auto"></div><div><div class="lb">${L('موبائل نمبر', 'Mobile number')}</div><input class="in ${E.phone ? 'bad' : ''}" id="mhdPhone" inputmode="tel" value="${esc(M.phone)}"></div></div><div class="er ${E.name || E.phone ? 'on' : ''}">${L('نام اور درست موبائل نمبر لکھیں', 'Please write your name and a correct mobile number')}</div>` : ''}
    ${btn2()}
    ${drMine().length ? `<div class="tl" style="justify-content:center">${drChips()}</div>` : ''}
    ${curFilled() ? `<div class="vfPv" data-m="vfOpen" dir="auto">${M.type === 'sug' ? '💡 ' : ''}${esc(String(M.text || '').trim().slice(0, 160)) || '🖼️'}</div>${M.shots.length ? `<div class="th vfTh" id="mhdTh">${shotsHTML()}</div>` : ''}` : ''}
    <div class="er ${E.text || E.subj ? 'on' : ''}">${L('تفصیل لکھیں', 'Please write the details')}</div>
    ${curFilled() || drMine().length ? `<div class="bt b3"><button type="button" class="sm" data-m="submit" ${M.sending ? 'disabled' : ''}>${M.sending ? '⏳ ' + L('بھیج رہے ہیں…', 'Submitting…') : '✔ ' + L('بھیجیں', 'Submit') + ((drMine().length + (curFilled() ? 1 : 0)) > 1 ? ' (' + drNo(drMine().length + (curFilled() ? 1 : 0)) + ')' : '')}</button><button type="button" class="pl" data-m="vfOpen" ${M.sending ? 'disabled' : ''}>✏️ ${L('کھولیں', 'Open')}</button><button type="button" class="cx" data-m="cancel">✕ ${L('منسوخ', 'Cancel')}</button></div>` : ''}
  </section>${window.HDCards ? HDCards.html(APPID) : ''}`;   /* 💳 HD#516: ایپس کے وزٹنگ کارڈ (cards.js) */
  }
  /* HD#485 (مالک کا حکم): مالک کا اپنا «نیا مسئلہ / مشورہ» صفحہ (#/new/<ایپ>) بھی اسی ڈیزائن میں — اوپر ایپ کا ڈراپ ڈاؤن، دو بٹن، پورا بڑا لکھنے کا صفحہ؛ فونٹ چپس / قسم کے بٹن ختم؛ پرانا مکمل فارم (آواز ریکارڈ) نیچے چھوٹے لنک میں */
  function nfView() {
    css(); vfCss();
    const who = me(), needWho = !who.name || !(typeof phoneOk === 'function' ? phoneOk(who.phone) : who.phone);
    if (needWho && !M.name && !M.phone) { M.name = who.name; M.phone = who.phone; }
    let a = null; try { a = appOf(APPID); } catch (e) {}
    const own = Store.isOwner(), opts = APPS.filter(x => (!x.hide || x.id === APPID || own) && (x.id === APPID || !(own && typeof isArc === 'function' && isArc(x.id)))).map(x => `<option value="${esc(x.id)}" ${x.id === APPID ? 'selected' : ''}>${esc(AN(x))}</option>`).join('');
    return `<div class="mhd ${UR() ? 'rtl' : ''}">
  <div class="hd nfHd">${a ? appIcon(a, 'appMini') : ''}<div class="tt"><b>${L('نیا مسئلہ / مشورہ', 'New problem / idea')}</b></div><select id="nfApp" aria-label="app">${opts}</select></div>
  ${newSec(needWho, M.err)}
  <input type="file" id="fileIn" hidden><input type="file" id="camIn" hidden><div id="drop" hidden></div></div>`;
  }
  function view() {
    css(); vfCss();
    const Ls = list(), who = me(), C = { sent: 0, work: 0, done: 0 }; Ls.forEach(i => C[grp(i)]++);
    const needWho = !who.name || !(typeof phoneOk === 'function' ? phoneOk(who.phone) : who.phone);
    if (needWho && !M.name && !M.phone) { M.name = who.name; M.phone = who.phone; }
    const E = M.err, tab = M.tab || 'new';
    const SG = sugList();
    const T_ = (k, ic, t, n) => `<button type="button" class="tb2 ${tab === k ? 'on' : ''} t-${k}" data-m="tab" data-t="${k}"><span>${ic}</span><b>${t}</b>${n != null ? `<i>${n}</i>` : ''}</button>`;
    const SUB = M.sending ? '⏳ ' + L('بھیج رہے ہیں…', 'Submitting…') : '✔ ' + L('بھیجیں', 'Submit') + ((drMine().length + (curFilled() ? 1 : 0)) > 1 ? ' (' + drNo(drMine().length + (curFilled() ? 1 : 0)) + ')' : ''); // HD0512SA321 (#565): اوپر والے بھیجیں بٹن کے لیے
    let main;
    if (tab === 'new') main = newSec(needWho, E);   /* HD#352 (#629): «سوالات» / «حل شدہ سوالات» / نیچے کی سطر ختم — اسکرین کم سکرول */
    else if (tab === 'sug') main = `<div class="wm">💡 ${L('آپ کی تجاویز اور ان کے جواب — شکریہ! آپ کی رائے سے ایپ بہتر ہوتی ہے۔', 'Your suggestions and our replies — thank you! Your ideas make the app better.')}</div><div class="ls2">${SG.length ? SG.map(card).join('') : `<div class="em">${L('ابھی کوئی تجویز نہیں', 'No suggestion yet')}</div>`}</div>`;
    else { const LL = Ls.filter(i => grp(i) === tab);
      main = `${tab === 'sent' && LL.length ? `<div class="wm">⏳ ${sentMsg()}</div>` : ''}<div class="ls2">${LL.length ? LL.map(card).join('') : `<div class="em">${{ sent: L('کوئی بھیجا گیا مسئلہ انتظار میں نہیں', 'Nothing waiting'), work: L('ابھی کسی پر کام جاری نہیں', 'Nothing in progress'), done: L('ابھی کوئی حل شدہ نہیں', 'Nothing solved yet') }[tab]}</div>`}</div>`; }
    return `<div class="mhd ${UR() ? 'rtl' : ''}">
  <div class="hd"><span class="ic">🎧</span><div class="tt"><b>${L('مدد و راہنمائی', 'Help Desk')}</b><small class="an">${esc(AN(appOf(APPID)))}</small></div><span class="pd">${L('زیرِ التوا', 'Pending')}: <b>${String(C.sent + C.work).padStart(2, '0')}</b></span></div>
  <div class="sr"><span>🔎</span><div class="bx2"><b>HD-</b><input id="mhdQ" type="text" inputmode="numeric" autocomplete="off" placeholder="${L('ٹچ کریں — اپنے مسئلے نیچے', 'Tap — your problems below')}" value="${esc(M.q)}"></div><button type="button" data-m="qx" id="mhdQx" style="display:${M.q ? 'block' : 'none'}">✕</button></div>
  <div class="sg" id="mhdSug">${sug()}</div>
  <div class="ls2" id="mhdRes">${results()}</div>
  <div id="mhdBody" style="display:${M.q ? 'none' : 'block'}"><div class="tabs2">${T_('new', '✏️', L('نیا', 'New'))}${T_('sent', '📨', L('بھیجے گئے', 'Sent'), C.sent)}${T_('work', '🛠️', L('کام جاری', 'In progress'), C.work)}${T_('done', '✅', L('حل شدہ', 'Solved'), C.done)}${SG.length ? T_('sug', '💡', L('تجاویز', 'Ideas'), SG.length) : ''}</div>
  ${main}</div></div>`;   /* HD#352 (#629): نیچے کا فوٹر بھی ختم */
  }

  /* ---------- پاپ اپ ---------- */
  function ov(html) { let o = document.getElementById('mhdOv'); if (!o) { o = document.createElement('div'); o.id = 'mhdOv'; document.body.appendChild(o); o.addEventListener('click', e => { if (e.target === o) close(); }); } o.className = UR() ? 'rtl' : ''; o.innerHTML = `<div class="bx">${html}</div>`; }
  function close() { const o = document.getElementById('mhdOv'); if (o) o.remove(); M.det = null; }
  /* HD2911SU235: 24 گھنٹے والا پیغام (پاپ اپ اور «بھیجے گئے») */
  const waitMsg = idea => idea === 'sug'
    ? L('آپ کی تجویز ہمیں مل گئی — بہت شکریہ! ہم اسے غور سے دیکھیں گے اور جواب یہیں «💡 تجاویز» میں ملے گا۔', 'We have received your suggestion — thank you very much! We will look at it carefully and the reply will appear here in «💡 Ideas».')
    : idea
    ? L('آپ کا مشورہ ہمارے لیے بہت اہم ہے۔ ہم باری کے مطابق جلد از جلد اسے دیکھیں گے۔ زیادہ سے زیادہ 24 گھنٹے لگ سکتے ہیں۔', 'Your suggestion is very important to us. We will review it in turn as soon as possible. It may take up to 24 hours.')
    : L('آپ کا مسئلہ ہمارے لیے بہت اہم ہے۔ ہم باری کے مطابق جلد از جلد حل کرنے کی کوشش کریں گے۔ زیادہ سے زیادہ 24 گھنٹے لگ سکتے ہیں۔', 'Your problem is very important to us. We will try to solve it in turn as soon as possible. It may take up to 24 hours.');
  const sentMsg = () => L('آپ کے مسائل اور مشورے ہمارے لیے بہت اہم ہیں۔ ہم باری کے مطابق جلد از جلد حل کرنے کی کوشش کریں گے۔ زیادہ سے زیادہ 24 گھنٹے لگ سکتے ہیں۔', 'Your problems and suggestions are very important to us. We will try to solve them in turn as soon as possible. It may take up to 24 hours.');

  /* HD2911SU235: ہیلپ آئی ڈی سے تلاش — صرف نمبر لکھیں، HD- خود لگا ہوا */
  const qNum = v => String(v || '').replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '').slice(0, 8);
  function findNo(n) {
    const seen = new Set(), out = [];
    const add = a => { try { a().forEach(i => { if (Number(i.no) === n && !seen.has(i.id)) { seen.add(i.id); out.push(i); } }); } catch (e) {} };
    add(() => myList());
    add(() => ghostAll().map(g => Object.assign({ status: 'new' }, g)));
    if (Store.isOwner()) add(() => ISSUES);   /* HD3011MO247: گاہک کو صرف اپنے مسئلے — دوسروں کے نہیں */
    return out;
  }
  function found(i) {
    if (i.app === APPID && list().some(x => x.id === i.id)) return card(i);
    const st = stOf(i), own = Store.isOwner(), mine = i.dev === DEV || !i.dev;
    const txt = own || mine ? (i.text || '') : ptext(i), sj = subjOf({ text: txt });
    return `<div class="it2 ${st.split(' ')[0]}"><div class="h"><span class="id">${hid(i.no)}</span><span class="ty2">${tyL(i)} · ${esc(AN(appOf(i.app)))}</span><span class="st">${stL(st)}</span></div>
      <div class="bd"${own ? ` data-act="open" data-id="${esc(i.id)}"` : ''}>${urSpan(sj, 'sj')}</div>
      ${i.reply ? `<div class="rp${hasUr(i.reply) ? ' ur' : ''}" dir="auto"><b>💬 ${L('جواب', 'Reply')}:</b> ${esc(i.reply)}</div>` : ''}</div>`;
  }
  /* 🔎 HD3011MO247 (مالک کا حکم): تلاش کے خانے پر انگلی لگتے ہی اسی فون کے اسی ایپ کے سب مسئلے — ایک ایک لائن: HD نمبر · چھوٹا عنوان · حالت کا نشان
     (📨 بھیجا گیا — ابھی کسی نے نہیں دیکھا، 👁️ دیکھ لیا، 🛠️ کام جاری، ✅ حل)؛ نمبر لکھیں تو وہی چھنتے ہیں؛ حذف شدہ کبھی نہیں (myList میں نہیں) */
  const sIc = i => (i.status === 'done' || i.status === 'dup') ? ['✅', L('حل', 'Solved'), 'd'] : i.status === 'new' ? ['📨', L('بھیجا گیا', 'Sent'), 'n'] : i.status === 'seen' ? ['👁️', L('دیکھ لیا', 'Seen'), 'w'] : ['🛠️', L('کام جاری', 'In progress'), 'w'];
  function sug() {
    if (!M.qf) return '';
    let L0 = []; try { L0 = list(); } catch (e) {}
    const q = String(M.q || '').replace(/^0+/, '');
    const R0 = L0.filter(i => !q || String(Number(i.no) || '').includes(q)).sort((a, b) => b.created - a.created);
    if (!R0.length) return `<div class="sgE">${L0.length ? L('اس نمبر کا آپ کا کوئی مسئلہ نہیں', 'No problem of yours with this number') : L('اس فون سے ابھی کوئی مسئلہ نہیں بھیجا گیا', 'No problem sent from this phone yet')}</div>`;
    return R0.map(i => { const c = sIc(i), sj = subjOf(i); return `<button type="button" class="${c[2]}${q && String(Number(i.no)) === q ? ' on' : ''}" data-m="qpick" data-no="${esc(String(i.no || ''))}"><span class="hn">${hid(i.no)}</span><span class="t${hasUr(sj) ? ' ur' : ''}" dir="auto">${esc(sj)}</span><span class="s">${c[0]} ${c[1]}</span></button>`; }).join('');
  }
  function sugPaint() { const g = document.getElementById('mhdSug'); if (g) g.innerHTML = sug(); }
  function results() {
    if (!M.q) return '';
    const r = findNo(Number(M.q));
    return r.length ? r.map(found).join('') : `<div class="em"><b dir="ltr">${hid(M.q)}</b> ${L('نہیں ملا', 'not found')}</div>`;
  }

  function okPop(no, subj, idea, ids) {
    if (VF.busy) { VF.pop = [no, subj, idea, ids]; return; }   /* HD#361 (#643): بھیجتے وقت پہلے پروگریس + کامیابی اینیمیشن، پھر یہ پیغام */
    ov(`<div class="ok">✓</div><h3>${L('کامیابی سے جمع ہو گئی', 'Submitted Successfully')}</h3>
      <div class="ur">${waitMsg(idea)}</div>
      <table><tr><td>${L('ہیلپ آئی ڈی', 'Help ID')}</td><td><b>${ids && ids.length > 1 ? ids.map(hid).join(' · ') : hid(no)}</b></td></tr><tr><td>${L('عنوان', 'Subject')}</td><td dir="auto">${esc(subj)}</td></tr><tr><td>${L('حالت', 'Status')}</td><td><span class="st Under">${stL('Under Review')}</span></td></tr></table>
      <div class="fb"><button type="button" class="b1" data-m="close">${L('ٹھیک ہے', 'Okay')}</button></div>`);
  }
  async function detail(id) {
    const i = list().concat(sugList()).find(x => x.id === id); if (!i) return;
    M.det = { i, shots: [] };
    try { if (typeof sig === 'function') rememberMine(i.id, sig(i)); } catch (e) {}
    const draw = () => { const st = stOf(i), done = i.status === 'done' || i.status === 'dup', A = (k, t, c) => `<button type="button" class="${c}" data-act="${k}" data-id="${esc(i.id)}">${t}</button>`;
      ov(`<div class="hdr">📄 ${hid(i.no)}</div>
      ${done && i.type !== 'ask' && typeof nsBtn === 'function' ? nsBtn(i) : ''}
      <table><tr><td>${L('ہیلپ آئی ڈی', 'Help ID')}</td><td><b>${hid(i.no)}</b></td></tr><tr><td>${L('بھیجنے کا وقت', 'Submitted')}</td><td><b>${dt(i.created)}</b></td></tr>
      <tr><td>${L('عنوان', 'Subject')}</td><td dir="auto" class="${hasUr(subjOf(i)) ? 'urt' : ''}">${esc(subjOf(i))}</td></tr><tr><td>${L('قسم', 'Help Type')}</td><td>${tyL(i)}</td></tr>
      <tr><td>${L('حالت', 'Status')}</td><td><span class="st ${st.split(' ')[0]}">${stL(st)}</span></td></tr>
      <tr><td>${L('تفصیل', 'Details')}</td><td class="tx${hasUr(bodyOf(i)) ? ' urt' : ''}" dir="auto">${richOf(i, true) || esc(bodyOf(i))}</td></tr>
      <tr><td>${L('جواب', 'Reply')}</td><td class="tx${hasUr(i.reply) ? ' urt' : ''}" dir="auto">${i.reply ? esc(i.reply) : '⏳ ' + L('ابھی جواب نہیں آیا', 'No reply yet')}${rmedHTML(i)}</td></tr></table>
      ${!i._loc && !done && typeof custProgress === 'function' ? `<div class="pg">${custProgress(i)}</div>` : ''}
      ${M.det.shots.length ? `<div class="shots">${M.det.shots.map((d, k) => `<img src="${d}" alt="" data-m="shotView" data-k="${k}">`).join('')}</div>` : ''}
      <div class="fb f3 ac">${A('cpIssue', '📋 ' + L('کاپی', 'Copy'), 'b3')}${!i._loc && !done ? A('edIssue', '✏️ ' + L('ایڈٹ / مزید لگائیں', 'Edit / add'), 'b3') : ''}${i.status === 'new' && !i._loc ? A('withdraw', '↩ ' + L('واپس لیں', 'Withdraw'), 'b4') : ''}${A('delMine', '🗑 ' + L('حذف کریں', 'Delete'), 'b4')}${done && !(typeof roPending === 'function' && roPending(i)) ? A(typeof reopenAsk === 'function' ? 'reopen' : 'resend', '🔁 ' + L('دوبارہ کھولیں — حل نہیں ہوا', 'Reopen — not solved'), 'b5') : ''}</div>
      <div class="fb f3"><button type="button" class="b1" data-m="pdf">📄 ${L('PDF شیئر کریں', 'Share as PDF')}</button><button type="button" class="b2" data-m="img">🖼️ ${L('تصویر شیئر کریں', 'Share as Image')}</button><button type="button" class="b3" data-m="close">${L('واپس', 'Cancel')}</button></div>`); };
    draw();
    if (i.shots && !i._loc) { try { const b = await Store.blobs(i.id); M.det.shots = b.filter(x => x.kind === 'shot').map(x => x.data); if (M.det && M.det.i === i) draw(); } catch (e) {} }
  }

  /* ---------- تصویر (کینوس) — کچھ نہیں کٹتا، لمبا متن پورا ---------- */
  function wrap(x, text, w) {
    const out = [];
    String(text || '').split('\n').forEach(par => {
      const words = par.split(/(\s+)/); let ln = '';
      words.forEach(wd => { const t = ln + wd; if (x.measureText(t).width > w && ln.trim()) { out.push(ln.trim()); ln = wd.trimStart(); while (x.measureText(ln).width > w) { let k = ln.length; while (k > 1 && x.measureText(ln.slice(0, k)).width > w) k--; out.push(ln.slice(0, k)); ln = ln.slice(k); } } else ln = t; });
      out.push(ln.trim());
    });
    return out;
  }
  async function canvasOf(i, shots) {
    try { await document.fonts.load('20px Noori'); } catch (e) {}
    const W = 1240, P = 70, S = 2, c = document.createElement('canvas'), x = c.getContext('2d');
    const F1 = s => `${s}px "Segoe UI",Roboto,Arial,Noori,sans-serif`;
    const st = stOf(i), rows = [['Help ID', hid(i.no)], ['Submitted', dt(i.created)], ['Subject', subjOf(i)], ['Help Type', tyOf(i)], ['Status', st]];
    const body = bodyOf(i), lw = W - 2 * P;
    const measure = () => {
      x.font = F1(30); let h = 200;
      rows.forEach(r => { h += Math.max(1, wrap(x, r[1], lw - 260).length) * 46 + 14; });
      h += 70; x.font = F1(30); h += wrap(x, body, lw).length * 48;
      if (i.reply) { h += 80; h += wrap(x, i.reply, lw).length * 48; }
      if (shots.length) h += 60 + Math.ceil(shots.length / 3) * 380;
      return h + 120;
    };
    c.width = W; c.height = 10; x.font = F1(30); const H = measure(); c.width = W; c.height = H;
    x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#065c2b'); g.addColorStop(1, '#0e7a3c'); x.fillStyle = g; x.fillRect(0, 0, W, 150);
    x.fillStyle = '#fff'; x.font = 'bold ' + F1(50); x.textBaseline = 'middle'; x.fillText('Help Desk — ' + hid(i.no), P, 62);
    x.font = F1(28); x.fillText(AN(appOf(APPID)), P, 115);
    let y = 200; x.textBaseline = 'top';
    rows.forEach(r => {
      x.fillStyle = '#4b6355'; x.font = 'bold ' + F1(28); x.direction = 'ltr'; x.textAlign = 'left'; x.fillText(r[0], P, y + 4);
      const L = (x.font = F1(30), wrap(x, r[1], lw - 260));
      if (r[0] === 'Status') { const col = { Pending: ['#fee2e2', '#b91c1c'], 'Under Review': ['#fef3c7', '#92400e'], Solved: ['#dcfce7', '#15803d'] }[st]; x.font = 'bold ' + F1(28); const tw = x.measureText(st).width + 36; x.fillStyle = col[0]; x.beginPath(); x.roundRect ? x.roundRect(P + 260, y - 2, tw, 46, 23) : x.rect(P + 260, y - 2, tw, 46); x.fill(); x.fillStyle = col[1]; x.fillText(st, P + 278, y + 6); }
      else { x.fillStyle = '#13261b'; L.forEach((t, k) => { if (hasUr(t)) { x.direction = 'rtl'; x.textAlign = 'right'; x.fillText(t, W - P, y + k * 46); x.direction = 'ltr'; x.textAlign = 'left'; } else x.fillText(t, P + 260, y + k * 46); }); }
      y += Math.max(1, L.length) * 46 + 14; x.strokeStyle = '#e5efe8'; x.lineWidth = 2; x.beginPath(); x.moveTo(P, y - 6); x.lineTo(W - P, y - 6); x.stroke();
    });
    const block = (ttl, txt) => {
      y += 24; x.fillStyle = '#065c2b'; x.font = 'bold ' + F1(32); x.fillText(ttl, P, y); y += 50; x.font = F1(30); x.fillStyle = '#13261b';
      wrap(x, txt, lw).forEach(t => { if (hasUr(t)) { x.direction = 'rtl'; x.textAlign = 'right'; x.fillText(t, W - P, y); x.direction = 'ltr'; x.textAlign = 'left'; } else x.fillText(t, P, y); y += 48; });
    };
    block(tyOf(i) + ' details', body);
    if (i.reply) block('Reply', i.reply);
    if (shots.length) { y += 30; const cw = (lw - 40) / 3; for (let k = 0; k < shots.length; k++) { try { const im = await loadImg(shots[k]); const s = Math.min(cw / im.naturalWidth, 340 / im.naturalHeight); x.drawImage(im, P + (k % 3) * (cw + 20), y + Math.floor(k / 3) * 380, im.naturalWidth * s, im.naturalHeight * s); } catch (e) {} } }
    x.fillStyle = '#94a3b8'; x.font = F1(22); x.textBaseline = 'alphabetic'; x.fillText(AN(appOf(APPID)) + ' · PBT Help Desk', P, H - 40);
    return c;
  }
  /* ---------- PDF (A4، کئی صفحے) — اپنی چھوٹی PDF بنانے والی، کوئی باہر کی لائبریری نہیں ---------- */
  function pdfFrom(c) {
    const PW = 595.28, PH = 841.89, pxH = Math.floor(c.width * PH / PW), pages = [];
    for (let y = 0; y < c.height; y += pxH) { const h = Math.min(pxH, c.height - y), p = document.createElement('canvas'); p.width = c.width; p.height = pxH; const x = p.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, p.width, p.height); x.drawImage(c, 0, y, c.width, h, 0, 0, c.width, h); pages.push(p); }
    const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
    const put = d => { const b = typeof d === 'string' ? enc.encode(d) : d; parts.push(b); len += b.length; };
    const obj = (n, body) => { offs[n] = len; put(n + ' 0 obj\n'); body.forEach(put); put('\nendobj\n'); };
    put('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    const N = pages.length, kids = []; for (let k = 0; k < N; k++) kids.push((3 + k * 3) + ' 0 R');
    obj(1, ['<< /Type /Catalog /Pages 2 0 R >>']); obj(2, [`<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${N} >>`]);
    pages.forEach((p, k) => {
      const bin = atob(p.toDataURL('image/jpeg', 0.88).split(',')[1]), jb = new Uint8Array(bin.length); for (let q = 0; q < bin.length; q++) jb[q] = bin.charCodeAt(q);
      const pn = 3 + k * 3, im = pn + 1, cn = pn + 2, cs = `q ${PW} 0 0 ${PH} 0 0 cm /Im0 Do Q`;
      obj(pn, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${cn} 0 R >>`]);
      obj(im, [`<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jb.length} >>\nstream\n`, jb, '\nendstream']);
      obj(cn, [`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`]);
    });
    const tot = 3 + N * 3, xr = len; let t = `xref\n0 ${tot}\n0000000000 65535 f \n`; for (let n = 1; n < tot; n++) t += String(offs[n]).padStart(10, '0') + ' 00000 n \n';
    put(t + `trailer\n<< /Size ${tot} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`);
    return new Blob(parts, { type: 'application/pdf' });
  }
  async function shareFile(blob, name, title) {
    const f = new File([blob], name, { type: blob.type });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('⬇️ ' + name);
  }
  async function shareDet(kind) {
    if (!M.det) return; const i = M.det.i;
    busy(true, kind === 'pdf' ? 'PDF…' : 'Image…');
    try {
      const c = await canvasOf(i, M.det.shots);
      if (kind === 'pdf') await shareFile(pdfFrom(c), hid(i.no) + '.pdf', hid(i.no));
      else { const b = await new Promise(r => c.toBlob(r, 'image/png')); await shareFile(b, hid(i.no) + '.png', hid(i.no)); }
    } catch (e) { toast('⚠️ ' + (e.message || e), 3500); } finally { busy(false); }
  }

  /* ---------- فارم ---------- */
  function sync() { const s = document.getElementById('mhdSubj'), t = document.getElementById('mhdText'), n = document.getElementById('mhdName'), p = document.getElementById('mhdPhone'); if (s) M.subj = s.value; if (t) M.text = t.value; if (n) M.name = n.value; if (p) M.phone = p.value; }
  function redraw(nosync) { if (!nosync) sync(); const m = document.getElementById('main'); if (m && R.v === 'app') m.innerHTML = view(); else if (m && R.v === 'new' && document.getElementById('nfApp')) m.innerHTML = nfView(); }
  /* HD#484 (مالک کا حکم): 📎 ہر قسم کی فائل (زپ، JSON، PDF، متن…) — مالک کے فون سے گیٹ ہب گودام APP-BUILDER میں جاتی ہے (وہی «📎 Zip» والا راستہ)، گٹھڑی میں attached/<نمبر>/ */
  const canFile = () => { try { return Store.isOwner() && typeof ghTok === 'function' && !!ghTok() && typeof zipSendUp === 'function'; } catch (e) { return false; } };
  function fileAdd(x) {
    if (!canFile()) { toast(L('⚠️ زپ / فائل صرف ہیلپ ڈیسک کے مالک کے فون سے لگتی ہے — آپ تصویر یا اسکرین شاٹ لگائیں', '⚠️ Files (zip etc.) can be attached only from the owner phone — please attach a picture / screenshot'), 5000); return; }
    const mx = typeof ZIP_MAX !== 'undefined' ? ZIP_MAX : 40 * 1048576;
    if (x.size > mx) { toast(L('⚠️ فائل بہت بڑی ہے — زیادہ سے زیادہ ', '⚠️ File too big — max ') + Math.round(mx / 1048576) + ' MB', 5000); return; }
    M.file = { file: x, name: x.name, size: x.size, mode: /^MRD/i.test(x.name) ? 'only' : 'app' };
    const th = document.getElementById('mhdTh'); if (th) th.innerHTML = shotsHTML();
    toast('📎 ' + x.name, 2500);
  }
  function pick(accept, cam) {
    const f = document.createElement('input'); f.type = 'file'; if (accept) f.accept = accept; if (cam) f.capture = 'environment'; else f.multiple = true;
    f.onchange = async () => { for (const x of f.files) { if (!/^image\//.test(x.type)) { fileAdd(x); continue; } if (M.shots.length >= 10) { toast('Maximum 10 attachments'); break; } try { M.shots.push(await shrink(x)); } catch (e) {} } const th = document.getElementById('mhdTh'); if (th) th.innerHTML = shotsHTML(); };
    f.click();
  }
  /* HD0512SA318 (#554): «➕ ایک اور» — موجودہ مسئلہ (عنوان + تفصیل + اسکرین شاٹ) ڈرافٹ بن کر اوپر چپ بن جائے، فارم خالی ہو کر اگلا مسئلہ لکھنے کو تیار */
  function drAdd() {
    if (M.sending) return; sync();
    M.err = { type: !M.type, subj: !M.subj.trim(), text: M.text.trim().length < 3 };
    if (Object.values(M.err).some(Boolean)) { redraw(true); const b = document.querySelector('.mhd .er.on'); if (b) b.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    DR.push({ app: APPID, type: M.type, subj: M.subj.trim(), text: M.text.trim(), rich: richFor(M.text, M.rich), shots: M.shots.slice() }); drSave();
    Object.assign(M, { subj: '', text: '', rich: '', shots: [], err: {} });
    redraw(true); try { window.scrollTo(0, 0); } catch (e) {}
    toast('✅ ' + L('مسئلہ ڈرافٹ میں جمع ہو گیا — اب اگلا لکھیں، آخر میں «بھیجیں» دبائیں', 'Saved as draft — write the next one, then press Submit at the end'), 3500);
  }
  function drRm(k) {
    if (!DR[k] || !confirm(L('یہ ڈرافٹ ہٹائیں؟', 'Remove this draft?'))) return;
    DR.splice(k, 1); drSave(); redraw();
  }
  function drEdit(k) {
    const d = DR[k]; if (!d || M.sending) return; sync();
    if (M.subj.trim() && M.text.trim().length >= 3) DR[k] = { app: APPID, type: M.type || d.type, subj: M.subj.trim(), text: M.text.trim(), rich: richFor(M.text, M.rich), shots: M.shots.slice() }; else DR.splice(k, 1);
    drSave(); VF.html = ''; Object.assign(M, { type: d.type, subj: d.subj, text: d.text, rich: d.rich || '', shots: d.shots.slice(), err: {} });
    redraw(true); try { window.scrollTo(0, 0); } catch (e) {}
  }
  async function submit() {
    if (M.sending) return; sync();
    const who = me(), name = (M.name || who.name || '').trim(), phone = normPhone(M.phone || who.phone || '');
    const needWho = !!document.getElementById('mhdName');
    const nDr = drMine().length, useCur = !nDr || curFilled();
    M.err = { type: useCur && !M.type, subj: useCur && !M.subj.trim(), text: useCur && M.text.trim().length < 3, name: needWho && !name, phone: needWho && !(typeof phoneOk === 'function' ? phoneOk(phone) : phone) };
    if (Object.values(M.err).some(Boolean)) { redraw(); const b = document.querySelector('.mhd .er.on'); if (b) b.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const items = drMine().map(x => ({ d: x.d, fromDr: true }));
    if (useCur) items.push({ d: { app: APPID, type: M.type, subj: M.subj.trim(), text: M.text.trim(), rich: richFor(M.text, M.rich), shots: M.shots.slice() }, fromDr: false });
    M.sending = true; redraw();
    const sent = []; try { if (typeof FCA_HOLD !== 'undefined') FCA_HOLD++; } catch (e) {}   /* سب مسئلے جانے تک خود گٹھڑی رکی رہے تاکہ ایک ہی گٹھڑی بنے */
    try {
      if (needWho) ls.set('me', { name, phone });
      const P = new URLSearchParams(location.search);
      for (const it of items) {
        const d = it.d, text = (Store.isOwner() && typeof SA_TAG !== 'undefined' ? SA_TAG + '\n' : '') + '📌 Subject: ' + d.subj.replace(/\n/g, ' ') + '\n\n' + d.text;   /* HD#485: مالک کا اپنا مسئلہ — HD#465 والا عنوان */
        const rich = richFor(d.text, d.rich), blobs = d.shots.map(x => ({ kind: 'shot', data: x }));
        const rec = rh => Object.assign({ app: APPID, type: d.type, text, name, phone, ver: P.get('v') || '', dev: DEV, shots: d.shots.length, audio: false, lang: hasUr(text) ? 'ur' : 'en', hold: d.type === 'idea' && !Store.isOwner() ? 'decide' : '' }, rh ? { rich: rh } : {});
        let r;
        try { r = await Store.add(rec(rich), blobs); }
        catch (e1) {   /* HD#358: اگر سرور / فائربیس کے اصول ابھی `rich` خانہ نہیں مانتے تو مسئلہ ضائع نہ ہو — سادہ متن کے ساتھ چلا جائے، رنگ / فونٹ کے بغیر */
          if (rich && /permission|insufficient|denied|rules|not allowed|invalid|unknown|forbidden|\b40[03]\b/i.test(String((e1 && (e1.code || e1.message)) || e1))) { console.warn('[rich] server refused the rich field — sent as plain text:', e1 && (e1.message || e1)); r = await Store.add(rec(''), blobs); try { ls.set('richRefused', Date.now()); } catch (x) {} }
          else throw e1;
        }
        if (M.file && (!it.fromDr || it === items[items.length - 1])) { const fz = M.file; M.file = null; try { await zipSendUp(r, { zip: fz }); } catch (ez) {} try { if (typeof busy === 'function') busy(false); } catch (eb) {} }   /* HD#484 */
        rememberMine(r.id, 'new|0'); addGhost({ id: r.id, no: r.no, app: APPID, type: d.type, text, rich, created: Date.now() });
        sent.push({ r, d });
        if (it.fromDr) { const k = DR.indexOf(d); if (k > -1) { DR.splice(k, 1); drSave(); } } else Object.assign(M, { type: '', subj: '', text: '', rich: '', shots: [], err: {} });   // بھیجا جا چکا ڈرافٹ نکلے؛ ناکامی پر باقی بچے رہیں
      }
      M.sending = false; redraw(true);
      const last = sent[sent.length - 1];
      okPop(last.r.no, sent.length > 1 ? L(drNo(sent.length) + ' مسئلے ایک ساتھ', sent.length + ' requests together') : last.d.subj, last.d.type === 'sug' ? 'sug' : last.d.type === 'idea', sent.map(x => x.r.no));
    } catch (e) {
      M.sending = false; redraw();
      toast(sent.length ? '⚠️ ' + L(drNo(sent.length) + ' چلے گئے، باقی محفوظ ہیں — دوبارہ «بھیجیں» دبائیں۔ ', sent.length + ' sent, the rest are kept — press Submit again. ') + (e.message || e) : '⚠️ Could not submit — please check the internet and try again (' + (e.message || e) + ')', 4500);
    }
    finally { try { if (typeof FCA_HOLD !== 'undefined') { FCA_HOLD = Math.max(0, FCA_HOLD - 1); if (!FCA_HOLD && typeof fcAutoSoon === 'function') setTimeout(fcAutoSoon, 700); } } catch (e) {} }
  }

  /* HD3011MO246 (#481): «🎙️ آواز ریکارڈ… مکمل فارم» دبانے پر جو لکھا ہے وہ ساتھ لے جائیں (app.js اسے مکمل فارم میں بھر دیتا ہے) */
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-act="new"].full'); if (!b) return;
    try { sync(); const subj = String(M.subj || '').trim(), txt = String(M.text || '').trim();
      if (subj || txt || M.shots.length || M.type) window.__mhdCarry = { type: M.type, text: (subj ? '📌 Subject: ' + subj.replace(/\n/g, ' ') + (txt ? '\n\n' : '') : '') + txt, shots: M.shots.slice() };
      Object.assign(M, { type: '', subj: '', text: '', rich: '', shots: [], err: {} }); } catch (x) {} }, true);
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-m]'); if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const m = b.dataset.m;
    if (m !== 'clip') { const cm = document.getElementById('mhdClipM'); if (cm) cm.classList.remove('on'); }
    if (m === 'qx') { sync(); M.q = ''; M.qf = false; redraw(true); return; }
    if (m === 'qpick') { sync(); M.q = String(b.dataset.no || ''); M.qf = false; redraw(true); return; }
    if (m === 'tab') { sync(); M.tab = b.dataset.t; redraw(true); window.scrollTo(0, 0); return; }
    if (m === 'ty') { sync(); M.type = b.dataset.t; M.err.type = false; redraw(); }
    else if (m === 'vfBug' || m === 'vfSug') { sync(); M.type = m === 'vfSug' ? 'sug' : 'bug'; M.err.type = false; vfOpen(); }
    else if (m === 'rmView') { if (window.PBTShotEdit) PBTShotEdit.view(b.getAttribute('src')); }
    else if (m === 'clip') { const cm = document.getElementById('mhdClipM'); if (cm) cm.classList.toggle('on'); }
    else if (m === 'gal' || m === 'pic') pick('image/*');
    else if (m === 'cam') pick('image/*', true);
    else if (m === 'doc') pick('');   /* HD#484: ہر قسم کی فائل */
    else if (m === 'rmFile') { M.file = null; const th = document.getElementById('mhdTh'); if (th) th.innerHTML = shotsHTML(); }   /* HD#338 (#621): فائل — فون کا اپنا فائل مینجر کھلے (صرف image/* ہو تو گیلری کھلتی تھی) */
    else if (m === 'rmShot') { if (!confirm(L('یہ تصویر ہٹائیں؟', 'Remove this picture?'))) return; M.shots.splice(+b.dataset.k, 1); const th = document.getElementById('mhdTh'); if (th) th.innerHTML = shotsHTML(); }
    else if (m === 'shotEdit') { const k = +b.dataset.k, src = M.shots[k]; if (window.PBTShotEdit) PBTShotEdit.edit(src, out => { M.shots[k] = out; const th = document.getElementById('mhdTh'); if (th) th.innerHTML = shotsHTML(); }); }
    else if (m === 'shotView') { const src = M.det && M.det.shots && M.det.shots[+b.dataset.k]; if (src && window.PBTShotEdit) PBTShotEdit.view(src); }
    else if (m === 'paste') { const t = document.getElementById('mhdText'); let c = null; try { c = await navigator.clipboard.readText(); } catch (x) {} if (!c) { toast('Nothing to paste — or long-press the box and choose Paste', 3500); t && t.focus(); return; } if (t) { const s = t.selectionStart ?? t.value.length, en = t.selectionEnd ?? s; t.value = t.value.slice(0, s) + c + t.value.slice(en); t.selectionStart = t.selectionEnd = s + c.length; t.focus(); M.text = t.value; } }
    else if (m === 'vfOpen') vfOpen();
    else if (m === 'oldForm') { sync(); const t = String(M.text || '').trim(); if (t || M.shots.length) window.__mhdCarry = { type: M.type === 'sug' ? 'idea' : (M.type || 'bug'), text: t, shots: M.shots.slice() }; window.__oldForm = R.a; try { render(); } catch (x) {} window.scrollTo(0, 0); }
    else if (m === 'vfClose') { if (!VF.busy) vfClose(); }
    else if (m === 'vfSend') vfSend();
    else if (m === 'vfAdd') vfAdd();
    else if (m === 'vfPaste') vfPaste();
    else if (m === 'vfPv') vfPv();
    else if (m === 'mkUp' || m === 'mkDown') { if (VF.mk) { VF.mk.dy = Math.max(-20, Math.min(120, (VF.mk.dy || 0) + (m === 'mkUp' ? 14 : -14))); try { localStorage.setItem('pbthd_vfmic4y', VF.mk.dy); } catch (e) {} vfMkApply(); } }   /* HD#371: مائک اوپر / نیچے */
    else if (m === 'mkMinus') vfMkSize(1 / 1.18);   /* HD#362 (#644): مائک چھوٹا */
    else if (m === 'mkPlus') vfMkSize(1.18);   /* HD#362 (#644): مائک بڑا */
    else if (m === 'submit') { vfAuto(); submit(); }
    else if (m === 'drAdd') { vfAuto(); drAdd(); }
    else if (m === 'drEdit') drEdit(+b.dataset.k);
    else if (m === 'drRm') drRm(+b.dataset.k);
    else if (m === 'cancel') { Object.assign(M, { type: '', subj: '', text: '', shots: [], err: {}, file: null }); redraw(true); }
    else if (m === 'open') { sync(); detail(b.dataset.id); }
    else if (m === 'close') close();
    else if (m === 'pdf' || m === 'img') shareDet(m);
  }, true);
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#mhdOv [data-act]'); if (b) { const o = document.getElementById('mhdOv'); if (o) o.remove(); M.det = null; } }, true);
  document.addEventListener('input', e => { if (e.target.id !== 'mhdQ') return;
    M.q = qNum(e.target.value); if (e.target.value !== M.q) e.target.value = M.q;
    const r = document.getElementById('mhdRes'), b = document.getElementById('mhdBody'), x = document.getElementById('mhdQx');
    if (r) r.innerHTML = results(); if (b) b.style.display = M.q ? 'none' : 'block'; if (x) x.style.display = M.q ? 'block' : 'none'; M.qf = true; sugPaint(); });
  document.addEventListener('click', e => { if (e.target.closest && !e.target.closest('.clipW')) { const cm = document.getElementById('mhdClipM'); if (cm) cm.classList.remove('on'); } });   /* HD#336: 📎 مینو باہر ٹچ پر بند */
  document.addEventListener('focusin', e => { if (e.target && e.target.id === 'mhdQ') { M.qf = true; sugPaint(); } });
  document.addEventListener('focusout', e => { if (e.target && e.target.id === 'mhdQ') setTimeout(() => { const a = document.activeElement; if (a && a.id === 'mhdQ') return; M.qf = false; sugPaint(); }, 250); });
  document.addEventListener('input', e => { if (e.target.closest && e.target.closest('.mhd')) { sync(); if (e.target.id === 'mhdText') mhdGrow(e.target); } });   /* HD0512SA318 (#554، مالک کا حکم): «بہت لمبا لکھا ہے» والا پیغام ختم */

  /* HD0112TU261 (#521): تفصیل کا ڈبہ بڑا — لکھتے ہوئے خود بڑھے، کی بورڈ کے اوپر ہی رہے */
  function mhdGrow(t) { try { const vh = (window.visualViewport ? visualViewport.height : innerHeight) * 0.6; const cur = t.offsetHeight; t.style.height = 'auto'; t.style.height = Math.max(cur, Math.min(Math.max(t.scrollHeight + 4, 230), Math.max(230, vh))) + 'px'; } catch (x) {} }
  function mhdKb(t) { setTimeout(() => { try { t.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) {} }, 320); }
  document.addEventListener('focusin', e => { if (e.target && e.target.id === 'mhdText') { mhdGrow(e.target); mhdKb(e.target); } });
  if (window.visualViewport) visualViewport.addEventListener('resize', () => { const a = document.activeElement; if (a && a.id === 'mhdText') { mhdGrow(a); mhdKb(a); } });
  /* ======== HD#355 (مالک کا حکم): مسئلہ / مشورہ / عنوان بٹن ختم — «＋ نیا مسئلہ لکھیں» دبانے پر پورا چیٹ باکس؛ اندر ہاتھ سے کھسکنے والا رنگین مائک (بول کر فوراً لکھے، کی پیڈ نہ کھلے)، «بھیجیں» ہمیشہ سامنے ======== */
  const VF = { on: false, sr: null, drag: null, pos: null, vv: null, rng: null, pend: {}, html: '', pn: '', bg: '', L: { fore: 38, hilite: 88, page: 96 }, sel: {} };
  const VK = 'pbthd_vfmic', VBG = 'pbthd_vfbg', VK3 = 'pbthd_vfmic3', VBD = 'pbthd_vfbd';
  const VK2 = 'pbthd_vfmic2';   /* HD#360: نیا (پرانی کنجی VK جوں کی توں) */
  const FONTS = [['noori', 'نوری نستعلیق'], ['kash', 'نوری کشیدہ'], ['noto', 'نوٹو نستعلیق'], ['naskh', 'نسخ'], ['amiri', 'امیری'], ['alqalam', 'القلم خاور'], ['alfars', 'الفارس ابان'], ['sameer', 'سمیر الماس'], ['akram', 'اکرم یونیکوڈ'], ['gandhara', 'گندھارا ثلث']];
  const FF = { noori: "Noori,'Jameel Noori Nastaleeq',serif", kash: 'NooriK,Noori,serif', noto: "'Noto Nastaliq Urdu',Noori,serif", naskh: "'Noto Naskh Arabic',serif", amiri: 'Amiri,serif', alqalam: 'AlQalam,Noori,serif', alfars: 'AlFars,Noori,serif', sameer: 'SameerAlmas,Noori,serif', akram: 'AkramU,Noori,serif', gandhara: 'GandharaSuls,Noori,serif' };
  function vfCss() {
    if (document.getElementById('vfCss')) return;
    const s = document.createElement('style'); s.id = 'vfCss';
    s.textContent = `
.mhd .vfNew{width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:118px;border:0;border-radius:20px;background:linear-gradient(180deg,#16a34a,#0e7a3c);color:#fff;box-shadow:0 5px 0 #065c2b,0 10px 20px rgba(6,92,43,.25);margin:6px 0 10px;font-family:inherit}
.mhd .vfNew:active{transform:translateY(3px);box-shadow:0 2px 0 #065c2b}
.mhd .vfSug{width:100%;display:flex;flex-direction:column;align-items:center;gap:0;border:2px dashed #f59e0b;border-radius:18px;background:linear-gradient(180deg,#fffbeb,#fef3c7);color:#92400e;padding:8px 10px;margin:0 0 10px;cursor:pointer}
.mhd .vfSug span{font-size:26px;line-height:1.1}.mhd .vfSug b{font-size:19px;font-family:Noori,'Jameel Noori Nastaleeq',serif;line-height:1.8}.mhd .vfSug small{font-size:12px;color:#a16207}.mhd .vfSug[disabled]{opacity:.6}
.mhd .rmd,#mhdOv .rmd{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.mhd .rmd img,#mhdOv .rmd img{width:84px;height:84px;object-fit:cover;border-radius:10px;border:1px solid #e5e7eb;cursor:zoom-in}.mhd .rmd audio,#mhdOv .rmd audio{width:100%;max-width:320px}
.mhd .tb2.t-sug.on{background:#f59e0b;border-color:#f59e0b}.mhd .vfNew[disabled]{opacity:.6}
.mhd .vfNew .vfPl{font-size:52px;line-height:1;font-weight:300;font-family:Arial,sans-serif}.mhd .vfNew b{font-size:23px;font-family:Noori,'Jameel Noori Nastaleeq',serif;line-height:1.7}
.mhd .vfPv{border:1.5px dashed #86c9a0;background:#f3fbf6;border-radius:14px;padding:8px 12px;margin:0 0 8px;font-size:15px;color:#13261b;max-height:96px;overflow:hidden;cursor:pointer;font-family:Noori,'Jameel Noori Nastaleeq',serif;line-height:2}
.mhd .vfTh{display:flex;flex-wrap:wrap;gap:12px;margin:4px 8px 8px}.mhd .vfTh span{position:relative;width:64px;height:64px}.mhd .vfTh img{width:100%;height:100%;object-fit:cover;border-radius:10px;border:1px solid #bcd9c6}.mhd .vfTh i{position:absolute;top:-9px;right:-9px;width:26px;height:26px;line-height:22px;text-align:center;font-style:normal;font-size:14px;border-radius:50%;border:2px solid #fff;box-sizing:border-box;background:#dc2626;color:#fff}.mhd .vfTh u{display:none}
html.vfOn #toast{z-index:2147483000}html.vfOn,html.vfOn body{overflow:hidden}
#vf{position:fixed;left:0;right:0;top:0;height:100dvh;z-index:9990;display:flex;flex-direction:column;background:linear-gradient(180deg,#f2fbf5,#e6f5ec);direction:ltr;font-family:'Segoe UI',Roboto,Arial,sans-serif}
#vf .vfT{flex:none;display:flex;align-items:center;gap:8px;padding:8px 10px;background:linear-gradient(135deg,#065c2b,#0e7a3c);color:#fff;border-radius:0 0 28px 28px}
#vf .vfT b{flex:1;text-align:center;font:700 20px Noori,'Jameel Noori Nastaleeq',serif;line-height:1.7}
#vf .vfX{width:42px;height:42px;border:0;border-radius:50%;background:rgba(255,255,255,.18);color:#fff;font-size:20px}
#vf .vfB{position:relative;flex:1;min-height:0;margin:8px 8px 4px}
#vf #vfText{position:absolute;top:0;bottom:0;overflow-y:auto;white-space:pre-wrap;word-break:break-word;-webkit-user-select:text;user-select:text;border:2px solid #86c9a0;border-radius:30px;background:#fff;padding:12px 14px;font-size:20px;line-height:2.1;color:#13261b;resize:none;outline:0;box-sizing:border-box;font-family:Noori,'Jameel Noori Nastaleeq',serif}
#vf #vfText:focus{border-color:#0e7a3c}
#vf #vfText{left:0;right:0;border:2px solid #1cae45;background:linear-gradient(160deg,#fff,#f0fbf3);box-shadow:0 6px 22px rgba(10,120,40,.16),inset 0 0 30px rgba(255,255,255,.8)}
#vf #vfMk{position:absolute;left:0;top:0;width:300px;height:420px;transform-origin:0 0;z-index:30;pointer-events:none;touch-action:none}
#vf #vfMc{position:absolute;left:0;top:0;width:300px;height:420px;pointer-events:none}
#vf .vfNk{position:absolute;width:76px;height:76px;margin:-38px 0 0 -38px;pointer-events:auto;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;border-radius:50%}
#vf .vfHd{position:absolute;width:84px;height:84px;margin:-42px 0 0 -42px;pointer-events:auto;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;border-radius:50%}
#vf .vfBs{position:absolute;left:10px;top:348px;width:112px;height:70px;pointer-events:auto;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;border-radius:0 40px 0 30px}
html.vfKb #vf .vfR{display:none}
#vf .vfF{flex:none;padding:4px 10px calc(10px + env(safe-area-inset-bottom));background:#e6f5ec;position:relative;border-radius:28px 28px 0 0}
#vf .th{display:flex;flex-wrap:wrap;gap:12px;margin:2px 4px 6px}#vf .th:empty{display:none}
#vf .th span{position:relative;width:56px;height:56px}#vf .th img{width:100%;height:100%;object-fit:cover;border-radius:9px;border:1px solid #bcd9c6}
#vf .th i{position:absolute;top:-8px;right:-8px;width:24px;height:24px;line-height:20px;text-align:center;font-style:normal;font-size:13px;border-radius:50%;border:2px solid #fff;box-sizing:border-box;background:#dc2626;color:#fff}#vf .th u{display:none}
#vf .vfR{display:flex;gap:6px;margin-bottom:8px}
#vf .vfR button{flex:1;height:42px;border-radius:12px;border:1.5px solid #bcd9c6;background:#fff;font-size:17px;color:#13261b;font-family:Noori,'Jameel Noori Nastaleeq',serif}
#vf .vfR button.pl{flex:1.6;background:#fff7ed;color:#c2410c;border-color:#fdba74;font-size:15px}
#vf .vfS{width:100%;height:56px;border:0;border-radius:16px;background:linear-gradient(180deg,#16a34a,#0e7a3c);color:#fff;font:800 22px Noori,'Jameel Noori Nastaleeq',serif;box-shadow:0 4px 0 #065c2b}
#vf .vfS:active{transform:translateY(3px);box-shadow:0 1px 0 #065c2b}
#vf .vfT select{max-width:118px;height:38px;border-radius:14px;border:0;padding:0 8px;font-size:14px;background:#fff;color:#13261b;font-family:Noori,'Jameel Noori Nastaleeq',serif}
#vf #vfText:empty:before{content:attr(data-ph);color:#8a9a90;pointer-events:none}
#vf .vfTb{display:flex;gap:6px;margin-bottom:6px}
#vf .vfTb button{flex:1;height:42px;border-radius:16px;border:1.5px solid #bcd9c6;background:#fff;font-size:15px;color:#13261b;font-family:Noori,'Jameel Noori Nastaleeq',serif;line-height:1.3;padding:0 2px}
#vf .vfTb button.on{background:#0e7a3c;color:#fff;border-color:#0e7a3c}
#vf .vfR button{border-radius:16px}#vf .vfS{border-radius:20px}
#vf #vfPn{display:none;position:absolute;left:8px;right:8px;bottom:calc(100% + 4px);background:#fff;border-radius:26px;box-shadow:0 -6px 26px rgba(0,0,0,.22);padding:10px;max-height:46vh;overflow:auto;z-index:5;text-align:center}
#vf .vfCh{display:inline-block;margin:3px;padding:6px 14px;border-radius:16px;border:1.5px solid #bcd9c6;background:#f3fbf6;font-size:20px;color:#13261b;line-height:1.9}
#vf .vfCh.sel{background:#0e7a3c;color:#fff}
#vf .vfPh{position:sticky;top:-10px;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:8px;margin:-10px -10px 6px;padding:8px 10px;background:#fff;border-bottom:1px solid #e1efe6;border-radius:26px 26px 0 0}
#vf .vfPh b{font:700 19px Noori,'Jameel Noori Nastaleeq',serif;color:#0e7a3c}
#vf .vfPx{min-width:104px;height:40px;padding:0 14px;border-radius:20px;border:1.5px solid #fca5a5;background:#fee2e2;color:#b91c1c;font:700 16px Noori,'Jameel Noori Nastaleeq',serif}
#vf .vfSwc{display:inline-block;width:38px;height:38px;border-radius:50%;margin:4px;border:2px solid #fff;box-shadow:0 0 0 1.5px #b8c7bf;vertical-align:middle}
#vf .vfSwc.sel{box-shadow:0 0 0 3px #0e7a3c}
#vf .vfSl{display:flex;align-items:center;gap:8px;margin:8px 4px 4px;font:15px Noori,'Jameel Noori Nastaleeq',serif;color:#13261b}
#vf .vfSl input{flex:1;height:34px}
#vf .vfFr{display:flex;gap:6px;align-items:stretch;margin-bottom:6px}
#vf .vfFg{flex:1;min-width:0;border:1.5px solid #bcd9c6;border-radius:16px;background:#f3fbf6;padding:4px 4px 5px;text-align:center}
#vf .vfFg>div{white-space:nowrap}
#vf .vfFg small{display:block;font:14px Noori,'Jameel Noori Nastaleeq',serif;color:#0e7a3c;line-height:1.7}
#vf .vfFg>b{display:block;font:15px Noori,'Jameel Noori Nastaleeq',serif;color:#13261b;line-height:1.9;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#vf .vfFg .vfSwc{width:18px;height:18px;margin:1px;border-width:1.5px}
#vf .vfFg .vfSt{margin:1px;padding:0;min-width:26px;width:26px;height:28px;border-radius:50%;font-size:16px;line-height:1;font-family:Arial,sans-serif}
#vf .vfPvB{width:100%;height:50px;margin-bottom:8px;border-radius:20px;border:1.5px solid #bcd9c6;background:#fff;color:#0e7a3c;font:700 20px Noori,'Jameel Noori Nastaleeq',serif}
#vf .vfS[disabled]{opacity:.65}
#vf .vfPg{display:none;position:absolute;inset:0;z-index:25;flex-direction:column;align-items:center;justify-content:center;gap:10px;pointer-events:none;direction:rtl}#vf .vfPg.on{display:flex}#vf .vfPg.ok{animation:vfFade .35s .95s forwards}
#vf .vfRg{position:relative;width:150px;height:150px;border-radius:50%;opacity:.94;background:radial-gradient(circle closest-side,#fff 0 78%,#ffb35c 80%,#ff6a00 89%,#d93a00 100%);box-shadow:0 6px 18px rgba(154,52,18,.35);direction:ltr}
#vf .vfArc{position:absolute;inset:2px;border-radius:50%;background:conic-gradient(#ffd400 0 28%,#0000 0 56%,#ffe234 0 76%,#0000 0);-webkit-mask:radial-gradient(farthest-side,#0000 calc(100% - 13px),#000 calc(100% - 12px));mask:radial-gradient(farthest-side,#0000 calc(100% - 13px),#000 calc(100% - 12px));animation:vfSpin 1.6s linear infinite}
#vf .vfWt{position:absolute;inset:17px;border-radius:50%;overflow:hidden;background:rgba(224,242,254,.75);transform:translateZ(0)}
#vf .vfWt i{position:absolute;left:0;right:0;bottom:-8px;top:100%;background:rgba(56,189,248,.6);transition:top .5s ease}
#vf .vfWt i:before{content:"";position:absolute;left:-50%;width:200%;aspect-ratio:1;top:-9px;border-radius:43%;background:rgba(56,189,248,.45);transform-origin:50% 50%;animation:vfSpin 4s linear infinite}
#vf .vfRg b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:900 30px Arial,sans-serif;color:#0b2a6f}
#vf .vfPg.ok b{font-size:64px;color:#15803d}
#vf .vfPg>span{font:18px/2 Noori,'Jameel Noori Nastaleeq',serif;background:rgba(255,255,255,.92);color:#13261b;border-radius:999px;padding:0 16px;box-shadow:0 2px 8px #0002}
@keyframes vfSpin{to{transform:rotate(360deg)}}@keyframes vfFade{to{opacity:0;transform:scale(.8)}}
#vf .vfB{margin-bottom:30px}#vf .vfPr .vfUD{flex:0 0 auto;padding:0 8px;border:1.5px solid #bcd9c6;border-radius:14px;background:#fff}
#vf .vfOk{position:absolute;inset:0;z-index:70;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:rgba(230,245,236,.9)}
#vf .vfOk b{width:112px;height:112px;border-radius:50%;background:#16a34a;color:#fff;font-size:68px;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 22px rgba(22,163,74,.4);animation:vfPop .55s cubic-bezier(.2,1.6,.4,1)}
#vf .vfOk span{font:700 22px Noori,'Jameel Noori Nastaleeq',serif;color:#065c2b}
@keyframes vfPop{from{transform:scale(0)}to{transform:scale(1)}}
#vf #vfPv{position:absolute;inset:0;z-index:60;display:flex;flex-direction:column;background:linear-gradient(180deg,#f2fbf5,#e6f5ec)}
#vf .pvT{flex:none;display:flex;align-items:center;gap:8px;padding:8px 10px;background:linear-gradient(135deg,#065c2b,#0e7a3c);color:#fff;border-radius:0 0 28px 28px}
#vf .pvT b{flex:1;text-align:center;font:700 20px Noori,'Jameel Noori Nastaleeq',serif;line-height:1.7}
#vf .pvT button{min-width:96px;height:42px;border:0;border-radius:21px;font:700 17px Noori,'Jameel Noori Nastaleeq',serif;color:#fff;background:#16a34a}
#vf .pvT button.pvC{background:#dc2626}
#vf .pvB{flex:1;min-height:0;overflow-y:auto;margin:8px 8px 4px}
#vf #pvText{min-height:55%;overflow-y:auto;white-space:pre-wrap;word-break:break-word;-webkit-user-select:text;user-select:text;border:2px solid #1cae45;border-radius:30px;background:linear-gradient(160deg,#fff,#f0fbf3);padding:12px 14px;font-size:20px;line-height:2.1;color:#13261b;outline:0;box-sizing:border-box;font-family:Noori,'Jameel Noori Nastaleeq',serif;box-shadow:0 6px 22px rgba(10,120,40,.16)}
#vf .pvTh{display:flex;flex-wrap:wrap;gap:12px;margin:12px 4px}#vf .pvTh:empty{display:none}
#vf .pvTh span{position:relative;width:72px;height:72px}#vf .pvTh img{width:100%;height:100%;object-fit:cover;border-radius:10px;border:1px solid #bcd9c6}
#vf .pvTh i{position:absolute;top:-8px;right:-8px;width:26px;height:26px;line-height:22px;text-align:center;font-style:normal;font-size:14px;border-radius:50%;border:2px solid #fff;box-sizing:border-box;background:#dc2626;color:#fff}
#vf .pvF{flex:none;padding:6px 10px calc(10px + env(safe-area-inset-bottom));background:#e6f5ec;border-radius:28px 28px 0 0;text-align:center}
#vf .pvF small{display:block;font:15px Noori,'Jameel Noori Nastaleeq',serif;color:#0e7a3c;line-height:1.8}
#vf .pvF .vfSwc{width:34px;height:34px}
/* HD#362 (#644): اوپر کی ٹکر پٹی لکھنے کے صفحے کے اوپر والے بٹن (✕ / فونٹ / پری ویو کے ❌ ✅) ڈھانپ رہی تھی — لکھتے وقت چھپا دی؛ واپسی کے بٹن، فونٹ ڈراپ ڈاؤن، مائک ➖➕ */
html.vfOn #tkBar{display:none!important}
#vf .vfT .vfMs{flex:none;min-width:44px;height:38px;padding:0 6px;border:0;border-radius:14px;background:rgba(255,255,255,.22);color:#fff;font:700 15px Arial,sans-serif;white-space:nowrap}
#vf .vfPr{display:flex;gap:6px;margin-bottom:8px}
#vf .vfPr .vfPvB{flex:1;width:auto;margin:0}
#vf .vfPr .vfHm{flex:none;min-width:116px;height:50px;border-radius:20px;border:1.5px solid #bcd9c6;background:#fff;color:#0e7a3c;font:700 18px Noori,'Jameel Noori Nastaleeq',serif}
#vf .vfBk{display:block;width:100%;height:46px;margin-top:8px;border:0;border-radius:20px;background:linear-gradient(180deg,#16a34a,#0e7a3c);color:#fff;font:700 19px Noori,'Jameel Noori Nastaleeq',serif;box-shadow:0 3px 0 #065c2b}
#vf .vfFsel{display:block;width:100%;height:50px;margin:0 0 8px;padding:0 10px;border-radius:16px;border:1.5px solid #86c9a0;background:#f3fbf6;color:#13261b;font-size:20px}
#vf .pvBk{display:flex;gap:8px;margin-top:6px}
#vf .pvBk button{flex:1;height:46px;border:0;border-radius:23px;font:700 17px Noori,'Jameel Noori Nastaleeq',serif;color:#fff;background:#16a34a}
#vf .pvBk button.pvC{background:#dc2626}
/* ---- HD#484: نئے دو بٹن (مالک کا ڈیزائن) ---- */
.mhd .vfN2{flex-direction:row;direction:ltr;gap:0;min-height:0;height:84px;padding:6px 10px;border:2px solid #facc15;border-radius:20px;background:linear-gradient(160deg,#16a34a,#065c2b);box-shadow:0 4px 0 #ca8a04,0 8px 18px rgba(6,92,43,.25);margin:4px 0 12px;cursor:pointer}
.mhd .vfN2:active{transform:translateY(3px);box-shadow:0 1px 0 #ca8a04}
.mhd .vfN2 i{font-style:normal}
.mhd .vfN2 .vfLg{flex:none;width:64px;height:64px;border-radius:16px;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;box-shadow:0 2px 6px rgba(0,0,0,.25)}
.mhd .vfN2 .vfLg img{width:100%;height:100%;object-fit:contain}.mhd .vfN2 .vfLg span{font-size:36px}
.mhd .vfN2 .vfDv{flex:none;width:2px;height:54px;margin:0 10px;background:rgba(255,255,255,.55);border-radius:2px}
.mhd .vfN2 .vfTx{flex:1;min-width:0;display:flex;align-items:center;gap:8px;direction:rtl}
.mhd .vfN2 .vfPl{flex:none;width:38px;height:38px;border:2.5px solid #fff;border-radius:50%;display:flex;align-items:center;justify-content:center;font:300 30px/1 Arial,sans-serif}
.mhd .vfN2 .vfTx>span{min-width:0;display:flex;flex-direction:column;align-items:flex-start;text-align:start}
.mhd .vfN2 .vfTx b{font:700 16px/1.7 Noori,'Jameel Noori Nastaleeq',serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.mhd .vfN2 .vfTx em{font:700 21px/1.6 Noori,'Jameel Noori Nastaleeq',serif;font-style:normal;color:#fde047}
.mhd:not(.rtl) .vfN2 .vfTx{direction:ltr}.mhd:not(.rtl) .vfN2 .vfTx b,.mhd:not(.rtl) .vfN2 .vfTx em{font-family:inherit;line-height:1.3}.mhd:not(.rtl) .vfN2 .vfTx em{font-size:18px}
.mhd .vfS2{flex-direction:row;direction:ltr;align-items:center;gap:10px;padding:8px 10px;border-radius:18px;margin:0 0 10px;text-align:start}
.mhd .vfS2 .vfIc{flex:none;position:relative;width:52px;height:52px;font-style:normal;font-size:34px;line-height:52px;text-align:center}
.mhd .vfS2 .vfIc u{position:absolute;left:-4px;bottom:-6px;font-size:26px;text-decoration:none}
.mhd .vfS2>span{flex:1;min-width:0;display:flex;flex-direction:column;align-items:stretch;direction:rtl}
.mhd:not(.rtl) .vfS2>span{direction:ltr}
.mhd .vfS2 b{display:block;align-self:flex-start;max-width:100%;padding:0 12px;border-radius:12px 4px 12px 4px;background:linear-gradient(135deg,#0e7a3c,#16a34a);color:#fff;font-size:16px;line-height:1.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mhd .vfS2 small{display:block;margin-top:2px;font:13px/1.9 Noori,'Jameel Noori Nastaleeq',serif;color:#713f12}
.mhd:not(.rtl) .vfS2 b{font-family:inherit;line-height:1.6}.mhd:not(.rtl) .vfS2 small{font-family:inherit;line-height:1.4}
/* HD#486 (مالک کا حکم): دونوں بٹن ایک قطار میں آدھے آدھے، چھوٹے — مواد وہی */
.mhd .vf2r{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:6px 0 12px;align-items:stretch}
.mhd .vf2r .vfN2,.mhd .vf2r .vfS2{height:auto;min-height:150px;margin:0;flex-direction:column;align-items:center;justify-content:flex-start;gap:6px;padding:10px 8px;text-align:center;direction:rtl}
.mhd .vf2r .vfN2 .vfDv{display:none}
.mhd .vf2r .vfN2 .vfLg{width:46px;height:46px;border-radius:12px}.mhd .vf2r .vfN2 .vfLg span{font-size:26px}
.mhd .vf2r .vfN2 .vfTx{flex-direction:column;gap:4px;align-items:center;width:100%}
.mhd .vf2r .vfN2 .vfPl{width:28px;height:28px;border-width:2px;font-size:22px;order:2}
.mhd .vf2r .vfN2 .vfTx>span{align-items:center;text-align:center;width:100%}
.mhd .vf2r .vfN2 .vfTx b{font-size:13.5px;line-height:1.7;white-space:normal}
.mhd .vf2r .vfN2 .vfTx em{font-size:17px;line-height:1.6}
.mhd .vf2r .vfS2 .vfIc{width:46px;height:46px;font-size:28px;line-height:46px}.mhd .vf2r .vfS2 .vfIc u{font-size:20px;left:-6px;bottom:-4px}
.mhd .vf2r .vfS2>span{align-items:center;width:100%}
.mhd .vf2r .vfS2 b{align-self:center;white-space:normal;font-size:13.5px;line-height:1.8;padding:0 8px;text-align:center}
.mhd .vf2r .vfS2 small{font-size:11.5px;line-height:1.8;text-align:center}
.mhd:not(.rtl) .vf2r .vfN2,.mhd:not(.rtl) .vf2r .vfS2{direction:ltr}
/* HD#485: مالک کا نیا مسئلہ صفحہ */
.mhd .nfHd{gap:10px}.mhd .nfHd .appMini{width:40px;height:40px;border-radius:10px;object-fit:contain;background:#fff}
.mhd .nfHd select{max-width:50%;height:40px;border-radius:14px;border:1.5px solid #bcd9c6;background:#fff;color:#13261b;padding:0 8px;font:15px Noori,'Jameel Noori Nastaleeq',serif}
.mhd .nfOld{border:0;background:none;color:#64748b;text-decoration:underline;font:14px Noori,'Jameel Noori Nastaleeq',serif;padding:6px}
/* HD#484: سبز «بھیجیں» ہمیشہ سامنے — اسکرول کے ساتھ غائب نہیں (نیچے چپکا) */
.mhd #mhdForm .bt.b3{position:sticky;bottom:calc(74px + env(safe-area-inset-bottom));z-index:6;margin:8px -6px 0;padding:6px;border-radius:18px;background:rgba(255,255,255,.96);box-shadow:0 -4px 16px rgba(0,0,0,.12)}
html.embed .mhd #mhdForm .bt.b3,body.kb .mhd #mhdForm .bt.b3{bottom:6px}
/* ---- HD#484 (#829): لکھنے کا صفحہ — ڈبہ ~80٪، نیچے صرف ایک قطار + بھیجیں (ہر وقت سامنے)؛ فونٹ / رنگ / تصویر ڈراپ ڈاؤن میں ---- */
#vf .vfT .vfTs{flex:none;height:40px;padding:0 14px;border:0;border-radius:20px;background:#facc15;color:#13261b;font:800 17px Noori,'Jameel Noori Nastaleeq',serif;box-shadow:0 2px 0 #a16207;white-space:nowrap}
#vf .vfT .vfTs[disabled]{opacity:.6}
#vf .vfBar{display:flex;gap:6px;margin:0 0 6px}
#vf .vfMnW{position:relative;flex:1;min-width:0}
#vf .vfMnB,#vf .vfAd{width:100%;height:42px;padding:0 4px;border-radius:16px;border:1.5px solid #bcd9c6;background:#fff;color:#13261b;font:15px Noori,'Jameel Noori Nastaleeq',serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#vf .vfMnB.on{background:#0e7a3c;color:#fff;border-color:#0e7a3c}
#vf .vfAd{flex:1;background:#fff7ed;color:#c2410c;border-color:#fdba74}
#vf .vfMn{display:none;position:absolute;bottom:calc(100% + 6px);left:0;min-width:190px;z-index:40;background:#fff;border-radius:18px;box-shadow:0 -4px 24px rgba(0,0,0,.25);padding:6px;direction:rtl}
#vf .vfMnW.r .vfMn{left:auto;right:0}
#vf .vfMn.on{display:block}
#vf .vfMn button{display:flex;align-items:center;gap:8px;width:100%;height:42px;padding:0 10px;border:0;border-radius:12px;background:none;color:#13261b;font:16px Noori,'Jameel Noori Nastaleeq',serif;text-align:start;white-space:nowrap}
#vf .vfMn button:active,#vf .vfMn button:hover{background:#ecfdf3}
#vf .vfMn hr{border:0;border-top:1px solid #e1efe6;margin:4px 6px}
#vf .vfS{height:52px}
#vf .th span{width:44px;height:44px}#vf .th{gap:10px;margin:2px 4px 4px}
html.vfKb #vf .vfBar,html.vfKb #vf .th{display:none}
#vf .th span.fch,.mhd .th span.fch{width:auto;max-width:100%;height:44px;display:inline-flex;align-items:center;padding:0 30px 0 10px;border:1.5px solid #7c3aed;border-radius:12px;background:#faf5ff;color:#5b21b6;font:700 13px Arial,sans-serif;box-sizing:border-box}
.th span.fch b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.th span.fch i{top:-8px;right:-8px}
html.vfKb #vf .vfS{height:46px}
html.vfKb #vf .vfF{padding-bottom:6px}
${FONTS.map(([k]) => `html[data-wf="${k}"] #vf #vfText{font-family:${FF[k]}!important;line-height:2.1}`).join('\n')}`;
    document.head.appendChild(s);
  }
  const vfTa = () => document.getElementById('vfText');
  const vfGet = () => { const t = vfTa(); if (t) { try { M.rich = richClean(t.innerHTML); } catch (e) { M.rich = ''; } } return t ? (t.innerText || '').replace(/ /g, ' ').replace(/\n{3,}/g, '\n\n').replace(/\s+$/, '') : ''; };
  const vfClean = () => { const t = vfTa(); if (t && !t.querySelector('img') && !(t.innerText || '').trim()) t.innerHTML = ''; };
  function vfAuto() {
    sync(); if (!M.type) M.type = 'bug';
    if (!String(M.subj || '').trim() && String(M.text || '').trim()) M.subj = M.text.trim().replace(/\s+/g, ' ').split(' ').slice(0, 8).join(' ').slice(0, 60);
  }
  function vfLoadPos() { try { const v = JSON.parse(localStorage.getItem(VK) || 'null'); if (v && (v.side === 'l' || v.side === 'r')) return { side: v.side, top: Math.max(0, +v.top || 0), sc: Math.min(1.6, Math.max(.6, +v.sc || 1)) }; } catch (e) {} return { side: 'l', top: 10, sc: 1 }; }
  /* ---- HD#364 (#649): نیا گوز نیک مائک — بیس نیچے بائیں کونے میں پکی جمی؛ گردن انگلی کے ساتھ اوپر / نیچے جھکتی (0°–90°) اور لمبی / چھوٹی ہوتی ہے؛ پورا مائک ہاتھ سے کھسکانا بند ---- */
  const MW = 300, MH = 420, MBX = 66, MBY = MH - 36, MTX = MBX + 6, MTY = MBY - 60, MRMIN = 78, MDEF = { p: 22, r: 150 };
  const VK4 = 'pbthd_vfmic4', VK4H = 'pbthd_vfmic4h';   /* گردن کی حالت (زاویہ + لمبائی)؛ پرانی کنجیاں VK / VK2 / VK3 جوں کی توں */
  function vfPlace() { VF.dirty = 1; try { vfMkApply(); } catch (e) {} }
  function vfRR(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function vfRmax(p) {   /* اس زاویے پر گردن کی زیادہ سے زیادہ لمبائی (کینوس کے اندر رہے) */
    const q = p * Math.PI / 180, s = Math.sin(q), co = Math.cos(q);
    return Math.max(MRMIN, Math.min(300, co > .02 ? (MTY - 48) / co : 1e9, s > .02 ? (MW - 52 - MTX) / s : 1e9));
  }
  function vfGeo(st) {
    const q = st.p * Math.PI / 180, ps = (st.p + 20) * Math.PI / 180;
    const T = { x: MTX, y: MTY }, d = { x: Math.sin(ps), y: -Math.cos(ps) };
    return { bx: MBX, by: MBY, T, d, rot: Math.atan2(d.y, d.x), H: { x: T.x + st.r * Math.sin(q), y: T.y - st.r * Math.cos(q) } };
  }
  function vfCtrl(g) {
    const d = g.d, E = { x: g.H.x - d.x * 36, y: g.H.y - d.y * 36 };
    const L2 = Math.hypot(E.x - g.T.x, E.y - g.T.y), k1 = L2 * .45 + 20, k2 = L2 * .32 + 16;
    return [g.T, { x: g.T.x, y: g.T.y - k1 }, { x: E.x - d.x * k2, y: E.y - d.y * k2 }, E];
  }
  function vfBz(k, t) { const u = 1 - t, A = u * u * u, B = 3 * u * u * t, C = 3 * u * t * t, D = t * t * t; return { x: A * k[0].x + B * k[1].x + C * k[2].x + D * k[3].x, y: A * k[0].y + B * k[1].y + C * k[2].y + D * k[3].y }; }
  function vfNeck(c, g, al) {   /* کالی پسلیوں والی لچکدار گردن */
    const k = vfCtrl(g), o = []; for (let i = 0; i <= 64; i++) o.push(vfBz(k, i / 64));
    const P = () => { c.beginPath(); c.moveTo(o[0].x, o[0].y); for (let i = 1; i < o.length; i++) c.lineTo(o[i].x, o[i].y); };
    c.save(); c.globalAlpha = al; c.lineCap = 'round'; c.lineJoin = 'round';
    c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 8; c.shadowOffsetY = 4; P(); c.strokeStyle = '#050506'; c.lineWidth = 11; c.stroke(); c.shadowColor = 'transparent';
    P(); c.strokeStyle = '#1b1c1f'; c.lineWidth = 9; c.stroke();
    P(); c.strokeStyle = '#3a3d42'; c.lineWidth = 5.5; c.stroke();
    c.save(); c.translate(-1.8, -1.8); P(); c.strokeStyle = 'rgba(190,196,204,.7)'; c.lineWidth = 1.6; c.stroke(); c.restore();
    c.save(); c.translate(2.4, 2.4); P(); c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 1.6; c.stroke(); c.restore();
    c.strokeStyle = 'rgba(120,126,134,.55)'; c.lineWidth = 1; c.beginPath();
    for (let i = 1; i < o.length - 1; i++) for (let s = 0; s < 4; s++) { const q = o[i], pq = o[i - 1], tx = q.x - pq.x, ty = q.y - pq.y, l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l, f = s / 4, mx = q.x - tx * f, my = q.y - ty * f; c.moveTo(mx - nx * 4.6, my - ny * 4.6); c.lineTo(mx + nx * 4.6, my + ny * 4.6); }
    c.stroke(); c.restore();
  }
  function vfBase(c, g, glow, tm) {   /* کالی گول بیس، بائیں طرف سرخ روشنی */
    const b = { x: g.bx, y: g.by }, T = g.T; c.save();
    const gr = c.createRadialGradient(b.x - 26, b.y + 6, 2, b.x - 26, b.y + 6, 62); gr.addColorStop(0, glow ? 'rgba(255,40,40,.6)' : 'rgba(255,40,40,.3)'); gr.addColorStop(1, 'rgba(255,40,40,0)'); c.fillStyle = gr; c.fillRect(b.x - 92, b.y - 56, 154, 124);
    c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 14; c.shadowOffsetY = 6;
    const g1 = c.createLinearGradient(0, b.y - 14, 0, b.y + 20); g1.addColorStop(0, '#3a3d42'); g1.addColorStop(.45, '#101113'); g1.addColorStop(1, '#000');
    c.fillStyle = g1; c.beginPath(); c.ellipse(b.x + 8, b.y + 4, 52, 19, 0, 0, 7); c.fill(); c.shadowColor = 'transparent';
    c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.ellipse(b.x + 8, b.y - 3, 40, 6, 0, Math.PI, 0); c.fill();
    const sg = c.createLinearGradient(b.x - 8, 0, b.x + 18, 0); sg.addColorStop(0, '#222'); sg.addColorStop(.4, '#5a5d63'); sg.addColorStop(1, '#050505');
    c.strokeStyle = sg; c.lineWidth = 13; c.lineCap = 'round'; c.beginPath(); c.moveTo(b.x + 6, b.y - 4); c.lineTo(T.x, T.y); c.stroke();
    const lx = b.x - 30, ly = b.y + 8; c.shadowColor = '#ff1d1d'; c.shadowBlur = glow ? 26 : 8; c.fillStyle = glow ? '#ff4545' : '#a31616'; c.beginPath(); c.arc(lx, ly, 4.6, 0, 7); c.fill();
    c.restore();
  }
  function vfHead(c, g, al, on, tm) {   /* کالی جالی، سرخ چھلا */
    c.save(); c.globalAlpha = al; c.translate(g.H.x, g.H.y); c.rotate(g.rot);
    if (on) { c.shadowColor = 'rgba(255,30,30,.9)'; c.shadowBlur = 34; c.fillStyle = 'rgba(255,40,40,.14)'; c.beginPath(); c.arc(0, 0, 44, 0, 7); c.fill(); c.shadowBlur = 0; }
    c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 4;
    let gr = c.createLinearGradient(0, -15, 0, 15); gr.addColorStop(0, '#6b6f75'); gr.addColorStop(.5, '#2c2e32'); gr.addColorStop(1, '#0c0c0d');
    c.fillStyle = gr; vfRR(c, -38, -8, 16, 16, 5); c.fill(); c.shadowColor = 'transparent';
    gr = c.createLinearGradient(0, -15, 0, 15); gr.addColorStop(0, '#4a4c50'); gr.addColorStop(.35, '#17181a'); gr.addColorStop(1, '#000');
    c.fillStyle = gr; vfRR(c, -28, -14, 36, 28, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.18)'; vfRR(c, -25, -12, 30, 4, 2); c.fill();
    c.save(); if (on) { c.shadowColor = '#ff2020'; c.shadowBlur = 22; }
    c.fillStyle = on ? '#ff2b2b' : '#d41f1f'; vfRR(c, 0, -15.5, 9, 31, 3); c.fill();
    c.fillStyle = on ? 'rgba(255,255,255,.78)' : 'rgba(255,255,255,.4)'; vfRR(c, 7, -15.5, 2.5, 31, 1); c.fill(); c.restore();
    const m = c.createRadialGradient(24, -6, 2, 26, 0, 24); m.addColorStop(0, '#555'); m.addColorStop(1, '#0c0c0d');
    c.fillStyle = m; c.beginPath(); c.ellipse(24, 0, 16, 16.5, 0, 0, 7); c.fill();
    c.save(); c.clip(); c.fillStyle = 'rgba(180,184,190,.35)'; for (let x = 10; x < 40; x += 3.4) for (let y = -16; y < 17; y += 3.4) { c.beginPath(); c.arc(x + ((y / 3.4 | 0) % 2) * 1.7, y, .8, 0, 7); c.fill(); } c.restore();
    if (on) { c.shadowBlur = 0; for (let k = 0; k < 3; k++) { const ph = ((tm / 700) + k / 3) % 1, r = 26 + ph * 34; c.strokeStyle = 'rgba(255,40,40,' + (.75 * (1 - ph)).toFixed(2) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(20, 0, r, -.55, .55); c.stroke(); } }
    c.restore();
  }
  function vfMcLoop(tm) {
    const cv = document.getElementById('vfMc'); if (!cv) { VF.raf = 0; return; }
    const k = (window.devicePixelRatio || 1) * Math.max(1, (VF.mk && VF.mk.sc) || 1);
    if (cv.width !== Math.round(MW * k) || cv.height !== Math.round(MH * k)) { cv.width = Math.round(MW * k); cv.height = Math.round(MH * k); }
    const c = cv.getContext('2d'); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, MW, MH);
    const cs = VF.cs, ts = VF.ts;
    cs.p += (ts.p - cs.p) * .35; if (Math.abs(ts.p - cs.p) < .05) cs.p = ts.p;
    cs.r += (ts.r - cs.r) * .35; if (Math.abs(ts.r - cs.r) < .05) cs.r = ts.r;
    const on = !!(VF.act || VF.touch), g = vfGeo(cs);
    if (VF.touch) [0, 48, 90].forEach(p => { const gg = vfGeo({ p, r: vfRmax(p) }); vfNeck(c, gg, .15); vfHead(c, gg, .15, false, tm); });   /* ہاتھ لگاؤ تو ہلکے سائے میں باقی پوزیشنیں */
    const kk = vfCtrl(g);
    vfNeck(c, g, 1); vfBase(c, g, on, tm); vfHead(c, g, 1, on, tm);
    if (!VF.hint && !VF.touch) {   /* پہلی بار: گردن پر نیلا نشان — «مائک کو چھوئیں» */
      const q = vfBz(kk, .45), ph = (tm / 900) % 1; c.save();
      c.strokeStyle = 'rgba(37,99,235,' + (.8 * (1 - ph)).toFixed(2) + ')'; c.lineWidth = 3; c.beginPath(); c.arc(q.x, q.y, 10 + ph * 20, 0, 7); c.stroke();
      c.fillStyle = 'rgba(37,99,235,.9)'; c.beginPath(); c.arc(q.x, q.y, 8, 0, 7); c.fill(); c.restore();
    }
    const hd = document.getElementById('vfHd'); if (hd) { hd.style.left = g.H.x + 'px'; hd.style.top = g.H.y + 'px'; }
    [.2, .4, .6, .8].forEach((t, i) => { const nk = document.getElementById('vfNk' + i); if (!nk) return; const q = vfBz(kk, t); nk.style.left = q.x + 'px'; nk.style.top = q.y + 'px'; });
    vfMkApply();
    VF.raf = requestAnimationFrame(vfMcLoop);
  }
  /* بیس ہمیشہ نیچے بائیں کونے میں پکی؛ صرف سائز (sc) بدلتا ہے */
  function vfMkApply() {
    const m = document.getElementById('vfMk'), o = document.getElementById('vf'); if (!m || !o || !VF.mk) return;
    const s = VF.mk, oh = o.clientHeight;
    s.sc = Math.max(.4, Math.min(1.6, (oh + 20) / (MH - 10), s.sc));
    const ed = vfTa(), a = o.getBoundingClientRect(), r = ed ? ed.getBoundingClientRect() : null;   /* HD#371 (#652): بیس لکھنے والے ڈبے کے بائیں نچلے کونے کے باہر */
    if (r && r.height) {
      const by = Math.min(oh - 19 * s.sc, r.bottom - a.top + 17 * s.sc - (s.dy || 0));
      s.x = r.left - a.left + 40 * s.sc - (MBX + 8) * s.sc; s.y = by - (MBY + 4) * s.sc;
    } else { s.x = -8 * s.sc; s.y = oh - (MH - 10) * s.sc; }
    const tf = 'translate(' + s.x + 'px,' + s.y + 'px) scale(' + s.sc + ')'; if (s.tf !== tf || !m.style.transform) m.style.transform = s.tf = tf;
  }
  function vfMkSave(pose) {
    const s = VF.mk;
    try { localStorage.setItem(VK3, JSON.stringify({ x: Math.round(s.x), y: Math.round(s.y), sc: +s.sc.toFixed(3) })); } catch (e) {}
    if (pose) { try { localStorage.setItem(VK4, JSON.stringify({ p: +VF.ts.p.toFixed(1), r: Math.round(VF.ts.r) })); } catch (e) {} }
  }
  function vfMkInit() {
    const m = document.getElementById('vfMk'), o = document.getElementById('vf'); if (!m || !o) return;
    let sv = null, pv = null, hv = ''; try { sv = JSON.parse(localStorage.getItem(VK3) || 'null'); } catch (e) {} try { pv = JSON.parse(localStorage.getItem(VK4) || 'null'); } catch (e) {} try { hv = localStorage.getItem(VK4H) || ''; } catch (e) {}
    VF.mk = { x: 0, y: 0, sc: sv && isFinite(sv.sc) ? +sv.sc : .5, def: false, dy: 0 };
    try { VF.mk.dy = +localStorage.getItem('pbthd_vfmic4y') || 0; } catch (e) {}
    const p0 = pv && isFinite(pv.p) ? Math.max(0, Math.min(90, +pv.p)) : MDEF.p;
    const r0 = pv && isFinite(pv.r) ? Math.max(MRMIN, Math.min(vfRmax(p0), +pv.r)) : Math.min(MDEF.r, vfRmax(p0));
    VF.ts = { p: p0, r: r0 }; VF.cs = { p: p0, r: r0 }; VF.hint = hv === '1';
    vfMkApply();
    const P = new Map(); let G = null;
    const loc = (cx, cy) => { const r = m.getBoundingClientRect(), k = (r.width / MW) || 1; return { x: (cx - r.left) / k, y: (cy - r.top) / k }; };
    const dist = () => { const v = [...P.values()]; return Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y) || 1; };
    const base = () => {
      const v = [...P.values()], f = loc(v[0].x, v[0].y), H = vfGeo(VF.ts).H;
      G = { sc: VF.mk.sc, p0: { x: v[0].x, y: v[0].y }, d: P.size > 1 ? dist() : 0, off: { x: H.x - f.x, y: H.y - f.y }, moved: G ? G.moved : false, pinch: G ? G.pinch : false };
    };
    const down = e => { P.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); VF.touch = true; if (P.size > 1 && G) G.pinch = true; base(); };
    const move = e => {
      if (!P.has(e.pointerId) || !G) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY }); e.preventDefault();
      if (P.size >= 2) {   /* دو انگلیاں: پورا مائک بڑا / چھوٹا (بیس اپنی جگہ پکی) */
        VF.mk.sc = Math.max(.4, Math.min(1.6, G.sc * (G.d ? dist() / G.d : 1))); G.moved = true; G.pinch = true; vfMkApply(); return;
      }
      if (!G.moved && Math.hypot(e.clientX - G.p0.x, e.clientY - G.p0.y) < 7) return;
      G.moved = true;
      const f = loc(e.clientX, e.clientY), vx = f.x + G.off.x - MTX, vy = MTY - (f.y + G.off.y);   /* سر انگلی کے ساتھ: اوپر کھینچیں = لمبا، نیچے = چھوٹا، دائیں بائیں = جھکاؤ */
      const p = Math.max(0, Math.min(90, Math.atan2(vx, vy) * 180 / Math.PI)), r = Math.max(MRMIN, Math.min(vfRmax(p), Math.hypot(vx, vy)));
      VF.ts = { p, r };
    };
    const up = e => {
      if (!P.has(e.pointerId)) return; P.delete(e.pointerId);
      if (P.size) { base(); return; }
      VF.touch = false; const g = G; G = null; if (!g) return;
      if (g.moved || g.pinch) { VF.hint = true; try { localStorage.setItem(VK4H, '1'); } catch (x) {} vfMkSave(true); }
      else vfMicToggle();
    };
    ['vfHd', 'vfBs', 'vfNk0', 'vfNk1', 'vfNk2', 'vfNk3'].forEach(id => { const h = document.getElementById(id); if (!h) return; h.addEventListener('pointerdown', down); h.addEventListener('pointermove', move); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', e => { P.delete(e.pointerId); if (!P.size) { VF.touch = false; G = null; } }); h.addEventListener('contextmenu', e => e.preventDefault()); });
    if (!VF.raf) VF.raf = requestAnimationFrame(vfMcLoop);
  }
  /* HD#362 (#644): مائک چھوٹا / بڑا کرنے کے بٹن (➖ ➕) — HD#364: بیس اپنی جگہ پکی رہتی ہے */
  function vfMkSize(f) {
    const m = document.getElementById('vfMk'), o = document.getElementById('vf'); if (!m || !o || !VF.mk) return;
    const s = VF.mk, old = s.sc; s.sc = Math.max(.4, Math.min(1.6, old * f)); vfMkApply();
    if (Math.abs(s.sc - old) < .0005) return;
    vfMkSave(false);
  }
  function vfFit() { const o = document.getElementById('vf'); if (!o) return; const v = window.visualViewport; if (v) { o.style.height = v.height + 'px'; o.style.top = v.offsetTop + 'px'; } try { document.documentElement.classList.toggle('vfKb', !!v && v.height < innerHeight * .75); } catch (e) {} vfPlace(); }
  function vfLbl() {
    const n = drMine().length + ((String(M.text || '').trim() || M.shots.length) ? 1 : 0), b = document.getElementById('vfSend');
    if (b) b.textContent = '✔ ' + L('بھیجیں', 'Submit') + (n > 1 ? ' (' + drNo(n) + ')' : '');
  }
  /* ---- رنگ / فونٹ / پس منظر ---- */
  const SWS = [[0, 78], [24, 92], [46, 96], [84, 62], [140, 62], [174, 68], [200, 86], [222, 80], [248, 70], [276, 64], [330, 76], [24, 40], [0, 0]];
  const hsl = (h, s, l) => `hsl(${h},${s}%,${l}%)`;
  function hex(h, s, l) { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => { const v = l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return Math.round(255 * v).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); }
  function vfSaveRng() { const t = vfTa(), s = getSelection(); if (t && s && s.rangeCount && t.contains(s.anchorNode)) VF.rng = s.getRangeAt(0).cloneRange(); }
  function vfPendHTML(txt) {
    const p = VF.pend, st = [p.font ? 'font-family:' + p.font : '', p.fore ? 'color:' + p.fore : '', p.hilite ? 'background-color:' + p.hilite : ''].filter(Boolean).join(';');
    return st ? `<span style="${st}">${txt}</span>` : txt;
  }
  function vfApply(kind, val) {
    const ed = vfTa(); if (!ed) return;
    if (kind === 'page') { VF.bg = val || ''; ed.style.background = VF.bg; try { localStorage.setItem(VBG, VF.bg); } catch (e) {} return; }
    const wasF = document.activeElement === ed;   /* HD#359 (#640): ڈبہ پہلے سے فوکس میں نہ ہو تو رنگ / فونٹ لگاتے وقت کی بورڈ نہ کھلے */
    if (!wasF) ed.setAttribute('inputmode', 'none');
    const sel = getSelection(); sel.removeAllRanges();
    if (VF.rng && ed.contains(VF.rng.startContainer)) sel.addRange(VF.rng); else { const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); sel.addRange(r); }
    const collapsed = sel.isCollapsed;
    if (collapsed && (kind === 'fore' || kind === 'hilite')) { try { sel.modify('move', 'backward', 'lineboundary'); sel.modify('extend', 'forward', 'lineboundary'); } catch (e) {} }   /* کچھ چنا نہ ہو تو موجودہ لائن */
    document.execCommand('styleWithCSS', false, true);
    document.execCommand({ font: 'fontName', fore: 'foreColor', hilite: 'hiliteColor', bold: 'bold', italic: 'italic', under: 'underline', strike: 'strikeThrough' }[kind], false, val);
    if (kind === 'font' || kind === 'fore' || kind === 'hilite') { if (val === 'transparent' || val === '#13261b') delete VF.pend[kind]; else VF.pend[kind] = val; }   /* HD#363 (#644): چنی ہوئی تحریر پر رنگ / فونٹ لگے تو بھی یاد رہے، آگے لکھنے پر یہی لگے */   /* آگے بولنے/لکھنے والا متن اسی انداز میں */
    vfSaveRng(); M.text = vfGet(); vfLbl();
    if (!wasF) { try { if (document.activeElement === ed) ed.blur(); } catch (e) {} setTimeout(() => { const e2 = vfTa(); if (e2) e2.removeAttribute('inputmode'); }, 500); }
  }
  function vfPanel(mode) {
    const pn = document.getElementById('vfPn'); if (!pn) return;
    document.querySelectorAll('#vf .vfTb button').forEach(b => b.classList.toggle('on', b.dataset.p === mode && VF.pn !== mode));
    if (!mode || VF.pn === mode) { VF.pn = ''; pn.style.display = 'none'; return; }
    VF.pn = mode; pn.style.display = 'block';
    try { vfSaveRng(); const ed0 = vfTa(); if (ed0 && document.activeElement === ed0) ed0.blur(); } catch (e) {}   /* HD#359 (#640): پینل کھلے تو کی پیڈ بند، جگہ پینل کے لیے */
    const PH = `<div class="vfPh"><b>${{ font: '🔤 ' + L('فونٹ', 'Font'), text: '🎨 ' + L('رنگ', 'Color'), hl: '🖍️ ' + L('پس منظر', 'Highlight'), page: '🖼️ ' + L('صفحہ', 'Page'), bd: '🔲 ' + L('بارڈر', 'Border') }[mode]}</b><button type="button" class="vfPx" data-vf="close">✕ ${L('بند کریں', 'Close')}</button></div>`;
    const BK = `<button type="button" class="vfBk" data-vf="close">⬅️ ${L('واپس لکھنے پر', 'Back to writing')}</button>`;   /* HD#362 (#644): ہر پینل کے آخر میں لکھنے پر واپسی */
    if (mode === 'bd') { const BD = ['#1cae45', '#2563eb', '#13261b', '#dc2626', '#7c3aed', '#f97316']; pn.innerHTML = PH + `<div id="vfSws">${BD.map(c => `<i class="vfSwc${VF.bd === c ? ' sel' : ''}" data-vf="bd" data-c="${c}" style="background:${c}"></i>`).join('')}</div><button type="button" class="vfCh" data-vf="bdclr">✕ ${L('صاف کریں', 'Clear')}</button>` + BK; return; }
    if (mode === 'font') { const QC = ['#16a34a', '#13261b', '#2563eb', '#dc2626', '#7c3aed'], ck = (FONTS.find(f => FF[f[0]] === VF.fcur) || [''])[0];   /* HD#362 (#644): فونٹ اب ڈراپ ڈاؤن مینیو میں (بڑے بٹن ختم) */
      pn.innerHTML = PH + `<select id="vfFsel" class="vfFsel" aria-label="font"${ck ? ` style="font-family:${FF[ck]}"` : ''}><option value="">🔤 ${L('فونٹ چنیں', 'Choose font')}</option>${FONTS.map(([k, n]) => `<option value="${k}"${k === ck ? ' selected' : ''} style="font-family:${FF[k]}">${n}</option>`).join('')}</select><div class="vfFr"><div class="vfFg"><small>🎨 ${L('رنگ', 'Color')}</small><div>${QC.map(c => `<i class="vfSwc vfQc" data-vf="qc" data-c="${c}" style="background:${c}"></i>`).join('')}</div></div><div class="vfFg"><small>✍️ ${L('سٹائل', 'Style')}</small><div><button type="button" class="vfCh vfSt" data-vf="st" data-k="bold"><b>B</b></button><button type="button" class="vfCh vfSt" data-vf="st" data-k="italic"><i>I</i></button><button type="button" class="vfCh vfSt" data-vf="st" data-k="under"><u>U</u></button><button type="button" class="vfCh vfSt" data-vf="st" data-k="strike"><s>S</s></button></div></div></div>` + BK; return; }
    const kind = { text: 'fore', hl: 'hilite', page: 'page' }[mode], Lv = VF.L[kind];
    pn.innerHTML = PH + `<div id="vfSws">${SWS.map(([h, s], i) => `<i class="vfSwc" data-vf="sw" data-i="${i}" style="background:${hsl(h, s, Lv)}"></i>`).join('')}</div>
      <div class="vfSl"><span>${L('گہرا', 'Dark')}</span><input type="range" id="vfL" min="8" max="96" value="${Lv}"><span>${L('ہلکا', 'Light')}</span></div>
      <button type="button" class="vfCh" data-vf="clear">✕ ${L('صاف کریں', 'Clear')}</button>` + BK;
  }
  function vfColor(kind) {   /* سلائیڈر یا رنگ بدلنے پر اپلائی */
    const sw = VF.sel[kind]; if (sw == null) return; const [h, s] = SWS[sw], Lv = VF.L[kind];
    vfApply(kind, hex(h, s, Lv));
  }
  function vfPanelClick(t) {
    const a = t.dataset.vf; if (!a) return false;
    if (a === 'close') { vfPanel(''); return true; }
    if (a === 'font') { const k = t.dataset.k; vfApply('font', FF[k]); VF.fcur = FF[k]; const fc = document.getElementById('vfFcur'); if (fc) fc.textContent = t.textContent; document.querySelectorAll('#vfPn .vfCh[data-vf="font"]').forEach(b => b.classList.toggle('sel', b === t)); }
    else if (a === 'qc') { vfApply('fore', t.dataset.c); document.querySelectorAll('#vfPn .vfQc').forEach(b => b.classList.toggle('sel', b === t)); }
    else if (a === 'st') vfApply(t.dataset.k);
    else if (a === 'bd') { const c = t.dataset.c, ed = vfTa(); VF.bd = c; if (ed) ed.style.borderColor = c; try { localStorage.setItem(VBD, c); } catch (e) {} document.querySelectorAll('#vfPn .vfSwc').forEach(b => b.classList.toggle('sel', b === t)); }
    else if (a === 'bdclr') { const ed = vfTa(); VF.bd = ''; if (ed) ed.style.borderColor = ''; try { localStorage.removeItem(VBD); } catch (e) {} document.querySelectorAll('#vfPn .vfSwc').forEach(b => b.classList.remove('sel')); }
    else if (a === 'sw') { const kind = { text: 'fore', hl: 'hilite', page: 'page' }[VF.pn]; VF.sel[kind] = +t.dataset.i; document.querySelectorAll('#vfSws .vfSwc').forEach(b => b.classList.toggle('sel', b === t)); vfColor(kind); }
    else if (a === 'clear') { const kind = { text: 'fore', hl: 'hilite', page: 'page' }[VF.pn]; delete VF.sel[kind]; vfApply(kind, kind === 'fore' ? '#13261b' : kind === 'hilite' ? 'transparent' : ''); }
    return true;
  }
  /* HD#484 (#829): انداز / تصویر کے بٹن ڈراپ ڈاؤن مینیو میں — پورا صفحہ بٹنوں سے نہیں بھرتا */
  function vfMenu(k) {
    document.querySelectorAll('#vf .vfMn').forEach(m => { const on = !!k && m.id === 'vfMn-' + k && !m.classList.contains('on'); m.classList.toggle('on', on); const b = m.parentNode.querySelector('.vfMnB'); if (b) b.classList.toggle('on', on); });
    if (k && VF.pn) vfPanel('');
  }
  document.addEventListener('click', e => { if (document.getElementById('vf') && !(e.target.closest && e.target.closest('.vfMnB'))) vfMenu(''); }, true);
  function vfOpen() {
    if (M.sending || document.getElementById('vf')) return;
    sync(); if (!M.type) M.type = 'bug';
    const th0 = document.getElementById('mhdTh'); if (th0) th0.id = 'mhdThOff';
    VF.pos = vfLoadPos(); VF.pn = ''; VF.rng = null; VF.pend = {};
    try { if (!VF.bg) VF.bg = localStorage.getItem(VBG) || ''; } catch (e) {}
    const o = document.createElement('div'); o.id = 'vf';
    o.innerHTML = `<div class="vfT"><button type="button" class="vfX" data-m="vfClose" aria-label="close">✕</button><b>${M.type === 'sug' ? '💡 ' + L('میری تجویز', 'My suggestion') : L('نیا مسئلہ', 'New problem')}</b><button type="button" class="vfTs" data-m="vfSend">✔ ${L('بھیجیں', 'Send')}</button></div>
      <div class="vfB" id="vfB">
        <div id="vfText" contenteditable="true" role="textbox" spellcheck="false" dir="${UR() ? 'rtl' : 'ltr'}" data-ph="${M.type === 'sug' ? L('اپنی تجویز / رائے لکھیں — ایپ میں کیا بہتر ہو؟ (تصویر یا اسکرین شاٹ پر نشان لگا کر بھی بتا سکتے ہیں)', 'Write your idea — what should be better in the app? (You can also mark it on a picture / screenshot)') : L('اپنا مسئلہ لکھیں، یا مائک دبا کر بولیں…', 'Write your problem, or tap the mic and speak…')}"></div>
          <div class="vfPg" id="vfPg" role="status"><div class="vfRg"><i class="vfArc"></i><div class="vfWt"><i id="vfPgI"></i></div><b id="vfPgP">0%</b></div><span id="vfPgT">${L('پیغام بھیجا جا رہا ہے...', 'Sending message…')}</span></div>
        </div>
      <div class="vfF"><div id="vfPn"></div><div class="th" id="mhdTh">${shotsHTML()}</div>
        <div class="vfBar">
          <div class="vfMnW"><button type="button" class="vfMnB" data-vf="menu" data-k="st">🎨 ${L('لکھائی کا انداز', 'Style')} ▾</button><div class="vfMn" id="vfMn-st">
            <button type="button" data-vf="tab" data-p="font">🔤 ${L('فونٹ / سٹائل', 'Font / style')}</button><button type="button" data-vf="tab" data-p="text">🎨 ${L('لکھائی کا رنگ', 'Text color')}</button><button type="button" data-vf="tab" data-p="hl">🖍️ ${L('لفظ کے پیچھے رنگ', 'Highlight')}</button><button type="button" data-vf="tab" data-p="page">🖼️ ${L('بیک گراؤنڈ (صفحہ)', 'Background')}</button><button type="button" data-vf="tab" data-p="bd">🔲 ${L('بارڈر', 'Border')}</button><hr>
            <button type="button" data-m="vfPv">👁 ${L('پری ویو', 'Preview')}</button><hr>
            <button type="button" data-m="mkPlus">🎤➕ ${L('مائک بڑا', 'Mic bigger')}</button><button type="button" data-m="mkMinus">🎤➖ ${L('مائک چھوٹا', 'Mic smaller')}</button><button type="button" data-m="mkUp">🎤⬆️ ${L('مائک اوپر', 'Mic up')}</button><button type="button" data-m="mkDown">🎤⬇️ ${L('مائک نیچے', 'Mic down')}</button></div></div>
          <div class="vfMnW"><button type="button" class="vfMnB" data-vf="menu" data-k="at">📎 ${L('اسکرین شاٹ / تصویر', 'Screenshot / photo')} ▾</button><div class="vfMn" id="vfMn-at">
            <button type="button" data-m="gal">🖼️ ${L('گیلری سے اسکرین شاٹ', 'Screenshot from gallery')}</button><button type="button" data-m="cam">📷 ${L('کیمرہ سے تصویر', 'Take a photo')}</button><button type="button" data-m="doc">📦 ${L('فائل (زپ / JSON / PDF…)', 'File (zip / JSON / PDF…)')}</button><button type="button" data-m="vfPaste">📋 ${L('لکھا ہوا پیسٹ کریں', 'Paste text')}</button></div></div>
          <button type="button" class="vfAd" data-m="vfAdd">➕ ${L('ایک اور مسئلہ', 'Add another')}</button>
        </div>
        <button type="button" class="vfS" id="vfSend" data-m="vfSend"></button>
        </div>
      <div id="vfMk"><canvas id="vfMc"></canvas><div class="vfNk" id="vfNk0"></div><div class="vfNk" id="vfNk1"></div><div class="vfNk" id="vfNk2"></div><div class="vfNk" id="vfNk3"></div><div class="vfHd" id="vfHd" role="button" aria-label="${L('بول کر لکھیں', 'Speak to type')}"></div><div class="vfBs" id="vfBs" role="button" aria-label="${L('بول کر لکھیں', 'Speak to type')}"></div></div>`;
    document.body.appendChild(o); document.documentElement.classList.add('vfOn');
    const ed = vfTa();
    const keepRich = M.rich;   /* HD#358: ڈرافٹ دوبارہ کھلے تو رنگ / فونٹ سمیت */
    if (VF.html) { ed.innerHTML = VF.html; if (vfGet() !== String(M.text || '').replace(/\s+$/, '')) { ed.textContent = M.text || ''; M.rich = ''; } } else if (keepRich) { ed.innerHTML = richSafe(keepRich); if (vfGet() !== String(M.text || '').replace(/\s+$/, '')) { ed.textContent = M.text || ''; M.rich = ''; } } else { ed.textContent = M.text || ''; M.rich = ''; }
    if (VF.bg) ed.style.background = VF.bg;
    ed.addEventListener('input', () => { vfClean(); M.text = vfGet(); vfLbl(); });
    /* HD#363 (#644): رنگ / فونٹ / پس منظر چننے کے بعد جو نیا لکھیں وہ بھی اسی انداز میں ہو (پہلے صرف چنے ہوئے لفظ بدلتے تھے) */
    const vfNorm = (prop, v) => { const t = document.createElement('i'); t.style[prop] = v; document.body.appendChild(t); const r = getComputedStyle(t)[prop]; t.remove(); return r; };
    const vfTyped = () => {
      const p = VF.pend; if (!p || (!p.fore && !p.font && !p.hilite)) return;
      const s = getSelection(); if (!s.rangeCount || !s.isCollapsed) return;
      const n = s.anchorNode, off = s.anchorOffset; if (!n || n.nodeType !== 3 || !ed.contains(n)) return;
      const txt = n.nodeValue; let st = off; while (st > 0 && !/\s/.test(txt.charAt(st - 1))) st--;
      if (st >= off) return;
      const cs = getComputedStyle(n.parentElement);
      const bad = (p.fore && cs.color !== vfNorm('color', p.fore)) || (p.font && cs.fontFamily !== vfNorm('fontFamily', p.font)) || (p.hilite && cs.backgroundColor !== vfNorm('backgroundColor', p.hilite));
      if (!bad) return;
      const sp = document.createElement('span');
      sp.style.cssText = [p.font ? 'font-family:' + p.font : '', p.fore ? 'color:' + p.fore : '', p.hilite ? 'background-color:' + p.hilite : ''].filter(Boolean).join(';');
      const r = document.createRange(); r.setStart(n, st); r.setEnd(n, off); r.surroundContents(sp);
      const c = document.createRange(); c.selectNodeContents(sp); c.collapse(false); s.removeAllRanges(); s.addRange(c);
      M.text = vfGet(); vfLbl();
    };
    ed.addEventListener('input', e => { if (!e.isComposing) { try { vfTyped(); } catch (x) {} } });
    ed.addEventListener('compositionend', () => { setTimeout(() => { try { vfTyped(); } catch (x) {} }, 0); });
    ed.addEventListener('pointerdown', () => { if (VF.pn) vfPanel(''); });   /* HD#359 (#640): لکھنے کے ڈبے کو چھوئیں تو پینل خود بند */
    ed.addEventListener('focus', () => { vfMicStop(); });   /* ہاتھ سے لکھنا شروع کریں تو مائک خود رک جائے */
    ed.addEventListener('paste', e => { e.preventDefault(); const t = (e.clipboardData || window.clipboardData).getData('text/plain'); document.execCommand('insertText', false, t); });
    VF.selFn = vfSaveRng; document.addEventListener('selectionchange', VF.selFn);
    o.addEventListener('pointerdown', e => { if (e.target.closest('.vfTb button,.vfCh,.vfSwc,.vfPx,.vfMs,.vfBk,.vfMnB,.vfMn button')) e.preventDefault(); });   /* چنی ہوئی تحریر برقرار رہے، کی پیڈ نہ کھلے */
    o.addEventListener('click', e => { const t = e.target.closest('[data-vf]'); if (!t) return; if (t.dataset.vf === 'menu') { vfMenu(t.dataset.k); return; } vfMenu(''); if (t.dataset.vf === 'tab') vfPanel(t.dataset.p); else vfPanelClick(t); });
    o.addEventListener('input', e => { if (e.target.id !== 'vfL') return; const kind = { text: 'fore', hl: 'hilite', page: 'page' }[VF.pn]; VF.L[kind] = +e.target.value; document.querySelectorAll('#vfSws .vfSwc').forEach((b, i) => b.style.background = hsl(SWS[i][0], SWS[i][1], VF.L[kind])); vfColor(kind); });
    VF.gh = []; VF.touch = false; VF.drag = null;
    vfMkInit();   /* HD#361 (#643): مائک چیٹ باکس سے باہر، تیرتا ہوا؛ انگلی سے کہیں بھی کھسکے، دو انگلیوں سے بڑا / چھوٹا */
    VF.bd = ''; try { VF.bd = localStorage.getItem(VBD) || ''; } catch (e) {}
    if (VF.bd) ed.style.borderColor = VF.bd;
    if (!VF.raf) VF.raf = requestAnimationFrame(vfMcLoop);
    o.addEventListener('change', e => {
      if (e.target.id === 'vfFsel') { const k = e.target.value; if (k) { vfApply('font', FF[k]); VF.fcur = FF[k]; e.target.style.fontFamily = FF[k]; } return; }   /* HD#362 (#644): پینل کا فونٹ ڈراپ ڈاؤن */
      if (e.target.id !== 'vfFont') return; const k = e.target.value; if (k) { vfApply('font', FF[k]); VF.fcur = FF[k]; } e.target.selectedIndex = 0; });
    if (window.visualViewport) { VF.vv = vfFit; visualViewport.addEventListener('resize', vfFit); visualViewport.addEventListener('scroll', vfFit); }
    vfFit(); vfLbl(); setTimeout(vfPlace, 60);
  }
  function vfClose() {
    vfMicStop();
    const ed = vfTa(); if (ed) { M.text = vfGet(); VF.html = ed.innerHTML; }
    const o = document.getElementById('vf'); if (o) o.remove();
    document.documentElement.classList.remove('vfOn'); document.documentElement.classList.remove('vfKb'); if (VF.raf) { cancelAnimationFrame(VF.raf); VF.raf = 0; }
    if (VF.selFn) { document.removeEventListener('selectionchange', VF.selFn); VF.selFn = null; }
    if (VF.vv && window.visualViewport) { visualViewport.removeEventListener('resize', VF.vv); visualViewport.removeEventListener('scroll', VF.vv); VF.vv = null; }
    redraw(true);
  }
  function vfPaste() {
    const ed = vfTa(); if (!ed) return;
    navigator.clipboard.readText().then(c => {
      if (!c) { toast(L('کلپ بورڈ خالی ہے', 'Clipboard is empty'), 2500); return; }
      const sel = getSelection(); sel.removeAllRanges();
      if (VF.rng && ed.contains(VF.rng.startContainer)) sel.addRange(VF.rng); else { const r = document.createRange(); r.selectNodeContents(ed); r.collapse(false); sel.addRange(r); }
      document.execCommand('insertText', false, c); vfSaveRng(); M.text = vfGet(); vfLbl();
    }).catch(() => toast(L('پیسٹ کی اجازت نہیں — ڈبے کو دبائے رکھیں اور Paste چنیں', 'Paste not allowed — long-press the box and choose Paste'), 3500));
  }
  async function vfSend() {
    if (VF.busy) return;
    if (vfTa()) M.text = vfGet();
    if (String(M.text || '').trim().length < 3 && !M.shots.length && !drMine().length) { toast(L('پہلے مسئلہ لکھیں یا بولیں', 'Please write or speak your problem first'), 2800); return; }
    VF.busy = 1; VF.pop = null; vfMicStop();
    const o = document.getElementById('vf'), b = document.getElementById('vfSend'), pg = document.getElementById('vfPg'), bar = document.getElementById('vfPgI'), pc = document.getElementById('vfPgP'), tx = document.getElementById('vfPgT'), ed = vfTa();
    if (ed) ed.setAttribute('contenteditable', 'false');
    if (b) b.disabled = true; if (pg) pg.classList.add('on');
    const set = n => { if (bar) bar.style.top = (100 - n) + '%'; if (pc) pc.textContent = n + '%'; };
    const ST = [0, 5, 12, 25, 48, 76, 91]; let si = 0; set(0);
    const tm = setInterval(() => { if (si < ST.length - 1) set(ST[++si]); }, 380);
    VF.html = ''; vfAuto(); const t0 = Date.now();
    try { await submit(); } catch (e) {}
    const w = 2700 - (Date.now() - t0); if (w > 0 && VF.pop) await new Promise(r => setTimeout(r, w));
    clearInterval(tm);
    if (!VF.pop && !M.sending && M.err && Object.values(M.err).some(Boolean)) { VF.busy = 0; vfClose(); VF.html = ''; return; }   /* نام / نمبر وغیرہ باقی ہو تو پہلے کی طرح فارم کھلے جہاں سرخ نشان ہے */
    if (!VF.pop) { VF.busy = 0; if (b) b.disabled = false; if (pg) pg.classList.remove('on'); set(0); if (ed) ed.setAttribute('contenteditable', 'true'); return; }   /* ناکام — کچھ ضائع نہیں، دوبارہ «بھیجیں» */
    set(100); if (tx) tx.textContent = L('کامیابی سے بھیج دیا گیا', 'Sent successfully');
    if (pc) pc.textContent = '✓'; if (pg) pg.classList.add('ok');   /* HD#371: دائرے میں ٹک، پھر غائب */
    await new Promise(r => setTimeout(r, 1300));
    const a2 = VF.pop; VF.pop = null; VF.busy = 0;
    const e2 = vfTa(); if (e2) e2.innerHTML = '';
    vfClose(); VF.html = ''; okPop.apply(null, a2);
  }
  /* HD#361 (#643): «👁 پری ویو» — پورا صفحہ؛ متن، تصویریں، بارڈر، پس منظر سب یہیں چھو کر بدلیں؛ ✅ اوکے = لاگو، ❌ کینسل = جوں کا توں */
  function vfPv() {
    const ed = vfTa(), o = document.getElementById('vf'); if (!ed || !o || document.getElementById('vfPv')) return;
    vfMicStop(); M.text = vfGet();
    let shots = M.shots.slice(), bd = VF.bd || '', bg = VF.bg || '';
    const BD = ['#1cae45', '#2563eb', '#13261b', '#dc2626', '#7c3aed', '#f97316'], BG = ['', '#fffbe6', '#e0f2fe', '#f3e8ff', '#fce7f3', '#e5e7eb'];
    const pv = document.createElement('div'); pv.id = 'vfPv';
    pv.innerHTML = `<div class="pvT"><button type="button" class="pvC" data-pv="cancel">❌ ${L('کینسل', 'Cancel')}</button><b>👁 ${L('پری ویو', 'Preview')}</b><button type="button" class="pvO" data-pv="ok">✅ ${L('اوکے', 'OK')}</button></div>
      <div class="pvB"><div id="pvText" contenteditable="true" role="textbox" spellcheck="false" dir="${UR() ? 'rtl' : 'ltr'}"></div><div class="pvTh" id="pvTh"></div></div>
      <div class="pvF"><small>🔲 ${L('بارڈر', 'Border')}</small>${BD.map(c => `<i class="vfSwc" data-pv="bd" data-c="${c}" style="background:${c}"></i>`).join('')}<small>🖼️ ${L('صفحہ', 'Page')}</small>${BG.map(c => `<i class="vfSwc" data-pv="bg" data-c="${c}" style="background:${c || '#fff'}"></i>`).join('')}<div class="pvBk"><button type="button" class="pvC" data-pv="cancel">↩ ${L('کینسل · واپس', 'Cancel · Back')}</button><button type="button" data-pv="ok">✅ ${L('اوکے · واپس', 'OK · Back')}</button></div></div>`;   /* HD#362 (#644): نیچے بھی واپسی کے بٹن */
    o.appendChild(pv);
    const t = pv.querySelector('#pvText'), th = pv.querySelector('#pvTh');
    t.innerHTML = ed.innerHTML; if (bg) t.style.background = bg; if (bd) t.style.borderColor = bd;
    const drawTh = () => { th.innerHTML = shots.map((d, k) => `<span><img src="${d}" alt=""><i data-pv="rm" data-k="${k}">✕</i></span>`).join(''); };
    drawTh();
    pv.addEventListener('click', e => {
      const x = e.target.closest('[data-pv]'); if (!x) return; const a = x.dataset.pv;
      if (a === 'cancel') { pv.remove(); return; }
      if (a === 'bd') { bd = x.dataset.c; t.style.borderColor = bd; return; }
      if (a === 'bg') { bg = x.dataset.c; t.style.background = bg; return; }
      if (a === 'rm') { shots.splice(+x.dataset.k, 1); drawTh(); return; }
      if (a === 'ok') {
        const cur = vfTa(); if (cur) { cur.innerHTML = t.innerHTML; vfClean(); cur.style.background = bg; cur.style.borderColor = bd; }
        VF.bg = bg; VF.bd = bd; try { localStorage.setItem(VBG, bg); if (bd) localStorage.setItem(VBD, bd); else localStorage.removeItem(VBD); } catch (er) {}
        M.shots = shots; const th2 = document.getElementById('mhdTh'); if (th2) th2.innerHTML = shotsHTML();
        M.text = vfGet(); vfLbl(); pv.remove();
      }
    });
  }
  function vfAdd() {
    if (vfTa()) M.text = vfGet();
    if (String(M.text || '').trim().length < 3) { toast(L('پہلے مسئلہ لکھیں یا بولیں', 'Please write or speak your problem first'), 2800); return; }
    vfMicStop(); vfAuto(); drAdd();
    const ed = vfTa(); if (ed) ed.innerHTML = ''; VF.html = ''; const th = document.getElementById('mhdTh'); if (th) th.innerHTML = ''; M.type = M.type === 'sug' ? 'sug' : 'bug'; vfLbl();
  }
  function vfMicSet(on) { VF.act = !!on; }   /* HD#360: سرخ چمک اب کینوس سے */
  function vfMicStop() { VF.on = false; try { if (VF.sr) VF.sr.stop(); } catch (e) {} vfMicSet(false); }
  function vfMicToggle() {
    const C = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!C) { toast(L('اس براؤزر میں بول کر لکھنا نہیں چلتا — Chrome میں کھولیں', 'Voice typing is not supported here — open in Chrome'), 4000); return; }
    const ed = vfTa(); if (!ed) return;
    if (VF.on) { vfMicStop(); return; }
    try { vfSaveRng(); ed.blur(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}   /* کی پیڈ بند رہے */
    VF.on = true; vfMicSet(true); vfListen();
  }
  function vfListen() {
    const C = window.SpeechRecognition || window.webkitSpeechRecognition, ed = vfTa(); if (!VF.on || !ed || !C) return;
    const baseHTML = ed.innerHTML, baseTxt = ed.innerText || '', sep = baseTxt && !/\s$/.test(baseTxt) ? ' ' : '';
    const r = new C(); VF.sr = r;
    r.lang = (typeof spkLang === 'function' ? spkLang() : '') || (UR() ? 'ur-PK' : 'en-US'); r.continuous = !/Android/i.test(navigator.userAgent); r.interimResults = true; r.maxAlternatives = 1;   /* HD#484 (#829): اینڈرائیڈ کروم continuous میں لکھا ہوا مائک بند ہونے تک روکے رکھتا تھا — اب ہر جملے پر لکھ کر خود دوبارہ سنتا ہے (لائٹ جلتی رہتی ہے) */
    r.onresult = e => {   /* ہر بار پورا نتیجہ دوبارہ جوڑتے ہیں — اینڈرائیڈ پر لفظ دہرانے سے بچاؤ؛ بولتے ساتھ ہی لکھا جاتا ہے */
      let s = ''; for (let k = 0; k < e.results.length; k++) s += (k ? ' ' : '') + e.results[k][0].transcript.trim();
      const cur = vfTa(); if (!cur) return; cur.innerHTML = baseHTML + sep + vfPendHTML(esc(s.trim())); M.text = vfGet(); cur.scrollTop = cur.scrollHeight; vfLbl();
    };
    r.onerror = ev => {
      const er = ev && ev.error;
      if (er === 'not-allowed' || er === 'service-not-allowed') { VF.on = false; vfMicSet(false); toast(L('مائیک کی اجازت نہیں ملی — براؤزر سیٹنگ میں مائیک کی اجازت دیں', 'Microphone permission denied'), 4000); }
      else if (er === 'network' || er === 'audio-capture' || er === 'language-not-supported') { VF.on = false; vfMicSet(false); toast(L('بول کر لکھنے کے لیے انٹرنیٹ اور مائیک درکار ہے — کی بورڈ کا مائیک بھی چلے گا', 'Voice typing needs internet and a microphone — keyboard mic works too'), 4500); try { const e2 = vfTa(); if (e2) e2.focus(); } catch (x) {} }
      else if (er && er !== 'no-speech' && er !== 'aborted') toast(L('مائک رک گیا (' + er + ') — دوبارہ دبائیں', 'Mic stopped (' + er + ') — tap again'), 3000);
    };
    r.onend = () => { if (VF.sr === r) VF.sr = null; if (VF.on && vfTa()) { const n = Date.now(); VF.rs = (n - (VF.rt || 0) < 900) ? (VF.rs || 0) + 1 : 0; VF.rt = n; if (VF.rs >= 6) { VF.on = false; vfMicSet(false); toast(L('مائک بار بار رک رہا ہے — دوبارہ دبائیں', 'Mic keeps stopping — tap again'), 3500); return; } setTimeout(vfListen, 120); } else vfMicSet(false); };   /* خاموشی پر کروم بند کر دے تو خود دوبارہ سنے؛ مسلسل خرابی پر لوپ نہیں */
    try { r.start(); } catch (e) { VF.on = false; vfMicSet(false); }
  }

  const orig = vApp;
  vApp = function () { let a = null; try { a = appOf(R.a); } catch (e) {} if (!a || !a.id || Store.isOwner()) return orig.apply(this, arguments);   /* HD#461: مالک کو ایپ بورڈ (سب گاہک) — app.js کا vAppBoard */
    if (APPID !== a.id) { Object.assign(M, { type: '', subj: '', text: '', shots: [], err: {}, name: '', phone: '', q: '' }); APPID = a.id; } else sync();
    if (document.activeElement && document.activeElement.id === 'mhdQ') setTimeout(() => { const n = document.getElementById('mhdQ'); if (n) { n.focus(); try { n.setSelectionRange(n.value.length, n.value.length); } catch (e) {} } }, 0);
    return view(); };
  const origF = vForm;
  vForm = function () {
    let a = null; try { a = appOf(R.a); } catch (e) {}
    if (window.__oldForm && window.__oldForm !== R.a) window.__oldForm = '';
    if (!a || !a.id || window.__oldForm || (typeof F !== 'undefined' && F && F.acct) || window.__mhdCarry) return origF.apply(this, arguments);
    if (APPID !== a.id) { Object.assign(M, { type: '', subj: '', text: '', shots: [], err: {}, name: '', phone: '', q: '', file: null }); APPID = a.id; } else sync();
    return nfView(); };
  document.addEventListener('change', e => { if (!e.target || e.target.id !== 'nfApp') return; sync(); APPID = e.target.value; try { R.a = APPID; history.replaceState(null, '', location.pathname + location.search + '#/new/' + encodeURIComponent(APPID)); } catch (x) {} redraw(true); });
  window.hdApp = { M, list, subjOf, hid, stOf, pdfFrom, canvasOf };
})();
