"""python3 tests/coran-hostile/alerte.py — Alertes simulées sur un site local, en mémoire. Aucun message n'est envoyé ; aucun fichier du projet n'est modifié."""
import http.server, importlib.util, json, os, tempfile, threading
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
s = importlib.util.spec_from_file_location('surveiller', R + '/outils/coran-protection/surveiller.py'); M = importlib.util.module_from_spec(s); s.loader.exec_module(M)
T = lambda i: f'assets/coran/texte/{i:02d}.json'; CODE = R + '/docs/science/coran-02/reference/code.json'
def essai(nom, voulu, change=None, protections=CODE):
    vues = {}
    class H(http.server.BaseHTTPRequestHandler):
        def log_message(self, *a): pass
        def do_GET(self):
            n = self.path[1:].split('?')[0]; vues[n] = vues.get(n, 0) + 1; f = f'{R}/{n}'; o = open(f, 'rb').read() if os.path.isfile(f) else None; code, t = (200, 'text/html' if n.endswith('html') else 'application/octet-stream') if o is not None else (404, 'text/plain')
            if change: code, t, o = change(n, vues[n], code, t, o)
            self.send_response(code); self.send_header('Content-Type', t); code == 302 and self.send_header('Location', 'https://exemple.test/'); self.send_header('Content-Length', str(len(o or b''))); self.end_headers(); self.wfile.write(o or b'')
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    e, d = M.surveiller(f'http://127.0.0.1:{srv.server_port}', protections, pause=.01); srv.shutdown(); return [nom, M.ETATS[e], M.ETATS[voulu], e == voulu, d[0][:110]]
sur = lambda cible, f: lambda n, k, c, t, o: f(k, c, t, o) if n == cible else (c, t, o)
lettre = lambda o: o.decode().replace('َ', 'ِ', 1).encode()
r = [essai('site conforme', 0), essai('une voyelle changée', 1, sur(T(3), lambda k, c, t, o: (c, t, lettre(o)))), essai('police changée', 1, sur('assets/coran/UthmanicHafs-v-3.0.ttf', lambda k, c, t, o: (c, t, o + b'0'))),
     essai('protection retirée de la page', 7, sur('index.html', lambda k, c, t, o: (c, t, o.replace(b'protegerCoran(', b'passer(')))), essai('garde remplacée', 7, sur('coran-garde.js', lambda k, c, t, o: (c, t, o + b'//'))),
     essai('mauvaise copie passagère', 6, sur(T(5), lambda k, c, t, o: (c, t, lettre(o) if k == 1 else o))), essai('panne d’un instant (503), puis retour', 0, sur(T(7), lambda k, c, t, o: (503, t, b'') if k == 1 else (c, t, o))),
     essai('programme de protection absent', 7, lambda n, k, c, t, o: (404, t, b'') if n.endswith('coran-garde.js') else (c, t, o)), essai('programme de protection en panne', 2, lambda n, k, c, t, o: (503, t, b'') if n.endswith('coran-garde.js') else (c, t, o)),
     essai('fichier absent', 2, sur(T(9), lambda k, c, t, o: (404, t, b''))), essai('accès protégé', 4, lambda n, k, c, t, o: (401, t, b'')), essai('détour vers une autre adresse', 4, lambda n, k, c, t, o: (302, t, b'')), essai('page à la place du fichier', 4, sur(T(2), lambda k, c, t, o: (200, 'text/html', b'<p>'))), essai('liste des protections perdue', 5, protections='/nulle/part')]
e, d = M.surveiller('http://127.0.0.1:9', pause=.01); r.append(['aucun réseau', M.ETATS[e], M.ETATS[3], e == 3, d[0][:110]])
t, M.TEXTE = M.TEXTE, M.TEXTE.replace('a', 'b', 1); e, d = M.surveiller('http://127.0.0.1:9', pause=.01); r.append(['empreintes du programme changées', M.ETATS[e], M.ETATS[5], e == 5, d[0][:110]]); M.TEXTE = t
for x in r: print('ok ' if x[3] else 'RATÉ', x[0], '→', x[1], '·', x[4])
raise SystemExit(not all(x[3] for x in r))
