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

## Verzija 4 — finansije
- Finansije imaju dva lista: prvo „Zaduženje / razduženje“, zatim „Plata“.
- Razduženje mora da bude povezano sa konkretnim zaduženjem.
- Aplikacija sprečava da zbir razduženja pređe iznos zaduženja.
- Stare stavke tipa `uplata` ostaju sačuvane i prikazuju se u listu „Plata“.
- Baza ostaje `MojeTureDB`, verzija 2; postojeće ture i evidencija se ne brišu.
