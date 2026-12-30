/* الدخول والحفظ على Firebase. كل حساب بيقرا ويكتب بياناته هو بس (قواعد Firestore).
   قايمة الأدوية نفسها متشفّرة في data.bin، ومفتاحها محفوظ على حسابك بس */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, doc, onSnapshot, getDocFromServer, setDoc, runTransaction } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
const CONFIG = { apiKey: 'AIzaSyB70PV3fZJY7KsQtACZ1mwtUO1mtdq7ewE', authDomain: 'tawazun-app-3bdb3.firebaseapp.com', projectId: 'tawazun-app-3bdb3', storageBucket: 'tawazun-app-3bdb3.firebasestorage.app', messagingSenderId: '511120928576', appId: '1:511120928576:web:0a2655af5600efee1bd4a5' };
const PUB = { x: 'bOSeO59-FK5c-MlG3HiDS2bMsgZvaXNNrUPASEyTGus', y: 'qieO_LThrFAZ8ndWk03yxSFXTg8_kQ-GyiVjNDpHP6Q' };
const $ = s => document.querySelector(s), B = document.body, app = initializeApp(CONFIG), auth = getAuth(app);
/* من غير طابور رفع جوه Firestore: كل تعديل محفوظ على الموبايل، وبيترفع بس بعد ما نقرا نسخة الحساب */
const db = getFirestore(app);
const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
const late = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(0), ms))]);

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
    SPLASH.out('out key'); $('#lbtns').hidden = true; $('#lform').hidden = true; $('#kform').hidden = false; say('');
    $('#kout').onclick = () => signOut(auth).then(() => location.reload());
    $('#kform').onsubmit = async e => {
      e.preventDefault(); const d = clean($('#kin').value);
      if (!d) return say('الصق المفتاح الأول');
      $('#kgo').disabled = true; say('');
      try { const r = await open(bin, d); done({ d, r }); } catch (err) { say('المفتاح ده مش صح. انسخه تاني من رسالة Claude'); } finally { $('#kgo').disabled = false; }
    };
    setTimeout(() => $('#kin').focus(), 900);
  });
}

/* ---------- الحفظ ----------
   كل خانة (الصلاحية، اترمى، صاحبه، العدد) ليها وقت تعديل لوحدها. الدمج بياخد الأحدث في كل خانة،
   فلو جهازين عدّلوا في نفس الوقت الاتنين يفضلوا، ومهما اتكرر الدمج بيطلع نفس النتيجة */
const FLD = ['exp', 'out', 'o', 'n'], parse = j => { try { const v = JSON.parse(j); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } };
const one = r => { const x = { exp: r.exp || '', out: !!r.out }; if (r.o) x.o = r.o; if (r.n) x.n = r.n; x.at = +r.at || 0; x.ft = {}; FLD.forEach(f => { x.ft[f] = r.ft && r.ft[f] != null ? +r.ft[f] : x.at; }); return x; };
const txt = v => JSON.stringify(v === undefined ? null : v);
function both(a, b) {
  if (!a || !b) return one(a || b);
  a = one(a); b = one(b); const x = { ft: {}, at: Math.max(a.at, b.at) };
  FLD.forEach(f => { const w = a.ft[f] !== b.ft[f] ? (a.ft[f] > b.ft[f] ? a : b) : txt(a[f]) >= txt(b[f]) ? a : b; x[f] = w[f]; x.ft[f] = w.ft[f]; });
  return one(x);
}
function merge(A, B) {
  A = A || {}; B = B || {}; const p = A.items || {}, q = B.items || {}, items = {}, ra = A.recent || [], rb = B.recent || [], ta = +A.rat || 0, tb = +B.rat || 0;
  [...new Set(Object.keys(p).concat(Object.keys(q)))].sort().forEach(id => { items[id] = both(p[id], q[id]); });
  const first = ta !== tb ? ta > tb : ra.length !== rb.length ? ra.length > rb.length : txt(ra) >= txt(rb), S = { items, recent: (first ? ra : rb).slice(0, 8) };
  if (ta || tb) S.rat = Math.max(ta, tb); return S;
}
const same = (a, b) => JSON.stringify(merge(a)) === JSON.stringify(merge(b));
const ME = (() => { let d = get('dawa:dev'); if (!d) { d = Math.random().toString(36).slice(2, 10); put('dawa:dev', d); } return d; })();

/* حاجة لازم تيجي من النت: بنجرّب لحد ما تيجي، والرسالة بتظهر جوه الشريط */
const back = ms => new Promise(ok => { const go = () => { clearTimeout(t); removeEventListener('online', go); ok(); }, t = setTimeout(go, ms); addEventListener('online', go); });
const LATER = 'هيكمّل لوحده أول ما النت يرجع';
async function until(f, title) { for (let bad = false; ;) { try { const v = await f(); if (bad) SPLASH.say(''); return v; } catch (e) { bad = true; SPLASH.say(title, LATER); await back(5000); } } }

async function start(u) {
  const base = `data/users/${u.uid}/dawa`, L = 'dawa:' + u.uid, sref = doc(db, base + '/state/main'), kref = doc(db, base + '/sec/key');
  let cur = parse(get(L)), dirty = !!get(L + ':dirty'), synced = false, booted = false, over = false, timer = 0, busy = null, got; const server = new Promise(ok => { got = ok; });
  const unsent = () => dirty || !!get(L + ':dirty'), flag = on => { dirty = on; if (!over) put(L + ':dirty', on ? '1' : null); };
  /* اللي على الجهاز كله: اللي قدامك، واللي أي نافذة تانية للتطبيق حفظته */
  const mine = () => merge(cur, parse(get(L))), keep = S => { if (!over) put(L, JSON.stringify(S)); };
  const show = S => { if (same(S, cur)) return; cur = S; if (booted) window.DAWA_REPLACE(S); };
  const later = ms => { clearTimeout(timer); timer = setTimeout(push, ms); };
  /* الرفع: بيقرا نسخة الحساب ويدمج ويكتب في خطوة واحدة. لو جهاز تاني كتب في النص، بيعيد من الأول */
  function push() {
    clearTimeout(timer); timer = 0; if (over || !synced || !unsent()) return Promise.resolve(); if (busy) return busy;
    busy = runTransaction(db, async t => {
      const s = await t.get(sref), v = s.exists() ? s.data() : null, R = v && parse(v.j); if (v && !R) throw new Error('unreadable');
      const M = merge(mine(), R); if (!R || !same(M, R)) t.set(sref, { j: JSON.stringify(M), at: Math.max(Date.now(), (v && v.at || 0) + 1), by: ME }); return M;
    }).then(M => { busy = null; const N = merge(mine(), M); show(N); keep(N); if (same(N, M)) flag(false); else later(300); }, () => { busy = null; });
    return busy;
  }
  /* نسخة الحساب وصلت: ندمجها مع اللي على الجهاز، ولو عندنا زيادة نرفعها */
  function absorb(R) {
    const had = mine(), M = merge(had, R);
    if (R && unsent() && !same(M, had) && !same(M, R)) setDoc(doc(db, `${base}/backup/merge-${Date.now()}`), { j: JSON.stringify(had), at: Date.now(), by: ME }).catch(() => {});
    show(M); if (!cur) cur = M; keep(M);
    if (R ? !same(M, R) : Object.keys(M.items).length || M.recent.length) { flag(true); later(booted ? 300 : 1500); } else flag(false);
  }
  const listen = () => onSnapshot(sref, { includeMetadataChanges: true }, s => {
    if (over || s.metadata.fromCache || s.metadata.hasPendingWrites) return; const v = s.exists() ? s.data() : null, R = v && parse(v.j); if (v && !R) return;
    synced = true; absorb(R); got();
  }, () => setTimeout(listen, 8000));

  /* تعديل كان مستني من النسخة القديمة من التطبيق */
  const old = parse(get(L + ':old')); if (old) { cur = merge(cur, old); keep(cur); flag(true); put(L + ':old', null); }
  /* لو بياناتك مش على الجهاز ده لسه: skeleton لحد ما توصل */
  if (B.classList.contains('out')) { const l = $('#login'); l.classList.add('bye'); await new Promise(ok => setTimeout(ok, 280)); l.classList.remove('bye'); SPLASH.again(); } else if (!cur) SPLASH.skeleton();
  listen();
  const bin = await until(async () => { const x = await fetch('data.bin'); if (!x.ok) throw 0; return x.arrayBuffer(); }, 'محتاج نت عشان القايمة تتحمّل');
  /* المفتاح: على الجهاز، أو على الحساب، أو تلصقه أول مرة */
  let d = get(L + ':k'), r = null;
  if (d) { try { r = await open(bin, d); } catch (e) { d = null; } }
  if (!d) {
    d = await until(async () => { try { const s = await late(getDocFromServer(kref), 9000); return s.exists() ? s.data().d : ''; } catch (e) { if (e && e.code === 'permission-denied') return ''; throw e; } }, 'محتاج نت أول مرة بس');
    if (d) { try { r = await open(bin, d); } catch (e) { d = ''; } }
    if (!d) { const k = await askKey(bin); d = k.d; r = k.r; put(L + ':kup', '1'); SPLASH.again(); }
  }
  put(L + ':k', d); if (get(L + ':kup')) setDoc(kref, { d, at: Date.now() }).then(() => put(L + ':kup', null)).catch(() => {});
  if (!cur) { const t = setInterval(() => navigator.onLine ? SPLASH.say('النت بطيء شوية', 'لسه بنجيب بياناتك') : SPLASH.say('محتاج نت أول مرة بس', LATER), 9000); if (!navigator.onLine) SPLASH.say('محتاج نت أول مرة بس', LATER); await server; clearInterval(t); }

  booted = true;
  window.DAWA_BOOT({
    cat: r.cat, img: id => r.urls[id], state: cur,
    /* قبل ما نقرا نسخة الحساب التعديل بيتحفظ على الموبايل بس */
    save: S => { cur = S; keep(mine()); flag(true); if (synced) later(700); },
    account: {
      email: u.email || '', status: () => unsent() ? 'هيترفع لما النت يرجع' : 'محفوظ على حسابك',
      signOut: async () => { let stop = false; await late((async () => { while (!stop && unsent()) { await push(); if (unsent()) await new Promise(ok => setTimeout(ok, 300)); } })(), 4000).catch(() => {}); stop = true; if (unsent() && !confirm('فيه تعديلات لسه ماترفعتش. لو خرجت دلوقتي هتضيع. تخرج؟')) return; over = true; [L, L + ':at', L + ':dirty', L + ':k', L + ':kup', L + ':old'].forEach(k => put(k, null)); await signOut(auth); location.reload(); }
    }
  });
  SPLASH.done();
  addEventListener('online', push); addEventListener('pagehide', push); document.addEventListener('visibilitychange', push);
  if ('serviceWorker' in navigator) setTimeout(() => navigator.serviceWorker.ready.then(g => g.active && g.active.postMessage('heal')), 3000);
}
let on = null;
onAuthStateChanged(auth, u => { if (u) { if (on) return; on = u.uid; start(u).catch(() => { SPLASH.out(); say('حصلت مشكلة. افتح التطبيق تاني'); }); } else if (!on) SPLASH.out(); });
/* نسخة جديدة (كود أو قايمة) نزلت كاملة: بنفتح بيها على طول. ولو إنت في نص حاجة بنستنى لما تخلّص أو تخرج */
if ('serviceWorker' in navigator) {
  const sw = navigator.serviceWorker; let had = !!sw.controller, next = false, went = false;
  const go = () => { if (!next || went || !document.hidden && (window.DAWA_BUSY && window.DAWA_BUSY() || $('#kin').value || $('#lpw').value)) return; went = true; location.reload(); };
  sw.register('sw.js').then(g => { document.addEventListener('visibilitychange', () => { if (!document.hidden) g.update().catch(() => {}); }); }).catch(() => {});
  sw.addEventListener('controllerchange', () => { if (!had) { had = true; return; } if (next) return; next = true; go(); document.addEventListener('visibilitychange', go); setInterval(go, 1500); });
}
