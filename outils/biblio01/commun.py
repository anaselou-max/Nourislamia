"""Lecture seule des livres. Rien ici n'écrit dans assets/, api/ ou contenus/."""
import glob, gzip, json, os, re, unicodedata
from functools import lru_cache
RACINE = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SORTIE = os.path.join(RACINE, 'docs/science/biblio-01/donnees')
MARQUES = re.compile('[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]')
LETTRES = re.compile('[^\u0621-\u064a ]+')


def lire(f):
    p = os.path.join(RACINE, f)
    return json.load(gzip.open(p) if f.endswith('.gz') else open(p, encoding='utf-8'))


@lru_cache(None)
def registre(): return lire('assets/livres/registre.json')


def unites(livre, langue='ar'):
    """Toutes les unités, dans l'ordre : [repère, genre, texte, brut]. genre k = titre, h = hadith, p = passage, t = tafsir."""
    out = []
    for f in sorted(glob.glob(os.path.join(RACINE, 'assets/livres', livre, langue, '*.json.gz'))):
        for u in json.load(gzip.open(f)): out.append(u)
    return out


def texte(u):
    """Le texte lu : pour un hadith, chaîne puis texte ; les degrés n'en font pas partie."""
    if u[1] == 'k': return u[2]
    return ' '.join(x for x in u[2:] if isinstance(x, str)).strip()


def norme(t):
    """Lettres seules, sans voyelles ni ponctuation : sert à comparer, jamais à afficher."""
    t = MARQUES.sub('', unicodedata.normalize('NFKC', t)).replace('صلى الله عليه وسلم', ' ')
    t = re.sub('[أإآٱ]', 'ا', t).replace('ى', 'ي').replace('ة', 'ه')
    return ' '.join(LETTRES.sub(' ', t).split())


def ecrire(nom, o):
    os.makedirs(SORTIE, exist_ok=True)
    with open(os.path.join(SORTIE, nom), 'w', encoding='utf-8') as s: s.write(json.dumps(o, ensure_ascii=False, indent=1) + '\n')


def ecrire_csv(nom, lignes, colonnes=None):
    import csv
    os.makedirs(SORTIE, exist_ok=True)
    with open(os.path.join(SORTIE, nom), 'w', encoding='utf-8-sig', newline='') as s:
        w = csv.DictWriter(s, colonnes or list(lignes[0])); w.writeheader()
        for l in lignes: w.writerow({k: (' ; '.join(map(str, v)) if isinstance(v, (list, tuple)) else v) for k, v in l.items()})
