"""CORAN 04 — étape 5 : le registre. python3 outils/coran-citations/classer.py <src.json> <acces.json> <dossier de sortie> [classeur privé.csv]
Deux origines pour un classement, toujours dites : « règle » (programme) ou « lecture » (decisions.json, passages lus un par un pendant CORAN 04 par une IA, jamais par une personne qualifiée).
Le registre public ne recopie aucun texte d'ouvrage : des positions, des références et des empreintes. Le classeur privé, lui, porte les contextes ; il ne va jamais dans le dépôt."""
import csv, hashlib, sys
sys.dont_write_bytecode = True
from commun import *
from analyse import HADITH
ICI = os.path.dirname(os.path.abspath(__file__))
CAT = {1: 'citation exacte', 2: 'citation partielle exacte', 3: 'différence de graphie', 4: 'différence de vocalisation', 5: 'différence de codage Unicode', 6: 'citation sans vocalisation', 7: 'variante de lecture potentiellement reconnue', 8: 'variante documentée par une source compétente', 9: 'explication incorporée à la citation', 10: 'paraphrase du sens', 11: 'citation historique comportant un écart', 12: 'erreur de numérisation démontrée', 13: "erreur d'importation démontrée", 14: 'erreur déjà présente chez le fournisseur', 15: 'fausse correspondance informatique', 16: 'élément indéterminé'}
SENS = {'CP-388a057c70c7', 'CP-013cf6bdf6d4'}      # complété plus bas : sens renversé ou rompu
plat = lambda w: re.sub('يي', 'ي', lettres(w).replace('ة', 'ت'))
def regle(M, b):
    if b['couv'] < .6:
        av = MARQUES.sub('', b['avant'])[-80:]; h = HADITH.search(av) or HADITH.search(MARQUES.sub('', b['brut']))
        return 15, "parole prophétique, récit ou formule : quelques mots ressemblent à un verset, la phrase n'en est pas un" if h else "texte de l'auteur ou parole rapportée : la ressemblance avec un verset est fortuite", 'élevée' if h else 'moyenne'
    R = [e for e in b['ecarts'] if e['t'] == 'remplace' and plat(e['mot']) != plat(e['courant'])]; A = [e for e in b['ecarts'] if e['t'] in ('ajout', 'omission')]; sauts = [e for e in b['ecarts'] if e['t'] == 'saut']
    V = [v for v in b['voyelles'] if v['textes'] or v['lecteurs']]; V = [v for v in V if v['sorte'] == 'voyelle' and '\u06e2' not in v['hafs']]
    G = [e for e in b['ecarts'] if e['t'] == 'graphie' or (e['t'] == 'remplace' and plat(e['mot']) == plat(e['courant']))]
    if R or A:
        if not A and all(e['textes'] or e['lecteurs'] for e in R): return 8, 'chaque mot différent se lit dans une des dix lectures (textes du Complexe du Roi Fahd ou table du Centre Tafsir)', 'élevée'
        t = []; t += [f'{len(R)} mot(s) différent(s)'] if R else []; n = sum(e['t'] == 'ajout' for e in A); t += [f'{n} mot(s) en plus'] if n else []; n = sum(e.get('mots', 0) for e in A if e['t'] == 'omission'); t += [f'{n} mot(s) omis'] if n else []
        return 11, ', '.join(t) + " ; citation de mémoire, du sens ou abrégée : l'origine n'est pas établie", 'moyenne'
    if V: return 8, 'vocalisation propre à une des dix lectures', 'élevée'
    if sauts:
        D = [(x[1], y[1]) for x, y in zip(b['pas'], b['pas'][1:]) if x[1] is not None and y[1] is not None and y[1] not in (x[1], x[1] + 1)]
        bord = lambda p, q: (p + 1 in M.fins) or (q in M.fins)
        return (2, 'plusieurs passages exacts réunis entre les mêmes signes', 'élevée') if all(bord(p, q) for p, q in D) else (11, 'morceaux exacts de plusieurs versets réunis en une seule phrase', 'moyenne')
    if G: return 3, 'mêmes mots, orthographe courante ou ancienne (tâ’ ouverte ou fermée, mots collés ou séparés, yâ’ doublé)', 'élevée'
    q = [p[1] for p in b['pas'] if p[1] is not None]; fin = b['pas'][-1]; e = fin[3] if len(fin) > 3 else q[-1]
    return (1 if q[0] in M.fins and e + 1 in M.fins else 2), 'tous les mots du mushaf, dans l’ordre', 'élevée'
def main(src, acc, o, prive=None, d=None):
    d = d or os.path.join(os.path.dirname(src), 'src'); M = Mushaf(d); M.fins = set(M.debut.values()) | {len(M.M)}
    B, X, DEC = (json.load(open(f, encoding='utf8')) for f in (src, acc, ICI + '/decisions.json')); reg = json.load(open(R + '/assets/livres/registre.json', encoding='utf8')); fi = json.load(open(R + '/assets/livres/fiches.json', encoding='utf8'))['ouvrages']
    P = {l['identifiant']: l for l in csv.DictReader(open(R + '/docs/science/coran-03c/priorites-coran-04.csv', encoding='utf8'))}; IDX = {}; out, prv = [], []; vus = {}
    for b in B:
        l = b['livre']
        if l not in IDX:
            ix = json.loads(livre(l + '/index.json.gz')); I = ix['ids'].split(' ') if isinstance(ix['ids'], str) else ix['ids']; IDX[l] = (ix, {k: i for i, k in enumerate(I)})
        ix, rang = IDX[l]; i = rang.get(b['passage'], -1); haut = lambda T: next((x[0] for x in reversed(T) if x[1] <= i), '') if i >= 0 else ''
        cat, note, cert = regle(M, b); par = 'règle'
        if b['id'] in DEC: y = DEC[b['id']]; cat, note, cert, par = y['cat'], y['note'], y['certitude'], 'lecture'
        two = b['seconde']['accord'] if b['seconde'] else 'aucune autre saisie consultée'; sec = []
        if cat == 14:
            # démontrée à la numérisation quand une saisie indépendante du même ouvrage porte bien le mot du mushaf
            E = [e for e in b['ecarts'] if e['t'] == 'remplace']
            if two == 'autre texte' and E and all(lettres(e['courant']) in b['seconde']['lu'] for e in E): cat = 12; sec.append(14 if b['fournisseur'] else '')
            elif b['fournisseur'] is not True: cat = 12 if b['fournisseur'] is None else 13
        if cat not in (15,) and not b['vocalise'] and b['couv'] >= .6: sec.append(6)
        if cat != 15 and b['couv'] >= .6 and cat not in (1, 2, 3) and any(e['t'] == 'graphie' for e in b['ecarts']): sec.append(3)
        erreur = cat in (12, 13, 14); e = fi.get(l, {}); g = reg['editions'][l]; x = X[b['id']]; cle = (l, lettres(b['brut'].replace(' ', ''))); vus.setdefault(cle, b['id'])
        nature = 'non coranique' if cat == 15 else 'lecture rapportée' if cat in (7, 8) else 'citation mêlée de mots de l’auteur' if cat == 9 else 'citation directe' + (' de plusieurs versets' if any(z['t'] == 'saut' for z in b['ecarts']) else '')
        grave = 'aucune' if cat == 15 else 'forte' if b['id'] in SENS or (cat in (12, 13, 14) and 'renvers' in note) else 'élevée' if erreur else 'moyenne' if cat in (5, 7, 8, 11, 16) else 'faible'
        origine = {15: 'rapprochement du programme de 03B', 12: 'numérisation', 13: 'importation', 14: 'présente chez le fournisseur'}.get(cat, 'ouvrage ou auteur' if cat in (7, 8, 9) else 'orthographe courante' if cat in (1, 2, 3, 6) else 'non établie')
        humain = 'non' if cat in (1, 2, 3, 6) or (cat == 15 and cert == 'élevée') else 'spécialiste des lectures' if cat in (7, 8) else "ouvrir l'édition imprimée" if cat in (5, 12, 13, 14, 16) else 'relecteur du Coran' if cat in (4, 9, 10, 11) else 'relecteur des hadiths'
        out.append(dict(identifiant=b['id'], ouvrage=g['nom'], livre=l, auteur=g['a'], edition_numerique=(reg['sources'].get(g['s']) or {}).get('n', g['s']), edition_imprimee=(e.get('imprime') or 'non indiquée par le fournisseur'), edition_de_comparaison=((e.get('comp') or {}).get('maison') or ''),
            fournisseur=g['s'], volume=(re.match(r'(\d+):', b['passage']) or ['', ''])[1] if g.get('g') != 'v' and b['genre'] == 'p' and ':' in b['passage'] else '', repere=b['passage'], chapitre=haut(ix.get('sous') or []) or haut(ix.get('toc') or []), fichier=b['fichier'], position=b['position'], longueur=b['longueur'],
            empreinte_du_passage=hashlib.sha256(b['brut'].encode()).hexdigest()[:16], empreinte_du_contexte=hashlib.sha256((b['avant'] + b['brut'] + b['apres']).encode()).hexdigest()[:16], reference_supposee=(b['lieu'] + ('' if b['fin_lieu'] == b['lieu'] else '–' + b['fin_lieu'])) if cat != 15 else '', verset_propose_par_03B=b['ancien_verset'], reference_imprimee=b['reference_imprimee'],
            nature=nature, categorie=cat, categorie_nom=CAT[cat], categories_secondaires=' '.join(str(z) for z in sec if z), nature_de_l_ecart=note, mots=b['n'], mots_differents=sum(z['t'] == 'remplace' for z in b['ecarts']) if cat != 15 else '', mots_en_plus=sum(z['t'] == 'ajout' for z in b['ecarts']) if cat != 15 else '', mots_omis=sum(z.get('mots', 0) for z in b['ecarts'] if z['t'] == 'omission') if cat != 15 else '',
            origine_probable=origine, identique_au_fournisseur={True: 'oui', False: 'non', None: 'source non relue'}[b['fournisseur']], autre_saisie=two, public='oui', nour_ia=x['nour'], espace_imam='même suite de mots dans un hadith du recueil' if x['hadiths'] else 'non', gravite=grave, certitude=cert, expertise_humaine=humain, classe_par=par, repete=vus[cle] if vus[cle] != b['id'] else '', decision_humaine='à faire' if humain != 'non' else ''))
        prv.append([b['id'], g['nom'], b['passage'], out[-1]['reference_supposee'], cat, CAT[cat], note, out[-1]['gravite'], cert, humain, ' | '.join(f"{z.get('mot', '')} ≠ {z.get('hafs', '')}" if z['t'] == 'remplace' else f"+ {z['mot']}" if z['t'] == 'ajout' else f"− {z['mots']} mot(s)" for z in b['ecarts'] if z['t'] in ('remplace', 'ajout', 'omission')) if cat != 15 else '', re.sub(r'\s+', ' ', b['avant'][-160:]), b['brut'], re.sub(r'\s+', ' ', b['apres'][:160]), '', ''])
    os.makedirs(o, exist_ok=True); w = csv.DictWriter(open(o + '/registre-2422.csv', 'w', encoding='utf8', newline=''), list(out[0])); w.writeheader(); w.writerows(out)
    json.dump(out, open(o + '/registre-2422.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    if prive:
        w = csv.writer(open(prive, 'w', encoding='utf-8-sig', newline='')); w.writerow(['identifiant', 'ouvrage', 'repère', 'verset', 'n°', 'catégorie', 'nature', 'gravité', 'certitude', 'expertise', 'différences', 'avant', 'passage', 'après', 'décision du relecteur', 'nom et date']); w.writerows(prv)
    C = collections.Counter(z['categorie'] for z in out); print({CAT[k]: C[k] for k in CAT}); err = [z for z in out if z['categorie'] in (12, 13, 14)]
    print('erreurs', len(err), collections.Counter(z['livre'] for z in err), collections.Counter(z['identique_au_fournisseur'] for z in err)); print('uniques', len(set(vus.values())), 'lus', sum(z['classe_par'] == 'lecture' for z in out), collections.Counter(z['expertise_humaine'] for z in out), collections.Counter(z['gravite'] for z in out))
if __name__ == '__main__': main(*sys.argv[1:])
