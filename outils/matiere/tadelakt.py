"""Prépare le tadelakt de l'app à partir de deux photographies composées avec Higgsfield (nano_banana_3, 25/12/2026).
python3 outils/matiere/tadelakt.py <ample.png> <fin.png>   (Pillow, numpy et opencv)
La lumière est égalisée, la teinte ramenée à l'ivoire, le relief des coups de taloche réglé pour rester visible sur un téléphone.
Rien n'est répété ni mis en miroir : chaque fichier est une photographie entière. La lumière vient toujours du haut à gauche."""
import sys, pathlib, cv2, numpy as np

RACINE = pathlib.Path(__file__).resolve().parents[2]
IVOIRE = np.float32([225, 236, 242])            # moyenne, en bleu-vert-rouge : #F2ECE1
PERLE, CHAUD = np.float32([-15, -10, -7]), np.float32([10, 8, 7])      # vers le beige perle, vers le blanc cassé


def matiere(photo, relief, nuances):
    """relief : force des traits de taloche ; nuances : force des passages entre blanc cassé et beige perle"""
    g = cv2.cvtColor(photo, cv2.COLOR_BGR2GRAY).astype(np.float32); h, l = g.shape
    flou = lambda x, s: cv2.resize(cv2.GaussianBlur(cv2.resize(x, None, fx=.125, fy=.125, interpolation=cv2.INTER_AREA), (0, 0), s * l / 8), (l, h), interpolation=cv2.INTER_CUBIC)
    fond, plat = flou(g, .20), flou(g, .035)
    net = cv2.GaussianBlur(g, (0, 0), l / 1900)                                        # le grain de l'appareil s'efface, les arêtes restent
    traits = (net - plat) / fond; plaques = (plat - fond) / fond                       # le relief d'abord ; les nuances, larges, ne dessinent aucune veine
    traits = np.tanh(traits / traits.std() / 3.6) * 3.6; plaques = np.tanh(plaques / plaques.std() / 2) * 2
    v = plaques * nuances
    o = IVOIRE + np.where(v[..., None] > 0, CHAUD, -PERLE) * v[..., None] + traits[..., None] * relief * np.where(traits[..., None] < 0, np.float32([1.28, 1.1, 1]), np.float32([.9, .95, 1]))
    return np.clip(o, 0, 253)


def ecrire(nom, image, l, h, q):
    H, L = image.shape[:2]; k = max(l / L, h / H); a, b = round(l / k), round(h / k); x, y = (L - a) // 2, (H - b) // 2
    f = RACINE / 'assets' / nom; f.parent.mkdir(exist_ok=True)
    cv2.imwrite(str(f), cv2.resize(image[y:y + b, x:x + a], (l, h), interpolation=cv2.INTER_AREA).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); print(nom, f.stat().st_size // 1024, 'Ko')


if __name__ == '__main__':
    ample, fin = (cv2.imread(f) for f in sys.argv[1:3])
    a, f = matiere(ample, 6.2, .34), matiere(fin, 4.6, .24)
    H, L = a.shape[:2]; ecrire('matiere/tadelakt-ample.webp', a[:int(H * .72), :int(L * .72)], 1170, 2080, 90)        # gestes amples : on s'approche du mur
    ecrire('matiere/tadelakt-large.webp', a.transpose(1, 0, 2), 2400, 1350, 88)        # la transposée garde la lumière en haut à gauche
    ecrire('matiere/tadelakt-fin.webp', f, 1170, 2080, 88)
    # Sous le livre et la boussole : la même matière, un peu plus marquée
    s = matiere(ample, 6.6, .4); ecrire('livre/tadelakt.webp', s, 2160, 2880, 88); ecrire('livre/tadelakt-apercu.webp', s, 480, 640, 84)
    ecrire('boussole/tadelakt.webp', matiere(fin, 9.5, .5), 1344, 1792, 86)
