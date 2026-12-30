#!/bin/bash
set -e
cd /home/claude/dawa
rm -rf dist-preview && mkdir -p dist-preview/thumbs
cp src/app.css src/app.js src/preview.js src/rubik-ar.woff2 src/rubik-la.woff2 dist-preview/
cp data/catalog.json dist-preview/
cp data/thumbs/*.jpg dist-preview/thumbs/
sed -e 's#<!--HEAD-->#<meta name="claude:search" content="نسخة تجربة لتطبيق موبايل لأدوية البيت: قايمة الأدوية بصور العلب وتواريخ الصلاحية، وتنبيهات للأدوية المنتهية والأدوية اللي متتاخدش مع بعض. شكله زي تطبيق موبايل بألوان باستيل وشريط تنقل تحت، وفيه بحث عن أي دوا.">#' -e 's#<!--LOGIN-->##' -e 's#<!--BOOT-->#<script src="preview.js"></script>#' src/index.html > dist-preview/index.html
node --check dist-preview/app.js && node --check dist-preview/preview.js
echo built
