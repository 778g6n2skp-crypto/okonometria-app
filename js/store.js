// Állapot a telefonon (localStorage). Minden írás try/catch-ben: ha a tároló nem elérhető, az app memóriában fut tovább.
const KEY = 'okonometria-v1';
const DEF = () => ({
  lessons: {},        // L1: {card, seen:[idx], done, checks:{i:'ok'|'no'}}
  hyp: {},            // id: {box, due, right, wrong}
  items: {},          // id: {tries, right, last:'ok'|'near'|'no', ts}
  errors: [],         // {ts, src, id, lesson, label, user, correct, note}
  mocks: [],          // {id, ts, score, total, dur}
  active: null,       // folyamatban lévő próba-ZH
  examDate: '',       // a felhasználó állítja be (Beállítások)
  drills: {},         // kulcs: {tries, right}
  st: {},             // állítás-pörgető: id: {box, due, right, wrong, seen}
});
let S;
try { S = Object.assign(DEF(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = DEF(); }
export const store = S;
export const storageOk = (() => { try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); return true; } catch { return false; } })();
export function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* tároló nem elérhető */ } }
export function resetAll() { const d = DEF(); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, d); save(); }
export function exportData() { return JSON.stringify(S); }
export function importData(txt) { const o = JSON.parse(txt); for (const k of Object.keys(S)) delete S[k]; Object.assign(S, DEF(), o); save(); }

export function lessonState(id) { return S.lessons[id] || (S.lessons[id] = { card: 0, seen: [], done: false, checks: {} }); }

/** Feladateredmény rögzítése; hiba esetén bejegyzés a hibanaplóba. */
export function recordItem(id, lesson, ok, errInfo) {
  const r = S.items[id] || (S.items[id] = { tries: 0, right: 0, last: null, ts: 0 });
  r.tries++; if (ok === true || ok === 'near') r.right++;
  r.last = ok === true ? 'ok' : ok === 'near' ? 'near' : 'no'; r.ts = Date.now();
  if (ok !== true && errInfo) {
    S.errors.unshift({ ts: Date.now(), id, lesson, ...errInfo, kind: ok === 'near' ? 'pontatlan' : 'hibás' });
    if (S.errors.length > 400) S.errors.length = 400;
  }
  save();
}
export function recordDrill(key, lesson, ok, errInfo) {
  const r = S.drills[key] || (S.drills[key] = { tries: 0, right: 0, lesson });
  r.tries++; if (ok) r.right++;
  if (!ok && errInfo) { S.errors.unshift({ ts: Date.now(), id: 'drill:' + key, lesson, ...errInfo, kind: 'hibás' }); if (S.errors.length > 400) S.errors.length = 400; }
  save();
}

// ---- ismétlésütemezés (Leitner-dobozok, egy hétre hangolva) ----
const MIN = 60e3, DAY = 864e5;
const INTERVAL = [0, 10 * MIN, DAY, 2 * DAY, 3 * DAY, 5 * DAY];
export function hypState(id) { return S.hyp[id] || (S.hyp[id] = { box: 0, due: 0, right: 0, wrong: 0, seen: false }); }
export function rateHyp(id, rating) { // 0 nem tudtam, 1 nehéz, 2 tudtam
  const h = hypState(id); h.seen = true; const now = Date.now();
  if (rating === 0) { h.box = 0; h.due = now; h.wrong++; }
  else if (rating === 1) { h.box = Math.max(1, Math.min(h.box, 2)); h.due = now + (h.box <= 1 ? 10 * MIN : DAY); h.right++; }
  else { h.box = Math.min(5, h.box + 1); h.due = now + INTERVAL[h.box]; h.right++; }
  save();
}
export function hypQuizResult(id, ok) {
  const h = hypState(id); h.seen = true;
  if (!ok) { h.box = 0; h.due = Date.now(); h.wrong++; } else { h.right++; if (h.due <= Date.now()) { h.box = Math.min(5, h.box + 1); h.due = Date.now() + INTERVAL[h.box]; } }
  save();
}
export function isDue(id) { const h = S.hyp[id]; return !h || !h.seen || h.due <= Date.now(); }
