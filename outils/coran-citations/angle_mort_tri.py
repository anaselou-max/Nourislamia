"""CORAN 04 — tri du balayage complémentaire. python3 outils/coran-citations/angle_mort_tri.py <mort.json> <freq.json> <sortie.csv> <a-verifier.json>
Aucune faute n'est « démontrée » ici : le programme trie, il ne juge pas. « freq » : combien de fois la forme existe dans toute la bibliothèque."""
import csv, hashlib, sys
sys.dont_write_bytecode = True
from commun import *
sans = lambda w: re.sub('[اويءى]', '', lettres(w))
def genre(x, F):
    L = [e for e in x['lettres'] if not (e['textes'] or e['lecteurs'])]
    if x['lettres'] and not L and not x['voyelles']: return 'lecture documentée'
    if not L: return 'voyelles permutées en série (ancienne police)' if x['livre'] == 'fatawa' and len(x['voyelles']) > 1 else 'voyelle contraire au mushaf'
    siege = all(re.search('[أإآؤئء]', e['courant']) and sans(e['mot']) == sans(e['courant']) and abs(len(lettres(e['mot'])) - len(lettres(e['courant']))) <= 1 and lettres(e['mot'])[:1] == lettres(e['courant'])[:1] and lettres(e['mot'])[-1:] == lettres(e['courant'])[-1:] for e in L)
    if siege: return 'graphie de la hamza'
    if all(lettres(e['courant']).rstrip('ا') == lettres(e['mot']) and e['courant'] in ('قواريرا', 'الظنونا', 'الرسولا', 'السبيلا') for e in L): return 'graphie (alif final de ces mots)'
    if all(e['rang'] in (0, x['mots'] - 1) or e['courant'].startswith(('أو ', 'وياقوم', 'وياآدم', 'وياسماء')) for e in L): return 'bord de citation : premier ou dernier mot coupé ou lié'
    if any(F.get(lettres(e['mot']), 0) <= 3 for e in L): return 'mot qui n’existe presque nulle part : faute de saisie probable'
    return 'lettre faible ou petit mot différent : à relire'
def main(f, fr, o, v):
    F = json.load(open(fr)); X = json.load(open(f, encoding='utf8')); out, ver = [], []
    for x in X:
        t = livre(f"{x['livre']}/ar/{x['fichier']}"); p = [m[1] for m in re.finditer(r'\["([^"\\]{1,24})","[a-z]"', t[max(0, x['position'] - 200000):x['position']])]
        x['passage'] = p[-1] if p else ''; x['id'] = 'CM-' + hashlib.sha256(f"{x['livre']}|{x['fichier']}|{x['position']}".encode()).hexdigest()[:12]; g = genre(x, F)
        out.append(dict(identifiant=x['id'], livre=x['livre'], fichier=x['fichier'], position=x['position'], repere=x['passage'], verset=x['lieu'], mots=x['mots'], lettres_differentes=len(x['lettres']), voyelles_differentes=len(x['voyelles']), tri=g, empreinte_du_passage=hashlib.sha256(x['brut'].encode()).hexdigest()[:16], decision_humaine='à faire' if 'graphie' not in g and 'lecture' not in g else '')); x['tri'] = g; ver.append(x)
    w = csv.DictWriter(open(o, 'w', encoding='utf8', newline=''), list(out[0])); w.writeheader(); w.writerows(out); json.dump(ver, open(v, 'w', encoding='utf8'), ensure_ascii=False)
    C = collections.Counter(z['tri'] for z in out); print(len(out), dict(C)); print({g: dict(collections.Counter(z['livre'] for z in out if z['tri'] == g).most_common(6)) for g in C})
if __name__ == '__main__': main(*sys.argv[1:])
