// Vizsgaformátumú számolások: minden feladatnál a teljes esettanulmány-szöveg és egy belsőleg konzisztens
// GRETL-output jelenik meg (mint a vizsgán), a kérdés a próba-ZH / típusfeladatok szövegezését követi.
// Levágás: a megoldókulcs a koefficienseket és az R²-et 3 tizedesre levágva helyettesíti be (pl. −3,784 + 0,402·30 …);
// a pontos (outputban látható) értékekkel számolt eredményt is elfogadjuk.
import { T, fmtFixed, rnd, pick, shuffle } from './calc.js';
const fmt = (x, d = 3) => fmtFixed(x, d);
import { pF, pChi, pT2, pStr, DEC, decIdx } from './drills.js';
import { MK_CARDS } from './data/mk_cards.js';
import { md } from './mdlite.js';

// ---------- GRETL-formázás ----------
const cm = s => s.replace('.', ',');
const expFmt = (x, d) => { const [m, e] = x.toExponential(d).split('e'); const sg = e[0] === '-' ? '-' : '+'; const ee = e.replace(/^[-+]/, ''); return cm(m) + 'e' + (sg === '-' ? '-' : '+') + ee.padStart(ee.length > 2 ? 3 : 2, '0'); };
const s6 = x => (x !== 0 && Math.abs(x) < 1e-4 ? expFmt(x, 5) : cm(x.toPrecision(6)));
const s4 = x => cm(x.toPrecision(4));
const st = x => (Math.abs(x) >= 1 ? cm(x.toPrecision(7)) : cm(x.toFixed(6)));
const pv = p => (p < 1e-4 ? expFmt(p, 2).replace(/e-(\d\d)$/, 'e-0$1') : cm(p.toFixed(4)));
// nagyon nagy |z|-nél a p alulcsordul: aszimptotikus közelítés 2·φ(z)/|z|, tízes alapú kitevővel
const pvTiny = z => { const a = Math.abs(z); const l10 = Math.log10(2) - a * a / 2 / Math.LN10 - Math.log10(a * Math.sqrt(2 * Math.PI)); const e = Math.floor(l10); const m = Math.pow(10, l10 - e); return cm(m.toFixed(2)) + 'e-' + String(-e).padStart(3, '0'); };
const stars = p => (p < 0.01 ? '***' : p < 0.05 ? '**' : p < 0.1 ? '*' : '');
const r6 = x => Number(x.toPrecision(6));
const pZ = z => pChi(z * z, 1);
const P = x => Math.exp(x) / (1 + Math.exp(x));
const f3 = x => fmt(x);
const tr = x => T(x, 3);
const NA = 'NA';

function coefTable(rows, statName = 't-ratio') {
  const L = ['             coefficient   std. error   ' + statName.padEnd(9) + '  p-value', '  ' + '-'.repeat(58)];
  for (const r of rows) {
    const b = r.mask === 'b' ? NA : s6(r.b), se = r.mask === 'se' ? NA : s6(r.se), t = r.mask === 't' ? NA : s4(r.t);
    const ps = r.p > 0 ? pv(r.p) : pvTiny(r.t);
    L.push('  ' + r.name.padEnd(10) + ' ' + b.padStart(11) + '   ' + se.padStart(11) + '   ' + t.padStart(8) + '   ' + ps.padEnd(10) + ' ' + stars(r.p));
  }
  return L.join('\n');
}
const pair = (a, av, b, bv) => '  ' + a.padEnd(19) + av.padStart(10) + '   ' + b.padEnd(19) + bv.padStart(10);
const box = (s) => `<mark>${s}</mark>`;

// ---------- esettanulmány-sablonok (a kurzus esetei alapján) ----------
const SC = {
  lakas: {
    text: 'Budai lakások kínálati árát (KinArMFt, millió Ft) magyarázzuk az alapterülettel (Terulet, m2), a szobaszámmal (Szoba, db) és a félszobák számával (Felszoba, db). Az illesztett OLS modell (Modell 1) a következő:',
    dep: 'KinArMFt', unit: 'millió Ft', n: [500, 900], R2: [0.68, 0.84], sd: [20, 28], mean: [30, 40],
    vars: [
      { name: 'const', se: [0.8, 1.5], t: [-4.5, -1.2] },
      { name: 'Terulet', se: [0.012, 0.025], t: [16, 30], x: [30, 120], xl: 'Terület' },
      { name: 'Szoba', se: [0.45, 0.8], t: [-0.6, 3.2], x: [1, 4], xl: 'Szoba' },
      { name: 'Felszoba', se: [0.7, 1.0], t: [-1.2, 1.2], x: [0, 2], xl: 'Félszoba' },
    ],
    obj: 'lakásra', ext: [['a fürdőszobák számával', 1], ['a fürdőszobák számával és az erkély meglétével (dummy)', 2]],
  },
  ceg: {
    text: 'Vállalatok nettó árbevételét (NettoArbev, mrd Ft) magyarázzuk az eszközállománnyal (Eszkozok, mrd Ft), a saját tőkével (SajToke, mrd Ft) és a kötelezettségekkel (Kotelez, mrd Ft). Az illesztett OLS modell (Modell 1) a következő:',
    dep: 'NettoArbev', unit: 'mrd Ft', n: [150, 480], R2: [0.45, 0.8], sd: [8, 16], mean: [6, 14],
    vars: [
      { name: 'const', se: [0.3, 0.9], t: [-2.5, 2.5] },
      { name: 'Eszkozok', se: [0.04, 0.12], t: [2.5, 9] },
      { name: 'SajToke', se: [0.05, 0.15], t: [-3.5, 1.8] },
      { name: 'Kotelez', se: [0.05, 0.14], t: [-0.8, 5] },
    ],
    xvals: [[5, 60], [1, 30], [2, 40]], obj: 'vállalatra', ext: [['a foglalkoztatottak számával (Letszam, ezer fő)', 1], ['a vállalat korával és a külföldi tulajdon dummyjával', 2]],
  },
};

function genOLS(key) {
  const sc = SC[key];
  const n = rnd(sc.n[0], sc.n[1]), k = sc.vars.length - 1, p = k + 1, df = n - p;
  const rows = sc.vars.map(v => { const se = r6(rnd(v.se[0], v.se[1], 6)); let t = rnd(v.t[0], v.t[1], 3); if (Math.abs(t) < 0.15) t = 0.35; const b = r6(se * t); const tt = b / se; return { name: v.name, b, se, t: tt, p: pT2(tt, df) }; });
  const R2 = Number(rnd(sc.R2[0], sc.R2[1], 6).toFixed(6)), sd = rnd(sc.sd[0], sc.sd[1], 5), mean = rnd(sc.mean[0], sc.mean[1], 5);
  const SST = sd * sd * (n - 1), SSR = (1 - R2) * SST, adj = 1 - (1 - R2) * (n - 1) / df;
  const Fv = (R2 / k) / ((1 - R2) / df), pFv = pF(Fv, k, df);
  const LL = -n / 2 * (1 + Math.log(2 * Math.PI) + Math.log(SSR / n));
  const o = { sc, n, k, p, df, rows, R2, adj, Fv, pFv, sd, mean, SSR, ser: Math.sqrt(SSR / df), LL, AIC: -2 * LL + 2 * p, SC: -2 * LL + p * Math.log(n), HQ: -2 * LL + 2 * p * Math.log(Math.log(n)) };
  return o;
}
function olsOut(o, maskF = false) {
  const head = `Model 1: OLS, using observations 1-${o.n}\nDependent variable: ${o.sc.dep}\n\n`;
  const fLbl = `F(${o.k}, ${o.df})`;
  const tail = '\n\n' + [pair('Mean dependent var', st(o.mean), 'S.D. dependent var', st(o.sd)), pair('Sum squared resid', st(o.SSR), 'S.E. of regression', st(o.ser)),
    pair('R-squared', o.R2.toFixed(6).replace('.', ','), 'Adjusted R-squared', st(o.adj)), pair(fLbl, maskF ? NA : st(o.Fv), 'P-value(F)', pv(o.pFv)),
    pair('Log-likelihood', st(o.LL), 'Akaike criterion', st(o.AIC)), pair('Schwarz criterion', st(o.SC), 'Hannan-Quinn', st(o.HQ))].join('\n');
  return `<p>${o.sc.text}</p><pre class="gretl">${head}${coefTable(o.rows)}${tail}</pre>`;
}
const markNA = html => html.replace(/ NA(?=[ \n])/g, ' ' + box('NA'));
const q = s => `<p class="q-exam"><b>${s}</b></p>`;
const altNote = (a, b) => (Math.abs(tr(a) - tr(b)) > 1e-9 ? ` <span class="kieg">a pontos outputértékekkel ${fmt(b)} jön ki – ez is elfogadott</span>` : '');

const CI_OPTS = (x) => [
  `A(z) ${x} valódi (sokasági) koefficiense 95%-os bizonyossággal az alsó és a felső határ közé esik: ha a(z) ${x} 1 egységgel nő, c.p., az eredményváltozó várható értéke 95%-os bizonyossággal legalább az alsó, legfeljebb a felső határnyi egységgel változik.`,
  `Ha a(z) ${x} 1 egységgel nő, az eredményváltozó biztosan az alsó és a felső határnyi egység között változik.`,
  `A becsült koefficiens (β̂) 95%-os valószínűséggel esik az alsó és a felső határ közé.`,
  `A megfigyelések 95%-ában az eredményváltozó értéke az alsó és a felső határ közé esik.`,
];
const CI_TXT = (x, L, U, u) => `A(z) ${x} valódi (sokasági) koefficiense 95%-os bizonyossággal ${L} és ${U} közé esik: ha a(z) ${x} 1 egységgel nő, ceteris paribus, az eredményváltozó várható értéke 95%-os bizonyossággal legalább ${L}, legfeljebb ${U} ${u}-tal változik.`;

// ---------- logit ----------
function genLogitEFt() {
  const n = rnd(1500, 2500), f1 = Math.round(n * rnd(0.04, 0.09, 3));
  const defs = [['const', -2.6, -1.8, 0.09, 0.14], ['narbevEFt', 1.5e-6, 4.5e-6, 0.9e-6, 1.4e-6], ['beszk', -2e-6, 2e-6, 1.1e-6, 1.6e-6], ['feszk', -4e-6, 1e-6, 2.5e-6, 3.5e-6], ['sajtoke', -6e-5, -3e-5, 6e-6, 9e-6]];
  const rows = defs.map(([name, a, b, sa, sb]) => { const bb = r6(a + Math.random() * (b - a)), se = r6(sa + Math.random() * (sb - sa)); const z = bb / se; return { name, b: bb, se, t: z, p: pZ(z) }; });
  const Pm = f1 / n, e = -2 * (f1 * Math.log(Pm) + (n - f1) * Math.log(1 - Pm));
  const m = e * rnd(0.82, 0.92, 4), LL = -m / 2, mcf = (e - m) / e, lr = e - m;
  return { n, f1, rows, Pm, e, m, LL, mcf, lr, k: 4, sd: Math.sqrt(Pm * (1 - Pm) * n / (n - 1)) };
}
function logitOut(o, mask = {}) {
  const rows = o.rows.map((r, i) => ({ ...r, mask: mask.row === i ? mask.what : undefined }));
  const corr = o.n - o.f1 + Math.round(o.f1 * 0.06);
  return `<p>Vállalatok csődjét (csod = 1: csődbe ment; 0: működik) modellezzük logit modellel a nettó árbevétellel (narbevEFt), a befektetett eszközökkel (beszk), a forgóeszközökkel (feszk) és a saját tőkével (sajtoke). A változók ezer Ft-ban vannak.</p><pre class="gretl">Model 1: Logit, using observations 1-${o.n}\nDependent variable: csod\n\n${coefTable(rows, 'z')}\n\n${[
    pair('Mean dependent var', o.Pm.toFixed(6).replace('.', ','), 'S.D. dependent var', o.sd.toFixed(6).replace('.', ',')),
    pair('McFadden R-squared', mask.mcf ? NA : o.mcf.toFixed(6).replace('.', ','), 'Adjusted R-squared', (o.mcf - 5 / o.e * 2).toFixed(6).replace('.', ',')),
    pair('Log-likelihood', st(o.LL), 'Akaike criterion', st(-2 * o.LL + 10))].join('\n')}\n\nNumber of cases 'correctly predicted' = ${corr} (${cm((corr / o.n * 100).toFixed(1))}%)\nLikelihood ratio test: Chi-square(4) = ${mask.lr ? NA : st(o.lr)} [${cm(pChi(o.lr, 4).toFixed(4))}]</pre>`;
}
function genLogitRatio() {
  for (;;) {
    const b = [r6(rnd(-3.2, -1.2, 4)), r6(rnd(-4, 5, 4)), r6(rnd(-3, 4, 4)), r6(rnd(-5, -0.5, 4))];
    const x = [rnd(0.1, 0.9, 1), rnd(0.1, 0.9, 1), rnd(0.1, 0.8, 1)];
    const ys = b[0] + b[1] * x[0] + b[2] * x[1] + b[3] * x[2], Pp = P(ys);
    if (Pp > 0.04 && Pp < 0.96) return { b, x, ys, P: Pp };
  }
}

// ---------- tesztek értelmezése (szöveges feladat) ----------
function chiForP(p, df) { let lo = 0, hi = 2000; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (pChi(m, df) > p) lo = m; else hi = m; } return (lo + hi) / 2; }
const P_SET = () => pick([rnd(1e-12, 1e-5, 14), rnd(0.0002, 0.008, 4), rnd(0.012, 0.045, 4), rnd(0.055, 0.095, 4), rnd(0.15, 0.95, 4)]);
const TESTS = {
  sargan: { case: 'tsls', title: 'Sargan-teszt', q: 'Értelmezze a Sargan-teszt eredményét és annak következményét a TSLS becslés konzisztenciája tekintetében!',
    out: (s, p, df) => `Sargan over-identification test -\n  Null hypothesis: all instruments are valid\n  Test statistic: LM = ${st(s)}\n  with p-value = P(Chi-square(${df}) > ${st(s)}) = ${pv(p)}`,
    H0: ['Az instrumentumok nem korrelálnak a hibataggal (exogének)', 'Az instrumentumok relevánsak (korrelálnak az instrumentált regresszorral)', 'Az OLS és a TSLS egyaránt konzisztens', 'Az instrumentumok korrelálnak a hibataggal'],
    K: ['Az instrumentumok exogének → a TSLS-becslés konzisztens', 'Legalább egy instrumentum korrelál a hibataggal → a TSLS is inkonzisztens, új instrumentum kell', 'Az OLS a preferált, mert hatásosabb', 'Az instrumentumok gyengék → a TSLS standard hibái nagyok'],
    k: rej => (rej ? 1 : 0), h1: 'legalább egy instrumentum korrelál a hibataggal', acc: 'az instrumentumok exogének, így a TSLS-becslés konzisztens', rej: 'legalább egy instrumentum érvénytelen (korrelál a hibataggal), így a TSLS-becslés is inkonzisztens – új instrumentumot kell keresni' },
  hausIV: { case: 'tsls', title: 'Hausman-teszt (OLS vs. TSLS)', q: 'Értelmezze a Hausman-teszt eredményét és annak következményét az OLS vs. TSLS-modellek közötti választás tekintetében!',
    out: (s, p, df) => `Hausman test -\n  Null hypothesis: OLS estimates are consistent\n  Asymptotic test statistic: Chi-square(${df}) = ${st(s)}\n  with p-value = ${pv(p)}`,
    H0: ['Az OLS és a TSLS egyaránt konzisztens (a regresszorok exogének)', 'Csak a TSLS konzisztens (van endogén regresszor)', 'Az instrumentumok nem korrelálnak a hibataggal', 'Az RE és az FE egyaránt konzisztens'],
    K: ['Az OLS a preferált (konzisztens és hatásosabb)', 'A TSLS a preferált (csak az konzisztens)', 'Az FE a preferált', 'Az instrumentumok érvénytelenek'],
    k: rej => (rej ? 1 : 0), h1: 'csak a TSLS konzisztens (legalább egy regresszor endogén)', acc: 'a regresszorok exogének, mindkét becslés konzisztens, de az OLS hatásosabb, ezért OLS-t kell alkalmazni', rej: 'legalább egy regresszor endogén, csak a TSLS konzisztens, ezért TSLS-t kell alkalmazni' },
  bp: { case: 'panel', title: 'Breusch–Pagan-teszt', q: 'Értelmezze a Breusch–Pagan-teszt eredményét és annak következményét az OLS vs. FE/RE-modellek közötti választás tekintetében!',
    out: (s, p) => `Breusch-Pagan test -\n  Null hypothesis: Variance of the unit-specific error = 0\n  Asymptotic test statistic: Chi-square(1) = ${st(s)}\n  with p-value = ${pv(p)}`, df: 1,
    H0: ['Az egyedspecifikus hiba varianciája zéró (nincs fix hatás)', 'Az RE és az FE egyaránt konzisztens', 'A csoportok konstansa megegyezik, az FE-vel szemben', 'A hibatag homoszkedasztikus'],
    K: ['A pooled OLS a preferált', 'RE-t vagy FE-t kell alkalmazni (a kettő között a Hausman-teszt dönt)', 'Biztosan az FE a preferált', 'TSLS-t kell alkalmazni'],
    k: rej => (rej ? 1 : 0), h1: 'az egyedspecifikus hiba varianciája nem zéró', acc: 'nincs fix hatás, minden módszer konzisztens, de a pooled OLS a hatásosabb, ezért OLS-t kell alkalmazni', rej: 'van fix hatás, ezért RE-t vagy FE-t kell alkalmazni (a kettő között a Hausman-teszt dönt)' },
  hausP: { case: 'panel', title: 'Hausman-teszt (RE vs. FE)', q: 'Értelmezze a Hausman-teszt eredményét és annak következményét az RE vs. FE-modellek közötti választás tekintetében!',
    out: (s, p, df) => `Hausman test -\n  Null hypothesis: GLS estimates are consistent\n  Asymptotic test statistic: Chi-square(${df}) = ${st(s)}\n  with p-value = ${pv(p)}`,
    H0: ['Az RE- és az FE-becslés egyaránt konzisztens (a fix hatás nem korrelál a regresszorokkal)', 'Csak az FE konzisztens', 'Az egyedspecifikus hiba varianciája zéró', 'Az OLS és a TSLS egyaránt konzisztens'],
    K: ['Az RE a preferált (konzisztens és hatásos)', 'Az FE a preferált (csak az konzisztens)', 'A pooled OLS a preferált', 'TSLS-t kell alkalmazni'],
    k: rej => (rej ? 1 : 0), h1: 'csak az FE konzisztens (a fix hatás korrelál a regresszorokkal)', acc: 'a fix hatás nem korrelál a regresszorokkal, az RE konzisztens és hatásos, ezért RE-t kell alkalmazni', rej: 'a fix hatás korrelál a regresszorokkal, csak az FE konzisztens, ezért FE-t kell alkalmazni' },
  feF: { case: 'panel', title: 'Fix hatások F-tesztje (OLS vs. FE)', q: 'Értelmezze a csoportkonstansok egyezését vizsgáló F-teszt eredményét és annak következményét a pooled OLS vs. FE-modell közötti választás tekintetében!',
    H0: ['A csoportok konstansa megegyezik (nincs fix hatás)', 'Minden meredekségi koefficiens zéró', 'Az RE és az FE egyaránt konzisztens', 'Az egyedspecifikus hiba varianciája nem zéró'],
    K: ['A pooled OLS a preferált (hatásosabb)', 'Az FE a preferált (van fix hatás)', 'Az RE a preferált', 'TSLS-t kell alkalmazni'],
    k: rej => (rej ? 1 : 0), h1: 'legalább egy csoport konstansa eltér (van fix hatás)', acc: 'nincs fix hatás, az OLS és az FE is torzítatlan, konzisztens, de az OLS hatásosabb, ezért pooled OLS-t kell alkalmazni', rej: 'van fix hatás, ezért az FE a preferált a pooled OLS-sel szemben' },
};
const CASE_TXT = {
  tsls: () => `<p>Országok egy főre jutó GDP-jének logaritmusát (ln_GDPpc) magyarázzuk a jogállamiság indexével (RL_96), amelyet endogénnek tekintünk; instrumentumai: ln_Mortalitas és ln_Nepsuruseg1500. A modellt TSLS-sel becsültük (Model 2). A diagnosztikai tesztek:</p>`,
  panel: () => `<p>Országok GDP-növekedését (gr_y) magyarázzuk paneladatokon (N = 97 ország, n = 479 megfigyelés) az l_y_1, l_s és l_n változókkal. A modellt RE- (Model 3) és FE- (Model 4) módszerrel is becsültük. A diagnosztika:</p>`,
};
function genTest(key) {
  const t = TESTS[key]; const p = P_SET(); const rej5 = p < 0.05;
  let out;
  if (key === 'feF') { const d1 = 96, d2 = 379; let lo = 0, hi = 50; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (pF(m, d1, d2) > p) lo = m; else hi = m; } const fv = (lo + hi) / 2;
    out = `Test for differing group intercepts -\n  Null hypothesis: The groups have a common intercept\n  Test statistic: F(${d1}, ${d2}) = ${st(fv)}\n  with p-value = P(F(${d1}, ${d2}) > ${st(fv)}) = ${pv(p)}`; }
  else { const df = t.df || (key === 'sargan' ? 1 : key === 'hausIV' ? 1 : 3); out = t.out(chiForP(p, df), p, df); }
  const d = decIdx(p), dec = DEC[d];
  const lvl = d === 0 ? '(minden standard szinten) elvetjük' : d === 3 ? '(minden standard szinten) elfogadjuk' : d === 1 ? '5%-on és 10%-on elvetjük, 1%-on elfogadjuk' : 'csak 10%-on vetjük el, 5%-on és 1%-on elfogadjuk';
  const model = `<b>Mintaválasz:</b> H0: ${t.H0[0][0].toLowerCase() + t.H0[0].slice(1)}; H1: ${t.h1}. Mivel a p-érték ${p < 1e-4 ? 'gyakorlatilag 0' : '= ' + pv(p)}, ezért a nullhipotézist ${lvl}. ${d === 0 || d === 3 ? 'Következmény' : 'Következmény (5%-os szinten)'}: ${rej5 ? t.rej : t.acc}.`;
  const oH = shuffle([0, 1, 2, 3]), oK = shuffle([0, 1, 2, 3]);
  return {
    stem: CASE_TXT[t.case]() + `<pre class="gretl">${out}</pre>` + q(t.q) + '<p class="hint">A vizsgán ezt néhány mondatban írod le (6 pont): hipotézisek → p-érték és döntés (szinttel) → következmény. Itt a három elemet választva gyakorolod, utána a mintaválaszt is látod.</p>',
    parts: [{ l: 'H0', choice: oH.map(j => t.H0[j]), f: () => oH.indexOf(0) }, { l: 'Döntés a H0-ról', choice: DEC, f: () => d }, { l: 'Következmény 5%-on', choice: oK.map(j => t.K[j]), f: () => oK.indexOf(t.k(rej5)) }],
    sol: model,
  };
}

// ---------- a feladatok ----------
export const EXAM_CALC = {
  vt: { title: 'OLS: kitakart t-ratio / std. error', lesson: 'L2', gen() {
    const key = pick(['lakas', 'ceg']), o = genOLS(key); const i = 1 + Math.floor(Math.random() * o.k); const r = o.rows[i]; const maskSe = Math.random() < 0.3; r.mask = maskSe ? 'se' : 't';
    const html = markNA(olsOut(o));
    if (maskSe) { const tShown = Number(r.t.toPrecision(4)); const v = r.b / tShown, va = tr(r.b) / tShown;
      return { stem: html + q(`Számolja ki a(z) ${r.name} változó kitakart (NA) standard hibáját!`), parts: [{ l: 'std. error', f: () => v, alts: [() => va] }],
        sol: `se = coefficient / t-ratio = ${s6(r.b)} / ${s4(r.t)} = <b>${fmt(v)}</b>.${altNote(v, va)} A t-ratio a koefficiens és a standard hiba hányadosa, ezért visszafelé osztással kapod meg.` }; }
    const v = r.b / r.se, va = tr(r.b) / tr(r.se);
    return { stem: html + q(`Számolja ki a(z) ${r.name} változó kitakart (NA) t-értékét!`), parts: [{ l: 't-ratio', f: () => v, alts: Math.abs(tr(r.se)) > 0 ? [() => va] : [] }],
      sol: `t = coefficient / std. error = ${s6(r.b)} / ${s6(r.se)} = <b>${fmt(v)}</b> ~ t(${o.df}).${Math.abs(tr(r.se)) > 0 ? altNote(v, va).replace('a pontos outputértékekkel', 'levágott bemenetekkel (' + f3(tr(r.b)) + ' / ' + f3(tr(r.se)) + ')') : ''} Ellenőrzés: p = ${pv(r.p)} → ${DEC[decIdx(r.p)]}${decIdx(r.p) === 3 ? ' (a változó irreleváns)' : ''}.` };
  } },
  vF: { title: 'OLS: kitakart F (ANOVA)', lesson: 'L2', gen() {
    const o = genOLS(pick(['lakas', 'ceg'])); const html = markNA(olsOut(o, true)); const R = tr(o.R2);
    const v = (R / o.k) / ((1 - R) / o.df), va = o.Fv;
    return { stem: html + q(`Számolja ki a kitakart (NA) F(${o.k}, ${o.df}) tesztstatisztika értékét! (Az R²-et 3 tizedesjegy pontossággal használja, kerekítés nélkül!)`), parts: [{ l: 'F', f: () => v, alts: [() => va] }],
      sol: `Ez az ANOVA-teszt (H0: minden meredekségi koefficiens 0, q = k = ${o.k}). F = (R²/k) / ((1 − R²)/(n − p)) = (${f3(R)}/${o.k}) / ((1 − ${f3(R)})/${o.df}) = <b>${fmt(v)}</b>.${altNote(v, va)} A szabadsági fokpár a sor nevében van: F(${o.k}, ${o.df}), ahol ${o.df} = ${o.n} − ${o.p}.` };
  } },
  vpred: { title: 'OLS: predikció egy megfigyelésre', lesson: 'L1', gen() {
    // csak életszerű (pozitív) predikció: ha nem az, új outputot és új jellemzőket sorsolunk
    let key, o, sc, x, bt, bf, v, va;
    for (let tries = 0; tries < 200; tries++) {
      key = pick(['lakas', 'ceg']); o = genOLS(key); sc = o.sc;
      x = key === 'lakas' ? [rnd(30, 120), rnd(1, 4), rnd(0, 2)] : sc.xvals.map(([a, b]) => rnd(a, b));
      bt = o.rows.map(r => tr(r.b)); bf = o.rows.map(r => r.b);
      v = bt[0] + x.reduce((s, xi, i) => s + bt[i + 1] * xi, 0); va = bf[0] + x.reduce((s, xi, i) => s + bf[i + 1] * xi, 0);
      if (v > (key === 'lakas' ? 8 : 1.5) && va > 0) break;
    }
    const html = olsOut(o);
    const names = o.rows.slice(1).map(r => r.name);
    const desc = names.map((nm, i) => `${key === 'lakas' ? sc.vars[i + 1].xl : nm} = ${x[i]}`).join(', ');
    const units = ['millió Ft', 'mrd Ft', 'ezer Ft', 'Ft'];
    const base = `ŷ = ${f3(bt[0])} ${names.map((nm, i) => `${bt[i + 1] < 0 ? '−' : '+'} ${f3(Math.abs(bt[i + 1]))}·${x[i]}`).join(' ')} = <b>${fmt(v)} ${sc.unit}</b>.${altNote(v, va)} A megoldókulcs a koefficienseket 3 tizedesre levágva helyettesíti be.`;
    if (Math.random() < 0.5) {
      let y = T(v + rnd(-6, 6, 1) * (key === 'lakas' ? 1 : 0.6), 1); if (Math.abs(y - v) < 0.05 || y < 0.5) y = T(v + 1.7, 1); const e = y - v, ea = y - va;
      return { stem: html + q(`Egy ${sc.obj.replace(/ra$/, '')} jellemzői: ${desc}; a tényleges ${key === 'lakas' ? 'kínálati ára' : 'nettó árbevétele'} ${fmt(y, 1)} ${sc.unit}. Számolja ki a Modell 1 alapján a predikciót és a reziduumot! Alul- vagy felülbecsüli a modell a tényleges értéket?`),
        parts: [{ l: `Predikció (${sc.unit})`, f: () => v, alts: [() => va] }, { l: 'Reziduum (e = y − ŷ)', f: () => e, alts: [() => ea] }, { l: 'A modell…', choice: ['alulbecsül', 'felülbecsül'], f: () => (e > 0 ? 0 : 1) }],
        sol: `${base} e = y − ŷ = ${fmt(y, 1)} − ${fmt(v)} = <b>${fmt(e)}</b> → ${e > 0 ? 'e &gt; 0: a tényleges érték nagyobb, a modell kevesebbet mondott → <b>alulbecsül</b>' : 'e &lt; 0: a tényleges érték kisebb, a modell többet mondott → <b>felülbecsül</b>'}.` };
    }
    return { stem: html + q(`Számolja ki a becsült ${key === 'lakas' ? 'kínálati árat' : 'nettó árbevételt'} a Modell 1 alapján egy olyan ${sc.obj}, amely a következő jellemzőkkel bír: ${desc}. (Jelölje a prediktált érték mértékegységét is!)`),
      parts: [{ l: 'Prediktált érték', f: () => v, alts: [() => va] }, { l: 'Mértékegység', choice: units, f: () => units.indexOf(sc.unit) }],
      sol: `${base} A mértékegység az eredményváltozóé (${o.sc.dep}: ${sc.unit}).` };
  } },
  vfext: { title: 'OLS: F-teszt a bővített modellel szemben', lesson: 'L2', gen() {
    const o = genOLS(pick(['lakas', 'ceg'])); const [what, qq] = pick(o.sc.ext); const R0 = tr(o.R2); const R1 = tr(R0 + rnd(0.002, 0.02, 3)); const p1 = o.p + qq; const d2 = o.n - p1;
    const v = ((R1 - R0) / qq) / ((1 - R1) / d2), va = ((R1 - o.R2) / qq) / ((1 - R1) / d2), pp = pF(v, qq, d2);
    return { stem: olsOut(o) + q(`A Modell 1-et bővítjük ${what}. A bővített modell (Modell 2) R²-e ${f3(R1)} (${cm((R1 * 100).toFixed(1))} %). Számolja ki a Modell 1-et a Modell 2-vel szemben tesztelő F-teszt értékét, és adja meg a kapcsolódó F-eloszlás szabadsági fokpárját! (A számítás során az R² értékeket 3 tizedesjegy pontossággal használja, kerekítés nélkül!)`),
      parts: [{ l: 'F', f: () => v, alts: [() => va] }, { l: 'számláló sz.f. (q)', f: () => qq, int: true }, { l: 'nevező sz.f. (n − pH1)', f: () => d2, int: true }],
      sol: `H0: az új ${qq === 1 ? 'változó koefficiense 0 → q = 1' : 'változók koefficiense 0 → q = 2 (két egyenlőségjel)'}. H0-modell: Modell 1 (R²<sub>H0</sub> = ${f3(R0)}), H1-modell: Modell 2 (R²<sub>H1</sub> = ${f3(R1)}; p<sub>H1</sub> = ${o.p} + ${qq} = ${p1}). F = [(${f3(R1)} − ${f3(R0)})/${qq}] / [(1 − ${f3(R1)})/(${o.n} − ${p1})] = <b>${fmt(v)}</b> ~ <b>F(${qq}, ${d2})</b>.${altNote(v, va)} (p ≈ ${pStr(pp)} → 5%-on ${pp < 0.05 ? 'elvetjük a H0-t: a bővített modell a jobb' : 'elfogadjuk a H0-t: a Modell 1 marad'}.)` };
  } },
  vfgrp: { title: 'OLS: csoportos szelektálás F-tesztje', lesson: 'L2', gen() {
    const o = genOLS(pick(['lakas', 'ceg'])); const drop = shuffle(o.rows.slice(1).map(r => r.name)).slice(0, pick([2, 3].filter(x => x <= o.k)));
    const qq = drop.length, R1 = tr(o.R2), R0 = tr(R1 - rnd(0.003, 0.2, 3)); const d2 = o.n - o.p;
    const v = ((R1 - R0) / qq) / ((1 - R1) / d2), va = ((o.R2 - R0) / qq) / ((1 - o.R2) / d2);
    return { stem: olsOut(o) + q(`Számolja ki a Modell 1-ből a(z) ${drop.join(', ')} változók csoportos szelektálását tesztelő F-teszt értékét (5 pont), és adja meg a kapcsolódó F-eloszlás szabadsági fokpárját (1 pont)! Ismert, hogy a szűkített modell R²-e ${f3(R0)}.`),
      parts: [{ l: 'F', f: () => v, alts: [() => va] }, { l: 'számláló sz.f. (q)', f: () => qq, int: true }, { l: 'nevező sz.f. (n − pH1)', f: () => d2, int: true }],
      sol: `H0: ${drop.map(d => 'β(' + d + ')').join(' = ')} = 0 → q = ${qq} (ennyi egyenlőségjel). Itt a Modell 1 a bővebb (H1), a szűkített a H0-modell. F = [(${f3(R1)} − ${f3(R0)})/${qq}] / [(1 − ${f3(R1)})/(${o.n} − ${o.p})] = <b>${fmt(v)}</b> ~ <b>F(${qq}, ${d2})</b>.${altNote(v, va)}` };
  } },
  vci: { title: 'OLS: 95%-os konfidencia-intervallum + értelmezés', lesson: 'L2', gen() {
    const key = pick(['lakas', 'ceg']), o = genOLS(key); const i = 1 + Math.floor(Math.random() * o.k), r = o.rows[i];
    const L = r.b - 1.96 * r.se, U = r.b + 1.96 * r.se, La = tr(r.b) - 1.96 * tr(r.se), Ua = tr(r.b) + 1.96 * tr(r.se);
    const opts = CI_OPTS(r.name); const ciTxt = CI_TXT(r.name, fmt(L), fmt(U), o.sc.unit); const order = shuffle([0, 1, 2, 3]);
    return { stem: olsOut(o) + q(`Kalkulálja a(z) ${r.name} koefficiensének a 95%-os konfidenciaintervallumát (4 pont), és értelmezze azt 1–2 mondatban (2 pont)! Ismert, hogy a c(0,975) kritikus érték 1,96.`),
      parts: [{ l: 'alsó határ', f: () => L, alts: [() => La] }, { l: 'felső határ', f: () => U, alts: [() => Ua] }, { l: 'Értelmezés', choice: order.map(j => opts[j]), f: () => order.indexOf(0) }],
      sol: `CI95 = β̂ ± c·se = ${s6(r.b)} ± 1,96·${s6(r.se)} = ${s6(r.b)} ± ${fmt(1.96 * r.se)} → <b>[${fmt(L)} ; ${fmt(U)}]</b>.${Math.abs(tr(L) - tr(La)) > 1e-9 || Math.abs(tr(U) - tr(Ua)) > 1e-9 ? ` <span class="kieg">levágott bemenetekkel (${f3(tr(r.b))} ± 1,96·${f3(tr(r.se))}) [${fmt(La)} ; ${fmt(Ua)}] – ez is elfogadott</span>` : ''} Értelmezés (ezt írod le a 2 pontért): <i>${ciTxt}</i> ${L > 0 || U < 0 ? 'A 0 nincs benne, tehát a változó 5%-on szignifikáns.' : 'A 0 benne van, tehát a változó 5%-on nem szignifikáns.'}` };
  } },
  vwhite: { title: 'OLS: White-teszt a segédregresszióból', lesson: 'L3', gen() {
    const o = genOLS(pick(['lakas', 'ceg'])); const R = tr(rnd(0.004, 0.06, 3)) || 0.011; const df = o.k * 2 + o.k * (o.k - 1) / 2; const W = o.n * R, p = pChi(W, df);
    return { stem: olsOut(o) + q(`A Modell 1 White-tesztjének segédregressziójában R² = ${f3(R)}. Számolja ki a White-teszt statisztikáját, adja meg a Chi²-eloszlás szabadsági fokát, és döntsön a hipotézisről (p = ${pStr(p)})!`),
      parts: [{ l: 'White (LM)', f: () => W }, { l: 'Chi² sz.f.', f: () => df, int: true }, { l: 'Döntés', choice: DEC, f: () => decIdx(p) }],
      sol: `H0: homoszkedaszticitás (heteroskedasticity not present). White = n·R² = ${o.n}·${f3(R)} = <b>${fmt(W)}</b>. A segédregresszió magyarázó változói: ${o.k} eredeti + ${o.k} négyzet + ${o.k * (o.k - 1) / 2} keresztszorzat = <b>${df}</b> → Chi²(${df}). p = ${pStr(p)} → ${DEC[decIdx(p)]}${decIdx(p) === 0 ? ': heteroszkedasztikus → a koefficiensek jók, a standard hibák torzítottak; nagy mintán robusztus SE.' : decIdx(p) === 3 ? ': homoszkedasztikus.' : '.'}` };
  } },
  vlogP: { title: 'Logit (csőd): valószínűség egy vállalatra', lesson: 'L7', gen() {
    const o = genLogitEFt(); let x, ys, Pp;
    for (let i = 0; i < 50; i++) { x = [rnd(200, 3000) * 1000, rnd(50, 1500) * 1000, rnd(30, 800) * 1000, rnd(10, 150) * 1000]; ys = o.rows[0].b + x.reduce((s, xi, j) => s + o.rows[j + 1].b * xi, 0); Pp = P(ys); if (Pp > 0.01 && Pp < 0.9) break; }
    const askQ = Math.random() < 0.3; const fx = x.map(v => v.toLocaleString('hu-HU'));
    return { stem: logitOut(o) + q(`Számolja ki a Modell 1 alapján ${askQ ? 'a működés (csod = 0)' : 'a csőd (csod = 1)'} valószínűségét egy olyan vállalatnál, amelynél narbevEFt = ${fx[0]}, beszk = ${fx[1]}, feszk = ${fx[2]}, sajtoke = ${fx[3]} (ezer Ft)! (Jelölje a számítás menetét!)`),
      parts: [{ l: 'y* (index)', f: () => ys }, { l: askQ ? 'Q (működés)' : 'P (csőd)', f: () => (askQ ? 1 - Pp : Pp), alts: [() => (askQ ? 1 - P(tr(ys)) : P(tr(ys)))] }],
      sol: `1) y* = ${s6(o.rows[0].b)} ${o.rows.slice(1).map((r, j) => `${r.b < 0 ? '−' : '+'} ${s6(Math.abs(r.b))}·${fx[j]}`).join(' ')} = <b>${fmt(ys)}</b>. 2) e^y* = ${fmt(Math.exp(ys), 4)}. 3) P = e^y*/(1 + e^y*) = <b>${fmt(Pp)}</b>${askQ ? `; Q = 1 − P = <b>${fmt(1 - Pp)}</b>` : ''}. Itt a koefficiensek e-06 nagyságrendűek, ezért ezeket nem lehet 3 tizedesre levágni: pontosan, az outputban látható alakkal kell behelyettesíteni.` };
  } },
  vlogME: { title: 'Logit: marginális hatás egy vállalatnál', lesson: 'L7', gen() {
    const g = genLogitRatio(); const nm = ['BESZK', 'FESZK', 'SAJTOKE']; const j = Math.floor(Math.random() * 3);
    const ses = g.b.map(b => r6(Math.abs(b) * rnd(0.15, 0.6, 3) + 0.05)); const n = rnd(400, 1200);
    const rows = g.b.map((b, i) => { const z = b / ses[i]; return { name: ['const', ...nm][i], b, se: ses[i], t: z, p: pZ(z) }; });
    const me = g.b[j + 1] * g.P * (1 - g.P), meA = tr(g.b[j + 1]) * tr(g.P) * tr(1 - g.P);
    // a vizsga szerinti út: minden lépés 3 tizedesre levágva (y* → e^y* → P → Q → ME)
    const yT = tr(tr(g.b[0]) + [0, 1, 2].reduce((s, i) => s + tr(tr(g.b[i + 1]) * g.x[i]), 0)), eT = tr(Math.exp(yT)), PT = tr(eT / tr(1 + eT));
    const meT = tr(tr(tr(g.b[j + 1]) * PT) * tr(1 - PT));
    return { stem: `<p>Vállalatok csődjét (CSOD = 1: csődbe ment) modellezzük logit modellel a befektetett eszközök arányával (BESZK), a forgóeszközök arányával (FESZK) és a saját tőke arányával (SAJTOKE); mindhárom arányszám (0–1).</p><pre class="gretl">Model 1: Logit, using observations 1-${n}\nDependent variable: CSOD\n\n${coefTable(rows, 'z')}</pre>` +
      q(`Adja meg a(z) ${nm[j]} marginális hatását a csődvalószínűségre egy olyan vállalatnál, amely a következő jellemzőkkel bír: BESZK = ${cm(String(g.x[0]))}, FESZK = ${cm(String(g.x[1]))}, SAJTOKE = ${cm(String(g.x[2]))}. (Jelölje a számítás menetét!)`),
      parts: [{ l: 'y*', f: () => g.ys, alts: [() => tr(g.b[0]) + tr(g.b[1]) * g.x[0] + tr(g.b[2]) * g.x[1] + tr(g.b[3]) * g.x[2]] }, { l: 'P (csőd)', f: () => g.P, alts: [() => PT] }, { l: `ME (${nm[j]})`, f: () => me, alts: [() => meA, () => meT] }],
      sol: `1. lépés – index: y* = ${s6(g.b[0])} ${[1, 2, 3].map(i => `${g.b[i] < 0 ? '−' : '+'} ${s6(Math.abs(g.b[i]))}·${cm(String(g.x[i - 1]))}`).join(' ')} = <b>${fmt(g.ys)}</b>. 2. lépés – P = e^y*/(1 + e^y*) = ${fmt(Math.exp(g.ys), 4)}/(1 + ${fmt(Math.exp(g.ys), 4)}) = <b>${fmt(g.P)}</b>; Q = 1 − P = ${fmt(1 - g.P)}. 3. lépés – ME = β·P·Q = ${s6(g.b[j + 1])}·${fmt(g.P)}·${fmt(1 - g.P)} = <b>${fmt(me)}</b>: ha a(z) ${nm[j]} 1 egységgel nő, c.p., a csődvalószínűség ebben a pontban kb. ${fmt(Math.abs(me) * 100, 1)}%-kal (pontosabban százalékponttal) ${me > 0 ? 'nő' : 'csökken'}. A hatás pontfüggő: más P-nél más.` };
  } },
  vlogLR: { title: 'Logit: −2lnL, McFadden R², LR (kitakarva)', lesson: 'L7', gen() {
    const o = genLogitEFt(); const which = pick(['mcf', 'lr', 'empty', 'z']);
    if (which === 'z') { const i = 1 + Math.floor(Math.random() * 4), r = o.rows[i]; const v = r.b / r.se;
      return { stem: markNA(logitOut(o, { row: i, what: 't' })) + q(`Számolja ki a(z) ${r.name} változó kitakart (NA) z-statisztikáját, és döntsön a relevanciájáról!`), parts: [{ l: 'z', f: () => v }, { l: 'Döntés (H0: β = 0)', choice: DEC, f: () => decIdx(r.p) }],
        sol: `z = ${s6(r.b)} / ${s6(r.se)} = <b>${fmt(v)}</b> ~ N(0,1) (standard normális, nem t!). p = ${pv(r.p)} → ${DEC[decIdx(r.p)]}.` }; }
    const e = o.e, m = -2 * o.LL, eA = -2 * (o.f1 * Math.log(tr(o.Pm)) + (o.n - o.f1) * Math.log(1 - tr(o.Pm)));
    if (which === 'empty') return { stem: logitOut(o) + q('Számolja ki az üres (csak konstanst tartalmazó) modell −2lnL értékét!'), parts: [{ l: '−2lnL (üres)', f: () => e, alts: [() => eA] }],
      sol: `Az y = 1 aránya a Mean dependent var: P = ${o.Pm.toFixed(6).replace('.', ',')} → f1 = P·n = ${o.f1}, f0 = ${o.n - o.f1}. −2lnL<sub>üres</sub> = −2·(f1·lnP + f0·lnQ) = −2·(${o.f1}·ln ${fmt(o.Pm, 6)} + ${o.n - o.f1}·ln ${fmt(1 - o.Pm, 6)}) = <b>${fmt(e)}</b>.${altNote(e, eA).replace('a pontos outputértékekkel', 'P-t 3 tizedesre levágva')} Ellenőrzés: −2lnL<sub>üres</sub> = −2lnL<sub>tárgyi</sub> + LR = ${fmt(m)} + ${fmt(o.lr)}.` };
    if (which === 'mcf') { const v = (e - m) / e;
      return { stem: markNA(logitOut(o, { mcf: true })) + q('Számolja ki a kitakart (NA) McFadden R² értékét! (Az LR-teszt eredménye az outputban látható.)'), parts: [{ l: 'McFadden R²', f: () => v, alts: [() => o.lr / (o.lr + m)] }],
        sol: `−2lnL<sub>tárgyi</sub> = −2·(${st(o.LL)}) = ${fmt(m)}. −2lnL<sub>üres</sub> = −2lnL<sub>tárgyi</sub> + LR = ${fmt(m)} + ${st(o.lr)} = ${fmt(e)} (vagy −2(f1·lnP + f0·lnQ)-ból). McFadden R² = (−2lnL<sub>üres</sub> − (−2lnL<sub>tárgyi</sub>)) / −2lnL<sub>üres</sub> = ${fmt(o.lr)} / ${fmt(e)} = <b>${fmt(v)}</b>: ennyi százalékban mozdultunk el az üres modelltől a szaturált felé.` }; }
    const v = e - m;
    return { stem: markNA(logitOut(o, { lr: true })) + q('Számolja ki a függetlenségvizsgálat kitakart (NA) LR-tesztstatisztikáját, és adja meg a szabadsági fokát!'), parts: [{ l: 'LR', f: () => v, alts: [() => eA - m] }, { l: 'Chi² sz.f.', f: () => 4, int: true }],
      sol: `H0-modell: az üres modell. −2lnL<sub>üres</sub> = −2(${o.f1}·ln ${fmt(o.Pm, 6)} + ${o.n - o.f1}·ln ${fmt(1 - o.Pm, 6)}) = ${fmt(e)}; −2lnL<sub>tárgyi</sub> = −2·(${st(o.LL)}) = ${fmt(m)}. LR = ${fmt(e)} − ${fmt(m)} = <b>${fmt(v)}</b> ~ Chi²(4) (4 magyarázó változó). Másképp: LR = McFadden·(−2lnL<sub>üres</sub>).` };
  } },
  vsarg: { title: 'Szöveges: Sargan-teszt értelmezése', lesson: 'L5', gen: () => genTest('sargan') },
  vhausIV: { title: 'Szöveges: Hausman (OLS vs. TSLS)', lesson: 'L5', gen: () => genTest('hausIV') },
  vbp: { title: 'Szöveges: Breusch–Pagan-teszt', lesson: 'L6', gen: () => genTest('bp') },
  vhausP: { title: 'Szöveges: Hausman (RE vs. FE)', lesson: 'L6', gen: () => genTest('hausP') },
  vfeF: { title: 'Szöveges: fix hatások F-tesztje', lesson: 'L6', gen: () => genTest('feF') },
};

// ---------- további típusok (a régi képletdrill helyett, output-formátumban) ----------
function olsOutMask(o, mask) { // R² / korrigált R² kitakarása
  let h = olsOut(o);
  if (mask.r2) h = h.replace(o.R2.toFixed(6).replace('.', ','), 'NA'.padStart(8)).replace(st(o.adj), 'NA'.padStart(st(o.adj).length));
  return markNA(h);
}
function genFE() {
  const bal = Math.random() < 0.5;
  const N = bal ? pick([19, 25, 30, 40, 60]) : pick([80, 97, 110]), Tt = pick([4, 5, 6]);
  const n = bal ? N * Tt : Math.round(N * rnd(3.5, 5, 2)), k = 3, df = n - (N + k);
  const rols = Number(rnd(0.02, 0.3, 6).toFixed(6)), rfe = Number((rols + rnd(0.15, 0.45, 6)).toFixed(6)), rw = Number(rnd(0.08, Math.min(0.5, rfe - 0.02), 6).toFixed(6));
  const names = bal ? ['Inflation', 'GovBudget', 'Unemp'] : ['l_y_1', 'l_s', 'l_n'];
  const rows = [['const', 0.5, 3], ...names.map(nm => [nm, 0.01, 0.4])].map(([name, a, b]) => { const se = r6(rnd(a * 0.2, b * 0.3, 6) || 0.01); const t = rnd(-4.5, 4.5, 3) || 0.4; const bb = r6(se * t); return { name, b: bb, se, t: bb / se, p: pT2(bb / se, df) }; });
  const fixF = ((rfe - rols) / (N - 1)) / ((1 - rfe) / df), anF = (rfe / (N - 1 + k)) / ((1 - rfe) / df);
  return { bal, N, Tt, n, k, df, rols, rfe, rw, names, rows, fixF, anF, pfix: pF(fixF, N - 1, df), pan: pF(anF, N - 1 + k, df) };
}
function feOut(o, mask) {
  const txt = o.bal ? `<p>Az eurózóna ${o.N} országának GDP-növekedését (GDPgr, %) magyarázzuk az inflációval (Inflation), az államháztartás egyenlegével (GovBudget) és a munkanélküliségi rátával (Unemp) ${o.Tt} év kiegyensúlyozott paneladatain. A pooled OLS-modell R²-e ${o.rols.toFixed(6).replace('.', ',')}. Az FE-becslés (Model 4):</p>`
    : `<p>Országok GDP-növekedését (gr_y) magyarázzuk kiegyensúlyozatlan paneladatokon (${o.N} ország, ${o.n} megfigyelés) az l_y_1, l_s és l_n változókkal. A pooled OLS-modell R²-e ${o.rols.toFixed(6).replace('.', ',')}. Az FE-becslés (Model 4):</p>`;
  const df = mask.df ? 'NA' : o.df, q1 = o.N - 1 + o.k, qf = o.N - 1;
  return markNA(txt + `<pre class="gretl">Model 4: Fixed-effects, using ${o.n} observations\nIncluded ${o.N} cross-sectional units\n${o.bal ? 'Time-series length = ' + o.Tt : 'Time-series length: minimum 2, maximum 6'}\nDependent variable: ${o.bal ? 'GDPgr' : 'gr_y'}\n\n${coefTable(o.rows)}\n\n${[
    pair('LSDV R-squared', o.rfe.toFixed(6).replace('.', ','), 'Within R-squared', o.rw.toFixed(6).replace('.', ',')),
    pair(`LSDV F(${mask.an ? 'NA' : q1}, ${df})`, mask.an ? 'NA' : st(o.anF), 'P-value(F)', pv(o.pan))].join('\n')}\n\nTest for differing group intercepts -\n  Null hypothesis: The groups have a common intercept\n  Test statistic: F(${mask.fix ? 'NA' : qf}, ${df}) = ${mask.fix ? 'NA' : st(o.fixF)}\n  with p-value = ${pv(o.pfix)}</pre>`);
}

Object.assign(EXAM_CALC, {
  vR2: { title: 'OLS: R² és korrigált R² az outputból', lesson: 'L1', gen() {
    const o = genOLS(pick(['lakas', 'ceg'])); const sd = Number(st(o.sd).replace(',', '.')), ssr = Number(st(o.SSR).replace(',', '.'));
    const SST = (o.n - 1) * sd * sd, R = 1 - ssr / SST, A = 1 - (1 - R) * (o.n - 1) / o.df, Aa = 1 - (1 - tr(R)) * (o.n - 1) / o.df;
    return { stem: olsOutMask(o, { r2: true }) + q('Az outputban az R-squared és az Adjusted R-squared értéke kitakarva. Számolja ki mindkettőt az outputban látható adatokból!'),
      parts: [{ l: 'SST', f: () => SST }, { l: 'R²', f: () => R }, { l: 'korrigált R²', f: () => A, alts: [() => Aa] }],
      sol: `Az SST az üres modell hibanégyzet-összege: SST = (n − 1)·(S.D. dependent var)² = ${o.n - 1}·${st(o.sd)}² = <b>${fmt(SST)}</b>. R² = 1 − SSR/SST = 1 − ${st(o.SSR)}/${fmt(SST)} = <b>${fmt(R)}</b> (az SSE = SST − SSR = ${fmt(SST - ssr)} a magyarázott rész). Korrigált R² = 1 − (1 − R²)·(n − 1)/(n − p) = 1 − (1 − ${fmt(R)})·${o.n - 1}/${o.df} = <b>${fmt(A)}</b>. A korrigált R² szelekciós kritérium (bünteti a paraméterszámot), a magyarázó erő az R².` };
  } },
  vreset: { title: 'OLS: RESET-teszt', lesson: 'L3', gen() {
    const o = genOLS(pick(['lakas', 'ceg'])); const R0 = tr(o.R2), R1 = tr(R0 + rnd(0.001, 0.025, 3)); const d2 = o.n - o.p - 2;
    const v = ((R1 - R0) / 2) / ((1 - R1) / d2), va = ((R1 - o.R2) / 2) / ((1 - R1) / d2), pp = pF(v, 2, d2);
    return { stem: markNA(olsOut(o).replace('</pre>', `\n\nRESET test for specification (squares and cubes)\n  Null hypothesis: specification is adequate\n  Test statistic: F(2, ${d2}) = NA\n  with p-value = ${pv(pp)}</pre>`)) +
      q(`A RESET-teszt segédregressziójának R²-e ${f3(R1)}. Számolja ki a RESET-teszt kitakart F-statisztikáját és szabadsági fokpárját, és értelmezze az eredményt 5%-on! (Az R² értékeket 3 tizedesjegy pontossággal használja, kerekítés nélkül!)`),
      parts: [{ l: 'F', f: () => v, alts: [() => va] }, { l: 'számláló sz.f.', f: () => 2, int: true }, { l: 'nevező sz.f.', f: () => d2, int: true }, { l: 'Függvényforma 5%-on', choice: ['a lineáris forma megfelelő', 'a lineáris forma nem megfelelő'], f: () => (pp < 0.05 ? 1 : 0) }],
      sol: `H0: a lineáris függvényforma helyes (δ1 = δ2 = 0, q = 2). A segédregresszió az ŷ² és ŷ³ taggal bővebb: p<sub>H1</sub> = ${o.p} + 2 = ${o.p + 2}. F = [(${f3(R1)} − ${f3(R0)})/2] / [(1 − ${f3(R1)})/(${o.n} − ${o.p + 2})] = <b>${fmt(v)}</b> ~ <b>F(2, ${d2})</b>.${altNote(v, va)} p = ${pv(pp)} → ${pp < 0.05 ? '5%-on elvetjük a H0-t: a függvényforma nem megfelelő → az OLS-koefficiensek torzítottak, inkonzisztensek (a teszt a helyes formát nem adja meg).' : '5%-on elfogadjuk a H0-t: a lineáris függvényforma megfelelő.'}` };
  } },
  vfe: { title: 'FE: szabadsági fok, fix hatás F, LSDV ANOVA-F', lesson: 'L6', gen() {
    const o = genFE(); const which = pick(['df', 'fix', 'an']); const R1 = tr(o.rfe), R0 = tr(o.rols);
    if (which === 'df') return { stem: feOut(o, { df: true }) + q('Számolja ki az FE-modell kitakart szabadsági fokát!'), parts: [{ l: 'DF', f: () => o.df, int: true }],
      sol: `Az FE N darab egyedi konstanst és k meredekséget becsül: DF = n − (N + k) = ${o.n} − (${o.N} + ${o.k}) = <b>${o.df}</b>.` };
    if (which === 'fix') { const v = ((R1 - R0) / (o.N - 1)) / ((1 - R1) / o.df), va = o.fixF;
      return { stem: feOut(o, { fix: true }) + q('Számolja ki a fix hatások (a csoportkonstansok egyezésének) kitakart F-tesztjét és szabadsági fokpárját, és döntsön a pooled OLS és az FE között! (Az R² értékeket 3 tizedesjegy pontossággal használja, kerekítés nélkül!)'),
        parts: [{ l: 'F', f: () => v, alts: [() => va] }, { l: 'számláló (N − 1)', f: () => o.N - 1, int: true }, { l: 'nevező n − (N + k)', f: () => o.df, int: true }, { l: 'Preferált 5%-on', choice: ['pooled OLS', 'FE'], f: () => (o.pfix < 0.05 ? 1 : 0) }],
        sol: `H0: α1 = α2 = … = α${o.N} (közös konstans, nincs fix hatás) → q = N − 1 = ${o.N - 1}. H0-modell: pooled OLS (R² = ${f3(R0)}), H1: FE (LSDV R² = ${f3(R1)}). F = [(${f3(R1)} − ${f3(R0)})/${o.N - 1}] / [(1 − ${f3(R1)})/${o.df}] = <b>${fmt(v)}</b> ~ <b>F(${o.N - 1}, ${o.df})</b>.${altNote(v, va)} p = ${pv(o.pfix)} → ${o.pfix < 0.05 ? '5%-on elvetjük: van fix hatás → FE (az OLS-sel szemben).' : '5%-on elfogadjuk: nincs fix hatás → a pooled OLS hatásosabb.'}` }; }
    const v = (R1 / (o.N - 1 + o.k)) / ((1 - R1) / o.df), va = o.anF;
    return { stem: feOut(o, { an: true }) + q('Számolja ki az FE-modell kitakart LSDV F-tesztjét (ANOVA) és szabadsági fokpárját! (Az R²-et 3 tizedesjegy pontossággal használja, kerekítés nélkül!)'),
      parts: [{ l: 'F', f: () => v, alts: [() => va] }, { l: 'számláló (N − 1) + k', f: () => o.N - 1 + o.k, int: true }, { l: 'nevező n − (N + k)', f: () => o.df, int: true }],
      sol: `H0: minden α egyenlő ÉS minden β = 0 → q = (N − 1) + k = ${o.N - 1} + ${o.k} = ${o.N - 1 + o.k}. F = (${f3(R1)}/${o.N - 1 + o.k}) / ((1 − ${f3(R1)})/${o.df}) = <b>${fmt(v)}</b> ~ <b>F(${o.N - 1 + o.k}, ${o.df})</b>.${altNote(v, va)}` };
  } },
  vlogNest: { title: 'Logit: LR-teszt (szűkített vs. bővebb modell)', lesson: 'L7', gen() {
    const o = genLogitEFt(); const drop = pick([['beszk', 'feszk'], ['beszk'], ['feszk'], ['narbevEFt', 'beszk']]); const qq = drop.length;
    const LL0 = Number((o.LL - rnd(0.05, 7, 4)).toFixed(4)); const m0 = -2 * LL0, m1 = -2 * o.LL, v = m0 - m1, pp = pChi(v, qq);
    return { stem: logitOut(o).replace('</pre>', `</pre><p>Szűkített modell (Model 2, ${drop.join(' és ')} nélkül): Log-likelihood = ${st(LL0)}.</p>`) +
      q(`Számolja ki a Model 2-t a Model 1-gyel szemben tesztelő LR-tesztet, adja meg az eloszlását, és döntsön 5%-on!`),
      parts: [{ l: 'LR', f: () => v }, { l: 'Chi² sz.f. (q)', f: () => qq, int: true }, { l: 'Preferált 5%-on', choice: ['Model 2 (szűkített)', 'Model 1 (bővebb)'], f: () => (pp < 0.05 ? 1 : 0) }],
      sol: `H0: β(${drop.join(') = β(')}) = 0 → q = ${qq}. LR = (−2lnL<sub>H0</sub>) − (−2lnL<sub>H1</sub>) = −2·(${st(LL0)}) − (−2·(${st(o.LL)})) = ${fmt(m0)} − ${fmt(m1)} = <b>${fmt(v)}</b> ~ <b>Chi²(${qq})</b>. p = ${pStr(pp)} → ${pp < 0.05 ? '5%-on elvetjük a H0-t: a bővebb Model 1 a jobb.' : '5%-on elfogadjuk a H0-t: a szűkített Model 2 a preferált (takarékosság).'}` };
  } },
});

// ---------- próba-ZH / teljes vizsga mód: rögzített seed, hogy az eredményoldal ugyanazt az outputot mutassa ----------
function seeded(seed, fn) {
  const orig = Math.random; let x = seed >>> 0 || 1;
  Math.random = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  try { return fn(); } finally { Math.random = orig; }
}
const xc = pool => fill => {
  const seed = fill && fill.seed ? fill.seed : 1 + Math.floor(Math.random() * 4e9);
  const g = seeded(seed, () => { const k = pick(pool); return { ...EXAM_CALC[k].gen(), guide: guideHtml(k) }; });
  return { fill: { seed }, stem: g.stem, parts: g.parts, sol: g.sol, guide: g.guide };
};
export const XC_GENS = {
  xc_ols1: xc(['vpred', 'vt', 'vci']),
  xc_ols2: xc(['vfext', 'vfgrp', 'vF', 'vwhite', 'vR2', 'vreset']),
  xc_logit: xc(['vlogP', 'vlogME', 'vlogLR', 'vlogNest']),
};

// ---------- részletes levezetés: a mesterkulcs szövege típusonként ----------
const MK_ALL = Object.fromEntries(MK_CARDS.map(x => [x.id, x]));
export const GUIDE = {"vt": ["S3", "S4"], "vF": ["S6"], "vpred": ["S1", "S2"], "vfext": ["S7"], "vfgrp": ["S8"], "vci": ["S5"], "vwhite": ["S10"], "vlogP": ["G1"], "vlogME": ["G2"], "vlogLR": ["G3"], "vsarg": ["T0", "T2"], "vhausIV": ["T0", "T1"], "vbp": ["T0", "T5"], "vhausP": ["T0", "T6"], "vfeF": ["T0", "T4"], "vR2": ["S9"], "vreset": ["S11"], "vfe": ["P1"], "vlogNest": ["G4"]};
export const guideHtml = k => [...(GUIDE[k] || []), ...(/^v(sarg|hausIV|bp|hausP|feF)$/.test(k) ? [] : ['S0'])].map(id => `<h3 class="mk-h">${MK_ALL[id].title}</h3>` + md(MK_ALL[id].md)).join('');
