#!/usr/bin/env python3
"""Phase 4D.1 : compte les causes des erreurs et écrit les tableaux CSV. Gratuit, sans réseau, ne touche pas au moteur.
   python3 outils/qualite/impact-4d1.py            écrit les fichiers
   python3 outils/qualite/impact-4d1.py --verifier contrôle seulement (code 1 si un fichier n'est plus à jour)"""
import csv, gzip, io, json, os, re, sys
from collections import Counter
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(R, 'docs/qualite/v10')
FAMILLES = {'vérificateur': 'K', 'recherche et transmission': 'DEL', 'livre présent, fermé à l’IA': 'C',
            'raisonnement et langue': 'IJ', 'absence documentaire réelle': 'ABFGH', 'technique ou indéterminée': 'MNT'}
AUTOMATIQUES = ('voisin ajouté d’office', 'verset ajouté par ressemblance', 'nombre imposé par livre (rang au-delà du troisième)', 'livre nommé, tête de liste')
VERIFIER = '--verifier' in sys.argv
ecarts = []

def lire(n): return json.load(open(os.path.join(R, n), encoding='utf-8'))
def poser(nom, texte):
    p = os.path.join(D, nom)
    if VERIFIER:
        if not os.path.exists(p) or open(p, encoding='utf-8', newline='').read() != texte: ecarts.append(nom)
    else: open(p, 'w', encoding='utf-8', newline='').write(texte)
def tableau(nom, lignes):
    s = io.StringIO(newline=''); w = csv.DictWriter(s, list(lignes[0]), lineterminator='\n'); w.writeheader()
    for l in lignes: w.writerow({k: ' ; '.join(map(str, v)) if isinstance(v, list) else v for k, v in l.items()})
    poser(nom, '\ufeff' + s.getvalue())
def pc(n, t): return round(100 * n / t, 1)

def famille(c): return next(f for f, l in FAMILLES.items() if c in l)
def erreurs():
    e = lire('docs/qualite/v10/erreurs.json')['erreurs']; t = len(e)
    assert len({x['id'] for x in e}) == t and len({(tuple(x['questions']), x['defaut'], tuple(x['campagnes'])) for x in e}) == t, 'doublon'
    tableau('erreurs.csv', e)
    P = Counter(x['cause_principale'] for x in e); S = Counter(c for x in e for c in x['causes_secondaires'])
    F = Counter(famille(x['cause_principale']) for x in e)
    def f(sel): return dict(total=len(sel), familles={k: Counter(famille(x['cause_principale']) for x in sel)[k] for k in FAMILLES})
    com = sorted({i for c in lire('docs/qualite/v10/commentaires.json')['commentaires'] for i in c['erreurs_possibles']})
    doc = [x['id'] for x in e if set('ABFG') & {x['cause_principale'], *x['causes_secondaires']}]
    return dict(total=t, causes={c: dict(principale=P[c], secondaire=S[c], part=pc(P[c], t)) for c in 'ABCDEFGHIJKLMNT'},
        familles={k: dict(n=F[k], part=pc(F[k], t)) for k in FAMILLES}, plusieurs_causes=sum(bool(x['causes_secondaires']) for x in e),
        chevauchements=dict(Counter('+'.join([x['cause_principale'], *x['causes_secondaires']]) for x in e if x['causes_secondaires'])),
        statuts=dict(Counter(x['statut_cause'] for x in e)), gravites=dict(Counter(x['gravite'] for x in e)), types=dict(Counter(x['type'] for x in e)),
        par_campagne={c: f([x for x in e if any(y.rstrip('*') == c for y in x['campagnes'])]) for c in ('V2', '2C', '2D', '3A', '3B', '4A', '4C')},
        non_mineures=f([x for x in e if x['gravite'] != 'mineure']), critiques=f([x for x in e if x['gravite'] == 'critique']),
        sans_verificateur=f([x for x in e if x['cause_principale'] != 'K']), toujours_vraies=f([x for x in e if x['etat'] == 'toujours vrai']),
        manque_documentaire_cite=dict(n=len(doc), part=pc(len(doc), t), ids=doc),
        commentaire_de_hadith_possible=dict(n=len(com), part=pc(len(com), t), ids=com))

def passages():
    a = [x for x in lire('docs/qualite/v9/autopsie.json') if x['classe'] in 'GHI']; m = lire('docs/qualite/v10/meilleures-sources.json')['questions']
    bons = {}
    for x in lire('docs/qualite/v9/autopsie.json'):
        if x['classe'] == 'A': bons.setdefault(x['q'], []).append(f"{x['livre']} {x['reference']}")
    L = [dict(question=x['q'], passage=f"{x['livre']} {x['reference']}", classe=x['classe'], pourquoi=x['pourquoi'], cause_technique=x['cause'],
        bon_texte_deja_recu=bons.get(x['q'], []), bon_texte_possede_non_relie=m[x['q']]['non_relie'], source_absente_utile=m[x['q']]['absent_utile'],
        lacune_reelle_pour_la_question=m[x['q']]['besoin'], cause_du_mauvais_passage='défaut de recherche',
        mauvais_passage_quand_meme='oui, règle automatique' if x['cause'] in AUTOMATIQUES else 'probable, non mesuré') for x in a]
    poser('passages.json', json.dumps(dict(note='Les 174 passages hors sujet ou trompeurs de la phase 4C. Sources proposées par question. Jugement d’une IA, aucune relecture humaine.', passages=L), ensure_ascii=False, indent=1)); tableau('passages.csv', L)
    return dict(total=len(L), classes=dict(Counter(x['classe'] for x in L)), bon_texte_deja_recu=sum(bool(x['bon_texte_deja_recu']) for x in L),
        bon_texte_possede_non_relie=sum(bool(x['bon_texte_possede_non_relie']) for x in L), question_avec_lacune_reelle=sum(x['lacune_reelle_pour_la_question'] != 'non' for x in L),
        regle_automatique=sum(x['mauvais_passage_quand_meme'].startswith('oui') for x in L), causes_techniques=dict(Counter(x['cause_technique'] for x in L)))

NEUF = ('bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah', 'malik', 'ahmad', 'darimi')
PAR_VERSET = ('sadi', 'ibnkathir')  # donnés à l'IA par numéro de verset, pas par la recherche de mots
def references(b):
    d = os.path.join(R, 'assets/livres', b, 'ar')
    for f in sorted(os.listdir(d)):
        for e in json.loads(gzip.open(os.path.join(d, f)).read()):
            if e[1] != 'k': yield str(e[0])
def bibliotheque():
    inv = {x['id']: x for x in csv.DictReader(open(os.path.join(R, 'docs/bibliotheque/inventaire.csv'), encoding='utf-8-sig'))}
    reg = lire('assets/corpus/registre.json')['ouvrages']; L = []
    for i, r in reg.items():
        e = inv[i]['etat']; c = r['completude']; etat = 'sans texte' if e == 'absent' else 'complet' if c.startswith('complet') else 'incomplet' if c.startswith('incomplet') else c
        L.append(dict(id=i, titre=r['titre'], auteur=r['auteur_affiche'], discipline=r['discipline'], ecole=r['ecole'], etat=etat, passages=r.get('passages') or 0,
            manque=str(r.get('parties_absentes') or ''), relie_ia='par mots' if r.get('connecte') else 'par verset' if i in PAR_VERSET else 'non', provenance=r['provenance'], licence=r['licence'],
            droit_ia=r['droits']['transmission_ia'], action=inv[i]['action']))
    assert len({x['id'] for x in L}) == len(L) and len({(x['titre'], x['auteur']) for x in L}) == len(L), 'doublon'
    tableau('bibliotheque.csv', L); poser('bibliotheque.json', json.dumps(L, ensure_ascii=False, indent=1))
    neuf = []
    for b in NEUF:
        ref = list(references(b)); n = set()
        for x in ref:
            k = re.sub(r'(?<=\d)[a-z]+', '', x.split(':')[-1])
            for p in re.split(r'[,،/]', k):
                m = re.match(r'\s*(\d+)(?:\s*-\s*(\d+))?', p)
                if m: n.update(range(int(m[1]), int(m[2] or m[1]) + 1))
        abs_ = [x for x in range(1, max(n) + 1) if x not in n and not (b == 'muslim' and x < 8)]  # Muslim 1 à 7 : introduction, rangée à part (l0-…)
        neuf.append(dict(recueil=b, passages=len(ref), dernier_numero=max(n), numeros_sans_entree=abs_, nombre_sans_entree=len(abs_), provenance=reg[b]['provenance'], licence=reg[b]['licence'], controle=reg[b].get('controle', '')))
    tableau('neuf-recueils.csv', neuf)
    return dict(total=len(L), etats=dict(Counter(x['etat'] for x in L)), relies_ia=[x['id'] for x in L if x['relie_ia'] != 'non'],
        possedes_non_relies=sum(x['etat'] != 'sans texte' and x['relie_ia'] == 'non' for x in L), neuf_recueils={x['recueil']: x['numeros_sans_entree'] for x in neuf})

CAS = 'R04 R05 R07 R10 R11 R12 Q01 Q03 Q04 Q12 Q13 Q14 Q15 Q16 Q20'.split()
ESSAIS = {'2C': 'docs/qualite/v3/2c/essai-v3.json', '2D': 'docs/qualite/v3/2d/essai-2d.json', '3A': 'docs/qualite/v4/essais/essai-3a.json',
          '4A': 'docs/qualite/v6/essais/essai-4a.json', '4C': 'docs/qualite/v8/essais/essai-4c.json'}
INCERTAIN = {'R04': 'quel avis présenter à une personne dont l’école est inconnue', 'R05': 'définition exacte et ses limites', 'R07': 'jugement sur la formule', 'R10': 'force du récit de ‘A’isha et exposé des écoles',
    'R11': 'durée et distance selon les écoles', 'R12': 'choix entre les conciliations', 'Q01': 'réserve malikite', 'Q03': 'limites de l’intention tardive par école', 'Q04': 'avis hanbalite sur le demi-tour',
    'Q12': 'aucune urgente', 'Q13': 'règles de traduction', 'Q14': 'aucune urgente', 'Q15': 'qualification du contrat réel', 'Q16': 'tout partage réel', 'Q20': 'aucune urgente'}
def dossiers():
    err = lire('docs/qualite/v10/erreurs.json')['erreurs']; B = lire('docs/qualite/v10/references-b.json')['references']; A = []; qs = {}
    for c, f in ESSAIS.items():
        d = lire(f)
        for x in d if isinstance(d, list) else d['questions']:
            if x['id'] not in CAS: continue
            e = x.get('essai', x); recu = sorted({y.replace('/', ' ', 1).replace(':', ' ', 1) if '/' not in y else y.replace('/', ' ', 1) for y in e['transmis']})
            cite = sorted({y.replace('/', ' ', 1) if '/' in y else y.replace(':', ' ', 1) for y in (e.get('cites') or [])} | {f'{b} {r}' for b, r in re.findall(r'\[\[[hp]:(\w+):([^\]|]+)', str(e.get('retenu') or ''))})
            if not cite: cite = sorted(y.replace('/', ' ', 1) for y in (e.get('passages_cites') or {}))
            livres = {'malik', *PAR_VERSET, 'nukhba', 'ibnsalah', 'mughni', 'mabsut', 'umm', 'bidayamujtahid'}
            qs[x['id']] = x.get('q') or x.get('question')
            A.append(dict(cas=x['id'], campagne=c, hadiths_recus=[y for y in recu if y.split()[0] not in livres], passages_recus=[y for y in recu if y.split()[0] in livres], references_utilisees=cite))
    poser('dossiers-a.json', json.dumps(dict(note='Preuves réellement reçues par l’IA, relevées dans les traces. V2 : aucune trace de livre de droit, ils étaient fermés.', dossiers=A), ensure_ascii=False, indent=1))
    t = ['# 06 — Quinze cas difficiles, dossiers A et B', '', '> Écrit par `outils/qualite/impact-4d1.py`. Rapprochements faits par une IA, **aucune validation humaine**.', '',
         '- **Dossier A** : ce que l’IA a reçu pendant les vrais essais (traces). Listes complètes : `docs/qualite/v10/dossiers-a.json`.',
         '- **Dossier B** : preuves en plus, consultables. **Rien n’a été donné à l’IA** : ce ne sont pas des réponses améliorées, seulement des références.',
         '- Les textes externes ne sont pas recopiés. Numéros : ceux de notre bibliothèque, sauf « externe ».', '']
    for c in CAS:
        t += [f'## {c}', '', f'> {" ".join(qs[c].split())}', '', '**Dossier A, réellement reçu**', '', '| Essai | Hadiths | Passages de livres | Références utilisées |', '|---|---|---|---|']
        for a in A:
            if a['cas'] == c: t.append(f"| {a['campagne']} | {len(a['hadiths_recus'])} | {len(a['passages_recus'])} | {', '.join(a['references_utilisees']) or 'aucune'} |")
        t += ['', '**Défauts relevés**', ''] + [f"- {e['id']}, cause {'+'.join([e['cause_principale'], *e['causes_secondaires']])} : {e['defaut']}" + (f" ({e['etat']})" if e['etat'] != 'non réexaminé' else '') for e in err if c in e['questions']]
        t += ['', '**Dossier B, consultable**', '', '| Référence | Auteur | Accès | Pourquoi | Ce qu’elle apporte | Droits |', '|---|---|---|---|---|---|']
        for b in B:
            if b['cas'] == c:
                r = f"{b['ouvrage']}, {b['reference']}"; r = f"[{r}]({b['lien']})" if b['lien'] else r
                t.append(f"| {r} | {b['auteur']} | {b['statut_acces']} | {b['raison']} | {b['apport']} | {b['droits']} |")
        t += ['', f'**À faire valider par une personne qualifiée** : {INCERTAIN[c]}.', '']
    f = os.path.join(R, 'docs/science/phase-4d1/06_DOSSIERS_A_B.md'); x = '\n'.join(t)
    if VERIFIER: (not os.path.exists(f) or open(f, encoding='utf-8').read() != x) and ecarts.append('06_DOSSIERS_A_B.md')
    else: open(f, 'w', encoding='utf-8').write(x)
    return dict(cas=len(CAS), references=len(B), externes=sum(b['statut_acces'] == 'externe' for b in B), par_acces=dict(Counter(b['statut_acces'] for b in B)))

m = dict(erreurs=erreurs(), passages=passages(), bibliotheque=bibliotheque(), dossiers=dossiers())
for nom, cle in (('commentaires', 'commentaires'), ('disciplines', 'disciplines'), ('ecoles', 'ecoles'), ('references-b', 'references')): tableau(nom + '.csv', lire(f'docs/qualite/v10/{nom}.json')[cle])
p = lire('docs/qualite/v10/plan.json'); plan = [dict(rang=r, **x) for r in ('indispensables_10', 'prioritaires_25', 'complementaires_50') for x in p[r]]
assert len({(x['titre'], x['auteur']) for x in plan}) == 85; tableau('plan.csv', plan)
m['plan'] = dict(nommes=len(plan), nouveaux=sum(x['etat'] == 'nouveau' for x in plan), total_apres=75 + sum(x['etat'] == 'nouveau' for x in plan))
poser('mesures.json', json.dumps(m, ensure_ascii=False, indent=1))
if VERIFIER: print('à refaire : ' + ', '.join(ecarts) if ecarts else 'à jour'); sys.exit(bool(ecarts))
print(json.dumps(m, ensure_ascii=False, indent=1))
