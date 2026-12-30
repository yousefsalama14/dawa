/* شاشة الفتح: كبسولة أيقونة التطبيق. نصها الأبيض بيكبر ويبقى كارت الدولاب في الرئيسية، ونصها البنفسجي بيبقى شريط التنبيه.
   ولو البيانات اتأخرت فعلًا، النصّين بيبقوا skeleton للرئيسية كلها، ورسالة الانتظار بتظهر جوه الشريط */
window.SPLASH = (() => {
  const B = document.body, el = document.getElementById('splash');
  /* أول فتحة بعد الترقية: الصفحة جديدة وباقي الملفات لسه القديمة. منحرّكش حاجة، ونشيل على جنب أي تعديل مستني يترفع قبل ما القديمة تستبدله (cloud.js بيدمجه) */
  if (!el || getComputedStyle(document.documentElement).getPropertyValue('--splash').trim() !== '2') { try { Object.keys(localStorage).filter(k => /^dawa:[^:]{6,}$/.test(k) && !localStorage.getItem(k + ':old')).forEach(k => localStorage.setItem(k + ':old', localStorage.getItem(k))); } catch (e) {} const nop = () => {}; return { soon: nop, skeleton: nop, say: nop, done: () => { B.className = ''; }, out: c => { B.className = c || 'out'; }, again: () => { B.className = 'wait'; }, fail: nop }; }
  const white = el.querySelector('.pa'), color = el.querySelector('.pb'), sk = el.querySelector('.sk'), msg = document.getElementById('splmsg'), sub = document.getElementById('splsub'), WAIT = msg.textContent, BONE = sub.innerHTML;
  el.querySelectorAll('[hidden]').forEach(x => { x.hidden = false; });
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const CARD = { borderRadius: '28px', backgroundColor: 'rgb(255, 255, 255)', boxShadow: 'rgba(30, 27, 75, 0.07) 0px 8px 24px 0px' };
  const STRIP = { borderRadius: '22px', backgroundColor: 'rgb(75, 71, 168)', boxShadow: 'none' };
  let state = 'logo', timer = 0, byeT = 0;
  /* الـ logo بيفضل ظاهر نص ثانية على الأقل، من أول ما يظهر فعلًا على الشاشة */
  let t0 = performance.now(); requestAnimationFrame(t => { t0 = Math.max(t0, t); });
  const left = ms => Math.max(0, t0 + ms - performance.now()), hold = f => { clearTimeout(timer); timer = setTimeout(f, left(500)); };
  const look = e => { const c = getComputedStyle(e); return { borderRadius: c.borderRadius, backgroundColor: c.backgroundColor, boxShadow: c.boxShadow }; };
  /* بينقل نص الكبسولة لمكان العنصر t ويلبسه شكله. من الـ logo الحركة ليها جزئين داخلين في بعض: الكبسولة بتلف وهي بتتفتح
     (الأبيض يطلع والبنفسجي ينزل، من غير ما يعدّوا فوق بعض)، وبعدها كل نص بيكبر لحد مكانه */
  const mix = (a, b, k) => a + (b - a) * k, soft = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
  const move = (h, t, style, ms) => {
    const big = h.classList.contains('big'), side = h === white ? -1 : 1, was = look(h), o = el.getBoundingClientRect(), r = t.getBoundingClientRect(), L = r.left - o.left, T = r.top - o.top;
    const at = (x, y, w, ht, deg, rad) => ({ left: x - w / 2 + 'px', top: y - ht / 2 + 'px', width: w + 'px', height: ht + 'px', transform: `rotate(${deg}deg)`, borderRadius: rad });
    const to = Object.assign(at(L + r.width / 2, T + r.height / 2, r.width, r.height, 0, style.borderRadius), style), f = [];
    if (ms && big) f.push(Object.assign({ left: h.offsetLeft + 'px', top: h.offsetTop + 'px', width: h.offsetWidth + 'px', height: h.offsetHeight + 'px', transform: 'rotate(0deg)' }, was), to);
    else if (ms) for (let i = 0, n = 24, R = parseFloat(style.borderRadius); i <= n; i++) {
      const s = 1 - Math.pow(1 - i / n, 2.2), p = soft(s / .62), q = soft((s - .3) / .7), a = mix(-40, 42, p), g = a * Math.PI / 180, d = mix(34, 84, p), c = mix(0, R, p), e = mix(28.5, R, p);
      const x = o.width / 2 + side * d * Math.cos(g), y = o.height / 2 + side * d * Math.sin(g);
      f.push(Object.assign(at(mix(x, L + r.width / 2, q), mix(y, T + r.height / 2, q), mix(mix(68, 124, p), r.width, q), mix(mix(57, 74, p), r.height, q), Math.min(0, a), side < 0 ? `${e}px ${c}px ${c}px ${e}px` : `${c}px ${e}px ${e}px ${c}px`), i === 0 ? { backgroundColor: was.backgroundColor } : i === n ? { backgroundColor: style.backgroundColor } : {}));
    }
    h.getAnimations().forEach(x => x.cancel()); Object.assign(h.style, to, { animation: 'none', transformOrigin: '50% 50%' }); h.classList.add('big'); el.classList.add('mv');
    if (ms) h.animate(f, { duration: ms, easing: big ? 'cubic-bezier(.3,.9,.25,1)' : 'linear' });
  };
  const grow = now => {
    clearTimeout(timer); if (state !== 'logo') return; state = 'sk';
    el.classList.add('on'); el.setAttribute('aria-label', msg.textContent);
    const ms = now === true || calm ? 0 : 420; move(white, sk.querySelector('[data-to=a]'), CARD, ms); move(color, sk.querySelector('[data-to=b]'), STRIP, ms);
  };
  const skeleton = now => now === true ? grow(true) : hold(grow);
  /* لو البيانات لسه ماوصلتش بعد الـ logo بشوية */
  const soon = () => { if (state === 'logo' && !timer) timer = setTimeout(skeleton, left(650)); };
  /* رسالة الانتظار جوه الشريط: سطر أساسي وسطر تحته، بنفس مقاس الشريط الحقيقي */
  const say = (t, t2) => { msg.textContent = t || WAIT; if (t2) sub.textContent = t2; else sub.innerHTML = BONE; if (state === 'logo') grow(); else el.setAttribute('aria-label', msg.textContent); };
  /* ملفات الدخول نفسها ماتحمّلتش */
  const fail = () => { say('محتاج نت عشان يفتح', 'هيكمّل لوحده أول ما النت يرجع'); addEventListener('online', () => location.reload()); };
  const bye = () => { el.classList.add('bye'); clearTimeout(byeT); byeT = setTimeout(() => el.classList.remove('bye', 'on'), 260); };
  /* البيانات جاهزة والرئيسية اترسمت تحت: النصّين يروحوا لمكان العناصر الحقيقية، وبعدها الشاشة تظهر */
  const show = () => {
    if (state === 'end') return; state = 'end';
    const a = document.querySelector('#view .gauge'), b = document.querySelector('#view .banner'), ok = a && b && !document.hidden, ms = ok && !calm ? (white.classList.contains('big') ? 340 : 420) : 0;
    if (ok) { move(white, a, look(a), ms); move(color, b, look(b), ms); }
    setTimeout(() => { bye(); B.className = ''; }, ms && ms - 60);
  };
  const done = () => hold(show);
  /* شاشة الدخول أو المفتاح */
  const out = cls => { state = 'end'; hold(() => { bye(); B.className = cls || 'out'; }); };
  /* بعد الدخول على جهاز جديد: الـ skeleton بيظهر لحد ما البيانات توصل */
  const again = () => { clearTimeout(timer); clearTimeout(byeT); el.classList.remove('bye'); state = 'logo'; B.className = 'wait'; msg.textContent = WAIT; sub.innerHTML = BONE; grow(true); };
  try { if (Object.keys(localStorage).some(k => /^dawa:[^:]{6,}$/.test(k))) soon(); } catch (e) {}
  return { soon, skeleton, say, done, out, again, fail };
})();
