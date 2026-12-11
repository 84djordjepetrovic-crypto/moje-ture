# MOJE TURE 2.0

Aplikacija za evidenciju putnih naloga, krugova, dnevnica i finansijskog salda.

## Obračun
- Svaki unos je jedan obračun: `Krug` ili `Dnevnica`.
- Kombinovana tura se unosi kroz dva obračuna sa istim brojem putnog naloga.
- Uplate, zaduženja i troškovi mogu se evidentirati u EUR i RSD.
- Dinarske stavke se preračunavaju u EUR po kursu koji korisnik unese (RSD za 1 EUR).
- Preostali saldo = zarada - uplate - zaduženja - troškovi.
- Stari zapisi iz verzije 1 ostaju u istoj IndexedDB bazi i prikazuju se kao postojeće ture.

## Objavljivanje
Zameniti `index.html`, `app.js`, `styles.css` i `sw.js` u korenu GitHub Pages repozitorijuma. Ne brisati repozitorijum niti menjati URL.
