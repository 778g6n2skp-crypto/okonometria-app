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

#### Mit jelent a három négyzetösszeg?
| Jel | Az outputban | Mit mér | Hogyan számolják |
|---|---|---|---|
| SST | nincs kiírva! | a teljes szóródást: mennyire szóródik y az átlaga körül (ez az üres modell hibája) | Σ (y − ȳ)² |
| SSE | nincs kiírva | a modell által magyarázott részt | Σ (ŷ − ȳ)² |
| SSR | Sum squared resid | a meg nem magyarázott részt (a modell hibáját) | Σ (y − ŷ)² |

A három között: **SST = SSE + SSR** (teljes = magyarázott + meg nem magyarázott).

#### A két képlet, amit használsz
R² = a magyarázott rész aránya:
```latex
R^2 = 1 - \frac{SSR}{SST}
```
Korrigált R² = ugyanez, de büntetve a paraméterek számát (n − p a nevezőben):
```latex
\bar{R}^2 = 1 - (1 - R^2)\cdot\frac{n-1}{n-p}
```

#### Levezetés lépésről lépésre
**1. lépés – kiolvasás.** n = 642; k = 3, tehát p = k + 1 = 4; S.D. dependent var = 23,90132; SSR = 83417,76.

**2. lépés – SST kiszámolása.** Az SST nincs kiírva, de az y szórása igen. A szórás négyzete (a variancia) = SST / (n − 1), ezért visszafelé: SST = (n − 1) × szórás².
- szórás² = 23,90132 × 23,90132 = 571,2731
- SST = 641 × 571,2731 = **366 186,055**
```latex
SST = (n-1)\cdot s_y^2
```

**3. lépés – R².** Először azt nézd meg, mekkora rész maradt magyarázatlanul, aztán ezt vond ki 1-ből.
- SSR / SST = 83 417,76 / 366 186,055 = 0,227801 (ennyi maradt meg nem magyarázva)
- R² = 1 − 0,227801 = 0,772199 → **0,772**

**4. lépés – korrigált R².** Három kis lépés:
- (n − 1) / (n − p) = 641 / 638 = 1,004702
- (1 − R²) × 1,004702 = 0,227801 × 1,004702 = 0,228872
- korrigált R² = 1 − 0,228872 = 0,771128 → **0,771**

(Mellékesen: SSE = SST − SSR = 366 186,055 − 83 417,76 = 282 768,295.)

#### Válasz
**R² = 0,772; korrigált R² = 0,771.** Értelmezés: a modell a kínálati ár szóródásának 77,2%-át magyarázza (**magyarázó erő**). A korrigált R² **nem** magyarázó erő, hanem szelekciós kritérium (próba-ZH csapda!).

#### Tipikus hibák
- Az SST-t a Sum squared resid-del összekeverni (az az SSR!).
- A szórást nem emelni négyzetre.
- A korrigált R²-nél n − p helyett n − k-val osztani (a konstans is paraméter).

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

=== A1: Döntés és hipotézisek: hogyan működik minden teszt
### 1.3 Minden teszt ugyanabból az öt lépésből áll

| Lépés | Mit jelent |
| --- | --- |
| 1. Hipotézisek | H0: megkötés (pl. β = 0). H1: a H0 tagadása; több megkötésnél: **legalább egy** nem igaz |
| 2. Tesztstatisztika | a mintából számolt szám (t, F, Chi², z) |
| 3. Eloszlás | a statisztika eloszlása, **ha a H0 igaz** |
| 4. p-érték | annak valószínűsége, hogy H0 mellett a statisztika a kalkuláltnál extrémebb értéket vesz fel (NEM a H0 valószínűsége!) |
| 5. Döntés | p < α → a H0-t elvetjük; p ≥ α → elfogadjuk. Standard szintek: 1%, 5%, 10% |

**Miért vetjük el kis p-nél?** Ha a H0 igaz volna, a mintánk nagyon valószínűtlen lenne, ezért inkább a H0-t nem hisszük el. Hasonlat: a bíróságon a H0 az „ártatlan”, és csak erős bizonyíték (kis p) mellett ítélünk el.

| p-érték | Döntés (ezt a mondatot írod) | Csillag |
| --- | --- | --- |
| p < 0,01 | minden standard szinten elvetjük | \*\*\* |
| 0,01 ≤ p < 0,05 | 5%-on és 10%-on elvetjük, 1%-on elfogadjuk | \*\* |
| 0,05 ≤ p < 0,10 | csak 10%-on vetjük el | \* |
| p ≥ 0,10 | minden standard szinten elfogadjuk | nincs |

Gyors fejszámolás: a p-t alakítsd százalékra, és nézd meg, hány határ (10%, 5%, 1%) alá esik. Kritikus értékek nagy DF-nél: 1,65 (10%), 1,96 (5%), 2,58 (1%). Nagy mintán a szigorúbb (alacsonyabb) szint ajánlott.

### 1.4 A H0 logikája – a kulcs az összes teszthez

**A H0 mindig az egyszerűbb, a szűkebb vagy a „minden rendben” állapot. Ha elvetjük, a H1 oldalát választjuk.**

| Teszt | Mit vizsgál | H0 → ezt választod elfogadáskor | Elvetéskor | Eloszlás |
| --- | --- | --- | --- | --- |
| t-teszt | releváns-e egy változó (OLS) | β = 0, irreleváns | releváns | t(n − p) |
| z-teszt | ugyanez logitban, RE-ben | β = 0 | releváns | N(0,1) |
| F-teszt | szűkebb vs. bővebb modell | szűkebb modell | bővebb | F(q, n − pH1) |
| ANOVA-F | van-e magyarázó erő | üres modell | legalább egy x releváns | F(k, n − p) |
| LR | ugyanez logitban | szűkebb/üres modell | bővebb | Chi²(q) |
| RESET | jó-e a lineáris forma | a forma jó | nem jó | F(2, n − p − 2) |
| White | állandó-e a hibatag szóródása | homoszkedaszticitás | heteroszked. | Chi²(segéd x-ek) |
| Doornik–Hansen | normális-e a hibatag | normális | nem normális | Chi²(2) |
| Hausman (IV) | endogén-e a regresszor | OLS (mindkettő konzisztens) | TSLS | Chi²(J) |
| Sargan | exogének-e az instrumentumok | exogének, TSLS konzisztens | érvénytelen instrumentum | Chi²(l − k) |
| F fix hatásokra | van-e fix hatás (FE) | pooled OLS | FE | F(N − 1, n − (N + k)) |
| Breusch–Pagan | van-e fix hatás (RE) | pooled OLS | RE vagy FE | Chi²(1) |
| Hausman (panel) | korrelál-e a fix hatás az x-szel | RE | FE | Chi²(J) |

=== A2: Jelölések és a becslés tulajdonságai
### 1.1 Jelölések

| Jel | Jelentés |
| --- | --- |
| y, x | eredményváltozó (amit magyarázunk); magyarázó változó = regresszor |
| β, β̂ | a valódi (sokasági) paraméter; a mintából becsült paraméter |
| ε, e | hibatag (elméleti, nem figyelhető meg); reziduum e = y − ŷ (kiszámolható) |
| n, k, p | megfigyelések száma; magyarázó változók száma; paraméterek száma p = k + 1 (a konstans is!) |
| q | a H0 megkötéseinek száma = az egyenlőségjelek száma a H0-ban |
| N | panelnél az egységek (pl. országok) száma |
| üres modell | csak konstans: mindenkire az átlagot jósolja, R² = 0 |
| szaturált modell | annyi paraméter, ahány megfigyelés: hiba nélkül illeszkedik, mintán kívül használhatatlan |
| 1,02e-089 | 1,02·10⁻⁸⁹ ≈ 0; a 3,02803e-06 = 0,00000302803 |

A szabadsági fok, ami szinte minden számolásban kell:

```latex
DF = n - p = n - (k+1)
```

### 1.2 A becslés három tulajdonsága

A β̂ valószínűségi változó: mintáról mintára más értéket vesz fel. A szórása a **standard hiba**.

| Tulajdonság | Jelentés | Egyszerűen |
| --- | --- | --- |
| torzítatlan | E(β̂) = β | átlagosan eltalálja a valódi értéket |
| hatásos | a legkisebb variancia | a legpontosabb |
| konzisztens | n → ∞ esetén β̂ → β | nagy mintán a valódihoz tart (nagymintás tulajdonság) |

**A kurzus fő dilemmája:** egy konzisztens, de pontatlanabb módszer (TSLS, FE) vagy egy pontosabb, de csak bizonyos feltétel mellett konzisztens módszer (OLS, RE). Ezt döntik el a Hausman-tesztek.

=== A3: Az OLS 7 feltétele – mi történik, ha sérül
### 1.5 Az OLS 7 feltétele – mi történik, ha sérül

Ha mind a 7 teljesül, az OLS a leghatásosabb torzítatlan becslés. A kurzus többi része arról szól, mi van, ha valamelyik sérül.

| Feltétel | Ha sérül | Szint | Teszt | Kezelés |
| --- | --- | --- | --- | --- |
| 1. linearitás a paraméterekben | koefficiensek torzítottak, inkonzisztensek | A | RESET | más függvényforma |
| 2. nincs egzakt kollinearitás | nem becsülhető | D | – (a GRETL kihagy egy változót) | változó elhagyása |
| 3. homoszkedaszticitás | koefficiensek jók; nem hatásos; SE torzított → rossz t, F, p | B | White | robusztus SE, GLS, specifikáció |
| 4. nincs auto- és keresztkorreláció | mint a 3. | B | – | GLS (panelnél RE) |
| 5. normális hibatag | kis mintán a p-értékek megbízhatatlanok; nagy mintán rendben | C | Doornik–Hansen | nagy minta |
| 6. exogenitás: Cov(x, ε) = 0 | MINDEN koefficiens torzított, inkonzisztens | A | Hausman, Sargan | TSLS |
| 7. nincs nem megfigyelt fix hatás | ha korrelál az x-szel: A; ha nem: B | A/B | F, BP, Hausman | FE / RE |
| (+) outlierek | az OLS-t magukhoz húzzák | – | – | medián (LAD) |
| (+) 0/1 eredményváltozó | az OLS nem alkalmas | – | – | logit / probit |

**Szintek:** A = a koefficiensek rosszak; B = a koefficiensek jók, a pontosság és a tesztek nem; C = csak kis mintán bizonytalanok a tesztek; D = nem is becsülhető.

**Hogyan használd a vizsgán:** „Heteroszkedaszticitás esetén a koefficiensek torzítottak.” → 3. feltétel → B szint → a koefficiensek jók → **hamis**.

=== B1: OLS, R², modellszelekció
### 2.1 A modell és az OLS-becslés

A sokasági (elméleti) modell és a becsült modell:

```latex
y = \beta_0 + \beta_1 x_1 + \dots + \beta_k x_k + \varepsilon \qquad \hat{y} = \hat{\beta}_0 + \hat{\beta}_1 x_1 + \dots + \hat{\beta}_k x_k
```

Az OLS azokat a β̂-kat választja, amelyek minimalizálják a hibanégyzet-összeget. Adott mintán ennél kisebb SSR-t semmilyen más paramétervektor nem ad.

```latex
\min \; SSR = \sum_{i=1}^{n} (y_i - \hat{y}_i)^2 = \sum e_i^2
```

| Mit értelmezel | A vizsgán elfogadott mondat |
| --- | --- |
| β̂j (koefficiens) | ha xj 1 egységgel nő, ceteris paribus, az y várhatóan β̂j egységgel változik (marginális hatás, OLS-ben állandó) |
| konstans | az y várható értéke, ha minden x = 0 |
| reziduum | e = y − ŷ; e > 0 → alulbecsül, e < 0 → felülbecsül |

### 2.2 Illeszkedés: R² és korrigált R²

```latex
SST = SSE + SSR \qquad R^2 = \frac{SSE}{SST} = 1 - \frac{SSR}{SST}
```

|  | R² | Korrigált R² |
| --- | --- | --- |
| Mit mér? | magyarázó erő: az y szóródásának ennyi %-át magyarázza a modell; az üres modelltől ennyit mozdultunk a perfekt felé | szelekciós kritérium (bünteti a paraméterek számát) |
| Bővítéskor | nő, de biztosan nem csökken | csökkenhet |
| Modellszelekcióra | NEM alkalmas | alkalmas (max) |
| Konstans nélkül | negatív vagy 1 fölötti is lehet |  |

```latex
\bar{R}^2 = 1 - \frac{SSR/(n-p)}{SST/(n-1)}
```

### 2.3 Modellszelekció

**t-teszt (egy változó):**

```latex
t_j = \frac{\hat{\beta}_j}{se(\hat{\beta}_j)} \sim t(n-p) \qquad H_0: \beta_j = 0
```

**95%-os konfidencia-intervallum:** a valódi β 95%-os bizonyossággal ebbe esik; ha a 0 nincs benne, 5%-on szignifikáns.

```latex
CI_{95\%} = \hat{\beta}_j \pm c_{0,975} \cdot se(\hat{\beta}_j) \qquad c_{0,975} \approx 1{,}96
```

**F-teszt (egymásba ágyazott modellek):** H0 = a szűkebb modell, H1 = a bővebb. q = a H0 egyenlőségjeleinek száma. Elvetés → a bővebb modell.

```latex
F = \frac{(R^2_{H1} - R^2_{H0})/q}{(1-R^2_{H1})/(n-p_{H1})} \sim F(q,\ n-p_{H1})
```

**ANOVA-F (függetlenségvizsgálat):** H0: minden meredekség 0 (az üres modell). Elvetés → legalább egy változó releváns (nem mind!).

```latex
F_{ANOVA} = \frac{R^2/k}{(1-R^2)/(n-p)} \sim F(k,\ n-p)
```

**Heurisztikus kritériumok:** korrigált R² → max; Akaike (AIC), Hannan–Quinn (HQ), Schwarz (SC) → min. Nem egymásba ágyazott modellekre is jók, eloszlásfeltevés nem kell hozzájuk, de az **eredményváltozónak azonosnak kell lennie**.

**Takarékosság:** a lehető legjobb illeszkedés a lehető legkevesebb paraméterrel. A végső modellben nem maradhat 10% feletti p-értékű változó; elsőként a legnagyobb p-jűt hagyjuk el.

=== B2: Diagnosztika: RESET, Doornik–Hansen, White, robusztus SE
### 2.4 Diagnosztika – tesztkártyák

**RESET-teszt**

|  |  |
| --- | --- |
| Mit vizsgál? | jó-e a lineáris függvényforma |
| Hogyan? | a modellt ŷ²-tel és ŷ³-nal bővítjük; ha ezek szignifikánsak, nemlineáris rész maradt ki |
| H0 / H1 | a forma megfelelő / nem megfelelő |
| Eloszlás | F(2, n − p − 2) |
| Ha elvetjük | a koefficiensek torzítottak, inkonzisztensek; a teszt nem mondja meg, mi a jó forma |

**Doornik–Hansen-teszt** (ugyanez a H0-ja a Jarque–Bera-, Shapiro–Wilk- és Lilliefors-tesztnek)

|  |  |
| --- | --- |
| Mit vizsgál? | normális-e a hibatag |
| Miért kell? | normális hibatag mellett követi a t-teszt a t-, az F-teszt az F-eloszlást |
| H0 / H1 | normális / nem normális |
| Eloszlás | Chi²(2) |
| Ha elvetjük | kis mintán megbízhatatlanok a p-értékek; nagy mintán (aszimptotikusan) rendben vannak |

**White-teszt**

|  |  |
| --- | --- |
| Mit vizsgál? | állandó-e a hibatag szóródása (homoszkedaszticitás) |
| Hogyan? | segédregresszió: e² ← x-ek, négyzeteik, keresztszorzataik |
| H0 / H1 | homoszkedaszticitás / heteroszkedaszticitás |
| Eloszlás | Chi²(a segédregresszió x-einek száma) |
| Ha elvetjük | koefficiensek jók, de nem hatásos és a SE torzított → rossz t, F, p |

```latex
White = n \cdot R^2_{\text{segéd}} \sim \chi^2(DF), \qquad DF = k + k + \frac{k(k-1)}{2}
```

**Heteroszkedaszticitás kezelése:** specifikáció javítása, GLS, vagy heteroszkedaszticitás-robusztus standard hiba. Robusztus SE-nél a **koefficiensek és az R² nem változnak**, csak a SE, t, p és az F. Homoszkedasztikus modellnél a sima SE a jobb; a robusztus SE és a GLS nagymintás eljárás. A mintaméret növelése nem segít.

=== B3: A GRETL-output olvasása
```
Model 1: OLS, using observations 1-642
Dependent variable: KinArMFt

             coefficient   std. error   t-ratio    p-value
  const      -3,78474      1,07476      -3,521     0,0005     ***
  Terulet     0,402617     0,0169658    23,73      1,02e-089  ***
  Szoba       1,04913      0,637116      1,647     0,1001
  Felszoba    0,274840     0,865595      0,3175    0,7510

Mean dependent var   34,51620   S.D. dependent var   23,90132
Sum squared resid    83417,76   S.E. of regression   11,43455
R-squared            0,772198   Adjusted R-squared   0,771127
F(3, 638)            720,8919   P-value(F)           2,0e-204
Log-likelihood      -2473,275   Akaike criterion     4954,549
Schwarz criterion    4972,408   Hannan-Quinn         4961,480
```

| Sor / oszlop | Mit jelent | Mire kell |
| --- | --- | --- |
| observations 1-642 | n = 642 | DF, F, White |
| Dependent variable | az y, mértékegysége (millió Ft) | predikció mértékegysége |
| coefficient | β̂ | predikció, értelmezés |
| std. error | se(β̂), a becslés bizonytalansága | t, konfidencia-intervallum |
| t-ratio | β̂ / se | relevancia |
| p-value, csillagok | H0: β = 0 p-értéke | döntés (1.3) |
| Mean dependent var | ȳ |  |
| S.D. dependent var | az y szórása | SST = (n − 1)·S.D.² |
| Sum squared resid | SSR | R², korrigált R² |
| S.E. of regression | √(SSR/(n − p)) |  |
| R-squared / Adjusted | magyarázó erő / szelekciós kritérium |  |
| F(3, 638), P-value(F) | ANOVA: F(k, n − p) | k = 3, n − p = 638 |
| Log-likelihood, AIC, SC, HQ | információs kritériumok (min) | modellválasztás |

**Amit ebből a vizsgán azonnal ki kell olvasnod:**

- Releváns változó: a Terület (\*\*\*, minden szinten). A Szoba (p = 0,1001) és a Félszoba (p = 0,751) egyik standard szinten sem.
- Értelmezés: ha az alapterület 1 m²-rel nő, ceteris paribus, a kínálati ár várhatóan 0,402617 millió Ft-tal (kb. 403 ezer Ft-tal) nő.
- Ez **nem végső modell**, mert van benne 10% feletti p-értékű változó; elsőként a Félszobát hagynánk el (legnagyobb p).
- ANOVA: P-value(F) ≈ 0 → a modellnek van magyarázó ereje.
- **Próba-ZH csapda:** „A modell magyarázó ereje 77,1127%” → hamis, mert az a korrigált R²; a magyarázó erő 77,2198%.

=== M1: Medián és kvantilis regresszió
**A probléma:** az OLS a hibák négyzetét minimálja, ezért egy kiugró (outlier) pont hatalmas négyzetes hibát ad, és magához húzza az egyenest.

**A megoldás – LAD (medián regresszió):** az abszolút eltérések összegét minimálja; ez is lineáris regresszió, csak a célfüggvénye más.

```latex
\text{OLS: } \min \sum (y_i - \hat{y}_i)^2 \qquad \text{LAD: } \min \sum \lvert y_i - \hat{y}_i \rvert
```

|  | OLS | Medián (LAD) |
| --- | --- | --- |
| Célfüggvény | eltérésnégyzet-összeg minimuma | abszolút eltérések összegének minimuma |
| Mire épül | a számtani átlag eltérésnégyzet-minimum tulajdonságára | a medián abszolút eltérés-minimum tulajdonságára |
| Mit becsül | y feltételes **várható értékét** | y feltételes **mediánját** |
| Koefficiens | ha x 1 egységgel nő, c.p., y várható értéke β-val változik | ha x 1 egységgel nő, c.p., y **mediánja** β-val változik |
| Outlierek | érzékeny | **robusztus** |

**Kvantilis regresszió:** bármely kvantilist becsülheti (0,1 = alsó decilis, 0,9 = felső decilis). A medián a 0,5-ös kvantilis, ezért a kvantilis regresszió a **centrális tendencia** becslésére is alkalmas, és az eloszlás széleire is (pl. szegénység, a legtöbbet költők). A koefficiens: ha c.p. x egy egységgel nő, az y adott kvantilise a koefficiensnek megfelelően változik.

**Próba-ZH csapda:** „A kvantilis regresszió nem alkalmas az Y – X feltétele melletti – centrális tendenciájának becslésére.” → **hamis** (ez volt a helytelen állítás).

=== I0: Endogenitás és TSLS – elmélet
**A probléma (endogenitás):** egy regresszor korrelál a hibataggal. Ilyenkor az OLS **minden** koefficiense torzított és inkonzisztens, nem csak az endogén változóé.

```latex
\text{exogenitás: } Cov(x, \varepsilon) = 0 \qquad \text{endogenitás: } Cov(x, \varepsilon) \neq 0
```

| Ok | Példa |
| --- | --- |
| mérési hiba | képzettség helyett az iskolai évek száma |
| kihagyott releváns változó, amely korrelál a bennmaradt x-szel | a kihagyott változó a hibatagba kerül |
| fordított kauzalitás | GDP ↔ intézmények; GDP-növekedés ↔ infláció |

**A megoldás: instrumentum (z).** Két feltétel kell, együtt teszik érvényessé:

```latex
\text{relevancia: } Cov(x, z) \neq 0 \qquad \text{exogenitás (kizárás): } Cov(z, \varepsilon) = 0
```

Az exogén regresszorok önmaguk instrumentumai. Az instrumentumok száma nem lehet kisebb a regresszorokénál: l ≥ k.

**A TSLS két lépése:**

1. Minden endogén regresszort OLS-sel magyarázunk az **összes** instrumentummal (az exogén x-ekkel is):

```latex
x = \gamma_0 + \gamma_1 z_1 + \dots + \gamma_l z_l + u \;\Rightarrow\; \hat{x}
```

2. Az eredeti modellt becsüljük OLS-sel, az endogén x helyén az x̂-tal. Az x̂ csak exogén változók kombinációja, ezért exogén.

```latex
y = \beta_0 + \beta_1 \hat{x} + \dots + \varepsilon
```

Ha a két lépést kézzel futtatjuk, a második lépés standard hibái rosszak, ezért a GRETL TSLS-rutinját használjuk.

| A TSLS tulajdonságai |  |
| --- | --- |
| Konzisztencia | exogenitásnál és endogenitásnál is konzisztens |
| Pontosság | nagyobb standard hibák, mint az OLS-nél (exogenitásnál az OLS a hatásosabb) |
| Mintaméret | nagymintás: kis mintán az eloszlása ismeretlen, torzított lehet |
| R² | az 1 − SSR/SST nem használható (negatív is lehet); a GRETL a corr(y, ŷ)²-et közli; az R²-re épülő F-teszt sem használható |
| Túl sok instrumentum | a TSLS az OLS-hez közelít, endogenitásnál torzított lesz |

**Döntés:** exogén regresszorok → OLS; endogenitás (nagy mintán) → TSLS.

**A TSLS-output (Acemoglu-replikáció):**

```
Model 2: TSLS, using observations 4-209 (n = 81)
Dependent variable: ln_GDPpc2019
Instrumented: RL_96
Instruments: const ln_Mortalitas ln_Nepsuruseg1500

             coefficient   std. error   t-ratio   p-value
  const      9,35937       0,110079     85,02     1,95e-079  ***
  RL_96      1,36312       0,168688      8,081    6,07e-012  ***

R-squared    0,550598
```

| Sor | Mit olvasol ki |
| --- | --- |
| Instrumented | az endogénnek kezelt regresszor (RL\_96) → Hausman DF = 1 |
| Instruments | l = 3 (a konstans is!); regresszorok: const, RL\_96 → k = 2 → Sargan DF = 1 |
| R-squared | corr(y, ŷ)², nem a szokásos R² |

=== P0: Panel: pooled OLS, FE, RE – elmélet
**A modell:** van egy időben állandó, nem megfigyelt egyedi hatás (ci, pl. egy ország kultúrája).

```latex
y_{it} = \beta_0 + \beta_1 x_{it} + \dots + c_i + \varepsilon_{it}
```

| Ha a ci… | akkor a pooled OLS… | megoldás |
| --- | --- | --- |
| korrelál az x-ekkel | torzított, inkonzisztens (kihagyott változó → endogenitás) | **FE** |
| nem korrelál | torzítatlan, konzisztens, de nem hatásos (a hibatag autokorrelált) | **RE** |

**FE (fix hatású):** a csoportátlagtól tisztít (a csoportátlagok 100%-át vonja ki), így a ci kiesik.

```latex
y_{it} - \bar{y}_i = \beta_1 (x_{it} - \bar{x}_i) + \dots + (\varepsilon_{it} - \bar{\varepsilon}_i)
```

- Az időben állandó, megfigyelt változók is kiesnek → hatásuk nem becsülhető.
- Csak a csoporton belüli szóródást használja.
- N egyedi konstanst becsül (az outputban a konstans technikai jellegű) → DF = n − (N + k).

**RE (véletlen hatású):** a ci a hibatagban marad, ezért a hibatag (ci + εit) autokorrelált. Specifikus GLS: a **kvázi-csoportátlagtól** tisztít.

```latex
y_{it} - \theta\,\bar{y}_i = \beta_0(1-\theta) + \beta_1 (x_{it} - \theta\,\bar{x}_i) + \dots \qquad \theta = 0 \Rightarrow \text{pooled OLS}, \quad \theta = 1 \Rightarrow \text{FE}
```

- Nagymintás: N > 100 kell (a keresztmetszeti dimenzió!).
- A CEL-panelen mean theta = 0,208 → az RE közelebb van az OLS-hez.

**Adatszerkezet:** halmozott idősorok = az egységek idősorai egymás után; halmozott keresztmetszetek = az évek keresztmetszetei egymás után.

**Döntési fa:**

| Lépés | Kérdés | Teszt | Elfogadás → | Elvetés → |
| --- | --- | --- | --- | --- |
| 1. | Van-e fix hatás? | F-teszt (FE) vagy Breusch–Pagan (RE) | pooled OLS | 2. lépés |
| 2. | Korrelál-e a fix hatás az x-szel? | Hausman | RE | FE |

A CEL-panel eredménye (n = 479, N = 97, k = 3): BP p = 0,062 (5%-on nincs, 10%-on van fix hatás); az FE F-tesztje p ≈ 0 (van fix hatás); Hausman p ≈ 0 → **FE**.

=== L9: Logit és probit – elmélet
**Mikor?** Ha az y bináris (0/1, dummy), pl. csőd = 1, működik = 0. A modell az esemény valószínűségét adja.

**Két szakasz:**

| Szakasz | Mi történik |
| --- | --- |
| 1. ökonometriai | a valószínűség becslése (logit/probit) |
| 2. döntéselméleti | besorolás a vágópont (C) alapján: ha P > C, az eseményt prediktáljuk; a vágópontot a veszteségfüggvény alapján választjuk (a legkisebb veszteség; a helyes besorolás vesztesége 0) |

**Klasszifikációs mátrix:** sorok = megfigyelt (Actual), oszlopok = prediktált; a főátlóban a helyes besorolások.

**Az indexfüggvény (y\*):** az esemény hajlama, nem megfigyelt (látens), bármilyen szám lehet, nem valószínűség, ezért OLS-sel nem becsülhető. A logit logisztikus, a probit standard normális eloszlást feltételez rá.

```latex
y^* = \beta_0 + \beta_1 x_1 + \dots + \beta_k x_k \qquad \text{logit: } P = \frac{e^{y^*}}{1+e^{y^*}}
```

**Becslés: maximum likelihood (ML)**, nem OLS (független, véletlen mintavétel mellett). A likelihood maximalizálása egyenértékű a −2lnL minimalizálásával.

```latex
L = \prod_{y_i=1} P_i \cdot \prod_{y_i=0} Q_i
```

| Modell | Likelihood | −2lnL |
| --- | --- | --- |
| szaturált | 1 | 0 |
| tárgyi | köztes | köztes |
| üres | a legkisebb | a legnagyobb |

**Értelmezés:** a koefficiensnek csak az **előjele** értelmezhető (pozitív → nő az y = 1 valószínűsége). A marginális hatás β·P·Q, pontfüggő. A logit és probit koefficiensei közvetlenül nem hasonlíthatók össze.

**Tesztek:**

| Teszt | Mire | Eloszlás |
| --- | --- | --- |
| z-teszt | egy változó relevanciája (H0: β = 0) | N(0,1) |
| LR-teszt | szűkebb vs. bővebb modell | Chi²(q) |
| függetlenségvizsgálat | LR az üres modellel szemben | Chi²(k) |
| McFadden R² | elmozdulás az üres modelltől a szaturált felé | – |

**Probit vs. logit:** a probit feltétele a normalitás. Ha a probit reziduumának normalitási tesztje elveti a H0-t, a **logit** a preferált. A probit P-je kézzel nem számolható.
