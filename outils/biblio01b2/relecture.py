"""Troisième lecture des 65 482 degrés. Défaut corrigé : contre_audit.py ne comparait que la parole, sans la chaîne ; un récit court (« آمين ») tombait sur une autre page.
Ici : texte entier (chaîne + parole + suite) contre la page du même numéro d'abord, puis contre toute l'édition. Pour al-Arna'ut, la note appelée par ce récit-là, et elle seule.
Usage : python3 -I outils/biblio01b2/relecture.py <éditions> <sortie.csv>. Sources numériques seulement ; aucune validation humaine."""
import collections, csv, glob, gzip, json, pathlib, re, sys
from multiprocessing import Pool
E, SORTIE = map(pathlib.Path, sys.argv[1:3]); RAC = pathlib.Path(__file__).resolve().parents[2]; sys.dont_write_bytecode = True; sys.path.insert(0, str(RAC / 'outils/bibliotheque')); import garde_degres as G
ED = {'abudawud': '1726', 'tirmidhi': '1435', 'nasai': '829', 'ibnmajah': '1198'}; ARN = {'abudawud': '117359', 'ibnmajah': '98138'}
EDITEUR = {'abudawud': 'Muhammad Muhyi Al-Din Abdul Hamid', 'tirmidhi': 'Ahmad Muhammad Shakir', 'nasai': 'Abu Ghuddah', 'ibnmajah': 'Muhammad Fouad Abd al-Baqi'}
MARQUE = re.compile(r'\[\s*(حكم الألباني|تعليق محمد فؤاد عبد الباقي|شرح محمد فؤاد عبد الباقي)\s*\]\s*:?'); nue = lambda s: re.sub('[\u064b-\u065f\u0670\u0640]', '', s or ''); VIDES = set('صلي الله عليه وسلم رضي عنه عنها عنهما قال حدثنا اخبرنا عن'.split())
mots = lambda s: [m for m in G.plat(s).split() if m not in VIDES]
def suites(s, k=2): m = mots(s); return {tuple(m[i:i + k]) for i in range(max(1, len(m) - k + 1))} if m else set()
part = lambda a, b: len(a & b) / max(1, min(len(a), len(b)))
T = {'tresfaible': (r'ضعيف جدا|واه الاسناد', r'very da'), 'faible': (r'ضعيف|ضعف', r'da.?if|weak'), 'munkar': (r'منكر', r'munkar'), 'shadh': (r'شاذ', r'shadh'), 'mawdu': (r'موضوع', r'mawdu|maudu'), 'batil': (r'باطل', r'batil'), 'sahih': (r'صحيح|صحح', r'sahih'), 'hasan': (r'حسن', r'hasan'), 'lighairihi': (r'لغيره', r'ligh'), 'mawquf': (r'موقوف', r'm[au]+w?q[ua]+f'), 'maqtu': (r'مقطوع', r'maqtu'), 'mursal': (r'مرسل', r'mursal'), 'isnad': (r'الاسناد|اسناده|سنده', r'isna|sanad')}
ar = lambda v: {k for k, (r, _) in T.items() if re.search(r, G.plat(v))}; en = lambda v: {k for k, (_, r) in T.items() if re.search(r, v, re.I)}
FA, OK = {'tresfaible', 'faible', 'munkar', 'shadh', 'mawdu', 'batil'}, {'sahih', 'hasan'}
def sens(t): return 'faible' if t & FA else 'accepté' if t & OK else 'autre' if t else ''
lire = lambda f: [json.loads(l) for l in open(E / f, encoding='utf8')]
class Index:
    def __init__(s, l):
        s.q = [suites(x) for x in l]; s.par = collections.defaultdict(list)
        for i, q in enumerate(s.q): [s.par[x].append(i) for x in q]
    def mieux(s, q, k=4):
        c = collections.Counter(i for x in q for i in (s.par.get(x, ()) if len(s.par.get(x, ())) < 400 else ())); return sorted(((part(q, s.q[i]), i) for i, _ in c.most_common(12)), reverse=True)[:k]
def recueil(b):
    P = []; num = collections.defaultdict(list)
    for l in lire(f'r{ED[b]}.jsonl'):
        t = nue(l['text']); m = MARQUE.split(t); corps = m[0].split('__________')[0]; n = re.match(r'\s*(\d{1,4})', corps); d = dict(zip(m[1::2], (' '.join(x.split()) for x in m[2::2])))
        if n: num[n[1]].append(len(P))
        P.append((n[1] if n else '', corps, d))
    ix = Index([p[1] for p in P]); segs, ixa = [], None
    if b in ARN:      # le texte d'un bout à l'autre, coupé à chaque numéro ; chaque appel de note garde sa page
        flux = ' '.join(re.sub(r'\((\d{1,2})\)', rf' ⟦{i}/\1⟧ ', nue(l['text'])) for i, l in enumerate(lire(ARN[b] + '.jsonl'))); notes = {}
        for i, l in enumerate(lire(ARN[b] + '.jsonl')):
            for k, x in re.findall(r'(?:^|\n)\s*(\d{1,2})\.\s*(?:\(\d+\)\s*)?(.*?)(?=\n\s*\d{1,2}\.\s|\Z)', nue(l['foot_note']), re.S): notes[f'{i}/{k}'] = ' '.join(x.split())
        c = re.split(r'(?<!\d)(\d{1,4}(?:/ ?\d+)?) - ', flux)
        for n, t in zip(c[1::2], c[2::2]): segs.append((n, t, [notes[x] for x in re.findall(r'⟦(\d+/\d+)⟧', t) if x in notes]))
        ixa = Index([re.sub('⟦.*?⟧', '', s[1]) for s in segs])
    R = []
    src = json.loads(gzip.open(RAC / f'outils/bibliotheque/sources/degres-{b}.json.gz').read())      # les degrés d'origine : les fichiers publics sont déjà triés
    for f in sorted((RAC / f'assets/livres/{b}/ar').glob('*.gz')):
        for s in json.loads(gzip.open(f).read()):
            if s[0] not in src or s[1] != 'h': continue
            n = s[0].split('~')[0]; q = suites(nue(' '.join((s[2] or '', s[3] or '', s[4] or '')))); meme = sorted(((part(q, ix.q[i]), i) for i in num.get(n, ())), reverse=True)
            voie, x = ('même numéro, même texte', meme[0]) if meme and meme[0][0] >= .5 else ('', None)
            if not x: m = ix.mieux(q); voie, x = ('autre numéro, même texte', m[0]) if m and m[0][0] >= .75 and (len(m) < 2 or m[0][0] - m[1][0] > .1) else ('', None)
            p = P[x[1]] if x else None; d = p[2] if p else {}; alb = d.get('حكم الألباني', ''); com = d.get('تعليق محمد فؤاد عبد الباقي', ''); note = nn = ''
            if ixa:
                m = ixa.mieux(q); m = [y for y in m if y[0] >= .6]; m = [y for y in m if segs[y[1]][0] == n] or m
                if m: g = segs[m[0][1]]; nn = g[0]; note = next((z for z in g[2] if re.search(r'صحيح|ضعيف|حسن|منكر|شاذ|موقوف|مرسل', G.plat(z)[:220])), '')
            for qui, v in src[s[0]]:
                e = en(v); L = {'recueil': b, 'numero': s[0], 'nom': qui, 'valeur': v, 'voie': voie, 'page': p[0] if p else '', 'commun': round(x[0], 2) if x else '', 'jugement': alb, 'commentaire': com[:160] if 'زوائد' in com or 'الزوائد' in com else '', 'constat': ''}
                def dire(t, abs_): a = ar(t); L['constat'] = abs_ if not t else 'même jugement' if a == e else 'même sens' if sens(a) == sens(e) and sens(e) else 'silence' if G.SILENCE in G.plat(t) else 'autre sens' if sens(a) and sens(e) else 'illisible'
                if qui == 'Al-Albani' or qui == EDITEUR[b]: dire(alb, 'page sans jugement d’al-Albani' if p else 'page non retrouvée')
                elif qui.startswith('Shuaib'): L['page'], L['jugement'] = nn, note[:220]; dire(note[:220], 'note non retrouvée')
                R.append(L)
    return R
if __name__ == '__main__':
    with Pool(4) as p: R = [x for r in p.map(recueil, ED) for x in r]
    with open(SORTIE, 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, list(R[0])); w.writeheader(); w.writerows(R)
    c = collections.defaultdict(collections.Counter); [c[x['recueil'], x['nom']].update([x['constat'] or 'aucune source']) for x in R]; [print(*k, dict(v)) for k, v in c.items()]
