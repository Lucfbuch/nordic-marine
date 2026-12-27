# Nordic Marine: ny hjemmeside (udkast)

De engelske sider er ren HTML uden byggetrin. Den danske udgave laves af et lille script, se Sprog. Se siden lokalt med `python3 -m http.server` og åbn http://localhost:8000.

- `index.html`: forsiden. Åbningen med film i fuld skærm er standard. `?start=1` viser den anden åbning med filmen til højre.
- `ships-and-cargo.html`, `fishing-and-small-craft.html`, `offshore.html`, `wind-and-power.html`: en side pr. område med ydelser og instruktion.
- `insurers.html`, `services.html`, `cases.html`, `about.html`, `contact.html`, `privacy.html`: resten af siderne.
- Teksten står direkte i hver fil. Telefonnumre, menu og sidefod går igen på alle sider, så ret dem alle steder.
- Søg efter `UDKAST` for logopladser og cases, der skal udfyldes af firmaet. De vises kun med `?draft` i adressen.
- `assets/site.css` og `assets/site.js`: fælles udseende og funktion.
- `assets/photo/`: firmaets egne billeder.
- `assets/film/`: baggrundsfilm fra Adobe Stock, samlet i én fil til computer og én til telefon. De er licenseret til denne side og må ikke tages ud og bruges andre steder.
- `assets/logo/`, `assets/fonts/`: logo og skrifter (Libre Caslon og Libre Franklin, OFL).
- `sitemap.xml`, `robots.txt`: til Google og AI-søgning. `sitemap.xml` skrives af `sprog/byg.py`.
- `lancering/`: bygger den pakke, der lægges på webhotellet, og prøver den bagefter. Her ligger også reglerne, der sender den gamle sides adresser videre.

## Sprog

De engelske sider i roden er kilden. Den danske udgave ligger i `da/` og laves af `sprog/byg.py`. Ret aldrig i `da/`, for mappen bliver overskrevet.

- **Ret en engelsk sætning:** ret den i HTML-filen, og kør `python3 sprog/byg.py`. Scriptet viser de sætninger, der mangler dansk, og de gamle, der ikke bruges mere. Skriv den nye engelske sætning og den danske under i `sprog/da.txt`, og kør igen. Er noget ikke oversat, skrives der ingenting.
- **Ret en dansk sætning:** ret linjen i `sprog/da.txt`, og kør scriptet.
- **Tjek før du lægger noget op:** `python3 sprog/byg.py --tjek`.
- **Ny side:** sæt den ind i `SIDER` i `sprog/byg.py`, og kopiér de tre pladser `<!-- sprog:head -->`, `<!-- sprog:top -->` og `<!-- sprog:fod -->` fra en anden side. Scriptet fylder dem ud.
- **Nyt sprog:** sæt koden ind i `SIDER`, `SPROG` og `LOCALE` i `sprog/byg.py` og i `TEKST` i `assets/site.js`, og lav `sprog/<kode>.txt`.
- Kladdepladser (`data-draft`) kommer først med på dansk, når de er gjort synlige på engelsk.
- Siden skifter ikke selv sprog og husker ikke valget, så den kan undvære cookies.

## Ved lancering på nordic-marine.dk

Ret ikke i siderne før lancering. Scriptet laver en færdig pakke og rører ikke repoet:

1. `python3 lancering/byg.py ../pakke --test` laver en udgave til en midlertidig adresse, skjult for Google.
2. `python3 lancering/byg.py ../pakke` laver den rigtige. Den fjerner `noindex` og alle pladser med `data-draft`, laver 404-siden og kontrollerer links, sitemap, canonical, hreflang og struktureret data. Er der en fejl, laves der ingen zip.
3. Pak zip-filen ud i webhotellets webmappe. Filen `.htaccess` (kopi af `lancering/htaccess`) skal med. Den virker på Apache og LiteSpeed.
4. `python3 lancering/tjek.py https://nordic-marine.dk` prøver alle sider, de gamle adresser, https, og at film sendes i bidder. Brug `--test` på den midlertidige adresse.
5. Send `https://nordic-marine.dk/sitemap.xml` ind i Google Search Console og Bing Webmaster Tools.

Canonical, delingsbillede og struktureret data peger allerede på nordic-marine.dk. Ændres telefon, adresse eller medarbejdere, så ret det også i `application/ld+json` øverst i `index.html`.

## Pladser, der venter på firmaet (kun på `?draft`)

- `cases.html`: tabellen "More cases" med fast format (skibstype, skade, sted, bestilt af), uden kundenavne.
- `index.html` og `insurers.html`: to citatpladser under "What clients say".
- `about.html`: to linjers baggrund under hver surveyor.
- `insurers.html`: trinene "Conflict check" og "Preliminary report" i forløbet.
- `machinery-damage.html`: ny side om maskinskader. Den sender videre til `services.html` uden `?draft`. Når den er udfyldt: fjern linjen med `location.replace` i toppen, sæt den ind i `SIDER` i `sprog/byg.py`, og link til den fra `services.html`.

Alt er mærket "Example". Fjern `data-draft hidden` på et element, når indholdet er rigtigt og godkendt.
