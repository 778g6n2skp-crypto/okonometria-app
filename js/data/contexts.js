// Esettanulmány-háttérek (GRETL-outputok) – szó szerint a dokumentumból (Gyakorló fül, ill. a leckék).
export const CONTEXTS = {
  kinar: {
    title: 'KinArMFt – budai lakások kínálati ára (próba-ZH)',
    html: `<p>Budai lakások kínálati ára (KinArMFt, millió Ft); magyarázó változók: alapterület (Terulet, m²), szobaszám (Szoba, db), félszobák száma (Felszoba, db).</p>
<pre class="gretl">Model 1: OLS, using observations 1-642
Dependent variable: KinArMFt

             coefficient   std. error   t-ratio    p-value
  const      -3,78474      1,07476      -3,521     0,0005     ***
  Terulet     0,402617     0,0169658    23,73      1,02e-089  ***
  Szoba       1,04913      0,637116     NA         0,1001
  Felszoba    0,274840     0,865595      0,3175    0,7510

Mean dependent var   34,51620   S.D. dependent var   23,90132
Sum squared resid    83417,76   S.E. of regression   11,43455
R-squared            0,772198   Adjusted R-squared   0,771127
F(3, 638)            NA         P-value(F)           2,0e-204
Log-likelihood      -2473,275   Akaike criterion     4954,549
Schwarz criterion    4972,408   Hannan-Quinn         4961,480</pre>`
  },
  szakagDiag: {
    title: 'Szakag03 – Modell_5 diagnosztika (Sz1)',
    html: `<pre class="gretl">RESET test for specification -
  Null hypothesis: specification is adequate
  Test statistic: F(2, 469) = 39,2846
  with p-value = P(F(2, 469) > 39,2846) = 1,68295e-16

Test for normality of residual -
  Null hypothesis: error is normally distributed
  Test statistic: Chi-square(2) = 387,847
  with p-value = 6,02566e-85

White's test for heteroskedasticity -
  Null hypothesis: heteroskedasticity not present
  Test statistic: LM = 386,637
  with p-value = P(Chi-square(35) > 386,637) = 7,45179e-61</pre>
<p>Modell_7 (logaritmált változók, n = 395): RESET p = 0,524; normalitás p = 3,6e-47; White p = 0,898.</p>`
  },
  hkf: {
    title: 'HKF fogyasztási modell (Med.)',
    html: `<p>HKF-modell (n = 8314; ezer Ft, fő, év). LAD: Medián(y|x) = 64,24 + 0,084·JovEFt + 61,47·TLetszam + 0,21·HFkora. OLS: 78,39; 0,081; 61,84; 0,406.</p>`
  },
  tsls: {
    title: 'Acemoglu – TSLS (Sz2)',
    html: `<p>ln_GDPpc2019-et magyarázzuk az RL_96 (rule of law) változóval; instrumentumok: ln_Mortalitas, ln_Nepsuruseg1500.</p>
<pre class="gretl">Model 2: TSLS, using observations 4-209 (n = 81)
Dependent variable: ln_GDPpc2019
Instrumented: RL_96
Instruments: const ln_Mortalitas ln_Nepsuruseg1500

             coefficient   std. error   t-ratio   p-value
  const      9,35937       0,110079     85,02     1,95e-079  ***
  RL_96      1,36312       0,168688      8,081    6,07e-012  ***

R-squared    0,550598

Hausman test -
  Null hypothesis: OLS estimates are consistent
  Asymptotic test statistic: Chi-square(1) = 15,3777
  with p-value = 8,80199e-05

Sargan over-identification test -
  Null hypothesis: all instruments are valid
  Test statistic: LM = 0,363579
  with p-value = P(Chi-square(1) > 0,363579) = 0,546525

Weak instrument test -
  First-stage F-statistic (2, 79) = 26,6793
  Critical values for desired TSLS maximal size: 10% 19,93 | 15% 11,59 | 20% 8,75 | 25% 7,25
  Maximal size is probably less than 10%</pre>`
  },
  panel: {
    title: 'CEL növekedési regresszió – RE és FE (Sz2)',
    html: `<p>gr_y-t magyarázzuk az l_y_1, l_s, l_n változókkal; 479 megfigyelés, 97 ország, T = 2–5.</p>
<pre class="gretl">Model 3: Random-effects (GLS), using 479 observations
             coefficient   std. error   z        p-value
  const      0,175667      0,0255468    6,876    6,14e-012  ***
  l_y_1     -0,0132492     0,00257691  -5,141    2,73e-07   ***
  l_s        0,0218893     0,00313401   6,984    2,86e-012  ***
  l_n       -0,546593      0,199979    -2,733    0,0063     ***

'Between' variance = 8,78015e-005
'Within' variance = 0,000728116
mean theta = 0,208028
corr(y,yhat)^2 = 0,108329

Joint test on named regressors -
  Asymptotic test statistic: Chi-square(3) = 55,3153
  with p-value = 5,88089e-12

Breusch-Pagan test -
  Null hypothesis: Variance of the unit-specific error = 0
  Asymptotic test statistic: Chi-square(1) = 3,47517
  with p-value = 0,0622965

Hausman test -
  Null hypothesis: GLS estimates are consistent
  Asymptotic test statistic: Chi-square(3) = 106,909
  with p-value = 5,0745e-23</pre>
<p>FE (Model 4): LSDV R² = 0,473333; Within R² = 0,269085; LSDV F(99, 379) = 3,440611; Joint test F(3, 379) = 46,5094; Test for differing group intercepts: F(96, 379) = 2,71253, p = 6,9e-12. Pooled OLS R² = 0,111472.</p>`
  },
  logit: {
    title: 'Csőd.gdt – logit (Sz3)',
    html: `<p>A változók ezer Ft-ban vannak (1 mrd Ft = 10⁶ ezer Ft).</p>
<pre class="gretl">Model 1: Logit, using observations 1-1969
Dependent variable: csod

             coefficient    std. error     z         p-value
  const      -2,38194       0,114191      -20,86     1,26e-096  ***
  narbevEFt   3,02803e-06   1,17527e-06     2,576    0,0100     ***
  beszk       6,78788e-07   1,37996e-06     0,4919   0,6228
  feszk      -2,18366e-06   3,09442e-06    -0,7057   0,4804
  sajtoke    -4,59627e-05   7,56391e-06    -6,077    1,23e-09   ***

Mean dependent var   0,054342   S.D. dependent var   0,226749
McFadden R-squared   0,130322   Adjusted R-squared   0,118294
Log-likelihood      -361,4998   Akaike criterion     732,9995

Number of cases 'correctly predicted' = 1869 (94,9%)
Likelihood ratio test: Chi-square(4) = 108,342 [0,0000]

           Predicted
             0      1
  Actual 0  1862    0
         1   100    7</pre>
<p>Szűkített modell (Model 2, beszk és feszk nélkül): Log-likelihood = −361,7641.</p>`
  },
  szakag5: {
    title: 'Próba-ZH 1 esettanulmány – Szakágazatok, Modell_5',
    html: `<p>Szakágazatok üzleti eredményét (UzlEred, mrd Ft) magyarázzuk (n = 479); a pénzügyi változók mrd Ft-ban, a NyerVall darabban, a Letszam ezer főben.</p>
<div class="tbl"><table><thead><tr><th>Modell_5 (OLS)</th><th>coefficient</th><th>p-value</th></tr></thead><tbody>
<tr><td>const</td><td>0,092</td><td>0,808</td></tr><tr><td>NyerVall</td><td>0,006</td><td>0,000</td></tr>
<tr><td>Letszam</td><td>−0,474</td><td>0,000</td></tr><tr><td>ForgEszk</td><td>0,067</td><td>0,000</td></tr>
<tr><td>HLejKot</td><td>−0,057</td><td>0,000</td></tr><tr><td>RLejKot</td><td>−0,094</td><td>0,000</td></tr>
<tr><td>AnyagRaf</td><td>0,023</td><td>0,000</td></tr><tr><td>ECsLeir</td><td>1,105</td><td>0,000</td></tr></tbody></table></div>
<p>R² = 0,872; korrigált R² = 0,870; F(7, 471) = 458,807; P-value(F) ≈ 0.</p>`
  },
  wage: {
    title: 'Próba-ZH 2 – TSLS-esettanulmány (kereset)',
    html: `<p>Havi keresetet (wage, USD) magyarázunk a képzettséggel (educ, iskolai évek), a munkatapasztalattal (exper, év) és a jelenlegi munkahelyen töltött évekkel (tenure). Endogénnek tekintett: educ és exper; instrumentumok: meduc, feduc (az educ-hoz), age (az exper-hez); a tenure exogén <span class="ref">IV 5–11</span>.</p>
<div class="tbl"><table><thead><tr><th></th><th>TSLS (n = 722)</th><th>OLS (n = 935)</th></tr></thead><tbody>
<tr><td>const</td><td>−1156 (251,4) ***</td><td>−276,2 (106,7) ***</td></tr>
<tr><td>educ</td><td>132,4 (15,47) ***</td><td>74,41 (6,287) ***</td></tr>
<tr><td>exper</td><td>25,74 (7,884) ***</td><td>14,89 (3,253) ***</td></tr>
<tr><td>tenure</td><td>4,535 (3,511)</td><td>8,257 (2,498) ***</td></tr></tbody></table></div>
<p>Zárójelben a standard hibák. Hausman-teszt: p = 0,000. Sargan-teszt: p = 0,909.</p>`
  },
  euro: {
    title: 'Próba-ZH 2 – FE/RE-esettanulmány (eurózóna)',
    html: `<p>Az eurózóna 19 országának GDP-növekedését (GDPgr, %) magyarázzuk az inflációval és az államháztartás egyenlegével, 2015–2019 (n = 95). Pooled OLS R² = 0,01013; FE LSDV R² = 0,5404. Az RE-becslés diagnosztikája <span class="ref">Pan. 14, a p-értékek gyakorlási célból megadva</span>: Joint test on named regressors p = 0,35; Breusch–Pagan p = 0,0004; Hausman p = 0,52.</p>`
  },
  probit: {
    title: 'Próba-ZH 2 – logit/probit-esettanulmány',
    html: `<p>Csőd.gdt, probit-modell: Log-likelihood = −374,0383; McFadden R² = 0,100; klasszifikációs mátrix (C = 0,5): Actual 0 → 1860 | 2; Actual 1 → 102 | 5.</p>`
  },
  ceg100: {
    title: '100 hipotetikus cég – logit (Nom.)',
    html: `<p>Logit: y* = −5,73 − 0,63·nyereség + 2,31·adósság; 14 csőd, 86 működő cég.</p>`
  },
};
