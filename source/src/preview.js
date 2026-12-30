/* نسخة التجربة جوه Claude: من غير دخول، والتعديلات بتتحفظ على الجهاز بس. وفيها زرارين يعيدوا شاشة الفتح: عادي وبطيء */
(async () => {
  const KEY = 'dawa-preview';
  let st = {}; SPLASH.soon();
  try { st = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  try {
    const cat = await (await fetch('catalog.json', { cache: 'no-store' })).json();
    window.DAWA_BOOT({
      cat, state: st,
      img: id => 'thumbs/' + id + '.jpg',
      save: s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} },
      account: { email: '', status: () => 'اللي بتعدّله هنا بيتحفظ على الجهاز ده بس' }
    });
    SPLASH.done();
  } catch (e) {
    return SPLASH.say('القايمة ماتحمّلتش', 'افتح الصفحة تاني');
  }
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;z-index:65;left:12px;bottom:calc(var(--navh) + 14px);display:flex;gap:2px;padding:4px;border-radius:999px;background:var(--ink);color:#fff;font-size:12.5px;font-weight:600;box-shadow:0 6px 18px rgba(30,27,75,.3)';
  bar.innerHTML = '<button type="button" style="min-height:36px;padding:0 12px">فتح عادي</button><button type="button" style="min-height:36px;padding:0 12px">فتح بطيء</button>';
  document.body.append(bar);
  const again = slow => {
    const el = document.getElementById('splash'), v = document.getElementById('view');
    document.querySelector('#nav [data-v=home]').click(); v.scrollTop = 0;
    el.className = ''; el.querySelectorAll(':scope > i').forEach(i => { i.getAnimations().forEach(a => a.cancel()); i.removeAttribute('style'); i.classList.remove('big'); });
    document.getElementById('splmsg').textContent = 'بنجهّز الدولاب…'; document.body.className = 'wait';
    const s = document.createElement('script'); s.src = 'splash.js?' + Date.now(); s.onload = () => { SPLASH.soon(); setTimeout(() => SPLASH.done(), slow ? 3500 : 0); }; document.body.append(s);
  };
  bar.children[0].onclick = () => again(false); bar.children[1].onclick = () => again(true);
})();
