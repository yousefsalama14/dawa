#!/bin/bash
# بتشتغل من جوه work/ بعد build-gh.mjs:  tools/stage-repo.sh <فولدر الـ repo>
# بتنقل الموقع المبني لجذر الـ repo، وبعدها بتفحص إن مفيش اسم دوا ولا اسم حد ولا المفتاح الخاص في أي ملف هيترفع
set -e
R="$1"; [ -d "$R/.git" ] || { echo "usage: stage-repo.sh <repo>"; exit 1; }
[ "$2" = check ] || cp dist-gh/* "$R"/
python3 - "$R" <<'PY'
import json, os, sys
R = sys.argv[1]
c = json.load(open('data/catalog.json'))
terms = set()
if os.path.exists('secret/key.json'): terms.add(json.load(open('secret/key.json'))['d'])
for it in c['items']:
    for k in ('ar', 'en', 'short'):
        v = (it.get(k) or '').strip()
        if len(v) >= 4: terms.add(v)
for p in c.get('people', []): terms.add(p['name'])
if c.get('owner'): terms.add(c['owner'])
bad = []
for root, dirs, files in os.walk(R):
    if '.git' in root.split(os.sep): continue
    for f in files:
        fp = os.path.join(root, f)
        if f in ('catalog.json', 'key.json') or f.endswith('.jpg'): bad.append((fp, 'private file'))
        if f.endswith(('.png', '.woff2', '.bin', '.jpg')): continue
        t = open(fp, encoding='utf-8', errors='ignore').read()
        bad += [(fp, 'private name')] if any(x in t for x in terms) else []
if bad:
    for b in bad[:20]: print('LEAK', b)
    sys.exit(1)
print('no leaks across', len(terms), 'names')
PY
