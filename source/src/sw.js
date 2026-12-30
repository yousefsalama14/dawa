/* النسخة دي من التطبيق: كل ملف وبصمته. الملفات بتنزل كلها مع بعض ولازم كل ملف يطابق بصمته،
   فمفيش قديم بيختلط بجديد. ولو ملف واحد مش مظبوط، النسخة اللي عندك بتفضل شغالة وبنجرّب بعدين */
const VER = '__VER__', FILES = __FILES__, LIBS = __LIBS__, LIB = 'dawa-lib-' + LIBS[0].split('/')[4];
const at = f => new URL(f, self.registration.scope).href, any = { ignoreSearch: true, ignoreVary: true };
const sum = async r => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer())), x => x.toString(16).padStart(2, '0')).join('');
/* الملف من السيرفر نفسه، مش من كاش المتصفح أو الشبكة */
async function grab(f) {
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(`${at(f)}?v=${FILES[f].slice(0, 12)}${i ? '-' + Date.now() : ''}`, { cache: 'no-store' }); if (r.ok && await sum(r) === FILES[f]) return r; } catch (e) {}
    await new Promise(ok => setTimeout(ok, 700 * (i + 1)));
  }
  throw new Error('not ready: ' + f);
}
/* بيكمّل أي ملف ناقص */
async function fill() {
  const c = await caches.open(VER), l = await caches.open(LIB);
  await Promise.all(Object.keys(FILES).map(async f => { if (!await c.match(at(f), any)) await c.put(at(f), await grab(f)); }).concat(LIBS.map(async u => { if (!await l.match(u, any)) { const r = await fetch(u); if (!r.ok) throw new Error(u); await l.put(u, r); } })));
}
self.addEventListener('install', e => e.waitUntil(fill().then(() => self.skipWaiting())));
/* على نفس الدومين فيه تطبيقات تانية: بنمسح نسخ الدولاب القديمة بس */
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('dawa-') && x !== VER && x !== LIB).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'heal') e.waitUntil(fill().catch(() => {})); });
/* مش في الكاش (اتمسح مثلًا): من النت، وبيتخزن تاني لو هو نفس النسخة. لو السيرفر عليه أحدث بننزّل الأحدث كامل */
async function net(f, r) {
  let x; try { x = await fetch(r); } catch (e) { if (r.mode !== 'navigate') throw e; return new Response('<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>دولاب الأدوية</title><body style="margin:0;min-height:100vh;display:grid;place-content:center;text-align:center;font:600 17px/1.8 system-ui;color:#1E1B4B;background:#ECE8FB">محتاج نت المرة دي عشان يفتح<script>addEventListener("online",()=>location.reload())</script>', { headers: { 'content-type': 'text/html; charset=utf-8' } }); }
  if (x.ok && await sum(x) === FILES[f]) { const c = await caches.open(VER); await c.put(at(f), x.clone()); }
  else if (x.ok) { if (r.mode === 'navigate') await caches.delete(VER); self.registration.update().catch(() => {}); }
  return x;
}
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url), home = new URL(self.registration.scope); if (r.method !== 'GET') return;
  if (u.host === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/')) return e.respondWith(caches.open(LIB).then(c => c.match(r, any).then(m => m || fetch(r).then(x => { if (x.ok) c.put(r, x.clone()); return x; }))));
  if (u.origin !== home.origin) return;
  /* الصفحة من الكاش على طول، والنسخة الجديدة بتنزل لوحدها مع sw.js */
  const f = r.mode === 'navigate' ? 'index.html' : u.pathname.slice(home.pathname.length); if (!FILES[f]) return;
  e.respondWith(caches.open(VER).then(c => c.match(at(f), any)).then(m => m || net(f, r)));
});
