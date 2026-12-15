// GRETL-output-olvasó: a jegyzet valódi outputjai, egyes értékek NA-val kitakarva.
// A helyes értéket a kód számolja; alts = a jegyzetben is használt másik út (pontos vagy levágott bemenetek).
const LNL_EMPTY = (P, f1, n) => -2 * (f1 * Math.log(P) + (n - f1) * Math.log(1 - P));
const DEC = ['minden standard szinten elvetjük', '5%-on és 10%-on elvetjük, 1%-on elfogadjuk', 'csak 10%-on vetjük el', 'minden standard szinten elfogadjuk'];

export const OUTPUTS = [
  {
    id: 'o-kinar', lesson: 'L1', title: 'KinArMFt (OLS, próba-ZH)',
    out: `Model 1: OLS, using observations 1-642
Dependent variable: KinArMFt

             coefficient   std. error   t-ratio    p-value
  const      -3,78474      1,07476      -3,521     0,0005     ***
  Terulet     0,402617     ⟦NA1:0,0169658⟧    23,73      1,02e-089  ***
  Szoba       1,04913      0,637116     ⟦NA2: 1,647⟧     0,1001
  Felszoba    0,274840     0,865595      0,3175    0,7510

Mean dependent var   34,51620   S.D. dependent var   23,90132
Sum squared resid    83417,76   S.E. of regression   11,43455
R-squared            0,772198   Adjusted R-squared   0,771127
F(3, ⟦NA3:638⟧)            ⟦NA4:720,8919⟧   P-value(F)           2,0e-204`,
    parts: [
      { l: 'NA1: a Terulet std. error-a', f: () => 0.402 / 23.73, alts: [() => 0.402617 / 23.73] },
      { l: 'NA2: a Szoba t-ratio-ja', f: () => 1.049 / 0.637, alts: [() => 1.04913 / 0.637116] },
      { l: 'NA3: a nevező szabadsági foka', f: () => 638, int: true },
      { l: 'NA4: az ANOVA F-értéke', f: () => (0.772 / 3) / ((1 - 0.772) / 638), alts: [() => (0.772198 / 3) / ((1 - 0.772198) / 638)] },
      { l: 'A Szoba 10%-on releváns?', choice: ['igen', 'nem (0,1001 > 0,10)'], f: () => 1 },
      { l: 'Mekkora a magyarázó erő?', choice: ['77,1127%', '77,2198%'], f: () => 1 },
    ],
    sol: `NA1: se = 0,402/23,73 = <b>0,016</b>. NA2: t = 1,049/0,637 = <b>1,646</b>. NA3: n − p = 642 − 4 = <b>638</b>. NA4: F = (0,772/3)/(0,228/638) ≈ <b>720,08</b> (pontos R²-tel 720,89). A Szoba p = 0,1001 &gt; 0,10 → 10%-on is irreleváns. A magyarázó erő az R² = 77,2198% (a 77,1127% a korrigált R²).`,
  },
  {
    id: 'o-diag', lesson: 'L3', title: 'Szakag03 Modell_5 diagnosztika (n = 479, 7 magyarázó változó)',
    out: `RESET test for specification -
  Null hypothesis: specification is adequate
  Test statistic: F(2, ⟦NA1:469⟧) = 39,2846
  with p-value = 1,68295e-16

Test for normality of residual -
  Null hypothesis: error is normally distributed
  Test statistic: Chi-square(⟦NA2:2⟧) = 387,847
  with p-value = 6,02566e-85

White's test for heteroskedasticity -
  Null hypothesis: heteroskedasticity not present
  Test statistic: LM = 386,637
  with p-value = P(Chi-square(⟦NA3:35⟧) > 386,637) = 7,45179e-61`,
    parts: [
      { l: 'NA1: a RESET nevezőjének sz.f. (n − p − 2)', f: () => 479 - 8 - 2, int: true },
      { l: 'NA2: a normalitási teszt sz.f.', f: () => 2, int: true },
      { l: 'NA3: a White sz.f. (segédregresszorok)', f: () => 35, int: true },
      { l: 'RESET: a függvényforma…', choice: ['megfelelő (lineáris)', 'nem lineáris'], f: () => 1 },
      { l: 'Normalitás sérül. Megbízhatók a tesztek?', choice: ['igen, mert n = 479 nagy minta', 'nem, kis minta'], f: () => 0 },
      { l: 'White: teendő', choice: ['sima OLS-SE', 'robusztus SE (nagy minta)'], f: () => 1 },
    ],
    sol: `NA1: 479 − (8 + 2) = <b>469</b>. NA2: a Doornik–Hansen Chi²(<b>2</b>). NA3: 7 + 7 + 21 = <b>35</b>. RESET p ≈ 0 → nem lineáris (torzított, inkonzisztens OLS). Normalitás p ≈ 0, de n = 479 → a tesztek megbízhatók. White p ≈ 0 → heteroszkedasztikus → robusztus standard hiba.`,
  },
  {
    id: 'o-tsls', lesson: 'L5', title: 'Acemoglu – TSLS (Model 2)',
    out: `Model 2: TSLS, using observations 4-209 (n = 81)
Dependent variable: ln_GDPpc2019
Instrumented: RL_96
Instruments: const ln_Mortalitas ln_Nepsuruseg1500

             coefficient   std. error   t-ratio   p-value
  const      9,35937       0,110079     85,02     1,95e-079  ***
  RL_96      1,36312       0,168688      ⟦NA1:8,081⟧    6,07e-012  ***

R-squared    0,550598

Hausman test -
  Null hypothesis: OLS estimates are consistent
  Asymptotic test statistic: Chi-square(⟦NA2:1⟧) = 15,3777
  with p-value = 8,80199e-05

Sargan over-identification test -
  Null hypothesis: all instruments are valid
  Test statistic: LM = 0,363579
  with p-value = P(Chi-square(⟦NA3:1⟧) > 0,363579) = 0,546525`,
    parts: [
      { l: 'NA1: az RL_96 t-ratio-ja', f: () => 1.363 / 0.168, alts: [() => 1.36312 / 0.168688] },
      { l: 'NA2: a Hausman sz.f. (instrumentált regresszorok)', f: () => 1, int: true },
      { l: 'NA3: a Sargan sz.f. (l − k)', f: () => 1, int: true },
      { l: 'Hausman döntés', choice: ['OLS', 'TSLS'], f: () => 1 },
      { l: 'Sargan döntés', choice: ['érvényes (exogén) instrumentumok, a TSLS konzisztens', 'új instrumentumok kellenek'], f: () => 0 },
      { l: 'Az R² = 0,5506 jelentése', choice: ['1 − SSR/SST', 'corr(y, ŷ)²'], f: () => 1 },
    ],
    sol: `NA1: t = 1,36312/0,168688 = 8,080 (a GRETL 8,081-et mutat); a 3 tizedesre vágott bemenetekkel 1,363/0,168 = 8,113 — mindkettő elfogadott. NA2: Chi²(<b>1</b>), egy instrumentált regresszor. NA3: l = 3 (const + 2 instrumentum), k = 2 (const + RL_96) → <b>1</b>. Hausman p ≈ 0 → TSLS. Sargan p = 0,547 → érvényes instrumentumok. A TSLS R²-e corr(y, ŷ)².`,
  },
  {
    id: 'o-re', lesson: 'L6', title: 'CEL – random hatású modell (Model 3)',
    out: `Model 3: Random-effects (GLS), using 479 observations
             coefficient   std. error   z        p-value
  const      0,175667      0,0255468    6,876    6,14e-012  ***
  l_y_1     -0,0132492     0,00257691  ⟦NA1:-5,141⟧    2,73e-07   ***
  l_s        0,0218893     0,00313401   ⟦NA2:6,984⟧    2,86e-012  ***
  l_n       -0,546593      0,199979    -2,733    0,0063     ***

mean theta = 0,208028
corr(y,yhat)^2 = 0,108329

Breusch-Pagan test -
  Null hypothesis: Variance of the unit-specific error = 0
  Asymptotic test statistic: Chi-square(⟦NA3:1⟧) = 3,47517
  with p-value = 0,0622965

Hausman test -
  Null hypothesis: GLS estimates are consistent
  Asymptotic test statistic: Chi-square(⟦NA4:3⟧) = 106,909
  with p-value = 5,0745e-23`,
    parts: [
      { l: 'NA1: az l_y_1 z-értéke', f: () => -0.0132492 / 0.00257691 },
      { l: 'NA2: az l_s z-értéke', f: () => 0.0218893 / 0.00313401 },
      { l: 'NA3: a Breusch–Pagan sz.f.', f: () => 1, int: true },
      { l: 'NA4: a Hausman sz.f. (időben változó regresszorok)', f: () => 3, int: true },
      { l: 'A csoportátlagok hány %-át vonta ki?', choice: ['10,8%', '20,8%', '100%'], f: () => 1 },
      { l: 'BP 5%-on', choice: ['elfogadjuk → pooled OLS', 'elvetjük → RE/FE'], f: () => 0 },
      { l: 'Végső döntés a Hausman alapján', choice: ['RE', 'FE'], f: () => 1 },
    ],
    sol: `NA1: −0,0132492/0,00257691 = <b>−5,141</b>. NA2: 0,0218893/0,00313401 = <b>6,984</b> (ilyen kis számoknál a pontos értékekkel számolj). NA3: Chi²(<b>1</b>). NA4: Chi²(<b>3</b>). mean theta = 0,208 → a csoportátlagok 20,8%-át vonta ki; magyarázó erő corr² = 10,8%. BP p = 0,062 → 5%-on elfogadjuk (pooled OLS), 10%-on elvetjük. Hausman p ≈ 0 → FE.`,
  },
  {
    id: 'o-fe', lesson: 'L6', title: 'CEL – fix hatású modell (Model 4): n = 479, N = 97, k = 3',
    out: `Model 4: Fixed-effects, using 479 observations
Included 97 cross-sectional units

LSDV R-squared       0,473333   Within R-squared     0,269085
LSDV F(⟦NA1:99⟧, 379)        ⟦NA2:3,440611⟧
Joint test on named regressors -
  Test statistic: F(3, 379) = 46,5094
Test for differing group intercepts -
  Null hypothesis: The groups have a common intercept
  Test statistic: F(⟦NA3:96⟧, 379) = ⟦NA4:2,71253⟧

(Pooled OLS R-squared = 0,111472)`,
    parts: [
      { l: 'NA1: az LSDV (ANOVA) megkötéseinek száma', f: () => 99, int: true },
      { l: 'NA2: LSDV F', f: () => (0.473 / 99) / ((1 - 0.473) / 379), alts: [() => (0.473333 / 99) / ((1 - 0.473333) / 379)] },
      { l: 'NA3: a fix hatás teszt megkötései (N − 1)', f: () => 96, int: true },
      { l: 'NA4: fix hatás F', f: () => ((0.473 - 0.111) / 96) / ((1 - 0.473) / 379), alts: [() => ((0.473333 - 0.111472) / 96) / ((1 - 0.473333) / 379)] },
      { l: 'A teljes magyarázó erő', choice: ['26,9% (Within)', '47,3% (LSDV)'], f: () => 1 },
    ],
    sol: `DF = 479 − (97 + 3) = 379. NA1: q = 96 + 3 = <b>99</b>. NA2: 0,473333/99 / ((1 − 0,473333)/379) = <b>3,440</b> (levágott R²-ekkel 3,436). NA3: <b>96</b>. NA4: (0,473333 − 0,111472)/96 / ((1 − 0,473333)/379) = <b>2,712</b> (levágott R²-ekkel 2,713). A teljes magyarázó erő az LSDV R² = 47,3%.`,
  },
  {
    id: 'o-logit', lesson: 'L7', title: 'Csőd.gdt – logit (Model 1), n = 1969',
    out: `Model 1: Logit, using observations 1-1969
Dependent variable: csod

             coefficient    std. error     z         p-value
  const      -2,38194       0,114191      -20,86     1,26e-096  ***
  narbevEFt   3,02803e-06   1,17527e-06     2,576    0,0100     ***
  beszk       6,78788e-07   1,37996e-06     0,4919   0,6228
  feszk      -2,18366e-06   3,09442e-06    ⟦NA1:-0,7057⟧   0,4804
  sajtoke    -4,59627e-05   7,56391e-06    -6,077    1,23e-09   ***

Mean dependent var   0,054342   S.D. dependent var   0,226749
McFadden R-squared   ⟦NA2:0,130322⟧   Adjusted R-squared   0,118294
Log-likelihood      -361,4998   Akaike criterion     732,9995

Likelihood ratio test: Chi-square(⟦NA3:4⟧) = ⟦NA4:108,342⟧ [0,0000]`,
    parts: [
      { l: 'NA1: a feszk z-értéke', f: () => -2.18366e-06 / 3.09442e-06 },
      { l: 'Csődesemények száma (Mean dep. var · n)', f: () => Math.round(0.054342 * 1969), int: true },
      { l: '−2lnL üres modell', f: () => LNL_EMPTY(107 / 1969, 107, 1969), alts: [() => LNL_EMPTY(0.054342, 107, 1969), () => LNL_EMPTY(0.054, 107, 1969)] },
      { l: 'NA2: McFadden R²', f: () => { const e = LNL_EMPTY(107 / 1969, 107, 1969); return (e - 722.9996) / e; } },
      { l: 'NA3: az LR sz.f.', f: () => 4, int: true },
      { l: 'NA4: LR', f: () => LNL_EMPTY(107 / 1969, 107, 1969) - 722.9996, alts: [() => LNL_EMPTY(0.054342, 107, 1969) - 722.998, () => 831.34 - 723.00] },
    ],
    sol: `NA1: −2,18366e−06/3,09442e−06 = <b>−0,705</b> (pontosan −0,70568, levágva −0,705). 0,054342·1969 = <b>107</b> csőd. −2lnL<sub>üres</sub> = −2(107·ln 0,0543 + 1862·ln 0,9457) = <b>831,34</b>. −2lnL<sub>tárgyi</sub> = −2·(−361,4998) = 723,00. NA2: (831,34 − 723,00)/831,34 = <b>0,130</b>. NA3: k = <b>4</b>. NA4: 831,34 − 723,00 = <b>108,34</b>.`,
  },
];
export { DEC };
