# Nordic Marine: ny hjemmeside (udkast)

De engelske sider er ren HTML uden byggetrin. Den danske udgave laves af et lille script, se Sprog. Se siden lokalt med `python3 -m http.server` og åbn http://localhost:8000.

- `index.html`: forsiden. Åbningen med film i fuld skærm er standard. `?start=1` viser den anden åbning med filmen til højre.
- `ships-and-cargo.html`, `fishing-and-small-craft.html`, `offshore.html`, `wind-and-power.html`: en side pr. område med ydelser og instruktion.
- `hull-and-machinery-damage.html`, `cargo-damage.html`, `repair-invoice-review.html`: en side pr. ydelse, skrevet til Google. Områdesiderne linker til dem.
- `owners.html`: siden til ejere. Den fører videre til områder og ydelser og skal ikke konkurrere med dem i Google. Knappen åbner en mail uden krav om skadenummer.
- `insurers.html`, `services.html`, `cases.html`, `about.html`, `contact.html`, `privacy.html`: resten af siderne.
- Teksten står direkte i hver fil. Telefonnumre, menu og sidefod går igen på alle sider, så ret dem alle steder.
- Siden viser ingen kundenavne, kundelogoer eller kundecitater (besluttet 27.12.2026: fortrolighed frem for kundeliste). Sager beskrives uden kundens navn.
- Søg efter `data-draft` for pladser, der venter på firmaet. De vises kun med `?draft` i adressen.
- `assets/site.css` og `assets/site.js`: fælles udseende og funktion.
- `assets/photo/`: firmaets egne billeder.
- `assets/film/`: baggrundsfilm fra Adobe Stock, samlet i én fil til computer og én til telefon. De er licenseret til denne side og må ikke tages ud og bruges andre steder.
- `assets/logo/`, `assets/fonts/`: logo og skrifter (Libre Caslon og Libre Franklin, OFL).
- `sitemap.xml`, `robots.txt`: til Google og AI-søgning. `sitemap.xml` skrives af `sprog/byg.py`.
- `.htaccess`: sender den gamle sides adresser videre til de nye. Virker kun på et webhotel med LiteSpeed eller Apache.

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

1. Fjern linjen `<meta name="robots" content="noindex">` på alle sider. Den holder siden ude af Google, så længe den er et udkast.
2. Prøv de gamle adresser, fx `/insurance-claims/`, og se, at de fører til den rigtige nye side.
3. Send `https://nordic-marine.dk/sitemap.xml` ind i Google Search Console og Bing Webmaster Tools.

Canonical, delingsbillede og struktureret data peger allerede på nordic-marine.dk. Ændres telefon, adresse eller medarbejdere, så ret det også i `application/ld+json` øverst i `index.html`.

## Pladser, der venter på firmaet (kun på `?draft`)

- `cases.html`: tabellen "More cases" med fast format (skibstype, skade, sted, bestilt af), uden kundenavne.
- `about.html`: to linjers baggrund under hver surveyor.
- `insurers.html`: trinene "Conflict check" og "Preliminary report" i forløbet.
- `owners.html`: linjen om, hvad firmaet gør, når ejer og forsikringsselskab er uenige.
- `hull-and-machinery-damage.html`, `cargo-damage.html`, `repair-invoice-review.html`: rækker mærket "To be filled in". Skriv svaret ind, fjern `data-draft hidden` og `class="ex"`, og kør `sprog/byg.py`.

Alt er mærket "Example". Fjern `data-draft hidden` på et element, når indholdet er rigtigt og godkendt.
