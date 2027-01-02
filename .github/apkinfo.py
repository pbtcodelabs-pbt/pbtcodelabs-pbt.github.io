# ایپ کے اندر والی اپڈیٹ (AL: Upd.java) کے لیے: APK سے help/apk/<نام>.json۔ جس APK میں assets/news.txt نہیں اس پر کچھ نہیں کرتا
import glob, hashlib, json, os, re, shutil, subprocess, sys, zipfile
f = sys.argv[1]; z = zipfile.ZipFile(f)
if 'assets/news.txt' not in z.namelist(): sys.exit(0)
aapt = sorted(glob.glob(os.environ['ANDROID_HOME'] + '/build-tools/*/aapt2'))[-1]
b = subprocess.run([aapt, 'dump', 'badging', f], capture_output=True, text=True, check=True).stdout
g = lambda k: re.search(k + r"='([^']*)'", b)[1]
d = open(f, 'rb').read(); os.makedirs('help/apk', exist_ok=True); n = 'help/apk/' + os.path.basename(f)[:-4] + '.json'
# ورژن والے نام کی نقل الگ ریلیز apkv-<نام> میں (MissionAlarm-AL009.apk)، تاکہ اتری ہوئی فائل کے نام سے ورژن پتہ چلے؛ پرانا ایک ہی لنک ویسا ہی۔ آخری 3 رہیں
b0 = os.path.basename(f)[:-4]; t = 'apkv-' + b0.lower(); nv = b0 + '-' + g('versionName').replace('#', '') + '.apk'
gh = lambda *a: subprocess.run(['gh', 'release', *a], capture_output=True, text=True, check=True).stdout
shutil.copy(f, '/tmp/' + nv)
if subprocess.run(['gh', 'release', 'view', t], capture_output=True).returncode: gh('create', t, '--latest=false', '--title', b0 + ' — ورژن والے نام', '--notes', 'ڈاؤن لوڈ کر کے انسٹال کریں')
gh('upload', t, '/tmp/' + nv, '--clobber')
for x in sorted(a['name'] for a in json.loads(gh('view', t, '--json', 'assets'))['assets'])[:-3]: gh('delete-asset', t, x, '-y')
json.dump(dict(apk='https://github.com/' + os.environ['GITHUB_REPOSITORY'] + '/releases/download/' + t + '/' + nv, v=g('versionName'), code=int(g('versionCode')), size=len(d), sha256=hashlib.sha256(d).hexdigest(), news=z.read('assets/news.txt').decode('utf-8'), share=z.read('assets/share.txt').decode('utf-8').strip() if 'assets/share.txt' in z.namelist() else ''), open(n, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(n, g('versionName'))
