"""Prépare CORAN 04 : dans quel ordre faire relire les 2 422 passages. Lecture seule, aucun ouvrage n'est modifié, aucun passage n'est jugé faux.
python3 outils/coran-protection/priorites.py <registre.csv> <sortie.csv>
Chaque indice est calculé à partir du texte autour du passage. « variante_possible » veut dire : un mot comme « قرأ » ou « قراءة » est tout près, rien de plus."""
import collections, csv, gzip, hashlib, json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from registre import R, nu
TRANSMIS = ('mukhtasar', 'sadi', 'ibnkathir')      # TROIS, api/_livres.js
DEMONTREES = {'CP-959009e03f72', 'CP-388a057c70c7', 'CP-013cf6bdf6d4', 'CP-89d6f9c3d20d'}      # comparées mot à mot en CORAN 02 et 03
ANNONCE = re.compile('قال الله|قال تعالى|قوله|يقول الله|قول الله|الآية|تعالى|عز وجل|جل ثناؤه|كتاب الله'); LECTURE = re.compile('قرأ|قراءة|القراءات|القراء|القرأة|يقرأ|قرئ|قراءات|مصحف عبد|حرف عبد')
sans = lambda t: re.sub('[\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed]', '', t)
def main(registre, sortie):
    L = list(csv.DictReader(open(registre, encoding='utf8'))); T = {}; imam = ' | '.join(nu(json.dumps(h, ensure_ascii=False)) for h in json.loads(gzip.open(R + '/assets/imam/hadiths.json.gz').read())); S = []
    for l in L:
        f = l['fichier']
        if f not in T: b = open(f'{R}/assets/livres/{f}', 'rb').read(); T[f] = (gzip.decompress(b) if f.endswith('.gz') else b).decode('utf8', 'replace')
        t, p = T[f], int(l['position']); m = re.match(r'﴿([^﴾{}"]{8,})﴾|\{([^{}"]{8,})\}', t[p:]); x = m[1] or m[2]
        assert hashlib.sha256(x.encode()).hexdigest()[:16] == l['empreinte_du_passage'], l['identifiant']
        avant, autour = sans(t[max(0, p - 90):p]), sans(t[max(0, p - 220):p + m.end() + 220])
        n = 0 if l['indice'].startswith('tous') else 1 if l['indice'].startswith('un') else int(l['indice'].split()[0])
        d = dict(identifiant=l['identifiant'], livre=l['livre'], fichier=f, position=p, verset_proche=l['verset_proche'], mots=int(l['mots']), mots_differents=n,
            entre_signes_coraniques='oui' if m[1] else 'accolades', annonce_comme_coran='oui' if ANNONCE.search(avant) else 'non', variante_possible='oui' if LECTURE.search(autour) else 'non',
            livre_donne_a_ia='oui' if l['livre'] in TRANSMIS else 'non', dans_le_recueil_des_preches='oui' if nu(x) in imam else 'non', ecart_deja_demontre='oui' if l['identifiant'] in DEMONTREES else 'non')
        proche = n <= 1 or n / d['mots'] <= .2
        d['priorite'] = 1 if d['ecart_deja_demontre'] == 'oui' or d['livre_donne_a_ia'] == 'oui' or d['dans_le_recueil_des_preches'] == 'oui' else 2 if proche and (m[1] or d['annonce_comme_coran'] == 'oui') and d['variante_possible'] == 'non' else 3 if d['variante_possible'] == 'oui' and proche else 4 if proche else 5
        d['relecteur'] = 'lectures (qira’at) et Coran' if d['variante_possible'] == 'oui' else 'Coran'; d['decision'] = 'à classer'; S.append(d)
    S.sort(key=lambda d: (d['priorite'], d['mots_differents'], d['identifiant']))
    with open(sortie, 'w', newline='', encoding='utf8') as o: w = csv.DictWriter(o, list(S[0]), lineterminator='\n'); w.writeheader(); w.writerows(S)
    print(len(S), 'passages'); [print(k, dict(sorted(collections.Counter(str(d[k]) for d in S).items()))) for k in ('priorite', 'entre_signes_coraniques', 'annonce_comme_coran', 'variante_possible', 'livre_donne_a_ia', 'dans_le_recueil_des_preches', 'ecart_deja_demontre')]
    print('priorité 1 par livre', collections.Counter(d['livre'] for d in S if d['priorite'] == 1))
if __name__ == '__main__': main(*sys.argv[1:])
