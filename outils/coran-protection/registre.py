"""Registre des passages de la bibliothèque qui ressemblent à un verset sans avoir les mêmes lettres. Lecture seule : aucun ouvrage n'est modifié.
python3 outils/coran-protection/registre.py docs/science/coran-03/registre-passages.csv
Le registre donne la place, l'empreinte et le verset voisin de chaque passage, jamais son texte. L'indice est calculé, ce n'est pas un classement : CORAN 04 le fera avec un spécialiste.
CORAN 01 annonçait 1 759 passages, un nombre qui bougeait (1 716 à 1 801) : à égalité, un seul verset était choisi au hasard. Ici tous les versets à égalité sont essayés : résultat toujours identique, un peu plus large.
CORAN 03B : « identifiant » est permanent. Il dépend du livre et du texte du passage, pas de sa place ni de son rang : ajouter ou retirer un livre ne change pas les autres.
« ancien_calcul » : « toujours » si l'ancien calcul le voyait à tout coup, sinon la part des tirages où il le voyait."""
import collections, csv, glob, gzip, hashlib, json, os, re, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MARQUES = re.compile('[\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff\u200b-\u200f\u202a-\u202e\u2066-\u2069]')
def nu(t):
    t = re.sub('[ءأإآٱاىيئؤوe]', '', MARQUES.sub('', t)).replace('ة', 'ه')
    return re.sub('ل+', 'ل', re.sub('[^\u0621-\u064a]', '', t))
def corpus():
    C, s, m = {}, 0, []
    for i in range(1, 32):
        for p in json.load(open(f'{R}/assets/coran/texte/{i:02d}.json', encoding='utf8')):
            for l in p:
                if l[0] == '#': s += 1
                elif l != '*':
                    for w in l.split(' '):
                        if re.fullmatch('[٠-٩]+', w): C[s, int(w)] = m; m = []
                        else: m.append(w)
    return C
def main(sortie):
    C = corpus(); W = {k: [nu(w) for w in v] for k, v in C.items()}; colle = {k: ''.join(w) for k, w in W.items()}; tout = re.sub('ل+', 'ل', ''.join(colle.values()))
    idx = collections.defaultdict(set)
    for k, l in W.items():
        for w in l: idx[w].add(k)
    lignes, total = [], 0
    for f in sorted(glob.glob(R + '/assets/livres/**/*', recursive=True)):
        if not re.search(r'\.(json|gz)$', f) or '/ar' not in f: continue
        b = open(f, 'rb').read(); t = (gzip.decompress(b) if f.endswith('.gz') else b).decode('utf8', 'replace')
        for m in re.finditer(r'﴿([^﴾{}"]{8,})﴾|\{([^{}"]{8,})\}', t):
            x = m[1] or m[2]
            if len(nu(x)) < 6: continue
            total += 1
            if nu(x) in tout: continue
            l = [w for w in map(nu, x.split()) if w]
            if len(l) < 4: continue
            c = collections.Counter(k for w in set(l) if len(idx.get(w, ())) < 900 for k in idx.get(w, ()))
            if not c: continue
            haut = max(c.values()); proches = []
            for k in sorted(k for k, n in c.items() if n == haut):
                absents = [w for w in l if w not in colle[k]]
                if len(l) - len(absents) >= max(3, .6 * len(l)): proches.append((len(absents), k))
            if not proches: continue
            n, k = min(proches); place = f.split('/livres/')[1]
            indice = 'tous les mots : autre découpe ou mots sautés' if n == 0 else 'un mot diffère' if n == 1 else f'{n} mots diffèrent'
            lignes.append([place.split('/')[0], place, m.start(), len(l), f'{k[0]}:{k[1]}', len(proches), indice, hashlib.sha256(x.encode()).hexdigest()[:16], 'à classer', 'toujours' if len(proches) == sum(n == haut for n in c.values()) else f'{len(proches) / sum(n == haut for n in c.values()):.3f}'])
    vus = collections.Counter()
    for l in lignes: e = l[0] + ' ' + l[7]; vus[e] += 1; l.insert(0, 'CP-' + hashlib.sha256(f'{e} {vus[e]}'.encode()).hexdigest()[:12])
    assert len({l[0] for l in lignes}) == len(lignes)
    with open(sortie, 'w', newline='', encoding='utf8') as o:
        w = csv.writer(o, lineterminator='\n'); w.writerow(['numero', 'identifiant', 'livre', 'fichier', 'position', 'mots', 'verset_proche', 'versets_a_egalite', 'indice', 'empreinte_du_passage', 'classement', 'ancien_calcul']); w.writerows([i + 1, *l] for i, l in enumerate(lignes))
    print(total, 'passages entre ﴿ ﴾ ou { } ;', len(lignes), 'au registre'); print(collections.Counter(l[1] for l in lignes).most_common(30)); print(collections.Counter(l[7] for l in lignes).most_common(8))
if __name__ == '__main__': main(sys.argv[1])
