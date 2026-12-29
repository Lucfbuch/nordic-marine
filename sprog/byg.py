#!/usr/bin/env python3
"""Laver de andre sprogudgaver ud fra de engelske sider.

    python3 sprog/byg.py            byg alle sprog og ret sprogvælger, hreflang og sitemap
    python3 sprog/byg.py --tjek     skriv ingenting, sig kun, om noget mangler eller er forældet

De engelske sider i roden er kilden. Oversættelserne står i sprog/<kode>.txt, engelsk
linje først og oversættelsen under. Mangler en sætning, stopper scriptet og viser den.
Ret aldrig i mapperne med de færdige sprog, fx da/. De bliver overskrevet.
"""
import html, json, pathlib, re, sys
from urllib.parse import quote, unquote

ROD = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://nordic-marine.dk/'

# Side -> adresse på hvert sprog. En ny side skal ind her.
SIDER = {
    'index.html':                   {'da': 'index.html'},
    'insurers.html':                {'da': 'forsikring.html'},
    'lawyers.html':                 {'da': 'advokater.html'},
    'owners.html':                  {'da': 'ejere.html'},
    'services.html':                {'da': 'ydelser.html'},
    'ships-and-cargo.html':         {'da': 'skibe-og-last.html'},
    'fishing-vessels.html':         {'da': 'fiskefartoejer.html'},
    'yachts-and-small-craft.html':  {'da': 'lystbaade-og-mindre-fartoejer.html'},
    'offshore.html':                {'da': 'offshore.html'},
    'cranes.html':                  {'da': 'kraner.html'},
    'combined-heat-and-power.html': {'da': 'kraftvarmevaerker.html'},
    'wind-turbines.html':           {'da': 'vindmoeller.html'},
    'fish-farms.html':              {'da': 'havbrug-og-dambrug.html'},
    'construction-and-industrial-machinery.html': {'da': 'entreprenoer-og-industrimaskiner.html'},
    'hull-and-machinery-damage.html': {'da': 'kasko-og-maskinskader.html'},
    'cargo-damage.html':            {'da': 'lastskader.html'},
    'repair-invoice-review.html':   {'da': 'regningsgennemgang.html'},
    'cases.html':                   {'da': 'sager.html'},
    'about.html':                   {'da': 'om.html'},
    'contact.html':                 {'da': 'kontakt.html'},
    'privacy.html':                 {'da': 'privatliv.html'},
}
# Gamle adresser, der sender videre: gammel engelsk adresse -> (den nye side, den gamle adresse på hvert sprog)
VIDERE = {
    'fishing-and-small-craft.html': ('fishing-vessels.html', {'da': 'fiskeri-og-mindre-fartoejer.html'}),
    'wind-and-power.html':          ('wind-turbines.html', {'da': 'vind-og-energi.html'}),
}
FLYTTET = {'en': 'This page has moved.', 'da': 'Siden er flyttet.'}
# Kode -> sprogets eget navn. Et nyt sprog skal ind her, i SIDER, i sprog/<kode>.txt og i TEKST øverst i assets/site.js.
SPROG = {'en': 'English', 'da': 'Dansk'}
# Ordet foran sproget for skærmlæsere. Et nyt sprog skal også have et flag i assets/site.css (.flag.<kode>)
SPROGORD = {'en': 'Language', 'da': 'Sprog'}
LOCALE = {'en': 'en_GB', 'da': 'da_DK'}
# Links ud af huset, der har en udgave på sproget
LINKS = {'da': {'https://www.datatilsynet.dk/english': 'https://www.datatilsynet.dk/'}}
ANDRE = [k for k in SPROG if k != 'en']

INLINE = {'a', 'b', 'strong', 'em', 'small', 'br', 'span', 'i'}
TOMME = {'meta', 'link', 'img', 'br', 'source', 'input', 'hr', 'path', 'circle', 'ellipse', 'rect'}
ATTR = re.compile(r'(\b(?:alt|aria-label|data-l)=")([^"]*)(")')
TAG = re.compile(r'<!--.*?-->|<[^>]+>', re.S)
LD_FELTER = {'name', 'description', 'jobTitle', 'serviceType', 'contactType', 'knowsAbout'}
# Navne, numre og adresser, der er ens på alle sprog
ENS = re.compile(r'^(?:[\W\d]*|\+45[\d ]+|[a-z]+@nordic-marine\.dk|Nordic Marine(?: Consult A/S)?|CVR \d+|© Nordic Marine Consult A/S'
                 r'|[A-D]|LPP|T|Søren Meyer|Johnny L\. Pedersen|Christian S\. Meyer|Sanna Meyer|datatilsynet\.dk|TV 2 Fyn|Maritime Danmark)$')


def navn(tag):
    m = re.match(r'</?([a-zA-Z0-9]+)', tag)
    return m.group(1).lower() if m else ''


def pak(s):
    return re.sub(r'\s+', ' ', s).strip()


class Ordbog:
    """sprog/<kode>.txt: blokke med to linjer, engelsk og oversættelse. Linjer med # er overskrifter."""

    def __init__(self, kode):
        self.fil = ROD / 'sprog' / (kode + '.txt')
        self.par, self.brugt, self.mangler = {}, set(), {}
        for blok in re.split(r'\n\s*\n', self.fil.read_text('utf-8') if self.fil.exists() else ''):
            l = [x.strip() for x in blok.splitlines() if x.strip() and not x.lstrip().startswith('#')]
            if not l:
                continue
            if len(l) != 2:
                sys.exit(f'{self.fil.name}: der skal være præcis to linjer her:\n  ' + '\n  '.join(l))
            if self.par.get(l[0], l[1]) != l[1]:
                sys.exit(f'{self.fil.name}: står to gange med forskellig oversættelse:\n  {l[0]}')
            self.par[l[0]] = l[1]

    def __call__(self, tekst, side):
        t = pak(html.unescape(tekst))
        if ENS.match(t):
            return t
        if t in self.par:
            self.brugt.add(t)
            return self.par[t]
        self.mangler.setdefault(t, side)
        return t


def uden_kladde(s):
    """Tager pladser med data-draft ud. De oversættes først, når indholdet er rigtigt."""
    while True:
        m = re.search(r'[ \t]*<([a-z0-9]+)\b[^>]*\bdata-draft\b[^>]*>', s)
        if not m:
            break
        dybde, i = 1, m.end()
        for t in re.finditer(r'<(/?)%s\b[^>]*>' % m.group(1), s[m.end():]):
            dybde += -1 if t.group(1) else 1
            if not dybde:
                i = m.end() + t.end()
                break
        s = s[:m.start()] + s[i:].lstrip('\n')
    return re.sub(r'[ \t]*<!-- UDKAST.*?-->\n?', '', s, flags=re.S)


def traad(led):
    """Samler tags i træ: ('tekst', t), ('el', start, børn, slut) eller ('raa', tag), når start eller slut ligger uden for stumpen."""
    stak = [[None, []]]
    for slags, v in led:
        if slags == 'tekst':
            stak[-1][1].append(('tekst', v))
        elif navn(v) in TOMME:
            stak[-1][1].append(('el', v, None, ''))
        elif not v.startswith('</'):
            stak.append([v, []])
        elif len(stak) > 1:
            start, boern = stak.pop()
            stak[-1][1].append(('el', start, boern, v))
        else:
            stak[-1][1].append(('raa', v))
    while len(stak) > 1:
        start, boern = stak.pop()
        stak[-1][1] += [('raa', start)] + boern
    return stak[0][1]


def raat(k):
    return k[1] if k[0] != 'el' else k[1] + ''.join(raat(x) for x in k[2] or []) + k[3]


def oversaet_stump(knuder, t, side):
    """Hele sætningen oversættes samlet, så links midt i en sætning følger med."""
    ud, gruppe = '', []

    def toem():
        nonlocal ud
        if any(k[0] == 'tekst' and k[1].strip() for k in gruppe):
            ud += saetning(gruppe, t, side)
        else:
            for k in gruppe:
                ud += k[1] + oversaet_stump(k[2], t, side) + k[3] if k[0] == 'el' and k[2] is not None else raat(k)
        gruppe.clear()
    for k in knuder:
        if k[0] == 'raa':
            toem()
            ud += k[1]
        elif k[0] == 'el' and navn(k[1]) in ('small', 'em'):
            toem()
            ud += k[1] + oversaet_stump(k[2], t, side) + k[3]
        else:
            gruppe.append(k)
    toem()
    return ud


def saetning(gruppe, t, side):
    """Tags vises uden attributter i ordbogen og får dem tilbage bagefter."""
    kilde, aegte = ''.join(raat(k) for k in gruppe), {}
    for tag in re.findall(r'<[a-zA-Z][^>]*>', kilde):
        aegte.setdefault(navn(tag), []).append(tag)
    foer, midt, efter = re.match(r'(\s*)(.*?)(\s*)$', re.sub(r'<([a-zA-Z0-9]+)[^>]*>', r'<\1>', kilde), re.S).groups()
    ny = re.sub(r'&(?!\w+;)', '&amp;', t(midt, side))

    def tilbage(x):
        n = navn(x.group(0))
        if not aegte.get(n):
            sys.exit(f'{t.fil.name}: for mange <{n}> i oversættelsen af:\n  {pak(midt)}')
        return aegte[n].pop(0)
    ny = re.sub(r'<[a-z0-9]+>', tilbage, ny)
    if any(aegte.values()):
        sys.exit(f'{t.fil.name}: der mangler et tag i oversættelsen af:\n  {pak(midt)}')
    return foer + ny + efter


def oversaet_mail(href, t, side):
    adr, sep, q = html.unescape(href).partition('?')
    if not sep:
        return href
    ud = []
    for p in q.split('&'):
        k, _, v = p.partition('=')
        linjer = []
        for l in unquote(v).split('\r\n'):
            kolon = l.rstrip().endswith(':')
            linjer.append(t(l.rstrip().rstrip(':'), side) + ': ' if kolon else (t(l, side) if l.strip() else l))
        ud.append(k + '=' + quote('\r\n'.join(linjer), safe=''))
    return adr + '?' + '&amp;'.join(ud)


def adresse(side, kode):
    """Sidens fulde adresse, når den ligger på nordic-marine.dk"""
    f = side if kode == 'en' else SIDER[side][kode]
    return SITE + ('' if kode == 'en' else kode + '/') + ('' if f == 'index.html' else f)


def fil(side, kode):
    return side if kode == 'en' else f'{kode}/{SIDER[side][kode]}'


def felt(s, navn_, ny):
    """Skifter indholdet mellem <!-- sprog:navn --> og <!-- /sprog:navn -->"""
    return re.sub(r'(<!-- sprog:%s -->).*?(<!-- /sprog:%s -->)' % (navn_, navn_), lambda m: m.group(1) + ny + m.group(2), s, flags=re.S)


def vaelger(s, side, kode):
    op = '' if kode == 'en' else '../'
    links = [(k, op + fil(side, k)) for k in SPROG if k != kode]
    head = ''.join(f'\n<link rel="alternate" hreflang="{k}" href="{adresse(side, k)}">' for k in SPROG)
    head += f'\n<link rel="alternate" hreflang="x-default" href="{adresse(side, "en")}">'
    head += f'\n<meta property="og:locale" content="{LOCALE[kode]}">'
    head += ''.join(f'\n<meta property="og:locale:alternate" content="{LOCALE[k]}">' for k in SPROG if k != kode) + '\n'
    s = felt(s, 'head', head)
    adr = dict(links)

    def punkt(k):
        ind = f'<i class="flag {k}"></i><span>{SPROG[k]}</span>'
        return f'<li><b aria-current="true">{ind}</b></li>' if k == kode else f'<li><a href="{adr[k]}" hreflang="{k}" lang="{k}">{ind}</a></li>'
    liste = '<ul role="list">' + ''.join(punkt(k) for k in SPROG) + '</ul>'
    a = f'<details class="sprogv"><summary aria-label="{SPROGORD[kode]}: {SPROG[kode]}"><i class="flag {kode}"></i><span>{SPROG[kode]}</span></summary>{liste}</details>'
    # Telefonens menu viser sprogene i en række uden liste
    s = felt(s, 'menu', f'<div class="sprogr" role="group" aria-label="{SPROGORD[kode]}">{liste}</div>')
    s = felt(s, 'top', a)
    return felt(s, 'fod', ''.join(f'<li><a href="{h}" hreflang="{k}" lang="{k}">{SPROG[k]}</a></li>' for k, h in links))


def videre(ny, kode):
    """En lille side på en gammel adresse, der sender videre til den nye"""
    return (f'<!doctype html>\n<!-- Lavet af sprog/byg.py: gammel adresse, der sender videre. Ret i VIDERE i sprog/byg.py -->\n'
            f'<html lang="{kode}">\n<head>\n<meta charset="utf-8">\n<title>Nordic Marine</title>\n<meta name="robots" content="noindex">\n'
            f'<link rel="canonical" href="{adresse(ny, kode)}">\n<meta http-equiv="refresh" content="0; url={fil(ny, kode).split("/")[-1]}">\n</head>\n'
            f'<body>\n<p><a href="{fil(ny, kode).split("/")[-1]}">{FLYTTET[kode]}</a></p>\n</body>\n</html>\n')


def oversaet_ld(o, t, side, kode, noegle=''):
    if isinstance(o, dict):
        fast = o.get('@type') in ('Person', 'WebSite') or str(o.get('@id', '')).endswith('#firm')
        return {k: v if (k == 'name' and fast) or k == '@id' else oversaet_ld(v, t, side, kode, k) for k, v in o.items()}
    if isinstance(o, list):
        return [oversaet_ld(v, t, side, kode, noegle) for v in o]
    if noegle in LD_FELTER:
        return t(o, side)
    if noegle == 'inLanguage':
        return kode
    if noegle in ('url', 'item') and isinstance(o, str):
        for s in SIDER:
            if o == adresse(s, 'en'):
                return adresse(s, kode)
    return o


def byg(side, kode, t):
    s = uden_kladde((ROD / side).read_text('utf-8'))
    for f in ('head', 'top', 'menu', 'fod'):
        s = felt(s, f, '')
    s = s.replace('<html lang="en">', f'<html lang="{kode}">', 1)
    s = re.sub(r'<!doctype html>\n', f'<!doctype html>\n<!-- Lavet af sprog/byg.py ud fra {side}. Ret ikke her, men i sprog/{kode}.txt -->\n', s, count=1)
    s = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m.group(1) + adresse(side, kode), s)

    def ld(m):
        d = json.loads(m.group(2))
        d = oversaet_ld(d, t, side, kode)
        # Firmaet er det samme på alle sprog, så dets adresse og id skifter ikke
        for g in d['@graph']:
            if str(g.get('@id', '')).endswith('#firm'):
                g['url'] = SITE
            if g.get('@type') == 'WebSite':
                g['@id'], g['url'] = SITE + kode + '/#site', SITE + kode + '/'
            if 'provider' in g:
                g['provider']['url'] = SITE
        return m.group(1) + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + m.group(3)
    s = re.sub(r'(<script type="application/ld\+json">\n)(.*?)(\n</script>)', ld, s, flags=re.S)
    s = re.sub(r'(<meta (?:name="description"|property="og:(?:title|description|image:alt)") content=")([^"]*)(")',
               lambda m: m.group(1) + html.escape(t(m.group(2), side)) + m.group(3), s)

    ud, led, pos, gem = [], [], 0, ''

    def toem():
        if led:
            ud.append(oversaet_stump(traad(led), t, side))
            led.clear()
    for m in TAG.finditer(s):
        tekst, tag = s[pos:m.start()], m.group(0)
        pos = m.end()
        if gem:
            ud.append(tekst + tag)
            if tag == f'</{gem}>':
                gem = ''
            continue
        if tekst:
            led.append(('tekst', tekst))
        if tag.startswith('<!--'):
            toem()
            ud.append(tag)
            continue
        tag = ATTR.sub(lambda a: a.group(1) + html.escape(t(a.group(2), side)) + a.group(3) if a.group(2) else a.group(0), tag)
        tag = re.sub(r'(href=")(mailto:[^"]*)', lambda a: a.group(1) + oversaet_mail(a.group(2), t, side), tag)
        tag = re.sub(r'(href=")([\w-]+\.html)', lambda a: a.group(1) + (SIDER[a.group(2)][kode] if a.group(2) in SIDER else '../' + a.group(2)), tag)
        tag = re.sub(r'((?:href|src)=")(assets/)', r'\1../\2', tag)
        tag = re.sub(r'(srcset=")([^"]*)', lambda a: a.group(1) + re.sub(r'(^|,\s*)(assets/)', r'\1../\2', a.group(2)), tag)
        for fra, til in LINKS.get(kode, {}).items():
            tag = tag.replace(f'"{fra}"', f'"{til}"')
        if navn(tag) in INLINE:
            led.append(('tag', tag))
        else:
            toem()
            ud.append(tag)
            if navn(tag) in ('script', 'style', 'svg') and not tag.startswith('</'):
                gem = navn(tag)
    toem()
    ud.append(s[pos:])
    return vaelger(''.join(ud), side, kode)


def main():
    tjek, filer, fejl = '--tjek' in sys.argv, {}, False
    for side in SIDER:
        s = (ROD / side).read_text('utf-8')
        for f in ('head', 'top', 'menu', 'fod'):
            if f'<!-- sprog:{f} -->' not in s:
                sys.exit(f'{side}: pladsen <!-- sprog:{f} --><!-- /sprog:{f} --> mangler')
        filer[side] = vaelger(s, side, 'en')
    for kode in ANDRE:
        t = Ordbog(kode)
        for side in SIDER:
            filer[fil(side, kode)] = byg(side, kode, t)
        if t.mangler:
            fejl = True
            print(f'\nMangler i sprog/{kode}.txt ({len(t.mangler)}). Sæt dem ind med oversættelsen på linjen under:\n')
            for tekst, side in t.mangler.items():
                print(f'# {side}\n{tekst}\n')
        doede = [x for x in t.par if x not in t.brugt]
        if doede:
            print(f'\nStår i sprog/{kode}.txt, men bruges ikke mere (den engelske sætning er nok ændret):')
            for x in doede:
                print(f'  {x}\n    {t.par[x]}')
    kort = '<?xml version="1.0" encoding="UTF-8"?>\n<!-- Lavet af sprog/byg.py -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
    for kode in SPROG:
        for side in SIDER:
            kort += f'  <url><loc>{adresse(side, kode)}</loc>' + ''.join(
                f'<xhtml:link rel="alternate" hreflang="{k}" href="{adresse(side, k)}"/>' for k in SPROG) + \
                f'<xhtml:link rel="alternate" hreflang="x-default" href="{adresse(side, "en")}"/></url>\n'
    filer['sitemap.xml'] = kort + '</urlset>\n'
    for gl, (ny, andre) in VIDERE.items():
        filer[gl] = videre(ny, 'en')
        for kode in ANDRE:
            filer[f'{kode}/{andre[kode]}'] = videre(ny, kode)
    if fejl:
        sys.exit('\nIntet er skrevet, før de manglende sætninger er oversat.')
    aendret = [f for f, s in filer.items() if not (ROD / f).exists() or (ROD / f).read_text('utf-8') != s]
    if tjek:
        if aendret:
            sys.exit('Forældet, kør python3 sprog/byg.py:\n  ' + '\n  '.join(aendret))
        return print('Alle sprog er opdaterede.')
    for f in aendret:
        (ROD / f).parent.mkdir(exist_ok=True)
        (ROD / f).write_text(filer[f], 'utf-8')
    print('Skrevet: ' + (', '.join(aendret) or 'intet, alt var opdateret'))


if __name__ == '__main__':
    main()
