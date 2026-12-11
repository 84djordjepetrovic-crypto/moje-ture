# MOJE TURE – projekat v1.0

Ovo je izvorni projekat progresivne web aplikacije (PWA), pripremljen za objavljivanje na HTTPS hostingu i kasnije pakovanje u Android APK.

## Funkcije
- Polazak i povratak sa datumom i vremenom.
- Isplata, troškovi/avans, relacija i napomena.
- Broj dana računa oba kalendarska datuma.
- Dnevnica = ukupna isplata / broj dana.
- Pregled ukupnih tura, dana, isplata i prosečne dnevnice.
- Istorija, pretraga, izmena i brisanje.
- Izvoz CSV i rezervna kopija JSON / uvoz kopije.
- IndexedDB lokalna baza podataka; Service Worker kešira aplikaciju za rad bez mreže nakon prvog učitavanja.

## Važno
Ovo još nije APK i nije objavljeno na internetu. Da bi se instaliralo kao Android aplikacija, fajlovi moraju prvo da budu postavljeni na HTTPS adresu. Zatim se PWA može testirati i spakovati pomoću PWABuilder-a.

Podaci su lokalni na uređaju/pregledaču. Brisanje podataka pregledača ili reinstalacija može obrisati lokalnu bazu. Koristiti „Rezervna kopija“ i sačuvati JSON fajl.

## Objavljivanje
1. Postaviti sve fajlove iz ovog foldera na statički HTTPS hosting.
2. Otvoriti HTTPS adresu na Android telefonu i proveriti unos, čuvanje, zatvaranje i ponovno otvaranje.
3. Uneti adresu u PWABuilder (https://www.pwabuilder.com/) i generisati Android paket.
4. Potpisati i testirati APK pre deljenja. Za Google Play potrebni su dodatni koraci i nalog programera.

## Napomena za razvoj
Za pravu javnu aplikaciju preporučuje se dodati politiku privatnosti, podršku, verzionisanje i testiranje na više Android uređaja. Trenutna verzija ne šalje podatke na server; svaka instalacija ima svoju lokalnu evidenciju.
