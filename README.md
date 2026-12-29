# Nordic Marine: ny hjemmeside (udkast)

De engelske sider er ren HTML uden byggetrin. Den danske udgave laves af et lille script, se Sprog. Se siden lokalt med `python3 -m http.server` og åbn http://localhost:8000.

- `index.html`: forsiden. Åbningen med film i fuld skærm er standard. `?start=1` viser den anden åbning med filmen til højre.
- Forsidens valg: fra 681 px står der kun "At sea" og "On land". Et klik folder listen ud over knapperne, og listen vises nedefra, så den linje, der har samme film som siden, ligger nærmest musen. På telefon er den første liste åben fra start. Rækkefølgen rettes i `index.html`, hvor den første linje er den nederste på computeren.
- Områdesider, en pr. felt, alle med tegning: `ships-and-cargo.html`, `fishing-vessels.html`, `yachts-and-small-craft.html`, `offshore.html` (til søs) og `cranes.html`, `combined-heat-and-power.html`, `wind-turbines.html`, `fish-farms.html`, `construction-and-industrial-machinery.html` (på land).
- `hull-and-machinery-damage.html`, `cargo-damage.html` (project cargo), `repair-invoice-review.html`: en side pr. ydelse, skrevet til Google. Områdesiderne linker til dem.
- `insurers.html`, `lawyers.html`, `owners.html`: en side pr. kundetype. De ligger i menuen under "Who we work for".
- `services.html`, `cases.html`, `about.html`, `contact.html`, `privacy.html`: resten af siderne.
- `fishing-and-small-craft.html` og `wind-and-power.html` er kun viderestillinger til de nye sider. De skrives af `sprog/byg.py` (listen `VIDERE`).
- Menuen har undermenuer: "Who we work for" og "Services" (til søs, på land, ydelser). Menu og sidefod er ens på alle sider. Skal der en ny side i menuen, så ret alle sider på én gang.
- Teksten står direkte i hver fil. Telefonnumre, menu og sidefod går igen på alle sider, så ret dem alle steder.
- Siden viser ingen kundenavne, kundelogoer eller kundecitater (besluttet 27.12.2026: fortrolighed frem for kundeliste). Sager beskrives uden kundens navn.
- Firmaets egne rettelser 28.12.2026: honorar og timepris nævnes ikke, vi tilbyder ikke arbejdsbeskrivelser (scope of work), og besigtigelsen kan ske både før og efter, at reparationen er begyndt. Hold teksten kort.
- Toppen er én mørkeblå linje med logo, menu, døgnnummer og sprogvalg. På forsiden ligger den gennemsigtig med en mørk toning oven på filmen og bliver mørkeblå, når man ruller.
- Der er ingen skjulte kladdefelter mere. Det, firmaet ikke har bekræftet, står ikke på siden.
- `assets/site.css` og `assets/site.js`: fælles udseende og funktion.
- `assets/photo/`: firmaets egne billeder.
- `assets/film/`: baggrundsfilm fra Adobe Stock, pakket så de starter med det samme. Hver film er delt i en kort begyndelse med stillbillede (`navn-l1.bin`) og resten (`navn-l2.bin`), og `m` i stedet for `l` er telefonens udgave. `film.js` henter og afspiller dem. De er licenseret til denne side og må ikke tages ud, bruges andre steder eller lægges op som `.mp4`.
- **Ny film:** læg `navn.mp4` (1920 x 1080) og `navn-m.mp4` (1280 x 720) i en mappe uden for repoet (klip i originalens egen billedhastighed, ellers hakker filmen), kør `python3 vaerktoej/filmpak.py <mappe> navn`, skriv navnet i `data-film` og `data-still` på siden, og kør så `python3 vaerktoej/filmpak.py --sider` og `python3 sprog/byg.py`. Kør altid de to sidste, når en side får en anden film.
- `assets/3d/`: motoren i 3D under "How a survey runs" på `insurers.html`. Modellen er tegnet i kode, viser ingen rigtig sag og hentes først, når man nærmer sig afsnittet. Teksten til de fem trin rettes i `insurers.html`. Vil man ikke have bevægelse, eller mangler browseren WebGL, vises de fem billeder `trin-1.webp` til `trin-5.webp`. Kilden ligger i `vaerktoej/3d/`: `npm install`, `npm run byg`, og sæt derefter `?v=` op i `insurers.html`.
- `assets/logo/`, `assets/fonts/`: logo og skrifter (Libre Caslon og Libre Franklin, OFL). `overskrift.woff2` er Libre Caslon Display med kraftigere ring over å, så "på" ikke læses som "pa".
- `sitemap.xml`, `robots.txt`: til Google og AI-søgning. `sitemap.xml` skrives af `sprog/byg.py`.
- `lancering/`: bygger den pakke, der lægges på webhotellet, og prøver den bagefter. Her ligger også reglerne, der sender den gamle sides adresser videre.

## Sprog

De engelske sider i roden er kilden. Den danske udgave ligger i `da/` og laves af `sprog/byg.py`. Ret aldrig i `da/`, for mappen bliver overskrevet.

- **Ret en engelsk sætning:** ret den i HTML-filen, og kør `python3 sprog/byg.py`. Scriptet viser de sætninger, der mangler dansk, og de gamle, der ikke bruges mere. Skriv den nye engelske sætning og den danske under i `sprog/da.txt`, og kør igen. Er noget ikke oversat, skrives der ingenting.
- **Ret en dansk sætning:** ret linjen i `sprog/da.txt`, og kør scriptet.
- **Tjek før du lægger noget op:** `python3 sprog/byg.py --tjek`.
- **Ny side:** sæt den ind i `SIDER` i `sprog/byg.py`, og kopiér de fire pladser `<!-- sprog:head -->`, `<!-- sprog:top -->`, `<!-- sprog:menu -->` (telefonens menu) og `<!-- sprog:fod -->` fra en anden side. Scriptet fylder dem ud.
- **Nyt sprog:** sæt koden ind i `SIDER`, `SPROG` og `LOCALE` i `sprog/byg.py` og i `TEKST` i `assets/site.js`, og lav `sprog/<kode>.txt`.
- Siden skifter ikke selv sprog og husker ikke valget, så den kan undvære cookies.

## Ved lancering på nordic-marine.dk

Ret ikke i siderne før lancering. Scriptet laver en færdig pakke og rører ikke repoet:

1. `python3 lancering/byg.py ../pakke --test` laver en udgave til en midlertidig adresse, skjult for Google.
2. `python3 lancering/byg.py ../pakke` laver den rigtige. Den fjerner `noindex`, laver 404-siden og kontrollerer links, billeder, film, viderestillinger, sitemap, canonical, hreflang og struktureret data. Er der en fejl, laves der ingen zip.
3. Pak zip-filen ud i webhotellets webmappe. Filen `.htaccess` (kopi af `lancering/htaccess`) skal med. Den virker på Apache og LiteSpeed.
4. `python3 lancering/tjek.py https://nordic-marine.dk` prøver alle sider, de gamle adresser, https, og at film kommer hele frem. Brug `--test` på den midlertidige adresse.
5. Send `https://nordic-marine.dk/sitemap.xml` ind i Google Search Console og Bing Webmaster Tools.

Canonical, delingsbillede og struktureret data peger allerede på nordic-marine.dk. Ændres telefon, adresse eller medarbejdere, så ret det også i `application/ld+json` øverst i `index.html`.
