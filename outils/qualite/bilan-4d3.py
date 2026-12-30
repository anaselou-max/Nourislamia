# Les six réponses payantes de la 4D.3, comptées : python3 outils/qualite/bilan-4d3.py
# Écrit docs/qualite/v12/comparaison.json. Les passages de Q14 et Q15 déjà notés viennent de docs/qualite/v9/lecture-378.txt ; ceux de R12 et ceux des deux livres sont notés ci-dessous, après l'essai, par une IA seule.
import json, re, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
lire = lambda f: json.load(open(f)); D = 'docs/qualite/v12/'
E, cle, N = lire(D+'essais/essai-4d3.json'), lire(D+'cle.json'), lire(D+'notes-masquees.json')['reponses']; lettre = {tuple(v): k for k, v in cle.items()}
AB = {'b': 'bidayamujtahid', 'mb': 'mabsut', 'mg': 'mughni', 'um': 'umm', 'ma': 'malik', 's': 'sadi', 'k': 'ibnkathir', 'nk': 'nukhba', 'is': 'ibnsalah'}
G, q = {}, ''
for l in open('docs/qualite/v9/lecture-378.txt'):
    if l[0] == '#': q = l[1:].strip(); continue
    m = re.match(r'\s*([a-z]+)/([\d:~]+) ([A-I])\b', l)
    if m: G[q, AB.get(m[1], m[1])+'/'+m[2]] = m[3]
NOTES = {'R12': 'nukhba/6 A;ibnsalah/325 B;ibnsalah/324 C;bidayamujtahid/5:16 C;bidayamujtahid/5:17 C;bidayamujtahid/5:18 C;ibnsalah/281 G;ibnsalah/226 G;bidayamujtahid/18:89 G;bidayamujtahid/18:90 G;bidayamujtahid/1:138 G;bidayamujtahid/5:34 G;zadmaad/1:158 A;zadmaad/2:392 A;zadmaad/4:362 A',
  'Q15': 'mughni/13:159 A;malik/1337 A;ilam/2:141 B;ilam/2:142 A;ilam/2:143 C;zadmaad/5:1232 C;zadmaad/5:1233 G;zadmaad/5:1236 A;zadmaad/5:1237 D;zadmaad/5:1239 A;zadmaad/5:1240 D;zadmaad/5:1241 E'}
for q, t in NOTES.items():
    for x in t.split(';'): k, n = x.split(' '); G[q, k] = n
L = []
for x in E:
    e, k0 = x['essai'], (x['id'], x['configuration']); note, n = N[lettre[k0]], {}
    for k in e['passages']: g = G.get((x['id'], k), '?'); n[g] = n.get(g, 0)+1
    cites = sorted({a+'/'+b for a, b in re.findall(r'\[\[p:([a-z]+):([\d:]+)\]\]', e['retenu'])}); neufs = [k for k in e['passages'] if k.split('/')[0] in ('zadmaad', 'ilam')]; j = sum(v for g, v in n.items() if g != '?')
    L.append(dict(question=x['id'], configuration=x['configuration'], lettre=lettre[k0], note=note['note'], verdict=note['verdict'], reponse_directe=note['reponse_directe'], critique=note['critique'], passages=len(e['passages']), caracteres=sum(len(p['t']) for p in e['passages'].values()), classes=dict(sorted(n.items())), notes=j, hors_sujet=n.get('G', 0), trompeurs=n.get('H', 0)+n.get('I', 0), critiques=n.get('I', 0),
        nouveaux_livres_recus=neufs, nouveaux_livres_au_brouillon=sorted({a+'/'+b for bb in e['brouillons'] for a, b in re.findall(r'\[\[p:(zadmaad|ilam):([\d:]+)\]\]', bb['texte'])}), nouveaux_livres_cites=[k for k in cites if k in neufs], cites=cites, trompeurs_ou_hors_sujet_cites=[k for k in cites if G.get((x['id'], k)) in ('G', 'H', 'I')],
        brouillons=len(e['brouillons']), refus=[len(b['refusees']) for b in e['brouillons']], affirmations_prouvees=sum(1 for f in e['fiches'] if not f['fautes'] and re.search('DIRECTEMENT|INTERPR|DIVERGENCE', f['statut'])), usd=round(e['engage'], 4), secondes=round(x['secondes'], 1), jetons_entree=sum(a['entree'] for a in e['appels']), jetons_total=sum(a['entree']+a['sortie'] for a in e['appels']), appels={r: round(sum(a['usd'] for a in e['appels'] if a['role'] == r), 4) for r in ('reponse', 'relecture', 'correction')}))
P = []
for q in ('R12', 'Q14', 'Q15'):
    a, b = [next(x for x in L if x['question'] == q and x['configuration'] == c) for c in 'AB']; P.append(dict(question=q, A=a['note'], B=b['note'], ecart=b['note']-a['note'], livres_cites=b['nouveaux_livres_cites'], attribuable_aux_livres=bool(b['nouveaux_livres_cites'])))
T = {c: dict(note_moyenne=round(sum(x['note'] for x in L if x['configuration'] == c)/3, 1), usd=round(sum(x['usd'] for x in L if x['configuration'] == c), 4), notes=sum(x['notes'] for x in L if x['configuration'] == c), hors_sujet=sum(x['hors_sujet'] for x in L if x['configuration'] == c), trompeurs=sum(x['trompeurs'] for x in L if x['configuration'] == c)) for c in 'AB'}
json.dump(dict(note="Une réponse par réglage, notée à l'aveugle par une IA seule. Q14 est une paire témoin : les deux dossiers sont identiques, son écart mesure le hasard.", reponses=L, paires=P, totaux=T, cout_total=round(sum(x['usd'] for x in L), 4), cout_moyen=round(sum(x['usd'] for x in L)/6, 4)), open(D+'comparaison.json', 'w'), ensure_ascii=False, indent=1)
for x in L: print(x['question'], x['configuration'], x['note'], x['classes'], x['usd'], x['secondes'], x['jetons_total'], x['refus'], x['affirmations_prouvees'], x['trompeurs_ou_hors_sujet_cites'], x['caracteres'])
print(P, T, round(sum(x['usd'] for x in L), 4))
