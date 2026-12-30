// يبني نسخة GitHub: القايمة والصور متشفّرة في data.bin، ومفيش أي اسم دوا في الكود
import fs from 'fs'; import crypto from 'crypto';
const S = globalThis.crypto.subtle, enc = new TextEncoder();
const OUT = 'dist-gh', cat = JSON.parse(fs.readFileSync('data/catalog.json', 'utf8')), PUB = JSON.parse(fs.readFileSync('data/key.pub.json', 'utf8'));
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT);
cat.rev = crypto.createHash('sha256').update(JSON.stringify(cat)).digest('hex').slice(0, 10);
// 1) الحزمة: طول الرأس + الرأس JSON + صور JPEG ورا بعض
const parts = [], imgs = {}; let off = 0;
for (const it of cat.items) if (it.img) { const b = fs.readFileSync(`data/thumbs/${it.id}.jpg`); imgs[it.id] = [off, b.length]; parts.push(b); off += b.length; }
const head = Buffer.from(JSON.stringify({ cat, imgs })), hl = Buffer.alloc(4); hl.writeUInt32BE(head.length);
const plain = Buffer.concat([hl, head, ...parts]);
// 2) التشفير: ECDH مؤقت + HKDF + AES-GCM
const eph = await S.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
const pub = await S.importKey('jwk', { kty: 'EC', crv: 'P-256', x: PUB.x, y: PUB.y }, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
const bits = await S.deriveBits({ name: 'ECDH', public: pub }, eph.privateKey, 256);
const hk = await S.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
const key = await S.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('dawa-salt'), info: enc.encode('dawa-v1') }, hk, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const iv = crypto.randomBytes(12), ct = Buffer.from(await S.encrypt({ name: 'AES-GCM', iv }, key, plain));
const ephRaw = Buffer.from(await S.exportKey('raw', eph.publicKey));
fs.writeFileSync(`${OUT}/data.bin`, Buffer.concat([Buffer.from('DAWA1'), ephRaw, iv, ct]));
// 3) الملفات
const copy = ['app.css', 'login.css', 'splash.js', 'app.js', 'rubik-ar.woff2', 'rubik-la.woff2', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'maskable-512.png'];
copy.forEach(f => fs.copyFileSync('src/' + f, `${OUT}/${f}`));
fs.writeFileSync(`${OUT}/cloud.js`, fs.readFileSync('src/cloud.js', 'utf8').replace('__PUBX__', PUB.x).replace('__PUBY__', PUB.y));
const login = fs.readFileSync('src/login.html', 'utf8');
const headTags = '<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="apple-touch-icon.png">\n<link rel="preload" href="rubik-ar.woff2" as="font" type="font/woff2" crossorigin>\n<link rel="stylesheet" href="login.css">';
fs.writeFileSync(`${OUT}/index.html`, fs.readFileSync('src/index.html', 'utf8').replace('<!--HEAD-->', headTags).replace('<!--LOGIN-->', login).replace('<!--BOOT-->', '<script type="module" src="cloud.js" onerror="SPLASH.fail()"></script>').replace('<link rel="stylesheet" href="app.css">\n', '<link rel="stylesheet" href="app.css">\n'));
fs.writeFileSync(`${OUT}/manifest.webmanifest`, JSON.stringify({ name: 'دولاب الأدوية', short_name: 'دولاب الأدوية', lang: 'ar', dir: 'rtl', start_url: './', scope: './', display: 'standalone', orientation: 'portrait', background_color: '#F4F6FB', theme_color: '#F4F6FB', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] }));
fs.writeFileSync(`${OUT}/README.md`, '# دولاب الأدوية\n\nتطبيق لأدوية البيت. القايمة متشفّرة، ومحدش يقدر يفتحها غير صاحب الحساب.\n');
// 4) الـ service worker: بصمة كل ملف، وروابط Firebase زي ما هي مكتوبة في cloud.js
const CORE = ['index.html', 'app.css', 'login.css', 'splash.js', 'app.js', 'cloud.js', 'data.bin', 'manifest.webmanifest', 'rubik-ar.woff2', 'rubik-la.woff2', 'icon-192.png', 'apple-touch-icon.png'];
const FILES = Object.fromEntries(CORE.map(f => [f, crypto.createHash('sha256').update(fs.readFileSync(`${OUT}/${f}`)).digest('hex')]));
const LIBS = [...fs.readFileSync('src/cloud.js', 'utf8').matchAll(/from '(https:\/\/www\.gstatic\.com\/firebasejs\/[^']+)'/g)].map(m => m[1]); if (LIBS.length !== 3) throw new Error('firebase libs');
const VER = 'dawa-' + crypto.createHash('sha256').update(JSON.stringify([FILES, LIBS])).digest('hex').slice(0, 8);
fs.writeFileSync(`${OUT}/sw.js`, fs.readFileSync('src/sw.js', 'utf8').replace('__VER__', VER).replace('__FILES__', JSON.stringify(FILES)).replace('__LIBS__', JSON.stringify(LIBS)));
console.log('built', fs.readdirSync(OUT).map(f => f + ':' + fs.statSync(`${OUT}/${f}`).size).join(' '));
