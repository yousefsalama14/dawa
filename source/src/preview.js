/* نسخة التجربة جوه Claude: من غير دخول، والتعديلات بتتحفظ على الجهاز بس */
(async () => {
  const KEY = 'dawa-preview';
  let st = {};
  try { st = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  try {
    const cat = await (await fetch('catalog.json', { cache: 'no-store' })).json();
    window.DAWA_BOOT({
      cat, state: st,
      img: id => 'thumbs/' + id + '.jpg',
      save: s => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} },
      account: { email: '', status: () => 'اللي بتعدّله هنا بيتحفظ على الجهاز ده بس' }
    });
  } catch (e) {
    document.getElementById('splmsg').textContent = 'القايمة ماتحمّلتش. افتح الصفحة تاني.';
  }
})();
