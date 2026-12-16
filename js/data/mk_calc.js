// MESTERKULCS – a számolások lépésenkénti levezetése.
// Egyetlen forrás: ugyanez a szöveg jelenik meg a doksi „Mesterkulcs” lapján és az app minden számolós feladata alatt.
// Egyszerű markdown: ### cím, **félkövér**, - lista, 1. lista, | táblázat |, ``` kódblokk (GRETL-output).
export const MK_CALC = [
{ id: 'S0', title: 'Számolási alapszabályok (minden feladatra)', md: `
- **3 tizedesjegy, kerekítés nélkül („levágás”).** A 3. tizedes utáni jegyeket egyszerűen elhagyod: 9,3429 → 9,342; −0,29856 → −0,298 (negatív számnál is csak elhagysz, nem kerekítesz).
- **A bemenő számok:** a próba-ZH megoldókulcsa a koefficienseket és az R²-et is 3 tizedesre vágva helyettesíti be (−3,784 + 0,402·30 + 1,049·1 = 9,325; az R² 0,772). Ezt kövesd. **Saját javaslat (nem a jegyzetből):** ha egy szám 0,0… kezdetű, és a levágás elvinné az értékes jegyeit (std. error = 0,0169658, logit-koefficiens 3,02803e-06), a pontos értékkel számolj, és csak a végeredményt vágd le.
- **Írd le a behelyettesítést.** A vizsgán részpont is jár (a pontlistában 1–5 pontos számolások is vannak): ha a végeredmény elcsúszik, a felírt képlet és behelyettesítés pontot ér.
- **Mértékegység:** ha a feladat kéri („Jelölje a mértékegységet”), az az eredményváltozó mértékegysége (pl. millió Ft).
- **Időkeret:** számolásonként kb. 4–5 perc. Először a képletet írd fel betűkkel, aztán keresd ki a számokat az outputból.
` },
{ id: 'S1', title: 'Predikció (becsült érték) mértékegységgel', md: `
**Hogyan kérdezik:** „Számolja ki a becsült kínálati árat a Modell 1 alapján egy olyan lakásra, amely a következő jellemzőkkel bír: … (Jelölje a prediktált érték mértékegységét is!)”

**Képlet:** ŷ = β̂0 + β̂1·x1 + β̂2·x2 + … + β̂k·xk

**Miért ez a képlet?** A becsült modell egy „recept”: a konstansból indulsz (ennyi lenne a várható y, ha minden x = 0), és minden magyarázó változó a saját koefficiensével megszorozva hozzáad vagy elvesz. A koefficiens azt mondja meg, hogy egy egységnyi x mennyi y-t ér, ceteris paribus.

**Példa (próba-ZH, megoldókulcs):** Terület = 30 m², Szoba = 1, Félszoba = 0.

\`\`\`
             coefficient   std. error   t-ratio    p-value
  const      -3,78474      1,07476      -3,521     0,0005     ***
  Terulet     0,402617     0,0169658    23,73      1,02e-089  ***
  Szoba       1,04913      0,637116     NA         0,1001
  Felszoba    0,274840     0,865595      0,3175    0,7510
Dependent variable: KinArMFt  (millió Ft)
\`\`\`

1. **Kiolvasod a koefficienseket** (az első számoszlop), és levágod 3 tizedesre: −3,784; 0,402; 1,049; 0,274.
2. **Behelyettesítesz:** ŷ = −3,784 + 0,402·30 + 1,049·1 + 0,274·0.
3. **Kiszámolod:** 0,402·30 = 12,06; −3,784 + 12,06 + 1,049 + 0 = **9,325**.
4. **Mértékegység:** az eredményváltozóé, KinArMFt = millió Ft → **9,325 millió Ft**.

**Mire figyelj:**
- Minden változó benne van a predikcióban, a nem szignifikánsak is (a Félszoba is, csak itt az értéke 0). A predikció a modellből jön, nem a szignifikanciából.
- Dummy változó (0/1): ha a jellemző igaz (pl. Buda), 1-et írsz be, egyébként 0-t.
- Ha a változó logaritmált (l_…), a logaritmusát kell behelyettesíteni. Ha az eredményváltozó logaritmált, a predikció is logaritmusban van.
` },
{ id: 'S2', title: 'Reziduum; alul- vagy felülbecslés', md: `
**Hogyan kérdezik:** „A tényleges ár … millió Ft. Mennyi a reziduum? Alul- vagy felülbecsüli a modell?”

**Képlet:** e = y − ŷ (tényleges mínusz becsült)

**Miért ez a sorrend?** A reziduum azt méri, mennyit tévedett a modell a tényleges értékhez képest. Mindig a valóságból vonod ki a becslést, így az előjel azonnal megmondja az irányt.

**Példa:** a fenti lakás tényleges ára 12,5 millió Ft, a predikció 9,325.

1. e = 12,5 − 9,325 = **3,175** millió Ft.
2. **Előjel → irány:** e > 0 azt jelenti, hogy y > ŷ, vagyis a valóság nagyobb, mint amit a modell mondott → a modell **alulbecsül**.

| Reziduum | Jelentés | A modell… |
|---|---|---|
| e > 0 | y > ŷ (a modell kevesebbet mondott) | alulbecsül |
| e < 0 | y < ŷ (a modell többet mondott) | felülbecsül |
| e = 0 | pontos | – |

**Mire figyelj:** ne fordítsd meg a kivonást (ŷ − y). Ha mégis megfordítanád, az előjel is fordítva jönne ki, és rossz irányt mondanál.
` },
{ id: 'S3', title: 'Kitakart t-érték (t-ratio = NA) és döntés', md: `
**Hogyan kérdezik:** „Számolja ki a Szoba változó kitakart t-értékét!” (néha: „…és döntsön a H0-ról”)

**Képlet (képletgyűjtemény):** t = β̂j / se(β̂j) ~ t(DF), ahol DF = n − p

**Miért?** A t-érték azt méri, hány „standard hibányira” van a becsült koefficiens a 0-tól. A H0 szerint a változó irreleváns (βj = 0). Ha a becslés sok standard hibányira van a 0-tól, nehéz elhinni, hogy a valódi érték 0.

**Példa (a fenti output, Szoba sor):**
1. **Koefficiens és standard hiba** (1. és 2. számoszlop): 1,04913 és 0,637116.
2. t = 1,04913 / 0,637116 = 1,6466… → **1,646** (levágott bemenetekkel 1,049/0,637 = 1,6467 → szintén 1,646).
3. **Szabadsági fok:** DF = n − p = 642 − 4 = **638**. A p a paraméterek száma: 3 magyarázó változó + a konstans = 4. A leggyakoribb hiba, hogy a konstans kimarad (639).
4. **Döntés a p-értékből** (az output utolsó oszlopa, p = 0,1001):

| p-érték | 10% | 5% | 1% | Csillag | Szöveg |
|---|---|---|---|---|---|
| p < 0,01 | elvet | elvet | elvet | \\*\\*\\* | minden standard szinten elvetjük, a változó releváns |
| 0,01 ≤ p < 0,05 | elvet | elvet | elfogad | \\*\\* | 5%-on és 10%-on elvetjük, 1%-on elfogadjuk |
| 0,05 ≤ p < 0,10 | elvet | elfogad | elfogad | \\* | csak 10%-on vetjük el |
| p ≥ 0,10 | elfogad | elfogad | elfogad | nincs | minden standard szinten elfogadjuk, a változó irreleváns |

A Szoba p-értéke 0,1001, ez hajszállal 0,10 felett van, ezért **minden standard szinten elfogadjuk a H0-t** (11%-on már releváns lenne).

**Fejszámolós ellenőrzés:** nagy DF-nél a kritikus értékek ≈ 1,65 (10%), 1,96 (5%), 2,58 (1%). |t| = 1,646 < 1,65 → 10%-on sem szignifikáns. Ez egyezik a p-értékből hozott döntéssel.

**Mire figyelj:**
- Az előjel nem számít a döntésnél, csak |t|. Negatív t = negatív irányú hatás.
- A p-értéket alakítsd át százalékra, ha bizonytalan vagy: 0,1977 = 19,77% → minden határ fölött van → elfogadás.
` },
{ id: 'S4', title: 'Kitakart standard hiba (std. error = NA)', md: `
**Képlet:** a t = β̂ / se képletből visszafelé: **se = β̂ / t**

**Példa:** ha a Szoba sorában a std. error lenne kitakarva, a t-ratio pedig 1,647: se = 1,04913 / 1,647 = 0,63699… → **0,636**.

**Miért kevésbé pontos, mint a GRETL 0,637116-ja?** Mert a t-ratio az outputban csak 4 értékes jegyre van kiírva, ezért egy kicsit eltérhet. A vizsgán az outputban látható számokkal számolj.
` },
{ id: 'S5', title: '95%-os konfidencia-intervallum + értelmezés', md: `
**Hogyan kérdezik:** „Kalkulálja a Terulet koefficiensének a 95%-os konfidenciaintervallumát (4 pont), és értelmezze azt 1–2 mondatban (2 pont)! Ismert, hogy a c(0,975) kritikus érték 1,96.”

**Képlet (képletgyűjtemény):** CI95 = β̂j ± c0,975·se(β̂j) = [βjL ; βjU]

**Miért?** A β̂ egyetlen mintából becsült szám, egy másik mintából más jönne ki. Az intervallum azt a tartományt adja meg, ahol a valódi (sokasági) β 95%-os bizonyossággal van. A „sugár” a bizonytalanság: c·se. Minél nagyobb a standard hiba, annál szélesebb az intervallum. A c = 1,96 a standard normális (nagy DF-nél a t-eloszlás) 97,5%-os pontja: a két szélen 2,5–2,5% marad ki.

**Példa (Terulet: β̂ = 0,402617; se = 0,0169658):**
1. **A sugár:** 1,96·0,0169658 = 0,033252…
2. **Alsó határ:** 0,402617 − 0,033252 = 0,369364 → **0,369**
3. **Felső határ:** 0,402617 + 0,033252 = 0,435869 → **0,435**
4. Levágott bemenetekkel (0,402 ± 1,96·0,016) [0,370 ; 0,433] jönne ki. A 0,0169658-at a levágás erősen torzítaná, ezért itt a pontos értéket használd (lásd az alapszabályokat).

**Értelmezés (a 2 pontért, a jegyzet megfogalmazásával):**
> A Terulet valódi (sokasági) koefficiense 95%-os bizonyossággal 0,369 és 0,435 közé esik: ha az alapterület 1 m²-rel nő, ceteris paribus, a lakás várható kínálati ára 95%-os bizonyossággal legalább 0,369, legfeljebb 0,435 millió Ft-tal nő.

Az értelmezésből nem maradhat ki: (1) a **valódi/sokasági** koefficiensről szól, (2) **95%-os bizonyossággal**, (3) **ceteris paribus**, (4) **várható** érték, (5) mértékegység.

**Szignifikancia az intervallumból:** ha a **0 nincs benne** (a két határ azonos előjelű), a változó 5%-on szignifikáns. Ha benne van, nem szignifikáns. A Szoba intervalluma 1,04913 ± 1,96·0,637116 = [−0,199 ; 2,297]: a 0 benne van → 5%-on nem szignifikáns, ugyanaz, mint a t-tesztből (p = 0,1001).

**Tipikus rossz értelmezések:** „biztosan” a határok között (nem biztosan, hanem 95%-os bizonyossággal); „a becsült koefficiens esik az intervallumba” (a becsült koefficiens mindig a közepén van, a valódira vonatkozik az állítás); „a megfigyelések 95%-a” (nem a megfigyelésekről szól).
` },
{ id: 'S6', title: 'ANOVA-F (függetlenségvizsgálat) kitakart értéke', md: `
**Hogyan kérdezik:** „Számolja ki a kitakart F(3, 638) értékét!” (az output F-sorában NA áll)

**Képlet (képletgyűjtemény):** F_ANOVA = (R² / k) / ((1 − R²) / (n − p)) ~ F(k, n − p)

**Miért?** Az ANOVA azt teszteli, hogy a modellnek van-e egyáltalán magyarázó ereje. H0: minden meredekségi koefficiens 0 (β1 = … = βk = 0), vagyis az üres modell is ugyanolyan jó. A számláló a magyarázott rész változónként, a nevező a meg nem magyarázott rész szabadsági fokonként. Ha az arány nagy, a változók együtt sokat magyaráznak.

**Példa (R² = 0,772198 → 0,772; k = 3; n − p = 638):**
1. **Számláló:** 0,772 / 3 = 0,257333
2. **Nevező:** (1 − 0,772) / 638 = 0,228 / 638 = 0,000357366
3. F = 0,257333 / 0,000357366 = **720,081** (a pontos R²-tel 720,892, ennyit ír a GRETL).
4. **A szabadsági fokpár** a sor nevében van: F(k, n − p) = F(3, 638). Ebből vissza is tudsz számolni: n = 638 + 4 = 642.

**Döntés:** a P-value(F) = 2,0e-204 ≈ 0 → minden szinten elvetjük a H0-t: legalább egy változó releváns, a modellnek van magyarázó ereje. **Csapda:** elvetésből nem következik, hogy minden változó releváns, csak az, hogy legalább egy.
` },
{ id: 'S7', title: 'F-teszt: a modell a bővített modellel szemben', md: `
**Hogyan kérdezik (próba-ZH):** „A Modell 1-et bővítjük a fürdőszobák számával. A bővített modell (Modell 2) R²-e 0,781. Számolja ki a Modell 1-et a Modell 2-vel szemben tesztelő F-teszt értékét! (R² 3 tizedes, kerekítés nélkül)”

**Képlet (képletgyűjtemény):** F = ((R²H1 − R²H0) / q) / ((1 − R²H1) / (n − pH1)) ~ F(q, n − pH1)

**Miért?** Két egymásba ágyazott modellt hasonlítunk össze. A szűkebb modell a **H0** (Modell 1), a bővebb a **H1** (Modell 2). A kérdés: a bővítés annyival növelte-e az R²-et, hogy az ne lehessen véletlen. A számláló a magyarázóerő-javulás megkötésenként, a nevező a bővebb modell meg nem magyarázott része szabadsági fokonként. A takarékosság elve miatt a H0 a szűkebb modell: a bővítést „bizonyítani” kell.

**Példa (megoldókulcs):**
1. **Ki a H0 és ki a H1?** H0: Modell 1 (R² = 0,772); H1: Modell 2 (R² = 0,781).
2. **q = a megkötések száma** = ahány koefficienst a H0 nullának mond = ahány változóval bővítettünk = 1 (H0: β_fürdő = 0, egy egyenlőségjel).
3. **pH1** = a bővebb modell paraméterei = 4 + 1 = 5 → n − pH1 = 642 − 5 = 637.
4. F = ((0,781 − 0,772)/1) / ((1 − 0,781)/637) = 0,009 / 0,000343799 = **26,178** ~ **F(1, 637)**.

**Döntés:** ha a p < α, a H0-t elvetjük, és a **bővebb** modell a jobb. Ha elfogadjuk, a szűkebb (kevesebb paraméter, ugyanannyi magyarázó erő).

**Mire figyelj:**
- A nevezőben mindig a **bővebb** (H1) modell R²-e és szabadsági foka van.
- q = egyenlőségjelek száma: β1 = β2 = 0 → q = 2; β1 = β2 = β3 → q = 2; β1 + β2 = 1 → q = 1.
` },
{ id: 'S8', title: 'F-teszt: változók csoportos elhagyása (szelektálás)', md: `
**Hogyan kérdezik:** „Számolja ki a Modell 1-ből a Szoba és Felszoba változók csoportos szelektálását tesztelő F-teszt értékét (5 pont), és adja meg a kapcsolódó F-eloszlás szabadsági fokpárját (1 pont)! Ismert, hogy a szűkített modell R²-e 0,770.”

**Ugyanaz a képlet, mint a bővítésnél,** csak most a **Modell 1 a bővebb (H1)**, a változók nélküli (szűkített) modell a H0.

**Példa (a szűkített R² = 0,770 itt kitalált szám a gyakorláshoz):**
1. H0: β_Szoba = β_Felszoba = 0 → **q = 2**.
2. H1 = Modell 1: R² = 0,772, pH1 = 4 → n − pH1 = 638.
3. F = ((0,772 − 0,770)/2) / ((1 − 0,772)/638) = 0,001 / 0,000357366 = **2,798** ~ **F(2, 638)**.

**Miért nem elég két külön t-teszt?** A t-teszt egyszerre egy változóról dönt. Két egyenként irreleváns változó együtt még lehet releváns; ezt csak a csoportos F-teszt mutatja meg.

**Típusfeladat (régi vizsga):** „A Modell_5 (R² = 0,872) a Modell_1 (R² = 0,874; 12 magyarázó változó) szűkített változata, 5 változó elhagyásával.” → q = 5; pH1 = 13; n = 479 → F = ((0,874 − 0,872)/5) / ((1 − 0,874)/466) = **1,479** ~ F(5, 466).
` },
{ id: 'S9', title: 'R², SST, SSE és korrigált R² az outputból', md: `
**Képletek (képletgyűjtemény):**
- SST = Σ(yi − ȳ)² (teljes), SSE = Σ(ŷi − ȳ)² (magyarázott), SSR = Σ(yi − ŷi)² (hiba). Konstanst tartalmazó modellnél: **SST = SSE + SSR**.
- **R² = SSE / SST = 1 − SSR / SST**
- **Korrigált R² = 1 − (SSR / (n − p)) / (SST / (n − 1))**, ugyanez másképp: 1 − (1 − R²)·(n − 1)/(n − p)

**Miért?** Az SST az üres modell hibája (mindenkire az átlagot mondja). Az SSR a mi modellünk hibája. Az R² azt mutatja, a lehetséges hibacsökkenés hányad részét értük el. A korrigált R² ugyanez, de bünteti a paraméterek számát (n − p a nevezőben), ezért nem nő automatikusan, ha újabb változót veszel be.

**Honnan veszed az SST-t, ha nincs kiírva?** Az outputban ott van az **S.D. dependent var** (az y szórása): SST = (n − 1)·(S.D. dependent var)².

**Példa (lakásmodell: n = 642, S.D. = 23,90132, SSR = 83417,76, p = 4):**
1. SST = 641·23,90132² = 641·571,273 = **366186,055**
2. R² = 1 − 83417,76 / 366186,055 = 1 − 0,227801 = **0,772** (az output: 0,772198 ✓)
3. SSE = SST − SSR = 366186,055 − 83417,76 = **282768,295**
4. Korrigált R² = 1 − (1 − 0,772198)·641/638 = **0,771** (az output: 0,771127 ✓)

**Értelmezés:** R² = 0,772 → a modell a kínálati ár szóródásának 77,2%-át magyarázza (ez a **magyarázó erő**). A korrigált R² (0,771) **nem** magyarázó erő, hanem szelekciós kritérium. A próba-ZH-ban pont ez volt a csapda.
` },
{ id: 'S10', title: 'White-teszt (heteroszkedaszticitás)', md: `
**Képlet (képletgyűjtemény):** White = n·R²segédregresszió ~ Chi²(DF), ahol DF = a segédregresszió magyarázó változóinak száma

**Miért?** A segédregresszióban a reziduum négyzetét (e², a „szóródást”) magyarázzuk az x-ekkel, a négyzeteikkel és a keresztszorzataikkal. Ha ezek magyarázzák e²-et, akkor a szóródás függ az x-től, vagyis heteroszkedaszticitás van. A n·R² nagy, ha a segédregresszió sokat magyaráz.

**A szabadsági fok:** k eredeti x + k négyzet + k(k−1)/2 keresztszorzat. Dummy változó négyzete önmaga, ezért az kimarad. 3 változónál: 3 + 3 + 3 = 9. 7 változónál: 7 + 7 + 21 = **35**.

**Példa (szeminárium, Szakag Modell_5: n = 479, 7 magyarázó változó):** az outputban LM = 386,637 → R²segéd = 386,637 / 479 = 0,807. Fordítva: ha az R²segéd = 0,807 adott, White = 479·0,807 = **386,553** ~ Chi²(35).

**H0:** homoszkedaszticitás („heteroskedasticity not present”). p = 7,45e-61 ≈ 0 → minden szinten elvetjük → **heteroszkedasztikus**.

**Következmény:** a koefficiensek továbbra is torzítatlanok és konzisztensek, de a becslés nem hatásos, és a standard hibák torzítottak, ezért a t-, F- és p-értékek nem megbízhatók. Kezelés: specifikáció javítása, GLS, nagy mintán heteroszkedaszticitás-robusztus standard hiba (ettől a koefficiensek és az R² nem változnak, csak a standard hibák és a tesztek).
` },
{ id: 'S11', title: 'RESET-teszt (függvényforma)', md: `
**Logika:** a modellt kiegészítjük a predikció négyzetével és köbével (ŷ², ŷ³). Ez egy bővítés két változóval, ezért ugyanaz az F-teszt, mint a bővítésnél.

**Képlet:** F = ((R²segéd − R²modell)/2) / ((1 − R²segéd)/(n − p − 2)) ~ F(2, n − p − 2)

**Miért q = 2 és n − p − 2?** A H0 szerint az ŷ² és az ŷ³ koefficiense is 0 (két egyenlőségjel → q = 2). A bővebb (segéd)modellnek 2-vel több paramétere van, ezért a nevező szabadsági foka n − (p + 2).

**Példa (szeminárium):** n = 479, p = 8 (7 x + konstans) → F(2, 479 − 8 − 2) = **F(2, 469)**. Az output: F = 39,2846, p = 1,68e-16 ≈ 0.

**H0:** a lineáris függvényforma megfelelő („specification is adequate”). Elvetés → **a forma nem megfelelő** → az OLS-koefficiensek torzítottak és inkonzisztensek (A szint). A RESET nem mondja meg, mi a jó forma. Kezelés: más függvényforma (pl. logaritmálás; a szemináriumban utána a RESET p = 0,524 lett).
` },
{ id: 'P1', title: 'Panel FE: szabadsági fok, fix hatások F-tesztje, LSDV ANOVA-F', md: `
**Miért más a szabadsági fok?** Az FE minden egységnek (országnak) saját konstanst becsül: N konstans + k meredekség. Ezért:

**DF_FE = n − (N + k)**

**Példa (CEL-panel: n = 479 megfigyelés, N = 97 ország, k = 3):** DF = 479 − (97 + 3) = **379**.

**1. A fix hatások F-tesztje („Test for differing group intercepts”)**
- **H0:** α1 = α2 = … = αN (minden ország konstansa egyforma, nincs fix hatás → a pooled OLS elég). **q = N − 1 = 96** (97 konstans egyenlőségéhez 96 egyenlőségjel kell).
- **Képlet:** a szokásos F-teszt, H0 = pooled OLS, H1 = FE (LSDV R²): F = ((R²LSDV − R²OLS)/(N − 1)) / ((1 − R²LSDV)/(n − (N + k)))
- **Példa:** ((0,473 − 0,111)/96) / ((1 − 0,473)/379) = 0,0037708 / 0,0013905 = **2,711** ~ **F(96, 379)** (a GRETL: 2,71253).
- **Döntés:** p ≈ 0 → elvetjük → van fix hatás → az **FE** jobb a pooled OLS-nél.

**2. Az LSDV ANOVA-F (az egész FE-modell magyarázó ereje)**
- **H0:** minden α egyenlő ÉS minden β = 0. **q = (N − 1) + k = 96 + 3 = 99**.
- F = (0,473/99) / ((1 − 0,473)/379) = **3,436** ~ **F(99, 379)** (a GRETL: 3,440611).

**3. LSDV R² vs. Within R²:** az LSDV R² (0,473) a teljes magyarázó erő az egyedi konstansokkal együtt. A Within R² (0,269) csak az országokon belüli (időbeli) szóródásból annyit, amennyit a változók magyaráznak.
` },
{ id: 'G1', title: 'Logit: csőd- (y = 1) és működés- (y = 0) valószínűség', md: `
**Képlet (képletgyűjtemény):** P = Pr(y = 1 | x) = e^y* / (1 + e^y*), ahol y* = β0 + β1x1 + … + βkxk; Q = 1 − P

**Miért három lépés?** A logit nem közvetlenül a valószínűséget modellezi, hanem az esemény hajlamát (y*, „index”). Az y* bármilyen szám lehet (−∞…+∞). A logisztikus függvény ezt alakítja 0 és 1 közé eső valószínűséggé: nagy y* → P közel 1, y* = 0 → P = 0,5, nagyon negatív y* → P közel 0.

**Példa (Csőd.gdt logit, ezer Ft-os változók):**
\`\`\`
             coefficient    std. error     z         p-value
  const      -2,38194       0,114191      -20,86     1,26e-096  ***
  narbevEFt   3,02803e-06   1,17527e-06     2,576    0,0100     ***
  beszk       6,78788e-07   1,37996e-06     0,4919   0,6228
  feszk      -2,18366e-06   3,09442e-06    -0,7057   0,4804
  sajtoke    -4,59627e-05   7,56391e-06    -6,077    1,23e-09   ***
\`\`\`
Vállalat: árbevétel 2 000 000, befektetett eszköz 500 000, forgóeszköz 300 000, saját tőke 100 000 (ezer Ft).

1. **Az e-06 jelentése:** 3,02803e-06 = 0,00000302803. Ezeket **nem** vágod le 3 tizedesre (0,000 lenne belőlük), hanem pontosan helyettesíted be.
2. **Index:** y* = −2,38194 + 0,00000302803·2 000 000 + 0,000000678788·500 000 − 0,00000218366·300 000 − 0,0000459627·100 000 = −2,38194 + 6,05606 + 0,33939 − 0,65510 − 4,59627 = **−1,237**
3. **e^y*:** e^(−1,237854) = 0,290006
4. **P** = 0,290006 / (1 + 0,290006) = **0,224** → a csőd valószínűsége 22,4%.
5. **Q** = 1 − P = **0,775** (működés). (Pontosan 0,7751… → levágva 0,775.)

**Mértékegység-csapda:** ha a vállalat adatait mrd Ft-ban adják meg, előbb váltsd át ezer Ft-ra (1 mrd Ft = 1 000 000 ezer Ft), mert a koefficiensek ezer Ft-os változókhoz tartoznak.
` },
{ id: 'G2', title: 'Logit: marginális hatás egy pontban', md: `
**Képlet (képletgyűjtemény):** dP/dxj = βj·P·Q

**Miért nem csak β?** A logit nemlineáris: az x egységnyi változása más-más valószínűség-változást okoz attól függően, hol tartunk (P = 0,5 körül a legnagyobb, 0 és 1 közelében kicsi). Ezért a marginális hatás **pontfüggő**, és ki kell hozzá számolni az adott vállalat P-jét. A koefficiensnek magában csak az **előjele** értelmezhető.

**Példa (100 cég, a jegyzetből): y* = −5,73 − 0,63·nyereség + 2,31·adósság; nyereség = 1, adósság = 2.**
1. y* = −5,73 − 0,63·1 + 2,31·2 = **−1,740**
2. e^y* = 0,175520; P = 0,175520 / 1,175520 = **0,149**; Q = 0,850
3. ME(nyereség) = −0,63·0,149312·0,850687 = **−0,080** (levágott P-vel és Q-val: −0,63·0,149·0,850 = −0,0797… → −0,079)
4. **Értelmezés (a jegyzet megfogalmazásával):** ha a nyereség 1 egységgel nő, ceteris paribus, a csőd valószínűsége ebben a pontban kb. **8,0%-kal (pontosabban százalékponttal) csökken**.

**Mire figyelj:** P·Q ≤ 0,25, ezért |ME| ≤ |β|/4. Ha ennél nagyobb jött ki, elszámoltad.
` },
{ id: 'G3', title: 'Logit: −2lnL (üres modell), McFadden R², LR-teszt, z-teszt', md: `
**Képletek (képletgyűjtemény):**
- Üres modell: **−2lnL_üres = −2·(f1·lnP + f0·lnQ)**, ahol f1 = az y = 1 esetek száma, f0 = az y = 0 esetek száma, P = f1/n, Q = f0/n
- **McFadden R² = ((−2lnL_üres) − (−2lnL_tárgyi)) / (−2lnL_üres)**
- **LR = (−2lnL_H0) − (−2lnL_H1) ~ Chi²(q)**
- **z = β̂ / se ~ N(0,1)**

**Miért?** A logitnál nincs SSR, ezért a likelihoodot használjuk mércének: −2lnL a „hiba” megfelelője. A szaturált modellé 0, az üres modellé a legnagyobb, a tárgyi modell a kettő között van. A McFadden R² azt mutatja, mennyit jutottunk az üres modelltől a szaturált felé. Az LR-teszt a logit F-tesztje: két egymásba ágyazott modell −2lnL-jének különbsége.

**Példa (Csőd.gdt: n = 1969, Mean dependent var = 0,054342, Log-likelihood = −361,4998, LR = 108,342):**
1. **f1 = 0,054342·1969 = 107** csőd, f0 = 1862 működő. (A „Mean dependent var” egy 0/1 változónál az 1-esek aránya.)
2. **−2lnL_üres** = −2·(107·ln 0,054342 + 1862·ln 0,945658) = −2·(−311,632 − 104,037) = **831,341**
3. **−2lnL_tárgyi** = −2·(−361,4998) = **722,999**
4. **LR (függetlenségvizsgálat)** = 831,341 − 722,999 = **108,342** ~ **Chi²(4)** (H0: az üres modell, mind a 4 meredekség 0 → q = k = 4).
5. **McFadden R²** = 108,342 / 831,341 = **0,130** → 13%-ot mozdultunk el az üres modelltől a szaturált felé.
6. **z (narbevEFt)** = 3,02803e-06 / 1,17527e-06 = **2,576** ~ N(0,1) → p = 0,0100 → 5%-on biztosan szignifikáns. (Nem t-eloszlás!)

**Gyors összefüggés:** −2lnL_üres = −2lnL_tárgyi + LR. Ha kettő megvan, a harmadik egy összeadás.
` },
{ id: 'G4', title: 'Logit: LR-teszt szűkített és bővebb modell között', md: `
**Hogyan kérdezik:** „A Model 2 a beszk és feszk változók nélkül: Log-likelihood = −361,80. Számolja ki a Model 2-t a Model 1-gyel szemben tesztelő LR-tesztet!”

**Képlet:** LR = (−2lnL_H0) − (−2lnL_H1) ~ Chi²(q), ahol H0 = a szűkebb modell, q = az elhagyott változók száma

**Miért pozitív mindig?** A szűkebb modell rosszabbul illeszkedik, ezért a −2lnL-je nagyobb. A különbség azt méri, mennyit „veszítettünk” az elhagyással.

**Példa:**
1. −2lnL_H0 = −2·(−361,80) = 723,600; −2lnL_H1 = −2·(−361,4998) = 722,999
2. LR = 723,600 − 722,999 = **0,600** ~ **Chi²(2)** (két változót hagytunk el).
3. A Chi²(2) 5%-os kritikus értéke 5,99, és 0,600 ennél jóval kisebb → elfogadjuk a H0-t → a **szűkebb** modell a preferált (takarékosság). Egyezik azzal, hogy a beszk és a feszk egyenként sem szignifikáns (p = 0,62 és 0,48).
` },
];

// Szöveges (6 pontos) feladat: tesztértelmezés mintaválaszai
export const MK_TEXT = [
{ id: 'T0', title: 'A szöveges feladat felépítése (minden tesztnél ugyanaz)', md: `
A szöveges feladat így szól: „Értelmezze a … teszt eredményét és annak következményét a … tekintetében!” A 6 pont négy elemből jön össze, ezt a sorrendet tartsd:

1. **H0** szavakban (és ha tudod, képletben).
2. **H1** = a H0 tagadása.
3. **Döntés:** a p-érték alapján, szinttel együtt („minden standard szinten elvetjük”, „5%-on és 10%-on elvetjük, 1%-on elfogadjuk” stb.).
4. **Következmény:** mi következik ebből a módszer vagy a konzisztencia szempontjából. Ezt kérdezi a „tekintetében” szó.

Mondatminta: „H0: … ; H1: … . Mivel a p-érték … , ezért a H0-t … szinten elvetjük/elfogadjuk. Következmény: … , ezért … módszert kell alkalmazni.”
` },
{ id: 'T1', title: 'Hausman-teszt (OLS vs. TSLS)', md: `
**Miért van ez a teszt?** Ha egy regresszor endogén (korrelál a hibataggal), az OLS minden koefficiense torzított és inkonzisztens. A TSLS ilyenkor is konzisztens, de kevésbé pontos. Ha nincs endogenitás, mindkettő konzisztens, és az OLS a pontosabb. A teszt azt nézi, eltér-e lényegesen a két becslés.

\`\`\`
Hausman test -
  Null hypothesis: OLS estimates are consistent
  Asymptotic test statistic: Chi-square(1) = 15,3777
  with p-value = 8,80199e-05
\`\`\`
**Mintaválasz:** H0: az OLS és a TSLS is konzisztens (a regresszorok exogének), de az OLS hatásosabb. H1: csak a TSLS konzisztens (legalább egy regresszor endogén). A p-érték ≈ 0,0001 < 0,01, ezért a H0-t minden standard szinten elvetjük. Következmény: a regresszor (RL_96) endogén, az OLS inkonzisztens, ezért **TSLS**-t kell alkalmazni.

**Eloszlás:** Chi²(J), J = a tesztelt (endogénnek gyanított) regresszorok száma. **Ha elfogadnánk:** OLS (konzisztens és hatásosabb). **Csapda:** elvetésnél sem tudjuk, pontosan melyik regresszor endogén.
` },
{ id: 'T2', title: 'Sargan-teszt (az instrumentumok exogenitása)', md: `
**Miért van ez a teszt?** A TSLS csak akkor konzisztens, ha az instrumentumok exogének (nem korrelálnak a hibataggal). Ezt túlidentifikált modellben (több instrumentum, mint endogén regresszor) lehet tesztelni.

\`\`\`
Sargan over-identification test -
  Null hypothesis: all instruments are valid
  Test statistic: LM = 0,363579
  with p-value = P(Chi-square(1) > 0,363579) = 0,546525
\`\`\`
**Mintaválasz:** H0: az instrumentumok nem korrelálnak a hibataggal (Cov(Z, ε) = 0), vagyis exogének. H1: legalább egy instrumentum korrelál a hibataggal. A p-érték = 0,547 > 0,10, ezért a H0-t minden standard szinten elfogadjuk. Következmény: az instrumentumok exogének, a **TSLS-becslés konzisztens**.

**Ha elvetnénk:** legalább egy instrumentum érvénytelen → a TSLS is inkonzisztens → új instrumentum kell. **Eloszlás:** Chi²(l − k): instrumentumok száma mínusz regresszorok száma (itt: 3 − 2 = 1; az instrumentumok listájában a konstans is szerepel). **Csapda:** a Sargan a relevanciát NEM teszteli, csak az exogenitást („valid” ellenére). Ha l = k (pontosan identifikált), nem számolható (DF = 0).
` },
{ id: 'T3', title: 'Gyenge instrumentum', md: `
**Mit kell tudni:** az instrumentumnak relevánsnak (erősen korrelál az instrumentált regresszorral) és exogénnek kell lennie. **Gyenge instrumentum** esetén a TSLS standard hibái nagyok (pontatlan), és az instrumentum exogenitásának enyhe sérülése is nagy inkonzisztenciát okoz. A relevanciát az első lépés regressziója mutatja (szignifikánsak-e az instrumentumok, mekkora az R²).
` },
{ id: 'T4', title: 'F-teszt a fix hatásokra (pooled OLS vs. FE)', md: `
\`\`\`
Test for differing group intercepts -
  Null hypothesis: The groups have a common intercept
  Test statistic: F(96, 379) = 2,71253
  with p-value = P(F(96, 379) > 2,71253) ≈ 0
\`\`\`
**Mintaválasz:** H0: a csoportok konstansa megegyezik (α1 = … = αN, nincs fix hatás). H1: legalább egy csoport konstansa eltér (van fix hatás). A p-érték ≈ 0, ezért a H0-t minden standard szinten elvetjük. Következmény: van fix hatás, ezért a pooled OLS-sel szemben az **FE** a preferált.

**Ha elfogadnánk:** nincs fix hatás, az OLS és az FE is torzítatlan és konzisztens, de a pooled OLS hatásosabb → OLS. **Eloszlás:** F(N − 1, n − (N + k)).
` },
{ id: 'T5', title: 'Breusch–Pagan-teszt (pooled OLS vs. RE)', md: `
\`\`\`
Breusch-Pagan test -
  Null hypothesis: Variance of the unit-specific error = 0
  Asymptotic test statistic: Chi-square(1) = 3,47517
  with p-value = 0,0622965
\`\`\`
**Mintaválasz:** H0: az egyedspecifikus hiba varianciája zéró (σc² = 0, nincs fix hatás). H1: a variancia nem zéró (van fix hatás). A p-érték = 0,062, ezért a H0-t 10%-on elvetjük, 5%-on és 1%-on elfogadjuk. Következmény: 5%-on nincs fix hatás, ezért a **pooled OLS** a preferált (hatásosabb). 10%-on van fix hatás, ezért RE-t vagy FE-t kell alkalmazni; a kettő között a Hausman-teszt dönt.

**Ez a példa a szint miatt tanulságos:** a döntés függ a választott szinttől, ezért a válaszban mindig mondd meg a szintet. A CEL-panelen az FE-féle F-teszt viszont egyértelműen kimutatta a fix hatást, és a Hausman is elvet → végül FE.
` },
{ id: 'T6', title: 'Hausman-teszt (RE vs. FE)', md: `
\`\`\`
Hausman test -
  Null hypothesis: GLS estimates are consistent
  Asymptotic test statistic: Chi-square(3) = 106,909
  with p-value = 5,0745e-23
\`\`\`
**Mintaválasz:** H0: az RE- és az FE-becslés is konzisztens (a fix hatás nem korrelál a regresszorokkal), de az RE hatásosabb. H1: csak az FE konzisztens (a fix hatás korrelál a regresszorokkal). A p-érték ≈ 0, ezért a H0-t minden standard szinten elvetjük. Következmény: a fix hatás korrelál a regresszorokkal, az RE inkonzisztens, ezért **FE**-t kell alkalmazni.

**Ha elfogadnánk:** RE (konzisztens és hatásos). **Eloszlás:** Chi²(J), J = az időben változó regresszorok száma (itt 3).
` },
];
