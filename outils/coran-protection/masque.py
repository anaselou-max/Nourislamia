"""Rien de secret ne sort d'un script : tout ce qui est affiché, erreurs comprises, passe par ici. « import masque; masque.activer() » en première ligne.
Un filet, pas une permission : une clé ne se met jamais dans une commande, une adresse ou un fichier du dépôt."""
import os, re, sys
NOM = r'(?:x-vercel-protection-bypass|x-api-key|api[_-]?key|authorization|cookie|set-cookie|bypass|token|secret|password|passwd|mot[_ ]de[_ ]passe|_vercel_jwt|apikey)'
FORMES = [(re.compile(r'(?i)(["\']?' + NOM + r'["\']?\s*[:=]\s*["\']?(?:bearer\s+|basic\s+)?)([^\s"\',;&)\]}]{6,})'), r'\1***'), (re.compile(r'(?i)\b(bearer|basic)\s+[\w.~+/=-]{8,}'), r'\1 ***'),
          (re.compile(r'\b(?:sk-ant-|sk_|sbp_|sb_secret_|vcp_|vca_|vck_|gh[pousr]_|github_pat_|re_)[\w-]{8,}'), '***'), (re.compile(r'\beyJ[\w-]{8,}\.[\w-]{8,}(?:\.[\w-]*)?'), '***'), (re.compile(r'(https?://)[^/\s:@]+:[^/\s@]+@'), r'\1***@')]
connus = set()


def connaitre(valeur):
    if valeur and len(valeur) >= 6: connus.add(valeur)


def masquer(t):
    for v in sorted(connus, key=len, reverse=True): t = t.replace(v, '***')
    for f, par in FORMES: t = f.sub(par, t)
    return t


class Sortie:
    def __init__(self, s): self.s = s
    def write(self, t): return self.s.write(masquer(t))
    def __getattr__(self, n): return getattr(self.s, n)


def activer():
    for n, v in os.environ.items():
        if re.search(r'KEY|TOKEN|SECRET|PASSWORD|PASSWD', n): connaitre(v)
    if not isinstance(sys.stdout, Sortie): sys.stdout, sys.stderr = Sortie(sys.stdout), Sortie(sys.stderr)
