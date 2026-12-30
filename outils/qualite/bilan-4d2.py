# Les huit réponses payantes de la 4D.2, comptées : python3 outils/qualite/bilan-4d2.py
# Écrit docs/qualite/v11/comparaison.json. Les notes de passages (A à I) viennent de docs/qualite/v9/lecture-378.txt, écrites avant ces essais par une IA seule.
import json, re, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
lire = lambda f: json.load(open(f)); D = 'docs/qualite/v11/'
E, cle, N, P = lire(D+'essais/essai-4d2.json'), lire(D+'cle.json'), lire(D+'notes-masquees.json')['reponses'], lire(D+'protocole.json')
lettre = {tuple(v): k for k, v in cle.items()}
AB = dict(b='bidayamujtahid', mb='mabsut', mg='mughni', um='umm', ma='malik', s='sadi', k='ibnkathir', nk='nukhba'); AB['is'] = 'ibnsalah'
G, q = {}, ''
for l in open('docs/qualite/v9/lecture-378.txt'):
    if l[0] == '#': q = l[1:].strip(); continue
    m = re.match(r'\s*([a-z]+)/([\d:~]+) ([A-I])\b', l)
    if m: G[q, AB.get(m[1], m[1])+'/'+m[2]] = m[3]
CLASSES = {'A': 'preuve principale', 'B': 'preuve complémentaire', 'C': 'condition, contexte ou voisin utile', 'D': 'avis divergent', 'E': 'complément', 'F': 'complément faible', 'G': 'hors sujet', 'H': 'trompeur', 'I': 'trompeur critique'}
sortie = []
for x in E:
    e = x['essai']; pas = e['passages']; n = {}; k0 = (x['id'], x['configuration']); note = N[lettre[k0]]
    for k in pas: g = G.get((x['id'], k), '?'); n[g] = n.get(g, 0)+1
    cites = sorted({a+'/'+b for a, b in re.findall(r'\[\[p:([a-z]+):([\d:]+)\]\]', e['retenu'])}); juges = sum(v for g, v in n.items() if g != '?')
    role = lambda r: round(sum(a['usd'] for a in e['appels'] if a['role'] == r), 4)
    refus = [len(b['refusees']) for b in e['brouillons']]
    sortie.append(dict(question=x['id'], configuration=x['configuration'], lettre=lettre[k0], note=note['note'], verdict=note['verdict'], reponse_directe=e['essentiel'], forces=note['forces'], defauts=note['defauts'], faute_critique=note['critique'],
        passages=len(pas), caracteres=sum(len(p['t']) for p in pas.values()), classes=dict(sorted(n.items())), hors_sujet=n.get('G', 0), trompeurs=n.get('H', 0)+n.get('I', 0), critiques=n.get('I', 0), taux_hors_sujet=round(n.get('G', 0)/juges, 3), taux_trompeur=round((n.get('H', 0)+n.get('I', 0))/juges, 3),
        cites=cites, cites_hors_sujet_ou_trompeurs=[k for k in cites if G.get((x['id'], k), '?') in ('G', 'H', 'I')] if cites else [], versets=len(set(re.findall(r'\[\[(\d+:\d+)', e['retenu']))), hadiths=len(set(re.findall(r'\[\[h:([a-z]+:\w+)', e['retenu']))),
        affirmations_prouvees=sum(1 for f in e['fiches'] if not f['fautes'] and re.search('DIRECTEMENT|INTERPR|DIVERGENCE', f['statut'])), refus_premier_brouillon=refus[0], refus_dernier=refus[-1], correction=len(e['brouillons']) > 1,
        usd=round(e['engage'], 4), secondes=round(x['secondes'], 1), cout=dict(redaction=role('reponse'), relecture=role('relecture'), correction=role('correction')), jetons_entree=sum(a['entree'] for a in e['appels']), jetons_redaction=next(a['entree'] for a in e['appels'] if a['role'] == 'reponse')))
tot = {}
for c in 'AB':
    l = [s for s in sortie if s['configuration'] == c]; j = sum(sum(v for g, v in s['classes'].items() if g != '?') for s in l); h, t = sum(s['hors_sujet'] for s in l), sum(s['trompeurs'] for s in l)
    tot[c] = dict(passages=sum(s['passages'] for s in l), caracteres=sum(s['caracteres'] for s in l), passages_notes=j, hors_sujet=h, trompeurs=t, critiques=sum(s['critiques'] for s in l), taux_hors_sujet=round(h/j, 3), taux_trompeur=round(t/j, 3), taux_total=round((h+t)/j, 3), note_moyenne=sum(s['note'] for s in l)/4, usd=round(sum(s['usd'] for s in l), 4), secondes=round(sum(s['secondes'] for s in l), 1), redaction_usd=round(sum(s['cout']['redaction'] for s in l), 4), corrections=sum(s['correction'] for s in l))
paires = []
for q in ['Q01', 'Q04', 'Q14', 'Q15']:
    a, b = [next(s for s in sortie if s['question'] == q and s['configuration'] == c) for c in 'AB']; pa, pb = [set(next(x for x in E if x['id'] == q and x['configuration'] == c)['essai']['passages']) for c in 'AB']
    ind = [(t, re.findall(r'([a-z]+/[\d:]+\d)', t)) for t in P['criteres_avant_essai'][q]['indispensable']]
    paires.append(dict(question=q, ecart=b['note']-a['note'], retires_par_le_tri=[dict(passage=k, note=G.get((q, k), '?')) for k in sorted(pa-pb)], ajoutes=sorted(pb-pa), indispensables_transmis={t: dict(A=[k for k in r if k in pa], B=[k for k in r if k in pb]) for t, r in ind if r}))
json.dump(dict(note="Une réponse par réglage, notée à l'aveugle par une IA seule. Quatre paires ne permettent aucune conclusion statistique.", classes=CLASSES, reponses=sortie, totaux=tot, paires=paires), open(D+'comparaison.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps(tot, indent=0, ensure_ascii=False)); [print(p['question'], p['ecart'], [(r['passage'], r['note']) for r in p['retires_par_le_tri'] if r['note'] not in 'G'], 'ajoutés', p['ajoutes'], p['indispensables_transmis']) for p in paires]
print([(s['question'], s['configuration'], s['cites_hors_sujet_ou_trompeurs'], s['affirmations_prouvees']) for s in sortie])
