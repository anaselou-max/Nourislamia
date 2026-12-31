"""Chaque jugement imprimé d'al-Albani dont la précision a été perdue : type, sens du jugement entier, risque, présence dans le recueil lu par l'IA.
Usage : python3 -I outils/biblio01b1/reserves.py <sortie de contre_audit.py> <réserves de 01B> <dossier de sortie>
Le type est posé par des mots, jamais par un avis : une ligne ambiguë est dite « indéterminable » et part chez une personne qualifiée."""
import collections, csv, gzip, json, pathlib, re, sys
D, B1, O = map(pathlib.Path, sys.argv[1:4]); RAC = pathlib.Path(__file__).resolve().parents[2]
sys.path.insert(0, str(RAC / 'outils/bibliotheque')); sys.dont_write_bytecode = True; import garde_degres as G      # même définition d'une réserve que la garde de l'import
R = list(csv.DictReader(open(D / 'degres.csv', encoding='utf-8-sig'))); vieux = {(l['recueil'], l['numero']): l for l in csv.DictReader(open(B1, encoding='utf-8-sig'))}
n0 = lambda n: n.split('~')[0]; plat = lambda s: re.sub('[أإآ]', 'ا', s)
SILENCE = r'سكت عنه'
TYPES = [('silence', SILENCE), ('conditionnel', r'ان كان|احتمال|يحتمل|ان شاء الله'),
  ('partie du texte', r'دون|الا |سوى|عدا|الشطر|جملة|فقرة|المرفوع منه|يصح منه|بعضه|الطرف الاول|من قوله|القصة|قصة|غير ان'),
  ('ajout ou expression', r'قوله|قول |زياد|لفظ|بذكر|ذكر|مدرج|السياق|التمام|بتربيع|بتعشير|رواية|كلمة'),
  ('arrêt ou élévation (mawquf, marfu‘)', r'والصحيح (?:\S+ ){0,2}(?:موقوف|وقفه|مرفوع|مرسل|مقطوع)|والصواب|والمحفوظ|والمرفوع|الرفع|حكم المرفوع|مرفوعا|ومرفوع|وقفه|مخالف|من فعله'),
  ('chaîne', r'سند|المتن|منقطع|معضل|مضطرب|لم يسمع|سمع من|معلول'), ('contradiction interne', r'لكن')]
IMAM = {h['i']: h for h in json.loads(gzip.open(RAC / 'assets/imam/hadiths.json.gz').read())}
par = collections.defaultdict(dict)
for l in R: par[l['recueil'], n0(l['numero'])].setdefault('L', []).append(l)
tete = lambda v: 'faible' if re.match(r'\W*(?:ضعيف|منكر|شاذ|موضوع|باطل)', v) else 'accepté' if re.match(r'\W*(?:صحيح|حسن)', v) else 'aucun'
from_en = lambda v: 'faible' if re.search("da.?if|munkar|shadh|mawdu|batil", v, re.I) else 'accepté' if re.search('sahih|hasan', v, re.I) else 'autre'
S = []
for (b, n), o in par.items():
    j = next((l['jugement_imprime'] for l in o['L'] if l['etiquette'] and l['jugement_imprime'] and l['numero_concordant'] == 'True'), '') or vieux.get((b, n), {}).get('reserve_imprimee', ''); p = plat(j).split(' قال معد')[0]
    if (b, n) not in vieux and not (j and G.RESERVE.search(G.plat(j))): continue
    alb = next((l['valeur_affichee'] for l in o['L'] if l['nom_affiche'] == 'Al-Albani'), ''); t = [k for k, r in TYPES if re.search(r, p)] or ['indéterminable']; k = f'{b}:{n}'; im = [x for x in (k,) if x in IMAM]
    S.append({'reference': k, 'jugement_imprime': j, 'type': t[0], 'autres_types': ' + '.join(t[1:]), 'sens_de_la_tete': tete(p), 'degre_al_Albani_affiche': alb, 'sens_affiche': from_en(alb) if alb else '', 'tete_contraire_a_l_affichage': bool(alb) and tete(p) != 'aucun' and tete(p) != from_en(alb),
      'connue_en_01B': (b, n) in vieux, 'dans_le_recueil_de_l_app': bool(im), 'donnee_a_l_IA_en_production': bool(im) and not IMAM[k].get('m'),
      'traitement': 'quarantaine : aucun jugement affiché sous son nom' if t[0] == 'silence' else 'quarantaine : la valeur en ligne dit le contraire du jugement, elle n’est plus affichée' if bool(alb) and tete(p) != 'aucun' and tete(p) != from_en(alb) else 'mention « réserve » à côté du degré, jamais preuve catégorique', 'relecture_humaine': 'à faire'})
rang = lambda x: (not x['donnee_a_l_IA_en_production'], x['type'] != 'silence', not x['tete_contraire_a_l_affichage'], x['reference'].split(':')[0], int(re.search(r'\d+', x['reference'])[0])); S.sort(key=rang)
with open(O / 'reserves.csv', 'w', encoding='utf-8-sig', newline='') as f: w = csv.DictWriter(f, list(S[0])); w.writeheader(); w.writerows(S)
C = collections.Counter
print(len(S), C(x['connue_en_01B'] for x in S)); print(C(x['type'] for x in S)); print('affichage contraire', sum(x['tete_contraire_a_l_affichage'] for x in S)); print('silence', C(x['degre_al_Albani_affiche'] for x in S if x['type'] == 'silence'))
print('recueil', sum(x['dans_le_recueil_de_l_app'] for x in S), 'IA', sum(x['donnee_a_l_IA_en_production'] for x in S))
for x in S:
    if x['dans_le_recueil_de_l_app'] or x['type'] in ('indéterminable', 'silence') and x['degre_al_Albani_affiche']: print(x['reference'], x['type'], x['degre_al_Albani_affiche'], '|', x['jugement_imprime'][:110], x['connue_en_01B'], x['donnee_a_l_IA_en_production'])
