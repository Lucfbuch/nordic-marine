#!/usr/bin/env python3
"""Bygger den pakke, der lægges på webhotellet, ud fra siderne i repoet.

    python3 lancering/byg.py UD            pakken til nordic-marine.dk
    python3 lancering/byg.py UD --test     samme side til en midlertidig adresse, skjult for Google

UD er en mappe uden for repoet. Pakken bliver til UD/nordic-marine/ og UD/nordic-marine.zip
(med --test: nordic-marine-test). Intet i repoet ændres.

Scriptet fjerner noindex og alle pladser med data-draft, laver 404-siden og kontrollerer
bagefter links, sitemap, canonical, hreflang og struktureret data. Er der en fejl, laves der ingen zip.
"""
import json, pathlib, re, shutil, subprocess, sys
from urllib.parse import urljoin, urlsplit

ROD = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROD / 'sprog'))
sys.dont_write_bytecode = True
from byg import SIDER, SITE, SPROG, adresse, fil, uden_kladde  # noqa: E402

NOINDEX = '<meta name="robots" content="noindex">\n'
FILM = {'.mp4', '.mov', '.webm', '.m4v'}


def ret_side(s, test):
    s = uden_kladde(s)
    if not test:
        s = s.replace(NOINDEX, '')
    # Forsiden linkes som mappe, så den kun har én adresse
    return re.sub(r'(href=")((?:\.\./|da/)?)index\.html(?=["#])', lambda m: m.group(1) + (m.group(2) or './'), s)


def side_404(test):
    """404-siden låner top og bund fra privacy.html. Den vises på alle adresser, så dens links er absolutte."""
    s = ret_side((ROD / 'privacy.html').read_text('utf-8'), test)
    s = re.sub(r'<main\b.*?</main>\n', lambda m: (ROD / 'lancering/404.html').read_text('utf-8'), s, flags=re.S)
    s = re.sub(r'<title>.*?</title>', '<title>Page not found | Nordic Marine</title>', s)
    s = re.sub(r'<script type="application/ld\+json">.*?</script>\n', '', s, flags=re.S)
    s = re.sub(r'<link rel="(?:canonical|alternate)"[^>]*>\n|<meta (?:name="(?:description|twitter:card)"|property="og:)[^>]*>\n', '', s)
    s = s.replace('da/privatliv.html', 'da/')
    if NOINDEX not in s:
        s = s.replace('<title>', NOINDEX + '<title>', 1)
    return re.sub(r'((?:href|src|srcset)="|(?<=w), )(?=(?:\./|da/|assets/|[\w-]+\.html))(?:\./)?', r'\1/', s)


def kontrol(ud, test):
    fejl = []
    html = {p.relative_to(ud).as_posix(): p.read_text('utf-8') for p in ud.rglob('*.html')}
    findes = {p.relative_to(ud).as_posix() for p in ud.rglob('*') if p.is_file()}

    def paa_disk(url):
        sti = urlsplit(url).path.lstrip('/')
        return (sti + 'index.html' if sti.endswith('/') or not sti else sti) in findes
    ventet = {fil(s, k): (s, k) for s in SIDER for k in SPROG}
    fejl += [f'{f}: mangler i pakken' for f in ventet if f not in html]
    for f, s in html.items():
        for ord_ in ('data-draft', 'UDKAST', 'github.io', 'class="ex"'):
            if ord_ in s:
                fejl.append(f'{f}: indeholder stadig {ord_}')
        if ('noindex' in s) != (test or f == '404.html'):
            fejl.append(f'{f}: noindex er forkert')
        her = SITE + f
        links = re.findall(r'\b(?:href|src|content)="([^"]+)"', s)
        links += [d.split()[0] for m in re.findall(r'srcset="([^"]+)"', s) for d in m.split(',')]
        for m in links:
            u = urljoin(her, m)
            if u.startswith(SITE) and re.match(r'https?:|[./\w-]+(\.\w+|/)(\?|#|$)', m) and not paa_disk(u):
                fejl.append(f'{f}: {m} findes ikke')
        for d in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
            for u in re.findall(r'"(%s[^"#]*)"' % re.escape(SITE), json.dumps(json.loads(d))):
                if not paa_disk(u):
                    fejl.append(f'{f}: struktureret data peger på {u}, som ikke findes')
        if f in ventet:
            side, kode = ventet[f]
            if f'<link rel="canonical" href="{adresse(side, kode)}">' not in s:
                fejl.append(f'{f}: canonical er forkert')
            for k in SPROG:
                if f'hreflang="{k}" href="{adresse(side, k)}"' not in s:
                    fejl.append(f'{f}: hreflang {k} er forkert')
        for film in set(re.findall(r'data-film="([^"]+)"', s)):
            fejl += [f'{f}: filmen {film}-{d}.bin mangler' for d in ('l1', 'l2', 'm1', 'm2') if f'assets/film/{film}-{d}.bin' not in findes]
    for m in re.findall(r'^RewriteRule \S+ (/\S*) \[R=301', (ud / '.htaccess').read_text('utf-8'), re.M):
        if not paa_disk(m):
            fejl.append(f'.htaccess: sender videre til {m}, som ikke findes i pakken')
    kort = set(re.findall(r'<loc>([^<]+)', (ud / 'sitemap.xml').read_text('utf-8')))
    if kort != {adresse(s, k) for s in SIDER for k in SPROG}:
        fejl.append('sitemap.xml passer ikke med siderne')
    fejl += [f'{f}: film må ikke ligge som løs fil (licens)' for f in findes if pathlib.Path(f).suffix.lower() in FILM]
    return fejl


def main():
    ledige = [a for a in sys.argv[1:] if not a.startswith('--')]
    if len(ledige) != 1:
        sys.exit(__doc__)
    test = '--test' in sys.argv
    rod_ud = pathlib.Path(ledige[0]).resolve()
    if rod_ud == ROD or ROD in rod_ud.parents:
        sys.exit('Vælg en mappe uden for repoet.')
    ud = rod_ud / ('nordic-marine-test' if test else 'nordic-marine')
    if subprocess.run([sys.executable, str(ROD / 'sprog/byg.py'), '--tjek']).returncode:
        sys.exit('Den danske udgave er ikke opdateret. Kør python3 sprog/byg.py først.')

    if ud.exists():
        if not (ud / 'sitemap.xml').exists():
            sys.exit(f'{ud} findes i forvejen og ligner ikke en pakke. Flyt den først.')
        shutil.rmtree(ud)
    ud.mkdir(parents=True)
    for side in SIDER:
        for kode in SPROG:
            til = ud / fil(side, kode)
            til.parent.mkdir(exist_ok=True)
            til.write_text(ret_side((ROD / fil(side, kode)).read_text('utf-8'), test), 'utf-8')
    (ud / '404.html').write_text(side_404(test), 'utf-8')
    shutil.copytree(ROD / 'assets', ud / 'assets')
    for f in ('robots.txt', 'sitemap.xml', 'favicon.ico'):
        shutil.copy(ROD / f, ud / f)
    regler = (ROD / 'lancering/htaccess').read_text('utf-8')
    if test:
        regler = re.sub(r'# KUN-LIVE\n.*?# /KUN-LIVE\n\n', '', regler, flags=re.S)
        regler += '\n# Testadresse: hold alt ude af Google\n<IfModule mod_headers.c>\n  Header set X-Robots-Tag "noindex"\n</IfModule>\n'
    else:
        regler = re.sub(r'# /?KUN-LIVE\n', '', regler)
    (ud / '.htaccess').write_text(regler, 'utf-8')

    fejl = kontrol(ud, test)
    if fejl:
        sys.exit('Ingen zip. Ret først:\n  ' + '\n  '.join(fejl))
    shutil.make_archive(str(ud), 'zip', ud)
    pladser = sum((ROD / s).read_text('utf-8').count('data-draft') for s in SIDER)
    print(f'Færdig: {ud}.zip')
    if pladser:
        print(f'{pladser} tomme pladser til firmaets indhold er taget ud af pakken (søg efter data-draft).')


if __name__ == '__main__':
    main()
