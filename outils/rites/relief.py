"""Calcule la carte de profondeur de chaque photographie des guides : python3 outils/rites/relief.py <modele.onnx> [vue…]
Modèle : Depth Anything V2 Small (Apache 2.0), huggingface.co/onnx-community/depth-anything-v2-small, onnx/model.onnx.
Une vue d'une autre rubrique s'écrit « imam/minbar » : assets/imam/photos/minbar.webp donne assets/imam/relief/minbar.webp.
Demande onnxruntime, opencv-python et numpy. Clair : près ; sombre : loin. Résultat dans assets/rites/relief/."""
import pathlib, sys
import cv2, numpy as np, onnxruntime as ort

RACINE = pathlib.Path(__file__).resolve().parents[2] / 'assets/rites'

# Un pilier tout proche, coupé par le bord de la photo, se déchirerait en bougeant : hors du sujet (colonnes données), rien n'est plus près que ce niveau, sauf le sol
PLAFOND = {'imam/minbar': (.33, .71, .46)}


def guide(p, i, r, e):
    """Filtre guidé : la profondeur épouse les contours de la photo."""
    f = lambda x: cv2.boxFilter(x, -1, (r, r))
    mi, mp = f(i), f(p)
    a = (f(i * p) - mi * mp) / (f(i * i) - mi * mi + e)
    b = mp - a * mi
    return f(a) * i + f(b)


def main():
    modele, vues = ort.InferenceSession(sys.argv[1]), sys.argv[2:] or [f.stem for f in sorted((RACINE / 'photos').glob('*.webp')) if not f.stem.endswith('-leger')]
    for v in vues:
        plafond = PLAFOND.get(v)
        base = RACINE.parent / v.split('/')[0] if '/' in v else RACINE; v = v.split('/')[-1]
        (base / 'relief').mkdir(exist_ok=True)
        photo = cv2.imread(str(base / f'photos/{v}.webp'))
        h, l = photo.shape[:2]
        L = 770; H = round(L * h / l / 14) * 14
        x = cv2.cvtColor(cv2.resize(photo, (L, H), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB).astype(np.float32) / 255
        entree = lambda x: ((x - [.485, .456, .406]) / [.229, .224, .225]).transpose(2, 0, 1)[None].astype(np.float32)
        nom = modele.get_inputs()[0].name
        # La photo et son reflet, puis la moyenne : moins de bruit
        d = (modele.run(None, {nom: entree(x)})[0][0] + modele.run(None, {nom: entree(x[:, ::-1])})[0][0][:, ::-1]) / 2
        d = np.clip((d - np.percentile(d, .5)) / (np.percentile(d, 99.5) - np.percentile(d, .5)), 0, 1).astype(np.float32) ** .7      # le lointain garde du relief
        l2, h2 = 750, round(750 * h / l)
        d = cv2.resize(d, (l2, h2), interpolation=cv2.INTER_CUBIC)
        if plafond:
            a, b, n = plafond; a, b = int(a * l2), int(b * l2)
            sol = np.maximum(n, np.median(d[:, a:b], axis=1))[:, None]
            d[:, :a], d[:, b:] = np.minimum(d[:, :a], sol), np.minimum(d[:, b:], sol)
        gris = cv2.cvtColor(cv2.resize(photo, (l2, h2), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
        d = guide(d, gris, 5, 2e-4)
        # Mâts, câbles et silhouettes lointaines : trop fins pour avoir leur relief, ils suivent ce qui est derrière eux
        d = cv2.morphologyEx(d, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
        # Bords francs : chaque point est devant ou derrière, jamais entre les deux. Les inscriptions voisines d'un objet proche restent droites
        n = np.ones((11, 11), np.uint8)
        bas, haut = cv2.erode(d, n), cv2.dilate(d, n)
        t = np.clip(((d - bas) / np.maximum(haut - bas, 1e-3) - .36) / .16, 0, 1)
        force = np.clip((haut - bas - .06) / .06, 0, 1)
        d = d * (1 - force) + (bas + (haut - bas) * t) * force
        d = cv2.GaussianBlur(d, (0, 0), .8)
        cible = base / f'relief/{v}.webp'
        cv2.imwrite(str(cible), (np.clip(d, 0, 1) * 255).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 92])
        print(v, l2, h2, cible.stat().st_size // 1024, 'ko')


main()
