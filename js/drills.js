// Számolási drill: véletlen bemenetek (legfeljebb 3 tizedes), a helyes eredményt mindig a kód számolja.
import { T, F, fmt, rnd, pick } from './calc.js';

// ---------- eloszlásfüggvények a p-értékekhez (hogy a döntés konzisztens legyen) ----------
function lgamma(x) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x, tmp = x + 5.5; tmp -= (x + 0.5) * Math.log(tmp); let ser = 1.000000000190015;
  for (let j = 0; j < 6; j++) ser += c[j] / ++y;
  return -tmp + Math.log(2.5066282746310005 * ser / x);
}
function betacf(a, b, x) {
  let qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap;
  if (Math.abs(d) < 1e-30) d = 1e-30; d = 1 / d; let h = d;
  for (let m = 1; m <= 300; m++) {
    const m2 = 2 * m; let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d; h *= d * c;
    aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
    d = 1 + aa * d; if (Math.abs(d) < 1e-30) d = 1e-30; c = 1 + aa / c; if (Math.abs(c) < 1e-30) c = 1e-30; d = 1 / d;
    const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-14) break;
  }
  return h;
}
function ibeta(a, b, x) { // regularizált I_x(a,b)
  if (x <= 0) return 0; if (x >= 1) return 1;
  const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
}
function gammaP(a, x) { // regularizált alsó
  if (x <= 0) return 0;
  if (x < a + 1) { let ap = a, sum = 1 / a, del = sum; for (let n = 0; n < 500; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-15) break; } return sum * Math.exp(-x + a * Math.log(x) - lgamma(a)); }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
  for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-15) break; }
  return 1 - Math.exp(-x + a * Math.log(x) - lgamma(a)) * h;
}
export const pF = (f, d1, d2) => ibeta(d2 / 2, d1 / 2, d2 / (d2 + d1 * f));            // P(F > f)
export const pChi = (x, k) => 1 - gammaP(k / 2, x / 2);                                  // P(Chi² > x)
export const pT2 = (t, df) => ibeta(df / 2, 0.5, df / (df + t * t));                      // kétoldali

export function pStr(p) {
  if (p < 1e-15) return '≈ 0';
  if (p < 0.0001) return p.toExponential(2).replace('.', ',').replace('e', 'e');
  return fmt(p, 4);
}
export const DEC = ['minden standard szinten elvetjük', '5%-on és 10%-on elvetjük, 1%-on elfogadjuk', 'csak 10%-on vetjük el', 'minden standard szinten elfogadjuk'];
export function decIdx(p) { return p < 0.01 ? 0 : p < 0.05 ? 1 : p < 0.10 ? 2 : 3; }
const f3 = x => fmt(x);

// ---------- generátorok ----------
// Mindegyik: () => { title, stem, parts:[{l, f, alts?, int?, choice?}], sol, lesson }
export const DRILLS = {
  pred: {
    title: 'Predikció és reziduum', lesson: 'L1', gen() {
      const b = [T(rnd(-6, 6, 3)), T(rnd(0.15, 0.6, 3)), T(rnd(-1.5, 2.5, 3)), T(rnd(-1.2, 1.2, 3))];
      const x = [rnd(25, 140), rnd(1, 5), rnd(0, 2)];
      const yh = F.pred(b, x);
      let y = T(yh + rnd(-6, 6, 1), 1); if (Math.abs(y - yh) < 0.01) y = T(yh + 1.3, 1);
      const e = y - yh;
      return {
        stem: `Becsült modell (y: kínálati ár, millió Ft): ŷ = ${f3(b[0])} + ${f3(b[1])}·Terulet + ${f3(b[2])}·Szoba + ${f3(b[3])}·Felszoba. Egy lakásra: Terulet = ${x[0]}, Szoba = ${x[1]}, Felszoba = ${x[2]}; a tényleges ár ${fmt(y)} millió Ft. Számold ki a predikciót és a reziduumot! Alul- vagy felülbecsül a modell?`,
        parts: [{ l: 'ŷ (millió Ft)', f: () => yh }, { l: 'e = y − ŷ', f: () => e }, { l: 'A modell…', choice: ['alulbecsül', 'felülbecsül'], f: () => (e > 0 ? 0 : 1) }],
        sol: `ŷ = ${f3(b[0])} + ${f3(b[1])}·${x[0]} + ${f3(b[2])}·${x[1]} + ${f3(b[3])}·${x[2]} = <b>${fmt(yh)}</b>; e = ${fmt(y)} − ${fmt(yh)} = <b>${fmt(e)}</b> → ${e > 0 ? 'e &gt; 0: a modell kevesebbet mondott → <b>alulbecsül</b>' : 'e &lt; 0: a modell többet mondott → <b>felülbecsül</b>'}.`,
      };
    }
  },
  t: {
    title: 't-érték és kitakart std. error', lesson: 'L2', gen() {
      const n = pick([120, 250, 479, 642, 1406]), k = pick([3, 4, 5, 7]);
      const se = T(rnd(0.05, 1.2, 3)) || 0.112, b = T(se * rnd(-4, 4, 2) || 0.3);
      const df = n - (k + 1), t = b / se, p = pT2(t, df);
      const maskSe = Math.random() < 0.35;
      const tShown = T(t, 3);
      return maskSe ? {
        stem: `OLS-output (n = ${n}, k = ${k}): coefficient = ${f3(b)}; std. error = <b>NA</b>; t-ratio = ${fmt(tShown)}; p-value = ${pStr(pT2(tShown, df))}. Számold vissza a std. error-t, és add meg a t-teszt szabadsági fokát!`,
        parts: [{ l: 'std. error', f: () => b / tShown }, { l: 'DF', f: () => df, int: true }],
        sol: `se = coefficient / t-ratio = ${f3(b)} / ${fmt(tShown)} = <b>${fmt(b / tShown)}</b>; DF = n − p = ${n} − ${k + 1} = <b>${df}</b>.`,
      } : {
        stem: `OLS-output (n = ${n}, k = ${k}): coefficient = ${f3(b)}; std. error = ${f3(se)}; t-ratio = <b>NA</b>; p-value = ${pStr(p)}. Számold ki a t-értéket, és dönts a H0: β = 0 hipotézisről!`,
        parts: [{ l: 't', f: () => t }, { l: 'DF', f: () => df, int: true }, { l: 'Döntés a H0-ról', choice: DEC, f: () => decIdx(p) }],
        sol: `t = ${f3(b)} / ${f3(se)} = <b>${fmt(t)}</b> ~ t(${df}); p = ${pStr(p)} → ${DEC[decIdx(p)]} (${decIdx(p) === 3 ? 'a változó irreleváns' : decIdx(p) === 0 ? 'a változó minden szinten releváns' : 'a döntés a szinttől függ'}).`,
      };
    }
  },
  ci: {
    title: '95%-os konfidencia-intervallum', lesson: 'L2', gen() {
      const se = T(rnd(0.01, 0.6, 3)) || 0.05, b = T(rnd(-1.5, 1.8, 3));
      const L = b - 1.96 * se, U = b + 1.96 * se;
      return {
        stem: `coefficient = ${f3(b)}; std. error = ${f3(se)}; c0,975 = 1,96 (nagy DF). Számold ki a 95%-os konfidencia-intervallumot! Szignifikáns-e a változó 5%-on?`,
        parts: [{ l: 'alsó határ', f: () => L }, { l: 'felső határ', f: () => U }, { l: '5%-on szignifikáns?', choice: ['igen (a 0 nincs benne)', 'nem (a 0 benne van)'], f: () => (L > 0 || U < 0 ? 0 : 1) }],
        sol: `${f3(b)} ± 1,96·${f3(se)} = ${f3(b)} ± ${fmt(1.96 * se)} → <b>[${fmt(L)}; ${fmt(U)}]</b>. ${L > 0 || U < 0 ? 'A 0 nincs benne → 5%-on szignifikáns.' : 'A 0 benne van → 5%-on nem szignifikáns.'} <span class="kieg">a CI–szignifikancia kapcsolat a jegyzetben kiegészítésként szerepel</span>`,
      };
    }
  },
  fnest: {
    title: 'F-teszt (egymásba ágyazott modellek)', lesson: 'L2', gen() {
      const n = pick([150, 220, 479, 642, 800]), k1 = pick([5, 6, 8, 10, 12]), q = Math.min(pick([1, 2, 3, 4, 5]), k1 - 1);
      const r1 = T(rnd(0.3, 0.9, 3)); const r0 = T(r1 - rnd(0.001, 0.03, 3));
      const p1 = k1 + 1, f = F.fNested(r1, r0, q, n, p1), p = pF(f, q, n - p1);
      return {
        stem: `Bővebb modell: n = ${n}, ${k1} magyarázó változó, R² = ${f3(r1)}. A szűkebb modellt ${q} változó elhagyásával kapjuk, R² = ${f3(r0)}. Számold ki a szűkebb modellt a bővebbel szemben tesztelő F-tesztet, a szabadsági fokpárt, és dönts 5%-on (p = ${pStr(p)})!`,
        parts: [{ l: 'F', f: () => f }, { l: 'q (számláló)', f: () => q, int: true }, { l: 'n − pH1 (nevező)', f: () => n - p1, int: true }, { l: 'Preferált modell 5%-on', choice: ['szűkebb (H0)', 'bővebb (H1)'], f: () => (p < 0.05 ? 1 : 0) }],
        sol: `H0: az elhagyott ${q} koefficiens 0 (q = ${q}); pH1 = ${k1} + 1 = ${p1}. F = (${f3(r1)} − ${f3(r0)})/${q} / ((1 − ${f3(r1)})/(${n} − ${p1})) = <b>${fmt(f)}</b> ~ <b>F(${q}; ${n - p1})</b>. p = ${pStr(p)} → 5%-on ${p < 0.05 ? 'elvetjük a H0-t → a bővebb modell' : 'elfogadjuk a H0-t → a szűkebb modell'}.`,
      };
    }
  },
  anova: {
    title: 'ANOVA-F (globális relevancia)', lesson: 'L2', gen() {
      const n = pick([60, 95, 200, 479, 642, 1406]), k = pick([2, 3, 5, 7, 8]), r = T(rnd(0.02, 0.9, 3));
      const f = F.anova(r, k, n, k + 1);
      return {
        stem: `OLS: n = ${n}, ${k} magyarázó változó, R² = ${f3(r)}; az F(k, n − p) kitakarva. Számold ki, és add meg a szabadsági fokpárt!`,
        parts: [{ l: 'F', f: () => f }, { l: 'számláló sz.f.', f: () => k, int: true }, { l: 'nevező sz.f.', f: () => n - k - 1, int: true }],
        sol: `H0: β1 = … = β${k} = 0 (üres modell). F = (${f3(r)}/${k}) / ((1 − ${f3(r)})/${n - k - 1}) = <b>${fmt(f)}</b> ~ F(${k}; ${n - k - 1}).`,
      };
    }
  },
  white: {
    title: 'White-teszt', lesson: 'L3', gen() {
      const n = pick([95, 200, 479, 642, 1406, 8314]), k = pick([2, 3, 4, 5, 7]), r = T(rnd(0.003, 0.25, 3)) || 0.011;
      const W = F.white(n, r), df = F.whiteDf(k), p = pChi(W, df);
      return {
        stem: `Egy ${k} magyarázó változós OLS-modell (n = ${n}) White-tesztjének segédregressziójában R² = ${f3(r)}. Számold ki a tesztstatisztikát és a szabadsági fokot, és dönts (p = ${pStr(p)})!`,
        parts: [{ l: 'White = n·R²', f: () => W }, { l: 'Chi² sz.f.', f: () => df, int: true }, { l: 'Döntés', choice: DEC, f: () => decIdx(p) }],
        sol: `White = ${n}·${f3(r)} = <b>${fmt(W)}</b>; segédregresszorok: ${k} + ${k} + ${k * (k - 1) / 2} = <b>${df}</b> → Chi²(${df}). p = ${pStr(p)} → ${DEC[decIdx(p)]}${decIdx(p) === 3 ? ': homoszkedasztikus.' : decIdx(p) === 0 ? ': heteroszkedasztikus → nagy mintán robusztus SE.' : '.'}`,
      };
    }
  },
  reset: {
    title: 'RESET-teszt', lesson: 'L3', gen() {
      const n = pick([120, 479, 642, 8314]), k = pick([3, 4, 7, 8]), r0 = T(rnd(0.3, 0.9, 3)), r1 = T(r0 + rnd(0.001, 0.02, 3));
      const p0 = k + 1, f = F.fNested(r1, r0, 2, n, p0 + 2), p = pF(f, 2, n - p0 - 2);
      return {
        stem: `Tárgyi modell: n = ${n}, ${k} magyarázó változó, R² = ${f3(r0)}. A RESET segédregressziójának R²-e ${f3(r1)}. Számold ki az F-statisztikát és a szabadsági fokpárt! (p = ${pStr(p)})`,
        parts: [{ l: 'F', f: () => f }, { l: 'számláló', f: () => 2, int: true }, { l: 'nevező', f: () => n - p0 - 2, int: true }, { l: 'Döntés', choice: DEC, f: () => decIdx(p) }],
        sol: `pH1 = ${p0} + 2 = ${p0 + 2}. F = (${f3(r1)} − ${f3(r0)})/2 / ((1 − ${f3(r1)})/(${n} − ${p0 + 2})) = <b>${fmt(f)}</b> ~ <b>F(2; ${n - p0 - 2})</b>. p = ${pStr(p)} → ${DEC[decIdx(p)]}${decIdx(p) === 3 ? ': a lineáris függvényforma megfelelő.' : decIdx(p) === 0 ? ': nem lineáris → az OLS torzított, inkonzisztens.' : '.'}`,
      };
    }
  },
  fe: {
    title: 'FE szabadsági fok és F-tesztek', lesson: 'L6', gen() {
      const N = pick([19, 30, 50, 60, 97]), Tt = pick([4, 5, 6, 8]), k = pick([2, 3, 4]);
      const rols = T(rnd(0.01, 0.4, 3)), rfe = T(rols + rnd(0.1, 0.45, 3));
      const n = N * Tt, df = F.feDf(n, N, k);
      const ff = F.feF(rfe, rols, N, n, k), fa = F.feAnova(rfe, N, n, k);
      return {
        stem: `Kiegyensúlyozott panel: N = ${N}, T = ${Tt}, k = ${k}. R²FE (LSDV) = ${f3(rfe)}; R²OLS = ${f3(rols)}. Számold ki az FE szabadsági fokát, a fix hatások F-tesztjét és az FE ANOVA-F-tesztjét!`,
        parts: [{ l: 'DF = n − (N + k)', f: () => df, int: true }, { l: 'F (fix hatás)', f: () => ff }, { l: 'fix hatás: q', f: () => N - 1, int: true }, { l: 'F (ANOVA)', f: () => fa }, { l: 'ANOVA: q', f: () => N - 1 + k, int: true }],
        sol: `n = ${N}·${Tt} = ${n}; DF = ${n} − (${N} + ${k}) = <b>${df}</b>. Fix hatás: F = (${f3(rfe)} − ${f3(rols)})/${N - 1} / ((1 − ${f3(rfe)})/${df}) = <b>${fmt(ff)}</b> ~ F(${N - 1}; ${df}). ANOVA: q = ${N - 1} + ${k} = ${N - 1 + k}; F = (${f3(rfe)}/${N - 1 + k}) / ((1 − ${f3(rfe)})/${df}) = <b>${fmt(fa)}</b> ~ F(${N - 1 + k}; ${df}).`,
      };
    }
  },
  logitP: {
    title: 'Logit: Px és Qx', lesson: 'L7', gen() {
      const g = genLogit();
      return { stem: g.stem, parts: g.parts, sol: g.sol };
    }
  },
  mh: {
    title: 'Logit: marginális hatás', lesson: 'L7', gen() {
      const b = T(rnd(-3, 3, 3)) || 0.75, P = T(rnd(0.02, 0.97, 3));
      return {
        stem: `Logit-modell; egy adott megfigyelésre Px = ${f3(P)}. Az x koefficiense ${f3(b)}. Mennyi az x marginális hatása az y = 1 valószínűségére ebben a pontban?`,
        parts: [{ l: 'dPx/dx', f: () => F.mh(b, P) }],
        sol: `β·Px·Qx = ${f3(b)}·${f3(P)}·${fmt(1 - P)} = <b>${fmt(F.mh(b, P))}</b>: ha x 1 egységgel nő (c.p.), az y = 1 valószínűsége kb. ${fmt(Math.abs(F.mh(b, P)) * 100, 1)} százalékponttal ${b > 0 ? 'nő' : 'csökken'}. A hatás pontfüggő.`,
      };
    }
  },
  lnl: {
    title: '−2lnL, McFadden R², LR', lesson: 'L7', gen() {
      const n = pick([100, 400, 500, 1000, 1969]), f1 = Math.max(5, Math.round(n * rnd(0.04, 0.35, 3))), k = pick([2, 3, 4, 5]);
      const e = F.m2lnLempty(f1, n);
      const LL = -T(e / 2 * rnd(0.6, 0.95, 3), 3);
      const m = -2 * LL, lr = e - m, p = pChi(lr, k);
      return {
        stem: `Logit: n = ${n}, ebből y = 1: ${f1} megfigyelés; ${k} magyarázó változó; Log-likelihood = ${f3(LL)}. Számold ki: az üres modell −2lnL-jét, a tárgyi modell −2lnL-jét, a McFadden R²-et és a függetlenségvizsgálat LR-tesztjét (p = ${pStr(p)})!`,
        parts: [{ l: '−2lnL üres', f: () => e, alts: [() => -2 * (f1 * Math.log(T(f1 / n)) + (n - f1) * Math.log(T(1 - f1 / n)))] },
          { l: '−2lnL tárgyi', f: () => m }, { l: 'McFadden R²', f: () => (e - m) / e }, { l: 'LR', f: () => lr }, { l: 'Chi² sz.f.', f: () => k, int: true }],
        sol: `P = ${f1}/${n} = ${fmt(f1 / n, 4)}; −2lnL<sub>üres</sub> = −2(${f1}·ln P + ${n - f1}·ln Q) = <b>${fmt(e)}</b>. −2lnL<sub>tárgyi</sub> = −2·(${f3(LL)}) = <b>${fmt(m)}</b>. McFadden = (${fmt(e)} − ${fmt(m)})/${fmt(e)} = <b>${fmt((e - m) / e)}</b>. LR = <b>${fmt(lr)}</b> ~ Chi²(${k}); p = ${pStr(p)} → ${p < 0.01 ? 'minden szinten elvetjük az üres modellt' : DEC[decIdx(p)]}. <span class="kieg">ha a P-t is levágod (pl. 0,054), az üres modell −2lnL-je kicsit eltér; az app ezt is elfogadja</span>`,
      };
    }
  },
  lr: {
    title: 'LR-teszt (szűkebb vs. bővebb logit)', lesson: 'L7', gen() {
      const LL1 = -T(rnd(80, 900, 4), 3), q = pick([1, 2, 3]), LL0 = T(LL1 - rnd(0.05, 9, 3));
      const lr = (-2 * LL0) - (-2 * LL1), p = pChi(lr, q);
      return {
        stem: `Bővebb logit: Log-likelihood = ${f3(LL1)}. A szűkebb (${q} változó elhagyásával): Log-likelihood = ${f3(LL0)}. Számold ki az LR-tesztet, a szabadsági fokot, és dönts 5%-on (p = ${pStr(p)})!`,
        parts: [{ l: 'LR', f: () => lr }, { l: 'Chi² sz.f.', f: () => q, int: true }, { l: 'Preferált 5%-on', choice: ['szűkebb', 'bővebb'], f: () => (p < 0.05 ? 1 : 0) }],
        sol: `LR = (−2lnL<sub>H0</sub>) − (−2lnL<sub>H1</sub>) = ${fmt(-2 * LL0)} − ${fmt(-2 * LL1)} = <b>${fmt(lr)}</b> ~ Chi²(${q}); p = ${pStr(p)} → 5%-on ${p < 0.05 ? 'elvetjük a H0-t → a bővebb modell' : 'elfogadjuk a H0-t → a szűkebb modell'}.`,
      };
    }
  },
};

function genLogit() {
  const b0 = T(rnd(-4, 1, 3)), b1 = T(rnd(-1.5, 1.5, 3)), b2 = T(rnd(-1, 2.5, 3));
  const x1 = rnd(-3, 4), x2 = rnd(0, 3);
  const ys = b0 + b1 * x1 + b2 * x2, P = F.px(ys);
  const askQ = Math.random() < 0.4;
  return {
    stem: `Logit: y* = ${f3(b0)} ${b1 < 0 ? '−' : '+'} ${f3(Math.abs(b1))}·x1 ${b2 < 0 ? '−' : '+'} ${f3(Math.abs(b2))}·x2. Számold ki a(z) ${askQ ? 'y = 0 (működés)' : 'y = 1 (esemény)'} valószínűségét, ha x1 = ${x1}, x2 = ${x2}!`,
    parts: [{ l: 'y*', f: () => ys },
      { l: askQ ? 'Qx' : 'Px', f: () => (askQ ? 1 - P : P), alts: [() => { const p2 = F.px(T(ys)); return askQ ? 1 - T(p2) : p2; }, () => { const e = T(Math.exp(T(ys))); const p3 = e / (1 + e); return askQ ? 1 - T(p3) : p3; }] }],
    sol: `y* = ${f3(b0)} + (${f3(b1)})·${x1} + (${f3(b2)})·${x2} = <b>${fmt(ys)}</b>; e^y* = ${fmt(Math.exp(ys))}; Px = ${fmt(Math.exp(ys))}/(1 + ${fmt(Math.exp(ys))}) = <b>${fmt(P)}</b>${askQ ? `; Qx = 1 − Px = <b>${fmt(1 - P)}</b>` : ''}.`,
  };
}

// ---------- próba-ZH randomizált számolásai (a dokumentum feladatainak szerkezetében) ----------
export const MOCK_GENS = {
  z1pred(fx) {
    const b = [0.092, 0.006, -0.474, 0.067, -0.057, -0.094, 0.023, 1.105];
    const x = fx ? [fx.a, fx.b, fx.c, fx.d, fx.e, fx.f, fx.g] : [rnd(100, 900), rnd(1, 12), rnd(10, 80), rnd(2, 30), rnd(5, 40), rnd(20, 120), rnd(1, 6)];
    const yh = F.pred(b, x);
    let y = fx ? fx.y : T(yh + rnd(-4, 4, 1), 1); if (!fx && Math.abs(y - yh) < 0.01) y = T(yh - 1.2, 1);
    const names = ['NyerVall', 'Letszam', 'ForgEszk', 'HLejKot', 'RLejKot', 'AnyagRaf', 'ECsLeir'];
    return {
      fill: { a: x[0], b: x[1], c: x[2], d: x[3], e: x[4], f: x[5], g: x[6], y },
      parts: [{ l: 'Predikció (mrd Ft)', f: () => yh }, { l: 'Reziduum (mrd Ft)', f: () => y - yh }, { l: 'A modell…', choice: ['alulbecsül', 'felülbecsül'], f: () => (y - yh > 0 ? 0 : 1) }],
      sol: `ŷ = 0,092 + ${names.map((nm, i) => `${f3(b[i + 1])}·${x[i]}`).join(' + ').replace(/\+ −/g, '− ').replace(/\+ -/g, '− ')} = <b>${fmt(yh)} mrd Ft</b>. e = ${fmt(y)} − ${fmt(yh)} = <b>${fmt(y - yh)}</b> → ${y - yh > 0 ? 'a modell kevesebbet mondott → <b>alulbecsül</b>' : 'a modell többet mondott → <b>felülbecsül</b>'}.`,
    };
  },
  z2logit(fx) {
    const ny = fx ? fx.a : rnd(-3, 4), ad = fx ? fx.b : rnd(1, 4);
    const ys = -5.73 - 0.63 * ny + 2.31 * ad, P = F.px(ys);
    return {
      fill: { a: ny, b: ad },
      parts: [{ l: 'Px (csőd)', f: () => P, alts: [() => F.px(T(ys))] }, { l: 'Qx (működés)', f: () => 1 - P, alts: [() => 1 - T(P)] },
        { l: 'Marginális hatás (nyereség)', f: () => F.mh(-0.63, P), alts: [() => -0.63 * T(P) * (1 - T(P))] }],
      sol: `y* = −5,73 − 0,63·${ny} + 2,31·${ad} = <b>${fmt(ys)}</b>; e^y* = ${fmt(Math.exp(ys))}; Px = <b>${fmt(P)}</b> (csőd); Qx = 1 − Px = <b>${fmt(1 - P)}</b> (működés). Marginális hatás: −0,63·${fmt(P)}·${fmt(1 - P)} = <b>${fmt(F.mh(-0.63, P))}</b>: ha a nyereség 1-gyel nő, c.p., a csődvalószínűség kb. ${fmt(Math.abs(F.mh(-0.63, P)) * 100, 1)}%-kal (százalékponttal) csökken.`,
    };
  },
};
