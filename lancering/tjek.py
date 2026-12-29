#!/usr/bin/env python3
"""Prøver en side, der ligger på en server: sider, viderestillinger, film, komprimering og noindex.

    python3 lancering/tjek.py https://nordic-marine.dk
    python3 lancering/tjek.py https://test.nordic-marine.dk --test

Den henter hver side én gang og ændrer ingenting.
"""
import pathlib, sys, urllib.error, urllib.request
from urllib.parse import urljoin, urlsplit

sys.dont_write_bytecode = True
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / 'sprog'))
from byg import ROD, SIDER, SITE, SPROG, adresse  # noqa: E402

FLYTTET = {
    'insurance-claims': 'insurers.html', 'marine-services': 'services.html', 'services': 'services.html',
    'land-based-services': 'services.html', 'about-us': 'about.html', 'meet-the-team': 'about.html',
    'contact': 'contact.html', 'privacy-policy': 'privacy.html', 'cookie-policy': 'privacy.html',
}
VAEK = ['news/', 'news-title/', 'sample-page/', 'category/marine-news/', 'feed/']


class Bliv(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a):
        return None


AABN = urllib.request.build_opener(Bliv)


def hent(url, **h):
    try:
        r = AABN.open(urllib.request.Request(url, headers=h), timeout=20)
    except urllib.error.HTTPError as e:
        r = e
    return r.status, r.headers, r.read()


def main():
    arg = [a for a in sys.argv[1:] if not a.startswith('--')]
    if len(arg) != 1:
        sys.exit(__doc__)
    rod, test, fejl, antal = arg[0].rstrip('/') + '/', '--test' in sys.argv, [], 0

    def ok(betingelse, tekst):
        nonlocal antal
        antal += 1
        if not betingelse:
            fejl.append(tekst)

    def sender(fra, til):
        kode, h, _ = hent(fra)
        maal = urljoin(fra, h.get('Location', ''))
        ok(kode == 301 and maal == til, f'{fra}: gav {kode} {maal}, ventede 301 {til}')

    for side in SIDER:
        for k in SPROG:
            u = rod + adresse(side, k)[len(SITE):]
            kode, h, krop = hent(u)
            ok(kode == 200 and b'</html>' in krop, f'{u}: gav {kode}')
            skjult = b'content="noindex"' in krop or 'noindex' in h.get('X-Robots-Tag', '')
            ok(skjult == test, f'{u}: ' + ('kan findes af Google' if test else 'er skjult for Google'))
            ok(b'data-draft' not in krop, f'{u}: har kladdepladser')
    for gammel, ny in FLYTTET.items():
        for hale in ('/', ''):
            sender(rod + gammel + hale, rod + ny)
    sender(rod + 'index.html', rod)
    sender(rod + 'da/index.html', rod + 'da/')
    sender(rod + 'da', rod + 'da/')
    sender(rod + 'wp-sitemap.xml', rod + 'sitemap.xml')
    for u in VAEK:
        kode, _, krop = hent(rod + u)
        ok(kode == 410 and b'Page not found' in krop, f'{rod + u}: gav {kode}, ventede 410 med fejlsiden')
    for u in ('findes-ikke', 'da/findes/ikke.html'):
        kode, _, krop = hent(rod + u)
        ok(kode == 404 and b'Page not found' in krop, f'{rod + u}: gav {kode}, ventede 404 med fejlsiden')
    for f in ('fjord-l1', 'fjord-m1', 'fjord-m2'):
        kode, h, krop = hent(f'{rod}assets/film/{f}.bin')
        ok(kode == 200 and krop == (ROD / f'assets/film/{f}.bin').read_bytes(), f'{f}.bin: filmen kommer ikke hel frem ({kode})')
    for f in ('sitemap.xml', 'robots.txt', 'favicon.ico', 'assets/photo/ship-in-dock.jpg', 'assets/3d/trin-1.webp', 'assets/fonts/franklin-400.woff2'):
        kode, h, _ = hent(rod + f)
        ok(kode == 200, f'{f}: gav {kode}')
    kode, h, _ = hent(rod + 'assets/site.css', **{'Accept-Encoding': 'gzip, br'})
    ok(h.get('Content-Encoding') in ('gzip', 'br'), 'site.css sendes ukomprimeret')
    ok('max-age' in h.get('Cache-Control', ''), 'site.css har ingen Cache-Control')
    if not test:
        d = urlsplit(rod)
        if d.scheme == 'https' and d.netloc == urlsplit(SITE).netloc:
            for fra in (f'http://{d.netloc}/', f'http://www.{d.netloc}/', f'https://www.{d.netloc}/'):
                sender(fra + 'about.html', rod + 'about.html')
    print(f'{antal - len(fejl)} af {antal} i orden')
    if fejl:
        sys.exit('  ' + '\n  '.join(fejl))


if __name__ == '__main__':
    main()
