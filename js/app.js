import { LESSONS } from './data/lessons.js';
import { BANK as BANK_ALL, MOCK_ITEMS, MOCKS } from './data/bank.js';
// Output nélküli, kézzel kiemelt számokkal megadott számolások helyett a vizsgaformátumú generátorok futnak (EXAM_CALC).
const BANK = BANK_ALL.filter(i => !(i.type === 'calc' && !i.ctx));
import { OUTPUTS } from './data/outputs.js';
import { HYP, HYP_FIELDS } from './data/hypotheses.js';
import { DRILLS, MOCK_GENS } from './drills.js';
import { EXAM_CALC, XC_GENS, guideHtml } from './examcalc.js';
Object.assign(MOCK_GENS, XC_GENS);
const ALLD = { ...DRILLS, ...EXAM_CALC };
import { store, save, lessonState, recordItem, recordDrill, hypState, rateHyp, hypQuizResult, isDue, resetAll, exportData, importData, storageOk } from './store.js';
import { h, ItemView, resolveItem, refify, CX_OPTS, cxIndex } from './ui.js';
import { STATEMENTS } from './data/statements.js';
import { guideIdsFor, cardsHtml, guideDetails, HYP_GUIDE } from './guides.js';
import { shuffle, pick, fmt } from './calc.js';

const $main = document.getElementById('main');
const $title = document.getElementById('bar-title');
const $back = document.getElementById('bar-back');
const $timer = document.getElementById('bar-timer');

const TOPICS = LESSONS.filter(l => l.id !== 'T');
const LNAME = { L0: 'Alapfogalmak', L1: 'OLS', L2: 'Modellszelekció', L3: 'Diagnosztika', L4: 'Medián', L5: 'TSLS', L6: 'Panel', L7: 'Logit/probit', L8: 'Vizsgatechnika' };
const outputItem = o => ({ id: o.id, lesson: o.lesson, type: 'calc', pts: 6, stem: '<b>' + o.title + '</b><pre class="gretl">' + o.out.replace(/⟦(NA\d):([^⟧]*)⟧/g, (m, na, orig) => '<mark>' + na + '</mark>' + ' '.repeat(Math.max(0, orig.length - na.length))) + '</pre>', parts: o.parts, sol: o.sol });
const ITEM_BY_ID = Object.fromEntries([...BANK_ALL, ...MOCK_ITEMS].map(i => [i.id, i]).concat(OUTPUTS.map(o => [o.id, outputItem(o)])));
const strip = s => String(s).replace(/<[^>]+>/g, '');

// ---------------- haladás ----------------
function mastery(L) {
  const ls = store.lessons[L.id] || { seen: [], checks: {} };
  const c = L.cards.length ? Math.min(1, (ls.seen || []).length / L.cards.length) : 0;
  const parts = [[c, 0.15]];
  if (L.check.length) parts.push([Object.values(ls.checks || {}).filter(v => v === 'ok').length / L.check.length, 0.15]);
  const items = [...BANK.filter(i => i.lesson === L.id), ...OUTPUTS.filter(o => o.lesson === L.id)];
  if (items.length) parts.push([items.filter(i => { const r = store.items[i.id]; return r && (r.last === 'ok' || r.last === 'near'); }).length / items.length, 0.45]);
  const hy = HYP.filter(x => x.lesson === L.id);
  if (hy.length) parts.push([hy.reduce((a, x) => a + Math.min(1, ((store.hyp[x.id] || {}).box || 0) / 3), 0) / hy.length, 0.25]);
  const w = parts.reduce((a, [, w]) => a + w, 0);
  return parts.reduce((a, [v, ww]) => a + v * ww, 0) / w;
}
const stars = m => (m >= 0.85 ? '***' : m >= 0.7 ? '**' : m >= 0.5 ? '*' : '');
function daysLeft() { if (!store.examDate) return null; const d = new Date(store.examDate + 'T08:00:00'); return Math.ceil((d - new Date()) / 864e5); }

// ---------------- router ----------------
const routes = [];
const route = (re, fn) => routes.push([re, fn]);
function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
window.addEventListener('hashchange', render);
let cleanup = null;
function render() {
  if (cleanup) { cleanup(); cleanup = null; }
  const hs = location.hash.slice(1) || '/';
  for (const [re, fn] of routes) { const m = hs.match(re); if (m) { $main.innerHTML = ''; window.scrollTo(0, 0); fn(...m.slice(1)); setTab(hs); return; } }
  go('#/');
}
function setTab(hs) {
  const t = hs.startsWith('/lecke') ? 'leckek' : hs.startsWith('/hip') ? 'hip' : hs.startsWith('/gyak') || hs.startsWith('/hibak') || hs.startsWith('/allitas') ? 'gyak' : hs.startsWith('/zh') ? 'zh' : 'home';
  document.querySelectorAll('.tab').forEach(a => a.classList.toggle('on', a.dataset.tab === t));
}
function bar(title, back) { $title.textContent = title; $back.hidden = !back; $back.onclick = () => go(back); if (!store.active) $timer.hidden = true; }

// ================= KEZDŐLAP =================
route(/^\/$/, () => {
  bar('Ökonometria', null);
  const d = daysLeft();
  const rows = TOPICS.map(L => { const m = mastery(L); return { L, m }; });
  const pad = (s, n) => (s + ' '.repeat(n)).slice(0, n);
  const lines = [
    'Model 1: Felkészülés, using days 1-7',
    'Dependent variable: vizsgajegy' + (store.examDate ? ' (' + store.examDate.replaceAll('-', '. ') + '.)' : ''),
    '',
    '                   haladás',
  ];
  const pre = h('pre', { class: 'hero-out', 'aria-label': 'Haladás témánként' });
  pre.append(lines.join('\n') + '\n');
  rows.forEach(({ L, m }) => {
    const a = h('a', { href: '#/lecke/' + L.id, class: 'hero-row' }, '  ' + pad(LNAME[L.id], 16) + (' ' + fmt(m * 100, 0) + '%').padStart(5) + '  ', h('span', { class: 'hb' }, h('i', { style: 'width:' + Math.round(m * 100) + '%' })), ' ' + pad(stars(m), 3));
    pre.append(a, '\n');
  });
  const due = HYP.filter(x => isDue(x.id)).length;
  const errs = store.errors.length;
  pre.append('\n' + 'Hipotéziskártya esedékes  ' + due + '\nHibanapló bejegyzések     ' + errs + '\n' + (d === null ? 'Vizsga napja              NA' : d >= 0 ? 'Hátralévő napok           ' + d : 'Vizsga napja              elmúlt') + '\n');
  $main.append(h('section', { class: 'hero' }, pre, h('p', { class: 'hero-note' }, 'Csillagok, mint a p-értékeknél: *** 85% felett, ** 70% felett, * 50% felett. A haladás a leckékből, a feladatokból és a hipotéziskártyákból áll össze.' + (d === null || d < 0 ? ' A vizsga napját lent, a Beállítások és adatok alatt adhatod meg.' : ''))));

  const next = nextLesson();
  const todo = h('section', { class: 'todo' }, h('h2', {}, 'Mai sorrend'),
    h('a', { class: 'todo-a', href: '#/hip/ismetles' }, h('b', {}, 'Hipotéziskártyák ismétlése'), h('span', {}, due ? due + ' esedékes kártya' : 'Mára kész; holnap újak jönnek')),
    next ? h('a', { class: 'todo-a', href: '#/lecke/' + next.id + '/' + (lessonState(next.id).card || 0) }, h('b', {}, 'Folytasd: ' + strip(next.title)), h('span', {}, 'kártyák, a végén ellenőrző kérdések')) : null,
    h('a', { class: 'todo-a', href: '#/gyak/bank' }, h('b', {}, 'Feladatbank'), h('span', {}, 'a még nem megoldott és a rontott feladatok jönnek előbb')),
    h('a', { class: 'todo-a', href: '#/gyak/vszam' }, h('b', {}, 'Számolás vizsgaformátumban'), h('span', {}, 'teljes GRETL-output, a tanár szövegezése, 3 tizedesre levágva')),
    errs ? h('a', { class: 'todo-a', href: '#/hibak' }, h('b', {}, 'Hibanapló'), h('span', {}, errs + ' bejegyzés; a rontott feladatok újragyakorolhatók')) : null,
  );
  $main.append(todo);
  const last = store.mocks.slice(-3).reverse();
  if (last.length) $main.append(h('section', { class: 'card-s' }, h('h2', {}, 'Legutóbbi próba-ZH-k'), ...last.map(m => h('p', {}, m.title + ': ' + fmt(m.score, 1) + ' / ' + m.total + ' pont (' + fmt(m.score / m.total * 100, 0) + '%), ' + new Date(m.ts).toLocaleDateString('hu-HU')))));
  $main.append(settingsBox());
});
function barStr(m) { const n = Math.round(m * 10); return '█'.repeat(n) + '░'.repeat(10 - n); }
function nextLesson() { return LESSONS.find(L => !lessonState(L.id).done) || null; }
function settingsBox() {
  const date = h('input', { type: 'date', value: store.examDate, onchange: e => { store.examDate = e.target.value; save(); render(); } });
  const io = h('textarea', { class: 'ta small', rows: 3, placeholder: 'Ide illeszd be az exportált adatot az importáláshoz.' });
  return h('details', { class: 'settings' }, h('summary', {}, 'Beállítások és adatok'),
    h('label', { class: 'row' }, h('span', {}, 'Vizsga napja'), date),
    storageOk ? null : h('p', { class: 'warn' }, 'Ebben a böngészőben a tároló nem elérhető, a haladás csak az oldal bezárásáig marad meg.'),
    h('p', { class: 'hint' }, 'A haladás ezen a telefonon, ebben a böngészőben tárolódik. Másik eszközre az export–import visz át.'),
    h('div', { class: 'btns' },
      h('button', { class: 'btn', onclick: () => { io.value = exportData(); io.select(); try { navigator.clipboard.writeText(io.value); } catch { } } }, 'Exportálás'),
      h('button', { class: 'btn', onclick: () => { try { importData(io.value); render(); } catch { io.value = 'Hibás adat, nem importáltam.'; } } }, 'Importálás'),
      h('button', { class: 'btn danger', onclick: (e) => { if (e.target.dataset.sure) { resetAll(); render(); } else { e.target.dataset.sure = 1; e.target.textContent = 'Biztosan? Koppints újra'; } } }, 'Haladás törlése')),
    io);
}

// ================= LECKÉK =================
route(/^\/leckek$/, () => {
  bar('Leckék', null);
  $main.append(h('p', { class: 'lead' }, 'Rövid kártyák a jegyzet szövegéből. A lecke végén ellenőrző kérdések jönnek. A „kiegészítés” jelölésű részek nem a tanári anyagból valók.'));
  const ul = h('div', { class: 'list' });
  LESSONS.forEach(L => {
    const ls = lessonState(L.id); const m = L.id === 'T' ? null : mastery(L);
    ul.append(h('a', { class: 'li', href: '#/lecke/' + L.id + '/' + (ls.card || 0) },
      h('span', { class: 'li-t', html: L.title }),
      h('span', { class: 'li-s' }, (ls.seen || []).length + '/' + L.cards.length + ' kártya' + (ls.done ? ' · kész' : '') + (m !== null ? ' · ' + fmt(m * 100, 0) + '% ' + stars(m) : ''))));
  });
  $main.append(ul);
});
route(/^\/lecke\/(\w+)(?:\/(\d+))?$/, (id, idx) => {
  const L = LESSONS.find(x => x.id === id); if (!L) return go('#/leckek');
  const ls = lessonState(id); const total = L.cards.length + 1; // +1: ellenőrző oldal
  let i = Math.min(Number(idx || ls.card || 0), total - 1);
  bar(strip(L.title).replace(/^(\d)\. lecke – /, '$1. '), '#/leckek');
  ls.card = i; if (i < L.cards.length && !ls.seen.includes(i)) ls.seen.push(i); save();
  const prog = h('div', { class: 'pager-prog' }, ...Array.from({ length: total }, (_, k) => h('span', { class: k === i ? 'on' : (k < L.cards.length && ls.seen.includes(k)) ? 'seen' : '' })));
  const nav = h('div', { class: 'pager-nav' },
    h('button', { class: 'btn', disabled: i === 0 || null, onclick: () => go('#/lecke/' + id + '/' + (i - 1)) }, 'Előző'),
    h('span', { class: 'pager-n' }, (i + 1) + ' / ' + total),
    i < total - 1 ? h('button', { class: 'btn primary', onclick: () => go('#/lecke/' + id + '/' + (i + 1)) }, 'Következő')
      : h('button', { class: 'btn primary', onclick: () => { ls.done = true; save(); const n = LESSONS[LESSONS.indexOf(L) + 1]; go(n ? '#/lecke/' + n.id + '/0' : '#/leckek'); } }, 'Lecke kész'));
  let body;
  if (i < L.cards.length) {
    const c = L.cards[i];
    body = h('article', { class: 'lcard' }, c.sub ? h('p', { class: 'lcard-sub', html: c.sub }) : null, h('h2', { html: c.t }), h('div', { class: 'prose', html: c.h }));
  } else body = checksPage(L);
  $main.append(prog, body, nav);
  // lapozás húzással
  let x0 = null, y0 = null;
  const ts = e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; };
  const te = e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy) && !e.target.closest('.tbl,pre,.formula')) { if (dx < 0 && i < total - 1) go('#/lecke/' + id + '/' + (i + 1)); if (dx > 0 && i > 0) go('#/lecke/' + id + '/' + (i - 1)); } };
  body.addEventListener('touchstart', ts, { passive: true }); body.addEventListener('touchend', te);
});
function checksPage(L) {
  const ls = lessonState(L.id);
  const wrap = h('article', { class: 'lcard' }, h('h2', {}, 'Ellenőrző kérdések'));
  if (L.check.length) {
    wrap.append(h('p', { class: 'hint' }, 'Előbb mondd ki fejből a választ, utána nyisd meg, és értékeld magad.'));
    L.check.forEach((q, k) => {
      const st = ls.checks[k];
      const res = h('div', { class: 'sc-a', hidden: true, html: q.a });
      const rate = h('div', { class: 'btns', hidden: true },
        h('button', { class: 'btn ' + (st === 'no' ? 'sel-no' : ''), onclick: (e) => { ls.checks[k] = 'no'; save(); mark(e); } }, 'Nem tudtam'),
        h('button', { class: 'btn ' + (st === 'ok' ? 'sel-ok' : ''), onclick: (e) => { ls.checks[k] = 'ok'; save(); mark(e); } }, 'Tudtam'));
      const mark = e => { [...e.target.parentNode.children].forEach(b => b.classList.remove('sel-ok', 'sel-no')); e.target.classList.add(ls.checks[k] === 'ok' ? 'sel-ok' : 'sel-no'); };
      wrap.append(h('div', { class: 'sc' + (st ? ' sc-' + st : '') }, h('p', { class: 'sc-q', html: q.q }),
        h('button', { class: 'btn ghost', onclick: (e) => { res.hidden = false; rate.hidden = false; e.target.remove(); } }, 'Megoldás'), res, rate));
    });
  }
  const pool = BANK.filter(i => i.lesson === L.id && ['nw', 'nr', 'cx'].includes(i.type));
  if (pool.length) {
    wrap.append(h('h3', {}, 'Vizsgaformátumban'));
    shuffle(pool).slice(0, 3).forEach(it => wrap.append(new ItemView(it, { onCheck: r => logItem(it, r, 'lecke') }).el));
  }
  if (!L.check.length && !pool.length) {
    wrap.append(h('p', {}, L.id === 'L8' ? 'Ennek a leckének a próbája a hipotéziskártyák és a próba-ZH-k.' : 'Ehhez a részhez nincs ellenőrző kérdés.'),
      h('div', { class: 'btns' }, h('a', { class: 'btn', href: '#/hip/ismetles' }, 'Hipotéziskártyák'), h('a', { class: 'btn', href: '#/zh' }, 'Próba-ZH')));
  }
  return wrap;
}
function itemLabel(it) {
  const st = strip(it.stem).replace(/\s+/g, ' ');
  if (it.type === 'cx') return (st.length > 12 ? st.slice(0, 70) + ' ' : '') + '1. ' + it.st[0].t.slice(0, 60) + '…';
  return st.length > 110 ? st.slice(0, 110) + '…' : st;
}
function errInfo(it, r, src) {
  const calc = it.type === 'calc';
  return { src, label: itemLabel(it), user: r.errs.map(e => (calc ? e.label + ': ' : '') + e.user).join('; '), correct: r.errs.map(e => (calc ? e.label + ': ' : '') + strip(e.correct)).join('; ') };
}
function logItem(it, r, src) {
  if (r.ok === null) return; // szöveges: önértékelés
  recordItem(it.id, it.lesson, r.ok, r.ok === true ? null : errInfo(it, r, src));
}

// ================= HIPOTÉZISEK =================
route(/^\/hip$/, () => {
  bar('Hipotézisek', null);
  const due = HYP.filter(x => isDue(x.id)).length;
  $main.append(h('p', { class: 'lead' }, 'Minden teszthez: H0, H1, eloszlás és szabadsági fok, és mi következik elfogadáskor és elvetéskor. Amit rontasz, hamarabb visszajön.'),
    h('div', { class: 'list' },
      h('a', { class: 'li', href: '#/hip/ismetles' }, h('span', { class: 'li-t' }, 'Kártyák ismétlése'), h('span', { class: 'li-s' }, due + ' esedékes / ' + HYP.length)),
      h('a', { class: 'li', href: '#/hip/kviz' }, h('span', { class: 'li-t' }, 'Gyorskvíz'), h('span', { class: 'li-s' }, 'egy mező, négy lehetőség, azonnali ellenőrzés')),
      h('a', { class: 'li', href: '#/hip/lista' }, h('span', { class: 'li-t' }, 'Mesterlista'), h('span', { class: 'li-s' }, 'az összes teszt egy helyen'))));
});
function hypCard(x, open) {
  const f = (l, v) => h('div', { class: 'hf' }, h('span', { class: 'hf-l' }, l), h('span', { class: 'hf-v' }, v));
  const back = h('div', { class: 'hyp-back', hidden: !open },
    f('H0', x.h0), f('H1', x.h1), f('Eloszlás, DF', x.df), x.stat !== '–' ? f('Statisztika', x.stat) : null,
    f('H0 elfogadása →', x.acc), f('H0 elvetése →', x.rej),
    HYP_GUIDE[x.id] ? guideDetails(h, cardsHtml(HYP_GUIDE[x.id])) : null);
  return { el: h('div', { class: 'hyp' }, h('p', { class: 'hyp-m' }, x.model + ' · ' + LNAME[x.lesson]), h('h2', {}, x.name), h('p', { class: 'hyp-w' }, 'Mit tesztel: ' + x.what), back), back };
}
route(/^\/hip\/ismetles$/, () => {
  bar('Kártyák ismétlése', '#/hip');
  let queue = HYP.filter(x => isDue(x.id)).sort((a, b) => (hypState(a.id).due - hypState(b.id).due));
  queue = [...queue.filter(x => hypState(x.id).seen), ...shuffle(queue.filter(x => !hypState(x.id).seen))];
  let done = 0;
  const host = h('div'); $main.append(host);
  const show = () => {
    host.innerHTML = '';
    if (!queue.length) {
      const nextDue = Math.min(...HYP.map(x => hypState(x.id).due));
      host.append(h('div', { class: 'empty' }, h('h2', {}, done ? 'Kész: ' + done + ' kártya' : 'Most nincs esedékes kártya'),
        h('p', {}, 'Legközelebb: ' + new Date(nextDue).toLocaleString('hu-HU', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) + '.'),
        h('div', { class: 'btns' }, h('a', { class: 'btn primary', href: '#/hip/kviz' }, 'Gyorskvíz'), h('button', { class: 'btn', onclick: () => { queue = shuffle(HYP.slice()); show(); } }, 'Mind átnézem most'))));
      return;
    }
    const x = queue[0]; const c = hypCard(x, false);
    host.append(h('p', { class: 'hint center' }, queue.length + ' kártya van hátra. Mondd ki fejből: H0, H1, eloszlás, DF, elfogadás és elvetés következménye.'), c.el);
    const rate = h('div', { class: 'rate', hidden: true },
      h('button', { class: 'btn r0', onclick: () => { rateHyp(x.id, 0); queue.shift(); queue.splice(Math.min(3, queue.length), 0, x); show(); } }, 'Nem tudtam'),
      h('button', { class: 'btn r1', onclick: () => { rateHyp(x.id, 1); queue.shift(); done++; show(); } }, 'Nehéz volt'),
      h('button', { class: 'btn r2', onclick: () => { rateHyp(x.id, 2); queue.shift(); done++; show(); } }, 'Tudtam'));
    const reveal = h('button', { class: 'btn primary wide', onclick: () => { c.back.hidden = false; reveal.remove(); rate.hidden = false; } }, 'Megfordítom');
    host.append(reveal, rate);
  };
  show();
});
// a hasonló tartalmú tesztek egymás válaszát nem kapják zavaró lehetőségként (különben két jó válasz lehetne)
const GROUPS = [['t', 'z'], ['fn', 'lr'], ['anova', 'lr-ind', 'joint', 'fe-anova'], ['dh', 'probit-n'], ['fe-f', 'bp'], ['haus-iv', 'haus-p']];
const sameGroup = (a, b) => GROUPS.some(g => g.includes(a) && g.includes(b));
route(/^\/hip\/kviz$/, () => {
  bar('Gyorskvíz', '#/hip');
  const host = h('div'); $main.append(host); let n = 0, good = 0;
  const next = () => {
    host.innerHTML = '';
    // a rontott / esedékes kártyák kétszer akkora eséllyel jönnek
    const weighted = HYP.flatMap(x => (isDue(x.id) || (hypState(x.id).box || 0) < 2) ? [x, x] : [x]);
    const x = pick(weighted); const fld = pick(HYP_FIELDS);
    const others = shuffle(HYP.filter(y => y.id !== x.id && y[fld.k] !== x[fld.k] && !sameGroup(x.id, y.id))).map(y => y[fld.k]).filter((v, i, a) => a.indexOf(v) === i).slice(0, 3);
    const opts = shuffle([x[fld.k], ...others]);
    host.append(h('p', { class: 'hint center' }, n ? good + ' / ' + n + ' helyes' : 'Egy teszt, egy kérdés, négy lehetőség.'),
      h('div', { class: 'hyp' }, h('p', { class: 'hyp-m' }, x.model), h('h2', {}, x.name), h('p', { class: 'q' }, fld.q)));
    const btns = opts.map(o => h('button', { class: 'opt', onclick: () => {
      const ok = o === x[fld.k]; n++; if (ok) good++; hypQuizResult(x.id, ok);
      btns.forEach(b => { b.disabled = true; if (b._v === x[fld.k]) b.classList.add('is-key'); else if (b === btnOf(o)) b.classList.add('is-wrong'); });
      host.append(h('p', { class: 'verdict ' + (ok ? 'v-ok' : 'v-no') }, ok ? 'Helyes.' : 'Nem jó. Az ismétlésben hamarabb visszajön.'), hypCard(x, true).el, h('button', { class: 'btn primary wide', onclick: next }, 'Következő'));
    } }, o));
    btns.forEach((b, i) => b._v = opts[i]);
    const btnOf = v => btns.find(b => b._v === v);
    btns.forEach(b => host.append(b));
  };
  next();
});
route(/^\/hip\/lista$/, () => {
  bar('Mesterlista', '#/hip');
  HYP.forEach(x => $main.append(hypCard(x, true).el));
});

// ================= GYAKORLÁS =================
route(/^\/gyak$/, () => {
  bar('Gyakorlás', null);
  const cnt = BANK.length, solved = BANK.filter(i => (store.items[i.id] || {}).last === 'ok').length;
  $main.append(h('div', { class: 'list' },
    h('a', { class: 'li', href: '#/allitas' }, h('span', { class: 'li-t' }, 'Állítás-pörgető (minden elméleti kérdés)'), h('span', { class: 'li-s' }, STATEMENTS.length + ' állítás · igaz/hamis és generált vizsgakérdések, magyarázattal')),
    h('a', { class: 'li', href: '#/gyak/bank' }, h('span', { class: 'li-t' }, 'Feladatbank vizsgaformátumban'), h('span', { class: 'li-s' }, solved + '/' + cnt + ' hibátlanul megoldva · normál és komplex FV, esettanulmányos számolás, szöveges')),
    h('a', { class: 'li', href: '#/gyak/gretl' }, h('span', { class: 'li-t' }, 'GRETL-output olvasása'), h('span', { class: 'li-s' }, OUTPUTS.length + ' valódi output, kitakart (NA) értékekkel')),
    h('a', { class: 'li', href: '#/gyak/vszam' }, h('span', { class: 'li-t' }, 'Számolás (vizsgaformátumban)'), h('span', { class: 'li-s' }, 'teljes GRETL-output + a tanár szövegezése · ' + Object.keys(EXAM_CALC).length + ' feladattípus, mindig új számokkal')),
    h('a', { class: 'li', href: '#/hibak' }, h('span', { class: 'li-t' }, 'Hibanapló'), h('span', { class: 'li-s' }, store.errors.length + ' bejegyzés')),
    h('a', { class: 'li', href: '#/gyak/szabaly' }, h('span', { class: 'li-t' }, 'Számolási szabályok'), h('span', { class: 'li-s' }, 'levágás 3 tizedesre, hogyan ellenőriz az app'))));
});
route(/^\/gyak\/szabaly$/, () => {
  bar('Számolási szabályok', '#/gyak');
  $main.append(h('article', { class: 'lcard prose' },
    h('h2', {}, 'A vizsga szabályai (a jegyzetből)'),
    h('ul', {}, h('li', {}, '3 tizedesjegy pontosság, kerekítés nélkül (levágással). A megoldókulcs alapján a bemenő számokra is: 0,402617 → 0,402; −3,78474 → −3,784.'),
      h('li', {}, 'Elég a végeredmény, de a behelyettesítésért részpont jár: mindig írd le.'), h('li', {}, 'Mértékegység, ha a feladat kéri; a szabadsági fokpárt is add meg, ha kérik.')),
    h('h2', {}, 'Hogyan ellenőriz az app'),
    h('ul', {}, h('li', {}, 'Pontos: a 3 tizedesre levágott helyes érték (vagy a jegyzetben is használt másik út levágott értéke, pl. pontos bemenetekkel).'),
      h('li', {}, 'Majdnem (≈): legfeljebb 0,002 eltérés. Ezt kerekítés vagy a köztes eredmények levágása okozza; elfogadja, de kiírja a pontos levágott értéket.'),
      h('li', {}, 'A helyes értéket mindig a kód számolja a megadott számokból.')),
    h('p', { html: '<span class="kieg">kiegészítés</span> A köztes eredményeket érdemes a számológépben tartani, és csak a végén levágni; így pontosan a kulcs szerinti értéket kapod.' })));
});

// ---- feladatbank ----
const TYPES = [['all', 'Mind'], ['nw', 'Normál FV'], ['nr', 'HELYES'], ['cx', 'Komplex'], ['calc', 'Számolás'], ['text', 'Szöveges']];
route(/^\/gyak\/bank(?:\?(.*))?$/, (qs) => {
  bar('Feladatbank', '#/gyak');
  const p = new URLSearchParams(qs || ''); const fl = p.get('l') || 'all', ft = p.get('t') || 'all', only = p.get('ids');
  const chips = (arr, cur, key) => h('div', { class: 'chips' }, ...arr.map(([v, t]) => h('a', { class: 'chip' + (v === cur ? ' on' : ''), href: '#/gyak/bank?' + new URLSearchParams({ l: key === 'l' ? v : fl, t: key === 't' ? v : ft }) }, t)));
  if (!only) $main.append(chips([['all', 'Minden lecke'], ...['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7'].map(l => [l, l.slice(1) + '. ' + LNAME[l]])], fl, 'l'), chips(TYPES, ft, 't'));
  let pool = only ? only.split(',').map(id => ITEM_BY_ID[id]).filter(Boolean).map(i => resolveItem(i, MOCK_GENS)) : BANK.filter(i => (fl === 'all' || i.lesson === fl) && (ft === 'all' || i.type === ft));
  // sorrend: rontott → meg nem oldott → többi (véletlen a csoportokon belül)
  const grp = i => { const r = store.items[i.id]; return !r ? 1 : r.last === 'no' ? 0 : r.last === 'near' ? 1 : 2; };
  pool = shuffle(pool).sort((a, b) => grp(a) - grp(b));
  const host = h('div'); $main.append(host); let k = 0, sc = 0, mx = 0;
  const show = () => {
    host.innerHTML = '';
    if (k >= pool.length) { host.append(h('div', { class: 'empty' }, h('h2', {}, pool.length ? 'Kör vége' : 'Nincs ilyen feladat'), pool.length ? h('p', {}, 'Eredmény: ' + fmt(sc, 1) + ' / ' + mx + ' pont (a szöveges feladatok nélkül).') : null, h('button', { class: 'btn primary', onclick: () => render() }, 'Új kör'))); return; }
    const it = pool[k];
    host.append(h('p', { class: 'hint center' }, (k + 1) + ' / ' + pool.length + (mx ? ' · ' + fmt(sc, 1) + '/' + mx + ' p' : '')));
    const v = new ItemView(it, { onCheck: r => { logItem(it, r, 'bank'); if (!r.text) { sc += r.score; mx += r.max; } nextBtn.hidden = false; } });
    const nextBtn = h('button', { class: 'btn primary wide', hidden: true, onclick: () => { k++; show(); window.scrollTo(0, 0); } }, 'Következő feladat');
    host.append(v.el, nextBtn);
  };
  show();
});

// ---- GRETL-outputok ----
route(/^\/gyak\/gretl$/, () => {
  bar('GRETL-outputok', '#/gyak');
  $main.append(h('p', { class: 'lead' }, 'Valódi outputok a jegyzetből. A NA helyére számold ki az értéket a képletgyűjtemény képleteivel, és válaszolj a döntési kérdésekre.'));
  $main.append(h('div', { class: 'list' }, ...OUTPUTS.map(o => { const r = store.items[o.id]; return h('a', { class: 'li', href: '#/gyak/gretl/' + o.id }, h('span', { class: 'li-t' }, o.title), h('span', { class: 'li-s' }, LNAME[o.lesson] + ' · ' + o.parts.length + ' kérdés' + (r ? ' · utoljára: ' + ({ ok: 'hibátlan', near: 'majdnem', no: 'volt hiba' })[r.last] : ''))); })));
});
route(/^\/gyak\/gretl\/([\w-]+)$/, (id) => {
  const o = OUTPUTS.find(x => x.id === id); if (!o) return go('#/gyak/gretl');
  bar('GRETL-output', '#/gyak/gretl');
  const it = outputItem(o);
  const i = OUTPUTS.indexOf(o), nx = OUTPUTS[i + 1];
  const nb = h('div', { class: 'btns', hidden: true }, nx ? h('a', { class: 'btn primary', href: '#/gyak/gretl/' + nx.id }, 'Következő output') : h('a', { class: 'btn primary', href: '#/gyak/gretl' }, 'Vissza a listához'));
  $main.append(new ItemView(it, { num: 'Output', onCheck: r => { logItem(it, r, 'GRETL'); nb.hidden = false; } }).el, nb);
});

// ---- drill ----
route(/^\/gyak\/drill$/, () => go('#/gyak/vszam'));
route(/^\/gyak\/drill-regi$/, () => {
  bar('Számolási drill', '#/gyak');
  $main.append(h('p', { class: 'lead' }, 'Minden alkalommal új számok. A helyes eredményt a kód számolja; 3 tizedesre levágva add meg.'));
  $main.append(h('div', { class: 'list' }, h('a', { class: 'li', href: '#/gyak/drill/mix' }, h('span', { class: 'li-t' }, 'Vegyes (mind)'), h('span', { class: 'li-s' }, 'véletlen sorrendben az összes típus')),
    ...Object.entries(DRILLS).map(([k, d]) => { const r = store.drills[k]; return h('a', { class: 'li', href: '#/gyak/drill/' + k }, h('span', { class: 'li-t' }, d.title), h('span', { class: 'li-s' }, LNAME[d.lesson] + (r ? ' · ' + r.right + '/' + r.tries + ' hibátlan' : ''))); })));
});
route(/^\/gyak\/vszam$/, () => {
  bar('Számolás vizsgaformátumban', '#/gyak');
  $main.append(h('p', { class: 'lead' }, 'Az app összes számolása ilyen, úgy, mint a vizsgán: felül az esettanulmány szövege és a teljes GRETL-output, alatta a kérdés a tanár szövegezésével. A számokat neked kell kiolvasni az outputból. Minden alkalommal új output.'),
    h('p', { class: 'hint' }, 'Levágás: a megoldókulcs a koefficienseket és az R²-et 3 tizedesre levágva helyettesíti be (pl. −3,784 + 0,402·30 …), és a végeredményt is levágja. A pontos outputértékekkel kapott eredményt is elfogadjuk. Telefonon a széles outputot oldalra húzva görgetheted.'));
  const grp = (t, ks) => [h('h2', { class: 'sec' }, t), h('div', { class: 'list' }, ...ks.map(k => { const d = EXAM_CALC[k], r = store.drills[k]; return h('a', { class: 'li', href: '#/gyak/drill/' + k }, h('span', { class: 'li-t' }, d.title), h('span', { class: 'li-s' }, LNAME[d.lesson] + (r ? ' · ' + r.right + '/' + r.tries + ' hibátlan' : ''))); }))];
  const ks = Object.keys(EXAM_CALC);
  $main.append(h('div', { class: 'list' }, h('a', { class: 'li', href: '#/gyak/drill/vmix' }, h('span', { class: 'li-t' }, 'Vegyes (mind)'), h('span', { class: 'li-s' }, 'véletlen sorrendben az összes vizsgaformátumú feladat'))),
    ...grp('OLS-esettanulmány (számolás, 6 p)', ks.filter(k => /^v(t|F|R2|pred|fext|fgrp|ci|white|reset)$/.test(k))),
    ...grp('Panel (FE) – számolás', ks.filter(k => k === 'vfe')),
    ...grp('Logit-esettanulmány (számolás, 6 p)', ks.filter(k => k.startsWith('vlog'))),
    ...grp('TSLS és FE/RE: szöveges feladat (6 p)', ks.filter(k => /^v(sarg|hausIV|bp|hausP|feF)$/.test(k))));
});
route(/^\/gyak\/drill\/(\w+)$/, (key) => {
  if (key === 'mix') key = 'vmix';
  const keys = key === 'vmix' ? Object.keys(EXAM_CALC) : Object.keys(DRILLS); if (key !== 'vmix' && !ALLD[key]) return go('#/gyak/vszam');
  const back = key === 'vmix' || EXAM_CALC[key] ? '#/gyak/vszam' : '#/gyak/drill';
  bar(key === 'mix' ? 'Vegyes drill' : key === 'vmix' ? 'Vegyes vizsgaszámolás' : ALLD[key].title, back);
  const host = h('div'); $main.append(host); let n = 0, good = 0;
  const next = () => {
    host.innerHTML = '';
    const k = key === 'mix' || key === 'vmix' ? pick(keys) : key; const d = ALLD[k]; const g = d.gen();
    const it = { id: 'drill', lesson: d.lesson, type: 'calc', pts: 6, stem: g.stem, parts: g.parts, sol: g.sol, guide: EXAM_CALC[k] ? guideHtml(k) : null };
    host.append(h('p', { class: 'hint center' }, (key === 'mix' || key === 'vmix' ? d.title + ' · ' : '') + (n ? good + ' / ' + n + ' hibátlan ebben a körben' : 'Új feladat')));
    const v = new ItemView(it, { num: EXAM_CALC[k] ? 'Vizsgafeladat' : 'Drill', onCheck: r => { n++; const ok = r.ok === true || r.ok === 'near'; if (ok) good++; recordDrill(k, d.lesson, ok, ok ? null : { src: 'drill', label: d.title + ': ' + strip((g.stem.match(/<p class="q-exam">([\s\S]*?)<\/p>/) || [0, g.stem])[1]).slice(0, 180), user: r.errs.map(e => e.label + ': ' + e.user).join('; '), correct: r.errs.map(e => e.label + ': ' + e.correct).join('; ') }); nb.hidden = false; } });
    const nb = h('button', { class: 'btn primary wide', hidden: true, onclick: () => { next(); window.scrollTo(0, 0); } }, 'Új számokkal');
    host.append(v.el, nb);
  };
  next();
});

// ================= ÁLLÍTÁS-PÖRGETŐ =================
// A vizsga feleletválasztósai állításokból állnak össze; itt egyenként és vizsgaformátumban is pörgethetők.
const ST_L = ['L0', 'L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7'];
const ST_INT = [0, 10 * 6e4, 864e5, 2 * 864e5, 3 * 864e5, 5 * 864e5];
const stState = id => { store.st = store.st || {}; return store.st[id] || (store.st[id] = { box: 0, due: 0, right: 0, wrong: 0, seen: false }); };
const stKnown = x => !!(store.st && store.st[x.id] && store.st[x.id].box >= 2);
const stTF = v => (v ? 'IGAZ' : 'HAMIS');
function stResult(x, ok, user) {
  const s = stState(x.id); const now = Date.now(); s.seen = true;
  if (ok) { s.right++; s.box = Math.min(5, s.box + 1); s.due = now + ST_INT[s.box]; }
  else {
    s.wrong++; s.box = 0; s.due = now;
    store.errors.unshift({ ts: now, id: 'st:' + x.id, lesson: x.l, src: 'állítás', label: x.s, user, correct: stTF(x.v) + ' – ' + x.e, kind: 'hibás' });
    if (store.errors.length > 400) store.errors.length = 400;
  }
  save();
}
const stPool = l => STATEMENTS.filter(x => l === 'all' || x.l === l);
const stLabel = l => (l === 'all' ? 'Mind' : l.slice(1) + '. ' + LNAME[l]);
const stChips = (cur, base) => h('div', { class: 'chips' }, ...['all', ...ST_L].map(v => h('a', { class: 'chip' + (v === cur ? ' on' : ''), href: base + v }, stLabel(v))));
const stExplain = (x, mark) => h('div', { class: 'opt is-other' + (mark ? ' ' + mark : ''), style: 'display:block' },
  h('b', {}, stTF(x.v) + ': '), x.s, h('span', { class: 'why', html: refify(x.e + ' [' + x.r + ']') }));

route(/^\/allitas$/, () => {
  bar('Állítás-pörgető', '#/gyak');
  const known = STATEMENTS.filter(stKnown).length;
  $main.append(h('p', { class: 'lead' }, 'A vizsga elméleti és esettanulmányos feleletválasztósai ilyen állításokból állnak: a normál FV négy, a komplex FV két állításból. Ha minden állításról tudod, igaz-e és miért, minden ilyen kérdést meg tudsz oldani. Minden válasz után megkapod a magyarázatot; amit rontasz, hamarabb visszajön.'),
    h('p', { class: 'hint' }, 'Biztosan tudott állítások: ' + known + ' / ' + STATEMENTS.length + ' (kétszer egymás után jó válasz).'),
    h('div', { class: 'list' },
      h('a', { class: 'li', href: '#/allitas/ih/all' }, h('span', { class: 'li-t' }, 'Igaz vagy hamis?'), h('span', { class: 'li-s' }, 'egyesével, azonnali magyarázattal – ezzel kezdd')),
      h('a', { class: 'li', href: '#/allitas/fv/nw/all' }, h('span', { class: 'li-t' }, 'Normál FV – a HELYTELEN kell'), h('span', { class: 'li-s' }, '4 állítás, 1 hamis (az elméleti blokk 1–4. kérdése)')),
      h('a', { class: 'li', href: '#/allitas/fv/nr/all' }, h('span', { class: 'li-t' }, 'Normál FV – a HELYES kell'), h('span', { class: 'li-s' }, '4 állítás, 1 igaz (az esettanulmányok normál FV-i)')),
      h('a', { class: 'li', href: '#/allitas/fv/cx/all' }, h('span', { class: 'li-t' }, 'Komplex FV'), h('span', { class: 'li-s' }, '2 állítás: mindegyik / csak 1. / csak 2. / egyik sem'))),
    h('h2', { class: 'sec' }, 'Leckénként'),
    h('div', { class: 'list' }, ...ST_L.map(l => { const P = stPool(l); const k = P.filter(stKnown).length;
      return h('a', { class: 'li', href: '#/allitas/ih/' + l }, h('span', { class: 'li-t' }, stLabel(l)), h('span', { class: 'li-s' }, k + ' / ' + P.length + ' biztos')); })));
});

route(/^\/allitas\/ih\/(\w+)$/, (l) => {
  if (l !== 'all' && !ST_L.includes(l)) return go('#/allitas');
  bar('Igaz vagy hamis?', '#/allitas');
  $main.append(stChips(l, '#/allitas/ih/'));
  const now = Date.now();
  const P = shuffle(stPool(l));
  const rank = x => { const s = store.st && store.st[x.id]; if (!s || !s.seen) return 1; if (s.box === 0) return 0; return s.due <= now ? 2 : 3; };
  let queue = P.slice().sort((a, b) => rank(a) - rank(b));
  let n = 0, good = 0;
  const host = h('div'); $main.append(host);
  const show = () => {
    host.innerHTML = '';
    if (!queue.length) {
      host.append(h('div', { class: 'empty' }, h('h2', {}, 'Kör vége: ' + good + ' / ' + n + ' jó válasz'), h('p', {}, 'A rontott állítások a következő körben elöl jönnek.'), h('button', { class: 'btn primary', onclick: () => render() }, 'Új kör')));
      return;
    }
    const x = queue[0];
    host.append(h('p', { class: 'hint center' }, queue.length + ' van hátra' + (n ? ' · ' + good + '/' + n + ' jó' : '')),
      h('div', { class: 'hyp' }, h('p', { class: 'hyp-m' }, stLabel(x.l)), h('p', { class: 'q' }, x.s)));
    const answer = (u) => {
      const ok = u === x.v; n++; if (ok) good++; stResult(x, ok, stTF(u));
      queue.shift(); if (!ok) queue.splice(Math.min(4, queue.length), 0, x);
      btns.forEach(b => b.disabled = true);
      (u ? bT : bF).classList.add(ok ? 'is-key' : 'is-wrong'); if (!ok) (x.v ? bT : bF).classList.add('is-key');
      host.append(h('p', { class: 'verdict ' + (ok ? 'v-ok' : 'v-no') }, (ok ? 'Helyes. ' : 'Nem jó. ') + 'Az állítás ' + stTF(x.v) + '.'),
        h('p', { class: 'why', style: 'font-size:.95rem;color:var(--ink)', html: refify(x.e + ' [' + x.r + ']') }),
        guideDetails(h, cardsHtml(guideIdsFor({ lesson: x.l, text: x.s + ' ' + x.e }))),
        h('button', { class: 'btn primary wide', onclick: () => { show(); window.scrollTo(0, 0); } }, 'Következő'));
    };
    const bT = h('button', { class: 'opt', onclick: () => answer(true) }, h('span', { class: 'opt-t' }, 'Igaz'));
    const bF = h('button', { class: 'opt', onclick: () => answer(false) }, h('span', { class: 'opt-t' }, 'Hamis'));
    const btns = [bT, bF]; host.append(bT, bF);
  };
  show();
});

// vizsgaformátumú kérdés generálása: ugyanabból a leckéből, ikerállítás (azonos csoport) nélkül
function stDraw(pool, truth, k, used) {
  const cand = shuffle(pool.filter(x => x.v === truth && !used.has(x.g))).sort((a, b) => (stKnown(a) ? 1 : 0) - (stKnown(b) ? 1 : 0));
  const out = [];
  for (const x of cand) { if (out.length >= k) break; if (!used.has(x.g)) { out.push(x); used.add(x.g); } }
  return out.length === k ? out : null;
}
function stMake(type, l) {
  for (let t = 0; t < 30; t++) {
    const ll = l === 'all' ? pick(ST_L) : l; const pool = stPool(ll); const used = new Set();
    if (type === 'cx') {
      const v1 = Math.random() < 0.5, a = stDraw(pool, v1, 1, used); if (!a) continue;
      const v2 = Math.random() < 0.5, b = stDraw(pool, v2, 1, used); if (!b) continue;
      return { ll, xs: [a[0], b[0]] };
    }
    const odd = stDraw(pool, type === 'nr', 1, used), rest = stDraw(pool, type !== 'nr', 3, used);
    if (odd && rest) return { ll, xs: shuffle([odd[0], ...rest]), key: odd[0] };
  }
  return null;
}
route(/^\/allitas\/fv\/(nw|nr|cx)\/(\w+)$/, (type, l) => {
  if (l !== 'all' && !ST_L.includes(l)) return go('#/allitas');
  const title = { nw: 'Normál FV – HELYTELEN', nr: 'Normál FV – HELYES', cx: 'Komplex FV' }[type];
  bar(title, '#/allitas');
  $main.append(stChips(l, '#/allitas/fv/' + type + '/'));
  const host = h('div'); $main.append(host); let n = 0, good = 0;
  const next = () => {
    host.innerHTML = '';
    const q = stMake(type, l); if (!q) { host.append(h('p', {}, 'Ebből a leckéből nem rakható össze ilyen kérdés.')); return; }
    const head = type === 'nw' ? 'Válassza ki az egyetlen HELYTELEN állítást!' : type === 'nr' ? 'Válassza ki az egyetlen HELYES állítást!' : 'Válassza ki a helyes választ!';
    host.append(h('p', { class: 'hint center' }, stLabel(q.ll) + (n ? ' · ' + good + '/' + n + ' jó' : '')), h('p', { class: 'q' }, h('b', {}, head)));
    let opts, keyIdx;
    if (type === 'cx') {
      host.append(h('ol', {}, ...q.xs.map(x => h('li', {}, x.s))));
      opts = CX_OPTS; keyIdx = cxIndex(q.xs[0].v, q.xs[1].v);
    } else { opts = q.xs.map((x, i) => 'abcd'[i] + ') ' + x.s); keyIdx = q.xs.indexOf(q.key); }
    const btns = opts.map((o, i) => h('button', { class: 'opt', onclick: () => {
      const ok = i === keyIdx; n++; if (ok) good++;
      btns.forEach(b => b.disabled = true); btns[keyIdx].classList.add('is-key'); if (!ok) btns[i].classList.add('is-wrong');
      if (type === 'cx') {
        const u = [i === 0 || i === 1, i === 0 || i === 2];
        q.xs.forEach((x, j) => stResult(x, u[j] === x.v, stTF(u[j])));
      } else if (ok) stResult(q.key, true, stTF(q.key.v));
      else { stResult(q.xs[i], false, stTF(!q.xs[i].v)); stResult(q.key, false, 'nem ismerted fel'); }
      host.append(h('p', { class: 'verdict ' + (ok ? 'v-ok' : 'v-no') }, ok ? 'Helyes.' : 'Nem jó. A jó válasz: ' + opts[keyIdx].slice(0, 2)),
        h('p', { class: 'hint' }, 'Mind a(z) ' + q.xs.length + ' állítás, magyarázattal:'),
        ...q.xs.map(x => stExplain(x, x === q.key ? 'is-key' : '')),
        guideDetails(h, cardsHtml(guideIdsFor({ lesson: q.ll, text: q.xs.map(x => x.s + ' ' + x.e).join(' ') }))),
        h('button', { class: 'btn primary wide', onclick: () => { next(); window.scrollTo(0, 0); } }, 'Következő kérdés'));
    } }, h('span', { class: 'opt-t' }, o)));
    btns.forEach(b => host.append(b));
  };
  next();
});

// ================= HIBANAPLÓ =================
route(/^\/hibak$/, () => {
  bar('Hibanapló', '#/gyak');
  const E = store.errors;
  if (!E.length) { $main.append(h('div', { class: 'empty' }, h('h2', {}, 'Még nincs bejegyzés'), h('p', {}, 'Minden rontott vagy pontatlan válasz ide kerül, a helyes megoldással együtt.'), h('a', { class: 'btn primary', href: '#/gyak/bank' }, 'Feladatbank'))); return; }
  const by = {}; E.forEach(e => { (by[e.lesson] = by[e.lesson] || []).push(e); });
  const counts = Object.entries(by).sort((a, b) => b[1].length - a[1].length);
  $main.append(h('section', { class: 'card-s' }, h('h2', {}, 'Hol hibázol a legtöbbet'), ...counts.map(([l, a]) => h('p', { class: 'errbar' }, h('span', {}, LNAME[l] || l), h('span', { class: 'eb' }, h('i', { style: 'width:' + Math.round(a.length / E.length * 100) + '%' })), h('b', {}, String(a.length))))));
  const wrongIds = [...new Set(E.filter(e => ITEM_BY_ID[e.id] && (store.items[e.id] || {}).last !== 'ok').map(e => e.id))];
  if (wrongIds.length) $main.append(h('a', { class: 'btn primary wide', href: '#/gyak/bank?ids=' + wrongIds.join(',') }, 'A még nem javított ' + wrongIds.length + ' feladat újra'));
  const list = h('div', { class: 'errs' });
  E.slice(0, 150).forEach(e => list.append(h('div', { class: 'err ' + (e.kind === 'pontatlan' ? 'err-near' : '') },
    h('p', { class: 'err-m' }, new Date(e.ts).toLocaleString('hu-HU', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' · ' + (LNAME[e.lesson] || '') + ' · ' + e.src + ' · ' + e.kind),
    h('p', { class: 'err-l' }, (ITEM_BY_ID[e.id] ? e.id + ' · ' : '') + e.label),
    h('p', {}, 'Te: ' + (e.user || '–')), h('p', { class: 'err-c' }, 'Helyes: ' + e.correct),
    ITEM_BY_ID[e.id] ? h('a', { class: 'btn small', href: OUTPUTS.some(o => o.id === e.id) ? '#/gyak/gretl/' + e.id : '#/gyak/bank?ids=' + e.id }, 'Újra') : null)));
  $main.append(list, h('button', { class: 'btn danger', onclick: (ev) => { if (ev.target.dataset.sure) { store.errors = []; save(); render(); } else { ev.target.dataset.sure = 1; ev.target.textContent = 'Biztosan? Koppints újra'; } } }, 'Hibanapló ürítése'));
});

// ================= PRÓBA-ZH =================
const gradeOf = pct => pct >= 85 ? 'jeles' : pct >= 70 ? 'jó' : pct >= 55 ? 'közepes' : pct >= 50 ? 'elégséges' : 'elégtelen';
route(/^\/zh$/, () => {
  bar('Próba-ZH', null);
  if (store.active) { const M = MOCKS.find(m => m.id === store.active.id); $main.append(h('a', { class: 'btn primary wide', href: '#/zh/fut' }, 'Folyamatban: ' + M.title + ' – folytatás')); }
  $main.append(h('p', { class: 'lead' }, 'Pontosan a vizsga szerkezetében, időre. Csak a képletgyűjtemény és számológép. Közben nincs visszajelzés; a beadás után kapsz pontszámot és hibalistát. A számolós feladatok számai minden próbánál újak.'));
  MOCKS.forEach(M => {
    const hist = store.mocks.filter(m => m.id === M.id);
    $main.append(h('section', { class: 'card-s' }, h('h2', {}, M.title), h('p', {}, M.minutes + ' perc · ' + M.total + ' pont · ' + M.items.length + ' feladat'),
      h('ul', { class: 'mini' }, ...M.sections.map(([t, a, b]) => h('li', {}, t + ': ' + (b - a) + ' feladat'))),
      hist.length ? h('p', { class: 'hint' }, 'Eddig: ' + hist.map(x => fmt(x.score, 1)).join(', ') + ' pont') : null,
      h('button', { class: 'btn primary', disabled: store.active ? true : null, onclick: () => startMock(M) }, 'Indítás (' + M.minutes + ' perc)')));
  });
});
function startMock(M) {
  const fills = {};
  M.items.forEach(id => { const it = ITEM_BY_ID[id]; if (it.gen) fills[id] = MOCK_GENS[it.gen]().fill; });
  store.active = { id: M.id, start: Date.now(), answers: {}, fills }; save(); go('#/zh/fut');
}
let tick = null;
route(/^\/zh\/fut$/, () => {
  const A = store.active; if (!A) return go('#/zh');
  const M = MOCKS.find(m => m.id === A.id); bar(M.title.split(':')[0], null);
  const end = A.start + M.minutes * 60e3;
  $timer.hidden = false;
  const upd = () => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)); $timer.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); $timer.classList.toggle('low', s < 120); if (s <= 0) submit(true); };
  tick = setInterval(upd, 1000); upd();
  cleanup = () => { clearInterval(tick); $timer.hidden = true; };
  const views = [];
  M.sections.forEach(([t, a, b]) => {
    $main.append(h('h2', { class: 'sec' }, t));
    let lastCtx = null;
    M.items.slice(a, b).forEach(id => {
      const it = resolveItem(ITEM_BY_ID[id], MOCK_GENS, A.fills[id]);
      A.answers[id] = A.answers[id] || {};
      const v = new ItemView(it, { exam: true, answers: A.answers[id], num: id, onChange: save, ctxOpen: it.ctx && it.ctx !== lastCtx, showCtx: true });
      lastCtx = it.ctx || lastCtx; views.push(v); $main.append(v.el);
    });
  });
  const status = h('p', { class: 'hint center' });
  const sub = h('button', { class: 'btn primary wide', onclick: () => { const miss = views.filter(v => !v.answered()).length; if (miss && !sub.dataset.sure) { sub.dataset.sure = 1; sub.textContent = miss + ' feladat üres. Beadod így is?'; return; } submit(false); } }, 'Beadás');
  $main.append(status, sub, h('button', { class: 'btn ghost wide', onclick: (e) => { if (e.target.dataset.sure) { store.active = null; save(); go('#/zh'); } else { e.target.dataset.sure = 1; e.target.textContent = 'Biztosan megszakítod? Koppints újra'; } } }, 'Megszakítás'));
  function submit(timeout) {
    clearInterval(tick);
    const res = { id: M.id, title: M.title, ts: Date.now(), total: M.total, dur: Math.round((Date.now() - A.start) / 1000), timeout, answers: A.answers, fills: A.fills, score: null };
    store.lastResult = res; store.active = null; save(); go('#/zh/eredmeny');
  }
});
route(/^\/zh\/eredmeny$/, () => {
  const R = store.lastResult; if (!R) return go('#/zh');
  const M = MOCKS.find(m => m.id === R.id); bar('Eredmény', '#/zh');
  const head = h('section', { class: 'result' }); $main.append(head);
  const views = []; const textScores = {}; const errs = [];
  const body = h('div');
  M.sections.forEach(([t, a, b]) => {
    body.append(h('h2', { class: 'sec' }, t));
    M.items.slice(a, b).forEach(id => {
      const it = resolveItem(ITEM_BY_ID[id], MOCK_GENS, R.fills[id]);
      const v = new ItemView(it, { exam: true, answers: R.answers[id] || {}, num: id, ctxOpen: false, onTextScore: s => { textScores[id] = s; upd(); } });
      views.push([id, it, v]); body.append(v.el);
    });
  });
  $main.append(body);
  const results = {};
  views.forEach(([id, it, v]) => { const r = v.check(); results[id] = r; if (r.errs && r.errs.length) errs.push([id, it, r]); });
  // csak egyszer naplózzuk ugyanazt a beadást
  if (!R.logged) { views.forEach(([id, it]) => { const r = results[id]; if (r.ok !== null) recordItem(id, it.lesson, r.ok, r.ok === true ? null : errInfo(it, r, R.id)); }); R.logged = true; }
  function upd() {
    let s = 0; views.forEach(([id]) => { const r = results[id]; s += r && !r.text ? r.score : (textScores[id] || 0); });
    R.score = Math.round(s * 10) / 10;
    const rec = store.mocks.find(m => m.ts === R.ts); if (rec) rec.score = R.score; else store.mocks.push({ id: R.id, title: R.title, ts: R.ts, score: R.score, total: R.total, dur: R.dur });
    save();
    const pct = R.score / R.total * 100;
    head.innerHTML = '';
    head.append(h('p', { class: 'big' }, fmt(R.score, 1) + ' / ' + R.total), h('p', {}, fmt(pct, 0) + '% · a vizsga sávjai szerint: ' + gradeOf(pct)),
      h('p', { class: 'hint' }, 'Idő: ' + Math.floor(R.dur / 60) + ' perc ' + (R.dur % 60) + ' mp' + (R.timeout ? ' (lejárt az idő)' : '') + '. A szöveges feladatok pontja az önértékelésedből jön: lent pipáld ki.'),
      h('h3', {}, 'Hibalista (' + errs.length + ')'),
      errs.length ? h('ul', { class: 'mini' }, ...errs.map(([id, it, r]) => h('li', {}, h('a', { href: '#', onclick: (e) => { e.preventDefault(); views.find(x => x[0] === id)[2].el.scrollIntoView({ behavior: 'smooth' }); } }, id), ': ' + (it.type === 'calc' ? r.errs.map(e => e.label + ' – helyes: ' + strip(e.correct)).join('; ') : 'helyes: ' + strip(r.errs[0].correct))))) : h('p', {}, 'Nincs hibás zárt kérdés.'));
  }
  upd();
});

// ---------- indítás ----------
render();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(() => { });
