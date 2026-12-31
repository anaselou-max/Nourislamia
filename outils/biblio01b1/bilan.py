"""Statut de chaque degré, jugements distincts et recoupements. Écrit le registre complet, le tableau par personne et les dossiers du Conseil.
Usage : python3 -I outils/biblio01b1/bilan.py <sortie de contre_audit.py> <copie des éditions> <docs/science/biblio-01b1/donnees>"""
import collections, csv, gzip, hashlib, io, json, pathlib, random, re, sys
D, E, O = map(pathlib.Path, sys.argv[1:4]); RAC = pathlib.Path(__file__).resolve().parents[2]; sys.dont_write_bytecode = True; sys.path.insert(0, str(RAC / 'outils/bibliotheque')); import garde_degres as G
R = list(csv.DictReader(open(D / 'degres.csv', encoding='utf-8-sig'))); T = {k: json.loads(v) for k, v in re.findall(r'export const (\w+) = (\{.*\});', (RAC / 'attributions-donnees.js').read_text())}
S = {k: {(b, (n if isinstance(v, dict) else '')): set((v if isinstance(v, str) else x).split()) for b, v in o.items() for n, x in (v.items() if isinstance(v, dict) else [('', v)])} for k, o in T.items()}
dans = lambda t, l, nom=None: l['numero'].split('~')[0] in S[t].get((l['recueil'], nom if nom is not None else l['nom_affiche']), ()); CINQ = {n for l in G.RETIRES.values() for n in l}
EDITION = {'abudawud': 'shamela 1726', 'tirmidhi': 'shamela 1435', 'nasai': 'shamela 829', 'ibnmajah': 'shamela 1198'}
def statut(l):
    q, p = l['nom_affiche'], l['preuve']
    if q.startswith('Bashar'): return ('E1', 'At-Tirmidhi') if p.endswith('mot pour mot') else ('E3', 'non établi')
    if q in CINQ: return ('E1', 'Al-Albani') if p.startswith('étiquette al-Albani') else ('E2', 'Al-Albani, par le lot')
    if dans('CONTRAIRES', l): return 'D', q
    if q == 'Al-Albani': return ('B', q) if dans('PROBABLES', l) else ('A', q)
    if q.startswith('Shuaib'): return ('C', q) if dans('ABSENTS', l) else ('A', q)
    return ('C' if l['recueil'] == 'abudawud' else 'B'), q
SENS = {'A': 'documentée', 'B': 'probable', 'C': 'provenance insuffisante', 'D': 'sources contradictoires, ou silence', 'E1': 'fausse, démontrée à cette ligne', 'E2': 'fausse par le lot, page de cette ligne non retrouvée', 'E3': 'non établie : ni sa note, ni une autre source retrouvée'}
reg = []; distincts = collections.defaultdict(set); T1 = collections.defaultdict(collections.Counter)
for l in R:
    s, vrai = statut(l); r = dans('RESERVES', l, ''); T1[l['recueil'], l['nom_affiche']][s] += 1
    distincts['Al-Albani' if vrai.startswith('Al-Albani') else vrai if vrai != 'non établi' else 'nom non établi : ' + l['nom_affiche']].add((l['recueil'], l['numero']))
    reg.append({'id': hashlib.sha256('|'.join((l['recueil'], l['numero'], l['nom_affiche'], l['valeur_affichee'])).encode()).hexdigest()[:12], 'recueil': l['recueil'], 'numero': l['numero'], 'nom_affiche_en_ligne': l['nom_affiche'], 'valeur_en_ligne': l['valeur_affichee'], 'fournisseur': 'quranlab, copie de hadith-api', 'source_primaire': EDITION[l['recueil']] if l['etiquette'] else '', 'etiquette_originale': l['etiquette'], 'jugement_original': l['jugement_imprime'], 'auteur_propose': vrai, 'reserve': 'oui' if r else '', 'certitude': s, 'affiche_apres': 'oui' if s in 'AB' else 'non', 'relecture_humaine': 'aucune'})
b = io.StringIO(); w = csv.DictWriter(b, list(reg[0])); w.writeheader(); w.writerows(reg); (O / 'registre-des-degres.csv.gz').write_bytes(gzip.compress(('\ufeff' + b.getvalue()).encode(), 9, mtime=0))
C = collections.Counter(x['certitude'] for x in reg); print(len(reg), dict(C), 'affichés après', sum(x['affiche_apres'] == 'oui' for x in reg)); print('distincts', {k: len(v) for k, v in distincts.items()}, sum(map(len, distincts.values())))
par = [{'recueil': k[0], 'nom': k[1], 'affiches_en_ligne': sum(v.values()), **{s: v[s] for s in SENS}, 'affiches_apres': v['A'] + v['B']} for k, v in sorted(T1.items())]
with open(O / 'par-personne.csv', 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, list(par[0])); w.writeheader(); w.writerows(par)
[print(*x.values()) for x in par]
refs = {k: {(x['recueil'], x['numero'].split('~')[0]) for x in reg if f(x)} for k, f in {'E (faux nom)': lambda x: x['certitude'][0] == 'E', 'C': lambda x: x['certitude'] == 'C', 'D': lambda x: x['certitude'] == 'D', 'réserve': lambda x: x['reserve'], 'A ou B': lambda x: x['certitude'] in 'AB'}.items()}
crois = {f'{a} ∩ {c}': len(refs[a] & refs[c]) for i, a in enumerate(refs) for c in list(refs)[i:]}; print(crois)
fam = lambda v: G.sens_en(v); parref = collections.defaultdict(list); [parref[x['recueil'], x['numero']].append(x) for x in reg]
faux = sum(len({y['nom_affiche_en_ligne'] for y in v}) > len({y['nom_affiche_en_ligne'] for y in v if y['affiche_apres'] == 'oui'}) for v in parref.values()); seul = sum(all(y['certitude'][0] == 'E' or y['nom_affiche_en_ligne'] == 'Al-Albani' for y in v) and len(v) > 1 for v in parref.values()); vide = sum(not any(y['affiche_apres'] == 'oui' for y in v) for v in parref.values()); div = sum(len({fam(y['valeur_en_ligne']) for y in v if y['affiche_apres'] == 'oui'} - {''}) > 1 for v in parref.values())
print('récits', len(parref), 'témoin en trop', faux, 'un seul savant montré comme plusieurs', seul, 'sans aucun jugement après', vide, 'divergence affichée après', div)
(O / 'bilan.json').write_text(json.dumps({'degres': len(reg), 'certitude': {k: [C[k], v] for k, v in SENS.items()}, 'jugements_distincts': {k: len(v) for k, v in distincts.items()}, 'recoupements_en_recits': crois, 'recits': len(parref), 'recits_avec_un_temoin_en_trop': faux, 'recits_ou_un_seul_savant_paraissait_plusieurs': seul, 'recits_sans_jugement_apres': vide, 'recits_avec_divergence_visible_apres': div, 'affiches_apres': sum(x['affiche_apres'] == 'oui' for x in reg)}, ensure_ascii=False, indent=1) + '\n')
# Dossiers pour des personnes qualifiées : cas critiques en entier, le reste par tirage au sort, par recueil et par type. La conclusion du programme va dans un fichier à part.
random.seed(20270101); res = list(csv.DictReader(open(O / 'reserves.csv', encoding='utf-8-sig'))); pris = set(); dos = []
def mettre(prio, titre, x, k):
    if k in pris: return
    pris.add(k); dos.append({'dossier': f'D{len(dos) + 1:03d}', 'priorite': prio, 'motif': titre, 'reference': k, 'jugement_original': x.get('jugement_original') or x.get('jugement_imprime', ''), 'degres_en_ligne': ' ; '.join(f"{y['nom_affiche_en_ligne']} = {y['valeur_en_ligne']}" for y in parref.get(tuple(k.split(':')), []))})
for x in res:
    if x['donnee_a_l_IA_en_production'] == 'True': mettre(1, 'donné à l’IA avec un jugement tronqué', x, x['reference'])
for x in res:
    if x['type'] in ('silence',) and x['degre_al_Albani_affiche'] or x['tete_contraire_a_l_affichage'] == 'True' or x['type'] == 'indéterminable': mettre(2, 'jugement de sens contraire, silence ou type illisible', x, x['reference'])
strates = collections.defaultdict(list)
for x in res: strates[2.5, 'réserve · ' + x['type'], x['reference'].split(':')[0]].append((x, x['reference']))
for x in reg:
    k = f"{x['recueil']}:{x['numero']}"
    if x['certitude'] == 'D': strates[3, 'sources contradictoires · ' + x['nom_affiche_en_ligne'], x['recueil']].append((x, k))
    if x['certitude'] == 'C': strates[4, 'provenance insuffisante · ' + x['nom_affiche_en_ligne'], x['recueil']].append((x, k))
    if x['certitude'] in ('E2', 'E3'): strates[5, 'faux nom non prouvé ligne à ligne · ' + x['nom_affiche_en_ligne'], x['recueil']].append((x, k))
    if x['certitude'] == 'B': strates[6, 'attribution probable · ' + x['nom_affiche_en_ligne'], x['recueil']].append((x, k))
for (p, t, _), l in sorted(strates.items()):
    for x, k in random.sample(l, min(8, len(l))): mettre(p, t, x, k)
c1, c2 = O.parent / 'conseil', ['dossier', 'priorite', 'motif', 'reference']; c1.mkdir(exist_ok=True)
with open(c1 / 'etape-1-a-remplir.csv', 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f); w.writerow(['dossier', 'reference', 'degres_en_ligne', 'savant qui a jugé', 'jugement exact, en arabe', 'portée du jugement', 'édition imprimée consultée et page', 'certitude', 'remarques']); [w.writerow([x['dossier'], x['reference'], x['degres_en_ligne'], *[''] * 6]) for x in dos]
with open(c1 / 'etape-2-a-ouvrir-apres.csv', 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, [*c2, 'jugement_original'], extrasaction='ignore'); w.writeheader(); w.writerows(dos)
print('dossiers', len(dos), collections.Counter(x['priorite'] for x in dos))
