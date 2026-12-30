#!/bin/bash
# يجهّز فولدر الـ repo: الموقع المبني في الجذر، والكود اللي بيبنيه في source/. القايمة والصور الأصلية والمفتاح الخاص مبيترفعوش أبدًا
set -e
cd /home/claude/dawa
R=/home/claude/dawa-repo
mkdir -p $R
find $R -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp dist-gh/* $R/
mkdir -p $R/source/src $R/source/tools $R/source/data
cp src/app.css src/app.js src/cloud.js src/index.html src/login.html src/login.css src/sw.js src/preview.js src/rubik-ar.woff2 src/rubik-la.woff2 src/*.png $R/source/src/
cp tools/build-gh.mjs tools/build-preview.sh tools/test-decrypt.mjs tools/shoot.py tools/icons.py tools/stage-repo.sh $R/source/tools/
cp data/key.pub.json $R/source/data/
cp CLAUDE.md $R/CLAUDE.md
printf 'data/catalog.json\ndata/thumbs/\nsecret/\n*.key\n' > $R/.gitignore
# فحص: مفيش اسم دوا ولا اسم حد ولا المفتاح الخاص في أي ملف هيترفع (الكلمات بتتقري من القايمة نفسها)
python3 - "$R" <<'PY'
import json, os, sys
R = sys.argv[1]
c = json.load(open('data/catalog.json'))
terms = {json.load(open('secret/key.json'))['d']}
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
        if f.endswith(('.png', '.woff2', '.bin')): continue
        t = open(fp, encoding='utf-8', errors='ignore').read()
        bad += [(fp, x) for x in terms if x in t]
if bad:
    for b in bad[:20]: print('LEAK', b)
    sys.exit(1)
print('no leaks across', len(terms), 'names')
PY
echo "staged: $(find $R -type f ! -path '*/.git/*' | wc -l) files"
