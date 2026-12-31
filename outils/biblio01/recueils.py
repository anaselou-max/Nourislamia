"""Les neuf grands recueils : numéros, chaînes, nature repérée par des mots, commentaires du compilateur, degrés et noms.
Usage : python3 outils/biblio01/recueils.py     (sans réseau, lecture seule)
Les natures sont ESTIMÉES par des mots : elles ne remplacent pas la lecture d'une personne qualifiée."""
from collections import Counter
from multiprocessing import Pool
from commun import *
NEUF = ['bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah', 'malik', 'ahmad', 'darimi']
TRANS = re.compile(r'\b(و?حدثنا|و?حدثني|و?اخبرنا|و?اخبرني|انبانا|سمعت|عن|ثنا|انا)\b')
PROPHETE = re.compile(r'(رسول الله|النبي|نبي الله|ابا القاسم|ابي القاسم)')
AUTEUR = dict(bukhari=r'\bقال ابو عبد الله\b', muslim=r'\bقال مسلم\b|\bقال ابو الحسين\b', abudawud=r'\bقال ابو داود\b', tirmidhi=r'\bقال ابو عيسي\b', nasai=r'\bقال ابو عبد الرحمن\b', ibnmajah=r'\bقال ابو عبد الله\b|\bقال ابن ماجه\b|\bقال ابو الحسن\b', malik=r'\bقال (يحيي )?(قال )?مالك\b|\bسمعت مالك', ahmad=r'\bقال ابو عبد الرحمن\b|\bقال عبد الله\b|\bقال ابي\b', darimi=r'\bقال (ابو محمد|عبد الله)\b')


def numeros(ids):
    n = []
    for i in ids:
        i = i.split('~')[0]; n += [int(x) for x in re.findall(r'(\d+)', i)]                # « 272,273 » : deux numéros, une seule entrée
        for a, b in re.findall(r'(\d+)-(\d+)', i): n += range(int(a), int(b) + 1)          # « 5709-5712 » : une suite
    return n


def un(b):
    U = unites(b); H = [u for u in U if u[1] != 'k']; K = [u for u in U if u[1] == 'k']
    ids = [u[0] for u in H if re.match(r'^\d', u[0])]; N = numeros(ids); S = set(N)
    T = [norme(texte(u)) for u in H]; c = Counter(t for t in T if len(t) > 40); g = Counter(d[0] for u in H for d in (u[5] if len(u) > 5 and isinstance(u[5], list) else []))
    corps = Counter(); court = 0
    for t in T:
        p = bool(PROPHETE.search(t)); ch = len(TRANS.findall(t[:400])) >= 2
        corps['avec chaîne repérée' if ch else 'sans chaîne repérée'] += 1; corps['nomme le Prophète ﷺ' if p else 'ne nomme pas le Prophète ﷺ (parole de Compagnon, de successeur, du compilateur, ou renvoi)'] += 1
        court += len(t) < 40
    auteur = sum(bool(re.search(AUTEUR[b], t)) for t in T)
    return b, {'passages': len(H), 'titres': len(K), 'numeros_distincts': len(S), 'dernier_numero': max(S) if S else None, 'numeros_sans_entree': [n for n in range(1, max(S) + 1) if n not in S] if S else [],
               'textes_distincts_normalises': len(set(T)), 'textes_repetes_a_l_identique': sum(v - 1 for v in c.values()), 'renvois_courts_moins_de_40_lettres': court, 'reperage_par_mots': dict(corps),
               'passages_avec_commentaire_du_compilateur': auteur, 'savants_nommes_pour_un_degre': dict(g.most_common()), 'passages_sans_aucun_degre': sum(not (len(u) > 5 and u[5]) for u in H)}


def famille(g):
    g = g.lower()
    return 'faible' if re.search(r"da.?if|munkar|shadh|mawdu|batil", g) else 'accepté' if re.search('sahih|hasan', g) else 'autre'


def accord():
    """Un savant qui dit la même chose qu'un autre, mot pour mot, sur des milliers de textes : attribution à vérifier."""
    out = []
    for b in ('abudawud', 'tirmidhi', 'nasai', 'ibnmajah'):
        G = [(numeros([u[0]]), dict((d[0], d[1]) for d in u[5])) for u in unites(b) if u[1] != 'k' and len(u) > 5 and u[5]]
        for s in sorted({k for _, g in G for k in g} - {'Al-Albani'}):
            q = [(g[s], g['Al-Albani']) for _, g in G if s in g and 'Al-Albani' in g]
            out.append({'recueil': b, 'savant_affiche': s, 'degres': sum(s in g for _, g in G), 'compares_a_al_Albani': len(q), 'mot_pour_mot_%': round(100 * sum(x == y for x, y in q) / len(q), 1), 'meme_sens_%': round(100 * sum(famille(x) == famille(y) for x, y in q) / len(q), 1), 'dernier_numero_juge': max(max(n) for n, g in G if s in g)})
    return out


def main():
    with Pool(4) as P: R = dict(P.map(un, NEUF, chunksize=1))
    L = lire('assets/imam/hadiths.json.gz'); six = NEUF[:6]
    R['_corpus_controle'] = {'total': len(L), 'exclus_pour_l_IA': sum(bool(h.get('m')) for h in L), 'utilises_par_l_IA': sum(not h.get('m') for h in L), 'par_livre': dict(Counter(h['i'].split(':')[0] for h in L)),
        'textes_distincts': len({norme(h['t']) for h in L}), 'savants_nommes': dict(Counter(g[0] for h in L for g in h['g']).most_common()), 'sans_degre': dict(Counter(h['i'].split(':')[0] for h in L if not h['g']))}
    q = lire('assets/corpus/recits.json.gz'); lus = {h['i'] for h in L}
    R['_recits_signales'] = {'total': len(q['refs']), 'communs_avec_le_corpus_controle': len(lus & set(q['refs'])), 'natures': dict(Counter(q['natures'])), 'par_livre': dict(Counter(r.split(':')[0] for r in q['refs']))}
    R['_attribution_des_degres'] = accord(); ecrire_csv('attribution-des-degres.csv', R['_attribution_des_degres'])
    ecrire('neuf-recueils.json', R); ecrire_csv('neuf-recueils.csv', [{'recueil': b, **{k: (json.dumps(v, ensure_ascii=False) if isinstance(v, dict) else v) for k, v in R[b].items()}} for b in NEUF])
    for b, x in R.items(): print(b, json.dumps(x, ensure_ascii=False)[:420])


if __name__ == '__main__': main()
