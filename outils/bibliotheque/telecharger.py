"""Télécharge les grands livres de ar.wikisource.org : python3 outils/bibliotheque/telecharger.py <dossier> [édition…]

Une demande à la fois, espacée ; le site dit d'attendre quand il est chargé (maxlag) et l'outil attend. Relancé, il ne reprend que les pages absentes.
Écrit <dossier>/wikisource-grands/<édition>.json : {page: {titre, revision, date, texte} ou null si la page n'existe pas}. Rien n'est modifié ici."""
import json, pathlib, re, subprocess, sys, time, urllib.parse

RACINE = pathlib.Path(__file__).resolve().parents[2]
CONF = json.loads((RACINE / 'outils/bibliotheque/editions.json').read_text())['editions']
AGENT = 'library-import-tool/1.0 (offline text import; one request at a time)'


def api(**p):
    p.update(action='query', format='json', formatversion='2', maxlag='5')
    for essai in range(8):
        r = subprocess.run(['curl', '-sS', '-m', '40', '--compressed', '-A', AGENT, '--data', urllib.parse.urlencode(p), 'https://ar.wikisource.org/w/api.php'], capture_output=True, text=True)
        try:
            j = json.loads(r.stdout)
            if 'error' not in j:
                time.sleep(1)
                return j
        except ValueError:
            pass
        time.sleep(5 * (essai + 1))
    sys.exit('le site ne répond pas ; relancer plus tard : ' + (r.stderr or r.stdout)[:200])


def titres(prefixe, espace='0'):
    l, c = [], {}
    while True:
        j = api(list='allpages', apprefix=prefixe, apnamespace=espace, aplimit='500', **c)
        l += [p['title'] for p in j['query']['allpages']]
        if 'continue' not in j:
            return l
        c = j['continue']


def pages(liste, d, f):
    manque = [t for t in liste if t not in d]
    for i in range(0, len(manque), 20):
        lot, c = manque[i:i + 20], {}
        while True:
            j = api(titles='|'.join(lot), prop='revisions', rvprop='content|ids|timestamp', rvslots='main', redirects='1', **c)
            red = {r['to']: r['from'] for r in j['query'].get('redirects', [])}
            for p in j['query']['pages']:
                t = red.get(p['title'], p['title'])
                if 'revisions' in p:
                    r = p['revisions'][0]
                    d[t] = {'titre': p['title'], 'revision': r['revid'], 'date': r['timestamp'], 'texte': r['slots']['main']['content']}
                elif p.get('missing'):
                    d[t] = None
            if 'continue' not in j:
                break
            c = j['continue']
        if i % 400 == 0:
            f.write_text(json.dumps(d, ensure_ascii=False))
    f.write_text(json.dumps(d, ensure_ascii=False))


def main():
    but = pathlib.Path(sys.argv[1]) / 'wikisource-grands'
    but.mkdir(parents=True, exist_ok=True)
    for cle, e in CONF.items():
        g = e.get('grand')
        if not g or (sys.argv[2:] and cle not in sys.argv[2:]):
            continue
        f = but / f'{cle}.json'
        d = json.loads(f.read_text()) if f.exists() else {}
        if g['mode'] == 'arbre':
            r = g['racine']
            liste = [r, *(t for p in g.get('prefixes', [r]) for t in titres(p) if t == p or t.startswith((p + '/', p + ' - ')))]
            liste += ['قالب:' + t for t in {r, *g.get('prefixes', [])} for t in (x.split(':', 1)[1] for x in titres(t, '10'))]
        else:
            pages([g['racine']], d, f)
            liste = [g['racine'], *(g.get('pages') or [m.strip() for m in re.findall(r'^\s*[*#]+\s*\[\[([^\]|]+)', d[g['racine']]['texte'], re.M)])]
            if g.get('paires'):                              # la seconde moitié d'un tome, même si le sommaire l'oublie
                liste += [t + '2' for t in liste[1:] if not t.endswith('2')]
        pages(list(dict.fromkeys(liste)), d, f)
        print(cle, sum(1 for x in d.values() if x), 'pages,', [t for t, x in d.items() if not x][:5], 'absentes', flush=True)


if __name__ == '__main__':
    main()
