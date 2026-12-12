# MOJE TURE — Premium v6

Mobilna PWA aplikacija za evidenciju tura, zaduženja/razduženja i plata.

## Šta je novo u v6
- Unos ture ide kroz dva uzastopna koraka na jednom obrascu: prvo podaci o turi, zatim zaduženje/razduženje.
- Dugme „NASTAVI NA ZADUŽENJE“ otvara drugi korak.
- Na drugom koraku se unose primljeni i potrošeni EUR/RSD, kurs i napomena; ostatak se računa automatski.
- „SAČUVAJ TURU“ čuva turu i, ako su uneti iznosi, povezano razduženje u istoj evidenciji.
- Zaduženje nije obavezno; tura može da se sačuva bez njega.
- Pri izmeni ture učitava se i povezano razduženje.
- Baza ostaje `MojeTureDB` verzija 2, sa istim tabelama `trips` i `ledger`; postojeći podaci se ne brišu.

## Objavljivanje na GitHub Pages
1. U aplikaciji prvo napravi rezervnu kopiju: Finansije → Rezervna kopija.
2. Raspakuj ZIP.
3. Na GitHub repozitorijumu zameni svih 7 fajlova u root-u repozitorijuma: `index.html`, `styles.css`, `app.js`, `manifest.webmanifest`, `sw.js`, `icon.svg`, `README-SR.md`.
4. Sačekaj da GitHub Pages završi objavu, pa osveži aplikaciju.

Ne briši podatke pregledača i ne deinstaliraj aplikaciju radi ažuriranja.
