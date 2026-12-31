"""[Historique, 01B.1 : lit les fichiers publics d'avant le 31/12/2026 ; aujourd'hui, les degrés d'origine sont dans outils/bibliotheque/sources/.] Contre-audit indépendant des degrés affichés. Aucune fonction de outils/biblio01b n'est reprise.
Différence de méthode : on part des fichiers servis par l'app en ligne (et non de la base du fournisseur), et chaque récit est retrouvé par ses mots
(suites de cinq mots, meilleur recouvrement), jamais par son numéro. Le numéro ne sert qu'à signaler un écart.
Usage : python3 -I outils/biblio01b1/contre_audit.py <dossier des éditions> <dossier de sortie>
  r<édition>.jsonl : copie de Shamela qui porte les étiquettes « [حكم الألباني] » ; <édition>.jsonl : seconde copie des mêmes éditions, d'une autre main, sans ajout.
Ce contrôle porte sur des sources numériques. Il ne dit rien des livres imprimés et ne vaut aucune validation humaine."""
import collections, csv, gzip, json, pathlib, re, sys
from multiprocessing import Pool
E, SORTIE = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); RAC = pathlib.Path(__file__).resolve().parents[2]
LIVRES = {'abudawud': ('1726', 'Muhammad Muhyi Al-Din Abdul Hamid'), 'tirmidhi': ('1435', 'Ahmad Muhammad Shakir'), 'nasai': ('829', 'Abu Ghuddah'), 'ibnmajah': ('1198', 'Muhammad Fouad Abd al-Baqi')}
ARN = {'abudawud': '117359', 'ibnmajah': '98138'}
HORS = re.compile('[^\u0621-\u063a\u0641-\u064a ]'); FUSION = str.maketrans({'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ة': 'ه', 'ؤ': 'و', 'ئ': 'ي'})
VOYELLES = re.compile('[\u064b-\u065f\u0670\u0640\u0610-\u061a\u06d6-\u06ed\u200b-\u200f]')
nue = lambda s: VOYELLES.sub('', s or '')
def mots(s): return [m for m in HORS.sub(' ', re.sub(r'\s', ' ', nue(s)).translate(FUSION)).split() if m not in ('صلي', 'الله', 'عليه', 'وسلم', 'رضي', 'عنه', 'عنها', 'عنهما')]
def suites(m, k=5): return {hash(tuple(m[i:i + k])) for i in range(max(1, len(m) - k + 1))}

# Un jugement ramené à ses traits, dans les deux langues : jamais une traduction mot à mot
TRAITS_AR = [('موضوع', r'موضوع'), ('faux', r'باطل|لا اصل'), ('munkar', r'منكر'), ('shadh', r'شاذ'), ('tresfaible', r'ضعيف جدا'), ('faible', r'ضعيف'), ('sahih', r'صحيح'), ('hasan', r'حسن'), ('lighairihi', r'لغيره'), ('isnad', r'الاسناد|اسناده'), ('mawquf', r'موقوف'), ('maqtu', r'مقطوع'), ('mursal', r'مرسل')]
TRAITS_EN = [('موضوع', r'ma?ud?o?u|mawdu'), ('faux', r'batil'), ('munkar', r'munkar'), ('shadh', r'shadh'), ('tresfaible', r'very da'), ('faible', r'da.?if'), ('sahih', r'sahih'), ('hasan', r'hasan'), ('lighairihi', r'ligh'), ('isnad', r'isna|sanad'), ('mawquf', r'mu?a?w?qu?u?f'), ('maqtu', r'maqtu'), ('mursal', r'mursal')]
def ar(v): v = ' '.join(HORS.sub(' ', nue(v).translate(FUSION)).split()); return frozenset(n for n, r in TRAITS_AR if re.search(r, v))
def en(v): return frozenset(n for n, r in TRAITS_EN if re.search(r, v, re.I))
def sens(t): return 'faible' if t & {'موضوع', 'faux', 'munkar', 'shadh', 'tresfaible', 'faible'} else 'accepté' if t & {'sahih', 'hasan'} else 'autre'
COUPE = re.compile(r'دون|الا |سوى|لكن|والصواب|والمحفوظ|مدرج|بزياد|بلفظ|غير ان|عدا')

def lire(f): return [json.loads(l) for l in open(E / f, encoding='utf8')] if (E / f).exists() else []

class Index:
    def __init__(s, textes, k=5):
        s.n = []; s.k = k; s.par = collections.defaultdict(list)
        for i, t in enumerate(textes):
            q = suites(mots(t), k); s.n.append(len(q)); [s.par[x].append(i) for x in q]
    def meilleurs(s, t, k=3):
        q = suites(mots(t), s.k); c = collections.Counter(i for x in q for i in s.par.get(x, ()))
        return [(i, n / max(1, min(len(q), s.n[i])), n) for i, n in c.most_common(k)], len(q)

def recueil(b):
    ed, nom = LIVRES[b]; P = []
    for l in lire(f'r{ed}.jsonl'):
        t = nue(l['text']); m = re.split(r'\[\s*حكم الألباني\s*\]\s*:?', t); corps = m[0].split('__________')[0]
        num = re.match(r'\s*(\d{1,4})', corps); P.append((num[1] if num else '', corps, ' '.join(m[1].split()) if len(m) > 1 else None, len(m) > 1))
    ix = Index([p[1] for p in P]); court = Index([p[1] for p in P], 2); P2 = [nue(l['text']) for l in lire(f'{ed}.jsonl')]; ix2 = Index(P2)
    G = [(l['text'], l['foot_note']) for l in lire(f'{ARN[b]}.jsonl')] if b in ARN else []; ixg = Index([g[0] or '' for g in G]) if G else None
    B = Index([nue(l['text']) for l in lire('r7895.jsonl')]) if b == 'tirmidhi' else None; TB = [nue(l['text']) for l in lire('r7895.jsonl')] if B else None
    R = []
    for f in sorted((RAC / f'assets/livres/{b}/ar').glob('*.gz')):
        for s in json.loads(gzip.open(f).read()):
            if len(s) < 6 or not s[5]: continue
            n = s[0].split('~')[0]; texte = nue(s[3]); mm, taille = ix.meilleurs(texte); D = dict(s[5])
            # au moins 60 % des suites communes ; à égalité, la page étiquetée du même numéro
            bons = [x for x in mm if x[1] >= .6 and (x[2] >= 4 or taille < 8)]; meme = [x for x in bons if P[x[0]][0] == n]; choix = (meme or bons or [None])[0]
            # second passage, pour les récits courts ou un peu différents : suites de deux mots, et seulement si un seul récit se détache ou si le numéro concorde
            passe = 1 if choix else 0
            if not choix:
                m2, _ = court.meilleurs(texte, 6); l2 = [x for x in m2 if x[1] >= .5]; un = [x for x in l2 if P[x[0]][0] == n] or ([l2[0]] if l2 and l2[0][1] >= .75 and (len(l2) < 2 or l2[0][1] - l2[1][1] > .15) else [])
                if un: choix, passe = un[0], 2
            page = P[choix[0]] if choix else None; verdict = page[2] if page else None; tv = ar(verdict) if verdict else frozenset()
            autre, _ = ix2.meilleurs(texte, 1); sansnote = bool(autre) and autre[0][1] >= .6
            base = {'recueil': b, 'numero': s[0], 'passage': passe, 'page_par_le_texte': page[0] if page else '', 'recouvrement': round(choix[1], 2) if choix else 0, 'numero_concordant': bool(page) and page[0] == n, 'etiquette': 'حكم الألباني' if page and page[3] else '', 'jugement_imprime': (verdict or '')[:160], 'reserve': bool(verdict and COUPE.search(verdict.translate(FUSION)[:160].replace('إ', 'ا'))), 'presente_dans_seconde_copie_sans_etiquette': sansnote and 'الباني' not in P2[autre[0][0]].translate(FUSION)}
            propre = ''
            if b == 'tirmidhi':
                # la phrase d'at-Tirmidhi, lue dans l'édition de Bashar elle-même
                q, _ = B.meilleurs(texte, 1); t = TB[q[0][0]] if q and q[0][1] >= .6 else texte
                z = re.findall(r'(?:حديث|هذا|اسناده?)[^.\n]{0,60}?((?:حسن|صحيح|غريب|ضعيف)(?: (?:حسن|صحيح|غريب))*)', t.translate(FUSION)); propre = z[-1] if z else ''
            note = ''
            if ixg:
                q, _ = ixg.meilleurs(texte, 1); note = nue(' '.join((G[j][1] or '') for j in range(q[0][0], min(q[0][0] + 2, len(G))))) if q and q[0][1] >= .6 else ''
            for qui, v in s[5]:
                te = en(v); l = {**base, 'nom_affiche': qui, 'valeur_affichee': v}
                if qui == nom:
                    l['preuve'] = ('page non retrouvée' if not page else 'page sans étiquette' if not verdict else 'étiquette al-Albani, même jugement' if te == tv or (sens(te) == sens(tv) and base['reserve']) else 'étiquette al-Albani, même sens' if sens(te) == sens(tv) else 'étiquette al-Albani, autre sens')
                    l['distingue'] = 'Al-Albani' in D and en(D['Al-Albani']) != te; l['page_donne_ce_nom'] = l['distingue'] and te == tv; l['page_donne_albani'] = l['distingue'] and en(D['Al-Albani']) == tv
                elif qui == 'Al-Albani': l['preuve'] = 'page non retrouvée' if not verdict else 'confirmé, même jugement' if te == tv else 'confirmé, même sens' if sens(te) == sens(tv) else 'CONTREDIT par l’étiquette'
                elif qui.startswith('Bashar'): p = ar(propre) & {'sahih', 'hasan'}; l['preuve'] = ('phrase d’at-Tirmidhi, mot pour mot' if p and p == te else 'phrase d’at-Tirmidhi différente' if p else 'aucune phrase lisible'); l['jugement_imprime'] = propre
                elif qui.startswith('Shuaib'): tn = ar(note[:1500]); l['preuve'] = 'note non retrouvée' if not note else 'note présente, même jugement' if te and te <= tn else 'note présente, jugement absent'; l['jugement_imprime'] = ' '.join(note.split())[:90]
                else: l['preuve'] = 'aucune source consultable ici'
                R.append(l)
    return R

if __name__ == '__main__':
    with Pool(4) as p: R = [x for r in p.map(recueil, LIVRES) for x in r]
    SORTIE.mkdir(parents=True, exist_ok=True); champs = list(dict.fromkeys(k for l in R for k in l))
    with open(SORTIE / 'degres.csv', 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, champs); w.writeheader(); w.writerows(R)
    c = collections.defaultdict(collections.Counter)
    for l in R: c[l['recueil'] + ' · ' + l['nom_affiche']][l['preuve']] += 1
    print(len(R)); [print(k, sum(v.values()), dict(v)) for k, v in c.items()]
    for b, (_, nom) in LIVRES.items(): L = [l for l in R if l['recueil'] == b and l['nom_affiche'] == nom]; print(b, 'distingue', sum(l['distingue'] for l in L), 'page=ce nom', sum(l['page_donne_ce_nom'] for l in L), 'page=albani base', sum(l['page_donne_albani'] for l in L), 'seconde copie sans étiquette', sum(l['presente_dans_seconde_copie_sans_etiquette'] for l in L), 'numéro concordant', sum(l['numero_concordant'] for l in L), 'réserves', len({l['numero'] for l in L if l['reserve']}))
