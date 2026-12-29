#!/usr/bin/env python3
"""🎬 HD#531: ہر ویڈیو کا چھوٹا صفحہ help/v/<id>.html — واٹس ایپ میں لنک جائے تو ویڈیو کی تصویر نظر آئے، دبانے پر ویڈیو چلے اور نیچے ایپ کا بٹن ہو۔
نئی ویڈیو (VIDEOS) ہو تو یہاں بھی وہی id جوڑ کر چلائیں: python3 help/tools/vpages.py"""
import html, os
B = 'https://pbtcodelabs-pbt.github.io/'
P = 'https://play.google.com/store/apps/details?id='
MCS = ('My City Shines', P + 'com.pbtcodelabs.mycityshines', '#7e22ce')
AIO = ('AIO POS', P + 'com.pbtcodelabs.aiopos', '#1e3a8a')
MA = ('میرا مکتبہ', 'https://github.com/pbtcodelabs-pbt/pbtcodelabs-pbt.github.io/releases/download/apk-maktaba/Maktaba.apk', '#7c2d12')   # HD#566: سیدھی APK
MD = ('مدرسہ مینجمنٹ', 'https://github.com/pbtcodelabs-pbt/Hifz-progress/releases/download/madrasa-apk/Madrasa.apk', '#047857')   # HD#564: ویب نہیں، سیدھی APK
SM = ('سبزی منڈی', 'https://github.com/pbtcodelabs-pbt/SM/releases/download/sm-webview-apk/SabziMandi.apk', '#0a3270')
HD = ('Help Desk', B + 'help/', '#b45309')
V = [  # id, فائل, تصویر, عنوان, ایپ
    ('sabzi-mandi', 'sabzi-mandi-ur.mp4', 'sabzi-mandi-ur.jpg', 'سبزی منڈی: پوری دکان کا حساب موبائل پر', SM),
    ('mcs-status', 'promo/MCS-Status-ur.mp4', 'mcs-status-ur.jpg', 'My City Shines: گاہک آپ کو ڈھونڈ رہے ہیں', MCS),
    ('maktaba', 'maktaba-ur.mp4', 'maktaba-ur.jpg', 'میرا مکتبہ: آپ کا پورا کتب خانہ موبائل پر', MA),
    ('mcs-taaruf', 'mcs-taaruf-ur.mp4', 'mcs-taaruf-ur.jpg', 'My City Shines: آپ کا پورا شہر ایک ایپ میں', MCS),
    ('aio', 'aio-taaruf-ur.mp4', 'aio-taaruf-ur.jpg', 'AIO POS: دکان کا پورا حساب موبائل پر', AIO),
    ('madrasa', 'madrasa-ur.mp4', 'madrasa-ur.jpg', 'مدرسہ مینجمنٹ: پورے مدرسے کا ریکارڈ موبائل پر', MD),
    ('madrasa-dawat', 'promo/madrasa-dawat-ur.mp4', 'madrasa-dawat-ur.jpg', 'مدرسہ مینجمنٹ: دعوت دیں، 30 دن مفت پائیں', MD),
]
# HD#534: ہٹائی گئی پرانی ویڈیوز — پہلے بھیجے ہوئے لنک سیدھے ایپ پر کھلیں
OLD = {'mcs-intro': MCS, 'mcs-full': MCS, 'mcs-signup': MCS, 'helpdesk': HD, 'madrasa-guide': MD, 'madrasa-promo': MD, 'madrasa-st': MD,
       'aio-staff': AIO, 'aio-staff-en': AIO, 'aio-tour-ur': AIO, 'aio-tour-en': AIO, 'aio-ur': AIO, 'aio-en': AIO, 'maktaba-st': MA}
T = '''<!DOCTYPE html>
<html lang="{lang}" dir="{dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>{t}</title>
<meta property="og:type" content="video.other"><meta property="og:title" content="🎬 {t}"><meta property="og:description" content="{d}"><meta property="og:url" content="{B}help/v/{id}.html">
<meta property="og:image" content="{B}help/media/{img}"><meta property="og:video" content="{B}help/media/{f}"><meta property="og:video:type" content="video/mp4"><meta name="twitter:card" content="summary_large_image">
<style>@font-face{{font-family:Noori;src:url(../../fonts/JameelNooriNastaleeq.woff2) format('woff2');font-display:swap}}
body{{margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:14px;box-sizing:border-box;background:{c};color:#fff;text-align:center;font-family:Noori,'Jameel Noori Nastaleeq',system-ui,serif}}
h1{{margin:0;font-size:26px;font-weight:400;line-height:1.8}}video{{max-width:100%;max-height:70vh;border-radius:16px;background:#000}}
a{{display:block;width:100%;max-width:420px;box-sizing:border-box;padding:10px;border-radius:14px;background:#fff;color:{c};font-size:22px;line-height:1.8;text-decoration:none}}</style></head>
<body><h1>{t}</h1><video src="../media/{f}" poster="../media/{img}" controls playsinline preload="metadata"></video>{btn}</body></html>
'''
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
os.makedirs('v', exist_ok=True)
for i, f, img, t, app in V:
    assert os.path.exists('media/' + f) and os.path.exists('media/' + img), i
    ur = any('\u0600' <= ch <= '\u06ff' for ch in t)
    c = app[2] if app else '#1e3a8a'
    b = '<a href="%s">%s</a>' % (html.escape(app[1]), html.escape('📲 «%s» کھولیں' % app[0] if ur else '📲 Open ' + app[0])) if app else ''
    with open('v/%s.html' % i, 'w', encoding='utf-8') as o:
        o.write(T.format(id=i, f=f, img=img, t=html.escape(t), d='ویڈیو دیکھنے کے لیے دبائیں' if ur else 'Tap to watch the video', B=B, c=c, btn=b, lang='ur' if ur else 'en', dir='rtl' if ur else 'ltr'))
for i, app in OLD.items():
    u, n = html.escape(app[1]), html.escape(app[0])
    with open('v/%s.html' % i, 'w', encoding='utf-8') as o:
        o.write('<!DOCTYPE html>\n<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>' + n + '</title><meta http-equiv="refresh" content="0;url=' + u + '"></head><body><a href="' + u + '">' + n + '</a></body></html>\n')
print(len(V), 'صفحے', len(OLD), 'پرانے لنک')
