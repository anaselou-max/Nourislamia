"""Compare deux réglages sur les mêmes plans, avec la vraie IA, seulement avec l'accord du propriétaire : python3 outils/qualite/essai-paires.py <adresse A> <adresse B> <sortie.json> <plafond en dollars> [--controle] [--dossier=docs/qualite/v12]
Ordre, questions et seule différence permise viennent du protocole figé de ce dossier (v11 : le tri ; v12 : deux livres). Mêmes protections que essai-payant.py : coût borné avant chaque appel, arrêt si un coût n'est pas rendu, accès temporaire révoqué à la fin."""
import json, signal, sys, time, urllib.error, urllib.request
import importlib.util, pathlib
s = importlib.util.spec_from_file_location('essai_payant', pathlib.Path(__file__).with_name('essai-payant.py')); E = importlib.util.module_from_spec(s); s.loader.exec_module(E)
PAIRE, APPEL = 1.2, .45

def main():
    signal.signal(signal.SIGTERM, E.coupe); signal.signal(signal.SIGHUP, E.coupe)
    bases, sortie, plafond = dict(A=sys.argv[1].rstrip('/'), B=sys.argv[2].rstrip('/')), sys.argv[3], float(sys.argv[4]); D = next((a.split('=', 1)[1] for a in sys.argv if a.startswith('--dossier=')), 'docs/qualite/v11'); proto = json.load(open(D + '/protocole.json')); permis = proto.get('ecart_permis', {'nom': 'selection_4d', 'A': False, 'B': True}); assert plafond <= proto.get('plafond_usd', 4)
    ordre = proto['ordre']; Q = {q['id']: q for q in json.load(open(D + '/questions-paires.json'))['questions']}
    try: faits = json.load(open(sortie))
    except FileNotFoundError: faits = []
    vus, depense = {(x['id'], x['configuration']) for x in faits}, sum(x['essai']['engage'] for x in faits); anciens = E.acces(); cle = None
    try:
        cle = next(iter(set(E.api('PATCH', '/v1/projects/nimax/protection-bypass', {'generate': {}})['protectionBypass']) - anciens)); time.sleep(5); temoins = {}
        for k, b in bases.items(): temoins[k] = E.temoin(b, cle); E.prealable(b, cle, temoins[k], f'{sortie}.{k}')
        v = {k: json.load(open(f'{sortie}.{k}.prealable.json'))['version'] for k in bases}; ecarts = {c for c in v['A'] if v['A'][c] != v['B'].get(c)}
        assert ecarts == {permis['nom']} and all(v[k][permis['nom']] == permis[k] for k in 'AB') and all(v[k].get(n) == x for k in 'AB' for n, x in proto.get('reglages_attendus', {}).items()), f'les deux réglages diffèrent aussi par {ecarts}'; print('seule différence :', ecarts)
        if '--controle' in sys.argv: return print('contrôle seul : aucun appel payant')
        for i, (q, k) in enumerate(ordre):
            if (q, k) in vus: continue
            if plafond - depense < (PAIRE if i % 2 == 0 else APPEL): print('arrêt : le reste ne couvre plus la suite'); break
            try: r = E.poser(bases[k], cle, Q[q], round(min(E.UNE, plafond - depense), 4), temoins[k])
            except urllib.error.HTTPError as e: print(q, 'HTTP', e.code, e.read()[:200]); break
            except Exception as e: r = {**Q[q], 'essai': None, 'faute': 'réponse perdue : ' + type(e).__name__}
            r.pop('plan', None); r['configuration'] = k; inconnu = not r['essai']
            if inconnu: r['essai'] = {'engage': min(E.UNE, plafond - depense), 'appels': [], 'faute': 'coût inconnu, maximum compté'}
            depense += r['essai']['engage']; faits.append(r); json.dump(faits, open(sortie, 'w'), ensure_ascii=False, indent=1)
            print(len(faits), q, f'total {depense:.4f} $', 'texte rendu' if r['reponse' if 'reponse' in r else 'q'] else 'VIDE', r['faute'], r['essai'].get('faute', ''), flush=True)      # la configuration n'est pas affichée : la lecture se fait sans elle
            if inconnu or r['faute'] or 'invalid_request_error' in r['essai'].get('faute', ''): print('arrêt : à examiner'); break
    finally:
        if cle: E.revoquer(bases['A'], cle, anciens)

if __name__ == '__main__': main()
