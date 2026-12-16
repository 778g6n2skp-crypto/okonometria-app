=== S0: Számolási szabályok (minden számolásra)
| Szabály | Mit jelent a gyakorlatban |
|---|---|
| 3 tizedes, **levágással** | 9,3429 → 9,342; −0,29856 → −0,298 (nem kerekítünk, a 3. tizedes utáni jegyek elmaradnak) |
| Bemenő számok | a megoldókulcs a koefficienseket és az R²-et is 3 tizedesre vágva helyettesíti be: −3,784; 0,402; R² = 0,772 |
| Nagyon kicsi számok | **saját javaslat:** 0,0169658 vagy 3,02803e-06 jellegű számot ne vágj le (0,016 / 0,000 lenne), a pontos értékkel számolj, és csak a végeredményt vágd le |
| Behelyettesítés leírása | a vizsgán részpont jár (1–5 pontos számolások is voltak) |
| Mértékegység | ha kérik: az eredményváltozó mértékegysége (pl. millió Ft) |

=== S1: OLS – predikció (becsült érték)
#### A vizsgafeladat
> Budai lakások kínálati árát (KinArMFt, millió Ft) magyarázzuk az alapterülettel (Terulet, m²), a szobaszámmal (Szoba, db) és a félszobák számával (Felszoba, db).

```
Model 1: OLS, using observations 1-642
Dependent variable: KinArMFt

             coefficient   std. error   t-ratio    p-value
  const      -3,78474      1,07476      -3,521     0,0005     ***
  Terulet     0,402617     0,0169658    23,73      1,02e-089  ***
  Szoba       1,04913      0,637116      1,647     0,1001
  Felszoba    0,274840     0,865595      0,3175    0,7510
```

> **Kérdés (6 pont):** Számolja ki a becsült kínálati árat a Modell 1 alapján egy olyan lakásra, amelynek alapterülete 30 m², 1 szobás, és nincs félszobája! Jelölje a prediktált érték mértékegységét!

#### Mit kell felismerni?
A becsült modellbe kell behelyettesíteni a megadott jellemzőket. A koefficiens megmondja, hogy egy egységnyi x mennyi y-t ér (ceteris paribus), a konstans a kiindulópont.

#### Képlet
```latex
\hat{y} = \hat{\beta}_0 + \hat{\beta}_1 x_1 + \hat{\beta}_2 x_2 + \dots + \hat{\beta}_k x_k
```

#### Levezetés
**1. lépés – kiolvasás és levágás** (az output első számoszlopa):

| Változó | Koefficiens | Levágva | Érték a feladatban |
|---|---|---|---|
| const | −3,78474 | −3,784 | – |
| Terulet | 0,402617 | 0,402 | 30 |
| Szoba | 1,04913 | 1,049 | 1 |
| Felszoba | 0,274840 | 0,274 | 0 |

**2. lépés – behelyettesítés:**
```latex
\hat{y} = -3{,}784 + 0{,}402 \cdot 30 + 1{,}049 \cdot 1 + 0{,}274 \cdot 0
```
**3. lépés – számolás:**
```latex
\hat{y} = -3{,}784 + 12{,}06 + 1{,}049 + 0 = 9{,}325
```

#### Válasz
**ŷ = 9,325 millió Ft** (a megoldókulcs eredménye; a mértékegység a KinArMFt-é).

#### Miért így?
- Minden változó bekerül, a nem szignifikánsak is: a predikció a becsült modellből jön, nem a szignifikanciából.
- A mértékegység mindig az eredményváltozóé.

#### Tipikus hibák
- A konstans kihagyása.
- A Felszoba „kihagyása, mert nem szignifikáns” (itt szerencsére 0 az értéke, máskor nem).
- Dummy-nál fordított kódolás: igaz jellemző = 1.

=== S2: OLS – reziduum, alul- vagy felülbecslés
#### A vizsgafeladat
> (Ugyanaz a lakásmodell.) **Kérdés:** Egy 30 m²-es, 1 szobás, félszoba nélküli lakás tényleges kínálati ára 12,5 millió Ft. Mennyi a reziduum? Alul- vagy felülbecsüli a modell a tényleges árat?

#### Képlet
```latex
e = y - \hat{y}
```

#### Levezetés
**1. lépés – predikció** (lásd az előző feladatot): ŷ = 9,325.

**2. lépés – reziduum:**
```latex
e = 12{,}5 - 9{,}325 = 3{,}175
```
**3. lépés – előjel → irány:**

| Reziduum | Mit jelent | A modell… |
|---|---|---|
| e > 0 | a valóság nagyobb a becslésnél (y > ŷ) | **alulbecsül** |
| e < 0 | a valóság kisebb a becslésnél (y < ŷ) | **felülbecsül** |

#### Válasz
**e = 3,175 millió Ft > 0 → a modell alulbecsüli** a tényleges árat.

#### Miért így?
A reziduum a „valóság mínusz modell”. Ha pozitív, a modell kevesebbet mondott, mint ami a valóság: alulbecsült.

#### Tipikus hiba
Fordított kivonás (ŷ − y): ilyenkor az előjel és a következtetés is megfordul.

=== S3: OLS – kitakart t-érték és döntés
#### A vizsgafeladat
```
             coefficient   std. error   t-ratio    p-value
  Szoba       1,04913      0,637116     NA         0,1001
```
> **Kérdés:** Számolja ki a Szoba változó kitakart t-értékét, adja meg az eloszlását, és döntsön a változó relevanciájáról! (n = 642, 3 magyarázó változó)

#### Mit vizsgál a t-teszt?

| | |
|---|---|
| Mit vizsgál? | releváns-e egyetlen magyarázó változó |
| H0 | βj = 0 (a változó irreleváns) |
| H1 | βj ≠ 0 (a változó releváns) |
| Eloszlás | t(n − p), ahol p = k + 1 |
| Döntés | p < α → H0 elvetése → releváns |

#### Képlet
```latex
t_j = \frac{\hat{\beta}_j}{se(\hat{\beta}_j)} \sim t(n-p)
```

#### Levezetés
**1. lépés – t-érték:**
```latex
t = \frac{1{,}04913}{0{,}637116} = 1{,}6466\ldots \rightarrow 1{,}646
```
**2. lépés – szabadsági fok:** p = 3 + 1 = 4 (a konstans is paraméter!)
```latex
DF = n - p = 642 - 4 = 638
```
**3. lépés – döntés a p-értékből** (p = 0,1001):

| p-érték | 10% | 5% | 1% | Csillag |
|---|---|---|---|---|
| p < 0,01 | elvet | elvet | elvet | \*\*\* |
| 0,01 ≤ p < 0,05 | elvet | elvet | elfogad | \*\* |
| 0,05 ≤ p < 0,10 | elvet | elfogad | elfogad | \* |
| p ≥ 0,10 | elfogad | elfogad | elfogad | nincs |

0,1001 ≥ 0,10 → minden standard szinten elfogadjuk a H0-t.

**4. lépés – ellenőrzés a t-ből:** nagy DF-nél a kritikus értékek 1,65 (10%), 1,96 (5%), 2,58 (1%). |t| = 1,646 < 1,65 → 10%-on sem szignifikáns. Egyezik.

#### Válasz
**t = 1,646 ~ t(638); p = 0,1001 → minden standard szinten elfogadjuk a H0-t, a Szoba irreleváns** (11%-on már releváns lenne).

#### Tipikus hibák
- DF = 639 (a konstans kimaradt).
- Negatív t-nél az előjel alapján dönteni: csak |t| számít.
- 0,1977-et „kicsinek” látni: százalékban 19,77% > 10% → elfogadás.

=== S4: OLS – kitakart standard hiba
#### A vizsgafeladat
```
             coefficient   std. error   t-ratio    p-value
  Szoba       1,04913      NA            1,647     0,1001
```
> **Kérdés:** Számolja ki a Szoba koefficiensének kitakart standard hibáját!

#### Képlet (a t-képlet átrendezve)
```latex
t = \frac{\hat{\beta}}{se(\hat{\beta})} \quad\Rightarrow\quad se(\hat{\beta}) = \frac{\hat{\beta}}{t}
```

#### Levezetés
```latex
se = \frac{1{,}04913}{1{,}647} = 0{,}63699\ldots \rightarrow 0{,}636
```

#### Válasz
**se = 0,636.** (A GRETL 0,637116-ot írt: az eltérés oka, hogy a t-ratio csak 4 értékes jegyre van kiírva.)

=== S5: OLS – 95%-os konfidencia-intervallum és értelmezése
#### A vizsgafeladat
```
             coefficient   std. error   t-ratio    p-value
  Terulet     0,402617     0,0169658    23,73      1,02e-089  ***
Dependent variable: KinArMFt (millió Ft), Terulet: m²
```
> **Kérdés (6 pont):** Kalkulálja a Terulet koefficiensének 95%-os konfidencia-intervallumát (4 pont), és értelmezze 1–2 mondatban (2 pont)! Ismert: c(0,975) = 1,96.

#### Mit ad meg az intervallum?
A becsült koefficiens egyetlen mintából jön; egy másik mintából más jönne ki. Az intervallum azt a tartományt adja, ahol a **valódi (sokasági)** β 95%-os bizonyossággal van. A „sugár” (c·se) a bizonytalanság: nagyobb standard hiba → szélesebb intervallum.

#### Képlet
```latex
CI_{95\%} = \hat{\beta}_j \pm c_{0,975} \cdot se(\hat{\beta}_j) = \left[\beta_j^{L}\,;\ \beta_j^{U}\right]
```

#### Levezetés
**1. lépés – a sugár:**
```latex
1{,}96 \cdot 0{,}0169658 = 0{,}033252
```
**2. lépés – a két határ:**
```latex
\beta^{L} = 0{,}402617 - 0{,}033252 = 0{,}369365 \rightarrow 0{,}369
```
```latex
\beta^{U} = 0{,}402617 + 0{,}033252 = 0{,}435869 \rightarrow 0{,}435
```
(Levágott bemenetekkel, 0,402 ± 1,96·0,016 → [0,370 ; 0,433]; a 0,0169658-at a levágás erősen torzítja, ezért itt a pontos értéket ajánlom.)

#### Válasz
**CI95 = [0,369 ; 0,435]**

**Értelmezés (a 2 pontért):** A Terulet valódi (sokasági) koefficiense 95%-os bizonyossággal 0,369 és 0,435 közé esik: ha az alapterület 1 m²-rel nő, ceteris paribus, a lakás várható kínálati ára 95%-os bizonyossággal legalább 0,369, legfeljebb 0,435 millió Ft-tal nő.

#### Ellenőrző lista az értelmezéshez
- **valódi / sokasági** koefficiensről szól (nem a becsültről)
- **95%-os bizonyossággal** (nem „biztosan”)
- **ceteris paribus**, **várható** érték, **mértékegység**

#### Szignifikancia az intervallumból
Ha a **0 nincs benne** az intervallumban (a két határ azonos előjelű) → 5%-on szignifikáns. Itt [0,369 ; 0,435] → szignifikáns. A Szobánál 1,04913 ± 1,96·0,637116 = [−0,199 ; 2,297] → a 0 benne van → 5%-on nem szignifikáns (egyezik: p = 0,1001).

=== S6: OLS – ANOVA-F (függetlenségvizsgálat)
#### A vizsgafeladat
```
R-squared            0,772198   Adjusted R-squared   0,771127
F(3, 638)            NA         P-value(F)           2,0e-204
```
> **Kérdés:** Számolja ki a kitakart F-statisztika értékét!

#### Mit vizsgál?

| | |
|---|---|
| Mit vizsgál? | van-e a modellnek egyáltalán magyarázó ereje (a modell az üres modellel szemben) |
| H0 | β1 = β2 = … = βk = 0 (minden meredekség 0, az üres modell is ugyanolyan jó) |
| H1 | legalább egy βj ≠ 0 |
| Eloszlás | F(k, n − p) |
| Elvetés | legalább egy változó releváns (nem az, hogy mind!) |

#### Képlet
```latex
F_{ANOVA} = \frac{R^2 / k}{(1-R^2)/(n-p)} \sim F(k,\ n-p)
```

#### Levezetés
**1. lépés – a szabadsági fokok a sor nevéből:** F(3, 638) → k = 3, n − p = 638 (így n = 642).

**2. lépés – behelyettesítés (R² levágva 0,772):**
```latex
F = \frac{0{,}772 / 3}{(1-0{,}772)/638} = \frac{0{,}257333}{0{,}000357366} = 720{,}081
```

#### Válasz
**F = 720,081 ~ F(3, 638)** (a pontos R²-tel 720,892, ennyit ír a GRETL). P-value(F) ≈ 0 → minden szinten elvetjük a H0-t: a modellnek van magyarázó ereje.

=== S7: OLS – F-teszt a bővített modellel szemben
#### A vizsgafeladat (próba-ZH)
> A Modell 1-et (R² = 0,772198; n = 642; 3 magyarázó változó) bővítjük a fürdőszobák számával. A bővített modell (Modell 2) R²-e 0,781. **Kérdés:** Számolja ki a Modell 1-et a Modell 2-vel szemben tesztelő F-teszt értékét! (R² 3 tizedes, kerekítés nélkül)

#### Mit vizsgál?

| | |
|---|---|
| Mit vizsgál? | megéri-e a bővítés: szignifikánsan nő-e a magyarázó erő |
| H0 | a szűkebb modell (Modell 1): β_fürdő = 0 |
| H1 | a bővebb modell (Modell 2) |
| Eloszlás | F(q, n − pH1) |
| Döntés | elvetés → a bővebb modell; elfogadás → a szűkebb (takarékosság) |

#### Képlet
```latex
F = \frac{(R^2_{H1} - R^2_{H0})/q}{(1-R^2_{H1})/(n-p_{H1})} \sim F(q,\ n-p_{H1})
```

#### Levezetés
**1. lépés – ki a H0, ki a H1?** H0 = Modell 1 (R² = 0,772), H1 = Modell 2 (R² = 0,781).

**2. lépés – q és pH1:** q = 1 (egy új változó, egy egyenlőségjel: β_fürdő = 0); pH1 = 4 + 1 = 5.
```latex
n - p_{H1} = 642 - 5 = 637
```
**3. lépés – behelyettesítés:**
```latex
F = \frac{(0{,}781 - 0{,}772)/1}{(1-0{,}781)/637} = \frac{0{,}009}{0{,}000343799} = 26{,}178
```

#### Válasz
**F = 26,178 ~ F(1, 637)** (a megoldókulcs eredménye). Ez jóval a kritikus érték fölött van → elvetjük a H0-t → a bővített modell a jobb.

#### Tipikus hibák
- A nevezőbe a szűkebb modell R²-e vagy szabadsági foka kerül: mindig a **bővebb (H1)** kell.
- q = az egyenlőségjelek száma: β1 = β2 = 0 → 2; β1 = β2 = β3 → 2; β1 + β2 = 1 → 1.

=== S8: OLS – változók csoportos elhagyása (szelektálás)
#### A vizsgafeladat
> **Kérdés:** Számolja ki a Modell 1-ből (R² = 0,772; n = 642; p = 4) a Szoba és a Felszoba csoportos szelektálását tesztelő F-teszt értékét (5 pont), és adja meg a szabadsági fokpárt (1 pont)! A szűkített modell R²-e 0,770 (gyakorló szám).

#### Ugyanaz a képlet, fordított szereposztással
Itt a **Modell 1 a bővebb (H1)**, a két változó nélküli modell a H0.
```latex
F = \frac{(R^2_{H1} - R^2_{H0})/q}{(1-R^2_{H1})/(n-p_{H1})}
```

#### Levezetés
**1. lépés:** H0: β_Szoba = β_Felszoba = 0 → **q = 2**; pH1 = 4 → n − pH1 = 638.

**2. lépés:**
```latex
F = \frac{(0{,}772-0{,}770)/2}{(1-0{,}772)/638} = \frac{0{,}001}{0{,}000357366} = 2{,}798
```

#### Válasz
**F = 2,798 ~ F(2, 638).**

#### Miért nem elég két t-teszt?
A t-teszt egyszerre egy változóról dönt. Két egyenként irreleváns változó együtt még lehet releváns: ezt csak a csoportos F-teszt mutatja meg.

#### Régi vizsgafeladat
Modell_5 (R² = 0,872) a Modell_1 (R² = 0,874; 12 x) szűkítése 5 változó elhagyásával, n = 479:
```latex
F = \frac{(0{,}874-0{,}872)/5}{(1-0{,}874)/(479-13)} = 1{,}479 \sim F(5,\ 466)
```

=== S9: OLS – R², SST, SSE, korrigált R² az outputból
#### A vizsgafeladat
```
Mean dependent var   34,51620   S.D. dependent var   23,90132
Sum squared resid    83417,76   S.E. of regression   11,43455
R-squared            NA         Adjusted R-squared   NA
n = 642, 3 magyarázó változó
```
> **Kérdés:** Számolja ki a modell R²-ét és korrigált R²-ét az output adataiból!

#### A szóródás felbontása
- **SST** (teljes): az üres modell hibája (mindenkire az átlagot mondja).
- **SSE** (magyarázott): ennyit magyaráz a modell.
- **SSR** (hiba, Sum squared resid): ennyit nem.

```latex
SST = \sum (y_i - \bar{y})^2 \qquad SSE = \sum (\hat{y}_i - \bar{y})^2 \qquad SSR = \sum (y_i - \hat{y}_i)^2
```
```latex
SST = SSE + SSR \qquad R^2 = \frac{SSE}{SST} = 1 - \frac{SSR}{SST} \qquad \bar{R}^2 = 1 - \frac{SSR/(n-p)}{SST/(n-1)}
```

#### Levezetés
**1. lépés – SST a szórásból** (ez nincs kiírva!):
```latex
SST = (n-1)\cdot s_y^2 = 641 \cdot 23{,}90132^2 = 366186{,}055
```
**2. lépés – R²:**
```latex
R^2 = 1 - \frac{83417{,}76}{366186{,}055} = 1 - 0{,}227801 = 0{,}772
```
**3. lépés – korrigált R²:**
```latex
\bar{R}^2 = 1 - (1-0{,}772198)\cdot\frac{641}{638} = 0{,}771
```
(SSE = SST − SSR = 282768,295.)

#### Válasz
**R² = 0,772; korrigált R² = 0,771.** Értelmezés: a modell a kínálati ár szóródásának 77,2%-át magyarázza (**magyarázó erő**). A korrigált R² **nem** magyarázó erő, hanem szelekciós kritérium (próba-ZH csapda!).

=== S10: OLS – White-teszt
#### A vizsgafeladat
```
White's test for heteroskedasticity -
  Null hypothesis: heteroskedasticity not present
  Test statistic: LM = NA
  with p-value = P(Chi-square(35) > NA) = 7,45179e-61
```
> **Kérdés:** A modell (n = 479, 7 magyarázó változó) White-tesztjének segédregressziójában R² = 0,807. Számolja ki a tesztstatisztikát, adja meg a szabadsági fokot, és értelmezze!

#### Mit vizsgál?

| | |
|---|---|
| Mit vizsgál? | homoszkedasztikus-e a hibatag (állandó-e a szóródása) |
| Miért kell? | heteroszkedaszticitásnál a standard hibák torzítottak → a t-, F-, p-értékek megbízhatatlanok |
| Segédregresszió | e² magyarázása az x-ekkel, a négyzeteikkel és a keresztszorzataikkal |
| H0 | homoszkedaszticitás |
| H1 | heteroszkedaszticitás |
| Eloszlás | Chi²(a segédregresszió magyarázó változóinak száma) |

#### Képlet
```latex
White = n \cdot R^2_{\text{segéd}} \sim \chi^2(DF), \qquad DF = k + k + \frac{k(k-1)}{2}
```

#### Levezetés
**1. lépés – statisztika:**
```latex
White = 479 \cdot 0{,}807 = 386{,}553
```
**2. lépés – szabadsági fok** (7 eredeti, 7 négyzet, 21 keresztszorzat; dummy négyzete nem számít):
```latex
DF = 7 + 7 + \frac{7\cdot 6}{2} = 35
```
**3. lépés – döntés:** p = 7,45e-61 ≈ 0 → minden szinten elvetjük a H0-t.

#### Válasz
**White = 386,553 ~ Chi²(35); a modell heteroszkedasztikus.** Következmény: a koefficiensek torzítatlanok és konzisztensek maradnak, de a becslés nem hatásos, és a standard hibák torzítottak. Kezelés: specifikáció javítása, GLS vagy (nagy mintán) robusztus standard hiba. Ettől a koefficiensek és az R² nem változnak.

=== S11: OLS – RESET-teszt
#### A vizsgafeladat
```
RESET test for specification -
  Null hypothesis: specification is adequate
  Test statistic: F(2, 469) = 39,2846
  with p-value = 1,68295e-16
```
> **Kérdés:** Értelmezze a RESET-teszt eredményét! (Változat: adott a segédregresszió R²-e, számolja ki az F-et.)

#### Mit vizsgál?

| | |
|---|---|
| Mit vizsgál? | jó-e a lineáris függvényforma |
| Hogyan? | a modellt bővítjük ŷ²-tel és ŷ³-nal; ha ezek szignifikánsak, nemlineáris rész maradt ki |
| H0 | a forma megfelelő (δ1 = δ2 = 0) |
| H1 | a forma nem megfelelő |
| Eloszlás | F(2, n − p − 2) |

#### Képlet (ugyanaz, mint a bővítésnél, q = 2)
```latex
F = \frac{(R^2_{\text{segéd}} - R^2)/2}{(1-R^2_{\text{segéd}})/(n-p-2)} \sim F(2,\ n-p-2)
```

#### Levezetés
**1. lépés – szabadsági fok:** n = 479, p = 8 (7 x + konstans) → 479 − 8 − 2 = 469. Egyezik az outputtal.

**2. lépés – döntés:** p ≈ 0 → minden szinten elvetjük a H0-t.

#### Válasz
A lineáris függvényforma **nem megfelelő** → az OLS-koefficiensek torzítottak és inkonzisztensek. A RESET nem mondja meg, mi a jó forma; kezelés: más forma (pl. logaritmálás; a szemináriumban utána p = 0,524 lett).

=== T0: A szöveges feladat (6 pont) felépítése
Minden tesztértelmező feladat így szól: „Értelmezze a … teszt eredményét és annak következményét a … tekintetében!” Négy elemből áll a válasz, ebben a sorrendben:

| Elem | Mit írsz | Példa |
|---|---|---|
| 1. H0 | a nullhipotézis szavakban | az OLS és a TSLS is konzisztens |
| 2. H1 | a H0 tagadása | csak a TSLS konzisztens |
| 3. Döntés | a p-érték alapján, szinttel | p ≈ 0 → minden standard szinten elvetjük |
| 4. Következmény | mi következik a módszerválasztásra | TSLS-t kell alkalmazni |

=== T1: Hausman-teszt (OLS vs. TSLS)
#### A vizsgafeladat
```
Hausman test -
  Null hypothesis: OLS estimates are consistent
  Asymptotic test statistic: Chi-square(1) = 15,3777
  with p-value = 8,80199e-05
```
> **Kérdés (6 pont):** Értelmezze a Hausman-teszt eredményét és annak következményét az OLS vs. TSLS modellek közötti választás tekintetében!

#### Mit vizsgál?

| | |
|---|---|
| Mit vizsgál? | endogén-e (korrelál-e a hibataggal) a gyanús regresszor |
| Miért kell? | endogenitásnál az OLS minden koefficiense torzított és inkonzisztens; a TSLS ilyenkor is konzisztens, de pontatlanabb |
| H0 | az OLS és a TSLS is konzisztens (exogenitás), az OLS hatásosabb |
| H1 | csak a TSLS konzisztens (legalább egy regresszor endogén) |
| Eloszlás | Chi²(J), J = a tesztelt regresszorok száma |
| Elfogadás → | **OLS** (konzisztens és hatásosabb) |
| Elvetés → | **TSLS** |

#### Mintaválasz
H0: az OLS és a TSLS is konzisztens, vagyis a regresszorok exogének. H1: csak a TSLS konzisztens, legalább egy regresszor endogén. Mivel a p-érték ≈ 0,0001 < 0,01, a H0-t minden standard szinten elvetjük. Következmény: az RL_96 endogén, az OLS inkonzisztens, ezért **TSLS-t kell alkalmazni**.

#### Csapda
Elvetésnél sem tudjuk, pontosan melyik regresszor endogén, csak azt, hogy legalább egy.

=== T2: Sargan-teszt (az instrumentumok exogenitása)
#### A vizsgafeladat
```
Instruments: const ln_Mortalitas ln_Nepsuruseg1500   (endogén: RL_96)
Sargan over-identification test -
  Null hypothesis: all instruments are valid
  Test statistic: LM = 0,363579
  with p-value = P(Chi-square(1) > 0,363579) = 0,546525
```
> **Kérdés (6 pont):** Értelmezze a Sargan-teszt eredményét és annak következményét a TSLS becslés konzisztenciája tekintetében!

#### Mit vizsgál?

| | |
|---|---|
| Mit vizsgál? | exogének-e az instrumentumok (nem korrelálnak-e a hibataggal) |
| Miért kell? | a TSLS csak érvényes (exogén) instrumentumokkal konzisztens |
| H0 | Cov(Z, ε) = 0: az instrumentumok exogének |
| H1 | legalább egy instrumentum korrelál a hibataggal |
| Eloszlás | Chi²(l − k): instrumentumok száma − regresszorok száma |
| Elfogadás → | a TSLS konzisztens |
| Elvetés → | a TSLS is inkonzisztens, új instrumentum kell |

#### Szabadsági fok
Instrumentumok: const, ln_Mortalitas, ln_Nepsuruseg1500 → l = 3. Regresszorok: const, RL_96 → k = 2.
```latex
DF = l - k = 3 - 2 = 1
```

#### Mintaválasz
H0: az instrumentumok nem korrelálnak a hibataggal (exogének). H1: legalább egy instrumentum korrelál a hibataggal. Mivel p = 0,547 > 0,10, a H0-t minden standard szinten elfogadjuk. Következmény: az instrumentumok exogének, a **TSLS-becslés konzisztens**.

#### Csapdák
- A Sargan a **relevanciát nem** teszteli, csak az exogenitást (a „valid” szó ellenére).
- Ha l = k (pontosan identifikált), DF = 0, a teszt nem számolható.

=== T3: Gyenge instrumentum
| | |
|---|---|
| Mi ez? | az instrumentum csak gyengén korrelál az instrumentált regresszorral (gyenge relevancia) |
| Mi a baj vele? | a TSLS standard hibái nagyok (pontatlan), és az exogenitás enyhe sérülése is nagy inkonzisztenciát okoz |
| Honnan látszik? | az első lépés regressziójából: szignifikánsak-e az instrumentumok |
| Mit kell tenni? | erősebb instrumentumot keresni |

=== T4: F-teszt a fix hatásokra (pooled OLS vs. FE)
#### A vizsgafeladat
```
Model 4: Fixed-effects, using 479 observations
Included 97 cross-sectional units
Test for differing group intercepts -
  Null hypothesis: The groups have a common intercept
  Test statistic: F(96, 379) = 2,71253
```
> **Kérdés (6 pont):** Értelmezze az F-teszt eredményét és annak következményét a pooled OLS vs. FE modellek közötti választás tekintetében! (A teszt p-értéke ≈ 0.)

#### Mit vizsgál?

| | |
|---|---|
| Mit vizsgál? | van-e fix hatás: eltér-e az egységek (országok) konstansa |
| H0 | α1 = α2 = … = αN (közös konstans, nincs fix hatás) |
| H1 | legalább egy konstans eltér (van fix hatás) |
| Eloszlás | F(N − 1, n − (N + k)) |
| Elfogadás → | **pooled OLS** (mindkettő konzisztens, az OLS hatásosabb) |
| Elvetés → | **FE** |

#### Mintaválasz
H0: a csoportok konstansa megegyezik, nincs fix hatás. H1: legalább egy csoport konstansa eltér. Mivel p ≈ 0, a H0-t minden standard szinten elvetjük. Következmény: van fix hatás, ezért a pooled OLS-sel szemben az **FE** a preferált.

=== T5: Breusch–Pagan-teszt (pooled OLS vs. RE)
#### A vizsgafeladat
```
Breusch-Pagan test -
  Null hypothesis: Variance of the unit-specific error = 0
  Asymptotic test statistic: Chi-square(1) = 3,47517
  with p-value = 0,0622965
```
> **Kérdés (6 pont):** Értelmezze a Breusch–Pagan-teszt eredményét és következményét!

#### Mit vizsgál?

| | |
|---|---|
| Mit vizsgál? | van-e fix hatás (az RE-modell oldaláról) |
| H0 | σc² = 0: az egyedspecifikus hiba varianciája 0, nincs fix hatás |
| H1 | σc² > 0: van fix hatás |
| Eloszlás | Chi²(1) |
| Elfogadás → | **pooled OLS** |
| Elvetés → | RE vagy FE; közöttük a Hausman-teszt dönt |

#### Mintaválasz
H0: az egyedspecifikus hiba varianciája zéró, nincs fix hatás. H1: a variancia nem zéró. A p-érték = 0,062, ezért a H0-t 10%-on elvetjük, 5%-on és 1%-on elfogadjuk. Következmény: 5%-os szinten nincs fix hatás, a **pooled OLS** a preferált; 10%-on van fix hatás, ezért RE-t vagy FE-t kell alkalmazni, a kettő között a Hausman-teszt dönt.

#### Miért tanulságos?
A döntés a szinttől függ, ezért a szintet mindig írd ki.

=== T6: Hausman-teszt (RE vs. FE)
#### A vizsgafeladat
```
Hausman test -
  Null hypothesis: GLS estimates are consistent
  Asymptotic test statistic: Chi-square(3) = 106,909
  with p-value = 5,0745e-23
```
> **Kérdés (6 pont):** Értelmezze a Hausman-teszt eredményét és annak következményét az RE vs. FE modellek közötti választás tekintetében!

#### Mit vizsgál?

| | |
|---|---|
| Mit vizsgál? | korrelál-e a fix hatás a regresszorokkal |
| H0 | az RE és az FE is konzisztens (nem korrelál), az RE hatásosabb |
| H1 | csak az FE konzisztens (korrelál) |
| Eloszlás | Chi²(J), J = az időben változó regresszorok száma (itt 3) |
| Elfogadás → | **RE** |
| Elvetés → | **FE** |

#### Mintaválasz
H0: az RE- és az FE-becslés is konzisztens, a fix hatás nem korrelál a regresszorokkal. H1: csak az FE konzisztens. Mivel p ≈ 0, a H0-t minden standard szinten elvetjük. Következmény: a fix hatás korrelál a regresszorokkal, az RE inkonzisztens, ezért **FE-t kell alkalmazni**.

=== P1: Panel FE – szabadsági fok, fix hatások F-tesztje, LSDV ANOVA-F
#### A vizsgafeladat
```
Model 4: Fixed-effects, using 479 observations
Included 97 cross-sectional units
LSDV R-squared       0,473333   Within R-squared     0,269085
LSDV F(NA, NA)       NA
Test for differing group intercepts -
  Test statistic: F(NA, NA) = NA
(Pooled OLS R-squared = 0,111472; 3 magyarázó változó)
```
> **Kérdés:** Adja meg az FE-modell szabadsági fokát, számolja ki a fix hatások F-tesztjét és az LSDV ANOVA-F-et a szabadsági fokpárokkal! (R² 3 tizedes)

#### Miért más a szabadsági fok?
Az FE minden egységnek saját konstanst becsül: N konstans + k meredekség.
```latex
DF_{FE} = n - (N + k)
```

#### Levezetés
**1. lépés – DF:**
```latex
DF = 479 - (97 + 3) = 379
```
**2. lépés – fix hatások F-tesztje** (H0: pooled OLS, H1: FE; q = N − 1 = 96):
```latex
F = \frac{(R^2_{LSDV} - R^2_{OLS})/(N-1)}{(1-R^2_{LSDV})/(n-(N+k))} = \frac{(0{,}473-0{,}111)/96}{(1-0{,}473)/379} = 2{,}711
```
→ **F(96, 379)** (a GRETL: 2,71253).

**3. lépés – LSDV ANOVA-F** (H0: minden α egyenlő ÉS minden β = 0; q = (N − 1) + k = 99):
```latex
F = \frac{R^2_{LSDV}/((N-1)+k)}{(1-R^2_{LSDV})/(n-(N+k))} = \frac{0{,}473/99}{0{,}527/379} = 3{,}436
```
→ **F(99, 379)** (a GRETL: 3,440611).

#### Válasz
**DF = 379; F_fix = 2,711 ~ F(96, 379); F_LSDV = 3,436 ~ F(99, 379).**

#### LSDV R² vs. Within R²
Az LSDV R² (0,473) a teljes magyarázó erő az egyedi konstansokkal együtt; a Within R² (0,269) csak az egységeken belüli (időbeli) szóródásból magyarázott rész.

=== G1: Logit – csőd- és működés-valószínűség
#### A vizsgafeladat
> Vállalatok csődjét (csod = 1) modellezzük logit modellel; a változók ezer Ft-ban.

```
Model 1: Logit, using observations 1-1969
Dependent variable: csod
             coefficient    std. error     z         p-value
  const      -2,38194       0,114191      -20,86     1,26e-096  ***
  narbevEFt   3,02803e-06   1,17527e-06     2,576    0,0100     ***
  beszk       6,78788e-07   1,37996e-06     0,4919   0,6228
  feszk      -2,18366e-06   3,09442e-06    -0,7057   0,4804
  sajtoke    -4,59627e-05   7,56391e-06    -6,077    1,23e-09   ***
```
> **Kérdés (6 pont):** Számolja ki a csőd és a működés valószínűségét egy olyan vállalatnál, amelynél narbevEFt = 2 000 000, beszk = 500 000, feszk = 300 000, sajtoke = 100 000 (ezer Ft)! Jelölje a számítás menetét!

#### Mit kell felismerni?
A logit nem közvetlenül a valószínűséget modellezi, hanem a csőd **hajlamát** (y\*, index). Ez bármilyen szám lehet; a logisztikus függvény alakítja 0 és 1 közé eső valószínűséggé.

#### Képletek
```latex
y^* = \beta_0 + \beta_1 x_1 + \dots + \beta_k x_k
```
```latex
P = \Pr(y=1 \mid x) = \frac{e^{y^*}}{1+e^{y^*}} \qquad Q = 1 - P
```

#### Levezetés
**1. lépés – az e-jelölés:** 3,02803e-06 = 0,00000302803. Ezeket **nem vágod le** (0,000 lenne), pontosan helyettesítesz.

**2. lépés – index, tagonként:**

| Tag | Számolás | Érték |
|---|---|---|
| const | | −2,38194 |
| narbevEFt | 0,00000302803 · 2 000 000 | +6,05606 |
| beszk | 0,000000678788 · 500 000 | +0,33939 |
| feszk | −0,00000218366 · 300 000 | −0,65510 |
| sajtoke | −0,0000459627 · 100 000 | −4,59627 |
| **y\*** | összeg | **−1,23785** |

**3. lépés – e^y\*:**
```latex
e^{-1{,}23785} = 0{,}290006
```
**4. lépés – valószínűségek:**
```latex
P = \frac{0{,}290006}{1+0{,}290006} = 0{,}224 \qquad Q = 1 - 0{,}2248 = 0{,}775
```

#### Válasz
**P(csőd) = 0,224 (22,4%); Q(működés) = 0,775.**

#### Tipikus hibák
- Az e-06-os koefficiensek levágása.
- mrd Ft-ban megadott adat átváltás nélkül: 1 mrd Ft = 1 000 000 ezer Ft.
- Az y\*-ot valószínűségnek tekinteni.

=== G2: Logit – marginális hatás egy pontban
#### A vizsgafeladat
> 100 cég logit-modellje (a jegyzetből): y\* = −5,73 − 0,63·nyereség + 2,31·adósság. **Kérdés (6 pont):** Adja meg a nyereség marginális hatását a csődvalószínűségre egy olyan vállalatnál, amelynél nyereség = 1, adósság = 2! Jelölje a számítás menetét!

#### Mit kell felismerni?
A logit nemlineáris: ugyanaz az x-változás más-más valószínűség-változást okoz attól függően, hol tartunk. Ezért a marginális hatás **pontfüggő**, és ki kell hozzá számolni az adott cég P-jét. A koefficiensnek magában csak az előjele értelmezhető.

#### Képlet
```latex
\frac{\partial P}{\partial x_j} = \beta_j \cdot P \cdot Q
```

#### Levezetés
**1. lépés – index:**
```latex
y^* = -5{,}73 - 0{,}63 \cdot 1 + 2{,}31 \cdot 2 = -1{,}74
```
**2. lépés – P és Q:**
```latex
P = \frac{e^{-1{,}74}}{1+e^{-1{,}74}} = \frac{0{,}175520}{1{,}175520} = 0{,}149 \qquad Q = 0{,}850
```
**3. lépés – marginális hatás:**
```latex
ME = -0{,}63 \cdot 0{,}149312 \cdot 0{,}850687 = -0{,}080
```

#### Válasz
**ME = −0,080:** ha a nyereség 1 egységgel nő, ceteris paribus, a csőd valószínűsége ebben a pontban kb. **8,0%-kal (pontosabban százalékponttal) csökken.**

#### Ellenőrzés
P·Q legfeljebb 0,25, ezért |ME| ≤ |β|/4 = 0,1575. Ha ennél nagyobb jönne ki, elszámoltad.

=== G3: Logit – üres modell −2lnL, McFadden R², LR-teszt, z-teszt
#### A vizsgafeladat
```
Model 1: Logit, using observations 1-1969
Mean dependent var   0,054342   S.D. dependent var   0,226749
McFadden R-squared   NA         Adjusted R-squared   0,118294
Log-likelihood      -361,4998   Akaike criterion     732,9995
Likelihood ratio test: Chi-square(4) = NA [0,0000]
```
> **Kérdés:** Számolja ki az üres modell −2lnL értékét, a függetlenségvizsgálat LR-statisztikáját és a McFadden R²-et!

#### Mit mér a −2lnL?
A logitnál nincs SSR; a „hiba” megfelelője a −2lnL. A szaturált modellé 0, az üres modellé a legnagyobb, a tárgyi modell a kettő között.

#### Képletek
```latex
-2\ln L_{\text{üres}} = -2\,(f_1 \ln P + f_0 \ln Q)
```
```latex
LR = (-2\ln L_{H0}) - (-2\ln L_{H1}) \sim \chi^2(q)
```
```latex
R^2_{McFadden} = \frac{(-2\ln L_{\text{üres}}) - (-2\ln L_{\text{tárgyi}})}{-2\ln L_{\text{üres}}}
```

#### Levezetés
**1. lépés – esetszámok a Mean dependent var-ból** (egy 0/1 változó átlaga = az 1-esek aránya):
```latex
f_1 = 0{,}054342 \cdot 1969 = 107 \qquad f_0 = 1862
```
**2. lépés – az üres modell −2lnL-je:**
```latex
-2\ln L_{\text{üres}} = -2\,(107 \ln 0{,}054342 + 1862 \ln 0{,}945658) = -2\,(-311{,}632 - 104{,}037) = 831{,}341
```
**3. lépés – a tárgyi modell −2lnL-je:**
```latex
-2\ln L_{\text{tárgyi}} = -2 \cdot (-361{,}4998) = 722{,}999
```
**4. lépés – LR (H0: az üres modell, q = k = 4):**
```latex
LR = 831{,}341 - 722{,}999 = 108{,}342 \sim \chi^2(4)
```
**5. lépés – McFadden R²:**
```latex
R^2_{McF} = \frac{108{,}342}{831{,}341} = 0{,}130
```

#### Válasz
**−2lnL_üres = 831,341; LR = 108,342 ~ Chi²(4), p ≈ 0 → a modell nem független a csődtől; McFadden R² = 0,130** (13%-ot mozdultunk el az üres modelltől a szaturált felé).

#### z-teszt (ha egy z-érték van kitakarva)
```latex
z = \frac{\hat{\beta}_j}{se(\hat{\beta}_j)} = \frac{3{,}02803\cdot 10^{-6}}{1{,}17527\cdot 10^{-6}} = 2{,}576 \sim N(0,1)
```
Standard normális eloszlás, nem t!

=== G4: Logit – LR-teszt szűkített és bővebb modell között
#### A vizsgafeladat
> A csődmodellből elhagyjuk a beszk és a feszk változót (Model 2): Log-likelihood = −361,80. A teljes modell (Model 1): −361,4998. **Kérdés:** Számolja ki a Model 2-t a Model 1-gyel szemben tesztelő LR-tesztet, és döntsön!

#### Mit vizsgál?

| | |
|---|---|
| Mit vizsgál? | elhagyható-e a két változó (a logit „F-tesztje”) |
| H0 | a szűkebb modell: β_beszk = β_feszk = 0 |
| H1 | a bővebb modell |
| Eloszlás | Chi²(q), q = az elhagyott változók száma |

#### Képlet
```latex
LR = (-2\ln L_{H0}) - (-2\ln L_{H1}) \sim \chi^2(q)
```

#### Levezetés
```latex
LR = -2\cdot(-361{,}80) - \left(-2\cdot(-361{,}4998)\right) = 723{,}600 - 722{,}999 = 0{,}600 \sim \chi^2(2)
```
A Chi²(2) 5%-os kritikus értéke 5,99; a 0,600 ennél jóval kisebb → elfogadjuk a H0-t.

#### Válasz
**LR = 0,600 ~ Chi²(2) → a szűkebb Model 2 a preferált.** Ez egyezik azzal, hogy a két változó egyenként sem szignifikáns (p = 0,62 és 0,48). Az LR mindig pozitív, mert a szűkebb modell −2lnL-je nagyobb.
