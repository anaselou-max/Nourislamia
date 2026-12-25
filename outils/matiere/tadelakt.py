"""Prépare le tadelakt ciré de l'app à partir de deux photographies composées avec Higgsfield (nano_banana_3, 25/12/2026).
python3 outils/matiere/tadelakt.py <ample.png> <fin.png>   (Pillow, numpy et opencv)
La lumière est égalisée, la teinte ramenée à l'ivoire, le relief des coups de taloche réglé pour rester visible sur un téléphone.
Rien n'est répété ni mis en miroir : chaque fichier est une photographie entière. La lumière vient toujours du haut à gauche."""
import sys, pathlib, cv2, numpy as np

RACINE = pathlib.Path(__file__).resolve().parents[2]
IVOIRE = np.float32([240, 243, 245])            # la chaux hors du reflet, en bleu-vert-rouge : #F5F3F0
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


def lustre(image, fenetres, force):
    """La chaux cirée renvoie la lumière : on retrouve le relief d'après ses ombres, puis on y reflète des fenêtres douces, que chaque bosse déforme."""
    g = cv2.GaussianBlur(cv2.cvtColor(image.astype(np.float32), cv2.COLOR_BGR2GRAY), (0, 0), image.shape[1] / 900); h, l = g.shape; g = (g - g.mean()) / g.std()
    fx, fy = np.fft.fftfreq(l)[None], np.fft.fftfreq(h)[:, None]; k = .8 * fx + .6 * fy; r = np.hypot(fx, fy)
    pente = np.fft.fft2(g) * k / (k * k + .04 * r * r + 1e-9)                          # la lumière vient du haut à gauche : l'ombre donne la pente
    nx, ny = (np.real(np.fft.ifft2(pente * f)).astype(np.float32) for f in (fx, fy)); lisse = lambda x, s: cv2.GaussianBlur(x, (0, 0), s * l)
    nx, ny = (.8 * n + 2.4 * lisse(n, .006) + 3 * lisse(n, .03) for n in (nx, ny))
    Y, X = np.mgrid[0:h, 0:l].astype(np.float32) / l; X, Y = X - .055 * nx, Y - .055 * ny; reflet = np.zeros_like(g); a = np.float32(.42); c, s = np.cos(a), np.sin(a)
    for x, y, tl, th, f in fenetres:                                                   # centre, demi-largeur et demi-hauteur, en largeurs d'image
        u, v = c * (X - x) + s * (Y - y * h / l), -s * (X - x) + c * (Y - y * h / l); bord = lambda d, t: 1 / (1 + np.exp(np.clip((np.abs(d) - t) / .016, -40, 40)))
        reflet = np.maximum(reflet, f * bord(u, tl) * bord(v, th))
    aretes = np.clip((g - lisse(g, .004)) - .55, 0, 1.6) / 1.6                          # un trait de lumière sur l'arête des coups de taloche
    e = np.clip(force * (reflet + 1.1 * aretes * (.5 + reflet)), 0, 1)[..., None]
    return np.clip(image + (np.float32([253, 254, 255]) - image) * e, 0, 255)


def ecrire(nom, image, l, h, q):
    H, L = image.shape[:2]; k = max(l / L, h / H); a, b = round(l / k), round(h / k); x, y = (L - a) // 2, (H - b) // 2
    f = RACINE / 'assets' / nom; f.parent.mkdir(exist_ok=True)
    cv2.imwrite(str(f), cv2.resize(image[y:y + b, x:x + a], (l, h), interpolation=cv2.INTER_AREA).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); print(nom, f.stat().st_size // 1024, 'Ko')


if __name__ == '__main__':
    ample, fin = (cv2.imread(f) for f in sys.argv[1:3])
    a, f = matiere(ample, 7, .3), matiere(fin, 5.4, .24)
    H, L = a.shape[:2]; proche = a[:int(H * .72), :int(L * .72)]                       # gestes amples : on s'approche du mur
    petit = lambda x, l: cv2.resize(x, None, fx=l / x.shape[1], fy=l / x.shape[1], interpolation=cv2.INTER_AREA)
    portrait = [(.16, .13, .15, .34, 1), (.80, .40, .12, .40, .9), (.24, .70, .16, .32, .95), (.88, .90, .13, .26, .85)]
    ecrire('matiere/tadelakt-ample.webp', lustre(petit(proche, 1300), portrait, .88), 1170, 2080, 90)
    couche = [(.10, .30, .07, .20, 1), (.36, .55, .06, .24, .85), (.62, .25, .07, .20, .95), (.88, .62, .07, .22, .9)]
    ecrire('matiere/tadelakt-large.webp', lustre(petit(a.transpose(1, 0, 2), 2600), couche, .88), 2400, 1350, 88)        # la transposée garde la lumière en haut à gauche
    ecrire('matiere/tadelakt-fin.webp', lustre(petit(f, 1300), [(.15, .08, .10, .20, 1), (.62, .22, .11, .24, .9), (.22, .42, .11, .22, .9), (.78, .58, .10, .24, 1), (.30, .78, .12, .20, .9), (.85, .93, .10, .18, .9)], .85), 1170, 2080, 88)
