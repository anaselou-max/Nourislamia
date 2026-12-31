"""Réconciliation des chiffres, dossier des 34 cas, registre sans texte recopié.
Usage : python3 -I outils/biblio01b2/bilan.py <affichage 01B.1.json> <affichage 01B.2.json> <relecture.csv> <journal.csv> <témoin des 34.csv>"""
import collections as C, csv, gzip, hashlib, io, json, pathlib, sys
AV, AP, REL, JOU, T34 = sys.argv[1:6]; RAC = pathlib.Path(__file__).resolve().parents[2]; O = RAC / 'docs/science/biblio-01b2/donnees'; O.mkdir(parents=True, exist_ok=True)
lire = lambda f: list(csv.DictReader(open(f, encoding='utf-8-sig')))
def ecrire(nom, L):
    with open(O / nom, 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, list(L[0])); w.writeheader(); w.writerows(L)
CINQ = {'Muhammad Muhyi Al-Din Abdul Hamid', 'Ahmad Muhammad Shakir', 'Abu Ghuddah', 'Muhammad Fouad Abd al-Baqi', 'Bashar Awad Maarouf'}; R = {(r['recueil'], r['numero'], r['nom']): r for r in lire(REL)}
def compter(f):
    A = json.load(open(f)); T = [x for x in A if not x.get('vide')]; m = C.Counter(); E = C.defaultdict(set)
    m['entrées des quatre recueils'] = len(A); m['textes avec au moins un degré'] = len(T); m['dont numéros distincts'] = len({(x['b'], x['n'].split('~')[0]) for x in T}); m['dont variantes « ~ »'] = sum('~' in x['n'] for x in T); m['lignes de degré'] = sum(len(x['d']) for x in T)
    for x in T:
        k = (x['b'], x['n'])
        for n, v, s in x['d']: m['statut ' + s] += 1; E[s].add(k)
        for n, v, p, r in x['avis']: m['affichées'] += 1; m['affichées comme probables' if p else 'affichées sans mention de probabilité'] += 1; m['affichées avec réserve'] += r; m['réserve · ' + n] += r; m['probables · ' + n] += p; m['certaines sans réserve'] += not p and not r; r and E['réserve affichée'].add(k)
        m['hadiths sans aucun avis'] += not x['avis']; m['hadiths dont tous les avis sont probables'] += bool(x['avis']) and all(a[2] for a in x['avis']); m['hadiths avec « l’un d’eux va dans un autre sens »'] += x['contraire']; m['hadiths avec avis différents'] += x['divergence']; m['faux noms visibles'] += sum(a[0] in CINQ for a in x['avis'])
    m['masquées'] = m['lignes de degré'] - m['affichées']; [m.__setitem__(f'hadiths {a} et {b} à la fois', len(E[a] & E[b])) for a, b in (('E', 'C'), ('E', 'D'), ('C', 'D'), ('E', 'réserve affichée'), ('D', 'réserve affichée'), ('B', 'réserve affichée'))]
    assert m['masquées'] == m['statut C'] + m['statut D'] + m['statut E'] and m['affichées'] == m['statut A'] + m['statut B']; return m, T
(a, TA), (b, TB) = compter(AV), compter(AP); ecrire('reconciliation.csv', [{'mesure': k, 'unite': 'hadiths' if 'hadith' in k or 'textes' in k or 'entrées' in k or 'numéros' in k or 'variantes' in k else 'lignes', '01B.1': a[k], '01B.2': b[k], 'ecart': b[k] - a[k]} for k in dict.fromkeys([*a, *b])]); [print(k, a[k], b[k]) for k in dict.fromkeys([*a, *b])]
mvt = C.Counter(); V = {(x['b'], x['n']): x for x in TA}
for x in TB:
    for (n, v, s), (_, _, s0) in zip(x['d'], V[x['b'], x['n']]['d']): mvt[n, s0, s] += s != s0
ecrire('mouvements.csv', [{'nom': k[0], 'statut_01B1': k[1], 'statut_01B2': k[2], 'lignes': n} for k, n in sorted(mvt.items()) if n]); print(mvt.total())
SENS = {'A': 'documentée', 'B': 'probable', 'C': 'non établie', 'D': 'contradictoire ou silence', 'E': 'démontrée incorrecte, ou non établie (Bashar)'}
b_ = io.StringIO(); w = csv.writer(b_); w.writerow(['id', 'recueil', 'numero', 'nom_dans_la_base', 'valeur_dans_la_base', 'statut', 'affiche', 'reserve', 'constat_de_relecture', 'numero_de_la_page', 'relecture_humaine'])
for x in TB:
    vu = {y[0]: y for y in x['avis']}
    for n, v, s in x['d']: r = R.get((x['b'], x['n'], n), {}); w.writerow([hashlib.sha256('|'.join((x['b'], x['n'], n, v)).encode()).hexdigest()[:12], x['b'], x['n'], n, v, s, 'oui' if n in vu else 'non', 'oui' if n in vu and vu[n][3] else '', r.get('constat', ''), r.get('page', ''), 'aucune'])
(O / 'registre.csv.gz').write_bytes(gzip.compress(('\ufeff' + b_.getvalue()).encode(), 9, mtime=0))
ecrire('sans-avis.csv', [{'reference': f"{x['b']}:{x['n']}", 'cause': ' ; '.join(f'{n} : {SENS[s]}' for n, v, s in x['d']), 'silence_du_savant': 'oui' if any('سكت' in R.get((x['b'], x['n'], n), {}).get('jugement', '') for n, _, _ in x['d']) else '', 'message': 'Degré d’authenticité non établi dans notre base'} for x in TB if not x['avis']])
ecrire('reclassements.csv', [x for x in lire(JOU) if x['nouveau'] and x['decision'] != 'B probable'])
EDIT = {'abudawud': ('Muhammad Muhyi Al-Din Abdul Hamid', '1726'), 'tirmidhi': ('Ahmad Muhammad Shakir', '1435'), 'nasai': ('Abu Ghuddah', '829'), 'ibnmajah': ('Muhammad Fouad Abd al-Baqi', '1198')}; TXT = {(x['b'], x['n']): x for x in TB}; H = {f'{b}:{s[0]}': s for b in EDIT for f in sorted((RAC / f'assets/livres/{b}/ar').glob('*.gz')) for s in json.loads(gzip.open(f).read())}; L = []
CAUSE = lambda j, ea: 'page sans jugement d’al-Albani ; la valeur vient peut-être d’une autre édition' if not j else 'les deux valeurs sont deux moitiés du même jugement, qui porte une réserve' if ea in ('Shadh', 'Munkar') and ('إلا' in j or 'لكن' in j or 'دون' in j) or 'أما الحديث' in j or 'بلفظ من' in j or 'لكن الشطر' in j or 'ولفظ' in j else 'la base a gardé un mot voisin ou incomplet du jugement imprimé'
for t in lire(T34):
    b, n = t['reference'].split(':'); q, ed = EDIT[b]; x = TXT[b, n]; r = R[b, n, 'Al-Albani']; e = R[b, n, q]; vu = next((y for y in x['avis'] if y[0] == 'Al-Albani'), None); st = next(s for m, _, s in x['d'] if m == 'Al-Albani'); j = r['jugement']; texte = ' '.join(H[t['reference']][2:5]).split()
    cause = 'premier programme trompé de page ; la bonne page donne le jugement placé sous le nom de l’éditeur' if e['constat'] == 'même jugement' and r['constat'] != 'même jugement' else CAUSE(j, e['valeur'])
    L.append({'reference': t['reference'], 'variante': 'non', 'debut_du_texte_arabe': ' '.join(texte[-12:]), 'nom_faux': q, 'valeur_sous_ce_nom': e['valeur'], 'valeur_sous_al_Albani': r['valeur'], 'jugement_lu_sur_la_page': j or 'aucun', 'autre_note_de_la_page': r['commentaire'][:140], 'source': f'édition {ed}, hadith {r["page"]}', 'second_temoin': f"{t['livre']} {t['numero_dans_ce_livre']} : {t['verdict_dorar']}" if t['verdict_dorar'] else 'non trouvé',
        'cause': cause, 'affiche_maintenant': f"Al-Albani{' (attribution probable)' if vu[2] else ''} : {vu[1]}{', avec une réserve' if vu[3] else ''}" if vu else 'aucun jugement sous le nom d’al-Albani', 'certitude': SENS[st], 'expertise_humaine': 'nécessaire' if st in 'BD' or not j else 'souhaitable'})
ecrire('les-34-cas.csv', L); [print(*list(x.values())[4:7], '|', x['cause'][:50], '|', x['affiche_maintenant'], '|', x['expertise_humaine'], x['reference']) for x in L]; print(C.Counter(x['cause'] for x in L), C.Counter(x['certitude'] for x in L))
