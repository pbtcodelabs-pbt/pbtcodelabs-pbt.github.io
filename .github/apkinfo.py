# ایپ کے اندر والی اپڈیٹ (AL: Upd.java) کے لیے: APK سے help/apk/<نام>.json۔ جس APK میں assets/news.txt نہیں اس پر کچھ نہیں کرتا
import glob, hashlib, json, os, re, subprocess, sys, zipfile
f = sys.argv[1]; z = zipfile.ZipFile(f)
if 'assets/news.txt' not in z.namelist(): sys.exit(0)
aapt = sorted(glob.glob(os.environ['ANDROID_HOME'] + '/build-tools/*/aapt2'))[-1]
b = subprocess.run([aapt, 'dump', 'badging', f], capture_output=True, text=True, check=True).stdout
g = lambda k: re.search(k + r"='([^']*)'", b)[1]
d = open(f, 'rb').read(); os.makedirs('help/apk', exist_ok=True); n = 'help/apk/' + os.path.basename(f)[:-4] + '.json'
json.dump(dict(v=g('versionName'), code=int(g('versionCode')), size=len(d), sha256=hashlib.sha256(d).hexdigest(), news=z.read('assets/news.txt').decode('utf-8')), open(n, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(n, g('versionName'))
