"""CORAN 04 — étape 3 : le passage est-il, signe pour signe, dans l'original du fournisseur ? Une seconde saisie du même ouvrage dit-elle la même chose ?
python3 outils/coran-citations/sources.py <dossier des sources> <var.json> <sortie.json>
Seconde saisie : Quran.com (commentaires), une autre numérisation. Elle est lue, jamais copiée dans le dépôt. Deux saisies d'accord ne prouvent pas ce que porte le manuscrit."""
import html, sys
sys.dont_write_bytecode = True
from commun import *
TABLES = dict(tabari='tafsir_tabary', baghawi='tafsir_baghawy', sadi='tafsir_saadi', ibnkathir='tafsir_katheer', muyassar='tafsir_moyassar')
SLUG = dict(tabari='ar-tafsir-al-tabari', baghawi='ar-tafsir-al-baghawi', sadi='ar-tafseer-al-saddi', ibnkathir='ar-tafsir-ibn-kathir', qurtubi='ar-tafseer-al-qurtubi')
SIGNES = re.compile('[\u064b-\u0652]')
def lisse(t):
    t = re.sub('¬[^¥]*¥', '', html.unescape(t)).replace('\\n', '').replace('\\', '').replace('{{صل}}', 'ﷺ')      # notes de l'éditeur, retirées à l'importation ; la formule de salutation y devient ﷺ
    return _lisse(re.sub('صل[ىّ\u064b-\u0652]* الله[\u064b-\u0652]* عليه[\u064b-\u0652]* وسل[\u064b-\u0652]*م[\u064b-\u0652]*', 'ﷺ', t))
_lisse = lambda t: re.sub(r'\s+', '', re.sub(r"<[^>]*>|'''?|\[\[(?:[^\]|]*\|)?|\]\]|[\u200b\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]", '', html.unescape(t)))
def fournisseurs(d, livres):
    q = sqlite3.connect(f'file:{d}/hf/quran.db?mode=ro', uri=True); F = {}
    h = lisse('\n'.join(' '.join(x or '' for x in l) for l in sqlite3.connect(f'file:{d}/npm/x/package/data/hadith.db?mode=ro', uri=True).execute('select narrator_prefix, content, narrator_postfix from hadith'))) if livres & {'bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah', 'malik', 'riyad', 'bulugh'} else ''
    for l in livres:
        if l in TABLES: F[l] = lisse('\n'.join(x[0] or '' for x in q.execute('select tafsir from ' + TABLES[l])))
        elif l in ('bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah', 'malik', 'riyad', 'bulugh'): F[l] = h
        else:
            f = f'{d}/wikisource-grands/{"zadmaad" if l == "tibb" else l}.json'; F[l] = lisse('\n'.join(x['texte'] for x in json.load(open(f, encoding='utf8')).values() if x)) if os.path.exists(f) else None
    chap = '\n'.join(' '.join(str(x or '') for x in l) for l in sqlite3.connect(f'file:{d}/npm/x/package/data/hadith.db?mode=ro', uri=True).execute('select title, intro from chapter')); return F, lisse(chap)
cle = lambda t: [lettres(m[0]) for m in mots(t) if lettres(m[0])]
def seconde(d, b, c={}):
    """La place est retrouvée par les mots qui précèdent ou qui suivent, puis les mots de la citation sont comparés."""
    if b['livre'] not in SLUG: return None
    refs = [x for x in dict.fromkeys([b['passage'].split('~')[0].split('-')[0].split(',')[0], b['lieu'], b['fin_lieu']]) if re.fullmatch(r'\d+:\d+', x)]
    av, ap, moi = cle(b['avant'])[-5:], cle(b['apres'])[:5], cle(b['brut'])
    for r in refs:
        f = f'{d}/quranc/t/{SLUG[b["livre"]]}-{r.replace(":", "_")}.json'
        if f not in c:
            try: c[f] = cle(re.sub('<[^>]*>', ' ', html.unescape(json.load(open(f, encoding='utf8'))['tafsir']['text'])))
            except Exception: c[f] = []
        T = c[f]; S = ' ' + ' '.join(T) + ' '
        if ' ' + ' '.join(moi) + ' ' in S: return dict(ou=r, accord='même texte')
        best = None
        for n in (4, 3, 2):
            for ancre, avant in ((av[-n:], True), (ap[:n], False)):
                if len(ancre) < n: continue
                for i in range(len(T) - n + 1):
                    if T[i:i + n] == ancre:
                        g = T[i + n:i + n + len(moi) + 2] if avant else T[max(0, i - len(moi) - 2):i]; commun = len(set(g) & set(moi)) / len(set(moi))
                        if commun >= .5 and (best is None or commun > best[0]): best = (commun, g)
            if best: break
        if best: return dict(ou=r, accord='autre texte', lu=best[1], absents=[w for w in moi if w not in best[1]])
    return dict(accord='non retrouvé')
def main(d, e, o):
    B = json.load(open(e, encoding='utf8')); F, chap = fournisseurs(d, {b['livre'] for b in B})
    for b in B:
        T = F[b['livre']]; x = lisse('{' + b['brut'] + '}'); y = lisse(b['brut'])
        b['fournisseur'] = None if T is None else x in T or y in T or y in chap; b['seconde'] = seconde(d, b) if b['couv'] >= .6 else None
    json.dump(B, open(o, 'w', encoding='utf8'), ensure_ascii=False)
    c = collections.defaultdict(collections.Counter)
    for b in B: c[b['livre']][str(b['fournisseur'])] += 1
    print({k: dict(v) for k, v in c.items()}); print(collections.Counter(b['seconde']['accord'] for b in B if b['seconde']))
if __name__ == '__main__': main(*sys.argv[1:])
