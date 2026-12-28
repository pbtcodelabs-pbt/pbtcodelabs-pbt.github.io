#!/usr/bin/env python3
"""🌙 فروٹ منڈی — رات کی خودکار جانچ (مالک کا حکم، 28 دسمبر 2026)

  python3 help/tools/fmnight.py --png report.jpg              # مالک کے لیے: سادہ متن + ایک صفحے کی تصویر
  python3 help/tools/fmnight.py --detail                      # Claude کے لیے: پوری تفصیل
  (ساتھ --day 2026-12-27 یا --from <bbox کا فولڈر>)

🟥 مالک کا حکم: رپورٹ ایک صفحہ، سادہ لائنیں؛ مسئلے والا گاہک لال بارڈر میں سب سے اوپر؛ تصویر کا ڈیزائن مالک کا دیا ہوا ہے (28 دسمبر 2026، سبز صفحہ 1055×1491: خلاصہ، گاہکوں کا جدول، بیوپاریوں کا جدول، مالی / سٹاک خلاصہ، نوٹ)؛ «گاڑی» نہیں، «گاہک / بیوپاری»۔ فون کے نشان، سبزیوں کی فہرست کبھی نہیں۔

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
    return {'rec': sorted(rec.values(), key=lambda e: e.get('t', 0)), 'balLive': full('balLive'), 'stockLive': full('stockLive'), 'balLog': log, 'finance': full('finance'), 'products': prods(doc('products')), 'bad': len(bad)}


def prods(f):
    """مال کی فہرست (چالان پر بیوپاری کا نام صرف یہیں پکا ہوتا ہے)؛ نہ پڑھی جائے تو None"""
    try: return b.czjson(b.dec(f['json']))
    except Exception: return None


def woke(R, e):
    """3 گھنٹے سے زیادہ بند فون کھلنے کے پہلے 10 منٹ: اس کے پاس ابھی پرانا سٹاک ہوتا ہے"""
    T = sorted(x['t'] for x in R if x['d'] == e['d'] and x['t'] <= e['t']); i = len(T) - 1
    while i > 0 and T[i] - T[i - 1] < 180 * MIN: i -= 1
    return i > 0 and e['t'] - T[i] <= 10 * MIN


def check(D, day):
    R, live, stk = D['rec'], D.get('balLive') or {}, D.get('stockLive') or {}
    d, pd = day.isoformat(), (day - datetime.timedelta(days=1)).isoformat()
    bad, look, note, cnt, off = [], [], [], {}, []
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
            if not x['_ed']: off.append(abs(calc - num(x['new_balance'])))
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
            if c > 0: off.append(c); bad.append(f"{who(x)}: ایک ہی دن کے دوسرے بل پر بھی کل کا بقایا {rs(c)} چڑھا ہے (دوہرا)")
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
        if abs(c - exp) > 1.01: off.append(abs(c - exp)); bad.append(f"{who(x)}: بل پر کل کا بقایا {rs(c)} لکھا گیا، صحیح {rs(exp)} ہے۔ {rs(abs(c - exp))} {'زیادہ' if c > exp else 'کم'} لکھا ہے")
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
    byid, bk, full_bk, ords = {x['invoice_id']: x for x in tb}, 0, 0, []   # ords: تصویر کی بکنگ والی فہرست (وقت، گاہک، نگ، بل میں گئے)
    for o, f in orders.items():
        x = byid.get(f.get('fulfilledInvoiceId'))
        if x:
            bk += 1; have = qty(x.get('it')); less = [(k, v, have.get(k, 0)) for k, v in qty(f.get('it')).items() if have.get(k, 0) < v - 0.01]
            if less: look.append(f"{who(x)}: بکنگ پوری نہیں ملی، {len(less)} چیزیں کم ہیں (" + '، '.join(f'{k} {rs(v)} کی جگہ {rs(h)}' for k, v, h in less[:2]) + (' وغیرہ' if len(less) > 2 else '') + ')')
            else: full_bk += 1
            ords.append((f.get('createdAt') or '', who(x), sum(qty(f.get('it')).values()), sum(have.get(k, 0) for k in qty(f.get('it')))))
        elif o not in gone and f.get('status') == 'pending' and not f.get('isDraft') and not f.get('bookingClearedAt') and f.get('createdAt') and pkt(iso(f['createdAt'])).date() == day:
            bk += 1; ords.append((f['createdAt'], f.get('customerName') or '—', sum(qty(f.get('it')).values()), None))
            if tb: look.append(f"{f.get('customerName') or '—'}: بکنگ لکھی ہے مگر بل نہیں بنا")   # دن میں ابھی کوئی بل ہی نہ بنا ہو تو گڑبڑ نہیں
    cnt['بکنگ'] = bk; cnt['بکنگ پوری ملی'] = full_bk

    # 3) دوہرا اندراج
    for a, y in [(a, y) for i, a in enumerate(tb) for y in tb[i + 1:]]:
        if a['customer_id'] == y['customer_id'] and a.get('it') == y.get('it') and a['grand_total'] == y['grand_total']: off.append(num(a['grand_total'])); bad.append(f"{who(a)}: ہو بہو ایک ہی بل دو بار ({rs(a['grand_total'])})")
    g = collections.Counter((p.get('party_id'), num(p['amount']), who(p)) for p in tp)
    look += [f"{k[2]}: وصولی {rs(k[1])} ایک دن میں {v} بار لکھی ہے" for k, v in g.items() if v > 1]
    out = collections.Counter((p.get('party_id'), num(p['amount']), who(p)) for p in pays.values() if p not in cin and day_of(p) == d)
    look += [f"بیوپاری {k[2]}: ادائیگی {rs(k[1])} ایک دن میں {v} بار لکھی ہے" for k, v in out.items() if v > 1]
    cnt['وصولیاں'] = len(tp); cnt['بیوپاری کو ادائیگیاں'] = sum(out.values())

    # 3ب) بیوپاری: آج جس مال کا ریٹ لگا (چالان) = کھاتے میں چڑھی رقم؟
    ch, sup = {}, {}
    for e in R:
        f = e.get('f') or {}
        if e['k'] == 'ch' and f.get('supplierId') and f.get('accounted'): ch[e['o'], f.get('chalanNo')] = f
    # ریٹ لگنے کے بعد بیوپاری کا نام بلیک باکس کی لائن میں نہیں آتا، اس لیے سرور کی مال والی فہرست سے
    real = {(f"v{v.get('variant_id')}", c.get('chalanNo')): c for p in D.get('products') or [] for v in p.get('variants') or [] for c in v.get('chalans') or [] if c.get('chalanNo')}
    if not real: look.append('نقد خریداری: مال کی فہرست سرور سے نہیں پڑھی گئی، بیوپاریوں اور نقد خریداری کی جانچ ادھوری ہے')
    ch.update({k: c for k, c in real.items() if c.get('supplierId') and c.get('accounted')})
    for k in [k for k in ch if k in real and not real[k].get('supplierId')]: ch.pop(k)
    blank = lambda n: {'n': n, 'goods': 0, 'paid': 0, 'led': 0, 'user': False, 'bal': None, 'wal': 0, 't': 0}
    for f in ch.values():
        ts = f.get('rateTs'); ts = iso(ts) if isinstance(ts, str) else num(ts)
        if ts and pkt(ts).date() == day:
            z = sup.setdefault(f"s{f['supplierId']}", blank(f.get('supplierName'))); z['goods'] += num(f.get('bookedAmount')); z['t'] = max(z['t'], ts)
    for p in pays.values():
        if p.get('party_type') == 'supplier' and day_of(p) == d:
            z = sup.setdefault(f"s{p.get('party_id')}", blank(who(p))); z['paid'] += num(p['amount']) * (-1 if p.get('direction') == 'in' else 1); z['t'] = max(z['t'], p['_t'])
    for e in R:
        if e['k'] != 'sp' or pkt(e['t']).date() > day: continue
        mb, mw = (re.search(w + r' Rs (-?[\d.]+) → (-?[\d.]+)', e['x']) for w in ('بقایا', 'والٹ'))
        z = sup.get(e['o'])
        if not z: continue
        if mb: z['bal'] = float(mb[2])
        if mw: z['wal'] = float(mw[2]); z['bal'] = z['bal'] or 0
        if pkt(e['t']).date() == day and e.get('sk') != 'sync':
            z['user'] = True; z['led'] += (float(mb[2]) - float(mb[1]) if mb else 0) - (float(mw[2]) - float(mw[1]) if mw else 0)
    for z in sup.values():
        if z['user'] and abs(z['led'] - z['goods'] + z['paid']) > 1.01: z['ask'] = True; look.append(f"بیوپاری {z['n']}: مال {rs(z['goods'])} کا اور ادائیگی {rs(z['paid'])} ہے، مگر کھاتے میں {rs(z['led'])} کا فرق پڑا")
    cnt['بیوپاری (آج کا مال / ادائیگی)'] = len(sup)

    # 3ج) نقد خریداری: اپنا جوڑ، اور آیا ہوا ہر مال یا بیوپاری کے نام یا نقد خریداری میں (چیز وار مقدار)
    info, cp, arr, rcv = [], {}, {}, {}
    for e in R:
        f = e.get('f') or {}
        if e['k'] == 'cp' and f.get('id'): cp.pop(f['id'], None) if '🗑️' in e['x'] else cp.__setitem__(f['id'], f)
        if e['k'] == 'ch' and f.get('chalanNo'):
            if '🗑️' in e['x']: arr.pop((e['o'], f['chalanNo']), None)
            else: arr[e['o'], f['chalanNo']] = dict(arr.get((e['o'], f['chalanNo']), {}), **f, _n=e.get('n'))
        if e['k'] == 'rc' and f.get('id'): rcv[f['id']] = dict(f, _del='🗑️' in e['x'], _t=e['t'])
    for k, c in real.items():
        if k in arr: arr[k].update(c)
    cp = [c for c in cp.values() if c.get('date') == d]; buy = sum(num(c.get('total')) for c in cp)
    for c in cp:
        calc = sum(num(i[1]) * num(i[2]) for i in c.get('it') or [])
        if abs(calc - num(c.get('total'))) > 1.01: off.append(abs(calc - num(c['total']))); bad.append(f"نقد خریداری: {rs(c['total'])} لکھی ہے، چیزوں کا جوڑ {rs(calc)} بنتا ہے")
    if tb:   # رات کو ہی: دن میں ریٹ ابھی لگنے ہوتے ہیں
        came, got_ = collections.Counter(), collections.Counter()
        for x in arr.values():
            if x.get('ts') and not x.get('supplierId') and x.get('source') not in ('واپسی', 'پرانا سٹاک') and pkt(num(x['ts'])).date() == day: came[x['_n']] += num(x.get('origQty'))
        for c in cp:
            for i in c.get('it') or []: got_[i[0]] += num(i[1])
        diff = [(k, came[k], got_[k]) for k in came | got_ if abs(came[k] - got_[k]) > 0.01]
        if diff and real: look.append(f"نقد خریداری: {len(diff)} چیزوں کا آیا ہوا مال اور لکھی خریداری برابر نہیں (" + '، '.join(f'{k}: آیا {rs(v)}، لکھا {rs(h)}' for k, v, h in diff[:2]) + (' وغیرہ' if len(diff) > 2 else '') + ')')
        zero = [i[0] for c in cp for i in c.get('it') or [] if num(i[2]) <= 0]
        if zero: look.append(f"نقد خریداری: {len(zero)} چیزوں کا ریٹ صفر ہے ({'، '.join(zero[:3])})")
    # 3د) خرچے
    fin = D.get('finance') or {}
    try: allexp = [x for x in json.loads(fin.get('expensesJson') or '[]') if isinstance(x, dict)]
    except ValueError: allexp = []; note.append('خرچوں کا ریکارڈ پڑھا نہیں گیا')
    exps = [x for x in allexp if x.get('date') == d]; exp = sum(num(x.get('amount')) for x in exps)
    for (n_, a_), v in collections.Counter((str(x.get('name') or 'دیگر').strip(), num(x.get('amount'))) for x in exps).items():
        if v > 1: look.append(f"خرچہ {n_}: {rs(a_)} ایک دن میں {v} بار لکھا ہے")
        if a_ <= 0: bad.append(f"خرچہ {n_}: رقم {rs(a_)} لکھی ہے")
    # خرچہ کس نے بدلا / مٹایا (بلیک باکس `ex`، اسی فون کی اصل لائن؛ دوسرے فون پر پہنچنے والی نقل نہیں)
    exlog, exnew, exgone = [], {}, set()
    for e in R:
        if e['k'] != 'ex' or e.get('sk') == 'sync' or pkt(e['t']).date() != day: continue
        nm, by, amt = e.get('n') or 'خرچہ', (e.get('u') or '—').split(' Hussain')[0], re.findall(r'-?\d+(?:\.\d+)?', e['x'].split('—')[0])
        if '🗑️' in e['x']: exgone.add(e['o']); exlog.append(f"خرچہ {nm} {rs(num(amt[-1]))} مٹایا ({by})")
        elif '✏️' in e['x'] and len(amt) > 1: exlog.append(f"خرچہ {nm} {rs(num(amt[0]))} سے {rs(num(amt[1]))} کیا ({by})")
        elif '🆕' in e['x'] and amt: exnew[e['o']] = (nm, num(amt[0]), by)
    where = {'e' + str(x.get('id')): x.get('date') for x in allexp}
    for o, (nm, a_, by) in exnew.items():
        if o in exgone or where.get(o) == d: continue
        if where.get(o): exlog.append(f"خرچہ {nm} {rs(a_)} دوسری تاریخ پر لکھا ({by})")
        else: look.append(f"خرچہ {nm}: {rs(a_)} لکھا گیا مگر سرور پر نہیں ملا")
    # 3ہ) وصولی کے حصے (نقد + جاز کیش …)، وصولی والے کی لکھی رقم کھاتے میں پہنچی؟
    cday = lambda p: p.get('cash_day') or day_of(p)
    cpart = lambda p: num(p['cash_amount'] if p.get('cash_amount') is not None else p['amount'])
    for p in tp:
        parts = [num(m.replace(',', '')) for m in re.findall(r'[\d,]*\d(?:\.\d+)?', str(p.get('method') or ''))]
        if parts and abs(sum(parts) - num(p['amount'])) > 1.01: off.append(abs(sum(parts) - num(p['amount']))); bad.append(f"{who(p)}: وصولی {rs(p['amount'])} لکھی ہے، اس کے حصوں کا جوڑ {rs(sum(parts))} بنتا ہے")
        elif cpart(p) - num(p['amount']) > 1.01: bad.append(f"{who(p)}: وصولی {rs(p['amount'])} ہے مگر نقد حصہ {rs(cpart(p))} لکھا ہے")
    today_rc = [x for x in rcv.values() if x.get('bizDate') == d]
    for x in today_rc:
        nm = x.get('customerName') or '—'; mine_ = [p for p in tp if p.get('party_id') == x.get('customer_id')]
        if x['_del']:
            new_ = [y for y in today_rc if not y['_del'] and y.get('customer_id') == x.get('customer_id')]
            if new_: info.append(f"{clean(nm)[0]}: وصولی {rs(x['amount'])} لکھ کر مٹائی، پھر {rs(new_[-1]['amount'])} لکھی گئی")
            elif not any(abs(num(p['amount']) - num(x['amount'])) < 1.01 for p in mine_): look.append(f"{nm}: وصولی {rs(x['amount'])} لکھ کر مٹا دی گئی، دوبارہ نہیں لکھی")
        elif tb and not any(abs(num(p['amount']) - num(x['amount'])) < 1.01 for p in mine_): look.append(f"{nm}: وصولی {rs(x['amount'])} لکھی گئی مگر کھاتے میں نہیں چڑھی")
    # 3و) آج کا نقد: آیا − گیا (پرانے انداز کی فرضی وصولی نقد نہیں)
    moved = [p for p in pays.values() if cday(p) == d]
    billcash = sum(max(0, cash(x) - (num(x.get('discount')) if CARRY.search(str(x.get('discount_type') or '')) else 0)) for x in tb)
    billcash += sum(cash(x) or num(x.get('paid_now')) for x in bills.values() if x.get('customer_id') is None and x.get('status') != 'voided' and not x.get('deleted') and day_of(x) == d)
    cin_ = sum(cpart(p) for p in moved if p.get('direction') != 'out') + billcash
    other = sum(num(p['amount']) - cpart(p) for p in moved if p.get('direction') != 'out')
    cout = sum(cpart(p) for p in moved if p.get('direction') == 'out')
    try: opening = num((json.loads(fin.get('openingCashJson') or '{}').get(d) or {}).get('amt'))
    except (ValueError, AttributeError): opening = 0
    # 3ز) بنے ہوئے بل میں تبدیلی / کینسل
    ev = [e for e in R if e['k'] == 'bl' and e.get('sk') != 'sync' and pkt(e['t']).date() == day]
    ed = {(e.get('f') or {}).get('invoice_id'): who(e['f']) for e in ev if e.get('f') and '✏️' in e['x'] and e['f'].get('status') != 'voided'}
    vo = {(e.get('f') or {}).get('invoice_id'): who(e['f']) for e in ev if e.get('f') and (e['f'].get('status') == 'voided' or '🗑️' in e['x'])}
    for w_, t_ in ((vo, 'کینسل ہوا'), (ed, 'بننے کے بعد بدلا گیا')): info += [f"{clean(x)[0]}: بل {t_}" for x in w_.values()]
    cnt.update({'نقد خریداری': rs(buy), 'خرچے': rs(exp), 'آج کا نقد آیا': rs(cin_), 'بیوپاری وغیرہ کو نقد': rs(cout)})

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
    okday = {(m[1], e['d']) for e in R if e['k'] == 'dy' and '✅' in e['x'] for m in [re.search(r'دن (\d{8})', e['x'])] if m}
    def old(e):   # دیر بعد کھلے فون کا پرانا سٹاک: جھوٹا تبھی جب سرور کا سٹاک / دوسرا فون بھی درست بتائے
        if e['k'] not in ('al', 'dy') or not woke(R, e): return False
        if e['k'] == 'al': return e.get('o') in tot and e['o'] in chal and abs(sum(chal[e['o']]) - tot[e['o']]) < 0.01 and tot[e['o']] > -0.01
        m = re.search(r'دن (\d{8})', e['x']); return bool(m) and any(x == m[1] and p != e['d'] for x, p in okday)
    for e in today:
        if (e.get('w') or e['k'] == 'al') and not e.get('ok') and old(e): note.append(f"فون {e['d']} دیر بعد کھلا تو کچھ دیر پرانا سٹاک دکھایا؛ سرور پر درست ہے ({hm(e['t'])})")
        elif e.get('w') and not e.get('ok'): bad.append(f"سٹاک بغیر وجہ بدلا: {e.get('n')} — {e['x'][:90]}")
        elif e['k'] == 'al': bad.append(f"ایپ کا الارم: {e.get('n', '')} {e['x'][:110]}")
    cnt['سٹاک کی چیزیں'] = len(tot); cnt['سٹاک کی حرکتیں'] = sum(1 for e in today if e['k'] == 'st')

    chn = [e for e in today if e['k'] == 'ch' and e.get('sk') != 'sync' and 'نیا چالان' in e['x'] and e.get('n') != 'منشی']   # «منشی» مزدوری ہے، مال نہیں
    sold = sum(num(i[1]) for x in tb for i in x.get('it') or [] if i[0] != 'منشی')
    left = {}
    for e in R:
        if e['k'] == 'st' and pkt(e['t']).date() <= day and e.get('a') is not None: left[e['o']] = num(e['a'])
    if tot and day >= datetime.datetime.now(b.PKT).date(): left = tot   # آج کی جانچ: سرور کا پورا سٹاک
    left = {k: v for k, v in left.items() if vn.get(k) != 'منشی'}   # مزدوری، مال نہیں
    net = lambda x: num(x['grand_total']) - (num(x.get('discount')) if CARRY.search(str(x.get('discount_type') or '')) else 0)
    F = {'names': [who(x) for x in tb], 'bills': [(who(x), pkt(iso(x['created_at'])), net(x)) for x in tb], 'sup': sorted(sup.values(), key=lambda z: z['t']), 'off': sum(off), 'buy': buy, 'buyn': len({i[0] for c in cp for i in c.get('it') or [] if i[0] != 'منشی'}), 'exp': exp, 'expn': len(exps), 'cin': cin_, 'other': other, 'cout': cout, 'open': opening, 'info': info, 'exlog': exlog, 'left': sum(left.values()), 'stock_by': '، '.join(dict.fromkeys(e['u'] for e in chn if e.get('u'))), 'stock_items': len({e['o'] for e in chn}),
         'stock_in': sum(num((e.get('f') or {}).get('origQty') or (e.get('f') or {}).get('qty')) for e in chn), 'sold': sold, 'bk': bk, 'full': full_bk,
         'sale': sum(net(x) for x in tb),
         'got': sum(num(p['amount']) for p in tp), 'gotn': len(tp),
         'ords': sorted(ords, key=lambda o: o[0]), 'pays': [(who(p), pkt(iso(p['created_at'])) if p.get('created_at') else None, num(p['amount'])) for p in sorted(tp, key=lambda p: p.get('created_at') or '')]}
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
    stk = has(lambda w, m: w.startswith('سٹاک')); bk = has(lambda w, m: 'بکنگ' in m); sp = has(lambda w, m: w.startswith('بیوپاری')); money = has(lambda w, m: not w.startswith(('سٹاک', 'بیوپاری', 'نقد خریداری', 'خرچہ')) and 'بکنگ' not in m)
    bn = len({w for w, m, _ in P if w in F['names'] and 'بکنگ' not in m})
    L = []
    if F['stock_items']: L.append((not stk, f"{F['stock_by']} نے {F['stock_items']} چیزوں کا سٹاک چڑھایا: کل {rs(F['stock_in'])} نگ، {rs(F['sold'])} تقسیم ہوئے، {rs(F['left'])} باقی"))
    else: L.append((None, 'آج کا نیا سٹاک ریکارڈ میں نہیں'))
    L.append((None if not F['bk'] or not F['names'] else not bk, f"{F['bk']} گاہکوں کی بکنگ ہوئی، {F['full']} کو پوری ملی"))
    L.append((None if not F['names'] else not money, f"{len(F['names'])} گاہکوں کے بل بنے، کل {rs(round(F['sale']))} روپے" + (f'، {bn} میں گڑبڑ' if bn else '')))
    L.append((None if not F['gotn'] else not has(lambda w, m: 'وصولی' in m), f"{F['gotn']} گاہکوں سے {rs(F['got'])} روپے وصول ہوئے"))
    if F['sup']:
        g, pd = sum(z['goods'] for z in F['sup']), sum(z['paid'] for z in F['sup'])
        L.append((not sp, f"{len(F['sup'])} بیوپاریوں کا {rs(g)} روپے کا مال لکھا گیا" + (f"، {rs(pd)} روپے ادا ہوئے" if pd else '')))
    L.append((None if not F['buy'] else not has(lambda w, m: w == 'نقد خریداری'), f"{F['buyn']} چیزیں نقد خریدیں، کل {rs(F['buy'])} روپے" if F['buy'] else 'آج کی نقد خریداری نہیں لکھی گئی'))
    L.append((None if not F['expn'] else not has(lambda w, m: w.startswith('خرچہ')), f"{F['expn']} خرچے لکھے گئے، کل {rs(F['exp'])} روپے" if F['expn'] else 'آج کوئی خرچہ نہیں لکھا گیا'))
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


DAYS = ['سوموار', 'منگل', 'بدھ', 'جمعرات', 'جمعہ', 'ہفتہ', 'اتوار']   # تاریخ کے ساتھ دن کا نام (مالک کا حکم، 28 دسمبر 2026؛ کیلنڈر کا نشان نہیں)
NOEXP = '<em>خرچہ نہیں لکھا جا رہا۔ صدام بھائی، آپ خرچہ مکمل لکھا کریں تاکہ آپ کا گلے کا حساب کتاب ٹھیک رہے</em>'

def picture(path, day, S, F):
    """ایپ کی «تازہ ترین رپورٹ» والا ہی ڈیزائن اور ترتیب (FM#674، مالک کا حکم 28 دسمبر 2026): سٹاک، بکنگ، بل، وصولی، بیوپاری، کیش، پھر خلاصے۔
    شکل fmnight.css اور fmnight-art.html میں؛ گاہک بڑھیں تو صفحہ لمبا، کچھ کٹتا نہیں۔ تصویر 1MB سے کم رہتی ہے (hd.py pic کی حد)۔ فائل کبھی ریپو میں نہیں"""
    import html, subprocess, tempfile
    kind, P = S[0][0], S[1]
    here = os.path.dirname(os.path.abspath(__file__)); root = os.path.realpath(os.path.join(here, '..', '..'))
    if os.path.realpath(path).startswith(root + os.sep): sys.exit('تصویر ریپو کے اندر نہیں رکھنی')
    read = lambda n: open(os.path.join(here, n), encoding='utf-8').read()
    E = lambda s: re.sub(r'([A-Za-z][A-Za-z .]*[A-Za-z]|-?[\d,.:]*\d)', r'<b dir="ltr">\1</b>', html.escape(str(s), quote=False))
    N = lambda s: f'<bdi dir="auto">{html.escape(clean(s)[0])}</bdi>'
    svg = lambda c, d: f'<svg class="{c}" viewBox="0 0 40 40">{d}</svg>'
    ic = lambda k: svg('i', '<circle cx="20" cy="20" r="19" stroke="none" fill="' + {'g': '#12861f', 'r': '#d40d16', 'a': '#ea7a0c', 'n': '#94a3b8'}[k] + '"/>' + {
        'g': '<path d="M11 21l6 6 12-13"/>', 'r': '<path d="M13 13l14 14M27 13L13 27"/>', 'a': '<path d="M20 10v13M20 29v1"/>', 'n': '<path d="M12 20h16"/>'}[k])
    clip = '<rect x="7" y="7" width="26" height="30" rx="3"/><path d="M14 4h12v7H14zM17 18h11M17 24h11M17 30h11M12 18h.1M12 24h.1M12 30h.1"/>'
    truck = '<path d="M16 8h22v20H16zM16 15H8l-6 7v6h14"/><circle cx="10" cy="30" r="4"/><circle cx="30" cy="30" r="4"/>'
    man = '<circle cx="20" cy="13" r="8"/><path d="M5 37c0-20 30-20 30 0"/>'
    box = '<path d="M20 3l16 8v18l-16 8-16-8V11zM4 11l16 8 16-8M20 19v18"/>'
    coin = '<ellipse cx="25" cy="10" rx="12" ry="5"/><path d="M13 10v8c0 6 24 6 24 0v-8M13 18v8c0 6 24 6 24 0v-8"/><ellipse cx="11" cy="27" rx="9" ry="4" fill="#12761d"/><path d="M2 27v6c0 5 18 5 18 0v-6"/>'
    B, U, O, Y = F['bills'], F['sup'], F['ords'], F['pays']
    # ہر پیغام اپنی جگہ (قطار، ڈبہ یا خلاصے کے آخر میں)؛ کوئی گم نہیں ہوتا
    at, cat = collections.defaultdict(list), collections.defaultdict(list)
    def put(p):
        w, m, _ = p
        last = lambda L, ok=lambda x: True: next((i for i in range(len(L) - 1, -1, -1) if ok(L[i])), None)
        if w.startswith('سٹاک'): return 'stock', 'stock'
        if w.startswith('نقد خریداری'): return 'buy', 'cash'
        if w.startswith('خرچہ'): return 'exp', 'cash'
        if w.startswith('بیوپاری'):
            i = last(U, lambda z: 'بیوپاری ' + str(z['n']) == w); return 'sup', 'end' if i is None else f's{i}'
        if 'بکنگ' in m:
            i = last(O, lambda o: o[1] == w and (o[3] is None) == ('بل نہیں بنا' in m) and (o[3] is None or o[3] < o[2])); return 'book', 'book' if i is None else f'o{i}'
        if m.startswith('وصولی'):
            i = last(Y, lambda y: y[0] == w); return 'pay', 'pay' if i is None else f'p{i}'
        n = [i for i, x in enumerate(B) if x[0] == w]
        if n: return 'bill', f"b{n[-1 if 'دوسرے بل' in m or 'دو بار' in m else 0]}"
        return 'end', 'end'
    for p in P: c, k = put(p); cat[c].append(p); at[k].append(p)
    lv = lambda L: '' if not L else 'r' if any(h for _, _, h in L) else 'a'
    def pms(k, who=True):
        o = ''
        for w, m, h in at.get(k, []):
            n, no = clean(w); o += f'<div class="pm{"" if h else " a"}">' + (f'<u><bdi dir="auto">{html.escape(n)}{f" ({no})" if no else ""}</bdi></u>' if who else '') + E(m) + '</div>'
        return o
    under = lambda k, n: f'<tr class="pr"><td colspan="{n}">{pms(k, False)}</td></tr>' if at.get(k) else ''
    nb = sum(1 for x in P if x[2]); na = len(P) - nb; ask = '1 بات صدام سے پوچھنے والی ہے' if na == 1 else f'{na} باتیں صدام سے پوچھنے والی ہیں'
    if nb: kind, head = 'bad', ('رپورٹ میں 1 خرابی ملی ہے' if nb == 1 else f'رپورٹ میں {nb} خرابیاں ملی ہیں') + (f'، {ask}' if na else '')
    elif na: kind, head = 'ask', ask
    elif kind == 'ok': head = 'رپورٹ بالکل ٹھیک ہے'
    else: head = S[0][1]
    # جدول اور ڈبے
    def two(rows, cols, heads):
        half = max(1, (len(rows) + 1) // 2)
        t = lambda x: '<table><colgroup>' + ''.join(f'<col style="width:{c}">' for c in cols) + '</colgroup><tr>' + ''.join(f'<th>{h}</th>' for h in heads) + '</tr>' + ''.join(x) + '</table>'
        return f'<div class="two{" sp" if len(cols) == 6 else ""}">' + t(rows[:half]) + (t(rows[half:]) if rows[half:] else '') + '</div>'
    def row(key, i, name, *cells, ok='g'):
        k = lv(at.get(key)) or ok
        return f'<tr class="x{k}"><td>{i + 1}</td><td>{ic(k)}</td><td class="n">{N(name)}</td>' + ''.join(cells) + '</tr>' + under(key, len(cells) + 3)
    td = lambda v: f'<td>{v}</td>'
    def when(t):
        if not t: return td('—')
        d, c = clock(t); return f'<td class="c"><bdi>{c}</bdi> <span>{d}</span></td>'
    bar = lambda i, s: f'<div class="bar"><div>{svg("k", i)}{E(s)}</div></div>'
    wide = lambda i, t, rows, more='': f'<div class="card"><div class="ct">{svg("k", i)}<span>{E(t)}</span></div><div class="g2">' + ''.join(f'<div class="cr {c}"><span>{E(a)}</span><strong>{E(v)}</strong></div>' for a, v, c in rows) + f'</div>{more}</div>'
    one = lambda k: f'<div class="cw one">{pms(k)}</div>' if at.get(k) else ''
    five = ('58px', '50px', 'auto', '104px', '116px')
    tabs = wide(box, 'سٹاک' + (f"، {F['stock_by']} نے چڑھایا" if F['stock_by'] else ''), [('چیک کی گئی چیزیں', F['stock_items'], ''), ('کل مقدار', rs(F['stock_in']) + ' نگ', ''), ('تقسیم شدہ مقدار', rs(F['sold']) + ' نگ', ''), ('باقی مقدار', rs(F['left']) + ' نگ', 'gg')], pms('stock'))
    if O: tabs += bar(clip, f'{len(O)} گاہکوں کی بکنگ کی فہرست') + two([row(f'o{i}', i, w, td(rs(q)), td('—' if g is None else rs(g)), ok='n' if g is None else 'g') for i, (_, w, q, g) in enumerate(O)], five, ('نمبر', '', 'گاہک کا نام', 'بکنگ (نگ)', 'بل میں (نگ)'))
    elif B: tabs += bar(clip, 'آج کوئی بکنگ نہیں')
    tabs += one('book')
    if B: tabs += bar(man, f'{len(B)} گاہکوں کے بل کی فہرست') + two([row(f'b{i}', i, w, td(rs(round(a))), when(t)) for i, (w, t, a) in enumerate(B)], five, ('نمبر', '', 'گاہک کا نام', 'بل کی رقم', 'بل کا وقت'))
    if Y: tabs += bar(coin, f'{len(Y)} وصولیوں کی فہرست') + two([row(f'p{i}', i, w, td(rs(a)), when(t)) for i, (w, t, a) in enumerate(Y)], five, ('نمبر', '', 'گاہک کا نام', 'وصولی', 'وقت'))
    elif B or at.get('pay'): tabs += bar(coin, 'آج کوئی وصولی نہیں')
    tabs += one('pay')
    bal = lambda z: '—' if z['bal'] is None else f"<span>جمع</span> {rs(z['wal'])}" if z['wal'] > 0 and not z['bal'] else rs(z['bal'])
    if U: tabs += bar(truck, f'{len(U)} بیوپاریوں کی فہرست') + two([row(f's{i}', i, z['n'], td(rs(z['goods'])), td(rs(z['paid'])), td(bal(z))) for i, z in enumerate(U)], ('46px', '38px', 'auto', '88px', '76px', '92px'), ('نمبر', '', 'بیوپاری کا نام', 'مال کی رقم', 'ادا کیے', 'کل بقایا'))
    left_ = F['open'] + F['cin'] - F['buy'] - F['cout'] - F['exp']
    cells = ([('صبح کا کیش', F['open'], '')] if F['open'] else []) + [('نقد آیا', F['cin'], ''), ('نقد خریداری', F['buy'], 'm'), ('بیوپاری کو نقد', F['cout'], 'm'), ('خرچے', F['exp'], 'm' if F['expn'] or not F['names'] else 'no'), ('نقد بچا' if left_ >= 0 else 'نقد کم پڑا', abs(left_), 'gg' if left_ >= 0 else 'rr'), ('جاز کیش، بینک وغیرہ', F['other'], 'o')]
    cash_ = '<div class="cw"><div class="cash"><div class="ch">آج کا کیش</div>' + ''.join(f'<div class="cc {c}"><span>{a}</span><strong>{"− " if c == "m" and v else ""}{rs(round(v))}</strong>{NOEXP if c == "no" else ""}</div>' for a, v, c in cells) + '</div>' + pms('cash') + '</div>'
    gap = round(F['sale']) - F['got']
    money = wide(coin, 'مالی خلاصہ', [(f'آج کے بل ({len(B)} گاہک)', rs(round(F['sale'])) + ' روپے', ''), (f'آج کی وصولی ({F["gotn"]} گاہک)', rs(F['got']) + ' روپے', ''),
        ('بل وصولی سے زیادہ' if gap >= 0 else 'وصولی بل سے زیادہ', rs(abs(gap)) + ' روپے', ''), ('گڑبڑ کی رقم', rs(F['off']) + ' روپے', 'rr' if F['off'] else 'gg')])
    # چیکنگ کا خلاصہ: دو کالم × تین لائنیں
    def line(c, ok, t): v = lv(cat.get(c)); return f'<div class="l {v}">{ic(v or ("g" if ok else "n"))}<div>{E(t)}</div></div>'
    G, PD = sum(z['goods'] for z in U), sum(z['paid'] for z in U)
    summ = '<div class="two2"><div>' + line('pay', F['gotn'], f"{F['gotn']} گاہکوں سے {rs(F['got'])} روپے وصول ہوئے") \
        + line('sup', U, f'{len(U)} بیوپاریوں کا مال {rs(G)} روپے' + (f'، {rs(PD)} ادا ہوئے' if PD else '') if U else 'آج بیوپاریوں کا مال نہیں لکھا گیا') \
        + line('buy', F['buy'], f"{F['buyn']} چیزیں نقد خریدیں، کل {rs(F['buy'])} روپے" if F['buy'] else 'آج کی نقد خریداری نہیں لکھی گئی') + '</div><div>' \
        + line('stock', F['stock_items'], (f"{F['stock_by']} نے {F['stock_items']} چیزیں چڑھائیں" if F['stock_by'] else f"{F['stock_items']} چیزیں چڑھیں") + f": {rs(F['stock_in'])} نگ، {rs(F['sold'])} تقسیم، {rs(F['left'])} باقی" if F['stock_items'] else 'آج کا نیا سٹاک ریکارڈ میں نہیں') \
        + line('book', F['bk'] and B, f"{F['bk']} گاہکوں کی بکنگ ہوئی، {F['full']} کو پوری ملی") + line('bill', B, f"{len(B)} گاہکوں کے بل بنے، کل {rs(round(F['sale']))} روپے") + '</div></div>' + pms('end')
    xl = F['exlog']; tips = ['پوچھے بغیر کچھ نہیں بدلا گیا'] if P else []
    if xl: tips.append('، '.join(xl[:2]) + (f" اور خرچے کی {len(xl) - 2} مزید تبدیلیاں" if len(xl) > 2 else ''))
    tips += F['info'][:3] + ([f"اور {len(F['info']) - 3} تبدیلیاں"] if len(F['info']) > 3 else [])
    end = 'آج کے بل سرور پر نہیں پہنچے، اس لیے جانچ ادھوری ہے۔' if kind == 'part' else 'سرخ یا نارنجی جگہ دیکھ لیں، باقی سب درست ہے۔' if P else 'سب بل، بکنگ، سٹاک اور بقایا درست ہیں۔'
    mark = svg('w', '<path d="M20 4L38 36H2z"/><path d="M20 15v11M20 31v.1"/>') if P else svg('w', '<circle cx="20" cy="20" r="18" stroke="none" fill="#fff"/><path d="M12 21l6 6 11-13" stroke="#0a8216" stroke-width="4.5"/>') if kind == 'ok' else ''
    d_, c_ = clock(datetime.datetime.now(b.PKT))
    h = f"""<!DOCTYPE html><html lang="ur" dir="rtl"><meta charset="utf-8"><style>
@font-face{{font-family:N;src:url('file://{root}/fonts/JameelNooriNastaleeq.woff2')}}
body{{margin:0}}.pg{{z-index:0}}{read('fmnight.css')}</style><div class="pg">{read('fmnight-art.html')}
<header><div class="up">{E(f'سرور سے {c_} {d_} پر جانچی گئی')}</div><img src="file://{here}/fm-basket.png"><h1>صدام حسین، تازہ ترین چیکنگ رپورٹ</h1><svg class="ck" viewBox="0 0 108 108" style="stroke:#0a8216"><rect x="6" y="4" width="66" height="84" rx="8" fill="#fff"/><path d="M20 26h38M20 42h38M20 58h24"/><circle cx="76" cy="76" r="27" fill="#0a8f16" stroke="#fff"/><path d="M63 77l9 9 17-19" stroke="#fff" stroke-width="7"/></svg>
<div class="dt"><i>{DAYS[day.weekday()]}</i><span dir="ltr">{day.strftime('%d-%m-%Y')}</span></div></header>
<div class="t {kind}">{mark}<span>{E(head)}</span></div>
<div>{tabs}</div>{cash_}{money}
<div class="sum"><div class="st">{svg('k', clip)}چیکنگ کا خلاصہ</div>{summ}</div>
<footer>{'<small>' + ' • '.join(map(E, tips)) + '</small>' if tips else ''}<div class="fl">{E(end)}</div><div class="no1"><span>صفحہ {E(1)} از {E(1)}</span></div></footer></div>"""
    with tempfile.TemporaryDirectory() as tmp:
        f = os.path.join(tmp, 'r.html'); open(f, 'w', encoding='utf-8').write(h)
        js = """const{chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1055,height:1870},deviceScaleFactor:2});await p.goto('file://'+process.argv[1]);await p.evaluate(()=>document.fonts.ready);
await p.evaluate(()=>{const g=document.querySelector('.pg');for(let r=44;r>=36;r--){g.style.setProperty('--r',r+'px');if(g.offsetHeight<=1870)return}});for(const q of [80,70,60,50,40,30]){const d=await p.screenshot({type:'jpeg',quality:q,fullPage:true});require('fs').writeFileSync(process.argv[2],d);if(d.length<950000)break}await b.close()})().catch(e=>{console.error(e.message);process.exit(1)})"""
        r = subprocess.run(['node', '-e', js, f, os.path.abspath(path)], capture_output=True, text=True, timeout=120)
        if r.returncode: print('⚠️ تصویر نہیں بنی: ' + r.stderr[:200], file=sys.stderr)


def main():
    a = argparse.ArgumentParser(); a.add_argument('--day'); a.add_argument('--from', dest='src'); a.add_argument('--png'); a.add_argument('--detail', action='store_true'); a = a.parse_args()
    now = datetime.datetime.now(b.PKT)
    day = datetime.date.fromisoformat(a.day) if a.day else (now - datetime.timedelta(hours=5)).date()   # رات 5 بجے تک پچھلا دن
    if a.src:
        rd = lambda n: json.load(open(os.path.join(a.src, n + '.json'), encoding='utf-8')) if os.path.exists(os.path.join(a.src, n + '.json')) else None
        D = {'rec': rd('rec'), 'balLive': rd('balLive'), 'stockLive': rd('stockLive'), 'balLog': rd('balLog') or [], 'finance': rd('finance'), 'products': rd('products')}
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
        if F['cin'] or F['buy']: print(f"💵 آج کا کیش: آیا {rs(F['cin'])}، نقد خریداری {rs(F['buy'])}، بیوپاری کو {rs(F['cout'])}، خرچے {rs(F['exp'])}، بچا {rs(F['open'] + F['cin'] - F['buy'] - F['cout'] - F['exp'])}")
        for x in F['exlog'] + F['info']: print('ℹ️', x)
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
