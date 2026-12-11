# MOJE TURE — Premium v3

## Šta je novo
- Premium grafitno-crni izgled sa zlatnim detaljima.
- Početni ekran prikazuje samo „PREOSTALO ZA UPLATU“ i jednu veliku cifru.
- Tri odvojena odeljka: Nova tura, Uplate i zaduženja, Završene ture.
- Obračun i evidencija ostaju odvojeni: uplate nisu vezane za pojedinačne ture.
- Rezervna kopija i CSV izvoz.

## Važno za postojeće podatke
Aplikacija zadržava IndexedDB bazu `MojeTureDB`, verziju 2, i postojeće tabele `trips` i `ledger`. Ne briše bazu niti pravi novu. Postojeće ture i finansijske stavke treba da ostanu na istom uređaju i u istom browser profilu.

Pre zamene fajlova na GitHub-u, preporuka je da u postojećoj aplikaciji napraviš rezervnu kopiju preko „Uplate i zaduženja“ → „Rezervna kopija“.

## Objavljivanje
Zameni postojeće fajlove u korenu GitHub repozitorijuma ovim fajlovima. GitHub Pages će automatski objaviti novu verziju.

## Verzija 5
- Zaduženje i razduženje unose se zajedno: primljeno EUR/RSD, potrošeno EUR/RSD i kurs.
- Ostatak od zaduženja automatski se preračunava u EUR i odbija od preostale zarade.
- Ako je potrošeno više nego primljeno, razlika povećava iznos za uplatu.
- Plata je odvojena u drugom listu.
- Zvanična ikonica je odobreni zlatni simbol bez teksta.
- Baza `MojeTureDB` i verzija 2 ostaju iste radi očuvanja podataka.
