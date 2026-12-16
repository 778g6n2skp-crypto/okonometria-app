// A mesterkulcs kézzel írt fejezetei (a számolások a js/data/mk_calc.js-ből, a csapdák a statements.js-ből jönnek).
export const CH = {
intro: `
# Mesterkulcs – a teljes vizsga egy anyagban

Ez a lap úgy készült, hogy aki nulláról kezdi, 24 óra alatt átmenjen belőle a vizsgán. Minden állítás a tanár úr 2026/27-es anyagából jön (PPT-jegyzetek, szemináriumok, képletgyűjtemény, próba-ZH és megoldókulcs). Ahol saját javaslat vagy következtetés áll, az jelölve van. A számolások levezetése szó szerint ugyanaz, mint az appban a feladatok alatt.

## 0. A vizsga és a terv

| Rész | Pont | Feladatok |
|---|---|---|
| Elmélet | 40 | 4 normál FV (a HELYTELEN állítást kell megtalálni, 3 p) + 7 komplex FV (4 p) |
| OLS-esettanulmány | 20 | 2 komplex FV (4 p) + 2 számolás (6 p) |
| TSLS-esettanulmány | 13 | szöveges (6 p) + normál FV, a HELYES kell (3 p) + komplex FV (4 p) |
| FE/RE-esettanulmány | 13 | szöveges (6 p) + normál FV, a HELYES kell (3 p) + komplex FV (4 p) |
| Logit/probit-esettanulmány | 14 | 2 komplex FV (4 p) + 1 számolás (6 p) |

50 perc, 100 pont. Értékelés: 50–54 elégséges, 55–69 közepes, 70–84 jó, 85-től jeles. Az esettanulmányok minden oldalának tetején ott van az eset szövege és a GRETL-output; a képletgyűjtemény elérhető.

**Komplex FV:** két állítás, a válasz: a) mindegyik igaz, b) csak az 1. igaz, c) csak a 2. igaz, d) egyik sem igaz. Mindkét állítást külön bíráld el, csak utána válassz.

**Normál FV:** négy állítás. Az elméleti blokkban az egyetlen HELYTELEN kell, az esettanulmányoknál az egyetlen HELYES. Mindig olvasd el, melyiket kérik.

**A 24 órás terv (saját javaslat):**
1. **(1,5 óra)** 1. fejezet: az alapok. Ha ez megvan, a többi csak alkalmazás.
2. **(3 óra)** 2–4. fejezet: OLS, a GRETL-output és az összes OLS-számolás. Minden számolást egyszer számold végig papíron.
3. **(1 óra)** 5. fejezet: medián regresszió.
4. **(2 óra)** 6–7. fejezet: TSLS és panel. A szöveges mintaválaszokat írd le saját kézzel egyszer.
5. **(1,5 óra)** 8. fejezet: logit.
6. **(maradék)** Az appban: Állítás-pörgető (Mind), majd Számolás vizsgaformátumban, végül egy teljes 50 perces vizsga. A rontott feladatoknál olvasd el újra a hozzá tartozó fejezetet.
`,

alap: `
## 1. Az alapok: ebből következik minden

### 1.1 Szavak és jelek

| Fogalom | Jelentés |
|---|---|
| y, x | eredményváltozó (amit magyarázunk), magyarázó változó = regresszor |
| β, β̂ | valódi (sokasági) paraméter; becsült paraméter (a kalap = „a mintából becsült”) |
| ε, e | hibatag (elméleti, nem figyelhető meg); reziduum e = y − ŷ (a mintából kiszámolható) |
| n, k, p | megfigyelések száma; magyarázó változók száma; paraméterek száma p = k + 1 (a konstans is paraméter!) |
| DF | szabadsági fok = n − p |
| q | a H0 megkötéseinek száma = az egyenlőségjelek száma |
| N, T | panel: egységek (pl. országok) száma, időszakok száma |
| ceteris paribus | minden más változatlan |
| üres modell | csak konstans; OLS-nél mindenkire az átlagot jósolja; R² = 0 |
| szaturált (perfekt) modell | annyi paraméter, ahány megfigyelés; hiba nélkül illeszkedik, mintán kívül használhatatlan |
| e-jelölés | 1,02e-089 = 1,02·10⁻⁸⁹ ≈ 0; 3,02803e-06 = 0,00000302803 |

### 1.2 A becslés három tulajdonsága

A β̂ **valószínűségi változó**: mintáról mintára más. A szórása a **standard hiba**.

| Tulajdonság | Jelentés |
|---|---|
| torzítatlan | E(β̂) = β: átlagosan eltalálja a valódi értéket |
| hatásos | a legkisebb variancia: a legpontosabb |
| konzisztens | n → ∞ esetén β̂ → β: nagy mintán a valódihoz tart (nagymintás tulajdonság) |

**A kurzus nagy dilemmája:** a konzisztens, de pontatlan módszer (TSLS, FE) kontra a pontos, de csak bizonyos feltételek mellett konzisztens módszer (OLS, RE). A tesztek (Hausman) ezt döntik el.

### 1.3 Hogyan működik minden teszt (5 lépés)

1. **H0:** megkötés (pl. β = 0). **H1:** a H0 tagadása; több megkötésnél: **legalább egy** nem igaz.
2. **Tesztstatisztika** a mintából.
3. **Eloszlás**, ha a H0 igaz (t, F, Chi², N(0,1)).
4. **p-érték:** annak valószínűsége, hogy a H0 igaz volta esetén a tesztstatisztika a kalkuláltnál extrémebb értéket vesz fel. (NEM annak valószínűsége, hogy a H0 igaz.)
5. **Döntés:** **p < α → a H0-t elvetjük; p ≥ α → elfogadjuk.** Standard szintek: 1%, 5%, 10%.

**Miért vetjük el kis p-nél?** Ha a H0 igaz volna, a mi mintánk nagyon valószínűtlen lenne. Inkább a H0-t nem hisszük el. Hasonlat: a bíróságon a H0 az „ártatlan”; csak erős bizonyítékra (kis p) ítélünk el.

| p-érték | Döntés szövege | Csillag |
|---|---|---|
| p < 0,01 | minden standard szinten elvetjük | \\*\\*\\* |
| 0,01 ≤ p < 0,05 | 5%-on és 10%-on elvetjük, 1%-on elfogadjuk | \\*\\* |
| 0,05 ≤ p < 0,10 | csak 10%-on vetjük el | \\* |
| p ≥ 0,10 | minden standard szinten elfogadjuk | nincs |

Nagy mintán a szigorúbb (alacsonyabb) szint ajánlott.

### 1.4 A H0 logikája: a kulcs a hipotézisekhez

**A H0 mindig az egyszerűbb, szűkebb, „minden rendben” állapot. Elvetéskor a H1 oldalát választjuk.**

| Teszt | H0 (elfogadáskor ezt választod) | H1 (elvetéskor ezt választod) | Eloszlás |
|---|---|---|---|
| t-teszt (OLS) | β = 0, a változó irreleváns | releváns | t(n − p) |
| z-teszt (logit, RE) | β = 0 | releváns | N(0,1) |
| F-teszt (nested) | szűkebb modell | bővebb modell | F(q, n − pH1) |
| ANOVA-F | üres modell (minden meredekség 0) | legalább egy változó releváns | F(k, n − p) |
| LR (logit) | szűkebb / üres modell | bővebb modell | Chi²(q) |
| RESET | a lineáris forma jó | nem jó | F(2, n − p − 2) |
| White | homoszkedaszticitás | heteroszkedaszticitás | Chi²(segéd x-ek száma) |
| Doornik–Hansen | normális hibatag | nem normális | Chi²(2) |
| Hausman (IV) | OLS és TSLS is konzisztens → OLS | csak a TSLS → TSLS | Chi²(J) |
| Sargan | instrumentumok exogének → TSLS konzisztens | érvénytelen instrumentum | Chi²(l − k) |
| F fix hatásokra | közös konstans → pooled OLS | van fix hatás → FE | F(N − 1, n − (N + k)) |
| Breusch–Pagan | σc² = 0 → pooled OLS | van fix hatás → RE vagy FE | Chi²(1) |
| Hausman (panel) | RE és FE is konzisztens → RE | csak az FE → FE | Chi²(J) |

### 1.5 Az OLS 7 feltétele és a négy súlyossági szint

Ha a 7 feltétel teljesül, az OLS a leghatásosabb torzítatlan becslés. Minden további téma arról szól, mi történik, ha egy sérül.

| Feltétel | Ha sérül | Szint | Teszt | Kezelés |
|---|---|---|---|---|
| 1. linearitás a paraméterekben | torzított, inkonzisztens | A | RESET | más függvényforma |
| 2. nincs egzakt kollinearitás | nem becsülhető | D | – (a GRETL kihagy egy változót) | változó elhagyása |
| 3. homoszkedaszticitás | koefficiensek jók; nem hatásos; SE torzított → rossz t, F, p | B | White | robusztus SE, GLS, specifikáció |
| 4. nincs auto-/keresztkorreláció | mint a 3. | B | – | GLS (panelnél RE) |
| 5. normális hibatag | kis mintán a p-értékek megbízhatatlanok; nagy mintán rendben | C | Doornik–Hansen | nagy minta |
| 6. exogenitás Cov(x, ε) = 0 | MINDEN koefficiens torzított, inkonzisztens | A | Hausman, Sargan | TSLS |
| 7. nincs nem megfigyelt fix hatás | ha korrelál az x-szel: A szint; ha nem: B szint | A/B | F-teszt, BP, Hausman | FE / RE |
| (+) outlierek | az OLS-t magukhoz húzzák | – | – | medián (LAD) |
| (+) 0/1 eredményváltozó | az OLS nem alkalmas | – | – | logit / probit |

**A szintek:** A = a koefficiensek rosszak; B = a koefficiensek jók, a pontosság és a tesztek nem; C = csak kis mintán bizonytalanok a tesztek; D = nem is becsülhető. Vizsgapélda: „Heteroszkedaszticitás esetén a koefficiensek torzítottak.” → 3. feltétel → B szint → **hamis**.
`,

ols: `
## 2. OLS, modellszelekció, diagnosztika – a lényeg

**OLS:** azt a β̂-t választja, amely minimalizálja a hibanégyzet-összeget (SSR = Σe²). Adott mintán ennél kisebb SSR-t semmi nem ad. A modell lineáris a paraméterekben, ezért a koefficiens a **marginális hatás**, és ez állandó.

**Értelmezések, szó szerint:**
- **β̂j:** ha xj 1 egységgel nő, ceteris paribus, az y várhatóan β̂j egységgel változik.
- **Konstans:** az y várható értéke, ha minden x = 0.
- **R²:** a modell az y szóródásának ennyi %-át magyarázza (magyarázó erő); az üres modelltől ennyi %-ot mozdultunk a perfekt felé. Bővítéskor nem csökken. Konstans nélkül negatív vagy 1 fölötti is lehet. Modellszelekcióra nem alkalmas.
- **Korrigált R²:** szelekciós kritérium (bünteti a paraméterszámot), bővítéskor csökkenhet. NEM magyarázó erő.

**Modellszelekció:**
- **t-teszt:** egy változóról dönt. **F-teszt:** egymásba ágyazott modellek között. **ANOVA:** a modell az üres modellel szemben.
- **Heurisztikus kritériumok:** korrigált R² → **max**; Akaike (AIC), Hannan–Quinn (HQ), Schwarz (SC) → **min**. Nem egymásba ágyazott modellekre is jók, nem kell hozzájuk eloszlásfeltevés, de **az eredményváltozó ugyanaz kell legyen**.
- **Takarékosság:** a lehető legjobb illeszkedés a lehető legkevesebb paraméterrel. A végső modellben nem lehet 10% feletti p-értékű változó; először a legnagyobb p-jű változót hagyjuk el.

**Diagnosztika:**
- **RESET:** ŷ² és ŷ³ a segédregresszióban; H0: lineáris forma jó; elvetéskor nem mondja meg, mi a jó forma.
- **Doornik–Hansen** (és Jarque–Bera, Shapiro–Wilk, Lilliefors): H0: normális hibatag; Chi²(2).
- **White:** e² ~ x, x², keresztszorzatok; White = n·R²; H0: homoszkedaszticitás.
- **Robusztus SE:** a koefficiensek és az R² **nem változnak**; a SE, t, p, F igen. Homoszkedasztikus modellnél a sima SE a jobb. A robusztus SE és a GLS nagymintás eljárás. A mintaméret növelése a heteroszkedaszticitást nem kezeli.
`,

output: `
## 3. Az OLS GRETL-output soronként

\`\`\`
Model 1: OLS, using observations 1-642          <- n = 642
Dependent variable: KinArMFt                    <- y (millió Ft) → ez a mértékegység

             coefficient   std. error   t-ratio    p-value
  const      -3,78474      1,07476      -3,521     0,0005     ***
  Terulet     0,402617     0,0169658    23,73      1,02e-089  ***
  Szoba       1,04913      0,637116     NA         0,1001
  Felszoba    0,274840     0,865595      0,3175    0,7510
                 β̂            se(β̂)      t = β̂/se    p (H0: β = 0)

Mean dependent var   34,51620   S.D. dependent var   23,90132   <- ȳ; az y szórása (→ SST)
Sum squared resid    83417,76   S.E. of regression   11,43455   <- SSR; √(SSR/(n−p))
R-squared            0,772198   Adjusted R-squared   0,771127   <- magyarázó erő; szelekciós kritérium
F(3, 638)            NA         P-value(F)           2,0e-204   <- ANOVA: F(k, n−p), k = 3, n − p = 638
Log-likelihood      -2473,275   Akaike criterion     4954,549   <- AIC: min
Schwarz criterion    4972,408   Hannan-Quinn         4961,480   <- SC, HQ: min
\`\`\`

**Amit egy pillantással ki kell olvasnod:**
- **Releváns változók:** a Terület (\\*\\*\\*); a Szoba (p = 0,1001) és a Félszoba (p = 0,751) egyik standard szinten sem.
- **Értelmezés:** ha az alapterület 1 m²-rel nő, c.p., a kínálati ár várhatóan 0,402617 millió Ft-tal (kb. 403 ezer Ft-tal) nő.
- **Ez nem végső modell**, mert van benne 10% feletti p-értékű változó; elsőként a Félszobát hagynánk el (legnagyobb p).
- **ANOVA:** p ≈ 0 → legalább egy változó releváns, van magyarázó erő.
- **Próba-ZH csapda:** „A modell magyarázó ereje 77,1127%” → **hamis**, mert az a korrigált R²; a magyarázó erő 77,2198%.
`,

lad: `
## 5. Medián és kvantilis regresszió

- **Miért kell?** Az OLS a hibák négyzetét minimálja, ezért a kiugró (outlier) pontok magukhoz húzzák.
- **LAD (medián regresszió):** az abszolút eltérések összegét minimálja: min Σ|yi − ŷi|. Ez is lineáris regresszió, csak a célfüggvénye más.
- **Mit becsül:** az y **feltételes mediánját** (az OLS a feltételes várható értékét). Az OLS az átlag eltérésnégyzet-minimum tulajdonságára, a LAD a medián abszolút eltérés-minimum tulajdonságára épül.
- **Koefficiens:** ha x 1 egységgel nő, c.p., az y **mediánja** β-val változik.
- **Robusztus** az outlierekre.
- **Kvantilis regresszió:** bármely kvantilist becsülheti (0,1 = alsó decilis, 0,9 = felső decilis). A medián a 0,5-ös kvantilis, ezért a **centrális tendencia** becslésére is alkalmas, és az eloszlás széleire is (pl. szegénység, a legtöbbet költők).
`,

tsls: `
## 6. Endogenitás és TSLS

**A történet:** ha egy regresszor korrelál a hibataggal (**endogén**), az OLS **minden** koefficiense torzított és inkonzisztens. Okok: mérési hiba, kihagyott releváns változó, amely korrelál a modellben maradt x-szel, fordított kauzalitás (GDP ↔ intézmények).

**A megoldás: instrumentum (z).** Két feltétel:
1. **Relevancia:** korrelál az instrumentált regresszorral, Cov(x, z) ≠ 0.
2. **Exogenitás (kizárási feltétel):** nem korrelál a hibataggal, Cov(z, ε) = 0, vagyis csak az x-en keresztül hat y-ra.

Az exogén regresszorok önmaguk instrumentumai. Az instrumentumok száma nem lehet kisebb a regresszorokénál (l ≥ k).

**A TSLS két lépése:**
1. Minden endogén regresszort OLS-sel magyarázunk az **összes** instrumentummal (az exogén x-ekkel is) → x̂.
2. Az eredeti modellt becsüljük OLS-sel, az endogén x helyén az x̂-tal. Az x̂ csak exogén változók kombinációja, ezért exogén.

Ha a két lépést kézzel csinálod, a második lépés standard hibái rosszak, ezért a GRETL TSLS-rutinját használjuk.

**A TSLS tulajdonságai:**
- Nagymintás: kis mintán az eloszlása ismeretlen, torzított lehet.
- Konzisztens exogenitásnál és endogenitásnál is, de kevésbé pontos (nagyobb SE), mint az OLS.
- Az R² (1 − SSR/SST) nem használható, negatív is lehet. A GRETL a corr(y, ŷ)²-et írja ki. Az R²-re épülő F-teszt sem használható.
- Túl sok instrumentum (proliferation) → a TSLS az OLS-hez közelít, és endogenitásnál torzított lesz.
- Gyenge instrumentum → nagy SE, és az exogenitás kis sérülése is nagy inkonzisztenciát okoz.

**Döntés:** exogenitás → OLS (hatásosabb); endogenitás (nagy mintán) → TSLS.

**A TSLS-output (Acemoglu-replikáció):**
\`\`\`
Model 2: TSLS, using observations 4-209 (n = 81)
Dependent variable: ln_GDPpc2019
Instrumented: RL_96                                       <- az endogén regresszor
Instruments: const ln_Mortalitas ln_Nepsuruseg1500        <- l = 3 (a konstans is!)
             coefficient   std. error   t-ratio   p-value
  const      9,35937       0,110079     85,02     1,95e-079  ***
  RL_96      1,36312       0,168688      8,081    6,07e-012  ***
R-squared    0,550598                                     <- corr(y, ŷ)², nem a szokásos R²
\`\`\`
Regresszorok: const és RL_96 → k = 2; Sargan DF = l − k = 3 − 2 = 1; Hausman DF = 1 (egy endogén).
`,

panel: `
## 7. Paneladatok: pooled OLS, FE, RE

**A probléma:** van egy időben állandó, nem megfigyelt egyedi hatás (ci, pl. egy ország kultúrája).
- Ha **korrelál** az x-ekkel → a pooled OLS torzított, inkonzisztens → **FE**.
- Ha **nem korrelál** → a pooled OLS torzítatlan, konzisztens, de nem hatásos (a hibatag autokorrelált) → **RE**.

**FE (fix hatású):** a csoportátlagtól tisztít (a csoportátlagok **100%-át** vonja ki), így az időben állandó hatások kiesnek. Ezért az időben állandó, megfigyelt változók hatása sem becsülhető. Csak a csoporton belüli szóródást használja. N egyedi konstanst becsül → **DF = n − (N + k)**. Az outputban a konstans technikai jellegű.

**RE (véletlen hatású):** a ci a hibatagban marad, ezért a kompozit hiba (ci + εit) autokorrelált. Specifikus GLS: a **kvázi-csoportátlagtól** tisztít (y − θ·ȳi). **θ = 0 → pooled OLS; θ = 1 → FE.** Nagymintás: N > 100 kell.

**Halmozott idősorok:** az egységek idősorai egymás után; **halmozott keresztmetszetek:** az évek keresztmetszetei egymás után. A nagy minta panelnél a keresztmetszeti dimenzióra vonatkozik: N > 100.

**Döntési fa:**
1. Van-e fix hatás? FE-ben: F-teszt (differing group intercepts); RE-ben: Breusch–Pagan. Elfogadás → **pooled OLS**.
2. Ha van: korrelál-e az x-szel? **Hausman:** elfogadás → **RE**, elvetés → **FE**.

**A CEL-panel eredménye (n = 479, N = 97, k = 3):** BP p = 0,062 (5%-on nincs fix hatás, 10%-on van); az FE F-tesztje p ≈ 0 (van fix hatás); Hausman p ≈ 0 → **FE**. mean theta = 0,208 → az RE közelebb van az OLS-hez.
`,

logit: `
## 8. Logit és probit

**Mikor?** Ha az y 0/1 (bináris, dummy), pl. csőd = 1, működik = 0. A modell az esemény valószínűségét adja.

**Két szakasz:** 1) **ökonometriai:** a valószínűség becslése; 2) **döntéselméleti:** besorolás a **vágópont** (C) alapján: ha P > C, az esemény bekövetkeztét prediktáljuk. A vágópontot a **veszteségfüggvény** alapján választjuk (a legkisebb veszteség; a helyes besorolás vesztesége 0). **Klasszifikációs mátrix:** sorok = megfigyelt (Actual), oszlopok = prediktált; a főátlóban a helyes besorolások.

**Az indexfüggvény (y*):** az esemény **hajlama**, nem megfigyelt (látens), bármilyen szám lehet; nem valószínűség, ezért OLS-sel nem becsülhető. A logit **logisztikus**, a probit **standard normális** eloszlást feltételez rá.

**Becslés: maximum likelihood (ML)** (nem OLS!), független, véletlen mintavétel mellett. A likelihood maximalizálása = a −2lnL minimalizálása. Szaturált modell: L = 1, −2lnL = 0; az üres modell −2lnL-je a legnagyobb.

**Koefficiens:** csak az **előjele** értelmezhető (pozitív → nő az y = 1 valószínűsége). A **marginális hatás** β·P·Q, pontfüggő. A logit és probit koefficiensei közvetlenül nem hasonlíthatók össze.

**Tesztek:** egy változó: **z-teszt** ~ N(0,1); modellek között: **LR** ~ Chi²(q); függetlenségvizsgálat: LR az üres modellel szemben, Chi²(k). **McFadden R²:** elmozdulás az üres modelltől a szaturált felé.

**Probit vs. logit:** a probit feltétele a normalitás. Ha a probit reziduumának normalitási tesztje elveti a H0-t, a **logit** a preferált. A probit P-je kézzel nem számolható.

**A logit-output soronként:**
\`\`\`
Model 1: Logit, using observations 1-1969        <- n = 1969
Dependent variable: csod
             coefficient    std. error     z         p-value
  const      -2,38194       0,114191      -20,86     1,26e-096  ***
  narbevEFt   3,02803e-06   1,17527e-06     2,576    0,0100     ***   <- + → nő a csőd valószínűsége
  sajtoke    -4,59627e-05   7,56391e-06    -6,077    1,23e-09   ***   <- − → csökken
  ...
Mean dependent var   0,054342     <- az y = 1 aránya: 107 csőd / 1969
McFadden R-squared   0,130322     <- elmozdulás az üres → szaturált irányba
Log-likelihood      -361,4998     <- −2lnL_tárgyi = 722,9996
Likelihood ratio test: Chi-square(4) = 108,342 [0,0000]   <- függetlenségvizsgálat: H0 = üres modell
\`\`\`
`,
};
CH.puska = `
## 10. Képletgyűjtemény (a hivatalos, magyarázattal)

| Képlet | Mire való | Jelölések |
|---|---|---|
| SST = Σ(yi − ȳ)² | teljes szóródás (az üres modell hibája) | SST = (n − 1)·(S.D. dependent var)² |
| SSE = Σ(ŷi − ȳ)² | magyarázott szóródás | SSE = SST − SSR |
| SSR = Σ(yi − ŷi)² | hiba-négyzetösszeg (Sum squared resid) | |
| R² = SSE/SST = 1 − SSR/SST | magyarázó erő | |
| korr. R² = 1 − [SSR/(n − p)] / [SST/(n − 1)] | szelekciós kritérium (max) | p = k + 1 |
| t = β̂j / se(β̂j) ~ t(n − p) | egy változó relevanciája (OLS) | H0: βj = 0 |
| CI95 = β̂j ± c0,975·se(β̂j) | konfidencia-intervallum | c0,975 ≈ 1,96 |
| F = [(R²H1 − R²H0)/q] / [(1 − R²H1)/(n − pH1)] ~ F(q, n − pH1) | szűkebb (H0) vs. bővebb (H1) modell | q = egyenlőségjelek száma |
| F_ANOVA = (R²/k) / [(1 − R²)/(n − p)] ~ F(k, n − p) | a modell vs. üres modell | |
| White = n·R²segéd ~ Chi²(DF) | heteroszkedaszticitás | DF = a segédregresszió x-einek száma |
| Σ∣yi − ŷi∣ → min | medián (LAD) regresszió célfüggvénye | |
| P = e^y* / (1 + e^y*), y* = β0 + β1x1 + … | logit: Pr(y = 1 ∣ x) | Q = 1 − P |
| L = Π P(yi = 1) · Π P(yi = 0) | bináris minta likelihoodja | |
| −2lnL_üres = −2(f1·lnP + f0·lnQ) | az üres modell −2lnL-je | f1, f0: az 1-esek és 0-k száma |
| dP/dxj = βj·P·Q | logit marginális hatás (pontfüggő) | |
| McFadden R² = [(−2lnL_üres) − (−2lnL_tárgyi)] / (−2lnL_üres) | logit „R²” | |
| z = β̂j / se(β̂j) ~ N(0,1) | egy változó relevanciája (logit, RE) | |
| LR = (−2lnL_H0) − (−2lnL_H1) ~ Chi²(q) | logit: szűkebb vs. bővebb | |

**Nincs a képletgyűjteményben, fejből kell:** DF = n − p; FE: DF = n − (N + k), fix hatások F-tesztje q = N − 1, LSDV ANOVA q = (N − 1) + k; RESET F(2, n − p − 2); White DF = k + k + k(k − 1)/2 (dummy négyzete nélkül); Sargan DF = l − k; Hausman DF = J; DH Chi²(2); reziduum e = y − ŷ (e > 0 → alulbecsül); kritikus értékek nagy DF-nél: 1,65 / 1,96 / 2,58 (10% / 5% / 1%).
`;
