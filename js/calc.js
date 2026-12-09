// Számolási motor: levágás 3 tizedesre (kerekítés nélkül, 0 felé), magyar számformátum, válaszellenőrzés.

/** Levágás d tizedesre (0 felé). A lebegőpontos zajt (2.3119999…) 9 tizedesre igazítva szűri. */
export function T(x, d = 3) {
  if (!isFinite(x)) return x;
  const m = Math.pow(10, d);
  const y = Number((x * m).toFixed(6));          // 2311.9999999 -> 2312.000000
  return Math.trunc(y) / m;
}

/** Magyar kiírás: tizedesvessző, ezres tagolás nélkül, legfeljebb d tizedes (levágva). */
export function fmt(x, d = 3) {
  if (x === null || x === undefined || !isFinite(x)) return String(x);
  let v = T(x, d);
  let s = v.toFixed(d);
  if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
  if (s === '-0') s = '0';
  return s.replace('.', ',').replace('-', '−');
}
/** Pontosan d tizedessel (levágva), záró nullákkal. */
export function fmtFixed(x, d = 3) {
  return T(x, d).toFixed(d).replace('.', ',').replace('-', '−');
}

/** Felhasználói bevitel -> szám. Elfogad: "1,646", "1.646", "−0,5", "1 234,5", "6,78e-07". */
export function parseNum(s) {
  if (s === null || s === undefined) return NaN;
  let t = String(s).trim().replace(/\s+/g, '').replace(/[−–—]/g, '-').replace(/,/g, '.');
  if (t === '' || t === '-' || t === '.') return NaN;
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return NaN;
  return Number(t);
}

/**
 * Ellenőrzés. canon: a levágási szabály szerinti helyes érték (már levágva).
 * alts: más, a jegyzetben is előforduló számolási utak eredményei (pl. pontos bemenetekkel).
 * Visszaad: {status: 'exact'|'near'|'wrong'|'empty', note}
 *  exact: pontosan a levágott érték (vagy egy alternatív út levágott értéke)
 *  near : legfeljebb 0,002-vel (nagy számoknál 0,05%-kal) tér el – tipikusan kerekítés vagy köztes levágás
 */
export function check(input, canon, alts = [], opts = {}) {
  const v = parseNum(input);
  if (isNaN(v)) return { status: 'empty' };
  const tol = opts.int ? 0 : Math.max(0.0021, Math.abs(canon) * 0.0005);
  const all = [canon, ...alts];
  if (all.some(a => Math.abs(v - a) < 1e-9)) return { status: 'exact' };
  if (opts.int) return { status: 'wrong' };
  if (all.some(a => Math.abs(v - a) <= tol)) {
    // kerekített-e a levágás helyett?
    const rounded = Math.round(canon * 1000) / 1000;
    const note = Math.abs(v - rounded) < 1e-9 && Math.abs(rounded - canon) > 1e-9
      ? 'Ez a kerekített érték. A vizsgán levágás kell: ' + fmtFixed(canon) + '.'
      : 'Elfogadható eltérés (köztes levágás vagy kerekítés okozhatja). A pontos levágott érték: ' + fmtFixed(canon) + '.';
    return { status: 'near', note };
  }
  return { status: 'wrong' };
}

// ---- Képletek (a jegyzet 8.3 táblája szerint) ----
export const F = {
  pred: (b, x) => b[0] + x.reduce((s, xi, i) => s + b[i + 1] * xi, 0),
  t: (b, se) => b / se,
  ciL: (b, se, c = 1.96) => b - c * se,
  ciU: (b, se, c = 1.96) => b + c * se,
  fNested: (r1, r0, q, n, p1) => ((r1 - r0) / q) / ((1 - r1) / (n - p1)),
  anova: (r2, k, n, p) => (r2 / k) / ((1 - r2) / (n - p)),
  white: (n, r2) => n * r2,
  whiteDf: k => k + k + k * (k - 1) / 2,
  feDf: (n, N, k) => n - (N + k),
  feF: (rfe, rols, N, n, k) => ((rfe - rols) / (N - 1)) / ((1 - rfe) / (n - (N + k))),
  feAnova: (rfe, N, n, k) => (rfe / ((N - 1) + k)) / ((1 - rfe) / (n - (N + k))),
  px: ys => Math.exp(ys) / (1 + Math.exp(ys)),
  mh: (b, P) => b * P * (1 - P),
  m2lnLempty: (f1, n) => { const P = f1 / n; return -2 * (f1 * Math.log(P) + (n - f1) * Math.log(1 - P)); },
  mcf: (e, m) => (e - m) / e,
};

/** Egyenletes véletlen szám d tizedessel [a, b]-ben. */
export function rnd(a, b, d = 0) {
  const m = Math.pow(10, d);
  return Math.round((a + Math.random() * (b - a)) * m) / m;
}
export function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
export function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
