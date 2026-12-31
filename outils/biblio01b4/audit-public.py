"""Où subsistent les anciennes attributions ? Tous les fichiers d'une branche, servis ou non, classés par usage.
Usage : python3 -I outils/biblio01b4/audit-public.py <branche ou commit> <sortie.csv>"""
import collections, csv, gzip, io, json, re, subprocess, sys, tarfile
B, SORTIE = sys.argv[1:3]; FAUX = 'Muhammad Muhyi Al-Din Abdul Hamid|Ahmad Muhammad Shakir|Abu Ghuddah|Muhammad Fouad Abd al-Baqi|Bashar Awad Maarouf'
DEG = re.compile(rf'"({FAUX}|Al-Albani|Shuaib Al Arnaut|Zubair Ali Zai)" ?, ?"([^"]+)"(?:, ?"(probable reserve|probable|reserve)")?'); NOM = re.compile(FAUX)
servis = re.search(r'FICHIERS = \[(.*?)\]', subprocess.check_output(['git', 'show', f'{B}:outils/deployer.py'], text=True), re.S)[1]; servis = re.findall(r"'([^']+)'", servis)
def usage(f, public):
    if public: return 'recueil lu par l’IA et l’Espace Imam' if f == 'assets/imam/hadiths.json.gz' else 'distribué par l’app : lecteur' if f.startswith('assets/livres') else 'distribué par l’app'
    return 'original du fournisseur, archive' if '/sources/' in f else 'essai automatique' if f.startswith('tests') else 'outil' if f.startswith('outils') else 'archive scientifique' if f.startswith('docs/science') else 'document du dépôt'
L, tot = [], collections.defaultdict(collections.Counter)
for m in (t := tarfile.open(fileobj=io.BytesIO(subprocess.check_output(['git', 'archive', B])))):
    if not m.isfile(): continue
    f, o = m.name, t.extractfile(m).read(); public = any(f == s or f.startswith(s + '/') for s in servis); u = usage(f, public); tot[u]['fichiers'] += 1
    if f.endswith('.gz'): o = gzip.decompress(o)
    x = o.decode('utf8', 'ignore'); d = DEG.findall(x); faux = sum(bool(NOM.fullmatch(n)) for n, *_ in d); noms = len(NOM.findall(x))
    if not d and not noms: continue
    l = dict(fichier=f, usage=u, servi='oui' if public else 'non', degres=len(d), sous_un_faux_nom=faux, probables_signales=sum('probable' in p for *_, p in d), reserves_signalees=sum('reserve' in p for *_, p in d), autres_mentions_de_ces_noms=noms - faux); L.append(l)
    for k in ('degres', 'sous_un_faux_nom', 'probables_signales', 'reserves_signalees'): tot[u][k] += l[k]
    tot[u]['fichiers concernés'] += 1
w = csv.DictWriter(open(SORTIE, 'w', encoding='utf-8-sig', newline=''), list(L[0])); w.writeheader(); w.writerows(L)
for u, c in tot.items(): print(u, dict(c))
print('--- servis avec un faux nom :', [l['fichier'] for l in L if l['servi'] == 'oui' and (l['sous_un_faux_nom'] or l['autres_mentions_de_ces_noms'])][:8])
