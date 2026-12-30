// يجرّب فك التشفير بنفس كود التطبيق (WebCrypto) ويتأكد إن القايمة والصور رجعت سليمة
import fs from 'fs';
const src = fs.readFileSync('dist-gh/cloud.js', 'utf8');
const fn = src.slice(src.indexOf('const enc = new TextEncoder();'), src.indexOf('const clean ='));
const PUB = JSON.parse(fs.readFileSync('data/key.pub.json', 'utf8'));
globalThis.URL.createObjectURL = b => 'blob:' + b.size;
const open = new Function('PUB', fn + '; return open;')(PUB);
const { d } = JSON.parse(fs.readFileSync('secret/key.json', 'utf8'));
const buf = fs.readFileSync('dist-gh/data.bin');
const r = await open(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), d);
const cat = JSON.parse(fs.readFileSync('data/catalog.json', 'utf8'));
const rv = r.cat.rev; delete r.cat.rev; console.log('rev', rv, 'items', r.cat.items.length, 'same', JSON.stringify(r.cat) === JSON.stringify(cat), 'imgs', Object.keys(r.urls).length, 'sample', r.urls.omega);
// صورة سليمة بالبايت؟
let bad = 0; try { await open(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length), d.slice(0, -2) + 'AA'); } catch (e) { bad = 1; }
console.log('wrong key rejected', !!bad);
