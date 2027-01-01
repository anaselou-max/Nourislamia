#!/usr/bin/env python3
"""Surveille de l'extérieur le Coran d'un site publié. Un seul fichier, sans rien d'autre à installer : il se garde et se lance hors du dépôt.

  python3 -I surveiller.py https://adresse [--protections code.json] [--cookie fichier] [--rapport sortie.json]

Il ne fait que lire. Il ne corrige rien, n'envoie rien, ne coupe rien, et ne remplace jamais ses empreintes.
Sortie : 0 conforme · 1 ALTÉRATION DÉMONTRÉE · 2 fichier inaccessible · 3 réseau · 4 configuration · 5 référence invalide · 6 vérification impossible · 7 protection absente ou changée, texte intact"""
import hashlib, json, re, sys, time, urllib.error, urllib.request

# Fichier, taille, SHA-256 : repris de la référence CORAN 02, elle-même faite depuis l'import du 23/12/2026 et l'archive officielle Hafs 3.0
TEXTE = """01 43043 3fc224fb464ff5b54e10875e19bc83d5a4ce61f6e1f4d2c308720943b558fb17
02 47064 50accd6d03e9a66f5bfd4788b911056f31aa05e00dc0689a01b02b32f846a7e6
03 45618 0010f08903b1083faefb725add1c6d722c696eb40747d86b3e39fd9c20578fdd
04 46062 b71b72325f154927393bec6fbd38399f1d1c012e24ff25215a106810ad194c20
05 45777 d8578a8a136912dce60fa4654df5cdccf1f4e03c7230aeccd9cfd5f758563162
06 46658 3c0e9610d8943530196f2c505144afca6785336e4b8716eafea77375d9a0f332
07 47663 632c2e4cae127dc81f921370f94399fa48fe061f9666e8ae1ade246465e25db0
08 46451 8809434cbec92d5abc5f5c8794627fb2050408c633735668f37014b7335a70e0
09 45683 b52694d08a8cf43bcb9d96fcf6c684f8ad695fe1742f4ea3c0b5fef1690efc51
10 44190 fb3b910766ff2a14d8ee55700d3c85885ad16141a5972f8cbc11da0a2c287cd6
11 46358 ca26c3a11ac6f19ca905d449c698a5a184d20793cc007e44f1dd8b6cc7199823
12 46545 31757176225d1e45a08dd6bcafbcadfcc370949770c48a064662f400916f8c39
13 46036 3f83b201eefccc11fc58e5e365e4d8aa3c0f781203755b78fa0bac947c062381
14 45078 92b62331ef2bc705d98126054e75a8c14aa41db3c5223a1e8cafe70a4236e2e4
15 47625 4e42a3e119e7e7c319e5e4c6a70d1f3ee73fef63f21909896f2d8631c28a0480
16 47840 8a28b41470adb35d1160392f08f66ecbb2ab6bfb8103df073a0dcb2ff7df433a
17 44161 26695f76840d5bf8ed8c74959fec6725d86589a6474a7125966a935c3bbc9498
18 47660 59f408fccc3567beaa665b5495fae4d3a775adcb4c2dff7cdc3d5e8798abe48a
19 47667 9e597710a1c05985c7c42b7cfa29c343ec1c3db026dbae556b3b29897ef8f42a
20 44993 e655e18db0b38d106c791927899b2eed1ace0f74e6480223c2db06758a7b5faf
21 45666 382379d4a18b310c6322ed82e99b851f026402dec0cee337b0f4b327165e4c91
22 46779 49679278b84e4f98ab3f9d9538b0ac802bbf969670e5eadab05afa1b72ac3157
23 47991 532ccdde5e22dabeccaed0350af59a05139908034a3a508f6109f4f212a7deca
24 44549 2c77111f5091a54dadb56f43b599d84556febc1142e4dd3a501d2ded85a8f129
25 46161 285ea3c0b90a775851c9f3b3fca8aabefb12b44ad9d653af1e6aefdfd25f5639
26 48667 7368ec36d809685c2c589f8f004a0583d2c11b9d684fca380d61de2b2b4a455b
27 47638 2edeae56a5ab91506fc3f57c0f0459a15e6350ce5a03cfc0922f9b06d75b88a1
28 47836 4ead1efdbe88a13f07c4fcd1dd6560ac054b13cde40dc539a4a777beac53b913
29 48221 31f3740c38b8d649899b1a601488c48812ba6f024e5dd1cea0b7fa900f0c1e3c
30 41195 153d13a31a93378b1080e3c6a5a7679be43bc29a16e319e2bf37a743b525491d
31 4450 c1ec91f8e4abe6abcc27116155a8a393736443f5393dbab40147969e3330ad94"""
POLICES = """assets/coran/UthmanicHafs-v-3.0.ttf 301396 5c47602425fb4190327ab9e1a2e8ed2f53dceaf595d8ccc29ac32b8b209ad398
assets/fonts/scheherazade-new-arabic-400-normal.woff2 79368 667b988ea3f67429917d481657ee0b0eec5370e74cad85366833a6cdbc0a9139
assets/fonts/scheherazade-new-arabic-700-normal.woff2 89408 1418369ec004197250742571c2664ca324b42f977fa82c98ab9fd239a3977e31"""
CORPUS, VERSETS = 'c993841bab9684f05345a819b45152ed484c2cea81ad5ee2ac5a232b1ae62925', 'b9e186d02e97214aa66f68cc405e1fe0d345ea0e9e7cf4ce88d014305437cbef'
SCEAU_TABLE = 'a8829650047a22e3f5a025be1bad7ea1f6eb3af741ca35b3b70b7b41ae7d303b'      # empreinte des deux tableaux ci-dessus : une référence recopiée de travers se voit
MARQUES = {'index.html': ['protegerCoran('], 'coran.js': ['coran-empreintes.js'], 'coran-garde.js': ['export function creerGarde'], 'coran-empreintes.js': ['TEXTE']}
ETATS = ['conforme', 'altération démontrée', 'fichier inaccessible', 'réseau', 'configuration', 'référence invalide', 'vérification impossible', 'protection absente ou changée']
QUE_FAIRE = ['Rien à faire.', 'Ne rien corriger. Prévenir le propriétaire, suspendre les publications, comparer avec la référence gardée à part, puis revenir à la dernière publication vérifiée après son accord.',
             'Relancer dans dix minutes. Si cela dure, regarder la dernière publication.', 'Relancer plus tard : rien ne prouve un changement.', 'Le site demande un accès ou répond autre chose que le fichier : revoir l’adresse, l’accès ou les réglages.',
             'Ne rien conclure sur le site. Reprendre la copie d’origine de ce programme.', 'Ne rien conclure. Relancer, puis lire le détail.', 'Le texte du Coran est intact. Vérifier si une publication voulue explique ce changement ; sinon, prévenir le propriétaire.']
sha = lambda o: hashlib.sha256(o).hexdigest()
class Souci(Exception):
    def __init__(self, etat, dit): super().__init__(dit); self.etat = etat
class SansDetour(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a): return None


def lire(site, n, cookie='', essais=3, pause=2):
    for i in range(essais):
        try:
            r = urllib.request.build_opener(SansDetour).open(urllib.request.Request(f'{site}/{n}?controle={time.time_ns()}', headers={'User-Agent': 'curl/8', 'Cache-Control': 'no-cache', **({'Cookie': cookie} if cookie else {})}), timeout=30)
            o, t, l = r.read(), r.headers.get('Content-Type', ''), r.headers.get('Content-Length')
            if l and int(l) != len(o) and not r.headers.get('Content-Encoding'): raise OSError('réponse coupée')
            if 'html' in t and not n.endswith('.html'): raise Souci(4, f'{n} : le site répond une page au lieu du fichier')
            return o
        except urllib.error.HTTPError as e:
            if e.code in (301, 302, 303, 307, 308, 401, 403): raise Souci(4, f'{n} : accès refusé ou détourné ({e.code})')
            x = Souci(2, f'{n} : inaccessible ({e.code})')
        except (OSError, urllib.error.URLError) as e: x = Souci(3, f'{n} : réseau ({type(getattr(e, "reason", e)).__name__})')
        if i < essais - 1: time.sleep(pause)
    raise x


def versets(octets):
    v, s, m = [], 0, []
    for o in octets:
        for p in json.loads(o.decode('utf-8')):
            for l in p:
                if l[0] == '#': s += 1; a = 0; continue
                if l == '*': continue
                for x in l.split(' '):
                    if re.fullmatch('[٠-٩]+', x): a += 1; v.append(f'{s}:{a}\t{" ".join(m)}\n'); m = []
                    else: m.append(x)
    return v, s


def absent(e):
    """Un programme de protection qui n'existe pas est une protection absente ; une panne passagère reste une panne."""
    return 7 if e.etat == 2 and '(404)' in str(e) else e.etat


def surveiller(site, protections=None, cookie='', pause=2):
    """Rend (état, détails). Une altération n'est annoncée que si trois lectures séparées rendent les mêmes octets différents."""
    site = site.rstrip('/')
    if sha((TEXTE + POLICES).encode()) != SCEAU_TABLE: return 5, ['les empreintes de ce programme ont changé']
    try: P = [(n, None, x['sha256']) for n, x in json.loads(open(protections, encoding='utf-8').read())['fichiers'].items() if x['publie'] and not n.startswith('api/')] if protections else []
    except Exception as e: return 5, [f'liste des protections illisible ({type(e).__name__})']
    T = [(f'assets/coran/texte/{a}.json', int(t), h) for a, t, h in (l.split() for l in TEXTE.splitlines())]
    if len(T) != 31: return 5, ['il ne reste pas 31 empreintes']
    d, etats, octets = [], set(), {}
    for n, taille, h in [*T, *((n, int(t), h) for n, t, h in (l.split() for l in POLICES.splitlines())), *P]:
        try:
            o = lire(site, n, cookie, pause=pause)
            if sha(o) != h:
                vus = {sha(o)}
                for _ in range(2): time.sleep(pause); vus.add(sha(lire(site, n, cookie, pause=pause)))
                if vus == {sha(o)}: etats.add(7 if taille is None else 1); d.append(f'{n} : différent de la référence, trois lectures identiques ({len(o)} octets, {sha(o)})')
                else: etats.add(6); d.append(f'{n} : les lectures ne donnent pas toutes la même chose')
            octets[n] = o
        except Souci as e: etats.add(absent(e) if taille is None else e.etat); d.append(str(e))
        if 3 in etats and len(d) >= 3: d.append('arrêt : le réseau ne répond pas'); break
    for n, l in MARQUES.items():
        try:
            o = lire(site, n, cookie, pause=pause)
            for x in l:
                if x.encode() not in o: etats.add(7); d.append(f'{n} : protection absente ({x})')
        except Souci as e: etats.add(absent(e)); d.append(str(e))
        if 3 in etats: break
    if not etats:
        try:
            l = [octets[n] for n, _, _ in T]; v, s = versets(l)
            if (len(v), s) != (6236, 114) or sha(b''.join(l)) != CORPUS or sha(''.join(v).encode()) != VERSETS: etats.add(6); d.append('les fichiers sont justes, mais le compte des versets ne l’est pas')
        except Exception as e: etats.add(6); d.append(f'lecture impossible ({type(e).__name__})')
    return next((x for x in (1, 5, 6, 3, 4, 2, 7) if x in etats), 0), d or ['31 fichiers, 114 sourates, 6 236 versets, 3 polices, protections présentes']


if __name__ == '__main__':
    a = sys.argv[1:]; opt = lambda n: a[a.index(n) + 1] if n in a else None
    if not a or not re.match(r'https?://', a[0]): sys.exit(__doc__)
    try: e, d = surveiller(a[0], opt('--protections'), open(opt('--cookie')).read().strip() if opt('--cookie') else '')
    except Exception as x: e, d = 6, [type(x).__name__]
    r = {'etat': ETATS[e], 'site': a[0], 'heure_utc': time.strftime('%Y-%m-%d %H:%M', time.gmtime()), 'details': d, 'que_faire': QUE_FAIRE[e]}
    if opt('--rapport'): open(opt('--rapport'), 'w', encoding='utf-8').write(json.dumps(r, ensure_ascii=False, indent=1))
    signe = {0: '✓', 1: '✗ ALERTE', 7: '✗'}.get(e, '?'); print(f'{signe} {r["etat"].upper()} · {r["heure_utc"]} UTC'); [print('  -', x) for x in d[:40]]; print('  →', r['que_faire']); sys.exit(e)
