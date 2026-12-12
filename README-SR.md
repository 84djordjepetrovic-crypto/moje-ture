# MOJE TURE — Premium v9

Mobilna PWA aplikacija za evidenciju tura, zaduženja/razduženja i plata.

## Šta je unapređeno u v9
- Unos ture i pripadajućeg zaduženja/razduženja ostaje u dva uzastopna koraka na jednom obrascu.
- Obračun je jasno povezan sa brojem putnog naloga i prikazuje se uz njega u finansijama.
- Brisanje ture briše i njen povezani obračun, uz potvrdu.
- Ako pri izmeni ture ukloniš sve iznose zaduženja, prethodni povezani obračun se briše.
- Ispravljeno je brisanje evidentirane uplate plate.
- U istoriji tura se vidi da li tura ima evidentiran obračun.
- Zadržana je postojeća baza `MojeTureDB` verzija 2 i postojeće tabele `trips` i `ledger`.

## Objavljivanje na GitHub Pages
1. Napravi rezervnu kopiju u aplikaciji: Finansije → Rezervna kopija.
2. Raspakuj ZIP.
3. Na GitHub repozitorijumu zameni svih 7 fajlova u root-u: `index.html`, `styles.css`, `app.js`, `manifest.webmanifest`, `sw.js`, `icon.svg`, `README-SR.md`.
4. Sačekaj da GitHub Pages završi objavu, pa osveži aplikaciju.

Ne briši podatke pregledača i ne deinstaliraj aplikaciju radi ažuriranja. JavaScript sintaksa je proverena; funkcionalno testiranje na telefonu tek treba obaviti.


V9: Unos ture prikazuje istovremeno ukupnu cenu kruga i dnevnicu. Promena jednog iznosa automatski preračunava drugi prema broju kalendarskih dana, uključujući dan polaska i dan povratka.


## Verzija 10
- Dodat poseban ekran Statistika sa ukupnom zaradom, isplatama, preostalim iznosom, ukupnim danima na putu, prosečnom dnevnicom i brojem tura.
- Statistika koristi postojeće podatke; baza i struktura podataka nisu menjane.
