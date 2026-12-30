/* الدخول والحفظ على Firebase. كل حساب بيقرا ويكتب بياناته هو بس (قواعد Firestore).
   قايمة الأدوية نفسها متشفّرة في data.bin، ومفتاحها محفوظ على حسابك بس */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, doc, onSnapshot, getDocFromServer, getDoc, setDoc, waitForPendingWrites } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
const CONFIG = { apiKey: 'AIzaSyB70PV3fZJY7KsQtACZ1mwtUO1mtdq7ewE', authDomain: 'tawazun-app-3bdb3.firebaseapp.com', projectId: 'tawazun-app-3bdb3', storageBucket: 'tawazun-app-3bdb3.firebasestorage.app', messagingSenderId: '511120928576', appId: '1:511120928576:web:0a2655af5600efee1bd4a5' };
const PUB = { x: 'bOSeO59-FK5c-MlG3HiDS2bMsgZvaXNNrUPASEyTGus', y: 'qieO_LThrFAZ8ndWk03yxSFXTg8_kQ-GyiVjNDpHP6Q' };
const $ = s => document.querySelector(s), B = document.body, app = initializeApp(CONFIG), auth = getAuth(app);
const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
const late = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(0), ms))]);
const splash = t => { const e = $('#splmsg'); if (e) e.textContent = t || ''; };

/* ---------- شاشة الدخول ---------- */
const MSG = { 'auth/invalid-credential': 'الإيميل أو كلمة السر غلط', 'auth/wrong-password': 'الإيميل أو كلمة السر غلط', 'auth/user-not-found': 'الإيميل أو كلمة السر غلط', 'auth/invalid-email': 'اكتب الإيميل صح', 'auth/missing-password': 'اكتب كلمة السر', 'auth/missing-email': 'اكتب الإيميل', 'auth/email-already-in-use': 'الإيميل ده ليه حساب. ارجع وادخل بيه', 'auth/weak-password': 'كلمة السر لازم ٦ حروف على الأقل', 'auth/network-request-failed': 'مفيش نت دلوقتي', 'auth/popup-closed-by-user': '', 'auth/cancelled-popup-request': '', 'auth/popup-blocked': 'المتصفح قفل نافذة Google. اسمح بيها وجرّب تاني', 'auth/too-many-requests': 'محاولات كتير. استنى شوية وجرّب تاني' };
const say = (t, ok) => { const e = $('#lerr'); e.textContent = t; e.className = ok ? 'ok' : ''; };
let fresh = false; const lock = on => ['#lgoogle', '#lmail', '#lgo'].forEach(k => { $(k).disabled = on; });
/* الدخول بـ Google مش بيكمل من أيقونة الآيفون (المتصفح بيفصل نافذة Google عن التطبيق)، فبنوجّه للإيميل */
const icon = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const GHINT = 'الدخول بـ Google مش بيشتغل من أيقونة الآيفون. ادخل بالإيميل بدل كده. ولو حسابك أصلًا على Google، اكتب نفس الإيميل ودوس «نسيت كلمة السر» واعمله باسورد، فيفضل نفس الحساب.';
const run = (p, g) => { say(''); lock(true); return p.catch(e => say(g && icon() && !/popup-closed|cancelled-popup/.test(e.code || '') ? GHINT : e.code in MSG ? MSG[e.code] : 'الدخول ماكملش. جرّب تاني')).finally(() => lock(false)); };
const mail = isNew => { fresh = isNew; B.classList.add('mail'); $('#lbtns').hidden = true; $('#lform').hidden = false; $('#lgo').textContent = isNew ? 'اعمل الحساب' : 'دخول'; $('#lforgot').hidden = isNew; $('#lpw').autocomplete = isNew ? 'new-password' : 'current-password'; say(''); $('#le').focus(); };
$('#lgoogle').onclick = () => run(signInWithPopup(auth, new GoogleAuthProvider()), true);
$('#lmail').onclick = () => mail(false); $('#lnew').onclick = () => mail(true);
$('#lback').onclick = () => { B.classList.remove('mail'); $('#lbtns').hidden = false; $('#lform').hidden = true; say(''); };
$('#leye').onclick = () => { const i = $('#lpw'), on = i.type === 'password'; i.type = on ? 'text' : 'password'; $('#leye').setAttribute('aria-pressed', on); };
$('#lform').onsubmit = e => { e.preventDefault(); const m = $('#le').value.trim(), p = $('#lpw').value; if (!m) return say('اكتب الإيميل'); if (!p) return say('اكتب كلمة السر'); run((fresh ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(auth, m, p)); };
$('#lforgot').onclick = () => { const m = $('#le').value.trim(); if (!m) return say('اكتب الإيميل الأول'); run(sendPasswordResetEmail(auth, m).then(() => say('لو الإيميل ده ليه حساب، هيوصلك لينك تغيير كلمة السر', true))); };

/* ---------- فك تشفير القايمة ---------- */
const enc = new TextEncoder();
async function open(buf, d) {
  const u8 = new Uint8Array(buf), S = crypto.subtle;
  if (String.fromCharCode(...u8.subarray(0, 5)) !== 'DAWA1') throw new Error('bad file');
  const eph = u8.slice(5, 70), iv = u8.slice(70, 82), ct = u8.slice(82);
  const priv = await S.importKey('jwk', { kty: 'EC', crv: 'P-256', d, x: PUB.x, y: PUB.y }, { name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']);
  const pub = await S.importKey('raw', eph, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const bits = await S.deriveBits({ name: 'ECDH', public: pub }, priv, 256);
  const hk = await S.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
  const key = await S.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: enc.encode('dawa-salt'), info: enc.encode('dawa-v1') }, hk, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  const pt = new Uint8Array(await S.decrypt({ name: 'AES-GCM', iv }, key, ct));
  const hl = new DataView(pt.buffer, pt.byteOffset).getUint32(0);
  const head = JSON.parse(new TextDecoder().decode(pt.subarray(4, 4 + hl))), body = pt.subarray(4 + hl), urls = {};
  for (const id in head.imgs) { const [o, l] = head.imgs[id]; urls[id] = URL.createObjectURL(new Blob([body.subarray(o, o + l)], { type: 'image/jpeg' })); }
  return { cat: head.cat, urls };
}
const clean = s => String(s || '').replace(/[\s"'«»]/g, '').replace(/^DAWA-/i, '');
function askKey(bin) {
  return new Promise(done => {
    B.className = 'out key'; $('#lbtns').hidden = true; $('#lform').hidden = true; $('#kform').hidden = false; say('');
    $('#kout').onclick = () => signOut(auth).then(() => location.reload());
    $('#kform').onsubmit = async e => {
      e.preventDefault(); const d = clean($('#kin').value);
      if (!d) return say('الصق المفتاح الأول');
      $('#kgo').disabled = true; say('');
      try { const r = await open(bin, d); done({ d, r }); } catch (err) { say('المفتاح ده مش صح. انسخه تاني من رسالة Claude'); } finally { $('#kgo').disabled = false; }
    };
    setTimeout(() => $('#kin').focus(), 300);
  });
}

/* ---------- الحفظ ---------- */
const ME = (() => { let d = get('dawa:dev'); if (!d) { d = Math.random().toString(36).slice(2, 10); put('dawa:dev', d); } return d; })();
async function start(u) {
  const base = `data/users/${u.uid}/dawa`, L = 'dawa:' + u.uid, sref = doc(db, base + '/state/main'), kref = doc(db, base + '/sec/key');
  B.className = 'wait'; splash('بنجهّز الدولاب…');
  let bin;
  try { bin = await (await fetch('data.bin')).arrayBuffer(); } catch (e) { B.className = 'out'; return say('القايمة ماتحمّلتش. افتح التطبيق تاني لما النت يرجع'); }
  /* المفتاح: على الجهاز، أو على الحساب، أو تلصقه أول مرة */
  let d = get(L + ':k'), r = null;
  if (!d) { try { const s = await late(getDocFromServer(kref), 9000); if (s.exists()) d = s.data().d; } catch (e) { try { const s = await getDoc(kref); if (s.exists()) d = s.data().d; } catch (e2) {} } }
  if (d) { try { r = await open(bin, d); } catch (e) { d = null; } }
  if (!d) { const k = await askKey(bin); d = k.d; r = k.r; setDoc(kref, { d, at: Date.now() }).catch(() => {}); B.className = 'wait'; }
  put(L + ':k', d);

  let last = '', timer = 0, sent = +get(L + ':at') || 0, waiting = false, cur = null;
  const push = () => { clearTimeout(timer); timer = 0; if (!cur) return; const j = JSON.stringify(cur); if (j === last) return put(L + ':dirty', null);
    const at = Math.max(Date.now(), sent + 1); last = j; sent = at; put(L + ':at', at); waiting = true;
    setDoc(sref, { j, at, by: ME }).then(() => { if (sent === at) { waiting = false; put(L + ':dirty', null); } }).catch(() => { last = ''; }); };
  let local = null; try { local = JSON.parse(get(L)); } catch (e) {}
  const dirty = !!get(L + ':dirty');
  let cloud = null;
  try { const s = await late(getDocFromServer(sref), local ? 2500 : 9000); if (s.exists()) cloud = s.data(); } catch (e) { try { const s = await getDoc(sref); if (s.exists()) cloud = s.data(); } catch (e2) {} }
  if (cloud && cloud.j && (!local || !dirty || (cloud.at > sent && cloud.by !== ME))) { last = cloud.j; sent = cloud.at; put(L, cloud.j); put(L + ':at', sent); put(L + ':dirty', null); try { local = JSON.parse(cloud.j); } catch (e) {} }
  else if (cloud && cloud.j) last = cloud.j;
  cur = local || {};
  window.DAWA_BOOT({
    cat: r.cat, img: id => r.urls[id], state: cur,
    save: S => { cur = S; put(L, JSON.stringify(S)); put(L + ':dirty', '1'); clearTimeout(timer); timer = setTimeout(push, 700); },
    account: {
      email: u.email || '', status: () => waiting || timer ? 'هيترفع لما النت يرجع' : 'محفوظ على حسابك',
      signOut: async () => { push(); await late(waitForPendingWrites(db).catch(() => {}), 4000).catch(() => {}); if (get(L + ':dirty') && !confirm('فيه تعديلات لسه ماترفعتش. لو خرجت دلوقتي هتضيع. تخرج؟')) return; [L, L + ':at', L + ':dirty', L + ':k'].forEach(k => put(k, null)); await signOut(auth); location.reload(); }
    }
  });
  if (dirty) push();
  onSnapshot(sref, s => { if (s.metadata.hasPendingWrites || s.metadata.fromCache || !s.exists()) return; const c = s.data(); if (c.by === ME || c.at <= sent || timer) return; last = c.j; sent = c.at; put(L, c.j); try { cur = JSON.parse(c.j); window.DAWA_REPLACE(cur); } catch (e) {} }, () => {});
  addEventListener('pagehide', push); document.addEventListener('visibilitychange', () => { if (document.hidden) push(); });
}
let on = null;
onAuthStateChanged(auth, u => { if (u) { if (on) return; on = u.uid; start(u).catch(() => { B.className = 'out'; say('حصلت مشكلة. افتح التطبيق تاني'); }); } else if (!on) B.className = 'out'; });
/* أول ما توصل نسخة جديدة (كود أو قايمة) التطبيق يفتح بيها على طول، ولما ترجعله بيدوّر على جديد */
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller; let again = false;
  navigator.serviceWorker.register('sw.js').then(reg => { document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); }); }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!had || again) return; again = true; location.reload(); });
}
