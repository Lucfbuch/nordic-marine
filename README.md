# Nordic Marine: ny hjemmeside (udkast)

Ren HTML uden byggetrin. Se siden lokalt med `python3 -m http.server` og åbn http://localhost:8000.

- `index.html`: forsiden. Åbningen med film i fuld skærm er standard. `?start=1` viser den anden åbning med filmen til højre.
- `ships-and-cargo.html`, `fishing-and-small-craft.html`, `offshore.html`, `wind-and-power.html`: en side pr. område med ydelser og instruktion.
- `insurers.html`, `services.html`, `cases.html`, `about.html`, `contact.html`, `privacy.html`: resten af siderne.
- Teksten står direkte i hver fil. Telefonnumre, menu og sidefod går igen på alle sider, så ret dem alle steder.
- Søg efter `UDKAST` for logopladser og cases, der skal udfyldes af firmaet. De vises kun med `?draft` i adressen.
- `assets/site.css` og `assets/site.js`: fælles udseende og funktion.
- `assets/photo/`: firmaets egne billeder.
- `assets/film/`: baggrundsfilm fra Adobe Stock, samlet i én fil til computer og én til telefon. De er licenseret til denne side og må ikke tages ud og bruges andre steder.
- `assets/logo/`, `assets/fonts/`: logo og skrifter (Libre Caslon og Libre Franklin, OFL).
- `sitemap.xml`, `robots.txt`: til Google og AI-søgning. Kommer der en ny side, skal den ind i `sitemap.xml`.
- `.htaccess`: sender den gamle sides adresser videre til de nye. Virker kun på et webhotel med LiteSpeed eller Apache.

## Ved lancering på nordic-marine.dk

1. Fjern linjen `<meta name="robots" content="noindex">` på alle sider. Den holder siden ude af Google, så længe den er et udkast.
2. Prøv de gamle adresser, fx `/insurance-claims/`, og se, at de fører til den rigtige nye side.
3. Send `https://nordic-marine.dk/sitemap.xml` ind i Google Search Console og Bing Webmaster Tools.

Canonical, delingsbillede og struktureret data peger allerede på nordic-marine.dk. Ændres telefon, adresse eller medarbejdere, så ret det også i `application/ld+json` øverst i `index.html`.

## Pladser, der venter på firmaet (kun på `?draft`)

- `cases.html`: tabellen "More cases" med fast format (skibstype, skade, sted, bestilt af), uden kundenavne.
- `index.html` og `insurers.html`: to citatpladser under "What clients say".
- `about.html`: to linjers baggrund under hver surveyor.
- `insurers.html`: trinene "Conflict check" og "Preliminary report" i forløbet.
- `machinery-damage.html`: ny side om maskinskader. Den sender videre til `services.html` uden `?draft`. Når den er udfyldt: fjern linjen med `location.replace` i toppen, sæt den i `sitemap.xml`, og link til den fra `services.html`.

Alt er mærket "Example". Fjern `data-draft hidden` på et element, når indholdet er rigtigt og godkendt.
