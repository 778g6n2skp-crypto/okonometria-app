# Ökonometria – vizsgafelkészítő webapp

ELTE GTK MSc Ökonometria (Dr. Dombi Ákos, GRETL). Telefonra tervezett, offline is működő PWA.

- **Leckék** (Bevezető, 0–8.): rövid kártyák a saját ellenőrzött jegyzet szövegéből, a végén ellenőrző kérdések.
- **Hipotéziskártyák** minden teszthez, ismétlésütemezéssel és gyorskvízzel.
- **Feladatbank** vizsgaformátumban (normál FV HELYTELEN/HELYES, komplex FV, számolás, szöveges), indoklással.
- **GRETL-outputok** kitakart (NA) értékekkel, **számolási drill** véletlen számokkal, **két próba-ZH** időre.
- Haladás és hibanapló a telefonon (localStorage).

A számolások 3 tizedesre **levágva** (kerekítés nélkül) értendők; a helyes értéket mindig a kód számolja (`js/calc.js`, `js/drills.js`).

`tools/`: a leckék generálása a dokumentumból, a service worker generálása, a számok ellenőrzése és a mobil tesztek.
