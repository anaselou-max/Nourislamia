#!/usr/bin/env python3
"""Contrôle du Coran avant et après une publication. Écrit à part du programme d'import (outils/coran/), dans un autre langage ; il ne fait que lire.

  python3 outils/coran-protection/controle.py verifier [--dossier D | --branche B] [--reference R] [--production]
  python3 outils/coran-protection/controle.py heberge https://… [--reference R]
  python3 outils/coran-protection/controle.py officiel quran-data-hafs-3.0.zip        compare notre texte aux données du Complexe du Roi Fahd
  python3 outils/coran-protection/controle.py figer-corpus <archive officielle> <sortie> [--depot clone complet]   à la main seulement, jamais pendant une publication
  python3 outils/coran-protection/controle.py figer-code <sortie>                          après accord du propriétaire seulement

La référence du dépôt n'est qu'une copie : quelqu'un qui change le texte peut aussi la changer. Le verrou est ailleurs, dans deux sceaux
gardés hors du dépôt : NOUR_CORAN_SCEAU (corpus) et NOUR_CORAN_SCEAU_CODE (protections). Sans eux, une mise en production est refusée."""
import hashlib, io, json, os, re, subprocess, sys, tarfile, urllib.error, urllib.request, zipfile

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REFERENCE = 'docs/science/coran-02/reference'
TEXTE = [f'assets/coran/texte/{i:02d}.json' for i in range(1, 32)]
IMPORT = '890798b'
FIGES = ['assets/coran/UthmanicHafs-v-3.0.ttf', 'assets/fonts/scheherazade-new-arabic-400-normal.woff2', 'assets/fonts/scheherazade-new-arabic-700-normal.woff2']
CODE = ['coran-empreintes.js', 'coran-garde.js', 'coran-citations.js', 'coran-hybride.js', 'livres-signes.js', 'coran.js', 'coran-page.js', 'api/_coran.js', 'api/_sens.js', 'api/_mots.js', 'outils/coran-protection/controle.py', 'outils/coran-protection/masque.py', 'outils/deployer.py']
# Les modules qui portent la voix de l'IA changent souvent : chacun doit seulement passer encore par la protection commune
PORTES = {'api/chat.js': ['gardien(', 'porte.ajouter(await filtre.ajouter(', 'porte.finir()'], 'api/savants.js': ['morceaux(await gardien(', 'porte.finir()', 'await relue(corps'], 'api/imam.js': ['gardien(', 'creerLecteur(admis, dire, G.suivre())'],
          'api/_imam.js': ['await corpus()', 'gardien(', "'fautive'"], 'api/_traduire.js': ['gardien(', 'G.proteger(', 'voiler(m.t, c)'], 'api/livres.js': ['await protegee(deja'], 'api/_livres.js': ['elider('], 'api/_ia.js': ['messages: sansCopies(corps.messages)'], 'api/pdf.js': ['cadres: true', '.proteger(reponse)'],
          'index.html': ['await protegerCoran(b.r', 'v.texte=l.coran.retiree'], 'livres.js': ['signesDe(t, v.id, ref)', "fautives(ar || '')"], 'imam.js': ['m.conforme(', 'vueSure(p)'], 'vercel.json': ['assets/coran/index.json,assets/coran/texte/*.json,assets/livres', 'contenus/commun.json,assets/coran/texte/*.json}']}
# Valeurs écrites dans l'audit CORAN 01 et rappelées par le propriétaire. Une différence se lit, s'explique, et ne se remplace pas.
ANNONCE = {'corpus': 'c993841bab9684f05345a819b45152ed484c2cea81ad5ee2ac5a232b1ae62925', 'versets': 'b9e186d02e97214aa66f68cc405e1fe0d345ea0e9e7cf4ce88d014305437cbef',
           'police': '5c47602425fb4190327ab9e1a2e8ed2f53dceaf595d8ccc29ac32b8b209ad398', 'archive': '6d4b6b2b6a290bda1d8e3179bc6aab7d49f6faedd3f2d31f7d589d5e6e99f8f4'}
sha = lambda o: hashlib.sha256(o).hexdigest()
latin = lambda s: int(''.join(chr(ord(c) - 0x660 + 48) for c in s))


def lire_corpus(octets):
    """31 fichiers de 20 pages ; une page est une liste de lignes. « #n » : bandeau de la sourate n ; « * » : basmala d'ouverture ; nombre arabe : fin de verset."""
    versets, pages, s, mots, debut, page, ouvertes = {}, 0, 0, [], None, 0, []
    for o in octets:
        for p in json.loads(o.decode('utf-8')):
            page += 1
            for n, ligne in enumerate(p, 1):
                if ligne[0] == '#':
                    if int(ligne[1:]) != s + 1 or mots: raise ValueError(f'bandeau inattendu page {page}')
                    s += 1; dernier = 0; continue
                if ligne == '*': ouvertes.append(s); continue
                for m in ligne.split(' '):
                    if re.fullmatch('[٠-٩]+', m):
                        if latin(m) != dernier + 1 or not mots: raise ValueError(f'verset inattendu {s}:{m} page {page}')
                        dernier += 1; versets[f'{s}:{dernier}'] = (' '.join(mots), debut, (page, n)); mots, debut = [], None
                    else:
                        if debut is None: debut = (page, n)
                        mots.append(m)
    if mots: raise ValueError('texte après le dernier verset')
    return versets, page, ouvertes


def tete_index(o):
    """Ce qui range les versets dans index.json : nombre de versets, première page, premiers versets des pages et des juz. Le reste (traductions) peut changer."""
    ix = json.loads(o.decode('utf-8'))
    return sha(json.dumps([[x['v'], x['p'], x['n'][0]] for x in ix['sourates']] + [ix['premiers'], ix['juz']], ensure_ascii=False, separators=(',', ':')).encode())


def empreintes(octets):
    v, pages, ouvertes = lire_corpus(octets)
    ligne = lambda k: f'{k}\t{v[k][0]}\n'.encode()
    sour = {}
    for k in v: sour.setdefault(k.split(':')[0], []).append(ligne(k))
    return {'corpus': sha(b''.join(octets)), 'versets': sha(b''.join(map(ligne, v))), 'pages': pages, 'mots': sum(m != '۞' for x in v.values() for m in x[0].split(' ')), 'signes_rub': sum(m == '۞' for x in v.values() for m in x[0].split(' ')), 'basmalas': ouvertes,
            'sourates': {s: {'versets': len(l), 'sha256': sha(b''.join(l))} for s, l in sour.items()},
            'verset': {k: [sha(x[0].encode()), *x[1], *x[2]] for k, x in v.items()}}


def officiel(archive):
    b = open(archive, 'rb').read()
    if sha(b) != ANNONCE['archive']: sys.exit(f'archive différente de celle annoncée : {sha(b)}')
    z = zipfile.ZipFile(io.BytesIO(b)); j = json.loads(z.read(next(n for n in z.namelist() if n.endswith('.json'))).decode('utf-8-sig'))
    return {f"{r['sura_no']}:{r['aya_no']}": (re.sub(r'\s+', ' ', re.sub(r'\s*\u06dd?\s*[\u0660-\u0669]+\s*$', '', r['aya_text_unicode'])).strip(), str(r['page']).split('-')[0], int(r['line_start']), int(r['line_end'])) for r in j}


def comparer_officiel(archive, v):
    o = officiel(archive); ecarts = [k for k in {**o, **v} if o.get(k, ('',))[0] != v.get(k, ('',))[0]]
    lieux = [k for k in v if (o[k][1], o[k][2], o[k][3]) != (str(v[k][1][0]), v[k][1][1], v[k][2][1])]
    return o, ecarts, lieux, list(o) == list(v)


class Source:
    """D'où viennent les octets à contrôler : un dossier, une branche, un dictionnaire (les fichiers prêts à partir) ou un site."""
    def __init__(self, dossier=None, branche=None, fichiers=None, site=None):
        self.f, self.d, self.site = fichiers, dossier, site
        if branche:
            t = tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['git', '-C', RACINE, 'archive', branche]))); self.f = {m.name: t.extractfile(m).read() for m in t if m.isfile()}
    def lire(self, n):
        if self.f is not None: return self.f.get(n)
        if self.site:
            for _ in range(3):
                try: return urllib.request.urlopen(urllib.request.Request(self.site.rstrip('/') + '/' + n, headers={'User-Agent': 'curl/8', 'Cache-Control': 'no-cache'}), timeout=60).read()
                except urllib.error.HTTPError as e: return None
                except OSError: pass
            return None
        p = os.path.join(self.d, n); return open(p, 'rb').read() if os.path.isfile(p) else None
    def liste(self, prefixe):
        if self.f is not None: return sorted(n for n in self.f if n.startswith(prefixe))
        if self.site: return None
        p = os.path.join(self.d, prefixe); return sorted(prefixe + x for x in os.listdir(p)) if os.path.isdir(p) else []


def charger(dossier):
    """La référence, et l'empreinte de chacun de ses deux fichiers."""
    r = {}
    for n in ('corpus', 'code'):
        try: b = open(os.path.join(dossier, n + '.json'), 'rb').read()
        except OSError: b = None
        r[n] = (json.loads(b) if b else None, sha(b) if b else None)
    return r


def verifier(src, reference=None, production=False, env=os.environ, heberge=False):
    """Rend la liste des écarts ; vide si tout est exactement conforme. N'écrit rien et ne remplace jamais une empreinte."""
    e = []; R = charger(reference or os.path.join(RACINE, REFERENCE)); (C, sceau_c), (K, sceau_k) = R['corpus'], R['code']
    if not C: return ['référence du corpus absente : contrôle impossible']
    for nom, vu, var in (('corpus', sceau_c, 'NOUR_CORAN_SCEAU'), ('protections', sceau_k, 'NOUR_CORAN_SCEAU_CODE')):
        voulu = env.get(var, '').strip().lower()
        if voulu and voulu != vu: e.append(f'sceau extérieur ({nom}) : la référence du dépôt a changé ({vu}), le sceau attend {voulu}')
        elif not voulu and production: e.append(f'sceau extérieur ({nom}) absent : {var} doit être réglé hors du dépôt avant une mise en production')
    for k in ('corpus', 'versets'):
        if C[k] != ANNONCE[k]: e.append(f'référence : empreinte « {k} » différente de celle annoncée par l’audit')
    l = src.liste('assets/coran/texte/')
    if l is not None:
        e += [f'fichier ajouté : {n}' for n in l if n not in TEXTE] + [f'fichier supprimé : {n}' for n in TEXTE if n not in l]
    octets = {n: src.lire(n) for n in TEXTE}
    for n in TEXTE:
        o, x = octets[n], C['fichiers'][n]
        if o is None: e.append(f'fichier absent : {n}')
        elif len(o) != x['taille'] or sha(o) != x['sha256']: e.append(f'fichier modifié : {n} ({len(o)} octets, {sha(o)})')
    if all(o is not None for o in octets.values()):
        try:
            v = empreintes([octets[n] for n in TEXTE])
            for k in ('corpus', 'versets', 'pages', 'mots', 'signes_rub', 'basmalas'):
                if v[k] != C[k]: e.append(f'{k} : différent de la référence')
            if list(v['verset']) != list(C['verset']): e.append('ordre ou nombre des versets : différent de la référence')
            for k, x in C['verset'].items():
                y = v['verset'].get(k)
                if y is None: e.append(f'verset absent : {k}')
                elif y[0] != x[0]: e.append(f'verset modifié : {k} (page {x[1]}, ligne {x[2]})')
                elif y != x: e.append(f'verset déplacé : {k}')
            e += [f'sourate modifiée : {s}' for s, x in C['sourates'].items() if v['sourates'].get(s) != x]
        except (ValueError, KeyError, IndexError, UnboundLocalError, TypeError) as x: e.append(f'corpus illisible : {x}')
    for n, x in C['figes'].items():
        o = src.lire(n)
        if o is None or sha(o) != x['sha256']: e.append(f'ressource figée modifiée ou absente : {n}')
    ix = src.lire('assets/coran/index.json')
    try:
        if tete_index(ix) != C['rangement']: e.append('assets/coran/index.json : rangement des versets modifié')
        if json.loads(ix)['empreintes']['texte'] != [C['fichiers'][n]['sha256'] for n in TEXTE]: e.append('assets/coran/index.json : empreintes du texte remplacées')
    except Exception: e.append('assets/coran/index.json : illisible')
    for n, l in PORTES.items():
        if heberge and (n.startswith('api/') or n == 'vercel.json'): continue
        o = src.lire(n)
        for x in l:
            if o is None or x.encode() not in o: e.append(f'protection débranchée : {n} ({x})')
    if not K: e.append('référence des protections absente')
    else:
        for n, x in K['fichiers'].items():
            if heberge and (n.startswith(('api/', 'outils/')) or n == 'vercel.json'): continue        # jamais servis
            if src.f is not None and not x['publie'] and n not in src.f: continue                      # outils : absents des fichiers envoyés
            o = src.lire(n)
            if o is None or sha(o) != x['sha256']: e.append(f'protection modifiée ou absente : {n}')
    return e


def main(a):
    opt = lambda n, d=None: a[a.index(n) + 1] if n in a else d
    if not a: sys.exit(__doc__)
    if a[0] == 'figer-corpus':
        # La référence vient des données officielles et de l'import d'origine, relu dans l'historique ; le corpus courant n'y sert pas
        depot = opt('--depot', RACINE)      # un clone complet, si celui-ci n'a pas tout l'historique
        octets = [subprocess.check_output(['git', '-C', depot, 'show', f'{IMPORT}:{n}']) for n in TEXTE]
        v, _, _ = lire_corpus(octets); _, ecarts, lieux, ordre = comparer_officiel(a[1], v)
        if ecarts or lieux or not ordre: sys.exit(f'import et données officielles diffèrent : {len(ecarts)} versets, {len(lieux)} places')
        x = empreintes(octets)
        if (x['corpus'], x['versets']) != (ANNONCE['corpus'], ANNONCE['versets']): sys.exit('empreinte annoncée différente : analyser avant toute suite')
        ix = subprocess.check_output(['git', '-C', depot, 'show', f'{IMPORT}:assets/coran/index.json'])
        r = {'version': 'Hafs 3.0, Complexe du Roi Fahd, mushaf de Médine, lecture de Hafs d’après Asim', 'origine': {'import': IMPORT, 'paquet': '@quran.ws/text 0.1.0', 'archive_officielle': 'https://qurancomplex.gov.sa/files/quran-data-hafs-3.0.zip', 'archive_sha256': ANNONCE['archive']},
             'methode': {'corpus': 'SHA-256 des 31 fichiers mis bout à bout, de 01 à 31, octets bruts', 'versets': 'SHA-256 des 6 236 lignes « sourate:verset<TAB>texte<LF> », UTF-8, ordre du mushaf', 'sourate': 'la même suite de lignes, pour une sourate', 'verset': '[SHA-256 du texte seul, page et ligne de début, page et ligne de fin] ; les lignes comptent le bandeau et la basmala'},
             'nombres': {'fichiers': 31, 'sourates': len(x['sourates']), 'versets': len(x['verset'])}, 'corpus': x['corpus'], 'versets': x['versets'], 'pages': x['pages'], 'mots': x['mots'], 'signes_rub': x['signes_rub'], 'basmalas': x['basmalas'], 'rangement': tete_index(ix),
             'fichiers': {n: {'taille': len(o), 'sha256': sha(o)} for n, o in zip(TEXTE, octets)},
             'figes': {n: {'taille': len(o), 'sha256': sha(o)} for n in FIGES for o in [open(os.path.join(RACINE, n), 'rb').read()]}, 'sourates': x['sourates'], 'verset': x['verset']}
        if r['figes'][FIGES[0]]['sha256'] != ANNONCE['police']: sys.exit('police différente de celle annoncée')
        if os.path.exists(a[2]): sys.exit('la sortie existe déjà : une référence ne se remplace pas')
        t = json.dumps(r, ensure_ascii=False, separators=(',', ':')).replace('],"', '],\n"').replace('},"', '},\n"') + '\n'; open(a[2], 'x', encoding='utf-8').write(t); return print('sceau du corpus :', sha(t.encode()))
    if a[0] == 'figer-code':
        t = json.dumps({'fichiers': {n: {'sha256': sha(open(os.path.join(RACINE, n), 'rb').read()), 'publie': not n.startswith('outils/')} for n in CODE}}, indent=1) + '\n'
        open(a[1], 'w', encoding='utf-8').write(t); return print('sceau des protections :', sha(t.encode()))
    if a[0] == 'officiel':
        v, _, _ = lire_corpus([open(os.path.join(RACINE, n), 'rb').read() for n in TEXTE]); _, ecarts, lieux, ordre = comparer_officiel(a[1], v)
        print(f'{len(v) - len(ecarts)} versets identiques sur {len(v)} ; pages et lignes différentes : {len(lieux)} ; même ordre : {ordre}'); sys.exit(bool(ecarts or lieux or not ordre))
    if a[0] not in ('verifier', 'heberge'): sys.exit(__doc__)
    src = Source(site=a[1]) if a[0] == 'heberge' else Source(branche=opt('--branche')) if '--branche' in a else Source(dossier=opt('--dossier', RACINE))
    e = verifier(src, opt('--reference'), '--production' in a, heberge=a[0] == 'heberge')
    for x in e[:60]: print('✗', x)
    if len(e) > 60: print(f'✗ … et {len(e) - 60} autres')
    if e:
        print('ÉCART : rien n’est corrigé automatiquement. Suspendre, prévenir le propriétaire, comparer avec la référence extérieure.'); sys.exit(1)
    print('Conforme : 31 fichiers, 114 sourates, 6 236 versets, 604 pages, police et protections.')


if __name__ == '__main__': main(sys.argv[1:])
