#!/usr/bin/env python3
"""🌙 فروٹ منڈی — رات کی خودکار جانچ (مالک کا حکم، 28 دسمبر 2026)

  python3 help/tools/fmnight.py [--day 2026-12-27] [--from <bbox کا فولڈر>]

سرور سے پڑھتا ہے، اس لیے فون بند ہوں تب بھی چلتا ہے۔ صرف پڑھنا (help/tools/bbox.py کا call: لاگ اِن، runQuery، GET)؛ لکھنے والا کوڈ یہاں کبھی نہ جوڑیں۔
نکلتا ہے: پوری اردو رپورٹ (ہر رات، گڑبڑ ہو یا نہ ہو)۔ آخری لائن RESULT=ok / bad / fail؛ کوڈ 0 / 1 / 2۔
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
        if new(x) and x.get('carry_auto') is not None: exp, src = num(x['carry_auto']), 'ایپ کا حساب'
        elif yb: exp, src = None, 'حساب'
        else: continue
        mine = None
        if yb:
            rec = sum(num(p['amount']) for p in tp if p.get('party_id') == x['customer_id'] and p.get('created_at', '') < x['created_at']) + max(0, cash(x) - num(x.get('discount')))
            full = sum(num(y['grand_total']) + num(y.get('carry_prev')) for y in yb)
            mine = max(0, min(full - rec, num(x.get('previous_balance'))))
        if exp is None: exp = mine
        elif mine is not None and abs(exp - mine) > 1.01: look.append(f"{who(x)}: ایپ نے کل کا بقایا {rs(exp)} نکالا، رات کی جانچ میں {rs(mine)} بنتا ہے")
        if abs(c - exp) > 1.01: bad.append(f"{who(x)}: بل پر کل کا بقایا {rs(c)} لکھا گیا، {src} {rs(exp)} ہے (فرق {rs(abs(c - exp))} {'زیادہ' if c > exp else 'کم'}، ہاتھ سے بدلا گیا ہو سکتا ہے)")
        if num(x.get('carry_prev')) > 0:   # FM#662 کے بعد پرانی عادت والی فرضی وصولی
            for p in cin:
                if p.get('party_id') == x['customer_id'] and abs(num(p['amount']) - num(x['carry_prev'])) < 1.01 and p.get('created_at') and abs(iso(p['created_at']) - iso(x['created_at'])) < 30 * MIN:
                    look.append(f"{who(x)}: بل کے آس پاس بقایا جتنی ہی وصولی {rs(p['amount'])} لکھی ہے، اصل رقم ملی تھی یا نہیں؟")
    cnt['بل'] = len(tb); cnt['بل پر کل کا بقایا'] = sum(1 for x in tb if carry(x) > 0)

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

    ph = {}
    for e in R: ph[e['d']] = (e['t'], e.get('u') or ph.get(e['d'], (0, ''))[1])
    if not today: note.append('اس دن کا کوئی ریکارڈ سرور پر نہیں پہنچا')
    if not tb: note.append('اس دن کا کوئی بل ریکارڈ میں نہیں، بل والی جانچ نہیں ہو سکی')
    if D.get('bad'): note.append(f"{D['bad']} لائنیں پڑھی نہیں گئیں")
    for p in stale: note.append(f"فون {p} بعد کی تبدیلی کے بعد کھلا نہیں، اس کی برابری اگلی بار")
    return list(dict.fromkeys(bad)), list(dict.fromkeys(look)), note, cnt, ph, links


def main():
    a = argparse.ArgumentParser(); a.add_argument('--day'); a.add_argument('--from', dest='src'); a = a.parse_args()
    now = datetime.datetime.now(b.PKT)
    day = datetime.date.fromisoformat(a.day) if a.day else (now - datetime.timedelta(hours=5)).date()   # رات 5 بجے تک پچھلا دن
    if a.src:
        rd = lambda n: json.load(open(os.path.join(a.src, n + '.json'), encoding='utf-8')) if os.path.exists(os.path.join(a.src, n + '.json')) else None
        D = {'rec': rd('rec'), 'balLive': rd('balLive'), 'stockLive': rd('stockLive'), 'balLog': rd('balLog') or []}
    else: D = fetch(day)
    bad, look, note, cnt, ph, links = check(D, day)
    done = cnt['بل'] > 0 and any(pkt(e['t']).date() == day for e in D['rec'])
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
