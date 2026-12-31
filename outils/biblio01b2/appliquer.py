"""Textes de la 01B.2 dans les 20 langues (outils/biblio01b2/textes.txt, écrits par IA, sans relecture humaine) : affichage des degrés, promesses excessives retirées. Peut être relancé.
Usage : python3 outils/biblio01b2/appliquer.py   puis node outils/langues/construire.mjs"""
import json, pathlib, re
R = pathlib.Path(__file__).resolve().parents[2]
def poser(d, chemin, v):
    for k in chemin[:-1]: d = d[k]
    d[chemin[-1]] = v
def ecrire(p, f):
    a = p.read_text(); d = json.loads(a); f(d)
    for o in (dict(indent=2), dict(indent=1), dict(separators=(',', ':')), dict()):
        for fin in ('', '\n'):
            if json.dumps(json.loads(a), ensure_ascii=False, **o) + fin == a: return p.write_text(json.dumps(d, ensure_ascii=False, **o) + fin)
    # mise en forme à la main : on ne touche que les chaînes changées
    x, y = [], []
    def voir(u, v):
        if isinstance(u, str): u != v and (x.append(u), y.append(v))
        elif isinstance(u, dict): assert u.keys() == v.keys(), p; [voir(u[k], v[k]) for k in u]
        elif isinstance(u, list): [voir(i, j) for i, j in zip(u, v)]
    voir(json.loads(a), d); q = lambda s: json.dumps(s, ensure_ascii=False)
    for u, v in zip(x, y): assert a.count(q(u)) == 1, (p, u); a = a.replace(q(u), q(v))
    assert json.loads(a) == d; p.write_text(a)
# « le plus grand spécialiste contemporain » : jugement de valeur sans source, retiré ; rien n'est ajouté
SUPERLATIF = {'fr': ', le plus grand muhaddith contemporain,', 'en': ', the greatest contemporary muhaddith,', 'ar': '، أكبر محدّث معاصر،', 'es': ', el más grande muhaddith contemporáneo,', 'pt': ', o maior muhaddith contemporâneo,', 'id': ', ahli hadis terbesar masa kini,', 'ur': 'موجودہ دور کے سب سے بڑے محدث ', 'bn': 'সমকালীন যুগের সবচেয়ে বড় মুহাদ্দিস ', 'ms': ', ahli hadis terbesar zaman ini,', 'ha': ', babban malamin hadisi na zamaninmu,', 'hi': 'आज के दौर के सबसे बड़े मुहद्दिस ', 'tr': 'Çağımızın en büyük muhaddisi ', 'fa': '، بزرگ‌ترین محدث معاصر،', 'sw': ', mwanahadithi mkubwa zaidi wa zama hizi,', 'zh-Hans': '当代最伟大的圣训学家', 'zh-Hant': '當代最偉大的聖訓學家', 'ru': ', крупнейшего хадисоведа нашего времени,', 'de': ', dem größten Hadithgelehrten der Gegenwart,', 'nl': ', de grootste hadithgeleerde van deze tijd,', 'it': ', il più grande esperto di hadith contemporaneo,'}
def phrases(s): return [x for x in re.findall(r'.+?(?:[.。।۔](?=\s|$|[^\s\d])|$)', s) if x.strip()]
for l in (R / 'outils/biblio01b2/textes.txt').read_text().splitlines():
    c, *t = l.split('|'); assert len(t) == 11, c; st, cat, hs, hi, ef, sira, anb, non, voir, ar, cons = t
    def lang(d):
        fin = phrases(d['catDetailDesc'])[-1].strip(); d.update(status=st, hadithsSub=hs, hadithsIntro=hi, expFooter=ef, catDetailDesc=cat + ('' if c.startswith('zh') else ' ') + fin); d['catIntros']['sira'][1] = sira; d['catIntros']['anbiya'][1] = anb
    ecrire(R / f'langues/{c}.json', lang)
    im = json.loads((R / f'assets/imam/textes/{c}.json').read_text()); prob = (R / f'outils/biblio01b/textes/{c}.txt').read_text().splitlines()[9]
    ecrire(R / f'assets/livres/textes/{c}.json', lambda d: d.update(nonEtabli=non, avecReserve=im['reserve'], lireReserve=voir, arabeSeul=ar, consulter=cons))
    ecrire(R / f'assets/imam/textes/{c}.json', lambda d: d.update(probable=prob))
    def src(d): k = d['sources']['hadith/Irwa al-Ghalil']; p = phrases(k[0]); k[0] = p[0].strip()
    ecrire(R / f'contenus/{c}.json', src)
    def fiche(d):
        k = d['Irwa al-Ghalil']; s = SUPERLATIF[c]; k[0] = k[0].replace(s, '')
        if c == 'tr': k[0] = k[0][0].upper() + k[0][1:]
    ecrire(R / f'contenus/fiches/{c}.json', fiche)
