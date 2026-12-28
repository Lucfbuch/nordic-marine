#!/usr/bin/env python3
"""Pakker filmene til siden, så de starter med det samme.

    python3 vaerktoej/filmpak.py <mappe med navn.mp4 og navn-m.mp4> [navn ...]

Uden navne pakkes alle film i mappen. Hver film bliver til fire filer i assets/film/:
navn-l1.bin (computer: stillbillede og de første ca. 1,5 sekunder) og navn-l2.bin (resten), og det samme med m til telefon.
Stillbilledet tages fra filmens første billede. Kræver ffmpeg med libwebp.

Bagefter sættes en ny version ind i film.js og på alle sider, og de sider, der åbner med en film, får den lille linje i <head>,
der henter filmens begyndelse, før resten af siden er læst.
    python3 vaerktoej/filmpak.py --sider     sætter kun version og linjen i <head>
"""
import glob, hashlib, json, os, re, struct, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

ROD = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
UD = ROD + 'assets/film/'
START = 1.5      # sekunder i den første fil
STYKKE = 0.4     # sekunder pr. stykke


def koer(*a):
    return subprocess.run(a, check=True, capture_output=True).stdout


def bokse(b):
    i = 0
    while i < len(b):
        n, t = struct.unpack('>I4s', b[i:i + 8])
        if n == 1:
            n = struct.unpack('>Q', b[i + 8:i + 16])[0]
        yield t.decode('latin1'), i, i + n
        i += n


def pak(kilde, navn, slags):
    fil = os.path.join(kilde, navn + ('' if slags == 'l' else '-m') + '.mp4')
    info = json.loads(koer('ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                           'stream=pix_fmt,duration', '-of', 'json', fil))['streams'][0]
    # Safari og telefoner kan kun afspille yuv420p. Andre formater kodes om, resten kopieres uden tab.
    kode = ['-c', 'copy'] if info['pix_fmt'] == 'yuv420p' else \
        ['-c:v', 'libx264', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-preset', 'slow', '-crf', '23' if slags == 'l' else '25']
    with tempfile.TemporaryDirectory() as t:
        koer('ffmpeg', '-v', 'error', '-y', '-i', fil, '-an', *kode, '-frag_duration', str(int(STYKKE * 1e6)),
             '-movflags', '+empty_moov+default_base_moof+negative_cts_offsets+skip_trailer', t + '/f.mp4')
        film = open(t + '/f.mp4', 'rb').read()
        koer('ffmpeg', '-v', 'error', '-y', '-i', fil, '-frames:v', '1', '-vf',
             'scale=%d:-2:flags=lanczos' % (1600 if slags == 'l' else 960),
             '-c:v', 'libwebp', '-quality', '72', t + '/s.webp')
        still = open(t + '/s.webp', 'rb').read()
    a = film.index(b'avcC')
    codec = 'avc1.' + film[a + 5:a + 8].hex()
    moof = [i for t_, i, _ in bokse(film) if t_ == 'moof']
    skel = moof[min(round(START / STYKKE), len(moof) - 1)]
    hoved = json.dumps({'s': len(still), 'b': len(film), 'h': skel, 'd': float(info['duration']), 'c': codec},
                       separators=(',', ':')).encode()
    open(UD + '%s-%s1.bin' % (navn, slags), 'wb').write(struct.pack('<I', len(hoved)) + hoved + still + film[:skel])
    open(UD + '%s-%s2.bin' % (navn, slags), 'wb').write(film[skel:])
    return '%-18s %s  start %4d KB (billede %3d)  resten %5d KB  %s' % (
        navn, slags, (skel + len(still)) // 1000, len(still) // 1000, (len(film) - skel) // 1000, codec)


# Kører øverst i <head>. data-src skrives om af sprog/byg.py og kladdens script, så den passer i undermapper.
# Ingen < i linjen: sprog/byg.py læser det som et tag, og så går den danske side i stykker.
HEAD = ('<script data-src="assets/film/%s">(function(s){var c=navigator.connection||{},'
        "k=matchMedia('(max-width: 760px)').matches||4>c.downlink?'m':'l',u=s.getAttribute('data-src');"
        "window.FILM0={k:k,n:u.split('/').pop(),t:performance.now(),r:fetch(u+'-'+k+'1.bin?v=%s')};"
        'window.FILM0.r.catch(function(){})})(document.currentScript)</script>\n')


def sider():
    h = hashlib.sha256()
    for f in sorted(glob.glob(UD + '*.bin')):
        h.update(os.path.basename(f).encode() + open(f, 'rb').read())
    v = h.hexdigest()[:8]
    js = open(UD + 'film.js', encoding='utf-8').read()
    ny = re.sub(r"V='[0-9a-f]*'", "V='%s'" % v, js)
    open(UD + 'film.js', 'w', encoding='utf-8').write(ny)
    jv = hashlib.sha256(ny.encode()).hexdigest()[:8]
    for f in sorted(glob.glob(ROD + '*.html') + glob.glob(ROD + 'kladde/*/*.html')):
        s = foer = open(f, encoding='utf-8').read()
        kladde = '/kladde/' in f
        if kladde:      # kladden vælger selv sin første film; kun versionen skiftes
            s = re.sub(r"1\.bin\?v=[0-9a-f]+", '1.bin?v=' + v, s)
        else:
            s = re.sub(r'<script data-src="assets/film/.*?</script>\n', '', s)
            m = re.search(r'<video data-film="([^"]+)"', s)
            if m:
                s = re.sub(r'(<meta name="viewport"[^>]*>\n)', lambda x: x.group(1) + HEAD % (m.group(1), v), s, count=1)
                assert 'data-src="assets/film/' in s, f
        s = re.sub(r'(assets/film/film\.js)(\?v=[0-9a-f]+)?', r'\1?v=' + jv, s)
        if s != foer:
            open(f, 'w', encoding='utf-8').write(s)
    print('version', v, 'film.js', jv)


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    if a[0] != '--sider':
        navne = a[1:]
        if not navne:
            navne = sorted(os.path.basename(f)[:-6] for f in glob.glob(a[0] + '/*-m.mp4'))
        with ThreadPoolExecutor(2) as p:
            for r in p.map(lambda x: pak(a[0], *x), [(n, s) for n in navne for s in 'lm']):
                print(r)
    sider()
