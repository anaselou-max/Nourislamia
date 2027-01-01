#!/usr/bin/env python3
"""Porte extérieure, AVANT publication. Se garde avec surveiller.py et code.json dans un endroit que l'agent qui développe ne peut pas écrire.

  python3 -I porte.py <dossier du projet, ou dépôt git> [--commit X] --protections code.json --sceau <64 signes> [--attestation sortie.json]

Elle lit les fichiers candidats comme de simples octets : aucun programme du candidat n'est exécuté, aucune de ses références n'est crue.
Sortie : 0 accepté, et une attestation (empreinte de chaque fichier) · 1 refusé · 2 porte elle-même incomplète. Elle ne publie rien et ne corrige rien.
LIMITE : elle ne retient que ceux qui passent par elle. Une clé Vercel complète permet encore de publier à côté ; seule la séparation des accès ferme cette voie."""
import hashlib, importlib.util, io, json, os, subprocess, sys, tarfile, time
sha = lambda o: hashlib.sha256(o).hexdigest()
s = importlib.util.spec_from_file_location('surveiller', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'surveiller.py')); S = importlib.util.module_from_spec(s); s.loader.exec_module(S)


def candidat(chemin, commit=None):
    if commit:      # « git archive » ne lance aucun programme du dépôt
        a = tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['git', '-C', chemin, 'archive', commit]))); return {m.name: a.extractfile(m).read() for m in a if m.isfile()}
    r = {}
    for d, ds, fs in os.walk(chemin):
        ds[:] = [x for x in ds if x not in ('.git', 'node_modules', '__pycache__')]
        for f in fs: p = os.path.join(d, f); r[os.path.relpath(p, chemin).replace(os.sep, '/')] = open(p, 'rb').read() if not os.path.islink(p) else b'lien:' + os.readlink(p).encode()
    return r


def juger(f, protections, sceau):
    """Rend la liste des écarts. f : { nom : octets }"""
    if sha((S.TEXTE + S.POLICES).encode()) != S.SCEAU_TABLE: raise SystemExit(2)
    b = open(protections, 'rb').read()
    if len(sceau) != 64 or sha(b) != sceau.lower(): raise SystemExit(2)
    e = []; T = [(f'assets/coran/texte/{a}.json', h) for a, _, h in (l.split() for l in S.TEXTE.splitlines())]; attendus = {n for n, _ in T}
    for n, h in [*T, *((n, h) for n, _, h in (l.split() for l in S.POLICES.splitlines())), *((n, x['sha256']) for n, x in json.loads(b)['fichiers'].items())]:
        if n not in f: e.append('absent : ' + n)
        elif sha(f[n]) != h: e.append('modifié : ' + n)
    e += ['ajouté : ' + n for n in f if n.startswith('assets/coran/texte/') and n not in attendus]
    if not e:
        o = [f[n] for n, _ in T]; v, s = S.versets(o)
        if (len(v), s) != (6236, 114) or sha(b''.join(o)) != S.CORPUS or sha(''.join(v).encode()) != S.VERSETS: e.append('le compte des versets ne tombe pas juste')
    return e


if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda n: a[a.index(n) + 1] if n in a else None
    if not a or not opt('--protections') or not opt('--sceau'): sys.exit(__doc__)
    f = candidat(a[0], opt('--commit')); e = juger(f, opt('--protections'), opt('--sceau'))
    for x in e[:30]: print('✗', x)
    if e: print('REFUSÉ : rien n’est publié, rien n’est corrigé. Prévenir le propriétaire.'); sys.exit(1)
    m = {n: sha(o) for n, o in sorted(f.items())}; r = {'accepte': True, 'commit': opt('--commit'), 'heure_utc': time.strftime('%Y-%m-%d %H:%M', time.gmtime()), 'fichiers': len(m), 'empreinte': sha(json.dumps(m, sort_keys=True).encode()), 'manifeste': m}
    if opt('--attestation'): open(opt('--attestation'), 'w', encoding='utf-8').write(json.dumps(r, ensure_ascii=False))
    print('ACCEPTÉ :', len(m), 'fichiers, empreinte', r['empreinte'])
