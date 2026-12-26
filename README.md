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
- Siderne har `noindex`, så længe det er et udkast. Linjen fjernes ved lancering.
