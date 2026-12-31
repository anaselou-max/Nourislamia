"""Écrit attributions-donnees.js d'après la troisième lecture (relecture.py). Une contradiction ou une réserve déjà connue n'est jamais levée.
A : le nom ET le mot exact sont sur la page de ce récit. B : nom sans page, ou mot voisin. C : note qui dit autre chose. D : jugement d'une autre valeur, ou silence.
Usage : python3 -I outils/biblio01b2/donnees.py <relecture.csv> <attributions-donnees.js précédent> <hadith.db> <journal.csv>"""
import collections, csv, json, pathlib, re, sqlite3, sys
RAC = pathlib.Path(__file__).resolve().parents[2]; sys.dont_write_bytecode = True; sys.path[:0] = [str(RAC / 'outils/bibliotheque'), str(RAC / 'outils/biblio01b2')]; import garde_degres as G; from relecture import ar, en, sens, FA, OK
REL, VIEUX, DB, JOURNAL = map(pathlib.Path, sys.argv[1:5]); V = {k: json.loads(v) for k, v in re.findall(r'export const (\w+) = (\{.*\});', VIEUX.read_text())}; ALB, ARN = 'Al-Albani', 'Shuaib Al Arnaut'
E = lambda t: collections.defaultdict(set, {(b, n): set(s.split()) for b, o in V[t].items() for n, s in (o.items() if isinstance(o, dict) else [(ALB, o)])}); C, A, R, P = E('CONTRAIRES'), E('ABSENTS'), E('RESERVES'), collections.defaultdict(set); J = []
c = sqlite3.connect(f'file:{DB}?mode=ro', uri=True); T = {}
for b, col in {'abudawud': 10, 'tirmidhi': 30, 'nasai': 3, 'ibnmajah': 38}.items():
    for n, a in c.execute('select c4,c13 from hadith_content where c1=?', (col,)): T.setdefault((b, str(n).strip()), a or '')
GRAVE = {'mawdu', 'batil'}; RES2 = re.compile(r'دون|لكن (?:بلفظ|من|قوله)|الا قوله|من فعل|من قول|(?:صحيح|حسن) من حديث')      # ce qui précède l'étude de la chaîne : son jugement sur le texte
BON = re.compile(r'قوي|جيد|محتمل للتحسين|لا باس به')
def coeur(t): return (frozenset(t & {'sahih', 'hasan'}) if sens(t) == 'accepté' else frozenset({'nul'} if t & GRAVE else {'faible'}) if sens(t) == 'faible' else frozenset(t & {'mawquf', 'maqtu', 'mursal'}))
def verdict(ref, qui, j, e, constat):
    if qui == ARN:
        debut = G.plat(re.split(r'وهذا (?:إسناد|سند)|وأخرجه|رجاله|[.]|=', j)[0]); tete = re.split(r'[،,.]| وهذا اسناد| وهذا سند', j)[0]; a = ar(tete); s = 'faible' if re.match(r'(?:حديث |اسناده )?(?:ضعيف|منكر|شاذ|موضوع|باطل)', G.plat(tete)) else sens(a)
        if not j: return 'P', 'note non retrouvée'
        if BON.search(G.plat(tete)) and sens(e) == 'accepté': return 'P', 'mot voisin'
        if not a: return 'P', 'premier mot de la note illisible par programme'
        res = RES2.search(debut) or ('موقوف' in debut and 'mawquf' not in e)
        if s != sens(e) or not s: return 'A', 'sa note dit autre chose'
        if res: return 'R', 'réserve dans sa note'
        return ('', '') if coeur(a) == coeur(e) and ('lighairihi' in a) == ('lighairihi' in e) else ('P', 'mot voisin')
    if not j:
        x = T.get(ref, ''); return ('', 'second témoin nommé') if 'لباني' in x and G.sens_ar(x) == G.sens_en(' '.join(sorted(e))) and G.sens_ar(x) else ('P', constat)
    if G.SILENCE in G.plat(j): return 'C', 'silence'
    a, h, k = ar(j), G.sens_ar(j), 'faible' if e & FA else 'accepté' if e & OK else ''
    if G.RESERVE.search(G.plat(j)) or (h == 'accepté' and a & {'shadh', 'munkar'}): return ('C' if h and k and h != k else 'R'), 'réserve'
    if (h or k) and h != k: return 'C', 'autre valeur'
    if coeur(a) != coeur(e): return ('C' if not (coeur(a) & coeur(e)) else 'P'), 'autre mot'
    return ('', '') if a - {'tresfaible'} == e - {'tresfaible'} else ('P', 'mot voisin')
# Contredits par un second témoin (Dorar, relayé par hdith.com) quand la page ne porte aucun jugement : ibnmajah 3660, « حسن » dans صحيح ابن ماجه, « Daif » dans notre base
# ibnmajah 1852 : la page dit « ضعيف لكن الشطر الأول منه صحيح », Dorar rapporte « صحيح » pour cette première moitié ; un « Daif » seul tromperait
TEMOIN = {('ibnmajah', '3660'), ('ibnmajah', '1852')}
if __name__ == '__main__':
    m = collections.Counter(); W = collections.defaultdict(set); U = list(csv.DictReader(open(REL, encoding='utf-8-sig'))); deux = {(l['recueil'], l['numero'].split('~')[0]) for l in U if '~' in l['numero']}
    # Un numéro porté par deux récits : la base colle le même degré aux deux. Il ne reste que sur le récit dont la page dit ce jugement ; Zubair Ali Zai, sans page à relire, sur aucun des deux
    for l in U:
        if (l['recueil'], l['numero'].split('~')[0]) in deux and l['constat'] not in ('même jugement', 'même sens') and l['nom'] in (ALB, ARN, 'Zubair Ali Zai'): W[l['recueil'], l['nom']].add(l['numero'])
    for l in csv.DictReader(open(REL, encoding='utf-8-sig')):
        b, n, q = l['recueil'], l['numero'].split('~')[0], l['nom']
        if q not in (ALB, ARN): continue
        v, pourquoi = verdict((b, n), q, l['jugement'], en(l['valeur']), l['constat']); v, pourquoi = ('C', 'contredit par un second témoin') if q == ALB and (b, n) in TEMOIN else (v, pourquoi); D = {'C': C, 'A': A, 'R': R, 'P': P}.get(v); neuf = D is not None and n not in D[b, q]
        if D is not None: D[b, q].add(n)
        m[q, v or 'exact', pourquoi, 'neuf' if neuf else ''] += 1
        if v: J.append({'recueil': b, 'numero': l['numero'], 'nom': q, 'valeur': l['valeur'], 'decision': {'C': 'D contradictoire', 'A': 'C non établie', 'R': 'réserve signalée', 'P': 'B probable'}[v], 'motif': pourquoi, 'nouveau': 'oui' if neuf else ''})
    tri = lambda s: ' '.join(sorted(s, key=lambda n: (int(re.match(r'\d+', n)[0]), n)))
    def js(X): o = {}; [o.setdefault(b, {}).__setitem__(q, tri(s)) for (b, q), s in sorted(X.items()) if s]; return json.dumps(o, ensure_ascii=False)
    (RAC / 'attributions-donnees.js').write_text('// attributions-donnees.js — Écrit par outils/biblio01b2/donnees.py, jamais à la main. Des numéros de hadiths, aucun jugement.\n// CONTRAIRES : la source dit autre chose, ou le savant s’est tu. ABSENTS : jugement qui n’est pas celui de sa note. RESERVES : le jugement porte une précision que notre base a perdue. PROBABLES : page sans ce nom, ou mot voisin du sien. DOUBLES : ce numéro porte deux récits, et rien ne dit que ce jugement vaut pour celui-ci.\n' + ''.join(f'export const {k} = {js(X)};\n' for k, X in (('CONTRAIRES', C), ('ABSENTS', A), ('RESERVES', R), ('PROBABLES', P), ('DOUBLES', W))))
    with open(JOURNAL, 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, list(J[0])); w.writeheader(); w.writerows(J)
    [print(*k, n) for k, n in sorted(m.items())]; print({k: {' '.join(x): len(s) for x, s in X.items()} for k, X in (('C', C), ('A', A), ('R', R), ('P', P))})
