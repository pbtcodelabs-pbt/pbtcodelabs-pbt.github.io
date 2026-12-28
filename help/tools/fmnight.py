#!/usr/bin/env python3
"""🌙 فروٹ منڈی — رات کی خودکار جانچ (مالک کا حکم، 28 دسمبر 2026)

  python3 help/tools/fmnight.py --png report.jpg              # مالک کے لیے: سادہ متن + ایک صفحے کی تصویر
  python3 help/tools/fmnight.py --detail                      # Claude کے لیے: پوری تفصیل
  (ساتھ --day 2026-12-27 یا --from <bbox کا فولڈر>)

🟥 مالک کا حکم: رپورٹ ایک صفحہ، سادہ لائنیں؛ مسئلے والا گاہک لال بارڈر میں سب سے اوپر؛ تصویر کا ڈیزائن مالک کا دیا ہوا ہے (گاہکوں کا جدول: نمبر، ٹک / کراس، نام، بل کا وقت)۔ فون کے نشان، سبزیوں کی فہرست کبھی نہیں۔

سرور سے پڑھتا ہے، اس لیے فون بند ہوں تب بھی چلتا ہے۔ صرف پڑھنا (help/tools/bbox.py کا call: لاگ اِن، runQuery، GET)؛ لکھنے والا کوڈ یہاں کبھی نہ جوڑیں۔
نکلتا ہے: پوری اردو رپورٹ (ہر رات، گڑبڑ ہو یا نہ ہو)۔ آخری لائن RESULT=ok / part (بل نہیں پہنچے) / bad / fail؛ کوڈ 0 / 1 / 2۔
رپورٹ میں گاہکوں کا حساب ہے: ریپو، commit، PR میں کبھی نہیں؛ صرف مالک کے ہیلپ ڈیسک / چیٹ میں۔
"""
import argparse, collections, datetime, json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bbox as b

CARRY = re.compile('ریڑھی|رکشہ|کل والا بل|کل کے بل کا بقایا')   # FM کا _isCarry
CHOK = re.compile(r'چوکیدار|chou?k[ie]+dar', re.I)              # FM کا fmIsChok616
MIN = 60000


def num(x): return float(x or 0)
def rs(n): return f'{round(num(n), 2):,.2f}'.rstrip('0').rstrip('.')
def pkt(t): return datetime.datetime.fromtimestamp(t / 1000, b.PKT)
def hm(t): return pkt(t).strftime('%d/%m %I:%M ') + ('صبح' if pkt(t).hour < 12 else 'شام')
def iso(s): return datetime.datetime.fromisoformat(s.replace('Z', '+00:00')).timestamp() * 1000


def fetch(day):
    em, pw = os.environ.get('FM_BBOX_EMAIL'), os.environ.get('FM_BBOX_PASSWORD')
    if not em or not pw: sys.exit('FM_BBOX_EMAIL / FM_BBOX_PASSWORD نہیں ملا')
    tok = b.call(f'{b.AUTH}/v1/accounts:signInWithPassword?key={b.KEY}', {'email': em, 'password': pw, 'returnSecureToken': True})['idToken']
    today = datetime.datetime.now(b.PKT).date()
    days, d = [], day - datetime.timedelta(days=2)
    while d <= today: days.append(d.strftime('%Y%m%d')); d += datetime.timedelta(days=1)
    rec, bad = {}, []
    for dk in days:
        def cond(op, end): return {'fieldFilter': {'field': {'fieldPath': '__name__'}, 'op': op, 'value': {'referenceValue': f'{b.ROOT}/shopData/rec_{dk}_{end}'}}}
        q = {'structuredQuery': {'from': [{'collectionId': 'shopData'}], 'where': {'compositeFilter': {'op': 'AND', 'filters': [cond('GREATER_THAN_OR_EQUAL', '00'), cond('LESS_THAN_OR_EQUAL', '99')]}}}}
        for x in b.call(f'{b.FS}:runQuery?key={b.KEY}', q, tok) or []:
            for e in b.lines((x.get('document') or {}).get('fields'), bad): rec[e.get('i') or len(rec)] = e

    def doc(n):
        j = b.call(f'{b.FS}/shopData/{n}?key={b.KEY}', tok=tok)
        return None if j is None else j.get('fields', {})
    full = lambda n: (lambda f: None if f is None else {k: b.dec(v) for k, v in f.items()})(doc(n))
    log = [e for dk in days for e in b.lines(doc('balLog_' + dk), bad)]
    return {'rec': sorted(rec.values(), key=lambda e: e.get('t', 0)), 'balLive': full('balLive'), 'stockLive': full('stockLive'), 'balLog': log, 'bad': len(bad)}


def check(D, day):
    R, live, stk = D['rec'], D.get('balLive') or {}, D.get('stockLive') or {}
    d, pd = day.isoformat(), (day - datetime.timedelta(days=1)).isoformat()
    bad, look, note, cnt = [], [], [], {}
    name, bills, pays = {}, {}, {}
    for e in R:
        f = e.get('f') or {}
        if e['k'] in ('cu', 'sp') and e.get('o'): name[e['o']] = e.get('n') or e['o']
        if e['k'] == 'bl' and f.get('invoice_id'):
            if 'فون سے ہٹ گیا' not in e['x']: bills[f['invoice_id']] = dict(f, _t=e['t'], _ed=bills.get(f['invoice_id'], {}).get('_ed') or '✏️' in e['x'] or '↩️' in e['x'])
        if e['k'] == 'py' and f.get('payment_id'):
            if '🗑️' in e['x']: pays.pop(f['payment_id'], None)
            else: pays[f['payment_id']] = dict(f, _t=e['t'])
    orders, gone = {}, set()
    for e in R:
        if e['k'] == 'bk' and e.get('o'):
            f = dict(e.get('f') or {}); f['it'] = f.get('it') or orders.get(e['o'], {}).get('it'); orders[e['o']] = f
            (gone.add if '🗑️' in e['x'] and f.get('status') != 'fulfilled' else gone.discard)(e['o'])
    ok = [x for x in bills.values() if x.get('status') != 'voided' and not x.get('deleted') and x.get('customer_id') is not None]
    day_of = lambda x: x.get('biz_date') or x.get('date') or pkt(iso(x['created_at'])).date().isoformat()
    who = lambda x: f"{x.get('customer_name') or x.get('party_name') or '—'}"
    tb = sorted((x for x in ok if day_of(x) == d), key=lambda x: x.get('created_at', ''))
    cin = [p for p in pays.values() if p.get('party_type') == 'customer' and p.get('direction') != 'out']
    tp = [p for p in cin if day_of(p) == d]
    cash = lambda x: num(x.get('cash_received_now'))
    carry = lambda x: num(x.get('carry_prev')) or (num(x.get('discount')) if CARRY.search(str(x.get('discount_type') or '')) else 0)
    new = lambda x: x.get('carry_prev') is not None or x.get('carry_auto') is not None

    # 1) ہر بل کا اپنا جوڑ + پچھلے بل سے کڑی
    seen, links = set(), 0
    for x in tb:
        calc = num(x.get('previous_balance')) + num(x['grand_total']) - cash(x) - num(x.get('wallet_applied')) + num(x.get('change_given')) + num(x.get('change_credited_to_wallet'))
        if x.get('new_balance') is not None and abs(calc - num(x['new_balance'])) > 1.01:
            (look if x['_ed'] else bad).append(f"{who(x)}: بل پر نیا بقایا {rs(x['new_balance'])} لکھا ہے، جوڑ {rs(calc)} بنتا ہے" + (' (بل میں بعد میں ترمیم ہوئی)' if x['_ed'] else ''))
        prev = [y for y in ok if y['customer_id'] == x['customer_id'] and y['invoice_id'] != x['invoice_id'] and y.get('created_at', '') < x['created_at']]
        if prev:
            y = max(prev, key=lambda z: z['created_at'])
            got = sum(num(p['amount']) for p in cin if p.get('party_id') == x['customer_id'] and p.get('created_at') and y['created_at'] < p['created_at'] < x['created_at'])
            gap = num(x.get('previous_balance')) - (num(y.get('new_balance')) - got); links += 1
            if abs(gap) > 1.01: look.append(f"{who(x)}: پچھلے بل کے بعد کھاتے میں {rs(abs(gap))} {'زیادہ' if gap > 0 else 'کم'} ہے جس کی وصولی / بل ریکارڈ میں نہیں ملا")
        # 2) کل کے بل کا بقایا
        c = carry(x)
        if x['customer_id'] in seen:
            if c > 0: bad.append(f"{who(x)}: ایک ہی دن کے دوسرے بل پر بھی کل کا بقایا {rs(c)} چڑھا ہے (دوہرا)")
            continue
        seen.add(x['customer_id'])
        if CHOK.search(who(x)) and not c: continue
        yb = [y for y in ok if y['customer_id'] == x['customer_id'] and day_of(y) == pd]
        if new(x) and x.get('carry_auto') is not None: exp = num(x['carry_auto'])
        elif yb: exp = None
        else: continue
        mine = None
        if yb:
            rec = sum(num(p['amount']) for p in tp if p.get('party_id') == x['customer_id'] and p.get('created_at', '') < x['created_at']) + max(0, cash(x) - num(x.get('discount')))
            full = sum(num(y['grand_total']) + num(y.get('carry_prev')) for y in yb)
            mine = max(0, min(full - rec, num(x.get('previous_balance'))))
        if exp is None: exp = mine
        elif mine is not None and abs(exp - mine) > 1.01: look.append(f"{who(x)}: ایپ نے کل کا بقایا {rs(exp)} نکالا، رات کی جانچ میں {rs(mine)} بنتا ہے")
        if abs(c - exp) > 1.01: bad.append(f"{who(x)}: بل پر کل کا بقایا {rs(c)} لکھا گیا، صحیح {rs(exp)} ہے۔ {rs(abs(c - exp))} {'زیادہ' if c > exp else 'کم'} لکھا ہے")
        if num(x.get('carry_prev')) > 0:   # FM#662 کے بعد پرانی عادت والی فرضی وصولی
            for p in cin:
                if p.get('party_id') == x['customer_id'] and abs(num(p['amount']) - num(x['carry_prev'])) < 1.01 and p.get('created_at') and abs(iso(p['created_at']) - iso(x['created_at'])) < 30 * MIN:
                    look.append(f"{who(x)}: بل کے آس پاس بقایا جتنی ہی وصولی {rs(p['amount'])} لکھی ہے، اصل رقم ملی تھی یا نہیں؟")
    cnt['بل'] = len(tb); cnt['بل پر کل کا بقایا'] = sum(1 for x in tb if carry(x) > 0)

    # 2ب) بکنگ پوری ملی؟
    def qty(it):
        c = collections.Counter()
        for i in it or []: c[i[0]] += num(i[1])
        return c
    byid, bk, full_bk = {x['invoice_id']: x for x in tb}, 0, 0
    for o, f in orders.items():
        x = byid.get(f.get('fulfilledInvoiceId'))
        if x:
            bk += 1; have = qty(x.get('it')); less = [(k, v, have.get(k, 0)) for k, v in qty(f.get('it')).items() if have.get(k, 0) < v - 0.01]
            if less: look.append(f"{who(x)}: بکنگ پوری نہیں ملی، {len(less)} چیزیں کم ہیں (" + '، '.join(f'{k} {rs(v)} کی جگہ {rs(h)}' for k, v, h in less[:2]) + (' وغیرہ' if len(less) > 2 else '') + ')')
            else: full_bk += 1
        elif o not in gone and f.get('status') == 'pending' and not f.get('isDraft') and not f.get('bookingClearedAt') and f.get('createdAt') and pkt(iso(f['createdAt'])).date() == day:
            bk += 1; look.append(f"{f.get('customerName') or '—'}: بکنگ لکھی ہے مگر بل نہیں بنا")
    cnt['بکنگ'] = bk; cnt['بکنگ پوری ملی'] = full_bk

    # 3) دوہرا اندراج
    for a, y in [(a, y) for i, a in enumerate(tb) for y in tb[i + 1:]]:
        if a['customer_id'] == y['customer_id'] and a.get('it') == y.get('it') and a['grand_total'] == y['grand_total']: bad.append(f"{who(a)}: ہو بہو ایک ہی بل دو بار ({rs(a['grand_total'])})")
    g = collections.Counter((p.get('party_id'), num(p['amount']), who(p)) for p in tp)
    look += [f"{k[2]}: وصولی {rs(k[1])} ایک دن میں {v} بار لکھی ہے" for k, v in g.items() if v > 1]
    out = collections.Counter((p.get('party_id'), num(p['amount']), who(p)) for p in pays.values() if p not in cin and day_of(p) == d)
    look += [f"بیوپاری {k[2]}: ادائیگی {rs(k[1])} ایک دن میں {v} بار لکھی ہے" for k, v in out.items() if v > 1]
    cnt['وصولیاں'] = len(tp); cnt['بیوپاری کو ادائیگیاں'] = sum(out.values())

    # 4) سرور کا بقایا بمقابلہ فون
    s = live.get('s') or {}
    if not live.get('on'): bad.append('سرور کا بقایا بند ہے')
    last, act = {}, {}
    for e in R:
        act[e['d']] = e['t']
        if e['k'] in ('cu', 'sp'):
            m = re.search(r'بقایا Rs \S+ → (-?[\d.]+)', e['x'])
            if m: last.setdefault(e['o'], {})[e['d']] = (float(m[1]), e['t'])
    stale = set(); same = 0
    for o, L in last.items():
        if o + 't' not in s: continue
        t1 = max(t for _, t in L.values()); srv = num(s[o + 't'])
        for ph, (v, t) in L.items():
            if abs(v - srv) < 0.02: same += 1
            elif act[ph] < t1 + 5 * MIN: stale.add(ph)   # اس کے بعد یہ فون کھلا ہی نہیں
            else: bad.append(f"{name.get(o, o)}: فون {ph} پر بقایا {rs(v)}، سرور پر {rs(srv)}")
    for k, v in s.items():
        if num(v) < -0.01: bad.append(f"{name.get(k[:-1], k)}: سرور پر بقایا منفی ({rs(v)})")
    lb = {}
    for e in D['balLog']:
        for k, v in (e.get('b') or {}).items(): lb[k] = v
    for k, v in lb.items():
        if abs(num(v) - num(s.get(k))) > 0.02: look.append(f"{name.get(k[:-1], k)}: آخری درج تبدیلی کے بعد {rs(v)} تھا، سرور پر {rs(s.get(k))} ہے")
    if any(e.get('k') == 'old' for e in D['balLog']): note.append('کوئی فون ابھی پرانے ورژن پر ہے (اس کا کام سرور نے خود جوڑ لیا)')
    cnt['کھاتے (سرور پر)'] = sum(1 for k in s if k.endswith('t')); cnt['فون اور سرور کی ملائی گئی رقمیں'] = same

    # 5) سٹاک
    ss, tot, chal = stk.get('s') or {}, {}, collections.defaultdict(list)
    vn = {e['o']: e.get('n') for e in R if e['k'] in ('st', 'ch', 'pr') and e.get('o')}
    for k, v in ss.items():
        m = re.fullmatch(r'(v\d+)(c.+)?', k)
        if m: (chal[m[1]].append(num(v)) if m[2] else tot.__setitem__(m[1], num(v)))
    if stk and not stk.get('on'): note.append('سرور کا سٹاک بند ہے')
    for k, v in tot.items():
        if v < -0.01: bad.append(f"سٹاک منفی: {vn.get(k, k)} ({rs(v)})")
        if k in chal and abs(sum(chal[k]) - v) > 0.01: bad.append(f"سٹاک: {vn.get(k, k)} کل {rs(v)}، چالانوں میں {rs(sum(chal[k]))}")
    today = [e for e in R if pkt(e['t']).date() == day]
    for e in today:
        if e.get('w') and not e.get('ok'): bad.append(f"سٹاک بغیر وجہ بدلا: {e.get('n')} — {e['x'][:90]}")
        elif e['k'] == 'al': bad.append(f"ایپ کا الارم: {e.get('n', '')} {e['x'][:110]}")
    cnt['سٹاک کی چیزیں'] = len(tot); cnt['سٹاک کی حرکتیں'] = sum(1 for e in today if e['k'] == 'st')

    chn = [e for e in today if e['k'] == 'ch' and e.get('sk') != 'sync' and 'نیا چالان' in e['x'] and e.get('n') != 'منشی']   # «منشی» مزدوری ہے، مال نہیں
    sold = sum(num(i[1]) for x in tb for i in x.get('it') or [] if i[0] != 'منشی')
    left = {}
    for e in R:
        if e['k'] == 'st' and pkt(e['t']).date() <= day and e.get('a') is not None: left[e['o']] = num(e['a'])
    if tot and day >= datetime.datetime.now(b.PKT).date(): left = tot   # آج کی جانچ: سرور کا پورا سٹاک
    F = {'names': [who(x) for x in tb], 'bills': [(who(x), pkt(iso(x['created_at']))) for x in tb], 'left': sum(left.values()), 'stock_by': '، '.join(dict.fromkeys(e['u'] for e in chn if e.get('u'))), 'stock_items': len({e['o'] for e in chn}),
         'stock_in': sum(num((e.get('f') or {}).get('origQty') or (e.get('f') or {}).get('qty')) for e in chn), 'sold': sold, 'bk': bk, 'full': full_bk,
         'sale': sum(num(x['grand_total']) - (num(x.get('discount')) if CARRY.search(str(x.get('discount_type') or '')) else 0) for x in tb),
         'got': sum(num(p['amount']) for p in tp), 'gotn': len(tp)}
    ph = {}
    for e in R: ph[e['d']] = (e['t'], e.get('u') or ph.get(e['d'], (0, ''))[1])
    if not today: note.append('اس دن کا کوئی ریکارڈ سرور پر نہیں پہنچا')
    if not tb: note.append('اس دن کا کوئی بل ریکارڈ میں نہیں، بل والی جانچ نہیں ہو سکی')
    if D.get('bad'): note.append(f"{D['bad']} لائنیں پڑھی نہیں گئیں")
    for p in stale: note.append(f"فون {p} بعد کی تبدیلی کے بعد کھلا نہیں، اس کی برابری اگلی بار")
    return list(dict.fromkeys(bad)), list(dict.fromkeys(look)), note, cnt, ph, links, F


def simple(bad, look, F, day, done):
    """مالک والی رپورٹ کے حصے: نتیجہ، مسئلے [(کون، بات، پکی؟)]، سادہ لائنیں [(ٹھیک؟، متن)]، ٹھیک گاہک"""
    P = []
    for L, hard in ((bad, True), (look, False)):
        for x in L:
            w, s, m = x.partition(': '); P.append((w, m, hard) if s else ('ایپ', x, hard))
    has = lambda f: any(f(w, m) for w, m, _ in P)
    stk = has(lambda w, m: w.startswith('سٹاک')); bk = has(lambda w, m: 'بکنگ' in m); money = has(lambda w, m: not w.startswith('سٹاک') and 'بکنگ' not in m)
    bn = len({w for w, m, _ in P if w in F['names'] and 'بکنگ' not in m})
    L = []
    if F['stock_items']: L.append((not stk, f"{F['stock_by']} نے {F['stock_items']} چیزوں کا سٹاک چڑھایا: کل {rs(F['stock_in'])} نگ، {rs(F['sold'])} تقسیم ہوئے، {rs(F['left'])} باقی"))
    else: L.append((None, 'آج کا نیا سٹاک ریکارڈ میں نہیں'))
    L.append((None if not F['bk'] else not bk, f"{F['bk']} گاہکوں کی بکنگ ہوئی، {F['full']} کو پوری ملی"))
    L.append((None if not F['names'] else not money, f"{len(F['names'])} گاہکوں کے بل بنے، کل {rs(round(F['sale']))} روپے" + (f'، {bn} میں گڑبڑ' if bn else '')))
    L.append((None if not F['gotn'] else not has(lambda w, m: 'وصولی' in m), f"{F['gotn']} گاہکوں سے {rs(F['got'])} روپے وصول ہوئے"))
    who = {w for w, _, _ in P}; n = len({w for w, _, h in P if h}); q = len({w for w, _, h in P if not h} - {w for w, _, h in P if h})
    head = ('bad', f'{n} جگہ گڑبڑ ملی') if n else ('ask', f'{q} بات صدام سے پوچھنے والی ہے') if q else ('ok', 'سب ٹھیک ہے، کوئی گڑبڑ نہیں') if done else ('part', 'آج کے بل ابھی سرور پر نہیں، جانچ ادھوری ہے')
    return head, P, L, [x for x in dict.fromkeys(F['names']) if x not in who]


def clean(s):
    """«23=ijaz king» → ('Ijaz King', '23')"""
    m = re.match(r'\s*(\d+)\s*=*\s*(.+)', s)
    return (m[2] if m else s).strip().title(), m[1] if m else ''


def clock(t):
    h = t.hour
    return ('صبح' if h < 12 else 'دن' if h < 16 else 'شام' if h < 19 else 'رات'), f'{h % 12 or 12}:{t.minute:02d}'


def picture(path, day, S, F):
    """مالک کا دیا ہوا ڈیزائن (28 دسمبر 2026)، فون جتنا ایک صفحہ (Playwright)؛ فائل کبھی ریپو میں نہیں"""
    import html, subprocess, tempfile
    (kind, head), P, L, _ = S
    root = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
    if os.path.realpath(path).startswith(root + os.sep): sys.exit('تصویر ریپو کے اندر نہیں رکھنی')
    E = lambda s: re.sub(r'([A-Za-z][A-Za-z .]*[A-Za-z]|[\d,.]*\d)', r'<b dir="ltr">\1</b>', html.escape(str(s)))
    ic = lambda k: '<svg class="i" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="' + {'g': '#0a9d1c', 'r': '#e30613', 'a': '#ea7a0c', 'n': '#94a3b8'}[k] + '"/>' + {
        'g': '<path d="M11 21l6 6 12-13"/>', 'r': '<path d="M13 13l14 14M27 13L13 27"/>', 'a': '<path d="M20 10v13M20 29v1"/>', 'n': '<path d="M12 20h16"/>'}[k] + '</svg>'
    bad, ask = {w for w, _, h in P if h}, {w for w, _, h in P if not h}
    warn = '<svg class="w" viewBox="0 0 40 36"><path d="M20 3L38 33H2z"/><path d="M20 13v10M20 28v1"/></svg>' if kind in ('bad', 'ask') else ''
    h = f"""<!DOCTYPE html><html lang="ur" dir="rtl"><meta charset="utf-8"><style>
@font-face{{font-family:N;src:url('file://{root}/fonts/JameelNooriNastaleeqKasheeda.woff2')}}
*{{box-sizing:border-box}}body{{margin:0;width:540px;background:#fff;color:#101828;font:24px/1.9 N,serif;position:relative;padding:20px 9px 96px;overflow-x:hidden}}
b{{font:700 .84em Arial,sans-serif;margin:0 5px}}svg{{fill:none;stroke:#fff;stroke-width:4;stroke-linecap:round;stroke-linejoin:round}}
.d{{position:absolute;stroke:none;z-index:-1}}h1{{font-size:35px;margin:0;text-align:center;font-weight:400;line-height:1.75;color:#065f13}}
.dt{{display:flex;align-items:center;gap:14px;font:700 27px Arial;margin:2px 14px 12px}}.dt:before,.dt:after{{content:"";flex:1;height:2px;background:#0a9d1c}}
.t{{background:linear-gradient(#0a9d1c,#057a12);color:#fff;border-radius:15px;text-align:center;font-size:32px;line-height:1.75;margin-bottom:10px;padding:7px 12px 4px;position:relative}}
.t.bad{{background:linear-gradient(#f3111f,#cf0010)}}.t.ask{{background:linear-gradient(#f08a1c,#d96a05)}}.t.part{{background:#64748b}}.w{{position:absolute;right:16px;top:15px;width:40px;stroke-width:3}}
.p,.l{{border:2px solid #86d98f;border-radius:14px;margin-bottom:8px;background:#fff}}
.p{{border:3px solid #e30613;background:#fdeaea;padding:9px 16px 8px;line-height:1.8}}.p.a{{border-color:#ea7a0c;background:#fff4e6}}.p u{{display:block;text-decoration:none;font:700 23px Arial;color:#e30613}}.p.a u{{color:#c2570a}}
.l{{display:flex;gap:11px;align-items:center;padding:4px 9px 3px;line-height:1.7}}.l.r{{border-color:#e30613;background:#fdeaea}}.i{{flex:none;width:34px;height:34px;display:block}}
.h{{background:linear-gradient(#0a9d1c,#057a12);color:#fff;border-radius:14px;text-align:center;font-size:27px;line-height:1.7;padding:5px 8px 4px;margin:12px 0 8px}}
.tb{{display:flex;gap:6px;align-items:flex-start}}table{{flex:1 1 0;min-width:0;width:0;table-layout:fixed;border-collapse:separate;border-spacing:0;border:2px solid #86d98f;border-radius:12px;overflow:hidden}}
th{{background:#078a17;color:#fff;font-weight:400;font-size:16px;line-height:1.7;padding:5px 0 4px;border-left:1px solid #d1f0d4}}td{{border-top:1.5px solid #86d98f;border-left:1px solid #c9ebcd;height:44px;text-align:center;padding:2px 3px;font:700 15px/1.15 Arial}}
th:last-child,td:last-child{{border-left:0}}td .i{{width:25px;height:25px;margin:auto}}td.o{{font-size:18px}}td.c{{font-size:14px;white-space:nowrap}}td.c span{{font:14px/1 N}}
tr.xr td{{background:#fbd5d5;color:#c00010}}tr.xa td{{background:#ffe8cc;color:#a84a05}}
</style><svg class="d" style="top:0;left:0" width="540" height="120"><path d="M0 0H120Q30 14 0 104z" fill="#8edb1f"/><path d="M0 0H84Q18 10 0 70z" fill="#078a17"/><path d="M540 0H420Q510 14 540 104z" fill="#8edb1f"/><path d="M540 0H456Q522 10 540 70z" fill="#078a17"/></svg>
<svg class="d" style="bottom:0;left:0" width="540" height="96"><path d="M0 18Q130 24 270 58T540 22V96H0z" fill="#8edb1f"/><path d="M0 34Q130 38 280 70T540 36V96H0z" fill="#078a17"/></svg>
<h1>فروٹ منڈی، رات کی جانچ</h1><div class="dt"><span dir="ltr">{day.strftime('%d-%m-%Y')}</span></div><div class="t {kind}">{warn}{E(head)}</div>"""
    for w, m, hard in P[:6]:
        n, no = clean(w)
        h += f'<div class="p{"" if hard else " a"}"><u><bdi dir="auto">{html.escape(n)}{f" ({no})" if no else ""}</bdi></u>{E(m)}</div>'
    if len(P) > 6: h += f'<div class="p">اور {E(len(P) - 6)} باتیں ہیلپ ڈیسک کے ٹکٹ میں</div>'
    for v, s in L: h += f'<div class="l{" r" if v is False else ""}">{ic("g" if v else "r" if v is False else "n")}<div>{E(s)}</div></div>'
    B = F['bills']
    if B:
        def row(i, w, t):
            k = 'r' if w in bad else 'a' if w in ask else 'g'; d, c = clock(t)
            return f'<tr class="x{k}"><td class="o">{i}</td><td class="k">{ic(k)}</td><td><bdi dir="auto">{html.escape(clean(w)[0])}</bdi></td><td class="c"><bdi>{c}</bdi> <span>{d}</span></td></tr>'
        R = [row(i, w, t) for i, (w, t) in enumerate(B, 1)]; half = (len(R) + 1) // 2
        tab = lambda x: '<table><tr><th style="width:36px">نمبر</th><th style="width:34px">ٹک</th><th>نام</th><th style="width:70px">وقت</th></tr>' + ''.join(x) + '</table>'
        h += f'<div class="h">{E(len(B))} گاہکوں کے بل کی فہرست</div><div class="tb">' + tab(R[:half]) + (tab(R[half:]) if R[half:] else '') + '</div>'
    with tempfile.TemporaryDirectory() as td:
        f = os.path.join(td, 'r.html'); open(f, 'w', encoding='utf-8').write(h)
        js = "const{chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:540,height:600},deviceScaleFactor:2});await p.goto('file://'+process.argv[1]);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:process.argv[2],type:'jpeg',quality:85,fullPage:true});await b.close()})().catch(e=>{console.error(e.message);process.exit(1)})"
        r = subprocess.run(['node', '-e', js, f, os.path.abspath(path)], capture_output=True, text=True, timeout=120)
        if r.returncode: print('⚠️ تصویر نہیں بنی: ' + r.stderr[:200], file=sys.stderr)


def main():
    a = argparse.ArgumentParser(); a.add_argument('--day'); a.add_argument('--from', dest='src'); a.add_argument('--png'); a.add_argument('--detail', action='store_true'); a = a.parse_args()
    now = datetime.datetime.now(b.PKT)
    day = datetime.date.fromisoformat(a.day) if a.day else (now - datetime.timedelta(hours=5)).date()   # رات 5 بجے تک پچھلا دن
    if a.src:
        rd = lambda n: json.load(open(os.path.join(a.src, n + '.json'), encoding='utf-8')) if os.path.exists(os.path.join(a.src, n + '.json')) else None
        D = {'rec': rd('rec'), 'balLive': rd('balLive'), 'stockLive': rd('stockLive'), 'balLog': rd('balLog') or []}
    else: D = fetch(day)
    bad, look, note, cnt, ph, links, F = check(D, day)
    done = cnt['بل'] > 0 and any(pkt(e['t']).date() == day for e in D['rec'])
    S = simple(bad, look, F, day, done)
    if a.png: picture(a.png, day, S, F)
    if not a.detail:
        (kind, head), prob, lines, good = S
        print(f"🌙 فروٹ منڈی، رات کی جانچ {day.strftime('%d/%m/%Y')}")
        print({'ok': '✅', 'bad': '🔴', 'ask': '🟠', 'part': '⚪'}[kind], head)
        for w, m, hard in prob: print('🔴' if hard else '🟠', f'{w}: {m}')
        for v, s in lines: print('✅' if v else '🔴' if v is False else '⚪', s)
        if good: print(f'✅ باقی {len(good)} گاہکوں کا بل، بکنگ اور بقایا ٹھیک' if prob else f'✅ سب {len(good)} گاہکوں کا بل، بکنگ اور بقایا ٹھیک')
        print('RESULT=' + ('bad' if bad or look else 'ok' if done else 'part')); sys.exit(1 if bad or look else 0)
    P = [f"🌙 فروٹ منڈی — رات کی جانچ، {day.strftime('%d/%m/%Y')} (جانچ کا وقت {hm(now.timestamp() * 1000)})", '']
    P.append('🔴 گڑبڑ ملی: ' + str(len(bad)) if bad else '🟠 پکی گڑبڑ نہیں، مگر کچھ باتیں پوچھنے والی ہیں' if look else '✅ کوئی گڑبڑ نہیں ملی' if done else '⚪ جو ریکارڈ ملا اس میں گڑبڑ نہیں، مگر دن کا ریکارڈ ادھورا ہے')
    if bad: P += ['', '🔴 گڑبڑ:'] + [f'{i}. {x}' for i, x in enumerate(bad, 1)]
    if look: P += ['', '🟠 صدام بھائی سے پوچھنے والی:'] + [f'{i}. {x}' for i, x in enumerate(look, 1)]
    P += ['', '📋 کیا چیک ہوا:'] + [f'• {k}: {v}' for k, v in cnt.items()] + [f'• پچھلے بل سے ملائے گئے کھاتے: {links}']
    P += ['', '📱 فون (آخری بار سرور پر):'] + [f'• {u or "—"} ({d}): {hm(t)}' for d, (t, u) in ph.items()]
    if note: P += ['', 'ℹ️ ' + '\nℹ️ '.join(note)]
    print('\n'.join(P)); print('RESULT=' + ('bad' if bad or look else 'ok'))
    sys.exit(1 if bad or look else 0)


if __name__ == '__main__':
    try: main()
    except SystemExit as e:
        if isinstance(e.code, str): print('❌ جانچ نہیں چل سکی: ' + e.code + '\nRESULT=fail'); sys.exit(2)
        raise
    except Exception as e: print(f'❌ جانچ نہیں چل سکی: {type(e).__name__} {e}\nRESULT=fail'); sys.exit(2)
