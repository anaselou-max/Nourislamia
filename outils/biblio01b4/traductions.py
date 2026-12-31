"""Combien de traductions restent vraiment à relire ? Tout texte des 19 autres langues ajouté ou changé depuis l'ancienne production, sans doublon.
Usage : python3 -I outils/biblio01b4/traductions.py <dépôt ancienne production> <dossier de sortie>"""
import collections, csv, json, pathlib, sys
R, V, OUT = pathlib.Path(__file__).resolve().parents[2], pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); FICH = ['langues/{}.json', 'contenus/{}.json', 'contenus/fiches/{}.json', 'assets/livres/textes/{}.json', 'assets/imam/textes/{}.json', 'assets/rites/{}.json']
def plat(o, p=''):
    if isinstance(o, dict): return {k2: v2 for k, v in o.items() for k2, v2 in plat(v, f'{p}/{k}').items()}
    if isinstance(o, list): return {k2: v2 for i, v in enumerate(o) for k2, v2 in plat(v, f'{p}/{i}').items()}
    return {p: o} if isinstance(o, str) and o.strip() else {}
lire = lambda d, f: plat(json.loads((d / f).read_text())) if (d / f).exists() else {}
L, langues = [], sorted(p.stem for p in (R / 'assets/livres/textes').glob('*.json') if p.stem != 'fr')
for l in langues:
    for f in FICH:
        neuf, vieux, fr = lire(R, f.format(l)), lire(V, f.format(l)), lire(R, f.format('fr'))
        for k, v in neuf.items():
            if vieux.get(k) != v: L.append((l, f.split('/{')[0], k, fr.get(k, ''), v))
u = {}
for l, f, k, a, v in L: u.setdefault((l, a, v), []).append(f + k)
anc = list(csv.DictReader(open(R / 'docs/science/biblio-01b1/donnees/traductions-a-relire.csv', encoding='utf-8-sig'))); ici = {(l, v) for l, _, v in u}
print('emplacements', len(L), 'textes uniques', len(u), '| anciennes lignes', len(anc), 'uniques', len({(x['langue'], x['traduction']) for x in anc}), 'encore dans l’app', len({(x['langue'], x['traduction']) for x in anc} & ici)); print(collections.Counter(l for l, _, _ in u))
# Relecture par IA du 31/12/2026 : ce qu'elle a trouvé. Elle ne valide rien.
CORRIGES = [('contresens', 'ar bn de fa ha hi sw ur', 'degreInconnu', '« degré non établi » pouvait se lire « hadith non authentique »'), ('contresens', 'ha sw', 'nonEtabli', 'même risque'), ('contresens', 'ar', 'avisEcartes', '« auteur non établi » employait le mot de l’authenticité'), ('contresens', 'bn', 'avisProbable', '« attribution » était rendu par « lien »'), ('exagération de certitude', 'hi ur ha', 'mDesc', '« documentés » était rendu par « certifiés »'), ('exagération de certitude', 'en', 'part', '« édition de comparaison » était rendu par « édition de référence »')]
A_TRANCHER = [('risque terminologique', 'ur zh-Hans zh-Hant id ms sw', 'avisProbable probable', '« probable » est rendu par un mot proche de « possible » : plus prudent que le français, laissé tel quel'), ('problème stylistique', 'ar', 'arabeSeul', 'la phrase sur la traduction est sans objet en arabe : laissée hors du texte')]
# 01B.5 : les 14 défauts démontrés, corrigés par outils/biblio01b5/finales.py
CORRIGES += [('condition ou exception perdue', 'fa hi bn ha', 'avecReserve avisReserve lireReserve reserve', '« réserve » était rendu par « exception » : trop étroit (01B.5)'), ('condition ou exception perdue', 'sw', 'avecReserve avisReserve lireReserve reserve', '« réserve » était rendu par « condition » (01B.5)'), ('exagération d’une certitude', 'fa nl ru sw', 'part', '« édition de comparaison » était rendu par « édition de référence » (01B.5)')]
note = {(l, k): (g, 'corrigé, à confirmer', m) for g, ls, ks, m in CORRIGES for l in ls.split() for k in ks.split()}; note.update({(l, k): (g, 'à trancher', m) for g, ls, ks, m in A_TRANCHER for l in ls.split() for k in ks.split()})
SENS = set('mDesc status catDetailDesc hadithsSub hadithsIntro expFooter complet sans_preface incertain part entrees livres religieuxAide jamaisCompare avisReserve avisProbable probable avisEcartes avisContraire nonEtabli avecReserve reserve arabeSeul degreInconnu verifiee partielle indeterminee relDocumentaire relScientifique aucune confirmer nonAutorise parIA tradAuto cDegres desc sansJuge'.split()); c = collections.Counter(); g = collections.Counter()
lignes = collections.defaultdict(list)
for (l, a, v), w in u.items():
    k = w[0].split('/')[-1]; n = note.get((l, k)) or note.get((l, w[-1].split('/')[-1])) or ('', '', ''); lignes[l].append({'francais': a, 'traduction': v, 'priorite': '1' if n[0] else '2' if k in SENS or (k.isdigit() and len(a) > 25) else '3', 'defaut_repere_par_ia': n[0], 'etat': n[1], 'remarque': n[2], 'ou': ' ; '.join(w)[:160], 'juste ? (oui / non)': '', 'correction proposée': ''}); c[lignes[l][-1]['priorite']] += 1; g[n[0] or 'rien de repéré', n[1]] += 1
for l, x in lignes.items():
    x.sort(key=lambda y: y['priorite']); w = csv.DictWriter(open(OUT / f'{l}.csv', 'w', encoding='utf-8-sig', newline=''), ['n°', *x[0]]); w.writeheader(); w.writerows({'n°': f'{l}-{i + 1:03d}', **y} for i, y in enumerate(x))
print('priorités', dict(c)); print(dict(g))
