"""CORAN 04 — étape 2 : chaque mot différent est cherché dans des documents, jamais deviné.
python3 outils/coran-citations/variantes.py <dossier des sources> <brut.json> <sortie.json>
« textes » : la forme se lit au même endroit dans un texte officiel du Complexe. « lecteurs » : elle est nommée, avec ses lecteurs, par le Centre Tafsir (qeraat_info).
Une forme non trouvée n'est PAS déclarée fausse : ces documents couvrent les dix lectures seulement, et une seule voie de transmission par lecteur."""
import sys
sys.dont_write_bytecode = True
from commun import *
ALIF = {'ٰ': 'ا'}
VS = {'\u064e': 'a', '\u064f': 'u', '\u0650': 'i', '\u064b': 'A', '\u064c': 'U', '\u064d': 'I', '\u0652': '0', '\u06e1': '0', '\u0651': 'w', '\u0657': 'A', '\u065e': 'U', '\u0656': 'I', '\u08f0': 'A', '\u08f1': 'U', '\u08f2': 'I'}
EQ = {'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ة': 'ت', 'ؤ': 'و', 'ئ': 'ي'}
def signes(w):
    r = []
    for c in w:
        if re.match('[\u0621-\u063a\u0641-\u064a\u0671]', c): r.append([EQ.get(c, c), ''])
        elif c in VS and r and VS[c] not in r[-1][1]: r[-1][1] = ''.join(sorted(r[-1][1] + VS[c]))
    return r
muette = lambda x: x[0] in 'اويء' and not x[1].replace('0', '')
def contredit(lu, vrai):
    """Une voyelle ÉCRITE contredit celle du mushaf. Même règle que coran-garde.js ; la voyelle finale est jugée à part."""
    a, b, i, j, fin = signes(lu), signes(vrai), 0, 0, False
    while i < len(a) and j < len(b):
        if a[i][0] != b[j][0]:
            if muette(a[i]): i += 1; continue
            if muette(b[j]): j += 1; continue
            return 'lettre'
        x, y = (z[1].replace('0', '').replace('w', '') for z in (a[i], b[j])); der = i == len(a) - 1 or j == len(b) - 1
        if x and y and x != y: 
            if not der: return 'voyelle'
            fin = True
        elif not der and x and not y and '0' in b[j][1]: return 'voyelle'
        elif not der and '0' in a[i][1] and y and b[j][0] not in 'اوي': return 'voyelle'
        i += 1; j += 1
    return 'finale' if fin else ''
def formes(w):
    """Un mot du mushaf, lu avec et sans ses petits alifs."""
    return {lettres(w), lettres(re.sub('ى\u0670|\u0670', 'ا', w)), lettres(w.replace('\u06e6', 'ي').replace('\u06e5', 'و').replace('\u0670', 'ا'))}
PREFIXE = (('ت', re.compile(r'\b(?:ب|بال)تاء (?:الخطاب|التأنيث|الفوقية|مضمومة|مفتوحة)|بالتاء')), ('ي', re.compile(r'بياء (?:الغيب|التذكير|مضمومة|مفتوحة)|بالياء')), ('ن', re.compile(r'بنون (?:العظمة|مضمومة|مفتوحة)|بالنون')), ('ا', re.compile('بهمزة')))
def en_prose(w, uth, phrase):
    """« بتاء الخطاب », « بياء الغيب » : la table décrit la première lettre du verbe au lieu d'écrire la forme. Accepté seulement si tout le reste du mot est celui du mushaf."""
    a, b = lettres(w), lettres(uth)
    for i in range(min(len(a), len(b), 3)):      # « فل » ou « و » peut précéder la lettre du verbe
        if a[i] != b[i]: return a[i] in 'تين' and b[i] in 'تين' and a[i + 1:] == b[i + 1:] and any(l == a[i] and r.search(phrase) for l, r in PREFIXE)
    return False
class Lectures:
    def __init__(s, M, dossier):
        s.M, s.L = M, lectures(dossier); s.place = {}; par = collections.defaultdict(list)
        for i, m in enumerate(M.M): par[m[0]].append(i)
        import difflib
        for n, S in s.L.items():
            for su, l in par.items():
                T = S[su]; a, b = [M.K[i] for i in l], [nu(re.sub('[\u0870-\u0887]', 'ا', x)) for x in T]
                for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
                    for d in range(i2 - i1):
                        if op != 'delete' and j1 + d < j2: s.place.setdefault(l[i1 + d], {})[n] = T[j1 + d]
                    if op == 'insert' and i1 < len(l): s.place.setdefault(l[i1], {})[n + '+'] = ' '.join(T[j1:j2])
        c = sqlite3.connect(f'file:{dossier}/hf/quran.db?mode=ro', uri=True); s.Q = {(a, b, w): t or '' for a, b, w, t in c.execute('select surahNo, ayahNo, wordNo, content from qeraat_info')}
    def chercher(s, q, w, voyelles=False):
        n = lettres(w); tx, le = [], []
        egal = (lambda x: n in formes(x) and not contredit(w, x)) if voyelles else (lambda x: n in formes(x))
        for nom, x in s.place.get(q, {}).items():
            if not nom.endswith('+') and egal(x): tx.append(nom)
        for ligne in s.Q.get(s.M.M[q][:3], '').split('\n'):
            for bloc in ligne.split('@'):
                f = re.findall(r'\(([^()]+)\)', bloc)
                if '/' in bloc and (any(egal(x) for x in f[:1]) or (not voyelles and not f and en_prose(w, s.M.M[q][3], bloc.split('/', 1)[1]))): le.append(bloc.split('/')[0].strip())
        return dict(textes=tx, lecteurs=sorted(set(le)))
def fondre(s):
    """« أن لا » et « ألا », « من ما » et « مما » : deux façons d'écrire les mêmes mots."""
    x = ''.join(lettres(w) for w in s); return re.sub('ن(?=[لمن])', '', x) if len(s) else x
def reunir(M, pas):
    """Mots coupés ou collés autrement : si l'ensemble a les mêmes lettres que le mushaf, ce n'est qu'une graphie."""
    r, i = [], 0
    while i < len(pas):
        fait = False
        for n in (2, 3):
            g = pas[i:i + n]
            if len(g) < n or all(k == 'meme' for _, _, k in g) or not any(k in ('plus', 'autre') for _, _, k in g): continue
            av = r[-1][1] if r and r[-1][1] is not None else None; qs = [q for _, q, _ in g if q is not None]; d = av + 1 if av is not None else (qs[0] if qs else None)
            if d is None: continue
            for z in range(d, min(d + 3, len(M.M))):
                if z - d + 1 == n and all(k == 'meme' for _, _, k in g): continue
                if fondre([w for w, _, _ in g]) == fondre(M.N[d:z + 1]) and (not qs or qs[-1] == z):
                    r += [[g[0][0] + ' ' + ' '.join(w for w, _, _ in g[1:]), y, 'colle'] for y in range(d, z + 1)][:1]
                    if z > d: r[-1].append(z)
                    fait = True; break
            if fait: i += n; break
        if not fait: r.append(pas[i]); i += 1
    return r
def main(d, e, o):
    M = Mushaf(d); L = Lectures(M, d); B = json.load(open(e, encoding='utf8'))
    for b in B:
        b['pas'] = reunir(M, [[w, q, 'meme' if k == 'autre' and lettres(w) == M.N[q].replace(' ', '') else k] for w, q, k in b['pas']])
        N = len(b['pas']); E, V, last, suite, longues = [], [], None, 0, 0; runs = []
        for i, (w, q, k, *fin) in enumerate(b['pas']):
            if q is None: E.append(dict(t='ajout', mot=w, rang=i, apres=last)); continue
            if last is not None and q != last + 1:
                x, y = M.M[last], M.M[q]
                if x[0] == y[0] and 1 < q - last <= 14 and y[1] - x[1] <= 1: E.append(dict(t='omission', mots=q - last - 1, place=[last + 1, q], rang=i))
                else: E.append(dict(t='saut', de=M.nom(last), a=M.nom(q), rang=i))
                runs.append(0)
            if not runs: runs.append(0)
            if k == 'autre': E.append(dict(t='remplace', mot=w, hafs=M.M[q][3], courant=M.M[q][4], q=q, rang=i, d=ecart(lettres(w), M.N[q].replace(' ', '')), **L.chercher(q, w)))
            else:
                runs[-1] += 1
                if k == 'colle': E.append(dict(t='graphie', mot=w, hafs=' '.join(M.M[y][3] for y in range(q, (fin or [q])[0] + 1)), courant='', q=q, rang=i, textes=[], lecteurs=[], colle=1)); last = (fin or [q])[0]; continue
                if k == 'graphie': E.append(dict(t='graphie', mot=w, hafs=M.M[q][3], courant=M.M[q][4], q=q, rang=i, **L.chercher(q, w)))
                v = contredit(w, M.M[q][3]) if VOY.search(w) else ''
                if v in ('voyelle', 'finale'): V.append(dict(mot=w, hafs=M.M[q][3], q=q, rang=i, sorte=v, **L.chercher(q, w, True)))
            last = q
        b.update(n=N, ecarts=E, voyelles=V, couv=round(sum(r for r in runs if r >= 3 or r >= .5 * N) / N, 2), lieu=next((M.nom(q) for _, q, *_ in b['pas'] if q is not None), ''), fin_lieu=next((M.nom(q) for _, q, *_ in reversed(b['pas']) if q is not None), ''), vocalise=sum(bool(VOY.search(p[0])) for p in b['pas']) > .5 * N)
    json.dump(B, open(o, 'w', encoding='utf8'), ensure_ascii=False)
    print({k: sum(any(x['t'] == k for x in b['ecarts']) for b in B if b['couv'] >= .6) for k in ('remplace', 'graphie', 'ajout', 'omission', 'saut')}, 'voyelles', sum(bool(b['voyelles']) for b in B if b['couv'] >= .6))
if __name__ == '__main__': main(*sys.argv[1:])
