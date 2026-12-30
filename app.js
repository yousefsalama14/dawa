/* دولاب الأدوية: الواجهة. البيانات بتيجي من cloud.js (التطبيق) أو preview.js (نسخة التجربة) عن طريق DAWA_BOOT */
(() => {
'use strict';
const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => String(s || '').toLowerCase()
  .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
  .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ڤ/g, 'ف')
  .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
  .replace(/\s+/g, ' ').trim();
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const $ = s => document.querySelector(s);
const P = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  pill: '<rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-35 12 12.5)"/><path d="M9.4 8.6l4.2 6"/>',
  warn: '<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4"/><path d="M12 17.5v.5"/>',
  fam: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.6"/><path d="M15.6 14.3A5 5 0 0 1 21 19"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16"/><path d="M9 3v4"/><path d="M15 3v4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 8v.5"/><path d="M12 11v5"/>',
  note: '<path d="M12 3l9.5 17h-19z"/><path d="M12 10v4"/><path d="M12 17.5v.5"/>',
  back: '<path d="M9 6l6 6-6 6"/>',
  fwd: '<path d="M15 6l-6 6 6 6"/>',
  dots: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  sort: '<path d="M4 7h10"/><path d="M18 7h2"/><circle cx="16" cy="7" r="2"/><path d="M4 17h2"/><path d="M10 17h10"/><circle cx="8" cy="17" r="2"/>',
  x: '<path d="M6 6l12 12"/><path d="M18 6L6 18"/>',
  up: '<path d="M12 19V5"/><path d="M6 11l6-6 6 6"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18"/>',
  img: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  stack: '<rect x="4" y="4" width="16" height="6" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2"/>',
  minus: '<path d="M5 12h14"/>'
};
const ic = (k, cls) => `<svg class="i${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;

let C, IMG, S, SAVE, ACC;
let byId = {}, SEC = {}, PEOPLE = [], PN = {};
const R = { tab: 'home', who: 'all', filter: 'all', sort: 'sec', q: '', aq: '', rx: 0, fam: '', arx: -1, warn: 'all' };
let openId = null, pick = null, toastT = 0, undoFn = null, sheetKind = '', moveTo = '', moveSel = new Set(), moveQ = '', alertsAll = false;
const view = () => $('#view');

/* ---------- البيانات ---------- */
function index() {
  byId = {}; SEC = {};
  C.sections.forEach((s, i) => { SEC[s.id] = Object.assign({ i }, s); });
  C.items.forEach((it, i) => {
    it._i = i; it._a = norm(it.ar); it._e = norm(it.en); it._s = norm(it.short);
    it._n = norm([it.ar, it.en, it.use, it.short].join(' ')); byId[it.id] = it;
  });
  PEOPLE = (C.people || []).concat([{ id: 'home', name: 'البيت' }]);
  PN = {}; PEOPLE.forEach((p, i) => { p._i = i; PN[p.id] = p; });
  C.rx = (C.rx || []).slice().sort((a, b) => a.date < b.date ? 1 : -1);
  if (!R.fam) R.fam = PEOPLE[0].id;
  if (!S.items) S.items = {};
  if (!S.recent) S.recent = [];
}
/* آخر تعديل بيكسب: تعديلك على الجهاز، أو تحديث من Claude جوه القايمة */
function rec(id) { const u = S.items[id], c = C.marks && C.marks[id]; return u && (!c || (u.at || 0) >= (c.at || 0)) ? u : c; }
function mark(id) {
  const m = rec(id), o = (m && m.o) || byId[id].o;
  return { exp: (m && m.exp) || '', out: !!(m && m.out), o: PN[o] ? o : 'home', n: Math.max(1, (m && m.n) || 1) };
}
/* ft = وقت تعديل كل خانة لوحدها، عشان لو جهازين عدّلوا نفس الدوا في خانتين مختلفتين الاتنين يفضلوا */
function setMark(id, patch) {
  const u = S.items[id], m = rec(id) || {}, now = Math.max(Date.now(), (m.at || 0) + 1), n = { exp: m.exp || '', out: !!m.out }, ft = {};
  if (m.o) n.o = m.o;
  if (m.n) n.n = m.n;
  ['exp', 'out', 'o', 'n'].forEach(f => { ft[f] = f in patch ? now : m === u && u.ft && u.ft[f] != null ? u.ft[f] : m.at || 0; });
  S.items[id] = Object.assign(n, patch, { at: now, ft });
}
function persist() { try { SAVE && SAVE(S); } catch (e) {} paint(); }
const own = id => mark(id).o;
const pname = o => (PN[o] || PN.home).name;
function status(exp) {
  if (!/^\d{4}-\d{2}$/.test(exp || '')) return null;
  const [y, m] = exp.split('-').map(Number);
  const days = (new Date(y, m, 0, 23, 59, 59) - new Date()) / 864e5;
  return days < 0 ? 'bad' : days <= 60 ? 'soon' : 'good';
}
const present = id => !!byId[id] && !mark(id).out;
const expired = id => status(mark(id).exp) === 'bad';
/* الفيتامينات وأخرى نوعين بيقسموا الدولاب، و«منتهي» بيجمع المنتهي من الاتنين */
function inFilter(it, f) {
  return f === 'all' ? true : f === 'expired' ? expired(it.id) : f === 'vit' ? !!it.vit : f === 'other' ? !it.vit : false;
}
function stats(who) {
  who = who || 'all';
  const k = { all: 0, expired: 0, vit: 0, other: 0, out: 0, good: [], bad: [], soon: [], none: [], by: {}, badBy: {} };
  PEOPLE.forEach(p => { k.by[p.id] = 0; k.badBy[p.id] = 0; });
  for (const it of C.items) {
    const m = mark(it.id), s = status(m.exp);
    if (m.out) { if (who === 'all' || who === m.o) k.out++; continue; }
    k.by[m.o]++; if (s === 'bad') k.badBy[m.o]++;
    if (who !== 'all' && who !== m.o) continue;
    k.all++; if (it.vit) k.vit++; else k.other++;
    if (s === 'bad') { k.expired++; k.bad.push(it); } else if (s === 'soon') { k.soon.push(it); k.good.push(it); } else if (s === 'good') k.good.push(it); else k.none.push(it);
  }
  const byExp = (a, b) => mark(a.id).exp < mark(b.id).exp ? -1 : 1;
  k.bad.sort(byExp); k.soon.sort(byExp);
  return k;
}
/* التعارض بيتحسب لكل شخص بين أدويته هو وأدوية البيت. كارت واحد لكل تحذير، وجواه لمين */
function mixLive() {
  const people = PEOPLE.filter(p => p.id !== 'home').map(p => p.id), scopes = people.length ? people : ['home'];
  const out = [];
  for (const m of C.mix) {
    const groups = [], seen = new Set();
    for (const p of scopes) {
      const sets = m.sets.map(s => s.filter(id => present(id) && (own(id) === p || own(id) === 'home')));
      const ok = sets.length === 1 ? sets[0].length >= 2 : sets.every(s => s.length >= 1);
      if (!ok) continue;
      const mine = sets.flat().some(id => own(id) === p), who = mine ? p : 'home';
      const live = mine && sets.length > 1 ? sets.map(s => s.some(id => own(id) === p) ? s.filter(id => own(id) === p) : s) : sets;
      const ids = [...new Set(live.flat())], key = ids.slice().sort().join(',');
      if (seen.has(key)) continue;
      seen.add(key); groups.push({ who, ids });
    }
    if (groups.length) {
      groups.sort((a, b) => PN[a.who]._i - PN[b.who]._i);
      out.push(Object.assign({}, m, { groups }));
    }
  }
  return out;
}
/* عدد الشرايط أو العلب: الوحدة على حسب شكل الدوا */
const UNITS = { s: ['شريط واحد', 'شريطين', 'شرايط', 'شريط'], b: ['إزازة واحدة', 'إزازتين', 'إزازات', 'إزازة'], t: ['أنبوبة واحدة', 'أنبوبتين', 'أنابيب', 'أنبوبة'], x: ['علبة واحدة', 'علبتين', 'علب', 'علبة'] };
function qty(it, n) { const u = UNITS[it.u] || UNITS.s; return n === 1 ? u[0] : n === 2 ? u[1] : n <= 10 ? AR(n) + ' ' + u[2] : AR(n) + ' ' + u[3]; }
function bellSig(k) { k = k || stats(); return k.bad.concat(k.soon).map(i => i.id).sort().join(','); }
function bellSeen() { try { return localStorage.getItem('dawa:bell') || ''; } catch (e) { return ''; } }
function seeBell() { try { localStorage.setItem('dawa:bell', bellSig()); } catch (e) {} const d = $('#view .hbtns .dot'); if (d) d.remove(); }
function sanf(n) { return n === 1 ? 'صنف واحد' : n === 2 ? 'صنفين' : n >= 3 && n <= 10 ? AR(n) + ' أصناف' : AR(n) + ' صنف'; }
function monthName(exp) { if (!exp) return ''; const [y, m] = exp.split('-'); return MONTHS[+m - 1] + ' ' + AR(y); }
function rxLabel(r) { const [, m, d] = r.date.split('-'); return 'روشتة ' + AR(+d) + ' ' + MONTHS[+m - 1]; }
function rxOf(id) { return C.rx.find(r => r.items.includes(id)); }
/* أدوية الروشتة اللي لسه في الدولاب وعند صاحبها */
function rxItems(r) { return r.items.filter(id => present(id) && own(id) === (r.who || 'home')); }
function andList(names, max) {
  const shown = names.slice(0, max), rest = names.length - shown.length;
  if (rest > 0) return shown.join(' و') + ' و' + AR(rest) + ' كمان';
  return shown.length > 1 ? shown.slice(0, -1).join('، ') + ' و' + shown[shown.length - 1] : shown.join('');
}
const BADGE = { ok: ['فيتامين', 't-green'], warn: ['بعد تحليل', 't-amber'], short: ['مدته قصيرة', 't-pink'], reuse: ['وقت اللزوم', 't-sky'], rx: ['بروشتة بس', 't-purple'] };
function badge(it) {
  const r = rxOf(it.id);
  if (r) return [rxLabel(r), 't-red'];
  return BADGE[SEC[it.s].g] || null;
}
function pillOf(it) {
  const m = mark(it.id);
  if (m.out) return ['اترمى', 'p-gone'];
  const s = status(m.exp);
  return s === 'bad' ? ['منتهي', 'p-bad'] : s === 'soon' ? ['قرّب يخلص', 'p-soon'] : s === 'good' ? ['لحد ' + monthName(m.exp), 'p-good'] : ['من غير تاريخ', 'p-none'];
}
function pic(it, cls) {
  const u = it.img && IMG(it.id);
  return u ? `<img class="${cls || ''}" src="${esc(u)}" alt="" loading="lazy" decoding="async">` : `<span class="${cls || ''} ph" aria-hidden="true">${ic('pill')}</span>`;
}
/* البحث: الاسم بالظبط الأول، بعدين اللي بيبدأ بيه، بعدين اللي فيه الكلمة، بعدين الاستعمال */
function find(q, list) {
  const n = norm(q); if (!n) return [];
  return list.map(it => {
    const names = [it._a, it._e, it._s]; let sc = -1;
    if (names.includes(n)) sc = 0;
    else if (names.some(x => x.startsWith(n))) sc = 1;
    else if (names.some(x => (' ' + x).includes(' ' + n))) sc = 2;
    else if (names.some(x => x.includes(n))) sc = 3;
    else if (it._n.includes(n)) sc = 4;
    return [sc, it];
  }).filter(x => x[0] >= 0).sort((x, y) => x[0] - y[0] || x[1]._i - y[1]._i).map(x => x[1]);
}
const g = q => 'https://www.google.com/search?q=' + encodeURIComponent(q);
const gi = q => 'https://www.google.com/search?tbm=isch&q=' + encodeURIComponent(q);
const TINT = [['#D6ECFB', '#7CC8F0'], ['#FCE3EC', '#F59EBF'], ['#E7E2FB', '#8B80E8']];
function avatar(p, size) {
  const s = size || 40;
  if (p.id === 'home') return `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true"><path d="M6 19 20 8l14 11v15a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z" fill="#F4A882"/><path d="M4 20 20 7l16 13" stroke="#E8875A" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><rect x="16" y="24" width="8" height="12" rx="2" fill="#fff"/></svg>`;
  if (p.kid) return `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="21" r="14" fill="#5FCB98"/><circle cx="9" cy="10" r="5" fill="#5FCB98"/><circle cx="31" cy="10" r="5" fill="#5FCB98"/><circle cx="15" cy="19" r="2" fill="#1E1B4B"/><circle cx="25" cy="19" r="2" fill="#1E1B4B"/><path d="M15 26 q5 4 10 0" stroke="#1E1B4B" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`;
  const c = TINT[p._i % TINT.length][1];
  return `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="14" r="7.5" fill="${c}"/><path d="M6 36a14 14 0 0 1 28 0z" fill="${c}"/></svg>`;
}
function tileBg(p) { return p.id === 'home' ? '#FCE3D7' : p.kid ? '#D7F3E5' : TINT[p._i % TINT.length][0]; }
const cnt = n => n ? `<span class="n">${AR(n)}</span>` : '';

/* ---------- الشاشات ---------- */
function nav() {
  const t = [['home', 'الرئيسية', 'home'], ['meds', 'الأدوية', 'pill'], ['ask', 'دوّر', 'search'], ['warn', 'التحذيرات', 'warn'], ['fam', 'العيلة', 'fam']];
  $('#nav').innerHTML = t.map(([k, label, i]) => k === 'ask'
    ? `<button class="orb press" data-act="tab" data-v="ask" aria-label="دوّر على دوا"${R.tab === k ? ' aria-current="page"' : ''}>${ic('search')}</button>`
    : `<button data-act="tab" data-v="${k}"${R.tab === k ? ' aria-current="page"' : ''}>${ic(i)}${esc(label)}</button>`).join('');
}

function gauge(k) {
  const L = 282.7, T = k.all || 1, G = k.good.length / T * L, B = k.bad.length / T * L;
  const arc = 'M 20 108 A 90 90 0 0 1 200 108';
  return `<div class="gauge"><div class="g"><svg width="220" height="118" viewBox="0 0 220 118" aria-hidden="true"><defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7FD9AE"/><stop offset="1" stop-color="#7CC8F0"/></linearGradient></defs>
   <path d="${arc}" fill="none" stroke="#E3E6EF" stroke-width="16" stroke-linecap="round"/>
   ${B ? `<path d="${arc}" fill="none" stroke="#EE6A86" stroke-width="16" stroke-dasharray="0 ${G.toFixed(1)} ${B.toFixed(1)} 400"${G ? '' : ' stroke-linecap="round"'}/>` : ''}
   ${G ? `<path d="${arc}" fill="none" stroke="url(#gg)" stroke-width="16" stroke-linecap="round" stroke-dasharray="${G.toFixed(1)} 400"/>` : ''}</svg>
   <div class="v"><b>${AR(k.all)}</b><span>${k.all === 1 ? 'صنف' : k.all > 2 && k.all < 11 ? 'أصناف' : 'صنف'} في الدولاب</span></div></div>
   <div class="mini"><div class="a"><b>${AR(k.good.length)}</b><span>سليم</span></div>
   <button class="b" data-act="alerts"><b>${AR(k.bad.length)}</b><span>منتهي</span></button>
   <button class="c" data-act="alertsnone"><b>${AR(k.none.length)}</b><span>من غير تاريخ</span></button></div></div>`;
}
function home() {
  const k = stats();
  const h = new Date().getHours(), hi = (h >= 4 && h < 12 ? 'صباح الخير' : 'مساء الخير') + (C.owner ? ' يا ' + C.owner : '');
  const alerts = bellSig(k) !== bellSeen();
  let ban;
  if (k.bad.length) ban = ['', `${sanf(k.bad.length)} ${k.bad.length > 2 && k.bad.length < 11 ? 'خلصت' : 'خلص'} صلاحيتها`, andList(k.bad.map(i => i.short), 2), 'شوفهم', 'trash', 'alerts'];
  else if (k.soon.length) ban = ['soon', `${sanf(k.soon.length)} قرّب يخلص`, andList(k.soon.map(i => i.short), 2), 'شوفهم', 'cal', 'alerts'];
  else if (k.none.length) ban = ['', `${sanf(k.none.length)} من غير تاريخ صلاحية`, 'اكتب التاريخ اللي على العلبة عشان أنبهك', 'سجّلها', 'cal', 'alertsnone'];
  else ban = ['ok', 'كل الأدوية صالحة', 'مفيش حاجة منتهية في الدولاب', 'تمام', 'check', 'filter'];
  const rx = C.rx[R.rx] || C.rx[0], rxNow = rx ? rxItems(rx) : [];
  return `<div class="wash"></div><div class="scr">
  <div class="hd"><div class="t"><span class="hi">${esc(hi)}</span><h1>دولابك النهارده</h1></div>
   <div class="hbtns"><button class="rb press" data-act="account" aria-label="الحساب">${ic('user')}</button>
   <button class="rb press" data-act="alerts" aria-label="التنبيهات">${ic('bell')}${alerts ? '<span class="dot"></span>' : ''}</button></div></div>
  <button class="srch press" data-act="tab" data-v="ask">${ic('search')}<span>دوّر على دوا في الدولاب أو برّاه</span></button>
  ${gauge(k)}
  <button class="banner ${ban[0]} press" data-act="${ban[5]}" data-v="all"><span class="ic">${ic(ban[4])}</span><span class="tx"><strong>${esc(ban[1])}</strong><span>${esc(ban[2])}</span></span><span class="go">${esc(ban[3])}</span></button>
  <div class="blk"><div class="st2"><h2>أهل البيت</h2><button data-act="filter" data-v="all">كل الأدوية</button></div>
   <div class="tiles">${PEOPLE.slice(0, 4).map(p => `<button class="tile press" style="background:${tileBg(p)}" data-act="person" data-v="${p.id}">${k.badBy[p.id] ? '<span class="tdot" aria-label="فيه دوا منتهي"></span>' : ''}${avatar(p)}<b>${esc(p.name)}</b><span>${k.by[p.id] ? sanf(k.by[p.id]) : 'لسه مفيش'}</span></button>`).join('')}</div></div>
  ${rx ? `<div class="blk"><div class="st2"><h2>الروشتات</h2><button data-act="person" data-v="${rx.who || 'home'}">كل أدوية ${esc(pname(rx.who))}</button></div>
   <div class="rx">${C.rx.slice(0, 3).map((r, i) => { const [, m, d] = r.date.split('-'); return `<button class="rxp press${r === rx ? ' on' : ''}" data-act="rx" data-v="${i}" aria-pressed="${r === rx}"><b>${AR(+d)}</b><span>${MONTHS[+m - 1]}</span></button>`; }).join('')}
   <button class="tx" data-act="famrx" style="text-align:right"><strong>${esc(rxLabel(rx))} · ${esc(pname(rx.who))}</strong><span>${rxNow.length ? esc(rxNow.map(id => byId[id].short).join('، ')) : 'مفيش أدوية من الروشتة دي في الدولاب دلوقتي'}</span></button></div></div>` : ''}
  </div>`;
}

const FILTERS = [['all', 'الكل'], ['expired', 'منتهي'], ['vit', 'فيتامينات'], ['other', 'أخرى'], ['out', 'اترمى']];
function medsList() {
  const k = stats(R.who);
  let list = C.items.filter(it => {
    const m = mark(it.id);
    if (R.who !== 'all' && m.o !== R.who) return false;
    if (R.filter === 'out') return m.out;
    return !m.out && inFilter(it, R.filter);
  });
  const searching = !!norm(R.q);
  if (searching) list = find(R.q, list);
  else if (R.sort === 'name') list.sort((a, b) => a.ar.localeCompare(b.ar, 'ar'));
  else if (R.sort === 'exp') list.sort((a, b) => (mark(a.id).exp || '9999') < (mark(b.id).exp || '9999') ? -1 : 1);
  let html = '', last = '';
  for (const it of list) {
    if (!searching && R.sort === 'sec' && (R.filter === 'all' || R.filter === 'vit' || R.filter === 'other') && it.s !== last) {
      last = it.s; const n = list.filter(x => x.s === it.s).length;
      html += `<div class="gh"><b>${esc(SEC[it.s].title)}</b><span>${sanf(n)}</span></div>`;
    }
    const [pl, pc] = pillOf(it), b = badge(it), o = own(it.id), m = mark(it.id);
    html += `<button class="card press${m.out ? ' gone' : expired(it.id) ? ' bad' : ''}" data-act="med" data-v="${it.id}"><span class="pic">${pic(it)}${b ? `<span class="tag ${b[1]}">${esc(b[0])}</span>` : ''}${R.who === 'all' && o !== 'home' ? `<span class="own">${esc(pname(o))}</span>` : ''}${m.n > 1 && !m.out ? `<span class="qty">${esc(qty(it, m.n))}</span>` : ''}</span>
     <span class="nm"><strong>${esc(it.ar)}</strong>${it.en ? `<span class="en">${esc(it.en)}</span>` : ''}</span>
     <span class="ft"><span class="pill ${pc}">${esc(pl)}</span><span class="arw">${ic('fwd')}</span></span></button>`;
  }
  if (!list.length) {
    if (searching) {
      const all = find(R.q, C.items), here = all.filter(it => present(it.id));
      html = here.length ? `<div class="empty"><b>«${esc(R.q)}» مش في الفلتر ده</b><span>بس موجود في الدولاب.</span><button class="bt pri press" data-act="clearf" style="width:100%">اعرضه في كل الأدوية</button></div>`
        : all.length ? `<div class="empty"><b>«${esc(R.q)}» اترمى قبل كده</b><span>تقدر ترجّعه للدولاب من صفحته.</span><button class="bt pri press" data-act="showout" style="width:100%">شوفه في «اترمى»</button></div>`
        : notFound(R.q, true);
    } else html = R.who !== 'all' && R.filter === 'all' ? emptyPerson(R.who, true) : `<div class="empty"><b>مفيش أدوية هنا</b><span>جرّب فلتر تاني.</span></div>`;
  }
  return { html, k };
}
function emptyPerson(o, inGrid) {
  return `<div class="empty"${inGrid ? '' : ' style="box-shadow:none"'}><b>لسه مفيش أدوية ل${esc(pname(o))}</b><span>كل الأدوية بتبدأ في «البيت». انقل الأدوية بتاعة ${esc(pname(o))} من هنا، أو من «لمين الدوا ده؟» في صفحة أي دوا.</span>${o !== 'home' ? `<button class="bt pri press" data-act="move" data-v="${o}" style="width:100%">${ic('plus')}انقل أدوية ل${esc(pname(o))}</button>` : ''}</div>`;
}
function notFound(q, inGrid) {
  return `<div class="${inGrid ? 'empty' : 'glass nf'}"><b>«${esc(q)}» مش في الدولاب</b><p>تقدر تدوّر عليه في Google وتشوف صور العلبة.</p>
  <div class="btns" style="width:100%"><a class="bt pri press" href="${g(q + ' دواء')}" target="_blank" rel="noopener" data-act="seen" data-v="${esc(q)}">${ic('web')}دوّر عليه</a><a class="bt sec press" href="${gi(q + ' علبة دواء')}" target="_blank" rel="noopener" data-act="seen" data-v="${esc(q)}">${ic('img')}صور العلبة</a></div>${inGrid ? '<p class="disc" style="margin:0">اتأكد من النشرة أو الصيدلي قبل ما تاخد أي دوا.</p>' : ''}</div>`;
}
function whoRow(act, cur, withAll) {
  const list = (withAll ? [{ id: 'all', name: 'الكل' }] : []).concat(PEOPLE);
  return `<div class="seg" role="group" aria-label="لمين">${list.map(p => `<button data-act="${act}" data-v="${p.id}" aria-pressed="${cur === p.id}">${esc(p.name)}</button>`).join('')}</div>`;
}
function meds() {
  const { html, k } = medsList();
  const n = { all: k.all, expired: k.expired, vit: k.vit, other: k.other, out: k.out };
  const sub = !k.all ? (R.who === 'all' ? 'الدولاب فاضي' : 'لسه مفيش أدوية ل' + pname(R.who)) : R.who === 'all' ? `${sanf(k.all)} في الدولاب` : R.who === 'home' ? `${sanf(k.all)} للبيت كله` : `${sanf(k.all)} ل${pname(R.who)}`;
  return `<div class="scr">
  <div class="hd big"><div class="t"><h1>أدويتك</h1><span class="sub">${esc(sub)}</span></div><button class="rb sq press" data-act="sort" aria-label="الترتيب">${ic('sort')}</button></div>
  <div class="sticky" id="mst">
   <label class="srch">${ic('search')}<input id="mq" type="search" enterkeyhint="search" placeholder="اسم الدوا أو استعماله" value="${esc(R.q)}" autocomplete="off"><button class="x" data-act="clearq" aria-label="امسح"${R.q ? '' : ' hidden'}>${ic('x')}</button></label>
   ${whoRow('who', R.who, true)}
   <div class="chips" id="chips">${FILTERS.map(([f, l]) => `<button class="chip" data-act="chip" data-v="${f}" aria-pressed="${R.filter === f}">${esc(l)}${cnt(n[f])}</button>`).join('')}</div></div>
  <div class="grid" id="mgrid">${html}</div></div>`;
}

function ask() {
  return `<div class="ask"><div class="bgw"></div><div class="scr">
  <div class="hero" id="ahero"${R.aq ? ' hidden' : ''}><div class="big-orb" aria-hidden="true"><i></i><i></i><u></u></div><h1>دوّر على أي دوا</h1><p>لو في الدولاب هيطلعلك هنا بمعلوماته وتحذيراته، ولو مش موجود هفتحلك بحث Google عليه.</p></div>
  <form class="askbar" id="aform"><input id="aq" type="search" enterkeyhint="search" placeholder="اكتب اسم الدوا…" value="${esc(R.aq)}" autocomplete="off" aria-label="اسم الدوا"><button type="button" class="x" data-act="clearaq" aria-label="امسح"${R.aq ? '' : ' hidden'}>${ic('x')}</button><button class="go press" aria-label="دوّر">${ic('up')}</button></form>
  <div id="ares">${askResults()}</div>
  <p class="disc">اللي برّه الدولاب بيتفتح في Google. اتأكد من النشرة أو الصيدلي قبل أي دوا.</p></div></div>`;
}
function askResults() {
  if (!norm(R.aq)) return S.recent.length ? `<div class="blk"><span class="lbl">آخر حاجات دوّرت عليها</span><div class="recent">${S.recent.map(r => `<button class="press" data-act="recent" data-v="${esc(r)}">${esc(r)}</button>`).join('')}</div></div>` : '';
  const hits = find(R.aq, C.items), here = hits.filter(it => present(it.id)), gone = hits.filter(it => !present(it.id));
  return (here.length ? `<div class="blk"><span class="lbl">في الدولاب · ${sanf(here.length)}</span><div class="rows">${here.slice(0, 30).map(it => row(it)).join('')}</div></div>` : notFound(R.aq, false))
    + (gone.length ? `<div class="blk"><span class="lbl">اترمى قبل كده</span><div class="rows gonerows">${gone.slice(0, 10).map(it => row(it)).join('')}</div></div>` : '');
}
function row(it, sub) {
  const [pl, pc] = pillOf(it), o = own(it.id);
  const second = sub || (o !== 'home' ? pname(o) + (it.en ? ' · ' : '') : '') + (it.en || it.use);
  return `<button class="row" data-act="med" data-v="${it.id}">${pic(it, 'th')}<span class="tx"><strong>${esc(it.ar)}</strong><span class="s">${esc(second)}</span></span><span class="side"><span class="pill ${pc}">${esc(pl)}</span></span></button>`;
}

function whoLabel(w) { return w === 'home' ? 'أدوية البيت' : 'ل' + pname(w); }
function warn() {
  const all = mixLive(), list = all.filter(m => R.warn === 'all' || m.kind === R.warn);
  const nNo = all.filter(m => m.kind === 'no').length;
  return `<div class="scr">
  <div class="hd big"><div class="t"><h1>التحذيرات</h1><span class="sub">${AR(all.length)} تحذير بين أدوية الدولاب</span></div></div>
  <p class="note">التعارض بيتحسب بين أدوية الشخص الواحد وأدوية البيت، لأن أدوية شخصين مختلفين مش هتتاخد مع بعض. «ممنوع مع بعض» يعني متاخدهمش في نفس الفترة من غير الدكتور، و«بفرق وقت» يعني خلّي بينهم وقت.</p>
  <div class="chips">${[['all', 'الكل', all.length], ['no', 'ممنوع مع بعض', nNo], ['gap', 'بفرق وقت', all.length - nNo]].map(([v, l, n]) => `<button class="chip" data-act="wchip" data-v="${v}" aria-pressed="${R.warn === v}">${l}${cnt(n)}</button>`).join('')}</div>
  ${list.length ? list.map(m => `<article class="mix"><div class="top"><h3>${esc(m.title)}</h3><span class="pill ${m.kind === 'no' ? 'k-no' : 'k-gap'}">${m.kind === 'no' ? 'ممنوع مع بعض' : 'بفرق وقت'}</span></div>
   ${m.groups.map(gr => `<div class="grp"><span class="whof">${esc(whoLabel(gr.who))}</span><div class="meds">${gr.ids.map(medChip).join('')}</div></div>`).join('')}<p>${esc(m.why)}</p></article>`).join('') : `<div class="empty"><b>مفيش تحذيرات هنا</b><span>مفيش أدوية في الدولاب بتتعارض مع بعض في القسم ده.</span></div>`}
  </div>`;
}
function medChip(id) { const it = byId[id]; return `<button class="med press" data-act="med" data-v="${id}">${pic(it)}${esc(it.short)}</button>`; }

function fam() {
  const o = R.fam, p = PN[o] || PN.home, k = stats(o);
  const items = C.items.filter(it => !mark(it.id).out && own(it.id) === o);
  const rxs = C.rx.filter(r => (r.who || 'home') === o), sel = rxs[R.arx];
  const list = sel ? items.filter(it => rxItems(sel).includes(it.id)) : items;
  const kidSec = p.kid ? SEC[Object.keys(SEC).find(s => C.items.some(it => it.s === s && it.o === o))] : null;
  const wash = p.id === 'home' ? '#FCE3D7' : p.kid ? '#D7F3E5' : TINT[p._i % TINT.length][0];
  return `<div class="wash" style="background:linear-gradient(180deg,${wash} 0%,var(--bg) 70%)"></div><div class="scr">
  <div class="hd big"><div class="t"><h1>أدوية ${esc(p.name)}</h1><span class="sub">${items.length ? sanf(items.length) + ' في الدولاب' : 'لسه مفيش أدوية'}${k.bad.length ? ' · ' + AR(k.bad.length) + ' منتهي' : ''}</span></div>${o !== 'home' ? `<button class="rb sq press" data-act="move" data-v="${o}" aria-label="انقل أدوية ل${esc(p.name)}">${ic('plus')}</button>` : ''}</div>
  ${whoRow('fam', o, false)}
  ${rxs.length ? `<div class="chips"><button class="chip" data-act="arx" data-v="-1" aria-pressed="${R.arx === -1}">الكل${cnt(items.length)}</button>${rxs.map((r, i) => `<button class="chip" data-act="arx" data-v="${i}" aria-pressed="${R.arx === i}">${esc(rxLabel(r))}${cnt(rxItems(r).length)}</button>`).join('')}</div>` : ''}
  ${list.length ? `<div class="rows">${list.map(it => { const r = rxOf(it.id), [pl, pc] = pillOf(it); return `<button class="row" data-act="med" data-v="${it.id}">${pic(it, 'th')}<span class="tx"><strong>${esc(it.ar)}</strong><span class="s">${esc(it.use)}</span></span><span class="side">${expired(it.id) ? `<span class="pill ${pc}">${esc(pl)}</span>` : r ? `<span class="pill t-red">${esc(rxLabel(r))}</span>` : `<span class="pill ${pc}">${esc(pl)}</span>`}</span></button>`; }).join('')}</div>` : sel ? '<div class="empty"><b>مفيش أدوية من الروشتة دي في الدولاب دلوقتي</b></div>' : emptyPerson(o, false)}
  ${o === 'home' && items.length ? '<p class="note">دي الأدوية المشتركة اللي أي حد في البيت ممكن يستعملها. لو دوا منهم بتاع حد معين، افتحه واختار «لمين الدوا ده؟».</p>' : ''}
  ${kidSec && kidSec.rule ? `<div class="box">${esc(kidSec.rule)}</div><p class="note">جرعات أدوية الأطفال متكتبتش هنا عن قصد: خليك على اللي الصيدلي أو الدكتور كتبه على العلبة.</p>` : ''}
  </div>`;
}

/* ---------- تفاصيل الدوا ---------- */
function detail(id) {
  const it = byId[id], m = mark(id), sec = SEC[it.s], st = status(m.exp), b = badge(it), bad = st === 'bad' && !m.out;
  const live = mixLive().map(x => ({ x, gr: x.groups.find(gr => gr.ids.includes(id)) })).filter(o => o.gr);
  const [pl, pc] = pillOf(it);
  return `<div class="pv"><div class="scr">
  <div class="pbar"><button class="rb sq press" data-act="back" aria-label="رجوع">${ic('back')}</button><span>تفاصيل الدوا</span><button class="rb sq press" data-act="more" data-v="${id}" aria-label="خيارات">${ic('dots')}</button></div>
  <button class="hero2" data-act="zoom" data-v="${id}" aria-label="كبّر صورة العلبة"${it.img ? '' : ' disabled'}>${pic(it)}</button>
  ${bad ? `<div class="expbox">${ic('warn')}<span><b>الدوا ده منتهي من ${esc(monthName(m.exp))}</b><span>متاخدهوش، وارميه.</span></span></div>` : ''}
  <div class="dn"><h1>${esc(it.ar)}</h1>${it.en ? `<span class="en">${esc(it.en)}</span>` : ''}
   <div class="tags">${b ? `<span class="pill ${b[1]}">${esc(b[0])}</span>` : ''}<span class="pill ${pc}">${esc(pl)}</span></div></div>
  <div class="whobox"><span class="lbl">لمين الدوا ده؟</span>${whoRow('setwho', m.o, false)}</div>
  <div class="info">
   <div class="ir"><span class="ic" style="background:var(--skyll);color:var(--sky)">${ic('info')}</span><span class="tx"><span>بيستعمل في إيه</span><b>${esc(it.use || '—')}</b></span></div>
   <div class="ir"><span class="ic" style="background:var(--purplel);color:var(--purple)">${ic('pill')}</span><span class="tx"><span>الجرعة</span><b>${esc(it.dose || '—')}</b></span></div>
   <div class="ir"><span class="ic" style="background:var(--amberl);color:var(--amber)">${ic('cal')}</span><span class="tx"><span>الصلاحية</span><b>${m.exp ? esc(monthName(m.exp)) + (st === 'bad' ? ' · منتهي' : st === 'soon' ? ' · قرّب يخلص' : '') : 'مش مكتوبة لسه'}</b></span><button class="lk" data-act="picker">${m.exp ? 'غيّرها' : 'اكتبها'}</button></div>
   ${m.out ? '' : `<div class="ir"><span class="ic" style="background:var(--greenl);color:var(--green)">${ic('stack')}</span><span class="tx"><span>العدد في الدولاب</span><b id="qtyv" aria-live="polite">${esc(qty(it, m.n))}</b></span><span class="step"><button data-act="qty" data-v="-1" aria-label="أقل"${m.n <= 1 ? ' disabled' : ''}>${ic('minus')}</button><button data-act="qty" data-v="1" aria-label="أكتر"${m.n >= 99 ? ' disabled' : ''}>${ic('plus')}</button></span></div>`}
   ${it.note ? `<div class="ir"><span class="ic" style="background:var(--pinkl);color:var(--redd)">${ic('note')}</span><span class="tx"><span>انتبه</span><b>${esc(it.note)}</b></span></div>` : ''}
  </div>
  ${live.length ? `<div class="warn"><strong>خلّي بالك مع أدوية الدولاب</strong>${live.map(({ x, gr }) => { const o = gr.ids.filter(z => z !== id); return `<div class="wi"><div class="top"><b>${esc(x.title)}</b><span class="pill ${x.kind === 'no' ? 'k-no' : 'k-gap'}">${x.kind === 'no' ? 'ممنوع مع بعض' : 'بفرق وقت'}</span></div><p>${esc(x.why)}</p>${o.length ? `<div class="meds">${o.slice(0, 4).map(medChip).join('')}${o.length > 4 ? `<span class="med more">+${AR(o.length - 4)} كمان</span>` : ''}</div>` : ''}</div>`; }).join('')}</div>` : ''}
  ${sec && sec.rule ? `<div class="rule"><b>${esc(sec.title)}</b><p>${esc(sec.rule)}</p></div>` : ''}
  <p class="note">الجرعات من على العلب أو نشرات الأدوية. لو عندك مرض مزمن أو بتاخد أدوية تانية، اسأل الصيدلي.</p>
  </div></div>
  <div class="pact">${bad
    ? `<button class="bt sec press" data-act="picker">غيّر الصلاحية</button><button class="bt red press" data-act="toss" data-v="${id}">${ic('trash')}ارميه</button>`
    : `<button class="bt danger press" data-act="toss" data-v="${id}">${m.out ? 'رجّعه للدولاب' : 'رميته'}</button><button class="bt pri press" data-act="picker">${m.exp ? 'غيّر الصلاحية' : 'سجّل الصلاحية'}</button>`}</div>`;
}

/* ---------- الطبقات والرجوع: زرار الرجوع بيقفل اللي مفتوح بدل ما يخرج من التطبيق ---------- */
let layers = 0, skipPop = 0;
function pushLayer(replace) {
  try { if (replace && layers) history.replaceState({ dawa: layers }, ''); else { history.pushState({ dawa: layers + 1 }, ''); layers++; } } catch (e) {}
}
function uiClose() {
  if (layers > 0) { try { history.back(); return; } catch (e) {} }
  closeTop();
}
function closeTop() {
  if ($('#lb').classList.contains('on')) $('#lb').classList.remove('on');
  else if (sheetKind) closeSheet();
  else if (openId) closeDetail();
}
addEventListener('popstate', () => { if (skipPop) { skipPop--; return; } layers = Math.max(0, layers - 1); closeTop(); });
function unwind() { if (layers > 0) { skipPop++; try { history.go(-layers); } catch (e) { skipPop--; } layers = 0; } }

function openDetail(id) {
  if (!byId[id]) return;
  const replace = !!sheetKind; if (sheetKind) closeSheet();
  if (!openId) pushLayer(replace); else if (replace) pushLayer(true);
  openId = id;
  const p = $('#page'); p.innerHTML = detail(id); p.classList.add('on'); p.removeAttribute('inert'); p.setAttribute('aria-hidden', 'false');
  const pv = p.querySelector('.pv'); if (pv) pv.scrollTop = 0;
}
function closeDetail() {
  openId = null; const p = $('#page'); p.classList.remove('on'); p.setAttribute('inert', ''); p.setAttribute('aria-hidden', 'true');
}

/* ---------- الشيتات ---------- */
function openSheet(kind, html) {
  if (!sheetKind) pushLayer(false);
  sheetKind = kind; const s = $('#sheet');
  $('#toast').classList.remove('on');
  s.innerHTML = '<div class="grab"></div>' + html; s.classList.add('on'); $('#shade').classList.add('on'); s.removeAttribute('inert'); s.setAttribute('aria-hidden', 'false'); s.scrollTop = 0;
}
function closeSheet() { sheetKind = ''; const s = $('#sheet'); s.classList.remove('on'); $('#shade').classList.remove('on'); s.setAttribute('inert', ''); s.setAttribute('aria-hidden', 'true'); s.style.transform = ''; }
const shHead = (t, sub) => `<div class="shh"><div class="t"><b>${t}</b>${sub ? `<span>${sub}</span>` : ''}</div><button class="rb sq" data-act="close" aria-label="قفل">${ic('x')}</button></div>`;
function pickerHtml() {
  const it = byId[openId], now = new Date().getFullYear(), years = [];
  for (let y = now - 2; y <= now + 7; y++) years.push(y);
  return shHead('صلاحية ' + esc(it.short), 'اختار الشهر والسنة المكتوبين على العلبة') +
  `<div class="shc"><div class="years" id="yrs">${years.map(y => `<button data-act="py" data-v="${y}" aria-pressed="${pick.y === y}">${AR(y)}</button>`).join('')}</div>
  <div class="months">${MONTHS.map((n, i) => `<button data-act="pm" data-v="${i + 1}" aria-pressed="${pick.m === i + 1}"><b>${AR(i + 1)}</b><span>${n}</span></button>`).join('')}</div>
  <div class="btns">${mark(openId).exp ? '<button class="bt danger press" data-act="pclear">امسح التاريخ</button>' : ''}<button class="bt pri press" data-act="psave"${pick.m ? '' : ' disabled style="opacity:.5"'}>${pick.m ? 'حفظ: ' + MONTHS[pick.m - 1] + ' ' + AR(pick.y) : 'اختار الشهر'}</button></div></div>`;
}
function centerIn(row, on) { if (on && row) { const a = on.getBoundingClientRect(), b = row.getBoundingClientRect(); row.scrollLeft += (a.left + a.width / 2) - (b.left + b.width / 2); } }
function openPicker() {
  const e = mark(openId).exp;
  pick = e ? { y: +e.slice(0, 4), m: +e.slice(5) } : { y: new Date().getFullYear() + 1, m: 0 };
  openSheet('pick', pickerHtml());
  centerIn($('#yrs'), $('#yrs [aria-pressed=true]'));
}
function reSheet(html) { const s = $('#sheet'), y = s.scrollTop, sx = $('#yrs') && $('#yrs').scrollLeft; s.innerHTML = '<div class="grab"></div>' + html; s.scrollTop = y; if ($('#yrs')) $('#yrs').scrollLeft = sx; }
function alertsHtml() {
  const k = stats();
  const rowsOf = (list, pickIt) => list.map(it => { const m = mark(it.id); return `<button class="row" data-act="${pickIt ? 'medpick' : 'med'}" data-v="${it.id}">${pic(it, 'th')}<span class="tx"><strong>${esc(it.ar)}</strong><span class="s">${m.exp ? esc(monthName(m.exp)) : 'دوس واكتب التاريخ اللي على العلبة'}${m.o !== 'home' ? ' · ' + esc(pname(m.o)) : ''}</span></span><span class="chev">${ic('fwd')}</span></button>`; }).join('');
  const grp = (title, list, extra) => list.length ? `<div class="sgrp"><b>${title} · ${sanf(list.length)}</b><div class="rows">${extra || rowsOf(list)}</div></div>` : '';
  const none = k.bad.length + k.soon.length + k.none.length === 0;
  const noneRows = alertsAll ? rowsOf(k.none, true) : rowsOf(k.none.slice(0, 3), true) + (k.none.length > 3 ? `<button class="row more" data-act="alertsall">اعرض الـ${AR(k.none.length)} كلهم</button>` : '');
  return shHead('التنبيهات', k.bad.length ? 'ارمي المنتهي، ومتستعملهوش' : 'الصلاحية في الدولاب') +
  `<div class="shc">${none ? '<div class="empty" style="box-shadow:none"><b>كله تمام</b><span>مفيش حاجة منتهية أو قرّبت تخلص.</span></div>' : ''}
  ${grp('خلصت صلاحيتها', k.bad)}${grp('قرّبت تخلص (خلال شهرين)', k.soon)}<div id="nonegrp">${grp('من غير تاريخ صلاحية', k.none, noneRows)}</div></div>`;
}
function accountHtml() {
  const a = ACC || {};
  return shHead('الحساب', 'دولاب الأدوية') +
  `<div class="shc"><div class="acct"><span class="av">${ic('user')}</span><span class="tx"><b class="en" style="text-align:right">${esc(a.email || 'نسخة تجربة')}</b><span>${esc(a.status ? a.status() : '')}</span></span></div>
  <div class="box">قايمة الأدوية متحدثة لحد <b>${esc(dateAr(C.updated))}</b>. عشان تزوّد دوا جديد، صوّر العلبة وابعتها لـ Claude.</div>
  ${a.signOut ? '<button class="bt danger press" data-act="signout" style="width:100%">خروج من الحساب</button>' : ''}
  <p class="note">الجرعات اللي هنا من على العلب أو نشرات الأدوية، ومش بديل عن الدكتور أو الصيدلي.</p></div>`;
}
function dateAr(d) { if (!d) return ''; const [y, m, dd] = d.split('-'); return AR(+dd) + ' ' + MONTHS[+m - 1] + ' ' + AR(y); }
function sortHtml() {
  const o = [['sec', 'حسب القسم'], ['exp', 'الأقرب في الانتهاء'], ['name', 'حسب الاسم']];
  return shHead('ترتيب الأدوية') + `<div class="shc">${o.map(([v, l]) => `<button class="opt" data-act="sortv" data-v="${v}" aria-pressed="${R.sort === v}">${l}<span class="ck"></span></button>`).join('')}</div>`;
}
function moreHtml(id) {
  const it = byId[id], q = it.en || it.ar;
  return shHead(esc(it.ar), 'معلومات من برّه التطبيق') +
  `<div class="shc"><a class="opt" href="${g(q + ' دواء')}" target="_blank" rel="noopener">دوّر عليه في Google${ic('web')}</a><a class="opt" href="${gi(q)}" target="_blank" rel="noopener">صور العلبة على Google${ic('img')}</a></div>`;
}
/* نقل أدوية كتير لشخص مرة واحدة */
function moveList() {
  let list = C.items.filter(it => !mark(it.id).out && own(it.id) !== moveTo);
  if (norm(moveQ)) list = find(moveQ, list);
  const homeL = list.filter(it => own(it.id) === 'home'), other = list.filter(it => own(it.id) !== 'home');
  const rowHtml = it => { const on = moveSel.has(it.id), o = own(it.id), bad = expired(it.id); return `<button class="row sel" data-act="mvt" data-v="${it.id}" aria-pressed="${on}">${pic(it, 'th')}<span class="tx"><strong>${esc(it.ar)}</strong><span class="s">${o === 'home' ? (it.en || it.use) : 'دلوقتي بتاع ' + esc(pname(o))}</span></span>${bad ? '<span class="pill p-bad">منتهي</span>' : ''}<span class="cb">${on ? ic('check') : ''}</span></button>`; };
  if (!list.length) return '<div class="empty" style="box-shadow:none"><b>مفيش أدوية بالاسم ده</b></div>';
  return (homeL.length ? `<div class="sgrp"><b>في البيت · ${sanf(homeL.length)}</b><div class="rows">${homeL.map(rowHtml).join('')}</div></div>` : '')
    + (other.length ? `<div class="sgrp"><b>عند حد تاني · ${sanf(other.length)}</b><div class="rows">${other.map(rowHtml).join('')}</div></div>` : '');
}
function moveBar() {
  const n = moveSel.size, name = esc(pname(moveTo));
  return `<button class="bt pri press" data-act="mvsave"${n ? '' : ' disabled'}>${n ? 'انقل ' + sanf(n) + ' ل' + name : 'علّم على دوا أو أكتر'}</button>`;
}
function moveHtml() {
  const name = esc(pname(moveTo));
  return shHead('انقل أدوية ل' + name, 'علّم على الأدوية اللي بتاعة ' + name) +
  `<div class="shc"><label class="srch mvs">${ic('search')}<input id="mvq" type="search" placeholder="دوّر في الأدوية" value="${esc(moveQ)}" autocomplete="off"></label>
  <div id="mvlist" class="shc">${moveList()}</div>
  <div class="mvbar" id="mvbar">${moveBar()}</div></div>`;
}

/* ---------- الرسم ---------- */
function screen() {
  return R.tab === 'meds' ? meds() : R.tab === 'ask' ? ask() : R.tab === 'warn' ? warn() : R.tab === 'fam' ? fam() : home();
}
function paint(keepScroll = true) {
  const v = view(), y = v.scrollTop;
  v.innerHTML = screen(); nav();
  if (keepScroll) v.scrollTop = y;
  v.querySelectorAll('.chips').forEach(row => centerIn(row, row.querySelector('[aria-pressed=true]')));
  if (openId) { const pv = $('#page .pv'), py = pv ? pv.scrollTop : 0; $('#page').innerHTML = detail(openId); const n = $('#page .pv'); if (n) n.scrollTop = py; }
  if (sheetKind === 'alerts') reSheet(alertsHtml());
  lift();
}
function go(tab, focus) {
  R.tab = tab; unwind(); closeDetail(); closeSheet(); $('#lb').classList.remove('on'); paint(false); view().scrollTop = 0;
  if (focus) { const i = $(focus); if (i) i.focus(); }
}
function lift() { const s = $('#mst'); if (s) s.classList.toggle('lift', s.getBoundingClientRect().top <= 1 && view().scrollTop > 60); }
function toast(msg, undo) {
  const t = $('#toast'); undoFn = undo || null;
  t.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button data-act="undo">${ic('undo')} تراجع</button>` : ''}`;
  t.classList.toggle('up', !!openId); t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), undo ? 5000 : 2600);
}
function addRecent(q) {
  q = String(q || '').trim(); if (!q || byId[q]) return;
  S.recent = [q].concat(S.recent.filter(x => norm(x) !== norm(q))).slice(0, 8); S.rat = Math.max(Date.now(), (S.rat || 0) + 1); try { SAVE && SAVE(S); } catch (e) {}
}
/* التراجع تعديل جديد بالقيم القديمة، عشان يوصل لباقي الأجهزة زي أي تعديل */
function snapshot(ids) { const old = {}; ids.forEach(id => { const m = rec(id) || {}; old[id] = { exp: m.exp || '', out: !!m.out, o: m.o, n: m.n }; }); return () => { ids.forEach(id => setMark(id, old[id])); persist(); }; }
/* العدد: دوسة بتزوّد واحد، والضغطة المطوّلة بتزوّد بسرعة */
let holdT = 0, holdI = 0, held = false;
function stepQty(d) {
  if (!openId || mark(openId).out) return false;
  const it = byId[openId], cur = mark(openId).n, n = Math.min(99, Math.max(1, cur + d));
  if (n === cur) return false;
  setMark(openId, { n });
  const v = $('#qtyv'); if (v) v.textContent = qty(it, n);
  document.querySelectorAll('#page [data-act=qty]').forEach(b => { b.disabled = +b.dataset.v < 0 ? n <= 1 : n >= 99; });
  return true;
}
document.addEventListener('pointerdown', e => {
  const b = e.target.closest('[data-act=qty]'); if (!b || b.disabled) return;
  held = false; const d = +b.dataset.v; clearTimeout(holdT); clearInterval(holdI);
  holdT = setTimeout(() => { held = true; holdI = setInterval(() => { if (!stepQty(d)) clearInterval(holdI); }, 110); }, 450);
});
const stopHold = () => { clearTimeout(holdT); clearInterval(holdI); if (held) persist(); };
document.addEventListener('pointerup', stopHold); document.addEventListener('pointercancel', stopHold);
/* قفل الشيت بعد حفظ: لو فيه رجوع في الـ history نرجع خطوة */
function doneSheet() { if (layers > 0) uiClose(); else closeSheet(); }

/* ---------- الأحداث ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const a = el.dataset.act, v = el.dataset.v;
  switch (a) {
    case 'tab': go(v, v === 'ask' ? '#aq' : null); break;
    case 'filter': R.filter = v; R.who = 'all'; R.q = ''; go('meds'); break;
    case 'clearf': R.filter = 'all'; R.who = 'all'; paint(false); break;
    case 'showout': R.filter = 'out'; R.who = 'all'; R.q = ''; paint(false); break;
    case 'person': R.fam = v; R.arx = -1; go('fam'); break;
    case 'who': R.who = v; paint(); break;
    case 'fam': R.fam = v; R.arx = -1; paint(false); break;
    case 'chip': R.filter = v; paint(); break;
    case 'wchip': R.warn = v; paint(); break;
    case 'arx': R.arx = +v; paint(); break;
    case 'rx': R.rx = +v; paint(); break;
    case 'famrx': { const r = C.rx[R.rx] || C.rx[0]; R.fam = r.who || 'home'; R.arx = C.rx.filter(x => (x.who || 'home') === R.fam).indexOf(r); go('fam'); break; }
    case 'med': openDetail(v); break;
    case 'medpick': openDetail(v); openPicker(); break;
    case 'back': uiClose(); break;
    case 'zoom': zoom(v); break;
    case 'lbclose': uiClose(); break;
    case 'picker': openPicker(); break;
    case 'py': pick.y = +v; reSheet(pickerHtml()); break;
    case 'pm': pick.m = +v; reSheet(pickerHtml()); break;
    case 'psave': { if (!pick.m) break; const id = openId; setMark(id, { exp: pick.y + '-' + String(pick.m).padStart(2, '0') }); doneSheet(); persist(); toast('اتسجّلت الصلاحية: ' + monthName(mark(id).exp)); break; }
    case 'pclear': setMark(openId, { exp: '' }); doneSheet(); persist(); toast('اتمسح التاريخ'); break;
    case 'toss': { const was = mark(v).out, it = byId[v], back = snapshot([v]); setMark(v, { out: !was }); persist(); toast(was ? 'رجع ' + it.short + ' للدولاب' : 'اترمى ' + it.short + '. هتلاقيه في «اترمى»', back); break; }
    case 'qty': if (held) { held = false; break; } if (stepQty(+v)) persist(); break;
    case 'setwho': { if (!openId || own(openId) === v) break; const back = snapshot([openId]), it = byId[openId]; setMark(openId, { o: v }); persist(); toast(v === 'home' ? it.short + ' رجع لأدوية البيت' : it.short + ' بقى بتاع ' + pname(v), back); break; }
    case 'undo': if (undoFn) { const f = undoFn; undoFn = null; f(); } $('#toast').classList.remove('on'); break;
    case 'alerts': alertsAll = false; seeBell(); openSheet('alerts', alertsHtml()); break;
    case 'alertsnone': alertsAll = true; seeBell(); openSheet('alerts', alertsHtml()); { const n = $('#nonegrp'); if (n) $('#sheet').scrollTop = n.offsetTop - 70; } break;
    case 'alertsall': alertsAll = true; reSheet(alertsHtml()); break;
    case 'account': openSheet('account', accountHtml()); break;
    case 'sort': openSheet('sort', sortHtml()); break;
    case 'sortv': R.sort = v; doneSheet(); paint(); break;
    case 'more': openSheet('more', moreHtml(v)); break;
    case 'move': moveTo = v; moveSel = new Set(); moveQ = ''; openSheet('move', moveHtml()); break;
    case 'mvt': if (moveSel.has(v)) moveSel.delete(v); else moveSel.add(v); el.setAttribute('aria-pressed', moveSel.has(v)); el.querySelector('.cb').innerHTML = moveSel.has(v) ? ic('check') : ''; $('#mvbar').innerHTML = moveBar(); break;
    case 'mvsave': { const ids = [...moveSel]; if (!ids.length) break; const back = snapshot(ids), to = moveTo; ids.forEach(id => setMark(id, { o: to })); doneSheet(); persist(); toast('اتنقل ' + sanf(ids.length) + ' ل' + pname(to), back); break; }
    case 'close': uiClose(); break;
    case 'clearq': R.q = ''; { const i = $('#mq'); i.value = ''; i.focus(); } refreshMeds(); break;
    case 'clearaq': R.aq = ''; { const i = $('#aq'); i.value = ''; i.focus(); } refreshAsk(); break;
    case 'recent': R.aq = v; { const i = $('#aq'); i.value = v; } refreshAsk(); break;
    case 'seen': addRecent(v); break;
    case 'signout': ACC && ACC.signOut && ACC.signOut(); break;
  }
});
$('#shade') && $('#shade').addEventListener('click', uiClose);
$('#lb') && $('#lb').addEventListener('click', e => { if (e.target.id === 'lb') uiClose(); });
function zoom(id) {
  const it = byId[id], u = it && it.img && IMG(id); if (!u) return;
  const lb = $('#lb');
  lb.innerHTML = `<img src="${esc(u)}" alt="صورة ${esc(it.ar)}"><div class="cap"><div><strong>${esc(it.ar)}</strong><span class="en">${esc(it.en)}</span></div><button data-act="lbclose">قفل</button></div>`;
  pushLayer(false); lb.classList.add('on');
}
function refreshMeds() {
  const { html } = medsList(); $('#mgrid').innerHTML = html;
  const x = $('#mst .x'); if (x) x.hidden = !R.q;
}
function refreshAsk() {
  $('#ares').innerHTML = askResults(); $('#ahero').hidden = !!R.aq;
  const x = $('#aform .x'); if (x) x.hidden = !R.aq;
}
document.addEventListener('input', e => {
  if (e.target.id === 'mq') { R.q = e.target.value; refreshMeds(); }
  if (e.target.id === 'aq') { R.aq = e.target.value; refreshAsk(); }
  if (e.target.id === 'mvq') { moveQ = e.target.value; $('#mvlist').innerHTML = moveList(); }
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'aform') return;
  e.preventDefault();
  const q = R.aq.trim(); if (!q) return;
  const here = find(q, C.items).filter(it => present(it.id)), n = norm(q);
  const exact = here.find(it => [it._a, it._e, it._s].includes(n));
  if (exact || here.length === 1) openDetail((exact || here[0]).id);
  else if (!here.length) { addRecent(q); refreshAsk(); window.open(g(q + ' دواء'), '_blank', 'noopener'); }
  document.activeElement && document.activeElement.blur();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') uiClose(); });
document.addEventListener('scroll', e => { if (e.target === view()) lift(); }, true);
/* سحب الشيت لتحت يقفله */
(() => {
  const s = $('#sheet'); if (!s) return;
  let y0 = null, dy = 0;
  s.addEventListener('touchstart', e => { y0 = s.scrollTop <= 0 ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
  s.addEventListener('touchmove', e => { if (y0 == null) return; dy = e.touches[0].clientY - y0; if (dy > 0) { s.style.transition = 'none'; s.style.transform = `translateY(${dy}px)`; } }, { passive: true });
  s.addEventListener('touchend', () => { if (y0 == null) return; s.style.transition = ''; s.style.transform = ''; if (dy > 90) uiClose(); y0 = null; });
})();

/* ---------- البداية ---------- */
window.DAWA_BOOT = o => {
  C = o.cat; IMG = o.img; S = o.state || {}; SAVE = o.save; ACC = o.account;
  index(); paint(false);
  if (!window.SPLASH) document.body.classList.remove('wait');
  try { const k = 'dawa:rev', old = localStorage.getItem(k); if (C.rev) { if (old && old !== String(C.rev)) setTimeout(() => toast('قايمة الأدوية اتحدّثت: ' + dateAr(C.updated)), 600); localStorage.setItem(k, String(C.rev)); } } catch (e) {}
};
window.DAWA_REPLACE = st => { S = st || {}; if (!S.items) S.items = {}; if (!S.recent) S.recent = []; if (!C) return;
  /* لو بيكتب في البحث نحدّث النتايج بس، عشان الكيبورد مايقفلش */
  const at = (document.activeElement || {}).id; if (at === 'mq') refreshMeds(); else if (at === 'aq') refreshAsk(); else paint(); };
/* فيه حاجة مفتوحة أو كتابة؟ (عشان مانعملش reload في نص الشغل) */
window.DAWA_BUSY = () => !!(openId || sheetKind || layers > 0 || $('#toast').classList.contains('on') || /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || ''));
})();
